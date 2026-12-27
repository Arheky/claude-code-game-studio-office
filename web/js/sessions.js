// One studio, many jobs: which session each busy desk belongs to, and the bar that narrows the office to one of them.
import { L } from './i18n.js';

// kept apart from the green (working) and amber (waiting) of the states, and from each other
export const COLORS = ['#8ab4f8', '#f472b6', '#c4b5fd', '#22d3ee', '#fb923c', '#a3e635'];

const RANK = { waiting: 3, working: 2, idle: 1 };

// The office as it should be drawn. `sid` narrows it to one session; `tabs` are the office's own terminal tabs:
// a session whose tab is gone is dropped, even if it never said goodbye.
export function viewOf(state, sid = '', tabs = null) {
  const known = Array.isArray(state.sessions); // an older, still running server sends a number
  const sessions = (known ? state.sessions : [])
    .filter(s => !s.term || !tabs || tabs.some(t => t.id === s.term && !t.exited))
    .map(s => ({ ...s, color: COLORS[s.color % COLORS.length], name: tabs?.find(t => t.id === s.term)?.name ?? s.project ?? '' }));
  // two sessions of one folder opened outside the office get a number, like the office's own tabs do
  const seen = new Set();
  for (const s of sessions) {
    const base = s.name;
    for (let n = 2; base && seen.has(s.name); n++) s.name = `${base} ${n}`;
    seen.add(s.name);
  }
  const by = new Map(sessions.map(s => [s.sid, s]));
  const only = by.has(sid) ? sid : '';
  const agents = {};
  for (const [role, a] of Object.entries(state.agents)) {
    if (!a.jobs) { agents[role] = a; continue; } // a server from before sessions were told apart
    const jobs = a.jobs.filter(j => by.has(j.sid) && (!only || j.sid === only))
      .map(j => { const s = by.get(j.sid); return { ...j, term: s.term, name: s.name, color: s.color }; })
      .sort((x, y) => RANK[y.mode] - RANK[x.mode]);
    const top = jobs[0];
    agents[role] = {
      ...a, jobs,
      mode: top?.mode ?? 'idle', kind: top?.kind ?? 'idle', label: top?.label ?? L('Hazır', 'Ready'), since: top?.since,
      count: jobs.reduce((n, j) => n + (j.count ?? 1), 0),
      doneAt: only ? 0 : a.doneAt,
    };
  }
  // a finished request of a closed tab has nothing to go back to
  const reports = (state.reports ?? [])
    .filter(r => (!r.term || !tabs || tabs.some(t => t.id === r.term)) && (!only || r.sid === only))
    .map(r => ({ ...r, name: tabs?.find(t => t.id === r.term)?.name ?? by.get(r.sid)?.name ?? r.project, color: sessions.length > 1 ? by.get(r.sid)?.color : '' }));
  if (!known) return { ...state, sessions: [], only: '' };
  // with one session left, the header is about that one, not about whoever spoke last
  const one = only ? by.get(only) : sessions.length === 1 ? sessions[0] : null;
  // with several, the task list says whose it is
  const whose = !one && sessions.length > 1 && state.todos ? sessions.find(s => JSON.stringify(s.todos) === JSON.stringify(state.todos)) : null;
  return {
    ...state, sessions, agents, only, reports,
    feed: only ? state.feed.filter(f => f.sid === only) : state.feed,
    todos: one ? one.todos ?? null : whose ? { ...state.todos, of: whose.name } : state.todos,
    project: one ? one.project : state.project,
    stage: one ? one.stage : state.stage,
  };
}

export const jobsWord = a => {
  const n = a.jobs?.length ?? 0;
  return n < 2 ? a.label : L(`${n} oturumda`, `In ${n} sessions`);
};

export function createSessionBar({ pick }) {
  const bar = document.getElementById('sessions');
  let drawn = '';
  return {
    // `full` is the view of every session; the bar only exists when there is something to tell apart
    render(full, only) {
      const many = full.sessions.length > 1;
      const items = full.sessions.map(s => {
        const modes = Object.values(full.agents).flatMap(a => a.jobs ?? []).filter(j => j.sid === s.sid).map(j => j.mode);
        return { ...s, mode: modes.includes('waiting') ? 'waiting' : modes.includes('working') ? 'working' : 'idle' };
      });
      const key = many ? JSON.stringify([only, items.map(s => [s.sid, s.name, s.color, s.mode])]) : '';
      const changed = document.body.classList.toggle('multi', many) !== !bar.hidden;
      bar.hidden = !many;
      if (key === drawn) return changed;
      drawn = key;
      const chip = (sid, name, color, mode) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = `chip ${mode}`;
        b.setAttribute('aria-pressed', sid === only);
        if (color) { b.style.setProperty('--s', color); b.append(document.createElement('i')); }
        b.append(Object.assign(document.createElement('span'), { textContent: name }));
        if (mode !== 'idle') b.append(Object.assign(document.createElement('small'), { textContent: mode === 'waiting' ? L('seni bekliyor', 'waiting for you') : L('çalışıyor', 'working') }));
        b.onclick = () => pick(sid);
        return b;
      };
      bar.replaceChildren(chip('', L('Tümü', 'All'), '', 'idle'), ...items.map(s => chip(s.sid, s.name || L('Oturum', 'Session'), s.color, s.mode)));
      return changed;
    },
  };
}
