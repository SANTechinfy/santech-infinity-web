import { test, expect } from './support/fixtures';
import { QA } from '../qa.config';
import { Checklist, record, screenshotPath } from './support/report';
import { enforceReadOnly, routeUrl, waitForApp } from './support/site';

/**
 * ChatGPT's browsing tool, most AI assistants, link previews and many search crawlers read a page's HTML
 * without running JavaScript. This test loads every page that way and compares it with the full browser view.
 */
test.describe('AI tools & crawlers @crawler', () => {
  test('Every page is readable without JavaScript', async ({ page, site, browser }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1920', 'Runs once, at desktop size.');
    test.setTimeout(240_000);
    const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1366, height: 900 } });
    await enforceReadOnly(noJs, []);
    const plain = await noJs.newPage();
    const checks = new Checklist();
    const rows: Record<string, unknown>[] = [];

    try {
      for (const spec of QA.pages) {
        const url = routeUrl(site, spec.route);

        await page.goto(url, { waitUntil: 'load' });
        await waitForApp(page);
        const withJs = await page.evaluate(() => ({
          h1: (document.querySelector('main h1')?.textContent || '').replace(/\s+/g, ' ').trim(),
          words: document.body.innerText.split(/\s+/).filter(Boolean).length,
        }));

        const response = await plain.goto(url, { waitUntil: 'load' });
        const withoutJs = await plain.evaluate(() => ({
          title: document.title,
          h1: (document.querySelector('main h1, h1')?.textContent || '').replace(/\s+/g, ' ').trim(),
          words: document.body.innerText.split(/\s+/).filter(Boolean).length,
          excerpt: document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 220),
          description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        }));
        const shot = screenshotPath(testInfo, 'no-javascript', spec.id);
        await plain.screenshot({ path: shot.abs, fullPage: false });

        const share = withJs.words ? withoutJs.words / withJs.words : 0;
        const ok = Boolean(withoutJs.h1) && withoutJs.h1 === withJs.h1 && share >= QA.crawlerMinTextShare;
        rows.push({
          pageId: spec.id,
          pageName: spec.name,
          url,
          fetchedUrl: url.split('#')[0],
          status: response?.status() ?? 0,
          withJs,
          withoutJs,
          share: Math.round(share * 100),
          ok,
          screenshot: shot.rel,
        });
        checks.add(
          `${spec.name} readable without JavaScript`,
          ok,
          ok
            ? `${withoutJs.words} words, H1 "${withoutJs.h1}"`
            : `Without JavaScript the page shows ${withoutJs.words} words${withoutJs.h1 ? ` and H1 "${withoutJs.h1}"` : ' and no heading'} ` +
                `(browser view: ${withJs.words} words, H1 "${withJs.h1}"). Text seen: "${withoutJs.excerpt}"`,
        );
      }
      if (site.routing === 'hash') {
        checks.add(
          'Each page has its own address',
          false,
          'Pages use "#/" addresses (e.g. /#/about). The part after # is never sent to the server, so outside tools can only ever fetch the home page.',
        );
      }
    } finally {
      await noJs.close();
      await record(testInfo, { kind: 'crawler', site, pages: rows, checks: checks.items });
    }

    expect(checks.failures, 'Pages that AI tools and crawlers cannot read').toEqual([]);
  });
});
