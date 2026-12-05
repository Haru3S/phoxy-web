const destinations = new Set(['/', '/about', '/fs', '/links', '/support']);
export function transitionDestination(link: HTMLAnchorElement, event: MouseEvent, current: URL): URL | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    || link.hasAttribute('download') || (link.target && link.target !== '_self') || link.relList.contains('external')
    || link.hasAttribute('data-no-transition')) return null;
  const url = new URL(link.href, current);
  if (url.origin !== current.origin || !destinations.has(url.pathname.replace(/\/$/, '') || '/') || url.search
    || (url.pathname === current.pathname && url.search === current.search)) return null;
  return url;
}

export function initPageTransitions() {
  const root = document.documentElement;
  if (root.dataset.transitionsInitialized) return;
  root.dataset.transitionsInitialized = 'true';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let departure = 0, recovery = 0, navigating = false;
  const reset = () => {
    clearTimeout(departure); clearTimeout(recovery); navigating = false;
    root.classList.remove('page-departing', 'page-arriving');
  };
  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || reduced.matches || !CSS.supports('transition', 'opacity 180ms')) return;
    const url = transitionDestination(link, event, new URL(location.href));
    if (!url) return;
    event.preventDefault();
    if (navigating) return;
    navigating = true;
    root.classList.add('page-departing');
    departure = window.setTimeout(() => {
      try { location.assign(url.href); } catch { reset(); }
    }, 180);
    // A canceled/failed/stalled native navigation must not leave an opaque page.
    recovery = window.setTimeout(reset, 1500);
  });
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', event => {
    reset();
    if (event.persisted && !reduced.matches) {
      root.classList.add('page-arriving');
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('page-arriving')));
      recovery = window.setTimeout(reset, 1000);
    }
  });
  reduced.addEventListener('change', () => { if (reduced.matches) reset(); });
}
initPageTransitions();
