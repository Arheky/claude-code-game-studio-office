// Makes a clean, shareable zip of a web game: only what the game needs to run plus licence notes. Studio notes,
// documents, tests, dot files and settings stay behind. Nothing is uploaded.
//   node paketle.mjs <game folder> [--out game.zip] [--en]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

const RUNTIME = /\.(html?|js|mjs|css|json|wasm|png|jpe?g|gif|webp|avif|svg|ico|mp3|ogg|wav|m4a|mp4|webm|woff2?|ttf|otf|glb|gltf|bin|ktx2|atlas|fnt|xml|csv|txt|glsl|webmanifest|data|pck)$/i;
// server code holds keys and database passwords; a shared web game is only what the browser needs
const SKIP_DIR = /^(\..*|node_modules|studio|docs|tests?|_private|_incoming|share|coverage|tools|server|backend|api|functions|workers?)$/i;
const SKIP_FILE = /^(\..*|package(-lock)?\.json|(ts|js)config.*\.json|.*\.(test|spec)\.[cm]?js|.*\.config\.[cm]?js|(client[-_]?secrets?.*|secrets?|credentials?|service[-_]?account.*)\.(json|js|mjs|txt|ya?ml)|.*\.(keystore|jks|pem|p12))$/i;
const LICENCE = /^(licen[sc]e|notice|credits)(\.\w+)?$|LICEN[SC]ES?\.(md|txt)$/i;
const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{40,}|\bsk-(ant-)?[A-Za-z0-9_-]{32,}|\b[sr]k_live_[A-Za-z0-9]{16,}|\bAIza[0-9A-Za-z_-]{35}|:\/\/[^\s\/:"'@]{1,64}:[^\s\/"'@]{1,128}@/;
// text a player rarely needs: worth a look before it is sent to someone
const CHECK = /\.(txt|csv|xml)$/i;

export function collect(game, skipped = []) {
  const files = [];
  const walk = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const name = rel ? `${rel}/${e.name}` : e.name;
      // a link may point anywhere on the computer: never followed
      if (e.isDirectory() && !SKIP_DIR.test(e.name)) walk(path.join(dir, e.name), name);
      else if (e.isDirectory()) { if (!e.name.startsWith('.') && !/^(node_modules|share)$/i.test(e.name)) skipped.push(`${name}/`); }
      else if (e.isFile() && RUNTIME.test(e.name) && SKIP_FILE.test(e.name) && !e.name.startsWith('.')) skipped.push(name);
      else if (e.isFile() && (LICENCE.test(e.name) || (RUNTIME.test(e.name) && !SKIP_FILE.test(e.name)))) files.push({ name, file: path.join(dir, e.name) });
    }
  };
  walk(game, '');
  // licence records live in studio/, which stays behind, but must travel with the assets
  for (const n of ['ASSET-LICENSES.md', 'THIRD-PARTY-LICENSES.md']) {
    const file = path.join(game, 'studio', n);
    if (fs.existsSync(file) && fs.lstatSync(file).isFile()) files.push({ name: `licenses/${n}`, file });
  }
  return files.sort((a, b) => a.name.localeCompare(b.name));
}

const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = data => { let c = 0xffffffff; for (const b of data) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export function zip(entries) {
  const parts = [], index = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const label = Buffer.from(name), packed = zlib.deflateRawSync(data), crc = crc32(data);
    const head = Buffer.alloc(30), entry = Buffer.alloc(46);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x800, 6); head.writeUInt16LE(8, 8); head.writeUInt16LE(33, 12);
    head.writeUInt32LE(crc, 14); head.writeUInt32LE(packed.length, 18); head.writeUInt32LE(data.length, 22); head.writeUInt16LE(label.length, 26);
    entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(20, 4); head.copy(entry, 6, 4, 30); entry.writeUInt32LE(offset, 42);
    parts.push(head, label, packed);
    index.push(entry, label);
    offset += head.length + label.length + packed.length;
  }
  const dir = Buffer.concat(index), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, dir, end]);
}

export function pack({ game, out, en = false }) {
  const t = (tr, english) => en ? english : tr;
  if (!fs.existsSync(path.join(game, 'index.html'))) throw new Error(t(`${game} içinde index.html yok. Derlenen bir projede derleme klasörünü (örneğin dist) ver; motor oyunlarında motorun dışa aktarmasını kullan.`, `No index.html in ${game}. For a built project pass the build folder (such as dist); for an engine game use the engine's export.`));
  const skipped = [];
  const entries = collect(game, skipped).map(f => ({ name: f.name, data: fs.readFileSync(f.file) }));
  const unchecked = e => e.data.length > 50_000_000;
  const leak = entries.find(e => !unchecked(e) && SECRET.test(e.data.toString('latin1')));
  if (leak) throw new Error(t(`Paketlenmedi: ${leak.name} içinde gizli anahtara benzeyen bir şey var.`, `Not packed: ${leak.name} holds something that looks like a secret key.`));
  const total = entries.reduce((n, e) => n + e.data.length, 0);
  if (entries.length > 5000 || total > 1_000_000_000) throw new Error(t('Çok büyük: 5000 dosya ya da 1 GB sınırı aşıldı.', 'Too big: over 5000 files or 1 GB.'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const data = zip(entries);
  fs.writeFileSync(out, data);
  return { out, files: entries.map(e => e.name), bytes: data.length, skipped, check: entries.filter(e => (CHECK.test(e.name) && !/(^|\/)(licen[sc]es?|notice|credits)/i.test(e.name)) || unchecked(e)).map(e => e.name) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2), en = args.includes('--en'), i = args.indexOf('--out');
  const outArg = i < 0 ? undefined : args.splice(i, 2)[1];
  const game = path.resolve(args.find(a => !a.startsWith('--')) ?? '.');
  try {
    const r = pack({ game, out: path.resolve(outArg ?? path.join(game, 'share', `${path.basename(game)}.zip`)), en });
    if (r.skipped.length) console.log(`${en ? 'Left out (make sure the game does not need these)' : 'Dışarıda bırakıldı (oyunun bunlara ihtiyacı olmadığından emin ol)'}:\n  ${r.skipped.join('\n  ')}\n`);
    if (r.check.length) console.log(`${en ? 'Check these before sending' : 'Göndermeden önce bunlara bak'}:\n  ${r.check.join('\n  ')}\n`);
    console.log(`${r.files.join('\n')}\n\n${r.files.length} ${en ? 'files' : 'dosya'}, ${(r.bytes / 1024).toFixed(0)} kB: ${r.out}`);
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
