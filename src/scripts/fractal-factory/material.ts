// Emergent Signals: original, portable composition data. No recordings or samples.
export const controls = [
  ['volume', 'Volume', 65, 0, 100, 'Composition'],
  ['mutation', 'Mutation', 75, 0, 100, 'Composition'],
  ['evolution', 'Evolution', 40, 0, 100, 'Composition'],
  ['motion', 'Motion', 65, 0, 100, 'Composition'],
  ['density', 'Density', 65, 0, 100, 'Composition'],
  ['tempo', 'Tempo', 80, 40, 140, 'Composition'],
  ['glitter', 'Glitter', 38, 0, 100, 'Granular & Spatial'],
  ['calm', 'Calm', 82, 0, 100, 'Granular & Spatial'],
  ['shine', 'Shine', 24, 0, 100, 'Granular & Spatial'],
  ['clouds', 'Clouds', 85, 0, 100, 'Granular & Spatial'],
  ['space', 'Space', 85, 0, 100, 'Granular & Spatial'],
  ['color', 'Color', 34, 0, 100, 'Granular & Spatial'],
  ['echo', 'Echo', 45, 0, 100, 'Temporal'],
  ['reverse', 'Reverse', 42, 0, 100, 'Temporal'],
] as const;
export type Parameter = typeof controls[number][0];
export type Parameters = Record<Parameter, number>;
export const defaults = Object.fromEntries(controls.map(([key,,value]) => [key, value])) as Parameters;
// family, name, brightness, detune, modulation, drive, gain, attack, release, send
const patch = (family: number, name: string, brightness: number, detune: number, modulation: number, drive: number, gain: number, attack: number, release: number, send: number) =>
  ({ family, name, brightness, detune, modulation, drive, gain, attack, release, send });
export const patches = [
  patch(0,'Submerged',260,0.002,0.2,1,0.24,0.12,1.2,0.06),
  patch(0,'Resonant',640,0.003,0.65,1.3,0.20,0.06,0.7,0.08),
  patch(0,'Pulsating',410,0.004,0.8,1.2,0.23,0.03,0.6,0.07),
  patch(0,'Overdriven',530,0.005,0.4,2.4,0.18,0.05,0.9,0.05),
  patch(1,'Spectral',2100,0.007,0.55,1,0.105,2.4,4.8,0.5),
  patch(1,'Hollow',1150,0.003,0.7,1,0.12,1.7,4,0.42),
  patch(1,'Warm',850,0.004,0.3,1.1,0.14,2.8,5.2,0.38),
  patch(1,'Detuned',1700,0.011,0.5,1.1,0.10,2,4.2,0.44),
  patch(2,'Electric',2400,0.001,0.8,1.1,0.19,0.012,1.8,0.23),
  patch(2,'Filtered',720,0.002,0.3,1,0.23,0.025,2.2,0.26),
  patch(2,'Degraded',1300,0.006,0.6,1.8,0.16,0.035,1.5,0.3),
  patch(3,'Phantom',1250,0.004,0.35,1,0.14,2.5,4.6,0.48),
  patch(3,'Formant',1800,0.003,0.65,1,0.12,1.4,3.2,0.42),
  patch(3,'Whisper',2400,0.001,0.8,1,0.10,1.8,4.2,0.5),
  patch(3,'Fragmented',1600,0.006,0.9,1.3,0.13,0.2,2.4,0.36),
  patch(4,'Hydraulic',350,0,0.8,1.4,0.29,0.004,0.45,0.04),
  patch(4,'Pneumatic',2600,0,0.9,1,0.14,0.006,0.24,0.12),
  patch(4,'Relay',1700,0,0.5,1.3,0.17,0.003,0.14,0.08),
  patch(4,'Metallic',4200,0.004,0.75,1,0.085,0.004,0.65,0.22),
  patch(5,'Residual',800,0.003,0.3,1,0.12,0.15,2.8,0.6),
  patch(5,'Displaced',1500,0.006,0.65,1,0.10,0.2,2.2,0.65),
  patch(5,'Ghost Field',1100,0.008,0.8,1,0.10,0.4,3.4,0.7),
  patch(6,'Diffuse',1000,0.004,0.3,1,0.09,0.5,2.4,0.6),
  patch(6,'Spectral Dust',2800,0.006,0.8,1,0.065,0.1,1.2,0.65),
  patch(6,'Fragmented',1800,0.009,0.65,1.2,0.08,0.08,1.8,0.55),
];
export const library = {
  patches,
  // Related minor/Dorian pitch collections; substitutions preserve common tones.
  progressions: [[0,5,3,0],[0,3,5,4],[0,4,1,3],[0,5,1,0]],
  scales: [[0,2,3,5,7,9,10],[0,2,3,5,7,8,10],[0,2,5,7,10,12,14]],
  voicings: [[0,2,4],[0,4,8],[2,4,6],[0,3,6]],
  motifs: [[0,2,4,2,-1,0,4,3],[0,0,3,2,4,2,1,-1],[4,2,1,0,2,3,2,0],[0,4,3,1,0,2,1,-1]],
  rhythms: [[1,0,0,0,0,0,1,0],[1,0,0,1,0,0,0,0],[1,0,0,0,1,0,0,1],[1,0,0,0,0,0,0,0]],
  arrangements: [
    {name:'Substrate',density:0.48,beat:0,voice:0.5},
    {name:'Interference',density:0.72,beat:0.45,voice:0.7},
    {name:'Machine room',density:0.85,beat:0.8,voice:0.25},
    {name:'Afterimage',density:0.4,beat:0,voice:0.9},
  ],
  modulations: [{rate:0.071,depth:0.28},{rate:0.113,depth:0.42},{rate:0.037,depth:0.6}],
  transitions: [{name:'Common tone',substitution:0,reflection:0.3},{name:'Suspension',substitution:1,reflection:0.65},{name:'Displacement',substitution:2,reflection:0.5}],
};
