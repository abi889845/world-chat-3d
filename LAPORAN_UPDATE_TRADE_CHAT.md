# Update: Perdagangan, Perbaikan Chat, 3 Karakter Admin (WEB TEST)

## Cara menjalankan (lokal)
1. `npm install` (Node 22 atau lebih baru)
2. `node start-test.js`
3. Buka http://localhost:3005, buat akun **Online** baru, pilih Global.

Jangan pakai `START SERVER.bat` untuk uji: itu memakai database dan alamat produksi.
Jika pernah membuka game di port yang sama, hapus cache situs dulu.

## Penyebab bug chat
- Di layar pendek (HP landscape / keyboard terbuka), tombol bulat 👥 (z-index sama, dibuat belakangan) menimpa tombol Kirim.
- Pencegahan untuk dua risiko dari pembacaan kode (belum direproduksi): tombol Kirim pribadi dibangun ulang saat ada pembaruan (klik bisa hilang), dan keyboard HP menutup saat tombol disentuh.
- Di layar ukuran normal, bug tidak muncul saat diuji. Mohon cek di HP Anda.

## Aturan koin (ubah di `shop-data.js`)
Hadiah: Langkah Pertama 20, Penjelajah 50, Petualang Jauh 100, Penjelajah Desa 30, Penemu Rahasia 40, Sosialis 15, Penjelajah Sosial 30, Penduduk Wilayah 60.
1 koin per 2 menit aktif; diam lebih dari 1 menit tidak dihitung. Angka hadiah dan harga adalah usulan.

## Toko
Village: Pakaian. Modern Village: Sayap & Aksesori, Kosmetik. City: Kostum (jaket penjelajah, rompi, batik; tidak ada model kostum baru).
Barang starter tetap gratis. Barang achievement tetap bisa diraih lewat achievement. Barang belian tidak dihitung untuk achievement koleksi.
**Koin dan toko hanya untuk akun Online.** Offline, Solo, dan LAN tidak punya server akun untuk validasi.

## File
Baru: shop-server.js, shop-data.js, start-test.js, public/js/shop/{wallet,shops}.js, public/css/shop.css, public/js/admin/{sekar-avatar,penguasa-avatar,yami-avatar,guardians}.js
Diubah: server.js, accounts-server.js, data-dir.js, public/index.html, public/sw.js, public/css/style.css, public/js/{main.js, controls/input-manager.js, multiplayer/social.js, inventory/inventory.js, achievements/achievements.js, characters/character-controller.js, admin/admin-characters.js}
Paket karakter dibuat dari versi proyek lama, jadi digabung manual agar keamanan server versi baru tidak tertimpa.

Bug lama yang ikut diperbaiki: progres achievement akun Online tidak bisa diperbarui di server setelah simpanan pertama.

## Berhasil diuji
- 22 uji server (database sementara): koin achievement sekali saja, saldo kurang, beli ulang, barang palsu, tanpa login, waktu aktif/AFK (jam simulasi), tab ganda, data tetap setelah restart, chat publik, chat pribadi, pertemanan, riwayat pribadi setelah restart.
- Browser Chromium: tombol Kirim tidak tertutup pada 5 ukuran; chat publik dan pribadi lewat tombol; tombol Buka Toko di 4 toko; satu pembelian lewat tombol; sekar/penguasa/yami tampil dan menyerang; 7 elemen berganti dan menyerang; kembali ke karakter biasa; tidak ada error JavaScript.

## Gagal
Tidak ada dari uji di atas. Satu permintaan file 404 muncul di konsol (belum ditelusuri).

## Belum diuji
HP asli dan keyboard asli, performa Android, suara, LAN antar perangkat, dua pemain saling melihat karakter baru di layar, tombol Terbang, login admin lewat UI (kode tidak diubah), mutu visual tiap animasi satu per satu.

## Keterbatasan
- Progres achievement dan status aktif dilaporkan oleh browser; pemain yang memodifikasi klien bisa memalsukannya. Saldo, harga, dan pembelian divalidasi server.
- Pemilihan karakter admin dibatasi di sisi klien (seperti sebelumnya); server tidak memeriksa hak admin atas model.
- Riwayat chat publik hanya di memori (hilang saat restart), seperti sebelumnya.
- Karakter: tidak ada efek suara di paket asli. Sekar dan Yami hanya punya satu jenis serangan. Serangan hanya visual, tanpa damage.
- "Terbang" pada Penguasa dan Yami adalah pose melayang bawaan asetnya (tanpa sistem gerak terbang). Jika tidak diinginkan, hapus tombolnya.
- Pose melayang pemain lain tidak disinkronkan.
- Koneksi produksi: jika nanti dipasang, server produksi harus diperbarui bersama file web-nya.
