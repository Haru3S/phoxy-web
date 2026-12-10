const TAU = Math.PI * 2;
const table = new Float32Array(4097);
for (let i = 0; i < table.length; i++) table[i] = Math.sin(i / 4096 * TAU);
export function sine(phase) { const x = (phase - Math.floor(phase)) * 4096, i = x | 0; return table[i] + (table[i+1]-table[i])*(x-i); }
export class Synth {
  constructor(rate, patches, modulations) {
    this.rate = rate; this.patches = patches; this.time = 0; this.noise = 837291;
    this.voices = Array.from({length:32},()=>({active:false,age:0,length:0,phase:0,second:0,filter:0,coefficient:0,pan:0,panL:0,panR:0,frequency:0,velocity:0,patch:0,morph:0,detune:0,drive:1,modulation:0}));
    this.left = 0; this.right = 0; this.sendL = 0; this.sendR = 0; this.dropped = 0;
    this.modulations = modulations;
  }
  note(patch, midi, duration, velocity, pan, morph=0) {
    let v;for(let i=0;i<this.voices.length;i++)if(!this.voices[i].active){v=this.voices[i];break;}
    if (!v) { this.dropped++; return; } // Never steal a live voice with a discontinuity.
    const p = this.patches[patch];
    const next=this.patches[patch+1]?.family===p.family?this.patches[patch+1]:p;
    v.active=true; v.age=0; v.length=duration+p.attack+p.release; v.phase=0; v.second=0;
    v.filter=0; v.band=0; v.low=0; v.frequency=440*Math.pow(2,(midi-69)/12);
    v.velocity=velocity; v.patch=patch; v.morph=morph;
    v.pan=pan;v.detune=p.detune+(next.detune-p.detune)*morph;
    v.drive=p.drive+(next.drive-p.drive)*morph;v.modulation=p.modulation+(next.modulation-p.modulation)*morph;
    v.panL=Math.sqrt((1-pan*0.65)/2);v.panR=Math.sqrt((1+pan*0.65)/2);
  }
  prepare(p, math) {
    const t=this.time/this.rate;
    for (const v of this.voices) if (v.active) {
      const patch=this.patches[v.patch], next=this.patches[v.patch+1]?.family===patch.family?this.patches[v.patch+1]:patch;
      const brightness=patch.brightness+(next.brightness-patch.brightness)*v.morph;
      // Incommensurate rates continue evolving inside held notes.
      const modulation=this.modulations[v.patch%this.modulations.length];
      const pan=Math.max(-0.95,Math.min(0.95,v.pan*0.65+0.18*sine(t*0.037+v.patch*0.17)*p.motion/100));
      v.panL=Math.sqrt((1-pan)/2);v.panR=Math.sqrt((1+pan)/2);
      const movement=1+modulation.depth*sine(t*modulation.rate+v.patch*0.13)*p.motion/100+0.18*sine(t*0.113+v.panL);
      v.coefficient=1-Math.exp(-TAU*Math.min(this.rate*0.18,brightness*movement*(0.6+math.depth*0.5))/this.rate);
    }
  }
  sample() {
    let l=0,r=0,sl=0,sr=0;
    this.noise^=this.noise<<13;this.noise^=this.noise>>>17;this.noise^=this.noise<<5;
    const noise=(this.noise>>>0)/2147483648-1, dt=1/this.rate;
    for (const v of this.voices) if (v.active) {
      const p=this.patches[v.patch], age=v.age;
      if (age>=v.length) {v.active=false;continue;}
      const attack=Math.min(1,age/p.attack),release=Math.min(1,(v.length-age)/p.release);
      let envelope=attack*release;
      const f=v.frequency, phase=v.phase, second=v.second;
      let x=0;
      if(p.family===0) x=(sine(phase)+0.32*sine(phase*2)+0.12*sine(phase*3))*(0.82+0.18*sine(age*(p.name==='Pulsating'?3.1:0.17)));
      else if(p.family===1) x=0.55*sine(phase)+0.3*sine(second)+0.18*sine(phase*2)+0.08*sine(phase*3);
      else if(p.family===2) {x=sine(phase+0.10*v.modulation*sine(phase*2))*0.9;envelope*=Math.exp(-age*1.15);}
      else if(p.family===3) {
        // Harmonic carriers near two moving formants, plus breath. No speech.
        const formant=Math.max(2,Math.round((650+140*sine(age*0.137))/f));
        x=0.4*sine(phase)+0.23*sine(phase*formant)+0.15*sine(phase*(formant+2))+noise*(p.name==='Whisper'?0.34:0.04);
        if(p.name==='Fragmented')envelope*=0.65+0.35*sine(age*2.7);
      } else if(p.family===4) {
        const variant=v.patch-15;
        x=variant===0?sine(phase)*Math.exp(-age*7):variant===1?noise:variant===2?noise*0.6+sine(phase*6)*0.3:sine(phase+0.3*sine(phase*2.71))+0.3*sine(phase*4.13);
        envelope*=Math.exp(-age*(variant===3?4:15));
      } else x=0.5*sine(phase+0.15*sine(second))+noise*0.12;
      v.phase=(phase+f*dt*(p.family===4&&v.patch===15?0.4+2*Math.exp(-age*28):1))%1;
      v.second=(second+f*(1+v.detune)*dt)%1;
      v.filter+=v.coefficient*(x-v.filter);
      // Gentle controlled saturation; no unbounded resonance or feedback.
      x=v.filter*v.drive; x=x/(1+Math.abs(x)*0.35);
      x*=envelope*p.gain*v.velocity;
      const a=x*v.panL,b=x*v.panR;
      l+=a;r+=b;sl+=a*p.send;sr+=b*p.send;v.age+=dt;
    }
    this.left=l;this.right=r;this.sendL=sl;this.sendR=sr;this.time++;
  }
}
