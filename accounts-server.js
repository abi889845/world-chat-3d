// Akun Online: SQLite di luar folder proyek (atur lewat env WC3D_DATA)
const path = require('path'), crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const dir = require('./data-dir'), { snapshot } = require('./backup');
const db = new DatabaseSync(path.join(dir, 'accounts.db'));
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE, salt TEXT, hash TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid INTEGER, exp INTEGER);
CREATE TABLE IF NOT EXISTS data(uid INTEGER, k TEXT, v TEXT, PRIMARY KEY(uid,k));`);
const q = (s) => db.prepare(s);
const sha = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
const scrypt = (p, s) => crypto.scryptSync(p, s, 64).toString('hex');
const user = (token) => q('SELECT u.id,u.name FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=? AND s.exp>?').get(sha(token), Date.now());
q('DELETE FROM sessions WHERE exp<?').run(Date.now());
function backup() { try { snapshot(dir); } catch (e) { console.error('Backup gagal:', e.message); } }
backup(); setInterval(backup, 6 * 3600e3).unref();
console.log('Database akun:', dir);
const shop = require('./shop-server')(db);
const fails = new Map();

// progres tidak pernah mundur: angka = terbesar, daftar = gabungan, tanggal selesai pertama dipertahankan
function mergeAch(old, next) {
  const out = { ...old, ...next };
  for (const [k, v] of Object.entries(old)) {
    if (typeof v === 'number') out[k] = Math.max(v, Number(next[k]) || 0);
    else if (Array.isArray(v)) out[k] = [...new Set([...v, ...(Array.isArray(next[k]) ? next[k] : [])])];
  }
  out.done = { ...next.done, ...old.done };
  return out;
}

function handle(req, res, url) {
  const send = (code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' });
    res.end(JSON.stringify(body));
  };
  if (req.method === 'OPTIONS') return send(204, {});
  let raw = '';
  req.on('data', (c) => { raw += c; if (raw.length > 30000) req.destroy(); });
  req.on('end', () => {
    try {
      const b = raw ? JSON.parse(raw) : {}, route = url.pathname.slice(5);
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      if (req.method === 'POST' && (route === 'register' || route === 'login')) {
        const name = String(b.username || ''), pass = String(b.password || '');
        if (!/^\w{3,16}$/.test(name) || pass.length < 6 || pass.length > 100) return send(400, { error: 'Nama 3–16 karakter, password minimal 6' });
        const key = name.toLowerCase(), f = fails.get(key);
        if (f && f.n >= 8 && Date.now() - f.t < 300000) return send(429, { error: 'Terlalu banyak percobaan, tunggu 5 menit' });
        let u = q('SELECT * FROM users WHERE name=?').get(name);
        if (route === 'register') {
          if (u) return send(409, { error: 'Nama akun Online sudah dipakai' });
          const salt = crypto.randomBytes(16).toString('hex');
          q('INSERT INTO users(name,salt,hash) VALUES(?,?,?)').run(name, salt, scrypt(pass, salt));
          u = q('SELECT * FROM users WHERE name=?').get(name);
        } else if (!u || !crypto.timingSafeEqual(Buffer.from(u.hash, 'hex'), Buffer.from(scrypt(pass, u.salt), 'hex'))) {
          fails.set(key, { n: (f?.n || 0) + 1, t: Date.now() });
          return send(401, { error: 'Nama akun atau password Online salah' });
        }
        fails.delete(key);
        const t = crypto.randomBytes(32).toString('hex');
        q('INSERT INTO sessions VALUES(?,?,?)').run(sha(t), u.id, Date.now() + 30 * 864e5);
        return send(200, { token: t, username: u.name });
      }
      const me = user(token);
      if (!me) return send(401, { error: 'Sesi tidak valid, login ulang' });
      if (route === 'logout') { q('DELETE FROM sessions WHERE token=?').run(sha(token)); return send(200, {}); }
      if (route === 'wallet') return send(200, shop.wallet(me.id));
      if (route === 'wallet/beat' && req.method === 'POST') return send(200, shop.beat(me.id, b.idle));
      if (route === 'wallet/buy' && req.method === 'POST') { const r = shop.buy(me.id, b.item); return send(r.error ? 409 : 200, r); }
      if (route !== 'data') return send(404, {});
      if (req.method === 'POST') {
        if (!/^wc3d[\w:.-]{0,60}$/.test(b.k) || typeof b.v !== 'string' && b.v !== null) return send(400, { error: 'Data ditolak' });
        let v = b.v;
        if (b.k === 'wc3d_achievements_v1' && v) { // yang sudah diraih tidak bisa ditimpa/dihapus
          const old = q('SELECT v FROM data WHERE uid=? AND k=?').get(me.id, b.k);
          v = JSON.stringify(mergeAch(JSON.parse(old?.v || '{}'), JSON.parse(v)));
        }
        if (v === null) q('DELETE FROM data WHERE uid=? AND k=?').run(me.id, b.k);
        else q('INSERT OR REPLACE INTO data VALUES(?,?,?)').run(me.id, b.k, v);
        return send(200, {});
      }
      send(200, { username: me.name, data: Object.fromEntries(q('SELECT k,v FROM data WHERE uid=?').all(me.id).map((r) => [r.k, r.v])) });
    } catch (e) { console.error(e.message); send(400, { error: 'Permintaan tidak valid' }); }
  });
}
module.exports = { handle, user, dir };
