// Adds (or with --remove, removes) the office logging hooks in the user settings. Backs the file up first.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const settings = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'settings.json');
const script = fileURLToPath(new URL('../hooks/log.mjs', import.meta.url)).replaceAll('\\', '/');
const EVENTS = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'PermissionRequest',
  'Notification', 'SubagentStart', 'SubagentStop', 'Stop', 'SessionEnd'];

fs.mkdirSync(path.dirname(settings), { recursive: true });
if (!fs.existsSync(settings)) fs.writeFileSync(settings, '{}\n'); // a fresh Claude Code has none yet
const data = JSON.parse(fs.readFileSync(settings, 'utf8'));
const backup = `${settings}.bak-studyo-ofisi`;
if (!fs.existsSync(backup)) fs.copyFileSync(settings, backup); // keep the first, pre-office copy
data.hooks ??= {};
// by exact path, or by the usual folder names (a git clone or an unpacked ZIP) so that a moved copy is cleaned up too
const ours = h => h.args?.some(a => String(a) === script || /(studyo-ofisi|claude-code-game-studio-office[^/]*)\/hooks\/(log|approve)\.mjs$/.test(String(a).replaceAll('\\', '/')));

for (const ev of EVENTS) {
  const groups = (data.hooks[ev] ?? []).map(g => ({ ...g, hooks: g.hooks.filter(h => !ours(h)) })).filter(g => g.hooks.length);
  if (!process.argv.includes('--remove'))
    groups.push({ hooks: [{ type: 'command', command: 'node', args: [script], timeout: 5, ...(ev === 'SessionEnd' ? {} : { async: true }) }] });
  if (groups.length) data.hooks[ev] = groups; else delete data.hooks[ev];
}
if (!Object.keys(data.hooks).length) delete data.hooks;
fs.writeFileSync(settings + '.tmp', JSON.stringify(data, null, 2) + '\n');
fs.renameSync(settings + '.tmp', settings);
console.log(process.argv.includes('--remove') ? 'Office hooks removed.' : 'Office hooks installed.');
