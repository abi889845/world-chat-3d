/** Wilayah 3 — Kota. Dua jalan raya bersilang membagi empat blok. */
export function build(kit, quality) {
  kit.cyl(55, 55, 0.06, '#8d9096', 0, 0.0, 0, { shadow: false }, 56);
  // jalan raya + trotoar
  kit.box(10, 0.06, 108, '#363a42', 0, 0.05, 0, { shadow: false });
  kit.box(108, 0.06, 10, '#363a42', 0, 0.055, 0, { shadow: false });
  for (const s of [-1, 1]) {
    for (const half of [-1, 1]) {
      kit.box(3, 0.1, 46, '#bdbcb6', s * 6.5, 0.07, half * 31, { shadow: false });
      kit.box(46, 0.1, 3, '#bdbcb6', half * 31, 0.075, s * 6.5, { shadow: false });
    }
  }
  for (let d = -50; d <= 50; d += 5) if (Math.abs(d) > 9) {
    kit.box(0.22, 0.02, 2.4, '#f5d64a', 0, 0.09, d, { shadow: false });
    kit.box(2.4, 0.02, 0.22, '#f5d64a', d, 0.092, 0, { shadow: false });
  }
  for (let k = -4; k <= 4; k += 1.6) for (const s of [-1, 1]) {
    kit.box(0.7, 0.02, 2.4, '#f2f2f2', k, 0.095, s * 6.5, { shadow: false });
    kit.box(2.4, 0.02, 0.7, '#f2f2f2', s * 6.5, 0.097, k, { shadow: false });
  }

  const tower = (x, z, w, d, floors, wall) => {
    const h = floors * 2.6 + 1;
    kit.box(w, h, d, wall, x, h / 2, z);
    kit.box(w + 0.5, 0.4, d + 0.5, '#2b303a', x, h + 0.2, z);
    kit.box(w * 0.4, 1.2, d * 0.4, '#555a63', x, h + 1, z);
    for (let f = 0; f < floors; f++) {
      const y = 2.2 + f * 2.6, lit = f % 3 === 1 ? '#ffe9a8' : '#8fc6e8';
      for (let k = -w / 2 + 1.2; k < w / 2 - 0.6; k += 2) for (const s of [-1, 1]) kit.box(1.2, 1.4, 0.08, lit, x + k, y, z + s * (d / 2 + 0.03), { glow: 1, shadow: false });
      for (let k = -d / 2 + 1.2; k < d / 2 - 0.6; k += 2) for (const s of [-1, 1]) kit.box(0.08, 1.4, 1.2, lit, x + s * (w / 2 + 0.03), y, z + k, { glow: 1, shadow: false });
    }
    kit.solidBox(x, z, w, d, h + 1);
  };

  // blok timur laut: gedung bertingkat
  tower(15, -16, 9, 9, 8, '#4f6f8f');
  tower(29, -16, 10, 9, 6, '#d8d5cd');
  tower(16, -32, 11, 10, 11, '#6b7785');
  tower(32, -32, 9, 10, 7, '#a86f55');
  // tepi luar
  tower(43, -15, 8, 8, 4, '#e0c9a0');
  tower(-43, -15, 8, 8, 5, '#7b8f86');

  // blok barat laut: pertokoan
  const shop = (x, z, name, color) => {
    kit.box(8, 4.2, 6, '#e8e3d8', x, 2.1, z);
    kit.box(8.4, 0.5, 6.4, color, x, 4.4, z);
    kit.box(8.2, 0.18, 1.5, color, x, 2.9, z + 3.6, { rx: 0.2 });
    kit.box(5, 2, 0.08, '#aee0f5', x - 0.9, 1.25, z + 3.03, { glow: 1 });
    kit.box(1.4, 2.3, 0.08, '#4a3426', x + 2.8, 1.15, z + 3.03);
    kit.sign([name], 5, 0.85, x, 3.6, z + 3.06, 0, { bg: color });
    kit.solidBox(x, z, 8, 6, 4.6);
  };
  shop(-14, -12, 'TOKO ROTI', '#c4574a');
  shop(-24, -12, 'TOKO BUKU', '#3a6ea5');
  shop(-34, -12, 'BUTIK', '#8a4f9e');
  shop(-14, -28, 'MINIMARKET', '#2f8f5b');
  shop(-24, -28, 'APOTEK', '#2a9d9a');
  shop(-34, -28, 'WARUNG KOPI', '#8a5a34');
  tower(-14, -42, 9, 8, 5, '#8c8f9c');
  tower(-27, -40, 10, 8, 3, '#c9b9a0');

  // blok barat daya: taman kota
  kit.box(34, 0.08, 32, '#5f9a52', -26, 0.07, 26, { shadow: false });
  kit.box(34, 0.02, 2.4, '#d8d2c4', -26, 0.13, 26, { shadow: false });
  kit.box(2.4, 0.02, 32, '#d8d2c4', -26, 0.135, 26, { shadow: false });
  kit.cyl(4, 4.2, 0.6, '#bdbcb6', -26, 0.3, 26, {}, 24);
  kit.cyl(3.5, 3.5, 0.06, '#4aa8d8', -26, 0.62, 26, { glow: 1 }, 24);
  kit.cyl(0.35, 0.45, 2, '#bdbcb6', -26, 1.4, 26);
  kit.ball(0.6, '#bfe8ff', -26, 2.6, 26, { glow: 1 });
  kit.solid(-26, 26, 4.2);
  kit.bench(-26, 18.5, 0); kit.bench(-26, 33.5, Math.PI); kit.bench(-33.5, 26, Math.PI / 2); kit.bench(-18.5, 26, -Math.PI / 2);
  const park = [[-39, 14], [-33, 17], [-19, 14], [-13, 19], [-39, 38], [-32, 35], [-18, 37], [-12, 33], [-40, 22], [-13, 40]];
  park.slice(0, quality === 'low' ? 6 : park.length).forEach(([x, z], i) => kit.tree(x, z, 0.9 + (i % 3) * 0.2));

  // blok tenggara: alun-alun portal + Balai Kota + halte
  kit.box(20, 0.09, 20, '#d8d2c4', 19, 0.08, 19, { shadow: false });
  kit.box(18, 6, 9, '#efe9dc', 24, 3, 37);
  kit.box(19, 0.6, 10, '#b5654a', 24, 6.3, 37);
  for (let k = -7.5; k <= 7.5; k += 3) {
    kit.cyl(0.35, 0.4, 4.4, '#ffffff', 24 + k, 2.2, 31.6);
    kit.solid(24 + k, 31.6, 0.45, 4);
  }
  kit.box(18, 0.5, 2.2, '#efe9dc', 24, 4.65, 31.8);
  kit.sign(['BALAI KOTA'], 7, 1, 24, 5.4, 32.35, Math.PI);
  kit.solidBox(24, 37, 18, 9, 7);
  for (const [x, z] of [[10, 27], [30, 10]]) { kit.bench(x, z, x < 20 ? Math.PI / 2 : 0); }
  // halte
  for (const k of [-2.4, 2.4]) kit.cyl(0.08, 0.08, 2.6, '#2b303a', 10 + k, 1.3, 40);
  kit.box(5.6, 0.15, 2, '#d9662b', 10, 2.65, 40.4);
  kit.sign(['HALTE KOTA'], 3.6, 0.6, 10, 3, 39.4, Math.PI, { bg: '#d9662b' });
  kit.bench(10, 40.6, Math.PI);

  // mobil parkir (hiasan)
  [[-3.4, -20, '#d9453d'], [3.4, -38, '#3d6ef5'], [-3.4, 22, '#f2c230'], [3.4, 40, '#e8e8e8'], [-20, 3.4, '#2f9d6b'], [36, -3.4, '#555a63']].forEach(([x, z, c], i) => {
    const along = i < 4; // sejajar sumbu Z
    const w = along ? 1.8 : 3.6, d = along ? 3.6 : 1.8;
    kit.box(w, 0.7, d, c, x, 0.65, z);
    kit.box(w * (along ? 0.9 : 0.55), 0.6, d * (along ? 0.55 : 0.9), '#aed4ea', x, 1.28, z);
    for (const a of [-1, 1]) for (const b of [-1, 1]) kit.cyl(0.34, 0.34, 0.22, '#15171b', x + (along ? a * 0.9 : a * 1.15), 0.34, z + (along ? b * 1.15 : b * 0.9), along ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 });
    kit.solidBox(x, z, w, d, 1.6);
  });

  for (let d = 12; d <= 48; d += 12) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    kit.lamp(s * 7.4, t * d, 4.6);
    kit.lamp(t * (d + 4), s * 7.4, 4.6);
  }
}
