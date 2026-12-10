import { sine } from './synthesis.js';
export class Effects {
  constructor(rate) {
    this.rate=rate;this.size=Math.ceil(rate*4);this.l=new Float32Array(this.size);this.r=new Float32Array(this.size);this.index=0;
    this.grains=Array.from({length:8},()=>({active:false,pos:0,age:0,length:0,speed:1,pan:0}));
    this.combs=[0.0713,0.0899,0.1137,0.1391].map(t=>({buffer:new Float32Array(Math.ceil(t*rate)),index:0,low:0}));
    this.countdown=0;this.reverseCountdown=0;this.grainsStarted=0;this.reversesStarted=0;
    this.left=0;this.right=0;this.lowL=0;this.lowR=0;this.time=0;this.feedback=0;
    this.randomState=192883;this.wet=1;this.outputL=0;this.outputR=0;
  }
  random(){let x=this.randomState;x^=x<<13;x^=x>>>17;x^=x<<5;this.randomState=x>>>0;return this.randomState/4294967296;}
  start(reverse,p) {
    let g;for(let i=0;i<this.grains.length;i++)if(!this.grains[i].active){g=this.grains[i];break;}if(!g)return;
    g.active=true;g.age=0;g.length=Math.round(this.rate*(reverse?0.9+this.random()*1.3:0.08+p.calm/100*0.35));
    g.speed=reverse?-1:this.random()<p.shine/100?2:0.85+this.random()*0.3;
    g.pos=(this.index-this.rate*(reverse?0.12:0.6+this.random()*0.7)+this.size)%this.size;
    g.pan=this.random();if(reverse)this.reversesStarted++;else this.grainsStarted++;
  }
  prepare(p,bypass) {
    this.wetTarget=bypass?0:1;
    this.feedback=0.3+p.clouds/100*0.5; // Always <= 0.8.
    this.tone=1-Math.exp(-2*Math.PI*(500+p.color/100*9000)/this.rate);
    this.delayL=Math.round(this.rate*0.371);this.delayR=Math.round(this.rate*0.509);
    this.p=p;
  }
  sample(l,r) {
    const p=this.p,i=this.index,n=this.size;
    this.wet+=(this.wetTarget-this.wet)*0.0007;
    if(--this.countdown<=0){if(p.glitter>0)this.start(false,p);this.countdown=this.rate*(0.18+(1-p.glitter/100)*0.9)*(0.8+this.random()*0.4);}
    if(--this.reverseCountdown<=0){if(p.reverse>0)this.start(true,p);this.reverseCountdown=this.rate*(1.6+(1-p.reverse/100)*7)*(0.8+this.random()*0.4);}
    let gl=0,gr=0;
    for(const g of this.grains)if(g.active){
      const pos=Math.floor(g.pos),next=(pos+1)%n,f=g.pos-pos;
      const sample=(this.l[pos]+(this.l[next]-this.l[pos])*f+this.r[pos]+(this.r[next]-this.r[pos])*f)*0.5;
      const env=0.5+0.5*sine(g.age/g.length-0.25); // Hann; zero at both ends.
      const gain=g.speed<0?p.reverse/100*0.38:p.glitter/100*0.25;
      gl+=sample*env*gain*(1-g.pan);gr+=sample*env*gain*g.pan;
      g.pos=(g.pos+g.speed+n)%n;if(++g.age>=g.length)g.active=false;
    }
    const dl=this.l[(i-this.delayL+n)%n],dr=this.r[(i-this.delayR+n)%n];
    this.lowL+=this.tone*(dl-this.lowL);this.lowR+=this.tone*(dr-this.lowR);
    // Delay stores forward source with bounded cross-feedback; grain returns are not re-fed.
    this.l[i]=Math.tanh(l+this.lowR*0.34*p.echo/100);
    this.r[i]=Math.tanh(r+this.lowL*0.34*p.echo/100);
    let rl=0,rr=0;
    for(let c=0;c<4;c++){
      const comb=this.combs[c],v=comb.buffer[comb.index];comb.low+=0.24*(v-comb.low);
      comb.buffer[comb.index]=(l+r)*0.22+comb.low*this.feedback;
      comb.index=(comb.index+1)%comb.buffer.length;
      if(c%2)rl+=v;else rr+=v;
    }
    const width=p.space/100;
    const wl=gl+this.lowL*p.echo/100*0.42+rl*p.clouds/100*0.4;
    const wr=gr+this.lowR*p.echo/100*0.42+rr*p.clouds/100*0.4;
    const mid=(wl+wr)*0.5,side=(wl-wr)*0.5*width;
    this.outputL+=this.tone*(mid+side-this.outputL);this.outputR+=this.tone*(mid-side-this.outputR);
    this.left=this.outputL*this.wet;this.right=this.outputR*this.wet;
    this.index=(i+1)%n;this.time++;
  }
}
