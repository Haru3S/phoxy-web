import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { build } from 'esbuild';

const compiled = await build({ stdin: { contents: `
  export * from './src/scripts/indexEnvironment';
  export * from './src/scripts/indexLandscape';
  export * from './src/scripts/grassGeometry';
  export * from './src/scripts/audioPreferences';
  export * from './src/scripts/indexAmbience';
`, resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife', globalName: 'api', platform: 'browser' });

function harness(saved = null, denied = false) {
  const storage = new Map(saved ? [['phoxy.audio.v1', saved]] : []), frames = new Map(), players = [];
  let id = 0;
  class Target {
    hidden = false; listeners = new Map();
    addEventListener(type, fn, options = {}) {
      const list = this.listeners.get(type) ?? new Set(); list.add(fn); this.listeners.set(type, list);
      options.signal?.addEventListener('abort', () => list.delete(fn), { once: true });
    }
    emit(type, data = {}) { for (const fn of this.listeners.get(type) ?? []) fn({ type, ...data }); }
  }
  class Audio {
    volume = 1; paused = true; plays = 0; removed = false; loads = 0;
    constructor() { players.push(this); }
    play() { this.plays++; this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute() { this.removed = true; }
    load() { this.loads++; }
  }
  const window = new Target(), document = new Target();
  const context = { window, document, Audio, WeakRef, PointerEvent: class {}, KeyboardEvent: class {},
    requestAnimationFrame: fn => { frames.set(++id, fn); return id; }, cancelAnimationFrame: n => frames.delete(n),
    localStorage: { getItem: k => { if (denied) throw Error('denied'); return storage.get(k) ?? null; },
      setItem: (k, v) => { if (denied) throw Error('denied'); storage.set(k, v); } } };
  runInNewContext(compiled.outputFiles[0].text, context);
  const advance = now => { const tasks = [...frames.values()]; frames.clear(); tasks.forEach(fn => fn(now)); };
  return { ...context, api: context.api, storage, players, frames, advance };
}

test('spring displacement is bounded and finite for long gaps and many frame intervals', () => {
  const { api } = harness();
  for (const dt of [1/144, 1/60, 1/24, 5]) {
    let state = { position: 0, velocity: 0 };
    for (let i = 0; i < 10000; i++) {
      state = api.stepSpring(state, Math.sin(i * dt * 0.2) * 100, dt, 3);
      assert(Number.isFinite(state.position) && Number.isFinite(state.velocity));
      assert(Math.abs(state.position) <= 3);
    }
  }
  const simulate = dt => { let state = { position: 0, velocity: 0 }; for (let t=0; t<10; t+=dt) state=api.stepSpring(state, 2, dt, 3); return state.position; };
  assert(Math.abs(simulate(1/30) - simulate(1/144)) < 0.01);
});

test('wind is deterministic, spatially varying, and continuous; reduced motion overrides saved physics', () => {
  const { api } = harness();
  assert.equal(api.wind(1,2,3), api.wind(1,2,3));
  assert.notEqual(api.wind(1,2,3), api.wind(4,2,3));
  assert(Math.abs(api.wind(1,2,3.01) - api.wind(1,2,3)) < 0.01);
  assert.equal(api.physicsEnabled('on', true), false);
  assert.equal(api.physicsEnabled('off', false), false);
  assert.equal(api.physicsEnabled(null, false), true);
});

test('cursor force is signed, nonlinear, bounded and smoothed independently of frame rate', () => {
  const { api } = harness();
  assert.equal(api.cursorForce(500,1000),0);
  assert.equal(api.cursorForce(0,1000),-0.85);
  assert.equal(api.cursorForce(1000,1000),0.85);
  assert.equal(api.cursorForce(750,1000),0.2125);
  assert.equal(api.cursorForce(1500,1000),0.85);
  assert.equal(api.cursorForce(1,0),0);
  const state=api.createEnvironment(); state.target=0.85;
  api.stepEnvironment(state,0.05); assert(state.cursor>0 && state.cursor<0.1);
  for(let i=0;i<200;i++) api.stepEnvironment(state,0.05);
  assert(state.cursor>0.84);
  state.target=0; api.stepEnvironment(state,0.05);assert(state.cursor>0 && state.cursor<0.84);
  for(let i=0;i<300;i++)api.stepEnvironment(state,0.05);
  assert(state.cursor<0.0001);
  const simulate=dt=>{const e=api.createEnvironment();e.target=-0.85;for(let i=0;i<Math.round(1/dt);i++)api.stepEnvironment(e,dt);return e.cursor;};
  assert(Math.abs(simulate(1/30)-simulate(1/120))<1e-10);
});

test('particle state is deterministic, bounded, reused and follows shared wind without precipitation', () => {
  const { api }=harness(),a=api.createEnvironment(),b=api.createEnvironment();
  const original=[...a.particles]; a.target=0.85;b.target=0.85;
  for(let i=0;i<20000;i++) {
    api.stepEnvironment(a,0.05);api.stepEnvironment(b,0.05);
    assert.equal(a.particles.length,api.MAX_PARTICLES);
    for(const p of a.particles) {
      assert(p.x>=0 && p.x<1 && p.y>=0 && p.y<1);
      assert(Number.isFinite(p.vx) && Math.abs(p.vx)<0.024 && Math.abs(p.vy)<0.0021);
      assert(p.age>=0 && p.age<p.life);
    }
  }
  assert.deepEqual(a,b); assert(a.particles.every((p,i)=>p===original[i]));
  assert(a.particles.some(p=>p.vx>0));
  const left=api.createEnvironment();left.target=-0.85;
  for(let i=0;i<200;i++)api.stepEnvironment(left,0.05);
  assert(left.particles.every(p=>p.vx<0));
  const bounded=api.createEnvironment();api.stepEnvironment(bounded,1000);assert.equal(bounded.time,0.05);
});

test('seeded terrain anchors grass roots and blends bounded detail over distance', () => {
  const {api}=harness();
  const geometry=api.createGrassGeometry();
  assert.deepEqual(geometry,api.createGrassGeometry());
  assert(geometry.count>5000 && geometry.count<=api.MAX_GRASS);
  assert(geometry.grass.every(batch=>batch.length>0));
  for(const batch of geometry.grass)for(let i=0;i<batch.length;i+=8){
    const [x,y,z,height,width,angle,stiffness]=batch.slice(i,i+8);
    assert(Math.abs(y-(api.terrainHeight(x,z)-0.025))<0.00001);
    assert(height>=0 && height<2 && width>0 && width<0.12 && stiffness>0);
    assert(Number.isFinite(angle));
  }
  assert(Math.abs(api.perlin(1.9,3.2)-api.perlin(1.901,3.2))<0.01);
  const env=api.createEnvironment();api.setGustStrength(env,0.4);assert.equal(env.gustStrength,0.4);
  api.setGustStrength(env,99);assert.equal(env.gustStrength,2);
  api.setGustStrength(env,NaN);assert.equal(env.gustStrength,1);
  for(const [w,h] of [[1920,1080],[390,844],[844,390],[3840,2160],[800,1600],[5120,1440],[320,568]]) {
    const size=api.fieldSize(w,h);assert(size.width<=1400 && size.height<=900);
    assert(size.displayWidth>w && size.displayHeight>h);
    assert.equal(size.width%11,0);assert.equal(size.height%11,0);
    assert(Math.abs(size.displayWidth/size.width-size.displayHeight/size.height)<1e-10);
    const actual=api.fieldSize(w,h,7,13);
    assert.equal(actual.width%7,0);assert.equal(actual.height%13,0);
    assert(actual.width<=1400 && actual.height<=900);
    assert(actual.displayWidth>w && actual.displayHeight>h);
  }
});

test('authored gains at defaults, independent bus multipliers, mute, reset, storage and live tracks', () => {
  const h = harness(), { api } = h;
  for (const gain of [0.2,0.25,0.3,0.16,0.17,1]) assert.equal(api.mixedGain(gain,'interface',api.AUDIO_DEFAULTS),gain);
  const audio = new h.Audio(); api.registerAuthoredAudio(audio, 0.25);
  api.setAudioPreferences({ interface: 0.5, ambience: 0.2, muted: false });
  assert.equal(audio.volume,0.125);
  assert.equal(api.mixedGain(0.15,'ambience',api.getAudioPreferences()),0.03);
  assert(h.storage.get(api.AUDIO_KEY).includes('0.5'));
  api.setAudioPreferences({ interface: 0.5, ambience: 0.2, muted: true }); assert.equal(audio.volume,0);
  api.setAudioPreferences(api.AUDIO_DEFAULTS); assert.equal(audio.volume,0.25);
  h.window.emit('storage', { key: api.AUDIO_KEY, newValue: JSON.stringify({interface:0,ambience:1,muted:false}) });
  assert.equal(audio.volume,0);
});

test('malformed or unavailable storage uses safe defaults and never blocks settings', () => {
  for (const raw of ['invalid','{}','{"interface":7,"ambience":1,"muted":false}']) {
    const { api } = harness(raw); assert.equal(api.getAudioPreferences().interface,1);
  }
  const { api }=harness(null,true);
  assert.doesNotThrow(()=>api.setAudioPreferences({interface:0.2,ambience:1,muted:false}));
  assert.equal(api.getAudioPreferences().interface,0.2);
});

test('owner wind recording loops after trusted activation, fades and releases on exit', async () => {
  const h=harness(), abort=new AbortController();
  assert.equal(h.api.WIND_ASSET,'/audio/ambience/wind.webm');
  h.api.startIndexAmbience(abort.signal,null); assert.equal(h.players.length,0);
  h.api.startIndexAmbience(abort.signal);
  const audio=h.players[0]; assert.equal(audio.loop,true); assert.equal(audio.plays,0); assert.equal(audio.volume,0);
  h.document.emit('pointerover',{isTrusted:true}); h.document.emit('click',{isTrusted:false}); assert.equal(audio.plays,0);
  h.document.emit('click',{isTrusted:true}); h.document.emit('click',{isTrusted:true}); assert.equal(audio.plays,1);
  await Promise.resolve();
  for(let t=0;t<2000;t+=16)h.advance(t);
  assert(Math.abs(audio.volume-h.api.WIND_AUTHORED_GAIN)<0.001);
  h.document.hidden=true;h.document.emit('visibilitychange'); assert.equal(audio.paused,true); assert.equal(h.frames.size,0);
  abort.abort(); assert.equal(audio.removed,true); assert.equal(audio.loads,1);
  h.document.emit('click',{isTrusted:true}); assert.equal(audio.plays,1);
});

test('index controller has one frame loop, persists toggle, resets reduced motion and disposes on exit', async () => {
  const bundle=await build({entryPoints:['src/scripts/indexAtmosphere.ts'],bundle:true,write:false,format:'iife',platform:'browser',
    plugins:[{name:'isolated-field',setup(b){b.onResolve({filter:/^\.\/indexField$/},()=>({path:'field',namespace:'test'}));
      b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const mountField = (container,state) => { container.environment = state; }'}));}}]});
  const h=harness(), Target=h.document.constructor;
  const element=()=>Object.assign(new Target(),{dataset:{},style:{setProperty(k,v){this[k]=v;}},value:'100',checked:false,disabled:false,attrs:{},
    setAttribute(k,v){this.attrs[k]=v;},matches(){return this.stabilized ?? false;},focus(){this.focused=true;}});
  const root=element(),media=Object.assign(new Target(),{matches:false});
  const controls=new Map();
  for(const key of ['physics-toggle','audio-toggle','audio-panel','interface-volume','ambience-volume','global-mute','audio-reset','interface-output','ambience-output','index-field'])controls.set(`[data-${key}]`,element());
  controls.get('[data-global-mute]').querySelector=()=>controls.get('[data-global-mute]').icon??={className:''};
  const links=Array.from({length:3},()=>{const a=element(),surface=element();a.querySelector=()=>surface;return a;});
  root.querySelector=s=>controls.get(s);root.querySelectorAll=()=>links;
  h.document.querySelector=()=>root;
  h.window.innerWidth=1000;
  const hover=Object.assign(new Target(),{matches:true});
  const context={...h,AbortController,matchMedia:query=>query.includes('any-hover')?hover:media};
  runInNewContext(bundle.outputFiles[0].text,context);
  assert.equal(h.frames.size,1);
  runInNewContext(bundle.outputFiles[0].text,context);assert.equal(h.frames.size,1);
  await Promise.resolve(); await Promise.resolve();
  h.advance(100);h.advance(140);
  const environment=controls.get('[data-index-field]').environment;
  assert(environment);
  h.window.emit('pointermove',{pointerType:'mouse',clientX:1000});
  assert.equal(environment.target,0.85); h.advance(180);
  assert(environment.cursor>0 && environment.cursor<0.85);
  h.document.emit('pointerleave'); assert.equal(environment.target,0);
  h.window.emit('pointermove',{pointerType:'touch',clientX:0}); assert.equal(environment.target,0);
  hover.matches=false; h.window.emit('pointermove',{pointerType:'mouse',clientX:0}); assert.equal(environment.target,0);
  hover.matches=true;
  controls.get('[data-audio-panel]').hidden=true;
  controls.get('[data-audio-toggle]').emit('click');assert.equal(controls.get('[data-audio-panel]').hidden,false);
  controls.get('[data-audio-panel]').emit('keydown',{key:'Escape'});assert.equal(controls.get('[data-audio-panel]').hidden,true);
  assert.equal(controls.get('[data-audio-toggle]').focused,true);
  controls.get('[data-interface-volume]').value='25'; controls.get('[data-interface-volume]').emit('input');
  assert.equal(controls.get('[data-interface-output]').textContent,'25%');
  assert.equal(controls.get('[data-ambience-output]').textContent,'100%');
  assert.equal(controls.get('[data-interface-volume]').style['--volume'],'25%');
  controls.get('[data-global-mute]').emit('click'); assert.equal(controls.get('[data-global-mute]').attrs['aria-pressed'],'true');
  controls.get('[data-audio-reset]').emit('click'); assert.equal(controls.get('[data-interface-output]').textContent,'100%');
  assert.equal(controls.get('[data-global-mute]').attrs['aria-pressed'],'false');
  h.window.emit('storage',{key:'phoxy.audio.v1',newValue:JSON.stringify({interface:0.5,ambience:0.3,muted:true})});
  assert.equal(controls.get('[data-interface-output]').textContent,'50%');
  assert.equal(controls.get('[data-ambience-output]').textContent,'30%');
  assert.equal(controls.get('[data-global-mute]').attrs['aria-pressed'],'true');
  assert(links[0].querySelector().style.transform.includes('translate'));
  assert.equal(links[0].style.transform,undefined,'semantic link never moves');
  links[0].stabilized=true;links[0].emit('focus');h.advance(190);
  assert.equal(links[0].querySelector().style.transform,'','focus stabilizes visual surface');
  links[0].stabilized=false;
  controls.get('[data-physics-toggle]').emit('click');
  assert.equal(h.storage.get('phoxy.index.physics.v1'),'off');
  assert.equal(links[0].querySelector().style.transform,'');
  const time=environment.time; h.advance(200); assert(environment.time>time,'physics off must not stop environment');
  h.window.emit('storage',{key:'phoxy.index.physics.v1',newValue:'on'});assert.equal(controls.get('[data-physics-toggle]').attrs['aria-pressed'],'true');
  h.window.emit('storage',{key:'phoxy.index.physics.v1',newValue:'off'});assert.equal(controls.get('[data-physics-toggle]').attrs['aria-pressed'],'false');
  h.document.hidden=true;h.document.emit('visibilitychange');assert.equal(h.frames.size,0);
  h.document.hidden=false;media.matches=true;media.emit('change');
  assert.equal(h.frames.size,0);assert.equal(controls.get('[data-physics-toggle]').disabled,true);
  assert.equal(environment.time,0);assert.equal(environment.cursor,0);
  h.window.emit('pagehide');assert.equal(root.dataset.initialized,undefined);assert.equal(h.frames.size,0);
  media.matches=false;h.window.emit('pageshow',{persisted:true});assert.equal(root.dataset.initialized,'true');assert.equal(h.frames.size,1);
  h.window.emit('pagehide');assert.equal(h.frames.size,0);
});

test('Textmode field stops in hidden/reduced modes, stays black until drawn, and destroys resources', async () => {
  const bundle=await build({entryPoints:['src/scripts/indexField.ts'],bundle:true,write:false,format:'iife',globalName:'fieldApi',platform:'browser',
    plugins:[{name:'isolated-textmode',setup(b){b.onResolve({filter:/^textmode.js$/},()=>({path:'textmode',namespace:'test'}));
      b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const textmode = {create: () => globalThis.fakeRenderer}'}));
      b.onResolve({filter:/^\.\/grassScene$/},()=>({path:'scene',namespace:'scene'}));
      b.onLoad({filter:/.*/,namespace:'scene'},()=>({contents:'export const createGrassScene = () => globalThis.fakeScene'}));
      b.onResolve({filter:/^\.\/landscapeConversion$/},()=>({path:'conversion',namespace:'conversion'}));
      b.onLoad({filter:/.*/,namespace:'conversion'},()=>({contents:'export const installLandscapeConversion = async () => () => {}'}));}}]});
  const h=harness(),Target=h.document.constructor,media=Object.assign(new Target(),{matches:false});let draws=0,destroyed=0,stops=0,disconnected=0,redraws=0,loops=0,removed=0,resizeCallback;const sizes=[];
  const canvas=Object.assign(new Target(),{style:{},setAttribute(){},remove(){removed++;}});
  const fakeRenderer={canvas,grid:{cols:4,rows:4},frameRate(){},draw(fn){this.fn=fn;},postDraw(fn){this.post=fn;},setup(fn){this.pending=fn();return Promise.resolve();},
    background(){draws++;},push(){},translate(){},char(){},charColor(){},cellColor(){},point(){},pop(){},
    createTexture(){const texture={characters(){return this;},cellColorMode(){return this;},cellColor(){return this;},conversionMode(){return this;},dispose(){}};return texture;},image(){},noLoop(){stops++;},loop(){loops++;},redraw(){redraws++;},resizeCanvas(w,h){sizes.push([w,h]);},destroy(){destroyed++;}};
  const container={dataset:{},clientWidth:1920,clientHeight:500,appendChild(){},removeAttribute(){delete this.dataset.ready;}};
  h.document.createElement=()=>canvas;
  const fakeScene={canvas:new Target(),count:100,resize(){},draw(){},dispose(){}};
  const context={...h,AbortController,fakeRenderer,fakeScene,setTimeout,clearTimeout,matchMedia:()=>media,ResizeObserver:class{constructor(fn){resizeCallback=fn;}observe(){}disconnect(){disconnected++;}}};
  runInNewContext(bundle.outputFiles[0].text,context);
  const abort=new AbortController();context.fieldApi.mountField(container,h.api.createEnvironment(),abort.signal);
  await fakeRenderer.pending;
  assert.equal(container.dataset.ready,undefined);fakeRenderer.fn();fakeRenderer.post();assert.equal(container.dataset.ready,'true');
  h.document.hidden=true;h.document.emit('visibilitychange');fakeRenderer.fn();assert.equal(draws,1);assert(stops>0);
  h.document.hidden=false; media.matches=true;media.emit('change');assert(redraws>0);
  const loopsBefore=loops; resizeCallback();assert.equal(loops,loopsBefore);assert.equal(sizes.length,0);
  container.clientWidth=900;resizeCallback();assert.equal(sizes.length,1);
  assert(sizes[0][0]<=1400 && sizes[0][1]<=900);
  canvas.emit('webglcontextlost',{preventDefault(){}});
  assert.equal(destroyed,1);assert.equal(disconnected,1);assert.equal(removed,1);assert.equal(container.dataset.ready,undefined);
  abort.abort();assert.equal(destroyed,1);
  context.fieldApi.mountField(container,h.api.createEnvironment(),new AbortController().signal);
  await fakeRenderer.pending;
  fakeRenderer.background=()=>{throw Error('failed frame');};fakeRenderer.fn();
  assert.equal(container.dataset.ready,undefined);assert.equal(destroyed,2);
});
