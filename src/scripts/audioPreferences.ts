export type AudioPreferences = { interface: number; ambience: number; muted: boolean };
export const AUDIO_DEFAULTS: AudioPreferences = { interface: 1, ambience: 1, muted: false };
export const AUDIO_KEY = 'phoxy.audio.v1';
export function parseAudioPreferences(raw: string | null): AudioPreferences {
  try {
    const p = JSON.parse(raw ?? 'null');
    if (p && [p.interface, p.ambience].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1)
      && typeof p.muted === 'boolean') return { interface: p.interface, ambience: p.ambience, muted: p.muted };
  } catch { /* Defaults also cover denied storage. */ }
  return { ...AUDIO_DEFAULTS };
}
export function mixedGain(authored: number, bus: 'interface' | 'ambience', p: AudioPreferences): number {
  return p.muted ? 0 : Math.max(0, Math.min(1, authored * p[bus]));
}
let preferences = { ...AUDIO_DEFAULTS };
try { if (typeof localStorage !== 'undefined') preferences = parseAudioPreferences(localStorage.getItem(AUDIO_KEY)); } catch { /* Optional storage. */ }
const listeners = new Set<() => void>();
const tracks = new Set<{ ref: WeakRef<HTMLAudioElement>; authored: number; bus: 'interface' | 'ambience' }>();
export const getAudioPreferences = () => ({ ...preferences });
function notify() {
  for (const track of tracks) {
    const audio = track.ref.deref();
    if (!audio) { tracks.delete(track); continue; }
    audio.volume = mixedGain(track.authored, track.bus, preferences);
  }
  listeners.forEach(fn => fn());
}
export function setAudioPreferences(next: AudioPreferences) {
  preferences = parseAudioPreferences(JSON.stringify(next));
  try { localStorage.setItem(AUDIO_KEY, JSON.stringify(preferences)); } catch { /* Session still works. */ }
  notify();
}
export function subscribeAudioPreferences(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export function registerAuthoredAudio(audio: HTMLAudioElement, authored = audio.volume, bus: 'interface' | 'ambience' = 'interface') {
  const track = { ref: new WeakRef(audio), authored, bus };
  tracks.add(track);
  audio.volume = mixedGain(authored, bus, preferences);
  return () => { tracks.delete(track); };
}
if (typeof window !== 'undefined') window.addEventListener('storage', event => {
  if (event.key === AUDIO_KEY || event.key === null) {
    preferences = parseAudioPreferences(event.key === null ? null : event.newValue);
    notify();
  }
});
