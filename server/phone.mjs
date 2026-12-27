// The phone tools around the mirror: status, screenshots, recordings and the gallery.
// Reads from the phone only (screencap, battery, screen video); it never touches or installs anything.
// Captures stay in the office's own folder, outside every repository.
import fs from 'node:fs';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { findScrcpy, pickPhone } from './mirror.mjs';

const WIN = process.platform === 'win32';
const adbOut = (adb, args, encoding = 'utf8') => new Promise((done, fail) =>
  execFile(adb, args, { windowsHide: true, timeout: 20000, maxBuffer: 40_000_000, encoding }, (err, out) => err ? fail(err) : done(out)));

export const NAME = /^(shot|rec)-\d{8}-\d{6}(-\d+)?\.(png|mp4)$/;

export function parseBattery(text) {
  const pick = key => Number(text.match(new RegExp(`^\\s*${key}: (-?\\d+)`, 'm'))?.[1] ?? NaN);
  const level = pick('level'), tenths = pick('temperature');
  return { battery: Number.isFinite(level) ? level : null, temperature: Number.isFinite(tenths) ? tenths / 10 : null };
}

export const stamp = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('') + '-'
  + [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join('');

export function createPhone({ dir, title, onChange }) {
  let recording = null;

  // two captures within a second must not overwrite each other
  function newFile(kind, ext) {
    fs.mkdirSync(dir, { recursive: true });
    const base = `${kind}-${stamp(new Date())}`;
    let name = `${base}.${ext}`;
    for (let i = 2; fs.existsSync(path.join(dir, name)); i++) name = `${base}-${i}.${ext}`;
    return { name, path: path.join(dir, name) };
  }

  const fileOf = name => {
    const file = NAME.test(String(name)) && path.join(dir, name);
    return file && fs.existsSync(file) ? file : null;
  };

  function list() {
    let names = [];
    try { names = fs.readdirSync(dir).filter(n => NAME.test(n)); } catch {}
    return names.filter(n => n !== recording?.name)
      .map(name => ({ name, kind: name.startsWith('shot') ? 'shot' : 'rec', time: fs.statSync(path.join(dir, name)).mtimeMs }))
      .sort((a, b) => b.time - a.time).slice(0, 40);
  }

  async function status() {
    const found = await pickPhone(findScrcpy());
    const base = { recording: !!recording, files: list() };
    if (found.state) return { ...base, state: found.state };
    try {
      const [model, battery] = await Promise.all([
        adbOut(found.adb, ['-s', found.serial, 'shell', 'getprop', 'ro.product.model']),
        adbOut(found.adb, ['-s', found.serial, 'shell', 'dumpsys', 'battery']),
      ]);
      return { ...base, state: 'ready', model: model.trim(), ...parseBattery(battery) };
    } catch { return { ...base, state: 'no-phone' }; }
  }

  async function shot() {
    const found = await pickPhone(findScrcpy());
    if (found.state) return found;
    const png = await adbOut(found.adb, ['-s', found.serial, 'exec-out', 'screencap', '-p'], 'buffer');
    if (png.length < 100 || png.toString('latin1', 1, 4) !== 'PNG') return { state: 'failed' };
    const file = newFile('shot', 'png');
    fs.writeFileSync(file.path, png);
    return { state: 'shot', ...file };
  }

  // Closing its window is what lets scrcpy finish the video; killing it would leave an empty file.
  function stop() {
    if (!recording) return;
    if (WIN) execFile('taskkill', ['/PID', String(recording.child.pid)], { windowsHide: true }, () => {});
    else recording.child.kill('SIGINT');
  }

  async function record(on) {
    if (!on) {
      if (!recording) return { state: 'stopped' };
      const { done, name } = recording;
      stop();
      await done;
      return { state: fileOf(name) && fs.statSync(path.join(dir, name)).size ? 'stopped' : 'failed', name };
    }
    if (recording) return { state: 'recording' };
    const scrcpy = findScrcpy();
    if (!scrcpy) return { state: 'no-scrcpy', platform: process.platform };
    const found = await pickPhone(scrcpy);
    if (found.state) return found;
    const file = newFile('rec', 'mp4');
    const child = spawn(scrcpy, ['-s', found.serial, '--no-control', '--no-audio', '--max-size=1280', '--max-fps=30', '--video-bit-rate=4M',
      '--time-limit=600', `--record=${file.path}`, `--window-title=${title}`, '--window-width=240'], { env: { ...process.env, ADB: found.adb }, stdio: 'ignore', windowsHide: true });
    const done = new Promise(end => {
      const gone = () => { if (recording?.child === child) { recording = null; onChange(); } end(); };
      child.on('error', gone).on('exit', gone);
    });
    recording = { child, done, name: file.name };
    const alive = await Promise.race([done.then(() => false), new Promise(r => setTimeout(() => r(true), 2500))]);
    if (!alive) return { state: 'failed' };
    onChange();
    return { state: 'recording' };
  }

  return { status, shot, record, list, fileOf, close: stop, get recording() { return !!recording; }, get pids() { return recording ? [recording.child.pid] : []; } };
}
