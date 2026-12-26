// A small Markdown reader for the studio's own reports. Builds elements and only ever sets text,
// so nothing written in a file can run.
const el = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };

function inline(parent, text) {
  for (const part of text.replace(/\[([^\[\]]*)\]\([^()]*\)/g, '$1').split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) parent.append(el('b', part.slice(2, -2)));
    else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) parent.append(el('code', part.slice(1, -1)));
    else if (part) parent.append(part);
  }
  return parent;
}

const rule = line => /^[\s:|-]+$/.test(line) && line.includes('-');
function uncomment(text) {
  let out = '', at = 0;
  for (;;) {
    const open = text.indexOf('<!--', at), close = open < 0 ? -1 : text.indexOf('-->', open + 4);
    if (close < 0) return out + text.slice(at);
    out += text.slice(at, open);
    at = close + 3;
  }
}
const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

export function markdown(source) {
  // cut long lines: a report is for reading, and no file may freeze the page
  const out = el('div'), lines = uncomment(source).split(/\r?\n/).map(l => l.length > 4000 ? `${l.slice(0, 4000)}…` : l);
  let list = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const head = line.match(/^(#{1,6})\s+(.*)$/), item = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (!item) list = null;
    if (!line.trim() || /^\s*([-*_])\1{2,}\s*$/.test(line)) continue;
    if (/^\s*```/.test(line)) {
      const code = [];
      while (++i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i]);
      out.append(el('pre', code.join('\n')));
    } else if (head) out.append(inline(el(`h${Math.min(6, head[1].length + 2)}`), head[2]));
    else if (item) {
      const tag = /\d/.test(item[2]) ? 'ol' : 'ul';
      if (!list || list.tagName.toLowerCase() !== tag) out.append(list = el(tag));
      const li = inline(el('li'), item[3].replace(/^\[ \]/, '☐').replace(/^\[[xX]\]/, '☑'));
      if (item[1].length > 1) li.className = 'nested';
      list.append(li);
    } else if (line.trim().startsWith('|')) {
      const table = el('table');
      let header = rule(lines[i + 1] ?? '');
      for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
        if (rule(lines[i])) continue;
        const tr = el('tr');
        tr.append(...cells(lines[i]).map(c => inline(el(header ? 'th' : 'td'), c)));
        table.append(tr);
        header = false;
      }
      i--;
      const wrap = el('div'); wrap.className = 'scroll'; wrap.append(table); out.append(wrap);
    } else if (line.startsWith('>')) out.append(inline(el('blockquote'), line.replace(/^>\s?/, '')));
    else {
      const last = out.lastChild;
      if (last?.tagName === 'P' && lines[i - 1]?.trim()) { last.append(' '); inline(last, line.trim()); }
      else out.append(inline(el('p'), line.trim()));
    }
  }
  return out;
}
