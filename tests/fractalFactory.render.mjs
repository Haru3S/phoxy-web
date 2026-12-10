// Offline render of the EXACT worklet DSP, not a separate Web Audio mock.
// Output and FFmpeg measurements stay in ignored local reports.
import { mkdir, open, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { FactoryDSP } from '../src/scripts/fractal-factory/dsp.js';
const result=await build({entryPoints:['src/scripts/fractal-factory/material.ts'],bundle:true,write:false,format:'esm'});
const {library,defaults}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
const output='docs/reports/fractal-factory';await mkdir(output,{recursive:true});
const rate=48000, seconds=Number(process.env.FACTORY_RENDER_SECONDS||180);
const scenarios=[['default',defaults],['maximum-volume',{...defaults,volume:100}],['dense-extreme',Object.fromEntries(Object.keys(defaults).map(k=>[k,k==='tempo'?140:100]))]];
const measurements=[];
for(const [name,parameters] of scenarios){
  const duration=name==='default'?Math.max(600,seconds):seconds;
  const engine=new FactoryDSP(rate,library,parameters,945781);engine.update({enabled:true});
  const file=await open(`${output}/${name}.wav`,'w'), frames=Math.floor(duration*rate);
  const header=Buffer.alloc(44);header.write('RIFF');header.writeUInt32LE(36+frames*8,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);header.writeUInt16LE(3,20);header.writeUInt16LE(2,22);header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*8,28);header.writeUInt16LE(8,32);header.writeUInt16LE(32,34);header.write('data',36);header.writeUInt32LE(frames*8,40);await file.write(header);
  const l=new Float32Array(128),r=new Float32Array(128),pcm=Buffer.alloc(128*8*512);let offset=0,peak=0,delta=0,last=0;
  const timings=[],start=performance.now();let family=-1,silentBlocksAfterWarmup=0;
  for(let frame=0;frame<frames;frame+=128){
    const next=Math.floor(frame/rate/45)%5;
    if(next!==family){family=next;engine.update({math:{family,depth:0.7,velocity:0.8,complexity:0.9,symmetry:family>=3?1:0.4,transform:0.7,transition:0.8}});}
    const t=performance.now();engine.process(l,r);timings.push(performance.now()-t);
    const count=Math.min(128,frames-frame);
    let blockPeak=0;
    for(let i=0;i<count;i++){peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));blockPeak=Math.max(blockPeak,Math.abs(l[i]),Math.abs(r[i]));delta=Math.max(delta,Math.abs(l[i]-last));last=l[i];pcm.writeFloatLE(l[i],offset);pcm.writeFloatLE(r[i],offset+4);offset+=8;}
    if(frame>rate*10&&blockPeak<1e-7)silentBlocksAfterWarmup++;
    if(offset===pcm.length){await file.write(pcm);offset=0;}
  }
  if(offset)await file.write(pcm.subarray(0,offset));await file.close();
  const elapsed=performance.now()-start;timings.sort((a,b)=>a-b);
  const ff=spawnSync('ffmpeg',['-hide_banner','-nostats','-i',`${output}/${name}.wav`,'-af','ebur128=peak=true','-f','null','-'],{encoding:'utf8',maxBuffer:8e6});
  if(ff.error||ff.status!==0)throw ff.error||Error(ff.stderr);
  const summary=ff.stderr.slice(ff.stderr.lastIndexOf('Summary:'));await writeFile(`${output}/${name}-loudness.txt`,summary);
  const integrated=Number(summary.match(/I:\s*([-\d.]+) LUFS/)?.[1]);const truePeak=Number(summary.match(/Peak:\s*([-\d.]+) dBFS/)?.[1]);
  measurements.push({name,seconds:duration,rate,seed:945781,integratedLUFS:integrated,truePeakDBTP:truePeak,samplePeak:peak,maxSampleDelta:delta,silentBlocksAfterWarmup,
    elapsedMs:elapsed,renderRealtimeRatio:elapsed/(duration*1000),blockMs:{median:timings[Math.floor(timings.length*.5)],p99:timings[Math.floor(timings.length*.99)],max:timings.at(-1),budget:128/rate*1000},telemetry:engine.telemetry()});
  console.log(JSON.stringify(measurements.at(-1)));
}
await writeFile(`${output}/audio-measurements.json`,JSON.stringify(measurements,null,2));
