// Head-and-shoulders portrait of a person, rendered once from the same model that sits at the desk.
import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { CAST } from './cast.js';

const SIZE = 192, cache = new Map();
let renderer, scene, camera;

export function portrait(models, roleId) {
  const name = CAST[roleId] || CAST.helper;
  if (cache.has(name)) return cache.get(name);
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(SIZE, SIZE, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    scene = new THREE.Scene();
    const key = new THREE.DirectionalLight('#fff0dd', 2.6); key.position.set(1.2, 2.4, 2);
    const rim = new THREE.DirectionalLight('#7d93ff', 2.2); rim.position.set(-2, 2, -1.5);
    const fill = new THREE.DirectionalLight('#ffffff', .9); fill.position.set(-.6, 1.6, 2.5);
    scene.add(key, rim, fill, new THREE.HemisphereLight('#c9d4ff', '#2a2440', 1.5));
    camera = new THREE.PerspectiveCamera(22, 1, .1, 10);
  }
  const person = clone(models[name]);
  scene.add(person);
  person.rotation.y = -.34;
  person.updateMatrixWorld(true);
  // the models stand with their arms held out: bring them to the sides
  for (const side of ['L', 'R']) {
    const upper = person.getObjectByName(`Bip01_${side}_UpperArm`), lower = person.getObjectByName(`Bip01_${side}_Forearm`);
    const from = lower.getWorldPosition(new THREE.Vector3()).sub(upper.getWorldPosition(new THREE.Vector3())).normalize();
    const to = new THREE.Vector3(Math.sign(from.x) * .12, -1, 0).normalize();
    const world = new THREE.Quaternion().setFromUnitVectors(from, to).multiply(upper.getWorldQuaternion(new THREE.Quaternion()));
    upper.quaternion.copy(upper.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
    upper.updateMatrixWorld(true);
  }
  // and the face turns a little back toward the camera
  const neck = person.getObjectByName('Bip01_Head');
  const turned = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), .2).multiply(neck.getWorldQuaternion(new THREE.Quaternion()));
  neck.quaternion.copy(neck.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(turned));
  person.updateMatrixWorld(true);
  const head = person.getObjectByName('Bip01_Head').getWorldPosition(new THREE.Vector3());
  camera.position.set(head.x, head.y + .05, head.z + 1.62);
  camera.lookAt(head.x, head.y - .07, head.z);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  scene.remove(person);
  cache.set(name, url);
  return url;
}
