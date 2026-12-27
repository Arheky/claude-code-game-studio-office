// "What changed?": when a request that edited files or ran tests is finished, a short account of it.
import { L } from './i18n.js';

const OFF = 'office-report', SEEN = 'office-report-seen', FRESH = 2 * 60 * 60 * 1000;
const el = (tag, cls, text) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, text === undefined ? {} : { textContent: text });
const span = ms => ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))} ${L('sn', 's')}` : `${Math.round(ms / 60000)} ${L('dk', 'min')}`;

// never "passed" unless the runner said so
export function testLine(t) {
  if (!t) return { text: L('Test görülmedi', 'No test run seen'), kind: 'none' };
  if ('pass' in t) return { text: L(`Testler: ${t.pass} geçti, ${t.fail} kaldı`, `Tests: ${t.pass} passed, ${t.fail} failed`), kind: t.fail ? 'bad' : 'good' };
  if (t.ok === false) return { text: L('Test komutu hatayla bitti', 'The test command failed'), kind: 'bad' };
  return { text: L('Test koştu, sonucu okunamadı', 'Tests ran, result not readable'), kind: 'none' };
}

export function createReport({ go, addFinding, playGame, playHint }) {
  const box = document.getElementById('report'), pref = document.getElementById('pref-report');
  let drawn = '', last = [], skew = 0;
  const seen = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN)) ?? []); } catch { return new Set(); } };
  pref.checked = localStorage.getItem(OFF) !== 'off';
  pref.onchange = () => { localStorage.setItem(OFF, pref.checked ? 'on' : 'off'); render(last, skew); };

  function render(reports, offset) {
    last = reports; skew = offset;
    const done = seen();
    const open = reports.filter(r => !done.has(r.id) && Date.now() - offset - r.t < FRESH).sort((a, b) => b.t - a.t);
    const r = pref.checked ? open[0] : null;
    const key = r ? [r.id, r.name, r.color, open.length].join('|') : '';
    box.hidden = !r;
    if (!r || key === drawn) { drawn = key; return; }
    drawn = key;
    if (r.color) box.style.setProperty('--s', r.color); else box.style.removeProperty('--s');
    const head = el('div', 'report-head'), close = el('button', 'x', '×');
    close.type = 'button'; close.setAttribute('aria-label', L('Kapat', 'Close'));
    close.onclick = () => { localStorage.setItem(SEEN, JSON.stringify([...seen(), r.id].slice(-40))); render(last, skew); };
    const title = el('b', '', `${r.name || L('Oturum', 'Session')} · `);
    title.append(el('span', '', L('ne değişti?', 'what changed?')));
    head.append(title, el('small', '', span(r.ms)), close);
    const parts = [head, el('p', '', r.count ? L(`${r.count} dosya düzenlendi`, `${r.count} ${r.count === 1 ? 'file' : 'files'} edited`) : L('Dosya düzenlenmedi', 'No file edited'))];
    if (r.count) {
      const list = el('ul');
      list.append(...r.files.slice(0, 4).map(f => el('li', '', f)));
      if (r.count > 4) { const more = el('li', 'more', `+${r.count - 4}`); more.title = r.files.slice(4).join(', '); list.append(more); }
      parts.push(list);
    }
    const t = testLine(r.tests);
    parts.push(el('p', `test ${t.kind}`, t.text));
    if (r.who.length) parts.push(el('p', 'who', `${L('Kim çalıştı', 'Who worked')}: ${r.who.join(', ')}`));
    const foot = el('div', 'report-foot');
    const button = (text, run) => { const b = el('button', '', text); b.type = 'button'; b.onclick = run; return b; };
    const start = button(L('▶ Oyna', '▶ Play'), () => playGame(r.term));
    playHint(r.term).then(command => { start.title = command ? L(`Çalıştırır: ${command}`, `Runs: ${command}`) : L('Başlatma komutunu sorar', 'Asks for the start command'); }).catch(() => {});
    foot.append(start);
    if (r.term) foot.append(button(L('Terminale git', 'Go to terminal'), () => go(r.term)));
    foot.append(button(L('Bulgu ekle', 'Add a finding'), () => addFinding(r.term)));
    if (open.length > 1) foot.append(el('small', '', L(`+${open.length - 1} rapor daha`, `+${open.length - 1} more`)));
    parts.push(foot);
    box.replaceChildren(...parts);
  }
  return render;
}
