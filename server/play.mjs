// "Play": how each project's game is started. The command is kept in the office's own folder, never in the project,
// so a project that was downloaded cannot bring its own command along.
import fs from 'node:fs';
import path from 'node:path';

const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const OPEN = { win32: 'start index.html', darwin: 'open index.html' };

// an offer for the first time, made from what the folder holds; nothing runs until the user says so
export function suggest(dir, platform = process.platform) {
  const has = name => fs.existsSync(path.join(dir, name));
  const scripts = readJson(path.join(dir, 'package.json'))?.scripts ?? {};
  const script = ['dev', 'start', 'play', 'serve'].find(s => typeof scripts[s] === 'string');
  if (script) return `npm run ${script}`;
  if (has('project.godot')) return 'godot --path .';
  if (has('index.html')) return OPEN[platform] ?? 'xdg-open index.html';
  return '';
}

// what "npm run x" would really do, so the user can see it and a change since the last yes is noticed
export function scriptOf(dir, command) {
  const name = String(command).match(/^(?:npm|pnpm|yarn|bun) run ([^\s;&|]+)/)?.[1];
  if (!name) return '';
  const scripts = readJson(path.join(dir, 'package.json'))?.scripts ?? {};
  return [`pre${name}`, name, `post${name}`].filter(n => Object.hasOwn(scripts, n)).map(n => String(scripts[n])).join(' ; ');
}

export function cleanCommand(text) {
  const line = String(text ?? '').trim();
  return line && line.length <= 200 && !/[\u0000-\u001f\u007f-\u009f\u2028\u2029\p{Cf}]/u.test(line) ? line : '';
}

export function createPlay(file) {
  const all = () => readJson(file) ?? {};
  const entry = id => (Object.hasOwn(all(), id) ? all()[id] : null);
  return {
    get: id => cleanCommand(entry(id)?.command),
    // true when the script behind the command is no longer the one the user said yes to
    changed: (id, dir) => Boolean(entry(id)) && scriptOf(dir, entry(id).command) !== entry(id).script,
    set(id, command, script = '') { fs.writeFileSync(file, JSON.stringify({ ...all(), [id]: { command, script } }, null, 1), { mode: 0o600 }); },
  };
}
