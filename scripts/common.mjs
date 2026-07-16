import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

export const repoRoot = resolve(import.meta.dirname, '..');
export const config = JSON.parse(
  readFileSync(resolve(repoRoot, 'automation.config.json'), 'utf8'),
);

export function ailyCliPath() {
  const configured = process.env.AILY_CLI;
  if (configured) return configured;

  const bundled = resolve(homedir(), '.aily-cli/bin/aily-cli');
  if (existsSync(bundled)) return bundled;
  return 'aily-cli';
}

export function run(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trim();
}

export function parseLastJson(output) {
  const lines = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (let index = lines.length - 1; index >= 0; index -= 1) {
    try {
      return JSON.parse(lines[index]);
    } catch {
      // Some CLI commands print a human-readable progress line before JSON.
    }
  }
  throw new Error(`Command did not return JSON: ${output}`);
}
