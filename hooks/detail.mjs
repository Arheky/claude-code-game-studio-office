// One short line saying what a tool call is about. Never the command itself, file contents, a full path, a prompt,
// a search pattern, a web query or a result: file names, and the short descriptions Claude writes for its own steps.
// A line that looks as if it could carry a secret or personal data is dropped whole, not masked.
const base = p => String(p || '').split(/[\\/]/).filter(Boolean).pop() || '';
const host = u => { try { return new URL(u).hostname; } catch { return ''; } };

const RISKY = [
  /pass(word|wd|phrase)|pwd|parola|şifre|sifre|token|secret|credential|api.?key|authorization|bearer|private.?key/iu,
  /[a-z][a-z0-9+.-]{0,20}:\/\/\S{0,200}@/i, // credentials inside a URL
  /(AKIA|ASIA)[A-Z0-9]{8}|gh[pousr]_[A-Za-z0-9]|xox[a-z]-|\bsk-/,
  /(\d[ -]?){9}/, // card, phone and account numbers
  /[^\s@]{1,64}@[^\s@]{1,200}\.[a-z]{2}/i, // mail addresses
  /[a-z]:[\\/]|~[\\/]|[\\/](Users|home)[\\/]/i, // paths that name the user
  /(?=[A-Za-z_+=\/-]{0,60}\d)[A-Za-z0-9_+=\/-]{24}/, // long keys
];

export function scrub(text) {
  const line = String(text || '').slice(0, 400)
    .replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ')
    .replace(/https?:\/\/\S+/gi, u => RISKY[1].test(u) ? u : host(u))
    .trim();
  return RISKY.some(re => re.test(line)) ? '' : line.slice(0, 90);
}

// What a change to Claude's task list looks like to the office: the step's title, scrubbed, and its state.
export function todoOf(tool = '', input = {}, response = {}) {
  const hidden = process.env.STUDIO_OFFICE_DETAIL === '0';
  const text = s => (!hidden && scrub(s)) || '•••';
  const status = s => ['pending', 'in_progress', 'completed', 'deleted'].includes(s) ? s : undefined;
  if (tool === 'TaskCreate' && response?.task?.id) return { id: String(response.task.id).slice(0, 12), text: text(input?.subject), status: 'pending' };
  if (tool === 'TaskUpdate' && input?.taskId) return { id: String(input.taskId).slice(0, 12), text: input.subject ? text(input.subject) : undefined, status: status(input.status) };
  if (tool === 'TodoWrite' && Array.isArray(input?.todos)) return { all: input.todos.slice(0, 30).map(t => ({ text: text(t?.content), status: status(t?.status) || 'pending' })) };
  return undefined;
}

export function detailOf(tool = '', input = {}) {
  if (process.env.STUDIO_OFFICE_DETAIL === '0') return '';
  const i = input && typeof input === 'object' ? input : {};
  if (/^(Edit|Write|Read|NotebookEdit)$/.test(tool)) return scrub(base(i.file_path || i.notebook_path));
  if (/^(Grep|Glob)$/.test(tool)) return scrub(base(i.path));
  if (/^(Bash|PowerShell|Monitor|Agent|Task)$/.test(tool)) return scrub(i.description);
  if (tool === 'WebFetch') return host(i.url);
  if (tool === 'Skill') return scrub(i.skill);
  if (tool.startsWith('mcp__')) return scrub(tool.split('__').pop().replaceAll('_', ' '));
  return '';
}
