import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addIdea, readIdeas, tidy } from './ideas.mjs';
import { parseBacklog } from './board.mjs';

const at = { heading: 'Idea box', date: '2026-01-02' };
const project = () => fs.mkdtempSync(path.join(os.tmpdir(), 'idea-'));

test('an idea is added without changing anything already written', () => {
  const dir = project(), file = path.join(dir, 'studio', 'BACKLOG.md');
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, '# Backlog\r\n\r\n## Work\r\n- [ ] ship it');
  assert.ok(addIdea(dir, 'a reward chest', at));
  assert.ok(addIdea(dir, 'daily quest', at));
  const text = fs.readFileSync(file, 'utf8');
  assert.ok(text.startsWith('# Backlog\r\n\r\n## Work\r\n- [ ] ship it\r\n'));
  assert.equal(text.match(/## Idea box/g).length, 1);
  assert.deepEqual(readIdeas(dir), ['daily quest (2026-01-02)', 'a reward chest (2026-01-02)']);
  assert.deepEqual(parseBacklog(text).top, ['ship it']); // ideas are not accepted work yet
  fs.rmSync(dir, { recursive: true });
});

test('a project without a backlog gets one, and empty text is refused', () => {
  const dir = project();
  assert.equal(addIdea(dir, '  \n ', at), false);
  assert.ok(!fs.existsSync(path.join(dir, 'studio')));
  assert.ok(addIdea(dir, 'first', at));
  assert.deepEqual(readIdeas(dir), ['first (2026-01-02)']);
  fs.rmSync(dir, { recursive: true });
});

test('an idea stays one plain line', () => {
  assert.equal(tidy('one\n## two <!-- three'), 'one ## two three');
  assert.equal(tidy('x'.repeat(500)).length, 300);
});
