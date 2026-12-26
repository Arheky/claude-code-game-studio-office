import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseState, parseBacklog, gateStatus, readBoard, readRecord } from './board.mjs';

const repo = fileURLToPath(new URL('..', import.meta.url));
const template = rel => fs.readFileSync(path.join(repo, 'studyo', rel), 'utf8');

for (const [name, rel] of [['Turkish', 'skills/yeni-oyun/sablonlar/STATE.md'], ['English', 'en/skills/new-game/templates/STATE.md']]) {
  test(`the untouched ${name} template yields a stage and no placeholder text`, () => {
    const b = parseState(template(rel));
    assert.equal(b.stage, 0);
    assert.equal(b.gates[0].status, 'waiting');
    assert.deepEqual([b.game, b.summary, b.goal, b.budget, b.next], ['', '', '', '', '']);
    assert.deepEqual([b.facts, b.decisions, b.active, b.risks, b.releases, b.spending], [[], [], [], [], [], []]);
  });
}

test('a filled state file is read section by section', () => {
  const b = parseState(`## Project
- **Game:** Star Garden (working title, was Moon Yard). Notes follow.
- **Platforms:** Android
## Stage
- **Current stage:** 2 Vertical slice
| Stage | Gate status | Approval date | Note |
|---|---|---|---|
| 0 Quick draft | Approved | 2026-01-02 | |
| 1 Pre-production | Conditionally approved | 2026-02-03 | fix saves |
## Decisions needed from the user
- **Music:** calm or lively
- [x] already decided
## Open risks
| Risk | Likelihood | Impact | Countermeasure | Owner |
|---|---|---|---|---|
| Frame drops | High | Medium | measure | engine |
## Last session summary
- **Next step:** tune level 3`);
  assert.equal(b.game, 'Star Garden');
  assert.equal(b.stage, 2);
  assert.deepEqual(b.gates.slice(0, 3).map(g => g.status), ['approved', 'waiting', '']);
  assert.deepEqual(b.decisions, ['Music: calm or lively']);
  assert.deepEqual(b.risks, [{ text: 'Frame drops', level: 'High / Medium', plan: 'measure' }]);
  assert.equal(b.next, 'tune level 3');
});

test('gate words in both languages', () => {
  assert.deepEqual(['Onaylandı', 'Geçildi (stüdyo öncesi)', 'Koşullu onay', 'Reddedildi', 'Not approved', 'Sürüyor', 'Not passed', 'Do not pass', 'Henüz onaylanmadı', 'Not yet approved'].map(gateStatus), ['approved', 'approved', 'waiting', 'rejected', 'rejected', '', 'rejected', 'rejected', 'rejected', 'rejected']);
});

test('dated records and nested lines are not pending decisions', () => {
  const b = parseState(`## Kullanıcıdan beklenen kararlar
- **Karar (2026-01-02):** yapıldı
- **Tur 2 (2026-01-03):** menü yapıldı
- ✅ kapandı
- Hedef yaş (12+ / 13+)
  - alt ayrıntı
- **Yarın cevap bekleyen (2026-01-04):** renk`);
  assert.deepEqual(b.decisions, ['Hedef yaş (12+ / 13+)', 'Yarın cevap bekleyen (2026-01-04): renk']);
});

test('a hostile file cannot stall the server', () => {
  const from = Date.now(), big = s => s.repeat(Math.ceil(390_000 / s.length));
  for (const text of [big('['), big('[]('), big('<!--'), `## ${big(' ')}x`, `## Open risks\n|${big(' ')}`, `## Active work\n- ${big('[')}`]) { parseState(text); parseBacklog(text); }
  assert.ok(Date.now() - from < 2000, `${Date.now() - from} ms`);
});

test('invisible characters are dropped', () => {
  assert.deepEqual(parseState('## Decisions needed from the user\n- a\u{E0041}\u200bb').decisions, ['ab']);
});

test('the backlog counts open items only', () => {
  assert.deepEqual(parseBacklog('- [ ] one\n- [x] two\n- ~~three~~\n2. four\n  - nested'), { count: 2, top: ['one', 'four'] });
});

test('gate reports and decisions are listed newest first and read by listed name only', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'board-'));
  try {
    const studio = path.join(root, 'game', 'studio');
    for (const d of ['gates', 'decisions']) fs.mkdirSync(path.join(studio, d), { recursive: true });
    fs.writeFileSync(path.join(studio, 'STATE.md'), '## Stage');
    fs.writeFileSync(path.join(studio, 'gates', 'stage-1-2026-02-03.md'), '# Gate 1\nPass');
    fs.writeFileSync(path.join(studio, 'decisions', '002-b.md'), 'no title');
    fs.writeFileSync(path.join(studio, 'decisions', '010-a.md'), '# Ten');
    const b = readBoard(root, 'game').board;
    assert.deepEqual(b.gateReports, [{ name: 'stage-1-2026-02-03.md', title: 'Gate 1', date: '2026-02-03' }]);
    assert.deepEqual(b.records.map(r => r.title), ['Ten', '002-b']);
    assert.equal(readRecord(root, 'game', 'gates', 'stage-1-2026-02-03.md').text, '# Gate 1\nPass');
    for (const [kind, name] of [['gates', '../STATE.md'], ['..', 'STATE.md'], ['decisions', 'nope.md']]) assert.equal(readRecord(root, 'game', kind, name), null);
    assert.equal(readRecord(root, '..', 'gates', 'stage-1-2026-02-03.md'), null);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('only listed projects can be read', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'board-'));
  try {
    fs.mkdirSync(path.join(root, 'game', 'studio'), { recursive: true });
    fs.writeFileSync(path.join(root, 'game', 'studio', 'STATE.md'), '## Stage\n- **Current stage:** 1');
    for (const id of ['game', '../..', 'nope']) assert.equal(readBoard(root, id).board.id, 'game');
    fs.rmSync(path.join(root, 'game'), { recursive: true });
    assert.equal(readBoard(root, 'game').board, null);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
