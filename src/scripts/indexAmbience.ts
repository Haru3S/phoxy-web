import { getAudioPreferences, mixedGain, subscribeAudioPreferences } from './audioPreferences';

// Owner-supplied recording, served locally and unlocked by a trusted interaction.
export const WIND_ASSET: string | null = '/audio/ambience/wind.webm';
export const WIND_AUTHORED_GAIN = 0.15;
export function startIndexAmbience(signal: AbortSignal, asset: string | null = WIND_ASSET) {
  if (signal.aborted || !asset) return;
  let unlocked = false;
  const audio = new Audio(asset);
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = 0;
  let disposed = false;
  let starting = false, frame = 0, last = 0;
  const fade = (now: number) => {
    frame = 0;
    if (disposed || document.hidden) return;
    const target = mixedGain(WIND_AUTHORED_GAIN, 'ambience', getAudioPreferences());
    const dt = last ? Math.min((now - last) / 1000, 0.25) : 0;
    last = now;
    audio.volume += Math.sign(target - audio.volume) * Math.min(Math.abs(target - audio.volume), dt * 0.12);
    if (target === 0 && audio.volume === 0) audio.pause();
    if (!audio.paused || Math.abs(target - audio.volume) > 0.001) frame = requestAnimationFrame(fade);
  };
  const update = () => {
    if (disposed) return;
    if (!unlocked || document.hidden) { audio.pause(); audio.volume = 0; if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; return; }
    const p = getAudioPreferences();
    if (audio.paused && !starting && !p.muted && p.ambience > 0) {
      starting = true;
      try { void audio.play().then(() => { starting = false; if (disposed || document.hidden) audio.pause(); }).catch(() => { starting = false; }); }
      catch { starting = false; }
    }
    if (!frame) { last = 0; frame = requestAnimationFrame(fade); }
  };
  const unlock = (event: Event) => {
    if (!event.isTrusted) return;
    if (event instanceof PointerEvent && (event.button !== 0 || !event.isPrimary)) return;
    if (event instanceof KeyboardEvent && (event.repeat || event.ctrlKey || event.metaKey || event.altKey)) return;
    unlocked = true;
    update();
  };
  for (const type of ['pointerdown', 'keydown', 'click']) document.addEventListener(type, unlock, { capture: true, signal });
  document.addEventListener('visibilitychange', update, { signal });
  const unsubscribe = subscribeAudioPreferences(update);
  signal.addEventListener('abort', () => {
    disposed = true;
    unsubscribe(); if (frame) cancelAnimationFrame(frame); audio.pause(); audio.removeAttribute('src'); audio.load();
  }, { once: true });
}
