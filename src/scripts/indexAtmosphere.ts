import { PHYSICS_KEY, createEnvironment, cursorForce, environmentalWind, physicsEnabled, stepEnvironment, stepSpring, type Spring } from './indexEnvironment';
import { AUDIO_DEFAULTS, getAudioPreferences, setAudioPreferences, subscribeAudioPreferences } from './audioPreferences';
import { startIndexAmbience } from './indexAmbience';

export function initIndex() {
  const root = document.querySelector<HTMLElement>('[data-index-atmosphere]');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let saved: string | null = null;
  try { saved = localStorage.getItem(PHYSICS_KEY); } catch { /* Optional storage. */ }
  let enabled = physicsEnabled(saved, reduced.matches);
  const toggle = root.querySelector<HTMLButtonElement>('[data-physics-toggle]')!;
  const links = [...root.querySelectorAll<HTMLAnchorElement>('.index-links a')];
  const surfaces = links.map(link => link.querySelector<HTMLElement>('span')!);
  let springs: Spring[][] = links.map(() => Array.from({ length: 3 }, () => ({ position: 0, velocity: 0 })));
  const reset = () => {
    springs = links.map(() => Array.from({ length: 3 }, () => ({ position: 0, velocity: 0 })));
    surfaces.forEach(surface => { surface.style.transform = ''; });
  };
  const reflect = () => {
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.disabled = reduced.matches;
    toggle.title = reduced.matches ? 'Navigation wind disabled by reduced-motion preference' : `Navigation wind: ${enabled ? 'on' : 'off'}`;
  };
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    saved = enabled ? 'on' : 'off';
    try { localStorage.setItem(PHYSICS_KEY, saved); } catch { /* Optional storage. */ }
    reset(); reflect();
  }, { signal });
  links.forEach(link => {
    for (const type of ['pointerenter', 'focus', 'pointerdown']) link.addEventListener(type, reset, { signal });
    link.addEventListener('dragstart', event => event.preventDefault(), { signal });
  });
  const audioButton = root.querySelector<HTMLButtonElement>('[data-audio-toggle]')!;
  const panel = root.querySelector<HTMLElement>('[data-audio-panel]')!;
  audioButton.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    audioButton.setAttribute('aria-expanded', String(!panel.hidden));
  }, { signal });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') { panel.hidden = true; audioButton.setAttribute('aria-expanded', 'false'); audioButton.focus(); }
  }, { signal });
  const ui = root.querySelector<HTMLInputElement>('[data-interface-volume]')!;
  const ambience = root.querySelector<HTMLInputElement>('[data-ambience-volume]')!;
  const muted = root.querySelector<HTMLButtonElement>('[data-global-mute]')!;
  const sync = () => {
    const p = getAudioPreferences(); ui.value = String(p.interface * 100); ambience.value = String(p.ambience * 100);
    muted.setAttribute('aria-pressed', String(p.muted));
    muted.title = p.muted ? 'Unmute all audio' : 'Mute all audio';
    muted.querySelector('i')!.className = `ph ph-speaker-${p.muted ? 'slash' : 'high'}`;
    for (const control of [ui, ambience]) control.style.setProperty('--volume', `${control.value}%`);
    root.querySelector('[data-interface-output]')!.textContent = `${Math.round(p.interface * 100)}%`;
    root.querySelector('[data-ambience-output]')!.textContent = `${Math.round(p.ambience * 100)}%`;
  };
  for (const control of [ui, ambience]) control.addEventListener('input', () => {
    setAudioPreferences({ ...getAudioPreferences(), interface: Number(ui.value) / 100, ambience: Number(ambience.value) / 100 });
  }, { signal });
  muted.addEventListener('click', () => setAudioPreferences({ ...getAudioPreferences(), muted: !getAudioPreferences().muted }), { signal });
  root.querySelector('[data-audio-reset]')!.addEventListener('click', () => setAudioPreferences({ ...AUDIO_DEFAULTS }), { signal });
  const unsubscribe = subscribeAudioPreferences(sync);
  sync(); reflect();
  startIndexAmbience(signal);
  const environment = createEnvironment();
  const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const neutral = () => { environment.target = 0; };
  window.addEventListener('pointermove', event => {
    if (!hover.matches || reduced.matches || document.hidden || event.pointerType === 'touch') return;
    environment.target = cursorForce(event.clientX, window.innerWidth);
  }, { signal, passive: true });
  document.addEventListener('pointerleave', neutral, { signal });
  window.addEventListener('pointerout', event => { if (!event.relatedTarget) neutral(); }, { signal });
  window.addEventListener('pointercancel', neutral, { signal });
  window.addEventListener('blur', neutral, { signal });
  window.addEventListener('resize', neutral, { signal, passive: true });
  hover.addEventListener('change', neutral, { signal });
  let frame = 0, last = 0;
  const tick = (now: number) => {
    frame = 0;
    if (signal.aborted || document.hidden || reduced.matches) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now; stepEnvironment(environment, dt);
    links.forEach((link, i) => {
      if (!enabled || link.matches(':hover, :focus-within, :active')) return;
      const breeze = environmentalWind(environment, i * 1.8, 0);
      springs[i] = springs[i].map((spring, axis) => stepSpring(spring, breeze * [2.7, 5.2, 0.4][axis], dt, [3, 6, 0.5][axis]));
      const [x, y, angle] = springs[i].map(s => s.position);
      surfaces[i].style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;
    });
    frame = requestAnimationFrame(tick);
  };
  const resume = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; last = 0;
    neutral();
    enabled = physicsEnabled(saved, reduced.matches); reset(); reflect();
    if (!document.hidden && !reduced.matches && !signal.aborted) frame = requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange', resume, { signal });
  reduced.addEventListener('change', () => { Object.assign(environment, createEnvironment()); resume(); }, { signal });
  window.addEventListener('storage', event => {
    if (event.key === PHYSICS_KEY || event.key === null) { saved = event.newValue; resume(); }
  }, { signal });
  const field = root.querySelector<HTMLElement>('[data-index-field]')!;
  void import('./indexField').then(({ mountField }) => {
    if (!signal.aborted) { try { mountField(field, environment, signal); } catch { /* Pure-black fallback. */ } }
  }).catch(() => { /* Pure-black fallback on unsupported WebGL/import. */ });
  window.addEventListener('pagehide', () => {
    controller.abort(); if (frame) cancelAnimationFrame(frame); reset(); unsubscribe(); delete root.dataset.initialized;
  }, { once: true, signal });
  resume();
}
initIndex();
window.addEventListener('pageshow', event => { if (event.persisted) initIndex(); });
