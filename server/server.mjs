// Local-only server: serves the office page, streams state, and runs the terminals shown in it.
// Binds 127.0.0.1. Terminals need the office key, which is handed to the page by the launcher, never over HTTP.
import { L, LANG } from '../web/js/i18n.js';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createState, apply, snapshot, trackTerm } from './state.mjs';
import { createTerminals, describeProjects, listProjects } from './term.mjs';
import { addIdea, readIdeas } from './ideas.mjs';
import { addFinding, findingImage, readFindings, setStatus } from './findings.mjs';
import { createHistory } from './history.mjs';
import { createJournal } from './journal.mjs';
import { readBoard, readRecord } from './board.mjs';
import { createMirror } from './mirror.mjs';
import { createPhone } from './phone.mjs';
import { cleanCommand, createPlay, suggest, scriptOf } from './play.mjs';
import { createUpdates } from './updates.mjs';
import { createAlbum } from './album.mjs';

const PORT = Number(process.env.STUDIO_OFFICE_PORT || 4517);
const DIR = process.env.STUDIO_OFFICE_DIR || path.join(os.homedir(), '.claude', 'studyo-ofisi');
const FILE = path.join(DIR, 'events.jsonl');
const KEY_FILE = path.join(DIR, 'office-key');
const APP = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const ROOT = process.env.STUDIO_OFFICE_ROOT || path.dirname(APP);
const WEB = path.join(APP, 'web');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };

const MODULES = path.join(APP, 'node_modules', '@xterm');
const VENDOR = Object.fromEntries(['xterm/lib/xterm.mjs', 'xterm/css/xterm.css', 'addon-fit/lib/addon-fit.mjs', 'addon-webgl/lib/addon-webgl.mjs', 'addon-web-links/lib/addon-web-links.mjs', 'addon-unicode11/lib/addon-unicode11.mjs', 'addon-search/lib/addon-search.mjs']
  .map(f => [`/xterm/${path.basename(f)}`, path.join(MODULES, f)]));

// only whether Claude Code's voice typing is on, and how: nothing else of the user's settings leaves the server
function voiceSetting() {
  try {
    const file = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'settings.json');
    const { voice, voiceEnabled, language } = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { enabled: voice?.enabled ?? voiceEnabled === true, mode: voice?.mode === 'tap' ? 'tap' : 'hold', language: !!language };
  } catch { return { enabled: false, mode: 'hold' }; }
}

fs.mkdirSync(DIR, { recursive: true });
// other accounts of this computer have no business in here (Windows profiles are already private)
if (process.platform !== 'win32') fs.chmodSync(DIR, 0o700);
// A new key every run. It reaches the file only once the port is really ours, so whoever else
// holds the port can at most receive a dead key.
const KEY = randomBytes(24).toString('hex');

const state = createState();
const clients = new Set();
let offset = 0;
let rest = '';

function readNew() {
  try { return readEvents(); } catch { return false; } // the log can rotate under us
}

function readEvents() {
  let size;
  try { size = fs.statSync(FILE).size; } catch { return false; }
  if (size < offset) { offset = 0; rest = ''; }
  if (size === offset) return false;
  const fd = fs.openSync(FILE, 'r');
  const buf = Buffer.alloc(size - offset);
  fs.readSync(fd, buf, 0, buf.length, offset);
  fs.closeSync(fd);
  offset = size;
  const lines = (rest + buf.toString('utf8')).split('\n');
  rest = lines.pop();
  for (const l of lines) { try { const e = JSON.parse(l); apply(state, e); if (e.term) terminals.event(e.term, e, trackTerm); } catch {} }
  return true;
}

const office = () => `data: ${JSON.stringify(snapshot(state, Date.now()))}\n\n`;
const termList = () => `event: terms\ndata: ${JSON.stringify(terminals.list())}\n\n`;
// A reader that stops reading is dropped before it can fill the memory.
const push = (set, text) => { for (const c of set) if (c.writableLength > 8_000_000) { set.delete(c); c.destroy(); } else c.write(text); };
const broadcast = text => push(clients, text);

// Terminal output goes only to streams that showed the key.
const streams = new Set();
const line = (id, data) => `${JSON.stringify({ id, data })}\n`;
// numbers of sessions that ended with the last run
fs.rmSync(path.join(DIR, 'usage'), { recursive: true, force: true });
const terminals = createTerminals({
  root: ROOT,
  office: DIR,
  onData: (id, data) => push(streams, line(id, data)),
  onChange: () => { journal.observe(terminals.list()); broadcast(termList()); },
});
const journal = createJournal();
const play = createPlay(path.join(DIR, 'play.json'));
const updates = createUpdates(path.join(DIR, 'updates.json'), JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
const album = createAlbum(path.join(DIR, 'album'));
const history = createHistory(path.join(DIR, 'history.json'));
const measure = () => { for (const t of terminals.list()) history.record(t.id, t.projectId, t.usage); };
const projectOf = id => listProjects(ROOT).find(p => p.id === id);
const wanted = id => { const p = projectOf(id); if (!p) throw new Error(L('Proje bulunamadı.', 'Project not found.')); return p; };

const mirrorEvent = () => `event: mirror\ndata: ${JSON.stringify({ open: mirror.open, recording: phone.recording })}\n\n`;
const mirror = createMirror({ titles: { view: L('Telefon (yalnız izleme)', 'Phone (view only)'), control: L('Telefon (kontrol)', 'Phone (control)') }, onChange: () => broadcast(mirrorEvent()), own: () => phone.pids });
const phone = createPhone({ dir: path.join(DIR, 'captures'), title: L('Kayıt sürüyor (kapatınca biter)', 'Recording (close to stop)'), onChange: () => broadcast(mirrorEvent()) });

let beat = 0;
readNew();
setInterval(() => {
  try {
    const changed = readNew();
    if (beat % 4 === 0) { terminals.readUsage(); measure(); }
    if (changed || ++beat >= 12) { beat = 0; broadcast(office()); }
  } catch (e) { console.error(e); }
}, 400);

const same = (a, b) => typeof a === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const json = (res, code, body) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));

function readBody(req, limit = 2_000_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const parts = [];
    req.on('data', d => { size += d.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else parts.push(d); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(parts).toString('utf8'))); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

const ACTIONS = {
  '/api/term/open': b => terminals.open(b),
  '/api/term/input': b => terminals.write(b.id, b.data),
  '/api/term/resize': b => terminals.resize(b.id, b.cols, b.rows),
  '/api/term/close': b => terminals.close(b.id),
  '/api/term/rename': b => terminals.rename(b.id, b.name),
  '/api/drop': b => ({ path: saveDrop(b.name, b.data) }),
  '/api/mirror': b => mirror.toggle(b.control),
  '/api/idea': b => {
    const project = listProjects(ROOT).find(p => p.id === b.project);
    if (!project) throw new Error(L('Proje bulunamadı.', 'Project not found.'));
    const now = new Date(), date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
    if (!addIdea(project.dir, b.text, { heading: L('Fikir kutusu', 'Idea box'), date })) throw new Error(L('Fikir yazılamadı.', 'The idea could not be written.'));
    return { ideas: readIdeas(project.dir) };
  },
  '/api/finding': b => {
    const project = wanted(b.project);
    if (!addFinding(project.dir, b.title, b.note, { heading: L('Test bulguları', 'Test findings'), saw: L('Gördüğüm', 'Saw') })) throw new Error(L('Bulgu yazılamadı.', 'The finding could not be written.'));
    return { findings: readFindings(project.dir) };
  },
  '/api/finding/status': b => {
    const project = wanted(b.project);
    if (!setStatus(project.dir, b.index, b.title, b.status)) throw new Error(L('Dosya değişmiş, listeyi yeniden aç.', 'The file has changed, open the list again.'));
    return { findings: readFindings(project.dir) };
  },
  '/api/updates': b => updates.set(b.on === true),
  '/api/play': b => {
    const project = wanted(b.project), command = cleanCommand(b.command);
    if (!command) throw new Error(L('Başlatma komutunu tek satır olarak yaz.', 'Write the start command as one line.'));
    play.set(project.id, command, scriptOf(project.dir, command));
    // one running copy per project: the last one is closed before the new one starts
    for (const t of terminals.list()) if (t.play === project.id) terminals.close(t.id);
    const { id } = terminals.open({ projectId: project.id, plain: true }, true);
    terminals.write(id, command + '\r');
    return { id };
  },
  '/api/album': async b => {
    const project = wanted(b.project);
    let png;
    if (b.phone) {
      const shot = await phone.shot();
      if (shot.state !== 'shot') throw new Error(L('Telefondan görüntü alınamadı. Telefon panelinden bağlantıyı denetle.', 'No picture from the phone. Check the connection in the phone panel.'));
      png = fs.readFileSync(shot.path);
    } else png = Buffer.from(String(b.png ?? ''), 'base64');
    if (album.full(project.id)) throw new Error(L('Albüm dolu. Yer açmak için eski görüntülerden sil.', 'The album is full. Delete old pictures to make room.'));
    if (!album.add(project.id, png, b.note)) throw new Error(L('Görüntü eklenemedi.', 'The picture could not be added.'));
    return { pictures: album.list(project.id) };
  },
  '/api/album/remove': b => ({ removed: album.remove(wanted(b.project).id, b.name) }),
  '/api/phone/shot': () => phone.shot(),
  '/api/phone/record': b => phone.record(b.on === true),
  '/api/phone/path': b => ({ path: phone.fileOf(b.name) }),
};

// A browser never reveals where a dropped file came from, so a copy is kept and its path typed.
function saveDrop(name, data) {
  const clean = path.basename(String(name)).replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(-80) || L('dosya', 'file');
  const dir = path.join(DIR, 'drops', Date.now().toString(36));
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, clean);
  fs.writeFileSync(file, Buffer.from(String(data), 'base64'));
  return file;
}

const allowed = req => same(req.headers['x-office-key'], KEY);

async function post(req, res, url) {
  // A web page elsewhere cannot set these headers without a CORS preflight, which is never granted.
  const origin = req.headers.origin;
  if (origin && origin !== `http://${req.headers.host}`) return json(res, 403, { error: 'origin' });
  if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'type' });
  if (!allowed(req)) return json(res, 403, { error: L('Ofisi masaüstündeki kısayoldan aç.', 'Open the office from the desktop shortcut.') });
  const action = ACTIONS[url.pathname];
  if (!action) return json(res, 404, { error: 'unknown' });
  try { return json(res, 200, await action(await readBody(req, url.pathname === '/api/drop' ? 30_000_000 : url.pathname === '/api/album' ? 17_000_000 : undefined)) ?? {}); }
  catch (e) { return json(res, 400, { error: e.message }); }
}

http.createServer((req, res) => {
  // Reject other host names so a web page cannot reach this server through DNS rebinding.
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '')) { res.writeHead(403).end(); return; }
  try { route(req, res); }
  catch { if (!res.headersSent) res.writeHead(400); res.end(); }
}).listen(PORT, '127.0.0.1', () => {
  fs.rmSync(KEY_FILE, { force: true }); // the mode only applies to a new file
  fs.writeFileSync(KEY_FILE, KEY, { mode: 0o600 });
  // Sessions live in this process: log an unexpected error instead of ending them all.
  process.on('uncaughtException', e => console.error(e));
  console.log(`Studio office on http://127.0.0.1:${PORT}`);
})
  .on('error', e => { if (e.code === 'EADDRINUSE') process.exit(0); throw e; });

const withUsage = data => (data.board ? { ...data, board: { ...data.board, usage: history.summary(7) } } : data);

function route(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'POST') { post(req, res, url).catch(() => { if (!res.headersSent) json(res, 400, { error: 'bad request' }); }); return; }
  if (req.method !== 'GET') { res.writeHead(405).end(); return; }
  if (url.pathname === '/events') {
    // EventSource cannot set headers, so this stream takes the key in the address.
    if (!same(url.searchParams.get('key'), KEY)) return json(res, 403, { error: 'key' });
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(office());
    res.write(termList());
    res.write(mirrorEvent());
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (url.pathname === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain' }).end('studyo-ofisi'); return; }
  if (url.pathname === '/api/projects') return allowed(req) ? json(res, 200, describeProjects(ROOT)) : json(res, 403, { error: 'key' });
  if (url.pathname === '/api/ideas') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const project = listProjects(ROOT).find(p => p.id === url.searchParams.get('project'));
    return json(res, 200, { ideas: project ? readIdeas(project.dir) : [] });
  }
  if (url.pathname === '/api/findings') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const project = projectOf(url.searchParams.get('project'));
    return json(res, 200, { findings: project ? readFindings(project.dir) : [] });
  }
  if (url.pathname === '/api/finding/image') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const project = projectOf(url.searchParams.get('project'));
    const file = project && findingImage(project.dir, url.searchParams.get('path'));
    if (!file) return json(res, 404, { error: 'unknown' });
    res.writeHead(200, { 'Content-Type': file.endsWith('.png') ? 'image/png' : 'image/jpeg', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
    return;
  }
  if (url.pathname === '/api/updates') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    updates.status().then(s => json(res, 200, s), () => json(res, 500, {}));
    return;
  }
  if (url.pathname === '/api/play') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const project = projectOf(url.searchParams.get('project'));
    if (!project) return json(res, 200, { command: '', suggested: '', script: '', changed: false });
    const command = play.get(project.id), suggested = suggest(project.dir);
    const script = scriptOf(project.dir, command || suggested).slice(0, 200);
    return json(res, 200, { command, suggested, script, changed: play.changed(project.id, project.dir) });
  }
  if (url.pathname === '/api/album') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const project = projectOf(url.searchParams.get('project'));
    return json(res, 200, { pictures: project ? album.list(project.id) : [] });
  }
  if (url.pathname === '/api/album/file') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const project = projectOf(url.searchParams.get('project'));
    const file = project && album.fileOf(project.id, url.searchParams.get('name'));
    if (!file) return json(res, 404, { error: 'unknown' });
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
    return;
  }
  if (url.pathname === '/api/away') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const events = journal.since(Number(url.searchParams.get('since')) || 0);
    const findings = [...new Set(events.map(e => e.project))].map(id => {
      const project = projectOf(id);
      return { project: id, name: project?.name ?? id, open: project ? readFindings(project.dir).filter(f => f.status === 'open').length : 0 };
    }).filter(f => f.open);
    return json(res, 200, { events: events.slice(-12), findings, waiting: terminals.list().filter(t => !t.exited && t.status === 'waiting').map(t => ({ id: t.id, name: t.name })) });
  }
  if (url.pathname === '/api/voice') return allowed(req) ? json(res, 200, voiceSetting()) : json(res, 403, { error: 'key' });
  if (url.pathname === '/api/board') return allowed(req) ? json(res, 200, withUsage(readBoard(ROOT, url.searchParams.get('project')))) : json(res, 403, { error: 'key' });
  if (url.pathname === '/api/board/record') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const q = url.searchParams, record = readRecord(ROOT, q.get('project'), q.get('kind'), q.get('name'));
    return record ? json(res, 200, record) : json(res, 404, { error: 'unknown' });
  }
  if (url.pathname === '/api/phone') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    phone.status().then(s => json(res, 200, { ...s, mirror: mirror.open })).catch(() => json(res, 500, { error: 'phone' }));
    return;
  }
  if (url.pathname === '/api/phone/file') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    const file = phone.fileOf(url.searchParams.get('name'));
    if (!file) return json(res, 404, { error: 'unknown' });
    res.writeHead(200, { 'Content-Type': file.endsWith('.png') ? 'image/png' : 'video/mp4', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
    return;
  }
  if (url.pathname === '/api/term/stream') {
    if (!allowed(req)) return json(res, 403, { error: 'key' });
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.write('\n');
    for (const t of terminals.buffers()) res.write(line(t.id, t.data));
    streams.add(res);
    req.on('close', () => streams.delete(res));
    return;
  }
  if (VENDOR[url.pathname]) return send(res, VENDOR[url.pathname]);
  let rel;
  try { rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname); } catch { res.writeHead(400).end(); return; }
  const file = path.resolve(WEB, '.' + rel);
  if (!file.startsWith(WEB + path.sep)) { res.writeHead(403).end(); return; }
  send(res, file);
}

// The page learns the language from <html lang>.
const localized = (file, data) => file === path.join(WEB, 'index.html') && LANG === 'en' ? data.toString('utf8').replace('<html lang="tr">', '<html lang="en">') : data;

function send(res, file) {
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' });
    res.end(localized(file, data));
  });
}

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { mirror.close(); phone.close(); terminals.closeAll(); setTimeout(() => process.exit(0), 300); });
