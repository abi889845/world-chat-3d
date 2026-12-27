# Revisi 9: data, akun, jaringan

## Lokasi
`D:\WORLD-CHAT-DATA\` (tanpa D:, folder `WORLD-CHAT-DATA` di home; ubah lewat env `WC3D_DATA`):
accounts.db, social.json, social-lan.json, uploads\, backups\<waktu>\, server.json, publish.json.
Akun Offline tetap di IndexedDB perangkat pemain dan TIDAK ikut backup PC.

## Menjalankan
Node.js 22.13+, lalu START SERVER.bat (server + tunnel.js). Jika cloudflared dipindah, set env `CLOUDFLARED`.
LAN: START LAN.bat.

## Backup dan pemulihan
Otomatis saat server Global mulai dan tiap 6 jam (56 salinan terakhir).
- `node backup.js` (daftar), `node backup.js buat`
- Matikan server, lalu `node backup.js pulihkan <nama>`. Keadaan sebelumnya disimpan dulu; semua pemain harus login ulang.
Backup berada di disk yang sama: salin juga ke drive lain. publish.json (berisi token) tidak dibackup.

## Yang harus Anda siapkan
1. Buat Gist di GitHub berisi file `server.json` dengan isi {"serverUrl":""}.
2. Buat token GitHub dengan izin Gist saja. Simpan di `D:\WORLD-CHAT-DATA\publish.json`:
   {"gistId":"...","token":"..."}   (jangan pernah dimasukkan ke ZIP atau GitHub)
3. Isi `configUrl` di public/global.json dengan URL raw Gist TANPA kode commit:
   https://gist.githubusercontent.com/<user>/<gistId>/raw/server.json
   lalu unggah sekali ke GitHub Pages.
Catatan: URL raw GitHub bisa di-cache beberapa menit, jadi URL baru mungkin terlambat terbaca (belum diuji).

## File
Baru: backup.js, data-dir.js, tunnel.js. Diubah: accounts-server.js, social.js, server.js, START SERVER.bat,
public/cek.html, public/js/multiplayer/network.js, public/js/multiplayer/social.js.

## Hasil pengujian
| No | Uji | Hasil |
|---|---|---|
|1|Buat akun Online|Lulus, server lokal|
|2|Login, logout|Lulus, server lokal|
|3|Dua pemain bersamaan|Lulus untuk pertemanan (klien skrip), game belum|
|4|Restart Node.js|Lulus|
|5|Restart PC|Belum diuji|
|6|Ganti ZIP|Belum diuji langsung; data berada di luar proyek|
|7-8|Pulihkan akun dan pertemanan|Lulus, data uji|
|9|Server mati/hidup|Hanya restart server; tampilan klien belum|
|10|URL tunnel berubah|Simulasi cloudflared tiruan; publikasi Gist belum|
|11|Reconnect pemain|Belum diuji|
|12|Global beda jaringan|Belum diuji|
|13|LAN satu jaringan|Hanya server LAN hidup; dua perangkat belum|
|14|Solo tanpa internet|Belum diuji|
|15|Offline/Online tidak tercampur|Simulasi di Revisi 8, tidak diulang|
