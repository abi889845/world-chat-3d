/** Alamat server Global dinamis. global.json.configUrl (tetap) -> { "serverUrl": "https://..." } */
export const STATUS = {
  connecting: 'Menghubungkan ke server…', online: 'Server online', offline: 'Server offline',
  failed: 'Gagal menghubungkan', retrying: 'Mencoba menghubungkan kembali…'
};

/** hanya origin HTTPS yang valid; selain itu null */
export function httpsOrigin(v) {
  try {
    const u = new URL(String(v).trim());
    return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.') ? u.origin : null;
  } catch { return null; }
}

async function getJson(url, wait = 5000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), wait);
  try {
    const r = await fetch(url, { cache: 'no-store', signal: ctl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

/** -> { base, state: 'ok' | 'offline' | 'failed' }. URL lama tidak pernah disimpan. */
export async function resolveServer() {
  let local = {};
  try { local = await getJson('global.json'); } catch {}
  if (local.configUrl) {
    const src = httpsOrigin(local.configUrl) && new URL(local.configUrl);
    if (!src) return { base: null, state: 'failed' };
    src.searchParams.set('t', Date.now());
    try {
      const d = await getJson(src.href);
      if (!d.serverUrl) return { base: null, state: 'offline' };
      const base = httpsOrigin(d.serverUrl);
      return { base, state: base ? 'ok' : 'failed' };
    } catch { return { base: null, state: 'failed' }; }
  }
  // belum ada sumber konfigurasi: perilaku lama (server yang menyajikan halaman)
  if (!local.url || local.url === 'auto') return { base: location.origin, state: 'ok' };
  const base = httpsOrigin(local.url);
  return { base, state: base ? 'ok' : 'failed' };
}

export async function health(base, room, wait = 4000) {
  try {
    const d = await getJson(`${base}/health${room ? '?room=' + encodeURIComponent(room) : ''}`, wait);
    return d.app === 'world-chat-3d' ? d : null;
  } catch { return null; }
}

export async function checkGlobal() {
  const { base, state } = await resolveServer();
  if (!base) return { base, state };
  const d = await health(base);
  return { base, state: d && !d.lan ? 'online' : 'offline' };
}
