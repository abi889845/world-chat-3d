/** Pengaturan volume per akun (localStorage). Persen 0..100. */
import { store } from '../account/storage.js';

const KEY = 'wc3d_audio_v1';
export const DEFAULTS = Object.freeze({ master: 80, music: 50, ambient: 60, animal: 70, movement: 60, other: 60, muted: false });
export const SLIDERS = [
  ['master', 'Master Volume'], ['music', 'Music Volume'], ['ambient', 'Ambient Volume'],
  ['animal', 'Animal Volume'], ['movement', 'Movement Volume'], ['other', 'Other Sound Effects']
];

const clean = (d) => {
  const out = { ...DEFAULTS };
  for (const [k] of SLIDERS) if (Number.isFinite(d?.[k])) out[k] = Math.max(0, Math.min(100, Math.round(d[k])));
  out.muted = !!d?.muted;
  return out;
};

const listeners = new Set();
let values = null;

export const settings = {
  get all() {
    if (!values) {
      let saved;
      try { saved = JSON.parse(store.getItem(KEY)); } catch {}
      values = clean(saved);
    }
    return values;
  },
  set(key, value) { values = clean({ ...this.all, [key]: value }); this._commit(); },
  reset() { values = { ...DEFAULTS }; this._commit(); },
  /** volume efektif 0..1 untuk satu kategori (kurva kuadrat agar terasa merata) */
  gain(cat) {
    const v = this.all;
    if (v.muted) return 0;
    return (v.master / 100) ** 2 * (v[cat] / 100) ** 2;
  },
  onChange(fn) { listeners.add(fn); },
  _commit() {
    try { store.setItem(KEY, JSON.stringify(values)); } catch {}
    listeners.forEach((fn) => fn(values));
  }
};
