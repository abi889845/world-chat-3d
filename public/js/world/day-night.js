// Siklus 20 menit dari jam UTC, jadi semua pemain melihat waktu yang sama tanpa pesan server.
import * as THREE from 'three';
const CYCLE = 20 * 60 * 1000;
// [fase, langit, warna matahari, kekuatan matahari, ambient]
const KEYS = [
  [0.00, '#f2b48a', '#ffc58a', 0.6, 0.45], // pagi
  [0.10, '#87b8e0', '#fff2dd', 1.05, 0.55], // siang
  [0.50, '#87b8e0', '#fff2dd', 1.05, 0.55],
  [0.60, '#e8a060', '#ffb060', 0.75, 0.48], // sore
  [0.68, '#6a4a78', '#ff7a60', 0.4, 0.38],  // senja
  [0.76, '#0d1630', '#8aa8ff', 0.25, 0.28], // malam
  [0.92, '#0d1630', '#8aa8ff', 0.25, 0.28],
  [1.00, '#f2b48a', '#ffc58a', 0.6, 0.45]
].map(([t, sky, sun, i, a]) => ({ t, sky: new THREE.Color(sky), sun: new THREE.Color(sun), i, a }));

let offset = 0; // selisih jam server, diisi saat bergabung
export function setWorldTime(serverNow) { offset = serverNow ? serverNow - Date.now() : 0; }

export function createDayNight({ scene, sun }) {
  const amb = scene.children.find((o) => o.isAmbientLight);
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  const sky = new THREE.Color();
  return (now = Date.now() + offset) => {
    const p = (now % CYCLE) / CYCLE;
    const n = KEYS.findIndex((k) => k.t > p), a = KEYS[n - 1], b = KEYS[n];
    const f = (p - a.t) / (b.t - a.t), mix = (x, y) => x + (y - x) * f;
    sky.lerpColors(a.sky, b.sky, f);
    if (scene.background?.isColor) scene.background.copy(sky);
    scene.fog?.color.copy(sky);
    sun.color.lerpColors(a.sun, b.sun, f);
    sun.intensity = mix(a.i, b.i);
    if (amb) amb.intensity = mix(a.a, b.a);
    if (hemi) hemi.intensity = mix(a.a, b.a) * 0.8;
  };
}
