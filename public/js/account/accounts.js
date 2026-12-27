/** Akun Offline (IndexedDB) dan Online (server): dua sistem terpisah. */
import { hashPassword, newSalt, ITERATIONS } from './password.js';
import { idb, api } from './storage.js';
const SESSION_KEY = 'wc3d_session_v2';
const norm = (n) => String(n || '').trim().toLowerCase();
export const listAccounts = async () => (await idb('get', 'accounts')) || [];

function check(name, password, confirm) {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) throw new Error('Nama akun 3–16 karakter: huruf, angka, atau _');
  if (password.length < 6) throw new Error('Password minimal 6 karakter');
  if (password !== confirm) throw new Error('Konfirmasi password tidak sama');
}

export async function register(mode, username, password, confirm) {
  const name = String(username || '').trim();
  check(name, password, confirm);
  if (mode === 'online') {
    const d = await api('register', null, { username: name, password });
    return { mode, id: d.token, username: d.username };
  }
  const salt = newSalt(), hash = await hashPassword(password, salt);
  const list = await listAccounts();
  if (list.some((a) => norm(a.username) === norm(name))) throw new Error('Nama akun sudah dipakai di perangkat ini');
  const a = { id: 'u' + newSalt().slice(0, 16), username: name, salt, hash, iterations: ITERATIONS };
  await idb('put', 'data:' + a.id, { wc3d_character_v3: JSON.stringify({ name }) });
  await idb('put', 'accounts', [...list, a]);
  return { mode, id: a.id, username: name };
}

export async function login(mode, username, password) {
  if (mode === 'online') {
    const d = await api('login', null, { username: String(username).trim(), password });
    return { mode, id: d.token, username: d.username };
  }
  const a = (await listAccounts()).find((x) => norm(x.username) === norm(username));
  if (!a || (await hashPassword(password, a.salt, a.iterations)) !== a.hash) throw new Error('Nama akun atau password Offline salah');
  return { mode, id: a.id, username: a.username };
}

export const startSession = (s) => sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
export function sessionAccount() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch { return null; } }
export async function logout() {
  const s = sessionAccount();
  sessionStorage.removeItem(SESSION_KEY);
  if (s?.mode === 'online') await api('logout', s.id, {}).catch(() => {});
  location.reload();
}
