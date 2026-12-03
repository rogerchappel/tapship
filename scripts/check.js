import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

for (const path of ['README.md', 'docs/PRD.md', 'scripts/validate.sh', 'src/cli.js', 'docs/TASKS.md', 'docs/ORCHESTRATION.md', 'docs/orchestration.json']) {
  await readFile(path);
}

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
for (const [label, metadata] of [['package.json', pkg], ['package-lock.json', lock.packages?.['']]]) {
  if (!metadata || metadata.name !== 'tapship' || typeof metadata.version !== 'string' || !metadata.version.trim()) {
    throw new Error(`${label} must define the tapship package name and a non-empty version`);
  }
}
if (pkg.name !== lock.name || pkg.version !== lock.version) {
  throw new Error('package.json and package-lock.json name/version must match');
}

const help = spawnSync('node', ['bin/tapship.js', '--help'], { encoding: 'utf8' });
if (help.status !== 0 || !help.stdout.includes('tapship plan')) {
  throw new Error(`CLI help check failed:\n${help.stderr || help.stdout}`);
}

console.log('Static checks passed.');
