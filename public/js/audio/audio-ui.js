/** Panel Pengaturan Audio, dipakai di layar karakter (tab Masuk) dan di dalam dunia. */
import { settings, SLIDERS } from './audio-settings.js';

const el = (tag, cls, parent, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (tag === 'button') n.type = 'button';
  if (text) n.textContent = text;
  parent?.appendChild(n);
  return n;
};

let panel;

function build() {
  panel = el('div', 'audio-panel hidden', document.body);
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Pengaturan Audio');
  const head = el('div', 'audio-head', panel);
  el('strong', '', head, '🔊 Pengaturan Audio');
  el('button', 'audio-close', head, '✕').addEventListener('click', closeAudioPanel);
  const rows = SLIDERS.map(([key, label]) => {
    const row = el('label', 'audio-row', panel);
    el('span', '', row, label);
    const out = el('output', '', row);
    const input = el('input', '', row);
    Object.assign(input, { type: 'range', min: 0, max: 100, step: 1 });
    input.dataset.key = key;
    input.addEventListener('input', () => settings.set(key, Number(input.value)));
    input.addEventListener('change', () => input.blur()); // tombol panah kembali ke karakter
    return { key, input, out };
  });
  const actions = el('div', 'audio-actions', panel);
  const mute = el('button', 'audio-mute', actions);
  mute.addEventListener('click', () => { settings.set('muted', !settings.all.muted); mute.blur(); });
  const reset = el('button', 'audio-reset', actions, 'Reset to Default');
  reset.addEventListener('click', () => { settings.reset(); reset.blur(); });
  const note = el('p', 'audio-note', panel, 'Tersimpan otomatis untuk akun ini di perangkat ini.');

  const render = () => {
    const v = settings.all;
    for (const r of rows) { r.input.value = v[r.key]; r.out.textContent = v[r.key] + '%'; }
    mute.textContent = v.muted ? '🔈 Bunyikan lagi' : '🔇 Mute All';
    mute.setAttribute('aria-pressed', String(v.muted));
    panel.classList.toggle('muted', v.muted);
    note.textContent = v.muted ? 'Semua suara dimatikan.' : 'Tersimpan otomatis untuk akun ini di perangkat ini.';
  };
  settings.onChange(render);
  render();
  panel.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  addEventListener('keydown', (e) => { if (e.code === 'Escape') closeAudioPanel(); });
}

export function closeAudioPanel() { panel?.classList.add('hidden'); }

export function toggleAudioPanel() {
  if (!panel) build();
  panel.classList.toggle('hidden');
  if (!panel.classList.contains('hidden')) document.exitPointerLock?.();
}

/** tombol di tab Masuk (sebelum masuk dunia) */
export function addCreatorButton() {
  const host = document.getElementById('panel-settings');
  if (!host || document.getElementById('btn-audio-creator')) return;
  const b = el('button', 'btn secondary', null, '🔊 Pengaturan Audio');
  b.id = 'btn-audio-creator';
  b.addEventListener('click', toggleAudioPanel);
  host.insertBefore(b, host.querySelector('.creator-actions'));
}

export function addHudButton(hud) {
  const b = el('button', 'hud-btn audio-btn', hud, '🔊');
  b.id = 'btn-audio';
  b.title = 'Pengaturan Audio';
  b.addEventListener('click', () => { toggleAudioPanel(); b.blur(); });
  const icon = () => { b.textContent = settings.all.muted || !settings.all.master ? '🔇' : '🔊'; };
  settings.onChange(icon);
  icon();
  for (const id of ['btn-chat', 'btn-players', 'btn-admin']) document.getElementById(id)?.addEventListener('click', closeAudioPanel);
  hud.querySelector('.wardrobe-btn')?.addEventListener('click', closeAudioPanel);
  hud.querySelector('.ach-btn')?.addEventListener('click', closeAudioPanel);
  document.getElementById('game-canvas')?.addEventListener('pointerdown', closeAudioPanel);
}
