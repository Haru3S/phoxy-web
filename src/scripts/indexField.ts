import { textmode } from 'textmode.js';
import { environmentalWind, type Environment } from './indexEnvironment';
import { createLandscape, fieldSize } from './indexLandscape';

export function mountField(container: HTMLElement, state: Environment, signal: AbortSignal) {
  if (signal.aborted) return;
  const size = (cw = 11, ch = 11) => fieldSize(container.clientWidth, container.clientHeight, cw, ch);
  const renderer = textmode.create({ ...size(), fontSize: 11, pixelDensity: 1, loadingScreen: { transition: 'none' } });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  let disposed = false, observer: ResizeObserver | undefined;
  let cols = 0, rows = 0, blades: ReturnType<typeof createLandscape> = [];
  const stop = () => {
    if (disposed) return;
    disposed = true;
    container.removeAttribute('data-ready');
    signal.removeEventListener('abort', stop);
    listeners.abort(); observer?.disconnect();
    try { renderer.destroy(); } catch { /* Context loss may already have released WebGL. */ }
    renderer.canvas.remove();
  };
  const resize = () => {
    const grid = renderer.grid;
    const next = size(grid?.cellWidth, grid?.cellHeight);
    renderer.resizeCanvas(next.width, next.height);
    renderer.canvas.style.width = next.displayWidth + 'px';
    renderer.canvas.style.height = next.displayHeight + 'px';
  };
  const motion = () => {
    if (disposed) return;
    if (document.hidden || reduced.matches) { renderer.noLoop(); if (!document.hidden) renderer.redraw(); }
    else renderer.loop();
  };
  const point = (x: number, y: number, glyph: string, brightness: number) => {
    renderer.push(); renderer.translate(x, y); renderer.char(glyph);
    renderer.charColor(Math.round(brightness)); renderer.cellColor(0); renderer.point(); renderer.pop();
  };
  try {
    renderer.frameRate(24);
    renderer.draw(() => {
      if (disposed || document.hidden) return;
      try {
        const grid = renderer.grid;
        if (!grid || !grid.cols || !grid.rows) return;
        if (cols !== grid.cols || rows !== grid.rows) {
          cols = grid.cols; rows = grid.rows; blades = createLandscape(cols, rows);
        }
        renderer.background(0);
        for (const blade of blades) {
          const breeze = environmentalWind(state, blade.worldX * 0.24, blade.distance * 0.35);
          const tilt = breeze + (blade.variant - 0.5) * 0.3;
          const glyph = blade.variant > Math.min(1, blade.depth * 3.2) ? (blade.variant > 0.5 ? ',' : "'")
            : tilt < -0.28 ? (blade.variant > 0.65 ? '(' : '\\')
            : tilt > 0.28 ? (blade.variant > 0.65 ? ')' : '/')
            : blade.variant > 0.7 ? ';' : '|';
          point(blade.x + breeze * blade.depth * 0.65, blade.y, glyph, blade.brightness * (0.92 + breeze * 0.08));
        }
        const count = container.clientWidth < 600 ? 18 : state.particles.length;
        for (let i = 0; i < count; i++) {
          const p = state.particles[i];
          const fade = Math.pow(Math.sin(Math.PI * Math.min(1, p.age / p.life)), 2);
          const edge = Math.min(1, p.x * 20, (1 - p.x) * 20, p.y * 20, (1 - p.y) * 20);
          point((p.x - 0.5) * cols, (p.y - 0.5) * rows, p.depth > 0.75 ? "'" : '.', (14 + p.depth * 22) * fade * edge);
        }
        container.dataset.ready = 'true';
      } catch { stop(); }
    });
    container.appendChild(renderer.canvas);
    renderer.canvas.setAttribute('aria-hidden', 'true');
    renderer.canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); stop(); }, { signal: listeners.signal });
    observer = new ResizeObserver(() => {
      if (disposed) return;
      try {
        resize(); motion();
      } catch { stop(); }
    });
    observer.observe(container);
    document.addEventListener('visibilitychange', motion, { signal: listeners.signal });
    reduced.addEventListener('change', motion, { signal: listeners.signal });
    signal.addEventListener('abort', stop, { once: true });
    void renderer.setup(() => { if (!disposed) { resize(); motion(); } }).catch(stop);
    motion();
  } catch { stop(); }
  return stop;
}
