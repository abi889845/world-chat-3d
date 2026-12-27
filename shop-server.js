// Koin, pembelian, dan kepemilikan: server adalah sumber kebenaran (akun Online)
const { REWARDS, PRICES } = require('./shop-data');
const PER_COIN = 120000;  // 2 menit aktif = 1 koin
const AFK = 60000;        // diam lebih dari 1 menit = AFK
const MAX_GAP = 20000;    // jeda antar detak yang lebih panjang tidak dihitung penuh

module.exports = (db) => {
  db.exec(`CREATE TABLE IF NOT EXISTS wallets(uid INTEGER PRIMARY KEY, coins INTEGER NOT NULL DEFAULT 0 CHECK(coins>=0), active_ms INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS claims(uid INTEGER, ach TEXT, at INTEGER, PRIMARY KEY(uid,ach));
  CREATE TABLE IF NOT EXISTS purchases(uid INTEGER, item TEXT, price INTEGER, at INTEGER, PRIMARY KEY(uid,item));`);
  const q = (s) => db.prepare(s);
  const last = new Map(); // detak terakhir per akun (banyak tab tidak menggandakan waktu)
  const tx = (fn) => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } };
  const row = (uid) => { q('INSERT OR IGNORE INTO wallets(uid) VALUES(?)').run(uid); return q('SELECT coins,active_ms FROM wallets WHERE uid=?').get(uid); };
  const add = (uid, n) => q('UPDATE wallets SET coins=coins+? WHERE uid=?').run(n, uid);

  function claim(uid) {
    let done = {};
    try { done = JSON.parse(q("SELECT v FROM data WHERE uid=? AND k='wc3d_achievements_v1'").get(uid)?.v || '{}').done || {}; } catch {}
    for (const [ach, coins] of Object.entries(REWARDS)) {
      if (!Object.hasOwn(done, ach)) continue;
      if (q('INSERT OR IGNORE INTO claims VALUES(?,?,?)').run(uid, ach, Date.now()).changes) add(uid, coins);
    }
  }
  const view = (uid) => ({ ...row(uid), owned: q('SELECT item FROM purchases WHERE uid=?').all(uid).map((r) => r.item), prices: PRICES, rewards: REWARDS });
  const wallet = (uid) => tx(() => { row(uid); claim(uid); return view(uid); });

  function beat(uid, idle, now = Date.now()) {
    const prev = last.get(uid);
    last.set(uid, now);
    const gap = prev ? Math.max(0, Math.min(MAX_GAP, now - prev)) : 0;
    const active = typeof idle === 'number' && idle >= 0 && idle <= AFK ? gap : 0;
    return tx(() => {
      const w = row(uid), total = w.active_ms + active;
      q('UPDATE wallets SET active_ms=? WHERE uid=?').run(total, uid);
      add(uid, Math.floor(total / PER_COIN) - Math.floor(w.active_ms / PER_COIN));
      claim(uid);
      return view(uid);
    });
  }

  function buy(uid, item) {
    if (typeof item !== 'string' || !Object.hasOwn(PRICES, item)) return { error: 'Barang tidak dijual' };
    return tx(() => {
      const w = row(uid), price = PRICES[item];
      if (q('SELECT 1 FROM purchases WHERE uid=? AND item=?').get(uid, item)) return { error: 'Barang sudah dimiliki' };
      if (w.coins < price) return { error: 'Koin tidak cukup' };
      add(uid, -price);
      q('INSERT INTO purchases VALUES(?,?,?,?)').run(uid, item, price, Date.now());
      return view(uid);
    });
  }
  return { wallet, beat, buy };
};
