/** Desa: rumah, air mancur, lampu, pagar, kolam, rumput, NPC, sapi, katak, burung, awan */
import * as T from 'three';
import { heightAt } from './terrain.js';
import { buildAvatar } from '../creator/avatar-builder.js';
import { CharacterAnimation } from '../characters/character-animation.js';
import { makeNameTag } from './name-tag.js';
import { mergeStatic } from './merge-static.js';

export const VILLAGE = { x: 12, z: -58, r: 30 };
const mats = new Map();
const M = (c, e = 0) => { const k = c + ':' + e; if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: 0.8, emissive: e })); return mats.get(k); };
const boxG = new T.BoxGeometry(1, 1, 1), ballG = new T.SphereGeometry(1, 12, 9), cylG = new T.CylinderGeometry(1, 1, 1, 10);
function part(p, g, m, x, y, z, sx, sy, sz, shadow = true) {
  const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = shadow; o.receiveShadow = true; p.add(o); return o;
}
const rnd = (a, b) => a + Math.random() * (b - a);

export class Village {
  constructor(scene, quality = 'medium') {
    this.scene = scene; this.t = 0; this.colliders = []; this.npcs = []; this.frogs = []; this.cows = []; this.birds = []; this.smoke = []; this.clouds = [];
    this.root = new T.Group(); scene.add(this.root);
    const { x: X, z: Z } = VILLAGE;
    const at = (x, z, yaw = 0) => { const g = new T.Group(); g.position.set(x, heightAt(x, z), z); g.rotation.y = yaw; this.root.add(g); return g; };

    // jalan batu dari rest area ke alun-alun
    const path = new T.Group(); this.root.add(path);
    for (let z = -26; z > Z - 24; z -= 0.9) for (const dx of [-0.8, 0, 0.8]) {
      const x = X + dx + rnd(-0.12, 0.12);
      part(path, cylG, M(0x9a958a), x, heightAt(x, z) + 0.02, z, rnd(0.38, 0.5), 0.05, rnd(0.38, 0.5), false);
    }

    mergeStatic(path);

    // rumah
    const walls = [0xf1e3c6, 0xd9e4e8, 0xf0c9a8, 0xe8e2d5], roofs = [0xa8432f, 0x3f5f7a, 0x6b4a32, 0x4f6b3a];
    const roofG = new T.ConeGeometry(1, 1, 4); roofG.rotateY(Math.PI / 4);
    [[-11, 12], [-13, 2], [-13, -9], [-7, -18], [7, -18], [13, -9], [13, 2], [11, 12]].forEach(([dx, dz], i) => {
      const h = at(X + dx, Z + dz, dx < 0 ? Math.PI / 2 : -Math.PI / 2);
      if (dz < -15) h.rotation.y = 0;
      part(h, boxG, M(0x77716a), 0, -0.4, 0, 5.3, 1.2, 4.5);
      part(h, boxG, M(walls[i % 4]), 0, 1.6, 0, 5, 2.9, 4.2);
      part(h, roofG, M(roofs[i % 4]), 0, 4.05, 0, 4.2, 2, 3.6);
      part(h, boxG, M(0x6a432a), 0, 1.05, 2.12, 1, 1.8, 0.08);
      part(h, ballG, M(0xd9b64a), 0.3, 1.05, 2.18, 0.06, 0.06, 0.06);
      for (const sx of [-1.6, 1.6]) {
        part(h, boxG, M(0xfff0b0, 0x6a5418), sx, 1.75, 2.12, 0.95, 0.85, 0.06);
        part(h, boxG, M(0x6a432a), sx, 1.75, 2.16, 0.07, 0.9, 0.04);
        part(h, boxG, M(0x6a432a), sx, 1.75, 2.16, 1, 0.07, 0.04);
        part(h, ballG, M(0xd9577a), sx, 1.15, 2.3, 0.5, 0.14, 0.14);
      }
      part(h, boxG, M(0x8a5548), 1.4, 4.1, -0.6, 0.5, 1.4, 0.5);
      mergeStatic(h);
      this.colliders.push({ x: h.position.x, z: h.position.z, r: 2.75 });
      if (i % 2 === 0) {
        h.updateMatrixWorld(true);
        const top = h.localToWorld(new T.Vector3(1.4, 4.9, -0.6));
        for (let k = 0; k < 4; k++) {
          const s = part(this.root, ballG, new T.MeshStandardMaterial({ color: 0xdddddd, transparent: true, depthWrite: false }), top.x, top.y, top.z, 0.2, 0.2, 0.2, false);
          this.smoke.push({ s, top, p: k / 4 });
        }
      }
    });

    // air mancur
    const f = at(X, Z);
    part(f, cylG, M(0x9a958a), 0, 0.25, 0, 2.2, 0.5, 2.2);
    part(f, cylG, M(0x4aa8d8, 0x103848), 0, 0.52, 0, 1.95, 0.06, 1.95, false);
    part(f, cylG, M(0x9a958a), 0, 1, 0, 0.3, 1.4, 0.3);
    part(f, cylG, M(0x9a958a), 0, 1.7, 0, 0.8, 0.15, 0.8);
    this.drops = Array.from({ length: 36 }, (_, i) => ({ s: part(f, ballG, M(0xbfe8ff, 0x2a5a70), 0, 1.8, 0, 0.06, 0.09, 0.06, false), a: i * 0.7, p: i / 36 }));
    this.colliders.push({ x: X, z: Z, r: 2.4 });

    // lampu jalan
    for (const [dx, dz] of [[-4, 16], [4, 16], [-6, 5], [6, 5], [-6, -8], [6, -8]]) {
      const l = at(X + dx, Z + dz);
      part(l, cylG, M(0x2c2f36), 0, 1.4, 0, 0.07, 2.8, 0.07);
      part(l, ballG, M(0xfff2c0, 0xcc9930), 0, 2.9, 0, 0.22, 0.22, 0.22, false);
      this.colliders.push({ x: l.position.x, z: l.position.z, r: 0.2 });
    }

    // padang sapi berpagar
    const P = { x: X + 24, z: Z + 2 };
    for (let i = -7; i <= 7; i += 2) for (const [dx, dz, w, d] of [[i, -7, 2, 0.08], [i, 7, 2, 0.08], [-7, i, 0.08, 2], [7, i, 0.08, 2]]) {
      if (dx === -7 && Math.abs(dz) <= 1) continue; // pintu
      const s = at(P.x + dx, P.z + dz);
      part(s, boxG, M(0x8a6238), 0, 0.45, 0, 0.14, 0.95, 0.14);
      part(s, boxG, M(0x9c7244), 0, 0.7, 0, w, 0.1, d);
      part(s, boxG, M(0x9c7244), 0, 0.4, 0, w, 0.1, d);
    }
    for (let i = 0; i < 4; i++) this.cows.push(this._cow(at(P.x + rnd(-5, 5), P.z + rnd(-5, 5), rnd(0, 6.3)), P));

    // kolam + katak
    const W = { x: X - 24, z: Z + 6 };
    const pond = at(W.x, W.z);
    part(pond, cylG, M(0x6f6a55), 0, 0.01, 0, 6.6, 0.06, 6.6, false);
    part(pond, cylG, M(0x3f8fb0, 0x0c2a35), 0, 0.04, 0, 6, 0.06, 6, false);
    for (let i = 0; i < 9; i++) part(pond, cylG, M(0x3f8a3a), rnd(-4, 4), 0.09, rnd(-4, 4), rnd(0.3, 0.6), 0.02, rnd(0.3, 0.6), false);
    for (let i = 0; i < 40; i++) { const a = rnd(0, 6.3); part(pond, cylG, M(0x5d8f3d), Math.cos(a) * 6.2, 0.45, Math.sin(a) * 6.2, 0.03, rnd(0.5, 1.1), 0.03, false); }
    for (let i = 0; i < 7; i++) {
      const g = at(W.x, W.z), green = M(0x5fb03a);
      part(g, ballG, green, 0, 0.13, 0, 0.17, 0.11, 0.22);
      for (const s of [-1, 1]) {
        part(g, ballG, green, s * 0.09, 0.24, 0.13, 0.065, 0.065, 0.065);
        part(g, ballG, M(0x111111), s * 0.09, 0.26, 0.18, 0.03, 0.03, 0.03);
        part(g, ballG, green, s * 0.17, 0.08, -0.1, 0.08, 0.06, 0.17);
      }
      const a = rnd(0, 6.3), r = rnd(3, 6.4);
      this.frogs.push({ g, from: new T.Vector3(W.x + Math.cos(a) * r, g.position.y, W.z + Math.sin(a) * r), to: null, wait: rnd(0, 3), p: 0, W });
      g.position.copy(this.frogs[i].from);
    }

    // burung
    for (let i = 0; i < 12; i++) {
      const g = new T.Group(); this.root.add(g);
      const m = M([0x2f3542, 0xf2f2f2, 0x3a6fb0][i % 3]);
      part(g, ballG, m, 0, 0, 0, 0.13, 0.12, 0.3, false);
      part(g, ballG, M(0xe8a030), 0, 0, 0.32, 0.04, 0.04, 0.09, false);
      const wings = [-1, 1].map((s) => { const w = new T.Group(); g.add(w); part(w, boxG, m, s * 0.34, 0, 0, 0.6, 0.025, 0.22, false); return w; });
      this.birds.push({ g, wings, a: rnd(0, 6.3), r: rnd(10, 34), h: rnd(8, 15), v: rnd(0.15, 0.3) });
    }

    // awan
    for (let i = 0; i < 9; i++) {
      const g = new T.Group(); g.position.set(rnd(-120, 120), rnd(32, 45), rnd(-160, 60)); this.root.add(g);
      for (let k = 0; k < 4; k++) part(g, ballG, M(0xffffff, 0x555560), k * 3 - 5, rnd(-0.5, 1), rnd(-1, 1), rnd(2.5, 4), rnd(1.2, 2), rnd(2, 3), false);
      mergeStatic(g);
      this.clouds.push(g);
    }

    // warga (NPC)
    const people = [['Bu Sari', 'female', '#c2486e', 'long'], ['Pak Budi', 'male', '#3b6ea8', 'short'], ['Rina', 'female', '#7a4ab5', 'twin'], ['Dimas', 'male', '#b0483a', 'spiky'], ['Kakek Joyo', 'male', '#6b6f4a', 'short'], ['Ayu', 'female', '#2f8f83', 'ponytail']];
    const route = [[-4, 6], [4, 6], [6, -4], [0, -10], [-6, -4], [0, 14], [8, 9], [-8, 9]];
    people.forEach(([name, gender, color, hairStyle], i) => {
      const { root } = buildAvatar({ gender, color, clothingColor: color, hairStyle, hairColor: i === 4 ? '#cfcfcf' : '#2a1c12' });
      this.root.add(root);
      const [dx, dz] = route[i];
      root.position.set(X + dx, heightAt(X + dx, Z + dz), Z + dz);
      const tag = makeNameTag(name, '#ffe08a'); this.root.add(tag);
      this.npcs.push({ name, root, tag, anim: new CharacterAnimation(root, null, {}, true), target: (i + 1) % route.length, wait: rnd(0, 3) });
    });
    this.route = route;

    this._grass(quality);
  }

  _cow(g, pen) {
    const white = M(0xf4f0e8), dark = M(0x2e2620), pink = M(0xe8a0a0);
    part(g, ballG, white, 0, 0.95, 0, 0.55, 0.52, 0.95);
    part(g, ballG, dark, 0.3, 1.1, -0.25, 0.3, 0.32, 0.38);
    part(g, ballG, dark, -0.33, 1.0, 0.3, 0.27, 0.3, 0.3);
    const legs = [[-0.3, 0.55], [0.3, 0.55], [-0.3, -0.55], [0.3, -0.55]].map(([x, z]) => {
      const l = new T.Group(); l.position.set(x, 0.7, z); g.add(l);
      part(l, cylG, white, 0, -0.32, 0, 0.11, 0.65, 0.11); part(l, cylG, dark, 0, -0.66, 0, 0.125, 0.12, 0.125); return l;
    });
    const head = new T.Group(); head.position.set(0, 1.2, 0.85); g.add(head);
    part(head, ballG, white, 0, 0.1, 0.22, 0.27, 0.3, 0.36);
    part(head, ballG, pink, 0, -0.01, 0.52, 0.2, 0.15, 0.14);
    for (const s of [-1, 1]) {
      part(head, ballG, dark, s * 0.18, 0.2, 0.46, 0.04, 0.05, 0.04);
      part(head, ballG, dark, s * 0.31, 0.24, 0.12, 0.17, 0.07, 0.1);
      part(head, cylG, M(0xd8c9a0), s * 0.14, 0.45, 0.16, 0.04, 0.2, 0.04).rotation.z = -s * 0.5;
    }
    part(g, cylG, dark, 0, 0.9, -0.95, 0.035, 0.7, 0.035).rotation.x = 0.35;
    this.colliders.push({ x: g.position.x, z: g.position.z, r: 0.9, follow: g });
    return { g, legs, head, pen, timer: rnd(1, 5), walk: false };
  }

  // rumput instanced yang selalu mengelilingi pemain
  _grass(quality) {
    const n = quality === 'low' ? 900 : quality === 'high' ? 4000 : 2200;
    const geo = new T.ConeGeometry(0.055, 0.42, 3); geo.translate(0, 0.21, 0);
    this.grass = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n * 3);
    const c = new T.Color();
    for (let i = 0; i < n * 3; i++) this.grass.setColorAt(i, c.setHSL(rnd(0.22, 0.31), 0.55, rnd(0.25, 0.42)));
    this.grass.frustumCulled = false; this.root.add(this.grass);
    this.tufts = Array.from({ length: n }, () => ({ x: rnd(0, 48), z: rnd(0, 48), s: rnd(0.6, 1.4) }));
  }

  _placeGrass(px, pz) {
    if (this.gx !== undefined && Math.hypot(px - this.gx, pz - this.gz) < 4) return;
    this.gx = px; this.gz = pz;
    const d = new T.Object3D(), wrap = (v, c) => c - 24 + ((((v - c) % 48) + 48) % 48);
    this.tufts.forEach((u, i) => {
      const x = wrap(u.x, px), z = wrap(u.z, pz);
      const blocked = this.grassBlocked?.(x, z) || (Math.abs(x - VILLAGE.x) < 2 && z < -24 && z > VILLAGE.z - 25) || Math.hypot(x - VILLAGE.x + 24, z - VILLAGE.z - 6) < 6.3 || this.colliders.some((o) => !o.follow && Math.hypot(x - o.x, z - o.z) < o.r);
      for (let k = 0; k < 3; k++) {
        const bx = x + (k - 1) * 0.09, bz = z + (k % 2) * 0.08;
        d.position.set(bx, heightAt(bx, bz) - 0.02, bz); d.rotation.set((k - 1) * 0.25, k * 2, (1 - k) * 0.25);
        d.scale.setScalar(blocked ? 0 : u.s); d.updateMatrix(); this.grass.setMatrixAt(i * 3 + k, d.matrix);
      }
    });
    this.grass.instanceMatrix.needsUpdate = true;
  }

  /** dorong pemain keluar dari rumah dll */
  collide(pos) {
    for (const o of this.colliders) {
      const x = o.follow ? o.follow.position.x : o.x, z = o.follow ? o.follow.position.z : o.z;
      const dx = pos.x - x, dz = pos.z - z, d = Math.hypot(dx, dz), min = o.r + 0.3;
      if (d < min && d > 0.001) { pos.x = x + (dx / d) * min; pos.z = z + (dz / d) * min; }
    }
  }

  update(dt, p) {
    const t = (this.t += dt);
    this._placeGrass(p.x, p.z);
    for (const n of this.npcs) {
      const [dx, dz] = this.route[n.target], r = n.root.position;
      const vx = VILLAGE.x + dx - r.x, vz = VILLAGE.z + dz - r.z, d = Math.hypot(vx, vz);
      const near = Math.hypot(p.x - r.x, p.z - r.z) < 2.2;
      let moving = false;
      if (n.talking) {} // diam selama dialog (arah diatur NpcSystem)
      else if (near) n.root.rotation.y = Math.atan2(p.x - r.x, p.z - r.z);
      else if (n.wait > 0) n.wait -= dt;
      else if (d < 0.4) { n.target = Math.floor(Math.random() * this.route.length); n.wait = rnd(1, 4); }
      else { moving = true; r.x += (vx / d) * 1.3 * dt; r.z += (vz / d) * 1.3 * dt; this.collide(r); n.root.rotation.y = Math.atan2(vx, vz); }
      r.y = heightAt(r.x, r.z);
      n.anim.setState(moving ? 'walk' : 'idle'); n.anim.update(dt);
      n.tag.position.set(r.x, r.y + 2.05, r.z);
    }
    for (const c of this.cows) {
      const g = c.g;
      if ((c.timer -= dt) <= 0) { c.timer = rnd(2, 6); c.walk = !c.walk; if (c.walk) g.rotation.y = rnd(0, 6.3); }
      if (c.walk) {
        g.position.x += Math.sin(g.rotation.y) * 0.5 * dt; g.position.z += Math.cos(g.rotation.y) * 0.5 * dt;
        if (Math.abs(g.position.x - c.pen.x) > 5.5 || Math.abs(g.position.z - c.pen.z) > 5.5) g.rotation.y = Math.atan2(c.pen.x - g.position.x, c.pen.z - g.position.z);
        g.position.y = heightAt(g.position.x, g.position.z);
      }
      c.legs.forEach((l, i) => (l.rotation.x = c.walk ? Math.sin(t * 4 + (i % 3 ? Math.PI : 0)) * 0.3 : 0));
      c.head.rotation.x = c.walk ? 0 : 0.55 + Math.sin(t * 3) * 0.08; // merumput
    }
    for (const f of this.frogs) {
      if (!f.to) {
        if ((f.wait -= dt) > 0) continue;
        const a = rnd(0, 6.3), r = rnd(2, 6.4);
        f.to = new T.Vector3(f.W.x + Math.cos(a) * r, f.from.y, f.W.z + Math.sin(a) * r); f.p = 0;
        f.g.rotation.y = Math.atan2(f.to.x - f.from.x, f.to.z - f.from.z);
      }
      f.p = Math.min(1, f.p + dt * 1.5);
      f.g.position.lerpVectors(f.from, f.to, f.p); f.g.position.y += Math.sin(f.p * Math.PI) * 0.9;
      if (f.p === 1) { f.from.copy(f.to); f.to = null; f.wait = rnd(1, 4); }
    }
    for (const b of this.birds) {
      b.a += b.v * dt;
      b.g.position.set(VILLAGE.x + Math.cos(b.a) * b.r, b.h + Math.sin(t + b.r), VILLAGE.z + 15 + Math.sin(b.a) * b.r);
      b.g.rotation.y = -b.a;
      b.wings.forEach((w, i) => (w.rotation.z = Math.sin(t * 9 + b.r) * 0.6 * (i ? 1 : -1)));
    }
    for (const s of this.smoke) {
      const l = (s.p + t * 0.2) % 1;
      s.s.position.set(s.top.x + l * 0.8, s.top.y + l * 2.2, s.top.z); s.s.scale.setScalar(0.15 + l * 0.45); s.s.material.opacity = 0.5 * (1 - l);
    }
    for (const d of this.drops) { const l = (d.p + t * 0.8) % 1; d.s.position.set(Math.cos(d.a) * l * 1.5, 1.8 + l * 2 - l * l * 3.2, Math.sin(d.a) * l * 1.5); }
    for (const c of this.clouds) { c.position.x += dt * 0.7; if (c.position.x > 140) c.position.x = -140; }
  }
}
