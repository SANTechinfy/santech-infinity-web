import { test, expect } from './support/fixtures';
import { QA } from '../qa.config';
import { collectFacts, type PageFacts } from './support/facts';
import { Checklist, record, screenshotPath } from './support/report';
import { revealAll, routeUrl, waitForApp } from './support/site';

test.describe('Page inspection @pages', () => {
  for (const spec of QA.pages) {
    test(`${spec.name} (${spec.route})`, async ({ page, site, monitor }, testInfo) => {
      const url = routeUrl(site, spec.route);
      const shot = screenshotPath(testInfo, testInfo.project.name, spec.id);
      const checks = new Checklist();
      let facts: PageFacts | undefined;
      let status = 0;

      try {
        const response = await page.goto(url, { waitUntil: 'load' });
        status = response?.status() ?? 0;
        await waitForApp(page);
        await revealAll(page);
        facts = await collectFacts(page);
        await page.screenshot({ path: shot.abs, fullPage: true, animations: 'disabled', caret: 'hide' });

        if (QA.visual) {
          await expect.soft(page, 'Full-page screenshot matches the approved baseline').toHaveScreenshot(`${spec.id}.png`, {
            fullPage: true,
          });
        }

        const m = monitor.snapshot();
        const list = (items: { url: string; detail: string }[]) => items.map((i) => `${i.detail} ${i.url}`).join(' | ');
        checks.add('Page responds', status > 0 && status < 400, `HTTP ${status}`);
        checks.add('Rendered by JavaScript', Boolean(facts.h1) && !facts.isNotFound, facts.isNotFound ? 'Showed the "page not found" view' : `H1: ${facts.h1}`);
        checks.add('Page title set', Boolean(facts.title), facts.title || 'Empty <title>');
        checks.add('No JavaScript errors', !m.pageErrors.length && !m.consoleErrors.length, [...m.pageErrors, ...m.consoleErrors].join(' | '));
        checks.add('No failed network requests', !m.failedRequests.length, list(m.failedRequests));
        checks.add('No missing assets (HTTP 4xx/5xx)', !m.httpErrors.length, list(m.httpErrors));
        checks.add('No broken images', !facts.brokenImages.length, facts.brokenImages.join(' | '));
        checks.add('No horizontal overflow', facts.overflowPx <= 1, `${facts.overflowPx}px wider than the screen: ${facts.overflowOffenders.join(', ')}`);
        const missingFonts = Object.entries(facts.fonts).filter(([, ok]) => !ok).map(([f]) => f);
        checks.add('Brand fonts loaded', !missingFonts.length, `Not loaded: ${missingFonts.join(', ')}`);
        checks.add('Buttons have accessible names', facts.unnamedButtons === 0, `${facts.unnamedButtons} unnamed button(s)`);
        checks.add('Links have accessible names', !facts.unnamedLinks.length, facts.unnamedLinks.join(', '));
        checks.add('Images have alt text', !facts.imagesMissingAlt.length, facts.imagesMissingAlt.join(' | '), 'warning');
        checks.add('Only expected third-party services', !m.unexpectedThirdParty.length, m.unexpectedThirdParty.join(', '), 'warning');
        checks.add('Nothing tried to write data', !m.blockedWrites.length, m.blockedWrites.map((b) => `${b.method} ${b.url}`).join(' | '), 'warning');
      } catch (err) {
        checks.add('Page inspection completed', false, String((err as Error).message).split('\n')[0]);
      } finally {
        await record(testInfo, {
          kind: 'page',
          pageId: spec.id,
          pageName: spec.name,
          route: spec.route,
          url,
          finalUrl: page.url(),
          site,
          screenshot: facts ? shot.rel : null,
          facts,
          monitor: monitor.snapshot(),
          checks: checks.items,
        });
      }

      expect(checks.failures, 'Page checks').toEqual([]);
    });
  }
});
