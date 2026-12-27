/** Aksesori tambahan (terkunci di awal). `color` = warna pilihan pemain untuk bagian utama. */
import * as THREE from 'three';

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, side: THREE.DoubleSide, ...o });
function mesh(g, geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o;
}

const builders = {
  straw_hat(g, color) { // caping
    mesh(g, new THREE.ConeGeometry(0.36, 0.17, 24, 1, true), mat('#d9b36a'), 0, 0.08);
    mesh(g, new THREE.TorusGeometry(0.2, 0.012, 6, 24), mat(color), 0, 0.076).rotation.x = Math.PI / 2;
  },
  flower_crown(g, color) {
    mesh(g, new THREE.TorusGeometry(0.19, 0.018, 8, 24), mat('#4f8a3a'), 0, 0.03).rotation.x = Math.PI / 2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2, x = Math.sin(a) * 0.19, z = Math.cos(a) * 0.19;
      mesh(g, new THREE.SphereGeometry(0.036, 8, 6), mat(i % 2 ? color : '#ffffff'), x, 0.045, z);
      mesh(g, new THREE.SphereGeometry(0.014, 6, 4), mat('#ffcc33'), x * 1.08, 0.072, z * 1.08);
    }
  },
  explorer_hat(g, color) {
    mesh(g, new THREE.SphereGeometry(0.22, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#b99a62'), 0, 0.0);
    mesh(g, new THREE.CylinderGeometry(0.29, 0.3, 0.022, 24), mat('#a5864f'), 0, 0.01);
    mesh(g, new THREE.CylinderGeometry(0.222, 0.222, 0.04, 20, 1, true), mat(color), 0, 0.045);
  },
  star_glasses(g, color) {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.028 : 0.064;
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
    for (const x of [-0.074, 0.074]) mesh(g, geo, mat(color, { metalness: 0.4, roughness: 0.3 }), x, 0, 0.004);
    mesh(g, new THREE.BoxGeometry(0.05, 0.01, 0.01), mat(color), 0, 0, 0.01);
  },
  medal(g, color) {
    for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.03, 0.18, 0.01), mat(color), s * 0.035, -0.07, 0.09).rotation.z = s * 0.38;
    const disc = mesh(g, new THREE.CylinderGeometry(0.052, 0.052, 0.018, 20), mat('#ffcc33', { metalness: 0.7, roughness: 0.3 }), 0, -0.17, 0.096);
    disc.rotation.x = Math.PI / 2;
  },
  bandana(g, color) {
    mesh(g, new THREE.TorusGeometry(0.11, 0.022, 8, 20), mat(color), 0, 0.04, -0.07).rotation.x = Math.PI / 2;
    const flap = mesh(g, new THREE.ConeGeometry(0.12, 0.17, 3), mat(color), 0, -0.05, 0.075);
    flap.rotation.set(Math.PI, 0, 0); flap.scale.z = 0.18;
  },
  butterfly_wings(g, color) {
    for (const s of [-1, 1]) {
      const wing = new THREE.Group(); wing.name = s < 0 ? 'wingL' : 'wingR'; wing.rotation.y = s * 0.3; g.add(wing);
      for (const [x, y, rx, ry, tilt] of [[0.27, 0.17, 0.27, 0.19, 0.5], [0.2, -0.13, 0.19, 0.14, -0.55]]) {
        const outer = mesh(wing, new THREE.CircleGeometry(1, 24), mat(color), s * x, y, -0.05);
        outer.scale.set(rx, ry, 1); outer.rotation.z = s * tilt;
        const dot = mesh(wing, new THREE.CircleGeometry(1, 16), mat('#fff3b0'), s * x * 1.2, y * 1.1, -0.054);
        dot.scale.set(rx * 0.3, ry * 0.3, 1);
      }
      mesh(wing, new THREE.CapsuleGeometry(0.012, 0.3, 3, 6), mat('#2a1c2e'), s * 0.03, 0.02, -0.05);
    }
  }
};

export function createExtraAccessory(id, colorHex) {
  if (!Object.hasOwn(builders, id)) return null;
  const g = new THREE.Group();
  builders[id](g, colorHex || '#d9577a');
  return g;
}
