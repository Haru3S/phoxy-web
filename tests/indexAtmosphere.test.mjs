import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { build } from 'esbuild';

const compiled = await build({ stdin: { contents: `
  export * from './src/scripts/indexEnvironment';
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

test('absent wind asset allocates nothing; supplied test asset is gated, faded and cleaned up', async () => {
  const h=harness(), abort=new AbortController();
  assert.equal(h.api.WIND_ASSET,null);
  h.api.startIndexAmbience(abort.signal); assert.equal(h.players.length,0);
  h.api.startIndexAmbience(abort.signal,'synthetic-approved-test.ogg');
  const audio=h.players[0]; assert.equal(audio.plays,0); assert.equal(audio.volume,0);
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
      b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const mountField = () => {}'}));}}]});
  const h=harness(), Target=h.document.constructor;
  const element=()=>Object.assign(new Target(),{dataset:{},style:{},value:'100',checked:false,disabled:false,attrs:{},
    setAttribute(k,v){this.attrs[k]=v;},matches(){return false;},focus(){}});
  const root=element(),media=Object.assign(new Target(),{matches:false});
  const controls=new Map();
  for(const key of ['physics-toggle','audio-toggle','audio-panel','interface-volume','ambience-volume','global-mute','audio-reset','interface-output','ambience-output','index-field'])controls.set(`[data-${key}]`,element());
  const links=Array.from({length:3},()=>{const a=element(),surface=element();a.querySelector=()=>surface;return a;});
  root.querySelector=s=>controls.get(s);root.querySelectorAll=()=>links;
  h.document.querySelector=()=>root;
  const context={...h,AbortController,matchMedia:()=>media};
  runInNewContext(bundle.outputFiles[0].text,context);
  assert.equal(h.frames.size,1);
  runInNewContext(bundle.outputFiles[0].text,context);assert.equal(h.frames.size,1);
  h.advance(100);h.advance(140);
  assert(links[0].querySelector().style.transform.includes('translate'));
  controls.get('[data-physics-toggle]').emit('click');
  assert.equal(h.storage.get('phoxy.index.physics.v1'),'off');
  assert.equal(links[0].querySelector().style.transform,'');
  h.document.hidden=true;h.document.emit('visibilitychange');assert.equal(h.frames.size,0);
  h.document.hidden=false;media.matches=true;media.emit('change');
  assert.equal(h.frames.size,0);assert.equal(controls.get('[data-physics-toggle]').disabled,true);
  h.window.emit('pagehide');assert.equal(root.dataset.initialized,undefined);assert.equal(h.frames.size,0);
});

test('Textmode field stops in hidden/reduced modes, keeps fallback until drawn, and destroys resources', async () => {
  const bundle=await build({entryPoints:['src/scripts/indexField.ts'],bundle:true,write:false,format:'iife',globalName:'fieldApi',platform:'browser',
    plugins:[{name:'isolated-textmode',setup(b){b.onResolve({filter:/^textmode.js$/},()=>({path:'textmode',namespace:'test'}));
      b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const textmode = {create: () => globalThis.fakeRenderer}'}));}}]});
  const h=harness(),Target=h.document.constructor,media=Object.assign(new Target(),{matches:false});let draws=0,destroyed=0,stops=0,disconnected=0;
  const canvas=Object.assign(new Target(),{setAttribute(){}});
  const fakeRenderer={canvas,grid:{cols:4,rows:4},frameRate(){},draw(fn){this.fn=fn;},setup(fn){fn();return Promise.resolve();},
    background(){draws++;},push(){},translate(){},char(){},charColor(){},cellColor(){},point(){},pop(){},
    noLoop(){stops++;},loop(){},redraw(){},resizeCanvas(){},destroy(){destroyed++;}};
  const container={dataset:{},clientWidth:1920,clientHeight:500,appendChild(){},removeAttribute(){delete this.dataset.ready;}};
  const context={...h,fakeRenderer,matchMedia:()=>media,ResizeObserver:class{observe(){}disconnect(){disconnected++;}}};
  runInNewContext(bundle.outputFiles[0].text,context);
  const abort=new AbortController();context.fieldApi.mountField(container,{time:0},abort.signal);
  assert.equal(container.dataset.ready,undefined);fakeRenderer.fn();assert.equal(container.dataset.ready,'true');
  h.document.hidden=true;h.document.emit('visibilitychange');fakeRenderer.fn();assert.equal(draws,1);assert(stops>0);
  media.matches=true;media.emit('change');abort.abort();assert.equal(destroyed,1);assert.equal(disconnected,1);assert.equal(container.dataset.ready,undefined);
});
