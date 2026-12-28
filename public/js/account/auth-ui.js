/** Layar masuk/daftar. requireAccount() selesai hanya setelah ada akun aktif. */
import { STATUS, checkGlobal } from '../network/server-config.js';
import { listAccounts, register, login, logout, startSession, sessionAccount } from './accounts.js';
import { openStore } from './storage.js';

function el(tag, className, parent, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (tag === 'button') n.type = 'button';
  if (text) n.textContent = text;
  parent?.appendChild(n);
  return n;
}

import './auth-polish.js';

export async function requireAccount() {
  let account = null;
  try { account = sessionAccount(); } catch (err) { console.error(err); }
  if (account) await openStore(account).catch(() => { account = null; });
  if (!account) { account = await showAuthScreen(); await openStore(account); }
  addAccountButtons(account);
  return account;
}

function showAuthScreen() {
  return new Promise(async (resolve) => {
    const screen = el('div', 'auth-screen', document.body);
    screen.id = 'auth';
    const card = el('form', 'auth-card', screen);
    card.noValidate = true;
    el('h1', '', card, 'WORLD CHAT 3D');
    const tabs = el('div', 'auth-tabs', card);
    const tabLogin = el('button', '', tabs, 'Masuk');
    tabLogin.id = 'auth-tab-login';
    const tabRegister = el('button', '', tabs, 'Daftar');
    tabRegister.id = 'auth-tab-register';
    const saved = el('div', 'auth-saved', card);
    const field = (id, label, type, autocomplete) => {
      const wrap = el('label', '', card, label);
      const input = el('input', '', wrap);
      Object.assign(input, { id, type, autocomplete, maxLength: type === 'password' ? 64 : 16 });
      input.setAttribute('autocapitalize', 'none');
      return input;
    };
    const user = field('auth-username', 'Nama akun', 'text', 'username');
    const pass = field('auth-password', 'Password', 'password', 'current-password');
    const confirm = field('auth-confirm', 'Ulangi password', 'password', 'new-password');
    const message = el('p', 'auth-message', card);
    message.setAttribute('role', 'alert');
    const submit = el('button', 'auth-submit', card);
    submit.type = 'submit';
    submit.id = 'auth-submit';
    el('p', 'auth-note', card, 'Akun Offline dan Online terpisah. Password yang lupa tidak bisa dipulihkan.');

    let kind = 'offline';
    const bar = el('div', '', card);
    card.insertBefore(bar, card.children[1]);
    const off = el('button', 'auth-submit', bar, '🧍 Akun Offline');
    const on = el('button', 'auth-submit', bar, '🌐 Akun Online');
    const info = el('p', 'auth-note', bar);
    const pick = async (next) => {
      kind = next; off.disabled = kind === 'offline'; on.disabled = kind === 'online';
      message.textContent = ''; saved.hidden = kind === 'online' || mode === 'register' || !accounts.length;
      if (kind === 'offline') { info.textContent = 'Akun Offline: tersimpan di perangkat ini.'; submit.disabled = false; return; }
      submit.disabled = true; info.textContent = STATUS.connecting;
      const { state } = await checkGlobal();
      if (kind !== 'online') return;
      submit.disabled = state !== 'online';
      info.textContent = state === 'online' ? 'Akun Online: tersimpan di server.' : 'Online sedang tidak tersedia. ' + STATUS[state];
    };
    off.onclick = () => pick('offline');
    on.onclick = () => pick('online');

    let mode = 'login', busy = false, accounts = [];
    try {
      accounts = await listAccounts();
    } catch (err) {
      message.textContent = 'Penyimpanan tidak bisa dibaca: ' + err.message;
    }

    const setMode = (next) => {
      mode = next;
      const reg = mode === 'register';
      tabLogin.classList.toggle('active', !reg);
      tabRegister.classList.toggle('active', reg);
      confirm.parentElement.hidden = !reg;
      saved.hidden = kind === 'online' || reg || !accounts.length;
      pass.autocomplete = reg ? 'new-password' : 'current-password';
      submit.textContent = reg ? 'Buat akun' : 'Masuk';
      message.textContent = '';
          };
    for (const a of accounts) {
      el('button', '', saved, a.username).addEventListener('click', () => { user.value = a.username; pass.value = ''; pass.focus(); });
    }
    tabLogin.addEventListener('click', () => setMode('login'));
    tabRegister.addEventListener('click', () => setMode('register'));
    setMode(accounts.length ? 'login' : 'register');
    pick('offline');

    card.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      submit.disabled = true;
      message.textContent = 'Memproses...';
      try {
        const account = mode === 'register'
          ? await register(kind, user.value, pass.value, confirm.value)
          : await login(kind, user.value, pass.value);
        startSession(account);
        screen.remove();
        resolve(account);
      } catch (err) {
        message.textContent = err.name === 'QuotaExceededError' ? 'Penyimpanan browser penuh.' : err.message;
        submit.disabled = false;
        busy = false;
      }
    });
  });
}

/** tombol nama akun di layar karakter dan di dalam dunia */
function addAccountButtons(account) {
  const make = (parent, className) => {
    if (!parent) return;
    const b = el('button', className, parent, `👤 ${account.username}`);
    b.title = 'Keluar / ganti akun';
    b.addEventListener('click', () => {
      b.blur();
      document.exitPointerLock?.();
      if (window.confirm(`Keluar dari akun "${account.username}"?`)) logout();
    });
  };
  make(document.querySelector('.creator-header'), 'account-chip');
  make(document.getElementById('hud'), 'account-chip in-world');
}
