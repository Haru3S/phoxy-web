// Called by the existing loopback Foxtrot browser runner. Trusted input uses CDP.
export async function qualifyFactory({send,evaluate,wait,check,screenshot,delay,measurements}) {
  const page=`document.querySelector('[data-foxtrot]')`,panel=`document.querySelector('[data-factory-panel]')`;
  const reload=async()=>{const previous=await evaluate('performance.timeOrigin');await send('Page.reload');await wait(`performance.timeOrigin!==${previous}&&${page}?.dataset.factoryMounted==='true'`);};
  const click=async selector=>{const p=await evaluate(`(()=>{const element=document.querySelector(${JSON.stringify(selector)});element.scrollIntoView({block:'nearest'});const r=element.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});};
  check(await evaluate(`${panel}.hidden&&${page}.dataset.factoryState==='off'`),'Factory starts closed and silent');
  await click('[data-factory-toggle]');
  check(await evaluate(`!${panel}.hidden&&document.activeElement.matches('[data-factory-close]')`),'Audio panel opens and receives focus without playback');
  for(const [width,height] of [[1440,900],[1920,1080]]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    const dimensions=await evaluate(`({height:${panel}.clientHeight,content:${panel}.scrollHeight})`);
    check(dimensions.content<=dimensions.height+1,`Industrial panel fits ${width}×${height} without internal scrolling`);
    measurements.push({name:'factory-proportions',viewport:[width,height],...dimensions});
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await click('[data-factory-enable]');await wait(`${page}.dataset.factoryState==='playing'&&Number(${page}.dataset.factorySeconds)>1`);
  await delay(4500);
  check(await evaluate(`Number(${page}.dataset.factoryPeak)>0&&Number(${page}.dataset.factoryVoices)>0`),'Real AudioWorklet synthesizes nonzero stereo audio');
  const before=await evaluate(`Number(${page}.dataset.factorySeconds)`),start=performance.now();
  await evaluate(`(()=>{const until=performance.now()+350;while(performance.now()<until){Math.sqrt(Math.random());}})()`);await delay(1500);
  const after=await evaluate(`Number(${page}.dataset.factorySeconds)`);
  check(after>before,'Worklet advances across a deliberate main-thread stall');
  measurements.push({name:'combined-audio-visual',wallSeconds:(performance.now()-start)/1000,audioSeconds:after-before,
    ...await evaluate(`({audio:{state:${page}.dataset.factoryState,peak:${page}.dataset.factoryPeak,voices:${page}.dataset.factoryVoices},visual:{...document.querySelector('[data-foxtrot-field]').dataset}})`)});
  await click('[data-foxtrot-pause]');const frames=await evaluate(`document.querySelector('[data-foxtrot-field]').dataset.frames`);await delay(500);
  check(await evaluate(`document.querySelector('[data-foxtrot-field]').dataset.frames===${JSON.stringify(frames)}&&Number(${page}.dataset.factorySeconds)>${after}`),'Visual pause leaves audio running');
  await click('[data-foxtrot-pause]');
  await evaluate(`document.querySelector('[data-factory-knob="volume"]').focus()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38});
  check(await evaluate(`document.querySelector('[data-factory-knob="volume"]').value==='66'`),'Rotary keyboard adjustment updates numeric value');
  const knob=await evaluate(`(()=>{const r=document.querySelector('[data-factory-knob="volume"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...knob});
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:knob.x,y:knob.y-32});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:knob.x,y:knob.y-32});
  check(await evaluate(`Number(document.querySelector('[data-factory-knob="volume"]').value)>=85`),'Vertical pointer drag controls rotary value');
  check(await evaluate(`!document.querySelector('[data-factory-value="volume"]').textContent.includes('.')`),'Normal rotary interaction displays whole percentages');
  await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:2,...knob});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:2,...knob});
  check(await evaluate(`document.querySelector('[data-factory-knob="volume"]').value==='65'`),'Double-click restores one rotary default');
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',deltaX:0,deltaY:-80,...knob});
  check(await evaluate(`document.querySelector('[data-factory-knob="volume"]').value==='66'`),'Focused rotary wheel changes the value intentionally');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp',modifiers:8,windowsVirtualKeyCode:38});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowUp',code:'ArrowUp',modifiers:8,windowsVirtualKeyCode:38});
  check(await evaluate(`document.querySelector('[data-factory-knob="volume"]').value==='66.1'`),'Shift enables fine rotary keyboard adjustment');
  check(await evaluate(`document.querySelector('[data-factory-value="volume"]').textContent==='66.1%'`),'Fine adjustment exposes additional precision in the recessed display');
  await click('[data-factory-freeze]');await click('[data-factory-bypass]');
  check(await evaluate(`document.querySelector('[data-factory-freeze]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-factory-bypass]').getAttribute('aria-pressed')==='true'`),'Freeze and bypass expose independent accessible states');
  check(await evaluate(`(()=>{const a=document.querySelector('[data-factory-freeze]'),b=document.querySelector('[data-factory-reset]');return a.querySelector('span').textContent==='ON'&&getComputedStyle(a,'::before').boxShadow.includes('255')})()`),'Active switches combine illuminated hardware indicators with explicit ON labels');
  await click('[data-factory-seed]');await wait(`Number(${page}.dataset.factoryRequestedSeed)>0`);
  check(await evaluate(`Number(${page}.dataset.factoryRequestedSeed)>0`),'Reseed queues a musical phrase transition');
  await evaluate(`${panel}.scrollTop=0`);await delay(1300);await screenshot('factory-desktop');
  await click('[data-factory-toggle]');const closed=await evaluate(`Number(${page}.dataset.factorySeconds)`);await delay(700);
  check(await evaluate(`${panel}.hidden&&Number(${page}.dataset.factorySeconds)>${closed}`),'Closing panel preserves playback');
  await click('[data-factory-toggle]');await click('[data-factory-reset]');
  check(await evaluate(`document.querySelector('[data-factory-knob="volume"]').value==='65'&&document.querySelector('[data-factory-bypass]').getAttribute('aria-pressed')==='false'`),'Restore defaults resets controls without restarting audio');
  await delay(8000);check(await evaluate(`Number(${page}.dataset.factoryReverses)>0&&Number(${page}.dataset.factoryGrains)>0`),'Live forward audio overlaps granular and reverse fragments');
  await click('[data-factory-enable]');await wait(`${page}.dataset.factoryState==='muted'&&Number(${page}.dataset.factoryPeak)<0.00001`);
  check(await evaluate(`${page}.dataset.factoryState==='muted'&&Number(${page}.dataset.factoryPeak)<0.00001`),'Mute ramps the real output to silence');
  // Save a distinguishable preference, then confirm a fresh document never autoplays.
  await evaluate(`(()=>{const v=document.querySelector('[data-factory-knob="color"]');v.value='57';v.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await reload();
  check(await evaluate(`${page}.dataset.factoryState==='off'&&document.querySelector('[data-factory-knob="color"]').value==='57'&&${panel}.hidden`),'Reload retains parameter preferences while playback stays off');
  await wait(`document.querySelector('[data-foxtrot-field]').dataset.ready==='true'`);
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await click('[data-factory-toggle]');await delay(500);
  check(await evaluate(`document.documentElement.scrollWidth===390&&${panel}.getBoundingClientRect().width<=390&&${panel}.getBoundingClientRect().top>=0`),'Mobile panel remains bounded and scrollable');
  await screenshot('factory-mobile');
  // Touch-adjust a visible knob, using actual browser pointer dispatch.
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const touch=await evaluate(`(()=>{const r=document.querySelector('[data-factory-knob="volume"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...touch,id:1}]});
  await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touch.x,y:touch.y-24,id:1}]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  check(await evaluate(`Number(document.querySelector('[data-factory-knob="volume"]').value)>65`),'Rotary touch drag adjusts value');
  await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await evaluate(`document.querySelector('[data-factory-reset]').click();document.querySelector('[data-factory-close]').click()`);
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await click('[data-factory-toggle]');await click('[data-factory-freeze]');await click('[data-factory-bypass]');await click('[data-factory-enable]');
  await wait(`${page}.dataset.factoryState==='playing'`);
  await evaluate(`window.dispatchEvent(new Event('pagehide'))`);await wait(`__audioContexts.every(context=>context.state==='closed')`);
  await evaluate(`window.dispatchEvent(new Event('pageshow'))`);await wait(`${page}.dataset.factoryMounted==='true'`);
  check(await evaluate(`${panel}.hidden&&${page}.dataset.factoryState==='off'&&document.querySelector('[data-factory-display]').textContent.includes('AUDIO OFF')&&['enable','freeze','bypass'].every(key=>{const button=document.querySelector('[data-factory-'+key+']');return button.getAttribute('aria-pressed')==='false'&&button.querySelector('span').textContent==='OFF'})`),'History lifecycle restoration resets hardware switches/display and stays silent (synthetic page events)');
  const fail=await send('Page.addScriptToEvaluateOnNewDocument',{source:`AudioWorklet.prototype.addModule=()=>Promise.reject(new Error('qualification unavailable'));`});
  await reload();await click('[data-factory-toggle]');await click('[data-factory-enable]');
  await wait(`${page}.dataset.factoryState==='failed'`);
  check(await evaluate(`document.querySelector('.page-nav a').href==='https://stt.gg/6J7PEagD'&&document.querySelector('[data-factory-enable]').getAttribute('aria-pressed')==='false'`),'Worklet failure preserves navigation and offers an explicit retry');
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:fail.identifier});await reload();
  await wait(`document.querySelector('[data-foxtrot-field]')?.dataset.ready==='true'`);
}
