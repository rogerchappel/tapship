import test from 'node:test';
import assert from 'node:assert/strict';
import { pickPrimaryAsset } from '../src/lib/select-assets.js';

test('pickPrimaryAsset prefers universal macOS archives over arm64-only archives', () => {
  const universal = { name: 'tapship-v1.0.0-darwin-universal.zip', arch: 'universal', platform: 'darwin', kind: 'formula' };
  const arm64 = { name: 'tapship-v1.0.0-darwin-arm64.tar.gz', arch: 'arm64', platform: 'darwin', kind: 'formula' };

  assert.equal(pickPrimaryAsset([arm64, universal]), universal);
  assert.equal(pickPrimaryAsset([universal, arm64]), universal);
});

test('pickPrimaryAsset prefers arm64 darwin archives when no universal archive exists', () => {
  const picked = pickPrimaryAsset([
    { name: 'tapship-v1.0.0-linux-x64.tar.gz', arch: 'x64', platform: 'linux', kind: 'formula' },
    { name: 'tapship-v1.0.0-darwin-x64.tar.gz', arch: 'x64', platform: 'darwin', kind: 'formula' },
    { name: 'tapship-v1.0.0-darwin-arm64.tar.gz', arch: 'arm64', platform: 'darwin', kind: 'formula' },
  ]);
  assert.equal(picked.name, 'tapship-v1.0.0-darwin-arm64.tar.gz');
});

test('pickPrimaryAsset breaks equal-score ties alphabetically regardless of input order', () => {
  const candidates = [
    { name: 'tapship-v1.0.0-zeta.tar.gz', arch: 'x64', platform: 'linux', kind: 'formula' },
    { name: 'tapship-v1.0.0-alpha.tar.gz', arch: 'x64', platform: 'linux', kind: 'formula' },
  ];

  assert.equal(pickPrimaryAsset(candidates).name, 'tapship-v1.0.0-alpha.tar.gz');
  assert.equal(pickPrimaryAsset([...candidates].reverse()).name, 'tapship-v1.0.0-alpha.tar.gz');
});


test('pickPrimaryAsset infers macOS and arm64 from common filenames when metadata is absent', () => {
  const picked = pickPrimaryAsset([
    { name: 'tapship-v1.0.0-linux-x64.tar.gz' },
    { name: 'tapship-v1.0.0-darwin-arm64.tar.gz' },
  ]);
  assert.equal(picked.name, 'tapship-v1.0.0-darwin-arm64.tar.gz');
});

test('pickPrimaryAsset infers macOS universal archives without overriding explicit metadata', () => {
  const picked = pickPrimaryAsset([
    { name: 'tapship-darwin-universal.zip' },
    { name: 'tapship-macos-arm64.tar.gz', platform: 'linux', arch: 'x64' },
  ]);
  assert.equal(picked.name, 'tapship-darwin-universal.zip');
});

test('pickPrimaryAsset safely ranks missing and non-string names', () => {
  const unnamed = { arch: 'arm64', platform: 'darwin' };
  const numericName = { name: 42, arch: 'x64', platform: 'linux' };
  const named = { name: 'tapship-darwin-arm64.tar.gz', arch: 'arm64', platform: 'darwin' };

  assert.equal(pickPrimaryAsset([unnamed, numericName, named]), named);
  assert.equal(pickPrimaryAsset([numericName, unnamed]), unnamed);
  assert.equal(pickPrimaryAsset([]), null);
});
