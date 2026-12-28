/**
 * Procedural 3D accessories for modular avatar sockets
 */
import * as THREE from 'three';
import { createExtraAccessory } from './accessory-extra.js';

const mat = (c, o = {}) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.6, metalness: o.m ?? 0.1 });

/** @returns {THREE.Object3D|null} */

function tintAccessory(obj, colorHex) {
  if (!obj || !colorHex) return obj;
  obj.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    // Clone so shared materials are not mutated across slots
    if (Array.isArray(o.material)) {
      o.material = o.material.map((m) => {
        const c = m.clone();
        if (c.color) c.color.set(colorHex);
        c.transparent = false;
        c.opacity = 1;
        return c;
      });
    } else {
      o.material = o.material.clone();
      if (o.material.color) o.material.color.set(colorHex);
      o.material.transparent = false;
      o.material.opacity = 1;
    }
  });
  return obj;
}

export function createAccessory(id, colorHex) {
  switch (id) {
    // HEAD
    case 'cap':
      return tintAccessory(headCap(), colorHex);
    case 'beanie':
      return tintAccessory(headBeanie(), colorHex);
    case 'fedora':
      return tintAccessory(headFedora(), colorHex);
    case 'crown':
      return tintAccessory(headCrown(), colorHex);
    case 'wizard':
      return tintAccessory(headWizard(), colorHex);
    case 'helmet':
      return tintAccessory(headHelmet(), colorHex);
    case 'headband':
      return tintAccessory(shift(headBand(), 'y', -0.09), colorHex);
    // FACE
    case 'glasses_round':
      return tintAccessory(glassesRound(), colorHex);
    case 'glasses_square':
      return tintAccessory(glassesSquare(), colorHex);
    case 'sunglasses':
      return tintAccessory(sunglasses(), colorHex);
    case 'mask':
      return tintAccessory(faceMask(), colorHex);
    case 'earring':
      return tintAccessory(earring(), colorHex);
    // BODY
    case 'necklace':
      return tintAccessory(necklace(), colorHex);
    case 'scarf':
      return tintAccessory(scarf(), colorHex);
    case 'tie':
      return tintAccessory(tie(), colorHex);
    case 'brooch':
      return tintAccessory(shift(brooch(), 'z', 0.09), colorHex);
    case 'satchel':
      return tintAccessory(satchel(), colorHex);
    // BACK
    case 'backpack':
      return tintAccessory(backpack(), colorHex);
    case 'wings':
      return tintAccessory(wings(), colorHex);
    case 'cape_deco':
      return tintAccessory(shift(capeDeco(), 'z', -0.08), colorHex);
    default:
      return createExtraAccessory(id, colorHex);
  }
}

function headCap() {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 16), mat('#2a5aaa'));
  crown.position.y = 0.04;
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.22), mat('#2a5aaa'));
  brim.position.set(0, 0.0, 0.18);
  g.add(crown, brim);
  return g;
}

function headBeanie() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    mat('#8b2e3a')
  );
  m.position.y = 0.02;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#f5f5f5'));
  pom.position.y = 0.22;
  g.add(m, pom);
  return g;
}

function headFedora() {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 16), mat('#4a3728', { r: 0.7 }));
  crown.position.y = 0.08;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 20), mat('#4a3728', { r: 0.7 }));
  brim.position.y = 0.01;
  g.add(crown, brim);
  return g;
}

function headCrown() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.08, 8), mat('#ffd24a', { m: 0.7, r: 0.3 }));
  base.position.y = 0.05;
  for (let i = 0; i < 5; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 4), mat('#ffd24a', { m: 0.7, r: 0.3 }));
    const a = (i / 5) * Math.PI * 2;
    spike.position.set(Math.cos(a) * 0.14, 0.14, Math.sin(a) * 0.14);
    g.add(spike);
  }
  g.add(base);
  return g;
}

function headWizard() {
  const g = new THREE.Group();
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 10), mat('#4a2a6a'));
  hat.position.y = 0.28;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 16), mat('#3a1a5a'));
  brim.position.y = 0.02;
  g.add(hat, brim);
  return g;
}

function headHelmet() {
  const g = new THREE.Group();
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.7), mat('#8a9aaa', { m: 0.6, r: 0.35 }));
  helm.position.y = 0.04;
  g.add(helm);
  return g;
}

function headBand() {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 20), mat('#e74c3c'));
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.06;
  g.add(band);
  return g;
}

function glassesRound() {
  const g = new THREE.Group();
  const rim = mat('#222', { m: 0.4, r: 0.4 });
  const glass = mat('#aaddff', { r: 0.2, m: 0.3, transparent: true, opacity: 0.35 });
  [-0.07, 0.07].forEach((x) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 16), rim);
    r.position.set(x, 0, 0);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), glass);
    lens.position.set(x, 0, 0);
    g.add(r, lens);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.01), rim);
  g.add(bridge);
  return g;
}

function glassesSquare() {
  const g = new THREE.Group();
  const rim = mat('#333', { m: 0.3 });
  [-0.07, 0.07].forEach((x) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.015), rim);
    f.position.set(x, 0, 0);
    g.add(f);
  });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.01), rim));
  return g;
}

function sunglasses() {
  const g = glassesSquare();
  g.traverse((o) => {
    if (o.material) o.material = mat('#111', { m: 0.5, r: 0.25 });
  });
  return g;
}

function faceMask() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.4), mat('#dfe6e9'));
  m.position.set(0, -0.06, 0.02);
  g.add(m);
  return g;
}

// koordinat socket_face: telinga ada di x ±0.2, 0.2 di belakang socket
function earring() {
  const g = new THREE.Group();
  for (const x of [-0.205, 0.205]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12), mat('#ffd700', { m: 0.8, r: 0.25 }));
    ring.position.set(x, -0.045, -0.2);
    ring.rotation.y = Math.PI / 2;
    g.add(ring);
  }
  return g;
}

// koordinat socket_body (skala 0.85): pusat leher ada di y 0.094, z -0.082
function necklace() {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.009, 8, 28), mat('#c0c0c0', { m: 0.6 }));
  chain.rotation.x = Math.PI / 2 + 0.25;
  chain.position.set(0, 0.09, -0.082);
  const pend = new THREE.Mesh(new THREE.OctahedronGeometry(0.024), mat('#ffd700', { m: 0.7 }));
  pend.position.set(0, 0.05, 0.002);
  g.add(chain, pend);
  return g;
}

function scarf() {
  const g = new THREE.Group();
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), mat('#e67e22'));
  loop.rotation.x = 1.0;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.04), mat('#e67e22'));
  tail.position.set(0.12, -0.2, 0.05);
  g.add(loop, tail);
  return g;
}

function tie() {
  const g = new THREE.Group();
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), mat('#8e1b1b'));
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 4), mat('#8e1b1b'));
  blade.position.y = -0.16;
  blade.rotation.x = Math.PI;
  g.add(knot, blade);
  for (const c of g.children) c.position.z += 0.08; // di depan badan
  return g;
}

function brooch() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), mat('#ffd700', { m: 0.7 })));
  return g;
}

function satchel() {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.08), mat('#6d4c41'));
  bag.position.set(0.25, -0.15, 0.05);
  g.add(bag);
  return g;
}

function backpack() {
  const g = new THREE.Group();
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.16), mat('#3498db'));
  pack.position.z = -0.02;
  g.add(pack);
  return g;
}

function wings() {
  const g = new THREE.Group();
  g.position.set(0, 0.05, 0.05); // sit on upper back, not inside torso
  const baseMat = mat('#dfe6f0', { r: 0.48, m: 0.05 });
  const tipMat = mat('#c5d0e0', { r: 0.55 });

  for (const s of [-1, 1]) {
    const wing = new THREE.Group();
    // thick-ish wing body using flattened spheres stacked
    const root = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), baseMat);
    root.position.set(s * 0.06, 0.05, 0);
    root.scale.set(0.7, 0.9, 1.2);

    const mid = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), baseMat.clone());
    mid.position.set(s * 0.22, 0.12, -0.06);
    mid.scale.set(1.3, 0.55, 1.0);

    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), tipMat);
    outer.position.set(s * 0.38, 0.08, -0.1);
    outer.scale.set(1.4, 0.4, 0.95);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), tipMat.clone());
    tip.position.set(s * 0.5, -0.02, -0.12);
    tip.scale.set(1.2, 0.35, 0.8);

    // bone strut
    const bone = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.012, 0.32, 4, 6),
      mat('#eef2f8', { r: 0.5 })
    );
    bone.position.set(s * 0.22, 0.1, -0.04);
    bone.rotation.z = s * 1.0;
    bone.rotation.x = -0.25;

    wing.add(root, mid, outer, tip, bone);
    // open outward + back
    wing.rotation.y = s * 0.35;
    wing.rotation.z = s * 0.15;
    g.add(wing);
  }
  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      if (o.material) {
        o.material.transparent = false;
        o.material.opacity = 1;
        o.material.depthWrite = true;
      }
    }
  });
  return g;
}

function capeDeco() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.7),
    mat('#9b59b6', { r: 0.8, side: THREE.DoubleSide })
  );
  c.material.side = THREE.DoubleSide; // agar terlihat dari belakang
  c.position.set(0, -0.15, -0.05);
  g.add(c);
  return g;
}

// geser isi grup, bukan grupnya, agar tetap benar di dalam socket
function shift(g, axis, v) {
  for (const c of g.children) c.position[axis] += v;
  return g;
}
