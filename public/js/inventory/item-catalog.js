/**
 * Katalog kosmetik. ID item unik dan stabil (dipakai inventory, achievement, dan nanti backend).
 *   value    nilai yang disimpan di konfigurasi karakter (model 3D-nya ada di creator/)
 *   starter  true = dimiliki sejak awal (semua item lama)
 */
export const CATEGORIES = [
  { id: 'clothing', label: 'Baju', key: 'clothing', color: 'clothingColor', select: 'cfg-clothing', fallback: 'hoodie' },
  { id: 'pants', label: 'Celana', key: 'pants', color: 'pantsColor', select: 'cfg-pants', fallback: 'pants_basic' },
  { id: 'shoes', label: 'Sepatu', key: 'shoes', color: 'shoeColor', select: 'cfg-shoes', fallback: 'shoes_basic' },
  { id: 'head', label: 'Kepala', slot: 'head', select: 'cfg-acc-head', fallback: 'none' },
  { id: 'face', label: 'Wajah', slot: 'face', select: 'cfg-acc-face', fallback: 'none' },
  { id: 'body', label: 'Tubuh', slot: 'body', select: 'cfg-acc-body', fallback: 'none' },
  { id: 'back', label: 'Punggung', slot: 'back', select: 'cfg-acc-back', fallback: 'none' }
];

const list = (category, starter, rows) =>
  rows.map(([value, name, extra]) => ({ id: `${category}_${value}`, category, value, name, starter, ...extra }));

export const ITEMS = [
  ...list('clothing', true, [['hoodie', 'Hoodie'], ['shirt', 'Kaos'], ['jacket', 'Jaket'], ['robe', 'Jubah']]),
  ...list('clothing', false, [['explorer_jacket', 'Jaket Penjelajah'], ['vest', 'Rompi'], ['batik', 'Kemeja Batik']]),
  ...list('pants', true, [['pants_basic', 'Celana panjang']]),
  ...list('pants', false, [['shorts', 'Celana pendek'], ['cargo', 'Celana kargo']]),
  ...list('shoes', true, [['shoes_basic', 'Sepatu boot']]),
  ...list('shoes', false, [['sneakers', 'Sneakers'], ['boots_tall', 'Boot tinggi']]),
  ...list('head', true, [['cap', 'Topi baseball'], ['beanie', 'Beanie'], ['fedora', 'Fedora'], ['crown', 'Mahkota'], ['wizard', 'Topi penyihir'], ['helmet', 'Helm'], ['headband', 'Headband']]),
  ...list('head', false, [['straw_hat', 'Caping'], ['flower_crown', 'Mahkota bunga'], ['explorer_hat', 'Topi penjelajah']]),
  ...list('face', true, [['glasses_round', 'Kacamata bulat'], ['glasses_square', 'Kacamata kotak'], ['sunglasses', 'Sunglasses'], ['mask', 'Masker'], ['earring', 'Anting']]),
  ...list('face', false, [['star_glasses', 'Kacamata bintang']]),
  ...list('body', true, [['necklace', 'Kalung'], ['scarf', 'Syal'], ['tie', 'Dasi'], ['brooch', 'Bros'], ['satchel', 'Tas selempang']]),
  ...list('body', false, [['medal', 'Medali'], ['bandana', 'Bandana']]),
  ...list('back', true, [['backpack', 'Ransel'], ['wings', 'Sayap', { wings: true }], ['cape_deco', 'Aksesori dekoratif']]),
  ...list('back', false, [['butterfly_wings', 'Sayap kupu-kupu', { wings: true }]])
];
