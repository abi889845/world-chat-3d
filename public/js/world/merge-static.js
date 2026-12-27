/** Gabungkan mesh diam ber-material sama menjadi satu draw call (tampilan tetap sama). */
import { Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function mergeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), buckets = new Map(), old = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const key = `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}`;
    if (!buckets.has(key)) buckets.set(key, { src: o, geos: [] });
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    buckets.get(key).geos.push(geo.applyMatrix4(inv.clone().multiply(o.matrixWorld)));
    old.push(o);
  });
  old.forEach((o) => o.removeFromParent());
  group.clear();
  for (const { src, geos } of buckets.values()) {
    const mesh = new Mesh(mergeGeometries(geos), src.material);
    mesh.castShadow = src.castShadow;
    mesh.receiveShadow = src.receiveShadow;
    group.add(mesh);
    geos.forEach((g) => g.dispose());
  }
  return group;
}
