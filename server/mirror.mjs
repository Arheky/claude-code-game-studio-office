// Shows the USB-connected Android phone in its own window with scrcpy, if the user has it.
// Muted, and view-only unless control is asked for: by default a click must never reach the phone.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';

const WIN = process.platform === 'win32';
const exe = name => WIN ? `${name}.exe` : name;

const run = (file, args) => new Promise(done => execFile(file, args, { windowsHide: true, timeout: 15000 }, (err, out) => done(err ? '' : out)));

export function findTool(name, extra = [], env = process.env) {
  const dirs = [...(env.PATH || env.Path || '').split(path.delimiter), ...extra];
  return dirs.filter(Boolean).map(d => path.join(d, exe(name))).find(f => fs.existsSync(f)) || null;
}

// USB phones only: a wireless one has an address or an mDNS name in place of the serial
export function parseDevices(text) {
  const rows = text.split(/\r?\n/).map(l => l.match(/^(\S+)\t(device|unauthorized)\b/)).filter(Boolean)
    .filter(m => !/[:]|_adb/.test(m[1]) && !m[1].startsWith('emulator-'));
  return { ready: rows.filter(m => m[2] === 'device').map(m => m[1]), unauthorized: rows.some(m => m[2] === 'unauthorized') };
}

export const adbInProcessList = text => text.split(/\r?\n/).map(l => l.match(/^\s*(.*?adb(?:\.exe)?)\s.*fork-server/)?.[1]).find(Boolean) || null;

// A different adb version would restart the running server and cut off whoever is using the phone,
// so the adb that already runs it comes first.
export async function findAdb(scrcpy) {
  const running = WIN
    ? (await run('powershell.exe', ['-NoProfile', '-Command', "(Get-CimInstance Win32_Process -Filter \"Name='adb.exe'\").ExecutablePath"])).split(/\r?\n/).find(Boolean)
    : adbInProcessList(await run('ps', ['-axo', 'command=']));
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  return running?.trim() || findTool('adb', [sdk && path.join(sdk, 'platform-tools'), path.dirname(scrcpy)]);
}

export const findScrcpy = () => process.env.STUDIO_OFFICE_SCRCPY || findTool('scrcpy', [
  path.join(os.homedir(), '.claude', 'studyo-kit', 'tools', 'scrcpy'),
  ...(WIN ? [path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links')] : ['/opt/homebrew/bin', '/usr/local/bin']),
]);

const openElsewhere = async own => (WIN
  ? [...(await run('tasklist', ['/FI', 'IMAGENAME eq scrcpy.exe', '/NH', '/FO', 'CSV'])).matchAll(/"scrcpy\.exe","(\d+)"/gi)].map(m => Number(m[1]))
  : (await run('pgrep', ['-x', 'scrcpy'])).split(/\s+/).filter(Boolean).map(Number)).some(pid => !own.includes(pid));

export const scrcpyArgs = (serial, control, titles) => ['-s', serial, control ? '--no-clipboard-autosync' : '--no-control',
  '--no-audio', '--max-size=1280', '--max-fps=30', '--video-bit-rate=4M', `--window-title=${control ? titles.control : titles.view}`];

// the adb to use and the one phone on USB, or the reason there is none
export async function pickPhone(scrcpy) {
  const adb = await findAdb(scrcpy || '');
  if (!adb) return { state: 'no-adb' };
  // started on its own, so its background server cannot hold on to our output pipe
  await new Promise(done => spawn(adb, ['start-server'], { stdio: 'ignore', windowsHide: true }).on('exit', done).on('error', done));
  const { ready, unauthorized } = parseDevices(await run(adb, ['devices']));
  if (!ready.length) return { state: unauthorized ? 'unauthorized' : 'no-phone' };
  if (ready.length > 1) return { state: 'many' };
  return { adb, serial: ready[0] };
}

export function createMirror({ titles, onChange, own = () => [] }) {
  let child = null;
  let busy = null;

  async function open(control) {
    if (await openElsewhere(own())) return { state: 'elsewhere' };
    const scrcpy = findScrcpy();
    if (!scrcpy) return { state: 'no-scrcpy', platform: process.platform };
    const { adb, serial, state } = await pickPhone(scrcpy);
    if (state) return { state };

    const started = spawn(scrcpy, scrcpyArgs(serial, control, titles),
      { env: { ...process.env, ADB: adb }, stdio: 'ignore', windowsHide: true });
    const alive = await new Promise(done => {
      const timer = setTimeout(() => done(true), 2500);
      const gone = () => { clearTimeout(timer); done(false); };
      started.on('error', gone).on('exit', gone);
    });
    if (!alive) return { state: 'failed' };
    child = started;
    onChange(true);
    started.on('exit', () => { if (child === started) { child = null; onChange(false); } });
    return { state: 'open' };
  }

  return {
    get open() { return !!child; },
    async toggle(control = false) {
      if (child) { child.kill(); return { state: 'closed' }; }
      busy ??= open(control === true).finally(() => { busy = null; });
      return busy;
    },
    close() { child?.kill(); },
  };
}
