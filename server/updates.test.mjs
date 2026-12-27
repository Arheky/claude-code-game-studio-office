import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createUpdates, isNewer } from './updates.mjs';

test('versions are compared by number, and anything else is ignored', () => {
  assert.ok(isNewer('v2.10.0', '2.9.9'));
  assert.ok(!isNewer('2.2.0', '2.2.0'));
  assert.ok(!isNewer('2.1.9', '2.2.0'));
  assert.ok(!isNewer('3.0.0-evil"<x>', '2.2.0'));
});

test('nothing goes out until the user says yes, then at most once a day', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'upd-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let calls = 0, clock = 1e12, tag = 'v9.0.0';
  const updates = createUpdates(path.join(dir, 'u.json'), '2.2.0', { now: () => clock, get: async () => { calls++; return { ok: true, json: async () => ({ tag_name: tag }) }; } });
  assert.deepEqual(await updates.status(), { on: null, current: '2.2.0', latest: '' });
  await updates.set(false);
  assert.equal(calls, 0);
  assert.equal((await updates.set(true)).latest, '9.0.0');
  await updates.status();
  assert.equal(calls, 1);
  clock += 25 * 60 * 60 * 1000;
  tag = 'nonsense';
  assert.equal((await updates.status()).latest, '9.0.0', 'a bad answer changes nothing');
  assert.equal(calls, 2);
  assert.equal((await updates.set(false)).latest, '');
});

test('the version is the same everywhere it is written', () => {
  const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const { version } = JSON.parse(read('package.json'));
  assert.equal(JSON.parse(read('plugin/.claude-plugin/plugin.json')).version, version);
  assert.deepEqual([...new Set(read('plugin/skills/setup/SKILL.md').match(/v\d+\.\d+\.\d+/g))], [`v${version}`]);
});
