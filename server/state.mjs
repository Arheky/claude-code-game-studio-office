// Pure reducer: hook events in, office snapshot out. No I/O here.
import { L } from '../web/js/i18n.js';
import { ROLES, roleFor } from '../web/js/roster.js';

export const STALE_MS = 15 * 60 * 1000;

const TOOL_LABELS = [
  [/^(Edit|Write|NotebookEdit)$/, 'code', L('Kod yazıyor', 'Writing code')],
  [/^(Read)$/, 'read', L('Dosya okuyor', 'Reading a file')],
  [/^(Grep|Glob)$/, 'search', L('Kodda arıyor', 'Searching the code')],
  [/^(Bash|PowerShell|Monitor)$/, 'run', L('Komut çalıştırıyor', 'Running a command')],
  [/^(WebSearch|WebFetch)$/, 'web', L('Web araştırıyor', 'Researching the web')],
  [/^(Agent|Task|SendMessage)$/, 'team', L('Ekibi yönlendiriyor', 'Directing the team')],
  [/^AskUserQuestion$/, 'ask', L('Sana soru soruyor', 'Asking you a question')],
  [/^mcp__claude-in-chrome__/, 'web', L('Tarayıcıda çalışıyor', 'Working in the browser')],
];

export function describeTool(tool = '') {
  const hit = TOOL_LABELS.find(([re]) => re.test(tool));
  return hit ? { kind: hit[1], label: hit[2] } : { kind: 'think', label: L('Çalışıyor', 'Working') };
}

export function createState() {
  return { instances: new Map(), feed: [], done: {}, recent: {}, finished: {}, task: {}, todos: new Map(), sessions: new Map(), turns: new Map(), reports: new Map(), project: '', stage: '', seq: 0 };
}

// one task list per session, fed by the task tools
function track(state, e) {
  const list = state.todos.get(e.sid) || { items: new Map(), t: 0 };
  if (Array.isArray(e.todo.all)) list.items = new Map(e.todo.all.slice(0, 30).map((t, i) => [String(i), { text: String(t.text).slice(0, 90), status: t.status }]));
  else if (e.todo.status === 'deleted') list.items.delete(e.todo.id);
  else {
    const item = list.items.get(e.todo.id) || { text: '•••', status: 'pending' };
    if (e.todo.text) item.text = String(e.todo.text).slice(0, 90);
    if (e.todo.status) item.status = e.todo.status;
    list.items.set(e.todo.id, item);
    if (list.items.size > 60) list.items.delete(list.items.keys().next().value);
  }
  list.t = e.t;
  state.todos.set(e.sid, list);
}

const TODOS_STALE_MS = 2 * 60 * 60 * 1000;

const shape = list => {
  const items = [...list.items.values()];
  return { done: items.filter(t => t.status === 'completed').length, total: items.length, items };
};

// What is known about each session: its folder, the office tab it runs in, and a colour it keeps while it lives.
function meet(state, e) {
  if (!e.sid) return;
  if (e.ev === 'SessionEnd') { state.sessions.delete(e.sid); return; }
  // a tab runs one session at a time: after /clear or a restart the old one has left without saying so
  if (e.term) for (const [sid, s] of state.sessions) if (sid !== e.sid && s.term === e.term) forget(state, sid);
  let s = state.sessions.get(e.sid);
  if (!s) {
    const taken = new Set([...state.sessions.values()].map(x => x.color));
    let color = 0;
    while (taken.has(color)) color++;
    state.sessions.set(e.sid, s = { color, project: '', stage: '', term: '', t: e.t });
  }
  s.t = e.t;
  if (e.term) s.term = e.term;
  if (e.project) s.project = e.project;
  if (e.stage) s.stage = e.stage;
}

// What one request changed: edited files, the last test run and who worked on it. Rebuilt at every Stop, so work that
// a background specialist finishes later is added to the same report.
function account(state, e, role) {
  if (!e.sid) return;
  let turn = state.turns.get(e.sid);
  if (e.ev === 'UserPromptSubmit' || !turn) state.turns.set(e.sid, turn = { t: e.t, files: new Set(), who: new Set(), tests: null });
  if (e.ev === 'PreToolUse' || e.ev === 'SubagentStart') turn.who.add(role);
  if (typeof e.file === 'string') turn.files.add(e.file.slice(0, 90));
  if (e.test) turn.tests = e.test;
  if (e.ev !== 'Stop' || e.aid || (!turn.files.size && !turn.tests)) return;
  const s = state.sessions.get(e.sid);
  state.reports.delete(e.sid);
  state.reports.set(e.sid, { id: e.sid + ':' + e.t, sid: e.sid, t: e.t, ms: e.t - turn.t, project: s?.project ?? '', term: s?.term ?? '', files: [...turn.files].slice(0, 40), count: turn.files.size, tests: turn.tests, who: [...turn.who].map(nameOf) });
  if (state.reports.size > 12) state.reports.delete(state.reports.keys().next().value);
}

function forget(state, sid) {
  state.turns.delete(sid);
  state.sessions.delete(sid);
  state.todos.delete(sid);
  for (const [k, v] of state.instances) if (v.sid === sid) state.instances.delete(k);
}

function currentTodos(state, now) {
  let best;
  for (const [sid, list] of state.todos) {
    if (now - list.t > TODOS_STALE_MS || !list.items.size) state.todos.delete(sid);
    else if (!best || list.t > best.t) best = list;
  }
  return best ? shape(best) : null;
}

const nameOf = role => ROLES.find(r => r.id === role)?.name ?? role;

// per desk: the last things done there, with what each step was about
function remember(state, t, role, text, detail = '') {
  const list = state.recent[role] ||= [];
  if (list[0]?.text === text && list[0].detail === detail && t - list[0].t < 20000) return;
  list.unshift({ t, text, detail });
  list.length = Math.min(list.length, 12);
}

function push(state, t, role, text, detail, sid) {
  remember(state, t, role, text, detail);
  const last = state.feed[0];
  if (last && last.role === role && last.text === text && last.sid === sid && t - last.t < 20000) return;
  state.feed.unshift({ id: ++state.seq, t, role, who: nameOf(role), text, sid });
  state.feed.length = Math.min(state.feed.length, 40);
}

export function apply(state, e) {
  if (!e || typeof e.ev !== 'string' || !Number.isFinite(e.t)) return state;
  if (e.project) state.project = e.project;
  if (e.stage) state.stage = e.stage;
  meet(state, e);
  const role = roleFor(e.agent);
  const key = `${e.sid}/${e.aid || 'main'}`;
  const set = (mode, kind, label) => state.instances.set(key, { sid: e.sid, role, mode, kind, label, t: e.t });
  const inst = state.instances.get(key);
  account(state, e, role);

  switch (e.ev) {
    case 'SessionStart':
      if (!inst) set('idle', 'idle', L('Hazır', 'Ready'));
      break;
    case 'UserPromptSubmit':
      // a finished list makes room for the new request
      if ([...(state.todos.get(e.sid)?.items.values() ?? [])].every(t => t.status === 'completed')) state.todos.delete(e.sid);
      set('working', 'think', L('Düşünüyor', 'Thinking'));
      push(state, e.t, role, L('Yeni isteğini aldı', 'Got your new request'), '', e.sid);
      break;
    case 'PreToolUse': {
      const d = describeTool(e.tool);
      set(d.kind === 'ask' ? 'waiting' : 'working', d.kind, d.label);
      const detail = typeof e.detail === 'string' ? e.detail.slice(0, 90) : '';
      push(state, e.t, role, d.label, detail, e.sid);
      if (typeof e.to === 'string' && e.to) {
        const to = roleFor(e.to);
        remember(state, e.t, to, L('Görev aldı', 'Got a task'), detail);
        if (detail) state.task[to] = detail;
      }
      break;
    }
    case 'PostToolUse':
    case 'PostToolUseFailure':
      if (e.todo) track(state, e);
      set('working', 'think', L('Düşünüyor', 'Thinking'));
      break;
    case 'PermissionRequest':
      set('waiting', 'ask', L('Onayını bekliyor', 'Waiting for your approval'));
      push(state, e.t, role, L('Onayını bekliyor', 'Waiting for your approval'), '', e.sid);
      break;
    case 'Notification':
      if (e.note === 'permission_prompt') set('waiting', 'ask', L('Onayını bekliyor', 'Waiting for your approval'));
      break;
    case 'SubagentStart':
      set('working', 'think', L('Göreve başladı', 'Started the task'));
      push(state, e.t, role, L('Göreve başladı', 'Started the task'), '', e.sid);
      break;
    case 'SubagentStop':
      // Internal agents without a type would otherwise show up as the director finishing.
      if (inst) {
        state.instances.delete(key);
        state.done[inst.role] = e.t;
        state.finished[inst.role] = (state.finished[inst.role] || 0) + 1;
        push(state, e.t, inst.role, L('Görevini teslim etti', 'Delivered the task'), '', e.sid);
      }
      break;
    case 'Interrupt':
    case 'Stop':
      set('idle', 'idle', L('Yanıtladı', 'Answered'));
      state.done[role] = e.t;
      if (e.ev === 'Stop') state.finished[role] = (state.finished[role] || 0) + 1;
      push(state, e.t, role, L('Yanıtını verdi', 'Gave its answer'), '', e.sid);
      break;
    case 'SessionEnd':
      state.todos.delete(e.sid);
      state.turns.delete(e.sid);
      for (const [k, v] of state.instances) if (v.sid === e.sid) state.instances.delete(k);
      break;
  }
  return state;
}

// What a session's tab shows: working, waiting for the user, or idle.
export function termStatus(e) {
  if (e.ev === 'PermissionRequest' || e.note === 'permission_prompt') return 'waiting';
  if (e.ev === 'PreToolUse') return e.tool === 'AskUserQuestion' ? 'waiting' : 'working';
  if (/^(UserPromptSubmit|PostToolUse|PostToolUseFailure|SubagentStart)$/.test(e.ev)) return 'working';
  if (/^(Stop|Interrupt|SessionStart)$/.test(e.ev)) return 'idle';
  return '';
}

// The state of one terminal tab. A question stays open until the agent that asked moves on, so work by another
// agent cannot make the tab look free while a prompt is on screen.
export function trackTerm(tab, e) {
  const key = e.aid || 'main', status = termStatus(e);
  tab.asking ||= new Map();
  // a finished turn closes only its own question: another agent's prompt may still be on screen
  if (/^(Interrupt|UserPromptSubmit|SessionStart|SessionEnd)$/.test(e.ev)) tab.asking.clear();
  else if (e.ev === 'Stop') tab.asking.delete(key);
  else if (status === 'waiting') { if (e.ev !== 'Notification' || !tab.asking.size) tab.asking.set(key, e.tool || ''); }
  else if (tab.asking.has(key) && e.ev !== 'Notification') {
    const asked = tab.asking.get(key);
    if (!/^PostToolUse/.test(e.ev) || !asked || asked === e.tool) tab.asking.delete(key);
  }
  if (e.ev === 'SessionEnd') tab.claude = false;
  else if (e.ev !== 'Notification') tab.claude = true;
  if (tab.asking.size) return 'waiting';
  return e.ev === 'SessionEnd' ? 'idle' : status;
}

const RANK = { waiting: 3, working: 2, idle: 1 };

const KEEP_DETAIL_MS = 7 * 24 * 60 * 60 * 1000;

export function snapshot(state, now) {
  for (const [k, v] of state.instances) if (now - v.t > STALE_MS) state.instances.delete(k);
  const agents = {};
  for (const r of ROLES) agents[r.id] = { mode: 'idle', kind: 'idle', label: L('Hazır', 'Ready'), count: 0, jobs: [], doneAt: state.done[r.id] || 0, recent: (state.recent[r.id] || []).map(x => now - x.t > KEEP_DETAIL_MS ? { ...x, detail: '' } : x), finished: state.finished[r.id] || 0, task: state.task[r.id] || '' };
  for (const v of state.instances.values()) {
    const a = agents[v.role];
    a.count++;
    if (a.count === 1 || RANK[v.mode] > RANK[a.mode]) Object.assign(a, { mode: v.mode, kind: v.kind, label: v.label, since: v.t });
  }
  // one line per session on each desk, so that two jobs of the same specialist are not shown as one
  for (const v of state.instances.values()) {
    const jobs = agents[v.role].jobs, job = jobs.find(j => j.sid === v.sid);
    if (!job) jobs.push({ sid: v.sid, mode: v.mode, kind: v.kind, label: v.label, since: v.t, count: 1 });
    else {
      job.count++;
      if (RANK[v.mode] > RANK[job.mode]) Object.assign(job, { mode: v.mode, kind: v.kind, label: v.label, since: v.t });
    }
  }
  const todos = currentTodos(state, now);
  const busy = new Set([...state.instances.values()].map(v => v.sid));
  // a session in an office tab may rest for hours and keep its colour; the page drops it when the tab closes
  for (const [sid, x] of state.sessions) if (!busy.has(sid) && now - x.t > (x.term ? 12 : 1) * TODOS_STALE_MS) state.sessions.delete(sid);
  const sessions = [...state.sessions].map(([sid, x]) => ({ sid, project: x.project, stage: x.stage, term: x.term, color: x.color, todos: state.todos.has(sid) ? shape(state.todos.get(sid)) : null }));
  return { now, project: state.project, stage: state.stage, sessions, agents, feed: state.feed.slice(0, 14), todos, reports: [...state.reports.values()].filter(r => now - r.t < TODOS_STALE_MS) };
}
