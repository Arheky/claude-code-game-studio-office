// Real Claude Code sessions in pseudo-terminals, shown inside the office page.
import { L } from '../web/js/i18n.js';
import fs from 'node:fs';
import path from 'node:path';
import pty from 'node-pty';

const MAX_TERMS = 8;
const KEEP = 400_000; // characters of output kept for a page that reconnects

export function listProjects(root) {
  const out = [{ id: '.', name: path.basename(root), dir: root }];
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (e.isDirectory() && fs.existsSync(path.join(root, e.name, 'studio', 'STATE.md')))
      out.push({ id: e.name, name: e.name, dir: path.join(root, e.name) });
  }
  return out;
}

// What the start screen shows about each project.
export function describeProjects(root) {
  return listProjects(root).map(({ id, name, dir }) => {
    let stage = '', updated = 0;
    try {
      const file = path.join(dir, 'studio', 'STATE.md');
      updated = fs.statSync(file).mtimeMs;
      stage = fs.readFileSync(file, 'utf8').match(/(?:G(?:ü|u)ncel a(?:ş|s)ama|Current stage):\**[ \t]*([^\r\n]+)/i)?.[1].trim().slice(0, 60) ?? '';
    } catch {}
    return { id, name, stage, updated };
  });
}

export function newFolder(root, name) {
  const clean = String(name).trim();
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]{0,39}$/u.test(clean)) throw new Error(L('Klasör adında yalnız harf, rakam, boşluk, tire ve alt çizgi olabilir.', 'A folder name may only hold letters, digits, spaces, hyphens and underscores.'));
  const dir = path.join(root, clean);
  if (fs.existsSync(dir)) throw new Error(L('Bu adda bir klasör zaten var.', 'A folder with this name already exists.'));
  fs.mkdirSync(dir);
  return { id: clean, name: clean, dir };
}

// Absolute path, so a program of the same name lying in a project folder is never picked up.
export function findProgram(name, env = process.env) {
  for (const dir of (env.PATH || env.Path || '').split(path.delimiter)) {
    if (path.isAbsolute(dir) && fs.existsSync(path.join(dir, name))) return path.join(dir, name);
  }
  return null;
}

// A normal shell that starts Claude Code; leaving Claude Code returns to the prompt, as in any terminal.
export function shellCommand({ claude, resume, plain }) {
  if (process.platform !== 'win32') return [process.env.SHELL || '/bin/sh', []];
  const shell = findProgram('pwsh.exe') || findProgram('powershell.exe');
  const flag = resume === 'continue' ? ' --continue' : resume ? ' --resume' : '';
  const run = `& '${claude.replaceAll("'", "''")}'${flag}`;
  return [shell, ['-NoLogo', ...(plain ? [] : ['-NoExit', '-Command', run])]];
}

// The environment of a parent Claude Code session must not leak into the sessions we start.
const cleanEnv = extra => ({
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDECODE|CLAUDE_CODE_|CLAUDE_PID|CLAUDE_EFFORT|NO_COLOR)/.test(k))),
  TERM: 'xterm-256color', COLORTERM: 'truecolor', ...extra,
});

export function createTerminals({ root, onData, onChange, claude = findProgram(process.platform === 'win32' ? 'claude.exe' : 'claude') }) {
  const terms = new Map();
  let seq = 0;

  const list = () => [...terms.values()].map(({ id, projectId, name, status, since, exited, claude }) => ({ id, projectId, name, status, since, exited, claude: !!claude }));

  function open({ projectId, folder, resume, plain, cols, rows }) {
    if (!claude) throw new Error(L('claude programı bulunamadı.', 'The claude program was not found.'));
    if ([...terms.values()].filter(t => !t.exited).length >= MAX_TERMS) throw new Error(L(`En fazla ${MAX_TERMS} oturum açılır.`, `At most ${MAX_TERMS} sessions can be open.`));
    const project = folder ? newFolder(root, folder) : listProjects(root).find(p => p.id === projectId);
    if (!project) throw new Error(L('Proje bulunamadı.', 'Project not found.'));
    const id = `t${++seq}${Date.now().toString(36)}`;
    const [program, args] = shellCommand({ claude, resume: resume === 'continue' ? resume : resume === true, plain: plain === true });
    const child = pty.spawn(program, args, { cwd: project.dir, cols: size(cols, 100), rows: size(rows, 30), env: cleanEnv({ STUDIO_OFFICE_TERM: id }) });
    // Two sessions of one project are told apart by a number.
    const names = new Set([...terms.values()].map(t => t.name));
    let name = project.name;
    for (let n = 2; names.has(name); n++) name = `${project.name} ${n}`;
    const term = { id, projectId: plain ? '' : project.id, name, child, status: 'idle', since: Date.now(), exited: false, buffer: '' };
    terms.set(id, term);
    child.onData(data => {
      term.buffer = (term.buffer + data).slice(-KEEP);
      onData(id, data);
    });
    child.onExit(() => { term.exited = true; term.status = 'idle'; onChange(); });
    onChange();
    return { id };
  }

  const size = (n, fallback) => Number.isInteger(n) && n > 1 && n < 1000 ? n : fallback;
  const live = id => { const t = terms.get(id); return t && !t.exited ? t : null; };

  return {
    open, list,
    buffers: () => [...terms.values()].map(t => ({ id: t.id, data: t.buffer })),
    write(id, data) { if (typeof data === 'string') live(id)?.child.write(data); },
    resize(id, cols, rows) { const t = live(id); if (t) t.child.resize(size(cols, 100), size(rows, 30)); },
    rename(id, name) {
      const t = terms.get(id), clean = String(name ?? '').trim().slice(0, 32);
      if (t && clean) { t.name = clean; onChange(); }
    },
    close(id) {
      const t = terms.get(id);
      if (!t) return;
      if (!t.exited) t.child.kill();
      terms.delete(id);
      onChange();
    },
    event(id, e, track) {
      const t = terms.get(id);
      if (!t) return;
      const was = !!t.claude, status = track(t, e);
      const moved = status && t.status !== status;
      if (moved) { t.status = status; t.since = Date.now(); }
      if (moved || was !== !!t.claude) onChange();
    },
    closeAll() { for (const t of terms.values()) if (!t.exited) t.child.kill(); },
  };
}
