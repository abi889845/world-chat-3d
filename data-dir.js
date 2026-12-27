// Lokasi data permanen, di luar folder proyek (ubah lewat env WC3D_DATA)
const fs = require('fs'), path = require('path'), os = require('os');
const dir = path.resolve(process.env.WC3D_DATA || (process.env.WC3D_TEST ? path.join(os.homedir(), 'WORLD-CHAT-TEST-DATA') : null) || (process.platform === 'win32' && fs.existsSync('D:\\') ? 'D:\\WORLD-CHAT-DATA' : path.join(os.homedir(), 'WORLD-CHAT-DATA')));
if ((dir + path.sep).startsWith(__dirname + path.sep)) throw new Error('WC3D_DATA harus di luar folder proyek');
for (const d of ['backups', 'uploads', 'logs']) fs.mkdirSync(path.join(dir, d), { recursive: true });
module.exports = dir;
