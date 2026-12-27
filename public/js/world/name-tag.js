import * as THREE from 'three';

export function makeNameTag(name, color = '#ffffff') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const x = c.getContext('2d');
  x.font = 'bold 46px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = Math.min(500, x.measureText(name).width + 44);
  x.fillStyle = 'rgba(10,12,22,.65)'; x.beginPath(); x.roundRect?.(256 - w / 2, 12, w, 72, 30); x.fill();
  x.fillStyle = color; x.fillText(name, 256, 50, 470);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  s.scale.set(1.8, 0.34, 1);
  return s;
}
