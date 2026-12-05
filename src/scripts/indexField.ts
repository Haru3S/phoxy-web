import { textmode } from 'textmode.js';
import { wind } from './indexEnvironment';

export function mountField(container: HTMLElement, state: { time: number }, signal: AbortSignal) {
  const renderer = textmode.create({ width: Math.min(960, container.clientWidth), height: Math.min(540, container.clientHeight), fontSize: 10 });
  let disposed = false;
  const fallback = () => { container.removeAttribute('data-ready'); };
  renderer.frameRate(24);
  const stop = () => {
    if (disposed) return;
    disposed = true; observer.disconnect(); renderer.destroy(); fallback();
  };
  const motion = () => {
    if (disposed) return;
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { renderer.noLoop(); if (!document.hidden) renderer.redraw(); }
    else renderer.loop();
  };
  renderer.draw(() => {
    if (disposed || document.hidden) return;
    try {
      renderer.background(0);
      const grid = renderer.grid;
      if (!grid) return;
      const { cols, rows } = grid;
      for (let row = 0; row < rows; row++) {
        const depth = row / Math.max(1, rows - 1);
        for (let col = 0; col < cols; col++) {
          const seed = (Math.sin(col * 127.1 + row * 311.7) * 43758.5453) % 1;
          const density = Math.abs(seed);
          if (density > 0.15 + depth * 0.45) continue;
          const breeze = wind(col / cols * 7, depth * 4, state.time);
          const fade = depth * depth * (0.65 + 0.35 * wind(col / cols * 3, depth, 0));
          const brightness = Math.round((12 + density * 26) * fade);
          renderer.push(); renderer.translate(col - cols / 2, row - rows / 2);
          renderer.char(breeze > 0.28 ? '/' : breeze < -0.28 ? '\\' : '|');
          renderer.charColor(brightness); renderer.cellColor(0); renderer.point(); renderer.pop();
        }
      }
      container.dataset.ready = 'true';
    } catch { stop(); }
  });
  container.appendChild(renderer.canvas);
  renderer.canvas.setAttribute('aria-hidden', 'true');
  renderer.canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); stop(); }, { signal });
  const observer = new ResizeObserver(() => {
    if (disposed) return;
    renderer.resizeCanvas(Math.max(1, Math.min(960, container.clientWidth)), Math.max(1, Math.min(540, container.clientHeight)));
    motion();
  });
  observer.observe(container);
  void renderer.setup(() => { motion(); }).catch(stop);
  document.addEventListener('visibilitychange', motion, { signal });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  reduced.addEventListener('change', motion, { signal });
  signal.addEventListener('abort', stop, { once: true });
  motion();
  return stop;
}
