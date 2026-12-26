// One base path for links, assets and the History API. GitHub project Pages
// hosts the site under the repository name; dev/custom-domain builds use '/'.
export const BASE_PATH = (import.meta.env?.BASE_URL || '/UV-Consortium-Solutions-/').replace(/\/?$/, '/');
export function sitePath(value = '') {
  const route = String(value).replace(/^#\/?/, '').replace(/^\/+/, '');
  return BASE_PATH + route;
}
export function readLocation() {
  const base = BASE_PATH.replace(/\/$/, '');
  let path = window.location.pathname;
  if (base && (path === base || path.startsWith(base + '/'))) path = path.slice(base.length);
  path = path.replace(/^\/+|\/+$/g, '');
  return { page: path === 'index.html' ? '' : path, search: window.location.search };
}
export function migrateLegacyURL() {
  if (window.location.hash.startsWith('#/')) {
    history.replaceState(null, '', sitePath(window.location.hash.slice(2)));
  }
}
export function installNavigation() {
  const follow = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(BASE_PATH) || url.hash) return;
    event.preventDefault();
    const next = url.pathname + url.search;
    if (next !== location.pathname + location.search) history.pushState(null, '', next);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  document.addEventListener('click', follow);
  return () => document.removeEventListener('click', follow);
}
