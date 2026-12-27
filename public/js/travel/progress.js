/** Wilayah yang sudah dikunjungi. Sementara di localStorage; nanti dipindah ke server. */
import { REGIONS } from '../world/regions/region-data.js';
import { store } from '../account/storage.js';

const KEY = 'wc3d_visited_v1';
let visited;
try { visited = new Set(JSON.parse(store.getItem(KEY)) || []); } catch { visited = new Set(); }
visited.add('desa1');

export const isUnlocked = (id) => visited.has(id);

/** true hanya pada kunjungan pertama */
export function markVisited(id) {
  if (visited.has(id) || !REGIONS.some((r) => r.id === id)) return false;
  visited.add(id);
  try { store.setItem(KEY, JSON.stringify([...visited])); } catch {}
  return true;
}
