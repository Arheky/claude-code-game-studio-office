// Furniture and objects. Every department gets things that say what it does.
import { L } from './i18n.js';
import * as THREE from 'three';
import { mat, lit, box, cyl, ball, group, panel, place, contact, glow, plant } from './kit.js';
import { canvasTexture, rnd } from './textures.js';

const metal = () => mat('#2a2e42', .32, .75);
const dark = () => mat('#12141d', .42, .35);
const oak = () => mat('#7a5337', .45);
const paper = () => mat('#f1ede0', .9);
const WALL_FONT = '"Segoe UI Variable Display","Segoe UI",sans-serif';

// A flat painted surface (board, poster, screen).
export function picture(parent, w, h, draw, x, y, z, { glowing = false, px = 220, cut = false } = {}) {
  const map = canvasTexture(Math.round(w * px), Math.round(h * px), draw);
  const material = glowing ? new THREE.MeshBasicMaterial({ map, toneMapped: false }) : new THREE.MeshStandardMaterial({ map, roughness: .7, ...(cut ? { alphaTest: .5 } : {}) });
  return panel(parent, w, h, material, x, y, z);
}

export function officeChair(parent, color, x, z, ry = 0) {
  const g = group(parent, x, 0, z, ry), seat = mat(color, .7), frame = metal();
  box(g, .56, .11, .54, seat, 0, .46, 0, .055);
  const back = box(g, .52, .62, .085, seat, 0, .9, -.3, .06); back.rotation.x = -.09;
  box(g, .4, .06, .05, dark(), 0, .68, -.29, .02);
  box(g, .09, .34, .045, frame, 0, .62, -.32, .02);
  for (const s of [-1, 1]) { box(g, .045, .2, .045, frame, s * .31, .56, -.04, .015); box(g, .08, .04, .3, dark(), s * .31, .67, 0, .018); }
  cyl(g, .05, .05, .3, frame, 0, .26, 0, 14); cyl(g, .075, .075, .04, dark(), 0, .4, 0, 14);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * .4;
    box(g, .055, .04, .34, frame, Math.sin(a) * .16, .11, Math.cos(a) * .16, .018).rotation.y = a;
    ball(g, .042, dark(), Math.sin(a) * .32, .045, Math.cos(a) * .32, 10);
  }
  return g;
}

function keyboardTexture() {
  return canvasTexture(256, 96, (g, w, h) => {
    g.fillStyle = '#141722'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) { g.fillStyle = '#2b3048'; g.beginPath(); g.roundRect(8 + c * 17.4, 8 + r * 21, 14, 17, 3); g.fill(); g.fillStyle = 'rgba(200,215,255,.5)'; g.fillRect(12 + c * 17.4, 13 + r * 21, 4, 3); }
  });
}
let keys;

export function workstation(g, role, isDirector) {
  const w = isDirector ? 2.1 : 1.66, leg = metal();
  const top = isDirector ? mat('#4b2e21', .28) : mat('#c99b6e', .38);
  box(g, w, .055, .86, top, 0, .745, .83, .022);
  box(g, w - .02, .03, .84, mat(isDirector ? '#2f1c14' : '#8d6744', .5), 0, .706, .83, .012);
  for (const s of [-1, 1]) { // U-shaped steel legs
    const x = s * (w / 2 - .1);
    box(g, .055, .69, .055, leg, x, .35, .5); box(g, .055, .69, .055, leg, x, .35, 1.16); box(g, .055, .045, .72, leg, x, .03, .83);
  }
  box(g, w - .24, .24, .02, leg, 0, .55, 1.2);
  // drawers and tower
  const side = -w / 2 + .34;
  box(g, .4, .5, .56, mat('#242940', .55, .2), side, .29, .9, .025);
  for (const y of [.44, .28, .12]) box(g, .16, .022, .02, leg, side, y, .61, .008);
  const tower = w / 2 - .34;
  box(g, .24, .46, .52, dark(), tower, .26, .92, .03);
  box(g, .012, .34, .012, lit(role.color, 1.8), tower - .09, .28, .655, 0);
  box(g, .035, .62, .035, dark(), .1, .42, 1.19, 0); // cable run
  // desk mat, keyboard, mouse
  box(g, w * .62, .006, .42, mat('#1b1f30', .85), .05, .776, .6, 0);
  box(g, .6, .026, .22, dark(), 0, .79, .56, .01);
  keys ??= new THREE.MeshStandardMaterial({ map: keyboardTexture(), roughness: .6 });
  panel(g, .57, .2, keys, 0, .8045, .56).rotation.set(-Math.PI / 2, 0, Math.PI);
  box(g, .09, .042, .14, dark(), .43, .8, .58, .04);
  // mug with coffee
  const mugX = -w / 2 + .2;
  cyl(g, .056, .05, .12, mat(role.color, .28), mugX, .84, .62, 20);
  cyl(g, .045, .045, .005, mat('#3b2416', .25), mugX, .9, .62, 20);
  place(g, new THREE.TorusGeometry(.034, .01, 8, 16), mat(role.color, .28), mugX - .062, .84, .62);
  // lamp with a jointed arm
  const lx = w / 2 - .16;
  cyl(g, .085, .1, .028, leg, lx, .79, 1.08);
  box(g, .022, .36, .022, leg, lx, .96, 1.09).rotation.x = .2;
  box(g, .022, .26, .022, leg, lx - .02, 1.16, 1.0).rotation.x = -1.0;
  const shade = cyl(g, .045, .11, .12, new THREE.MeshStandardMaterial({ color: role.color, emissive: '#ffb35c', emissiveIntensity: .05, roughness: .4, metalness: .3 }), lx - .05, 1.19, .89);
  personalise(g, role, w);
  return { width: w, shade };
}

export function monitor(g, mx, turn, screens, accent, sw = .76, sh = .46) {
  const m = group(g, mx, .775, 1.06, turn);
  box(m, .26, .014, .17, metal(), 0, .008, 0, .006); box(m, .05, .24, .025, metal(), 0, .13, .035);
  box(m, sw + .028, sh + .028, .03, dark(), 0, .21 + sh / 2, 0, .012);
  box(m, sw * .5, sh * .45, .03, dark(), 0, .2 + sh / 2, .02, .012);
  box(m, .07, .012, .006, lit(accent, 1.5), 0, .21 + sh / 2, .037, 0);
  const c = document.createElement('canvas'); c.width = 384; c.height = 232;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const face = panel(m, sw, sh, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, .21 + sh / 2, -.017);
  face.rotation.y = Math.PI;
  screens.push({ g: c.getContext('2d'), tex });
}

function headphones(g, x, z, accent) {
  const band = place(g, new THREE.TorusGeometry(.115, .02, 10, 28, Math.PI), dark(), x, .81, z);
  band.rotation.x = -.35;
  for (const s of [-.115, .115]) cyl(g, .052, .052, .055, mat(accent, .35), x + s, .81, z, 18).rotation.z = Math.PI / 2;
}

function personalise(g, role, w) {
  const accent = mat(role.color, .45), left = -w / 2 + .26;
  for (let i = 0; i < 3; i++) box(g, .2, .007, .27, paper(), left + i * .014, .776 + i * .008, .98 - i * .012, 0).rotation.y = .18 * i - .2;
  if (role.dept === 'art') {
    box(g, .38, .016, .27, dark(), -.48, .786, .66, .006); box(g, .31, .004, .2, accent, -.48, .796, .66, 0);
    cyl(g, .045, .04, .11, mat('#d9d4c6', .5), -.66, .83, .92, 14);
    for (let i = 0; i < 4; i++) cyl(g, .008, .008, .2, mat(['#e76f51', '#8ab4f8', '#e9c46a', '#34d399'][i], .5), -.665 + i * .014, .92, .92, 6).rotation.z = (i - 1.5) * .14;
  } else if (role.dept === 'code') {
    for (const [dx, dz, c] of [[-.52, .72, '#22c55e'], [-.62, .82, '#ef4444']]) cyl(g, .043, .043, .15, mat(c, .22, .6), dx, .85, dz, 14);
    ball(g, .065, mat('#fde047', .35), .56, .84, .95); ball(g, .042, mat('#fde047', .35), .56, .93, .93); box(g, .035, .016, .04, mat('#fb923c', .4), .56, .925, .885, .005);
  } else if (role.dept === 'design') {
    for (let i = 0; i < 4; i++) box(g, .1, .005, .1, mat(['#fde047', '#f9a8d4', '#93c5fd', '#86efac'][i], .9), -.62 + (i % 2) * .115, .777, .6 + (i >> 1) * .115, 0).rotation.y = (i - 1.5) * .1;
    for (let i = 0; i < 3; i++) box(g, .065, .065, .065, mat(['#a78bfa', '#f4f1de', '#f472b6'][i], .35), .55 + i * .02, .81 + (i === 2 ? .065 : 0), .92 + (i % 2) * .09, .012).rotation.y = i;
  } else if (role.dept === 'quality') {
    for (let i = 0; i < 3; i++) { box(g, .1, .016, .2, dark(), -.66 + i * .125, .784, .66, .012); panel(g, .08, .17, lit(['#34d399', '#8ab4f8', '#34d399'][i], .9), -.66 + i * .125, .793, .66).rotation.x = -Math.PI / 2; }
  } else if (role.dept === 'publish') {
    cyl(g, .035, .1, .17, accent, -.55, .85, .72, 16).rotation.z = Math.PI / 2; box(g, .03, .1, .03, dark(), -.54, .8, .72);
  } else for (let i = 0; i < 3; i++) box(g, .25, .045, .18, mat(['#8ab4f8', '#e76f51', '#e9c46a'][i], .7), -.57, .8 + i * .046, .72, .008).rotation.y = i * .15;
  if (role.id === 'audio-director') { headphones(g, .52, .66, role.color); for (const s of [-.66, .66]) { box(g, .17, .27, .15, dark(), s, .91, 1.06, .02); cyl(g, .055, .055, .012, accent, s, .87, .982, 18).rotation.x = Math.PI / 2; cyl(g, .028, .028, .012, mat('#d9d4c6', .4), s, .975, .982, 14).rotation.x = Math.PI / 2; } }
  if (role.id === 'main') { box(g, .26, .07, .07, mat('#f5b544', .25, .8), 0, .81, 1.19, .012); cyl(g, .03, .05, .1, mat('#f5b544', .25, .8), .78, .83, .7, 14); ball(g, .045, mat('#f5b544', .25, .8), .78, .92, .7); }
}

// ---------- department set pieces ----------
function stand(g, w, y = .9) { for (const s of [-1, 1]) { box(g, .05, y * 2 - .2, .05, metal(), s * (w / 2 - .12), y - .1, 0); box(g, .07, .04, .5, metal(), s * (w / 2 - .12), .03, 0); } }

export function whiteboard(scene, x, z, ry) {
  const g = group(scene, x, 0, z, ry); contact(g, 1.9, .5);
  stand(g, 1.9);
  box(g, 1.9, 1.15, .06, mat('#cfd3df', .3, .6), 0, 1.35, 0, .02);
  picture(g, 1.82, 1.07, (c, w, h) => {
    c.fillStyle = '#f7f7f2'; c.fillRect(0, 0, w, h); c.lineWidth = 4; c.lineCap = 'round';
    c.strokeStyle = '#37507a'; const nodes = [[60, 60], [170, 130], [290, 60]];
    for (const [nx, ny] of nodes) c.strokeRect(nx - 36, ny - 22, 72, 44);
    c.beginPath(); c.moveTo(96, 72); c.lineTo(134, 112); c.moveTo(206, 112); c.lineTo(254, 76); c.moveTo(290, 84); c.bezierCurveTo(260, 190, 90, 190, 60, 90); c.stroke();
    ['#fde047', '#f9a8d4', '#93c5fd', '#86efac', '#fdba74'].forEach((col, i) => { c.fillStyle = col; c.fillRect(30 + i * 68, 180 + (i % 2) * 8, 46, 42); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(36 + i * 68, 190 + (i % 2) * 8, 32, 3); c.fillRect(36 + i * 68, 200 + (i % 2) * 8, 24, 3); });
  }, 0, 1.35, .034);
  box(g, 1.3, .03, .1, metal(), 0, .76, .06);
}

export function serverRack(scene, x, z, ry, blinkers) {
  const g = group(scene, x, 0, z, ry); contact(g, 1, .8, 0, 0, .7);
  box(g, .95, 2.05, .72, mat('#161a2a', .35, .6), 0, 1.03, 0, .04);
  box(g, .83, 1.86, .02, mat('#090b14', .2, .7), 0, 1.03, .362, 0);
  for (const s of [-1, 1]) {
    box(g, .02, 1.9, .02, lit('#3f6dff', 1.4), s * .445, 1.03, .37, 0); // front edge light
    for (let i = 0; i < 14; i++) box(g, .012, .03, .44, mat('#3a4064', .45, .6), s * .478, .45 + i * .095, 0, 0); // side vents
  }
  box(g, .7, .1, .5, mat('#252a40', .4, .6), 0, 2.11, 0, .02);
  for (const s of [-.2, .2]) cyl(g, .13, .13, .03, mat('#090b14', .3, .7), s, 2.17, 0, 20);
  for (let row = 0; row < 11; row++) {
    const y = .22 + row * .165;
    box(g, .77, .12, .02, mat('#252a40', .4, .6), 0, y, .375, .006);
    for (let i = 0; i < 4; i++) {
      const led = panel(g, .026, .026, lit(rnd() < .75 ? '#3dffa8' : '#5aa9ff', 1.7), -.3 + i * .065, y, .387);
      led.userData.dynamic = true; blinkers.push(led);
    }
    box(g, .3, .012, .01, mat('#3a4064', .5), .17, y, .387, 0);
  }
  glow(g, '#3dffa8', 2.2, .12).position.set(0, .05, .8);
}

export function easel(scene, x, z, ry) {
  const g = group(scene, x, 0, z, ry); contact(g, 1, .7);
  for (const [dx, dz, tilt] of [[-.42, .12, .05], [.42, .12, -.05], [0, -.35, 0]]) { const l = box(g, .05, 1.75, .05, oak(), dx, .85, dz); l.rotation.set(dz < 0 ? .2 : -.1, 0, tilt); }
  box(g, 1.05, .05, .14, oak(), 0, .72, .14);
  const canvas = group(g, 0, 1.24, .12); canvas.rotation.x = -.1;
  box(canvas, 1.02, .92, .05, mat('#efe9da', .8), 0, 0, 0, .008);
  picture(canvas, .94, .84, (c, w, h) => {
    const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#3b2a7a'); s.addColorStop(.55, '#f472b6'); s.addColorStop(1, '#ffd08a'); c.fillStyle = s; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff3d0'; c.beginPath(); c.arc(w * .62, h * .42, w * .12, 0, 7); c.fill();
    for (const [col, base] of [['#6d3f86', .62], ['#40275f', .74], ['#1f1638', .86]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * base); c.quadraticCurveTo(w * .3, h * (base - .2), w * .55, h * base); c.quadraticCurveTo(w * .8, h * (base + .1), w, h * (base - .08)); c.lineTo(w, h); c.fill(); }
  }, 0, 0, .028);
  const stool = group(g, .85, 0, .35); cyl(stool, .2, .2, .06, mat('#c2415c', .6), 0, .55, 0, 20); cyl(stool, .03, .03, .53, metal(), 0, .27, 0, 10); cyl(stool, .18, .2, .03, metal(), 0, .02, 0, 20);
}

function boardOnStand(scene, x, z, ry, draw) {
  const g = group(scene, x, 0, z, ry); contact(g, 1.6, .5); stand(g, 1.6);
  box(g, 1.6, 1.05, .06, mat('#14172a', .4, .4), 0, 1.3, 0, .025);
  picture(g, 1.52, .97, draw, 0, 1.3, .034, { glowing: true });
}

export const chartBoard = (scene, x, z, ry) => boardOnStand(scene, x, z, ry, (c, w, h) => {
  c.fillStyle = '#121834'; c.fillRect(0, 0, w, h); c.fillStyle = '#fb923c'; c.font = `700 30px ${WALL_FONT}`; c.fillText(L('Yayın', 'Releases'), 22, 42);
  [.3, .45, .4, .62, .72, .9].forEach((v, i) => { c.fillStyle = i === 5 ? '#fb923c' : '#4c5596'; c.beginPath(); c.roundRect(26 + i * 50, h - 26 - v * (h - 90), 30, v * (h - 90), 6); c.fill(); });
});

export const kanban = (scene, x, z, ry) => boardOnStand(scene, x, z, ry, (c, w, h) => {
  c.fillStyle = '#121834'; c.fillRect(0, 0, w, h);
  [[L('Sırada', 'Queued'), 3, '#8f9bc4'], [L('Sürüyor', 'Doing'), 2, '#f5b544'], [L('Bitti', 'Done'), 4, '#34d399']].forEach(([name, n, col], i) => {
    const x0 = 14 + i * (w - 20) / 3; c.fillStyle = col; c.font = `700 22px ${WALL_FONT}`; c.fillText(name, x0, 30);
    for (let k = 0; k < n; k++) { c.fillStyle = '#242b52'; c.beginPath(); c.roundRect(x0, 44 + k * 40, (w - 50) / 3, 32, 7); c.fill(); c.fillStyle = col; c.fillRect(x0, 44 + k * 40, 5, 32); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x0 + 14, 54 + k * 40, 56, 4); c.fillRect(x0 + 14, 64 + k * 40, 34, 4); }
  });
});

export function deviceBench(scene, x, z, ry) {
  const g = group(scene, x, 0, z, ry); contact(g, 1.8, .7);
  box(g, 1.8, .07, .7, oak(), 0, .9, 0, .02); for (const s of [-.82, .82]) box(g, .06, .88, .6, metal(), s, .44, 0);
  box(g, 1.7, .05, .6, metal(), 0, .34, 0);
  for (let i = 0; i < 5; i++) { const p = group(g, -.68 + i * .34, .94, .05); p.rotation.x = -.5; box(p, .19, .36, .024, dark(), 0, .17, 0, .02); panel(p, .165, .32, lit(['#34d399', '#2a3560', '#8ab4f8', '#34d399', '#f5b544'][i], .85), 0, .17, .014); }
  box(g, .5, .3, .4, mat('#1d4038', .5), -.4, .52, 0, .04); box(g, .4, .24, .4, mat('#242940', .5), .35, .49, 0, .03);
}

export function globe(scene, x, z, spinners) {
  const g = group(scene, x, 0, z); contact(g, .9, .9, 0, 0, .55);
  cyl(g, .34, .4, .08, metal(), 0, .04, 0, 32); cyl(g, .04, .04, .85, metal(), 0, .48, 0, 12);
  const map = canvasTexture(512, 256, (c, w, h) => {
    c.fillStyle = '#1b3a78'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#4fc58a'; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(rnd() * w, 40 + rnd() * (h - 80), 8 + rnd() * 34, 6 + rnd() * 20, rnd() * 3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(190,215,255,.3)'; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * w / 8, 0); c.lineTo(i * w / 8, h); c.stroke(); } for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(0, i * h / 5); c.lineTo(w, i * h / 5); c.stroke(); }
  });
  const world = place(g, new THREE.SphereGeometry(.42, 32, 22), new THREE.MeshStandardMaterial({ map, roughness: .35, emissive: '#2a4a90', emissiveIntensity: .25, emissiveMap: map }), 0, 1.3, 0);
  world.userData.dynamic = true; spinners.push(world);
  place(g, new THREE.TorusGeometry(.49, .018, 8, 48, Math.PI * 1.25), mat('#f5b544', .25, .85), 0, 1.3, 0).rotation.z = -.9;
}

export function shelf(scene, x, z, ry) {
  const g = group(scene, x, 0, z, ry); contact(g, 2.3, .6);
  const wood = mat('#4e3426', .5);
  for (const s of [-1.12, 1.12]) box(g, .08, 2.6, .46, wood, s, 1.3, 0);
  box(g, 2.3, 2.55, .04, mat('#2b1d16', .8), 0, 1.3, -.22, 0);
  const colors = ['#e76f51', '#e9c46a', '#2a9d8f', '#8ab4f8', '#c77dff', '#f4f1de', '#3d4a7a'];
  for (let row = 0; row < 4; row++) {
    const y = .16 + row * .76;
    box(g, 2.3, .06, .46, wood, 0, y, 0);
    if (row === 3) break;
    box(g, 2.1, .012, .012, lit('#ffc47a', 1.5), 0, y + .73, .18, 0);
    for (let bx = -1.02; bx < .9;) {
      const w = .055 + rnd() * .08, h = .32 + rnd() * .24;
      if (rnd() < .76) box(g, w, h, .3, mat(colors[(rnd() * colors.length) | 0], .65), bx + w / 2, y + .03 + h / 2, -.02, .008);
      else if (rnd() < .5) ball(g, .1, mat('#f5b544', .3, .8), bx + .1, y + .13, 0);
      bx += w + .012 + (rnd() < .1 ? .12 : 0);
    }
  }
  plant(scene, x + Math.cos(ry) * 1.7, z - Math.sin(ry) * 1.7, .75, 2);
}

export function arcade(scene, x, z, ry, color) {
  const g = group(scene, x, 0, z, ry); contact(g, 1.1, .95, 0, 0, .7);
  const body = mat(color, .35, .2);
  box(g, 1, 1.1, .85, body, 0, .55, 0, .07); box(g, 1, .95, .55, body, 0, 1.55, -.14, .07);
  for (const s of [-.505, .505]) box(g, .02, 1.7, .08, lit(color, 2.2), s, .95, .36, 0);
  box(g, .96, .09, .5, dark(), 0, 1.14, .24, .03).rotation.x = .18;
  picture(g, .76, .62, (c, w, h) => {
    c.fillStyle = '#070a18'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#34d399'; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) c.fillRect(w * .1 + i * w * .14, h * .12 + r * h * .15, w * .08, h * .07);
    c.fillStyle = '#f472b6'; c.fillRect(w * .44, h * .82, w * .14, h * .07); c.fillRect(w * .485, h * .74, w * .05, h * .08);
  }, 0, 1.55, .14, { glowing: true });
  box(g, 1, .22, .12, lit('#ffc47a', 1.5), 0, 2.13, .1, .03);
  cyl(g, .02, .02, .14, dark(), -.18, 1.26, .28, 8); ball(g, .055, mat('#ef4444', .25), -.18, 1.34, .28);
  for (const bx of [.08, .22]) cyl(g, .045, .045, .03, mat('#fde047', .3), bx, 1.2, .3, 14);
  glow(g, color, 2.6, .22).position.set(0, .06, .7);
}

export function lounge(scene) {
  const fabric = mat('#46548a', .92), cushion = mat('#5b6aa3', .95), wood = oak();
  const rug = picture(scene, 4.6, 3.8, (c, w, h) => {
    c.beginPath(); c.roundRect(0, 0, w, h, 60); c.clip(); c.fillStyle = '#2a2446'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { c.strokeStyle = i % 2 ? '#b98a5a' : '#6d5aa8'; c.lineWidth = 6; c.beginPath(); c.roundRect(20 + i * 30, 20 + i * 22, w - 40 - i * 60, h - 40 - i * 44, 40); c.stroke(); }
  }, -11.6, .02, 8.1, { px: 140, cut: true });
  rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true;
  const g = group(scene, -13.2, 0, 8.1, Math.PI / 2); contact(g, 3.4, 1.3, 0, 0, .7);
  box(g, 3.4, .34, 1.2, fabric, 0, .34, 0, .13); box(g, 3.4, .78, .32, fabric, 0, .82, -.52, .15);
  for (const x of [-1.7, 1.7]) box(g, .34, .6, 1.22, fabric, x, .6, 0, .15);
  for (const x of [-1.03, 0, 1.03]) { box(g, 1.0, .22, .9, cushion, x, .6, .08, .1); box(g, .96, .5, .2, cushion, x, .94, -.3, .1).rotation.x = -.14; }
  box(g, .5, .45, .16, mat('#f5b544', .85), -1.25, .95, -.1, .08).rotation.set(-.2, .2, .15);
  box(g, .46, .42, .16, mat('#c2415c', .85), 1.28, .94, -.1, .08).rotation.set(-.2, -.2, -.12);
  for (const x of [-1.55, 1.55]) for (const z of [-.45, .45]) cyl(g, .03, .02, .16, wood, x, .08, z, 10);
  cat(g, .45, .73, .15);
  const table = group(scene, -11.3, 0, 8.1); contact(table, 1, 1.7, 0, 0, .5);
  box(table, .95, .06, 1.7, wood, 0, .46, 0, .03); for (const x of [-.38, .38]) for (const z of [-.72, .72]) cyl(table, .025, .018, .43, metal(), x, .22, z, 10);
  cyl(table, .07, .06, .13, mat('#f4f1de', .3), .1, .555, .45, 16); box(table, .4, .03, .3, mat('#8ab4f8', .7), -.1, .505, -.35, .008); box(table, .36, .03, .28, mat('#e76f51', .7), -.08, .537, -.33, .008).rotation.y = .3;
  // floor lamp
  const l = group(scene, -13.9, 0, 10.4); contact(l, .5, .5);
  cyl(l, .22, .25, .05, metal(), 0, .025, 0, 24); cyl(l, .022, .022, 1.9, metal(), 0, .97, 0, 10);
  cyl(l, .2, .34, .36, mat('#ffdfae', .9, 0, '#ffb35c', .9), 0, 2.0, 0, 24);
  glow(l, '#ffb35c', 4.2, .3).position.set(0, .06, 0);
}

function cat(parent, x, y, z) {
  const g = group(parent, x, y, z, -.5), fur = mat('#d98b45', .9), pale = mat('#f1d2a6', .9);
  ball(g, .17, fur, 0, .1, 0).scale.set(1.35, .72, 1);
  ball(g, .1, fur, .2, .13, .08);
  ball(g, .045, pale, .28, .11, .12).scale.set(1, .7, .9);
  for (const s of [-1, 1]) place(g, new THREE.ConeGeometry(.033, .075, 10), fur, .2 + s * .05, .23, .06 - s * .02);
  place(g, new THREE.TorusGeometry(.17, .032, 10, 24, Math.PI * 1.1), fur, -.03, .05, .02).rotation.set(Math.PI / 2, 0, -.2);
}

export function coffeeBar(scene, x, z, ry, steam) {
  const g = group(scene, x, 0, z, ry); contact(g, 3.4, .95, 0, 0, .7);
  box(g, 3.3, .98, .82, mat('#2d3358', .6), 0, .49, 0, .05);
  for (let i = 0; i < 14; i++) box(g, .1, .86, .03, oak(), -1.5 + i * .23, .49, .42, .012);
  box(g, 3.45, .08, .96, mat('#8f8a9c', .25, .2), 0, 1.02, 0, .02);
  box(g, .8, .62, .52, mat('#b83227', .22, .5), -.85, 1.37, -.04, .09); box(g, .6, .14, .1, metal(), -.85, 1.5, .26, .03);
  for (const s of [-.2, .2]) { cyl(g, .035, .035, .08, metal(), -.85 + s, 1.27, .25, 12); cyl(g, .065, .055, .1, paper(), -.85 + s, 1.11, .27, 16); }
  for (let i = 0; i < 4; i++) cyl(g, .072, .06, .13, mat(['#f4f1de', '#8ab4f8', '#e9c46a', '#f4f1de'][i], .3), .05 + i * .24, 1.125, .12, 18);
  cyl(g, .2, .14, .12, mat('#f4f1de', .4), 1.3, 1.12, 0, 24);
  for (const [dx, dz, c] of [[0, 0, '#f97316'], [.09, .05, '#84cc16'], [-.08, .04, '#ef4444'], [0, -.08, '#facc15']]) ball(g, .072, mat(c, .4), 1.3 + dx, 1.21, dz);
  for (const s of [-.9, .1, 1.1]) { const st = group(g, s, 0, .95); contact(st, .4, .4); cyl(st, .22, .22, .09, mat('#f5b544', .5), 0, .72, 0, 24); cyl(st, .03, .03, .66, metal(), 0, .36, 0, 10); cyl(st, .2, .23, .035, metal(), 0, .02, 0, 24); place(st, new THREE.TorusGeometry(.13, .012, 6, 24), metal(), 0, .28, 0).rotation.x = Math.PI / 2; }
  steam.push(...[0, 1, 2].map(i => { const s = panel(g, .2, .2, new THREE.MeshBasicMaterial({ color: '#dfe6ff', transparent: true, opacity: 0, depthWrite: false, alphaMap: steamAlpha() }), -.65, 1.2, .27); s.userData = { dynamic: true, phase: i / 3 }; return s; }));
}
let steamMap;
const steamAlpha = () => steamMap ??= canvasTexture(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, { srgb: false });

export function meeting(scene, x, z) {
  const g = group(scene, x, 0, z);
  const rug = picture(g, 5.6, 5.6, (c, w) => {
    const r = w / 2; c.beginPath(); c.arc(r, r, r, 0, 7); c.clip(); c.fillStyle = '#232a4d'; c.fillRect(0, 0, w, w);
    for (let i = 1; i < 14; i++) { c.strokeStyle = i % 3 ? 'rgba(255,255,255,.05)' : 'rgba(245,181,68,.35)'; c.lineWidth = i % 3 ? 5 : 8; c.beginPath(); c.arc(r, r, i * r / 14, 0, 7); c.stroke(); }
  }, 0, .02, 0, { px: 140, cut: true });
  rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true;
  contact(g, 2.6, 2.6, 0, 0, .6);
  cyl(g, 1.45, 1.45, .07, mat('#6e4730', .25), 0, .83, 0, 64); cyl(g, 1.4, 1.36, .05, mat('#2b1b12', .5), 0, .775, 0, 64);
  cyl(g, .1, .14, .7, metal(), 0, .42, 0, 20); cyl(g, .6, .66, .05, metal(), 0, .04, 0, 40);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 + .3; officeChair(g, '#343b5e', Math.sin(a) * 1.95, Math.cos(a) * 1.95, a + Math.PI); }
  // paper prototype of a board game with its pieces
  const map = picture(g, 1.25, .95, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#d9c9a0' : ['#8fbf8a', '#8ab4f8', '#e8a27a'][(i * 3 + j) % 3]; c.fillRect(14 + i * (w - 28) / 6, 14 + j * (h - 28) / 4, (w - 40) / 6, (h - 40) / 4); }
  }, 0, .868, 0);
  map.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) { const px = -.45 + rnd() * .9, pz = -.3 + rnd() * .6, c = mat(['#e76f51', '#3b6fe0', '#1f9d68'][i % 3], .3); cyl(g, .03, .06, .11, c, px, .925, pz, 14); ball(g, .042, c, px, 1.0, pz, 12); }
  for (const [dx, dz] of [[.95, .4], [-.9, -.55]]) { box(g, .5, .02, .34, metal(), dx, .875, dz, .008); const lid = group(g, dx, .885, dz - .17); lid.rotation.x = -.28; box(lid, .5, .33, .015, metal(), 0, .165, 0, .008); panel(lid, .46, .29, lit('#8ab4f8', .9), 0, .165, .009); }
}
