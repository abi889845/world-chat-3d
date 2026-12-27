/**
 * stat: nilai di achievements.values(); target: angka, atau 'npc' (= jumlah NPC yang tersedia).
 * locked: alasan fitur belum ada (tidak bisa mendapat progres). rewards: id di item-catalog.js
 */
const a = (id, group, name, desc, stat, target, rewards = [], extra = {}) => ({ id, group, name, desc, stat, target, rewards, ...extra });
const FLY = { locked: 'Menunggu sistem terbang' }, MP = { locked: 'Menunggu multiplayer' };
export const COLLECTION = ['clothing_explorer_jacket', 'head_explorer_hat', 'pants_cargo', 'shoes_boots_tall'];

export const ACHIEVEMENTS = [
  a('walk_1', 'Eksplorasi', 'Langkah Pertama', 'Berjalan 1 km', 'distance', 1000, ['shoes_sneakers']),
  a('walk_5', 'Eksplorasi', 'Penjelajah', 'Berjalan 5 km', 'distance', 5000, ['pants_cargo']),
  a('walk_10', 'Eksplorasi', 'Petualang Jauh', 'Berjalan 10 km', 'distance', 10000, ['shoes_boots_tall']),
  a('regions_3', 'Eksplorasi', 'Penjelajah Desa', 'Kunjungi ketiga wilayah', 'regions', 3, ['clothing_explorer_jacket']),
  a('secrets_5', 'Eksplorasi', 'Penemu Rahasia', 'Temukan 5 kristal tersembunyi', 'secrets', 5, ['head_explorer_hat']),
  a('npc_3', 'NPC', 'Sosialis', 'Bicara dengan 3 NPC berbeda', 'npc', 3, ['body_bandana', 'pants_shorts']),
  a('npc_5', 'NPC', 'Kenalan', 'Bicara dengan 5 NPC berbeda', 'npc', 5, ['clothing_vest']),
  a('npc_all', 'NPC', 'Penjelajah Sosial', 'Bicara dengan semua NPC', 'npc', 'npc', ['clothing_batik']),
  a('fly_first', 'Penerbangan', 'Sayap Pertama', 'Penerbangan pertama', null, 1, [], FLY),
  a('fly_time', 'Penerbangan', 'Sky Traveler', 'Terbang total 5 menit', null, 300, [], FLY),
  a('fly_dist', 'Penerbangan', 'Penjelajah Langit', 'Terbang 1 km', null, 1000, [], FLY),
  a('fly_regions', 'Penerbangan', 'Penguasa Langit', 'Kunjungi 3 wilayah sambil terbang', null, 3, [], FLY),
  a('col_5', 'Kolektor', 'Kolektor Pemula', 'Peroleh 5 item hadiah', 'items', 5, ['body_medal']),
  a('col_15', 'Kolektor', 'Kolektor', 'Peroleh 15 item hadiah', 'items', 15),
  a('col_30', 'Kolektor', 'Fashionista', 'Peroleh 30 item hadiah', 'items', 30),
  a('col_set', 'Kolektor', 'Koleksi Lengkap', 'Lengkapi set Penjelajah (jaket, topi, kargo, boot tinggi)', 'set', COLLECTION.length, ['back_butterfly_wings']),
  a('night', 'Aktivitas', 'Pengunjung Malam', 'Bermain pukul 18.00–05.00', 'night', 1, ['face_star_glasses']),
  a('sunrise', 'Aktivitas', 'Sunrise', 'Bermain pukul 05.00–07.00', 'sunrise', 1, ['head_flower_crown']),
  a('time_2h', 'Aktivitas', 'Penduduk Wilayah', 'Total 2 jam di dunia', 'time', 7200, ['head_straw_hat']),
  a('photo_10', 'Aktivitas', 'Fotografer', 'Ambil 10 foto', null, 10, [], { locked: 'Menunggu Photo Mode' }),
  a('friend_1', 'Sosial', 'Orang Baru', 'Berteman dengan 1 pemain', null, 1, [], MP),
  a('friend_10', 'Sosial', 'Ramah', 'Berteman dengan 10 pemain', null, 10, [], MP),
  a('friend_25', 'Sosial', 'Populer', 'Berteman dengan 25 pemain', null, 25, [], MP),
  a('friend_mutual', 'Sosial', 'Sahabat', '5 teman yang saling menerima', null, 5, [], MP)
];
