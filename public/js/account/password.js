/**
 * Hash password: PBKDF2-HMAC-SHA256 + salt acak per akun.
 * Memakai Web Crypto (crypto.subtle). Browser hanya menyediakannya di HTTPS atau localhost;
 * jika game dibuka lewat alamat LAN (http://192.168.x.x) dipakai implementasi JS di bawah,
 * dengan algoritma dan hasil yang sama persis.
 */
export const ITERATIONS = 100000;

const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex) => Uint8Array.from(hex.match(/../g) || [], (h) => parseInt(h, 16));

export function newSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

export async function hashPassword(password, saltHex, iterations = ITERATIONS) {
  const pass = new TextEncoder().encode(password.normalize('NFC'));
  const salt = fromHex(saltHex);
  if (globalThis.crypto?.subtle) {
    const key = await crypto.subtle.importKey('raw', pass, 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
    return toHex(new Uint8Array(bits));
  }
  await new Promise((r) => setTimeout(r, 30)); // beri waktu layar menggambar "Memproses..."
  return toHex(pbkdf2Fallback(pass, salt, iterations));
}

/* ---------- SHA-256 / PBKDF2 cadangan (konteks non-HTTPS) ---------- */
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);
const H0 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const W = new Uint32Array(64);

function compress(state, block, offset, out) {
  for (let i = 0; i < 16; i++) W[i] = block.getUint32(offset + i * 4);
  for (let i = 16; i < 64; i++) {
    const x = W[i - 15], y = W[i - 2];
    const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
    const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
    W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
  }
  let [a, b, c, d, e, f, g, h] = state;
  for (let i = 0; i < 64; i++) {
    const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
    const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
    const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
    const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
    h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
  }
  [a, b, c, d, e, f, g, h].forEach((v, i) => { out[i] = state[i] + v; });
}

/** hash `data`, dimulai dari state yang sudah memproses `prefix` byte */
function sha256(data, start = H0, prefix = 0) {
  const length = data.length, total = ((length + 8) >> 6) + 1;
  const buf = new Uint8Array(total * 64);
  buf.set(data);
  buf[length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(buf.length - 4, ((length + prefix) * 8) >>> 0);
  const state = Uint32Array.from(start);
  for (let i = 0; i < total; i++) compress(state, view, i * 64, state);
  return state;
}

const bytesOf = (words) => {
  const out = new Uint8Array(32), view = new DataView(out.buffer);
  words.forEach((w, i) => view.setUint32(i * 4, w));
  return out;
};

export function pbkdf2Fallback(password, salt, iterations) {
  const key = password.length > 64 ? bytesOf(sha256(password)) : password;
  const pad = (x) => {
    const block = new Uint8Array(64).fill(x);
    key.forEach((v, i) => { block[i] ^= v; });
    const state = Uint32Array.from(H0);
    compress(state, new DataView(block.buffer), 0, state);
    return state;
  };
  const inner = pad(0x36), outer = pad(0x5c);
  const hmac = (msg) => sha256(bytesOf(sha256(msg, inner, 64)), outer, 64);
  const first = new Uint8Array(salt.length + 4);
  first.set(salt);
  first[first.length - 1] = 1; // blok ke-1 (hasil 256 bit)
  let u = hmac(first);
  const result = Uint32Array.from(u);
  for (let i = 1; i < iterations; i++) {
    u = hmac(bytesOf(u));
    for (let j = 0; j < 8; j++) result[j] ^= u[j];
  }
  return bytesOf(result);
}
