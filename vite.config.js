import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`        -> dist/          (web hosting: real URLs, every page pre-rendered to HTML — see scripts/prerender.mjs)
// `npm run build:single` -> dist-single/   (one self-contained index.html with #/ links, opens via double-click)
export default defineConfig(({ mode }) => ({
  base: mode === 'single' ? './' : '/',
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  plugins: [react(), mode === 'single' && viteSingleFile()].filter(Boolean),
}));