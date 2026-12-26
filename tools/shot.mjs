// Screenshots of the office in a real Chrome window with a temporary profile.
// Usage: node tools/shot.mjs <outDir> name=query [name=query ...]   (server must run; STUDIO_OFFICE_PORT to change port)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [, , out, ...shots] = process.argv;
// Never hand these pages a real office key: a debugging port is open while the browser runs.
const PORT = Number(process.env.STUDIO_OFFICE_PORT || 4517);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'office-shot-'));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--enable-gpu', '--use-angle=d3d11', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1920,1080', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
try {
  let ws;
  for (let i = 0; i < 40 && !ws; i++) {
    await sleep(250);
    try { const port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; const p = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch {}
  }
  await new Promise(r => { ws.onopen = r; });
  let id = 0; const wait = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR', m.params.exceptionDetails.exception?.description); if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') console.log('PAGE ERROR', m.params.entry.text, m.params.entry.url || ''); wait.get(m.id)?.(m); };
  const cdp = (method, params = {}) => new Promise(r => { const n = ++id; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Page.enable');
  for (const shot of shots) {
    const [name, ...query] = shot.split('=');
    await cdp('Page.navigate', { url: `http://127.0.0.1:${PORT}/?${query.join('=')}` });
    await sleep(6500);
    const script = process.env[`SHOT_${name}`]; // optional page script to run before the capture
    if (script) { await cdp('Runtime.evaluate', { expression: script }); await sleep(2500); }
    fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from((await cdp('Page.captureScreenshot')).result.data, 'base64'));
  }
  await cdp('Browser.close');
} finally {
  chrome.kill();
  await sleep(800);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
