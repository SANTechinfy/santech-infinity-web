import type { Browser, BrowserContext, Page } from '@playwright/test';
import { QA } from '../../qa.config';

export type Routing = 'hash' | 'path';
export type SiteInfo = {
  baseURL: string;
  host: string;
  routing: Routing;
  browserVersion: string;
};
export type RouteRef = { route: string; query: Record<string, string> };

/** True when two hosts are the same site, ignoring a leading "www." (santechinfy.com ↔ www.santechinfy.com). */
export const isSameSiteHost = (a: string, b: string) => a.replace(/^www\./, '') === b.replace(/^www\./, '');

/** Blocks every request that could change data (POST, PUT, PATCH, DELETE). The site is only ever read. */
export async function enforceReadOnly(context: BrowserContext, blocked: { url: string; method: string }[]) {
  await context.route('**/*', (route) => {
    const method = route.request().method();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return route.continue();
    blocked.push({ url: route.request().url(), method });
    return route.abort('blockedbyclient');
  });
}

const normalizeRoute = (p: string) => {
  const clean = `/${p}`.replace(/\/{2,}/g, '/').replace(/\.html$/, '').replace(/\/index$/, '');
  return clean.length > 1 ? clean.replace(/\/$/, '') : '/';
};

/** Builds the browser URL for an app route, matching how the site routes pages. */
export function routeUrl(site: SiteInfo, route: string, query: Record<string, string> = {}) {
  const qs = Object.keys(query).length ? `?${new URLSearchParams(query)}` : '';
  return site.routing === 'hash' ? `${site.baseURL}/#${route}${qs}` : `${site.baseURL}${route}${qs}`;
}

/** Returns the app route for an internal page link, or null for assets, anchors and external links. */
export function toRoute(href: string, site: SiteInfo): RouteRef | null {
  let url: URL;
  try {
    url = new URL(href, `${site.baseURL}/`);
  } catch {
    return null;
  }
  if (url.origin !== new URL(site.baseURL).origin) return null;
  if (url.hash.startsWith('#/')) {
    const [p, q = ''] = url.hash.slice(1).split('?');
    return { route: normalizeRoute(p), query: Object.fromEntries(new URLSearchParams(q)) };
  }
  if (url.hash && url.hash !== '#') return null;
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith('.html')) return null;
  return { route: normalizeRoute(url.pathname), query: Object.fromEntries(url.searchParams) };
}

/** Matches the current page URL against an app route, for either routing style. */
export function isAtRoute(currentUrl: string, site: SiteInfo, route: string) {
  const ref = toRoute(currentUrl, site);
  return ref?.route === normalizeRoute(route);
}

/** Waits until React has rendered the page, network activity has settled and web fonts are ready. */
export async function waitForApp(page: Page) {
  await page.waitForFunction(() => (document.querySelector('main#main')?.children.length ?? 0) > 0, null, {
    timeout: 30_000,
  });
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined);
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

/** Scrolls through the page so scroll-triggered reveal animations run, then returns to the top. */
export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const step = Math.max(240, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      await sleep(80);
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' as ScrollBehavior });
    await sleep(150);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  });
  await page.waitForTimeout(900);
}

/** Opens the home page once per worker to learn how the site routes pages. */
export async function detectSite(browser: Browser): Promise<SiteInfo> {
  const context = await browser.newContext();
  await enforceReadOnly(context, []);
  const page = await context.newPage();
  try {
    await page.goto(`${QA.baseURL}/`, { waitUntil: 'load' });
    const finalURL = new URL(page.url());
    const expectedHost = new URL(QA.baseURL).host;
    if (!isSameSiteHost(finalURL.host, expectedHost)) {
      throw new Error(
        `The browser was sent to ${finalURL.host} instead of ${expectedHost}. A network web filter is probably ` +
          'intercepting the site. Run the tests on another network, or set QA_BASE_URL to another address for the same site.',
      );
    }
    // Follow the host's preferred address (e.g. santechinfy.com -> www.santechinfy.com) for the rest of the run.
    const baseURL = finalURL.host === expectedHost ? QA.baseURL : finalURL.origin;
    await waitForApp(page);
    const hrefs = await page.$$eval('nav[aria-label="Primary"] a[href], header a[href]', (as) =>
      as.map((a) => a.getAttribute('href') || ''),
    );
    if (!hrefs.length) throw new Error('The site rendered without its primary navigation.');
    return {
      baseURL,
      host: finalURL.host,
      routing: hrefs.some((h) => h.startsWith('#/')) ? 'hash' : 'path',
      browserVersion: browser.version(),
    };
  } finally {
    await context.close();
  }
}
