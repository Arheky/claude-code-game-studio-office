// The terminal workspace: tabs, side by side view, new session dialog and the Claude Code screens themselves.
import { L, LOCALE } from './i18n.js';
import { connected, panelStep } from './remote.js';
import { createPhone } from './phone.js';
import { Terminal } from '../xterm/xterm.mjs';
import { FitAddon } from '../xterm/addon-fit.mjs';
import { WebglAddon } from '../xterm/addon-webgl.mjs';
import { WebLinksAddon } from '../xterm/addon-web-links.mjs';
import { Unicode11Addon } from '../xterm/addon-unicode11.mjs';
import { SearchAddon } from '../xterm/addon-search.mjs';

const $ = id => document.getElementById(id);
// the plain shell is PowerShell on Windows only
if (!navigator.userAgent.includes('Windows')) {
  const label = document.querySelector('#plain + span');
  if (label) label.textContent = L('Claude açmadan yalnız terminal', 'Terminal only, without Claude');
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const STATUS = { working: L('çalışıyor', 'working'), waiting: L('seni bekliyor', 'waiting for you'), idle: L('hazır', 'ready') };
const lasted = since => { const min = Math.floor((Date.now() - since) / 60000); return min < 1 ? '' : min < 60 ? ` ${min} ${L('dk', 'min')}` : ` ${Math.floor(min / 60)} ${L('sa', 'h')} ${min % 60} ${L('dk', 'min')}`; };
const ago = time => {
  if (!time) return '';
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(time).setHours(0, 0, 0, 0)) / 86400000);
  return days <= 0 ? L('bugün', 'today') : days === 1 ? L('dün', 'yesterday') : L(`${days} gün önce`, `${days} days ago`);
};
const stored = () => { try { return JSON.parse(localStorage.getItem('office-last')) || []; } catch { return []; } };

// Keeps tabs and line breaks, removes every other control character (escape sequences included).
const cleanPaste = text => text.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '').replace(/\n+$/, '');

const THEME = {
  background: '#0c0f1e', foreground: '#dde3fa', cursor: '#f5b544', cursorAccent: '#0c0f1e', selectionBackground: '#3a4a8a80',
  black: '#1b2036', red: '#f7768e', green: '#4fd6a0', yellow: '#f5c063', blue: '#7aa2f7', magenta: '#c4a1ff', cyan: '#62d4e3', white: '#c3cbe8',
  brightBlack: '#6b759c', brightRed: '#ff9aab', brightGreen: '#7ce8bd', brightYellow: '#ffd58a', brightBlue: '#9dbbff', brightMagenta: '#d9c2ff', brightCyan: '#93e7f2', brightWhite: '#f3f5ff',
};

const level = n => n >= 90 ? 'high' : n >= 75 ? 'mid' : '';

// The limits belong to the account, so the highest reading of any open session is the current one.
function showLimits(list) {
  const chip = document.getElementById('limits');
  const now = Date.now();
  const parts = [['five', L('5 sa', '5 h'), L('5 saatlik sınır', '5-hour limit')], ['seven', L('7 gün', '7 d'), L('7 günlük sınır', '7-day limit')]].flatMap(([key, short, long]) => {
    const best = list.map(t => t.usage?.[key]).filter(w => w && (!w.resets || w.resets > now)).sort((a, b) => b.resets - a.resets || b.used - a.used)[0];
    if (!best) return [];
    const part = document.createElement('span');
    part.className = `meter ${level(best.used)}`;
    part.style.setProperty('--full', `${best.used}%`);
    part.title = `${long}: ${L(`%${best.used} kullanıldı`, `${best.used}% used`)}${best.resets ? L(`, sıfırlanma ${new Date(best.resets).toLocaleString(LOCALE, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}`, `, resets ${new Date(best.resets).toLocaleString(LOCALE, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}`) : ''}`;
    const text = document.createElement('em'); text.textContent = `${short} ${L(`%${best.used}`, `${best.used}%`)}`;
    part.append(text, document.createElement('b'));
    return [part];
  });
  chip.replaceChildren(...parts);
  chip.hidden = !parts.length;
}

export function createTerminalWorkspace({ onLayout, demo, onTab, onTabs }) {
  // The launcher passes the key after "#"; keep it for reloads and take it out of the address.
  const fromHash = new URLSearchParams(location.hash.slice(1)).get('key');
  if (fromHash) { sessionStorage.setItem('office-key', fromHash); history.replaceState(null, '', location.pathname + location.search); }
  const key = () => sessionStorage.getItem('office-key') || '';

  const views = new Map(); // id -> { term, fit, box, queue }
  let list = [], active = '', second = '', fontSize = +localStorage.getItem('office-font') || 14;
  let layout = new URLSearchParams(location.search).get('view') || localStorage.getItem('office-layout') || 'split';
  let pair = localStorage.getItem('office-pair') === 'on';
  let known = new Set(), renaming = false, opening = false, lastPick = {};

  let noteTimer;
  const fail = (message, info) => {
    clearTimeout(noteTimer);
    $('term-error').textContent = message;
    $('term-error').hidden = !message;
    $('term-error').classList.toggle('info', !!info);
    // good news leaves by itself; an error stays until the next action
    if (info) noteTimer = setTimeout(() => fail(''), 9000);
  };
  async function api(path, body) {
    const res = await fetch(path, { method: body ? 'POST' : 'GET', headers: { 'x-office-key': key(), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    const out = await res.json();
    if (!res.ok) throw new Error(res.status === 403 ? L('Ofisi masaüstündeki "Stüdyo Ofisi" kısayolundan aç.', 'Open the office from the "Studio Office" desktop shortcut.') : out.error);
    return out;
  }

  function paste(term, raw) {
    const text = cleanPaste(raw);
    if (!text) return;
    // Claude Code and PowerShell hold a multi-line paste for editing; a program that does not would run it at once.
    if (/\n/.test(text) && !term.modes.bracketedPasteMode && !confirm(L('Birden çok satır yapıştırılacak; satırlar hemen çalışabilir. Devam edilsin mi?', 'Several lines will be pasted; they may run at once. Continue?'))) return;
    term.paste(text);
  }

  function view(id) {
    if (views.has(id)) return views.get(id);
    const box = el('div', 'screen'); box.hidden = true; $('screens').append(box);
    const term = new Terminal({ theme: THEME, fontFamily: '"Cascadia Mono", "Cascadia Code", Consolas, monospace', fontSize, lineHeight: 1.18, cursorBlink: true, scrollback: 20000, allowProposedApi: true, windowsPty: { backend: 'conpty', buildNumber: 26100 },
      linkHandler: { activate: (event, url) => open(url, '_blank', 'noopener,noreferrer') } });
    const search = new SearchAddon();
    term.loadAddon(search);
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.loadAddon(new WebLinksAddon((event, url) => open(url, '_blank', 'noopener,noreferrer')));
    term.loadAddon(new Unicode11Addon()); term.unicode.activeVersion = '11';
    const v = { term, fit, search, box, queue: Promise.resolve(), opened: false };
    const send = data => { v.queue = v.queue.then(() => api('/api/term/input', { id, data })).catch(e => fail(e.message)); };
    term.onData(send);
    term.onResize(({ cols, rows }) => api('/api/term/resize', { id, cols, rows }).catch(() => {}));
    term.attachCustomKeyEventHandler(e => {
      // a held Enter must not travel from the button that moved focus here into an open question
      if (e.key === 'Enter' && e.repeat) { e.preventDefault(); return false; }
      if (e.type !== 'keydown') return !(e.key === 'Enter' && e.shiftKey);
      if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); send('\x1b\r'); return false; } // new line, not send
      if (e.ctrlKey && e.code === 'KeyC' && term.hasSelection()) { navigator.clipboard.writeText(term.getSelection()); term.clearSelection(); return false; }
      if (e.altKey && !e.ctrlKey && /^Digit[1-9]$/.test(e.code) && list[+e.code.slice(5) - 1]) { e.preventDefault(); return false; } // tab switch, handled on the window
      if (e.ctrlKey && e.shiftKey && e.code === 'KeyF') { e.preventDefault(); $('search').hidden = false; $('query').select(); return false; }
      if (e.ctrlKey && e.code === 'KeyV') return false; // let the browser paste the clipboard text
      return true;
    });
    box.addEventListener('pointerdown', () => { if (active !== id && second === id) { second = active; active = id; render(); } });
    // Every paste goes through here: control characters are removed so clipboard text cannot act as keys.
    box.addEventListener('paste', e => { e.preventDefault(); e.stopPropagation(); paste(term, e.clipboardData.getData('text')); }, true);
    // right click: copy the selection, otherwise paste, as in Windows Terminal
    box.addEventListener('contextmenu', async e => {
      e.preventDefault();
      try {
        if (term.hasSelection()) { await navigator.clipboard.writeText(term.getSelection()); term.clearSelection(); }
        else paste(term, await navigator.clipboard.readText());
      } catch { fail(L('Panoya erişim izni gerekiyor.', 'Clipboard permission is needed.')); }
    });
    box.addEventListener('dragover', e => e.preventDefault());
    box.addEventListener('drop', async e => {
      e.preventDefault();
      for (const file of e.dataTransfer.files) {
        if (file.size > 20_000_000) { fail(L('20 MB üstü dosyanın yolunu elle yapıştır.', 'For a file over 20 MB, paste its path by hand.')); continue; }
        const data = await new Promise(r => { const reader = new FileReader(); reader.onload = () => r(reader.result.split(',')[1] || ''); reader.readAsDataURL(file); });
        try { term.paste(`"${(await api('/api/drop', { name: file.name, data })).path}" `); } catch (error) { fail(error.message); }
      }
      term.focus();
    });
    views.set(id, v);
    return v;
  }

  function show() {
    if (!views.has(active) && !list.some(t => t.id === active)) active = list.at(-1)?.id || '';
    if (second === active || !list.some(t => t.id === second)) second = list.find(t => t.id !== active)?.id || '';
    const shown = layout === 'office' ? [] : [active, pair ? second : ''].filter(Boolean);
    for (const t of list) view(t.id);
    for (const [id, v] of views) {
      v.box.hidden = !shown.includes(id);
      v.box.classList.toggle('focused', pair && shown.length > 1 && id === active);
      v.box.style.order = shown.indexOf(id);
    }
    for (const id of shown) {
      const v = views.get(id);
      if (!v.opened) {
        v.opened = true;
        v.term.open(v.box);
        try { const gl = new WebglAddon(); gl.onContextLoss(() => gl.dispose()); v.term.loadAddon(gl); } catch {}
        v.observer = new ResizeObserver(() => { if (v.box.clientWidth) v.fit.fit(); });
        v.observer.observe(v.box);
      }
      requestAnimationFrame(() => v.box.clientWidth && v.fit.fit());
    }
    $('empty').hidden = list.length > 0;
  }

  function render() {
    show();
    if (!renaming) $('tabs').replaceChildren(...list.map((t, i) => {
      const tab = el('div', `tab ${t.exited ? 'exited' : t.status}${t.id === active ? ' on' : ''}`);
      if (colors[t.id]) { tab.classList.add('tinted'); tab.style.setProperty('--s', colors[t.id]); }
      const pick = el('button', 'pick');
      pick.setAttribute('aria-pressed', t.id === active);
      pick.title = `${i < 9 ? `Alt+${i + 1}, ` : ''}${L('adını değiştirmek için çift tıkla', 'double-click to rename')}`;
      const name = el('span', '', t.name);
      pick.append(el('i'), name, el('small', '', t.exited ? L('kapandı', 'closed') : STATUS[t.status] + (t.status === 'idle' ? '' : lasted(t.since))));
      pick.onclick = () => {
        // counted here: the first click redraws the tabs, so the browser never reports a double click
        const twice = lastPick.id === t.id && performance.now() - lastPick.at < 400;
        lastPick = { id: t.id, at: performance.now() };
        if (twice) rename(t, pick, name); else selectTab(t.id);
      };
      const close = el('button', 'x', '×'); close.title = L('Oturumu kapat', 'Close session'); close.setAttribute('aria-label', L(`${t.name} oturumunu kapat`, `Close session ${t.name}`));
      close.onclick = () => {
        if (t.exited || close.dataset.armed) return api('/api/term/close', { id: t.id }).catch(e => fail(e.message));
        close.dataset.armed = 1; close.textContent = L('Kapat?', 'Close?'); setTimeout(() => { delete close.dataset.armed; close.textContent = '×'; }, 3000);
      };
      const full = t.usage?.context;
      if (!t.exited && Number.isFinite(full)) {
        const meter = el('span', `meter ${level(full)}`);
        meter.title = L(`Bağlam %${full} dolu`, `Context ${full}% full`);
        meter.style.setProperty('--full', `${full}%`);
        meter.append(el('b'), el('em', '', L(`%${full}`, `${full}%`)));
        pick.append(meter);
      }
      tab.append(pick, close);
      return tab;
    }));
    showLimits(list);
    const waiting = list.filter(t => t.status === 'waiting').length;
    document.title = waiting ? L(`(${waiting} bekliyor) Stüdyo Ofisi`, `(${waiting} waiting) Studio Office`) : L('Stüdyo Ofisi', 'Studio Office');
    for (const b of document.querySelectorAll('[data-layout]')) b.setAttribute('aria-pressed', b.dataset.layout === layout);
    $('b-mic').hidden = $('b-phone').hidden = $('b-rewind').hidden = !demo && !list.some(t => t.id === active && t.claude && !t.exited);
    $('b-pair').setAttribute('aria-pressed', pair);
    $('b-pair').disabled = list.length < 2;
  }

  let colors = {};
  // a tab the user asked for, as opposed to one the office switched to by itself
  const selectTab = id => { go(id); onTab?.(id, true); };

  function go(id) {
    if (pair && id === second) second = active;
    active = id;
    if (layout === 'office') setLayout('split'); else render();
    views.get(id)?.term.focus();
    onTab?.(id, false);
  }
  function rename(t, pick, name) {
    renaming = true;
    const input = el('input'); input.value = t.name; input.maxLength = 32; input.setAttribute('aria-label', L('Sekme adı', 'Tab name'));
    name.replaceWith(input); input.focus(); input.select();
    const done = save => {
      if (!renaming) return;
      renaming = false;
      if (save && input.value.trim()) api('/api/term/rename', { id: t.id, name: input.value }).catch(e => fail(e.message));
      render(); views.get(t.id)?.term.focus();
    };
    input.onkeydown = e => {
      e.stopPropagation();
      if (e.key !== 'Enter' && e.key !== 'Escape') return;
      e.preventDefault(); // or the same key press lands in the terminal that gets focus next
      done(e.key === 'Enter');
    };
    input.onclick = e => e.stopPropagation();
    input.onblur = () => done(true);
  }

  // Tell the user when a session needs them or has finished while they are elsewhere.
  function notify(t, text) {
    if (document.hasFocus() || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const note = new Notification(`${t.name}: ${text}`, { icon: 'icon.svg', tag: t.id });
    note.onclick = () => { window.focus(); go(t.id); note.close(); };
  }

  function setLayout(next) {
    layout = next;
    localStorage.setItem('office-layout', next);
    document.body.dataset.layout = next;
    render();
    onLayout(next);
  }

  // start screen: one card per project, and the way back to yesterday's sessions
  async function projects() {
    return demo ? [{ id: '.', name: 'Claude', stage: '', updated: 0 }, { id: 'a', name: L('Örnek Oyun', 'Sample Game'), stage: L('2 Dikey kesit', '2 Vertical slice'), updated: Date.now() }, { id: 'b', name: L('İkinci Oyun', 'Second Game'), stage: L('1 Ön yapım', '1 Pre-production'), updated: Date.now() - 86400000 * 3 }]
      : api('/api/projects');
  }
  function card(p, pick) {
    const b = el('button', 'project'); b.type = 'button';
    b.append(el('strong', '', p.id === '.' ? L('Stüdyo ana klasörü', 'Studio home folder') : p.name), el('small', '', p.id === '.' ? L('Genel işler, yeni fikirler', 'General work, new ideas') : p.stage || L('Aşama kaydı yok', 'No stage recorded')), el('em', '', ago(p.updated)));
    b.onclick = () => pick(p);
    return b;
  }
  async function home() {
    let all;
    try { all = await projects(); } catch (e) { fail(e.message); return; }
    all.sort((a, b) => (a.id === '.') - (b.id === '.') || b.updated - a.updated);
    $('home-projects').replaceChildren(...all.map(p => card(p, x => start({ projectId: x.id }))));
    const last = stored().filter(id => all.some(p => p.id === id));
    $('restore').hidden = !last.length;
    $('restore').textContent = last.length > 1 ? L(`Kaldığın yerden devam et (${last.length} oturum)`, `Continue where you left off (${last.length} sessions)`) : `${L('Kaldığın yerden devam et', 'Continue where you left off')}: ${all.find(p => p.id === last[0])?.name ?? ''}`;
    $('restore').disabled = false;
    $('restore').onclick = async () => {
      $('restore').disabled = true;
      for (const id of last) await start({ projectId: id, resume: 'continue' });
      $('restore').disabled = false;
    };
  }
  async function choose() {
    fail('');
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission();
    let all;
    try { all = await projects(); } catch (e) { fail(e.message); if (layout === 'office') setLayout('split'); return; }
    all.sort((a, b) => (a.id === '.') - (b.id === '.') || b.updated - a.updated);
    $('projects').replaceChildren(...all.map(p => card(p, x => start({ projectId: x.id, resume: $('resume').checked, plain: $('plain').checked }))));
    $('folder').value = ''; $('dialog-error').hidden = true;
    $('dialog').showModal();
  }
  async function start(what) {
    if (opening) return;
    opening = true;
    fail('');
    const probe = views.get(active)?.term;
    try {
      const { id } = await api('/api/term/open', { ...what, cols: probe?.cols || 100, rows: probe?.rows || 34 });
      if ($('dialog').open) $('dialog').close();
      $('resume').checked = false; $('plain').checked = false;
      if (pair) second = active;
      active = id;
      if (!list.some(t => t.id === id)) list.push({ id, name: '…', status: 'idle', exited: false });
      if (layout === 'office') setLayout('split'); else render();
      views.get(id).term.focus();
    } catch (e) {
      if (!$('dialog').open) fail(e.message);
      else { $('dialog-error').textContent = e.message; $('dialog-error').hidden = false; }
    } finally { opening = false; }
  }
  $('new-game').onsubmit = e => { e.preventDefault(); if ($('folder').value.trim()) start({ folder: $('folder').value, plain: $('plain').checked }); };
  for (const b of document.querySelectorAll('[data-new]')) b.onclick = choose;
  $('cancel').onclick = () => $('dialog').close();

  for (const b of document.querySelectorAll('[data-layout]')) b.onclick = () => setLayout(b.dataset.layout);
  $('b-pair').onclick = () => { pair = !pair; localStorage.setItem('office-pair', pair ? 'on' : 'off'); if (layout === 'office') setLayout('terminal'); else render(); };
  const zoom = step => {
    fontSize = Math.max(10, Math.min(24, fontSize + step)); localStorage.setItem('office-font', fontSize);
    for (const v of views.values()) { v.term.options.fontSize = fontSize; if (v.opened && v.box.clientWidth) v.fit.fit(); }
  };
  $('b-smaller').onclick = () => zoom(-1);
  $('b-larger').onclick = () => zoom(1);

  const find = back => { const v = views.get(active); if (v) v.search[back ? 'findPrevious' : 'findNext']($('query').value, { incremental: false }); };
  const closeSearch = () => { $('search').hidden = true; views.get(active)?.term.focus(); };
  $('search').onsubmit = e => { e.preventDefault(); find(true); };
  $('query').onkeydown = e => { if (e.key === 'Escape') closeSearch(); if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); find(false); } };
  $('search-close').onclick = closeSearch;

  // Full screen with the keyboard handed to the terminal: Ctrl+W, Ctrl+T and Ctrl+N reach Claude Code too.
  $('b-full').onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    setLayout('terminal');
    await document.documentElement.requestFullscreen();
    await navigator.keyboard?.lock?.();
    views.get(active)?.term.focus();
  };
  document.onfullscreenchange = () => { if (!document.fullscreenElement) navigator.keyboard?.unlock?.(); $('b-full').setAttribute('aria-pressed', !!document.fullscreenElement); };
  // Outside full screen the browser keeps Ctrl+W: ask before it closes a window with live sessions.
  addEventListener('beforeunload', e => { if (list.some(t => !t.exited)) e.preventDefault(); });
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', e => e.preventDefault()); // a missed drop must not navigate away

  // drag the edge between the office and the terminal
  const setShare = share => { const s = Math.max(.34, Math.min(.75, share)); document.body.style.setProperty('--dock', `${(s * 100).toFixed(1)}vw`); localStorage.setItem('office-share', s); onLayout(layout); };
  $('grip').onpointerdown = e => {
    $('grip').setPointerCapture(e.pointerId);
    $('grip').onpointermove = m => setShare(1 - m.clientX / innerWidth);
    $('grip').onpointerup = $('grip').onpointercancel = () => { $('grip').onpointermove = null; };
  };
  $('grip').onkeydown = e => { const step = { ArrowLeft: .03, ArrowRight: -.03 }[e.key]; if (step) setShare($('dock').offsetWidth / innerWidth + step); };
  const share = +localStorage.getItem('office-share');
  if (share) document.body.style.setProperty('--dock', `${share * 100}vw`);

  // output stream; reconnects by itself
  async function stream() {
    for (;;) {
      try {
        const res = await fetch('/api/term/stream', { headers: { 'x-office-key': key() } });
        if (res.status === 403) { fail(L('Terminal için ofisi masaüstündeki "Stüdyo Ofisi" kısayolundan aç.', 'To use the terminal, open the office from the "Studio Office" desktop shortcut.')); return; }
        for (const v of views.values()) v.term.reset();
        fail('');
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let rest = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          const lines = (rest + value).split('\n');
          rest = lines.pop();
          for (const l of lines) if (l) { const m = JSON.parse(l); view(m.id).term.write(m.data); }
        }
      } catch {}
      fail(L('Sunucu bağlantısı koptu, yeniden deneniyor…', 'Lost the connection to the server, retrying…'));
      await new Promise(r => setTimeout(r, 1500));
    }
  }

  function update(next) {
    for (const t of next) {
      const before = list.find(x => x.id === t.id);
      if (before && t.status === 'waiting' && before.status !== 'waiting') notify(t, L('seni bekliyor', 'is waiting for you'));
      if (before && t.status === 'idle' && before.status === 'working' && Date.now() - before.since > 20000) notify(t, L('işini bitirdi', 'has finished'));
    }
    const emptied = list.length && !next.length;
    list = next;
    for (const id of known) if (!next.some(t => t.id === id)) { const v = views.get(id); v?.observer?.disconnect(); v?.term.dispose(); v?.box.remove(); views.delete(id); }
    known = new Set(next.map(t => t.id));
    // remember what is open, so a restart can bring it back
    const open = [...new Set(next.filter(t => !t.exited && t.projectId).map(t => t.projectId))];
    if (open.length) localStorage.setItem('office-last', JSON.stringify(open));
    if (emptied) home();
    render();
    onTabs?.();
  }

  addEventListener('keydown', e => {
    const n = e.altKey && !e.ctrlKey && /^Digit([1-9])$/.exec(e.code)?.[1];
    if (n && list[n - 1]) { e.preventDefault(); selectTab(list[n - 1].id); }
  });
  $('b-help').onclick = () => $('help').showModal();
  $('help-close').onclick = () => $('help').close();
  setInterval(() => list.some(t => t.status !== 'idle') && render(), 30000);
  home();

  document.body.dataset.layout = layout;
  render();
  if (!demo) stream();
  // the header counter jumps to whoever is waiting
  const attend = () => {
    const t = list.find(x => x.status === 'waiting' && !x.exited);
    if (!t) return false;
    go(t.id);
    const box = views.get(t.id)?.box;
    if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
    return true;
  };
  // Types a task opening into a running Claude session. Nothing is sent: there is no line break in it.
  // With a project id, the text only goes to a session of that project.
  function give(text, projectId) {
    // only the tab in front: typing into another one could reach a different project
    const target = list.find(t => t.id === active);
    if (!target || target.exited || !target.projectId) return { ok: false, why: L('Öndeki sekmede Claude oturumu yok. Bir proje aç ya da Claude sekmesine geç.', 'The front tab has no Claude session. Open a project or switch to a Claude tab.') };
    if (!target.claude) return { ok: false, why: L('Claude bu sekmede hazır değil. Açılmasını bekle ya da yeniden başlat.', 'Claude is not ready in this tab. Wait for it to open or restart it.') };
    if (projectId && target.projectId !== projectId) return { ok: false, why: L('Öndeki sekme başka bir projede. Önce bu projenin oturumuna geç ya da bir tane aç.', 'The front tab is another project. Switch to a session of this project, or open one.') };
    // a session showing a question would read typed characters as the answer
    if (target.status === 'waiting') return { ok: false, why: L('Oturum senden yanıt bekliyor. Önce onu yanıtla.', 'The session is waiting for your answer. Answer it first.') };
    go(target.id);
    // invisible characters would travel as the user's own words, and "@path" would attach a file unseen
    const plain = cleanPaste(text).replace(/[\n\u2028\u2029]/g, ' ').replace(/[\p{Cf}\u{E0100}-\u{E01EF}]/gu, '').replace(/@/g, '＠');
    view(target.id).term.paste(plain + (plain.endsWith(' ') ? '' : ' '));
    return { ok: true, name: target.name };
  }
  // Voice typing belongs to Claude Code, which records and transcribes by itself; the button presses its key.
  const type = (id, data) => api('/api/term/input', { id, data });
  const ready = () => {
    const target = list.find(t => t.id === active);
    if (!target || target.exited || !target.claude) return fail(L('Bunun için öndeki sekmede açık bir Claude oturumu olmalı.', 'This needs a Claude session in the front tab.'));
    // a space or Enter would answer an open question
    if (target.status === 'waiting') return fail(L('Oturum senden yanıt bekliyor. Önce onu yanıtla.', 'The session is waiting for your answer. Answer it first.'));
    return target;
  };
  const idle = target => {
    if (target.status === 'idle') return target;
    fail(L('Oturum çalışıyor. İşi bitince yeniden dene.', 'The session is busy. Try again when it has finished.'));
  };
  // checked again after every pause: a question may have opened, or the user switched tabs
  const still = id => { const target = ready(); return target?.id === id && target; };
  $('b-mic').onclick = async () => {
    if (demo) return fail(L('Bu demo: gerçek oturumda bu düğmeye basıp konuşursun, tekrar basınca gönderilir.', 'This is the demo: in a real session you press, talk, and press again to send.'), true);
    const target = ready();
    if (!target) return;
    try {
      const voice = await api('/api/voice');
      if (!still(target.id)) return;
      go(target.id);
      // while Claude works, a space only adds to the next message, so the microphone stays usable
      if (voice.enabled && voice.mode === 'tap') { fail(''); await type(target.id, ' '); return; }
      const hint = $('voice-lang');
      hint.hidden = LOCALE.slice(0, 2) !== 'tr' || !!voice.language;
      hint.textContent = 'Dil ayarın boş: Claude Code İngilizce dinler. Türkçe için /config içinde Language değerini turkish yap.';
      $('voice').showModal();
    } catch (e) { fail(e.message); }
  };
  $('voice-no').onclick = () => $('voice').close();
  // Enter is sent on its own: together with the text it would count as part of a paste
  async function command(line, done) {
    const target = ready();
    if (!target || !idle(target)) return;
    try {
      await type(target.id, line);
      await new Promise(go => setTimeout(go, 400));
      const now = still(target.id);
      if (!now || !idle(now)) return;
      await type(target.id, '\r');
      views.get(target.id)?.term.focus();
      fail(done, true);
    } catch (e) { fail(e.message); }
  }
  $('voice-yes').onclick = () => { $('voice').close(); command('/voice tap', L('Komut gönderildi. Claude Code onayladıysa mikrofona bas, konuş, tekrar bas.', 'Command sent. If Claude Code confirmed it, press the microphone, talk, press again.')); };
  // Remote Control belongs to Claude Code too, including its own first-time confirmation in the terminal
  const lines = (id, visibleOnly) => {
    const term = views.get(id)?.term;
    if (!term) return [];
    const buffer = term.buffer.active, from = visibleOnly ? buffer.baseY : Math.max(0, buffer.length - 2000);
    return Array.from({ length: buffer.length - from }, (_, i) => buffer.getLine(from + i)?.translateToString(true) ?? '');
  };
  const pause = ms => new Promise(done => setTimeout(done, ms));
  function paintPhone() {
    const on = connected(lines(active)), button = $('b-phone');
    const label = on ? L('Telefon bağlantısını kes', 'Disconnect the phone') : L('Telefondan devam et', 'Continue on your phone');
    button.classList.toggle('on', on);
    button.title = label;
    button.setAttribute('aria-label', label);
  }
  setInterval(paintPhone, 1500);
  // /rc opens Claude Code's status panel; walk to "Disconnect" and confirm only when the cursor is on it
  async function disconnect() {
    const id = active;
    await command('/rc', '');
    for (let i = 0; i < 8; i++) {
      await pause(500);
      const target = still(id);
      if (!target || !idle(target)) return;
      const step = panelStep(lines(id, true));
      if (step === 'up') await type(id, '\x1b[A');
      if (step === 'enter') {
        await type(id, '\r');
        await pause(1500);
        paintPhone();
        return connected(lines(id)) ? fail(L('Bağlantı kesilemedi; terminaldeki panelden seç.', 'Could not disconnect; choose it in the panel in the terminal.')) : fail(L('Telefon bağlantısı kesildi.', 'The phone is disconnected.'), true);
      }
    }
    fail(L('Panel tanınamadı. Terminalde "Disconnect this session" satırını seç.', 'The panel was not recognised. Choose "Disconnect this session" in the terminal.'));
  }
  function askPhone() {
    const on = connected(lines(active));
    $('phone-title').textContent = on ? L('Telefon bağlantısı kesilsin mi?', 'Disconnect the phone?') : L('Telefondan devam edilsin mi?', 'Continue on your phone?');
    $('phone-text').textContent = on
      ? L('Bu oturum telefondan artık yönetilemez. Bilgisayardaki konuşma açık kalır. Terminaldeki giriş satırı boş olmalı.', 'The phone can no longer steer this session. The conversation stays open on this computer. Make sure the input line is empty.')
      : L('Öndeki oturuma /rc (Remote Control) gönderilir. Sonra aynı hesapla giriş yaptığın telefonundaki Claude uygulamasından yönetebilirsin; bu bilgisayar açık kalmalı. Konuşma Anthropic üzerinden aktarılır. Terminaldeki giriş satırı boş olmalı: orada kalan yazı da gönderilir.', 'This sends /rc (Remote Control) to the session in front. You can then steer it from the Claude app on your phone, signed in to the same account, while this computer stays on. The conversation is relayed through Anthropic. Make sure the input line is empty: text left there is sent along.');
    $('phone-yes').textContent = on ? L('Bağlantıyı kes', 'Disconnect') : L('Bağlan', 'Connect');
    $('phone-yes').dataset.action = on ? 'off' : 'on';
    $('phone').showModal();
  }
  $('b-phone').onclick = () => {
    if (demo) return fail(L('Bu demo: gerçek oturumda bu düğme oturumu telefonundan sürdürmeni sağlar.', 'This is the demo: in a real session this button lets you carry on from your phone.'), true);
    if (ready()) askPhone();
  };
  // Rewinding is Claude Code's own menu; the button only opens it, the user picks the point (Esc cancels)
  $('b-rewind').onclick = () => {
    if (demo) return fail(L('Bu demo: gerçek oturumda bu düğme Claude Code’un geri alma menüsünü açar.', 'This is the demo: in a real session this button opens Claude Code’s rewind menu.'), true);
    if (!ready()) return;
    $('phone-title').textContent = L('Geri alma menüsü açılsın mı?', 'Open the rewind menu?');
    $('phone-text').textContent = L('Öndeki oturuma /rewind gönderilir. Claude Code açılan menüde dönmek istediğin noktayı sorar; Esc ile vazgeçersin. Komutla silinen ya da değiştirilen dosyalar geri gelmez. Terminaldeki giriş satırı boş olmalı.', 'This sends /rewind to the session in front. Claude Code asks in its menu which point to return to; Esc cancels. Files removed or changed by shell commands do not come back. Make sure the input line is empty.');
    $('phone-yes').textContent = L('Menüyü aç', 'Open the menu');
    $('phone-yes').dataset.action = 'rewind';
    $('phone').showModal();
  };
  $('phone-no').onclick = () => $('phone').close();
  $('phone-yes').onclick = () => {
    $('phone').close();
    if ($('phone-yes').dataset.action === 'off') return disconnect();
    if ($('phone-yes').dataset.action === 'rewind') return command('/rewind', L('Menü terminalde: noktayı ok tuşlarıyla seç, Esc ile vazgeç.', 'The menu is in the terminal: pick a point with the arrow keys, Esc cancels.'));
    command('/rc', L('Komut gönderildi. Claude Code onay sorarsa terminalde yanıtla; telefonda Claude uygulamasında Code bölümünden aç.', 'Command sent. If Claude Code asks, answer in the terminal; on the phone open it under Code in the Claude app.'));
  };
  const phonePanel = createPhone({
    demo, api, key, fail,
    // typed into the session in front, not sent: the user writes what to do with it
    paste: text => { const view = views.get(active); if (!view) return fail(L('Önce bir oturum aç.', 'Open a session first.')); go(active); view.term.paste(text); },
  });

  return {
    mirrored: state => phonePanel.changed(state),
    give,
    project: () => { const t = list.find(x => x.id === active); return t?.projectId || t?.play || ''; },
    say: text => fail(text, true),
    tabs: () => list,
    pick: id => { if (list.some(t => t.id === id)) selectTab(id); },
    paint: next => { if (JSON.stringify(next) === JSON.stringify(colors)) return; colors = next; render(); },
    session: () => { const t = list.find(x => x.id === active); return t ? { project: t.projectId, status: t.status, claude: t.claude, exited: t.exited } : null; },
    show: id => { if (list.some(t => t.id === id)) go(id); },
    attend,
    update,
    key,
    get layout() { return layout; },
    // width of the window that the terminal covers, so the camera can frame the office beside it
    covered: () => layout === 'split' ? $('dock').offsetWidth + 12 : 0,
  };
}
