import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

async function fixture(pkg, lock) {
  const dir = await mkdtemp(join(tmpdir(), 'tapship-check-'));
  for (const file of ['README.md', 'docs/PRD.md', 'scripts/validate.sh', 'src/cli.js', 'docs/TASKS.md', 'docs/ORCHESTRATION.md', 'docs/orchestration.json', 'bin/tapship.js']) {
    const target = join(dir, file);
    await mkdir(join(target, '..'), { recursive: true });
    await writeFile(target, '{}');
  }
  await writeFile(join(dir, 'package.json'), JSON.stringify(pkg));
  await writeFile(join(dir, 'package-lock.json'), JSON.stringify(lock));
  await writeFile(join(dir, 'scripts/check.js'), await readFile(new URL('../scripts/check.js', import.meta.url)));
  return dir;
}

test('static check rejects missing or inconsistent package identity', async () => {
  const pkg = { name: 'tapship', version: '1.2.3' };
  const goodLock = { name: 'tapship', version: '1.2.3', packages: { '': { name: 'tapship', version: '1.2.3' } } };
  for (const [badPkg, badLock] of [[{ version: '1.2.3' }, goodLock], [pkg, { ...goodLock, packages: { '': { name: 'other', version: '1.2.3' } } }], [pkg, { ...goodLock, version: '2.0.0' }]]) {
    const dir = await fixture(badPkg, badLock);
    try {
      const run = spawnSync(process.execPath, ['scripts/check.js'], { cwd: dir, encoding: 'utf8' });
      assert.notEqual(run.status, 0);
      assert.match(run.stderr, /package|identity|name|version/i);
    } finally { await rm(dir, { recursive: true, force: true }); }
  }
});
