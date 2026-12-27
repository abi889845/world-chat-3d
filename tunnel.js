// Menjalankan Cloudflare Quick Tunnel dan mempublikasikan URL terbaru ke sumber konfigurasi (GitHub Gist)
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const dir = require('./data-dir'), PORT = process.env.PORT || 3000;
const own = path.join(process.env.USERPROFILE || '', 'OneDrive', 'Documents', 'website', 'cloudflared', 'cloudflared-windows-amd64.exe');
const bin = process.env.CLOUDFLARED || (fs.existsSync(own) ? own : 'cloudflared');
let current = '', queue = Promise.resolve();

async function publish(serverUrl) {
  const body = JSON.stringify({ serverUrl, updatedAt: new Date().toISOString() });
  fs.writeFileSync(path.join(dir, 'server.json'), body);
  let cfg;
  try { cfg = JSON.parse(fs.readFileSync(path.join(dir, 'publish.json'), 'utf8')); }
  catch { return console.log('publish.json belum ada/tidak valid, URL tidak dipublikasikan:', serverUrl || '(offline)'); }
  for (let i = 0; i < 5 && serverUrl === current; i++) {
    try {
      const r = await fetch('https://api.github.com/gists/' + cfg.gistId, { method: 'PATCH', signal: AbortSignal.timeout(10000),
        headers: { Authorization: 'Bearer ' + cfg.token, 'User-Agent': 'wc3d' }, body: JSON.stringify({ files: { 'server.json': { content: body } } }) });
      if (r.ok) return console.log('URL dipublikasikan:', serverUrl || '(offline)');
      console.error('Gagal publikasi: HTTP', r.status);
    } catch (e) { console.error('Gagal publikasi:', e.message); }
    await new Promise((ok) => setTimeout(ok, 5000));
  }
}
const set = (u) => { if (u !== current) { current = u; queue = queue.then(() => publish(u)); } };

function start() {
  const p = spawn(bin, ['tunnel', '--protocol', 'http2', '--url', 'http://localhost:' + PORT]);
  const read = (d) => { process.stdout.write(d); const m = String(d).match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/); if (m) set(m[0]); };
  p.stdout.on('data', read); p.stderr.on('data', read);
  p.on('error', (e) => console.error('cloudflared tidak bisa dijalankan:', e.message));
  p.on('close', () => { set(''); setTimeout(start, 10000); });
}
start();
