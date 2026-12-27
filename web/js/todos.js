// Claude's own task list, live over the office: what is done, what is on the desk now, what is next.
import { L } from './i18n.js';

const el = (tag, cls, text) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, text === undefined ? {} : { textContent: text });
const SHOWN = 6;

export function createTodos() {
  const root = document.getElementById('todos');
  let open = localStorage.getItem('office-todos') !== 'closed', last = '';
  return function render(todos) {
    const key = JSON.stringify(todos ?? null) + open;
    if (key === last) return;
    last = key;
    root.hidden = !todos?.items.length;
    if (root.hidden) return;
    const head = el('button', 'todos-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', open);
    head.append(el('b', '', [L('Görevler', 'Tasks'), todos.of].filter(Boolean).join(' · ')), el('span', '', `${todos.done}/${todos.total}`), el('i', '', open ? '▾' : '▸'));
    head.onclick = () => { open = !open; localStorage.setItem('office-todos', open ? 'open' : 'closed'); render(todos); };
    const bar = el('div', 'todos-bar'), fill = el('i');
    fill.style.width = `${Math.round(todos.done / todos.total * 100)}%`;
    bar.append(fill);
    const list = el('ul');
    // keep the running step in view: start one finished step before it
    const from = Math.max(0, Math.min(todos.items.findIndex(t => t.status !== 'completed') - 1, todos.items.length - SHOWN));
    for (const t of todos.items.slice(from, from + SHOWN)) list.append(el('li', t.status, t.text));
    root.replaceChildren(head, bar, ...(open ? [list] : []));
  };
}
