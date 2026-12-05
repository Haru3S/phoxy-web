import { hash } from './indexEnvironment';

const smooth = (n: number) => n * n * (3 - 2 * n);
export function noise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), u = smooth(x - ix), v = smooth(y - iy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
export function fbm(x: number, y: number): number {
  return noise(x, y) * 0.57 + noise(x * 2.03 + 7, y * 2.03) * 0.29 + noise(x * 4.07, y * 4.07 + 13) * 0.14;
}

export const MAX_BLADES = 10000;
export type Blade = { x: number; y: number; worldX: number; distance: number; depth: number; brightness: number; variant: number };

// Cached only at grid-size changes. World-space clusters survive every animation frame.
export function createLandscape(cols: number, rows: number): Blade[] {
  const blades: Blade[] = [];
  const budget = Math.min(1, MAX_BLADES / Math.max(1, cols * rows * 0.55));
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const jitter = hash(col + 29, row) - 0.5;
      const depth = Math.max(0, ((row + 0.5 + jitter * 0.85) / rows - 0.1) / 0.9);
      if (depth <= 0) continue;
      const distance = 1 / (depth + 0.075);
      const worldX = ((col + 0.5) / cols - 0.5) * distance * 7;
      const warp = noise(worldX * 0.35, distance * 0.7) * 1.6;
      const cluster = fbm((worldX + warp) * 0.55, (distance * 1.3 + warp * 0.4) * 0.55);
      const seed = hash(col + 1, row + 1);
      if (seed > (0.3 + cluster * 0.65) * budget || blades.length >= MAX_BLADES) continue;
      const fade = distanceFade(depth);
      blades.push({
        x: col + (hash(col, row + 37) - 0.5) * 0.85 - cols / 2,
        y: row + (hash(col + 29, row) - 0.5) * 0.85 - rows / 2,
        worldX, distance, depth,
        brightness: fade * (9 + depth * 36) * (0.45 + cluster * 0.8 + seed * 0.3),
        variant: hash(col + 61, row + 23),
      });
    }
  }
  return blades;
}

// No saturation knee: attenuation remains continuous throughout the field.
export function distanceFade(depth: number) {
  return Math.pow(Math.max(0, Math.min(1, depth)), 1.35);
}

export function fieldSize(width: number, height: number, cellWidth = 11, cellHeight = 11) {
  const w = Math.max(1, width), h = Math.max(1, height);
  const cw = Math.max(1, cellWidth), ch = Math.max(1, cellHeight);
  // Reserve 1.5-2 cells at each edge, including outward rounding.
  const scale = Math.min(1, (1400 - 4 * cw) / w, (900 - 4 * ch) / h);
  const renderWidth = (Math.ceil(w * scale / cw) + 3) * cw;
  const renderHeight = (Math.ceil(h * scale / ch) + 3) * ch;
  return { width: renderWidth, height: renderHeight, displayWidth: renderWidth / scale, displayHeight: renderHeight / scale, scale };
}
