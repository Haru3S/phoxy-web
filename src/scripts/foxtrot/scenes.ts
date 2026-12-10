export type Family = 'mandelbrot' | 'multibrot' | 'julia' | 'clifford' | 'hopf';
export interface Scene {
  id: string;
  family: Family;
  duration: number;
  center: readonly [number, number];
  span: number;
  endSpan: number;
  constant?: readonly [number, number];
  phase: number;
}

// Destinations stay within single-precision's useful range. Each family has
// multiple trajectories; no arbitrary camera rotation is applied to fractals.
export const scenes: readonly Scene[] = [
  { id: 'seahorse', family: 'mandelbrot', duration: 52, center: [-0.743643887, 0.131825904], span: 3.1, endSpan: 0.000045, phase: 0 },
  { id: 'clifford-oblique', family: 'clifford', duration: 43, center: [0, 0], span: 4, endSpan: 4, phase: 0.4 },
  { id: 'cubic-crown', family: 'multibrot', duration: 47, center: [0.173, 0.755], span: 2.7, endSpan: 0.006, phase: 0 },
  { id: 'julia-dendrite', family: 'julia', duration: 49, center: [0, 0], span: 3.1, endSpan: 0.045, constant: [-0.8, 0.156], phase: 0 },
  { id: 'hopf-latitudes', family: 'hopf', duration: 57, center: [0, 0], span: 4, endSpan: 4, phase: 0.8 },
  { id: 'elephant', family: 'mandelbrot', duration: 46, center: [0.274, 0.482], span: 2.8, endSpan: 0.003, phase: 0 },
  { id: 'cubic-branch', family: 'multibrot', duration: 45, center: [-0.413, 0.602], span: 2.8, endSpan: 0.006, phase: 0 },
  { id: 'julia-spiral', family: 'julia', duration: 48, center: [0.23, 0.05], span: 2.9, endSpan: 0.035, constant: [-0.7269, 0.1889], phase: 0 },
  { id: 'clifford-meridian', family: 'clifford', duration: 51, center: [0, 0], span: 4, endSpan: 4, phase: 1.6 },
  { id: 'hopf-equator', family: 'hopf', duration: 46, center: [0, 0], span: 4, endSpan: 4, phase: 2.2 },
];
export const transitionSeconds = 6;
export const isFractal = (s: Scene) => s.family === 'mandelbrot' || s.family === 'multibrot' || s.family === 'julia';
export function trajectory(scene: Scene, elapsed: number) {
  const progress = Math.max(0, Math.min(1, elapsed / scene.duration));
  const span = scene.span * Math.pow(scene.endSpan / scene.span, progress);
  // Stay well above float32 spacing at the chosen center; recycle the scene
  // instead of magnifying roundoff. This is curated zoom, not perturbation.
  const precisionLimit = Math.max(0.00002, Math.max(...scene.center.map(Math.abs)) * 0.000025);
  return { span: Math.max(span, precisionLimit), progress, exhausted: span <= precisionLimit };
}

export class SceneCycle {
  index = 0;
  elapsed = 0;
  poorSamples = 0;
  constructor(index = 0) { this.index = ((index % scenes.length) + scenes.length) % scenes.length; }
  get current() { return scenes[this.index]; }
  get incoming() { return scenes[(this.index + 1) % scenes.length]; }
  get blend() {
    const t = Math.max(0, Math.min(1, (this.elapsed - this.current.duration + transitionSeconds) / transitionSeconds));
    return t * t * (3 - 2 * t);
  }
  advance(dt: number) {
    this.elapsed += Math.max(0, Math.min(dt, 0.15));
    if (trajectory(this.current, this.elapsed).exhausted && this.elapsed < this.current.duration - transitionSeconds) {
      this.elapsed = this.current.duration - transitionSeconds;
    }
    if (this.elapsed >= this.current.duration) {
      this.elapsed -= this.current.duration;
      // Incoming scene has already advanced through its fade-in.
      this.elapsed += transitionSeconds;
      this.index = (this.index + 1) % scenes.length;
      this.poorSamples = 0;
    }
  }
  observeComplexity(contrast: number, coverage: number) {
    if (!isFractal(this.current) || this.blend > 0 || this.elapsed < 9) return;
    this.poorSamples = contrast < 0.045 || coverage < 0.025 || (coverage > 0.98 && contrast < 0.07) ? this.poorSamples + 1 : 0;
    if (this.poorSamples >= 2) this.elapsed = Math.max(this.elapsed, this.current.duration - transitionSeconds);
  }
}

export type Vec4 = readonly [number, number, number, number];
export function torusPoint(u: number, v: number, alpha = Math.PI / 4): Vec4 {
  return [Math.cos(alpha) * Math.cos(u), Math.cos(alpha) * Math.sin(u), Math.sin(alpha) * Math.cos(v), Math.sin(alpha) * Math.sin(v)];
}
export function hopfPoint(theta: number, phi: number, t: number): Vec4 {
  return torusPoint(t, t + phi, theta / 2);
}
// Same SO(4) plane rotations and pole-safe stereographic projection as the shader.
export function project4(point: Vec4, angle: number): readonly [number, number, number] {
  const [x, y, z, w] = point, c = Math.cos(angle), s = Math.sin(angle);
  const X = c * x - s * w, W = s * x + c * w;
  const Y = Math.cos(angle * 0.61) * y - Math.sin(angle * 0.61) * z;
  const Z = Math.sin(angle * 0.61) * y + Math.cos(angle * 0.61) * z;
  const scale = 1 / Math.max(0.08, 1 - W);
  return [X * scale, Y * scale, Z * scale];
}

export function renderBudget(width: number, height: number, dpr: number, quality: number) {
  const q = Math.max(0, Math.min(2, quality));
  const scale = Math.min(1, 1440 / Math.max(1, width), 1000 / Math.max(1, height));
  const cell = [12, 10, 9][q];
  const columns = Math.max(16, Math.ceil(width * scale / cell));
  const rows = Math.max(16, Math.ceil(height * scale / cell));
  const density = Math.min(1.5, dpr, Math.sqrt(2100000 / Math.max(1, width * height))) * [0.65, 0.85, 1][q];
  return { columns, rows, cell, width: columns * cell, height: rows * cell, density, iterations: [160, 240, 360][q], samples: [1.5, 2, 3][q] };
}
