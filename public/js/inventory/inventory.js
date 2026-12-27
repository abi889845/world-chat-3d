/**
 * Inventory lokal SEMENTARA (pengembangan). Belum aman dari manipulasi.
 *
 * Nanti untuk Node.js: buat store dengan bentuk yang sama lalu panggil
 * inventory.useStore(store). Server menjadi sumber kebenaran kepemilikan.
 *   store.load()          -> Promise<string[]>  id item yang dibuka (di luar starter)
 *   store.save(ids)       -> Promise<void>      (versi server: grant divalidasi di server)
 */
import { ITEMS, CATEGORIES } from './item-catalog.js';
import { store } from '../account/storage.js';

const KEY = 'wc3d_inventory_v1';
const byId = new Map(ITEMS.map((i) => [i.id, i]));

const localStore = {
  async load() { return readLocal(); },
  async save(ids) { try { store.setItem(KEY, JSON.stringify(ids)); } catch {} }
};
function readLocal() {
  try { const v = JSON.parse(store.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}

class Inventory {
  constructor() {
    this.store = localStore;
    this.unlocked = new Set(readLocal().filter((id) => byId.has(id)));
    this.listeners = new Set();
    this.bought = new Set(); // pembelian dari server, tidak disimpan di klien
  }

  async useStore(store) {
    this.store = store;
    this.unlocked = new Set((await store.load()).filter((id) => byId.has(id)));
    this._emit();
  }

  item(id) { return byId.get(id) || null; }
  find(category, value) { return byId.get(`${category}_${value}`) || null; }
  list(category) { return ITEMS.filter((i) => !category || i.category === category); }

  isOwned(id) { return this.isEarned(id) || this.bought.has(id); }
  /** tanpa barang belian, agar membeli tidak menyelesaikan achievement koleksi */
  isEarned(id) { return !!byId.get(id)?.starter || this.unlocked.has(id); }
  setBought(ids) { if (ids.length === this.bought.size && ids.every((i) => this.bought.has(i))) return; this.bought = new Set(ids.filter((i) => byId.has(i))); this._emit(); }
  ownedCount() { return ITEMS.filter((i) => this.isOwned(i.id)).length; }

  /** true hanya jika item baru saja dibuka (hadiah tidak diberikan dua kali) */
  unlock(id) {
    if (!byId.has(id) || this.isEarned(id)) return false;
    this.unlocked.add(id);
    this._commit();
    return true;
  }

  lock(id) {
    if (!this.unlocked.delete(id)) return false;
    this._commit();
    return true;
  }

  /** ganti item terkunci/tak dikenal yang sedang dipakai dengan item dasar */
  sanitize(cfg) {
    const out = { ...cfg, accessories: { ...cfg.accessories } };
    for (const c of CATEGORIES) {
      const target = c.slot ? out.accessories : out;
      const key = c.slot || c.key;
      const value = target[key];
      const item = this.find(c.id, value);
      if (value === 'none' && c.slot) continue;
      if (!item || !this.isOwned(item.id)) target[key] = c.fallback;
    }
    return out;
  }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _commit() { this.store.save([...this.unlocked]); this._emit(); }
  _emit() { this.listeners.forEach((fn) => fn()); }
}

export const inventory = new Inventory();
