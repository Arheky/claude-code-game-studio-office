// Status line for sessions the office starts (passed with --settings, the user's settings stay untouched).
// Saves the numbers for the office, then prints whatever the user's own status line prints.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readUsage, userStatusLine } from './usage.mjs';

let text = '';
for await (const chunk of process.stdin) text += chunk;
let input = {};
try { input = JSON.parse(text); } catch {}

const dir = process.env.STUDIO_OFFICE_DIR, term = process.env.STUDIO_OFFICE_TERM;
if (dir && /^[a-z0-9]+$/.test(term || '')) {
  try {
    const file = path.join(dir, 'usage', `${term}.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(`${file}.tmp`, JSON.stringify({ ...readUsage(input), at: Date.now() }));
    fs.renameSync(`${file}.tmp`, file);
  } catch {}
}

const own = userStatusLine(input.workspace?.project_dir || input.cwd);
// never run ourselves again, should the settings ever point here
if (own && !own.command.replaceAll('\\', '/').includes(fileURLToPath(import.meta.url).replaceAll('\\', '/'))) {
  // the same shell Claude Code would have used: Git Bash on Windows when it is there, else PowerShell
  const bash = process.platform === 'win32'
    ? [process.env.CLAUDE_CODE_GIT_BASH_PATH, ...[process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs')].map(d => d && path.join(d, 'Git', 'bin', 'bash.exe'))].find(f => f && fs.existsSync(f))
    : '/bin/sh';
  const run = bash ? [bash, ['-c', own.command]] : [path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-Command', own.command]];
  const out = spawnSync(run[0], run[1], { input: text, encoding: 'utf8', timeout: 5000, windowsHide: true });
  if (out.status === 0) process.stdout.write(out.stdout);
}
