import { controls, defaults, type Parameters, type Parameter } from './material';
import { FactoryAudio, type Telemetry } from './browser';
import { interpret } from './interpretation';
const storageKey = 'phoxy.fractal-factory.v1';
export function mountFactory(page: HTMLElement) {
  if (page.dataset.factoryMounted) return;
  const panel = page.querySelector<HTMLElement>('[data-factory-panel]');
  const toggle = page.querySelector<HTMLButtonElement>('[data-factory-toggle]');
  if (!panel || !toggle) return;
  page.dataset.factoryMounted = 'true';
  const listeners = new AbortController(), signal = listeners.signal;
  const display = panel.querySelector<HTMLElement>('[data-factory-display]')!;
  const notice = panel.querySelector<HTMLElement>('[data-factory-notice]')!;
  const enable = panel.querySelector<HTMLButtonElement>('[data-factory-enable]')!;
  const freeze = panel.querySelector<HTMLButtonElement>('[data-factory-freeze]')!;
  const bypass = panel.querySelector<HTMLButtonElement>('[data-factory-bypass]')!;
  // History restoration can reuse the old DOM after the engine was disposed.
  // Only numeric preferences survive; hardware indicators must reflect the new,
  // silent engine rather than retain the previous session's switch positions.
  for (const button of [enable, freeze, bypass]) {
    button.setAttribute('aria-pressed','false'); button.querySelector('span')!.textContent='OFF';
  }
  display.textContent='EMERGENT SIGNALS / AUDIO OFF';
  notice.textContent='Enable audio to begin. Playback never starts automatically.';
  for (const key of ['factorySeconds','factoryVoices','factoryPeak','factoryCurrentSeed','factoryGrains','factoryReverses','factoryPendingSeed','factoryRequestedSeed','factoryGeneration']) delete page.dataset[key];
  let parameters: Parameters = { ...defaults }, frozen = false, bypassed = false, adjusted = 0, disposed = false;
  let telemetry: Telemetry | undefined;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const [key,,value,min,max] of controls) parameters[key] = Number.isFinite(saved[key]) ? Math.max(min, Math.min(max, saved[key])) : value;
  } catch { /* Storage is optional and invalid records use defaults. */ }
  const db = (n: number) => n > 0.00001 ? `${(20 * Math.log10(n)).toFixed(1)}dB` : '−∞dB';
  const audio = new FactoryAudio(data => {
    telemetry = data;
    page.dataset.factorySeconds = data.seconds.toFixed(2); page.dataset.factoryVoices = String(data.voices);
    page.dataset.factoryPeak = String(data.peak); page.dataset.factoryCurrentSeed = String(data.seed);
    page.dataset.factoryGrains = String(data.grains); page.dataset.factoryReverses = String(data.reverses);
    page.dataset.factoryPendingSeed = String(data.pendingSeed);
    if (!panel.hidden && performance.now() > adjusted) display.textContent = `${data.state.toUpperCase()} / GEN ${data.generation} / ${db(data.rms)} RMS / LIMIT ${(data.limiter*100).toFixed(0)}%`;
  }, state => {
    if (disposed) return;
    page.dataset.factoryState = state;
    enable.setAttribute('aria-pressed', String(audio.requested));
    enable.querySelector('span')!.textContent = audio.requested ? 'ON' : 'OFF';
    notice.textContent = state === 'failed' ? 'Audio unavailable. Try enabling again; navigation and simulation remain available.' :
      state === 'playing' ? 'Emergent Signals · live synthesis. Audio and simulation pause independently.' :
      state === 'suspended' || state === 'interrupted' ? 'Audio suspended. Return to the page or enable audio to resume.' : 'Audio muted. Enable to listen.';
    if (!audio.requested) display.textContent = 'EMERGENT SIGNALS / AUDIO OFF';
  });
  audio.configure(parameters);
  const persist = () => { try { localStorage.setItem(storageKey, JSON.stringify(parameters)); } catch { /* Optional. */ } };
  const show = (open: boolean) => {
    panel.hidden = !open; toggle!.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector<HTMLButtonElement>('[data-factory-close]')!.focus(); else toggle!.focus();
  };
  toggle.addEventListener('click', () => show(Boolean(panel.hidden)), { signal });
  panel.querySelector('[data-factory-close]')!.addEventListener('click', () => show(false), { signal });
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.stopPropagation(); show(false); } }, { signal });
  const inputs = new Map<Parameter, HTMLInputElement>();
  const set = (key: Parameter, value: number, announce = true, fine = false) => {
    const spec = controls.find(c => c[0] === key)!, input = inputs.get(key)!;
    const precision = fine ? 10 : 1;
    value = Math.round(Math.max(spec[3], Math.min(spec[4], value)) * precision) / precision;
    input.step = fine ? '0.1' : '1';
    parameters[key] = value; input.value = String(value); input.style.setProperty('--position', String((value-spec[3])/(spec[4]-spec[3])));
    const text = `${fine ? value.toFixed(1) : value}${key === 'tempo' ? ' BPM' : '%'}`;
    input.setAttribute('aria-valuetext', text); panel.querySelector(`[data-factory-value="${key}"]`)!.textContent = text;
    if (announce) { adjusted = performance.now()+2000; display.textContent = `${spec[1].toUpperCase()} / ${text}`; audio.configure(parameters, frozen, bypassed); persist(); }
  };
  for (const [key,,value,min,max] of controls) {
    const input = panel.querySelector<HTMLInputElement>(`[data-factory-knob="${key}"]`)!; inputs.set(key,input);
    set(key, parameters[key], false, !Number.isInteger(parameters[key]));
    let pointer: number | undefined, start = 0, initial = 0;
    input.addEventListener('pointerdown', event => {
      if (event.button !== 0) return; event.preventDefault(); input.focus(); pointer=event.pointerId; start=event.clientY; initial=parameters[key]; input.setPointerCapture(pointer);
    }, { signal });
    input.addEventListener('pointermove', event => { if (event.pointerId === pointer) set(key,initial+(start-event.clientY)*(max-min)/160*(event.shiftKey?0.1:1),true,event.shiftKey); }, { signal });
    // Native range touch gestures otherwise overwrite our vertical rotary value
    // with their horizontal track position, even after pointerdown cancellation.
    input.addEventListener('touchstart', event => event.preventDefault(), { signal, passive:false });
    input.addEventListener('touchmove', event => event.preventDefault(), { signal, passive:false });
    const end = () => { pointer=undefined; };
    input.addEventListener('pointerup', end, { signal }); input.addEventListener('pointercancel', end, { signal }); input.addEventListener('lostpointercapture', end, { signal });
    input.addEventListener('dblclick', () => set(key,value), { signal });
    input.addEventListener('input', () => set(key,pointer === undefined ? Number(input.value) : parameters[key],true,input.step==='0.1'), { signal });
    input.addEventListener('wheel', event => { if (document.activeElement !== input) return; event.preventDefault(); set(key,parameters[key]+(event.deltaY<0?1:-1)*(event.shiftKey?0.1:1),true,event.shiftKey); }, { signal, passive:false });
    input.addEventListener('keydown', event => {
      const delta = ['ArrowUp','ArrowRight'].includes(event.key)?1:['ArrowDown','ArrowLeft'].includes(event.key)?-1:0;
      if (delta) { event.preventDefault(); set(key,parameters[key]+delta*(event.shiftKey?0.1:1),true,event.shiftKey); }
      else if (event.key==='Home'||event.key==='End') { event.preventDefault(); set(key,event.key==='Home'?min:max); }
    }, { signal });
  }
  enable.addEventListener('click', () => { if (audio.requested) audio.mute(); else void audio.enable(); }, { signal });
  freeze.addEventListener('click', () => { frozen=!frozen; freeze.setAttribute('aria-pressed',String(frozen)); freeze.querySelector('span')!.textContent=frozen?'ON':'OFF'; audio.configure(parameters,frozen,bypassed); }, { signal });
  bypass.addEventListener('click', () => { bypassed=!bypassed; bypass.setAttribute('aria-pressed',String(bypassed)); bypass.querySelector('span')!.textContent=bypassed?'ON':'OFF'; audio.configure(parameters,frozen,bypassed); }, { signal });
  panel.querySelector('[data-factory-seed]')!.addEventListener('click', () => {
    audio.reseed(); page.dataset.factoryRequestedSeed=String(audio.seed);
    display.textContent=`SEED ${audio.seed} / NEXT PHRASE`; adjusted=performance.now()+3000;
  }, { signal });
  panel.querySelector('[data-factory-reset]')!.addEventListener('click', () => {
    for (const [key,,value] of controls) set(key,value,false);
    frozen=false;bypassed=false;freeze.setAttribute('aria-pressed','false');bypass.setAttribute('aria-pressed','false');
    freeze.querySelector('span')!.textContent='OFF';bypass.querySelector('span')!.textContent='OFF';
    audio.configure(parameters,false,false);persist();display.textContent='DEFAULTS RESTORED';adjusted=performance.now()+2000;
  }, { signal });
  document.addEventListener('visibilitychange', () => { void audio.visibility(document.hidden); }, { signal });
  const timer = window.setInterval(() => {
    if (document.hidden || !audio.requested) return;
    const field = page.querySelector<HTMLElement>('[data-foxtrot-field]'); if (field?.dataset.ready) audio.mathematics(interpret(field.dataset));
    if (!panel.hidden && telemetry) page.dataset.factoryGeneration=String(telemetry.generation);
  }, 500);
  const dispose = () => { if (disposed) return; disposed=true; clearInterval(timer); listeners.abort(); audio.dispose(); panel.hidden=true; toggle!.setAttribute('aria-expanded','false'); delete page.dataset.factoryMounted; };
  window.addEventListener('pagehide', dispose, { signal });
  page.dataset.factoryState='off';
  return dispose;
}
const mount = () => document.querySelectorAll<HTMLElement>('[data-foxtrot]').forEach(mountFactory);
mount(); window.addEventListener('pageshow', mount);
