// Opens the office on macOS and Linux (Windows uses baslat.vbs): starts the server if needed, then an app window.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PORT = Number(process.env.STUDIO_OFFICE_PORT || 4517);
const DIR = process.env.STUDIO_OFFICE_DIR || path.join(os.homedir(), '.claude', 'studyo-ofisi');
const up = () => fetch(`http://127.0.0.1:${PORT}/health`).then(r => r.text()).then(t => t === 'studyo-ofisi', () => false);
const run = (program, args) => spawn(program, args, { detached: true, stdio: 'ignore' }).on('error', e => console.error(e.message)).unref();

if (!await up()) run(process.execPath, [fileURLToPath(new URL('../server/server.mjs', import.meta.url))]);
let ready = false;
for (let i = 0; i < 50 && !(ready = await up()); i++) await new Promise(r => setTimeout(r, 200));
if (!ready) { console.error(`The office did not start on port ${PORT}.`); process.exit(1); }

// Other accounts on this machine can read command lines, so the key is not put in one:
// the browser opens a file only this user can read, and the file passes the key on.
const key = fs.readFileSync(path.join(DIR, 'office-key'), 'utf8').trim();
const door = path.join(DIR, 'open.html');
fs.rmSync(door, { force: true });
fs.writeFileSync(door, `<!doctype html><meta charset="utf-8"><script>location.replace('http://127.0.0.1:${PORT}/#key=${key}')</script>`, { mode: 0o600 });
const page = pathToFileURL(door).href;

const onPath = name => (process.env.PATH || '').split(path.delimiter).map(d => path.join(d, name)).find(f => path.isAbsolute(f) && fs.existsSync(f));
if (process.env.STUDIO_OFFICE_BROWSER) run(process.env.STUDIO_OFFICE_BROWSER, [`--app=${page}`]);
else if (process.platform === 'darwin') {
  const app = ['Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser'].find(n => fs.existsSync(`/Applications/${n}.app`));
  run('open', app ? ['-na', app, '--args', `--app=${page}`] : [door]);
} else {
  const browser = ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].map(onPath).find(Boolean);
  if (browser) run(browser, [`--app=${page}`]); else run('xdg-open', [door]);
}
