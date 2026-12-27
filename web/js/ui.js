// HUD: header counters, team list, activity feed and floating name tags.
import { L, LOCALE } from './i18n.js';
import { DEPARTMENTS, ROLES } from './roster.js';
import { jobsWord } from './sessions.js';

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
      const marks = el('span', 'marks');
      b.append(el('i'), el('span', '', r.name), marks, status);
      b.onclick = () => onPick(r.id);
      $('team').append(b); rows[r.id] = { b, status, marks };
      const tag = el('div', 'tag'), card = el('div'), bubble = el('span'), name = el('b', '', r.name);
      tag.style.setProperty('--c', d.color);
      const who = el('em'), dots = el('span', 'marks');
      name.append(dots);
      card.append(name, bubble, who); tag.append(card); $('labels').append(tag); tags[r.id] = { tag, bubble, who, dots };
    }
  }
  setInterval(() => { $('clock').textContent = new Date().toLocaleTimeString(LOCALE); }, 500);
  return {
    tags,
    link(on) { $('link').classList.toggle('on', on); $('link').querySelector('em').textContent = on ? L('Canlı', 'Live') : L('Bağlantı yok', 'No connection'); },
    render(s, skew, full = s) {
      let work = 0, wait = 0;
      const many = full.sessions?.length > 1;
      // the header always counts every session: a question elsewhere must not hide behind the filter
      const busy = Object.values(full.agents).filter(a => a.mode !== 'idle').length;
      for (const a of Object.values(full.agents)) for (const j of a.jobs ?? [a]) { work += j.mode === 'working'; wait += j.mode === 'waiting'; }
      const square = j => { const i = el('u'); i.style.setProperty('--s', j.color); i.title = j.name; return i; };
      for (const r of ROLES) {
        const a = s.agents[r.id], done = a.mode === 'idle' && a.doneAt && Date.now() - a.doneAt - skew < 9000;
        const { b, status, marks } = rows[r.id];
        const jobs = many ? a.jobs ?? [] : [];
        b.className = `row ${a.mode}`;
        status.textContent = a.mode === 'idle' ? (done ? L('Bitirdi ✓', 'Finished ✓') : L('Hazır', 'Ready')) : jobsWord(a) + (a.count > 1 && (a.jobs?.length ?? 0) < 2 ? ` ×${a.count}` : '');
        marks.replaceChildren(...jobs.map(square));
        const { tag, bubble, who, dots } = tags[r.id];
        const pick = tag.classList.contains('pick');
        tag.className = `tag ${a.mode === 'idle' ? (done ? 'done' : '') : a.mode}${pick ? ' pick' : ''}`;
        bubble.textContent = done ? L('Bitirdi ✓', 'Finished ✓') : jobsWord(a);
        dots.replaceChildren(...(jobs.length > 1 ? jobs.map(square) : []));
        who.textContent = !s.only && jobs.length === 1 && a.mode !== 'idle' ? jobs[0].name : '';
        who.style.color = jobs[0]?.color ?? '';
      }
      document.body.classList.toggle('waiting', wait > 0);
      $('n-work').textContent = work; $('n-wait').textContent = wait; $('n-idle').textContent = ROLES.length - busy;
      $('project').textContent = many && !s.only
        ? L(`${full.sessions.length} oturum açık`, `${full.sessions.length} sessions open`)
        : [s.project || L('Oturum bekleniyor', 'Waiting for a session'), s.stage].filter(Boolean).join(' · ');
            $('feed').replaceChildren(...(s.feed.length ? s.feed.map(f => {
        const li = el('li'), body = el('div');
        body.append(el('b', '', f.who), el('span', '', f.text));
        li.append(el('time', '', hhmm(f.t)), body); return li;
      }) : [el('li', 'empty', L('Henüz hareket yok. Claude Code ile çalışmaya başlayınca burada görünür.', 'Nothing yet. Activity appears here once you start working with Claude Code.'))]));
    },
  };
}
