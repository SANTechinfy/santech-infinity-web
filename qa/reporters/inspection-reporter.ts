import fs from 'node:fs';
import path from 'node:path';
import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';
import { QA, VIEWPORTS } from '../qa.config';

type Check = { name: string; ok: boolean; severity: 'error' | 'warning'; detail: string };
type Entry = {
  title: string;
  spec: string;
  project: string;
  status: TestResult['status'];
  duration: number;
  errors: string[];
  data: any | null;
};
type Issue = { severity: 'error' | 'warning' | 'info'; area: string; title: string; detail: string; where: Set<string> };

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const stripAnsi = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, '');
const vpLabel = (name: string) => VIEWPORTS.find((v) => v.name === name)?.label ?? name;
const vpOrder = (name: string) => VIEWPORTS.findIndex((v) => v.name === name);

export default class InspectionReporter implements Reporter {
  private outDir = '';
  private started = Date.now();
  private entries: Entry[] = [];
  private cleared = false;

  constructor(private options: { outputDir?: string } = {}) {}

  printsToStdio() {
    return false;
  }

  onBegin(config: FullConfig, _suite: Suite) {
    const configDir = config.configFile ? path.dirname(config.configFile) : process.cwd();
    this.outDir = path.resolve(configDir, this.options.outputDir ?? QA.reportDir);
    this.started = Date.now();
  }

  onTestBegin() {
    if (this.cleared) return;
    this.cleared = true;
    fs.rmSync(path.join(this.outDir, 'screenshots'), { recursive: true, force: true });
    fs.mkdirSync(path.join(this.outDir, 'screenshots'), { recursive: true });
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const attachment = result.attachments.find((a) => a.name === 'inspection' && a.body);
    let data: any = null;
    try {
      data = attachment?.body ? JSON.parse(attachment.body.toString('utf8')) : null;
    } catch {
      data = null;
    }
    this.entries.push({
      title: test.title,
      spec: path.basename(test.location.file),
      project: test.parent.project()?.name ?? '',
      status: result.status,
      duration: result.duration,
      errors: result.errors.map((e) => stripAnsi(e.message || e.value || '').split('\n').slice(0, 6).join('\n')),
      data,
    });
  }

  async onEnd(result: FullResult) {
    if (!this.entries.length) return;
    const finished = new Date();
    const model = this.buildModel(result, finished);
    fs.mkdirSync(this.outDir, { recursive: true });
    fs.writeFileSync(path.join(this.outDir, 'inspection-report.html'), this.renderHtml(model), 'utf8');
    fs.writeFileSync(path.join(this.outDir, 'inspection-summary.json'), JSON.stringify(this.summaryJson(model), null, 2), 'utf8');
    fs.writeFileSync(path.join(this.outDir, 'site-content.md'), this.renderContent(model), 'utf8');
    console.log(`\nInspection report: ${path.join(this.outDir, 'inspection-report.html')}`);
  }

  /* ───────────────────────────── data model ───────────────────────────── */

  private buildModel(result: FullResult, finished: Date) {
    const ran = this.entries.filter((e) => e.status !== 'skipped');
    const pageRecs = this.entries.filter((e) => e.data?.kind === 'page').map((e) => ({ ...e.data, status: e.status }));
    const navRecs = this.entries.filter((e) => e.data?.kind === 'nav').map((e) => ({ ...e.data, status: e.status, duration: e.duration }));
    const linkRec = this.entries.find((e) => e.data?.kind === 'links')?.data ?? null;
    const crawlRec = this.entries.find((e) => e.data?.kind === 'crawler')?.data ?? null;
    const site = pageRecs[0]?.site ?? navRecs[0]?.site ?? linkRec?.site ?? crawlRec?.site ?? null;

    const issues = new Map<string, Issue>();
    const addIssue = (severity: Issue['severity'], area: string, title: string, detail: string, where: string) => {
      const key = `${severity}|${area}|${title}|${detail}`;
      const issue = issues.get(key) ?? { severity, area, title, detail, where: new Set<string>() };
      if (where) issue.where.add(where);
      issues.set(key, issue);
    };

    for (const rec of pageRecs) {
      for (const c of (rec.checks as Check[]).filter((c) => !c.ok)) {
        const detail = c.name === 'No horizontal overflow' ? c.detail.replace(/^\d+px/, 'Content') : c.detail;
        addIssue(c.severity, 'Pages', c.name, detail, `${rec.pageName} · ${vpLabel(rec.viewport)}`);
      }
      for (const p of rec.monitor?.platformRequests ?? []) {
        addIssue('info', 'Hosting', 'Script added by the hosting platform (not part of the website code)', p, rec.pageName);
      }
    }
    for (const rec of navRecs) {
      for (const c of (rec.checks as Check[]).filter((c) => !c.ok)) addIssue(c.severity, 'Navigation', `${rec.name}: ${c.name}`, c.detail, vpLabel(rec.viewport));
    }
    for (const rec of [linkRec, crawlRec].filter(Boolean)) {
      const area = rec.kind === 'links' ? 'Links & files' : 'AI tools & crawlers';
      for (const c of (rec.checks as Check[]).filter((c) => !c.ok)) addIssue(c.severity, area, c.name, c.detail, '');
    }
    for (const e of ran.filter((e) => (e.status === 'failed' || e.status === 'timedOut') && !e.data)) {
      addIssue('error', 'Test run', `${e.title} did not complete`, e.errors.join(' '), vpLabel(e.project));
    }

    const sevRank = { error: 0, warning: 1, info: 2 };
    const issueList = [...issues.values()].sort((a, b) => sevRank[a.severity] - sevRank[b.severity] || a.area.localeCompare(b.area));
    const pagesSeen = [...new Map(pageRecs.map((r) => [r.pageId, r])).values()];
    const viewports = [...new Set(pageRecs.map((r) => r.viewport))].sort((a, b) => vpOrder(a) - vpOrder(b));
    const sumMonitor = (key: string) => pageRecs.reduce((n, r) => n + (r.monitor?.[key]?.length ?? 0), 0);

    return {
      result,
      finished,
      durationSec: Math.round((Date.now() - this.started) / 1000),
      site,
      tests: {
        total: this.entries.length,
        passed: this.entries.filter((e) => e.status === 'passed').length,
        failed: this.entries.filter((e) => e.status === 'failed' || e.status === 'timedOut' || e.status === 'interrupted').length,
        skipped: this.entries.filter((e) => e.status === 'skipped').length,
      },
      pageRecs,
      navRecs,
      linkRec,
      crawlRec,
      issueList,
      pagesSeen,
      viewports,
      counts: {
        screenshots: pageRecs.filter((r) => r.screenshot).length + (crawlRec?.pages?.length ?? 0),
        jsErrors: sumMonitor('pageErrors') + sumMonitor('consoleErrors'),
        failedRequests: sumMonitor('failedRequests'),
        missingAssets: sumMonitor('httpErrors'),
        brokenImages: pageRecs.reduce((n, r) => n + (r.facts?.brokenImages?.length ?? 0), 0),
        overflow: pageRecs.filter((r) => (r.facts?.overflowPx ?? 0) > 1).length,
        brokenLinks: linkRec ? (linkRec.links as any[]).filter((l) => !l.ok && l.severity === 'error').length : null,
        linkTotal: linkRec ? linkRec.links.length : null,
        readable: crawlRec ? (crawlRec.pages as any[]).filter((p) => p.ok).length : null,
        readableTotal: crawlRec ? crawlRec.pages.length : null,
        errors: issueList.filter((i) => i.severity === 'error').length,
        warnings: issueList.filter((i) => i.severity === 'warning').length,
      },
    };
  }

  private summaryJson(m: ReturnType<InspectionReporter['buildModel']>) {
    return {
      target: m.site?.baseURL ?? QA.baseURL,
      finishedAt: m.finished.toISOString(),
      durationSeconds: m.durationSec,
      overall: m.result.status,
      routing: m.site?.routing ?? null,
      browser: m.site ? `Chromium ${m.site.browserVersion}` : null,
      tests: m.tests,
      counts: m.counts,
      issues: m.issueList.map((i) => ({ severity: i.severity, area: i.area, title: i.title, detail: i.detail, where: [...i.where] })),
      pages: m.pageRecs.map((r) => ({
        page: r.pageName,
        viewport: r.viewport,
        url: r.url,
        screenshot: r.screenshot,
        failedChecks: (r.checks as Check[]).filter((c) => !c.ok).map((c) => `${c.name}: ${c.detail}`),
      })),
    };
  }

  /* ───────────────────────────── HTML ───────────────────────────── */

  private renderHtml(m: ReturnType<InspectionReporter['buildModel']>) {
    const c = m.counts;
    const verdictOk = c.errors === 0 && m.tests.failed === 0;
    const card = (label: string, value: string | number, tone: 'ok' | 'bad' | 'warn' | 'neutral', note = '') =>
      `<div class="card ${tone}"><div class="v">${esc(value)}</div><div class="l">${esc(label)}</div>${note ? `<div class="n">${esc(note)}</div>` : ''}</div>`;
    const tone = (n: number | null, warn = false) => (n === null ? 'neutral' : n === 0 ? 'ok' : warn ? 'warn' : 'bad');
    const badge = (ok: boolean, sev: string = 'error') => (ok ? '<span class="b ok">Pass</span>' : sev === 'warning' ? '<span class="b warn">Warning</span>' : sev === 'info' ? '<span class="b info">Note</span>' : '<span class="b bad">Fail</span>');

    const recFor = (pageId: string, vp: string) => m.pageRecs.find((r) => r.pageId === pageId && r.viewport === vp);

    const issuesHtml = m.issueList.length
      ? `<table><thead><tr><th>Severity</th><th>Area</th><th>Issue</th><th>Details</th><th>Where</th></tr></thead><tbody>${m.issueList
          .map(
            (i) =>
              `<tr><td>${badge(false, i.severity)}</td><td>${esc(i.area)}</td><td><strong>${esc(i.title)}</strong></td><td class="mono">${esc(i.detail)}</td><td>${[...i.where].map(esc).join('<br>')}</td></tr>`,
          )
          .join('')}</tbody></table>`
      : '<p class="good">No issues found.</p>';

    const gallery = m.pagesSeen.length
      ? `<div class="scroll"><table class="gallery"><thead><tr><th>Page</th>${m.viewports.map((v) => `<th>${esc(vpLabel(v))}</th>`).join('')}</tr></thead><tbody>${m.pagesSeen
          .map((p) => {
            const cells = m.viewports
              .map((vp) => {
                const r = recFor(p.pageId, vp);
                if (!r) return '<td class="muted">—</td>';
                const failed = (r.checks as Check[]).filter((x) => !x.ok && x.severity === 'error');
                const warned = (r.checks as Check[]).filter((x) => !x.ok && x.severity === 'warning');
                const shot = r.screenshot
                  ? `<a href="${esc(r.screenshot)}" target="_blank" title="Open full-size screenshot"><img loading="lazy" src="${esc(r.screenshot)}" alt="${esc(`${p.pageName} at ${vpLabel(vp)}`)}"></a>`
                  : '<div class="noshot">No screenshot</div>';
                const notes = [...failed.map((x) => `<li class="bad">${esc(x.name)}</li>`), ...warned.map((x) => `<li class="warn">${esc(x.name)}</li>`)].join('');
                return `<td>${shot}<div class="cellstat">${badge(!failed.length)} <span class="muted">${r.facts ? `${r.facts.pageHeight}px tall` : ''}</span></div>${notes ? `<ul class="notes">${notes}</ul>` : ''}</td>`;
              })
              .join('');
            return `<tr><th class="rowhead">${esc(p.pageName)}<div class="muted mono">${esc(p.route)}</div></th>${cells}</tr>`;
          })
          .join('')}</tbody></table></div>`
      : '<p class="muted">Page inspection did not run.</p>';

    const checkNames = [...new Set(m.pageRecs.flatMap((r) => (r.checks as Check[]).map((x) => x.name)))];
    const checksMatrix = m.pageRecs.length
      ? `<div class="scroll"><table class="matrix"><thead><tr><th>Check</th>${m.viewports.map((v) => `<th>${esc(vpLabel(v))}</th>`).join('')}</tr></thead><tbody>${checkNames
          .map((name) => {
            const cells = m.viewports
              .map((vp) => {
                const items = m.pageRecs.filter((r) => r.viewport === vp).map((r) => ({ r, ck: (r.checks as Check[]).find((x) => x.name === name) })).filter((x) => x.ck);
                const bad = items.filter((x) => !x.ck!.ok);
                const sev = bad[0]?.ck!.severity ?? 'error';
                return `<td>${bad.length ? `${badge(false, sev)} <span class="muted">${bad.length}/${items.length} pages</span><div class="muted small">${bad.map((x) => esc(x.r.pageName)).join(', ')}</div>` : `${badge(true)} <span class="muted">${items.length}/${items.length}</span>`}</td>`;
              })
              .join('');
            return `<tr><th class="rowhead">${esc(name)}</th>${cells}</tr>`;
          })
          .join('')}</tbody></table></div>`
      : '';

    const navHtml = m.navRecs.length
      ? m.navRecs
          .filter((r) => r.name !== 'Every visible button responds without errors')
          .sort((a, b) => a.name.localeCompare(b.name) || vpOrder(a.viewport) - vpOrder(b.viewport))
          .map(
            (r) =>
              `<details ${r.checks.some((x: Check) => !x.ok) ? 'open' : ''}><summary>${badge(!r.checks.some((x: Check) => !x.ok && x.severity === 'error'))} <strong>${esc(r.name)}</strong> <span class="muted">· ${esc(vpLabel(r.viewport))} · ${r.checks.length} checks</span></summary><table><tbody>${r.checks
                .map((x: Check) => `<tr><td class="w1">${badge(x.ok, x.severity)}</td><td>${esc(x.name)}</td><td class="mono">${esc(x.detail)}</td></tr>`)
                .join('')}</tbody></table></details>`,
          )
          .join('')
      : '<p class="muted">Navigation tests did not run.</p>';

    const buttonRec = m.navRecs.find((r) => r.name === 'Every visible button responds without errors');
    const buttonsHtml = buttonRec
      ? `<p>${(buttonRec.buttons as any[]).length} buttons clicked across ${QA.pages.length} pages at ${esc(vpLabel(buttonRec.viewport))}. Form submit buttons are skipped, so nothing is sent.</p><details><summary>Show all buttons</summary><table><thead><tr><th></th><th>Page</th><th>Button</th><th>Result</th></tr></thead><tbody>${(buttonRec.buttons as any[])
          .map((b) => `<tr><td class="w1">${badge(b.ok)}</td><td>${esc(b.page)}</td><td>${esc(b.button)}</td><td class="mono">${esc(b.outcome)}</td></tr>`)
          .join('')}</tbody></table></details>`
      : '<p class="muted">The button test did not run.</p>';

    const linksHtml = m.linkRec
      ? (() => {
          const links = [...(m.linkRec.links as any[])].sort((a, b) => Number(a.ok) - Number(b.ok) || a.kind.localeCompare(b.kind));
          const byKind = Object.entries(links.reduce((acc: Record<string, number>, l) => ((acc[l.kind] = (acc[l.kind] || 0) + 1), acc), {}))
            .map(([k, n]) => `${n} ${k}`)
            .join(' · ');
          const row = (l: any) =>
            `<tr><td class="w1">${badge(l.ok, l.severity)}</td><td>${esc(l.kind)}</td><td class="mono"><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.href)}</a></td><td>${esc(l.names.join(' / '))}</td><td class="mono">${esc(l.status)}</td><td class="small">${esc(l.foundOn.join(', '))}</td></tr>`;
          const head = '<thead><tr><th></th><th>Type</th><th>Link</th><th>Label</th><th>Result</th><th>Found on</th></tr></thead>';
          const bad = links.filter((l) => !l.ok);
          return `<p>${links.length} unique links and files checked (${esc(byKind)}).</p>${bad.length ? `<table>${head}<tbody>${bad.map(row).join('')}</tbody></table>` : '<p class="good">All links and files work.</p>'}<details><summary>Show all ${links.length} links</summary><table>${head}<tbody>${links.map(row).join('')}</tbody></table></details>`;
        })()
      : '<p class="muted">The link test did not run.</p>';

    const crawlerHtml = m.crawlRec
      ? `<p>AI assistants (such as ChatGPT's browsing tool), link previews and many search crawlers read the HTML <em>without running JavaScript</em>. Each page below was loaded that way and compared with the normal browser view.</p>
         <div class="scroll"><table><thead><tr><th></th><th>Page</th><th>Address fetched</th><th>Browser view</th><th>Without JavaScript</th><th>Text share</th><th>What they see</th></tr></thead><tbody>${(m.crawlRec.pages as any[])
           .map(
             (p) =>
               `<tr><td class="w1">${badge(p.ok)}</td><td><strong>${esc(p.pageName)}</strong></td><td class="mono small">${esc(p.fetchedUrl)}</td><td>${p.withJs.words} words<br><span class="small">H1: ${esc(p.withJs.h1)}</span></td><td>${p.withoutJs.words} words<br><span class="small">H1: ${esc(p.withoutJs.h1 || '—')}</span></td><td>${p.share}%</td><td><a href="${esc(p.screenshot)}" target="_blank"><img class="thumb" loading="lazy" src="${esc(p.screenshot)}" alt="${esc(p.pageName)} without JavaScript"></a></td></tr>`,
           )
           .join('')}</tbody></table></div>`
      : '<p class="muted">The crawler test did not run.</p>';

    const contentRecs = this.contentRecords(m);
    const contentHtml = contentRecs.length
      ? contentRecs
          .map(
            (r) =>
              `<details><summary><strong>${esc(r.pageName)}</strong> <span class="muted">· ${r.facts.wordCount} words · ${r.facts.headings.length} headings · ${r.facts.buttons.length} buttons · ${r.facts.links.length} links</span></summary>
               <dl><dt>Title</dt><dd>${esc(r.facts.title)}</dd><dt>Description</dt><dd>${esc(r.facts.description)}</dd><dt>Canonical</dt><dd class="mono">${esc(r.facts.canonical)}</dd></dl>
               <h4>Heading outline</h4><ul class="outline">${(r.facts.headings as any[]).map((h) => `<li class="h${h.level}">H${h.level} · ${esc(h.text)}</li>`).join('')}</ul>
               <h4>Rendered text</h4><pre>${esc(r.facts.mainText)}</pre></details>`,
          )
          .join('')
      : '<p class="muted">No page content captured.</p>';

    const site = m.site;
    const routingNote = site
      ? site.routing === 'hash'
        ? 'Hash addresses (/#/about): pages are built in the browser by JavaScript'
        : 'Normal addresses (/about)'
      : 'Unknown';

    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SANTech Infinity — Website Inspection Report</title>
<style>
  :root { --ink:#0f172a; --muted:#64748b; --line:#e2e8f0; --bg:#f8fafc; --ok:#047857; --okbg:#ecfdf5; --bad:#b91c1c; --badbg:#fef2f2; --warn:#b45309; --warnbg:#fffbeb; --info:#1d4ed8; --infobg:#eff6ff; }
  * { box-sizing:border-box } body { margin:0; font-family:"Avenir Next", Avenir, "Avenir LT Std", "Segoe UI", system-ui, sans-serif; color:var(--ink); background:var(--bg); line-height:1.5; font-size:14px }
  header.top { background:#070B14; color:#fff; padding:28px 40px } header.top h1 { margin:0 0 6px; font-size:26px; font-weight:700 } header.top p { margin:2px 0; color:#cbd5e1 }
  main { padding:24px 40px 60px; max-width:1800px; margin:0 auto } section { background:#fff; border:1px solid var(--line); border-radius:14px; padding:20px 24px; margin:0 0 20px }
  h2 { margin:0 0 12px; font-size:19px } h4 { margin:14px 0 6px }
  .verdict { padding:14px 18px; border-radius:12px; font-size:16px; font-weight:600; margin-bottom:16px } .verdict.ok { background:var(--okbg); color:var(--ok) } .verdict.bad { background:var(--badbg); color:var(--bad) }
  .cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:12px } .card { border:1px solid var(--line); border-radius:12px; padding:14px 16px; background:#fff }
  .card .v { font-size:26px; font-weight:700 } .card .l { color:var(--muted) } .card .n { font-size:12px; color:var(--muted); margin-top:4px }
  .card.ok .v { color:var(--ok) } .card.bad .v { color:var(--bad) } .card.warn .v { color:var(--warn) }
  table { width:100%; border-collapse:collapse; margin:8px 0 } th, td { text-align:left; vertical-align:top; padding:8px 10px; border-bottom:1px solid var(--line) } thead th { background:#f1f5f9; font-size:12px; text-transform:uppercase; letter-spacing:.04em; color:#475569 }
  .rowhead { min-width:170px; font-weight:600 } .w1 { width:1% ; white-space:nowrap }
  .b { display:inline-block; padding:1px 9px; border-radius:999px; font-size:12px; font-weight:700 } .b.ok { background:var(--okbg); color:var(--ok) } .b.bad { background:var(--badbg); color:var(--bad) } .b.warn { background:var(--warnbg); color:var(--warn) } .b.info { background:var(--infobg); color:var(--info) }
  .muted { color:var(--muted) } .small { font-size:12px } .mono { font-family:Consolas, "Cascadia Mono", monospace; font-size:12px; word-break:break-word } .good { color:var(--ok); font-weight:600 }
  .scroll { overflow-x:auto } .gallery img { width:190px; height:250px; object-fit:cover; object-position:top; border:1px solid var(--line); border-radius:8px; display:block; background:#f1f5f9 }
  img.thumb { width:200px; height:132px; object-fit:cover; object-position:top; border:1px solid var(--line); border-radius:8px }
  .noshot { width:190px; height:250px; display:grid; place-items:center; border:1px dashed var(--line); border-radius:8px; color:var(--muted) }
  .cellstat { margin-top:6px } ul.notes { margin:6px 0 0; padding-left:18px; font-size:12px } ul.notes li.bad { color:var(--bad) } ul.notes li.warn { color:var(--warn) }
  details { border:1px solid var(--line); border-radius:10px; padding:8px 12px; margin:8px 0 } summary { cursor:pointer }
  pre { white-space:pre-wrap; background:#f8fafc; border:1px solid var(--line); border-radius:8px; padding:12px; max-height:420px; overflow:auto; font-family:inherit }
  dl { display:grid; grid-template-columns:120px 1fr; gap:4px 12px } dt { color:var(--muted) } dd { margin:0 }
  ul.outline { list-style:none; padding:0 } ul.outline .h2 { padding-left:16px } ul.outline .h3 { padding-left:32px; color:#475569 }
  nav.toc a { margin-right:14px; color:#0369a1; text-decoration:none } code { background:#f1f5f9; padding:1px 6px; border-radius:6px }
</style></head><body>
<header class="top">
  <h1>SANTech Infinity — Website Inspection Report</h1>
  <p>Target: <strong>${esc(site && site.baseURL !== QA.baseURL ? `${QA.baseURL} → ${site.baseURL}` : QA.baseURL)}</strong> · Read-only run · ${esc(m.finished.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }))} IST · ${m.durationSec}s</p>
  <p>Browser: ${site ? `Chromium ${esc(site.browserVersion)}` : '—'} · Viewports: ${VIEWPORTS.map((v) => esc(v.label)).join(', ')} · Page addresses: ${esc(routingNote)}</p>
</header>
<main>
  <div class="verdict ${verdictOk ? 'ok' : 'bad'}">${verdictOk ? 'No errors found.' : `${c.errors} issue(s) to fix`}${c.warnings ? ` · ${c.warnings} warning(s)` : ''} · ${m.tests.passed} of ${m.tests.total - m.tests.skipped} tests passed${m.tests.skipped ? ` (${m.tests.skipped} not applicable at some screen sizes)` : ''}</div>
  <nav class="toc"><a href="#issues">Issues</a><a href="#screenshots">Screenshots</a><a href="#checks">Page checks</a><a href="#navigation">Navigation</a><a href="#buttons">Buttons</a><a href="#links">Links &amp; files</a><a href="#crawlers">AI tools &amp; crawlers</a><a href="#content">Page content</a><a href="#rerun">Re-run</a></nav>
  <section><h2>Summary</h2><div class="cards">
    ${card('Page views inspected', m.pageRecs.length, 'neutral', `${m.pagesSeen.length} pages × ${m.viewports.length} sizes`)}
    ${card('Screenshots saved', c.screenshots, 'neutral', 'reports/screenshots/')}
    ${card('JavaScript errors', c.jsErrors, tone(c.jsErrors))}
    ${card('Failed requests', c.failedRequests, tone(c.failedRequests))}
    ${card('Missing assets (4xx/5xx)', c.missingAssets, tone(c.missingAssets))}
    ${card('Broken images', c.brokenImages, tone(c.brokenImages))}
    ${card('Pages with sideways scrolling', c.overflow, tone(c.overflow))}
    ${card('Broken links / files', c.brokenLinks ?? '—', tone(c.brokenLinks), c.linkTotal !== null ? `${c.linkTotal} checked` : '')}
    ${card('Readable without JavaScript', c.readable !== null ? `${c.readable}/${c.readableTotal}` : '—', c.readable === null ? 'neutral' : c.readable === c.readableTotal ? 'ok' : 'bad', 'ChatGPT, link previews, crawlers')}
  </div></section>
  <section id="issues"><h2>Issues</h2>${issuesHtml}</section>
  <section id="screenshots"><h2>Full-page screenshots</h2><p class="muted">Click any screenshot to open it at full size. Files are in <code>reports/screenshots/&lt;viewport&gt;/&lt;page&gt;.png</code>.</p>${gallery}</section>
  <section id="checks"><h2>Page checks by screen size</h2>${checksMatrix}</section>
  <section id="navigation"><h2>Navigation, dropdowns &amp; interactions</h2>${navHtml}</section>
  <section id="buttons"><h2>Buttons</h2>${buttonsHtml}</section>
  <section id="links"><h2>Links &amp; files</h2>${linksHtml}</section>
  <section id="crawlers"><h2>AI tools &amp; crawlers (no JavaScript)</h2>${crawlerHtml}</section>
  <section id="content"><h2>Rendered page content</h2><p class="muted">The text each page shows in a browser (desktop size). The same content is saved as <code>reports/site-content.md</code>, which you can upload to ChatGPT.</p>${contentHtml}</section>
  <section id="rerun"><h2>Re-run</h2><p>From the <code>qa</code> folder: <code>npm test</code> (live site) · <code>npm run test:local</code> (build and test your local copy before publishing) · <code>npm run test:visual</code> (compare with approved screenshots) · <code>npm run report</code> (open this report). Detailed traces for failed tests: <a href="playwright-html/index.html">Playwright report</a>.</p></section>
</main></body></html>`;
  }

  private contentRecords(m: ReturnType<InspectionReporter['buildModel']>) {
    const preferred = m.viewports[0];
    return m.pagesSeen
      .map((p) => m.pageRecs.find((r) => r.pageId === p.pageId && r.viewport === preferred && r.facts) ?? m.pageRecs.find((r) => r.pageId === p.pageId && r.facts))
      .filter(Boolean);
  }

  private renderContent(m: ReturnType<InspectionReporter['buildModel']>) {
    const lines = [
      `# SANTech Infinity — rendered website content`,
      ``,
      `Captured from ${m.site?.baseURL ?? QA.baseURL} on ${m.finished.toISOString()} with Chromium (JavaScript enabled).`,
      ``,
    ];
    for (const r of this.contentRecords(m)) {
      lines.push(`---`, ``, `## ${r.pageName}`, ``, `- URL: ${r.url}`, `- Title: ${r.facts.title}`, `- Description: ${r.facts.description}`, ``);
      lines.push(`### Heading outline`, ``, ...(r.facts.headings as any[]).map((h) => `${'  '.repeat(h.level - 1)}- H${h.level}: ${h.text}`), ``);
      lines.push(`### Text`, ``, r.facts.mainText, ``);
      const internal = [...new Set((r.facts.links as any[]).filter((l) => l.href.startsWith(m.site?.baseURL ?? QA.baseURL)).map((l) => `- ${l.name || '(no label)'} → ${l.href}`))];
      lines.push(`### Links on this page`, ``, ...internal, ``);
    }
    return lines.join('\n');
  }
}
