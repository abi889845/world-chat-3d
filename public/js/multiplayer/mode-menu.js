/** Menu pilih mode. Akun dan progres tidak disentuh, jadi sama di semua mode. */
import { accountMode } from '../account/storage.js';
import { STATUS, checkGlobal, health } from '../network/server-config.js';

if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});

export function chooseMode(defaultRoom) {
  if (document.getElementById('mode-menu')) return Promise.resolve(null);
  return new Promise((resolve) => {
    const box = document.createElement('div');
    box.id = 'mode-menu';
    box.className = 'auth-screen';
    box.innerHTML = `<div class="auth-card">
      <h1>PILIH MODE</h1>
      <button type="button" class="auth-submit" id="m-global" disabled>🌐 Global: memeriksa…</button>
      <button type="button" class="auth-submit" id="m-solo">🧍 Solo Mode</button>
      <p class="auth-note">📶 LAN Multiplayer (Wi-Fi / hotspot yang sama)</p>
      <label>Alamat host <input id="m-addr" placeholder="192.168.43.1:3001"></label>
      <label>Nama room <input id="m-room" maxlength="24"></label>
      <button type="button" class="auth-submit" id="m-create">Buat room</button>
      <button type="button" class="auth-submit" id="m-join">Gabung room</button>
      <p class="auth-message" id="m-msg" role="alert"></p>
      <button type="button" id="m-back">Kembali</button></div>`;
    document.body.appendChild(box);
    const $ = (id) => box.querySelector('#' + id);
    let base = location.origin;
    $('m-room').value = defaultRoom || 'main';
    const online = accountMode() === 'online';
    for (const n of online ? [$('m-solo'), $('m-addr').parentElement, $('m-room').parentElement, $('m-create'), $('m-join'), $('m-addr').parentElement.previousElementSibling] : [$('m-global')]) n.style.display = 'none';
    const done = (v) => { clearInterval(timer); box.remove(); resolve(v); };
    let busy = false, last = '', timer;
    const show = (state) => {
      $('m-global').disabled = state !== 'online';
      $('m-global').textContent = `🌐 Global: ${STATUS[state]}`;
    };
    const check = async () => {
      if (busy) return;
      busy = true;
      show(last && last !== 'online' ? 'retrying' : last || 'connecting');
      const r = await checkGlobal();
      base = r.base; last = r.state; busy = false;
      show(last);
    };
    timer = setInterval(check, 8000);
    check();
    try { $('m-addr').value = localStorage.getItem('wc3d.lanHost') || ''; } catch {}
    $('m-global').onclick = () => done({ mode: 'global', url: base, roomId: defaultRoom });
    $('m-solo').onclick = () => done({ mode: 'solo' });
    $('m-back').onclick = () => done(null);
    const lan = async (create) => {
      const say = (t) => { $('m-msg').textContent = t; };
      const addr = $('m-addr').value.trim().replace(/^\w+:\/\//, '').replace(/\/.*$/, '');
      const room = $('m-room').value.trim();
      if (!/^[\w.-]+(:\d{1,5})?$/.test(addr)) return say('Alamat host tidak valid. Contoh: 192.168.43.1:3001');
      if (!/^[\p{L}\p{M}\p{N}_-]{1,24}$/u.test(room)) return say('Nama room: 1-24 huruf, angka, - atau _.');
      if (location.protocol === 'https:' && !/^(localhost|[\w-]+\.local|\d+(\.\d+){3})(:\d+)?$/.test(addr)) return say('Pakai alamat IP host, bukan nama domain.');
      say('Menghubungi host… Jika browser meminta izin jaringan lokal, pilih Izinkan.');
      const d = await health('http://' + addr, room, 60000);
      if (!box.isConnected) return;
      if (!d?.lan) return say('Host tidak terjangkau. Cek Wi-Fi, alamat, launcher LAN, dan izin jaringan lokal (pakai Chrome/Edge terbaru).');
      if (create && d.exists) return say('Room sudah ada. Pilih "Gabung room".');
      if (!create && !d.exists) return say('Room tidak ditemukan. Cek namanya atau buat room.');
      try { localStorage.setItem('wc3d.lanHost', addr); } catch {}
      done({ mode: 'lan', url: 'http://' + addr, roomId: room });
    };
    $('m-create').onclick = () => lan(true);
    $('m-join').onclick = () => lan(false);
  });
}

export function addModeButton(hud, mode) {
  if (!hud) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'account-chip in-world';
  b.style.marginTop = '44px';
  b.textContent = '⇄ Ganti mode';
  b.onclick = async () => {
    b.blur();
    // jangan muat ulang jika halaman tidak bisa diambil lagi
    if (navigator.serviceWorker?.controller || await fetch(location.href).then((r) => r.ok, () => false)) location.reload();
    else b.textContent = 'Server halaman tidak terjangkau';
  };
  hud.appendChild(b);
}
