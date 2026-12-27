/**
 * Rest-area POI — correct local↔world transforms under REST_AREA.yaw
 * Assets: assets/environments/map/  |  Loader: local GLTFLoader (no CDN)
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const REST_AREA = {
  id: 'rest-area-01',
  x: 12,
  z: -8,
  clearRadius: 18,
  yaw: 0.2
};

const MAP_BASE = 'assets/environments/map/';

const FILES = {
  tree: 'ancient_x_tree-second_one.glb',
  bench: 'low_poly_park_bench.glb',
  grass: 'grass_clump.glb',
  bush: 'low-poly_bush.glb'
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class RestAreaPOI {
  constructor(scene, terrain, quality = 'medium') {
    this.scene = scene;
    this.terrain = terrain;
    this.quality = quality;

    this.group = new THREE.Group();
    this.group.name = REST_AREA.id;
    // Translation + yaw on the group; children use local offsets only
    this.group.position.set(REST_AREA.x, 0, REST_AREA.z);
    this.group.rotation.set(0, REST_AREA.yaw, 0);
    this.group.updateMatrixWorld(true);
    scene.add(this.group);

    this.loader = new GLTFLoader();
    this.loaded = [];
    this.missing = [];
    this.errors = [];
    this.ready = false;
    this._templates = new Map();

    this._v = new THREE.Vector3();
    this._box = new THREE.Box3();
    this._size = new THREE.Vector3();
  }

  async init() {
    // Group origin on terrain at anchor
    const gy = this.terrain.getHeight(REST_AREA.x, REST_AREA.z);
    this.group.position.set(REST_AREA.x, gy, REST_AREA.z);
    this.group.rotation.set(0, REST_AREA.yaw, 0);
    this.group.updateMatrixWorld(true);

    for (const file of Object.values(FILES)) {
      const res = await this._loadGltf(MAP_BASE + file);
      if (!res.ok) {
        this.missing.push(file);
        this.errors.push(res.error);
        console.error('[RestAreaPOI] Failed to load:', MAP_BASE + file, '\n ', res.error);
      } else {
        this._templates.set(file, res.root);
        this.loaded.push(file);
      }
    }

    if (this._templates.size === 0) {
      console.error('[RestAreaPOI] No assets loaded from', MAP_BASE);
      this._addPlacementMarker();
      this.ready = true;
      return this.status();
    }

    // Tree at local origin (world = REST_AREA xz)
    if (this._templates.has(FILES.tree)) {
      this._placeNormalized(FILES.tree, {
        lx: 0,
        lz: 0,
        yaw: 0.15,
        targetHeight: 12,
        name: 'tree_main',
        sink: 0.05
      });
    }

    // Bench clear of roots (~4.2 m local), face open side
    if (this._templates.has(FILES.bench)) {
      this._placeNormalized(FILES.bench, {
        lx: 4.2,
        lz: 0.6,
        yaw: Math.PI * 0.55,
        targetHeight: 1.05,
        name: 'bench_main',
        sink: 0.02
      });
    }

    if (this._templates.has(FILES.grass)) this._scatterGrass();
    if (this._templates.has(FILES.bush)) this._scatterBushes();

    this.group.updateMatrixWorld(true);
    console.info(
      '[RestAreaPOI] Layout ready. Loaded:',
      this.loaded.join(', '),
      this.missing.length ? '| Missing: ' + this.missing.join(', ') : ''
    );

    this.ready = true;
    return this.status();
  }

  /**
   * World XZ of a local (lx, lz) under group translation + Y rotation.
   * Uses the group's world matrix so it stays correct if yaw changes.
   */
  _localXZToWorld(lx, lz, out) {
    out.set(lx, 0, lz);
    // Apply group world matrix (position + yaw)
    out.applyMatrix4(this.group.matrixWorld);
    return out;
  }

  /**
   * Place clone: scale → foot pivot → local xz → terrain Y via world sample.
   */
  _placeNormalized(file, opts) {
    const template = this._templates.get(file);
    if (!template) return null;

    const obj = template.clone(true);
    this._prepareObject(obj);

    // 1) Uniform scale to target height
    let scale = opts.scaleMul != null ? opts.scaleMul : 1;
    this._box.setFromObject(obj);
    this._box.getSize(this._size);
    if (opts.targetHeight && this._size.y > 0.001) {
      scale *= opts.targetHeight / this._size.y;
    }
    obj.scale.setScalar(scale);
    obj.rotation.set(0, opts.yaw || 0, 0);

    // 2) Foot offset: after scale, shift so bounding minY = 0 in object space
    this._box.setFromObject(obj);
    const footLift = -this._box.min.y;

    const lx = opts.lx || 0;
    const lz = opts.lz || 0;
    const sink = opts.sink != null ? opts.sink : 0;

    // 3) Parent under group at local xz (Y temporary)
    obj.position.set(lx, footLift, lz);
    obj.name = opts.name || file;
    this.group.add(obj);

    // 4) World matrix must include parent yaw before height sample
    this.group.updateMatrixWorld(true);
    obj.updateMatrixWorld(true);

    // 5) Sample terrain at world XZ of object origin projected to ground plane
    this._v.set(0, 0, 0);
    obj.localToWorld(this._v);
    const worldX = this._v.x;
    const worldZ = this._v.z;
    const groundY = this.terrain.getHeight(worldX, worldZ);

    // 6) Group only rotates around Y → worldY = group.position.y + localY
    //    Want foot on ground: localY (of pivot) = groundY - group.y - sink + footLift
    //    position.y is the pivot in parent space
    obj.position.y = footLift + (groundY - this.group.position.y) - sink;

    obj.updateMatrixWorld(true);
    return obj;
  }

  _scatterGrass() {
    const rand = mulberry32(0xa11ce);
    const count = this.quality === 'low' ? 10 : this.quality === 'high' ? 22 : 16;
    const benchX = 4.2;
    const benchZ = 0.6;
    let placed = 0;
    let attempts = 0;
    while (placed < count && attempts < count * 8) {
      attempts++;
      const ang = rand() * Math.PI * 2;
      const rad = 2.9 + rand() * 5.5;
      const lx = Math.cos(ang) * rad;
      const lz = Math.sin(ang) * rad;
      if (Math.hypot(lx, lz) < 2.8) continue;
      if (Math.hypot(lx - benchX, lz - benchZ) < 1.35) continue;

      this._placeNormalized(FILES.grass, {
        lx,
        lz,
        yaw: rand() * Math.PI * 2,
        targetHeight: 0.35 + rand() * 0.35,
        scaleMul: 0.75 + rand() * 0.7,
        name: 'grass_' + placed,
        sink: 0.03
      });
      placed++;
    }
  }

  _scatterBushes() {
    const rand = mulberry32(0xb05a);
    const spots = [
      { lx: -5.2, lz: 3.4, yaw: 0.5, h: 1.35 },
      { lx: -4.0, lz: -4.5, yaw: 1.8, h: 1.5 },
      { lx: 5.5, lz: -3.2, yaw: -0.9, h: 1.25 },
      { lx: 6.0, lz: 2.8, yaw: 2.4, h: 1.4 },
      { lx: 1.2, lz: -6.0, yaw: 0.2, h: 1.3 },
      { lx: -2.5, lz: 5.8, yaw: -1.5, h: 1.45 }
    ];
    const max = this.quality === 'low' ? 4 : spots.length;
    for (let i = 0; i < max; i++) {
      const s = spots[i];
      const j = (rand() - 0.5) * 0.6;
      this._placeNormalized(FILES.bush, {
        lx: s.lx + j,
        lz: s.lz - j * 0.4,
        yaw: s.yaw + rand() * 0.4,
        targetHeight: s.h * (0.9 + rand() * 0.2),
        name: 'bush_' + i,
        sink: 0.04
      });
    }
  }

  _loadGltf(url) {
    return new Promise((resolve) => {
      this.loader.load(
        url,
        (gltf) => {
          const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!root) {
            resolve({ ok: false, error: 'No scene in GLB: ' + url });
            return;
          }
          resolve({ ok: true, root });
        },
        undefined,
        (err) => {
          const msg = err && err.message ? err.message : String(err || 'load error');
          resolve({ ok: false, error: msg });
        }
      );
    });
  }

  _prepareObject(root) {
    const enableShadow = this.quality !== 'low';
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = enableShadow;
      o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) {
        if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
        if (this.quality === 'low' && m.normalMap) {
          m.normalMap = null;
          if (m.normalScale) m.normalScale.set(0, 0);
        }
      }
    });
  }

  _addPlacementMarker() {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.2, 1.45, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffcc44,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    this.group.add(ring);
  }

  status() {
    return {
      id: REST_AREA.id,
      position: {
        x: REST_AREA.x,
        z: REST_AREA.z,
        y: this.group.position.y
      },
      yaw: REST_AREA.yaw,
      loaded: this.loaded.slice(),
      missing: this.missing.slice(),
      errors: this.errors.slice(),
      complete: this.missing.length === 0 && this.loaded.length > 0
    };
  }

  getExportGroup() {
    return this.group;
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          if (m.normalMap) m.normalMap.dispose();
          m.dispose();
        });
      }
    });
  }
}
