/**
 * WORLD CHAT 3D — Chunked procedural terrain (Three.js r160)
 *
 * - Seeded height field (deterministic, seamless across chunks)
 * - Chunk streaming around player
 * - Shared materials / geometry patterns for Android memory
 * - API: heightAt(x,z), getHeight(x,z) — compatible with character & animals
 */

import * as THREE from 'three';
import { mergeStatic } from './merge-static.js';
import { REGIONS } from './regions/region-data.js';

// ---------------------------------------------------------------------------
// Seeded noise (simple value-noise + fBm, no external libs)
// ---------------------------------------------------------------------------

function hash2(ix, iz, seed) {
  // integer hash → [0,1)
  let n = (ix * 374761393 + iz * 668265263 + seed * 982451653) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967296;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

/** Bilinear value noise */
function valueNoise2D(x, z, seed) {
  const x0 = Math.floor(x);
  const z0 = Math.floor(z);
  const fx = smoothstep(x - x0);
  const fz = smoothstep(z - z0);
  const a = hash2(x0, z0, seed);
  const b = hash2(x0 + 1, z0, seed);
  const c = hash2(x0, z0 + 1, seed);
  const d = hash2(x0 + 1, z0 + 1, seed);
  const ab = a + (b - a) * fx;
  const cd = c + (d - c) * fx;
  return ab + (cd - ab) * fz;
}

/** Fractal Brownian Motion */
function fbm(x, z, seed, octaves = 4) {
  let amp = 1;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, z * freq, seed + i * 1013);
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm; // 0..1
}

/**
 * World height at continuous coordinates.
 * Deterministic for a given WORLD_SEED — seamless across chunk borders.
 */
export const WORLD_SEED = 42;

function rawHeightAt(x, z, seed = WORLD_SEED) {
  // Domain in "noise space"
  const nx = x * 0.008;
  const nz = z * 0.008;

  // Large continents / base elevation
  const base = fbm(nx * 0.6, nz * 0.6, seed, 4); // 0..1
  // Rolling hills
  const hills = fbm(nx * 2.2 + 10, nz * 2.2 + 10, seed + 7, 3);
  // Fine detail
  const detail = fbm(nx * 6.5, nz * 6.5, seed + 19, 2);

  // Mountain ridges (absolute noise ridge)
  const ridgeRaw = 1 - Math.abs(fbm(nx * 1.1 + 3, nz * 1.1 + 3, seed + 31, 3) * 2 - 1);
  const mountains = Math.pow(ridgeRaw, 2.2);

  // Soft river valley (meandering)
  const meander = Math.sin(x * 0.015) * 12 + Math.sin(x * 0.004 + 2) * 20;
  const riverDist = z - meander;
  const river = Math.exp(-(riverDist * riverDist) / 120);

  // Combine (meters-ish)
  let h = 0;
  h += (base - 0.45) * 18;          // wide plains / lowlands
  h += (hills - 0.5) * 8;           // hills
  h += (detail - 0.5) * 1.6;        // small bumps
  h += mountains * 22;              // peaks
  h -= river * 6;                   // carve valley

  // Flatten extreme spikes slightly for walkability near spawn
  const distSpawn = Math.hypot(x, z);
  if (distSpawn < 40) {
    h *= 0.55 + 0.45 * (distSpawn / 40);
  }

  return h;
}

// ---------------------------------------------------------------------------
// Chunk system
// ---------------------------------------------------------------------------

export const CHUNK_SIZE = 48;       // world units per chunk edge
const CHUNK_RES_LOW = 12;    // segments per edge
const CHUNK_RES_MED = 18;
const CHUNK_RES_HIGH = 24;

function chunkKey(cx, cz) {
  return cx + ',' + cz;
}

function parseKey(key) {
  const [a, b] = key.split(',');
  return [parseInt(a, 10), parseInt(b, 10)];
}

/**
 * Build a single terrain chunk mesh at chunk coords (cx, cz).
 * Vertices on shared borders use the same heightAt() → no seams.
 */
function buildChunkMesh(cx, cz, res, materials) {
  const size = CHUNK_SIZE;
  const ox = cx * size;
  const oz = cz * size;
  const step = size / res;

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];

  const color = new THREE.Color();

  for (let iz = 0; iz <= res; iz++) {
    for (let ix = 0; ix <= res; ix++) {
      const wx = ox + ix * step;
      const wz = oz + iz * step;
      const h = heightAt(wx, wz);
      positions.push(wx, h, wz);

      // analytic-ish normal via central differences
      const e = step * 0.5;
      const hL = heightAt(wx - e, wz);
      const hR = heightAt(wx + e, wz);
      const hD = heightAt(wx, wz - e);
      const hU = heightAt(wx, wz + e);
      let nx = hL - hR;
      let ny = 2 * e;
      let nz = hD - hU;
      const len = Math.hypot(nx, ny, nz) || 1;
      normals.push(nx / len, ny / len, nz / len);

      // height-based palette
      if (h < -2) color.setRGB(0.2, 0.36, 0.18);
      else if (h < 1) color.setRGB(0.27, 0.48, 0.22);
      else if (h < 5) color.setRGB(0.32, 0.45, 0.2);
      else if (h < 11) color.setRGB(0.4, 0.36, 0.26);
      else color.setRGB(0.82, 0.86, 0.9);
      if (Math.hypot(wx - 12, wz + 58) < 44) color.setRGB(0.2, 0.34, 0.12); // halaman desa hijau
      else if (REGIONS.some((r) => r.flat && Math.hypot(wx - r.x, wz - r.z) < r.flat + 10)) color.setRGB(0.25, 0.42, 0.17);
      // cheap variation from hash
      const v = (hash2(Math.floor(wx), Math.floor(wz), 99) - 0.5) * 0.05;
      colors.push(color.r + v, color.g + v, color.b + v * 0.5);
    }
  }

  for (let iz = 0; iz < res; iz++) {
    for (let ix = 0; ix < res; ix++) {
      const a = iz * (res + 1) + ix;
      const b = a + res + 1;
      indices.push(a, b, a + 1);
      indices.push(a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  // normals already set; avoid full compute for speed
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, materials.terrain);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.userData.chunk = { cx, cz };
  return mesh;
}

// ---------------------------------------------------------------------------
// TerrainWorld
// ---------------------------------------------------------------------------

export class TerrainWorld {
  /**
   * @param {THREE.Scene} scene
   * @param {string} quality 'low'|'medium'|'high'
   * @param {object} [opts]
   * @param {number} [opts.seed]
   * @param {number} [opts.viewRadius] chunks radius around player
   */
  constructor(scene, quality = 'medium', opts = {}) {
    this.scene = scene;
    this.quality = quality;
    this.seed = opts.seed != null ? opts.seed : WORLD_SEED;
    this.group = new THREE.Group();
    this.group.name = 'terrain-world';
    scene.add(this.group);

    this.chunkRes =
      quality === 'low' ? CHUNK_RES_LOW :
      quality === 'high' ? CHUNK_RES_HIGH :
      CHUNK_RES_MED;

    // how many chunks around player to keep loaded
    this.viewRadius =
      opts.viewRadius != null ? opts.viewRadius :
      (quality === 'low' ? 2 : quality === 'high' ? 4 : 3);

    this.chunks = new Map(); // key -> { mesh, props:[] }
    /** @type {{x:number,z:number,r:number}[]} */
    this.propExclusionZones = [];
    this._lastCx = null;
    this._lastCz = null;

    // Shared materials (one instance → less GPU memory)
    this.materials = {
      terrain: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.92,
        metalness: 0,
        flatShading: false
      }),
      water: new THREE.MeshStandardMaterial({
        color: 0x3a7ab0,
        transparent: true,
        opacity: 0.62,
        roughness: 0.25,
        metalness: 0.08,
        depthWrite: false
      }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x5a3a1a, roughness: 0.9 }),
      leaf: [
        new THREE.MeshStandardMaterial({ color: 0x2d6b2d, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x3a7a32, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x1f5a22, roughness: 0.85 })
      ],
      rock: new THREE.MeshStandardMaterial({ color: 0x6a6560, roughness: 0.95 }),
      mountain: new THREE.MeshStandardMaterial({
        color: 0x5a6a7a,
        roughness: 1,
        flatShading: true
      })
    };

    // Shared low-poly geometries for props
    this.geos = {
      trunk: new THREE.CylinderGeometry(0.15, 0.22, 1.6, 6),
      leaf: new THREE.ConeGeometry(1.1, 2.2, 7),
      rock: new THREE.DodecahedronGeometry(0.6, 0)
    };

    // Water planes (static, few)
    this._buildWaterBands();
    // Distant mountains (skyline, not collidable)
    this._buildDistantMountains();

    // Initial load around origin
    this.updateChunks(0, 0);
  }

  /** Same as heightAt — used by CharacterController & AnimalSystem */
  getHeight(x, z) {
    return heightAt(x, z, this.seed);
  }

  /**
   * Call each frame (or when player moves) with player world position.
   * Loads / unloads chunks so the world feels continuous.
   */
  updateChunks(px, pz) {
    const cx = Math.floor(px / CHUNK_SIZE);
    const cz = Math.floor(pz / CHUNK_SIZE);
    if (cx === this._lastCx && cz === this._lastCz) return;
    this._lastCx = cx;
    this._lastCz = cz;

    const need = new Set();
    const r = this.viewRadius;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        // optional circular mask
        if (dx * dx + dz * dz > (r + 0.5) * (r + 0.5)) continue;
        need.add(chunkKey(cx + dx, cz + dz));
      }
    }

    // unload far chunks
    for (const key of this.chunks.keys()) {
      if (!need.has(key)) this._unloadChunk(key);
    }

    // load missing
    for (const key of need) {
      if (!this.chunks.has(key)) this._loadChunk(key);
    }
  }

  _loadChunk(key) {
    const [cx, cz] = parseKey(key);
    const mesh = buildChunkMesh(cx, cz, this.chunkRes, this.materials);
    this.group.add(mesh);

    const props = [];
    this._scatterProps(cx, cz, props);
    const merged = new THREE.Group();
    if (props.length) merged.add(...props);
    mergeStatic(merged);
    this.group.add(merged);

    this.chunks.set(key, { mesh, props: merged });
  }

  _unloadChunk(key) {
    const data = this.chunks.get(key);
    if (!data) return;
    this.group.remove(data.mesh);
    data.mesh.geometry.dispose();
    this.group.remove(data.props);
    for (const m of data.props.children) m.geometry.dispose(); // hasil gabungan, unik per chunk
    this.chunks.delete(key);
  }


  /**
   * Skip procedural trees/rocks inside these circles (world XZ).
   * Call before or after init; existing chunks are not rebuilt — call early.
   * @param {{x:number,z:number,r:number}[]} zones
   */
  setPropExclusionZones(zones) {
    this.propExclusionZones = zones || [];
  }

  /** Unload all chunks and reload around (px,pz) — use after changing exclusion zones */
  forceRefreshChunks(px, pz) {
    for (const key of [...this.chunks.keys()]) this._unloadChunk(key);
    this._lastCx = null;
    this._lastCz = null;
    this.updateChunks(px, pz);
  }

  _insideExclusion(x, z) {
    for (const zoned of this.propExclusionZones) {
      const dx = x - zoned.x;
      const dz = z - zoned.z;
      if (dx * dx + dz * dz <= zoned.r * zoned.r) return true;
    }
    return false;
  }

  /** Deterministic trees & rocks per chunk */
  _scatterProps(cx, cz, out) {
    const quality = this.quality;
    const treeBudget = quality === 'low' ? 3 : quality === 'high' ? 8 : 5;
    const rockBudget = quality === 'low' ? 1 : 2;
    const size = CHUNK_SIZE;
    const ox = cx * size;
    const oz = cz * size;

    // trees
    for (let i = 0; i < treeBudget; i++) {
      const u = hash2(cx * 13 + i, cz * 17 + i, this.seed + 200);
      const v = hash2(cx * 19 + i, cz * 23 + i, this.seed + 201);
      const x = ox + u * size;
      const z = oz + v * size;
      if (this._insideExclusion(x, z)) continue;
      const h = heightAt(x, z, this.seed);
      if (h < -0.2 || h > 9.5) continue;
      // skip river-ish low areas
      if (h < 0.5 && Math.abs(z - Math.sin(x * 0.015) * 12) < 8) continue;

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(this.geos.trunk, this.materials.trunk);
      trunk.position.y = 0.8;
      trunk.castShadow = quality !== 'low';
      const leaf = new THREE.Mesh(
        this.geos.leaf,
        this.materials.leaf[i % this.materials.leaf.length]
      );
      leaf.position.y = 2.2;
      leaf.castShadow = quality !== 'low';
      tree.add(trunk, leaf);
      tree.position.set(x, h, z);
      const sc = 0.6 + hash2(i, cx + cz, this.seed + 50) * 0.9;
      tree.scale.setScalar(sc);
      tree.rotation.y = hash2(i, cz, this.seed + 51) * Math.PI * 2;
      out.push(tree);
    }

    // rocks
    for (let i = 0; i < rockBudget; i++) {
      const u = hash2(cx * 31 + i, cz * 37 + i, this.seed + 300);
      const v = hash2(cx * 41 + i, cz * 43 + i, this.seed + 301);
      const x = ox + u * size;
      const z = oz + v * size;
      if (this._insideExclusion(x, z)) continue;
      const h = heightAt(x, z, this.seed);
      if (h < 0.2 || h > 8) continue;
      const rock = new THREE.Mesh(this.geos.rock, this.materials.rock);
      rock.position.set(x, h + 0.15, z);
      rock.rotation.set(u * 2, v * 3, u * v);
      const sc = 0.5 + v * 1.2;
      rock.scale.setScalar(sc);
      rock.castShadow = quality !== 'low';
      out.push(rock);
    }
  }

  _buildWaterBands() {
    // Long soft water strips following approximate meander at low altitude
    const geo = new THREE.PlaneGeometry(400, 28, 1, 1);
    geo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(geo, this.materials.water);
    water.position.set(0, -1.5, 0);
    water.renderOrder = 1;
    this.group.add(water);
  }

  _buildDistantMountains() {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.35;
      const dist = 200 + (i % 3) * 25;
      const geo = new THREE.ConeGeometry(28 + (i % 4) * 10, 45 + (i % 5) * 14, 5);
      const m = new THREE.Mesh(geo, this.materials.mountain);
      // gunung barat digeser & dibesarkan sebanding (siluet dari Desa 1 sama) agar tidak menempel di Desa Modern
      const k = i === 4 ? 1.35 : 1;
      m.scale.setScalar(k);
      m.position.set(Math.cos(ang) * dist * k, 18 * k, Math.sin(ang) * dist * k);
      this.group.add(m);
    }
  }

  /** Optional: free everything */
  dispose() {
    for (const key of [...this.chunks.keys()]) this._unloadChunk(key);
    this.scene.remove(this.group);
    Object.values(this.geos).forEach((g) => g.dispose());
    this.materials.terrain.dispose();
    this.materials.water.dispose();
    this.materials.trunk.dispose();
    this.materials.leaf.forEach((m) => m.dispose());
    this.materials.rock.dispose();
    this.materials.mountain.dispose();
  }
}

// ratakan tanah di area desa
export function heightAt(x, z, seed = WORLD_SEED) {
  const d = Math.hypot(x - 12, z + 58);
  const h = rawHeightAt(x, z, seed);
  if (d >= 48) return flattenRegions(x, z, h, seed);
  const k = Math.min(1, (48 - d) / 14);
  const base = Math.max(rawHeightAt(12, -58, seed), 0.3);
  return h + (base - h) * k * k * (3 - 2 * k);
}

/** ratakan tanah wilayah baru (di luar area Desa 1) */
function flattenRegions(x, z, h, seed) {
  for (const r of REGIONS) {
    if (!r.flat) continue;
    const d = Math.hypot(x - r.x, z - r.z);
    if (d >= r.flat + 18) continue;
    const k = Math.min(1, (r.flat + 18 - d) / 18);
    const base = Math.max(rawHeightAt(r.x, r.z, seed), 0.5);
    return h + (base - h) * k * k * (3 - 2 * k);
  }
  return h;
}
