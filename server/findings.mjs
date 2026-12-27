// Test findings: what a session (or the user) found while trying the game, kept in the project so it
// survives the conversation. studio/TEST-FINDINGS.md, one "## [ ] title" block per finding.
import fs from 'node:fs';
import path from 'node:path';
import { tidy } from './ideas.mjs';

const MAX_FILE = 400_000, HEAD = /^## \[( |x|X|-)\] (.*)$/;
const KEYS = { did: /^(yaptım|did)$/i, expected: /^(beklenen|expected)$/i, saw: /^(gördüğüm|saw)$/i, before: /^(önce|before)$/i, after: /^(sonra|after)$/i };
const STATUS = { ' ': 'open', x: 'fixed', X: 'fixed', '-': 'later' };
const MARK = { open: ' ', fixed: 'x', later: '-' };

export function parseFindings(markdown) {
  const out = [];
  let item = null;
  for (const raw of String(markdown).split(/\r?\n/)) {
    const line = raw.slice(0, 2000);
    const head = line.match(HEAD);
    if (head) { item = { index: out.length, status: STATUS[head[1]], title: head[2].trim().slice(0, 300) }; out.push(item); continue; }
    if (line.startsWith('## ')) { item = null; continue; }
    const field = item && line.match(/^- ([\p{L}]{2,12}):(.*)$/u);
    const key = field && Object.keys(KEYS).find(k => KEYS[k].test(field[1]));
    if (key) item[key] = field[2].trim().slice(0, 600);
  }
  return out;
}

const stat = file => { try { return fs.lstatSync(file); } catch { return null; } };
const fileOf = dir => {
  const folder = path.join(dir, 'studio'), file = path.join(folder, 'TEST-FINDINGS.md');
  return stat(folder)?.isSymbolicLink() || stat(file)?.isSymbolicLink() ? null : { folder, file };
};
const text = dir => { const at = fileOf(dir); return at && stat(at.file)?.size <= MAX_FILE ? fs.readFileSync(at.file, 'utf8') : ''; };

export const readFindings = dir => parseFindings(text(dir));

export function addFinding(dir, title, note, { heading, saw }) {
  const name = tidy(title), at = fileOf(dir);
  if (!name || !at || stat(at.file)?.size > MAX_FILE) return false;
  fs.mkdirSync(at.folder, { recursive: true });
  const old = stat(at.file) ? fs.readFileSync(at.file, 'utf8') : '';
  const nl = old.includes('\r\n') ? '\r\n' : '\n';
  const start = !old ? `# ${heading}${nl}` : old.endsWith('\n') ? '' : nl;
  fs.appendFileSync(at.file, `${start}${nl}## [ ] ${name}${nl}${tidy(note) ? `- ${saw}: ${tidy(note)}${nl}` : ''}`);
  return true;
}

// Only the mark of one heading changes; the title must still be the one the page showed.
export function setStatus(dir, index, title, status) {
  const at = fileOf(dir), old = text(dir);
  if (!at || !old || old.includes('\uFFFD') || !Object.hasOwn(MARK, status)) return false;
  let seen = -1, done = false;
  const next = old.split('\n').map(line => {
    const head = line.replace(/\r$/, '').match(HEAD);
    if (!head || ++seen !== index || head[2].trim().slice(0, 300) !== title) return line;
    done = true;
    return line.replace(/^## \[.\]/, `## [${MARK[status]}]`);
  });
  if (done) fs.writeFileSync(at.file, next.join('\n'));
  return done;
}

// Pictures only, only from studio/findings, never through a link.
export function findingImage(dir, name) {
  const m = String(name).match(/^findings\/([\p{L}\p{N}_][\p{L}\p{N}_.-]{0,80}\.(?:png|jpg|jpeg))$/u);
  if (!m) return null;
  const folder = path.join(dir, 'studio', 'findings'), file = path.join(folder, m[1]);
  return !stat(path.join(dir, 'studio'))?.isSymbolicLink() && stat(folder)?.isDirectory() && stat(file)?.isFile() ? file : null;
}
