// Deterministic, spatially coherent waves: no per-frame random density changes.
export const PHYSICS_KEY = 'phoxy.index.physics.v1';
export function wind(x: number, y: number, time: number) {
  return Math.sin(x * 1.7 + time * 0.19 + Math.sin(y * 2.1 - time * 0.07)) * 0.58
    + Math.sin(y * 1.3 - time * 0.11 + x * 0.6) * 0.27
    + Math.sin(x * 3.1 + y * 0.9 + time * 0.043) * 0.15;
}
export type Spring = { position: number; velocity: number };
export function stepSpring(state: Spring, force: number, elapsed: number, bound: number): Spring {
  let { position, velocity } = state;
  let remaining = Math.max(0, Math.min(elapsed, 0.05));
  while (remaining > 0) {
    const dt = Math.min(remaining, 1 / 120);
    velocity += (force * 18 - position * 18 - velocity * 10) * dt;
    position += velocity * dt;
    if (Math.abs(position) > bound) { position = Math.sign(position) * bound; velocity = 0; }
    remaining -= dt;
  }
  return { position, velocity };
}
export function physicsEnabled(saved: string | null, reduced: boolean) {
  return !reduced && saved !== 'off';
}
