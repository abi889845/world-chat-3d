/**
 * Stylized character with proportional parts + procedural limb animation
 */

import { buildSphere, buildBox, createMesh } from '../gl/mesh.js';
import { mat4 } from '../gl/math.js';

function hexToRgb(hex) {
  const h = String(hex).replace('#', '');
  return [
    parseInt(h.substring(0, 2), 16) / 255 || 0.3,
    parseInt(h.substring(2, 4), 16) / 255 || 0.7,
    parseInt(h.substring(4, 6), 16) / 255 || 0.3
  ];
}

/** Capsule-like limb along Y axis, centered, length = height */
function buildLimb(radius, height, seg = 8) {
  // cylinder body + rounded ends approximated as scaled sphere sections
  const pos = [], nor = [], idx = [];
  const half = height / 2;
  // simple box stretched (low poly, clear silhouette)
  const hx = radius, hy = half, hz = radius;
  const box = buildBox(hx * 2, hy * 2, hz * 2);
  return box;
}

export class Player {
  constructor(gl, options = {}) {
    this.gl = gl;
    this.id = options.id || null;
    this.name = options.name || 'Traveler';
    this.color = options.color || '#4CAF50';
    this.clothing = options.clothing || 'default';
    this.hat = options.hat || 'none';
    this.accessory = options.accessory || 'none';

    this.x = options.x || 0;
    this.y = options.y || 2;
    this.z = options.z || 0;
    this.rotY = options.rotY || 0;
    this.anim = 'idle';
    this.animTime = 0;
    this.animBlend = 0; // 0 idle .. 1 full move
    this.speed = 0;
    this.isLocal = !!options.isLocal;

    // animation pose state (smooth)
    this.legL = 0;
    this.legR = 0;
    this.armL = 0;
    this.armR = 0;
    this.bob = 0;
    this.lean = 0;

    this.meshes = this._buildMeshes();
  }

  _buildMeshes() {
    const gl = this.gl;
    const bodyCol = hexToRgb(this.color);
    const skin = [0.96, 0.80, 0.68];
    const darkSkin = [0.9, 0.72, 0.58];

    // --- Head (sphere, slightly wider) ---
    const headGeo = buildSphere(0.42, 12, 10);
    const head = createMesh(gl, headGeo.positions, headGeo.normals, headGeo.indices);

    // Eyes (small dark spheres as separate mesh - shared)
    const eyeGeo = buildSphere(0.07, 6, 5);
    const eye = createMesh(gl, eyeGeo.positions, eyeGeo.normals, eyeGeo.indices);

    // --- Torso (egg-shaped body) ---
    const bodyGeo = buildSphere(0.48, 12, 10);
    for (let i = 0; i < bodyGeo.positions.length; i += 3) {
      bodyGeo.positions[i] *= 0.95;     // x
      bodyGeo.positions[i + 1] *= 1.15; // y taller
      bodyGeo.positions[i + 2] *= 0.85; // z flatter
    }
    const body = createMesh(gl, bodyGeo.positions, bodyGeo.normals, bodyGeo.indices);

    // Clothing overlay (slightly larger torso tint)
    const clothGeo = buildSphere(0.50, 10, 8);
    for (let i = 0; i < clothGeo.positions.length; i += 3) {
      clothGeo.positions[i] *= 0.98;
      clothGeo.positions[i + 1] *= 0.95;
      clothGeo.positions[i + 1] -= 0.05;
      clothGeo.positions[i + 2] *= 0.88;
      // cut upper part (only lower torso / shirt)
      if (clothGeo.positions[i + 1] > 0.25) {
        clothGeo.positions[i + 1] = 0.25;
      }
    }
    const cloth = createMesh(gl, clothGeo.positions, clothGeo.normals, clothGeo.indices);

    // Arms & legs (rounded boxes)
    const armGeo = buildBox(0.16, 0.52, 0.16);
    const arm = createMesh(gl, armGeo.positions, armGeo.normals, armGeo.indices);

    const legGeo = buildBox(0.18, 0.58, 0.18);
    const leg = createMesh(gl, legGeo.positions, legGeo.normals, legGeo.indices);

    // Hand / foot bulbs
    const handGeo = buildSphere(0.12, 6, 5);
    const hand = createMesh(gl, handGeo.positions, handGeo.normals, handGeo.indices);
    const footGeo = buildBox(0.2, 0.1, 0.28);
    const foot = createMesh(gl, footGeo.positions, footGeo.normals, footGeo.indices);

    // --- Hats (follow head shape) ---
    let hatMesh = null;
    let hatColor = [0.2, 0.25, 0.35];
    if (this.hat === 'cap') {
      // flattened hemisphere + small brim
      const g = buildSphere(0.48, 10, 8);
      for (let i = 0; i < g.positions.length; i += 3) {
        if (g.positions[i + 1] < 0.05) g.positions[i + 1] = 0.05;
        g.positions[i + 1] *= 0.55;
        g.positions[i] *= 1.05;
        g.positions[i + 2] *= 1.05;
      }
      hatMesh = createMesh(gl, g.positions, g.normals, g.indices);
      hatColor = [0.15, 0.35, 0.65];
    } else if (this.hat === 'beanie') {
      const g = buildSphere(0.46, 10, 8);
      for (let i = 0; i < g.positions.length; i += 3) {
        if (g.positions[i + 1] < -0.05) g.positions[i + 1] = -0.05;
        g.positions[i + 1] *= 0.75;
      }
      hatMesh = createMesh(gl, g.positions, g.normals, g.indices);
      hatColor = [0.55, 0.2, 0.25];
    } else if (this.hat === 'crown') {
      // ring of small boxes approximated as thin wide box + spikes as spheres
      const g = buildBox(0.55, 0.18, 0.55);
      hatMesh = createMesh(gl, g.positions, g.normals, g.indices);
      hatColor = [1.0, 0.82, 0.2];
    }

    // Accessory meshes
    let scarf = null, backpack = null, glasses = null;
    if (this.accessory === 'scarf') {
      const g = buildBox(0.55, 0.12, 0.35);
      scarf = createMesh(gl, g.positions, g.normals, g.indices);
    }
    if (this.accessory === 'backpack') {
      const g = buildBox(0.35, 0.4, 0.2);
      backpack = createMesh(gl, g.positions, g.normals, g.indices);
    }
    if (this.accessory === 'glasses') {
      const g = buildBox(0.38, 0.08, 0.08);
      glasses = createMesh(gl, g.positions, g.normals, g.indices);
    }

    // Clothing color variation
    let clothColor = bodyCol.map(c => Math.min(1, c * 0.85));
    if (this.clothing === 'hoodie') clothColor = [bodyCol[0] * 0.7, bodyCol[1] * 0.7, bodyCol[2] * 0.7];
    if (this.clothing === 'shirt') clothColor = [0.9, 0.9, 0.92];
    if (this.clothing === 'robe') clothColor = [0.45, 0.25, 0.55];

    return {
      head, eye, body, cloth, arm, leg, hand, foot,
      hat: hatMesh, scarf, backpack, glasses,
      bodyColor: bodyCol,
      clothColor,
      skinColor: skin,
      darkSkin,
      hatColor,
      scarfColor: [0.85, 0.2, 0.25],
      packColor: [0.35, 0.28, 0.2],
      glassColor: [0.15, 0.15, 0.18]
    };
  }

  update(dt, input, cameraYaw, terrain) {
    if (!this.isLocal) {
      this._advanceAnim(dt);
      return;
    }

    const moveX = input.moveX;
    const moveZ = input.moveZ;
    const running = !!input.run;

    const len = Math.hypot(moveX, moveZ);
    if (len > 0.05) {
      const sin = Math.sin(cameraYaw);
      const cos = Math.cos(cameraYaw);
      // joystick: x = strafe, y = forward (negative y is up on screen = forward)
      const mx = moveX * cos + moveZ * sin;
      const mz = -moveX * sin + moveZ * cos;

      const speed = running ? 9.5 : 4.8;
      this.x += mx * speed * dt;
      this.z += mz * speed * dt;
      this.rotY = Math.atan2(mx, mz);
      this.anim = running ? 'run' : 'walk';
      this.speed = speed;
      this.animBlend = Math.min(1, this.animBlend + dt * 6);
    } else {
      this.anim = 'idle';
      this.speed = 0;
      this.animBlend = Math.max(0, this.animBlend - dt * 5);
    }

    const h = terrain.getHeight(this.x, this.z);
    this.y = h + 1.05;

    this._advanceAnim(dt);
  }

  _advanceAnim(dt) {
    const isRun = this.anim === 'run';
    const isWalk = this.anim === 'walk';
    const rate = isRun ? 10 : isWalk ? 7 : 1.5;
    this.animTime += dt * rate;

    const t = this.animTime;
    const amp = this.animBlend;

    if (isWalk || isRun) {
      const legA = Math.sin(t) * (isRun ? 0.85 : 0.55) * amp;
      const armA = Math.sin(t) * (isRun ? 0.7 : 0.4) * amp;
      this.legL = legA;
      this.legR = -legA;
      this.armL = -armA;
      this.armR = armA;
      this.bob = Math.abs(Math.sin(t)) * (isRun ? 0.1 : 0.06) * amp;
      this.lean = (isRun ? 0.12 : 0.04) * amp;
    } else {
      // idle breathing
      const breath = Math.sin(t * 0.8) * 0.025;
      this.bob = breath;
      this.lean = 0;
      this.legL *= Math.max(0, 1 - dt * 8);
      this.legR *= Math.max(0, 1 - dt * 8);
      this.armL = Math.sin(t * 0.6) * 0.06;
      this.armR = -Math.sin(t * 0.6 + 0.4) * 0.06;
    }
  }

  setRemoteState(x, y, z, rotY, anim) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.rotY = rotY;
    if (anim && anim !== this.anim) {
      this.anim = anim;
      if (anim === 'idle') this.animBlend = 0;
      else this.animBlend = 1;
    }
  }
}

/** Draw player with limb rotations around joints */
export function drawPlayer(gl, program, uniforms, player, viewProj, lightDir, ambient, fogColor) {
  const m = player.meshes;
  const model = mat4.create();
  const mvp = mat4.create();
  const normalMat = new Float32Array(9);
  const aPos = gl.getAttribLocation(program, 'aPosition');
  const aNor = gl.getAttribLocation(program, 'aNormal');

  function setNormal(modelMat) {
    normalMat[0] = modelMat[0]; normalMat[1] = modelMat[1]; normalMat[2] = modelMat[2];
    normalMat[3] = modelMat[4]; normalMat[4] = modelMat[5]; normalMat[5] = modelMat[6];
    normalMat[6] = modelMat[8]; normalMat[7] = modelMat[9]; normalMat[8] = modelMat[10];
  }

  /**
   * Draw part relative to character root.
   * jointY: pivot height for limb swing (local Y before rotation)
   * rx: rotation around X (swing forward/back)
   */
  function drawPart(mesh, color, tx, ty, tz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, jointY = 0) {
    mat4.identity(model);
    // root: position + facing + bob + lean
    mat4.translate(model, model, [player.x, player.y + player.bob, player.z]);
    mat4.rotateY(model, model, player.rotY);
    // slight forward lean when running
    if (player.lean) {
      // rotate around X in local space
      const s = Math.sin(player.lean), c = Math.cos(player.lean);
      // manual rotateX on upper 3x3
      const m0 = model[0], m1 = model[1], m2 = model[2];
      const m4 = model[4], m5 = model[5], m6 = model[6];
      const m8 = model[8], m9 = model[9], m10 = model[10];
      // skip complex lean matrix - apply as extra translate for simplicity
      mat4.translate(model, model, [0, 0, player.lean * 0.15]);
    }
    // move to joint attachment
    mat4.translate(model, model, [tx, ty + jointY, tz]);
    // limb swing around local X
    if (rx) {
      const s = Math.sin(rx), c = Math.cos(rx);
      const tmp = mat4.create();
      tmp[0] = 1; tmp[5] = c; tmp[6] = s; tmp[9] = -s; tmp[10] = c; tmp[15] = 1;
      mat4.multiply(model, model, tmp);
    }
    if (ry) mat4.rotateY(model, model, ry);
    // offset from joint center to mesh center
    if (jointY) mat4.translate(model, model, [0, -jointY, 0]);
    mat4.scale(model, model, [sx, sy, sz]);

    mat4.multiply(mvp, viewProj, model);
    setNormal(model);

    gl.uniformMatrix4fv(uniforms.uMVP, false, mvp);
    gl.uniformMatrix4fv(uniforms.uModel, false, model);
    gl.uniformMatrix3fv(uniforms.uNormalMat, false, normalMat);
    gl.uniform3fv(uniforms.uColor, color);
    gl.uniform3fv(uniforms.uLightDir, lightDir);
    gl.uniform3fv(uniforms.uAmbient, ambient);
    gl.uniform3fv(uniforms.uFogColor, fogColor);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.position);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normal);
    gl.enableVertexAttribArray(aNor);
    gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.index);
    gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
  }

  const skin = m.skinColor;
  const bodyC = m.bodyColor;
  const clothC = m.clothColor;

  // Body (torso)
  drawPart(m.body, bodyC, 0, 0.35, 0);
  // Clothing lower torso
  drawPart(m.cloth, clothC, 0, 0.2, 0);

  // Head
  drawPart(m.head, skin, 0, 1.05, 0);
  // Eyes
  drawPart(m.eye, [0.12, 0.1, 0.1], -0.14, 1.1, 0.32, 0, 0, 0, 1, 1, 1);
  drawPart(m.eye, [0.12, 0.1, 0.1],  0.14, 1.1, 0.32, 0, 0, 0, 1, 1, 1);

  // Hat on head
  if (m.hat) {
    const hatY = player.hat === 'crown' ? 1.38 : 1.35;
    drawPart(m.hat, m.hatColor, 0, hatY, 0);
  }

  // Glasses
  if (m.glasses) {
    drawPart(m.glasses, m.glassColor, 0, 1.12, 0.38);
  }

  // Scarf around neck
  if (m.scarf) {
    drawPart(m.scarf, m.scarfColor, 0, 0.72, 0.05);
  }

  // Backpack
  if (m.backpack) {
    drawPart(m.backpack, m.packColor, 0, 0.4, -0.35);
  }

  // Left arm (joint at shoulder)
  drawPart(m.arm, skin, -0.48, 0.45, 0, player.armL, 0, 0, 1, 1, 1, 0.22);
  drawPart(m.hand, skin, -0.48, 0.45 - 0.32, 0.05 + Math.sin(player.armL) * 0.15, 0, 0, 0, 1, 1, 1);

  // Right arm
  drawPart(m.arm, skin, 0.48, 0.45, 0, player.armR, 0, 0, 1, 1, 1, 0.22);
  drawPart(m.hand, skin, 0.48, 0.45 - 0.32, 0.05 + Math.sin(player.armR) * 0.15, 0, 0, 0, 1, 1, 1);

  // Left leg (joint at hip)
  drawPart(m.leg, skin, -0.2, -0.15, 0, player.legL, 0, 0, 1, 1, 1, 0.25);
  drawPart(m.foot, m.darkSkin, -0.2, -0.15 - 0.38, 0.06 + Math.sin(player.legL) * 0.12);

  // Right leg
  drawPart(m.leg, skin, 0.2, -0.15, 0, player.legR, 0, 0, 1, 1, 1, 0.25);
  drawPart(m.foot, m.darkSkin, 0.2, -0.15 - 0.38, 0.06 + Math.sin(player.legR) * 0.12);
}
