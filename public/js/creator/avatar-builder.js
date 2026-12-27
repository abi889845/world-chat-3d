/**
 * Soft-block "toy figure" avatar (procedural, no external GLB)
 * - Rounded-box body, round head, big glossy eyes, mitten hands, chunky boots
 * - Same public API + joint/socket names as before, so animation / creator / accessories keep working
 * - Feet sit exactly on y = 0 (root origin = ground contact)
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createAccessory } from './accessory-factory.js';

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function makeMat(color, role, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.6,
    metalness: opts.metalness ?? 0.02,
    side: opts.side ?? THREE.FrontSide,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1
  });
  m.userData.role = role || null;
  return m;
}

function shade(color, l) {
  return new THREE.Color(color).offsetHSL(0, 0, l);
}

function put(mesh, parent, x = 0, y = 0, z = 0, name) {
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function rbox(w, h, d, r, mat) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), mat);
}

function ball(r, mat, sx = 1, sy = 1, sz = 1, seg = 16) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg - 4)), mat);
  m.scale.set(sx, sy, sz);
  return m;
}

/* ------------------------------------------------------------------ */
/* head geometry constants                                             */
/* ------------------------------------------------------------------ */
const HEAD_R = 0.2;
const HEAD_SY = 0.96;
const HEAD_SZ = 0.98;

/** point on the head surface (head-local) for given x,y, pushed out by `out` */
function facePoint(x, y, out = 0) {
  const inner = HEAD_R * HEAD_R - x * x - (y / HEAD_SY) * (y / HEAD_SY);
  const z = Math.sqrt(Math.max(inner, 0.0004)) * HEAD_SZ;
  return new THREE.Vector3(x, y, z + out);
}

/* ------------------------------------------------------------------ */
/* main builder                                                        */
/* ------------------------------------------------------------------ */

export function buildAvatar(cfg = {}) {
  const skin = cfg.skin || '#e8b896';
  const cloth = cfg.clothingColor || cfg.color || '#4CAF50';
  const pantsC = cfg.pantsColor || '#2c3e50';
  const shoeC = cfg.shoeColor || '#222222';
  const hairC = cfg.hairColor || '#2c1810';
  const eyeC = cfg.eyeColor || '#2a1a10';
  const clothing = cfg.clothing || 'hoodie';
  const hairStyle = cfg.hairStyle || 'short';
  const pantsStyle = cfg.pants || 'pants_basic';
  const shoeStyle = cfg.shoes || 'shoes_basic';
  const isFemale = (cfg.gender || 'male') === 'female';

  const S = {
    shoulder: isFemale ? 0.9 : 1.0,
    torsoW: isFemale ? 0.88 : 1.0,
    hip: isFemale ? 1.08 : 1.0,
    limb: isFemale ? 0.92 : 1.0,
    eye: isFemale ? 1.1 : 1.0
  };

  const mats = {
    skin: makeMat(skin, 'skin', { roughness: 0.5 }),
    cloth: makeMat(cloth, 'cloth', { roughness: 0.75 }),
    clothDS: makeMat(cloth, 'cloth', { roughness: 0.85, side: THREE.DoubleSide }),
    clothDark: makeMat(shade(cloth, -0.12), 'clothDark', { roughness: 0.75 }),
    pants: makeMat(pantsC, 'pants', { roughness: 0.8 }),
    pantsDark: makeMat(shade(pantsC, -0.08), 'pantsDark', { roughness: 0.8 }),
    shoe: makeMat(shoeC, 'shoe', { roughness: 0.7 }),
    sole: makeMat('#efe9df', null, { roughness: 0.8 }),
    belt: makeMat('#2a2420', null, { roughness: 0.6 }),
    hair: makeMat(hairC, 'hair', { roughness: 0.55 }),
    brow: makeMat(shade(hairC, -0.04), 'brow', { roughness: 0.8 }),
    iris: makeMat(eyeC, 'iris', { roughness: 0.2, metalness: 0.1 }),
    sclera: makeMat('#fbfaf8', null, { roughness: 0.25 }),
    pupil: makeMat('#0c0a0a', null, { roughness: 0.3 }),
    shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: makeMat('#b04a50', null, { roughness: 0.6 }),
    blush: new THREE.MeshBasicMaterial({ color: 0xff8f8f, transparent: true, opacity: 0.38, depthWrite: false })
  };

  const root = new THREE.Group();
  root.name = 'avatar-root';
  root.userData.mats = mats;

  /* ---------------- hips ---------------- */
  const hips = new THREE.Group();
  hips.name = 'hips';
  hips.position.y = 0.64; // thigh(.04)+shin(.30)+boot(.30) = feet on y=0
  root.add(hips);

  put(rbox(0.37 * S.hip, 0.19, 0.25, 0.075, mats.pants), hips, 0, -0.005, 0, 'pelvis');
  if (clothing === 'shirt' || clothing === 'jacket') {
    put(rbox(0.385 * S.hip, 0.028, 0.255, 0.012, mats.belt), hips, 0, 0.088, 0, 'belt');
  }

  /* ---------------- spine / torso ---------------- */
  const spine = new THREE.Group();
  spine.name = 'spine';
  spine.position.y = 0.1;
  hips.add(spine);

  const torsoW = 0.4 * S.torsoW;
  put(rbox(torsoW, 0.46, 0.25, 0.1, mats.cloth), spine, 0, 0.22, 0, 'torso');

  const longSleeves = !['shirt', 'vest', 'batik'].includes(clothing);

  if (clothing === 'hoodie') {
    const hood = ball(0.14, mats.cloth, 1.25, 0.8, 0.85, 18);
    put(hood, spine, 0, 0.5, -0.1, 'hood');
    put(rbox(torsoW * 0.55, 0.1, 0.03, 0.03, mats.clothDark), spine, 0, 0.1, 0.12, 'pocket');
    for (const sx of [-1, 1]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 6), mats.clothDark);
      put(cord, spine, sx * 0.045, 0.37, 0.13);
    }
  } else if (clothing === 'robe') {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.46, 24, 1, true), mats.clothDS);
    put(skirt, spine, 0, -0.2, 0, 'robeSkirt');
    skirt.receiveShadow = false;
    put(rbox(torsoW + 0.02, 0.07, 0.27, 0.03, mats.clothDark), spine, 0, 0.03, 0, 'sash');
    const cape = buildCloakMesh(mats.clothDS);
    cape.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
    cape.name = 'cape';
    cape.position.set(0, 0.46, -0.14);
    spine.add(cape);
  } else if (clothing === 'jacket') {
    for (const sx of [-1, 1]) {
      const lapel = rbox(0.1, 0.24, 0.03, 0.012, mats.clothDark);
      put(lapel, spine, sx * 0.075, 0.34, 0.125);
      lapel.rotation.z = sx * 0.28;
    }
    put(rbox(0.018, 0.4, 0.03, 0.006, mats.clothDark), spine, 0, 0.22, 0.128, 'zip');
    put(rbox(torsoW * 0.7, 0.05, 0.27, 0.02, mats.clothDark), spine, 0, 0.455, 0, 'collar');
  } else if (clothing === 'explorer_jacket') {
    for (const sx of [-1, 1]) {
      put(rbox(0.1, 0.1, 0.035, 0.012, mats.clothDark), spine, sx * 0.095, 0.13, 0.125);
      put(rbox(0.1, 0.03, 0.045, 0.01, mats.belt), spine, sx * 0.095, 0.185, 0.125);
      put(rbox(0.04, 0.46, 0.265, 0.015, mats.belt), spine, sx * 0.14, 0.232, 0, 'strap');
    }
    put(rbox(0.016, 0.38, 0.03, 0.006, mats.belt), spine, 0, 0.22, 0.128);
    put(rbox(torsoW * 0.72, 0.055, 0.275, 0.02, mats.clothDark), spine, 0, 0.455, 0, 'collar');
    put(ball(0.032, makeMat('#ffcc33', null, { metalness: 0.6 }), 1, 1, 0.35), spine, 0.07, 0.34, 0.128, 'badge');
  } else if (clothing === 'vest') {
    for (const sx of [-1, 1]) put(rbox(torsoW * 0.34, 0.42, 0.275, 0.03, mats.clothDark), spine, sx * torsoW * 0.34, 0.22, 0, 'vestPanel');
  } else if (clothing === 'batik') {
    const motif = makeMat('#f0d9a0', null);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - (row % 2); i++) {
      const x = (i - (3 - (row % 2)) / 2) * 0.085;
      for (const z of [0.126, -0.126]) put(ball(0.022, motif, 1, 1.3, 0.25, 8), spine, x, 0.09 + row * 0.095, z);
    }
    put(rbox(torsoW * 0.6, 0.045, 0.265, 0.018, mats.clothDark), spine, 0, 0.455, 0, 'collar');
  } else {
    // shirt: round collar ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 18), mats.clothDark);
    ring.rotation.x = Math.PI / 2;
    put(ring, spine, 0, 0.455, 0.0, 'collar');
  }

  /* ---------------- neck + head ---------------- */
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 14), mats.skin), spine, 0, 0.5, 0, 'neck');

  const head = new THREE.Group();
  head.name = 'head';
  head.position.y = 0.71;
  spine.add(head);

  const skull = ball(HEAD_R, mats.skin, 1, HEAD_SY, HEAD_SZ, 36);
  put(skull, head, 0, 0, 0, 'skull');

  for (const sx of [-1, 1]) {
    put(ball(0.04, mats.skin, 0.55, 1.0, 0.8, 12), head, sx * 0.198, -0.005, -0.005);
  }

  addFace(head, mats, S.eye, isFemale);

  const hair = buildHair(hairStyle, mats);
  hair.name = 'hair';
  head.add(hair);

  /* ---------------- arms ---------------- */
  const shW = 0.27 * S.shoulder + (torsoW - 0.4) * 0.2;
  for (const side of [-1, 1]) {
    const isL = side < 0;
    const upper = new THREE.Group();
    upper.name = isL ? 'armL' : 'armR';
    upper.position.set(side * shW, 0.4, 0);
    upper.rotation.z = side * 0.05;
    spine.add(upper);

    const sleeveMat = mats.cloth;
    put(ball(0.078 * S.limb, sleeveMat, 1, 1, 1, 14), upper, 0, 0, 0);
    put(rbox(0.125 * S.limb, 0.27, 0.125 * S.limb, 0.055, sleeveMat), upper, 0, -0.12, 0, isL ? 'upperArmL' : 'upperArmR');

    const lower = new THREE.Group();
    lower.name = isL ? 'foreArmL' : 'foreArmR';
    lower.position.set(0, -0.255, 0);
    upper.add(lower);

    put(ball(0.062 * S.limb, longSleeves ? sleeveMat : mats.skin, 1, 1, 1, 12), lower, 0, 0, 0);
    put(rbox(0.105 * S.limb, 0.25, 0.105 * S.limb, 0.048, longSleeves ? sleeveMat : mats.skin), lower, 0, -0.12, 0);
    if (longSleeves) {
      const cuff = rbox(0.115 * S.limb, 0.04, 0.115 * S.limb, 0.02, mats.clothDark);
      put(cuff, lower, 0, -0.23, 0);
    }

    const hand = buildHand(mats.skin, side);
    hand.name = isL ? 'handL' : 'handR';
    hand.position.set(0, -0.285, 0);
    lower.add(hand);
  }

  /* ---------------- legs ---------------- */
  for (const side of [-1, 1]) {
    const isL = side < 0;
    const thigh = new THREE.Group();
    thigh.name = isL ? 'legL' : 'legR';
    thigh.position.set(side * 0.1 * S.hip, -0.04, 0);
    hips.add(thigh);

    put(rbox(0.16 * S.limb, 0.31, 0.16 * S.limb, 0.065, mats.pants), thigh, 0, -0.15, 0, isL ? 'thighMeshL' : 'thighMeshR');
    if (pantsStyle === 'cargo') {
      put(rbox(0.045, 0.11, 0.11, 0.018, mats.pantsDark), thigh, side * 0.088 * S.limb, -0.19, 0);
      put(rbox(0.055, 0.028, 0.12, 0.01, mats.pantsDark), thigh, side * 0.09 * S.limb, -0.13, 0);
    }
    const lowerLeg = pantsStyle === 'shorts' ? mats.skin : mats.pants;

    const shin = new THREE.Group();
    shin.name = isL ? 'shinL' : 'shinR';
    shin.position.y = -0.3;
    thigh.add(shin);

    put(ball(0.074 * S.limb, lowerLeg, 1, 1, 1, 12), shin, 0, 0, 0);
    put(rbox(0.14 * S.limb, 0.2, 0.14 * S.limb, 0.058, lowerLeg), shin, 0, -0.1, 0, isL ? 'shinMeshL' : 'shinMeshR');

    const foot = buildFoot(mats, shoeStyle);
    foot.name = isL ? 'shoeL' : 'shoeR';
    foot.position.set(0, 0, 0.0);
    shin.add(foot);
  }

  /* ---------------- sockets (accessories) ---------------- */
  const sockHead = new THREE.Group();
  sockHead.name = 'socket_head';
  sockHead.position.set(0, 0.17, 0);
  head.add(sockHead);

  const sockFace = new THREE.Group();
  sockFace.name = 'socket_face';
  sockFace.position.set(0, -0.005, 0.2);
  head.add(sockFace);

  const sockBody = new THREE.Group();
  sockBody.name = 'socket_body';
  sockBody.position.set(0, 0.42, 0.07);
  sockBody.scale.setScalar(0.85);
  spine.add(sockBody);

  const sockBack = new THREE.Group();
  sockBack.name = 'socket_back';
  sockBack.position.set(0, 0.3, -0.135);
  spine.add(sockBack);

  root.userData.isModularAvatar = true;
  root.userData.isProceduralHumanoid = true;
  root.userData.cfg = { ...cfg };

  applyAccessories(root, cfg.accessories || {}, null, cfg.accessoryColors || {});

  return {
    root,
    mixer: null,
    clips: {},
    isPlaceholder: true,
    isModular: true,
    groundOffset: 0,
    message: 'Procedural toy-figure avatar'
  };
}

/* ------------------------------------------------------------------ */
/* face                                                                */
/* ------------------------------------------------------------------ */

function addFace(head, mats, eyeScale, isFemale) {
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group();
    eye.name = sx < 0 ? 'eyeL' : 'eyeR';
    const p = facePoint(sx * 0.076, -0.008, 0);
    eye.position.copy(p);
    eye.rotation.y = sx * 0.4;
    eye.scale.setScalar(eyeScale);

    const sclera = ball(0.045, mats.sclera, 1, 1.2, 0.34, 16);
    put(sclera, eye, 0, 0, 0, 'sclera');
    const iris = ball(0.033, mats.iris, 1, 1.2, 0.34, 16);
    put(iris, eye, 0, -0.002, 0.012, 'iris');
    const pupil = ball(0.017, mats.pupil, 1, 1.25, 0.3, 12);
    put(pupil, eye, 0, 0, 0.02, 'pupil');
    const shine = ball(0.0095, mats.shine, 1, 1, 0.4, 8);
    put(shine, eye, -0.011 * sx, 0.016, 0.027);
    const shine2 = ball(0.005, mats.shine, 1, 1, 0.4, 8);
    put(shine2, eye, 0.012 * sx, -0.016, 0.027);

    const lidR = isFemale ? 0.0065 : 0.0045;
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.047, lidR, 6, 20, Math.PI), mats.brow);
    lid.scale.set(1, 1.15, 1);
    put(lid, eye, 0, 0.004, 0.012);
    if (isFemale) {
      const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.02, 2, 5), mats.brow);
      lash.rotation.z = sx * -0.9;
      put(lash, eye, sx * 0.049, 0.026, 0.012);
    }
    head.add(eye);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.04, 3, 6), mats.brow);
    const bp = facePoint(sx * 0.078, 0.062, 0.004);
    brow.position.copy(bp);
    brow.rotation.set(0, sx * 0.42, Math.PI / 2 + sx * 0.12);
    brow.castShadow = false;
    head.add(brow);

    const blush = ball(0.03, mats.blush, 1.25, 0.7, 0.2, 10);
    const bl = facePoint(sx * 0.125, -0.05, 0.002);
    blush.position.copy(bl);
    blush.rotation.y = sx * 0.75;
    head.add(blush);
  }

  const nose = ball(0.017, mats.skin, 1, 0.9, 0.9, 10);
  nose.position.copy(facePoint(0, -0.04, 0.008));
  head.add(nose);

  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0065, 6, 16, Math.PI), mats.mouth);
  mouth.rotation.z = Math.PI;
  mouth.position.copy(facePoint(0, -0.078, 0.002));
  mouth.position.y += 0.012;
  mouth.name = 'mouth';
  head.add(mouth);
}

/* ------------------------------------------------------------------ */
/* hands / feet                                                        */
/* ------------------------------------------------------------------ */

function buildHand(mat, side) {
  const g = new THREE.Group();
  const palm = ball(0.058, mat, 0.92, 1.05, 0.8, 14);
  put(palm, g, 0, 0, 0);
  const thumb = ball(0.027, mat, 0.9, 1.3, 0.9, 10);
  put(thumb, g, side * -0.045, 0.012, 0.028);
  thumb.rotation.z = side * 0.5;
  return g;
}

function buildFoot(mats, style) {
  const g = new THREE.Group();
  // boot sits with its sole on shin-local y = -0.30 (== ground when standing)
  put(rbox(0.17, 0.13, 0.27, 0.055, mats.shoe), g, 0, -0.235, 0.045);
  put(rbox(0.176, 0.03, 0.276, 0.014, mats.sole), g, 0, -0.285, 0.045);
  put(rbox(0.11, 0.05, 0.1, 0.02, mats.shoe), g, 0, -0.19, 0.0);
  if (style === 'sneakers') {
    put(rbox(0.18, 0.026, 0.19, 0.01, mats.sole), g, 0, -0.225, 0.045);
    put(rbox(0.174, 0.06, 0.07, 0.028, mats.sole), g, 0, -0.253, 0.152);
  } else if (style === 'boots_tall') {
    put(rbox(0.162, 0.15, 0.162, 0.03, mats.shoe), g, 0, -0.125, 0);
    put(rbox(0.175, 0.028, 0.175, 0.012, mats.belt), g, 0, -0.055, 0);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* cloak                                                               */
/* ------------------------------------------------------------------ */

function buildCloakMesh(mat) {
  const g = new THREE.Group();
  const w = 0.5, h = 0.8;
  const geo = new THREE.PlaneGeometry(w, h, 6, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), x = pos.getX(i);
    const t = 0.5 - y / h;
    pos.setZ(i, -0.02 - t * 0.12 - Math.abs(x) * 0.06);
    if (y < -0.1) pos.setX(i, x * (1 + (-0.1 - y) * 0.4));
  }
  geo.computeVertexNormals();
  const panel = new THREE.Mesh(geo, mat);
  panel.position.y = -h * 0.5;
  panel.castShadow = true;
  g.add(panel);
  return g;
}

/* ------------------------------------------------------------------ */
/* hair                                                                */
/* ------------------------------------------------------------------ */

const HAIR_R = 0.213;

function shell(m, thetaStart, thetaLen, phiStart, phiLen, r = HAIR_R) {
  const me = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 22, phiStart, phiLen, thetaStart, thetaLen), m);
  me.scale.set(1, HEAD_SY, HEAD_SZ);
  me.castShadow = true;
  return me;
}

/** surface point of the hair shell at height y, angle a (0 = front, + = toward +x) */
function hairPoint(y, a, r = HAIR_R) {
  const ry = y / HEAD_SY;
  const rho = Math.sqrt(Math.max(r * r - ry * ry, 0.0004));
  return new THREE.Vector3(rho * Math.sin(a), y, rho * Math.cos(a) * HEAD_SZ);
}

function tuft(m, bottomY, a, w, len, tiltOut, g) {
  const t = ball(w, m, 0.95, 1, 0.7, 12);
  t.scale.set(0.95, len / w, 0.7);
  const cy = bottomY + len;
  const p = hairPoint(cy, a, HAIR_R + 0.004);
  t.position.copy(p);
  t.rotation.y = a;
  t.rotation.x = tiltOut;
  t.rotation.z = -a * 0.5;
  t.castShadow = true;
  g.add(t);
  return t;
}

function bangs(m, g, { count = 7, spread = 1.5, bottom = 0.085, len = 0.05, w = 0.05, tilt = 0.25, sideDrop = 0.03 }) {
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : i / (count - 1) - 0.5;
    const a = u * spread * 2 * 0.5 * 1.0;
    tuft(m, bottom - Math.abs(u) * sideDrop, a, w, len, tilt, g);
  }
}

function backShell(m, g, wide, thetaEnd = 0.72) {
  const start = Math.PI / 2 + (wide ? 1.0 : 1.65);
  const len = Math.PI * 2 - (wide ? 2.0 : 3.3);
  g.add(shell(m, 0.28 * Math.PI, thetaEnd * Math.PI - 0.28 * Math.PI, start, len));
}

function buildHair(style, mats) {
  const g = new THREE.Group();
  const m = mats.hair;
  if (style === 'bald' || style === 'none') return g;

  // crown: covers the top only, leaves the face open
  g.add(shell(m, 0, 0.4 * Math.PI, 0, Math.PI * 2));

  if (style === 'short') {
    backShell(m, g, false, 0.7);
    bangs(m, g, { count: 7, spread: 1.4, bottom: 0.08, len: 0.045, w: 0.048, tilt: 0.28, sideDrop: 0.02 });
    for (const sx of [-1, 1]) {
      const sb = ball(0.03, m, 0.7, 1.7, 0.9, 10);
      sb.position.set(sx * 0.196, 0.035, 0.02);
      g.add(sb);
    }
  } else if (style === 'long_straight' || style === 'long') {
    backShell(m, g, true, 0.82);
    bangs(m, g, { count: 7, spread: 1.4, bottom: 0.07, len: 0.05, w: 0.05, tilt: 0.25, sideDrop: 0.0 });
    const back = ball(0.17, m, 1.0, 1.95, 0.55, 18);
    back.position.set(0, -0.17, -0.155);
    g.add(back);
    for (const sx of [-1, 1]) {
      const lock = ball(0.045, m, 0.8, 4.0, 0.75, 12);
      lock.position.set(sx * 0.192, -0.1, 0.045);
      lock.rotation.z = sx * 0.04;
      g.add(lock);
    }
  } else if (style === 'long_wavy' || style === 'wavy') {
    backShell(m, g, true, 0.82);
    bangs(m, g, { count: 7, spread: 1.5, bottom: 0.065, len: 0.055, w: 0.052, tilt: 0.3, sideDrop: 0.0 });
    const mass = ball(0.18, m, 1.0, 2.05, 0.58, 20);
    mass.position.set(0, -0.19, -0.152);
    g.add(mass);
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const bump = ball(0.06 - k * 0.004, m, 1, 1, 0.8, 12);
        bump.position.set(sx * (0.15 + (k % 2 ? 0.035 : 0.0)), -0.1 - k * 0.1, -0.15);
        g.add(bump);
      }
    }
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const c = ball(0.04, m, 0.85, 1.5, 0.8, 10);
        c.position.set(sx * (0.19 + Math.sin(k * 1.4) * 0.015), -0.04 - k * 0.07, 0.05);
        g.add(c);
      }
    }
  } else if (style === 'ponytail') {
    backShell(m, g, false, 0.72);
    bangs(m, g, { count: 7, spread: 1.4, bottom: 0.075, len: 0.05, w: 0.05, tilt: 0.3, sideDrop: 0.02 });
    const tail = new THREE.Group();
    tail.name = 'ponytail';
    tail.position.set(0, 0.08, -0.2);
    tail.rotation.x = 0.35;
    const knot = ball(0.05, m, 1, 1, 1, 12);
    tail.add(knot);
    const t1 = ball(0.075, m, 0.9, 2.6, 0.9, 14);
    t1.position.y = -0.17;
    tail.add(t1);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 14), makeMat('#ff7aa8', null));
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.03;
    tail.add(band);
    g.add(tail);
  } else if (style === 'anime' || style === 'bangs' || style === 'poni') {
    backShell(m, g, true, 0.75);
    bangs(m, g, { count: 9, spread: 1.6, bottom: 0.062, len: 0.06, w: 0.05, tilt: 0.32, sideDrop: 0.015 });
    for (const sx of [-1, 1]) {
      const lock = ball(0.04, m, 0.85, 4.4, 0.75, 12);
      lock.position.set(sx * 0.195, -0.07, 0.06);
      lock.rotation.z = sx * 0.05;
      g.add(lock);
    }
    const ahoge = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.12, 8), m);
    ahoge.position.set(0, 0.235, 0.03);
    ahoge.rotation.z = -0.5;
    g.add(ahoge);
    const back = ball(0.15, m, 1.0, 1.1, 0.6, 14);
    back.position.set(0, -0.02, -0.16);
    g.add(back);
  } else if (style === 'spiky') {
    backShell(m, g, false, 0.68);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const up = 0.9 + (i % 3) * 0.2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13 * up, 6), m);
      const r = 0.13;
      spike.position.set(Math.sin(a) * r, 0.16 + (i % 2) * 0.01, Math.cos(a) * r * HEAD_SZ);
      spike.rotation.x = Math.cos(a) * 0.55;
      spike.rotation.z = -Math.sin(a) * 0.55;
      spike.castShadow = true;
      g.add(spike);
    }
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), m);
    top.position.set(0, 0.25, 0);
    g.add(top);
    for (let i = 0; i < 5; i++) {
      const u = i / 4 - 0.5;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 5), m);
      const p = hairPoint(0.1, u * 1.3, HAIR_R + 0.01);
      sp.position.copy(p);
      sp.rotation.x = 0.9;
      sp.rotation.z = -u * 0.8;
      g.add(sp);
    }
  } else {
    backShell(m, g, false, 0.7);
    bangs(m, g, { count: 7, spread: 1.4, bottom: 0.08, len: 0.045, w: 0.048, tilt: 0.28, sideDrop: 0.02 });
  }

  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

/* ------------------------------------------------------------------ */
/* accessories + appearance                                            */
/* ------------------------------------------------------------------ */

export function applyAccessories(root, accessories = {}, onlySlot = null, accessoryColors = {}) {
  const map = {
    head: 'socket_head',
    face: 'socket_face',
    body: 'socket_body',
    back: 'socket_back'
  };
  const slots = onlySlot ? [onlySlot] : Object.keys(map);
  for (const slot of slots) {
    const sockName = map[slot];
    if (!sockName) continue;
    const socket = root.getObjectByName(sockName);
    if (!socket) continue;
    while (socket.children.length) {
      const c = socket.children[0];
      socket.remove(c);
      c.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((mm) => mm.dispose());
          else o.material.dispose();
        }
      });
    }
    const id = (accessories && accessories[slot]) || 'none';
    if (id && id !== 'none') {
      const col = accessoryColors[slot] || null;
      const acc = createAccessory(id, col);
      if (acc) {
        acc.userData.accessorySlot = slot;
        socket.add(acc);
      }
    }
  }
}

export function applyAppearance(root, cfg) {
  if (!root) return;
  const mats = root.userData.mats;
  const cloth = cfg.clothingColor || cfg.color || '#4CAF50';
  const skin = cfg.skin || '#e8b896';
  const pants = cfg.pantsColor || '#2c3e50';
  const shoes = cfg.shoeColor || '#222222';
  const hairC = cfg.hairColor || '#2c1810';
  const eyeC = cfg.eyeColor || '#2a1a10';

  if (mats) {
    mats.skin.color.set(skin);
    mats.cloth.color.set(cloth);
    mats.clothDS.color.set(cloth);
    mats.clothDark.color.copy(shade(cloth, -0.12));
    mats.pants.color.set(pants);
    mats.pantsDark?.color.copy(shade(pants, -0.08));
    mats.shoe.color.set(shoes);
    mats.hair.color.set(hairC);
    mats.brow.color.copy(shade(hairC, -0.04));
    mats.iris.color.set(eyeC);
  }

  // hair style changed without a full rebuild
  const head = root.getObjectByName('head');
  const oldHair = root.getObjectByName('hair');
  const prev = root.userData.cfg && root.userData.cfg.hairStyle;
  if (head && oldHair && mats && cfg.hairStyle && cfg.hairStyle !== prev) {
    head.remove(oldHair);
    oldHair.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    const hair = buildHair(cfg.hairStyle, mats);
    hair.name = 'hair';
    head.add(hair);
  }

  if (cfg.clothing && root.userData.cfg && cfg.clothing !== root.userData.cfg.clothing) {
    root.userData.needsRebuild = true;
  }
  if (cfg.accessories) applyAccessories(root, cfg.accessories, null, cfg.accessoryColors || {});
  root.userData.cfg = { ...cfg };
}
