import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';
import { runInNewContext } from 'node:vm';

const bundled = await build({entryPoints:['src/scripts/foxtrot/scenes.ts'],bundle:true,write:false,format:'iife',globalName:'math'});
const mathContext={};runInNewContext(bundled.outputFiles[0].text,mathContext);
const { scenes, SceneCycle, trajectory, torusPoint, hopfPoint, project4, renderBudget }=mathContext.math;

test('continuous lifecycle visits every scene repeatedly with finite bounded trajectories',()=>{
  const cycle=new SceneCycle(),visited=new Set();let previousBlend=0,previousIndex=0;
  for(let frame=0;frame<24*1800;frame++){
    cycle.advance(1/24);visited.add(cycle.current.id);
    const t=trajectory(cycle.current,cycle.elapsed);
    assert(Number.isFinite(t.span)&&t.span>0&&t.span<=cycle.current.span);
    assert(cycle.blend>=0&&cycle.blend<=1);
    if(cycle.index===previousIndex)assert(cycle.blend>=previousBlend);
    previousBlend=cycle.blend;previousIndex=cycle.index;
  }
  assert.equal(visited.size,scenes.length);
  assert.equal(new Set(scenes.map(s=>s.family)).size,5);
});
test('complexity exhaustion fades early while healthy and spatial scenes stay on course',()=>{
  const cycle=new SceneCycle();cycle.elapsed=12;
  cycle.observeComplexity(0.001,0);assert.equal(cycle.elapsed,12);
  cycle.observeComplexity(0.001,0);assert.equal(cycle.elapsed,cycle.current.duration-6);
  cycle.advance(0.1);assert(cycle.blend>0);
  const healthy=new SceneCycle();healthy.elapsed=12;
  for(let i=0;i<10;i++)healthy.observeComplexity(0.2,0.4);
  assert.equal(healthy.elapsed,12);
  const spatial=new SceneCycle(1);spatial.elapsed=12;
  for(let i=0;i<10;i++)spatial.observeComplexity(0,0);
  assert.equal(spatial.elapsed,12);
});
test('exponential zoom has constant logarithmic speed and guards numerical exhaustion',()=>{
  const scene=scenes[0],a=trajectory(scene,4).span,b=trajectory(scene,8).span,c=trajectory(scene,12).span;
  assert(Math.abs(b/a-c/b)<1e-10);
  const exhausted={...scene,endSpan:1e-15};assert(trajectory(exhausted,scene.duration).exhausted);
  const cycle=new SceneCycle();cycle.advance(100000);assert(cycle.elapsed<=0.15);
});
test('Clifford and Hopf parameterizations lie on S3 and Hopf fibers preserve their base point',()=>{
  for(let i=0;i<100;i++){
    const q=torusPoint(i*0.31,i*0.67);assert(Math.abs(q.reduce((sum,x)=>sum+x*x,0)-1)<1e-12);
    const t=1.1,phi=0.7,p=hopfPoint(t,phi,i*0.1);
    const real=2*(p[0]*p[2]+p[1]*p[3]),imag=2*(p[1]*p[2]-p[0]*p[3]);
    assert(Math.abs(real-Math.sin(t)*Math.cos(phi))<1e-12);
    assert(Math.abs(imag+Math.sin(t)*Math.sin(phi))<1e-12);
    assert(project4(q,i).every(Number.isFinite));
  }
  const p=torusPoint(0.4,0.8),a=project4(p,0),b=project4(p,1);
  assert(Math.abs(Math.hypot(...a)-Math.hypot(...b))>0.01,'4D rotation changes projected distance, beyond a 3D rigid rotation');
});
test('quality budgets bound retina/ultrawide outputs and lower iteration and grid costs',()=>{
  for(const [w,h,dpr]of[[390,844,3],[1440,1000,2],[7680,4320,4],[1,1,1]])for(let q=0;q<3;q++){
    const b=renderBudget(w,h,dpr,q);assert(b.columns>=16&&b.rows>=16);
    assert(b.width<=1452&&b.height<=1012);assert(b.density<=1.5);
    assert(w*h*b.density*b.density<=2100001);
    assert(b.iterations<=360&&b.samples<=3);
  }
  assert(renderBudget(1440,1000,1,0).columns<renderBudget(1440,1000,1,2).columns);
});

const controller=(await build({entryPoints:['src/scripts/foxtrot.ts'],bundle:true,write:false,format:'iife',globalName:'controller',plugins:[{
  name:'renderer-boundary',setup(b){b.onResolve({filter:/foxtrot\/renderer$/},()=>({path:'renderer',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const createRenderer=(...args)=>globalThis.__createRenderer(...args)'}));},
}]})).outputFiles[0].text;
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
function harness({reduced=false,delayed=false}={}){
  class Target{listeners=new Map();addEventListener(type,fn,options={}){const set=this.listeners.get(type)??new Set();set.add(fn);this.listeners.set(type,set);options.signal?.addEventListener('abort',()=>set.delete(fn),{once:true});}emit(type,event={}){for(const fn of this.listeners.get(type)??[])fn(event);}}
  const host=new Target(),content={},attrs=new Map(),button=Object.assign(new Target(),{hidden:true,disabled:false,setAttribute:(k,v)=>attrs.set(k,v),querySelector:()=>({setAttribute(){}})});
  const page={dataset:{},querySelector:s=>s.includes('field')?host:s.includes('content')?content:button};
  const media=Object.assign(new Target(),{matches:reduced}),document=Object.assign(new Target(),{hidden:false,querySelectorAll:()=>[]}),window=new Target();
  const calls=[],instances=[],intervals=new Set();let resolve;
  const create=()=>{const instance={disposed:false,motion:s=>calls.push({...s}),dispose(){this.disposed=true;}};instances.push(instance);return delayed?new Promise(r=>{resolve=()=>r(instance);}):Promise.resolve(instance);};
  const context={window,document,matchMedia:()=>media,AbortController,sessionStorage:{getItem:()=>null,setItem(){}},setInterval:fn=>{intervals.add(fn);return fn;},clearInterval:fn=>intervals.delete(fn),__createRenderer:create};
  window.setInterval=context.setInterval;runInNewContext(controller,context);
  context.controller.mountFoxtrot(page);
  return {page,host,button,attrs,media,document,window,calls,instances,intervals,resolve:()=>resolve(),mount:()=>context.controller.mountFoxtrot(page)};
}
test('pause, reduced motion and visibility propagate independently to rendering',async()=>{
  const h=harness();await flush();assert.equal(h.instances.length,1);assert(!h.button.hidden);
  h.button.emit('click');assert(h.calls.at(-1).paused);assert.equal(h.attrs.get('aria-pressed'),'true');
  h.media.matches=true;h.media.emit('change');assert(h.button.disabled&&h.calls.at(-1).reduced);
  h.document.hidden=true;h.document.emit('visibilitychange');assert(h.calls.at(-1).hidden);
  h.document.hidden=false;h.document.emit('visibilitychange');assert(!h.calls.at(-1).hidden&&h.calls.at(-1).paused);
  h.mount();await flush();assert.equal(h.instances.length,1,'duplicate mount prevented');
});
test('initial reduced motion disables pause and lost-context restoration reinitializes once',async()=>{
  const h=harness({reduced:true});await flush();assert(h.button.disabled&&h.calls.at(-1).reduced);
  h.host.emit('foxtrot-context-lost');assert(h.button.hidden);
  h.host.emit('foxtrot-context-restored');await flush();assert.equal(h.instances.length,2);
  h.window.emit('pagehide');assert(h.instances.at(-1).disposed);assert.equal(h.intervals.size,0);
  h.mount();await flush();assert.equal(h.instances.length,3,'history return remounts');
});
test('navigation while renderer initialization is pending disposes the late result',async()=>{
  const h=harness({delayed:true});await flush();assert.equal(h.instances.length,1);
  h.window.emit('pagehide');h.resolve();await flush();assert(h.instances[0].disposed);assert.equal(h.intervals.size,0);
});
