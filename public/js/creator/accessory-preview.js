// Thumbnail dirender dari model aksesori asli; klik = pilih di <select> lama (preview karakter ikut berubah).
import * as THREE from 'three';
import { createAccessory } from './accessory-factory.js';
let renderer;
const cache = new Map();
export function thumb(id) {
  if (cache.has(id)) return cache.get(id);
  const obj = createAccessory(id, null);
  if (!obj) return '';
  if (!renderer) { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(96, 96); }
  const scene = new THREE.Scene(), box = new THREE.Box3().setFromObject(obj);
  const s = box.getBoundingSphere(new THREE.Sphere());
  const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  cam.position.copy(s.center).add(new THREE.Vector3(0.35, 0.3, 1).normalize().multiplyScalar(s.radius * 4.1));
  cam.lookAt(s.center);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(1, 2, 3);
  scene.add(obj, sun, new THREE.AmbientLight(0xffffff, 1.2));
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL();
  obj.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
  cache.set(id, url);
  return url;
}
for (const slot of ['head', 'face', 'body', 'back']) {
  const sel = document.getElementById('cfg-acc-' + slot);
  if (!sel) continue;
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;margin:6px 0';
  sel.after(grid);
  let last = '';
  const draw = () => {
    if (!sel.offsetParent && !grid.offsetParent) return;
    const key = sel.value + [...sel.options].map((o) => o.text + o.disabled).join();
    if (key === last) return;
    last = key;
    grid.textContent = '';
    for (const o of sel.options) {
      const b = document.createElement('button');
      const locked = o.disabled || o.text.includes('🔒');
      b.type = 'button'; b.disabled = o.disabled;
      b.style.cssText = `padding:4px;border-radius:10px;font-size:11px;background:#e9eef8;color:#14203a;border:3px solid ${o.value === sel.value ? '#3d7bff' : 'transparent'};opacity:${locked ? 0.55 : 1}`;
      const url = o.value === 'none' ? '' : thumb(o.value);
      if (url) { const i = new Image(); i.src = url; i.alt = o.text; i.style.cssText = 'width:100%;aspect-ratio:1;object-fit:contain'; b.append(i); }
      b.append(document.createElement('br'), o.text);
      b.onclick = () => { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); draw(); };
      grid.append(b);
    }
  };
  setInterval(draw, 500);
}
