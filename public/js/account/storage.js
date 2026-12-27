/** Data akun aktif. Offline: IndexedDB. Online: database server. Tidak pernah dicampur. */
import { resolveServer } from '../network/server-config.js';
let mode = null, id = null, cache = {};
const pending = new Map();

export function idb(op, key, value) {
  return new Promise((res, rej) => {
    const o = indexedDB.open('wc3d-offline', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('kv');
    o.onerror = () => rej(o.error);
    o.onsuccess = () => {
      const tx = o.result.transaction('kv', op === 'get' ? 'readonly' : 'readwrite');
      const r = op === 'get' ? tx.objectStore('kv').get(key) : tx.objectStore('kv')[op === 'add' ? 'add' : 'put'](value, key);
      tx.oncomplete = () => { o.result.close(); res(r.result); };
      tx.onabort = () => { o.result.close(); rej(tx.error); };
    };
  });
}

export async function api(route, token, body) {
  const { base } = await resolveServer();
  if (!base) throw new Error('Server Online tidak tersedia');
  const r = await fetch(`${base}/api/${route}`, { method: body ? 'POST' : 'GET', cache: 'no-store', keepalive: !!body,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) })
    .catch(() => { throw new Error('Server Online tidak tersedia'); });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Server menolak permintaan');
  return d;
}

export async function openStore(session) {
  mode = session.mode; id = session.id;
  cache = mode === 'online' ? (await api('data', id)).data : (await idb('get', 'data:' + id)) || {};
}
export const accountMode = () => mode;
export const onlineToken = () => (mode === 'online' ? id : undefined);

export const store = {
  getItem: (k) => cache[k] ?? null,
  setItem(k, v) { cache[k] = String(v); save(k); },
  removeItem(k) { delete cache[k]; save(k); }
};

function save(k) {
  if (mode === 'offline') return void idb('put', 'data:' + id, { ...cache }).catch(console.error);
  clearTimeout(pending.get(k)?.t);
  const run = () => { pending.delete(k); api('data', id, { k, v: cache[k] ?? null }).catch((e) => console.warn('Gagal menyimpan Online:', e.message)); };
  pending.set(k, { run, t: setTimeout(run, 400) });
}
globalThis.addEventListener?.('pagehide', () => { for (const p of [...pending.values()]) { clearTimeout(p.t); p.run(); } });
