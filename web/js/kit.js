// Small building blocks shared by the room, the furniture and the surroundings.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rnd, softShadow, radialGlow } from './textures.js';

const mats = new Map();
export function mat(color, rough = .75, metal = 0, emissive = null, power = 1) {
  const key = [color, rough, metal, emissive, power].join();
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...(emissive ? { emissive, emissiveIntensity: power } : {}) }));
  return mats.get(key);
}
// Self-lit surfaces (screens, bulbs, neon).
export const lit = (color, power = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), toneMapped: false });

const geos = new Map();
const cached = (key, make) => { if (!geos.has(key)) geos.set(key, make()); return geos.get(key); };

export function place(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
export function box(parent, w, h, d, material, x = 0, y = 0, z = 0, r = .02) {
  const radius = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const geo = cached(`b${w},${h},${d},${radius}`, () => radius > .009 ? new RoundedBoxGeometry(w, h, d, radius > .06 ? 3 : radius > .024 ? 2 : 1, radius) : new THREE.BoxGeometry(w, h, d));
  return place(parent, geo, material, x, y, z);
}
export const cyl = (parent, rt, rb, h, material, x, y, z, seg = 20) =>
  place(parent, cached(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), material, x, y, z);
export const ball = (parent, r, material, x, y, z, seg = 16) =>
  place(parent, cached(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7))), material, x, y, z);
export const group = (parent, x = 0, y = 0, z = 0, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g;
};
export function panel(parent, w, h, material, x, y, z) {
  const m = new THREE.Mesh(cached(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), material);
  m.position.set(x, y, z); parent.add(m); return m;
}

let shadowMat, glowMap;
// Contact shadow on the floor under a piece of furniture.
export function contact(parent, w, d, x = 0, z = 0, opacity = .5, y = .047) {
  shadowMat ??= new Map();
  if (!shadowMat.has(opacity)) shadowMat.set(opacity, new THREE.MeshBasicMaterial({ map: softShadow(), transparent: true, opacity, depthWrite: false }));
  const m = panel(parent, w * 1.9, d * 1.9, shadowMat.get(opacity), x, y, z);
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
}
export function glow(parent, color, size, opacity) {
  glowMap ??= radialGlow();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowMap, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; parent.add(m); return m;
}

// Leaves are collected from every plant and drawn as one instanced mesh per green.
const leaves = [];
const GREENS = ['#2c7a4b', '#3b9560', '#1f5f41', '#56a86b'];
export function leaf(parent, x, y, z, length, width, yaw, pitch, tone) {
  const o = new THREE.Object3D();
  o.position.set(x, y, z); o.rotation.set(pitch, yaw, 0, 'YXZ'); o.scale.set(width, width, length);
  parent.add(o); leaves.push({ o, tone: tone % GREENS.length });
}
export function growLeaves(scene) {
  // A pointed blade along +z, cupped across and drooping at the tip.
  const geo = new THREE.PlaneGeometry(1, 1, 4, 8).rotateX(-Math.PI / 2).translate(0, 0, .5);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), x = p.getX(i), half = Math.sin(Math.PI * Math.min(.97, z * .9 + .07));
    p.setX(i, x * half); p.setY(i, Math.abs(x) * .28 * half - z * z * .22);
  }
  geo.computeVertexNormals();
  scene.updateMatrixWorld(true);
  GREENS.forEach((color, tone) => {
    const list = leaves.filter(l => l.tone === tone);
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .55, side: THREE.DoubleSide }), list.length);
    list.forEach((l, i) => mesh.setMatrixAt(i, l.o.matrixWorld));
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  });
  for (const l of leaves) l.o.removeFromParent();
  leaves.length = 0;
}

// Three plant shapes so no two corners look the same.
export function plant(parent, x, z, s = 1, kind = 0) {
  const g = group(parent, x, 0, z, rnd() * 6); g.scale.setScalar(s);
  const pot = mat(['#e8e2d4', '#b4654a', '#2f3550'][kind % 3], kind % 3 === 1 ? .8 : .35);
  contact(g, .6, .6, 0, 0, .55);
  cyl(g, .3, .21, .52, pot, 0, .27, 0, 28);
  cyl(g, .315, .315, .045, pot, 0, .53, 0, 28);
  cyl(g, .27, .27, .02, mat('#2a1c14', 1), 0, .545, 0, 24);
  if (kind % 3 === 0) { // fig tree
    cyl(g, .028, .045, .9, mat('#6a4a30', .9), 0, .98, 0, 8);
    for (let i = 0; i < 75; i++) { const a = i * 2.4, r = .04 + rnd() * .3; leaf(g, Math.cos(a) * r, 1.05 + rnd() * .8, Math.sin(a) * r, .26 + rnd() * .12, .15 + rnd() * .05, a, -.5 + rnd() * .9, i); }
  } else if (kind % 3 === 1) { // broad leaves fanning out
    for (let i = 0; i < 24; i++) { const a = i * 2.4; leaf(g, 0, .55 + rnd() * .12, 0, .42 + rnd() * .34, .26 + rnd() * .1, a, -1.25 + (i / 24) * 1.05, i); }
  } else { // tall blades
    for (let i = 0; i < 30; i++) { const a = i * 2.4, r = rnd() * .15; leaf(g, Math.cos(a) * r, .54, Math.sin(a) * r, .65 + rnd() * .55, .085, a, -1.5 + rnd() * .25, i); }
  }
  return g;
}
export function shrub(parent, x, y, z, n = 16, size = .2) {
  for (let i = 0; i < n; i++) { const a = i * 2.4; leaf(parent, x + (rnd() - .5) * .3, y + rnd() * .12, z + (rnd() - .5) * .12, size * (.8 + rnd() * .6), size * .6, a, -.9 + rnd() * .8, i); }
}
