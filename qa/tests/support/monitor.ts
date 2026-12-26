import type { Page, Request, Response } from '@playwright/test';
import { QA } from '../../qa.config';
import { isSameSiteHost } from './site';

export type RequestIssue = { url: string; method: string; resourceType: string; detail: string };

const isPlatform = (url: string) => QA.platformNoise.some((re) => re.test(url));

/** Records JavaScript errors, failed or 4xx/5xx requests, platform-injected requests and third-party traffic for one page. */
export class Monitor {
  readonly pageErrors: string[] = [];
  readonly consoleErrors: string[] = [];
  readonly consoleWarnings: string[] = [];
  readonly failedRequests: RequestIssue[] = [];
  readonly httpErrors: RequestIssue[] = [];
  readonly abortedRequests: RequestIssue[] = [];
  readonly blockedWrites: { url: string; method: string }[] = [];
  readonly platformRequests = new Set<string>();
  readonly unexpectedThirdParty = new Set<string>();
  readonly thirdPartyHosts = new Set<string>();
  private readonly siteHost: string;

  constructor(baseURL: string) {
    this.siteHost = new URL(baseURL).host;
  }

  attach(page: Page) {
    page.on('pageerror', (err) => this.pageErrors.push(err.stack?.split('\n').slice(0, 3).join(' ') || err.message));
    page.on('console', (msg) => {
      const text = `${msg.text()}${msg.location()?.url ? ` (${msg.location().url})` : ''}`;
      if (isPlatform(text)) return;
      if (msg.type() === 'error') this.consoleErrors.push(text);
      else if (msg.type() === 'warning') this.consoleWarnings.push(text);
    });
    page.on('request', (req: Request) => {
      const url = req.url();
      if (!/^https?:/.test(url)) return;
      const host = new URL(url).host;
      if (isPlatform(url)) this.platformRequests.add(url.split('?')[0]);
      if (!isSameSiteHost(host, this.siteHost)) {
        this.thirdPartyHosts.add(host);
        if (!QA.expectedThirdPartyHosts.includes(host)) this.unexpectedThirdParty.add(host);
      }
    });
    page.on('requestfailed', (req: Request) => {
      const failure = req.failure()?.errorText || 'failed';
      const issue = { url: req.url(), method: req.method(), resourceType: req.resourceType(), detail: failure };
      if (failure.includes('ERR_BLOCKED_BY_CLIENT')) return;
      if (failure.includes('ERR_ABORTED')) this.abortedRequests.push(issue);
      else if (!isPlatform(req.url())) this.failedRequests.push(issue);
    });
    page.on('response', (res: Response) => {
      if (res.status() < 400 || isPlatform(res.url())) return;
      const req = res.request();
      this.httpErrors.push({ url: res.url(), method: req.method(), resourceType: req.resourceType(), detail: `HTTP ${res.status()}` });
    });
  }

  snapshot() {
    return {
      pageErrors: [...this.pageErrors],
      consoleErrors: [...this.consoleErrors],
      consoleWarnings: [...this.consoleWarnings],
      failedRequests: [...this.failedRequests],
      httpErrors: [...this.httpErrors],
      abortedRequests: [...this.abortedRequests],
      blockedWrites: [...this.blockedWrites],
      platformRequests: [...this.platformRequests],
      unexpectedThirdParty: [...this.unexpectedThirdParty],
      thirdPartyHosts: [...this.thirdPartyHosts],
    };
  }
}

export type MonitorSnapshot = ReturnType<Monitor['snapshot']>;
