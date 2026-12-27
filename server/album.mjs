// The album: pictures of a game at the moments worth remembering. Kept beside the office, not in the project, so a
// screenshot of something else never ends up in a repository.
import fs from 'node:fs';
import path from 'node:path';
import { stamp } from './phone.mjs';

export const PICTURE = /^\d{8}-\d{6}(-\d+)?\.png$/;
const MAX = 12_000_000, KEEP_SHOWN = 120;

export function createAlbum(root) {
  const folder = project => path.join(root, Buffer.from(String(project)).toString('base64url'));
  const notes = dir => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'notes.json'), 'utf8')); } catch { return {}; } };
  const fileOf = (project, name) => {
    const file = PICTURE.test(String(name)) && path.join(folder(project), name);
    return file && fs.existsSync(file) ? file : null;
  };
  return {
    fileOf,
    list(project) {
      const dir = folder(project), text = notes(dir);
      let names = [];
      try { names = fs.readdirSync(dir).filter(n => PICTURE.test(n)); } catch {}
      return names.map(name => ({ name, time: fs.statSync(path.join(dir, name)).mtimeMs, note: text[name] ?? '' }))
        .sort((a, b) => a.time - b.time || a.name.localeCompare(b.name)).slice(-KEEP_SHOWN);
    },
    // every picture stays visible and deletable, and the disk stays bounded
    full(project) { return this.list(project).length >= KEEP_SHOWN; },
    add(project, png, note = '', now = new Date()) {
      if (!Buffer.isBuffer(png) || png.length < 100 || png.length > MAX || png.toString('latin1', 0, 8) !== '\x89PNG\r\n\x1a\n' || this.full(project)) return null;
      const dir = folder(project);
      fs.mkdirSync(dir, { recursive: true });
      let name = `${stamp(now)}.png`;
      for (let n = 2; fs.existsSync(path.join(dir, name)); n++) name = `${stamp(now)}-${n}.png`;
      fs.writeFileSync(path.join(dir, name), png);
      const clean = String(note).replace(/\s+/g, ' ').trim().slice(0, 120);
      if (clean) fs.writeFileSync(path.join(dir, 'notes.json'), JSON.stringify({ ...notes(dir), [name]: clean }, null, 1));
      return name;
    },
    remove(project, name) {
      const file = fileOf(project, name);
      if (!file) return false;
      fs.rmSync(file);
      const dir = folder(project), text = notes(dir);
      if (Object.hasOwn(text, name)) { delete text[name]; fs.writeFileSync(path.join(dir, 'notes.json'), JSON.stringify(text, null, 1)); }
      return true;
    },
  };
}
