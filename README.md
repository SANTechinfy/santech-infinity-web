# SANTech Infinity — Corporate Ecosystem Website

**Many Businesses. One Vision. Infinite Possibilities.**

A responsive, multi-page website for SANTech Infinity, built with **React 19**, **Tailwind CSS 3**, **Lucide icons** and **Vite**.
Typography: **Montserrat** (headings & wordmark) and **Manrope** (body/UI), loaded from Google Fonts.

## Viewing the site

- **Live:** https://santechinfy.com. Every page is a real URL with pre-rendered HTML, so search engines, ChatGPT and other AI tools, and link previews can read the full content without running JavaScript.
- **Pages:**
  - `/` Home: hero, verticals, vision, newsletter and platforms
  - `/verticals/<id>`: one page per vertical (`ai-labs`, `solutions`, `cloud`, `commerce`, `printpack`, `consulting`, `ventures`)
  - `/solutions`, `/insights`, `/about`, `/contact`
  - In-page sections use `?section=`, for example `/?section=verticals`. Old `/#/about`-style links redirect to the new URLs automatically.
- **Offline copy:** double-click `index.html` in the published SharePoint folder. That single self-contained file (from `npm run build:single`) uses `#/about`-style links, so it works from disk without a server.
- **Search:** press `Ctrl + K` (or `/`), or click the search icon.

## Editing content

| What | Where |
|---|---|
| Domain, email, phone, location, hours, social URLs, form backend | `src/data/site.js` → `SITE` |
| The 7 verticals (names, colours, taglines, offerings, process) | `src/data/verticals.js` |
| Hero pillars, integrated solutions, insights, values, roadmap | `src/data/site.js` |
| Design tokens (colours, fonts, gradients, shadows) | `tailwind.config.js` |
| Logo geometry (from the finalized master SVG) | `src/components/Logo.jsx` |
| Brand SVG files (downloads) | `public/brand/` |

Values marked **PLACEHOLDER** in `src/data/site.js` (mailbox, phone, location, hours, social handle) should be confirmed before launch.
Social cards show "Coming soon" until you add a URL for that platform.

### Forms (Contact + Newsletter)

When `SITE.formEndpoint` is empty, the forms open the visitor's email app with the message pre-filled, addressed to `SITE.email`.
To receive submissions directly, create a form at a service such as Formspree and paste its endpoint URL into `SITE.formEndpoint`.

## Development

Requires Node.js 20.19 or later (GitHub builds with Node 24).

```bash
npm install
npm run dev            # local dev server with hot reload
npm run build          # dist/         – web build: one pre-rendered HTML file per page, plus 404.html and sitemap.xml
npm run build:single   # dist-single/  – one self-contained index.html with #/ links (+ brand/ folder) for offline use
```

`npm run build` runs three steps: the normal Vite build, a server-side build of `src/entry-server.jsx`, and `scripts/prerender.mjs`. The last step writes `index.html`, `about.html`, `verticals/<id>.html` and so on, each with its own title, description and canonical URL, then regenerates `sitemap.xml`. In the browser, React attaches to that HTML ("hydration"), so the site looks and behaves exactly as before.

If you add a page, add its route to `ROUTES` in `src/entry-server.jsx` and to `pages` in `qa/qa.config.ts`.

## Quality checks (`qa/`)

`qa/` is a separate, read-only Playwright suite. It never changes the website or any data. It checks every page at 1920×1080, 1366×768, 768×1024 and 390×844 and covers:

- screenshots, menus and buttons;
- links and files;
- JavaScript errors, failed requests and broken images;
- readability without JavaScript;
- visual changes against saved baselines.

It produces an HTML report. See [qa/README.md](qa/README.md) for setup and commands.

## Deploying

The live site is hosted free on **GitHub Pages** with no host badge. It's built and published automatically from the `main` branch of https://github.com/SANTechinfy/santech-infinity-web by `.github/workflows/publish-website.yml`.

- **Publish workflow:** commit your changes on `main`, then double-click `Publish-Website.cmd`, which runs `git push`. GitHub builds the site with `npm run build` and publishes `dist/`. It's live at https://www.santechinfy.com about 2 minutes later. Follow progress in the repository's **Actions** tab.
- **Cost:** free, with no credits or deploy limits. Pushes that only change `qa/` or `*.md` files skip the deploy.
- **Check before publishing:** run `npm run test:local` in `qa/`. GitHub Pages has no deploy previews, so this is your preview.
- **Roll back:** `git revert <commit>` then publish, or in **Actions** open an earlier successful "Publish website" run and choose **Re-run all jobs**.
- **Redeploy without changes:** **Actions** → **Publish website** → **Run workflow**.

GitHub Pages serves `/about` from `about.html` and unknown URLs from `404.html` automatically, so no redirect rules are needed.

## Domain: santechinfy.com

- **Registrar and DNS:** GoDaddy, with a 3-year registration from December 2026 and Full Domain Protection.
- **DNS records for GitHub Pages:**
  - `A @` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (four records).
  - `CNAME www` → `santechinfy.github.io`.
  - Leave GoDaddy's `NS`, `SOA`, `_domainconnect` and email (`MX`, `TXT`, `autodiscover`) records as they are.
- **Custom domain:** in the repository's **Settings → Pages**, the custom domain is `www.santechinfy.com`. GitHub redirects `santechinfy.com` to it, which matches `SITE.url`, the canonical and Open Graph tags, `robots.txt` and `sitemap.xml`.
- **HTTPS:** GitHub issues and renews the certificate automatically. Keep **Enforce HTTPS** ticked.
- **Domain verification:** verify the domain in your GitHub account (**Settings → Pages → Add a domain**, via a `TXT` record at GoDaddy), so no one else can use it on GitHub.
- **Email:** GoDaddy Professional Email (Pro Light). Create `hello@santechinfy.com`, or update `SITE.email` if you choose another address.
- **Social handles:** claim `@santechinfy`, then paste the profile URLs into `SITE.social`.

## Project structure

```
src/
  App.jsx               routing, page titles, scroll handling, Ctrl+K
  main.jsx              browser entry (hydrates pre-rendered pages; redirects old #/ links)
  entry-server.jsx      build-time renderer used by scripts/prerender.mjs (page list + page meta)
  components/           Navbar (dropdown + mobile drawer), Hero (orbital visual), Footer,
                        SearchDialog, Ecosystem (newsletter + platforms), Sections, Logo, …
  pages/                Home, VerticalPage (template), Solutions, Insights, About, Contact, NotFound
  data/                 site.js (settings & content), verticals.js (7 verticals)
  lib/                  router.js (real URLs on the web, #/ links in the single-file build), forms.js, utils.js
scripts/prerender.mjs   writes one HTML file per page, 404.html and sitemap.xml into dist/
public/brand/           finalized SANTech Infinity logo SVGs and colourways
qa/                     Playwright inspection and visual tests (separate from the site; see qa/README.md)
```

## Accessibility & UX

- Semantic HTML5 landmarks, skip link, a visible focus ring and `aria-current` on active links.
- **Verticals dropdown:** opens on hover or click; `↓`/`↑`/`Home`/`End` navigate the items and `Esc` closes it and returns focus.
- **Mobile drawer:** `role="dialog"`, focus trap, `Esc` to close and body scroll lock.
- The vertical switcher and Insights topic tabs both support arrow-key navigation.
- All animations respect `prefers-reduced-motion`.
- Pages are fully readable with JavaScript turned off. Scroll-reveal content is shown immediately in that case.
