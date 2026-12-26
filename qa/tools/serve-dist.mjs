// Serves a built copy of the site the way Netlify does, so it can be tested before publishing:
//   /about -> about.html, /about/ -> redirects to /about, unknown paths -> 404.html with status 404.
// Usage: node tools/serve-dist.mjs <folder> [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '../dist');
const port = Number(process.argv[3] || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2',
};

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error(`No built site found in ${root}. Run "npm run build" in the website folder first.`);
  process.exit(1);
}

const isFile = (p) => p.startsWith(root) && fs.existsSync(p) && fs.statSync(p).isFile();

http
  .createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
    const { pathname, search } = new URL(req.url, 'http://local');
    const rel = decodeURIComponent(pathname);
    if (rel.length > 1 && rel.endsWith('/') && isFile(path.join(root, `${rel.slice(0, -1)}.html`))) {
      return res.writeHead(301, { Location: rel.slice(0, -1) + search }).end();
    }
    const candidates = [path.join(root, rel), path.join(root, `${rel}.html`), path.join(root, rel, 'index.html')].map((p) => path.normalize(p));
    const file = candidates.find(isFile);
    const status = file ? 200 : 404;
    const body = file ? fs.readFileSync(file) : fs.existsSync(path.join(root, '404.html')) ? fs.readFileSync(path.join(root, '404.html')) : Buffer.from('Not found');
    const type = file ? types[path.extname(file).toLowerCase()] || 'application/octet-stream' : 'text/html; charset=utf-8';
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
  })
  .listen(port, '127.0.0.1', () => console.log(`Serving ${root} at http://127.0.0.1:${port}/`));
