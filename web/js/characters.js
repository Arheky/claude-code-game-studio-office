// Seated characters: Microsoft Rocketbox people, a seated pose from their library, limbs solved in code.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { CAST } from './cast.js';

export async function loadModels() {
  const loader = new GLTFLoader(), out = {};
  const pose = fetch('models/seated-pose.json').then(r => r.json());
  await Promise.all([...new Set(Object.values(CAST))].map(async n => { out[n] = (await loader.loadAsync(`models/${n}.glb`)).scene; }));
  out.pose = await pose;
  return out;
}

const v = () => new THREE.Vector3();
const pos = o => o.getWorldPosition(v());
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion();

function rotateWorld(bone, delta) {
  bone.getWorldQuaternion(q1); bone.parent.getWorldQuaternion(q2);
  bone.quaternion.copy(q2.invert().multiply(q3.copy(delta).multiply(q1)));
  bone.updateMatrixWorld(true);
}
function aim(bone, child, dir) {
  const cur = pos(child).sub(pos(bone)).normalize();
  rotateWorld(bone, new THREE.Quaternion().setFromUnitVectors(cur, dir.clone().normalize()));
}
function solveArm(upper, lower, wrist, target, pole) {
  const s = pos(upper), a = s.distanceTo(pos(lower)), b = pos(lower).distanceTo(pos(wrist));
  const to = target.clone().sub(s), d = THREE.MathUtils.clamp(to.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3);
  to.normalize();
  const side = pole.clone().sub(s); side.addScaledVector(to, -side.dot(to)).normalize();
  const cos = THREE.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const elbow = s.clone().addScaledVector(to, a * cos).addScaledVector(side, a * Math.sqrt(1 - cos * cos));
  aim(upper, lower, elbow.sub(s));
  aim(lower, wrist, s.clone().addScaledVector(to, d).sub(pos(lower)));
}

export class Sitter {
  constructor(models, roleId, desk, phase) {
    const name = CAST[roleId] || CAST.helper;
    this.root = clone(models[name]);
    this.desk = desk; this.phase = phase; this.mix = { work: 0, wait: 0, done: 0 };
    this.habit = Math.round(phase / 1.73) % 4; // what this person does between tasks
    this.root.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      o.material.metalness = 0; o.material.roughness = .8;
    });
    for (const [bone, q] of Object.entries(models.pose[/Female/.test(name) ? 'female' : 'male'])) this.root.getObjectByName(bone)?.quaternion.fromArray(q);
    desk.group.add(this.root);
    desk.group.updateMatrixWorld(true);
    const bone = n => this.root.getObjectByName('Bip01_' + n);
    this.b = { Body: bone('Pelvis'), Abdomen: bone('Spine1'), Head: bone('Head') };
    for (const s of ['L', 'R']) for (const [key, n] of Object.entries({ UpperLeg: 'Thigh', LowerLeg: 'Calf', Foot: 'Foot', UpperArm: 'UpperArm', LowerArm: 'Forearm', Wrist: 'Hand' })) this.b[key + s] = bone(`${s}_${n}`);
    this.sit();
    this.rest = new Map(Object.values(this.b).map(o => [o, o.quaternion.clone()]));
  }

  // desk-local direction / point to world
  dir(x, y, z) { return v().set(x, y, z).applyQuaternion(this.desk.group.quaternion); }
  point(x, y, z) { return this.desk.group.localToWorld(v().set(x, y, z)); }

  sit() {
    const b = this.b, local = o => this.desk.group.worldToLocal(pos(o));
    this.side = {};
    for (const s of ['L', 'R']) this.side[s] = Math.sign(local(b['UpperArm' + s]).x) || 1;
    // feet keep the way they stood on the floor in the model, wherever the legs go
    const ankle = local(b.FootL).y - this.desk.group.worldToLocal(new THREE.Box3().setFromObject(this.root, true).min.clone()).y;
    const flat = {};
    this.root.position.y = 0;
    for (const s of ['L', 'R']) flat[s] = b['Foot' + s].getWorldQuaternion(new THREE.Quaternion());
    const hip = local(b.Body);
    this.root.position.add(v().set(-hip.x, .63 - hip.y, -.07 - hip.z));
    this.root.updateMatrixWorld(true);
    for (const s of ['L', 'R']) {
      const x = this.side[s];
      solveArm(b['UpperLeg' + s], b['LowerLeg' + s], b['Foot' + s], this.point(x * .15, Math.max(.07, ankle), .4), this.point(x * .16, .8, 1));
      const foot = b['Foot' + s];
      foot.parent.getWorldQuaternion(q2);
      foot.quaternion.copy(q2.invert().multiply(flat[s]));
      foot.updateMatrixWorld(true);
    }
  }

  update(t, dt, mode) {
    const b = this.b, k = Math.min(1, dt * 4);
    this.mix.work += ((mode === 'working') - this.mix.work) * k;
    this.mix.wait += ((mode === 'waiting') - this.mix.wait) * k;
    this.mix.done += ((mode === 'done') - this.mix.done) * k;
    const { work, wait, done } = this.mix, p = t + this.phase;
    for (const [o, q] of this.rest) o.quaternion.copy(q);
    this.desk.group.updateMatrixWorld(true);
    const across = this.dir(1, 0, 0);
    const lean = (a) => q3.clone().setFromAxisAngle(across, a);
    // a slow swell from 0 to 1 and back, now and then
    const now = (period, share) => { const c = (p / period) % 1; return c < share ? Math.min(1, Math.sin(Math.PI * c / share) * 1.7) : 0; };
    const stretch = this.habit === 2 ? now(23, .24) : 0;
    const back = [-.22, -.04, -.14, -.08][this.habit] - stretch * .16;
    rotateWorld(b.Abdomen, lean(THREE.MathUtils.lerp(back, .12, work) + Math.sin(p * 1.6) * .012));
    for (const s of ['L', 'R']) {
      const x = this.side[s], tap = Math.sin(p * 17 + (x > 0 ? 0 : 2.1)) * Math.max(0, Math.sin(p * 1.3 + x)) * .022;
      const target = v().set(x * .13, .66, .24); // hands in the lap
      if (this.habit === 1 && x > 0) target.set(.4 + Math.sin(p * .8) * .035, .83, .55 + Math.sin(p * 1.1) * .03); // browsing with the mouse
      if (this.habit === 3) target.set(x * .2, .82, .44); // hands resting on the desk
      target.lerp(v().set(x * .2, 1.56, -.14), stretch); // stretching, hands behind the head
      target.lerp(v().set(x * .15, .83 + tap, .55 + Math.sin(p * 2.3 + x) * .015), work);
      target.lerp(v().set(x * .34, 1.72 + Math.sin(p * 7) * .05, .12), done); // finished: arms up
      if (s === 'R') target.lerp(v().set(x * .46 + Math.sin(p * 6) * .09, 1.78, .1), wait);
      solveArm(b['UpperArm' + s], b['LowerArm' + s], b['Wrist' + s], this.point(target.x, target.y, target.z), this.point(x * .75, .55 + stretch, -.25));
    }
    const look = q1.clone().setFromAxisAngle(this.dir(0, 1, 0), (1 - work) * Math.sin(p * .37) * .45 - wait * .5);
    rotateWorld(b.Head, look.multiply(lean(work * (.1 + Math.sin(p * .9) * .03) - wait * .12)));
  }
}
