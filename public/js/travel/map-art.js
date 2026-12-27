/** Gambar peta dari data wilayah asli (dipakai papan 3D dan tampilan perbesar). Utara di atas. */
import { REGIONS, ROADS } from '../world/regions/region-data.js';

export const BOARD_SPOT = { x: 23, z: -9 };
const BOUNDS = { x0: -205, x1: 95, z0: -375, z1: 25 };

export function compass(from, to) {
  const a = (Math.atan2(to.x - from.x, -(to.z - from.z)) * 180) / Math.PI;
  return ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'][((Math.round(a / 45) % 8) + 8) % 8];
}

export function drawMap(isUnlockedFn) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1280;
  const g = c.getContext('2d');
  const text = (t, x, y, size, color = '#2b2116', align = 'center', max = 960) => {
    g.font = `bold ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
    g.fillStyle = color; g.fillText(t, x, y, max);
  };
  g.fillStyle = '#f3e7c6'; g.fillRect(0, 0, 1024, 1280);
  g.fillStyle = '#3a2a18'; g.fillRect(0, 0, 1024, 120);
  text('PETA DUNIA', 512, 62, 72, '#ffe08a');

  const area = { x: 40, y: 140, w: 944, h: 860 };
  g.fillStyle = '#cfe0a8'; g.fillRect(area.x, area.y, area.w, area.h);
  const k = Math.min(area.w / (BOUNDS.x1 - BOUNDS.x0), area.h / (BOUNDS.z1 - BOUNDS.z0));
  const ox = area.x + (area.w - (BOUNDS.x1 - BOUNDS.x0) * k) / 2;
  const P = (x, z) => [ox + (x - BOUNDS.x0) * k, area.y + (z - BOUNDS.z0) * k];

  g.lineCap = g.lineJoin = 'round';
  for (const [width, color, dash] of [[22, '#7a6a50', []], [10, '#f7f0da', [18, 16]]]) {
    g.lineWidth = width; g.strokeStyle = color; g.setLineDash(dash);
    for (const road of ROADS) {
      g.beginPath();
      road.points.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](...P(x, z)));
      g.stroke();
    }
  }
  g.setLineDash([]);

  for (const r of REGIONS) {
    const [x, y] = P(r.x, r.z);
    g.beginPath(); g.arc(x, y, r.radius * k, 0, Math.PI * 2);
    g.fillStyle = r.color; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke();
    text(r.icon, x, y - 4, 56, '#fff');
    const locked = isUnlockedFn && !isUnlockedFn(r.id);
    const ly = y + r.radius * k + (r.id === 'desa1' ? 78 : 30); // Desa 1: beri ruang "Anda di sini"
    const label = (locked ? '🔒 ' : '') + r.title;
    g.font = 'bold 34px system-ui, sans-serif';
    const w = g.measureText(label).width + 24;
    const lx = Math.max(area.x + w / 2, Math.min(area.x + area.w - w / 2, x));
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(lx - w / 2, ly - 24, w, 48);
    text(label, lx, ly, 34, r.color);
  }

  const [hx, hy] = P(BOARD_SPOT.x, BOARD_SPOT.z);
  g.beginPath(); g.arc(hx, hy, 16, 0, Math.PI * 2); g.fillStyle = '#d7263d'; g.fill();
  g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
  text('◀ Anda di sini', hx + 24, hy, 32, '#b01830', 'left');
  text('▲', 940, 190, 44); text('U', 940, 235, 40);

  text('Arah dari Desa 1', 512, 1038, 40);
  REGIONS.filter((r) => r.id !== 'desa1').forEach((r, i) => {
    const home = REGIONS[0], dist = Math.round(Math.hypot(r.x - home.x, r.z - home.z) / 10) * 10;
    text(`${r.icon} ${r.name}: ke ${compass(home, r)} ± ${dist} m`, 512, 1100 + i * 60, 40, r.color);
  });
  text('Jalan kaki dulu untuk membuka portal 🌀', 512, 1232, 34);
  return c;
}
