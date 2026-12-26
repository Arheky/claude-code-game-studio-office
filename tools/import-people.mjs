// Turns the downloaded Rocketbox "low" GLBs into the files the office serves: plain glTF (no meshopt, so the
// page needs no WebAssembly and its content security policy stays strict), no face blend shapes, colour textures only, and one small
// seated pose instead of the animation libraries.
// Usage: node tools/import-people.mjs <lowDir> <animationsDir> <meshopt_decoder.module.js> (decoder from three r188)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { CAST } from '../web/js/cast.js';

const [, , lowDir, animDir, decoderPath] = process.argv;
const { MeshoptDecoder } = await import(pathToFileURL(path.resolve(decoderPath)));
await MeshoptDecoder.ready;
const out = fileURLToPath(new URL('../web/models/', import.meta.url));
const files = d => fs.readdirSync(d, { recursive: true }).map(f => path.join(d, f)).filter(f => f.endsWith('.glb'));
const EXT = 'EXT_meshopt_compression';

function read(file) {
  const d = fs.readFileSync(file), n = d.readUInt32LE(12);
  const json = JSON.parse(d.subarray(20, 20 + n)), bin = d.subarray(28 + n);
  const view = i => {
    const v = json.bufferViews[i], c = v.extensions?.[EXT];
    if (!c) return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    const target = new Uint8Array(c.count * c.byteStride);
    MeshoptDecoder.decodeGltfBuffer(target, c.count, c.byteStride, bin.subarray(c.byteOffset || 0, (c.byteOffset || 0) + c.byteLength), c.mode, c.filter);
    return Buffer.from(target.buffer);
  };
  return { json, view };
}

function write(file, json, chunks) {
  let offset = 0;
  const parts = chunks.map((data, i) => {
    Object.assign(json.bufferViews[i], { buffer: 0, byteOffset: offset, byteLength: data.length });
    delete json.bufferViews[i].extensions;
    const padded = Buffer.concat([data, Buffer.alloc((4 - data.length % 4) % 4)]);
    offset += padded.length;
    return padded;
  });
  json.buffers = [{ byteLength: offset }];
  let text = Buffer.from(JSON.stringify(json));
  text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 0x20)]);
  const head = (...n) => Buffer.from(new Uint32Array(n).buffer);
  fs.writeFileSync(file, Buffer.concat([head(0x46546c67, 2, 28 + text.length + offset, text.length, 0x4e4f534a), text, head(offset, 0x004e4942), ...parts]));
}

function person(source, target) {
  const { json, view } = read(source);
  for (const mesh of json.meshes) { delete mesh.weights; delete mesh.extras; for (const p of mesh.primitives) delete p.targets; }
  delete json.animations;
  // surface detail does not show from across a room: keep the colour textures only
  const colours = [];
  for (const m of json.materials) {
    delete m.normalTexture; delete m.occlusionTexture; delete m.pbrMetallicRoughness.metallicRoughnessTexture;
    const map = m.pbrMetallicRoughness.baseColorTexture;
    if (map) map.index = colours.push(json.textures[map.index]) - 1;
  }
  const images = [];
  for (const t of colours) {
    const holder = t.extensions?.EXT_texture_webp || t;
    holder.source = images.push(json.images[holder.source]) - 1;
  }
  json.textures = colours;
  json.images = images;
  // keep only what is still referenced
  const accessors = [], views = [], chunks = [];
  const useView = i => { let at = views.indexOf(i); if (at < 0) { at = views.push(i) - 1; chunks.push(view(i)); } return at; };
  const used = new Map();
  const use = i => {
    if (used.has(i)) return used.get(i);
    const a = { ...json.accessors[i] };
    if (a.sparse) throw new Error('sparse accessor');
    a.bufferView = useView(a.bufferView);
    used.set(i, accessors.push(a) - 1);
    return used.get(i);
  };
  for (const mesh of json.meshes) for (const p of mesh.primitives) {
    for (const k of Object.keys(p.attributes)) p.attributes[k] = use(p.attributes[k]);
    p.indices = use(p.indices);
  }
  for (const skin of json.skins) skin.inverseBindMatrices = use(skin.inverseBindMatrices);
  for (const image of json.images) image.bufferView = useView(image.bufferView);
  json.accessors = accessors;
  json.bufferViews = views.map(i => ({ ...json.bufferViews[i] }));
  for (const key of ['extensionsUsed', 'extensionsRequired']) json[key] = (json[key] || []).filter(e => e !== EXT);
  write(target, json, chunks);
}

// node names the way three.js spells them after loading
const clean = n => n.replace(/\s/g, '_').replace(/[[\].:/]/g, '');
function pose(file) {
  const { json, view } = read(file);
  const clip = json.animations.find(a => a.name === 'sit_chair_idle'), bones = {};
  for (const { sampler, target } of clip.channels) {
    if (target.path !== 'rotation') continue;
    const a = json.accessors[clip.samplers[sampler].output], data = view(a.bufferView), at = a.byteOffset || 0;
    const get = { 5126: i => data.readFloatLE(at + i * 4), 5122: i => Math.max(-1, data.readInt16LE(at + i * 2) / 32767) }[a.componentType];
    bones[clean(json.nodes[target.node].name)] = [0, 1, 2, 3].map(i => +get(i).toFixed(5));
  }
  return bones;
}

fs.mkdirSync(out, { recursive: true });
const models = files(lowDir);
const names = [...new Set(Object.values(CAST))];
for (const name of names) {
  const source = models.find(f => path.basename(f).startsWith(`${name}.`));
  if (!source) throw new Error(`missing model ${name}`);
  person(source, path.join(out, `${name}.glb`));
}
const anims = files(animDir);
const poses = Object.fromEntries(['female', 'male'].map(g => [g, pose(anims.find(f => f.endsWith(`anims-${g}.glb`)))]));
fs.writeFileSync(path.join(out, 'seated-pose.json'), JSON.stringify(poses));
console.log(names.length, 'people,', Object.keys(poses.male).length, 'posed bones');
