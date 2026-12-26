// Merges every static mesh that shares a material into one, so the office costs a few hundred draw calls instead of thousands.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function mergeStatic(scene) {
  scene.updateMatrixWorld(true);
  const groups = new Map();
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.dynamic || o.isSkinnedMesh || Array.isArray(o.material) || !o.material.visible) return;
    // transparent meshes merge only when they are floor decals that never sort against each other
    if (o.material.transparent && o.renderOrder === 0) return;
    const key = `${o.material.uuid}/${o.castShadow}/${o.receiveShadow}/${o.renderOrder}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  });
  for (const meshes of groups.values()) {
    if (meshes.length < 2) continue;
    const parts = meshes.map(m => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
      return g.applyMatrix4(m.matrixWorld);
    });
    const merged = new THREE.Mesh(mergeGeometries(parts), meshes[0].material);
    merged.castShadow = meshes[0].castShadow; merged.receiveShadow = meshes[0].receiveShadow;
    merged.renderOrder = meshes[0].renderOrder;
    merged.matrixAutoUpdate = false;
    scene.add(merged);
    for (const m of meshes) m.removeFromParent();
    for (const g of parts) g.dispose();
  }
}
