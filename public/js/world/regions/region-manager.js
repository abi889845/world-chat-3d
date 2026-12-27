/** Memuat/membuang wilayah & jalan sesuai jarak pemain, plus tabrakannya. */
import * as T from 'three';
import { REGIONS, ROADS, roadDistance } from './region-data.js';
import { Kit, disposeGroup } from './kit.js';
import { heightAt, CHUNK_SIZE } from '../terrain.js';

const LOAD_GAP = 100;   // muat jika tepi wilayah sedekat ini
const UNLOAD_GAP = 135;

export class RegionManager {
  constructor(scene, quality, meshRes) {
    this.scene = scene;
    this.quality = quality;
    this.step = CHUNK_SIZE / meshRes;
    this.loaded = new Map();   // id -> kit
    this.pending = new Map();  // id -> Promise
    this.roads = [];
    this._buildRoads();
  }

  /** tinggi permukaan mesh terrain (segitiga), agar jalan tidak tertembus tanah */
  _meshHeight(x, z) {
    const s = this.step, x0 = Math.floor(x / s) * s, z0 = Math.floor(z / s) * s;
    const fx = (x - x0) / s, fz = (z - z0) / s;
    const b = heightAt(x0, z0 + s), c = heightAt(x0 + s, z0);
    if (fx + fz <= 1) { const a = heightAt(x0, z0); return a + (c - a) * fx + (b - a) * fz; }
    const d = heightAt(x0 + s, z0 + s);
    return d + (b - d) * (1 - fx) + (c - d) * (1 - fz);
  }

  _buildRoads() {
    const mat = new T.MeshStandardMaterial({ color: 0x77736a, roughness: 0.95, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const road of ROADS) {
      for (let i = 1; i < road.points.length; i++) {
        const [ax, az] = road.points[i - 1], [bx, bz] = road.points[i];
        const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
        // dipotong per 30 m supaya frustum culling bekerja
        for (let from = 0; from < len; from += 30) {
          const to = Math.min(len, from + 30), n = Math.ceil((to - from) / 0.9), across = 4;
          const pos = [], idx = [];
          for (let a = 0; a <= n; a++) {
            const t = from + ((to - from) * a) / n;
            for (let k = 0; k <= across; k++) {
              const off = (k / across - 0.5) * 3.6;
              const x = ax + dx * t - dz * off, z = az + dz * t + dx * off;
              pos.push(x, this._meshHeight(x, z) + 0.07, z);
            }
          }
          for (let a = 0; a < n; a++) for (let k = 0; k < across; k++) {
            const p = a * (across + 1) + k, q = p + across + 1;
            idx.push(p, p + 1, q, p + 1, q + 1, q);
          }
          const geo = new T.BufferGeometry();
          geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
          geo.setIndex(idx);
          geo.computeVertexNormals();
          const mesh = new T.Mesh(geo, mat);
          mesh.receiveShadow = true;
          this.scene.add(mesh);
          this.roads.push({ mesh, x: ax + dx * (from + to) / 2, z: az + dz * (from + to) / 2 });
        }
      }
    }
  }

  ensure(id) {
    const r = REGIONS.find((q) => q.id === id);
    if (!r?.load || this.loaded.has(id)) return Promise.resolve();
    if (!this.pending.has(id)) {
      this.pending.set(id, r.load().then((mod) => {
        const kit = new Kit(r.x, heightAt(r.x, r.z), r.z);
        mod.build(kit, this.quality);
        kit.finish();
        this.scene.add(kit.group);
        this.loaded.set(id, kit);
      }).finally(() => this.pending.delete(id)));
    }
    return this.pending.get(id);
  }

  unload(id) {
    const kit = this.loaded.get(id);
    if (!kit) return;
    disposeGroup(kit.group);
    this.loaded.delete(id);
  }

  update(p) {
    for (const r of REGIONS) {
      if (!r.load) continue;
      const gap = Math.hypot(p.x - r.x, p.z - r.z) - r.radius;
      if (gap < LOAD_GAP) this.ensure(r.id).catch((e) => console.error('[region]', r.id, e));
      else if (gap > UNLOAD_GAP) this.unload(r.id);
    }
    for (const s of this.roads) s.mesh.visible = Math.hypot(p.x - s.x, p.z - s.z) < 170;
  }

  collide(pos) {
    for (const kit of this.loaded.values()) {
      for (const o of kit.colliders) {
        const dx = pos.x - o.x, dz = pos.z - o.z;
        if (o.r) {
          const d = Math.hypot(dx, dz), min = o.r + 0.3;
          if (d < min && d > 0.001) { pos.x = o.x + (dx / d) * min; pos.z = o.z + (dz / d) * min; }
        } else {
          const px = o.hw + 0.3 - Math.abs(dx), pz = o.hd + 0.3 - Math.abs(dz);
          if (px > 0 && pz > 0) {
            if (px < pz) pos.x = o.x + Math.sign(dx || 1) * (o.hw + 0.3);
            else pos.z = o.z + Math.sign(dz || 1) * (o.hd + 0.3);
          }
        }
      }
    }
  }

  blocksCamera(x, y, z) {
    for (const kit of this.loaded.values()) {
      for (const o of kit.colliders) {
        if (!o.r && Math.abs(x - o.x) < o.hw && Math.abs(z - o.z) < o.hd && y < kit.y0 + o.h) return true;
      }
    }
    return false;
  }

  /** tanah berpaving/jalan: tidak ditumbuhi rumput */
  paved(x, z) {
    return roadDistance(x, z) < 2.4 || REGIONS.some((r) => r.load && Math.hypot(x - r.x, z - r.z) < r.radius);
  }
}
