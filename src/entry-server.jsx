import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App, { resolve } from './App.jsx';
import { setServerRoute } from './lib/router.js';
import { VERTICALS, VERTICAL_MAP } from './data/verticals.js';

export { SITE } from './data/site.js';

/** Build-time renderer used by scripts/prerender.mjs. Not shipped to the browser. */

export const ROUTES = [
  '/',
  '/solutions',
  '/insights',
  '/about',
  '/contact',
  ...VERTICALS.map((v) => `/verticals/${v.id}`),
];

export const NOT_FOUND_ROUTE = '/404';

export function render(path) {
  setServerRoute(path);
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

export function pageMeta(path) {
  const { title } = resolve({ path, query: {} });
  const vertical = VERTICAL_MAP[path.match(/^\/verticals\/([\w-]+)$/)?.[1]];
  return { title, description: vertical ? `${vertical.summary} ${vertical.tagline}` : null };
}