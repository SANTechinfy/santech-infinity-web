import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import { HASH_MODE } from './lib/router.js';
import './index.css';

const container = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
const normalize = (p) => (p || '/').replace(/(.)\/+$/, '$1');

// Old links such as /#/about (from the earlier hash-based site) → /about
if (!HASH_MODE && window.location.hash.startsWith('#/')) {
  window.location.replace(window.location.hash.slice(1));
} else if (!HASH_MODE && container.hasChildNodes() && normalize(container.dataset.route) === normalize(window.location.pathname)) {
  // Pre-rendered page for this URL: attach to the existing HTML instead of re-drawing it.
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}