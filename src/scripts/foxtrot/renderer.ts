import { textmode, type TextmodeTexture } from 'textmode.js';
import { createMathematics } from './mathematics';
import { createOptics } from './optics';
import { installConversion } from './conversion';
import { SceneCycle, renderBudget, trajectory } from './scenes';

export async function createRenderer(host: HTMLElement, content: HTMLElement, initialScene = 0, initialElapsed = 0) {
  const source = document.createElement('canvas'), display = document.createElement('canvas');
  source.width = 900; source.height = 600; source.hidden = true;
  for (const key of ['failure','scene','family','elapsed','blend','frames','motion','contrast','coverage','dispatchMs','ready','font']) delete host.dataset[key];
  display.setAttribute('aria-hidden', 'true'); host.append(display);
  let renderer: ReturnType<typeof textmode.create> | undefined;
  let math: ReturnType<typeof createMathematics> | undefined, optics: ReturnType<typeof createOptics> | undefined;
  let texture: TextmodeTexture | undefined, conversionCleanup: (() => void) | undefined;
  let disposed = false, ready = false, paused = false, hidden = document.hidden, reduced = false;
  let frame = 0, last = 0, drew = false, delta = 0, sampleElapsed = 0, lastAdapt = 0, slowFrames = 0;
  let frames = 0, totalDispatchMs = 0, quality = innerWidth < 600 ? 1 : 2;
  const cycle = new SceneCycle(initialScene), listeners = new AbortController();
  cycle.elapsed = initialElapsed;
  let observer: ResizeObserver | undefined;
  const deadline = window.setTimeout(() => dispose(), 14000);
  function dispose() {
    if (disposed) return; disposed = true; ready = false;
    clearTimeout(deadline); cancelAnimationFrame(frame); listeners.abort(); observer?.disconnect();
    host.removeAttribute('data-ready');
    conversionCleanup?.(); texture?.dispose(); math?.dispose(); optics?.dispose();
    try { renderer?.destroy(); } catch { /* Lost contexts may have released resources. */ }
    source.remove(); display.remove();
  }
  function resize() {
    if (disposed || !ready || !renderer || !math || !optics) return;
    const w = host.clientWidth, h = host.clientHeight;
    if (w <= 0 || h <= 0) return;
    const size = renderBudget(w, h, devicePixelRatio || 1, quality);
    // Ursa's square cell proportions are kept intact; overscan is uniform.
    renderer.resizeCanvas(size.width, size.height);
    const grid = renderer.grid;
    if (grid) math.resize(grid.cols, grid.rows, size.samples, size.iterations);
    optics.resize(w, h, size.density, content.getBoundingClientRect());
    host.dataset.quality = String(quality); host.dataset.buffer = `${display.width}x${display.height}`;
    content.style.setProperty('--raster-offset', `${-content.getBoundingClientRect().top}px`);
    draw(0);
  }
  function draw(dt: number) {
    if (disposed || !ready || hidden || !renderer || !math) return;
    delta = dt;
    const start = performance.now();
    math.draw(cycle.current, cycle.incoming, cycle.elapsed, cycle.blend, host.clientWidth / Math.max(1, host.clientHeight));
    renderer.redraw();
    frames++; totalDispatchMs += performance.now() - start;
    host.dataset.scene = cycle.current.id; host.dataset.family = cycle.current.family;
    host.dataset.elapsed = cycle.elapsed.toFixed(2); host.dataset.blend = cycle.blend.toFixed(3);
    host.dataset.span = String(trajectory(cycle.current, cycle.elapsed).span);
    host.dataset.startSpan = String(cycle.current.span);
    host.dataset.zoomVelocity = String(Math.abs(Math.log(cycle.current.endSpan / cycle.current.span)) / cycle.current.duration);
    host.dataset.phase = String(cycle.current.phase);
    host.dataset.frames = String(frames);
    if (frames % 24 === 0) host.dataset.dispatchMs = (totalDispatchMs / frames).toFixed(2);
    sampleElapsed += dt;
    if (sampleElapsed > 2) {
      sampleElapsed = 0; const complexity = math.complexity();
      cycle.observeComplexity(complexity.contrast, complexity.coverage);
      host.dataset.contrast = complexity.contrast.toFixed(3); host.dataset.coverage = complexity.coverage.toFixed(3);
    }
  }
  function tick(now: number) {
    frame = 0;
    if (disposed || !ready || paused || reduced || hidden) return;
    if (now - last >= 1000 / 24 - 1) {
      const elapsed = last ? (now-last)/1000 : 1/24;
      if (last) slowFrames = elapsed > 0.075 ? slowFrames+1 : Math.max(0,slowFrames-1);
      last = now; cycle.advance(elapsed); draw(Math.min(0.15, elapsed));
      // Adapt conservatively, with no oscillation or repeated allocation per frame.
      if (slowFrames > 36 && quality > 0 && now-lastAdapt > 8000) {
        quality--; slowFrames = 0; lastAdapt = now; resize();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function motion(state: { paused: boolean; reduced: boolean; hidden: boolean }) {
    paused = state.paused; reduced = state.reduced; hidden = state.hidden;
    cancelAnimationFrame(frame); frame = 0; last = 0; optics?.reset();
    if (disposed || !ready) return;
    host.dataset.motion = hidden ? 'hidden' : reduced ? 'reduced' : paused ? 'paused' : 'playing';
    if (!hidden) draw(0);
    if (!hidden && !paused && !reduced) frame = requestAnimationFrame(tick);
  }
  try {
    math = createMathematics(); optics = createOptics(display);
    renderer = textmode.create({ canvas: source, fontSize: 9, pixelDensity: 1, loadingScreen: { transition: 'none' } });
    renderer.noLoop();
    const r = renderer;
    r.draw(() => {
      if (disposed || !ready || hidden || !texture || !r.grid) return;
      r.background(0); r.image(texture, r.grid.cols, r.grid.rows); drew = true;
    });
    r.postDraw(() => {
      if (!disposed && drew) {
        drew = false;
        try { optics?.draw(source, delta); host.dataset.ready = 'true'; clearTimeout(deadline); }
        catch { dispose(); }
      }
    });
    for (const canvas of [source, display, math.canvas]) {
      canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        canvas.addEventListener('webglcontextrestored', () => host.dispatchEvent(new Event('foxtrot-context-restored')), { once: true });
        dispose(); host.dispatchEvent(new Event('foxtrot-context-lost'));
      }, { signal: listeners.signal });
    }
    await r.setup(async () => {
      try {
      if (disposed) return;
      texture = r.createTexture(math!.canvas).characters(' .,:;irsXA253hMHGS#9B&@').cellColorMode('fixed').cellColor(0);
      conversionCleanup = await installConversion(r);
      if (disposed) { conversionCleanup(); return; }
      texture.conversionMode('phoxy-foxtrot');
      ready = true; host.dataset.font = 'UrsaFont';
      observer = new ResizeObserver(resize); observer.observe(host); observer.observe(content);
      resize(); motion({ paused, reduced, hidden });
      } catch (error) {
        host.dataset.failure = error instanceof Error ? error.message : String(error);
        dispose(); host.dispatchEvent(new Event('foxtrot-render-failed'));
      }
    });
    if (disposed) return undefined;
    return { motion, dispose, get disposed() { return disposed; } };
  } catch (error) {
    host.dataset.failure = error instanceof Error ? error.message : String(error);
    dispose(); return undefined;
  }
}
