/** Alat bangun wilayah: geometri statis digabung per warna agar ringan di HP. */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function textPlane(lines, w, h, { bg = '#1d2b3a', fg = '#ffffff' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round((512 * h) / w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const size = Math.min(c.height / (lines.length + 0.5), 80);
  g.font = `bold ${size}px system-ui, sans-serif`;
  lines.forEach((t, i) => g.fillText(t, c.width / 2, (c.height * (i + 0.5)) / lines.length, c.width - 24));
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
}

export class Kit {
  /** y0 = tinggi tanah rata wilayah; posisi bangun relatif ke (cx, cz) */
  constructor(cx, y0, cz) {
    this.group = new T.Group();
    this.group.position.set(cx, y0, cz);
    this.cx = cx; this.cz = cz; this.y0 = y0;
    this.bins = new Map();
    this.colliders = [];
  }

  add(geo, color, x, y, z, { ry = 0, rx = 0, rz = 0, glow = 0, shadow = true } = {}) {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m);
    const key = `${color}|${glow}|${shadow ? 1 : 0}`;
    if (!this.bins.has(key)) this.bins.set(key, []);
    this.bins.get(key).push(g);
    geo.dispose();
  }

  box(w, h, d, color, x, y, z, o) { this.add(new T.BoxGeometry(w, h, d), color, x, y, z, o); }
  cyl(rt, rb, h, color, x, y, z, o, seg = 10) { this.add(new T.CylinderGeometry(rt, rb, h, seg), color, x, y, z, o); }
  ball(r, color, x, y, z, o) { this.add(new T.IcosahedronGeometry(r, 1), color, x, y, z, o); }

  /** tabrakan kotak / lingkaran, koordinat relatif wilayah; h dipakai kamera */
  solidBox(x, z, w, d, h = 5) { this.colliders.push({ x: this.cx + x, z: this.cz + z, hw: w / 2, hd: d / 2, h }); }
  solid(x, z, r, h = 1) { this.colliders.push({ x: this.cx + x, z: this.cz + z, r, h }); }

  sign(lines, w, h, x, y, z, ry = 0, style) {
    const p = textPlane(lines, w, h, style);
    p.position.set(x, y, z); p.rotation.y = ry;
    this.group.add(p);
  }

  tree(x, z, s = 1) {
    this.cyl(0.16 * s, 0.22 * s, 1.8 * s, '#6b4a2c', x, 0.9 * s, z);
    this.ball(1.15 * s, '#3f8a45', x, 2.5 * s, z);
    this.ball(0.75 * s, '#4f9d52', x + 0.5 * s, 3.1 * s, z + 0.2 * s);
    this.solid(x, z, 0.35 * s, 2);
  }

  bench(x, z, ry = 0) {
    const c = Math.cos(ry), s = Math.sin(ry);
    this.box(1.8, 0.1, 0.55, '#a5713f', x, 0.5, z, { ry });
    this.box(1.8, 0.5, 0.08, '#a5713f', x - 0.27 * s, 0.85, z - 0.27 * c, { ry });
    for (const k of [-0.75, 0.75]) this.box(0.1, 0.48, 0.45, '#333a44', x + k * c, 0.25, z - k * s, { ry });
    this.solid(x, z, 0.7);
  }

  lamp(x, z, h = 3.6) {
    this.cyl(0.07, 0.11, h, '#2b303a', x, h / 2, z);
    this.box(0.55, 0.16, 0.55, '#2b303a', x, h + 0.08, z);
    this.box(0.42, 0.08, 0.42, '#fff1bd', x, h - 0.04, z, { glow: 1, shadow: false });
    this.solid(x, z, 0.2, 1);
  }

  finish() {
    for (const [key, list] of this.bins) {
      const [color, glow, shadow] = key.split('|');
      const geo = mergeGeometries(list);
      list.forEach((g) => g.dispose());
      const mat = new T.MeshStandardMaterial({ color, roughness: 0.82, emissive: Number(glow) ? color : '#000000', emissiveIntensity: 0.7 });
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = shadow === '1';
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    this.bins.clear();
    return this;
  }
}

export function disposeGroup(group) {
  group.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); }
  });
  group.removeFromParent();
}
