# SANTech Infinity — Website QA (Playwright)

This folder contains read-only inspection and visual tests for https://santechinfy.com. It is kept separate from the website code: nothing in `qa/` is built into or shipped with the site.

## What it checks

Every run uses Chromium at four screen sizes: **1920×1080**, **1366×768**, **768×1024** (tablet) and **390×844** (mobile).

| Area | Tag | What is checked |
|---|---|---|
| Pages | `@pages` | Opens all 12 major pages and waits for the app to render, the fonts to load and the network to go quiet. Scrolls through each page so scroll-reveal content appears, then saves a full-page screenshot. Checks: page title and heading, **JavaScript errors**, **failed network requests**, **missing assets (HTTP 4xx/5xx)**, **broken images**, image alt text, unnamed buttons and links, horizontal overflow, and the brand fonts (Montserrat, Manrope). |
| Navigation | `@nav` | Main navigation bar, Verticals dropdown (mouse and keyboard), mobile menu drawer (open, focus, Esc, links), site search (Ctrl+K), hero buttons, vertical cards with the browser Back button, and the "Skip to content" link. |
| Buttons | `@buttons` | Clicks every visible button on every page (desktop) and records what happened. Submit buttons are skipped, so no form is ever sent. |
| Links & files | `@links` | Every internal link and `?section=` target, brand downloads, external links, `mailto:`/`tel:` links, `robots.txt` and `sitemap.xml`. |
| AI tools & crawlers | `@crawler` | Reloads each page with JavaScript turned off, the way ChatGPT, search engines and link previews read it, and compares how much text is visible. |
| Visual changes | `@pages` + `QA_VISUAL=1` | Compares each full-page screenshot with the saved baseline in `baselines/`. Up to 1% of pixels may differ; animations are frozen and the Netlify badge is hidden. |

**Read-only by design:**
- Every test blocks any request that isn't GET, HEAD or OPTIONS, so nothing can be posted, changed or deleted.
- Forms are never submitted.
- The tests don't log in or store anything on the site.

## Install (once)

You need Node.js 22 or newer. Node 24 LTS is recommended, and the portable Node in `%LOCALAPPDATA%\santech-tools` works.

```powershell
cd qa                 # from the project folder
npm install
npm run setup        # downloads the Playwright Chromium browser
```

Some company networks inspect HTTPS traffic with their own certificate (for example Zscaler). The setup script and the test configuration set `NODE_USE_SYSTEM_CA=1`, so Node trusts the Windows certificate store and no extra steps are needed.

## Run

```powershell
npm test                 # full inspection of the live site (https://santechinfy.com)
npm run report           # open the consolidated HTML report
npm run test:visual      # full-page screenshots + compare with the saved baselines
npm run test:local       # build the website from ../ and fully test that build (incl. visual comparison) at http://127.0.0.1:4173 before publishing
npm run baseline         # accept the current look as the new baseline (after an intended design change)

npm test -- --grep "@nav"            # only one area: "@pages", "@nav", "@buttons", "@links" or "@crawler"
npm test -- --project=mobile-390     # only one screen size: desktop-1920, laptop-1366, tablet-768, mobile-390
```

In PowerShell, keep the quotes around `"@nav"`; otherwise PowerShell treats `@nav` as a variable.

To test another address, set `QA_BASE_URL` first:

```powershell
$env:QA_BASE_URL = "https://www.santechinfy.com"; npm test
```

`QA_REPORT_DIR` writes the report to a different folder, so earlier reports are kept: `$env:QA_REPORT_DIR = "reports-after"`.

## Results

| File | Contents |
|---|---|
| `reports/inspection-report.html` | **Consolidated report:** verdict, issue list, screenshot gallery, results by check and viewport, navigation details, buttons, links and files, and readability without JavaScript. |
| `reports/screenshots/<viewport>/<page>.png` | Full-page screenshots for each screen size. |
| `reports/screenshots/no-javascript/<page>.png` | What crawlers and AI tools see. |
| `reports/site-content.md` | All rendered page text in one file. You can give it to ChatGPT or another AI tool to review the site. |
| `reports/inspection-summary.json` | Machine-readable summary. |
| `reports/playwright-html/` | Playwright's technical report, with failure details and visual-diff images. |
| `baselines/<viewport>/<page>.png` | Approved visual baselines. Commit these to Git. |

`reports*/` and `node_modules/` are git-ignored.

## Typical workflow for a website change

1. Edit the site in `../src`.
2. In `qa/`, run `npm run test:local`. It builds the site and runs every check, including the visual comparison with the baselines. It must pass before you publish.
3. If the visual test fails, open `npm run report` → Playwright report. It shows the expected, actual and diff images. If the change was intended, run `npm run baseline` against the same address (`$env:QA_BASE_URL="http://127.0.0.1:4173"`) and commit the new images.
4. Publish, then run `npm test` against the live site.

## Configuration

`qa.config.ts` is the only file you normally edit:
- the page list (add new pages here and to `ROUTES` in `../src/entry-server.jsx`);
- the screen sizes;
- the expected third-party hosts (Google Fonts);
- the required fonts;
- the minimum share of text a page must show without JavaScript.

Platform scripts injected by the host (Netlify's `/.netlify/` badge) are reported separately and are not counted as site errors.
