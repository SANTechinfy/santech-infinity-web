import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const report = path.resolve(process.env.QA_REPORT_DIR || 'reports', 'inspection-report.html');
if (!fs.existsSync(report)) {
  console.error('No report yet. Run "npm test" first.');
  process.exit(1);
}
const [cmd, args] =
  process.platform === 'win32' ? ['cmd', ['/c', 'start', '', report]] : process.platform === 'darwin' ? ['open', [report]] : ['xdg-open', [report]];
spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref();
console.log(`Opened ${report}`);
