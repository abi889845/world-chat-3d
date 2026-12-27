# Revisi 7: deteksi server dinamis (frontend)
Diisi saat tahap Node.js:
1. public/global.json -> "configUrl": alamat HTTPS tetap (diisi sekali, sekarang kosong).
2. Isi sumber itu, ditulis Node.js tiap tunnel berganti: {"serverUrl":"https://xxxx.trycloudflare.com"}
3. Sumber harus mengizinkan CORS. /health di server.js sudah mengizinkan.
