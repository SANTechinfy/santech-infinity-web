import type { Page, TestInfo } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { DESKTOP_NAV_MIN_WIDTH, QA } from '../qa.config';
import { Checklist, record } from './support/report';
import { isAtRoute, revealAll, routeUrl, toRoute, waitForApp, type SiteInfo } from './support/site';

const widthOf = (testInfo: TestInfo) => testInfo.project.use.viewport?.width ?? 1280;
const activeText = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.innerText?.trim() || '');

/** Waits for a route to be shown and returns its H1. Throws if the URL is wrong or the "not found" view appears. */
async function expectRoute(page: Page, site: SiteInfo, route: string) {
  await expect.poll(() => isAtRoute(page.url(), site, route), { message: `URL should show ${route}, got ${page.url()}` }).toBe(true);
  const h1 = page.locator('main h1').first();
  await expect(h1).toBeVisible();
  if (QA.notFound.title.test(await page.title())) throw new Error(`${route} showed the "page not found" view`);
  return (await h1.innerText()).replace(/\s+/g, ' ').trim();
}

async function open(page: Page, site: SiteInfo, route: string, query: Record<string, string> = {}) {
  await page.goto(routeUrl(site, route, query), { waitUntil: 'load' });
  await waitForApp(page);
}

async function finish(testInfo: TestInfo, name: string, checks: Checklist, extra: Record<string, unknown> = {}) {
  await record(testInfo, { kind: 'nav', name, checks: checks.items, ...extra });
  expect(checks.failures, name).toEqual([]);
}

test.describe('Navigation & interaction @nav', () => {
  test('Primary navigation bar', async ({ page, site }, testInfo) => {
    test.skip(widthOf(testInfo) < DESKTOP_NAV_MIN_WIDTH, 'The full navigation bar appears from 1024px; smaller screens use the menu drawer.');
    const checks = new Checklist();
    await open(page, site, '/contact');
    const nav = page.getByRole('navigation', { name: 'Primary' });

    for (const [label, route] of [['Home', '/'], ['Solutions', '/solutions'], ['Insights', '/insights'], ['About', '/about']] as const) {
      await checks.step(`"${label}" opens ${route} and is marked as current`, async () => {
        const link = nav.getByRole('link', { name: label, exact: true });
        await link.click();
        const h1 = await expectRoute(page, site, route);
        await expect(link).toHaveAttribute('aria-current', 'page');
        return `H1: ${h1}`;
      });
    }
    await checks.step('"Contact Us" button opens /contact', async () => {
      await nav.getByRole('link', { name: 'Contact Us', exact: true }).click();
      return `H1: ${await expectRoute(page, site, '/contact')}`;
    });
    await checks.step('Logo returns to the home page', async () => {
      await nav.getByRole('link', { name: /SANTech Infinity — Home/ }).click();
      return `H1: ${await expectRoute(page, site, '/')}`;
    });
    await checks.step('Navigation bar stays fixed at the top while scrolling', async () => {
      await page.mouse.wheel(0, 1600);
      await expect.poll(() => page.locator('header').evaluate((h) => Math.round(h.getBoundingClientRect().top))).toBe(0);
      await expect(page.locator('header')).toBeInViewport();
    });
    await finish(testInfo, 'Primary navigation bar', checks);
  });

  test('Verticals dropdown — mouse', async ({ page, site }, testInfo) => {
    test.skip(widthOf(testInfo) < DESKTOP_NAV_MIN_WIDTH, 'The dropdown is part of the desktop navigation bar.');
    const checks = new Checklist();
    await open(page, site, '/');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    const button = nav.getByRole('button', { name: 'Verticals' });
    const menu = page.locator('#verticals-menu');

    await checks.step('Hovering opens the dropdown and moving away closes it', async () => {
      await button.hover();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await page.mouse.move(5, 700);
      await expect(button).toHaveAttribute('aria-expanded', 'false');
    });
    let names: string[] = [];
    await checks.step('Clicking opens the dropdown with all 7 verticals', async () => {
      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(menu).toBeVisible();
      names = await menu.locator('a[href*="verticals/"]').evaluateAll((as) => as.map((a) => a.querySelector('span span')?.textContent?.trim() || ''));
      expect(names).toHaveLength(7);
      return names.join(', ');
    });
    await checks.step('"Integrated Solutions" and "View all verticals" are present', async () => {
      await expect(menu.getByRole('link', { name: /Integrated Solutions/ })).toBeVisible();
      await expect(menu.getByRole('link', { name: /View all verticals/ })).toBeVisible();
    });
    await checks.step('Choosing "SANTech Cloud" opens its page and closes the dropdown', async () => {
      await menu.getByRole('link', { name: /SANTech Cloud/ }).click();
      const h1 = await expectRoute(page, site, '/verticals/cloud');
      await page.mouse.move(5, 700);
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      return `H1: ${h1}`;
    });
    await checks.step('"View all verticals" goes to the verticals section on the home page', async () => {
      await button.click();
      await menu.getByRole('link', { name: /View all verticals/ }).click();
      await expectRoute(page, site, '/');
      await expect(page.locator('#verticals')).toBeInViewport({ ratio: 0.1, timeout: 10_000 });
    });
    await finish(testInfo, 'Verticals dropdown — mouse', checks, { verticals: names });
  });

  test('Verticals dropdown — keyboard', async ({ page, site }, testInfo) => {
    test.skip(widthOf(testInfo) < DESKTOP_NAV_MIN_WIDTH, 'The dropdown is part of the desktop navigation bar.');
    const checks = new Checklist();
    await open(page, site, '/');
    const button = page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: 'Verticals' });

    await checks.step('Arrow Down opens the menu and focuses the first vertical', async () => {
      await button.focus();
      await page.keyboard.press('ArrowDown');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect.poll(() => activeText(page)).toContain('SANTech AI Labs');
    });
    await checks.step('Arrow Down / End / Home move through the items', async () => {
      await page.keyboard.press('ArrowDown');
      await expect.poll(() => activeText(page)).toContain('SANTech Solutions');
      await page.keyboard.press('End');
      await expect.poll(() => activeText(page)).toContain('View all verticals');
      await page.keyboard.press('Home');
      await expect.poll(() => activeText(page)).toContain('SANTech AI Labs');
    });
    await checks.step('Escape closes the menu and returns focus to the button', async () => {
      await page.keyboard.press('Escape');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(button).toBeFocused();
    });
    await checks.step('Enter opens the menu; Enter on an item opens that page', async () => {
      await page.keyboard.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect.poll(() => activeText(page)).toContain('SANTech AI Labs');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await expect.poll(() => activeText(page)).toContain('SANTech Cloud');
      await page.keyboard.press('Enter');
      return `H1: ${await expectRoute(page, site, '/verticals/cloud')}`;
    });
    await finish(testInfo, 'Verticals dropdown — keyboard', checks);
  });

  test('Mobile menu drawer', async ({ page, site }, testInfo) => {
    test.skip(widthOf(testInfo) >= DESKTOP_NAV_MIN_WIDTH, 'The menu drawer is used below 1024px.');
    const checks = new Checklist();
    await open(page, site, '/');
    const openButton = page.getByRole('button', { name: 'Open menu' });
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    let inventory: string[] = [];

    await checks.step('Hamburger button opens the drawer and focuses "Close menu"', async () => {
      await openButton.click();
      await expect(drawer).toBeVisible();
      await expect(openButton).toHaveAttribute('aria-expanded', 'true');
      await expect(drawer.getByRole('button', { name: 'Close menu' })).toBeFocused();
    });
    await checks.step('Drawer lists the main pages, all 7 verticals and Contact', async () => {
      inventory = await drawer.getByRole('link').allInnerTexts();
      inventory = inventory.map((t) => t.replace(/\s+/g, ' ').trim());
      for (const label of ['Home', 'Solutions', 'Insights', 'About', 'Contact Us']) expect(inventory).toContain(label);
      expect(inventory.filter((t) => t.startsWith('SANTech '))).toHaveLength(7);
      return inventory.join(', ');
    });
    await checks.step('Keyboard focus stays inside the open drawer', async () => {
      await page.keyboard.press('Shift+Tab');
      expect(await drawer.evaluate((d) => d.contains(document.activeElement))).toBe(true);
      await page.keyboard.press('Tab');
      expect(await drawer.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    });
    await checks.step('Escape closes the drawer and returns focus to the hamburger button', async () => {
      await page.keyboard.press('Escape');
      await expect(drawer).toBeHidden();
      await expect(openButton).toHaveAttribute('aria-expanded', 'false');
      await expect(openButton).toBeFocused();
    });
    await checks.step('"Close menu" button and the backdrop both close the drawer', async () => {
      await openButton.click();
      await drawer.getByRole('button', { name: 'Close menu' }).click();
      await expect(drawer).toBeHidden();
      await openButton.click();
      await expect(drawer).toBeVisible();
      await page.mouse.click(2, 300);
      await expect(drawer).toBeHidden();
    });
    await checks.step('Choosing a vertical opens its page and closes the drawer', async () => {
      await openButton.click();
      await drawer.getByRole('link', { name: 'SANTech Commerce' }).click();
      const h1 = await expectRoute(page, site, '/verticals/commerce');
      await expect(drawer).toBeHidden();
      return `H1: ${h1}`;
    });
    await finish(testInfo, 'Mobile menu drawer', checks, { drawerLinks: inventory });
  });

  test('Site search dialog', async ({ page, site }, testInfo) => {
    const checks = new Checklist();
    await open(page, site, '/');
    const dialog = page.getByRole('dialog', { name: 'Search SANTech Infinity' });
    const input = dialog.getByRole('combobox');

    await checks.step('Search button opens the dialog with the input focused', async () => {
      await page.getByRole('button', { name: /Search the site/ }).click();
      await expect(dialog).toBeVisible();
      await expect(input).toBeFocused();
    });
    let first = '';
    await checks.step('Typing "cloud" lists matching results', async () => {
      await input.fill('cloud');
      const options = dialog.getByRole('option');
      await expect(options.first()).toBeVisible();
      first = (await options.first().innerText()).replace(/\s+/g, ' ').trim();
      return `${await options.count()} results; first: ${first}`;
    });
    await checks.step('Enter opens the highlighted result and closes the dialog', async () => {
      const before = page.url();
      await input.press('Enter');
      await expect(dialog).toBeHidden();
      await expect.poll(() => page.url()).not.toBe(before);
      await expect(page.locator('main h1').first()).toBeVisible();
      return page.url();
    });
    await checks.step('An unknown word shows no results rather than an error', async () => {
      await page.getByRole('button', { name: /Search the site/ }).click();
      await input.fill('qqzxv');
      await expect(dialog.getByRole('option')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
    });
    if (!testInfo.project.use.isMobile) {
      await checks.step('Ctrl+K and "/" keyboard shortcuts open search; Escape closes it', async () => {
        await page.keyboard.press('Control+K');
        await expect(dialog).toBeVisible();
        await expect(input).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await page.locator('body').click({ position: { x: 5, y: 400 } });
        await page.keyboard.press('/');
        await expect(dialog).toBeVisible();
        await expect(input).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
      });
    }
    await finish(testInfo, 'Site search dialog', checks);
  });

  test('Hero call-to-action buttons', async ({ page, site }, testInfo) => {
    const checks = new Checklist();
    await open(page, site, '/');
    await checks.step('"Explore Our Verticals" scrolls to the verticals section', async () => {
      await page.getByRole('link', { name: /Explore Our Verticals/ }).first().click();
      await expect(page.locator('#verticals')).toBeInViewport({ ratio: 0.1, timeout: 10_000 });
    });
    await checks.step('"About SANTech" opens the About page', async () => {
      await open(page, site, '/');
      await page.getByRole('link', { name: /^About SANTech$/ }).first().click();
      return `H1: ${await expectRoute(page, site, '/about')}`;
    });
    await finish(testInfo, 'Hero call-to-action buttons', checks);
  });

  test('Vertical cards and browser Back button', async ({ page, site }, testInfo) => {
    test.skip(!['desktop-1920', 'mobile-390'].includes(testInfo.project.name), 'Runs at the largest and smallest sizes.');
    const checks = new Checklist();
    await open(page, site, '/', { section: 'verticals' });
    const cards = page.locator('#verticals').getByRole('link', { name: /^Explore / });
    const targets = await cards.evaluateAll((as) => as.map((a) => ({ label: a.getAttribute('aria-label') || '', href: (a as HTMLAnchorElement).href })));
    checks.add('All 7 vertical cards are shown', targets.length === 7, `${targets.length} cards found`);

    for (const { label, href } of targets) {
      await checks.step(`${label} → page, then Back returns home`, async () => {
        const target = toRoute(href, site);
        if (!target) throw new Error('Card link is not an internal page');
        if (!isAtRoute(page.url(), site, '/')) await open(page, site, '/', { section: 'verticals' });
        await page.locator('#verticals').getByRole('link', { name: label, exact: true }).click();
        const h1 = await expectRoute(page, site, target.route);
        expect(h1.toLowerCase()).toContain(label.replace(/^Explore /, '').replace(/^SANTech /, '').toLowerCase());
        await page.goBack();
        await expectRoute(page, site, '/');
        await expect(page.locator('#verticals').getByRole('link', { name: label, exact: true })).toBeVisible();
        return `${target.route} — H1: ${h1}`;
      });
    }
    await finish(testInfo, 'Vertical cards and browser Back button', checks);
  });

  test('Keyboard: "Skip to content" link', async ({ page, site }, testInfo) => {
    test.skip(Boolean(testInfo.project.use.isMobile), 'Keyboard-only check (desktop sizes).');
    const checks = new Checklist();
    await open(page, site, '/about');
    await checks.step('First Tab shows the "Skip to content" link', async () => {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
    });
    await checks.step('Enter moves focus to the main content', async () => {
      await page.keyboard.press('Enter');
      await expect(page.locator('main#main')).toBeFocused();
    });
    await finish(testInfo, 'Keyboard: "Skip to content" link', checks);
  });
});

test.describe('Buttons @buttons', () => {
  test('Every visible button responds without errors', async ({ page, site, monitor, context }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1920', 'Runs once, at desktop size.');
    test.setTimeout(420_000);
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: site.baseURL });
    const results: { page: string; button: string; outcome: string; ok: boolean }[] = [];
    const checks = new Checklist();

    for (const spec of QA.pages) {
      const url = routeUrl(site, spec.route);
      await open(page, site, spec.route);
      await revealAll(page);
      // Header buttons are identical on every page, so they are exercised once on the home page.
      const scope = spec.route === '/' ? 'header button, main button, footer button' : 'main button, footer button';
      const total = await page.locator(scope).count();

      for (let i = 0; i < total; i++) {
        const btn = page.locator(scope).nth(i);
        const name = ((await btn.getAttribute('aria-label').catch(() => null)) || (await btn.innerText().catch(() => '')) || '(no name)')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 70);
        const errorsBefore = monitor.pageErrors.length + monitor.consoleErrors.length;
        let outcome = '';
        try {
          if (!(await btn.isVisible())) continue;
          if (await btn.evaluate((b: HTMLButtonElement) => b.type === 'submit' || b.disabled)) {
            results.push({ page: spec.name, button: name, outcome: 'Skipped: submits a form or is disabled (read-only run)', ok: true });
            continue;
          }
          const state = () => btn.evaluate((b) => [b.getAttribute('aria-expanded'), b.getAttribute('aria-selected'), b.getAttribute('aria-pressed'), b.textContent].join('|'));
          const before = await state();
          const beforeUrl = page.url();
          await btn.click({ timeout: 5_000 });
          await page.waitForTimeout(300);
          const dialogs = await page.locator('[role="dialog"]:visible').count();
          if (page.url() !== beforeUrl) outcome = `Navigated to ${page.url()}`;
          else if (dialogs) outcome = 'Opened a dialog';
          else if ((await state().catch(() => before)) !== before) outcome = 'Changed state (expanded / selected / label)';
          else outcome = 'Clicked; no visible state change';
          if (dialogs) await page.keyboard.press('Escape');
          if (await btn.getAttribute('aria-haspopup').catch(() => null)) await page.keyboard.press('Escape');
          await page.mouse.move(2, 2);
          if (page.url() !== beforeUrl) {
            await page.goto(url, { waitUntil: 'load' });
            await waitForApp(page);
            await revealAll(page);
          }
        } catch (err) {
          outcome = `Could not click: ${String((err as Error).message).split('\n')[0]}`;
        }
        const newErrors = [...monitor.pageErrors, ...monitor.consoleErrors].slice(errorsBefore);
        const ok = !outcome.startsWith('Could not') && newErrors.length === 0;
        results.push({ page: spec.name, button: name, outcome: newErrors.length ? `${outcome} — errors: ${newErrors.join(' | ')}` : outcome, ok });
      }
    }
    for (const r of results.filter((x) => !x.ok)) checks.add(`${r.page}: "${r.button}"`, false, r.outcome);
    checks.add(`All ${results.length} buttons responded without JavaScript errors`, results.every((r) => r.ok), `${results.filter((r) => !r.ok).length} problem(s)`);
    await finish(testInfo, 'Every visible button responds without errors', checks, { buttons: results });
  });
});
