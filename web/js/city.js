// The studio stands on the ground in a quiet quarter at night: terrace, garden, streets, low neighbours.
// Everything here is static and cheap: one painted ground plane and a handful of instanced meshes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTexture, facade, sky, rnd } from './textures.js';
import { mat, lit } from './kit.js';

const GROUND = -.86; // underside of the floor slab
const SPAN = 150; // width of the painted area in metres

// streets run along the front (+z) and the right side (+x), where the camera looks over them
const streets = room => ({ front: room.d / 2 + 9.5, right: room.w / 2 + 9.5, width: 6 });

function groundTexture(room) {
  const S = 2048, k = S / SPAN, at = v => S / 2 + v * k, st = streets(room);
  return canvasTexture(S, S, g => {
    const rect = (x, z, w, d, color, r = 0) => { g.fillStyle = color; g.beginPath(); g.roundRect(at(x - w / 2), at(z - d / 2), w * k, d * k, r * k); g.fill(); };
    const pool = (x, z, r, color) => {
      const p = g.createRadialGradient(at(x), at(z), 0, at(x), at(z), r * k);
      p.addColorStop(0, color); p.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = p; g.fillRect(at(x - r), at(z - r), 2 * r * k, 2 * r * k);
    };
    g.fillStyle = '#132620'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(70,130,90,.10)' : 'rgba(0,0,0,.14)'; g.fillRect(rnd() * S, rnd() * S, 3, 3); }
    // terrace around the building, with paving joints
    const tw = room.w + 6, td = room.d + 6;
    rect(0, 0, tw, td, '#262a42', 1.2);
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2;
    for (let x = -tw / 2 + 1.2; x < tw / 2; x += 1.2) { g.beginPath(); g.moveTo(at(x), at(-td / 2)); g.lineTo(at(x), at(td / 2)); g.stroke(); }
    for (let z = -td / 2 + 1.2; z < td / 2; z += 1.2) { g.beginPath(); g.moveTo(at(-tw / 2), at(z)); g.lineTo(at(tw / 2), at(z)); g.stroke(); }
    // paths from the terrace to the pavements
    rect(-4, td / 2 + 2, 3, 4.4, '#2b2f49'); rect(tw / 2 + 2, 3, 4.4, 3, '#2b2f49');
    // pavements and roads
    for (const [along, z] of [[true, st.front], [false, st.right]]) {
      const lay = (offset, width, color) => along ? rect(0, z + offset, SPAN, width, color) : rect(z + offset, 0, width, SPAN, color);
      lay(0, st.width + 3.6, '#2c3048'); lay(0, st.width + .3, '#4a4f6c'); lay(0, st.width, '#14161f');
    }
    rect(st.right, st.front, st.width, st.width, '#14161f');
    g.fillStyle = 'rgba(214,220,240,.55)';
    for (let v = -SPAN / 2; v < SPAN / 2; v += 3.4) {
      if (Math.abs(v - st.right) > st.width) g.fillRect(at(v), at(st.front) - 1.5, 1.7 * k, 3);
      if (Math.abs(v - st.front) > st.width) g.fillRect(at(st.right) - 1.5, at(v), 3, 1.7 * k);
    }
    for (let i = 0; i < 7; i++) rect(st.right - st.width / 2 + .5 + i * .85, st.front - st.width / 2 - 1.4, .45, 2.2, 'rgba(214,220,240,.4)');
    // the building's own soft shadow and the light spilling from its windows
    g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 2.6 * k; rect(0, 0, room.w + .2, room.d + .2, '#05060e', .2); g.restore();
    for (const x of [-10, 0, 10]) pool(x, room.d / 2 + 1.6, 4.5, 'rgba(255,196,120,.13)');
    for (const z of [-6, 3]) pool(room.w / 2 + 1.6, z, 4.5, 'rgba(255,196,120,.11)');
    for (const [x, z] of lampSpots(room)) pool(x, z, 4.2, 'rgba(255,205,135,.24)');
    // fade the edges away into the night
    const fade = g.createRadialGradient(S / 2, S / 2, S * .2, S / 2, S / 2, S * .5);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, S, S);
  });
}

function lampSpots(room) {
  const st = streets(room), spots = [];
  for (let v = -44; v <= 44; v += 14.5) {
    if (Math.abs(v - st.right) > 5) spots.push([v, st.front - st.width / 2 - .9]);
    if (Math.abs(v - st.front) > 5) spots.push([st.right - st.width / 2 - .9, v]);
  }
  return spots;
}

const dummy = new THREE.Object3D(), tint = new THREE.Color();
// one draw call for any number of copies; each entry is [x, y, z, sx, sy, sz, turn, shade]
function many(scene, geometry, material, list) {
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  list.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, turn = 0, shade = 1], i) => {
    dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.rotation.set(0, turn, 0); dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, typeof shade === 'number' ? tint.setScalar(shade) : tint.set(shade));
  });
  mesh.userData.dynamic = true;
  scene.add(mesh);
  return mesh;
}

// a sphere pushed in and out, so a crown reads as foliage and not as a ball
function crown() {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 2).deleteAttribute('normal').deleteAttribute('uv'));
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).multiplyScalar(.82 + rnd() * .34);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
const pine = () => mergeGeometries([0, 1, 2].map(i => new THREE.ConeGeometry(.9 - i * .2, 1.2 - i * .14, 9).translate(0, i * .55, 0)));

function garden(scene, room, built) {
  const st = streets(room), trunks = [], crowns = [], pines = [], hedges = [];
  const free = (x, z) => (Math.abs(x) > room.w / 2 + 4.2 || Math.abs(z) > room.d / 2 + 4.2) && Math.abs(z - st.front) > 6 && Math.abs(x - st.right) > 6
    && !built.some(([bx, bz, r]) => Math.abs(x - bx) < r + 1.6 && Math.abs(z - bz) < r + 1.6);
  const tree = (x, z, s) => {
    trunks.push([x, GROUND + .8 * s, z, s, s, s]);
    if (s > .75 && rnd() < .3) { pines.push([x, GROUND + 1.85 * s, z, s * 1.1, s * 1.25, s * 1.1, rnd() * 6, ['#1f4a3c', '#25553f'][Math.floor(rnd() * 2)]]); return; }
    for (let i = 0; i < 3; i++) crowns.push([x + (rnd() - .5) * s, GROUND + (1.9 + i * .55) * s, z + (rnd() - .5) * s, s * (1.05 - i * .2), s * (.85 - i * .12), s * (1.05 - i * .2), rnd() * 6, ['#24523f', '#2b6045', '#1f473a'][Math.floor(rnd() * 3)]]);
  };
  // small trees in the front strips so the desks stay in view, taller ones behind
  for (let x = -room.w / 2 - 2; x <= room.w / 2 + 2; x += 5.6) if (Math.abs(x + 4) > 3) tree(x, room.d / 2 + 4.6, .62);
  for (let z = -room.d / 2; z <= room.d / 2; z += 5.4) if (Math.abs(z - 3) > 3) tree(room.w / 2 + 4.6, z, .62);
  for (let tries = 0, n = 0; n < 90 && tries < 1200; tries++) {
    const x = (rnd() - .6) * 80, z = (rnd() - .6) * 68;
    if (!free(x, z) || x > st.right || z > st.front) continue;
    tree(x, z, .8 + rnd() * .55); n++;
  }
  for (let x = -room.w / 2 - 2.2; x <= room.w / 2 + 2.2; x += 1.6) if (Math.abs(x + 4) > 2.4) hedges.push([x, GROUND + .22, room.d / 2 + 2.6, 1.45, .44, .55, 0, '#23493a']);
  for (let z = -room.d / 2 - 2; z <= room.d / 2 + 2; z += 1.6) if (Math.abs(z - 3) > 2.4) hedges.push([room.w / 2 + 2.6, GROUND + .22, z, .55, .44, 1.45, 0, '#23493a']);
  const leaf = mat('#ffffff', .95);
  many(scene, new THREE.CylinderGeometry(.12, .18, 1.6, 7), mat('#4a3428', 1), trunks);
  many(scene, crown(), leaf, crowns);
  many(scene, pine(), leaf, pines);
  many(scene, new THREE.BoxGeometry(1, 1, 1), leaf, hedges);
}

function streetFurniture(scene, room) {
  const st = streets(room), spots = lampSpots(room);
  many(scene, new THREE.CylinderGeometry(.05, .08, 3, 8), mat('#2a2f4a', .5, .6), spots.map(([x, z]) => [x, GROUND + 1.5, z]));
  many(scene, new THREE.SphereGeometry(.17, 10, 8), lit('#ffd9a0', 1.4), spots.map(([x, z]) => [x, GROUND + 3.05, z]));
  many(scene, new THREE.CylinderGeometry(.12, .3, .16, 12), mat('#2a2f4a', .5, .6), spots.map(([x, z]) => [x, GROUND + 3.24, z]));
  // parked cars
  const cars = [[-17, st.front + 1.7, 0, '#8a3440'], [-9, st.front + 1.7, 0, '#c9cede'], [11, st.front - 1.7, 0, '#2f4f8f'], [st.right - 1.7, -8, 1, '#3f7a6a'], [st.right + 1.7, 6, 1, '#b98a3c'], [st.right - 1.7, -21, 1, '#565b78']];
  // a part placed in the car's own frame: dx along its length, dz across it
  const part = (geometry, material, offsets, shade) => many(scene, geometry, material, cars.flatMap(([x, z, side, color]) => offsets.map(([dx, y, dz]) =>
    [x + (side ? dz : dx), GROUND + y, z + (side ? -dx : dz), 1, 1, 1, side * Math.PI / 2, shade || color])));
  part(new RoundedBoxGeometry(2.8, .5, 1.3, 3, .2), mat('#ffffff', .3, .45), [[0, .46, 0]]);
  part(new RoundedBoxGeometry(1.5, .46, 1.16, 3, .2), mat('#ffffff', .2, .55), [[-.15, .88, 0]], '#2b3a6b');
  part(new RoundedBoxGeometry(1.1, .09, 1.1, 2, .04), mat('#ffffff', .3, .45), [[-.2, 1.13, 0]]);
  part(new THREE.CylinderGeometry(.27, .27, .2, 14).rotateX(Math.PI / 2), mat('#ffffff', .9), [[-.92, .27, -.6], [-.92, .27, .6], [.92, .27, -.6], [.92, .27, .6]], '#0b0c12');
  part(new THREE.BoxGeometry(.05, .1, .26), lit('#fff0c8', 1.1), [[1.41, .5, -.42], [1.41, .5, .42]], '#ffffff');
  part(new THREE.BoxGeometry(.05, .09, .26), lit('#ff4a55', .9), [[-1.41, .52, -.42], [-1.41, .52, .42]], '#ffffff');
}

function neighbours(scene, room) {
  const windows = facade(), roof = mat('#2b3154', .9), st = streets(room);
  const built = [], rims = [], huts = [], gables = [], doors = [];
  const skin = new THREE.MeshBasicMaterial({ map: windows, color: '#9aa0c8', toneMapped: false });
  // only behind and to the far left: nothing stands between the camera and the studio
  for (const [height, w, count, near, depth] of [[3.6, 6, 16, 9, 9], [5.6, 5.4, 16, 17, 10], [8.5, 6.2, 14, 27, 14]]) {
    const geo = new THREE.BoxGeometry(w, height, w);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 5, uv.getY(i) * height / 6);
    const list = [];
    for (let tries = 0; list.length < count && tries < 600; tries++) {
      const behind = rnd() < .65;
      const x = behind ? -room.w / 2 - 22 + rnd() * (room.w + 28) : -room.w / 2 - near - rnd() * depth;
      const z = behind ? -room.d / 2 - near - rnd() * depth : -room.d / 2 - 14 + rnd() * (room.d + 8);
      if (x > st.right - 8 || built.some(([a, b]) => Math.hypot(a - x, b - z) < w * 1.2)) continue;
      built.push([x, z, w * .58]);
      list.push([x, GROUND + height / 2, z, .8 + rnd() * .35, .85 + rnd() * .3, .8 + rnd() * .35, 0, .6 + rnd() * .4]);
    }
    // keep every building standing on the ground after its random height scale
    for (const b of list) {
      const [x, , z, sx, sy, sz] = b, top = GROUND + height * sy;
      b[1] = GROUND + height * sy / 2;
      if (height < 4) {
        gables.push([x, top, z, w * sx * 1.06, 1.5, w * sz * 1.06, 0, ['#5a3a4e', '#3c4470', '#4a3a60'][Math.floor(rnd() * 3)]]);
        doors.push([x, GROUND + .55, z + w * sz / 2 + .03]);
        continue;
      }
      doors.push([x, GROUND + .55, z + w * sz / 2 + .03]);
      for (const side of [-1, 1]) rims.push([x, top + .12, z + side * (w * sz / 2 - .09), w * sx, .24, .18], [x + side * (w * sx / 2 - .09), top + .12, z, .18, .24, w * sz]);
      huts.push([x + (rnd() - .5) * w * .35, top + .28, z + (rnd() - .5) * w * .35, 1.1 + rnd(), .56, .9 + rnd()]);
    }
    many(scene, geo, [skin, skin, roof, roof, skin, skin], list);
  }
  const cube = new THREE.BoxGeometry(1, 1, 1);
  many(scene, cube, mat('#454c78', .8), rims);
  many(scene, cube, mat('#3a4066', .8), huts);
  // a ridge roof: triangle drawn across the width, stretched along the depth
  const gable = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(0, 1)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
  many(scene, gable, mat('#ffffff', .85), gables);
  many(scene, new THREE.BoxGeometry(.7, 1.1, .08), lit('#ffbe72', .85), doors);
  return built;
}

export function buildCity(scene, room) {
  scene.background = sky();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN), new THREE.MeshBasicMaterial({ map: groundTexture(room), transparent: true, toneMapped: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND; ground.renderOrder = -1;
  ground.userData.dynamic = true;
  scene.add(ground);
  garden(scene, room, neighbours(scene, room));
  streetFurniture(scene, room);
}
