import { test as base, expect } from '@playwright/test';
import { Monitor } from './monitor';
import { detectSite, enforceReadOnly, type SiteInfo } from './site';

type TestFixtures = { monitor: Monitor };
type WorkerFixtures = { site: SiteInfo };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  site: [async ({ browser }, use) => use(await detectSite(browser)), { scope: 'worker' }],

  // Every test gets the read-only guard and the error monitor, even if it doesn't use them directly.
  monitor: [
    async ({ context, page, site }, use) => {
      const monitor = new Monitor(site.baseURL);
      await enforceReadOnly(context, monitor.blockedWrites);
      monitor.attach(page);
      await use(monitor);
    },
    { auto: true },
  ],
});

export { expect };
