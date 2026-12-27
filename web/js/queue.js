// The work queue: things lined up for later. When the session in front is free, the office offers
// the next one; nothing is ever typed without a click, and nothing is ever sent.
import { L } from './i18n.js';

const KEY = 'office-queue';
const read = () => { try { const q = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(q) ? q : []; } catch { return []; } };
const write = q => localStorage.setItem(KEY, JSON.stringify(q.slice(0, 50)));

export function createQueue({ demo, session, give }) {
  const bar = document.getElementById('queue-bar');
  const [label, send, later, drop] = bar.children;
  let shown = null;

  function paint() {
    const t = demo ? null : session();
    const mine = t && t.claude && !t.exited && t.status === 'idle' ? read().filter(i => i.project === t.project) : [];
    shown = mine[0] ?? null;
    bar.hidden = !shown;
    if (!shown) return;
    label.textContent = `${L('Sırada', 'Next in line')}${mine.length > 1 ? ` (1/${mine.length})` : ''}: ${shown.text}`;
    label.title = shown.text;
  }
  const without = item => read().filter(i => i.id !== item.id);

  send.onclick = () => {
    const item = shown, result = item && give(item.prompt, item.project);
    if (result?.ok) write(without(item));
    else if (result) label.textContent = result.why;
    if (result?.ok) paint();
  };
  later.onclick = () => { if (shown) write([...without(shown), shown]); paint(); };
  drop.onclick = () => { if (shown) write(without(shown)); paint(); };
  setInterval(paint, 1500);

  return {
    add(project, text, prompt) {
      const q = read();
      if (q.some(i => i.project === project && i.prompt === prompt)) return false;
      write([...q, { id: `${Date.now()}-${q.length}`, project, text, prompt }]);
      paint();
      return true;
    },
  };
}
