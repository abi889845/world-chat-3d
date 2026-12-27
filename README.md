# WORLD CHAT 3D — Three.js Local

Game multiplayer sosial 3D (browser). Renderer: **Three.js r160 lokal** (tanpa CDN).

## Fitur gameplay

- Karakter: load `avatar.glb` via GLTFLoader, atau placeholder jika belum ada
- Animasi state: idle / walk / run / jump / fall / land
- Gravity + lompat (Space / tombol ⬆)
- Dunia alam procedural: terrain, sungai, pohon, batu, gunung jauh
- Hewan ambient
- Kamera third-person
- Kontrol PC + Android
- Chat + multiplayer (Node.js + WebSocket) — struktur tetap ada

## Menjalankan

```bash
cd world-chat-3d
npm install
node server.js
```

Buka `http://localhost:3000` atau `http://IP_LAN:3000` di HP.

## Memasang karakter (Acode Android)

1. Siapkan model **avatar.glb** (stylized human, rigged, disarankan < 3–5 MB).
2. Salin ke:
   ```
   public/assets/characters/player/avatar.glb
   ```
3. Refresh browser.

Nama clip animasi yang dikenali (fleksibel):
Idle, Walk, Run, Jump, Fall, Land (substring match).

Jika file belum ada, muncul notifikasi dan placeholder sementara.

## Three.js lokal

```
public/libs/three/
  build/three.module.js
  examples/jsm/loaders/GLTFLoader.js
  examples/jsm/utils/BufferGeometryUtils.js
```

Import map di `index.html` mengarah ke path lokal (tidak memakai CDN).

## Kontrol

| PC | Android |
|----|---------|
| WASD | Joystick |
| Mouse | Geser kanan |
| Shift lari | Tombol 🏃 |
| Space lompat | Tombol ⬆ |
| Enter chat | 💬 |
| Tab pemain | 👥 |

## Catatan

- Backend multiplayer tidak diubah protokolnya; fokus revisi ini: library lokal, karakter, map, gerak.
- File `js/gl/` adalah renderer WebGL lama (tidak dipakai sebagai renderer utama).

## Tahap 2 — NPC dan dialog

- Dekati warga desa, tekan tombol **Bicara** (HP) atau **E** (PC).
- E: lanjut/tutup. Angka 1–3: pilih topik. Esc atau ✕: tutup. Menjauh juga menutup dialog.
- Edit dialog atau tambah NPC di `public/js/npc/npc-data.js`.
- File baru: `public/js/npc/npc-data.js`, `public/js/npc/npc-system.js`, `public/css/dialog.css`.
- File diubah: `public/index.html`, `public/js/main.js`, `public/js/world/village.js` (nama NPC + diam saat bicara; desain desa tidak diubah).
- Cadangan sebelum perubahan: `backup-tahap2/`.

## Tahap 3 — Inventory dan Wardrobe

- Di dunia, tombol 👕 membuka Wardrobe. Item 🔒 belum dimiliki (hadiah achievement, Tahap 4).
- Uji item terkunci: buka `http://localhost:3000/?dev=1`, lalu "Buka semua (uji)".
- Tambah item: `public/js/inventory/item-catalog.js` + modelnya di `public/js/creator/`.
- Inventory disimpan di localStorage (sementara). Adapter backend: lihat `public/js/inventory/inventory.js`.
- Multiplayer: klien mengirim `look` pada `join` dan `state`; `server.js` memvalidasi formatnya dan meneruskannya.
  Kepemilikan item belum divalidasi di server.
- Jika `avatar.glb` dipasang, pakaian modular tidak diterapkan ke model GLB tersebut.
- Cadangan sebelum perubahan: `backup-tahap3/`.

## Tahap 4 — Wilayah, papan peta, teleportasi

- Desa Modern: ke barat dari simpang di utara Desa Awal. Kota: ke utara dari simpang yang sama.
- Papan peta besar dekat spawn; dekati lalu "Lihat Peta" (E).
- Portal ada di tiap wilayah. Tujuan terbuka setelah wilayahnya didatangi dengan berjalan kaki.
- Tambah wilayah: `public/js/world/regions/region-data.js` + satu modul pembangun.
- Progres kunjungan sementara di localStorage (`wc3d_visited_v1`).
- Cadangan sebelum perubahan: `backup-tahap4/`.

## Tahap 5: Achievement (lokal) dan performa

- Tombol 🏆 membuka daftar achievement. Data: `public/js/achievements/achievement-data.js`.
- Progres di localStorage (`wc3d_achievements_v1`). Malam/pagi mengikuti jam perangkat.
- Terkunci: penerbangan, Photo Mode, sosial. Kolektor 15/30 butuh lebih banyak item.
- Performa: mesh diam digabung; pada Low/Medium resolusi turun otomatis saat FPS rendah (High dikunci).
- Cadangan sebelum perubahan: `backup-tahap5/`.

## Akun lokal dan batas chat

- Saat dibuka, game meminta Masuk/Daftar. Akun dan datanya hanya ada di browser itu (localStorage).
- Alamat berbeda dianggap penyimpanan berbeda: akun di `localhost:3000` tidak muncul di `IP_LAN:3000`.
- Password: PBKDF2-SHA256 (100.000 iterasi) dengan salt per akun. Tidak bisa dipulihkan jika lupa.
- Data lama (sebelum ada akun) disalin ke akun pertama; data aslinya tidak dihapus.
- Chat: 1 pesan/detik per pemain, maks. 200 karakter, pesan kosong dan pesan sama dalam 10 detik ditolak. Aturan ada di `server.js`.
- File: `public/js/account/`, `public/css/account.css`.
