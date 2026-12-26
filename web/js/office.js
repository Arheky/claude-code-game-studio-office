// The studio: room shell, windows, department islands, desks and live screens. All geometry is procedural.
import { L } from './i18n.js';
import * as THREE from 'three';
import { DEPARTMENTS, ROLES } from './roster.js';
import { mat, lit, box, cyl, ball, group, panel, place, contact, glow, plant, shrub, growLeaves } from './kit.js';
import { canvasTexture, woodFloor, carpet, skyline, plaster, rnd } from './textures.js';
import * as P from './props.js';
import { buildCity } from './city.js';

export const ROOM = { w: 31, d: 22 };
const DESK_SCALE = 1.18;
export const DESK_YAW = THREE.MathUtils.degToRad(-66);
// island centre [x, z] and desks per row
const LAYOUT = {
  design: [[-9.5, -6.7], 3], code: [[0.4, -6.9], 2], art: [[9.9, -6.7], 2],
  publish: [[-10.3, 1.7], 2], lead: [[0, 0.7], 3], quality: [[10.3, 1.6], 2],
  guest: [[0, 7.3], 3],
};
const H = 5.2;

function floor(scene) {
  const { color, rough } = woodFloor();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d), new THREE.MeshStandardMaterial({ map: color, roughnessMap: rough, roughness: .85, metalness: .04, envMapIntensity: .9 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  box(scene, ROOM.w + .5, .34, ROOM.d + .5, mat('#272c47', .5, .3), 0, -.19, 0, .1).castShadow = false;
  box(scene, ROOM.w + .2, .5, ROOM.d + .2, mat('#10132a', .8), 0, -.6, 0, .06).castShadow = false;
  // darkening where floor meets wall, the part of ambient occlusion the eye misses most
  const ramp = canvasTexture(4, 64, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(0,0,0,.65)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h); });
  const shade = new THREE.MeshBasicMaterial({ map: ramp, transparent: true, depthWrite: false });
  const a = panel(scene, ROOM.w, 1.5, shade, 0, .012, -ROOM.d / 2 + .75); a.rotation.x = -Math.PI / 2;
  const b = panel(scene, ROOM.d, 1.5, shade, -ROOM.w / 2 + .75, .013, 0); b.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
}

function windowUnit(scene, x, z, ry, tex, curtains) {
  const g = group(scene, x, 2.78, z, ry), frame = mat('#10132a', .35, .6), sill = mat('#6e4a33', .4);
  const pane = panel(g, 3.4, 2.75, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, .02);
  pane.userData.dynamic = true;
  for (const [w, h, px, py, d] of [[3.66, .15, 0, 1.44, .18], [3.66, .15, 0, -1.44, .18], [.15, 2.9, -1.76, 0, .18], [.15, 2.9, 1.76, 0, .18], [.06, 2.75, -.57, 0, .08], [.06, 2.75, .57, 0, .08], [3.4, .06, 0, .55, .08]]) box(g, w, h, d, frame, px, py, d / 2, .015);
  box(g, 3.9, .09, .42, sill, 0, -1.56, .2, .025);
  // curtain rail and tied curtains
  if (!curtains) return;
  box(g, 4.15, .06, .06, mat('#c9a15e', .3, .8), 0, 1.68, .24);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cyl(g, .065, .045 + i * .012, 3.1, mat('#57407a', .95), s * (1.86 + i * .055), .1, .2 + (i % 2) * .06, 10);
}

function walls(scene) {
  const wall = new THREE.MeshStandardMaterial({ map: plaster(), roughness: .92 });
  const trim = mat('#171a2e', .5, .3), wood = mat('#4f3527', .5);
  box(scene, ROOM.w, H, .3, wall, 0, H / 2, -ROOM.d / 2 - .15, 0);
  box(scene, .3, H, ROOM.d, wall, -ROOM.w / 2 - .15, H / 2, 0, 0);
  box(scene, ROOM.w + .6, .2, .5, trim, -.15, H + .06, -ROOM.d / 2 - .15);
  box(scene, .5, .2, ROOM.d + .3, trim, -ROOM.w / 2 - .15, H + .06, 0);
  box(scene, ROOM.w + .3, .035, .035, lit('#6d7dff', 1.7), 0, H + .17, -ROOM.d / 2 + .1, 0);
  box(scene, .035, .035, ROOM.d, lit('#6d7dff', 1.7), -ROOM.w / 2 + .1, H + .17, 0, 0);
  // slatted wood wainscot
  box(scene, ROOM.w, 1.02, .05, mat('#33221a', .7), 0, .51, -ROOM.d / 2 + .025, 0);
  box(scene, .05, 1.02, ROOM.d, mat('#33221a', .7), -ROOM.w / 2 + .025, .51, 0, 0);
  for (let x = -ROOM.w / 2 + .2; x < ROOM.w / 2; x += .31) box(scene, .15, .98, .05, wood, x, .5, -ROOM.d / 2 + .07, .012);
  for (let z = -ROOM.d / 2 + .2; z < ROOM.d / 2; z += .31) box(scene, .05, .98, .15, wood, -ROOM.w / 2 + .07, .5, z, .012);
  box(scene, ROOM.w, .07, .14, mat('#7a5337', .35), 0, 1.04, -ROOM.d / 2 + .07);
  box(scene, .14, .07, ROOM.d, mat('#7a5337', .35), -ROOM.w / 2 + .07, 1.04, 0);
  const views = [skyline(), skyline(), skyline()];
  [-12, -7.4, 7.4, 12].forEach((x, i) => windowUnit(scene, x, -ROOM.d / 2 + .01, 0, views[i % 3]));
  [-5.6, -.6, 4.4].forEach((z, i) => windowUnit(scene, -ROOM.w / 2 + .01, z, Math.PI / 2, views[(i + 1) % 3], true));
}

function poster(scene, x, y, z, ry, title, a, b) {
  const p = group(scene, x, y, z, ry); p.scale.setScalar(.72);
  box(p, 1.2, 1.6, .07, mat('#c9a15e', .3, .8), 0, 0, 0, .02);
  P.picture(p, 1.08, 1.48, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(w * .68, h * .28, w * .17, 0, 7); g.fill();
    for (const [col, base] of [['rgba(30,20,70,.45)', .6], ['rgba(12,10,40,.7)', .72]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * base); g.lineTo(w * .34, h * (base - .22)); g.lineTo(w * .58, h * base); g.lineTo(w * .8, h * (base - .13)); g.lineTo(w, h * base); g.lineTo(w, h); g.fill(); }
    g.fillStyle = '#fff'; g.font = `800 ${w * .15}px "Segoe UI Variable Display","Segoe UI"`; g.textAlign = 'center'; g.fillText(title, w / 2, h - w * .09);
  }, 0, 0, .045, { glowing: true });
}

// the studio's name in neon; click it to write your own
export const SIGN_DEFAULT = L('STÜDYON', 'YOUR STUDIO');
export const SIGN_MAX = 16;
const SIGN_KEY = 'office-sign';
const signName = text => String(text || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').trim().slice(0, SIGN_MAX);

function neon(scene) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16;
  let name = '';
  const set = text => {
    name = signName(text) || SIGN_DEFAULT;
    g.clearRect(0, 0, 1024, 256);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '8px';
    const font = size => `600 ${size}px "Segoe UI Variable Display","Segoe UI"`;
    g.font = font(128);
    g.font = font(Math.min(128, Math.floor(128 * 920 / g.measureText(name).width))); // long names shrink to fit
    g.shadowColor = '#ff5fc8'; g.shadowBlur = 38; g.fillStyle = '#ffd7f1';
    for (let i = 0; i < 3; i++) g.fillText(name, 512, 128);
    map.needsUpdate = true;
  };
  set(localStorage.getItem(SIGN_KEY));
  const mesh = panel(scene, 4.4, 1.1, new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }), -ROOM.w / 2 + .09, 3.9, 8.2);
  mesh.rotation.y = Math.PI / 2;
  mesh.userData.dynamic = true;
  return {
    mesh,
    name: () => name,
    rename(text) {
      const next = signName(text);
      if (next && next !== SIGN_DEFAULT) localStorage.setItem(SIGN_KEY, next); else localStorage.removeItem(SIGN_KEY);
      set(next);
    },
  };
}

function decor(scene) {
  const back = -ROOM.d / 2 + .07, left = -ROOM.w / 2 + .07;
  poster(scene, -9.7, 2.7, back, 0, L('OYNA', 'PLAY'), '#7c3aed', '#f472b6');
  poster(scene, 9.7, 2.7, back, 0, L('CİLALA', 'POLISH'), '#0ea5e9', '#34d399');
  poster(scene, left, 2.7, -3.1, Math.PI / 2, L('ÖLÇ', 'MEASURE'), '#ea580c', '#facc15');
  poster(scene, left, 2.7, 1.9, Math.PI / 2, L('YAYINLA', 'SHIP'), '#1d4ed8', '#a78bfa');
  const sign = neon(scene);
  // string of warm lights along both walls
  const bulb = lit('#ffd08a', 2.4), wire = mat('#0d0f1c', .8);
  const sag = i => 4.82 - Math.abs(Math.sin(i * Math.PI)) * .24;
  for (let i = 0; i <= 72; i++) ball(scene, .05, bulb, -ROOM.w / 2 + .3 + i * (ROOM.w - .6) / 72, sag(i / 12) - .05, back + .06, 8);
  for (let i = 0; i <= 52; i++) ball(scene, .05, bulb, left + .06, sag(i / 13) - .05, -ROOM.d / 2 + .3 + i * (ROOM.d - .6) / 52, 8);
  for (let i = 0; i < 144; i++) box(scene, (ROOM.w - .6) / 144 + .01, .012, .012, wire, -ROOM.w / 2 + .3 + (i + .5) * (ROOM.w - .6) / 144, sag((i + .5) / 24), back + .06, 0);
  return sign;
}

// Slatted screen with a planter, separating the islands without hiding them.
function divider(scene, x, z, w) {
  contact(scene, w, .5, x, z, .55);
  box(scene, w, .46, .36, mat('#262b47', .45, .25), x, .23, z, .06);
  box(scene, w - .08, .03, .29, mat('#2a1c14', 1), x, .465, z, 0);
  for (let k = -w / 2 + .25; k < w / 2 - .2; k += .42) shrub(scene, x + k, .47, z, 13, .2);
}

function deptDesks(scene, dept, desks) {
  const [[cx, cz], cols] = LAYOUT[dept.id];
  const roles = ROLES.filter(r => r.dept === dept.id);
  const rows = Math.ceil(roles.length / cols), gx = 3.15, gz = 2.8;
  const rw = cols * gx + .5, rd = rows * gz + .9;
  const rug = panel(scene, rw, rd, new THREE.MeshStandardMaterial({ map: carpet(rw, rd, dept.color, dept.name), transparent: true, alphaTest: .5, roughness: 1 }), cx, .03, cz);
  rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true;
  if (dept.id !== 'guest') divider(scene, cx, cz - rd / 2 - .12, rw * .72);
  roles.forEach((r, i) => {
    const inRow = Math.min(cols, roles.length - Math.floor(i / cols) * cols);
    const x = cx + (i % cols - (inRow - 1) / 2) * gx, z = cz + (Math.floor(i / cols) - (rows - 1) / 2) * gz - .3;
    desks[r.id] = desk(scene, r, x, z, r.id === 'main');
  });
}

function desk(scene, role, x, z, isDirector) {
  const g = group(scene, x, 0, z, DESK_YAW); g.scale.setScalar(DESK_SCALE);
  contact(g, isDirector ? 2.1 : 1.7, .9, 0, .83, .5, .04);
  contact(g, .62, .62, 0, -.02, .6, .041);
  const { shade } = P.workstation(g, role, isDirector);
  const screens = [];
  if (isDirector) { P.monitor(g, -.46, .38, screens, role.color); P.monitor(g, .46, -.38, screens, role.color); }
  else P.monitor(g, .12, -.5, screens, role.color);
  P.officeChair(g, isDirector ? '#8a2f3c' : '#343b5e', 0, -.02);
  // state lights: floor ring plus warm pool on the desk
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.12, 72), new THREE.MeshBasicMaterial({ color: role.color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, .062, .35); g.add(ring);
  const pool = glow(g, '#ffb35c', 2.0, 0); pool.position.set(.1, .784, .83); pool.scale.set(1, .62, 1);
  const halo = glow(g, role.color, 3.6, 0); halo.position.set(0, .05, .4);
  // invisible click target
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, 1, .4); hit.userData.role = role.id; g.add(hit);
  return { group: g, screens, shade, ring, pool, halo, hit };
}

export function buildOffice(scene) {
  buildCity(scene, ROOM);
  floor(scene); walls(scene);
  const desks = {}, blinkers = [], spinners = [], steam = [];
  for (const dept of DEPARTMENTS) deptDesks(scene, dept, desks);

  P.whiteboard(scene, -3.95, -6.3, Math.PI * .28);
  P.serverRack(scene, 5.1, -8.6, -.25, blinkers);
  P.easel(scene, 14.3, -6.2, -Math.PI * .3);
  P.chartBoard(scene, -5.95, 3.9, Math.PI * .3);
  P.kanban(scene, 5.9, .2, -Math.PI * .22);
  P.deviceBench(scene, 14.6, 1.4, -Math.PI / 2);
  P.globe(scene, 6.1, 7.4, spinners);
  P.shelf(scene, -4.9, -ROOM.d / 2 + .32, 0); P.shelf(scene, 3.4, -ROOM.d / 2 + .32, 0); P.shelf(scene, -ROOM.w / 2 + .32, -9.3, Math.PI / 2);
  [[-14.6, -10.2, 1.45, 0], [14.5, -10, 1.5, 1], [-4.9, -2.7, .95, 2], [5.4, -2.9, 1.1, 0], [-5.7, 4.5, 1.1, 1], [5.6, 4.6, .9, 2], [14.6, 5.4, 1.35, 0], [-14.6, 5.4, 1.1, 1], [14.3, 10.2, 1.2, 2], [-5.8, 10.1, 1.2, 0], [-14.5, -2.9, 1, 2]]
    .forEach(([x, z, s, k]) => plant(scene, x, z, s, k));
  P.lounge(scene);
  P.arcade(scene, -9.2, 9.8, .3, '#7c3aed'); P.arcade(scene, -7.85, 10, .15, '#0891b2');
  P.coffeeBar(scene, 14.3, 8.3, -Math.PI / 2, steam);
  P.meeting(scene, 9.6, 7.5);
  const sign = decor(scene);
  const api = { desks, sign, board: board(scene), clock: wallClock(scene) };
  growLeaves(scene);
  // small signs of life
  api.tick = (time, camera) => {
    blinkers.forEach((led, i) => { led.visible = Math.sin(time * (2 + i % 5) + i * 7.3) > -.55; });
    for (const s of spinners) s.rotation.y = time * .25;
    for (const s of steam) { const k = (time * .35 + s.userData.phase) % 1; s.position.y = 1.2 + k * .55; s.scale.setScalar(.5 + k); s.material.opacity = Math.sin(k * Math.PI) * .3; s.parent.getWorldQuaternion(s.quaternion).invert().multiply(camera.quaternion); }
  };
  return api;
}

function board(scene) {
  const c = document.createElement('canvas'); c.width = 1536; c.height = 768;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const z = -ROOM.d / 2 + .06;
  box(scene, 5.5, 2.9, .1, mat('#10132a', .3, .7), -.7, 3.05, z, .05);
  box(scene, 5.6, .04, .04, lit('#f5b544', 1.6), -.7, 1.55, z + .06, 0);
  const face = panel(scene, 5.3, 2.7, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), -.7, 3.05, z + .056);
  face.userData.dynamic = true;
  const stages = L(['Taslak', 'Ön yapım', 'Dikey kesit', 'Üretim', 'Beta', 'Yayın adayı', 'Canlı'], ['Draft', 'Pre-prod', 'Slice', 'Production', 'Beta', 'Candidate', 'Live']);
  const font = (weight, size) => `${weight} ${size}px "Segoe UI Variable Display","Segoe UI"`;
  const draw = (project, stage, busy, pending = 0, todos = null) => {
    const n = parseInt(stage, 10);
    const back = g.createLinearGradient(0, 0, 1536, 768); back.addColorStop(0, '#171d40'); back.addColorStop(1, '#0b0e22');
    g.fillStyle = back; g.fillRect(0, 0, 1536, 768);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = font(700, 140); g.fillText((project || L('Stüdyo', 'Studio')).slice(0, 18), 80, 200);
    g.font = font(500, 58); g.fillStyle = '#f5b544'; g.fillText(stage ? L(`Aşama ${stage}`, `Stage ${stage}`) : L('Aşama kaydı yok', 'No stage recorded'), 84, 300);
    stages.forEach((s, i) => {
      const x = 84 + i * 198, on = Number.isFinite(n) && i <= n;
      g.fillStyle = on ? (i === n ? '#f5b544' : '#34d399') : '#2a3154';
      g.beginPath(); g.roundRect(x, 420, 182, 26, 13); g.fill();
      g.fillStyle = on ? '#e8ecff' : '#6a74a0'; g.font = font(600, 32); g.textAlign = 'center'; g.fillText(s, x + 91, 510);
    });
    g.textAlign = 'left'; g.fillStyle = busy ? '#34d399' : '#8f9bc4'; g.font = font(700, 64);
    const tasks = todos && todos.done < todos.total ? L(` · görev ${todos.done}/${todos.total}`, ` · task ${todos.done}/${todos.total}`) : '';
    g.fillText((busy ? L(`● ${busy} masa çalışıyor`, `● ${busy} desks busy`) : L('○ Stüdyo sakin', '○ The studio is quiet')) + tasks, 84, 670);
    if (pending) {
      const text = L(`${pending} karar seni bekliyor`, `${pending} ${pending > 1 ? 'decisions' : 'decision'} for you`);
      g.font = font(700, 50); const w = g.measureText(text).width + 64;
      g.fillStyle = '#f5b544'; g.beginPath(); g.roundRect(1452 - w, 605, w, 92, 46); g.fill();
      g.fillStyle = '#1d1500'; g.fillText(text, 1484 - w, 668);
    }
    tex.needsUpdate = true;
  };
  return { draw, mesh: face };
}

function wallClock(scene) {
  const g = group(scene, -ROOM.w / 2 + .12, 4.05, -9.3, Math.PI / 2);
  cyl(g, .55, .55, .08, mat('#c9a15e', .3, .8), 0, 0, 0, 48).rotation.x = Math.PI / 2;
  cyl(g, .48, .48, .02, mat('#f4f1de', .6), 0, 0, .05, 48).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; box(g, .02, .06, .01, mat('#1b1e2c', .5), Math.sin(a) * .4, Math.cos(a) * .4, .065, 0).rotation.z = -a; }
  const hand = (len, w) => { const pivot = group(g, 0, 0, .085); box(pivot, w, len, .02, mat('#1b1e2c', .5), 0, len / 2 - .04, 0, 0).userData.dynamic = true; return pivot; };
  const h = hand(.29, .05), m = hand(.42, .032);
  return date => { h.rotation.z = -((date.getHours() % 12) + date.getMinutes() / 60) * Math.PI / 6; m.rotation.z = -date.getMinutes() * Math.PI / 30; };
}

export { drawScreen } from './screens.js';
