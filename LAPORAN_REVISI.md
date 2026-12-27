# Laporan Revisi 6: musik, efek suara, dan pengaturan audio (27 Desember 2026)

## File baru
- public/js/audio/audio-engine.js, game-audio.js, audio-settings.js, audio-ui.js
- public/css/audio.css
- public/assets/audio/ (30 MP3, sekitar 3,5 MB, dan CREDITS.md berisi sumber serta lisensi)

## File yang diubah
- public/js/main.js (memasang audio), public/index.html (CSS)
- public/js/travel/travel-system.js, achievements/achievements.js (mengirim event untuk efek suara)
- server.js (jenis MIME .mp3), public/sw.js (audio ikut disimpan untuk offline), public/cek.html (daftar ukuran)
- LAPORAN_REVISI.md

Protokol multiplayer, akun, inventory, achievement, karakter, dan format data lama tidak diubah.

## Cara kerja
- Web Audio API; aktif setelah sentuhan/klik/tombol pertama. Berhenti saat tab disembunyikan.
- Musik per desa (Desa 1 termasuk rest area awal; Desa 3 = wilayah Kota). Pindah desa: lagu lama
  fade-out 2 detik, lalu lagu baru fade-in 3 detik; tidak pernah dua lagu sekaligus. Di luar desa: tanpa musik.
- Ambient: angin di mana saja (lebih pelan di desa), jangkrik terutama di luar desa,
  gemericik air mancur Desa 1 dari posisinya.
- Langkah mengikuti ayunan kaki animasi (jalan sekitar 0,44 dtk, lari 0,30 dtk). Permukaan: rumput atau batu.
  Lari memakai rekaman yang sama dengan jalan, lebih rapat dan sedikit lebih keras.
  Hanya langkah karakter sendiri yang terdengar.
- Hewan: suara berasal dari posisi hewan, mengecil linear sampai nol pada sapi 18 m, katak 15 m, burung 22 m.
  Maks. 2 suara hewan bersamaan, 1 per jenis, dengan jeda acak. Hewan hanya ada di Desa 1.
- Pengaturan: tombol speaker di dunia atau tombol di tab Masuk. Master, Music, Ambient, Animal, Movement,
  Other (klik tombol, chat masuk, teleportasi, achievement), Mute All, Reset. Disimpan per akun.
  Default: 80 / 50 / 60 / 70 / 60 / 60.

## Hasil pengujian (Chromium headless, render software, Node 22)
Lulus: musik tiap desa dan fade; jalan, lari, lompat, mendarat, diam; rumput dan batu; volume hewan
menurut jarak; setiap kategori 0% benar-benar senyap tanpa mematikan yang lain; Master 0 dan Mute All;
simpan antar desa, antar mode, setelah dibuka lagi, dan terpisah antar akun; dua pemain (Global);
koneksi mode LAN; emulasi HP sentuh; cache offline; wardrobe, achievement, dialog NPC, teleportasi.
Biaya pembaruan audio rata-rata 0,09 ms per frame. Audio terdekode sekitar 8 MB efek + 15 MB untuk satu lagu
(lagu terpanjang, Desa 2, sekitar 32 MB).

## Belum diuji / belum selesai
- Belum ada yang mendengarkan hasilnya: pengujian mengukur sinyal dan kejadian, bukan rasa suara.
  Kecocokan lagu, volume antar suara, dan sambungan loop perlu dinilai dengan telinga.
- HP Android fisik (FPS, latensi, speaker), Safari/iOS, Firefox.
- Belum ada suara keramaian khas desa (percakapan warga, pasar); aset yang cocok belum ditemukan.
- Hanya satu rekaman sapi (diberi variasi nada); rekaman dari paket suara anak hewan.
- Teleport/masuk wilayah pertama kali: lagu baru muncul setelah berkasnya selesai dimuat.

---

# Laporan Revisi 2: akun lokal dan batas chat (26 Desember 2026)

## Cara menjalankan
    npm install        (sekali saja; butuh internet)
    node server.js     (Node.js 22 atau lebih baru)
Buka http://localhost:3000, atau http://IP_LAN:3000 dari HP di Wi-Fi yang sama. Tidak ada deploy atau upload.

## File baru
- public/js/account/password.js  : PBKDF2 + salt
- public/js/account/accounts.js  : daftar, masuk, logout, migrasi data lama
- public/js/account/auth-ui.js   : layar Masuk/Daftar dan tombol akun
- public/js/account/storage.js   : pemisahan kunci penyimpanan per akun
- public/css/account.css

## File yang diubah
- server.js: batas chat
- public/index.html: layar akun dimuat sebelum modul game; tempat indikator cooldown
- public/js/main.js: indikator cooldown; sensitivitas per akun
- public/js/multiplayer/network.js: menerima pesan `chatRejected`
- public/js/creator/character-config.js, inventory/inventory.js,
  achievements/achievements.js, travel/progress.js: data per akun
- public/cek.html: daftar ukuran file
- README.md, LAPORAN_REVISI.md

Tidak ada file yang dihapus. Sistem admin, desain dunia, aset, dan model GLB tidak diubah.

## Chat
Sebelumnya: jeda 700 ms di server (diam-diam), 200 karakter, riwayat 80 per room.
Sekarang: jeda 1 detik, pesan kosong/tak terlihat ditolak, pesan sama dalam 10 detik ditolak
(definisi "spam" yang saya pakai), pengirim mendapat indikator. Riwayat tetap 80 per room
(40 dikirim ke pemain baru). Batas WebSocket 16 KB tetap. Satu jenis pesan baru: `chatRejected`.

## Pengujian berhasil
Chrome headless (render software), Node 22, ws 8.21.3.
- Daftar, validasi input, nama ganda, password salah, login, logout, ganti akun
- Salt dan hash berbeda per akun; password tidak tersimpan sebagai teks; hash cocok dengan PBKDF2 standar
- Daftar dan login lewat alamat LAN (http) tanpa crypto.subtle
- Migrasi data lama ke akun pertama; data asli utuh; akun kedua tidak menerimanya
- Dua akun: pakaian, inventaris, achievement, sensitivitas terpisah
- Browser ditutup lalu dibuka lagi: achievement, hadiah, pakaian, sensitivitas tetap ada
- Spam 500 pesan: 1 lolos, gerakan tetap tersinkron; batas per pemain; potong 200; >16 KB diputus
- Dua pemain (dua tab, satu browser): saling terlihat, chat, gerakan, ganti pakaian, reconnect
- NPC, wardrobe, achievement, admin (kode salah/benar, karakter Penuai)
- Teleportasi ke Kota dan Desa Modern (dicek lewat tangkapan layar)

Untuk tes NPC dan teleportasi, posisi NPC/portal dan progres wilayah diatur di salinan uji.

## Gagal
Tidak ada yang gagal pada hasil akhir. Satu pemeriksaan sempat gagal karena skrip uji salah
menulis nilai sepatu; setelah diperbaiki seluruh tes akun diulang dan lulus.

## Belum diuji
- HP fisik (sentuhan, keyboard layar, kecepatan hash), Safari, Firefox
- `npm install` (akses paket tidak tersedia; lockfile berisi ws 8.23.4)
- Deploy cloud / HTTPS

## Batasan yang perlu diketahui
- Akun lokal hanya memisahkan data, bukan pengaman: pemilik perangkat bisa membaca atau mengubah localStorage.
- Web Crypto hanya ada di HTTPS/localhost. Lewat http://IP_LAN dipakai PBKDF2 versi JavaScript
  dengan hasil identik. Password tidak pernah dikirim ke server.
- Menghapus data browser menghapus akun. Belum ada ubah password, hapus akun, atau ekspor.
- Setiap tab login sendiri dan diminta login lagi setelah ditutup.
- Status admin tersimpan per tab (perilaku lama), jadi tetap terbuka setelah ganti akun di tab yang sama.
- Batas chat berlaku per koneksi; skrip yang menyambung ulang terus-menerus belum dicegah.

---

# Laporan Revisi WORLD CHAT 3D (26 Desember 2026)

## Menjalankan
    npm install
    node server.js        (Node.js 22 atau lebih baru)
Buka http://localhost:3000. Untuk cloud, port diambil dari variabel PORT.
`node_modules` tidak disertakan (ZIP asli juga tidak menyertakannya).

## Bug yang diperbaiki
1. Room ID berspasi atau berkarakter khusus (mis. "ruang teman") diam-diam masuk room publik `main`,
   sehingga chat yang dikira privat terlihat orang lain. Sekarang menjadi room sendiri (spasi menjadi "-").
2. Feed chat menimpa tombol achievement dan menutupi nama pengirim.
3. Esc di kolom chat tidak menutup chat.
4. Tombol Tab untuk daftar pemain (tertulis di README) belum berfungsi.
5. avatar.glb (opsional, tidak ada) diminta ulang untuk tiap pemain dan tiap ganti baju.
6. Ganti baju saat avatar pemain lain masih dimuat bisa terlewat.
7. Jika gagal masuk dunia lalu kembali ke creator, tombol-tombolnya terpasang dobel.
8. public/cek.html melaporkan js/main.js "BEDA ISI" karena daftar ukurannya usang.
9. Catatan usang di README tentang `look` di server.

Nomor 6 dan 7 ditemukan lewat pembacaan kode; kasusnya tidak direproduksi.

## File yang diubah
- server.js (1)
- public/js/main.js (3, 4, 6, 7)
- public/js/multiplayer/network.js (6)
- public/js/characters/character-loader.js (5)
- public/css/admin.css (2)
- public/cek.html (8)
- README.md (9)
- LAPORAN_REVISI.md (file baru)

Tidak ada file yang dihapus. Protokol WebSocket (jenis pesan dan isinya) tidak diubah.

## Hasil pengujian (Node 22, Chrome headless dengan render software, ws 8.21.3)
Lulus:
- Sintaks server.js dan semua JS klien di public/js; semua import lokal ditemukan
- Dua pemain: join, daftar pemain, chat (teks HTML tampil sebagai teks), disconnect, reconnect
- WebSocket: pemisahan room, chat per room, state dan tampilan diteruskan, field asing dibuang,
  pesan rusak tidak mematikan server, playerLeave
- Path traversal ditolak
- Tab, Enter, Esc; wardrobe; mode admin (Penuai Ungu); panel achievement
- Dialog NPC dan teleportasi ke Kota serta Desa Modern (posisi NPC/portal/progres kunjungan
  diatur di salinan uji supaya terjangkau otomatis)

Belum diuji:
- HP fisik, FPS di perangkat asli, sentuhan joystick/pinch
- `npm install` (akses paket tidak tersedia; uji memakai ws 8.21.3, lockfile berisi 8.23.4)
- Deploy ke layanan cloud

## Cakupan pemeriksaan
- Dibaca: server.js, index.html, dan sebagian besar kode game di public/js.
- Hanya cek sintaks: kode lama yang tidak dipakai (js/gl/, js/input/, js/network/client.js, js/character/player.js).
- Tidak direview: pustaka Three.js (public/libs), model GLB (hanya dimuat saat uji), folder backup-* dan "asst * version",
  serta sebagian besar CSS (dilihat lewat tangkapan layar).

## Catatan, belum diubah
- Kode admin hanya diperiksa di browser, jadi bisa dilihat siapa saja yang membuka sumbernya.
- Kepemilikan item dan progres achievement hanya disimpan di perangkat.
- Server belum membatasi frekuensi pesan posisi dan belum memeriksa asal (Origin) koneksi.
- Folder backup-* dan "asst * version" tidak dipakai saat game berjalan.
