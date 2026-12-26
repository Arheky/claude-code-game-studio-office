import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseRules, parseReport, verdict, checklist } from './checklist.mjs';

const rules = rel => parseRules(fs.readFileSync(new URL(`../studyo/${rel}`, import.meta.url), 'utf8'));

test('both rule files give seven stages with the same files to deliver', () => {
  const tr = rules('skills/asama-kapisi/asamalar.md'), en = rules('en/skills/stage-gate/stages.md');
  for (const set of [tr, en]) assert.equal(set.length, 7);
  assert.deepEqual(tr.map(s => s.files), en.map(s => s.files));
  assert.deepEqual(tr.map(s => s.criteria.length), en.map(s => s.criteria.length));
  assert.ok(en[1].files.includes('docs/01-gdd.md') && en[1].criteria.length > 5);
});

test('a gate report table is read, whatever else it holds', () => {
  assert.deepEqual(parseReport('| Spending | Amount |\n|---|---|\n| x | 1 |\n\ntext\n| Criterion | Status | Evidence |\n|---|---|---|\n| Builds | **Met** | log |\n| Saves | Not met | |'),
    [{ text: 'Builds', status: 'met', proof: 'log' }, { text: 'Saves', status: 'unmet', proof: '' }]);
  assert.deepEqual(['Geçti', 'Karşılanmadı', 'Kısmen karşılandı', '?', 'Not yet met', 'Unmet', 'Karşılanmıyor', 'Henüz tamam değil'].map(verdict), ['met', 'unmet', 'partly', '', 'unmet', 'unmet', 'unmet', 'partly']);
});

test('files are checked and the report of this stage is used', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  try {
    fs.mkdirSync(path.join(dir, 'docs'));
    fs.writeFileSync(path.join(dir, 'docs', '01-gdd.md'), 'x'.repeat(300));
    fs.writeFileSync(path.join(dir, 'docs', '02-tdd.md'), 'todo');
    const before = checklist(dir, 1, []);
    assert.equal(before.report, null);
    assert.deepEqual(before.files.filter(f => f.there).map(f => f.name), ['docs/01-gdd.md']);
    assert.ok(before.criteria.every(c => c.status === ''));
    fs.mkdirSync(path.join(dir, 'studio', 'gates'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'studio', 'gates', 'stage-1-2026-01-02.md'), '| Ölçüt | Durum |\n|---|---|\n| Derleniyor | Karşılandı |');
    assert.deepEqual(checklist(dir, 1, [{ name: 'stage-10.md' }, { name: 'stage-1-2026-01-02.md' }]).criteria.map(c => c.status), ['met']);
    assert.equal(checklist(dir, 9, []), null);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
