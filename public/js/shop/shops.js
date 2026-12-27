// 4 NPC toko + panel belanja
import * as T from 'three';
import { heightAt } from '../world/terrain.js';
import { VILLAGE } from '../world/village.js';
import { REGIONS } from '../world/regions/region-data.js';
import { inventory } from '../inventory/inventory.js';
import { wallet, buy, isOnline, loadWallet, startHeartbeat } from './wallet.js';

const WARDROBE = ['clothing_explorer_jacket', 'clothing_vest', 'clothing_batik'];
function shopList() {
  const [modern, city] = REGIONS.filter((r) => r.load);
  return [
    { name: 'Toko Pakaian Desa', x: VILLAGE.x + 6, z: VILLAGE.z + 6, color: 0x3f8f4f,
      items: ['pants_shorts', 'pants_cargo', 'shoes_sneakers', 'shoes_boots_tall', 'head_straw_hat', 'body_bandana'] },
    { name: 'Butik Sayap & Aksesori', x: modern.x - 7, z: modern.z + 7, color: 0x8a4fd0,
      items: ['back_butterfly_wings', 'head_explorer_hat', 'body_medal'] },
    { name: 'Toko Kosmetik', x: modern.x + 7, z: modern.z + 7, color: 0xd0508a,
      items: ['face_star_glasses', 'head_flower_crown'] },
    { name: 'Toko Kostum Kota', x: city.x + 7, z: city.z + 7, color: 0xc08a20, items: WARDROBE }
  ];
}

function keeper(scene, s) {
  const g = new T.Group(), m = (c) => new T.MeshStandardMaterial({ color: c });
  const part = (geo, c, x, y, z) => { const o = new T.Mesh(geo, m(c)); o.position.set(x, y, z); g.add(o); };
  part(new T.CylinderGeometry(0.28, 0.36, 1.1, 10), s.color, 0, 0.55, 0);
  part(new T.SphereGeometry(0.26, 12, 10), 0xf0c4a0, 0, 1.35, 0);
  part(new T.BoxGeometry(1.8, 0.7, 0.5), 0x7a5230, 0, 0.35, 0.75);
  part(new T.ConeGeometry(1.3, 0.5, 4), s.color, 0, 2.3, 0.3);
  for (const x of [-0.85, 0.85]) part(new T.CylinderGeometry(0.05, 0.05, 2.1), 0x5a3c22, x, 1.05, 0.3);
  g.position.set(s.x, heightAt(s.x, s.z), s.z);
  scene.add(g);
}

export function setupShops({ scene, hud, input }) {
  const shops = shopList();
  shops.forEach((s) => keeper(scene, s));
  const make = (tag, cls, parent, text) => { const n = document.createElement(tag); n.className = cls; if (tag === 'button') n.type = 'button'; if (text) n.textContent = text; parent.appendChild(n); return n; };
  const coins = make('div', 'coin-chip', hud);
  const open = make('button', 'shop-open hidden', hud, 'Buka Toko');
  const panel = make('div', 'shop-panel hidden', hud);
  let near = null, current = null, note = '', busy = false;

  const render = () => {
    coins.textContent = isOnline() ? `🪙 ${wallet.data?.coins ?? '…'}` : '🪙 —';
    if (!current) return;
    panel.textContent = '';
    const head = make('div', 'shop-head', panel);
    make('strong', '', head, `${current.name} · ${coins.textContent}`);
    make('button', '', head, '✕').onclick = close;
    if (!isOnline()) make('p', '', panel, 'Belanja memerlukan akun Online, karena saldo divalidasi server.');
    if (note) make('p', 'shop-note', panel, note);
    for (const id of current.items) {
      const item = inventory.item(id), price = wallet.data?.prices[id];
      const row = make('div', 'shop-row', panel);
      make('span', '', row, item.name);
      const owned = inventory.isOwned(id);
      const b = make('button', '', row, owned ? 'Dimiliki' : price ? `Beli 🪙${price}` : '—');
      b.disabled = owned || !price || busy;
      b.onclick = async () => {
        busy = true; render();
        try { await buy(id); note = `${item.name} masuk ke Wardrobe.`; } catch (e) { note = e.message; }
        busy = false; render();
      };
    }
    make('button', 'shop-ad', panel, '📺 Iklan — Coming Soon').disabled = true;
  };
  function close() { current = null; panel.classList.add('hidden'); input.shopOpen = false; }
  open.onclick = () => {
    current = near; note = ''; input.shopOpen = true; input.keys = {};
    document.exitPointerLock?.();
    panel.classList.remove('hidden');
    loadWallet();
    render();
  };
  panel.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  addEventListener('keydown', (e) => { if (e.code === 'Escape') close(); });
  wallet.listeners.add(render);
  startHeartbeat();
  render();
  return {
    update(pos) {
      near = shops.find((s) => Math.hypot(pos.x - s.x, pos.z - s.z) < 4) || null;
      open.classList.toggle('hidden', !near || !!current);
      if (current && near !== current) close();
    }
  };
}
