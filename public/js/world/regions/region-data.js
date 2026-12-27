/**
 * Daftar wilayah & jalan. Peta papan, portal, dan perataan tanah semuanya membaca file ini.
 * Sumbu: utara = -Z, timur = +X.
 * Wilayah baru: tambah entri (dengan `flat` dan `load`), buat modulnya, lalu tambah jalan.
 */
export const REGIONS = [
  {
    id: 'desa1', name: 'Desa Awal', title: 'Desa 1 — Desa Awal', icon: '🏡', color: '#2e9e4f',
    x: 12, z: -58, radius: 36,
    portal: { x: 5, z: 4 }, spawn: { x: 8, z: 5.5 }
    // tanpa `load`: wilayah asli dibangun oleh village.js dan tidak diubah
  },
  {
    id: 'desa2', name: 'Desa Modern', title: 'Desa 2 — Desa Modern', icon: '🏘', color: '#2f7fd0',
    x: -135, z: -95, radius: 45, flat: 46,
    portal: { x: -123, z: -83 }, spawn: { x: -123, z: -87 },
    load: () => import('./desa-modern.js')
  },
  {
    id: 'kota', name: 'Kota', title: 'Kota 3 — Kota', icon: '🏙', color: '#d9662b',
    x: 12, z: -300, radius: 55, flat: 58,
    portal: { x: 25, z: -287 }, spawn: { x: 21, z: -287 },
    load: () => import('./kota.js')
  }
];

export const ROADS = [
  { id: 'desa1-simpang', points: [[12, -82], [12, -95]] },
  { id: 'simpang-desa2', points: [[12, -95], [-92, -95]] },
  { id: 'simpang-kota', points: [[12, -95], [12, -248]] },
  { id: 'desa2-kota', points: [[-135, -136], [-135, -150], [-52, -180], [-60, -300], [-40, -300]] }
];

/** jarak titik ke jalan terdekat */
export function roadDistance(x, z) {
  let best = Infinity;
  for (const { points } of ROADS) {
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i];
      const vx = bx - ax, vz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
      best = Math.min(best, Math.hypot(x - ax - vx * t, z - az - vz * t));
    }
  }
  return best;
}
