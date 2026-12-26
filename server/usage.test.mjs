import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readUsage, userStatusLine } from '../hooks/usage.mjs';
import { createTerminals } from './term.mjs';

const script = fileURLToPath(new URL('../hooks/statusline.mjs', import.meta.url));
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "office use'r-"));
const sample = { context_window: { used_percentage: 41.6 }, rate_limits: { five_hour: { used_percentage: 23.5, resets_at: 2000000000 } } };
const settings = (dir, command) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ statusLine: { type: 'command', command, padding: 2 } })); };

test('only the numbers are kept, and missing ones stay empty', () => {
  assert.deepEqual(readUsage(sample), { context: 42, five: { used: 24, resets: 2000000000000 }, seven: null });
  assert.deepEqual(readUsage({ context_window: { used_percentage: null } }), { context: null, five: null, seven: null });
});

test('the status line saves the numbers and still shows the user\'s own line', () => {
  const home = temp(), office = temp(), project = temp();
  try {
    settings(home, 'echo mine');
    const run = (input, term = 't1abc') => spawnSync(process.execPath, [script], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: home, STUDIO_OFFICE_DIR: office, STUDIO_OFFICE_TERM: term } });
    assert.equal(run(sample).stdout.trim(), 'mine');
    assert.equal(JSON.parse(fs.readFileSync(path.join(office, 'usage', 't1abc.json'))).context, 42);
    settings(path.join(project, '.claude'), 'echo theirs');
    assert.equal(run({ ...sample, workspace: { project_dir: project } }).stdout.trim(), 'theirs');
    assert.equal(userStatusLine(project, { CLAUDE_CONFIG_DIR: home }).padding, 2);
    run(sample, '../escape');
    assert.deepEqual(fs.readdirSync(path.join(office, 'usage')), ['t1abc.json']);
  } finally { for (const d of [home, office, project]) fs.rmSync(d, { recursive: true, force: true }); }
});

// A stand-in for Claude Code, run through the real shell and pseudo-terminal of this system.
test('a session gets the status line settings and its numbers reach the list', { timeout: 30000 }, async () => {
  const root = temp(), office = temp(), bin = temp();
  const fake = path.join(bin, 'fake.mjs');
  fs.writeFileSync(fake, `import fs from 'node:fs'; import path from 'node:path';
const file = process.argv[process.argv.indexOf('--settings') + 1];
const line = JSON.parse(fs.readFileSync(file, 'utf8')).statusLine.command;
const { spawnSync } = await import('node:child_process');
spawnSync(line, { shell: true, input: ${JSON.stringify(JSON.stringify(sample))}, env: process.env });
console.log('fake ran');`);
  const win = process.platform === 'win32';
  const claude = path.join(bin, win ? 'claude.cmd' : 'claude');
  fs.writeFileSync(claude, win ? `@"${process.execPath}" "${fake}" %*\r\n` : `#!/bin/sh\nexec "${process.execPath}" "${fake}" "$@"\n`, { mode: 0o755 });
  let output = '';
  const terms = createTerminals({ root, office, claude, onData: (id, d) => { output += d; }, onChange: () => {} });
  try {
    const { id } = terms.open({ projectId: '.' });
    for (let i = 0; i < 200 && !terms.list()[0].usage; i++) { await new Promise(r => setTimeout(r, 100)); terms.readUsage(); }
    assert.equal(terms.list()[0].usage?.context, 42, output);
    terms.close(id);
  } finally {
    terms.closeAll();
    await new Promise(r => setTimeout(r, 500));
    for (const d of [root, office, bin]) fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 });
  }
});
