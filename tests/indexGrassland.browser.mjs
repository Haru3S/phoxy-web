// Optional local GPU/audio test using a fresh headless Chromium profile and native CDP.
import {spawn} from 'node:child_process';
import {mkdir,mkdtemp,readFile,writeFile,rm,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const output=path.resolve(process.env.INDEX_GRASS_OUTPUT || 'docs/reports/homepage-grass');
await mkdir(output,{recursive:true});
const site=process.env.SITE_TEST_URL || 'http://127.0.0.1:4322/';
assert(['localhost','127.0.0.1'].includes(new URL(site).hostname),'Local qualification only');
const profile=await mkdtemp(path.join(tmpdir(),'phoxy-grass-'));
const edge=spawn(process.env.BROWSER_EXECUTABLE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
 '--headless=new','--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader',
 '--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
let launchError;
edge.on('error',error=>{launchError=error;});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0,session;const pending=new Map(),errors=[],checks=[];
const send=(method,params={},browser=false)=>new Promise((resolve,reject)=>{
 const request=++id;pending.set(request,{resolve,reject});
 ws.send(JSON.stringify({id:request,method,params,...(session&&!browser?{sessionId:session}:{})}));
 setTimeout(()=>{if(pending.delete(request))reject(Error('CDP timed out: '+method));},30000).unref();
});
const evaluate=async expression=>{
 const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
 if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;
};
const wait=async expression=>{for(let n=0;n<160;n++){if(await evaluate(expression))return;await delay(150);}throw Error('Timed out: '+expression);};
const check=(yes,label)=>{assert(yes,label);checks.push(label);};
const screenshot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));};
try{
 let portFile;for(let n=0;n<150;n++){if(launchError)throw launchError;try{portFile=await readFile(path.join(profile,'DevToolsActivePort'),'utf8');break;}catch{await delay(100);}}
 assert(portFile,'Fresh Edge debug endpoint');const [port,endpoint]=portFile.trim().split('\n');
 ws=new WebSocket('ws://127.0.0.1:'+port+endpoint);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 ws.onmessage=event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(Error(JSON.stringify(m.error))):p?.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);};
 const target=await send('Target.createTarget',{url:'about:blank'},true);
 session=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},true)).sessionId;
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`
 window.__sceneGL=[];window.__media=[];
 window.__motionQueries=[];window.__motionEvents=[];const mediaQuery=window.matchMedia;
 window.matchMedia=function(query){const m=mediaQuery.call(this,query);if(query.includes('prefers-reduced-motion')){const i=__motionQueries.push(m)-1;m.addEventListener('change',()=>__motionEvents.push({i,matches:m.matches}));}return m;};
 const context=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(...args){const gl=context.apply(this,args);if(args[0]==='webgl2'&&gl&&!window.__sceneGL.includes(gl))window.__sceneGL.push(gl);return gl;};
 for(const method of ['drawArraysInstanced','bufferData','uniform1f']){const original=WebGL2RenderingContext.prototype[method];WebGL2RenderingContext.prototype[method]=function(...args){this.__stats??={};this.__stats[method]=(this.__stats[method]||0)+1;return original.apply(this,args);};}
 const NativeAudio=window.Audio;window.Audio=new Proxy(NativeAudio,{construct(Target,args){const audio=new Target(...args);window.__media.push(audio);return audio;}});
 `});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:site});
 await wait(`document.querySelector('[data-index-field]')?.dataset.ready==='true'`);
 await evaluate(`document.fonts.ready`);
 check(await evaluate(`document.querySelector('[data-index-field]').dataset.conversion==='edges'`),'Installed Textmode 0.18 custom contrast/orientation conversion compiled');
 check(await evaluate(`document.querySelector('[data-index-field]').dataset.font==='UrsaFont'`),'Bundled UrsaFont retained');
 const scene=await evaluate(`(()=>{const gl=__sceneGL.find(g=>!g.canvas.isConnected);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);const pixels=new Uint8Array(gl.canvas.width*gl.canvas.height*4);gl.readPixels(0,0,gl.canvas.width,gl.canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);let nonblack=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]>8)nonblack++;return {width:gl.canvas.width,height:gl.canvas.height,nonblack,blades:Number(document.querySelector('[data-index-field]').dataset.blades),stats:{...gl.__stats}}})()`);
 check(scene.nonblack>500&&scene.blades>5000,'Actual instanced 3D source framebuffer painted');
 await screenshot('desktop');
 await delay(800);
 const after=await evaluate(`(()=>{const gl=__sceneGL.find(g=>!g.canvas.isConnected);return {...gl.__stats}})()`);
 check(after.drawArraysInstanced>scene.stats.drawArraysInstanced,'GPU grass animation advances');
 check(after.bufferData===scene.stats.bufferData,'No per-frame geometry uploads');
 check(await evaluate(`__media.find(a=>a.src.endsWith('wind.webm'))?.paused`),'Wind waits for trusted interaction');
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:1250,y:400,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:1250,y:400,button:'left',clickCount:1});
 await wait(`(()=>{const a=__media.find(a=>a.src.endsWith('wind.webm'));return a&&!a.paused&&a.currentTime>0.2&&a.volume>0.02})()`);
 const audio=await evaluate(`(()=>{const a=__media.find(a=>a.src.endsWith('wind.webm'));return {duration:a.duration,loop:a.loop,volume:a.volume,time:a.currentTime}})()`);
 check(audio.loop&&audio.duration>190,'Actual supplied wind decodes and loops');
 await evaluate(`(()=>{const a=__media.find(a=>a.src.endsWith('wind.webm'));a.currentTime=a.duration-0.3})()`);await delay(1000);
 check(await evaluate(`(()=>{const a=__media.find(a=>a.src.endsWith('wind.webm'));return !a.paused&&a.currentTime<3})()`),'Real media loops across the recording boundary');
 await evaluate(`document.querySelector('[data-audio-toggle]').click();document.querySelector('[data-global-mute]').click()`);
 await wait(`(()=>{const a=__media.find(a=>a.src.endsWith('wind.webm'));return a.paused&&a.volume===0})()`);
 check(await evaluate(`(()=>{const a=__media.find(a=>a.src.endsWith('wind.webm'));return a.paused&&a.volume===0})()`),'Global mute fades and pauses wind');
 await evaluate(`document.querySelector('[data-global-mute]').click()`);await wait(`!__media.find(a=>a.src.endsWith('wind.webm')).paused`);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await delay(2200);
 const frozen=await evaluate(`__sceneGL.find(g=>!g.canvas.isConnected).__stats.drawArraysInstanced`);await delay(1200);
 check(frozen===await evaluate(`__sceneGL.find(g=>!g.canvas.isConnected).__stats.drawArraysInstanced`),'Reduced motion freezes instanced grass');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await wait(`__sceneGL.find(g=>!g.canvas.isConnected).__stats.drawArraysInstanced>${frozen}`);
 // Some headless engines omit the media-query change event; exercise the registered listener if needed.
 const resumed=await evaluate(`__sceneGL.find(g=>!g.canvas.isConnected).__stats.drawArraysInstanced`);
 check(resumed>frozen,'Motion resumes after OS preference restores');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await delay(1000);
 check(await evaluate(`document.documentElement.scrollWidth===390`),'Mobile page has no horizontal overflow');
 await evaluate(`document.querySelector('[data-audio-panel]').hidden=true`);await screenshot('mobile');
 await evaluate(`__sceneGL.find(g=>!g.canvas.isConnected).getExtension('WEBGL_lose_context').loseContext()`);await delay(400);
 check(await evaluate(`document.querySelectorAll('[data-index-field] canvas').length===0`),'Lost source context cleans up both GPU stages');
 check(errors.length===0,'No browser-side exceptions');
 await writeFile(path.join(output,'browser-results.json'),JSON.stringify({checks,scene,audio,errors},null,2));console.log(JSON.stringify({passed:checks.length,scene,audio,errors},null,2));
}catch(error){
 try{await writeFile(path.join(output,'browser-diagnosis.json'),JSON.stringify({error:String(error),checks,errors,state:await evaluate(`({hidden:document.hidden,queries:__motionQueries.map(q=>q.matches),events:__motionEvents,field:document.querySelector('[data-index-field]')?.dataset,contexts:__sceneGL.map(g=>({connected:g.canvas.isConnected,lost:g.isContextLost(),stats:g.__stats}))})`)},null,2));}catch{}
 throw error;
}finally{
 if(ws?.readyState===1){try{await send('Browser.close',{},true);}catch{}ws.close();}
 if(edge.exitCode===null)await new Promise(resolve=>{edge.once('exit',resolve);setTimeout(resolve,3000);});
 if(edge.exitCode===null)edge.kill();
 const resolved=await realpath(profile);assert(path.dirname(resolved).toLowerCase()===path.resolve(tmpdir()).toLowerCase()&&path.basename(resolved).startsWith('phoxy-grass-'));
 await rm(resolved,{recursive:true,force:true,maxRetries:3});
}
