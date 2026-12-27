import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, apply, snapshot } from './state.mjs';
import { fileOf, testsOf } from '../hooks/detail.mjs';

const run = (command, stdout, failed) => testsOf('Bash', { command }, { stdout }, failed);

test('only the counts of a test run are kept', () => {
  assert.deepEqual(run('npm test', '# tests 3\n# pass 2\n# fail 1\n'), { pass: 2, fail: 1 });
  assert.deepEqual(run('cd app && npx jest', 'Test Suites: 1 failed, 1 total\nTests:       1 failed, 23 passed, 24 total\n'), { pass: 23, fail: 1 });
  assert.deepEqual(run('pytest -q', '===== 5 passed in 0.31s =====\n'), { pass: 5, fail: 0 });
  assert.deepEqual(run('cargo test', 'test result: ok. 4 passed; 0 failed;\ntest result: ok. 2 passed; 0 failed;\n'), { pass: 6, fail: 0 });
  assert.deepEqual(run('go test ./...', 'ok  pkg 0.2s'), { ok: null }, 'success without counts is not called passed');
  assert.deepEqual(testsOf('Bash', { command: 'npm test' }, 'Exit code 1', true), { ok: false });
  assert.equal(run('git status', '# pass 9'), undefined);
  assert.equal(run('grep -rn "npm test" docs', ''), undefined);
});

test('an edited file leaves its name and nothing of its path', () => {
  assert.equal(fileOf('Edit', { file_path: 'C:\\\\Users\\\\someone\\\\game\\\\player.ts' }), 'player.ts');
  assert.equal(fileOf('Read', { file_path: 'a.ts' }), undefined);
  assert.equal(fileOf('Write', { file_path: '/x/api-token.txt' }), '•••');
});

test('a finished request is summed up, the next one starts clean', () => {
  const s = createState(), ev = (t, ev, extra = {}) => apply(s, { t, sid: 'a', ev, project: 'One', ...extra });
  ev(1000, 'UserPromptSubmit');
  ev(2000, 'PreToolUse', { tool: 'Edit', agent: 'gameplay-programmer', aid: '1' });
  ev(3000, 'PostToolUse', { tool: 'Edit', agent: 'gameplay-programmer', aid: '1', file: 'a.ts' });
  ev(3500, 'PostToolUse', { tool: 'Edit', file: 'a.ts' });
  ev(4000, 'PostToolUse', { tool: 'Bash', test: { pass: 2, fail: 0 } });
  ev(5000, 'Stop');
  const [r] = snapshot(s, 6000).reports;
  assert.deepEqual([r.count, r.files, r.tests, r.ms, r.project], [1, ['a.ts'], { pass: 2, fail: 0 }, 4000, 'One']);
  assert.equal(r.who.length, 1);
  ev(7000, 'UserPromptSubmit');
  ev(8000, 'Stop');
  assert.equal(snapshot(s, 9000).reports[0].id, r.id, 'a plain answer leaves the last report as it was');
});
