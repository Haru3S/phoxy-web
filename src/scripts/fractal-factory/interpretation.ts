export interface MathematicalState {
  family: number; depth: number; velocity: number; complexity: number;
  symmetry: number; transform: number; transition: number;
}
const bound = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
// Only renderer-owned CPU state and its EXISTING sparse contrast estimate.
// Symmetry is a family property, not a claim of measured pixel symmetry.
export function interpret(data: DOMStringMap): MathematicalState {
  const family = ['mandelbrot','multibrot','julia','clifford','hopf'].indexOf(data.family || '');
  const span = Number(data.span), start = Number(data.startSpan), elapsed = Number(data.elapsed) || 0;
  return {
    family: Math.max(0, family),
    depth: bound(span > 0 && start > 0 ? Math.log(start / span) / 12 : 0),
    velocity: bound(Number(data.zoomVelocity) / 0.25),
    complexity: data.contrast === undefined ? 0.4 : bound(Number(data.contrast) * 2),
    symmetry: family >= 3 ? 1 : family === 1 ? 0.75 : 0.35,
    transform: family >= 3 ? bound((Math.sin(elapsed * 0.075 + Number(data.phase || 0)) + 1) / 2) : 0.5,
    transition: bound(Number(data.blend)),
  };
}
