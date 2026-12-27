// Pertemanan + chat pribadi. Identitas = token acak terbitan server (disimpan sebagai hash).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
module.exports = (LAN) => {
  const accounts = LAN ? null : require('./accounts-server'); // Global: identitas = sesi akun
  const file = path.join(require('./data-dir'), LAN ? 'social-lan.json' : 'social.json');
  let users = {};
  try { users = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') throw e; } // file rusak: berhenti, jangan ditimpa
  const save = () => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(users)); fs.renameSync(file + '.tmp', file); };
  const online = new Map(), hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
  const cool = new Map();
  let regs = [];
  const has = (a, x) => a.includes(x), drop = (a, x) => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); };
  const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, n);
  const send = (id, m) => online.get(id)?.forEach((ws) => ws.readyState === 1 && ws.send(JSON.stringify(m)));
  // foto hanya ikut jika pemiliknya berteman dengan peminta
  const card = (id, me) => { const u = users[id], friend = has(u.friends, me); return { id, name: u.name, avatar: u.avatar, online: online.has(id), mode: LAN ? 'LAN' : 'Global', friend, photo: friend || id === me ? u.photo : undefined }; };
  const state = (id) => {
    const u = users[id]; if (!u || !online.has(id)) return;
    send(id, { t: 'state', me: card(id, id), friends: u.friends.map((f) => ({ ...card(f, id), unread: u.unread[f] || 0 })),
      incoming: u.req.map((f) => card(f, id)), outgoing: Object.keys(users).filter((k) => has(users[k].req, id)).map((f) => card(f, id)),
      blocked: u.blocked.map((f) => card(f, id)) });
  };
  const presence = (id) => users[id].friends.forEach(state);

  return (ws) => {
    let me = null, session, hits = [], dms = [];
    const say = (text) => ws.send(JSON.stringify({ t: 'error', text }));
    const limit = (list, n, ms) => { const now = Date.now(); while (list[0] < now - ms) list.shift(); list.push(now); return list.length > n; };
    ws.on('error', () => {});
    ws.on('close', () => { if (!me) return; const s = online.get(me); s.delete(ws); if (!s.size) { online.delete(me); presence(me); } });
    ws.on('message', (raw) => {
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (!m || limit(hits, 30, 10000)) return say('Terlalu cepat, tunggu sebentar.');
      if (accounts) {
        if (m.t === 'hello' && !me) session = m.token;
        const acc = accounts.user(session);
        if (!acc) return ws.close(4001, 'login');
        if (m.t === 'hello' && !me) {
          me = 'P' + String(acc.id).padStart(6, '0');
          users[me] ||= { avatar: 0, friends: [], req: [], blocked: [], chats: {}, unread: {} };
          users[me].name = acc.name; save();
          if (!online.has(me)) online.set(me, new Set());
          online.get(me).add(ws); state(me); return presence(me);
        }
      }
      if (m.t === 'hello' && !me) {
        let token = typeof m.token === 'string' ? m.token : null, id = token && Object.keys(users).find((k) => users[k].th === hash(token));
        if (token && !id) return ws.send(JSON.stringify({ t: 'badtoken' }));
        if (!id) {
          if (limit(regs, 20, 60000)) return say('Pendaftaran sedang sibuk.');
          token = crypto.randomBytes(32).toString('hex');
          id = 'P' + crypto.randomBytes(5).toString('hex').toUpperCase();
          users[id] = { th: hash(token), name: clean(m.name, 20) || 'Pemain', avatar: 0, friends: [], req: [], blocked: [], chats: {}, unread: {} };
          save();
          ws.send(JSON.stringify({ t: 'token', token }));
        }
        me = id;
        if (!online.has(me)) online.set(me, new Set());
        online.get(me).add(ws); state(me); return presence(me);
      }
      if (!me) return;
      const u = users[me], id = typeof m.id === 'string' && Object.hasOwn(users, m.id) ? m.id : null, o = id && users[id];
      if (m.t === 'find') {
        const q = clean(m.q, 20).toLowerCase(); if (!q) return;
        const list = Object.keys(users).filter((k) => k !== me && !has(users[k].blocked, me) && (k.toLowerCase() === q || users[k].name.toLowerCase() === q)).slice(0, 10);
        return ws.send(JSON.stringify({ t: 'found', list: list.map((k) => card(k, me)) }));
      }
      if (m.t === 'avatar') { u.avatar = [0, 1, 2, 3, 4, 5].includes(m.i) ? m.i : 0; delete u.photo; }
      else if (m.t === 'photo') {
        if (typeof m.data !== 'string' || m.data.length > 14000 || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(m.data)) return say('Foto ditolak.');
        u.photo = m.data;
      } else if (!o || id === me) return say('Pemain tidak valid.');
      else if (m.t === 'add') {
        if (has(u.blocked, id) || has(o.blocked, me) || u.friends.length >= 100 || o.req.length >= 50) return say('Permintaan tidak bisa dikirim.');
        if (has(u.friends, id) || has(o.req, me) || has(u.req, id)) return say('Sudah berteman atau permintaan sudah ada.');
        if (Date.now() - (cool.get(me + id) || 0) < 60000) return say('Tunggu 1 menit sebelum mengirim ulang.');
        cool.set(me + id, Date.now()); o.req.push(me); send(id, { t: 'note', text: `${u.name} mengirim permintaan teman` });
      } else if (m.t === 'accept') {
        if (!has(u.req, id)) return;
        drop(u.req, id); u.friends.push(id); o.friends.push(me);
      } else if (m.t === 'decline') drop(u.req, id);
      else if (m.t === 'cancel') drop(o.req, me);
      else if (m.t === 'remove' || m.t === 'block') {
        drop(u.friends, id); drop(o.friends, me); drop(u.req, id); drop(o.req, me);
        if (m.t === 'block' && !has(u.blocked, id)) u.blocked.push(id);
      } else if (m.t === 'unblock') drop(u.blocked, id);
      else if (m.t === 'dm') {
        const x = clean(m.text, 300);
        if (!x) return;
        if (!has(u.friends, id)) return say('Chat hanya untuk teman.');
        if (limit(dms, 5, 5000)) return say('Pesan terlalu cepat.');
        const msg = { f: me, x, at: Date.now() };
        for (const [a, b] of [[u, id], [o, me]]) a.chats[b] = [...(a.chats[b] || []), msg].slice(-100);
        o.unread[me] = (o.unread[me] || 0) + 1;
        save(); send(me, { t: 'dm', with: id, msg }); send(id, { t: 'dm', with: me, msg }); return state(id);
      } else if (m.t === 'history' || m.t === 'clear') {
        if (m.t === 'clear') delete u.chats[id];
        delete u.unread[id]; save(); state(me);
        return ws.send(JSON.stringify({ t: 'history', with: id, list: u.chats[id] || [] }));
      } else return;
      save(); state(me); if (id) state(id); else presence(me);
    });
  };
};
