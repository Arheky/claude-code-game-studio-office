// The project board: the studio's own memory of a game, readable at a glance and one click from the terminal.
import { L, LOCALE } from './i18n.js';
import { demoBoard, demoRecord } from './board-demo.js';
import { markdown } from './markdown.js';
import { chime } from './sound.js';
import { celebrate } from './celebrate.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

const STAGES = L(
  [['Hızlı taslak', 'Fikir oynanınca tutuyor mu?'], ['Ön yapım', 'Onaylanan yön nasıl gerçek oyun olur?'], ['Dikey kesit', 'Küçük bir parça yayın kalitesinde mi?'], ['Üretim', 'Oyunun tamamı ortada mı?'], ['Beta', 'Yayın kalitesinde mi?'], ['Yayın adayı', 'Bu derlemeyi yayınlayabilir miyiz?'], ['Canlı', 'Oyun sahada sağlıklı mı?']],
  [['Quick draft', 'Does the idea work when played?'], ['Pre-production', 'How does the direction become a real game?'], ['Vertical slice', 'Is a small part at release quality?'], ['Production', 'Is the whole game there?'], ['Beta', 'Is it release quality?'], ['Release candidate', 'Can we release this build?'], ['Live', 'Is the game healthy in the field?']]);

const COMMANDS = [
  [L('Aşama kapısı', 'Stage gate'), L('/asama-kapisi', '/stage-gate'), L('Çıkış ölçütlerini denetle', 'Check the exit criteria')],
  [L('Güvenlik denetimi', 'Security audit'), L('/guvenlik-denetimi', '/security-audit'), L('Açıkları bul ve kapat', 'Find and close holes')],
  [L('Rakip analizi', 'Competitors'), L('/rakip-analizi', '/competitor-analysis'), L('Pazarı ve stratejiyi tazele', 'Refresh market and strategy')],
  [L('Yayın denetimi', 'Release check'), L('/yayin-kontrol', '/release-check'), L('Sürüm yayına hazır mı?', 'Is this build ready?')],
];

export function createBoard({ demo, key, give, onData }) {
  const dialog = $('board'), body = $('board-body');
  let sampling = false;
  let data = null, chosen = '', followed = '', shown = '', reading = null;
  const passed = new Map(); // approved gates last seen, per project

  async function load() {
    try {
      const asked = chosen || followed;
      const next = demo ? demoBoard()
        : await fetch(`/api/board?project=${encodeURIComponent(asked)}`, { headers: { 'x-office-key': key() } }).then(r => r.ok ? r.json() : null);
      if (!next || sampling || asked !== (chosen || followed)) return; // a newer pick is on its way
      data = next;
      if (data.board) notice(data.board);
      onData(data.board);
      if (dialog.open) render();
    } catch {} // the server may be restarting; the next round picks it up
  }

  // a gate that turns approved while the office is open is worth a moment
  function notice(b) {
    const now = b.gates.map(g => g.status === 'approved'), before = passed.get(b.id);
    passed.set(b.id, now);
    const stage = before ? now.findIndex((ok, i) => ok && !before[i]) : -1;
    if (stage < 0) return;
    chime('gate', true);
    celebrate(L(`${b.game || b.name}: ${STAGES[stage][0]} onaylandı`, `${b.game || b.name}: ${STAGES[stage][0]} approved`));
  }

  function type(text) {
    const result = give(text, data.board.id);
    if (result.ok) dialog.close();
    else { $('board-note').textContent = result.why; $('board-note').hidden = false; }
  }

  // a gate report or a decision record, read in place of the board
  async function read(kind, name) {
    const project = data.board.id;
    let record = null;
    try {
      record = demo || sampling ? demoRecord(kind)
        : await fetch(`/api/board/record?${new URLSearchParams({ project, kind, name })}`, { headers: { 'x-office-key': key() } }).then(r => r.ok ? r.json() : null);
    } catch {}
    if (!record || data.board?.id !== project || !dialog.open) return;
    reading = record;
    const back = el('button', 'back', L('← Panoya dön', '← Back to the board'));
    back.type = 'button';
    back.onclick = () => { leave(); render(); };
    const page = el('article', 'record');
    page.append(el('small', '', [kind === 'gates' ? L('Kapı raporu', 'Gate report') : L('Karar kaydı', 'Decision record'), record.date].filter(Boolean).join(' · ')), markdown(record.text));
    body.replaceChildren(back, page);
    body.scrollTop = 0;
    back.focus();
  }
  const leave = () => { reading = null; shown = ''; };

  function card(title, count, ...children) {
    const s = el('section', 'bcard'), h = el('h3', '', title);
    if (count) h.append(el('em', '', String(count)));
    s.append(h, ...children);
    return s;
  }
  const empty = text => el('p', 'none', text);
  const list = (items, make, none) => {
    if (!items.length) return empty(none);
    const ul = el('ul');
    ul.append(...items.map(i => { const li = el('li'); li.append(...[make(i)].flat()); return li; }));
    return ul;
  };

  function journey(b) {
    const track = el('ol', 'journey');
    track.append(...STAGES.map(([name, question], i) => {
      const gate = b.gates[i];
      const state = i === b.stage ? 'now' : gate.status === 'approved' || (b.stage !== null && i < b.stage) ? 'passed' : '';
      const li = el('li', `${state} ${gate.status}`);
      li.title = [question, gate.note].filter(Boolean).join('\n');
      li.append(el('i', '', state === 'passed' ? '✓' : String(i)), el('b', '', name), el('small', '', gate.status === 'rejected' ? L('geçmedi', 'not passed') : gate.date || (i === b.stage ? L('buradasın', 'you are here') : '')));
      return li;
    }));
    return track;
  }

  function gate(b) {
    const g = b.checklist;
    if (!g?.criteria.length) return '';
    const met = g.criteria.filter(c => c.status === 'met').length;
    const s = card(L(`Aşama ${g.stage} kapısı`, `Stage ${g.stage} gate`), 0);
    s.classList.add('gate');
    const meter = el('div', 'gatebar');
    meter.style.setProperty('--full', `${g.report ? Math.round(met / g.criteria.length * 100) : 0}%`);
    meter.append(el('b'), el('em', '', g.report
      ? L(`${met} / ${g.criteria.length} ölçüt karşılandı · rapor ${g.report.date}`, `${met} of ${g.criteria.length} criteria met · report ${g.report.date}`)
      : L(`${g.criteria.length} ölçüt · henüz denetlenmedi`, `${g.criteria.length} criteria · not checked yet`)));
    const MARK = { met: ['✓', L('karşılandı', 'met')], unmet: ['✕', L('karşılanmadı', 'not met')], partly: ['◐', L('kısmen', 'partly')], '': ['○', L('denetlenmedi', 'not checked')] };
    const ul = el('ul', 'criteria');
    ul.append(...g.criteria.map(c => {
      const li = el('li', c.status), mark = el('i', '', MARK[c.status][0]), text = el('span', '', c.text);
      mark.title = MARK[c.status][1];
      mark.setAttribute('aria-label', MARK[c.status][1]);
      if (c.proof) text.append(el('small', '', c.proof));
      li.append(mark, text);
      return li;
    }));
    s.append(meter, ul);
    if (g.files.length) {
      const files = el('p', 'deliver');
      files.append(el('span', '', L('Teslim dosyaları', 'Files to deliver')), ...g.files.map(f => el('code', f.there ? 'there' : '', `${f.there ? '✓' : '○'} ${f.name}`)));
      s.append(files);
    }
    const run = el('button', 'ask', L('Kapıyı denetlet', 'Run the gate check'));
    run.type = 'button';
    run.onclick = () => type(L('/asama-kapisi', '/stage-gate'));
    s.append(run);
    return s;
  }

  function render() {
    const b = data?.board;
    const signature = JSON.stringify(data);
    if (reading || signature === shown) return; // no flicker, no closing list and no lost scroll on an unchanged refresh
    shown = signature;
    const picker = $('board-project');
    picker.replaceChildren(...(data?.projects ?? []).map(p => { const o = el('option', '', p.id === '.' ? L('Stüdyo ana klasörü', 'Studio home folder') : p.name); o.value = p.id; return o; }));
    picker.hidden = !data?.projects?.length;
    if (b) picker.value = b.id;

    if (!b) {
      const none = el('div', 'board-empty');
      const sample = el('button', 'ghost', L('Örnek panoyu gör', 'See a sample board'));
      sample.type = 'button';
      sample.onclick = () => { data = demoBoard(); shown = ''; render(); sampling = true; };
      none.append(el('b', '', L('Henüz proje hafızası yok', 'No project memory yet')), el('p', '', L('Bir oyun klasöründe /yeni-oyun ya da /mevcut-oyun çalıştır; pano studio/STATE.md dosyasından kendiliğinden dolar.', 'Run /new-game or /existing-game in a game folder; the board fills itself from studio/STATE.md.')));
      none.append(sample);
      body.replaceChildren(none);
      $('board-title').textContent = L('Proje panosu', 'Project board');
      $('board-sub').textContent = '';
      return;
    }

    $('board-title').textContent = b.game || b.name;
    $('board-sub').textContent = $('board-sub').title = [b.summary, ...b.facts].filter(Boolean).join('  ·  ');

    const hero = el('div', 'board-hero');
    const now = STAGES[b.stage];
    hero.append(el('strong', '', now ? L(`Aşama ${b.stage}: ${now[0]}`, `Stage ${b.stage}: ${now[0]}`) : L('Aşama kaydı yok', 'No stage recorded')), el('span', '', b.goal || now?.[1] || ''));

    const waiting = card(L('Seni bekleyen kararlar', 'Waiting for your decision'), b.decisions.length, list(b.decisions, d => {
      const button = el('button', 'ask', L('Konuş', 'Discuss'));
      button.type = 'button';
      button.onclick = () => type(L(`Şu kararı konuşalım, seçenekleri ve önerini sun: ${d}`, `Let's settle this decision, give me the options and your recommendation: ${d}`));
      const text = el('span', 'clamp', d); text.title = d;
      return [text, button];
    }, L('Bekleyen karar yok.', 'Nothing is waiting for you.')));
    waiting.classList.add('wide');
    if (b.decisions.length) waiting.classList.add('hot');

    const next = card(L('Sıradaki adım', 'Next step'), 0, b.next ? el('p', 'big', b.next) : empty(L('Henüz yazılmadı.', 'Not written yet.')));
    if (b.done) next.append(el('p', 'sub', `${L('Son oturum', 'Last session')}${b.lastDate ? ` (${b.lastDate})` : ''}: ${b.done}`));
    const resume = el('button', 'ask', L('Buradan devam et', 'Continue from here'));
    resume.type = 'button';
    resume.onclick = () => type(L('studio/STATE.md dosyasını oku ve kaldığımız yerden devam et.', 'Read studio/STATE.md and continue where we left off.'));
    next.append(resume);

    const money = card(L('Harcama', 'Spending'), b.spending.length, list(b.spending.slice(-5), s => [el('span', '', s.what || s.tool), el('small', '', s.spent || s.approved)], L('Harcama kaydı yok.', 'No spending recorded.')));
    if (b.budget) money.append(el('p', 'sub', `${L('Toplam bütçe', 'Total budget')}: ${b.budget}`));

    const grid = el('div', 'bgrid');
    grid.append(
      waiting, next,
      card(L('Aktif işler', 'Active work'), b.active.length, list(b.active, t => el('span', '', t), L('Aktif iş yok.', 'No active work.'))),
      card(L('İş listesi', 'Backlog'), b.backlog.count, list(b.backlog.top, t => el('span', '', t), L('Liste boş.', 'The list is empty.'))),
      card(L('Açık riskler', 'Open risks'), b.risks.length, list(b.risks, r => [el('span', '', r.text), el('small', '', r.level)], L('Açık risk yok.', 'No open risks.'))),
      card(L('Kabul edilen riskler', 'Accepted risks'), b.accepted.length, list(b.accepted, r => [el('span', '', r.text), el('small', '', r.level)], L('Kabul edilen risk yok.', 'None accepted.'))),
      card(L('Yayınlar', 'Releases'), b.releases.length, list(b.releases.slice(0, 5), r => [el('span', '', `${r.name}${r.code ? ` (${r.code})` : ''}`), el('small', '', [r.date, r.track].filter(Boolean).join(' · '))], L('Henüz yayın yok.', 'Nothing released yet.'))),
      money,
      card(L('Kullanım, 7 gün (tahmini API karşılığı)', 'Usage, 7 days (API-price estimate)'), 0, list((b.usage ?? []).slice(0, 6), u => {
        const hours = u.ms / 3600000, time = hours >= 1 ? L(`${hours.toLocaleString(LOCALE, { maximumFractionDigits: 1 })} sa`, `${hours.toLocaleString(LOCALE, { maximumFractionDigits: 1 })} h`) : L(`${Math.round(u.ms / 60000)} dk`, `${Math.round(u.ms / 60000)} min`);
        const name = el('span', u.project === b.id ? 'mine' : '', u.project === '.' ? L('Stüdyo ana klasörü', 'Studio home folder') : u.project);
        return [name, el('small', '', `≈ $${u.cost.toFixed(2)} · ${time} · ${u.sessions} ${L('oturum', u.sessions === 1 ? 'session' : 'sessions')}`)];
      }, L('Ofisten açılan oturumlar çalıştıkça dolar.', 'Fills as sessions opened from the office work.'))),
      card(L('Fikir kutusu', 'Idea box'), b.ideas?.length ?? 0, list(b.ideas ?? [], idea => {
        const button = el('button', 'ask', L('Konuş', 'Discuss'));
        button.type = 'button';
        button.onclick = () => type(L(`Fikir kutusundaki şu fikri konuşalım, etkisini ve önerini söyle: ${idea}`, `Let's discuss this idea from the idea box, tell me its impact and your recommendation: ${idea}`));
        const [, words, date] = idea.match(/^(.*?)\s*\((\d{4}-\d{2}-\d{2})\)$/s) ?? [null, idea, ''];
        const text = el('span', '', ''); text.append(el('span', 'clamp', words), el('small', 'when', date)); text.title = idea;
        return [text, button];
      }, L('Henüz fikir yok. Alttaki “Fikirler” düğmesiyle ekle.', 'No idea yet. Add one with the “Ideas” button below.'))),
    );
    const records = (title, kind, items, none) => card(title, items.length, list(items, r => {
      const open = el('button', 'open', r.title);
      open.type = 'button';
      open.onclick = () => read(kind, r.name);
      return [open, el('small', '', r.date)];
    }, none));
    const archive = el('div', 'barchive');
    archive.append(
      records(L('Kapı raporları', 'Gate reports'), 'gates', b.gateReports, L('Henüz kapı raporu yok.', 'No gate report yet.')),
      records(L('Karar kayıtları', 'Decision records'), 'decisions', b.records, L('Henüz karar kaydı yok.', 'No decision record yet.')),
    );

    const actions = el('div', 'bactions');
    actions.append(...COMMANDS.map(([name, command, about]) => {
      const button = el('button');
      button.type = 'button';
      button.append(el('b', '', name), el('small', '', about), el('code', '', command));
      button.onclick = () => type(command);
      return button;
    }));

    body.replaceChildren(hero, journey(b), gate(b), grid, archive, actions);
    $('board-updated').textContent = L('Güncellendi: ', 'Updated: ') + new Date(b.updated).toLocaleString(LOCALE, { dateStyle: 'medium', timeStyle: 'short' });
  }

  function open() {
    if (dialog.open) return;
    leave(); sampling = false; $('board-note').hidden = true;
    dialog.showModal();
    if (data) render();
    load();
  }

  $('board-project').onchange = e => { leave(); chosen = e.target.value; $('board-note').hidden = true; load(); };
  $('board-close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  load();
  setInterval(() => { if (!document.hidden) load(); }, 10000);

  return {
    open,
    // follow the project the hooks report as being worked on, unless the user picked one
    celebrate: () => data?.board && celebrate(L(`${data.board.game}: ${STAGES[1][0]} onaylandı`, `${data.board.game}: ${STAGES[1][0]} approved`)),
    follow(name) {
      const hit = data?.projects?.find(p => p.name === name);
      if (hit && hit.id !== followed) { followed = hit.id; if (!chosen) load(); }
    },
  };
}
