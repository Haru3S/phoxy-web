export function mountSkeleton(host: HTMLElement, signal: AbortSignal) {
  const image = host.querySelector<HTMLImageElement>('img');
  const unavailable = host.querySelector<HTMLElement>('[data-asset-unavailable]');
  if (!image || !unavailable || signal.aborted) return;
  let finished = false, disposed = false, decoding = false, visible = false, delayed = false;
  const state = (value: string) => {
    host.dataset.assetState = value;
    host.setAttribute('aria-busy', String(value === 'loading'));
  };
  state('loading');
  const update = () => {
    if (!finished && visible && delayed) host.setAttribute('data-skeleton-visible', '');
    else host.removeAttribute('data-skeleton-visible');
  };
  const timer = window.setTimeout(() => { delayed = true; update(); }, 150);
  const observer = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting; update();
  });
  observer?.observe(host);
  if (!observer) visible = true;
  const finish = (ready: boolean) => {
    if (finished || disposed) return;
    finished = true; clearTimeout(timer); observer?.disconnect();
    state(ready ? 'ready' : 'unavailable'); unavailable.hidden = ready; image.hidden = !ready;
    update();
  };
  const load = async () => {
    if (finished || disposed || decoding) return;
    if (!image.naturalWidth) { finish(false); return; }
    decoding = true;
    try { if (typeof image.decode === 'function') await image.decode(); finish(true); }
    catch { finish(false); }
  };
  image.addEventListener('load', load, { signal });
  image.addEventListener('error', () => finish(false), { signal });
  if (image.complete) void load();
  signal.addEventListener('abort', () => {
    disposed = true; clearTimeout(timer); observer?.disconnect();
    host.removeAttribute('data-skeleton-visible'); host.removeAttribute('data-asset-state'); host.removeAttribute('aria-busy');
    unavailable.hidden = true; image.hidden = false;
  }, { once: true });
}

let controller: AbortController | undefined;
export function initSkeletons() {
  if (controller) return;
  controller = new AbortController();
  document.querySelectorAll<HTMLElement>('[data-skeleton]').forEach(host => mountSkeleton(host, controller!.signal));
}
initSkeletons();
window.addEventListener('pagehide', () => { controller?.abort(); controller = undefined; });
window.addEventListener('pageshow', event => { if (event.persisted) initSkeletons(); });
