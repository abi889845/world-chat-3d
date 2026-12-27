/** Papan peta 3D, penunjuk arah, portal, pembukaan wilayah, dan teleportasi. */
import * as T from 'three';
import { REGIONS } from '../world/regions/region-data.js';
import { textPlane } from '../world/regions/kit.js';
import { heightAt } from '../world/terrain.js';
import { drawMap, BOARD_SPOT } from './map-art.js';
import { isUnlocked, markVisited } from './progress.js';

const PORTAL_RANGE = 2.8, BOARD_RANGE = 7;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const el = (tag, cls, parent, text) => {
  const n = document.createElement(tag);
  n.className = cls;
  if (tag === 'button') n.type = 'button';
  if (text) n.textContent = text;
  parent?.appendChild(n);
  return n;
};

export class TravelSystem {
  constructor({ scene, hud, input, regions, terrain, player }) {
    Object.assign(this, { scene, input, regions, terrain, player });
    this.busy = false;
    this.readyAt = 0; // waktu nyata, tidak tergantung FPS
    this.near = null;
    this.colliders = [];
    this.portals = [];
    this._buildBoard();
    this._buildSignpost(15, -91);
    for (const r of REGIONS) this._buildPortal(r);
    this._buildUI(hud);
    window.addEventListener('keydown', (e) => this._onKey(e));
  }

  /* ---------- objek 3D ---------- */
  _buildBoard() {
    const { x, z } = BOARD_SPOT, y = heightAt(x, z);
    const g = this.board = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = Math.atan2(15 - x, 2 - z); // menghadap titik spawn
    const wood = new T.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 0.85 });
    const add = (geo, px, py, pz) => { const m = new T.Mesh(geo, wood); m.position.set(px, py, pz); m.castShadow = true; g.add(m); };
    for (const s of [-1, 1]) add(new T.BoxGeometry(0.3, 7.2, 0.3), s * 2.85, 3.3, -0.1);
    add(new T.BoxGeometry(5.5, 6.75, 0.14), 0, 3.95, -0.08);
    add(new T.BoxGeometry(6.6, 0.22, 0.9), 0, 7.45, 0);
    const map = new T.CanvasTexture(drawMap(isUnlocked));
    map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    this.boardMap = new T.Mesh(new T.PlaneGeometry(5.2, 6.5), new T.MeshBasicMaterial({ map }));
    this.boardMap.position.set(0, 3.95, 0.01);
    g.add(this.boardMap);
    this.scene.add(g);
    for (let k = -2.4; k <= 2.4; k += 0.8) {
      this.colliders.push({ x: x + Math.cos(g.rotation.y) * k, z: z - Math.sin(g.rotation.y) * k, r: 0.45 });
    }
  }

  _refreshBoard() {
    const tex = this.boardMap.material.map;
    tex.image = drawMap(isUnlocked);
    tex.needsUpdate = true;
  }

  _buildSignpost(x, z) {
    const g = new T.Group();
    g.position.set(x, heightAt(x, z), z);
    const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 3.2, 8), new T.MeshStandardMaterial({ color: 0x5a3a1a }));
    pole.position.y = 1.6;
    g.add(pole);
    [['◀ DESA MODERN', '#2f7fd0', 2.85], ['▲ KOTA', '#d9662b', 2.2]].forEach(([label, bg, y]) => {
      const s = textPlane([label], 2.6, 0.55, { bg });
      s.position.set(0, y, 0.13);
      g.add(s);
    });
    this.scene.add(g);
    this.colliders.push({ x, z, r: 0.25 });
  }

  _buildPortal(region) {
    const { x, z } = region.portal, color = new T.Color(region.color);
    const g = new T.Group();
    g.position.set(x, heightAt(x, z), z);
    const stone = new T.MeshStandardMaterial({ color: 0x8c8f99, roughness: 0.8 });
    const base = new T.Mesh(new T.CylinderGeometry(1.6, 1.75, 0.18, 24), stone);
    base.position.y = 0.09;
    const ring = new T.Mesh(new T.TorusGeometry(1.25, 0.16, 10, 32), new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7 }));
    ring.position.y = 1.55;
    const swirl = new T.Mesh(new T.CircleGeometry(1.13, 24), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false }));
    swirl.position.y = 1.55;
    const sparks = [];
    for (let i = 0; i < 8; i++) {
      const s = new T.Mesh(new T.OctahedronGeometry(0.08), new T.MeshBasicMaterial({ color: 0xffffff }));
      g.add(s); sparks.push(s);
    }
    g.add(base, ring, swirl);
    this.scene.add(g);
    this.portals.push({ region, g, swirl, sparks });
    // tiang cincin kiri & kanan; bagian tengah tetap bisa dilewati
    for (const s of [-1, 1]) this.colliders.push({ x: x + s * 1.25, z, r: 0.25 });
  }

  /* ---------- UI ---------- */
  _buildUI(hud) {
    this.prompt = el('button', 'npc-prompt travel-prompt hidden', hud);
    this.prompt.addEventListener('pointerup', (e) => { e.preventDefault(); this._interact(); });
    this.prompt.addEventListener('click', (e) => { if (e.detail === 0) this._interact(); });
    this.panel = el('div', 'travel-panel hidden', hud);
    this.toast = el('div', 'travel-toast hidden', hud);
    this.fade = el('div', 'travel-fade', document.body);
    this.panel.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  }

  _open(title) {
    this.input.travelOpen = true;
    document.exitPointerLock?.();
    this.panel.textContent = '';
    const head = el('div', 'travel-head', this.panel);
    el('strong', '', head, title);
    el('button', 'travel-close', head, '✕').addEventListener('click', () => this.close());
    this.panel.classList.remove('hidden');
    this.prompt.classList.add('hidden');
  }

  close() {
    this.input.travelOpen = false;
    this.panel.classList.add('hidden');
    document.activeElement?.blur?.();
  }

  openMap() {
    this._open('Peta Dunia');
    this.panel.classList.add('map');
    const canvas = drawMap(isUnlocked);
    canvas.className = 'travel-map';
    this.panel.appendChild(canvas);
  }

  openPortal(region) {
    this._open(`Portal ${region.name}`);
    this.panel.classList.remove('map');
    for (const r of REGIONS) {
      if (r.id === region.id) continue;
      const open = isUnlocked(r.id);
      const b = el('button', 'travel-dest', this.panel);
      b.style.borderColor = r.color;
      // pratinjau sederhana: ikon + warna wilayah
      el('span', 'travel-icon', b, r.icon).style.background = r.color;
      el('span', '', b, open ? r.title : `🔒 ${r.name} — datangi dulu dengan berjalan kaki`);
      b.disabled = !open;
      b.addEventListener('click', () => this.teleport(r.id));
    }
  }

  notify(message) {
    this.toast.textContent = message;
    this.toast.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.toast.classList.add('hidden'), 4500);
  }

  /* ---------- logika ---------- */
  async teleport(id) {
    const r = REGIONS.find((q) => q.id === id);
    if (!r || this.busy || performance.now() < this.readyAt || !isUnlocked(id)) return false;
    this.busy = true;
    this.close();
    dispatchEvent(new CustomEvent('wc3d:teleport'));
    this.fade.textContent = `🌀 Menuju ${r.name}...`;
    this.fade.classList.add('on');
    try {
      await wait(450);
      await this.regions.ensure(id);
      const p = this.player, { x, z } = r.spawn;
      p.position.set(x, heightAt(x, z) + p.groundOffset, z);
      p._smoothY = p.position.y;
      p.velocityY = 0;
      p.onGround = true;
      p._wasJumping = false;
      this.terrain.updateChunks(x, z);
      this.regions.update(p.position);
      p._applyTransform();
      await wait(500);
    } catch (err) {
      console.error(err);
      this.notify('Teleportasi gagal, coba lagi.');
    } finally {
      this.fade.classList.remove('on');
      this.readyAt = performance.now() + 2000;
      this.busy = false;
    }
    return true;
  }

  _interact() {
    if (this.busy || !this.near) return;
    if (this.near.type === 'board') this.openMap();
    else this.openPortal(this.near.region);
  }

  _onKey(e) {
    if (e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
    if (e.code === 'Escape') this.close();
    if (e.code !== 'KeyE' || this.input.chatOpen || this.input.playersOpen || this.input.wardrobeOpen) return;
    if (this.input.travelOpen) this.close();
    else this._interact();
  }

  collide(pos) {
    for (const o of this.colliders) {
      const dx = pos.x - o.x, dz = pos.z - o.z, d = Math.hypot(dx, dz), min = o.r + 0.3;
      if (d < min && d > 0.001) { pos.x = o.x + (dx / d) * min; pos.z = o.z + (dz / d) * min; }
    }
  }

  update(dt) {
    const p = this.player.position;
    this.t = (this.t || 0) + dt;

    // kunjungan pertama dengan sampai di wilayahnya
    for (const r of REGIONS) {
      if (Math.hypot(p.x - r.x, p.z - r.z) < r.radius - 4 && markVisited(r.id)) {
        this.notify(`${r.icon} ${r.name} ditemukan! Portal ke wilayah ini terbuka.`);
        this._refreshBoard();
      }
    }

    let near = null;
    for (const q of this.portals) {
      const d = Math.hypot(p.x - q.region.portal.x, p.z - q.region.portal.z);
      q.g.visible = d < 170;
      q.swirl.rotation.z = this.t * 1.5;
      q.sparks.forEach((s, i) => {
        const a = this.t * 1.2 + (i * Math.PI) / 4;
        s.position.set(Math.cos(a) * 1.25, 1.55 + Math.sin(a) * 1.25, Math.sin(this.t * 3 + i) * 0.25);
      });
      if (d < PORTAL_RANGE) near = { type: 'portal', region: q.region };
    }
    if (!near && Math.hypot(p.x - BOARD_SPOT.x, p.z - BOARD_SPOT.z) < BOARD_RANGE) near = { type: 'board' };
    this.near = near;

    const menu = this.input.chatOpen || this.input.playersOpen || this.input.wardrobeOpen;
    if (menu && this.input.travelOpen) this.close();
    const show = near && !this.input.travelOpen && !menu && !this.busy;
    this.prompt.classList.toggle('hidden', !show);
    if (show) {
      const label = (near.type === 'board' ? '🗺 Lihat Peta' : '🌀 Teleportasi') + (this.input.isTouch ? '' : '  [E]');
      if (this.prompt.textContent !== label) this.prompt.textContent = label;
    }
  }
}
