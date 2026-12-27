import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addFinding, findingImage, readFindings, setStatus } from './findings.mjs';
import { createHistory } from './history.mjs';
import { createJournal } from './journal.mjs';
import { readUsage } from '../hooks/usage.mjs';
import { testsOf } from '../hooks/detail.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rec-'));
const words = { heading: 'Test findings', saw: 'Saw' };

test('a finding is appended, read back in both languages and marked without touching the rest', () => {
  const dir = tmp(), file = path.join(dir, 'studio', 'TEST-FINDINGS.md');
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, '# Bulgular\r\n\r\n## [ ] Buton küçük\r\n- Gördüğüm: parmak sığmıyor\r\n- Önce: findings/a.png\r\n');
  assert.ok(addFinding(dir, 'Menu overlaps', 'on a small screen', words));
  let list = readFindings(dir);
  assert.deepEqual(list.map(f => [f.status, f.title]), [['open', 'Buton küçük'], ['open', 'Menu overlaps']]);
  assert.equal(list[0].before, 'findings/a.png');
  assert.equal(list[1].saw, 'on a small screen');
  assert.equal(setStatus(dir, 0, 'another title', 'fixed'), false);
  assert.equal(setStatus(dir, 0, 'Buton küçük', '__proto__'), false);
  assert.ok(setStatus(dir, 0, 'Buton küçük', 'fixed'));
  assert.deepEqual(readFindings(dir).map(f => f.status), ['fixed', 'open']);
  assert.ok(fs.readFileSync(file, 'utf8').startsWith('# Bulgular\r\n\r\n## [x] Buton küçük\r\n- Gördüğüm'));
  fs.rmSync(dir, { recursive: true });
});

test('only pictures in studio/findings are served', () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'studio', 'findings'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'studio', 'findings', 'a.png'), 'x');
  assert.ok(findingImage(dir, 'findings/a.png'));
  for (const bad of ['findings/../STATE.md', 'findings/..', '../a.png', 'findings/b.png', 'findings/a.md', undefined]) assert.equal(findingImage(dir, bad), null);
  fs.rmSync(dir, { recursive: true });
});

test('usage adds only what grew, and starts over after /clear', () => {
  const dir = tmp(), h = createHistory(path.join(dir, 'h.json')), now = new Date(2026, 0, 10);
  h.record('s', 'game', { cost: 5, ms: 1000 }, now); // a resumed session: baseline
  h.record('s', 'game', { cost: 6, ms: 3000 }, now);
  h.record('s', 'game', { cost: 0.5, ms: 4000 }, now); // /clear
  const [row] = createHistory(path.join(dir, 'h.json')).summary(7, now);
  assert.equal(row.cost, 1.5);
  assert.equal(row.ms, 3000);
  assert.equal(row.sessions, 1);
  assert.deepEqual(h.summary(7, new Date(2026, 1, 10)), []);
  fs.rmSync(dir, { recursive: true });
});

test('the status line cost is read only when it is there', () => {
  assert.deepEqual(readUsage({ cost: { total_cost_usd: 1.25, total_duration_ms: 60, total_lines_added: 3, total_lines_removed: 2 } }), { context: null, five: null, seven: null, cost: 1.25, ms: 60, lines: 5 });
});

test('the journal records who finished or needs you', () => {
  const j = createJournal(), t = (status, since = 0, exited = false) => [{ id: 'a', name: 'Game', projectId: 'g', status, since, exited }];
  j.observe(t('idle'), 1);
  j.observe(t('working', 2), 2);
  j.observe(t('idle', 40_000), 40_000);
  j.observe(t('waiting', 50_000), 50_000);
  assert.deepEqual(j.since(0).map(e => e.kind), ['done', 'needs']);
  assert.deepEqual(j.since(45_000).map(e => e.kind), ['needs']);
});

test('odd project names and other encodings do no harm; test counts obey the detail switch', t => {
  const dir = tmp(), h = createHistory(path.join(dir, 'history.json'));
  t.after(() => { delete process.env.STUDIO_OFFICE_DETAIL; fs.rmSync(dir, { recursive: true }); });
  for (const name of ['__proto__', 'constructor']) { h.record(name, name, { cost: 1 }); h.record(name, name, { cost: 3 }); }
  assert.equal(({}).cost, undefined);
  assert.equal(Object.cost, undefined);
  assert.deepEqual(h.summary(7).map(r => [r.project, r.cost]), [['constructor', 2]]);
  fs.mkdirSync(path.join(dir, 'studio'));
  const file = path.join(dir, 'studio', 'TEST-FINDINGS.md'), turkish = Buffer.from('## [ ] K\xfc\xe7\xfck\n', 'latin1');
  fs.writeFileSync(file, turkish);
  assert.equal(setStatus(dir, 0, readFindings(dir)[0].title, 'fixed'), false);
  assert.deepEqual(fs.readFileSync(file), turkish);
  const run = () => testsOf('Bash', { command: 'npm test' }, { stdout: '# pass 2\n# fail 1' });
  assert.deepEqual(run(), { pass: 2, fail: 1 });
  process.env.STUDIO_OFFICE_DETAIL = '0';
  assert.equal(run(), undefined);
});
