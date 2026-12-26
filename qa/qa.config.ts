/**
 * SANTech Infinity QA settings — the only file you normally need to edit.
 *
 * Target site: set QA_BASE_URL to test another copy, for example
 *   QA_BASE_URL=https://santechinfy.netlify.app   (same live site, Netlify address)
 *   QA_BASE_URL=http://127.0.0.1:4173             (local build, started automatically)
 */

export type PageSpec = { id: string; name: string; route: string };
export type ViewportSpec = {
  name: string;
  label: string;
  width: number;
  height: number;
  isMobile?: boolean;
  hasTouch?: boolean;
  userAgent?: string;
};

export const QA = {
  baseURL: (process.env.QA_BASE_URL || 'https://santechinfy.com').replace(/\/+$/, ''),

  /** Compare full-page screenshots with saved baselines (npm run test:visual / npm run baseline). */
  visual: process.env.QA_VISUAL === '1',

  /** Output folder (relative to qa/). Override with QA_REPORT_DIR, e.g. to keep a "before" and "after" report. */
  reportDir: process.env.QA_REPORT_DIR || 'reports',

  /** Major pages. Routes are app paths; the framework turns them into the right URL (#/about or /about). */
  pages: [
    { id: 'home', name: 'Home', route: '/' },
    { id: 'solutions', name: 'Integrated Solutions', route: '/solutions' },
    { id: 'insights', name: 'SANTech Insights', route: '/insights' },
    { id: 'about', name: 'About', route: '/about' },
    { id: 'contact', name: 'Contact', route: '/contact' },
    { id: 'vertical-ai-labs', name: 'SANTech AI Labs', route: '/verticals/ai-labs' },
    { id: 'vertical-solutions', name: 'SANTech Solutions', route: '/verticals/solutions' },
    { id: 'vertical-cloud', name: 'SANTech Cloud', route: '/verticals/cloud' },
    { id: 'vertical-commerce', name: 'SANTech Commerce', route: '/verticals/commerce' },
    { id: 'vertical-printpack', name: 'SANTech PrintPack', route: '/verticals/printpack' },
    { id: 'vertical-consulting', name: 'SANTech Consulting', route: '/verticals/consulting' },
    { id: 'vertical-ventures', name: 'SANTech Ventures', route: '/verticals/ventures' },
  ] satisfies PageSpec[],

  /** The site's "page not found" view — used to detect broken internal routes. */
  notFound: { title: /page not found/i, heading: /this path leads to infinity/i },

  /** Third-party hosts the site is expected to load from (anything else is reported). */
  expectedThirdPartyHosts: ['fonts.googleapis.com', 'fonts.gstatic.com'],

  /** Requests/console messages added by the hosting platform rather than the website itself. */
  platformNoise: [/\/\.netlify\//i],

  /** Fonts that must be loaded on every page (brand typography). */
  requiredFonts: ['Montserrat', 'Manrope'],

  /** Minimum share of rendered words a no-JavaScript visitor (AI tool / crawler) must receive. */
  crawlerMinTextShare: 0.6,
};

export const VIEWPORTS: ViewportSpec[] = [
  { name: 'desktop-1920', label: 'Desktop 1920×1080', width: 1920, height: 1080 },
  { name: 'laptop-1366', label: 'Laptop 1366×768', width: 1366, height: 768 },
  {
    name: 'tablet-768',
    label: 'Tablet 768×1024',
    width: 768,
    height: 1024,
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  },
  {
    name: 'mobile-390',
    label: 'Mobile 390×844',
    width: 390,
    height: 844,
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  },
];

/** Breakpoint where the site switches from the hamburger drawer to the full navigation bar (Tailwind `lg`). */
export const DESKTOP_NAV_MIN_WIDTH = 1024;
