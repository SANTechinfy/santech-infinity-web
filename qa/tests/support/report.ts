import fs from 'node:fs';
import path from 'node:path';
import type { TestInfo } from '@playwright/test';
import { QA } from '../../qa.config';

export type Check = { name: string; ok: boolean; severity: 'error' | 'warning'; detail: string };

export function reportRoot(testInfo: TestInfo) {
  const configDir = testInfo.config.configFile ? path.dirname(testInfo.config.configFile) : process.cwd();
  return path.resolve(configDir, QA.reportDir);
}

/** Absolute path for saving and the report-relative path for linking (reports/screenshots/<group>/<name>.png). */
export function screenshotPath(testInfo: TestInfo, group: string, name: string) {
  const rel = `screenshots/${group}/${name}.png`;
  const abs = path.join(reportRoot(testInfo), rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  return { abs, rel };
}

/** Hands structured results to the inspection reporter. */
export async function record(testInfo: TestInfo, data: Record<string, unknown>) {
  await testInfo.attach('inspection', {
    body: JSON.stringify({ viewport: testInfo.project.name, ...data }),
    contentType: 'application/json',
  });
}

/** Collects named checks; failures become soft assertions so one problem never hides the rest. */
export class Checklist {
  readonly items: Check[] = [];

  add(name: string, ok: boolean, detail = '', severity: Check['severity'] = 'error') {
    this.items.push({ name, ok, severity, detail: ok ? detail || 'OK' : detail });
    return ok;
  }

  async step(name: string, fn: () => Promise<string | void>, severity: Check['severity'] = 'error') {
    try {
      const detail = await fn();
      this.add(name, true, detail || 'OK', severity);
    } catch (err) {
      const message = String((err as Error)?.message || err)
        .replace(/\u001b\[[0-9;]*m/g, '')
        .split('\n')
        .filter(Boolean)
        .slice(0, 4)
        .join(' ');
      this.add(name, false, message, severity);
    }
  }

  get failures() {
    return this.items.filter((c) => !c.ok && c.severity === 'error').map((c) => `${c.name}: ${c.detail}`);
  }
}
