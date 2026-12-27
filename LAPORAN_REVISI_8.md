# Revisi 8: akun Offline dan Online terpisah

## Penyimpanan
- Offline: IndexedDB `wc3d-offline` di perangkat (akun dan progres per akun).
- Online: `D:\WORLD-CHAT-DATA\accounts.db` (SQLite); tanpa drive D: di folder home. Ubah lewat env `WC3D_DATA`.
- Pertemanan Online: `social.json` di folder yang sama. Backup harian akun di `backups\` (social.json belum ikut).
- Progres lama di localStorage tidak dipakai lagi (tidak dihapus).

## Menjalankan
Node.js 22.13 atau lebih baru (memakai `node:sqlite`), lalu `START SERVER.bat` atau `node server.js`.

## File
Baru: accounts-server.js. Diubah: server.js, social.js, public/sw.js, cek.html, js/main.js, js/account/{accounts,auth-ui,storage}.js,
js/multiplayer/{mode-menu,social}.js, js/audio/audio-settings.js, js/inventory/inventory.js,
js/achievements/achievements.js, js/creator/character-config.js, js/travel/progress.js.

## Diuji (berhasil)
- Server: registrasi, data tetap ada setelah Node.js restart, password salah dan akun tak terdaftar ditolak, file backup terbuat.
- Offline (simulasi IndexedDB di Node): dua akun tidak tercampur; akun yang tidak ada di perangkat ditolak.
- Cek sintaks JavaScript.

## Belum diuji
Browser/Android, tampilan login, Solo, Global, LAN, restart PC, pergantian URL tunnel, username sama di dua sistem secara end-to-end.

## Keterbatasan
- Inventaris dan achievement Online disimpan di server, tetapi isinya masih dilaporkan browser dan BELUM divalidasi server.
  Achievement yang tercatat tidak bisa dihapus/ditimpa. Sistem koin dan pembelian belum ada di kode.
- Koneksi pertemanan (/social) belum mewajibkan token akun.
- Pembatasan percobaan login hanya per nama akun; registrasi belum dibatasi.
- Data Online disimpan bila server terjangkau; perubahan saat koneksi putus bisa hilang.
