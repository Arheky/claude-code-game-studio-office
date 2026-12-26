import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { pack } from '../studyo/studyo-araclar/paketle.mjs';
import { resolveFile } from '../studyo/studyo-araclar/denetle.mjs';

function game(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'game-'));
  for (const [name, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true }); fs.writeFileSync(path.join(dir, name), text); }
  return dir;
}

test('the shared copy holds the game and its licences, nothing else', t => {
  const dir = game({ 'index.html': '<p>game</p>', 'js/a.js': 'let a = 1;', 'js/a.test.mjs': 'x', 'CLAUDE.md': 'x', 'studio/STATE.md': 'x', 'studio/ASSET-LICENSES.md': 'CC0', 'docs/gdd.md': 'x', '.env': 'K=1', '.claude/settings.json': '{}', 'package.json': '{}', 'client-secret.json': '{}', 'server/config.js': 'x', 'js/secret-level.js': '1', 'scripts/main.js': '1', 'notes.txt': 'x' });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const out = path.join(dir, 'share', 'g.zip'), r = pack({ game: dir, out });
  assert.deepEqual(r.files.sort(), ['index.html', 'js/a.js', 'js/secret-level.js', 'licenses/ASSET-LICENSES.md', 'notes.txt', 'scripts/main.js'].sort());
  assert.ok(r.skipped.includes('server/') && r.skipped.includes('client-secret.json'));
  assert.deepEqual(r.check, ['notes.txt']);
  // the first entry reads back as written
  const zipped = fs.readFileSync(out), nameLength = zipped.readUInt16LE(26), size = zipped.readUInt32LE(18);
  assert.equal(zlib.inflateRawSync(zipped.subarray(30 + nameLength, 30 + nameLength + size)).toString(), '<p>game</p>');
});

test('a game holding a secret key is not packed', t => {
  const dir = game({ 'index.html': 'x', 'a.js': `const k = "AKIA${'A'.repeat(16)}";` });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  assert.throws(() => pack({ game: dir, out: path.join(dir, 'share', 'g.zip'), en: true }), /a\.js/);
});

test('keys of common services stop the package', t => {
  for (const secret of [`sk_live_${'a'.repeat(24)}`, `AIza${'b'.repeat(35)}`, 'postgres://admin:hunter2@db/x']) {
    const dir = game({ 'index.html': 'x', 'keys.json': secret });
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    assert.throws(() => pack({ game: dir, out: path.join(dir, 'share', 'g.zip') }), /keys\.json/, secret);
  }
});

test('the plugin installs the release it was reviewed with', () => {
  const root = new URL('../plugin/', import.meta.url);
  const { version } = JSON.parse(fs.readFileSync(new URL('.claude-plugin/plugin.json', root)));
  assert.ok(fs.readFileSync(new URL('skills/setup/SKILL.md', root), 'utf8').includes(`--branch v${version} `));
});

test('the playtest server stays inside the game folder', t => {
  const dir = game({ 'game/index.html': 'x', 'game/.env': 'x', 'outside.txt': 'x' });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, 'game');
  assert.ok(resolveFile(root, '/'));
  for (const url of ['/../outside.txt', '/%2e%2e/outside.txt', '/..%2foutside.txt', '/..%5coutside.txt', '/.env', '/ENV~1', '/index.html::$DATA', '/nothing']) assert.equal(resolveFile(root, url), null, url);
});
