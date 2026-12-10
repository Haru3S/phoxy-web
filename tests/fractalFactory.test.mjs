import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';
import { FactoryDSP } from '../src/scripts/fractal-factory/dsp.js';
import { Synth } from '../src/scripts/fractal-factory/synthesis.js';
// Bundle TS data without introducing a production/test runtime dependency.
const load = async path => {
  const r=await build({entryPoints:[path],bundle:true,write:false,format:'esm',platform:'node'});
  return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
};
const {library,defaults,controls}=await load('src/scripts/fractal-factory/material.ts');
const {interpret}=await load('src/scripts/fractal-factory/interpretation.ts');
const make=(seed=8192)=>{const d=new FactoryDSP(24000,library,defaults,seed);d.update({enabled:true});return d;};
function render(d,seconds) {const l=new Float32Array(128),r=new Float32Array(128);let energy=0,peak=0,delta=0,last=0;for(let n=0;n<seconds*d.rate;n+=l.length){d.process(l,r);for(let i=0;i<l.length;i++){assert(Number.isFinite(l[i])&&Number.isFinite(r[i]));energy+=l[i]*l[i]+r[i]*r[i];peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));delta=Math.max(delta,Math.abs(l[i]-last));last=l[i];}}return {energy,peak,delta,l,r};}
test('curated library covers every requested family and patch and exact initial controls',()=>{
  assert.equal(library.patches.length,25);assert.equal(new Set(library.patches.map(p=>p.family)).size,7);
  assert.equal(controls.length,14);assert.equal(defaults.volume,65);assert.equal(defaults.tempo,80);
  assert.deepEqual(Object.values(defaults),[65,75,40,65,65,80,38,82,24,85,85,34,45,42]);
});
test('every patch produces finite nonzero output with bounded polyphony',()=>{
  for(let i=0;i<library.patches.length;i++){
    const s=new Synth(24000,library.patches,library.modulations);s.note(i,48,0.25,1,0,0.5);s.prepare(defaults,{depth:0.5});
    let energy=0;for(let n=0;n<24000;n++){s.sample();assert(Number.isFinite(s.left));energy+=s.left*s.left;}
    assert(energy>0.0001,library.patches[i].name);
  }
  const d=make();for(let i=0;i<40;i++)d.synth.note(4,48,10,1,0);assert.equal(d.synth.voices.filter(v=>v.active).length,32);assert.equal(d.synth.dropped,8);
});
test('same seed reproduces samples; changed seed varies composed material',()=>{
  const a=render(make(),12),b=render(make(),12),c=render(make(719),12);
  assert.deepEqual(a.l,b.l);assert.equal(a.energy,b.energy);assert.notDeepEqual(a.l,c.l);
});
test('mute ramps to silence, bypass preserves dry synthesis and effects tails resume',()=>{
  const d=make();render(d,10);d.update({enabled:false});const muted=render(d,3);assert(muted.peak<0.4);assert(Math.max(...muted.l.map(Math.abs))<1e-8);
  d.update({enabled:true,bypass:true});assert(render(d,3).energy>0.1);assert(d.effects.wet<0.00001);
  d.update({bypass:false});assert(render(d,3).energy>0.1);assert(d.effects.wet>0.99);
});
test('freeze preserves patch and motif mutation; seed changes only at phrase boundary without resetting time',()=>{
  const d=make();d.composer.step=16*8-1;d.composer.until=0;d.update({parameters:{evolution:100},frozen:true});
  render(d,3);assert.equal(d.composer.generation,0);
  d.update({seed:12345});const before=d.totalSamples;render(d,8);assert.equal(d.composer.seed,12345);assert(d.totalSamples>before);
  d.update({frozen:false});d.composer.step=16*8;d.composer.until=0;d.parameters.evolution=100;d.target.evolution=100;
  render(d,0.1);assert(d.composer.generation>=2);
});
test('every effects parameter affects a reproducible signal, including concurrent reverse grains',()=>{
  const base=render(make(),9);
  for(const key of ['glitter','calm','shine','clouds','space','color','echo','reverse']){
    const d=make();d.parameters[key]=d.target[key]=key==='calm'?0:100;
    const output=render(d,9);assert.notEqual(output.energy,base.energy,key);
    assert(d.effects.grainsStarted>0);assert(d.effects.reversesStarted>0);
  }
});
test('extreme mix remains finite and peak protected, bounded buffers survive extended composition',()=>{
  const d=make();const arrays=[d.effects.l,d.effects.r,...d.effects.combs.map(c=>c.buffer),d.lookL,d.lookR];
  d.update({parameters:Object.fromEntries(controls.map(([k])=>[k,k==='tempo'?140:100])),math:{family:4,depth:1,velocity:1,complexity:1,transition:0.5}});
  const result=render(d,90);assert(result.peak<=0.780001);assert(result.energy>1);assert(d.effects.feedback<=0.8);
  assert.deepEqual(arrays,[d.effects.l,d.effects.r,...d.effects.combs.map(c=>c.buffer),d.lookL,d.lookR]);assert(d.synth.voices.length===32&&d.effects.grains.length===8);
});
test('mathematical mapping uses bounded native trajectory information and handles invalid metrics',()=>{
  const a=interpret({family:'mandelbrot',span:'0.001',startSpan:'3',zoomVelocity:'0.2',contrast:'0.3',blend:'0.5'});
  assert(a.depth>0.6&&a.depth<0.7);assert.equal(a.velocity,0.8);assert.equal(a.complexity,0.6);
  const b=interpret({family:'hopf',elapsed:'20',phase:'0.8'});assert.equal(b.symmetry,1);assert.equal(b.depth,0);assert.equal(b.velocity,0);
  for(const value of Object.values(interpret({span:'NaN',contrast:'Infinity'})))assert(Number.isFinite(value));
});
