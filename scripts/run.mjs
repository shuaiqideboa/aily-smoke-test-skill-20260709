import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const scriptsDir = import.meta.dirname;

execFileSync(process.execPath, [resolve(scriptsDir, 'sync.mjs')], {
  stdio: 'inherit',
});
execFileSync(process.execPath, [resolve(scriptsDir, 'eval.mjs')], {
  stdio: 'inherit',
});
