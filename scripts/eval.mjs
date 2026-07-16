import { execFileSync } from 'node:child_process';

import { config } from './common.mjs';

function readApiKey() {
  if (process.env.MIAODA_API_KEY) return process.env.MIAODA_API_KEY;

  try {
    return execFileSync('/usr/bin/security', [
      'find-generic-password',
      '-a',
      config.keychain.account,
      '-s',
      config.keychain.service,
      '-w',
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    throw new Error(
      'Missing API key. Set MIAODA_API_KEY or store it in the configured ' +
        'macOS Keychain item.',
    );
  }
}

const apiKey = readApiKey();
const results = [];

for (const test of config.tests) {
  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt: test.prompt }),
    signal: AbortSignal.timeout(310_000),
  });

  const rawBody = await response.text();
  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    body = { output: rawBody };
  }

  const actual = String(body.output ?? '').trim();
  const passed =
    response.ok && body.status === 'completed' && actual === test.expected;
  results.push({
    name: test.name,
    passed,
    httpStatus: response.status,
    agentStatus: body.status,
    expected: test.expected,
    actual,
    agentChatId: body.agentChatId,
  });
}

const passed = results.filter((result) => result.passed).length;
const report = {
  passed,
  total: results.length,
  score: results.length === 0 ? 0 : passed / results.length,
  results,
};

console.log(JSON.stringify(report, null, 2));
if (passed !== results.length) process.exitCode = 1;
