/**
 * WORLD CHAT 3D - Server (Node built-ins + ws only)
 * Run: npm install && node server.js
 */

const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');

// --lan: host jaringan lokal, port terpisah dari Global (tidak ikut diteruskan tunnel)
const LAN = process.argv.includes('--lan');
const PORT = process.env.PORT || (LAN ? 3001 : 3000);
const PRIVATE = /^(::1$|fe80:|f[cd]|(::ffff:)?(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.))/i;
const PUBLIC = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json'
};

function getLocalIPs() {
  const ips = [];
  let ifaces = {};
  try { ifaces = os.networkInterfaces(); } catch {} // sebagian Android menolaknya
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) ips.push(iface.address);
    }
  }
  return ips;
}

function serveStatic(req, res) {
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400); res.end('Bad request'); return;
  }
  if (urlPath.includes('\0')) {
    res.writeHead(400); res.end('Bad request'); return;
  }
  // WEB TEST: jangan pernah membaca alamat server produksi
  if (process.env.WC3D_TEST && urlPath === '/global.json') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{}'); }
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.normalize(path.join(PUBLIC, urlPath));
  if (!filePath.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const accounts = LAN ? null : require('./accounts-server');
const server = http.createServer((req, res) => {
  if (LAN && !PRIVATE.test(req.socket.remoteAddress)) { res.writeHead(403); return res.end(); }
  const url = new URL(req.url, 'http://x');
  if (accounts && url.pathname.startsWith('/api/')) return accounts.handle(req, res, url);
  if (url.pathname !== '/health') {
    if (!LAN) return serveStatic(req, res);
    // host LAN tidak menyajikan game, agar akun tidak terpecah ke alamat lain
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Host LAN aktif. Buka game dari website utama, pilih LAN, isi alamat ini.');
  }
  const room = url.searchParams.get('room');
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ app: 'world-chat-3d', lan: LAN, port: Number(PORT),
    ips: LAN ? getLocalIPs() : undefined, exists: room ? rooms.has(roomName(room)) : undefined }));
});

const rooms = new Map();

function getRoom(id) {
  if (!rooms.has(id)) {
    rooms.set(id, { players: new Map(), chat: [], lastChatId: 0 });
  }
  return rooms.get(id);
}

/* ---------- validasi input: semua data dari klien dianggap tidak tepercaya ---------- */
const HEX = /^#[0-9a-fA-F]{6}$/;
const ID = /^[A-Za-z0-9_-]{1,40}$/;
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const color = (v, fallback) => (typeof v === 'string' && HEX.test(v) ? v : fallback);
const ident = (v, fallback) => (typeof v === 'string' && ID.test(v) ? v : fallback);
// "ruang teman" harus menjadi room tersendiri, bukan diam-diam masuk room publik 'main'
const roomName = (v) => (typeof v === 'string' && v.trim()
  ? v.trim().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '-').substring(0, 32)
  : 'main');
const num = (v, fallback) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e5 ? v : fallback);
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().substring(0, max) : '');

const LOOK_COLORS = ['color', 'clothingColor', 'skin', 'eyeColor', 'hairColor', 'pantsColor', 'shoeColor'];
const LOOK_IDS = ['gender', 'clothing', 'hat', 'accessory', 'hairStyle', 'pants', 'shoes', 'quality'];

/* ---------- batas chat ---------- */
const CHAT_COOLDOWN = 1000;   // ms antar pesan per pemain
const CHAT_MAX = 200;         // karakter
const CHAT_REPEAT = 10000;    // pesan yang sama persis ditolak selama ini
const CHAT_HISTORY = 80;      // per room
const VISIBLE = /[^\s\p{C}\p{M}\p{Default_Ignorable_Code_Point}]/u;

/** alasan penolakan, atau null jika pesan boleh disiarkan */
function chatRejection(player, message, now) {
  if (!VISIBLE.test(message)) return { reason: 'empty' };
  const wait = CHAT_COOLDOWN - (now - (player.lastChat ?? -Infinity));
  if (wait > 0) return { reason: 'cooldown', retryIn: Math.ceil(wait) };
  if (message.toLowerCase() === player.lastText && now - player.lastChat < CHAT_REPEAT) return { reason: 'duplicate' };
  return null;
}

/** salin hanya field tampilan yang dikenal dan valid */
function cleanLook(v) {
  if (!isObj(v)) return undefined;
  const out = {};
  for (const k of LOOK_COLORS) if (color(v[k])) out[k] = v[k];
  for (const k of LOOK_IDS) if (ident(v[k])) out[k] = v[k];
  for (const [group, check] of [['accessories', ident], ['accessoryColors', color]]) {
    if (!isObj(v[group])) continue;
    out[group] = Object.fromEntries(
      Object.entries(v[group]).slice(0, 12).filter(([k, val]) => ID.test(k) && k !== '__proto__' && check(val))
    );
  }
  return out;
}

function broadcast(roomId, data, excludeWs = null) {
  const payload = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === 1 && client !== excludeWs && client.roomId === roomId) {
      client.send(payload);
    }
  });
}

const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });

const social = require('./social')(LAN);
wss.on('connection', (ws, req) => {
  if (LAN && !PRIVATE.test(req.socket.remoteAddress)) return ws.terminate();
  if (req.url === '/social') return social(ws);
  ws.playerId = null;
  ws.roomId = 'main';
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!isObj(msg) || typeof msg.type !== 'string') return;

    if (accounts && ws.token && !accounts.user(ws.token)) return ws.close(4001, 'login');
    switch (msg.type) {
      case 'join': {
        if (accounts && !accounts.user(msg.token)) return ws.close(4001, 'login');
        ws.token = msg.token;
        if (ws.playerId) return; // satu koneksi = satu pemain
        const roomId = roomName(msg.roomId);
        const room = getRoom(roomId);
        const playerId = 'p_' + crypto.randomUUID(); // ID selalu dari server
        const player = {
          id: playerId,
          name: text(msg.name, 20) || 'Traveler',
          color: color(msg.color, '#4CAF50'),
          clothing: ident(msg.clothing, 'default'),
          hat: ident(msg.hat, 'none'),
          accessory: ident(msg.accessory, 'none'),
          x: num(msg.x, 0),
          y: num(msg.y, 2),
          z: num(msg.z, 0),
          rotY: num(msg.rotY, 0),
          look: cleanLook(msg.look),
          anim: 'idle',
          lastUpdate: Date.now()
        };
        room.players.set(playerId, player);
        ws.playerId = playerId;
        ws.roomId = roomId;

        ws.send(JSON.stringify({
          type: 'welcome',
          now: Date.now(), // waktu dunia untuk siang-malam
          id: playerId,
          players: Array.from(room.players.values(), ({ lastChat, lastText, lastReject, ...pub }) => pub),
          chat: room.chat.slice(-40)
        }));

        broadcast(roomId, { type: 'playerJoin', player }, ws);
        console.log(`[${roomId}] ${player.name} joined (${room.players.size})`);
        break;
      }

      case 'state': {
        if (!ws.playerId) return;
        const room = getRoom(ws.roomId);
        const p = room.players.get(ws.playerId);
        if (!p) return;
        p.x = num(msg.x, p.x);
        p.y = num(msg.y, p.y);
        p.z = num(msg.z, p.z);
        p.rotY = num(msg.rotY, p.rotY);
        p.anim = ident(msg.anim, 'idle');
        p.model = ['reaper', 'sekar', 'penguasa', 'yami', 'mawar'].includes(msg.model) ? msg.model : '';
        p.el = ['air', 'batu', 'api', 'alam', 'es', 'angin', 'petir'].includes(msg.el) ? msg.el : '';
        p.gatk = num(msg.gatk, 0);
        p.atk = num(msg.atk, 0);
        const look = cleanLook(msg.look);
        if (look) {
          p.look = look;
          // pemain yang baru masuk memakai field ini juga
          p.color = look.clothingColor || look.color || p.color;
          for (const k of ['clothing', 'hat', 'accessory']) if (look[k]) p[k] = look[k];
        }
        p.lastUpdate = Date.now();
        broadcast(ws.roomId, {
          type: 'playerState',
          id: ws.playerId,
          x: p.x, y: p.y, z: p.z, rotY: p.rotY, anim: p.anim, model: p.model, atk: p.atk, el: p.el, gatk: p.gatk, look
        }, ws);
        break;
      }

      case 'chat': {
        if (!ws.playerId) return;
        const room = getRoom(ws.roomId);
        const p = room.players.get(ws.playerId);
        if (!p) return;
        // jangan potong emoji jadi setengah karakter
        const message = text(msg.text, CHAT_MAX).replace(/[\uD800-\uDBFF]$/, '');
        const now = performance.now(); // tidak terpengaruh perubahan jam server
        const rejected = chatRejection(p, message, now);
        if (rejected) {
          // hanya ke pengirim, dan dibatasi agar spam tidak dibalas satu per satu
          if (now - (p.lastReject ?? -Infinity) >= 200) {
            p.lastReject = now;
            ws.send(JSON.stringify({ type: 'chatRejected', ...rejected }));
          }
          return;
        }
        p.lastChat = now;
        p.lastText = message.toLowerCase();
        const chatMsg = {
          id: ++room.lastChatId,
          from: p.name,
          fromId: ws.playerId,
          text: message,
          time: Date.now()
        };
        room.chat.push(chatMsg);
        if (room.chat.length > CHAT_HISTORY) room.chat.shift();
        broadcast(ws.roomId, { type: 'chat', msg: chatMsg });
        break;
      }
    }
  });

  ws.on('close', () => {
    if (ws.playerId) {
      const room = getRoom(ws.roomId);
      room.players.delete(ws.playerId);
      if (!room.players.size && ws.roomId !== 'main') rooms.delete(ws.roomId);
      broadcast(ws.roomId, { type: 'playerLeave', id: ws.playerId });
      console.log(`[${ws.roomId}] left (${room.players.size})`);
    }
  });

  ws.on('error', () => {});
});

// Buang HANYA koneksi yang benar-benar putus. Tab di latar belakang berhenti
// mengirim posisi, tetapi tetap membalas ping, jadi pemainnya tidak dihapus.
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; } // 'close' menghapus pemain
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log('========================================');
  console.log('  WORLD CHAT 3D  —  Server running');
  console.log('========================================');
  console.log(`  Local:   http://localhost:${PORT}`);
  ips.forEach(ip => console.log(`  LAN:     http://${ip}:${PORT}`));
  console.log('========================================');
  console.log(LAN ? 'HOST LAN: isi alamat LAN di atas pada menu LAN di website utama.' : 'Buka alamat LAN di perangkat lain');
  console.log('yang terhubung ke Wi-Fi / hotspot yang sama.');
  console.log('========================================');
});
