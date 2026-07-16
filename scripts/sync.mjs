import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdtempSync,
  mkdirSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, resolve } from 'node:path';

import {
  ailyCliPath,
  config,
  parseLastJson,
  repoRoot,
  run,
} from './common.mjs';

const cli = ailyCliPath();
const skillSource = resolve(repoRoot, config.skillDir);
const temporaryRoot = mkdtempSync(resolve(tmpdir(), 'aily-skill-sync-'));
const packageRoot = resolve(temporaryRoot, 'package');
const packagedSkill = resolve(packageRoot, basename(skillSource));
const zipPath = resolve(temporaryRoot, `${basename(skillSource)}.zip`);

try {
  mkdirSync(packageRoot, { recursive: true });
  cpSync(skillSource, packagedSkill, { recursive: true });

  execFileSync('zip', [
    '-q',
    '-D',
    '-r',
    zipPath,
    `${basename(skillSource)}/`,
  ], { cwd: packageRoot, stdio: 'inherit' });

  const upload = parseLastJson(
    run(cli, [
      'skillhub',
      'upload',
      '--file',
      zipPath,
      '--skill-id',
      config.skillId,
      '--json',
    ]),
  );

  const installed = parseLastJson(
    run(cli, [
      'skillhub',
      'list',
      '--agent-id',
      config.agentId,
      '--keyword',
      basename(skillSource),
      '--json',
    ]),
  );
  const binding = installed.items?.find(
    (item) => item.skill_id === config.skillId,
  );
  if (!binding) {
    throw new Error(
      `Skill ${config.skillId} is not bound to agent ${config.agentId}. ` +
        'Add it once in Aily Builder, then rerun npm run sync.',
    );
  }

  const latestVersion = upload.version ?? binding.latest_version;
  if (!latestVersion) {
    throw new Error('SkillHub did not report the latest uploaded version.');
  }

  if (binding.installed_version !== latestVersion) {
    run(cli, [
      'skillhub',
      'upgrade',
      '--skill-id',
      config.skillId,
      '--version',
      latestVersion,
      '--agent-id',
      config.agentId,
      '--json',
    ]);
  }

  console.log(JSON.stringify({
    ok: true,
    skillId: config.skillId,
    agentId: config.agentId,
    version: latestVersion,
    action: upload.action,
  }, null, 2));
} finally {
  rmSync(temporaryRoot, { recursive: true, force: true });
}
