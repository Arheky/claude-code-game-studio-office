// Measures frame pacing of the office in a visible, unthrottled Chrome window (own temporary profile).
// Usage: node tools/perf.mjs [query]   e.g. node tools/perf.mjs demo=1
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const url = `http://127.0.0.1:${process.env.STUDIO_OFFICE_PORT || 4517}/?perf=1&${process.argv[2] || 'demo=1'}`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'office-perf-'));
const chrome = spawn(CHROME, [`--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
  '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--start-maximized', `--app=${url}`], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page' && t.url.includes("perf=1"));
      if (page) return new WebSocket(page.webSocketDebuggerUrl);
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome did not start');
}

const measure = `(async (rotate) => {
  const P = window.__perf, sleep = ms => new Promise(r => setTimeout(r, ms));
  const c = P.camera, t = P.controls.target, off = c.position.clone().sub(t), R = Math.hypot(off.x, off.z), a0 = Math.atan2(off.x, off.z);
  const raf = []; let prev = 0, on = true, start = 0;
  P.gap.length = 0; P.cpu.length = 0; P.max = 2000;
  const loop = now => {
    if (!on) return;
    start ||= now; if (prev) raf.push(now - prev); prev = now;
    if (rotate) { const a = a0 + Math.sin((now - start) / 900) * .35; c.position.set(t.x + R * Math.sin(a), c.position.y, t.z + R * Math.cos(a)); P.controls.dispatchEvent({ type: 'start' }); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop); await sleep(6000); on = false;
  const q = (arr, p) => { const s = [...arr].sort((x, y) => x - y); return +(s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? 0).toFixed(1); };
  return { fps: +(1000 * P.gap.length / P.gap.reduce((s, g) => s + g, 0)).toFixed(1), frameP50: q(P.gap, .5), frameP95: q(P.gap, .95), frameMax: q(P.gap, 1), cpuP50: q(P.cpu, .5), cpuP95: q(P.cpu, .95), displayHz: Math.round(1000 / q(raf, .5)), drawCalls: P.calls, triangles: P.tris };
})`;

try {
  const ws = await connect();
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); };
  const run = expression => new Promise(r => { const n = ++id; waiting.set(n, m => r(m.result?.result?.value)); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  await sleep(9000);
  console.log(await run(`(() => { const g = window.__perf.renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return { gpu: g.getParameter(x.UNMASKED_RENDERER_WEBGL), window: innerWidth + 'x' + innerHeight }; })()`));
  if (process.env.SHOT) {
    const png = await new Promise(r => { const n = ++id; waiting.set(n, m => r(m.result.data)); ws.send(JSON.stringify({ id: n, method: 'Page.captureScreenshot' })); });
    fs.writeFileSync(process.env.SHOT, Buffer.from(png, 'base64'));
  }
  console.log('still  ', JSON.stringify(await run(`${measure}(false)`)));
  console.log('rotate ', JSON.stringify(await run(`${measure}(true)`)));
  ws.close();
} finally {
  chrome.kill();
  await sleep(1200);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
}
