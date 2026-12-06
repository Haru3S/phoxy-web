import Component from "@glimmer/component";
import { action } from "@ember/object";
import didInsert from "@ember/render-modifiers/modifiers/did-insert";
import willDestroyElement from "@ember/render-modifiers/modifiers/will-destroy";
import { service } from "@ember/service";
import { themePrefix } from "virtual:theme";
import loadScript from "discourse/lib/load-script";
import { i18n } from "discourse-i18n";
import { hasArtworkPixels } from "../lib/fs-artwork.js";
import { readPreferences } from "../lib/fs-preferences.js";

export default class FsArt extends Component {
  @service router;

  #dispose;
  #motionQuery;

  willDestroy() {
    super.willDestroy(...arguments);
    this.#dispose?.();
  }

  get visible() {
    const url = this.router.currentURL?.split("?")[0];
    return url === "/" || url === "/categories" || url?.startsWith("/c/");
  }

  @action
  unmount() {
    this.#dispose?.();
  }

  @action
  async mount(element) {
    const listeners = new AbortController();
    let renderer;
    let ownedCanvas;
    let observer;
    let setupRequest;
    let sampleRequest;
    let deadline;
    let ready = false;
    let sampleAttempts = 0;
    let inView = true;
    let dead = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      dead = true;
      clearTimeout(deadline);
      cancelAnimationFrame(setupRequest);
      cancelAnimationFrame(sampleRequest);
      listeners.abort();
      observer?.disconnect();
      intersection.disconnect();
      try {
        renderer?.destroy();
      } catch {
        /* WebGL may already be lost. */
      }
      renderer?.canvas?.remove();
      ownedCanvas?.remove();
      delete element.dataset.ready;
      delete element.dataset.painted;
      if (this.#motionQuery === reduced) {
        this.#motionQuery = undefined;
      }
    };
    const watchPaint = () => {
      clearTimeout(deadline);
      deadline = setTimeout(() => {
        if (!element.dataset.painted) {
          stop();
        }
      }, 8000);
    };
    this.#dispose?.();
    this.#dispose = stop;
    this.#motionQuery = reduced;
    const osReduced = () =>
      this.#motionQuery?.matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motion = () => {
      if (!renderer || !ready || dead) {
        return;
      }
      const prefs = readPreferences();
      if (
        document.hidden ||
        !inView ||
        prefs.art === "off" ||
        osReduced() ||
        prefs.motion === "reduced"
      ) {
        renderer.noLoop();
        if (!document.hidden && inView && prefs.art !== "off") {
          renderer.redraw();
        }
      } else {
        renderer.loop();
      }
    };
    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      motion();
    });
    intersection.observe(element);
    try {
      if (readPreferences().art === "off") {
        window.addEventListener(
          "fs-preferences",
          () => {
            if (readPreferences().art === "on") {
              this.mount(element);
            }
          },
          { signal: listeners.signal }
        );
        return;
      }
      await loadScript(settings.theme_uploads["fs-textmode"]);
      if (dead) {
        return;
      }
      ownedCanvas = document.createElement("canvas");
      ownedCanvas.width = 640;
      ownedCanvas.height = 180;
      ownedCanvas.setAttribute("aria-hidden", "true");
      element.appendChild(ownedCanvas);
      renderer = window.FoxSpaceTextmode.textmode.create({
        canvas: ownedCanvas,
        width: 640,
        height: 180,
        fontSize: 12,
        pixelDensity: 1,
        loadingScreen: { transition: "none" },
      });
      const hex =
        getComputedStyle(element)
          .getPropertyValue("--fs-bg")
          .trim()
          .match(/^#([\da-f]{6})$/i)?.[1] ?? "000000";
      const background = [0, 2, 4].map((n) =>
        parseInt(hex.slice(n, n + 2), 16)
      );
      renderer.frameRate(12);
      let frame = 0;
      renderer.draw(() => {
        const prefs = readPreferences();
        const isReduced = osReduced() || prefs.motion === "reduced";
        // Enforce the preference at the frame boundary even if a media event is delayed.
        if (isReduced) {
          renderer.noLoop();
        }
        const time = isReduced ? 0 : frame++ / 60;
        const { cols, rows } = renderer.grid;
        renderer.background(...background);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const sun =
              Math.hypot((x / cols - 0.73) * 2, y / rows - 0.32) < 0.22;
            const hill = rows * (0.68 + 0.09 * Math.sin(x * 0.2 + time * 0.2));
            if (!sun && y < hill) {
              continue;
            }
            renderer.push();
            renderer.translate(x - cols / 2, y - rows / 2);
            renderer.char(sun ? "=" : ".");
            renderer.charColor(
              sun ? 255 : 105,
              sun ? Math.round(184 * (1 - y / rows)) : 55,
              sun ? Math.round((160 * y) / rows) : 140
            );
            renderer.cellColor(...background);
            renderer.point();
            renderer.pop();
          }
        }
      });
      renderer.postDraw(() => {
        if (!ready || dead || element.dataset.painted || sampleRequest) {
          return;
        }
        sampleRequest = requestAnimationFrame(() => {
          sampleRequest = undefined;
          if (dead) {
            return;
          }
          try {
            const canvas = renderer.canvas;
            const gl = canvas.getContext("webgl2");
            const pixels = new Uint8Array(canvas.width * canvas.height * 4);
            const previous = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
            try {
              gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
              gl.readPixels(
                0,
                0,
                canvas.width,
                canvas.height,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                pixels
              );
            } finally {
              gl.bindFramebuffer(gl.READ_FRAMEBUFFER, previous);
            }
            if (hasArtworkPixels(pixels, background)) {
              element.dataset.painted = "true";
              clearTimeout(deadline);
            } else if (++sampleAttempts < 3 && inView && !document.hidden) {
              renderer.redraw();
            }
          } catch {
            stop();
          }
        });
      });
      watchPaint();
      renderer.canvas.addEventListener(
        "webglcontextlost",
        () => {
          stop();
        },
        { signal: listeners.signal }
      );
      const resize = () => {
        if (!ready || dead) {
          return;
        }
        if (element.clientWidth <= 0 || element.clientHeight <= 0) {
          renderer.noLoop();
          return;
        }
        const width = Math.min(960, Math.max(1, element.clientWidth));
        const height = Math.min(240, Math.max(1, element.clientHeight));
        if (width !== renderer.width || height !== renderer.height) {
          delete element.dataset.painted;
          sampleAttempts = 0;
          watchPaint();
          renderer.resizeCanvas(width, height);
        }
        motion();
      };
      observer = new ResizeObserver(resize);
      observer.observe(element);
      document.addEventListener("visibilitychange", motion, {
        signal: listeners.signal,
      });
      window.addEventListener("fs-preferences", motion, {
        signal: listeners.signal,
      });
      reduced.addEventListener("change", motion, { signal: listeners.signal });
      // In 0.18 setup() registers a callback; its promise is not an initialization barrier.
      renderer.setup(() => {
        setupRequest = requestAnimationFrame(() => {
          if (!dead) {
            ready = true;
            element.dataset.ready = "true";
            resize();
          }
        });
      });
    } catch {
      stop();
    }
  }

  <template>
    {{#if this.visible}}
      <section class="fs-art">
        {{#unless @embedded}}
          <div>
            <h1 class="fs-art__title">{{i18n (themePrefix "name")}}</h1>
            <p>{{i18n (themePrefix "tagline")}}</p>
          </div>
        {{/unless}}
        <figure class="fs-art__figure">
          <div aria-hidden="true" class="fs-art__canvas">
            <div
              class="fs-art__renderer"
              {{didInsert this.mount}}
              {{willDestroyElement this.unmount}}
            ></div>
            <div class="fs-art__fallback">{{i18n
                (themePrefix "static_art")
              }}</div>
          </div>
          <figcaption class="fs-art__caption">{{i18n
              (themePrefix "temporary_art")
            }}</figcaption>
        </figure>
      </section>
    {{/if}}
  </template>
}
