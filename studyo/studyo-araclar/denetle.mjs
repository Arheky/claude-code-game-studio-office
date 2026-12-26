// Plays a web game in a real browser and reports what a player would hit: errors, broken files, a blank or
// overflowing screen on desktop and phone, and the steps that did not do what they should. The game is served on
// 127.0.0.1 and the browser's other requests are refused. This is a test run of your own game, not a sandbox for
// code you do not trust.
//   node denetle.mjs <game folder> [--steps steps.json] [--out folder] [--en]
// steps.json: [{"click": "#start"}, {"click": [640, 400]}, {"key": "ArrowRight"}, {"wait": 500},
//              {"shot": "level-2"}, {"expect": "document.title.length > 0", "note": "title is set"}]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', wasm: 'application/wasm', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', woff2: 'font/woff2' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// the file a request may read: inside the game folder, never a dot file
export function resolveFile(root, url) {
  let name;
  try { name = decodeURIComponent(new URL(url, 'http://x').pathname); } catch { return null; }
  if (/[~:]/.test(name)) return null; // Windows short names and streams would slip past the dot-file rule
  const file = path.join(root, name.endsWith('/') ? `${name}index.html` : name);
  try {
    const real = fs.realpathSync.native(file), inside = path.relative(fs.realpathSync.native(root), real);
    if (!inside || inside.startsWith('..') || path.isAbsolute(inside) || inside.split(path.sep).some(p => p.startsWith('.'))) return null;
    return fs.statSync(real).isFile() ? real : null;
  } catch { return null; }
}

function browserPath() {
  const win = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean)
    .flatMap(d => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]);
  const other = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  return [process.env.CHROME_PATH, ...(process.platform === 'win32' ? win : other)].find(p => p && fs.existsSync(p));
}

async function openBrowser(exe) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'playtest-'));
  const child = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
  const close = async () => {
    const gone = new Promise(r => child.once('exit', r));
    child.kill();
    await Promise.race([gone, sleep(3000)]);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  };
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) { await sleep(100); try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
    const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('debugger connection failed')); });
    const waiting = new Map(), on = {};
    let id = 0;
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d); waiting.delete(d.id); } else on[d.method]?.(d.params); };
    const cdp = (method, params = {}) => new Promise((ok, no) => {
      const n = ++id, timer = setTimeout(() => no(new Error(`no answer: ${method} (is the game stuck in a loop or a dialog?)`)), 15000);
      waiting.set(n, d => { clearTimeout(timer); ok(d.result ?? {}); });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
    return { cdp, on, close: async () => { ws.close(); await close(); } };
  } catch (e) { await close(); throw e; }
}

export async function playtest({ game, out, steps = [], en = false }) {
  const t = (tr, english) => en ? english : tr;
  if (!fs.existsSync(path.join(game, 'index.html'))) throw new Error(t(`${game} içinde index.html yok (bu araç yalnız web oyunları içindir).`, `No index.html in ${game} (this tool is for web games only).`));
  const exe = browserPath();
  if (!exe) throw new Error(t('Chrome ya da Edge bulunamadı. CHROME_PATH ile yolunu ver.', 'No Chrome or Edge found. Point CHROME_PATH at it.'));
  fs.mkdirSync(out, { recursive: true });
  const server = http.createServer((req, res) => {
    const file = req.headers.host === `127.0.0.1:${server.address().port}` && resolveFile(game, req.url);
    if (!file) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).slice(1).toLowerCase()] ?? 'application/octet-stream' });
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const findings = new Set(), shots = [];
  const note = (screen, text) => findings.add(`[${screen}] ${String(text).split('\n')[0].slice(0, 200)}`);
  let browser;
  try {
    browser = await openBrowser(exe);
    const { cdp, on } = browser;
    let screen = 'desktop';
    on['Runtime.exceptionThrown'] = p => note(screen, `${t('Hata', 'Error')}: ${p.exceptionDetails.exception?.description ?? p.exceptionDetails.text}`);
    on['Runtime.consoleAPICalled'] = p => p.type === 'error' && note(screen, `console.error: ${p.args.map(a => a.value ?? a.description ?? '').join(' ')}`);
    on['Network.responseReceived'] = p => p.response.status >= 400 && !p.response.url.endsWith('/favicon.ico') && note(screen, `${p.response.status}: ${p.response.url.replace(url, '')}`);
    // every request is held here: only the game's own server is let through, other local ports included
    on['Fetch.requestPaused'] = p => {
      const own = p.request.url.startsWith(url) || /^(data|blob):/.test(p.request.url);
      cdp(own ? 'Fetch.continueRequest' : 'Fetch.failRequest', { requestId: p.requestId, ...(own ? {} : { errorReason: 'BlockedByClient' }) }).catch(() => {});
      // antivirus programs add their own script to every page; that is not the game's request
      const host = own ? '' : new URL(p.request.url).host;
      if (host && !/kaspersky-labs\.com$/.test(host)) note(screen, `${t('Oyunun dışına istek (engellendi)', 'Request outside the game (blocked)')}: ${host}`);
    };
    await cdp('Fetch.enable');
    on['Page.javascriptDialogOpening'] = p => { note(screen, `${t('Tarayıcı penceresi açıldı', 'A browser dialog opened')}: ${p.message}`); cdp('Page.handleJavaScriptDialog', { accept: false }).catch(() => {}); };
    for (const domain of ['Runtime', 'Page', 'Network']) await cdp(`${domain}.enable`);
    const js = async expression => (await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }));
    const shot = async name => {
      const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
      const file = path.join(out, `${screen}-${name.replace(/[^\w-]+/g, '-')}.png`);
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
      shots.push(file);
      return data;
    };
    // how many clearly different colours the screen holds: one or two mean nothing was drawn
    const colours = async data => (await js(`new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data, s = new Set(); for (let k = 0; k < d.length; k += 4) s.add((d[k] >> 4) + ',' + (d[k + 1] >> 4) + ',' + (d[k + 2] >> 4)); ok(s.size); }; i.src = 'data:image/png;base64,${data}'; })`)).result?.value;
    for (const [name, width, height, mobile] of [['desktop', 1280, 800, false], ['phone', 390, 844, true]]) {
      screen = name;
      await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
      await cdp('Emulation.setTouchEmulationEnabled', { enabled: mobile });
      await cdp('Page.navigate', { url });
      await sleep(1500);
      if (await colours(await shot('start')) < 3) note(name, t('Ekran boş görünüyor.', 'The screen looks blank.'));
      const spill = (await js('document.documentElement.scrollWidth - innerWidth')).result?.value;
      if (spill > 1) note(name, t(`Ekrandan ${spill}px yana taşıyor.`, `The page spills ${spill}px sideways.`));
    }
    // the steps are played on the desktop screen
    screen = 'desktop';
    if (steps.length) {
      await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
      await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
      await cdp('Page.navigate', { url });
      await sleep(1500);
    }
    for (const [i, step] of steps.entries()) {
      const label = `${t('adım', 'step')} ${i + 1}`;
      if (step.click !== undefined) {
        const at = Array.isArray(step.click) ? step.click : (await js(`(() => { const e = document.querySelector(${JSON.stringify(step.click)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width && r.height ? [r.x + r.width / 2, r.y + r.height / 2] : null; })()`)).result?.value;
        if (!at) { note(screen, `${label}: ${t('tıklanacak öğe yok ya da görünmüyor', 'nothing visible to click')}: ${step.click}`); continue; }
        for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 });
      } else if (step.key) {
        const key = String(step.key), code = key === ' ' ? 'Space' : key.length === 1 ? `Key${key.toUpperCase()}` : key;
        const vk = { Enter: 13, Escape: 27, ' ': 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[key] ?? key.toUpperCase().charCodeAt(0);
        for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, ...(type === 'keyDown' && key.length === 1 ? { text: key } : {}) });
      } else if (step.shot) await shot(String(step.shot));
      else if (step.expect) {
        const r = await js(String(step.expect));
        if (r.exceptionDetails || !r.result?.value) note(screen, `${label}: ${t('beklenen olmadı', 'expectation failed')}: ${step.note ?? step.expect}`);
      }
      await sleep(Math.min(Number(step.wait) || 250, 10000));
    }
    if (steps.length) await shot('end');
  } finally {
    await browser?.close();
    server.close();
  }
  const list = [...findings];
  const report = [`# ${t('Oynatma denetimi', 'Playtest check')}: ${path.basename(path.resolve(game))}`, '',
    list.length ? `${list.length} ${t('bulgu', 'findings')}:` : t('Otomatik denetimlerde bulgu yok. Eğlenceli, anlaşılır ve güzel olup olmadığını ekran görüntülerine bakarak ve oynayarak değerlendir.', 'The automatic checks found nothing. Judge fun, clarity and looks from the screenshots and by playing.'),
    ...list.map(f => `- ${f}`), '', `${t('Görüntüler', 'Screenshots')}: ${shots.map(f => path.basename(f)).join(', ')}`, `${t('Oynanan adım', 'Steps played')}: ${steps.length}`, ''].join('\n');
  fs.writeFileSync(path.join(out, 'report.md'), report);
  return { findings: list, shots, report };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2), en = args.includes('--en');
  const value = flag => { const i = args.indexOf(flag); return i < 0 ? undefined : args.splice(i, 2)[1]; };
  const stepsFile = value('--steps'), outArg = value('--out');
  const game = path.resolve(args.find(a => !a.startsWith('--')) ?? '.');
  try {
    const steps = stepsFile ? JSON.parse(fs.readFileSync(stepsFile, 'utf8')) : [];
    const result = await playtest({ game, out: path.resolve(outArg ?? path.join(game, 'studio', 'playtest')), steps, en });
    console.log(result.report);
    process.exitCode = result.findings.length ? 1 : 0;
  } catch (e) { console.error(e.message); process.exitCode = 2; }
}
