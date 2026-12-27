/**
 * Simple ambient animals (Three.js)
 */

import * as THREE from 'three';
import { heightAt } from './terrain.js';

const DEFS = [
  { color: 0xf0e0b0, size: 0.35, speed: 1.2, fly: false },
  { color: 0x8b6914, size: 0.65, speed: 0.7, fly: false },
  { color: 0xe8d8c8, size: 0.28, speed: 2.0, fly: false },
  { color: 0x9a6030, size: 0.25, speed: 2.4, fly: false },
  { color: 0x4060a0, size: 0.22, speed: 3.5, fly: true },
  { color: 0xe080c0, size: 0.15, speed: 1.8, fly: true }
];

export class AnimalSystem {
  constructor(scene, quality = 'medium') {
    this.scene = scene;
    this.animals = [];
    const count = quality === 'low' ? 14 : quality === 'high' ? 36 : 24;
    const geo = new THREE.SphereGeometry(1, 8, 6);

    for (let i = 0; i < count; i++) {
      const def = DEFS[i % DEFS.length];
      const mat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.7 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.setScalar(def.size);
      mesh.castShadow = true;

      const x = (Math.random() - 0.5) * 200;
      const z = (Math.random() - 0.5) * 200;
      const y = heightAt(x, z) + (def.fly ? 3 + Math.random() * 4 : def.size);
      mesh.position.set(x, y, z);
      scene.add(mesh);

      this.animals.push({
        mesh, def, vx: 0, vz: 0, timer: Math.random() * 4
      });
    }
  }

  update(dt) {
    for (const a of this.animals) {
      a.timer -= dt;
      if (a.timer <= 0) {
        a.timer = 2 + Math.random() * 5;
        const ang = Math.random() * Math.PI * 2;
        const sp = a.def.speed * (0.5 + Math.random());
        a.vx = Math.sin(ang) * sp;
        a.vz = Math.cos(ang) * sp;
        a.mesh.rotation.y = ang;
      }
      a.mesh.position.x += a.vx * dt;
      a.mesh.position.z += a.vz * dt;
      if (a.def.fly) {
        a.mesh.position.y += Math.sin(performance.now() * 0.002 + a.mesh.position.x) * 0.5 * dt;
        const minY = heightAt(a.mesh.position.x, a.mesh.position.z) + 2;
        if (a.mesh.position.y < minY) a.mesh.position.y = minY;
      } else {
        a.mesh.position.y = heightAt(a.mesh.position.x, a.mesh.position.z) + a.def.size;
      }
      if (Math.abs(a.mesh.position.x) > 130 || Math.abs(a.mesh.position.z) > 130) {
        a.vx *= -1;
        a.vz *= -1;
      }
    }
  }
}
