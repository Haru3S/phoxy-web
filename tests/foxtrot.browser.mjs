// Opt-in loopback-only browser/GPU qualification. No dependency installation.
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile, rm, realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { qualifyFactory } from './fractalFactory.qualification.mjs';

const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname), 'Local qualification only');
const output = path.resolve(process.env.FOXTROT_OUTPUT || 'docs/reports/foxtrot');
await mkdir(output, { recursive: true });
const profile = await mkdtemp(path.join(tmpdir(), 'phoxy-foxtrot-'));
const browser = spawn(process.env.BROWSER_EXECUTABLE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless=new','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader',
  '--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank',
], { windowsHide: true, stdio: 'ignore' });
let launchError; browser.on('error', error => { launchError = error; });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let ws, id = 0, session; const pending = new Map(), errors = [], checks = [], captures = [], measurements = [];
const send = (method, params = {}, root = false) => new Promise((resolve, reject) => {
  const request = ++id; pending.set(request, { resolve, reject });
  ws.send(JSON.stringify({ id: request, method, params, ...(session && !root ? { sessionId: session } : {}) }));
  const timer=setTimeout(() => { if (pending.delete(request)) reject(Error('CDP timeout: '+method)); }, 30000);
  pending.set(request,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});
});
const evaluate = async expression => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails)); return r.result.value;
};
const wait = async expression => {
  for (let n = 0; n < 180; n++) {
    if (await evaluate(expression)) return;
    const failure=await evaluate(`document.querySelector('[data-foxtrot-field]')?.dataset.failure`);if(failure)throw Error(failure);
    if(await evaluate('document.hidden'))await send('Page.bringToFront');
    await delay(150);
  }
  throw Error('Timed out: '+expression);
};
const check = (value, label) => { assert(value, label); checks.push(label); console.log('PASS '+label); };
const screenshot = async name => {
  await evaluate(`document.querySelector('astro-dev-toolbar')?.remove()`);
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(path.join(output, name+'.png'), Buffer.from(r.data, 'base64')); captures.push(name+'.png');
};
const navigate = async (url = 'foxtrot') => { const previous=await evaluate('performance.timeOrigin');await send('Page.navigate', { url: new URL(url, base).href }); await send('Page.bringToFront'); await wait(`performance.timeOrigin!==${previous}&&document.querySelector('[data-foxtrot]')`); };
const field = `document.querySelector('[data-foxtrot-field]')`;
const frameCount = () => evaluate(`${field}.dataset.frames`);
try {
  let portFile;
  for (let n=0;n<150;n++) { if(launchError)throw launchError; try { portFile=await readFile(path.join(profile,'DevToolsActivePort'),'utf8'); break; } catch { await delay(100); } }
  assert(portFile, 'Browser launched'); const [port, endpoint] = portFile.trim().split('\n');
  ws = new WebSocket('ws://127.0.0.1:'+port+endpoint);
  await new Promise((resolve,reject) => { ws.onopen=resolve;ws.onerror=reject; });
  ws.onmessage = event => {
    const m=JSON.parse(event.data);
    if(m.id) { const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(Error(JSON.stringify(m.error))):p?.resolve(m.result); }
    else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);
    else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description));
  };
  const target=await send('Target.createTarget',{url:'about:blank'},true);
  session=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},true)).sessionId;
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.bringToFront');
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.__gl=[];const original=HTMLCanvasElement.prototype.getContext;
    window.__audioContexts=[];const NativeAudio=window.AudioContext;
    window.AudioContext=class extends NativeAudio{constructor(...args){super(...args);window.__audioContexts.push(this);}};
    HTMLCanvasElement.prototype.getContext=function(...args){const g=original.apply(this,args);if(args[0]==='webgl2'&&g&&!__gl.includes(g))__gl.push(g);return g;};
    for(const name of ['drawArrays','texImage2D','bufferData','createTexture','createProgram','createFramebuffer','createBuffer','deleteTexture','deleteProgram','deleteFramebuffer','deleteBuffer']){
      const f=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...args){this.__stats??={};this.__stats[name]=(this.__stats[name]||0)+1;return f.apply(this,args);};
    }
  `});
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await navigate(); await wait(`${field}?.dataset.ready==='true'`); await evaluate('document.fonts.ready');
  check(await evaluate(`document.querySelector('.page-nav a').href==='https://stt.gg/6J7PEagD'`),'Join uses supplied Stoat invitation');
  check(await evaluate(`document.querySelectorAll('.page-nav a')[1].getAttribute('href')==='/'`),'Home returns to entrance');
  check(await evaluate(`${field}.dataset.font==='UrsaFont'`),'Bundled UrsaFont and custom conversion initialized');
  check(await evaluate(`document.querySelectorAll('[data-foxtrot-field] canvas').length===1`),'Exactly one visible fullscreen canvas');
  const before = await frameCount(); await wait(`Number(${field}.dataset.frames)>${Number(before)}`);
  check(Number(await frameCount())>Number(before),'Continuous animation advances');
  await qualifyFactory({send,evaluate,wait,check,screenshot,delay,measurements});
  if(process.env.FACTORY_ONLY!=='1') {
  await screenshot('desktop-mandelbrot');
  const timingStart=performance.now(),framesStart=Number(await frameCount());await delay(3000);
  const timingSeconds=(performance.now()-timingStart)/1000,measuredFps=(Number(await frameCount())-framesStart)/timingSeconds;
  const measurement = await evaluate(`(()=>{const h=${field};return {...h.dataset,contexts:__gl.length,viewport:[innerWidth,innerHeight],renderer:__gl[0].getParameter(__gl[0].RENDERER)}})()`);
  measurements.push({name:'desktop-live',...measurement,measuredFps,timingSeconds});
  // Let sustained software-GPU cadence exercise the real quality heuristic.
  await delay(8000);
  const adaptedStart=performance.now(),adaptedFrames=Number(await frameCount());await delay(3000);
  measurements.push({name:'desktop-after-adaptation',...await evaluate(`({...${field}.dataset})`),measuredFps:(Number(await frameCount())-adaptedFrames)/((performance.now()-adaptedStart)/1000)});
  await evaluate(`document.querySelector('[data-foxtrot-pause]').click()`); await delay(400);
  const paused=await frameCount(); await delay(700);
  check(paused===await frameCount(),'Pause stops frame production');
  check(await evaluate(`document.querySelector('[data-foxtrot-pause]').getAttribute('aria-pressed')==='true'`),'Pause state is accessible');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  check(await evaluate(`document.activeElement.tagName==='A'||document.activeElement.tagName==='BUTTON'`),'Keyboard reaches semantic controls');
  await screenshot('desktop-keyboard-focus');
  await evaluate(`document.querySelector('[data-foxtrot-pause]').click()`);
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await delay(1000);
  const reduced=await frameCount();await delay(700);
  check(reduced===await frameCount(),'Live reduced-motion preference freezes rendering');
  await screenshot('desktop-reduced-motion');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await wait(`Number(${field}.dataset.frames)>${Number(reduced)+1}`);
  await evaluate(`Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))`);await delay(300);
  const hidden=await frameCount();await delay(500);check(hidden===await frameCount(),'Hidden document stops drawing (synthetic visibility)');
  await evaluate(`delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))`);
  await wait(`Number(${field}.dataset.frames)>${Number(hidden)+1}`);
  const buffers=await evaluate(`__gl[0].__stats.bufferData`);await delay(800);
  check(buffers===await evaluate(`__gl[0].__stats.bufferData`),'Spatial geometry is not uploaded per frame');
  // Exercise real loss/restoration of the mathematical context.
  await evaluate(`window.__lost=__gl[0].getExtension('WEBGL_lose_context');__lost.loseContext()`);await delay(400);
  check(await evaluate(`!${field}.dataset.ready&&document.querySelectorAll('[data-foxtrot-field] canvas').length===0`),'Context loss disposes all visible rendering');
  await screenshot('context-loss-fallback');
  await evaluate(`__lost.restoreContext()`);await wait(`${field}.dataset.ready==='true'`);
  check(await evaluate(`__gl.length>=6`),'Context restoration rebuilds renderer');
  // Scene captures use the real pipeline with explicit initial state, rather
  // than waiting for its several-minute production cycle or exposing UI readouts.
  await evaluate(`(async()=>{window.dispatchEvent(new Event('pagehide'));window.__renderModule=await import('/src/scripts/foxtrot/renderer.ts')})()`);
  check(await evaluate(`(()=>{const native=__gl.slice(-3,-1);return native.every(g=>['Texture','Program','Framebuffer','Buffer'].every(t=>(g.__stats['create'+t]||0)===(g.__stats['delete'+t]||0)))})()`),'Page exit deletes every native GPU allocation');
  const samples=[['mandelbrot-detail',0,38],['clifford',1,16],['cubic',2,16],['cubic-detail',2,39],['julia',3,12],['julia-detail',3,36],['hopf',4,22],['mandelbrot-elephant',5,34],['cubic-branch',6,32],['julia-spiral',7,32],['clifford-meridian',8,18],['hopf-equator',9,18],['transition',0,49]];
  for(const [name,index,elapsed] of samples){
    await evaluate(`(async()=>{window.__probe?.dispose();window.__probe=await __renderModule.createRenderer(${field},document.querySelector('[data-foxtrot-content]'),${index},${elapsed});__probe.motion({paused:true,reduced:false,hidden:false})})()`);
    await wait(`${field}.dataset.ready==='true'`);await delay(150);await screenshot('desktop-'+name);
    measurements.push({name,...await evaluate(`({...${field}.dataset})`)});
  }
  await evaluate(`(async()=>{
    const factory=await import('/src/scripts/fractal-factory/panel.ts');factory.mountFactory(document.querySelector('[data-foxtrot]'));
    document.querySelector('[data-factory-toggle]').click();
    for(const key of ['density','glitter','clouds','echo','reverse']){const input=document.querySelector('[data-factory-knob="'+key+'"]');input.value='100';input.dispatchEvent(new Event('input',{bubbles:true}));}
  })()`);
  await send('Runtime.evaluate',{expression:`document.querySelector('[data-factory-enable]').click()`,userGesture:true});
  await wait(`document.querySelector('[data-foxtrot]').dataset.factoryState==='playing'&&Number(document.querySelector('[data-foxtrot]').dataset.factorySeconds)>1`);
  await evaluate(`(async()=>{__probe.dispose();window.__probe=await __renderModule.createRenderer(${field},document.querySelector('[data-foxtrot-content]'),0,48);__probe.motion({paused:false,reduced:false,hidden:false})})()`);
  await wait(`${field}.dataset.ready==='true'`);
  const uploads=await evaluate(`__gl.at(-3).__stats.texImage2D`);
  await wait(`${field}.dataset.family==='clifford'`);
  check(uploads===await evaluate(`__gl.at(-3).__stats.texImage2D`),'Actual scene transition reuses resident GPU resources');
  check(await evaluate(`document.querySelector('[data-foxtrot]').dataset.factoryState==='playing'&&Number(document.querySelector('[data-foxtrot]').dataset.factoryPeak)>0`),'Dense worklet audio continues through the actual scene crossfade');
  await screenshot('transition-completed');
  await evaluate(`__probe.dispose();window.dispatchEvent(new Event('pagehide'))`);
  await wait(`__audioContexts.every(context=>context.state==='closed')`);
  check(await evaluate(`__audioContexts.length>0&&__audioContexts.every(context=>context.state==='closed')`),'Page departure closes every created audio context');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await navigate();await wait(`${field}.dataset.ready==='true'`);await evaluate('document.fonts.ready');
  check(await evaluate(`document.documentElement.scrollWidth===390`),'Mobile layout has no horizontal overflow');
  await screenshot('mobile');
  check(await evaluate(`(()=>{const b=document.querySelector('[data-foxtrot-field] canvas');return b.width*b.height<=2200000})()`),'High-DPI framebuffer stays bounded');
  await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});await delay(500);await screenshot('desktop-1080p');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await navigate();await wait(`${field}.dataset.ready==='true'`);await delay(800);
  const initialReduced=await frameCount();await delay(500);check(initialReduced===await frameCount(),'Initial reduced motion renders a static mathematical frame');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  const failureScript=await send('Page.addScriptToEvaluateOnNewDocument',{source:`HTMLCanvasElement.prototype.getContext=function(){return null;}`});
  await navigate();await delay(900);
  check(await evaluate(`!${field}.dataset.ready&&document.querySelector('.page-nav a').href==='https://stt.gg/6J7PEagD'`),'WebGL failure preserves navigation and static projection');
  await screenshot('webgl-unavailable');await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:failureScript.identifier});
  await send('Emulation.setScriptExecutionDisabled',{value:true});await navigate();await delay(500);await screenshot('javascript-disabled');
  await send('Emulation.setScriptExecutionDisabled',{value:false});
  const legacy=await fetch(new URL('fs',base),{redirect:'manual'});check(legacy.status===301&&legacy.headers.get('location')==='/foxtrot','Legacy /fs permanently redirects to /foxtrot');
  }
  // Intentional WebGL-null failure must not report uncaught errors either.
  check(errors.length===0,'No browser exceptions or console errors');
  await writeFile(path.join(output,'browser-results.json'),JSON.stringify({checks,measurements,captures,errors},null,2));
  console.log(JSON.stringify({passed:checks.length,measurements,captures},null,2));
} catch(error){
    try {await screenshot('failure');await writeFile(path.join(output,'browser-failure.json'),JSON.stringify({error:String(error),checks,errors,state:await evaluate(`({page:{...document.querySelector('[data-foxtrot]')?.dataset},field:{...document.querySelector('[data-foxtrot-field]')?.dataset},contexts:window.__gl?.map(g=>({lost:g.isContextLost(),stats:g.__stats}))})`)},null,2));}catch{}
  throw error;
} finally {
  if(ws?.readyState===1){try{await send('Browser.close',{},true);}catch{}ws.close();}
  if(browser.exitCode===null)await new Promise(resolve=>{browser.once('exit',resolve);setTimeout(resolve,3000);});
  if(browser.exitCode===null)browser.kill();
  const resolved=await realpath(profile);
  assert(path.dirname(resolved).toLowerCase()===path.resolve(tmpdir()).toLowerCase()&&path.basename(resolved).startsWith('phoxy-foxtrot-'));
  await rm(resolved,{recursive:true,force:true,maxRetries:3});
}
