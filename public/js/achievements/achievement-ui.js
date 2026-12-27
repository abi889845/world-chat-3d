import * as T from 'three';
import { ACHIEVEMENTS } from './achievement-data.js';
import { Achievements } from './achievements.js';
import { inventory } from '../inventory/inventory.js';
import { heightAt } from '../world/terrain.js';

export const SECRETS = [
  { id: 's1', x: 45, z: -20 }, { id: 's2', x: -40, z: -50 }, { id: 's3', x: 60, z: -130 },
  { id: 's4', x: -80, z: -110 }, { id: 's5', x: 40, z: -220 }
];

const el = (tag, cls, parent, text) => {
  const n = document.createElement(tag);
  n.className = cls;
  if (tag === 'button') n.type = 'button';
  if (text) n.textContent = text;
  parent?.appendChild(n);
  return n;
};

export function setupAchievements({ scene, hud, input, npcIds }) {
  const button = el('button', 'hud-btn ach-btn', hud, '🏆');
  button.title = 'Achievement';
  const panel = el('div', 'ach-panel hidden', hud);
  const toast = el('div', 'ach-toast hidden', hud);
  toast.setAttribute('role', 'status');
  const queue = [];
  let showing = false;
  const next = () => {
    const msg = queue.shift();
    showing = !!msg;
    toast.classList.toggle('hidden', !msg);
    if (!msg) return;
    toast.textContent = '';
    msg.forEach((line, i) => el(i ? 'span' : 'strong', '', toast, line));
    setTimeout(next, 4000);
  };
  const ach = new Achievements({
    npcIds,
    onComplete: (a) => {
      const names = a.rewards.map((id) => inventory.item(id)?.name).filter(Boolean).join(', ');
      queue.push(['🏆 Achievement selesai!', `${a.name} berhasil diselesaikan.`, ...(names ? [`Hadiah: ${names} (ada di Wardrobe)`] : [])]);
      if (!showing) next();
    }
  });

  const fmt = (a, v) => a.stat === 'distance' ? `${(v / 1000).toFixed(2)} / ${a.target / 1000} km`
    : a.stat === 'time' ? `${Math.floor(v / 60)} / ${a.target / 60} menit`
    : `${Math.floor(v)} / ${ach.target(a)}`;
  const render = () => {
    const scroll = panel.scrollTop, v = ach.values();
    panel.textContent = '';
    const head = el('div', 'ach-head', panel);
    el('strong', '', head, `Achievement ${Object.keys(ach.data.done).length} / ${ACHIEVEMENTS.length}`);
    el('button', '', head, '✕').addEventListener('click', close);
    let group;
    for (const a of ACHIEVEMENTS) {
      if (a.group !== group) el('h4', '', panel, (group = a.group));
      const done = !!ach.data.done[a.id], target = ach.target(a);
      const row = el('div', 'ach-row' + (done ? ' done' : a.locked ? ' locked' : ''), panel);
      el('strong', '', row, (done ? '✅ ' : a.locked ? '🔒 ' : '') + a.name);
      el('small', '', row, a.desc + (a.rewards.length ? ` · Hadiah: ${a.rewards.map((id) => inventory.item(id)?.name).join(', ')}` : ''));
      if (a.locked) { el('small', '', row, a.locked); continue; }
      const bar = el('progress', '', row);
      bar.max = target; bar.value = done ? target : Math.min(target, v[a.stat]);
      el('small', '', row, done ? 'Selesai' : fmt(a, v[a.stat]));
    }
    panel.scrollTop = scroll;
  };
  let refresh;
  function close() {
    input.achOpen = false;
    panel.classList.add('hidden');
    clearInterval(refresh);
    document.activeElement?.blur?.();
  }
  button.addEventListener('click', () => {
    button.blur();
    if (input.achOpen) return close();
    document.exitPointerLock?.();
    input.achOpen = true;
    panel.classList.remove('hidden');
    render();
    refresh = setInterval(render, 2000);
  });
  addEventListener('keydown', (e) => { if (e.code === 'Escape') close(); });
  for (const id of ['btn-chat', 'btn-players', 'btn-admin']) document.getElementById(id)?.addEventListener('click', close);
  document.querySelector('.wardrobe-btn')?.addEventListener('click', close);
  panel.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  addEventListener('wc3d:npc-talk', (e) => ach.addOnce('npcs', e.detail.id));

  const geo = new T.OctahedronGeometry(0.35), mat = new T.MeshStandardMaterial({ color: 0x7ff0ff, emissive: 0x2ab8d0 });
  const crystals = SECRETS.filter((s) => !ach.data.secrets.includes(s.id)).map((s) => {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(s.x, heightAt(s.x, s.z) + 0.9, s.z);
    scene.add(mesh);
    return { ...s, mesh };
  });

  let px, pz;
  return {
    ach,
    update(dt, pos, walking) {
      const step = px === undefined ? 0 : Math.hypot(pos.x - px, pos.z - pz);
      px = pos.x; pz = pos.z;
      ach.update(walking && step < 1.5 ? step : 0); // teleportasi tidak dihitung
      for (const c of crystals) {
        if (!c.mesh.parent) continue;
        const d = Math.hypot(pos.x - c.x, pos.z - c.z);
        c.mesh.visible = d < 60;
        c.mesh.rotation.y += dt * 2;
        if (d < 2 && ach.addOnce('secrets', c.id)) scene.remove(c.mesh);
      }
    }
  };
}
