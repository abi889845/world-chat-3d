# Revisi 4: satu alamat, satu akun
Semua mode dibuka dari **website utama**. LAN dan Global hanya mengganti koneksi.

## Penting: website utama harus beralamat TETAP
Akun tersimpan per alamat. Quick tunnel (`START SERVER.bat`) berganti alamat tiap dijalankan, sehingga akun tampak hilang.
Pakai named tunnel (perlu domain), atau taruh isi `public/` di hosting statis HTTPS (mis. Cloudflare Pages)
lalu isi `public/global.json` dengan alamat https server Global.
Akun di alamat lama tetap ada di alamat itu, tidak pindah otomatis.

## LAN
1. Host: `START LAN.bat` (Windows) atau `node server.js --lan` (Termux). Hanya host yang perlu Node.js 22+.
2. Semua pemain buka website utama, login, pilih LAN, isi IP host:3001 dan nama room. Host boleh isi `localhost:3001`.
3. Izinkan permintaan akses jaringan lokal. Perlu Chrome/Edge terbaru; Firefox/Safari belum tentu bisa.

## Offline
Buka website utama sekali saat online (unduhan sekitar 15 MB), tunggu sebentar. Sesudahnya bisa dibuka tanpa server.
Setelah browser ditutup, login lagi dengan akun yang sama (data tetap ada).

## Hasil uji (Chromium headless, http://localhost, server Linux)
Lulus: login sekali; item outfit dan achievement "night" didapat di Global; data identik di LAN, Solo, Global;
tanpa login ulang saat ganti mode; password/hash tidak ada di frame WebSocket; server Global mati + browser dibuka
ulang, Solo dan LAN membaca data sama; akun kedua tidak mengubah data akun pertama; tunnel error 530 memakai cache.

**Belum diuji:** website HTTPS ke IP LAN (dialog izin browser), HP fisik/hotspot, Android, Windows, Cloudflare asli, hosting statis,
internet benar-benar mati.

## Berkas diubah sejak Revisi 3
`server.js`, `START LAN.bat`, `public/sw.js`, `public/js/multiplayer/mode-menu.js`, `public/global.json` (baru).

# Revisi 5: Teman dan chat pribadi
Jalankan seperti biasa; tombol 👥 muncul di Global dan LAN (tidak di Solo).

- **Berkas baru:** `social.js`, `public/js/multiplayer/social.js`. **Diubah:** `server.js`, `public/js/main.js`, `public/sw.js`, panduan ini.
- **Penyimpanan:** `data/social.json` (Global) dan `data/social-lan.json` (LAN), terpisah. Cadangkan folder `data/`; jangan dibagikan.
- **Autentikasi:** server menerbitkan token acak per akun lokal per server; server hanya menyimpan hash-nya. Password tidak dikirim.
  Token ada di browser: hapus data browser atau ganti perangkat/alamat = identitas baru. Tidak ada sinkron lintas perangkat.
- **Privasi:** foto dikirim hanya kepada teman lewat WebSocket, tanpa URL. Foto dan chat tersimpan tanpa enkripsi (admin server bisa membaca);
  teman tetap bisa menyimpan foto yang dilihatnya. LAN memakai ws:// tanpa enkripsi.
- **Nama tidak unik:** pastikan Player ID sebelum menerima teman.
- **Belum dibuat:** buka profil dengan mengetuk karakter 3D, level/gelar di profil, geser-potong foto manual (kini potong tengah otomatis).
- **Diuji (Linux):** 16 skenario multi-client, World Chat (klien skrip), panel di dua Chromium headless (foto, permintaan, terima, chat).
- **Belum diuji:** HP/Android, Windows, Cloudflare, LAN fisik, panel dalam mode LAN, Solo dan ganti mode setelah update ini, tampilan visual.
