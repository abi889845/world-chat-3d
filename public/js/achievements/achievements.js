/** Progres achievement lokal. Untuk Node.js nanti: ganti `store` (load/save) dengan versi server. */
import { ACHIEVEMENTS, COLLECTION } from './achievement-data.js';
import { inventory } from '../inventory/inventory.js';
import { REGIONS } from '../world/regions/region-data.js';
import { isUnlocked } from '../travel/progress.js';
import { store as akun } from '../account/storage.js';

const KEY = 'wc3d_achievements_v1';
export const store = {
  load() { try { return JSON.parse(akun.getItem(KEY)) || {}; } catch { return {}; } },
  save(data) { try { akun.setItem(KEY, JSON.stringify(data)); } catch {} }
};

export class Achievements {
  constructor({ npcIds, onComplete }) {
    const d = store.load();
    this.data = { distance: 0, time: 0, night: 0, sunrise: 0, npcs: [], secrets: [], done: {}, friends: [], ...d };
    this.npcIds = new Set(npcIds);
    this.onComplete = onComplete;
    this.dev = new URLSearchParams(location.search).has('dev'); // item uji tidak dihitung
    this.timer = 0;
    // hadiah yang sudah diraih selalu tersedia (unlock tidak menggandakan)
    for (const a of ACHIEVEMENTS) if (this.data.done[a.id]) a.rewards.forEach((id) => inventory.unlock(id));
    addEventListener('pagehide', () => this.save());
    document.addEventListener('visibilitychange', () => { this.last = 0; if (document.hidden) this.save(); });
  }

  values() {
    const d = this.data;
    return {
      distance: d.distance, time: d.time, night: d.night, sunrise: d.sunrise,
      regions: REGIONS.filter((r) => isUnlocked(r.id)).length,
      secrets: d.secrets.length,
      npc: [...new Set(d.npcs)].filter((id) => this.npcIds.has(id)).length,
      items: this.dev ? 0 : inventory.unlocked.size,
      set: this.dev ? 0 : COLLECTION.filter((id) => inventory.isEarned(id)).length
    };
  }

  target(a) { return a.target === 'npc' ? this.npcIds.size : a.target; }

  addOnce(list, id) {
    if (this.data[list].includes(id)) return false;
    this.data[list].push(id);
    this.check(); this.save();
    return true;
  }

  /** walked = meter yang ditempuh pemain dengan berjalan pada frame ini */
  update(walked) {
    const now = performance.now(), dt = this.last ? Math.min(1, (now - this.last) / 1000) : 0;
    this.last = now;
    this.data.distance += walked;
    this.data.time += dt;
    if ((this.timer += dt) < 1) return;
    this.timer = 0;
    const h = new Date().getHours();
    if (h >= 18 || h < 5) this.data.night = 1;
    if (h >= 5 && h < 7) this.data.sunrise = 1;
    this.check();
    if ((this.ticks = (this.ticks || 0) + 1) % 5 === 0) this.save();
  }

  check() {
    let again = true;
    while (again) { // hadiah bisa menyelesaikan achievement kolektor
      again = false;
      const v = this.values();
      for (const a of ACHIEVEMENTS) {
        const t = this.target(a);
        if (a.locked || this.data.done[a.id] || t < 1 || v[a.stat] < t) continue;
        this.data.done[a.id] = Date.now();
        this.save();
        a.rewards.forEach((id) => inventory.unlock(id));
        this.onComplete?.(a);
        dispatchEvent(new CustomEvent('wc3d:achievement'));
        again = true;
      }
    }
  }

  save() { store.save(this.data); }
}
