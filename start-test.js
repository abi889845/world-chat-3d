// Jalankan WEB TEST: database terpisah, alamat produksi diabaikan. Pakai: node start-test.js
process.env.WC3D_TEST = '1';
process.env.PORT ||= '3005';
delete process.env.WC3D_DATA; // selalu pakai folder WORLD-CHAT-TEST-DATA
require('./server');
