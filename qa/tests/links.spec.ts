import { test, expect } from './support/fixtures';
import { QA } from '../qa.config';
import { Checklist, record } from './support/report';
import { routeUrl, toRoute, waitForApp } from './support/site';

type LinkRow = {
  href: string;
  kind: 'page' | 'section' | 'asset' | 'anchor' | 'email' | 'phone' | 'external';
  names: string[];
  foundOn: string[];
  status: string;
  ok: boolean;
  severity: 'error' | 'warning';
};

test.describe('Links & assets @links', () => {
  test('Internal links, section targets, downloads and external links', async ({ page, site, request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1920', 'Runs once, at desktop size.');
    test.setTimeout(300_000);
    const rows = new Map<string, LinkRow>();
    const configured = new Set(QA.pages.map((p) => p.route));

    // 1. Collect every link on every major page, including menu and drawer links that are only shown on demand.
    for (const spec of QA.pages) {
      await page.goto(routeUrl(site, spec.route), { waitUntil: 'load' });
      await waitForApp(page);
      const links = await page.$$eval('a[href]', (as) =>
        as.map((a) => ({
          href: (a as HTMLAnchorElement).href,
          name: (a.getAttribute('aria-label') || (a as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        })),
      );
      for (const { href, name } of links) {
        const ref = toRoute(href, site);
        const sameOrigin = href.startsWith(site.baseURL);
        const kind: LinkRow['kind'] = href.startsWith('mailto:')
          ? 'email'
          : href.startsWith('tel:')
            ? 'phone'
            : ref
              ? ref.query.section
                ? 'section'
                : 'page'
              : sameOrigin
                ? new URL(href).hash && !new URL(href).hash.startsWith('#/')
                  ? 'anchor'
                  : 'asset'
                : 'external';
        const row = rows.get(href) ?? { href, kind, names: [], foundOn: [], status: '', ok: true, severity: 'error' };
        if (name && !row.names.includes(name)) row.names.push(name);
        if (!row.foundOn.includes(spec.name)) row.foundOn.push(spec.name);
        rows.set(href, row);
      }
    }

    // 2. Visit each internal page once and confirm it renders (and that section targets exist).
    const routeResults = new Map<string, { ok: boolean; status: string; ids: string[] }>();
    for (const row of rows.values()) {
      if (row.kind !== 'page' && row.kind !== 'section') continue;
      const ref = toRoute(row.href, site)!;
      if (!routeResults.has(ref.route)) {
        await page.goto(routeUrl(site, ref.route), { waitUntil: 'load' });
        let status: string;
        let ok: boolean;
        try {
          await waitForApp(page);
          const title = await page.title();
          const h1 = (await page.locator('main h1').first().innerText().catch(() => '')).trim();
          ok = Boolean(h1) && !QA.notFound.title.test(title);
          status = ok ? `Renders — H1: ${h1}` : `Shows "page not found" (${title})`;
        } catch (err) {
          ok = false;
          status = `Did not render: ${String((err as Error).message).split('\n')[0]}`;
        }
        const ids = await page.$$eval('[id]', (els) => els.map((e) => e.id));
        routeResults.set(ref.route, { ok, status, ids });
      }
      const result = routeResults.get(ref.route)!;
      row.ok = result.ok;
      row.status = result.status;
      if (row.kind === 'section' && result.ok) {
        row.ok = result.ids.includes(ref.query.section);
        row.status = row.ok ? `Section #${ref.query.section} exists` : `Section #${ref.query.section} is missing`;
      }
    }

    // 3. Downloads and other files on the site, plus email/phone formats and external links.
    for (const row of rows.values()) {
      if (row.kind === 'asset' || row.kind === 'external') {
        try {
          const res = await request.get(row.href, { timeout: 20_000, maxRedirects: 5 });
          row.status = `HTTP ${res.status()} ${res.headers()['content-type']?.split(';')[0] ?? ''}`.trim();
          row.ok = res.ok();
          if (row.kind === 'asset' && res.ok() && /text\/html/.test(res.headers()['content-type'] ?? '') && !row.href.endsWith('.html')) {
            row.ok = false;
            row.status += ' (returned a web page instead of the file)';
          }
        } catch (err) {
          row.ok = false;
          row.status = String((err as Error).message).split('\n')[0];
        }
        if (row.kind === 'external') row.severity = 'warning';
      } else if (row.kind === 'email') {
        const address = decodeURIComponent(row.href.slice(7).split('?')[0]);
        row.ok = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(address);
        row.status = row.ok ? address : `Invalid address: ${address}`;
      } else if (row.kind === 'phone') {
        const digits = row.href.replace(/\D/g, '');
        row.ok = digits.length >= 10;
        row.status = row.ok ? row.href.slice(4) : `Incomplete number: ${row.href}`;
      } else if (row.kind === 'anchor') {
        row.status = 'In-page anchor';
      }
    }

    // 4. Files that search engines and AI tools look for.
    const wellKnown: LinkRow[] = [];
    for (const file of ['robots.txt', 'sitemap.xml']) {
      const href = `${site.baseURL}/${file}`;
      const res = await request.get(href, { timeout: 20_000 }).catch(() => null);
      const type = res?.headers()['content-type'] ?? '';
      const ok = Boolean(res?.ok()) && !/text\/html/.test(type);
      let status = res ? `HTTP ${res.status()} ${type.split(';')[0]}` : 'No response';
      if (ok && file === 'sitemap.xml') status += ` — ${((await res!.text()).match(/<loc>/g) || []).length} page(s) listed`;
      if (ok && file === 'robots.txt' && /Disallow:\s*\/\s*$/m.test(await res!.text())) status += ' — blocks all crawlers';
      wellKnown.push({ href, kind: 'asset', names: [file], foundOn: ['(site root)'], status, ok, severity: 'warning' });
    }

    const all = [...rows.values(), ...wellKnown];
    const discovered = [...new Set([...rows.values()].filter((r) => r.kind === 'page' || r.kind === 'section').map((r) => toRoute(r.href, site)!.route))];
    const uncovered = discovered.filter((r) => !configured.has(r));

    const checks = new Checklist();
    for (const row of all.filter((r) => !r.ok)) {
      checks.add(`${row.kind === 'external' ? 'External link' : row.kind === 'asset' ? 'File' : 'Link'}: ${row.href}`, false, `${row.status} — found on ${row.foundOn.join(', ')}`, row.severity);
    }
    checks.add('Every linked page is covered by the screenshot list', !uncovered.length, `Add to qa.config.ts: ${uncovered.join(', ')}`, 'warning');
    checks.add(`${all.length} links and files checked`, all.filter((r) => r.severity === 'error').every((r) => r.ok), `${all.filter((r) => !r.ok && r.severity === 'error').length} broken`);

    await record(testInfo, { kind: 'links', site, links: all, discoveredRoutes: discovered, uncoveredRoutes: uncovered, checks: checks.items });
    expect(checks.failures, 'Broken internal links or files').toEqual([]);
  });
});
