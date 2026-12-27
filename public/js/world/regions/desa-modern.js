/** Wilayah 2 — Desa Modern. Jalan utama timur–barat, jalan kecil utara–selatan. */
export function build(kit, quality) {
  // tanah, jalan, trotoar
  kit.cyl(45, 45, 0.06, '#5f9a52', 0, 0.0, 0, { shadow: false }, 48);
  kit.box(88, 0.06, 6, '#4a4f58', 0, 0.05, 0, { shadow: false });
  kit.box(5, 0.06, 82, '#4a4f58', 0, 0.055, 0, { shadow: false });
  for (const s of [-1, 1]) {
    kit.box(88, 0.08, 1.6, '#c9c4b8', 0, 0.06, s * 3.8, { shadow: false });
    kit.box(1.6, 0.085, 82, '#c9c4b8', s * 3.3, 0.06, 0, { shadow: false });
  }
  for (let x = -40; x <= 40; x += 5) if (Math.abs(x) > 4) kit.box(2, 0.02, 0.18, '#f2f2f2', x, 0.09, 0, { shadow: false });

  // rumah modern (menghadap jalan utama)
  const house = (x, z, face, wall, accent) => {
    const f = face; // +1 pintu ke arah +Z, -1 ke -Z
    kit.box(7.6, 3.1, 6, wall, x, 1.55, z);
    kit.box(8.1, 0.25, 6.5, '#3b4048', x, 3.22, z);
    kit.box(4, 2.2, 4.4, accent, x - 1.6, 4.4, z - f * 0.5);
    kit.box(4.4, 0.2, 4.8, '#3b4048', x - 1.6, 5.6, z - f * 0.5);
    for (const k of [0, 1]) kit.box(1.5, 0.08, 2.2, '#1f3a6b', x + 1.1 + k * 1.7, 3.55, z, { rx: f * 0.25 });
    kit.box(3.2, 1.8, 0.08, '#9fd4ee', x + 1.6, 1.55, z + f * 3.02, { glow: 1 });
    for (const k of [0.55, 1.6, 2.65]) kit.box(0.07, 1.85, 0.1, '#2b303a', x + k, 1.55, z + f * 3.04);
    kit.box(1.3, 2.3, 0.1, '#8a5a34', x - 1.8, 1.15, z + f * 3.02);
    kit.box(2.6, 0.12, 1.2, '#3b4048', x - 1.8, 2.55, z + f * 3.5);
    kit.box(2.4, 1.2, 0.08, '#9fd4ee', x - 1.6, 4.45, z + f * 1.73, { glow: 1 });
    kit.box(1.5, 0.05, 3.2, '#c9c4b8', x - 1.8, 0.07, z + f * 4.4, { shadow: false });
    kit.box(2.4, 0.5, 0.5, '#2f7d3d', x + 2.4, 0.3, z + f * 4);
    kit.solidBox(x, z, 7.8, 6.2, 5.5);
  };
  house(-16, -11, 1, '#f1efe9', '#c58a55');
  house(-28, -11, 1, '#dfe7ea', '#4d6a80');
  house(16, -11, 1, '#efe6da', '#7d8b6a');
  house(28, -11, 1, '#f4f1ea', '#b5654a');
  house(-28, 11, -1, '#e7e2d8', '#6a5a7a');
  house(-16, 11, -1, '#f1efe9', '#3f7d74');

  // balai warga
  kit.box(14, 4.4, 8, '#e9e4da', 16, 2.2, -28);
  kit.box(15, 0.35, 9, '#2f7fd0', 16, 4.55, -28);
  for (let k = -5; k <= 5; k += 2.5) kit.box(1.6, 2.4, 0.08, '#9fd4ee', 16 + k, 1.7, -23.95, { glow: 1 });
  kit.sign(['BALAI WARGA'], 6, 1, 16, 3.6, -23.9);
  kit.solidBox(16, -28, 14, 8, 5);

  // kafe + teras
  kit.box(8, 3.4, 5, '#8a5a34', -18, 1.7, -28);
  kit.box(9, 0.25, 6, '#2b303a', -18, 3.5, -28);
  kit.box(5, 1.6, 0.08, '#ffe3a6', -18, 1.6, -25.45, { glow: 1 });
  kit.sign(['KAFE SENJA'], 4.4, 0.8, -18, 3, -25.4, 0, { bg: '#5a2f20', fg: '#ffe3a6' });
  kit.solidBox(-18, -28, 8, 5, 4);
  for (const [i, x] of [-23, -18, -13].entries()) {
    kit.cyl(0.65, 0.65, 0.08, '#f2f2f2', x, 0.8, -20.5);
    kit.cyl(0.06, 0.06, 2.3, '#555a63', x, 1.15, -20.5);
    kit.cyl(0.02, 1.5, 0.6, ['#d9574a', '#f0b83d', '#3f9d8f'][i], x, 2.45, -20.5);
    for (const k of [-1, 1]) kit.cyl(0.28, 0.28, 0.45, '#a5713f', x + k * 1.05, 0.25, -20.5);
    kit.solid(x, -20.5, 0.7);
  }

  // taman dengan gazebo (tempat berkumpul)
  kit.cyl(13, 13, 0.06, '#74b35f', 19, 0.045, 22, { shadow: false }, 36);
  kit.cyl(4, 4, 0.3, '#b8a98f', 19, 0.15, 22, { shadow: false }, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39, x = 19 + Math.cos(a) * 3.6, z = 22 + Math.sin(a) * 3.6;
    kit.cyl(0.11, 0.11, 2.9, '#f4f1ea', x, 1.6, z);
    kit.solid(x, z, 0.18);
  }
  kit.cyl(0.2, 4.6, 1.5, '#b5654a', 19, 3.75, 22, {}, 8);
  kit.bench(19, 14, 0); kit.bench(19, 30, Math.PI); kit.bench(11, 22, Math.PI / 2); kit.bench(27, 22, -Math.PI / 2);
  for (const [x, z] of [[27, 8], [28, 13], [28, 31], [10, 31]]) {
    kit.cyl(1.4, 1.5, 0.3, '#7a5a40', x, 0.15, z);
    for (let k = 0; k < 7; k++) kit.ball(0.25, ['#e8577a', '#ffd24a', '#b57ae8'][k % 3], x + Math.cos(k) * 0.9, 0.45, z + Math.sin(k) * 0.9);
    kit.solid(x, z, 1.4);
  }

  // plaza portal + papan nama
  kit.cyl(6.5, 6.5, 0.07, '#d8d2c4', 12, 0.07, 12, { shadow: false }, 32);
  kit.cyl(0.1, 0.1, 2.4, '#2b303a', 37, 1.2, 4.8);
  kit.sign(['DESA MODERN'], 4, 0.9, 37, 2.6, 4.8, Math.PI / 2, { bg: '#2f7fd0' });
  kit.solid(37, 4.8, 0.3, 1);

  for (let x = -36; x <= 36; x += 12) if (Math.abs(x) > 5) { kit.lamp(x, -5); kit.lamp(x + 4, 5); }
  for (const z of [-34, -20, 20, 34]) { kit.lamp(-4.6, z); }
  const trees = [[-37, -5.8], [-22, -18], [-9, -18], [8, -18], [24, -20], [37, -14], [-37, 16], [-30, 24], [-20, 26], [-10, 22], [-9, 34], [-26, 34], [36, 14], [35, 28], [8, 38], [-6.5, -36], [30, -30], [-32, -24]];
  trees.slice(0, quality === 'low' ? 12 : trees.length).forEach(([x, z], i) => kit.tree(x, z, 0.85 + (i % 3) * 0.15));
}
