/*
 * Pre-renders every page of the web build to plain HTML so the site is readable without JavaScript
 * (search engines, ChatGPT and other AI/link-preview fetchers, accessibility tools).
 * The design is unchanged: the browser loads the same app and attaches to this HTML.
 *
 * Runs after `vite build` (client -> dist/) and `vite build --ssr` (renderer -> dist-ssr/). Writes:
 *   dist/index.html, dist/about.html, ..., dist/verticals/<id>.html, dist/404.html, dist/sitemap.xml
 * `.html` files (not folders) so static hosts (GitHub Pages, Netlify) serve /about from about.html without a trailing-slash redirect.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { render, pageMeta, ROUTES, NOT_FOUND_ROUTE, SITE } = await import(
  pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
);

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pageUrl = (route) => `${SITE.url}${route === '/' ? '/' : route}`;

/** Replace exactly one match (fails the build if the template changed shape). */
function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`prerender: could not find ${label} in dist/index.html`);
  return html.replace(pattern, typeof replacement === 'function' ? replacement : () => replacement);
}

const setAttr = (html, pattern, value, label) =>
  replaceOnce(html, pattern, (_, before, after) => `${before}${escapeAttr(value)}${after}`, label);

function buildPage(route, { notFound = false } = {}) {
  const meta = pageMeta(route);
  let html = template;
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeText(meta.title)}</title>`, '<title>');
  if (meta.description) {
    html = setAttr(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, meta.description, 'meta description');
    html = setAttr(html, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, meta.description, 'og:description');
  }
  if (route !== '/') html = setAttr(html, /(<meta\s+property="og:title"\s+content=")[^"]*(")/, meta.title, 'og:title');
  if (notFound) {
    html = replaceOnce(html, /<link\s+rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />', 'canonical');
    html = replaceOnce(html, /\s*<meta\s+property="og:url"[^>]*>/, '', 'og:url');
  } else {
    html = setAttr(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, pageUrl(route), 'canonical');
    html = setAttr(html, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, pageUrl(route), 'og:url');
  }
  // The page content is now in the HTML, so the "please enable JavaScript" notice is not needed.
  html = replaceOnce(html, /\s*<noscript id="noscript-message">[\s\S]*?<\/noscript>/, '', 'noscript message');
  const appHtml = render(route);
  return replaceOnce(html, /<div id="root"><\/div>/, `<div id="root" data-route="${escapeAttr(route)}">${appHtml}</div>`, '<div id="root">');
}

async function write(file, html) {
  const abs = path.join(dist, file);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, html, 'utf8');
  console.log(`  prerendered  ${file.padEnd(28)} ${(Buffer.byteLength(html) / 1024).toFixed(1)} kB`);
}

const fileFor = (route) => (route === '/' ? 'index.html' : `${route.slice(1)}.html`);

for (const route of ROUTES) await write(fileFor(route), buildPage(route));
await write('404.html', buildPage(NOT_FOUND_ROUTE, { notFound: true }));

const today = new Date().toISOString().slice(0, 10);
const entries = ROUTES.map((route) => {
  const priority = route === '/' ? '1.0' : route.startsWith('/verticals/') ? '0.8' : '0.7';
  return `  <url>
    <loc>${escapeText(pageUrl(route))}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${priority}</priority>
  </url>`;
});
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`,
  'utf8',
);
console.log(`  sitemap.xml  ${ROUTES.length} URLs`);

await rm(ssrDir, { recursive: true, force: true });
