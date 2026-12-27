/**
 * Mesh builders & buffer helpers
 */

export function createBuffer(gl, data, type = gl.ARRAY_BUFFER, usage = gl.STATIC_DRAW) {
  const buf = gl.createBuffer();
  gl.bindBuffer(type, buf);
  gl.bufferData(type, data, usage);
  return buf;
}

export function createMesh(gl, positions, normals, indices, colors = null) {
  const mesh = {
    position: createBuffer(gl, new Float32Array(positions)),
    normal: createBuffer(gl, new Float32Array(normals)),
    index: createBuffer(gl, new Uint16Array(indices), gl.ELEMENT_ARRAY_BUFFER),
    indexCount: indices.length,
    color: null
  };
  if (colors) {
    mesh.color = createBuffer(gl, new Float32Array(colors));
  }
  return mesh;
}

/** Unit sphere (lat-long) */
export function buildSphere(radius = 1, seg = 12, rings = 10) {
  const pos = [], nor = [], idx = [];
  for (let y = 0; y <= rings; y++) {
    const v = y / rings;
    const phi = v * Math.PI;
    const sy = Math.cos(phi);
    const r = Math.sin(phi);
    for (let x = 0; x <= seg; x++) {
      const u = x / seg;
      const theta = u * Math.PI * 2;
      const px = Math.cos(theta) * r;
      const pz = Math.sin(theta) * r;
      pos.push(px * radius, sy * radius, pz * radius);
      nor.push(px, sy, pz);
    }
  }
  for (let y = 0; y < rings; y++) {
    for (let x = 0; x < seg; x++) {
      const a = y * (seg + 1) + x;
      const b = a + seg + 1;
      idx.push(a, b, a + 1);
      idx.push(b, b + 1, a + 1);
    }
  }
  return { positions: pos, normals: nor, indices: idx };
}

/** Capsule-like limb (cylinder + hemispheres approximated as stretched sphere) */
export function buildBox(sx, sy, sz) {
  const hx = sx/2, hy = sy/2, hz = sz/2;
  const pos = [
    // +Z
    -hx,-hy, hz,  hx,-hy, hz,  hx, hy, hz, -hx, hy, hz,
    // -Z
     hx,-hy,-hz, -hx,-hy,-hz, -hx, hy,-hz,  hx, hy,-hz,
    // +Y
    -hx, hy, hz,  hx, hy, hz,  hx, hy,-hz, -hx, hy,-hz,
    // -Y
    -hx,-hy,-hz,  hx,-hy,-hz,  hx,-hy, hz, -hx,-hy, hz,
    // +X
     hx,-hy, hz,  hx,-hy,-hz,  hx, hy,-hz,  hx, hy, hz,
    // -X
    -hx,-hy,-hz, -hx,-hy, hz, -hx, hy, hz, -hx, hy,-hz
  ];
  const nor = [
    0,0,1, 0,0,1, 0,0,1, 0,0,1,
    0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
    0,1,0, 0,1,0, 0,1,0, 0,1,0,
    0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
    1,0,0, 1,0,0, 1,0,0, 1,0,0,
    -1,0,0, -1,0,0, -1,0,0, -1,0,0
  ];
  const idx = [];
  for (let f = 0; f < 6; f++) {
    const o = f * 4;
    idx.push(o, o+1, o+2, o, o+2, o+3);
  }
  return { positions: pos, normals: nor, indices: idx };
}

/** Simple tree (trunk + cone foliage) */
export function buildTree() {
  const trunk = buildBox(0.35, 1.8, 0.35);
  // shift trunk up
  for (let i = 1; i < trunk.positions.length; i += 3) trunk.positions[i] += 0.9;

  const foliage = buildSphere(1.4, 8, 6);
  for (let i = 0; i < foliage.positions.length; i += 3) {
    foliage.positions[i] *= 1.1;
    foliage.positions[i+1] = foliage.positions[i+1] * 1.3 + 2.4;
    foliage.positions[i+2] *= 1.1;
  }

  // merge
  const pos = trunk.positions.concat(foliage.positions);
  const nor = trunk.normals.concat(foliage.normals);
  const idx = trunk.indices.slice();
  const offset = trunk.positions.length / 3;
  for (const i of foliage.indices) idx.push(i + offset);

  // colors: brown trunk, green leaves
  const colors = [];
  const trunkVerts = trunk.positions.length / 3;
  for (let i = 0; i < trunkVerts; i++) colors.push(0.35, 0.22, 0.12);
  const leafVerts = foliage.positions.length / 3;
  for (let i = 0; i < leafVerts; i++) {
    const g = 0.35 + Math.random() * 0.2;
    colors.push(0.15, g, 0.18);
  }

  return { positions: pos, normals: nor, indices: idx, colors };
}

/** Ground plane patch (for water etc) */
export function buildPlane(size, segs = 1) {
  const pos = [], nor = [], idx = [], colors = [];
  const step = size / segs;
  const half = size / 2;
  for (let z = 0; z <= segs; z++) {
    for (let x = 0; x <= segs; x++) {
      pos.push(-half + x * step, 0, -half + z * step);
      nor.push(0, 1, 0);
      colors.push(0.2, 0.45, 0.7);
    }
  }
  for (let z = 0; z < segs; z++) {
    for (let x = 0; x < segs; x++) {
      const a = z * (segs + 1) + x;
      idx.push(a, a + segs + 1, a + 1);
      idx.push(a + 1, a + segs + 1, a + segs + 2);
    }
  }
  return { positions: pos, normals: nor, indices: idx, colors };
}
