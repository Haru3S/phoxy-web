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

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const MAX_PARTICLES = 36;
export type Particle = { x: number; y: number; vx: number; vy: number; depth: number; age: number; life: number; seed: number; cycle: number };
export type Environment = { time: number; cursor: number; target: number; gustStrength: number; particles: Particle[] };
// An optional future audio envelope can modulate this scalar, not individual blades.
export function setGustStrength(state: Environment, strength: number) {
  state.gustStrength = Number.isFinite(strength) ? clamp(strength, 0, 2) : 1;
}

export function hash(x: number, y = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function cursorForce(x: number, width: number) {
  if (!Number.isFinite(x) || !Number.isFinite(width) || width <= 0) return 0;
  const u = clamp(2 * x / width - 1, -1, 1);
  return 0.85 * u * Math.abs(u);
}

export function environmentalWind(state: Environment, x: number, y: number) {
  return clamp(wind(x, y, state.time) * 0.3 + state.cursor, -1, 1);
}

function resetParticle(p: Particle) {
  p.x = hash(p.seed, p.cycle + 3);
  p.y = hash(p.seed, p.cycle + 7);
  p.depth = 0.2 + hash(p.seed, 9) * 0.8;
  p.life = 24 + hash(p.seed, p.cycle + 11) * 34;
  p.age = 0; p.vx = 0; p.vy = 0;
}

export function createEnvironment(): Environment {
  const particles = Array.from({ length: MAX_PARTICLES }, (_, seed) => {
    const p: Particle = { x: 0, y: 0, vx: 0, vy: 0, depth: 0, age: 0, life: 0, seed: seed + 1, cycle: 0 };
    resetParticle(p);
    p.age = hash(seed, 17) * p.life;
    return p;
  });
  return { time: 0, cursor: 0, target: 0, gustStrength: 1, particles };
}

export function stepEnvironment(state: Environment, elapsed: number) {
  const dt = clamp(elapsed, 0, 0.05);
  state.time += dt;
  state.cursor += (clamp(state.target, -0.85, 0.85) - state.cursor) * (1 - Math.exp(-dt / 0.85));
  for (const p of state.particles) {
    p.age += dt;
    if (p.age >= p.life) { p.cycle++; resetParticle(p); }
    const breeze = environmentalWind(state, p.x * 5, p.y * 3);
    const inertia = 1 - Math.exp(-dt / (1 + p.depth));
    p.vx += (breeze * (0.008 + p.depth * 0.015) - p.vx) * inertia;
    p.vy += (Math.sin(state.time * 0.13 + p.seed * 2.4) * 0.002 - p.vy) * inertia;
    // Periodic space, with edge attenuation in the renderer hiding wrapping.
    p.x = (p.x + p.vx * dt + 1) % 1;
    p.y = (p.y + p.vy * dt + 1) % 1;
  }
}
