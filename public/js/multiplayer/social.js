/** Panel teman, profil, dan chat pribadi. Semua teks lewat textContent. */
import { resolveServer } from '../network/server-config.js';
import { onlineToken, store } from '../account/storage.js';
const AV = ['🙂', '😎', '🦊', '🐱', '🐼', '🤖'];
const h = (tag, parent, text, on) => { const n = document.createElement(tag); if (text) n.textContent = text; if (on) { n.onclick = on; n.type = 'button'; } parent?.appendChild(n); return n; };
const CSS = '.soc-btn{position:absolute;right:10px;top:40%;z-index:30}.soc{position:absolute;right:8px;top:12%;width:min(300px,88vw);max-height:65%;overflow:auto;z-index:48;background:#101a30ee;color:#fff;border-radius:14px;padding:10px;font-size:13px;pointer-events:auto}.soc button{margin:2px;padding:5px 8px;border:0;border-radius:8px;background:#2f4d8a;color:#fff}.soc input{max-width:100%;padding:6px;border-radius:8px;border:0}.soc .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}.soc img{width:32px;height:32px;border-radius:50%}.soc p{margin:4px 0;overflow-wrap:anywhere}';

export function initSocial(hud, { url, name, mode }) {
  h('style', document.head, CSS);
  const open = h('button', hud, '👥', () => { panel.hidden = !panel.hidden; render(); });
  open.className = 'hud-btn soc-btn';
  const panel = h('div', hud); panel.className = 'soc'; panel.hidden = true;
  for (const e of ['keydown', 'keyup', 'pointerdown', 'touchstart', 'wheel']) panel.addEventListener(e, (x) => x.stopPropagation());
  const key = mode === 'global' ? 'wc3d_social' : 'wc3d_social:' + url.replace(/[^\w.:-]/g, '');
  let ws, data, view = 'friends', target, found = [], chat = [], note = '';
  const send = (m) => ws?.readyState === 1 && (ws.send(JSON.stringify(m)), true);
  // jangan bangun ulang panel saat jari/mouse masih menekan tombol: klik akan hilang
  let holding = false, dirty = false;
  panel.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) { holding = true; e.preventDefault(); } }, true);
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { if (!holding) return; holding = false; setTimeout(() => dirty && render(), 60); });
  const connect = async () => {
    if (mode === 'global') url = (await resolveServer()).base || url;
    ws = new WebSocket(url.replace(/^http/, 'ws') + '/social');
    const hello = () => send({ t: 'hello', name, token: mode === 'global' ? onlineToken() : store.getItem(key) || undefined });
    ws.onopen = hello;
    ws.onclose = (e) => { data = null; render(); if (e.code !== 4001) setTimeout(connect, 3000); };
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.t === 'token') store.setItem(key, m.token);
      else if (m.t === 'badtoken') { note = 'Data server berubah, identitas sosial baru dibuat.'; store.removeItem(key); hello(); }
      else if (m.t === 'state') data = m;
      else if (m.t === 'found') { found = m.list; note = found.length ? '' : 'Tidak ditemukan.'; }
      else if (m.t === 'history' && m.with === target) chat = m.list;
      else if (m.t === 'dm') {
        if (!panel.hidden && view === 'chat' && m.with === target) send({ t: 'history', id: target });
        else note = 'Pesan pribadi baru';
      } else if (m.t === 'error' || m.t === 'note') note = m.text;
      render();
    };
  };
  const go = (v, id) => { view = v; target = id; note = ''; if (v === 'chat') { chat = []; send({ t: 'history', id }); } render(); };
  const act = (p, label, t, id, ask) => h('button', p, label, () => { if (!ask || confirm(ask)) send({ t, id }); });
  const face = (p, u) => { if (u.photo) h('img', p).src = u.photo; else h('span', p, AV[u.avatar] || AV[0]); };
  const row = (u, extra = '') => { const r = h('div', panel); r.className = 'row'; face(r, u); h('button', r, `${u.name} ${u.online ? '🟢 ' + u.mode : '⚪ Offline'}${extra}`, () => go('profile', u.id)); return r; };
  const all = () => [...data.friends, ...data.incoming, ...data.outgoing, ...data.blocked, ...found];
  function render() {
    const n = data ? data.incoming.length + data.friends.reduce((s, f) => s + f.unread, 0) : 0;
    open.textContent = n ? `👥 ${n}` : '👥';
    if (panel.hidden) return;
    if (holding) { dirty = true; return; }
    dirty = false;
    const old = panel.querySelector('input:not([type=file])'), draft = old?.value || '', focus = old && old === document.activeElement, was = panel.dataset.v;
    panel.textContent = ''; panel.dataset.v = view + target;
    for (const [v, l] of [['friends', 'Teman'], ['requests', `Permintaan${data?.incoming.length ? ` (${data.incoming.length})` : ''}`], ['find', 'Cari'], ['me', 'Saya']]) h('button', panel, l, () => go(v));
    if (note) h('p', panel, note);
    if (!data) return h('p', panel, 'Menghubungi server teman…');
    let input, submit;
    if (view === 'friends') { if (!data.friends.length) h('p', panel, 'Belum ada teman.'); data.friends.forEach((u) => act(row(u, u.unread ? ` (${u.unread})` : ''), '💬', 'x').onclick = () => go('chat', u.id)); }
    if (view === 'requests') {
      data.incoming.forEach((u) => { const r = row(u); act(r, 'Terima', 'accept', u.id); act(r, 'Tolak', 'decline', u.id); });
      data.outgoing.forEach((u) => act(row(u, ' (terkirim)'), 'Batalkan', 'cancel', u.id));
    }
    if (view === 'find') {
      input = h('input', panel); input.placeholder = 'Username atau Player ID';
      submit = () => send({ t: 'find', q: input.value });
      h('button', panel, 'Cari', submit);
      found.forEach((u) => row(u, ` · ${u.id}`));
    }
    if (view === 'me') {
      face(panel, data.me); h('p', panel, `${data.me.name} · ID: ${data.me.id}`);
      AV.forEach((a, i) => h('button', panel, a, () => send({ t: 'avatar', i })));
      h('p', panel, 'Foto galeri (hanya terlihat oleh teman):');
      const f = h('input', panel); f.type = 'file'; f.accept = 'image/jpeg,image/png,image/webp';
      f.onchange = async () => {
        const file = f.files[0];
        try {
          if (!file || file.size > 5e6 || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw 0;
          const img = await createImageBitmap(file), s = Math.min(img.width, img.height), c = document.createElement('canvas');
          c.width = c.height = 96;
          c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 96, 96);
          send({ t: 'photo', data: c.toDataURL('image/jpeg', 0.75) });
        } catch { note = 'Pakai JPG, PNG, atau WebP maksimal 5 MB.'; render(); }
      };
      h('p', panel, 'Diblokir:');
      data.blocked.forEach((u) => act(row(u), 'Buka blokir', 'unblock', u.id));
    }
    if (view === 'profile') {
      const u = all().find((x) => x.id === target);
      if (!u) return go('friends');
      face(panel, u); h('p', panel, `${u.name} · ID: ${u.id}`); h('p', panel, u.online ? 'Online' : 'Offline');
      if (data.friends.some((x) => x.id === u.id)) { h('button', panel, 'Chat', () => go('chat', u.id)); act(panel, 'Hapus teman', 'remove', u.id, 'Hapus teman ini?'); }
      else if (!data.blocked.some((x) => x.id === u.id)) act(panel, 'Add Friend', 'add', u.id);
      act(panel, 'Blokir', 'block', u.id, 'Blokir pemain ini?');
    }
    if (view === 'chat') {
      const u = data.friends.find((x) => x.id === target);
      if (!u) return go('friends');
      row(u);
      chat.forEach((c) => h('p', panel, `${c.f === target ? u.name : 'Saya'} [${new Date(c.at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}]: ${c.x}`));
      input = h('input', panel); input.maxLength = 300; input.placeholder = 'Pesan pribadi';
      submit = () => { if (input.value.trim() && send({ t: 'dm', id: target, text: input.value })) input.value = ''; };
      h('button', panel, 'Kirim', submit);
      act(panel, 'Hapus percakapan', 'clear', target, 'Hapus percakapan dari akun ini?');
    }
    if (input) {
      if (was === view + target) input.value = draft;
      input.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      if (focus) input.focus();
      if (view === 'chat') panel.scrollTop = panel.scrollHeight;
    }
  }
  connect();
}
