// Backup & pemulihan. `node backup.js` = daftar, `node backup.js buat`, `node backup.js pulihkan <nama>`
const fs = require('fs'), path = require('path');
const { DatabaseSync } = require('node:sqlite');
const KEEP = 56; // 14 hari bila tiap 6 jam

function snapshot(dir, tag = '') {
  const name = new Date().toISOString().replace(/[:.]/g, '-') + tag, root = path.join(dir, 'backups');
  const tmp = path.join(root, '.tmp-' + name);
  fs.mkdirSync(tmp, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'accounts.db'));
  db.prepare('VACUUM INTO ?').run(path.join(tmp, 'accounts.db')); db.close();
  for (const f of ['social.json', 'social-lan.json', 'uploads']) if (fs.existsSync(path.join(dir, f))) fs.cpSync(path.join(dir, f), path.join(tmp, f), { recursive: true });
  fs.renameSync(tmp, path.join(root, name)); // folder backup hanya muncul bila lengkap
  list(dir).slice(0, -KEEP).forEach((n) => fs.rmSync(path.join(root, n), { recursive: true, force: true }));
  return name;
}
const list = (dir) => fs.readdirSync(path.join(dir, 'backups'), { withFileTypes: true })
  .filter((e) => e.isDirectory() && /^\d{4}-/.test(e.name)).map((e) => e.name).sort();

function restore(dir, name) {
  if (!list(dir).includes(name)) throw new Error('Backup tidak ditemukan: ' + name);
  const src = path.join(dir, 'backups', name);
  const check = new DatabaseSync(path.join(src, 'accounts.db'));
  const ok = check.prepare('PRAGMA integrity_check').get().integrity_check; check.close();
  if (ok !== 'ok') throw new Error('Backup rusak, dibatalkan');
  const safety = snapshot(dir, '-sebelum-pulih');
  for (const f of ['accounts.db', 'accounts.db-journal', 'accounts.db-wal', 'accounts.db-shm', 'social.json', 'social-lan.json', 'uploads'])
    fs.rmSync(path.join(dir, f), { recursive: true, force: true });
  fs.cpSync(src, dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'accounts.db')); db.exec('DELETE FROM sessions'); db.close();
  return safety;
}
module.exports = { snapshot, list, restore };

if (require.main === module) (async () => {
  const dir = require('./data-dir'), [cmd, name] = process.argv.slice(2);
  if (cmd === 'buat') console.log('Dibuat:', snapshot(dir));
  else if (cmd === 'pulihkan') {
    const running = await fetch(`http://127.0.0.1:${process.env.PORT || 3000}/health`).then(() => true, () => false);
    if (running) throw new Error('Matikan server dulu (STOP SERVER.bat)');
    console.log('Dipulihkan. Cadangan keadaan sebelumnya:', restore(dir, name));
  } else console.log(list(dir).join('\n') || 'Belum ada backup');
})().catch((e) => { console.error(e.message); process.exit(1); });
