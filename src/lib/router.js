import { useEffect, useState } from 'react';
import { prefersReducedMotion } from './utils.js';

/*
 * Tiny router with two modes:
 *  - path mode (web build, `npm run build`): real URLs such as /about or /?section=verticals.
 *    Every page is pre-rendered to its own HTML file, so crawlers and no-JavaScript readers get the full content.
 *  - hash mode (single-file build, `npm run build:single`): #/about — works when index.html is opened from disk.
 * In-page sections use the `section` query param, e.g. /?section=verticals
 */

export const HASH_MODE = import.meta.env.MODE === 'single';
const ROUTE_EVENT = 'santech:navigate';
const isBrowser = typeof window !== 'undefined';

let serverRoute = null;
/** Used by the pre-renderer: render the app for this path instead of reading window.location. */
export function setServerRoute(path) {
  serverRoute = { path, query: {} };
}

function parseQuery(qs = '') {
  return Object.fromEntries(new URLSearchParams(qs));
}

function parse() {
  if (!isBrowser) return serverRoute ?? { path: '/', query: {} };
  if (HASH_MODE) {
    const raw = window.location.hash.replace(/^#/, '') || '/';
    const [path, query = ''] = raw.split('?');
    return { path: path.startsWith('/') ? path : `/${path}`, query: parseQuery(query) };
  }
  return { path: window.location.pathname || '/', query: parseQuery(window.location.search) };
}

export function buildHref(to = '/', query) {
  const qs = query && Object.keys(query).length ? `?${new URLSearchParams(query)}` : '';
  return HASH_MODE ? `#${to}${qs}` : `${to}${qs}`;
}

function currentHref() {
  if (HASH_MODE) return window.location.hash || '#/';
  return `${window.location.pathname}${window.location.search}`;
}

/** Calls `callback` whenever the route changes (link click, search result, back/forward). Returns an unsubscribe function. */
export function onRouteChange(callback) {
  const events = HASH_MODE ? ['hashchange'] : ['popstate', ROUTE_EVENT];
  events.forEach((name) => window.addEventListener(name, callback));
  return () => events.forEach((name) => window.removeEventListener(name, callback));
}

export function useRoute() {
  // Path mode: the first render must match the pre-rendered HTML (which has no query), so the query is applied after mount.
  const [route, setRoute] = useState(() => (HASH_MODE || !isBrowser ? parse() : { ...parse(), query: {} }));
  useEffect(() => {
    const update = () => setRoute(parse());
    if (!HASH_MODE && window.location.search) update();
    return onRouteChange(update);
  }, []);
  return route;
}

function scrollToTarget(href) {
  const section = new URLSearchParams(href.split('?')[1] || '').get('section');
  if (!section || !scrollToSection(section)) {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}

export function navigate(to, query) {
  const href = buildHref(to, query);
  if (HASH_MODE) {
    window.location.hash = href.slice(1);
    return;
  }
  if (href === currentHref()) {
    scrollToTarget(href);
    return;
  }
  window.history.pushState(null, '', href);
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  return true;
}

/** Link clicks: keep the browser's own behaviour for new-tab/modified clicks, otherwise route in-app. */
export function handleLinkClick(event, href) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = event.currentTarget?.getAttribute?.('target');
  if (target && target !== '_self') return;
  if (href === currentHref()) {
    // Re-clicking a link to the current route should still scroll (no route change fires).
    event.preventDefault();
    scrollToTarget(href);
    return;
  }
  if (!HASH_MODE) {
    event.preventDefault();
    window.history.pushState(null, '', href);
    window.dispatchEvent(new Event(ROUTE_EVENT));
  }
}
