/**
 * DATA NPC & DIALOG — edit di sini, sistem utama tidak perlu diubah.
 *
 * Field:
 *   id        unik
 *   name      nama NPC. Untuk warga Desa 1 harus sama dengan nama di village.js
 *   role      keterangan kecil di bawah nama
 *   greeting  array kalimat pembuka
 *   topics    [{ label, lines: [kalimat, ...] }]
 *   spawn     HANYA untuk NPC baru (belum ada di dunia):
 *             { x, z, yaw, gender, color, hairStyle, hairColor }
 *
 * Contoh NPC baru:
 *   { id: 'penjaga', name: 'Pak Jaga', role: 'Penjaga',
 *     spawn: { x: 18, z: -2, yaw: 0, gender: 'male', color: '#445566', hairStyle: 'short', hairColor: '#222222' },
 *     greeting: ['Halo!'], topics: [{ label: 'Kabar', lines: ['Aman.'] }] }
 */
export const NPC_DATA = [
  {
    id: 'bu-sari', name: 'Bu Sari', role: 'Warga desa',
    greeting: ['Eh, ada tamu! Selamat datang di desa kami.', 'Mau tanya apa, Nak?'],
    topics: [
      { label: 'Tentang desa ini', lines: ['Desa kami kecil, tapi tenang. Delapan rumah mengelilingi alun-alun.', 'Air mancur di tengah itu tempat warga biasa berkumpul.'] },
      { label: 'Petunjuk jalan', lines: ['Ikuti jalan batu keluar desa, kamu akan sampai di rest area.', 'Di sana ada pohon besar dan bangku untuk beristirahat.'] },
      { label: 'Cerita wilayah', lines: ['Dulu air mancur itu cuma sumur tua.', 'Warga bergotong royong menghiasnya supaya tamu betah mampir.'] }
    ]
  },
  {
    id: 'pak-budi', name: 'Pak Budi', role: 'Peternak',
    greeting: ['Halo! Habis lihat sapi-sapiku belum?'],
    topics: [
      { label: 'Sapi di padang', lines: ['Ada empat ekor di padang berpagar.', 'Mereka jinak, kerjanya makan rumput dan jalan-jalan.'] },
      { label: 'Petunjuk jalan', lines: ['Kalau datang dari rest area, padang sapi ada di sisi kanan desa.', 'Pintu pagarnya ada di sisi yang menghadap alun-alun.'] },
      { label: 'Tips bergerak', lines: ['Di PC: WASD untuk jalan, tahan Shift untuk lari, Spasi untuk lompat.', 'Di HP: joystick di kiri, geser sisi kanan layar untuk melihat sekeliling.'] }
    ]
  },
  {
    id: 'rina', name: 'Rina', role: 'Pencinta alam',
    greeting: ['Hai! Ssst... dengar tidak? Kataknya lagi ramai.'],
    topics: [
      { label: 'Kolam katak', lines: ['Kolamnya di sisi kiri desa kalau kamu datang dari rest area.', 'Coba perhatikan, kataknya suka lompat tiba-tiba!'] },
      { label: 'Burung dan awan', lines: ['Lihat ke atas. Ada burung yang terbang memutari desa.', 'Awannya pelan-pelan lewat. Enak buat melamun.'] },
      { label: 'Cerita wilayah', lines: ['Kata Kakek, katak di kolam itu tanda airnya masih bersih.', 'Makanya kami jaga baik-baik.'] }
    ]
  },
  {
    id: 'dimas', name: 'Dimas', role: 'Penjelajah muda',
    greeting: ['Yo! Kamu penjelajah juga, ya?'],
    topics: [
      { label: 'Tempat seru', lines: ['Coba kelilingi padang sapi, kolam, lalu rest area.', 'Sambil jalan, lihat pohon dan batu di luar desa.'] },
      { label: 'Cara ngobrol', lines: ['Dekati warga, lalu tekan tombol Bicara atau E.', 'Untuk ngobrol dengan pemain lain, pakai tombol chat.'] },
      { label: 'Rahasia kecil', lines: ['Putar kameramu saat diam. Desa ini kelihatan beda dari tiap sudut.'] }
    ]
  },
  {
    id: 'kakek-joyo', name: 'Kakek Joyo', role: 'Sesepuh desa',
    greeting: ['Hmm... wajah baru. Duduklah sebentar, Kakek mau bercerita.'],
    topics: [
      { label: 'Asal-usul desa', lines: ['Desa ini berawal dari beberapa keluarga yang singgah di bawah pohon besar.', 'Mereka betah, lalu membangun rumah tak jauh dari sana.', 'Pohon itu masih berdiri di rest area sampai sekarang.'] },
      { label: 'Nasihat', lines: ['Berteman itu seperti menanam. Mulai dari menyapa.', 'Jalannya pelan saja, desa ini tidak ke mana-mana.'] },
      { label: 'Petunjuk jalan', lines: ['Jalan batu itu menghubungkan alun-alun dengan rest area.', 'Kalau bingung, cari air mancur atau pohon besarnya.'] }
    ]
  },
  {
    id: 'ayu', name: 'Ayu', role: 'Penata gaya',
    greeting: ['Hai! Gayamu boleh juga.'],
    topics: [
      { label: 'Penampilan', lines: ['Pakaian, rambut, dan aksesori dipilih di layar pembuatan karakter.', 'Muat ulang halaman kalau mau ganti gaya sebelum masuk dunia.'] },
      { label: 'Tentang rumah', lines: ['Lihat jendela dan bunga di tiap rumah. Warna atapnya juga beda-beda.'] },
      { label: 'Cerita wilayah', lines: ['Asap di cerobong berarti ada yang sedang memasak.', 'Biasanya aku langsung mampir, hehe.'] }
    ]
  },
  {
    id: 'sinta', name: 'Sinta', role: 'Barista Kafe Senja',
    spawn: { x: -152, z: -117, yaw: 0, gender: 'female', color: '#8a5a34', hairStyle: 'ponytail', hairColor: '#2a1a10' },
    greeting: ['Selamat datang di Desa Modern!'],
    topics: [{ label: 'Tempat berkumpul', lines: ['Taman gazebo ada di seberang jalan utama. Enak buat ngobrol.', 'Teras kafe ini juga selalu terbuka.'] },
      { label: 'Portal', lines: ['Portal ada di plaza bundar. Sekali kamu datang ke sini, jalurnya terbuka.'] }]
  },
  {
    id: 'pak-arif', name: 'Pak Arif', role: 'Petugas kota',
    spawn: { x: 30, z: -281, yaw: 3.14, gender: 'male', color: '#2c4a7a', hairStyle: 'short', hairColor: '#1a1a1a' },
    greeting: ['Selamat siang. Selamat datang di Kota.'],
    topics: [{ label: 'Keliling kota', lines: ['Pertokoan ada di barat laut, gedung tinggi di timur laut.', 'Taman kota dengan air mancur ada di barat daya.'] },
      { label: 'Jalan pulang', lines: ['Jalan ke selatan menuju Desa Awal. Atau pakai portal di alun-alun ini.'] }]
  }
];
