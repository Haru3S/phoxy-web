// Seeded gradient Perlin noise. Terrain and blade anchors share this heightfield.
export const LANDSCAPE_SEED = 8129;
export const MAX_GRASS = 24000;
export function spatialRandom(x: number, z: number, seed = LANDSCAPE_SEED) {
  let n = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ seed;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function perlin(x: number, z: number) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const fade = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
  const dot = (dx: number, dz: number) => {
    const angle = spatialRandom(ix + dx, iz + dz) * Math.PI * 2;
    return Math.cos(angle) * (fx - dx) + Math.sin(angle) * (fz - dz);
  };
  const u = fade(fx), v = fade(fz), a = dot(0, 0), b = dot(1, 0), c = dot(0, 1), d = dot(1, 1);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
export function terrainHeight(x: number, z: number) {
  return perlin(x * 0.065, z * 0.065) * 1.9
    + perlin(x * 0.135 + 19, z * 0.135) * 0.65
    + perlin(x * 0.29, z * 0.29 + 7) * 0.18;
}
const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export function createGrassGeometry() {
  const terrain: number[] = [], indices: number[] = [], groups: number[][] = [[], [], []];
  const nx = 120, nz = 132;
  for (let z = 0; z <= nz; z++) for (let x = 0; x <= nx; x++) {
    const px = -45 + x * 90 / nx, pz = -8 + z * 100 / nz, y = terrainHeight(px, pz);
    const dx = (terrainHeight(px + 0.1, pz) - terrainHeight(px - 0.1, pz)) / 0.2;
    const dz = (terrainHeight(px, pz + 0.1) - terrainHeight(px, pz - 0.1)) / 0.2;
    terrain.push(px, y, pz, -dx, 1, -dz);
    if (x < nx && z < nz) {
      const i = z * (nx + 1) + x;
      indices.push(i, i + nx + 1, i + 1, i + 1, i + nx + 1, i + nx + 2);
    }
  }
  let count = 0;
  for (let iz = 0; iz < 250; iz++) for (let ix = 0; ix < 250; ix++) {
    const x = -42 + (ix + spatialRandom(ix, iz)) * 84 / 250;
    const z = -5 + (iz + spatialRandom(ix + 13, iz)) * 82 / 250;
    const patch = Math.max(0, Math.min(1, 0.5 + perlin(x * 0.16, z * 0.16) * 1.4));
    const distance = 1 - smoothstep(5, 76, z);
    if (spatialRandom(ix + 71, iz) > (0.1 + patch * 0.65) * (0.2 + distance * 0.8) || count >= MAX_GRASS) continue;
    // Stochastic overlaps blend complexity, instead of a hard LOD ring.
    const lodRandom = spatialRandom(ix, iz + 183);
    const lod = lodRandom > smoothstep(14, 32, z) ? 0 : lodRandom > smoothstep(34, 60, z) ? 1 : 2;
    const fade = 1 - smoothstep(40, 77, z);
    const height = (0.4 + spatialRandom(ix + 29, iz) * 0.8) * (0.6 + patch * 0.7) * fade;
    groups[lod].push(x, terrainHeight(x, z) - 0.025, z, height,
      0.025 + spatialRandom(ix + 39, iz) * 0.055, spatialRandom(ix, iz + 51) * Math.PI * 2,
      0.55 + spatialRandom(ix + 47, iz) * 0.9, spatialRandom(ix, iz + 63) * Math.PI * 2);
    count++;
  }
  return { terrain: new Float32Array(terrain), indices: new Uint32Array(indices),
    grass: groups.map(values => new Float32Array(values)), count };
}
