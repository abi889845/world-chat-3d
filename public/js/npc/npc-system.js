/**
 * Interaksi & dialog NPC (lokal, tanpa server). Isi dialog ada di npc-data.js.
 * NPC bawaan desa dicocokkan lewat nama; entri ber-`spawn` dibuat di sini.
 */
import { NPC_DATA } from './npc-data.js';
import { buildAvatar } from '../creator/avatar-builder.js';
import { CharacterAnimation } from '../characters/character-animation.js';
import { makeNameTag } from '../world/name-tag.js';
import { heightAt } from '../world/terrain.js';

const TALK_RANGE = 2.8;  // jarak untuk mulai bicara
const LEAVE_RANGE = 4.5; // dialog tertutup jika menjauh

/** Aktif lewat sentuh (termasuk jari kedua saat joystick dipegang), mouse, dan keyboard */
function onTap(el, fn) {
  let down = null;
  el.addEventListener('pointerdown', (e) => { down = e.pointerId; });
  el.addEventListener('pointerup', (e) => { if (e.button === 0 && down === e.pointerId) fn(); down = null; });
  el.addEventListener('pointercancel', () => { down = null; });
  el.addEventListener('click', (e) => { if (e.detail === 0) fn(); });
}

function make(tag, className, parent, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (tag === 'button') el.type = 'button';
  if (text) el.textContent = text;
  parent?.appendChild(el);
  return el;
}

export class NpcSystem {
  constructor({ scene, village, input, hud }) {
    this.input = input;
    this.entries = [];
    this.near = null;
    this.active = null;

    for (const data of NPC_DATA) {
      let npc = village.npcs.find((n) => n.name === data.name);
      let own = false;
      if (!npc && data.spawn) { npc = this._spawn(scene, data); own = true; }
      if (!npc) { console.warn('[npc] tidak ditemukan:', data.name); continue; }
      this.entries.push({ data, npc, own, blend: 0, speak: 0, time: 0 });
    }

    this._buildUI(hud);
    window.addEventListener('keydown', (e) => this._onKey(e));
  }

  _spawn(scene, data) {
    const s = data.spawn;
    const { root } = buildAvatar({ gender: s.gender, color: s.color, clothingColor: s.color, hairStyle: s.hairStyle, hairColor: s.hairColor });
    root.position.set(s.x, heightAt(s.x, s.z), s.z);
    root.rotation.y = s.yaw || 0;
    scene.add(root);
    const tag = makeNameTag(data.name, '#ffe08a');
    tag.position.set(s.x, root.position.y + 2.05, s.z);
    scene.add(tag);
    return { root, tag, anim: new CharacterAnimation(root, null, {}, true) };
  }

  _buildUI(hud) {
    this.prompt = make('button', 'npc-prompt hidden', hud);
    onTap(this.prompt, () => { if (this.near) this.open(this.near); });

    const box = this.box = make('div', 'npc-dialog hidden', hud);
    box.setAttribute('role', 'dialog');
    const head = make('div', 'npc-head', box);
    const who = make('div', 'npc-who', head);
    this.elName = make('strong', '', who);
    this.elRole = make('small', '', who);
    const close = make('button', 'npc-close', head, '✕');
    close.setAttribute('aria-label', 'Tutup dialog');
    onTap(close, () => this.close());
    this.elText = make('p', 'npc-text', box);
    this.elText.setAttribute('aria-live', 'polite');
    this.elActions = make('div', 'npc-actions', box);
    box.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  }

  open(entry) {
    this.active = entry;
    entry.npc.talking = true;
    document.exitPointerLock?.();
    this.elName.textContent = entry.data.name;
    this.elRole.textContent = entry.data.role || '';
    this.prompt.classList.add('hidden');
    this.box.classList.remove('hidden');
    this._say(entry.data.greeting);
    window.dispatchEvent(new CustomEvent('wc3d:npc-talk', { detail: { id: entry.data.id } }));
  }

  close() {
    if (!this.active) return;
    this.active.npc.talking = false;
    this.active.speak = 0;
    this.active = null;
    this.box.classList.add('hidden');
    document.activeElement?.blur?.();
  }

  _say(lines) {
    this.lines = lines;
    this.index = 0;
    this._renderLine();
  }

  _renderLine() {
    const line = this.lines[this.index] || '';
    this.elText.textContent = line;
    this.active.speak = Math.min(5, 0.8 + line.length * 0.045);
    this.elActions.textContent = '';
    document.activeElement?.blur?.();
    if (this.index < this.lines.length - 1) {
      this._button('Lanjut ▸', () => { this.index++; this._renderLine(); }, 'npc-next');
      return;
    }
    this.active.data.topics?.forEach((t, i) => this._button(`${i + 1}. ${t.label}`, () => this._say(t.lines)));
    this._button('Sampai jumpa', () => this.close(), 'npc-bye');
  }

  _button(label, fn, extra = '') {
    onTap(make('button', 'npc-btn ' + extra, this.elActions, label), fn);
  }

  _onKey(e) {
    if (e.repeat || this.input.chatOpen || this.input.playersOpen || this.input.wardrobeOpen) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
    if (document.querySelector('#admin-panel:not(.hidden), #admin-login-modal:not(.hidden)')) return;
    if (e.code === 'Escape') { this.close(); return; }
    if (e.code === 'KeyE') {
      if (!this.active) { if (this.near) this.open(this.near); return; }
      if (this.index < this.lines.length - 1) { this.index++; this._renderLine(); } else this.close();
      return;
    }
    const n = this.active && /^(Digit|Numpad)([1-9])$/.exec(e.code);
    if (n && this.index === this.lines.length - 1) {
      const topic = this.active.data.topics?.[Number(n[2]) - 1];
      if (topic) this._say(topic.lines);
    }
  }

  /** panggil setelah village.update() supaya gestur bicara tidak tertimpa animasi dasar */
  update(dt, player) {
    const dist = (e) => Math.hypot(player.x - e.npc.root.position.x, player.z - e.npc.root.position.z);
    const menuOpen = this.input.chatOpen || this.input.playersOpen || this.input.wardrobeOpen;
    if (this.active && (menuOpen || dist(this.active) > LEAVE_RANGE)) this.close();

    let near = null, best = TALK_RANGE;
    for (const e of this.entries) {
      const d = dist(e);
      if (d < best) { best = d; near = e; }
      const { root, anim } = e.npc;
      const talking = e === this.active;
      if (e.own) {
        root.visible = e.npc.tag.visible = d < 80;
        if (root.visible) { anim.setState('idle'); anim.update(dt); }
      }
      if (talking) root.rotation.y = Math.atan2(player.x - root.position.x, player.z - root.position.z);
      this._gesture(e, anim, dt, talking);
    }
    this.near = near;

    const show = !!near && !this.active && !menuOpen;
    this.prompt.classList.toggle('hidden', !show);
    if (show) {
      const label = `💬 Bicara dengan ${near.data.name}` + (this.input.isTouch ? '' : '  [E]');
      if (this.prompt.textContent !== label) this.prompt.textContent = label;
    }
  }

  /** gerak tangan & anggukan saat bicara, dengan transisi halus */
  _gesture(e, anim, dt, talking) {
    e.speak = Math.max(0, e.speak - dt);
    const target = talking && e.speak > 0 ? 1 : 0;
    e.blend += (target - e.blend) * Math.min(1, dt * 7);
    if (e.blend < 0.01) return;
    e.time += dt;
    const mix = (bone, v) => { if (bone) bone.rotation.x += (v - bone.rotation.x) * e.blend; };
    mix(anim.armR, -0.55 + Math.sin(e.time * 4.2) * 0.2);
    mix(anim.foreR, -0.9 + Math.sin(e.time * 6.1) * 0.3);
    mix(anim.head, Math.sin(e.time * 5.5) * 0.07);
  }
}
