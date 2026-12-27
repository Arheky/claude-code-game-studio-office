// Reads a project's own memory (studio/STATE.md and BACKLOG.md) into what the project board shows.
// Pure parsing plus two file reads; Turkish and English templates, and tolerant of hand edits.
import fs from 'node:fs';
import path from 'node:path';
import { listProjects } from './term.mjs';
import { checklist } from './checklist.mjs';
import { HEADING, parseIdeas } from './ideas.mjs';

const MAX_FILE = 400_000, MAX_ITEMS = 40, MAX_TEXT = 300;

const SECTIONS = {
  project: /^(proje|project)$/i,
  stage: /^(a[şs]ama|stage)$/i,
  active: /^(aktif i[şs]ler|active work)/i,
  risks: /^(a[çc][ıi]k riskler|open risks)/i,
  accepted: /^(kabul edilmi[şs] riskler|accepted risks)/i,
  releases: /^(yay[ıi]n kayd[ıi]|release record)/i,
  spending: /^(b[üu]t[çc]e|budget)/i,
  decisions: /^(kullan[ıi]c[ıi]dan beklenen|decisions? needed)/i,
  last: /^(son oturum|last session)/i,
};

// Project files are not trusted: lines are cut and no pattern here may backtrack, or one file could
// stall the process that also runs every terminal. Invisible format characters are dropped.
export const MAX_LINE = 2000;
export const lines = text => String(text).split(/\r?\n/).map(l => l.slice(0, MAX_LINE));
export function uncomment(text) {
  let out = '', at = 0;
  for (;;) {
    const open = text.indexOf('<!--', at);
    if (open < 0) return out + text.slice(at);
    const close = text.indexOf('-->', open + 4);
    if (close < 0) return out + text.slice(at);
    out += text.slice(at, open);
    at = close + 3;
  }
}
const clean = text => String(text ?? '').slice(0, MAX_LINE).replace(/\*\*|__|`/g, '').replace(/\[([^\[\]]*)\]\([^()]*\)/g, '$1').replace(/\p{Cf}/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
// a value still wholly in brackets is the template's own hint, not content
const value = text => { const v = clean(text); return /^\(.*\)$/.test(v) || /^[-–—]+$/.test(v) ? '' : v; };

function split(markdown) {
  const out = {};
  let key = null;
  for (const line of lines(uncomment(String(markdown)))) {
    const head = line.match(/^##\s+(\S.*)$/);
    if (head) { key = Object.keys(SECTIONS).find(k => SECTIONS[k].test(clean(head[1]))) ?? null; continue; }
    if (key) (out[key] ||= []).push(line);
  }
  return out;
}

const fields = lines => {
  const out = [];
  for (const line of lines ?? []) {
    const m = line.match(/^\s*[-*]\s+\*\*(.+?):?\*\*:?\s*(.*)$/);
    if (m) out.push([clean(m[1]).replace(/:$/, ''), value(m[2])]);
  }
  return out;
};
const field = (list, pattern) => list.find(([k]) => pattern.test(k))?.[1] ?? '';

// top level only: indented lines are the details of the item above
const bullets = lines => (lines ?? []).map(l => l.match(/^ ?(?:[-*]|\d+\.)\s+(?:\[( |x|X)\]\s*)?(.*)$/)).filter(Boolean)
  .filter(m => m[1]?.toLowerCase() !== 'x' && !/^(~~|✅)/.test(m[2])).map(m => value(m[2])).filter(Boolean).slice(0, MAX_ITEMS);

// some projects keep a dated log beside the open questions: those lines record what already happened
const RECORD = /^(karar|decision|tur|round|paket|pack)\b[^:]{0,40}\(\d{4}-\d{2}-\d{2}/i;

function tables(lines) {
  const rows = [];
  let header = true;
  for (const line of lines ?? []) {
    const t = line.trim();
    if (!t.startsWith('|')) { header = true; continue; }
    if (/^\|[\s:|-]+\|?$/.test(t)) { header = false; continue; }
    if (header) continue;
    const cells = t.replace(/^\||\|$/g, '').split('|').map(value);
    if (cells.some(Boolean)) rows.push(cells);
  }
  return rows.slice(0, MAX_ITEMS);
}

export function gateStatus(text) {
  const t = String(text).toLocaleLowerCase('tr');
  if (/redd|reject|not (yet )?(approved|passed)|do not pass|onaylanmad|onaylanmıyor|geçmedi|geçilmedi|geçemedi/.test(t)) return 'rejected';
  if (/koşullu|conditional|bekl|wait|pending|henüz|not yet/.test(t)) return 'waiting';
  if (/onayland|onaylı|approved|geçti|geçildi|passed/.test(t)) return 'approved';
  return '';
}

export function parseState(markdown) {
  const s = split(markdown);
  const project = fields(s.project), stage = fields(s.stage), last = fields(s.last), money = fields(s.spending);
  const current = field(stage, /g[üu]ncel a[şs]ama|current stage/i);
  const n = parseInt(current, 10);
  const gates = [];
  for (const row of tables(s.stage)) {
    const at = parseInt(row[0], 10);
    if (at >= 0 && at <= 6) gates[at] = { status: gateStatus(row[1]), date: row[2] ?? '', note: row[3] ?? '' };
  }
  return {
    // the name only: notes written after it stay in the file
    game: field(project, /^(oyun|game)$/i).split(/\s+[(—–]|[.;,]\s/)[0].replace(/[.;,]$/, '').slice(0, 60),
    summary: field(project, /tek c[üu]mle|one.sentence/i),
    facts: [field(project, /^(platform)/i), field(project, /motor|engine/i), field(project, /gelir|revenue/i)].filter(Boolean),
    stage: Number.isInteger(n) ? n : null,
    stageName: current,
    goal: field(stage, /hedef|goal/i),
    gates: Array.from({ length: 7 }, (_, i) => gates[i] ?? { status: '', date: '', note: '' }),
    decisions: bullets(s.decisions).filter(d => !RECORD.test(d)),
    active: bullets(s.active),
    risks: tables(s.risks).map(r => ({ text: r[0], level: [r[1], r[2]].filter(Boolean).join(' / '), plan: r[3] ?? '' })).filter(r => r.text),
    accepted: tables(s.accepted).map(r => ({ text: r[0], level: r[1] ?? '', date: r[3] ?? '' })).filter(r => r.text),
    releases: tables(s.releases).map(r => ({ date: r[0], name: r[1] ?? '', code: r[2] ?? '', track: r[4] ?? '' })).reverse(),
    spending: tables(s.spending).map(r => ({ date: r[0], what: r[1] ?? '', tool: r[2] ?? '', approved: r[3] ?? '', spent: r[4] ?? '' })),
    budget: field(money, /toplam|total/i),
    next: field(last, /s[ıi]radaki|next/i),
    done: field(last, /yap[ıi]lan|done/i),
    lastDate: field(last, /tarih|date/i),
  };
}

// open items only: ticked boxes and crossed out rows are finished work
export function parseBacklog(markdown) {
  const items = [];
  let ideas = false; // the idea box has its own list
  for (const line of lines(markdown)) {
    if (line.startsWith('## ')) ideas = HEADING.test(line);
    if (ideas) continue;
    const m = line.match(/^(?:[-*]|\d+\.)\s+(?:\[( |x|X)\]\s*)?(.*)$/);
    if (!m || m[1]?.toLowerCase() === 'x' || m[2].startsWith('~~')) continue;
    const text = value(m[2]);
    if (text) items.push(text);
  }
  return { count: items.length, top: items.slice(0, 8) };
}

// the board asks every few seconds: a file that has not changed is not read again
const cache = new Map();
function read(file) {
  try {
    const { size, mtimeMs } = fs.statSync(file);
    if (size > MAX_FILE) return '';
    const hit = cache.get(file);
    if (hit?.size === size && hit.mtimeMs === mtimeMs) return hit.text;
    const text = fs.readFileSync(file, 'utf8');
    if (cache.size > 600) cache.clear();
    cache.set(file, { size, mtimeMs, text });
    return text;
  } catch { return ''; }
}

// Gate reports and decision records, newest first.
const KINDS = ['gates', 'decisions'];
const folder = (dir, kind) => path.join(dir, 'studio', kind);

export function listRecords(dir, kind) {
  let entries;
  try { entries = fs.readdirSync(folder(dir, kind), { withFileTypes: true }); } catch { return []; }
  return entries.filter(e => e.isFile() && e.name.endsWith('.md')).map(e => {
    const file = path.join(folder(dir, kind), e.name), text = read(file);
    const title = clean(lines(text.slice(0, 4000)).find(l => /^#[ \t]+\S/.test(l))?.slice(1)) || e.name.slice(0, -3);
    // the date in the name, then the date written inside, then the number the name starts with
    const date = e.name.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? text.slice(0, 600).match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? '';
    return { name: e.name, title, date };
  }).sort((a, b) => b.date.localeCompare(a.date) || b.name.localeCompare(a.name, undefined, { numeric: true })).slice(0, 200);
}

// The name is matched against the listing, never joined to a path as the client sent it.
export function readRecord(root, id, kind, name) {
  const project = listProjects(root).find(p => p.id === id);
  if (!project || !KINDS.includes(kind)) return null;
  const record = listRecords(project.dir, kind).find(r => r.name === name);
  return record ? { ...record, text: read(path.join(folder(project.dir, kind), record.name)) } : null;
}

// Only folders the office already lists can be asked for: the id is looked up, never joined to a path.
export function readBoard(root, id) {
  const all = listProjects(root)
    .map(p => ({ ...p, file: path.join(p.dir, 'studio', 'STATE.md') }))
    .filter(p => fs.existsSync(p.file))
    .map(p => ({ ...p, updated: fs.statSync(p.file).mtimeMs }))
    .sort((a, b) => b.updated - a.updated);
  const projects = all.map(p => ({ id: p.id, name: p.name }));
  const pick = all.find(p => p.id === id) ?? all[0];
  if (!pick) return { projects, board: null };
  const state = parseState(read(pick.file)), gateReports = listRecords(pick.dir, 'gates');
  return { projects, board: { id: pick.id, name: pick.name, updated: pick.updated, ...state, checklist: checklist(pick.dir, state.stage, gateReports), backlog: parseBacklog(read(path.join(pick.dir, 'studio', 'BACKLOG.md'))), ideas: parseIdeas(read(path.join(pick.dir, 'studio', 'BACKLOG.md'))), gateReports, records: listRecords(pick.dir, 'decisions') } };
}
