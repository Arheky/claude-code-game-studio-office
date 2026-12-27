import { todoOf } from '../hooks/detail.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createState, apply, snapshot, trackTerm, STALE_MS } from './state.mjs';

const ev = (ev, extra = {}) => ({ t: 1000, sid: 's1', ev, ...extra });

test('subagent lifecycle lights up the right desk and releases it', () => {
  const s = createState();
  apply(s, ev('SubagentStart', { agent: 'qa-lead', aid: 'a1' }));
  apply(s, ev('PreToolUse', { agent: 'qa-lead', aid: 'a1', tool: 'Bash' }));
  assert.equal(snapshot(s, 1000).agents['qa-lead'].label, 'Komut çalıştırıyor');
  apply(s, ev('SubagentStop', { agent: 'qa-lead', aid: 'a1' }));
  const a = snapshot(s, 1000).agents['qa-lead'];
  assert.equal(a.mode, 'idle');
  assert.equal(a.doneAt, 1000);
});

test('waiting beats working when two sessions share a role', () => {
  const s = createState();
  apply(s, ev('PreToolUse', { tool: 'Read' }));
  apply(s, { ...ev('PermissionRequest'), sid: 's2' });
  const a = snapshot(s, 1000).agents.main;
  assert.equal(a.mode, 'waiting');
  assert.equal(a.count, 2);
});

test('unknown agents use a guest desk, stale and ended sessions disappear', () => {
  const s = createState();
  apply(s, ev('SubagentStart', { agent: 'general-purpose', aid: 'x' }));
  assert.equal(snapshot(s, 1000).agents.helper.mode, 'working');
  assert.equal(snapshot(s, 1000 + STALE_MS + 1).agents.helper.mode, 'idle');
  apply(s, ev('PreToolUse', { tool: 'Edit' }));
  apply(s, ev('SessionEnd'));
  assert.deepEqual(snapshot(s, 1000).sessions, []);
});

test('a stray SubagentStop does not mark the director as finished', () => {
  const s = createState();
  apply(s, ev('PreToolUse', { tool: 'Edit' }));
  apply(s, ev('SubagentStop', { aid: 'ghost' }));
  assert.equal(snapshot(s, 1000).agents.main.mode, 'working');
  apply(s, null);
  apply(s, { ev: 5 });
});

test('hook prints nothing, exits 0 and never stores prompts, inputs or paths', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'office-'));
  const hook = fileURLToPath(new URL('../hooks/log.mjs', import.meta.url));
  const run = input => spawnSync(process.execPath, [hook], { input, env: { ...process.env, STUDIO_OFFICE_DIR: dir }, encoding: 'utf8' });
  const r = run(JSON.stringify({ hook_event_name: 'PreToolUse', session_id: 'abcdefgh123', cwd: path.join(dir, 'MyGame'), tool_name: 'Bash', tool_input: { command: 'SECRET' }, prompt: 'SECRET2' }));
  const bad = run('not json');
  assert.deepEqual([r.status, r.stdout, r.stderr, bad.status, bad.stdout], [0, '', '', 0, '']);
  const text = fs.readFileSync(path.join(dir, 'events.jsonl'), 'utf8');
  assert.match(text, /"project":"MyGame"/);
  assert.doesNotMatch(text, /SECRET|office-/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('each desk keeps its recent steps and counts what it handed over', () => {
  const s = createState();
  const at = (ev, t, extra) => apply(s, { ev, t, sid: 's', aid: 'a1', agent: 'qa-lead', ...extra });
  at('SubagentStart', 1000);
  for (const [i, tool] of ['Read', 'Edit', 'Bash', 'Grep', 'Read', 'Edit'].entries()) at('PreToolUse', 30000 * (i + 1), { tool });
  at('SubagentStop', 300000);
  const a = snapshot(s, 300000).agents['qa-lead'];
  assert.equal(a.finished, 1);
  assert.equal(a.recent.length, 8);
  assert.equal(a.recent[0].text, 'Görevini teslim etti');
  assert.deepEqual(snapshot(s, 300000).agents.producer.recent, []);
});

test('a step keeps its detail, and a hand-off shows on the desk that received it', () => {
  const s = createState();
  apply(s, { ev: 'PreToolUse', t: 1000, sid: 's', tool: 'Agent', detail: 'Check the save format', to: 'qa-lead' });
  const agents = snapshot(s, 1000).agents;
  assert.equal(agents['qa-lead'].task, 'Check the save format');
  assert.equal(agents['qa-lead'].recent[0].text, 'Görev aldı');
  assert.equal(agents.main.recent[0].detail, 'Check the save format');
});

test('the hook records names and descriptions, never commands, queries, paths or secrets', async () => {
  const { detailOf, scrub } = await import('../hooks/detail.mjs');
  assert.equal(detailOf('Edit', { file_path: 'C:\\Users\\someone\\game\\src\\player.ts', new_string: 'x' }), 'player.ts');
  assert.equal(detailOf('Bash', { command: 'curl -H x', description: 'Run unit tests that pass' }), 'Run unit tests that pass');
  assert.equal(detailOf('Bash', { command: 'rm -rf build' }), '');
  assert.equal(detailOf('Grep', { pattern: 'hunter2', path: '/srv/app/config' }), 'config');
  assert.equal(detailOf('WebSearch', { query: 'someone private' }), '');
  assert.equal(detailOf('WebFetch', { url: 'https://example.com/a?x=abc' }), 'example.com');
  assert.equal(scrub('Check https://example.com/docs/page'), 'Check example.com');
  for (const bad of ['DB_PASSWORD=hunter2xx', 'client_secret=hunter2xx', 'access_token: abc123def', '"password": "hunter2xx"',
    'Login using şifre: gizli123 now', 'pwd=hunter2', 'password is hunter2xx', 'Authorization: Bearer abc.def.ghi',
    'redis://:hunter2@localhost:6379', 'postgres://admin:hunter2@localhost', 'use AKIA' + 'IOSFODNN7EXAMPLE', 'card 4111 1111 1111 1111',
    'call 0555 123 45 67', 'mail me@example.com', 'key sk-ant-abc', 'open C:\\Users\\Some User\\file.txt'])
    assert.equal(scrub(bad), '', bad);
  const started = Date.now();
  scrub('a'.repeat(200000)); scrub('/'.repeat(200000));
  assert.ok(Date.now() - started < 500);
});

test('a question stays open while another agent keeps working in the same tab', () => {
  const tab = {};
  const run = (ev, extra) => trackTerm(tab, { ev, ...extra });
  assert.equal(run('SessionStart'), 'idle');
  run('PreToolUse', { tool: 'Bash' });
  assert.equal(run('PermissionRequest', { tool: 'Bash' }), 'waiting');
  assert.equal(run('Notification', { note: 'permission_prompt' }), 'waiting');
  assert.equal(run('PreToolUse', { aid: 'a1', tool: 'Read' }), 'waiting');
  assert.equal(run('PostToolUse', { aid: 'a1', tool: 'Read' }), 'waiting');
  assert.equal(run('PostToolUse', { tool: 'Read' }), 'waiting'); // a parallel tool of the asker
  assert.equal(run('PostToolUse', { tool: 'Bash' }), 'working');
  assert.equal(run('SessionEnd'), 'idle');
  assert.equal(tab.claude, false);
});

test('the task list follows the task tools and clears when finished', () => {
  const state = createState(), ev = (ev, extra) => apply(state, { t: 1000, ev, sid: 's1', ...extra });
  ev('PostToolUse', { todo: { id: '1', text: 'first', status: 'pending' } });
  ev('PostToolUse', { todo: { id: '2', text: 'second', status: 'pending' } });
  ev('PostToolUse', { todo: { id: '1', status: 'completed' } });
  assert.deepEqual(snapshot(state, 1000).todos, { done: 1, total: 2, items: [{ text: 'first', status: 'completed' }, { text: 'second', status: 'pending' }] });
  ev('UserPromptSubmit');
  assert.equal(snapshot(state, 1000).todos.total, 2, 'an unfinished list stays');
  ev('PostToolUse', { todo: { id: '2', status: 'deleted' } });
  ev('UserPromptSubmit');
  assert.equal(snapshot(state, 1000).todos, null);
});

test('task titles are scrubbed before they are logged', () => {
  assert.equal(todoOf('TaskCreate', { subject: 'set password=abc' }, { task: { id: '1' } }).text, '•••');
  assert.equal(todoOf('TaskCreate', { subject: 'Draw the map' }, { task: { id: '1' } }).text, 'Draw the map');
  assert.equal(todoOf('TodoWrite', { todos: [{ content: 'a', status: 'in_progress' }] }).all[0].status, 'in_progress');
});

test('the end of one agent turn leaves another agent question open', () => {
  const tab = {};
  trackTerm(tab, { ev: 'PermissionRequest', aid: 'sub', tool: 'Bash' });
  assert.equal(trackTerm(tab, { ev: 'Stop' }), 'waiting');
  assert.equal(trackTerm(tab, { ev: 'SubagentStop', aid: 'sub' }), '');
  assert.equal(trackTerm(tab, { ev: 'Stop' }), 'idle');
});
