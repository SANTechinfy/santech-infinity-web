import type { Page } from '@playwright/test';
import { QA } from '../../qa.config';

export type PageFacts = Awaited<ReturnType<typeof collectFacts>>;

/** Reads everything the report needs from the rendered page in a single pass. */
export async function collectFacts(page: Page) {
  return page.evaluate(
    ({ fonts, notFoundTitle, notFoundHeading }) => {
      const clean = (s: string | null | undefined) => (s || '').replace(/\s+/g, ' ').trim();
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
      };
      const accessibleName = (el: Element) =>
        clean(
          el.getAttribute('aria-label') ||
            (el.getAttribute('aria-labelledby') &&
              el
                .getAttribute('aria-labelledby')!
                .split(' ')
                .map((id) => document.getElementById(id)?.textContent)
                .join(' ')) ||
            (el as HTMLElement).innerText ||
            el.textContent ||
            el.getAttribute('title') ||
            el.querySelector('img[alt]')?.getAttribute('alt'),
        );

      const doc = document.documentElement;
      const main = document.querySelector('main') || document.body;
      const h1 = clean(document.querySelector('main h1')?.textContent || document.querySelector('h1')?.textContent);
      const mainText = (main as HTMLElement).innerText.replace(/\n{3,}/g, '\n\n').trim();
      const bodyText = document.body.innerText;

      const headings = [...document.querySelectorAll('main h1, main h2, main h3')].map((h) => ({
        level: Number(h.tagName[1]),
        text: clean(h.textContent),
      }));

      const images = [...document.images].map((img) => ({
        src: img.currentSrc || img.src,
        alt: img.getAttribute('alt'),
        ok: img.complete && img.naturalWidth > 0,
      }));
      const svgImages = [...document.querySelectorAll('svg image')].map((el) => el.getAttribute('href') || el.getAttribute('xlink:href') || '');

      const buttons = [...document.querySelectorAll('button, [role="button"]')]
        .filter(visible)
        .map((b) => ({ name: accessibleName(b), disabled: (b as HTMLButtonElement).disabled === true }));

      const links = [...document.querySelectorAll('a[href]')].map((a) => ({
        href: (a as HTMLAnchorElement).href,
        raw: a.getAttribute('href') || '',
        name: accessibleName(a).slice(0, 90),
        visible: visible(a),
        newTab: a.getAttribute('target') === '_blank',
        area: a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : a.closest('[role="dialog"]') ? 'menu' : 'main',
      }));

      const overflowPx = Math.max(0, doc.scrollWidth - doc.clientWidth);
      const overflowOffenders =
        overflowPx > 1
          ? [...document.querySelectorAll('body *')]
              .filter((el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.right > doc.clientWidth + 1 && getComputedStyle(el).position !== 'fixed';
              })
              .slice(0, 6)
              .map((el) => {
                const cls = typeof el.className === 'string' ? el.className.split(/\s+/).slice(0, 3).join('.') : '';
                return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls ? `.${cls}` : ''}`;
              })
          : [];

      const loadedFamilies = new Set(
        [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')),
      );

      return {
        title: document.title,
        lang: doc.lang,
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        h1,
        isNotFound: new RegExp(notFoundTitle, 'i').test(document.title) || new RegExp(notFoundHeading, 'i').test(h1),
        headings,
        mainText,
        wordCount: bodyText.split(/\s+/).filter(Boolean).length,
        pageHeight: doc.scrollHeight,
        images,
        brokenImages: images.filter((i) => !i.ok).map((i) => i.src),
        imagesMissingAlt: images.filter((i) => i.alt === null).map((i) => i.src),
        svgImages,
        buttons,
        unnamedButtons: buttons.filter((b) => !b.name).length,
        links,
        unnamedLinks: links.filter((l) => l.visible && !l.name).map((l) => l.raw),
        overflowPx,
        overflowOffenders,
        fonts: Object.fromEntries(fonts.map((f) => [f, loadedFamilies.has(f)])) as Record<string, boolean>,
      };
    },
    {
      fonts: QA.requiredFonts,
      notFoundTitle: QA.notFound.title.source,
      notFoundHeading: QA.notFound.heading.source,
    },
  );
}
