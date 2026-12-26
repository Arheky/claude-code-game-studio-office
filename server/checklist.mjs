// The current stage's gate, criterion by criterion: what the studio's own rules ask for, which of the
// named files exist, and what the latest gate report said. Nothing is guessed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANG } from '../web/js/i18n.js';
import { lines } from './board.mjs';

const RULES = fileURLToPath(new URL(LANG === 'en' ? '../studyo/en/skills/stage-gate/stages.md' : '../studyo/skills/asama-kapisi/asamalar.md', import.meta.url));
const clean = s => s.replace(/\*\*|`/g, '').trim();

export function parseRules(markdown) {
  const stages = [];
  let at = null, list = false;
  for (const line of markdown.split(/\r?\n/)) {
    const head = line.match(/^## (\d)\s/);
    if (head) { at = stages[head[1]] = { files: [], criteria: [] }; list = false; continue; }
    if (!at) continue;
    if (/^\*\*(Teslimler|Deliverables):/.test(line)) at.files = [...line.matchAll(/`([\w./-]+\.md)`/g)].map(m => m[1]);
    else if (/^\*\*(Çıkış ölçütleri|Exit criteria):/.test(line)) list = true;
    else if (list && line.startsWith('- ')) at.criteria.push(clean(line.slice(2)));
    else if (list && line.trim()) list = false;
  }
  return stages;
}

export function verdict(text) {
  const t = String(text).toLocaleLowerCase('tr');
  // refusals first: most of them contain the word for success
  if (/karşılanmadı|karşılanmıyor|geçmedi|geçilmedi|tamamlanmadı|hayır|eksik|başarısız|not (yet )?(met|passed|done)|unmet|do not pass|fail|❌|✗/.test(t)) return 'unmet';
  if (/kısmen|koşullu|partly|partial|conditional|henüz|bekli|pending|not checked|denetlenmedi/.test(t)) return 'partly';
  if (/karşılandı|geçti|geçildi|evet|tamam|\bmet\b|pass|yes|✅|✓/.test(t)) return 'met';
  return '';
}

// the table whose head names a criterion and a status
export function parseReport(markdown) {
  const rows = [];
  let cols = null;
  for (const line of lines(markdown)) {
    const t = line.trim();
    if (!t.startsWith('|')) { cols = null; continue; }
    if (/^\|[\s:|-]+\|?$/.test(t)) continue;
    const cells = t.replace(/^\||\|$/g, '').split('|').map(clean);
    if (!cols) {
      const find = re => cells.findIndex(c => re.test(c));
      const found = { text: find(/^(ölçüt|madde|criterion|criteria|item)/i), status: find(/^(durum|sonuç|status|result|met)/i), proof: find(/^(kanıt|evidence|proof)/i) };
      cols = found.text >= 0 && found.status >= 0 ? found : {};
    } else if (cols.text !== undefined && cells[cols.text]) {
      rows.push({ text: cells[cols.text].slice(0, 300), status: verdict(cells[cols.status]), proof: (cells[cols.proof] ?? '').slice(0, 300) });
    }
  }
  return rows.slice(0, 60);
}

let rules;
export function checklist(dir, stage, reports) {
  try { rules ||= parseRules(fs.readFileSync(RULES, 'utf8')); } catch { return null; }
  const of = rules[stage];
  if (!of) return null;
  const files = of.files.map(name => {
    let there = false;
    // an empty or one-line file is a placeholder, not a delivery
    try { there = fs.statSync(path.join(dir, name)).size > 200; } catch {}
    return { name, there };
  });
  const report = reports.find(r => new RegExp(`^(stage|asama|aşama)-${stage}(\\D|$)`, 'i').test(r.name));
  let rows = [];
  if (report) { try { rows = parseReport(fs.readFileSync(path.join(dir, 'studio', 'gates', report.name), 'utf8')); } catch {} }
  return {
    stage, files,
    report: rows.length ? { name: report.name, date: report.date } : null,
    criteria: rows.length ? rows : of.criteria.map(text => ({ text, status: '', proof: '' })),
  };
}
