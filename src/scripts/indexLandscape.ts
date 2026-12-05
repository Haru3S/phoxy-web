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
    const screenY = (row + 0.5) / rows;
    const depth = Math.max(0, (screenY - 0.2) / 0.8);
    if (depth <= 0) continue;
    const distance = 1 / (depth + 0.075);
    for (let col = 0; col < cols; col++) {
      const worldX = ((col + 0.5) / cols - 0.5) * distance * 7;
      const warp = noise(worldX * 0.35, distance * 0.7) * 1.6;
      const cluster = fbm(worldX + warp, distance * 1.3 + warp * 0.4);
      const seed = hash(col + 1, row + 1);
      if (seed > (0.3 + cluster * 0.65) * budget || blades.length >= MAX_BLADES) continue;
      const fade = smooth(Math.min(1, depth * 2.1));
      blades.push({
        x: col + (hash(col, row + 37) - 0.5) * 0.85 - cols / 2,
        y: row + (hash(col + 29, row) - 0.5) * 0.85 - rows / 2,
        worldX, distance, depth,
        brightness: fade * (7 + depth * 24) * (0.45 + cluster * 0.8 + seed * 0.3),
        variant: hash(col + 61, row + 23),
      });
    }
  }
  return blades;
}

export function fieldSize(width: number, height: number) {
  const scale = Math.min(1, 1400 / Math.max(1, width), 900 / Math.max(1, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
