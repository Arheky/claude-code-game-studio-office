import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { newFolder, listProjects, describeProjects, shellCommand, parentOnly } from './term.mjs';

test('a new game folder cannot leave the studio root', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'office-term-'));
  for (const bad of ['..', '../x', 'a/b', 'a\\b', '.gizli', 'x:y', '']) assert.throws(() => newFolder(root, bad), bad);
  assert.equal(newFolder(root, 'Yeni Oyun 2').dir, path.join(root, 'Yeni Oyun 2'));
  assert.throws(() => newFolder(root, 'Yeni Oyun 2'));
  assert.deepEqual(listProjects(root).map(p => p.id), ['.']);
});

test('only the parent session is removed from the environment', () => {
  assert.deepEqual(['CLAUDECODE', 'CLAUDE_CODE_SESSION_ID', 'CLAUDE_CODE_DISABLE_FILE_MENTIONS', 'CLAUDE_CODE_USE_BEDROCK', 'PATH'].map(parentOnly), [true, true, false, false, false]);
});

test('typographic quotes cannot end a PowerShell string', { skip: process.platform !== 'win32' }, () => {
  assert.equal(shellCommand({ claude: 'O\u2019x' })[1].at(-1), "& 'O\u2019\u2019x'");
});

test('the program path is quoted for PowerShell', { skip: process.platform !== 'win32' }, () => {
  const [, args] = shellCommand({ claude: "C:\\o'k\\claude.exe", resume: true });
  assert.equal(args.at(-1), "& 'C:\\o''k\\claude.exe' --resume");
  assert.deepEqual(shellCommand({ claude: 'x', plain: true })[1], ['-NoLogo']);
});

test('the key is written only by the server that owns the port', async () => {
  const { spawn } = await import('node:child_process');
  const http = await import('node:http');
  const { fileURLToPath } = await import('node:url');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'office-port-'));
  const script = fileURLToPath(new URL('./server.mjs', import.meta.url));
  const run = port => spawn(process.execPath, [script], { env: { ...process.env, STUDIO_OFFICE_DIR: dir, STUDIO_OFFICE_PORT: String(port) } });
  const taken = http.createServer().listen(4593, '127.0.0.1');
  await new Promise(r => taken.once('listening', r));
  await new Promise(r => run(4593).on('exit', r));
  taken.close();
  assert.equal(fs.existsSync(path.join(dir, 'office-key')), false);
  const server = run(4594);
  try {
    await new Promise(r => server.stdout.once('data', r));
    const key = fs.readFileSync(path.join(dir, 'office-key'), 'utf8');
    const status = p => new Promise(r => http.get(`http://127.0.0.1:4594${p}`, res => { r(res.statusCode); res.destroy(); }));
    assert.equal(await status('/events'), 403);
    assert.equal(await status(`/events?key=${key}`), 200);
    for (const bad of ['//', '/%00', '/%']) assert.ok(await status(bad) >= 400, bad);
    assert.equal(await status('/health'), 200);
  } finally { server.kill(); }
});

test('project cards read the stage from the state file, and continue is its own flag', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'office-cards-'));
  fs.mkdirSync(path.join(root, 'oyun', 'studio'), { recursive: true });
  fs.writeFileSync(path.join(root, 'oyun', 'studio', 'STATE.md'), '# oyun\n\n- **Güncel aşama:** 2 Dikey kesit\n');
  const card = describeProjects(root).find(p => p.id === 'oyun');
  assert.equal(card.stage, '2 Dikey kesit');
  assert.ok(card.updated > 0);
  assert.equal('dir' in card, false); // full paths stay on the server
  if (process.platform === 'win32') assert.equal(shellCommand({ claude: 'x', resume: 'continue' })[1].at(-1), "& 'x' --continue");
});
