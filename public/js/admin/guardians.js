// Seven Elemental Guardians: model, animasi, serangan, tombol, sinkron
import * as T from 'three';

export const ELEMENTS = [ // id, ikon, nama, warna, serangan, cooldown(dtk)
  ['air','💧','Aquarion',0x2f9bff,'Hydro Lance',6],['batu','🪨','Terragon',0xd9a036,'Earth Colossus',9],
  ['api','🔥','Pyraxis',0xff4a12,'Infernal Meteor',10],['alam','🌿','Sylvara',0x3fd964,"Nature's Wrath",8],
  ['es','❄️','Glaciara',0xa6ecff,'Absolute Frost',9],['angin','🌪️','Aerion',0xdbe8f5,'Tempest Spiral',7],
  ['petir','⚡','Voltraz',0xa850ff,'Thunder Judgment',8]];
const info = (id) => ELEMENTS.find((e) => e[0] === id);
const M = (c, e = 0, o = {}) => new T.MeshStandardMaterial({ color: c, emissive: e, roughness: .55, flatShading: true, ...o });
const geo = { b: new T.IcosahedronGeometry(1, 1), r: new T.DodecahedronGeometry(1, 0), c: new T.ConeGeometry(1, 1, 6), x: new T.BoxGeometry(1, 1, 1) };
function add(p, k, m, pos, s, rot) {
  const o = new T.Mesh(geo[k], m); o.position.set(...pos); o.scale.set(...(s.length ? s : [s, s, s]));
  if (rot) o.rotation.set(...rot); p.add(o); return o;
}
const group = (p, pos = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...pos); p.add(g); return g; };
const F = Math.PI / 2, both = [-1, 1];

// naga panjang (Aquarion dan Aerion)
function serpent(g, body, glow, extra) {
  const seg = [];
  for (let i = 0; i < 16; i++) {
    const s = group(g), r = .24 * (1 - i / 19);
    add(s, 'b', body, [0, 0, 0], [r, r, r * 1.5]);
    if (i && i % 3 === 0) both.forEach((d) => add(s, 'c', glow, [d * r * 1.6, 0, 0], [.06, .34, .02], [-.6, 0, -d * F]));
    seg.push(s);
  }
  const head = seg[0]; extra(head, seg);
  both.forEach((d) => add(head, 'b', M(0xffffff, 0xffffff), [d * .15, .09, .24], .04));
  return (t) => seg.forEach((s, i) => s.position.set(Math.sin(t * 1.7 - i * .48) * (.08 + i * .045), Math.sin(t * 2.3 - i * .4) * .13 - i * .045, .9 - i * .24));
}

const BUILD = {
  air(g) {
    const b = M(0x2675d6, 0x0a2c66), l = M(0x8fe6ff, 0x2aa8ff);
    return serpent(g, b, l, (h) => { add(h, 'c', l, [0, -.02, .78], [.1, 1, .1], [F, 0, 0]);
      both.forEach((d) => add(h, 'c', l, [d * .24, .12, -.1], [.09, .5, .02], [-1.2, 0, -d * .7])); });
  },
  angin(g) {
    const b = M(0xdde6f2, 0x39404d, { metalness: .5 }), l = M(0xffffff, 0x8899aa);
    return serpent(g, b, l, (h) => { add(h, 'c', b, [0, -.05, .42], [.16, .42, .12], [F, 0, 0]);
      for (let i = -2; i <= 2; i++) add(h, 'c', l, [i * .09, .36 - Math.abs(i) * .04, -.05], [.035, .42, .035], [-.4, 0, -i * .25]);
      for (let i = 0; i < 9; i++) add(h, 'b', l, [Math.sin(i * 2.4) * .24, .12 + (i % 3) * .05, -.15 - i * .07], [.12, .08, .18]); });
  },
  batu(g) {
    const s = M(0x6f6658), d = M(0x4d463d), gold = M(0xffc44d, 0xc07a00);
    add(g, 'r', s, [0, 0, 0], [.75, .65, .5]); add(g, 'r', d, [0, -.7, 0], [.4, .35, .3]);
    add(g, 'x', gold, [0, .05, .46], [.07, .6, .05], [0, 0, .5]); add(g, 'x', gold, [.14, -.14, .46], [.05, .34, .05], [0, 0, -.8]);
    const head = group(g, [0, .75, .1]); add(head, 'r', s, [0, 0, 0], .3);
    both.forEach((k) => { add(head, 'b', gold, [k * .11, .02, .27], .055); add(head, 'c', gold, [k * .26, .3, 0], [.09, .48, .09], [0, 0, -k * .5]); });
    const arms = both.map((k) => { const a = group(g, [k * .85, .3, 0]); add(a, 'r', d, [0, .08, 0], .42);
      add(a, 'r', s, [k * .14, -.45, 0], [.24, .38, .24]); add(a, 'r', d, [k * .18, -.95, .1], .36); return a; });
    return (t, w) => { head.rotation.y = Math.sin(t * .6) * .3;
      arms.forEach((a, i) => { a.rotation.x = Math.sin(t * 1.1 + i * 2) * .12 - w * 2.4; a.position.y = .3 + Math.sin(t * 1.3 + i) * .05; }); };
  },
  api(g) {
    const bone = M(0x1b1210, 0x1a0300), lava = M(0xff7a18, 0xff3c00);
    add(g, 'b', lava, [0, -.05, -.05], [.26, .42, .2]);
    for (let i = 0; i < 4; i++) { const r = add(g, 'b', bone, [0, .25 - i * .18, 0], [.55 - i * .07, .055, .32]); r.name = 'rib'; }
    add(g, 'x', bone, [0, -.15, -.2], [.12, 1.1, .12]);
    const head = group(g, [0, .72, .08]); add(head, 'b', bone, [0, .06, 0], [.34, .32, .32]);
    const jaw = add(head, 'x', bone, [0, -.24, .1], [.3, .09, .24]);
    both.forEach((k) => { add(head, 'b', lava, [k * .13, .08, .27], [.09, .07, .06]); add(head, 'c', lava, [k * .25, .38, 0], [.08, .42, .08], [0, 0, -k * .5]); });
    const flames = []; for (let i = 0; i < 12; i++) flames.push(add(g, 'c', lava, [Math.sin(i * 2.1) * .5, .4 + (i % 3) * .2, -.3], [.09, .45, .09]));
    const hands = both.map((k) => { const a = group(g, [k * .95, .05, .25]); add(a, 'b', bone, [0, 0, 0], [.22, .26, .12]); add(a, 'b', lava, [0, 0, .09], .09);
      for (let i = 0; i < 4; i++) add(a, 'c', bone, [(i - 1.5) * .11, -.34, 0], [.05, .34, .05], [Math.PI, 0, 0]); return a; });
    return (t, w, s) => { jaw.position.y = -.24 - s * .2 - Math.sin(t * 2) * .02; head.rotation.y = Math.sin(t * .8) * .25;
      flames.forEach((f, i) => f.scale.y = .35 + Math.abs(Math.sin(t * 5 + i * 1.7)) * .35);
      hands.forEach((a, i) => { const k = i ? 1 : -1; a.position.set(k * (.95 - s * .5), .05 + Math.sin(t * 1.6 + i * 3) * .12 + w * .8, .25 + s); a.rotation.x = -w * 1.5 - s * .8; }); };
  },
  alam(g) {
    const wood = M(0x6b4a2c), leaf = M(0x45c95a, 0x0e5a20), bloom = M(0xffc2e2, 0xa0306a);
    add(g, 'b', wood, [0, 0, 0], [.34, .36, .7]); add(g, 'b', wood, [0, .34, .6], [.17, .45, .18], [.5, 0, 0]);
    const head = group(g, [0, .72, .85]); add(head, 'b', wood, [0, 0, .08], [.18, .18, .3]);
    both.forEach((k) => { add(head, 'b', leaf, [k * .09, .05, .3], .04); add(head, 'c', wood, [k * .3, .5, -.05], [.07, .85, .07], [0, 0, -k * .55]);
      for (let i = 0; i < 4; i++) { add(head, 'c', wood, [k * (.3 + i * .13), .45 + i * .14, -.05], [.035, .34, .035], [0, 0, k * .6]);
        add(head, 'r', i % 2 ? leaf : bloom, [k * (.24 + i * .15), .68 + i * .13, -.05], .09); } });
    for (let i = 0; i < 10; i++) add(g, 'r', leaf, [Math.sin(i * 2.4) * .26, .28, .4 - i * .11], [.14, .09, .18]);
    const legs = [0, 1, 2, 3].map((i) => { const l = group(g, [i % 2 ? .22 : -.22, -.15, i < 2 ? .42 : -.42]); add(l, 'c', wood, [0, -.45, 0], [.11, .9, .11], [Math.PI, 0, 0]); return l; });
    return (t, w, s, m) => { head.rotation.x = Math.sin(t * .9) * .12 - w * .6 + s * .9;
      legs.forEach((l, i) => l.rotation.x = Math.sin(t * (m ? 7 : 1.2) + (i === 1 || i === 2 ? 3.14 : 0)) * (m ? .55 : .08) - (i < 2 ? w * 1.2 : 0)); };
  },
  es(g) {
    const ice = M(0xcfefff, 0x1f5a80, { metalness: .4, roughness: .2 }), core = M(0xffffff, 0x66ccff);
    add(g, 'b', ice, [0, 0, 0], [.26, .28, .55]);
    const head = group(g, [0, .42, .55]); add(head, 'b', ice, [0, 0, 0], .18); add(head, 'c', core, [0, -.03, .3], [.09, .34, .09], [F, 0, 0]);
    for (let i = -1; i <= 1; i++) add(head, 'c', core, [i * .1, .24, -.12], [.035, .46, .035], [-.9, 0, -i * .3]);
    const wings = both.map((k) => { const a = group(g, [k * .2, .1, 0]); for (let i = 0; i < 7; i++) add(a, 'c', i % 2 ? core : ice, [k * (.25 + i * .2), .08 - i * .035, -i * .05], [.1, 1 - i * .07, .025], [F + .5, 0, -k * .25]); return a; });
    const tail = []; for (let i = 0; i < 10; i++) tail.push(add(g, 'r', i % 2 ? core : ice, [0, 0, -.6 - i * .2], [.13 - i * .008, .07, .2]));
    return (t, w, s, m) => { wings.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (Math.sin(t * (m ? 6 : 2.6)) * .45 + w * .6 - s * .5));
      head.rotation.x = -w * .5 + s * .6; tail.forEach((p, i) => { p.position.x = Math.sin(t * 2 - i * .5) * i * .035; p.position.y = Math.sin(t * 2.6 - i * .4) * i * .025 - i * .03; }); };
  },
  petir(g) {
    const sc = M(0x3b2168, 0x14052e, { metalness: .4 }), zap = M(0xd9a8ff, 0xa030ff);
    add(g, 'b', sc, [0, 0, 0], [.36, .38, .68]); const head = group(g, [0, .42, .72]); add(head, 'r', sc, [0, 0, 0], .28); add(head, 'x', sc, [0, -.07, .26], [.24, .18, .24]);
    both.forEach((k) => { add(head, 'b', zap, [k * .12, .07, .24], .05); add(head, 'x', zap, [k * .2, .4, 0], [.05, .4, .05], [0, 0, -k * .5]);
      add(head, 'x', zap, [k * .38, .62, 0], [.04, .3, .04], [0, 0, k * .5]); add(head, 'x', zap, [k * .48, .84, 0], [.03, .28, .03], [0, 0, -k * .7]); });
    const mane = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; mane.push(add(head, 'c', zap, [Math.cos(a) * .34, Math.sin(a) * .34, -.14], [.05, .34, .05], [0, 0, a - F])); }
    const tail = []; for (let i = 0; i < 8; i++) tail.push(add(g, 'r', zap, [0, 0, -.75 - i * .15], [.06, .06, .16]));
    const legs = [0, 1, 2, 3].map((i) => { const l = group(g, [i % 2 ? .28 : -.28, -.2, i < 2 ? .4 : -.4]); add(l, 'c', sc, [0, -.34, 0], [.14, .68, .14], [Math.PI, 0, 0]); add(l, 'r', zap, [0, -.66, .05], .09); return l; });
    return (t, w, s, m) => { head.rotation.x = -w * .5 + s * .5; head.rotation.y = Math.sin(t * .7) * .25;
      mane.forEach((c, i) => c.scale.y = .25 + Math.abs(Math.sin(t * 9 + i * 2.7)) * .2);
      tail.forEach((p, i) => { p.position.x = Math.sin(t * 8 + i * 2) * .09; p.position.y = i * .08 + Math.sin(t * 2 - i * .5) * .08; });
      legs.forEach((l, i) => l.rotation.x = Math.sin(t * (m ? 9 : 1.4) + i * 1.9) * (m ? .6 : .1) - (i < 2 ? w * 1.4 : 0)); };
  }
};

// efek serangan: tiap elemen punya pola sendiri
function makeFx(id, color) {
  const g = new T.Group(), m = M(color, color), parts = [], n = id === 'air' || id === 'api' ? 9 : 16;
  for (let i = 0; i < n; i++) parts.push(add(g, { air: 'c', batu: 'r', api: 'r', alam: 'c', es: 'c', angin: 'x', petir: 'x' }[id], m, [0, 0, 0], .2));
  const step = (p) => parts.forEach((o, i) => {
    const u = i / n, a = u * 6.283, q = Math.max(0, Math.min(1, p * 1.8 - u * .8));
    if (id === 'air') { o.position.set(Math.sin(a * 3) * .25 * u, 1.2 + Math.cos(a * 3) * .25 * u, p * 9 - i * .35); o.rotation.x = F; o.scale.set(i ? .1 : .3, i ? .5 : 2, i ? .1 : .3); }
    else if (id === 'batu') { o.position.set(Math.sin(i * 5) * .4, q * .6 - .3, 1 + u * 6); o.scale.setScalar(Math.sin(q * 3.14) * (.3 + u * .5) + .001); }
    else if (id === 'api') { const d = Math.min(1, p * 1.5); o.position.set(i ? Math.cos(a) * (.4 + Math.max(0, p - .66) * 9) : 0, i ? .2 + (1 - d) * 6 : (1 - d) * 6 + .5, 4 - (i ? 0 : (1 - d) * 3)); o.scale.setScalar(i ? .18 * d : .85 * (p < .7 ? 1 : (1 - p) * 3.3)); }
    else if (id === 'alam') { const r = 1 + (i % 3); o.position.set(Math.cos(a) * r, Math.sin(q * 3.14) * .7 - .2, Math.sin(a) * r + 2); o.scale.set(.16, Math.sin(q * 3.14) * 1.8 + .001, .16); }
    else if (id === 'es') { const r = .5 + p * 5; o.position.set(Math.cos(a) * r, .4, Math.sin(a) * r); o.rotation.set(Math.sin(a) * .6, 0, -Math.cos(a) * .6); o.scale.set(.2, Math.sin(p * 3.14) * 1.5 + .001, .2); }
    else if (id === 'angin') { const an = a * 3 + p * 25, r = .2 + u * 1.3; o.position.set(Math.cos(an) * r, u * 3, 1 + p * 6 + Math.sin(an) * r); o.rotation.y = -an; o.scale.set(.08, .06, .7 * Math.sin(p * 3.14) + .001); }
    else { const k = i % 4; o.position.set(Math.cos(k * 1.57 + .5) * 1.6 + ((i >> 2) % 2 ? .15 : -.15), (i >> 2) * .9 + .4, 3.5 + Math.sin(k * 1.57 + .5) * 1.6); o.rotation.z = (i >> 2) % 2 ? .5 : -.5; o.scale.set(.09, 1, .09); o.visible = Math.sin(p * 40 + k * 2) > -.3; }
  });
  return { g, step, mat: m };
}

export class GuardianRig {
  constructor(scene) { this.scene = scene; this.want = ''; this.cur = null; this.t = Math.random() * 9; this.atk = 9; }
  set(id) { this.want = info(id) ? id : ''; }
  attack() { if (!this.cur || this.cur.leaving) return false; this.atk = 0; this._clearFx(); this.fx = makeFx(this.cur.id, info(this.cur.id)[3]); this.scene.add(this.fx.g); return true; }
  _clearFx() { if (this.fx) { this.scene.remove(this.fx.g); this.fx.mat.dispose(); this.fx = null; } }
  _spawn(id) {
    const root = new T.Group(), body = group(root), color = info(id)[3];
    const anim = BUILD[id](body), pm = M(color, color), dots = [];
    for (let i = 0; i < 18; i++) dots.push(add(root, id === 'alam' ? 'x' : 'r', pm, [0, 0, 0], .05));
    this.scene.add(root);
    this.cur = { id, root, body, anim, dots, pm, grow: 0, leaving: false, placed: false, parts: body.children.map((o) => [o, o.scale.clone()]) };
  }
  _remove() {
    if (!this.cur) return;
    this.scene.remove(this.cur.root);
    this.cur.root.traverse((o) => o.material?.dispose());
    this.cur = null;
  }
  dispose() { this._remove(); this._clearFx(); }
  update(dt, pos, rotY, motion, lift = 0) {
    this.t += dt;
    let c = this.cur;
    if (c && c.id !== this.want) c.leaving = true; else if (c) c.leaving = false;
    if (c && c.leaving && c.grow <= 0) { this._remove(); this._clearFx(); c = null; }
    if (!c && this.want) { this._spawn(this.want); c = this.cur; }
    if (!c) return;
    const t = this.t, fx = Math.sin(rotY), fz = Math.cos(rotY);
    c.grow = Math.max(0, Math.min(1, c.grow + (c.leaving ? -dt * 2.5 : dt * .9)));
    // di belakang-samping atas supaya tidak menutupi karakter, mengikuti dengan jeda halus
    const goal = new T.Vector3(pos.x - fx * 1.8 - fz * (this.side ?? 1.9), pos.y + (this.up ?? 2.3) + lift + Math.sin(t * 1.3) * .14 + Math.sin(t * .53) * .1, pos.z - fz * 1.8 + fx * (this.side ?? 1.9));
    if (!c.placed || c.root.position.distanceTo(goal) > 25) { c.root.position.copy(goal); c.root.rotation.y = rotY; c.placed = true; }
    else c.root.position.lerp(goal, 1 - Math.exp(-dt * 3));
    c.root.rotation.y += Math.atan2(Math.sin(rotY - c.root.rotation.y), Math.cos(rotY - c.root.rotation.y)) * (1 - Math.exp(-dt * 4));
    // serangan: ancang-ancang, hentakan, pemulihan
    this.atk += dt;
    const k = this.atk / 1.8, ss = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const wind = ss(k / .35) * (1 - ss((k - .35) / .12)), strike = ss((k - .35) / .12) * (1 - ss((k - .65) / .35));
    c.anim(t, wind, strike, motion);
    c.body.position.z = -wind * .5 + strike * 1.1;
    c.body.rotation.x = -wind * .3 + strike * .35 + (motion ? .12 : 0);
    c.parts.forEach(([o, s], i) => o.scale.copy(s).multiplyScalar(ss(c.grow * 2 - (i / c.parts.length)) + .001));
    // partikel khas elemen
    const dir = { api: 1, alam: -.35, es: -.5, batu: -.8, air: .6 }[c.id] || 0;
    c.dots.forEach((d, i) => {
      const u = (i / 18 + t * .25) % 1, a = i * 2.4 + t * (c.id === 'angin' ? 3 : .6), r = .8 + (i % 4) * .2 + (1 - c.grow) * 1.2;
      d.position.set(Math.cos(a) * r, dir ? (dir > 0 ? u : 1 - u) * 2 * Math.abs(dir) - .8 : Math.sin(a * 1.7) * .6, Math.sin(a) * r);
      d.visible = c.id !== 'petir' || Math.sin(t * 25 + i * 9) > 0;
      d.scale.setScalar(.055 * (c.grow < 1 ? 2 : 1) * Math.sin(u * 3.14) + .001);
    });
    if (this.fx) {
      const p = (k - .42) / .55;
      this.fx.g.visible = p > 0 && p < 1;
      if (p <= 0) { this.fx.g.position.set(pos.x, pos.y, pos.z); this.fx.g.rotation.y = rotY; }
      else if (p < 1) this.fx.step(p); else this._clearFx();
    }
  }
}

export class GuardianSystem {
  constructor(scene) {
    this.scene = scene; this.local = new GuardianRig(scene); this.remote = new Map();
    this.element = ''; this.count = 0; this.ready = {}; this.on = false;
    if (typeof document === 'undefined') return;
    const css = document.createElement('style');
    css.textContent = '#gd-bar{position:fixed;top:calc(134px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:flex;gap:5px;z-index:30}#gd-bar button{width:38px;height:38px;border-radius:50%;border:2px solid var(--c);background:#0b1020cc;font-size:17px;padding:0}#gd-bar button[aria-pressed=true]{background:var(--c);box-shadow:0 0 12px var(--c);transform:scale(1.12)}#gd-atk{position:fixed;right:92px;bottom:170px;z-index:30;padding:11px 14px;border-radius:24px;border:2px solid var(--c);background:#0b1020dd;color:#fff;font-weight:700}#gd-atk:disabled{opacity:.45}.hidden#gd-bar,.hidden#gd-atk{display:none}';
    document.head.appendChild(css);
    this.bar = (document.getElementById('hud') || document.body).appendChild(document.createElement('div')); this.bar.id = 'gd-bar';
    this.btn = (document.getElementById('hud') || document.body).appendChild(document.createElement('button')); this.btn.id = 'gd-atk';
    const hex = (c) => '#' + c.toString(16).padStart(6, '0');
    for (const [id, icon, name, color] of ELEMENTS) {
      const b = this.bar.appendChild(document.createElement('button'));
      b.textContent = icon; b.title = id + ' — ' + name; b.dataset.id = id; b.style.setProperty('--c', hex(color));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.toggle(id); });
    }
    this.btn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.strike(); });
    this.hex = hex; this._ui();
  }
  toggle(id) { this.element = this.element === id ? '' : id; this.local.set(this.element); this._ui(); }
  strike() {
    const e = info(this.element), now = performance.now();
    if (!e || now < (this.ready[e[0]] || 0) || !this.local.attack()) return false;
    this.ready[e[0]] = now + e[5] * 1000; this.count++; return true;
  }
  _ui() {
    if (!this.bar) return;
    this.bar.classList.toggle('hidden', !this.on);
    for (const b of this.bar.children) b.setAttribute('aria-pressed', b.dataset.id === this.element);
    const e = info(this.element);
    this.btn.classList.toggle('hidden', !this.on || !e);
    if (!e) return;
    const left = Math.ceil(((this.ready[e[0]] || 0) - performance.now()) / 1000);
    this.btn.disabled = left > 0;
    this.btn.style.setProperty('--c', this.hex(e[3]));
    const label = e[1] + ' ' + e[4] + (left > 0 ? ' ' + left + 's' : '');
    if (this.btn.textContent !== label) this.btn.textContent = label;
  }
  netState() { return { el: this.element, gatk: this.count }; }
  update(dt, player, remotes) {
    const on = player.model === 'penguasa';
    if (!on && this.element) { this.element = ''; this.local.set(''); }
    this.on = on; this._ui();
    const moving = (p) => p.animState === 'walk' || p.animState === 'run';
    this.local.update(dt, player.position, player.rotationY, moving(player), player.root?.userData.flying ? .5 : 0);
    for (const [id, p] of remotes) {
      let r = this.remote.get(id);
      if (!r) this.remote.set(id, r = new GuardianRig(this.scene));
      r.set(p.model === 'penguasa' ? p.el : '');
      r.update(dt, p.position, p.rotationY, moving(p));
      if (p.el && r.cur?.id === p.el) {
        if (r.seen !== undefined && p.gatk > r.seen) r.attack();
        r.seen = p.gatk;
      } else r.seen = p.gatk;
    }
    for (const [id, r] of this.remote) if (!remotes.has(id)) { r.dispose(); this.remote.delete(id); }
  }
}
