import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
const bundle = async path => (await build({entryPoints:[path],bundle:true,write:false,format:'iife',globalName:'api',platform:'browser'})).outputFiles[0].text;
const transitions=await bundle('src/scripts/pageTransitions.ts'), skeletons=await bundle('src/scripts/skeletons.ts');
function harness(code, overrides={}) {
  class Target { listeners=new Map(); addEventListener(t,f,o={}) { const set=this.listeners.get(t)??new Set();set.add(f);this.listeners.set(t,set);o.signal?.addEventListener('abort',()=>set.delete(f),{once:true}); } emit(t,e={}) {for(const f of this.listeners.get(t)??[])f(e);} }
  const timers=new Map();let id=0;
  const classes=new Set(), root={dataset:{},classList:{add:c=>classes.add(c),remove:(...cs)=>cs.forEach(c=>classes.delete(c))}};
  const document=Object.assign(new Target(),{documentElement:root,querySelectorAll:()=>[]}),window=new Target(),media=Object.assign(new Target(),{matches:false});
  class Element { constructor(link){this.link=link;} closest(){return this.link;} }
  const assigned=[];
  const context={requestAnimationFrame:fn=>fn(),document,window,Element,AbortController,URL,location:{href:'https://example.test/about',assign:url=>assigned.push(url)},matchMedia:()=>media,CSS:{supports:()=>true},setTimeout:(fn,ms)=>{timers.set(++id,{fn,ms});return id;},clearTimeout:n=>timers.delete(n)};
  Object.assign(context,overrides);
  window.setTimeout=context.setTimeout;
  runInNewContext(code,context);
  const fire=ms=>{for(const [n,t]of [...timers])if(t.ms===ms){timers.delete(n);t.fn();}};
  const link=(href,attrs={})=>({href,target:'',relList:{contains:v=>attrs.rel===v},hasAttribute:k=>k in attrs,...attrs});
  const click=(a,extra={})=>{const e={button:0,defaultPrevented:false,target:new Element(a),preventDefault(){this.defaultPrevented=true;},...extra};document.emit('click',e);return e;};
  return {...context,classes,timers,fire,link,click,assigned,media,Target,api:context.api};
}
test('native navigation eligibility excludes special links, queries, forms and modified clicks',()=>{
 const h=harness(transitions),current=new URL(h.location.href),normal={button:0};
 assert(h.api.transitionDestination(h.link('/fs'),normal,current));
 for(const [href,attrs,event] of [ ['#contact',{},{}],['/about#contact',{},{}],['https://else.test/',{},{}],['mailto:a@b.test',{},{}],['/api/support/checkout',{},{}],['/support?session=paid',{},{}],['/fs',{download:''},{}],['/fs',{target:'_blank'},{}],['/fs',{'data-no-transition':''},{}],['/fs',{rel:'external'},{}],['/fs',{}, {ctrlKey:true}],['/fs',{}, {button:1}],['/fs',{}, {defaultPrevented:true}] ])assert.equal(h.api.transitionDestination(h.link(href,attrs),{...normal,...event},current),null,href);
});
test('departure commits once, recovers stalled navigation, resets history and avoids duplicate setup',()=>{
 const h=harness(transitions);h.api.initPageTransitions();
 assert(h.click(h.link('/fs')).defaultPrevented);assert(h.classes.has('page-departing'));
 h.click(h.link('/support'));h.fire(180);assert.deepEqual(h.assigned,['https://example.test/fs']);
 h.fire(1500);assert(!h.classes.has('page-departing'));
 h.click(h.link('/'));h.window.emit('pagehide');h.fire(180);assert.equal(h.assigned.length,1);
 h.window.emit('pageshow',{persisted:true});h.click(h.link('/links'));h.fire(180);assert.equal(h.assigned.length,2);
 h.media.matches=true;h.media.emit('change');assert(!h.classes.has('page-departing'));
 assert.equal(h.click(h.link('/fs')).defaultPrevented,false);
});
test('transition failure and unsupported capability keep normal operation',()=>{
 const h=harness(transitions);h.location.assign=()=>{throw Error('blocked');};h.click(h.link('/fs'));h.fire(180);assert(!h.classes.has('page-departing'));
 h.CSS.supports=()=>false;assert.equal(h.click(h.link('/fs')).defaultPrevented,false);
});
function imageHarness(complete=false,success=true,overrides={}) {
 const h=harness(skeletons,overrides),attrs=new Map(),image=Object.assign(new h.Target(),{complete,naturalWidth:success?640:0,decode:()=>success?Promise.resolve():Promise.reject(Error('decode'))}),failure={hidden:true};
 const host={dataset:{},querySelector:s=>s==='img'?image:failure,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>{attrs.delete(k);if(k==='data-asset-state')delete host.dataset.assetState;}};
 const abort=new AbortController();h.api.mountSkeleton(host,abort.signal);return {...h,host,image,failure,attrs,abort};
}
const flush=async()=>{await Promise.resolve();await Promise.resolve();};
test('skeleton is delayed and successful load/decode removes placeholder immediately',async()=>{
 const h=imageHarness();assert.equal(h.host.dataset.assetState,'loading');assert(!h.attrs.has('data-skeleton-visible'));
 h.fire(150);assert(h.attrs.has('data-skeleton-visible'));h.image.emit('load');await flush();assert.equal(h.host.dataset.assetState,'ready');assert(!h.attrs.has('data-skeleton-visible'));assert.equal(h.attrs.get('aria-busy'),'false');
});
test('cached images skip skeleton flash; failed requests and decode expose unavailable state',async()=>{
 const ready=imageHarness(true);await flush();ready.fire(150);assert.equal(ready.host.dataset.assetState,'ready');assert(!ready.attrs.has('data-skeleton-visible'));
 const failed=imageHarness(true,false);await flush();assert.equal(failed.host.dataset.assetState,'unavailable');assert.equal(failed.failure.hidden,false);
 const decode=imageHarness();decode.image.decode=()=>Promise.reject(Error('decode'));decode.image.emit('load');await flush();assert.equal(decode.host.dataset.assetState,'unavailable');
 const network=imageHarness();network.image.emit('error');network.fire(150);assert.equal(network.host.dataset.assetState,'unavailable');assert(!network.attrs.has('data-skeleton-visible'));
});
test('skeleton abort cancels timers and ignores late decode completion',async()=>{
 const h=imageHarness();let resolve;h.image.decode=()=>new Promise(r=>resolve=r);h.image.emit('load');h.abort.abort();resolve();await flush();h.fire(150);assert.equal(h.host.dataset.assetState,undefined);assert(!h.attrs.has('data-skeleton-visible'));assert.equal(h.timers.size,0);
});
test('gallery integration reserves dimensions, preserves lazy source, and settings stay index-only',async()=>{
 const gallery=await readFile('src/components/gallery/GalleryItem.astro','utf8'),component=await readFile('src/components/ui/SkeletonImage.astro','utf8'),layout=await readFile('src/layouts/Layout.astro','utf8'),css=await readFile('src/styles/indexAtmosphere.css','utf8'),controller=await readFile('src/scripts/indexAtmosphere.ts','utf8');
 assert.match(gallery,/imageMetadata/);assert.match(gallery,/<SkeletonImage/);assert.match(gallery,/width={dimensions.width}/);assert.match(gallery,/loading="lazy"/);assert.match(component,/aspect-ratio/);assert.match(component,/width=\{width\}/);assert.match(component,/prefers-reduced-motion/);
 assert.match(layout,/DOMContentLoaded/);assert.doesNotMatch(layout,/ClientRouter/);assert.doesNotMatch(css,/data-physics-toggle[^\n]*::after/);assert.doesNotMatch(controller,/ph-speaker-\$|ph-speaker-slash/);
 for(const route of ['about','foxtrot','links','support'])assert.doesNotMatch(await readFile(`src/pages/${route}.astro`,'utf8'),/data-audio-panel|data-interface-volume/);
});

test('lazy offscreen placeholders animate only after intersection and disconnect on completion',async()=>{
 let observer;const h=imageHarness(false,true,{IntersectionObserver:class{constructor(fn){this.callback=fn;observer=this;}observe(){}disconnect(){this.disconnected=true;}}});
 h.fire(150);assert(!h.attrs.has('data-skeleton-visible'));
 observer.callback([{isIntersecting:true}]);assert(h.attrs.has('data-skeleton-visible'));
 observer.callback([{isIntersecting:false}]);assert(!h.attrs.has('data-skeleton-visible'));
 h.image.emit('load');await flush();assert.equal(observer.disconnected,true);
});
