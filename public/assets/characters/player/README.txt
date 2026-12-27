WORLD CHAT 3D — Player Avatar

Cara memasang model karakter (Acode / PC):

1. Siapkan file model format GLB (disarankan low-poly, rigged).
2. Letakkan file di folder ini dengan nama:
     avatar.glb

   Path lengkap:
     public/assets/characters/player/avatar.glb

3. (Opsional) Nama clip animasi di dalam GLB:
     Idle, Walk, Run, Jump, Fall, Land
   Jika nama berbeda, edit mapping di:
     js/characters/character-animation.js

4. Restart server / refresh browser.

Catatan Android (Acode):
- Salin avatar.glb ke folder proyek yang sama.
- Pastikan path relatif tidak berubah.
- Model terlalu besar (>5MB) bisa membuat HP lambat — gunakan low-poly.

Jika avatar.glb belum ada, game menampilkan placeholder stylized sementara.
