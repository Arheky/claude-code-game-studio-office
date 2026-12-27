// The card that opens when an agent is clicked: who they are, what they are doing, and a way to hand them work.
import { L, LOCALE } from './i18n.js';
import { DEPARTMENTS, ROLES } from './roster.js';
import { BRIEFS, mention } from './briefs.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const hhmm = t => new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
const when = t => new Date(t).toDateString() === new Date().toDateString() ? hhmm(t) : new Date(t).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
const span = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return s < 60 ? `${s} ${L('sn', 's')}` : s < 3600 ? `${Math.floor(s / 60)} ${L('dk', 'min')}` : `${Math.floor(s / 3600)} ${L('sa', 'h')} ${Math.floor(s % 3600 / 60)} ${L('dk', 'min')}`; };

export function createCard({ photo, workspace, onClose, onStep, demo }) {
  const box = $('card');
  let id = null, drawn = '', picked = 0, state = null, skew = 0;

  const note = text => { $('card-note').textContent = text; };
  function give(text) {
    const result = workspace().give(mention(id) + text);
    note(result.ok ? L(`"${result.name}" oturumuna yazıldı. Terminaldeki satırı kontrol edip Enter ile gönder.`, `Typed into the "${result.name}" session. Check the line in the terminal and press Enter to send.`) : result.why);
  }

  $('card-close').onclick = () => onClose();
  $('card-prev').onclick = () => onStep(-1);
  $('card-next').onclick = () => onStep(1);
  $('card-give').onclick = () => give(BRIEFS[id][1][picked]?.[1] ?? '');
  $('card-own').onclick = () => give('');
  function attend() {
    // the tab that asked for this very specialist, not just any tab that is asking
    const asking = state?.agents[id]?.jobs?.find(j => j.mode === 'waiting' && j.term);
    if (asking) { workspace().show(asking.term); return note(''); }
    if (workspace().attend()) return note('');
    note(demo
      ? L('Bu demo: gerçek oturumda bu düğme seni onay sorusunun olduğu sekmeye götürür.', 'This is the demo: in a real session this takes you to the tab that is asking.')
      : L('Soru, ofisin açmadığı bir oturumda (başka bir terminal penceresi). O pencereye geçip yanıtla.', 'The question is in a session the office did not open (another terminal window). Switch to that window to answer.'));
  }
  $('card-attend').onclick = attend;

  function live() {
    if (!id || !state) return;
    const a = state.agents[id], now = Date.now() - skew;
    const done = a.mode === 'idle' && a.doneAt && now - a.doneAt < 9000;
    box.dataset.mode = a.mode;
    $('card-status').textContent = a.mode === 'idle' ? (done ? L('Bitirdi ✓', 'Finished ✓') : L('Hazır', 'Ready')) : a.label;
    $('card-since').textContent = a.mode !== 'idle' && a.since ? span(now - a.since) : a.doneAt ? L(`son teslim ${span(now - a.doneAt)} önce`, `last delivery ${span(now - a.doneAt)} ago`) : '';
    $('card-count').textContent = a.finished ? L(`Kayıtlarda ${a.finished} teslim`, `${a.finished} deliveries on record`) : '';
    $('card-task').hidden = !a.task;
    $('card-task-text').textContent = a.task || '';
    $('card-attend').hidden = a.mode !== 'waiting';
    const jobs = state.sessions.length > 1 ? a.jobs ?? [] : [];
    $('card-jobs').hidden = !jobs.length;
    $('card-jobs').replaceChildren(...jobs.map(j => {
      const li = el('li'), row = el(j.term ? 'button' : 'div', `job ${j.mode}`);
      row.style.setProperty('--s', j.color);
      row.append(el('u'), el('b', '', j.name), el('small', '', `${j.label} · ${span(now - j.since)}`));
      if (j.term) { row.type = 'button'; row.onclick = () => workspace().pick(j.term); row.title = L('Bu oturumun terminaline git', 'Go to this session’s terminal'); }
      li.append(row); return li;
    }));
    // a server started before this feature sends no history: fall back to the shared feed
    const recent = a.recent || state.feed.filter(f => f.role === id);
    const key = id + recent.map(f => f.t).join();
    if (key === drawn) return;
    drawn = key;
    $('card-recent').replaceChildren(...(recent.length ? recent.map(f => {
      const li = el('li'), body = el('div');
      body.append(el('span', '', f.text));
      if (f.detail) body.append(el('small', '', f.detail));
      li.append(el('time', '', when(f.t)), body); return li;
    }) : [el('li', 'empty', L('Bu ajana henüz iş verilmemiş. İlk görevi yukarıdan verebilirsin.', 'This agent has had no work yet. You can give the first task above.'))]));
  }

  const explain = () => attend();
  function open(roleId) {
    id = roleId; drawn = ''; picked = 0;
    box.hidden = !id;
    if (!id) return;
    const role = ROLES.find(r => r.id === id), [about, tasks] = BRIEFS[id];
    box.style.setProperty('--c', role.color);
    $('card-photo').src = photo(id);
    $('card-name').textContent = role.name;
    $('card-dept').textContent = DEPARTMENTS.find(d => d.id === role.dept).name;
    $('card-about').textContent = about;
    note('');
    const chips = tasks.map(([label, text], i) => {
      const b = el('button', 'chip', label); b.type = 'button'; b.title = text;
      b.setAttribute('aria-pressed', i === picked);
      b.onclick = () => { picked = i; chips.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); $('card-preview').textContent = mention(id) + text; };
      return b;
    });
    $('card-tasks').replaceChildren(...chips);
    $('card-preview').textContent = mention(id) + tasks[0][1];
    box.scrollTop = 0;
    live();
  }

  return {
    explain,
    open,
    render(next, offset) { state = next; skew = offset; live(); },
    get width() { return box.hidden || getComputedStyle(box).display === 'none' ? 0 : box.offsetWidth + 12; },
  };
}
