// The idea box: a thought is written into the project's backlog without touching the running session.
// Append only, so nothing a session (or the user) wrote in that file can be overwritten.
import fs from 'node:fs';
import path from 'node:path';

export const HEADING = /^##\s+(fikir kutusu|idea box)\s*$/i;
const MAX = 300, MAX_FILE = 400_000;

// one plain line: it must not be able to open a heading, a comment or a second item
export const tidy = text => String(text ?? '').replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').replace(/<!--|-->/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX);

export function parseIdeas(markdown) {
  const ideas = [];
  let inside = false;
  for (const line of String(markdown).split(/\r?\n/)) {
    if (line.startsWith('## ')) { inside = HEADING.test(line.slice(0, 80)); continue; }
    const m = inside && line.slice(0, 2000).match(/^[-*] \[ \] (.*)$/);
    if (m) ideas.push(m[1].trim());
  }
  return ideas.reverse().slice(0, 30);
}

const stat = file => { try { return fs.lstatSync(file); } catch { return null; } };

// a link could lead the write out of the project
function backlog(dir) {
  const folder = path.join(dir, 'studio'), file = path.join(folder, 'BACKLOG.md');
  if (stat(folder)?.isSymbolicLink() || stat(file)?.isSymbolicLink()) return null;
  return { folder, file };
}

export function readIdeas(dir) {
  const at = backlog(dir);
  if (!at || !(stat(at.file)?.size <= MAX_FILE)) return [];
  return parseIdeas(fs.readFileSync(at.file, 'utf8'));
}

export function addIdea(dir, text, { heading, date }) {
  const idea = tidy(text), at = backlog(dir);
  if (!idea || !at || stat(at.file)?.size > MAX_FILE) return false;
  fs.mkdirSync(at.folder, { recursive: true });
  const old = stat(at.file) ? fs.readFileSync(at.file, 'utf8') : '';
  const nl = old.includes('\r\n') ? '\r\n' : '\n';
  const last = old.split(/\r?\n/).filter(l => l.startsWith('## ')).at(-1);
  const start = !old || old.endsWith('\n') ? '' : nl;
  const head = last && HEADING.test(last) ? '' : `${old ? nl : ''}## ${heading}${nl}${nl}`;
  fs.appendFileSync(at.file, `${start}${head}- [ ] ${idea} (${date})${nl}`);
  return true;
}
