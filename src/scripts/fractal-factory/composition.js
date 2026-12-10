// Sample-clock composition. No main-thread timer or per-note buffer generation.
const ranges = [[0,4],[4,4],[8,3],[11,4],[15,4],[19,3],[22,3]];
export class Composer {
  constructor(library, seed) {
    this.lib = library; this.seed = seed >>> 0 || 1; this.randomState = this.seed;
    this.step = 0; this.until = 0; this.generation = 0; this.motif = 0;
    this.progression = 0; this.arrangement = 0; this.rhythm = 0; this.scale = 0;
    this.transpose = 0; this.fragment = 8; this.reversed = false; this.octave = 0;
    this.pendingSeed = 0; this.patchOffset = 0; this.morph = 0;
    this.memory = new Int8Array(4).fill(-1); this.memoryIndex = 0;
    this.events = new Uint32Array(7); this.lastTransition = 0;
    this.family = 0;
  }
  random() {
    let x = this.randomState; x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.randomState = x >>> 0; return this.randomState / 4294967296;
  }
  select(length, previous) { return (previous + 1 + Math.floor(this.random() * Math.max(1,length - 1))) % length; }
  pitch(degree, octave = 0) {
    const scale = this.lib.scales[this.scale], n = scale.length;
    return 38 + this.transpose + scale[((degree % n) + n) % n] + 12 * (Math.floor(degree / n) + octave);
  }
  play(synth, family, degree, duration, velocity, math) {
    const range = ranges[family];
    const index = range[0] + (this.patchOffset + this.family + this.generation) % range[1];
    synth.note(index, this.pitch(degree, family === 0 ? -1 : family === 2 ? 1 + this.octave : 0), duration, velocity, (this.random()*2-1)*0.65+(math.transform-0.5)*0.5, this.morph);
    this.events[family]++;
  }
  tick(synth, p, math, rate, frozen) {
    const beat = 60 / p.tempo;
    if (!frozen && this.step % 16 === 0) this.family = math.family;
    if (this.step % 16 === 0 && this.pendingSeed) {
      this.seed = this.pendingSeed; this.randomState = this.pendingSeed; this.pendingSeed = 0;
      // Old voices and effects continue; only the next phrase changes.
      this.generation++; this.motif = this.select(this.lib.motifs.length,this.motif);
      this.progression = this.select(this.lib.progressions.length,this.progression);
    }
    const evolutionBars = Math.round(8 + (1 - p.evolution / 100) * 24);
    if (!frozen && this.step && this.step % (16 * evolutionBars) === 0) {
      let candidate = this.select(this.lib.motifs.length,this.motif);
      if (candidate === this.memory[this.memoryIndex]) candidate = (candidate + 1) % this.lib.motifs.length;
      this.memory[this.memoryIndex] = this.motif; this.memoryIndex = (this.memoryIndex + 1) % 4;
      this.motif = candidate; this.generation++; this.patchOffset++;
      this.morph = this.random() * p.mutation / 100;
      this.reversed = this.random() < p.mutation / 140;
      this.fragment = this.random() < p.mutation / 180 ? 4 : 8;
      this.octave = this.random() < 0.25 ? -1 : 0;
      this.rhythm = this.select(this.lib.rhythms.length,this.rhythm);
      this.scale = math.family >= 3 ? 0 : this.random() < 0.6 ? 1 : 2;
      if (this.generation % 2 === 0) {
        this.arrangement = (this.arrangement + 1) % this.lib.arrangements.length;
        this.progression = this.select(this.lib.progressions.length,this.progression);
      }
      if (this.generation % 3 === 0) this.transpose = [0,5,-2][Math.floor(this.random()*3)];
    }
    const arrangement = this.lib.arrangements[this.arrangement];
    const progression = this.lib.progressions[this.progression];
    const transition = this.lib.transitions[math.family % this.lib.transitions.length];
    // Transition contributes a common-tone substitution at phrase boundaries.
    const root = progression[(Math.floor(this.step / 32) + (math.transition > 0.5 ? transition.substitution : 0)) % progression.length];
    const density = p.density / 100 * arrangement.density * (0.7 + math.complexity * 0.6);
    if (this.step % 16 === 0) {
      const voicing = this.lib.voicings[(math.family + Math.floor(this.step/128)) % this.lib.voicings.length];
      for (let i = 0; i < voicing.length; i++) this.play(synth,1,root+voicing[i],beat*9,0.85,math);
      if (this.random() < arrangement.voice) this.play(synth,3,root+4,beat*7,0.7,math);
    }
    if (this.step % 8 === 0 || (this.step % 8 === 5 && this.random() < density)) this.play(synth,0,root,beat*2.5,0.9,math);
    const motif = this.lib.motifs[this.motif];
    const index = this.step % this.fragment, degree = motif[this.reversed ? this.fragment - 1 - index : index];
    if (degree >= 0 && this.step % 2 === 0 && this.random() < density) this.play(synth,2,root+degree,beat*(0.8+this.random()*(1-math.symmetry*0.65)),0.65,math);
    const rhythm = this.lib.rhythms[this.rhythm];
    if (rhythm[this.step % 8] && this.random() < arrangement.beat * p.motion/100 * (0.5+math.velocity)) this.play(synth,4,root,0.08,0.8,math);
    if (this.step % 16 === 12 && this.random() < density * 0.7) this.play(synth,6,root+2,beat*2,0.7,math);
    if (math.transition > 0.1 && this.lastTransition <= 0.1) this.play(synth,5,root+4,beat*3,transition.reflection,math);
    this.lastTransition = math.transition;
    this.step++; this.until += rate * beat / 2;
  }
}
