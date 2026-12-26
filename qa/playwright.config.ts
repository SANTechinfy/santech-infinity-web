import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';
import { QA, VIEWPORTS } from './qa.config';

// Corporate networks often inspect HTTPS with their own root certificate; trust the OS certificate store.
process.env.NODE_USE_SYSTEM_CA ??= '1';

const isLocalTarget = /^http:\/\/(127\.0\.0\.1|localhost):4173$/.test(QA.baseURL);

export default defineConfig({
  testDir: './tests',
  outputDir: `${QA.reportDir}/test-results`,
  snapshotPathTemplate: '{testDir}/../baselines/{projectName}/{arg}{ext}',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,
  timeout: 120_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      stylePath: fileURLToPath(new URL('./tests/support/visual-compare.css', import.meta.url)),
    },
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: `${QA.reportDir}/playwright-html`, open: 'never' }],
    ['./reporters/inspection-reporter.ts', { outputDir: QA.reportDir }],
  ],
  use: {
    baseURL: QA.baseURL,
    browserName: 'chromium',
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    navigationTimeout: 45_000,
    actionTimeout: 15_000,
  },
  projects: VIEWPORTS.map((v) => ({
    name: v.name,
    use: {
      browserName: 'chromium' as const,
      viewport: { width: v.width, height: v.height },
      deviceScaleFactor: 1,
      isMobile: v.isMobile ?? false,
      hasTouch: v.hasTouch ?? false,
      ...(v.userAgent ? { userAgent: v.userAgent } : {}),
    },
  })),
  webServer: isLocalTarget
    ? {
        command: 'node tools/serve-dist.mjs ../dist 4173',
        url: `${QA.baseURL}/`,
        reuseExistingServer: true,
        timeout: 30_000,
      }
    : undefined,
});
