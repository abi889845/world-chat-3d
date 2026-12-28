/** Wardrobe di dalam dunia: ganti kosmetik tanpa memuat ulang */
import { thumb } from '../creator/accessory-preview.js';
import { CATEGORIES } from './item-catalog.js';
import { inventory } from './inventory.js';

const el = (tag, cls, parent, text) => {
  const n = document.createElement(tag);
  n.className = cls;
  if (tag === 'button') n.type = 'button';
  if (text) n.textContent = text;
  parent?.appendChild(n);
  return n;
};

export class Wardrobe {
  /** getConfig() -> konfigurasi karakter; apply(cfg) menyimpan dan menerapkannya */
  constructor({ hud, input, getConfig, apply }) {
    Object.assign(this, { input, getConfig, apply });
    this.category = 'clothing';

    this.button = el('button', 'hud-btn wardrobe-btn', hud, '👕');
    this.button.title = 'Wardrobe';
    this.button.addEventListener('click', () => this.toggle());

    this.panel = el('div', 'wardrobe hidden', hud);
    const head = el('div', 'wardrobe-head', this.panel);
    el('strong', '', head, 'Wardrobe');
    this.count = el('small', '', head);
    el('button', 'wardrobe-close', head, '✕').addEventListener('click', () => this.close());
    this.tabs = el('div', 'wardrobe-tabs', this.panel);
    this.grid = el('div', 'wardrobe-grid', this.panel);
    this.hint = el('p', 'wardrobe-hint', this.panel);
    const colorRow = el('label', 'wardrobe-color', this.panel, 'Warna ');
    this.color = el('input', '', colorRow);
    this.color.type = 'color';
    this.color.addEventListener('change', () => this._setColor(this.color.value));

    // Tombol uji hanya muncul dengan ?dev=1
    if (new URLSearchParams(location.search).has('dev')) {
      const dev = el('div', 'wardrobe-dev', this.panel);
      el('button', '', dev, 'Buka semua (uji)').addEventListener('click', () => inventory.list().forEach((i) => inventory.unlock(i.id)));
      el('button', '', dev, 'Kunci lagi').addEventListener('click', () => {
        inventory.list().forEach((i) => inventory.lock(i.id));
        this.apply(inventory.sanitize(this.getConfig()));
        this.render();
      });
    }

    this.panel.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    for (const id of ['btn-chat', 'btn-players', 'btn-admin']) document.getElementById(id)?.addEventListener('click', () => this.close());
    window.addEventListener('keydown', (e) => { if (e.code === 'Escape') this.close(); });
    inventory.onChange(() => { if (this.input.wardrobeOpen) this.render(); });
  }

  toggle() {
    if (this.input.wardrobeOpen) return this.close();
    this.input.wardrobeOpen = true;
    document.exitPointerLock?.();
    this.panel.classList.remove('hidden');
    document.getElementById('chat-panel')?.classList.add('hidden');
    document.getElementById('players-panel')?.classList.add('hidden');
    this.input.chatOpen = this.input.playersOpen = false;
    this.button.blur();
    this.render();
  }

  close() {
    if (!this.input.wardrobeOpen) return;
    this.input.wardrobeOpen = false;
    this.panel.classList.add('hidden');
    document.activeElement?.blur?.();
  }

  render() {
    const cfg = this.getConfig();
    const cat = CATEGORIES.find((c) => c.id === this.category);
    const current = cat.slot ? cfg.accessories[cat.slot] : cfg[cat.key];
    this.count.textContent = `${inventory.ownedCount()} / ${inventory.list().length} dimiliki`;

    this.tabs.textContent = '';
    for (const c of CATEGORIES) {
      el('button', c.id === this.category ? 'active' : '', this.tabs, c.label)
        .addEventListener('click', () => { this.category = c.id; this.render(); });
    }

    this.grid.textContent = '';
    this.hint.textContent = '';
    const options = [...(cat.slot ? [{ value: 'none', name: 'Tidak ada' }] : []), ...inventory.list(cat.id)];
    for (const item of options) {
      const locked = !!item.id && !inventory.isOwned(item.id);
      const b = el('button', 'wardrobe-item', this.grid, (locked ? '🔒 ' : '') + item.name);
      const src = cat.slot && item.value !== 'none' ? thumb(item.value) : '';
      if (src) { const i = el('img', '', null); i.src = src; i.alt = item.name; i.style.cssText = 'display:block;width:64px;height:64px;margin:0 auto;background:#e9eef8;border-radius:8px'; b.prepend(i); }
      if (item.value === current) b.classList.add('active');
      if (locked) b.classList.add('locked');
      b.setAttribute('aria-pressed', String(item.value === current));
      b.addEventListener('click', () => {
        if (locked) { this.hint.textContent = `${item.name} masih terkunci.`; return; }
        this._equip(cat, item.value);
      });
    }
    this.color.value = cat.slot ? cfg.accessoryColors[cat.slot] : cfg[cat.color];
  }

  _equip(cat, value) {
    const cfg = this.getConfig();
    if (cat.slot) cfg.accessories = { ...cfg.accessories, [cat.slot]: value };
    else cfg[cat.key] = value;
    this.apply(cfg);
    this.render();
  }

  _setColor(value) {
    const cat = CATEGORIES.find((c) => c.id === this.category);
    const cfg = this.getConfig();
    if (cat.slot) cfg.accessoryColors = { ...cfg.accessoryColors, [cat.slot]: value };
    else cfg[cat.color] = value;
    this.apply(cfg);
  }
}
