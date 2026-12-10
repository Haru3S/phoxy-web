import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';
import { runInNewContext } from 'node:vm';
const result=await build({entryPoints:['src/scripts/fractal-factory/browser.ts'],bundle:true,write:false,format:'iife',globalName:'factory',plugins:[{
  name:'worklet-url',setup(b){b.onResolve({filter:/processor\.js\?worker&url$/},()=>({path:'url',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export default "/worklet.js"'}));},
}]});
function harness({pending=false,fail=false}={}) {
  const contexts=[],nodes=[],states=[];let release;
  class Context {
    state='suspended';onstatechange=null;destination={};
    constructor(){contexts.push(this);this.audioWorklet={addModule:()=>fail?Promise.reject(Error('unsupported')):pending?new Promise(resolve=>release=resolve):Promise.resolve()};}
    async resume(){this.state='running';this.onstatechange?.();}
    async suspend(){this.state='suspended';this.onstatechange?.();}
    async close(){this.state='closed';queueMicrotask(()=>this.onstatechange?.());}
  }
  class Node {
    messages=[];disconnected=false;closed=false;port={postMessage:m=>this.messages.push(m),close:()=>this.closed=true};
    constructor(){nodes.push(this);}connect(){}disconnect(){this.disconnected=true;}
  }
  const scope={AudioContext:Context,AudioWorkletNode:Node,crypto:{getRandomValues:array=>{array[0]=123;return array;}}};
  runInNewContext(result.outputFiles[0].text,scope);
  const audio=new scope.factory.FactoryAudio(()=>{},s=>states.push(s));
  return {audio,contexts,nodes,states,release:()=>release()};
}
test('no context exists before explicit enable; mute, suspension and disposal own their resources',async()=>{
  const h=harness();assert.equal(h.contexts.length,0);await h.audio.enable();assert.equal(h.contexts.length,1);assert.equal(h.nodes.length,1);
  assert(h.nodes[0].messages.at(-1).enabled);await h.audio.visibility(true);assert.equal(h.contexts[0].state,'suspended');
  await h.audio.visibility(false);assert.equal(h.contexts[0].state,'running');h.audio.mute();assert(!h.nodes[0].messages.at(-1).enabled);
  await h.audio.visibility(true);await h.audio.visibility(false);assert.equal(h.contexts[0].state,'suspended','muted audio is not resumed on visibility');
  h.audio.dispose();h.audio.dispose();assert(h.nodes[0].disconnected&&h.nodes[0].closed);assert.equal(h.contexts[0].state,'closed');
  await h.audio.enable();assert.equal(h.contexts.length,1,'disposed controller cannot create a new context');
});
test('pending worklet initialization cannot create nodes after navigation',async()=>{
  const h=harness({pending:true}),request=h.audio.enable();await Promise.resolve();h.audio.dispose();h.release();await request;
  assert.equal(h.nodes.length,0);assert.equal(h.contexts[0].state,'closed');
});
test('worklet failure releases its context and remains retryable',async()=>{
  const h=harness({fail:true});await h.audio.enable();assert.equal(h.contexts[0].state,'closed');assert.equal(h.audio.requested,false);assert(h.states.includes('failed'));
  await Promise.resolve();assert.equal(h.states.at(-1),'failed','closed context cannot overwrite retryable failure');
  await h.audio.enable();assert.equal(h.contexts.length,2);assert.equal(h.contexts[1].state,'closed');
});
test('muting during initialization does not later start playback',async()=>{
  const h=harness({pending:true}),request=h.audio.enable();await Promise.resolve();h.audio.mute();h.release();await request;
  assert.equal(h.nodes[0].messages.at(-1).enabled,false);h.audio.dispose();
});
test('processor failure releases the broken node and a retry creates a fresh engine',async()=>{
  const h=harness();await h.audio.enable();h.nodes[0].onprocessorerror();await Promise.resolve();
  assert(h.nodes[0].disconnected&&h.nodes[0].closed);assert.equal(h.contexts[0].state,'closed');assert.equal(h.states.at(-1),'failed');
  await h.audio.enable();assert.equal(h.nodes.length,2);assert.equal(h.contexts.length,2);assert(h.nodes[1].messages.at(-1).enabled);h.audio.dispose();
});
