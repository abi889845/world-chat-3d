/**
 * WORLD CHAT 3D — Admin Mode (client-side prototype gate)
 * Note: access code is client-only; server must validate if admin grants privileges later.
 */

import { listAdminCharacters, getAdminCharacter } from './admin-characters.js';

const ADMIN_SESSION_KEY = 'wc3d_admin_session_v1';

/** Simple client gate — not secure against inspection */
function checkAccessCode(code) {
  const expected = String.fromCharCode(56, 56, 57, 56, 52, 53); // not shown in UI
  return String(code || '').trim() === expected;
}

export class AdminMode {
  /**
   * @param {{ onSelectCharacter?: (entry: object|null) => void, onClose?: () => void }} hooks
   */
  constructor(hooks = {}) {
    this.hooks = hooks;
    this.unlocked = sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    this.selectedId = null;

    this.btn = document.getElementById('btn-admin');
    this.loginModal = document.getElementById('admin-login-modal');
    this.panel = document.getElementById('admin-panel');
    this.codeInput = document.getElementById('admin-code-input');
    this.loginError = document.getElementById('admin-login-error');
    this.listEl = document.getElementById('admin-char-list');
    this.previewName = document.getElementById('admin-preview-name');
    this.previewDesc = document.getElementById('admin-preview-desc');
    this.previewEmpty = document.getElementById('admin-preview-empty');
    this.btnUse = document.getElementById('admin-btn-use');
    this.btnBack = document.getElementById('admin-btn-back');

    this._bind();
    this._renderList();
  }

  _bind() {
    this.btn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.unlocked) this.openPanel();
      else this.openLogin();
    });

    document.getElementById('admin-login-cancel')?.addEventListener('click', () => this.closeLogin());
    document.getElementById('admin-login-submit')?.addEventListener('click', () => this._tryLogin());
    this.codeInput?.addEventListener('keydown', (e) => {
      if (e.code === 'Enter') {
        e.preventDefault();
        this._tryLogin();
      }
      e.stopPropagation();
    });

    this.btnBack?.addEventListener('click', () => this.closePanel());
    this.btnUse?.addEventListener('click', () => this._useSelected());

    // backdrop click closes login
    this.loginModal?.addEventListener('click', (e) => {
      if (e.target === this.loginModal) this.closeLogin();
    });
  }

  showButton(visible) {
    if (!this.btn) return;
    this.btn.classList.toggle('hidden', !visible);
  }

  openLogin() {
    if (this.loginError) {
      this.loginError.textContent = '';
      this.loginError.classList.add('hidden');
    }
    if (this.codeInput) this.codeInput.value = '';
    this.loginModal?.classList.remove('hidden');
    setTimeout(() => this.codeInput?.focus(), 50);
  }

  closeLogin() {
    this.loginModal?.classList.add('hidden');
  }

  _tryLogin() {
    const code = this.codeInput?.value || '';
    if (!checkAccessCode(code)) {
      if (this.loginError) {
        this.loginError.textContent = 'Kode admin salah!';
        this.loginError.classList.remove('hidden');
      }
      return;
    }
    this.unlocked = true;
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } catch (_) {}
    this.closeLogin();
    this.openPanel();
  }

  openPanel() {
    this._renderList();
    this.panel?.classList.remove('hidden');
  }

  closePanel() {
    this.panel?.classList.add('hidden');
    this.hooks.onClose?.();
  }

  _renderList() {
    if (!this.listEl) return;
    const items = listAdminCharacters();
    this.listEl.innerHTML = '';

    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'admin-list-empty';
      empty.textContent = 'Belum ada karakter admin';
      this.listEl.appendChild(empty);
      this._showPreview(null);
      return;
    }

    for (const entry of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'admin-char-item' + (entry.id === this.selectedId ? ' active' : '');
      btn.innerHTML = `<span class="admin-char-name">${escapeHtml(entry.name)}</span>` +
        (entry.description
          ? `<span class="admin-char-desc">${escapeHtml(entry.description)}</span>`
          : '');
      btn.addEventListener('click', () => {
        this.selectedId = entry.id;
        this._renderList();
        this._showPreview(entry);
      });
      this.listEl.appendChild(btn);
    }

    if (this.selectedId) {
      this._showPreview(getAdminCharacter(this.selectedId));
    } else {
      this._showPreview(null);
    }
  }

  _showPreview(entry) {
    if (!entry) {
      if (this.previewName) this.previewName.textContent = '';
      if (this.previewDesc) this.previewDesc.textContent = '';
      this.previewEmpty?.classList.remove('hidden');
      this.btnUse?.classList.add('hidden');
      return;
    }
    this.previewEmpty?.classList.add('hidden');
    if (this.previewName) this.previewName.textContent = entry.name;
    if (this.previewDesc) {
      this.previewDesc.textContent = entry.description || entry.modelUrl || '';
    }
    this.btnUse?.classList.remove('hidden');
  }

  _useSelected() {
    const entry = getAdminCharacter(this.selectedId);
    if (!entry) return;
    this.hooks.onSelectCharacter?.(entry);
    this.closePanel();
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
