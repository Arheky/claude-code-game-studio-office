// HUD: header counters, team list, activity feed and floating name tags.
import { L, LOCALE } from './i18n.js';
import { DEPARTMENTS, ROLES } from './roster.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const hhmm = t => new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });

export function createUI(onPick) {
  const rows = {}, tags = {};
  for (const d of DEPARTMENTS) {
    $('team').append(el('h2', '', d.name));
    for (const r of ROLES.filter(x => x.dept === d.id)) {
      const b = el('button', 'row'); b.style.setProperty('--c', d.color);
      const status = el('small');
      b.append(el('i'), el('span', '', r.name), status);
      b.onclick = () => onPick(r.id);
      $('team').append(b); rows[r.id] = { b, status };
      const tag = el('div', 'tag'), card = el('div'), bubble = el('span'), name = el('b', '', r.name);
      tag.style.setProperty('--c', d.color);
      card.append(name, bubble); tag.append(card); $('labels').append(tag); tags[r.id] = { tag, bubble };
    }
  }
  setInterval(() => { $('clock').textContent = new Date().toLocaleTimeString(LOCALE); }, 500);
  return {
    tags,
    link(on) { $('link').classList.toggle('on', on); $('link').querySelector('em').textContent = on ? L('Canlı', 'Live') : L('Bağlantı yok', 'No connection'); },
    render(s, skew) {
      let work = 0, wait = 0;
      for (const r of ROLES) {
        const a = s.agents[r.id], done = a.mode === 'idle' && a.doneAt && Date.now() - a.doneAt - skew < 9000;
        work += a.mode === 'working'; wait += a.mode === 'waiting';
        const { b, status } = rows[r.id];
        b.className = `row ${a.mode}`;
        status.textContent = a.mode === 'idle' ? (done ? L('Bitirdi ✓', 'Finished ✓') : L('Hazır', 'Ready')) : a.label + (a.count > 1 ? ` ×${a.count}` : '');
        const { tag, bubble } = tags[r.id];
        const pick = tag.classList.contains('pick');
        tag.className = `tag ${a.mode === 'idle' ? (done ? 'done' : '') : a.mode}${pick ? ' pick' : ''}`;
        bubble.textContent = done ? L('Bitirdi ✓', 'Finished ✓') : a.label;
      }
      document.body.classList.toggle('waiting', wait > 0);
      $('n-work').textContent = work; $('n-wait').textContent = wait; $('n-idle').textContent = ROLES.length - work - wait;
      $('project').textContent = [s.project || L('Oturum bekleniyor', 'Waiting for a session'), s.stage].filter(Boolean).join(' · ');
            $('feed').replaceChildren(...(s.feed.length ? s.feed.map(f => {
        const li = el('li'), body = el('div');
        body.append(el('b', '', f.who), el('span', '', f.text));
        li.append(el('time', '', hhmm(f.t)), body); return li;
      }) : [el('li', 'empty', L('Henüz hareket yok. Claude Code ile çalışmaya başlayınca burada görünür.', 'Nothing yet. Activity appears here once you start working with Claude Code.'))]));
    },
  };
}
