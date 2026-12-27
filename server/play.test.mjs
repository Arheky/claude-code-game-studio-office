import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cleanCommand, createPlay, scriptOf, suggest } from './play.mjs';
import { createAlbum } from './album.mjs';
import { lowLimit } from '../web/js/limits.js';

const temp = t => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'play-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); return dir; };

test('a start command is offered from the folder and kept outside it', t => {
  const game = temp(t), office = temp(t);
  assert.equal(suggest(game), '');
  fs.writeFileSync(path.join(game, 'index.html'), 'x');
  assert.equal(suggest(game, 'win32'), 'start index.html');
  fs.writeFileSync(path.join(game, 'package.json'), '{"scripts":{"test":"x","dev":"vite"}}');
  assert.equal(suggest(game), 'npm run dev');
  const play = createPlay(path.join(office, 'play.json'));
  assert.equal(play.get('game'), '');
  assert.equal(play.get('constructor'), '');
  play.set('game', 'npm run dev');
  assert.equal(play.get('game'), 'npm run dev');
  assert.equal(cleanCommand('a\rrm -rf /'), '', 'one line only');
  assert.equal(cleanCommand('x'.repeat(201)), '');
  assert.equal(cleanCommand('npm run dev\u202e'), '', 'no invisible characters');
  play.set('game', 'npm run dev', scriptOf(game, 'npm run dev'));
  assert.equal(play.changed('game', game), false);
  fs.writeFileSync(path.join(game, 'package.json'), '{"scripts":{"dev":"vite","predev":"other"}}');
  assert.equal(play.changed('game', game), true, 'the script changed since the yes');
});

test('the album keeps pictures in order and nothing but pictures', t => {
  const album = createAlbum(temp(t)), png = Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), Buffer.alloc(200)]);
  assert.equal(album.add('../..', Buffer.alloc(300)), null);
  const first = album.add('../..', png, ' the first\nlevel ', new Date(2026, 0, 1, 10, 0, 0)), second = album.add('../..', png, '', new Date(2026, 0, 1, 10, 0, 0));
  assert.notEqual(first, second);
  assert.deepEqual(album.list('../..').map(p => p.note).sort(), ['', 'the first level']);
  assert.equal(album.fileOf('../..', '../notes.json'), null);
  assert.ok(album.remove('../..', first));
  assert.ok(!JSON.stringify(album.list('../..')).includes('first level'));
  assert.equal(album.list('../..').length, 1);
});

test('the limit warning speaks only when an account window is nearly used', () => {
  const tab = (five, seven, resets = 5000) => ({ usage: { five: { used: five, resets }, seven: { used: seven, resets } } });
  assert.equal(lowLimit([tab(50, 80)], 1000), null);
  assert.equal(lowLimit([tab(50, 10), tab(88, 10)], 1000).used, 88);
  assert.equal(lowLimit([tab(88, 10)], 6000), null, 'it has reset');
  assert.notEqual(lowLimit([tab(96, 0)], 1000).id, lowLimit([tab(86, 0)], 1000).id, 'a second word near the end');
});
