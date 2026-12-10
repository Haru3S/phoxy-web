type Renderer = Awaited<ReturnType<typeof import('./foxtrot/renderer').createRenderer>>;

export function mountFoxtrot(page: HTMLElement) {
  const host = page.querySelector<HTMLElement>('[data-foxtrot-field]');
  const content = page.querySelector<HTMLElement>('[data-foxtrot-content]');
  const button = page.querySelector<HTMLButtonElement>('[data-foxtrot-pause]');
  if (!host || !content || !button || page.dataset.mounted) return;
  page.dataset.mounted = 'true';
  const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = new AbortController();
  let renderer: Renderer, stopped = false, paused = false, loading = false, generation = 0;
  let lastReduced = media.matches, watcher = 0;
  try { paused = sessionStorage.getItem('phoxy.foxtrot.paused') === 'true'; } catch { /* Preference storage is optional. */ }
  const state = () => ({ paused, reduced: media.matches, hidden: document.hidden });
  const sync = () => {
    if (stopped) return;
    lastReduced = media.matches;
    button.disabled = media.matches; button.setAttribute('aria-pressed', String(paused || media.matches));
    const label = media.matches ? 'Motion reduced by system preference' : paused ? 'Resume animation' : 'Pause animation';
    button.setAttribute('aria-label', label); button.title = label;
    button.querySelector('i')?.setAttribute('class', `ph ph-${paused || media.matches ? 'play' : 'pause'}`);
    renderer?.motion(state());
  };
  async function initialize() {
    if (stopped || loading || document.hidden) return;
    loading = true; const current = ++generation;
    try {
      const { createRenderer } = await import('./foxtrot/renderer');
      if (stopped || current !== generation) return;
      const next = await createRenderer(host!, content!);
      if (stopped || current !== generation) { next?.dispose(); return; }
      renderer = next; button!.hidden = !next;
      sync();
    } catch { button!.hidden = true; }
    finally { if (current === generation) loading = false; }
  }
  const visibility = () => { if (!renderer && !loading && !document.hidden) void initialize(); sync(); };
  const stop = () => {
    if (stopped) return; stopped = true; generation++;
    listeners.abort(); clearInterval(watcher); renderer?.dispose(); delete page.dataset.mounted;
  };
  button.addEventListener('click', () => {
    if (media.matches) return;
    paused = !paused;
    try { sessionStorage.setItem('phoxy.foxtrot.paused', String(paused)); } catch { /* In-memory preference remains. */ }
    sync();
  }, { signal: listeners.signal });
  media.addEventListener('change', sync, { signal: listeners.signal });
  document.addEventListener('visibilitychange', visibility, { signal: listeners.signal });
  window.addEventListener('pagehide', stop, { signal: listeners.signal });
  // Some browser engines delay media-query change delivery while idle. This
  // low-frequency preference check never draws and does no work while hidden.
  watcher = window.setInterval(() => { if (!document.hidden && media.matches !== lastReduced) sync(); }, 500);
  host.addEventListener('foxtrot-context-lost', () => {
    renderer = undefined; button.hidden = true;
    // Rebuild only after the browser actually restores the lost context.
  }, { signal: listeners.signal });
  host.addEventListener('foxtrot-context-restored', () => { if (!stopped && !renderer) void initialize(); }, { signal: listeners.signal });
  host.addEventListener('foxtrot-render-failed', () => { button.hidden = true; }, { signal: listeners.signal });
  sync(); void initialize();
  return stop;
}
const mount = () => document.querySelectorAll<HTMLElement>('[data-foxtrot]').forEach(mountFoxtrot);
mount();
window.addEventListener('pageshow', mount);
