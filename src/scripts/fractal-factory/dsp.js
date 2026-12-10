import { Composer } from './composition.js';
import { Synth } from './synthesis.js';
import { Effects } from './effects.js';
export class FactoryDSP {
  constructor(rate,library,parameters,seed) {
    this.rate=rate;this.composer=new Composer(library,seed);this.synth=new Synth(rate,library.patches,library.modulations);this.effects=new Effects(rate);
    this.target={...parameters};this.parameters={...parameters};this.keys=Object.keys(parameters);
    this.math={family:0,depth:0,velocity:0,complexity:0.4,symmetry:0.35,transform:0.5,transition:0};this.mathTarget={...this.math};
    this.frozen=false;this.bypass=false;this.enabled=false;this.gain=0;this.envelope=0;this.limiter=0;
    this.peak=0;this.squares=0;this.samples=0;this.reduction=0;this.totalSamples=0;
    // 5ms stereo lookahead, bounded peak protector; output ceiling leaves intersample headroom.
    this.lookLength=Math.ceil(rate*0.005);this.lookL=new Float32Array(this.lookLength);this.lookR=new Float32Array(this.lookLength);this.lookIndex=0;this.protection=1;
    this.dcL=0;this.dcR=0;this.lastL=0;this.lastR=0;
  }
  update(message) {
    if(message.parameters)for(const key of this.keys){const v=message.parameters[key];if(Number.isFinite(v))this.target[key]=Math.max(key==='tempo'?40:0,Math.min(key==='tempo'?140:100,v));}
    if(message.math)for(const key in this.math){const v=message.math[key];if(Number.isFinite(v))this.mathTarget[key]=Math.max(0,Math.min(key==='family'?4:1,v));}
    if(typeof message.frozen==='boolean')this.frozen=message.frozen;
    if(typeof message.bypass==='boolean')this.bypass=message.bypass;
    if(typeof message.enabled==='boolean')this.enabled=message.enabled;
    if(message.seed)this.composer.pendingSeed=message.seed>>>0||1;
  }
  process(left,right) {
    const n=left.length, smooth=1-Math.exp(-n/(this.rate*0.18));
    for(const key of this.keys)this.parameters[key]+=(this.target[key]-this.parameters[key])*smooth;
    for(const key in this.math)this.math[key]+=(this.mathTarget[key]-this.math[key])*(1-Math.exp(-n/(this.rate*3)));
    this.math.family=this.mathTarget.family; // Discrete family changes only influence phrase choices.
    const p=this.parameters;
    this.synth.prepare(p,this.math);this.effects.prepare(p,this.bypass);
    for(let i=0;i<n;i++){
      if(this.composer.until<=0)this.composer.tick(this.synth,p,this.math,this.rate,this.frozen);
      this.composer.until--;
      this.synth.sample();this.effects.sample(this.synth.sendL,this.synth.sendR);
      const volume=Math.pow(p.volume/100,1.5)*(this.enabled?1:0);
      this.gain+=(volume-this.gain)*0.0005;
      let l=(this.synth.left+this.effects.left)*2.8,r=(this.synth.right+this.effects.right)*2.8;
      // DC blocker before mix dynamics and final peak protection.
      const dl=l-this.lastL+0.995*this.dcL,dr=r-this.lastR+0.995*this.dcR;
      this.lastL=l;this.lastR=r;this.dcL=dl;this.dcR=dr;l=dl;r=dr;
      const peak=Math.max(Math.abs(l),Math.abs(r));
      this.envelope+=(peak-this.envelope)*(peak>this.envelope?0.004:0.00005);
      const compress=this.envelope>0.36?Math.pow(0.36/this.envelope,0.55):1;
      // Calibrated bus makeup, independent of individual oscillator amplitudes.
      l*=compress*this.gain*1.18;r*=compress*this.gain*1.18;
      const demand=Math.max(Math.abs(l),Math.abs(r)),target=demand>0.78?0.78/demand:1;
      this.protection=target<this.protection?target:Math.min(1,this.protection+0.000015);
      const j=this.lookIndex;
      const outL=Math.max(-0.78,Math.min(0.78,this.lookL[j]*this.protection));
      const outR=Math.max(-0.78,Math.min(0.78,this.lookR[j]*this.protection));
      this.lookL[j]=l;this.lookR[j]=r;this.lookIndex=(j+1)%this.lookLength;
      left[i]=outL;right[i]=outR;
      this.peak=Math.max(this.peak,Math.abs(outL),Math.abs(outR));this.squares+=outL*outL+outR*outR;this.samples+=2;
      this.reduction=Math.max(this.reduction,1-this.protection);this.totalSamples++;
    }
  }
  telemetry() {
    const result={peak:this.peak,rms:Math.sqrt(this.squares/Math.max(1,this.samples)),limiter:this.reduction,
      generation:this.composer.generation,seed:this.composer.seed,pendingSeed:this.composer.pendingSeed,
      state:this.composer.lib.arrangements[this.composer.arrangement].name,
      voices:this.synth.voices.filter(v=>v.active).length,dropped:this.synth.dropped,
      grains:this.effects.grainsStarted,reverses:this.effects.reversesStarted,
      seconds:this.totalSamples/this.rate,events:Array.from(this.composer.events)};
    this.peak=0;this.squares=0;this.samples=0;this.reduction=0;return result;
  }
}
