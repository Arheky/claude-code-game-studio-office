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
  return { instances: new Map(), feed: [], done: {}, recent: {}, finished: {}, task: {}, todos: new Map(), project: '', stage: '', seq: 0 };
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

function currentTodos(state, now) {
  let best;
  for (const [sid, list] of state.todos) {
    if (now - list.t > TODOS_STALE_MS || !list.items.size) state.todos.delete(sid);
    else if (!best || list.t > best.t) best = list;
  }
  if (!best) return null;
  const items = [...best.items.values()];
  return { done: items.filter(t => t.status === 'completed').length, total: items.length, items };
}

const nameOf = role => ROLES.find(r => r.id === role)?.name ?? role;

// per desk: the last things done there, with what each step was about
function remember(state, t, role, text, detail = '') {
  const list = state.recent[role] ||= [];
  if (list[0]?.text === text && list[0].detail === detail && t - list[0].t < 20000) return;
  list.unshift({ t, text, detail });
  list.length = Math.min(list.length, 12);
}

function push(state, t, role, text, detail) {
  remember(state, t, role, text, detail);
  const last = state.feed[0];
  if (last && last.role === role && last.text === text && t - last.t < 20000) return;
  state.feed.unshift({ id: ++state.seq, t, role, who: nameOf(role), text });
  state.feed.length = Math.min(state.feed.length, 40);
}

export function apply(state, e) {
  if (!e || typeof e.ev !== 'string' || !Number.isFinite(e.t)) return state;
  if (e.project) state.project = e.project;
  if (e.stage) state.stage = e.stage;
  const role = roleFor(e.agent);
  const key = `${e.sid}/${e.aid || 'main'}`;
  const set = (mode, kind, label) => state.instances.set(key, { sid: e.sid, role, mode, kind, label, t: e.t });
  const inst = state.instances.get(key);

  switch (e.ev) {
    case 'SessionStart':
      if (!inst) set('idle', 'idle', L('Hazır', 'Ready'));
      break;
    case 'UserPromptSubmit':
      // a finished list makes room for the new request
      if ([...(state.todos.get(e.sid)?.items.values() ?? [])].every(t => t.status === 'completed')) state.todos.delete(e.sid);
      set('working', 'think', L('Düşünüyor', 'Thinking'));
      push(state, e.t, role, L('Yeni isteğini aldı', 'Got your new request'));
      break;
    case 'PreToolUse': {
      const d = describeTool(e.tool);
      set(d.kind === 'ask' ? 'waiting' : 'working', d.kind, d.label);
      const detail = typeof e.detail === 'string' ? e.detail.slice(0, 90) : '';
      push(state, e.t, role, d.label, detail);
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
      push(state, e.t, role, L('Onayını bekliyor', 'Waiting for your approval'));
      break;
    case 'Notification':
      if (e.note === 'permission_prompt') set('waiting', 'ask', L('Onayını bekliyor', 'Waiting for your approval'));
      break;
    case 'SubagentStart':
      set('working', 'think', L('Göreve başladı', 'Started the task'));
      push(state, e.t, role, L('Göreve başladı', 'Started the task'));
      break;
    case 'SubagentStop':
      // Internal agents without a type would otherwise show up as the director finishing.
      if (inst) {
        state.instances.delete(key);
        state.done[inst.role] = e.t;
        state.finished[inst.role] = (state.finished[inst.role] || 0) + 1;
        push(state, e.t, inst.role, L('Görevini teslim etti', 'Delivered the task'));
      }
      break;
    case 'Interrupt':
    case 'Stop':
      set('idle', 'idle', L('Yanıtladı', 'Answered'));
      state.done[role] = e.t;
      if (e.ev === 'Stop') state.finished[role] = (state.finished[role] || 0) + 1;
      push(state, e.t, role, L('Yanıtını verdi', 'Gave its answer'));
      break;
    case 'SessionEnd':
      state.todos.delete(e.sid);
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
  for (const r of ROLES) agents[r.id] = { mode: 'idle', kind: 'idle', label: L('Hazır', 'Ready'), count: 0, doneAt: state.done[r.id] || 0, recent: (state.recent[r.id] || []).map(x => now - x.t > KEEP_DETAIL_MS ? { ...x, detail: '' } : x), finished: state.finished[r.id] || 0, task: state.task[r.id] || '' };
  for (const v of state.instances.values()) {
    const a = agents[v.role];
    a.count++;
    if (a.count === 1 || RANK[v.mode] > RANK[a.mode]) Object.assign(a, { mode: v.mode, kind: v.kind, label: v.label, since: v.t });
  }
  const sessions = new Set([...state.instances.values()].map(v => v.sid)).size;
  return { now, project: state.project, stage: state.stage, sessions, agents, feed: state.feed.slice(0, 14), todos: currentTodos(state, now) };
}
