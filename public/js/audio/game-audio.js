/** Aturan suara di dunia: musik per desa, ambient, langkah/lompat, hewan, efek lain. */
import { AudioEngine } from './audio-engine.js';
import { settings } from './audio-settings.js';
import { heightAt } from '../world/terrain.js';
import { VILLAGE } from '../world/village.js';
import { REGIONS, roadDistance } from '../world/regions/region-data.js';

const region = (id) => REGIONS.find((r) => r.id === id);
const d2 = (p, x, z) => Math.hypot(p.x - x, p.z - z);

/** Desa 1 mencakup alun-alun dan rest area tempat pemain pertama muncul. */
export const ZONES = [
  { id: 'desa1', track: 'music/desa1-peaceful-town.mp3', circles: [[VILLAGE.x, VILLAGE.z, 40], [12, -8, 28]] },
  { id: 'desa2', track: 'music/desa2-calm-track.mp3', circles: [[region('desa2').x, region('desa2').z, region('desa2').radius + 4]] },
  { id: 'kota', track: 'music/desa3-home-town.mp3', circles: [[region('kota').x, region('kota').z, region('kota').radius + 4]] }
];

export function zoneAt(p, current = null) {
  // histeresis: keluar zona baru dihitung setelah 6 m melewati batas
  const inside = (z, pad) => z.circles.some(([x, zz, r]) => d2(p, x, zz) < r + pad);
  const cur = ZONES.find((z) => z.id === current);
  if (cur && inside(cur, 6)) return current;
  return ZONES.find((z) => inside(z, 0))?.id || null;
}

export function surfaceAt(p) {
  const kota = region('kota'), modern = region('desa2');
  if (d2(p, kota.x, kota.z) < kota.radius) return 'stone';
  const dx = Math.abs(p.x - modern.x), dz = Math.abs(p.z - modern.z);
  if ((dz < 4.6 && dx < 44) || (dx < 4.1 && dz < 41)) return 'stone';
  if (Math.abs(p.x - VILLAGE.x) < 1.4 && p.z < -26 && p.z > VILLAGE.z - 24) return 'stone'; // jalan batu desa 1
  return roadDistance(p.x, p.z) < 1.8 ? 'stone' : 'grass';
}

const MUSIC_LEVEL = 0.6, FADE_OUT = 2, FADE_IN = 3;
const KINDS = {
  cow: { files: ['animals/cow-moo.mp3'], ref: 3, max: 18, wait: [7, 18], gap: [5, 10], gain: 0.9, rate: [0.86, 1.08] },
  frog: { files: [1, 2, 3, 4].map((i) => `animals/frog-${i}.mp3`), ref: 2.5, max: 15, wait: [3, 9], gap: [2, 5], gain: 0.8, rate: [0.92, 1.1] },
  bird: { files: [1, 2, 3].map((i) => `animals/bird-${i}.mp3`), ref: 5, max: 22, wait: [4, 12], gap: [2.5, 6], gain: 0.7, rate: [0.95, 1.1] }
};
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export class GameAudio {
  constructor() {
    this.engine = new AudioEngine();
    this.zone = null;
    this.music = null;       // hanya satu lagu pada satu waktu
    this.musicBusy = false;
    this.loops = {};         // ambient
    this.animals = [];
    this.lastAnimal = 0;
    this.kindReady = {};     // jeda acak antar suara dari jenis hewan yang sama
    this.stepCount = 0;
    this.log = [];           // 60 kejadian terakhir (dipakai pengujian)
    this.prev = null;
  }

  note(type, detail) { this.log.push({ type, detail, t: performance.now() }); if (this.log.length > 60) this.log.shift(); }

  attach(village) {
    this.animals = [
      ...village.cows.map((c) => ({ kind: 'cow', obj: c.g, lift: 1.2 })),
      ...village.frogs.map((f) => ({ kind: 'frog', obj: f.g, lift: 0.2 })),
      ...village.birds.map((b) => ({ kind: 'bird', obj: b.g, lift: 0 }))
    ].map((a) => ({ ...a, next: 0, voice: null }));
    // hanya berkas kecil yang dimuat di awal; musik dimuat saat dibutuhkan
    const preload = () => {
      for (const s of ['grass', 'stone']) for (let i = 1; i <= 5; i++) this.engine.load(`movement/step-${s}-${i}.mp3`);
      for (const k of Object.values(KINDS)) k.files.forEach((f) => this.engine.load(f));
      for (const f of ['movement/jump.mp3', 'movement/land.mp3', 'ui/click.mp3', 'ui/chat.mp3', 'ui/teleport.mp3', 'ui/achievement.mp3']) this.engine.load(f);
    };
    if (this.engine.ctx) preload(); else this.engine.onUnlock.push(preload);
  }

  effect(name, gain = 0.6) { this.note('effect', name); this.engine.play(`ui/${name}.mp3`, 'other', { gain }); }

  /** yaw = arah kamera; busy = sedang teleportasi */
  update(dt, player, yaw, busy) {
    const e = this.engine, p = player.position;
    if (!e.ready) return;
    e.listen(p.x, p.y + 1.4, p.z, yaw);
    this.zone = zoneAt(p, this.zone);
    this._music();
    this._ambient(p);
    this._movement(dt, player, busy);
    this._animals(p);
  }

  _music() {
    const e = this.engine, cur = this.music;
    // volume 0: tidak memuat/memulai lagu; lagu zona lama dihentikan
    const want = settings.gain('music') > 0 || cur?.zone === this.zone ? this.zone : null;
    if (cur) {
      if (cur.zone !== want && !cur.leaving) {
        cur.leaving = true;
        this.note('music-out', cur.zone);
        cur.handle.stop(FADE_OUT);
        cur.handle.src.addEventListener('ended', () => { if (this.music === cur) this.music = null; });
      }
      return;
    }
    if (!want || this.musicBusy || performance.now() < (this.musicRetry || 0)) return;
    const zone = ZONES.find((z) => z.id === want);
    this.musicBusy = true;
    e.decode(zone.track, 32000).then((buffer) => {
      if (this.zone !== want || this.music || !e.ready) return; // sudah pindah saat memuat
      const handle = e.start(buffer, zone.track, 'music', { gain: 0, loop: true });
      Object.assign(handle.src, trimLoop(buffer));
      e.ramp(handle.gain.gain, MUSIC_LEVEL, FADE_IN);
      this.music = { zone: want, handle, leaving: false };
      this.note('music-in', want);
    }).catch((err) => { console.warn('[audio]', err.message || err); this.musicRetry = performance.now() + 8000; })
      .finally(() => { this.musicBusy = false; });
  }

  _loop(key, file, level, panner) {
    const e = this.engine;
    let l = this.loops[key];
    if (!l) {
      if (level <= 0) return null;
      l = this.loops[key] = { handle: null, level: -1 };
      e.load(file).then((buffer) => {
        if (!buffer || this.loops[key] !== l) { if (this.loops[key] === l) delete this.loops[key]; return; }
        l.handle = e.start(buffer, file, 'ambient', { gain: 0, loop: true, panner: panner?.() });
        Object.assign(l.handle.src, trimLoop(buffer));
      });
    }
    if (l.handle && l.level !== level) { l.level = level; e.ramp(l.handle.gain.gain, level, 1.5); }
    return l;
  }

  _ambient(p) {
    const outside = !this.zone;
    this._loop('wind', 'ambient/wind.mp3', outside ? 0.5 : 0.18);
    this._loop('crickets', 'ambient/crickets.mp3', outside ? 0.22 : 0.05);
    // gemericik air mancur Desa 1: posisional, dihentikan jika jauh
    const dist = d2(p, VILLAGE.x, VILLAGE.z), l = this.loops.water;
    if (dist < 17) {
      this._loop('water', 'ambient/water.mp3', 0.45, () => {
        const pan = this.engine.panner(3, 16);
        this.engine.place(pan, VILLAGE.x, heightAt(VILLAGE.x, VILLAGE.z) + 1.5, VILLAGE.z);
        return pan;
      });
    } else if (l && dist > 20) { l.handle?.stop(0.3); delete this.loops.water; }
  }

  _movement(dt, player, busy) {
    const p = player.position, prev = this.prev;
    const now = { x: p.x, z: p.z, ground: player.onGround, phase: null };
    const cycle = player.anim?.isPlaceholder ? player.anim.cycle : null;
    this.prev = now;
    if (!prev) return;
    const moved = Math.hypot(p.x - prev.x, p.z - prev.z);
    if (busy || moved > 3) return; // teleportasi

    if (prev.ground && !player.onGround && player.velocityY > 0) { this._move('jump', 'movement/jump.mp3', 0.7); return; }
    if (!prev.ground && player.onGround) { this._move('land', 'movement/land.mp3', 0.8); return; }

    const walking = player.onGround && player.speed > 0 && moved > Math.min(dt, 0.05) * 1.2 &&
      (player.animState === 'walk' || player.animState === 'run');
    if (!walking) { this.sinceStep = null; return; }
    const run = player.animState === 'run';
    // satu langkah tiap kaki menapak (ayunan terjauh pada animasi); GLB: pakai jeda waktu
    let step = false;
    if (cycle !== null) {
      now.phase = Math.floor((cycle + Math.PI / 2) / Math.PI) % 2;
      step = prev.phase !== null && now.phase !== prev.phase;
    } else {
      this.sinceStep = (this.sinceStep ?? 0) + dt;
      if (this.sinceStep >= (run ? 0.3 : 0.44)) { step = true; this.sinceStep = 0; }
    }
    if (!step) return;
    const surface = surfaceAt(p);
    this.stepCount++;
    this._move(run ? 'run' : 'walk', `movement/step-${surface}-${1 + (this.stepCount % 5)}.mp3`,
      (surface === 'stone' ? 0.45 : 0.75) * (run ? 1.15 : 0.85), { rate: (run ? 1.08 : 0.96) * rnd(0.96, 1.04), dur: run ? 0.24 : 0.32 });
  }

  _move(type, file, gain, opts = {}) {
    this.note(type, file);
    if (this.engine.count('movement') < 3) this.engine.play(file, 'movement', { gain, ...opts });
  }

  _animals(p) {
    const e = this.engine, t = performance.now() / 1000, busyKinds = new Set();
    let voices = 0;
    for (const a of this.animals) {
      if (!a.voice) continue;
      if (a.voice.pending) { voices++; busyKinds.add(a.kind); continue; }
      if (a.voice.stopped || !e.active.has(a.voice)) { a.voice = null; continue; }
      const o = a.obj.position, k = KINDS[a.kind];
      e.place(a.voice.panner, o.x, o.y + a.lift, o.z);
      if (Math.hypot(o.x - p.x, o.y + a.lift - p.y - 1.4, o.z - p.z) > k.max + 3) a.voice.stop(0.2);
      else { voices++; busyKinds.add(a.kind); }
    }
    const silent = settings.gain('animal') === 0;
    for (const a of this.animals) {
      const k = KINDS[a.kind], o = a.obj.position;
      const dist = Math.hypot(o.x - p.x, o.y + a.lift - p.y - 1.4, o.z - p.z);
      if (dist >= k.max) { a.next = 0; continue; }
      if (!a.next) { a.next = t + rnd(0.3, k.wait[1] * 0.6); continue; } // baru masuk jangkauan
      if (t < a.next || a.voice || silent) continue;
      // maks. 2 suara hewan, 1 per jenis, tidak mulai berbarengan
      if (voices >= 2 || busyKinds.has(a.kind) || t - this.lastAnimal < 0.9 || t < (this.kindReady[a.kind] || 0)) continue;
      const file = pick(k.files), buffer = e.buffers.get(file);
      if (!buffer) { e.load(file); continue; }
      a.next = t + rnd(...k.wait);
      this.lastAnimal = t;
      this.kindReady[a.kind] = t + rnd(...k.gap);
      voices++; busyKinds.add(a.kind);
      const hold = a.voice = { stopped: false, pending: true };
      buffer.then((b) => {
        if (a.voice !== hold) return;
        if (!b || !e.ready) { a.voice = null; return; }
        const pan = e.panner(k.ref, k.max);
        e.place(pan, o.x, o.y + a.lift, o.z);
        a.voice = e.start(b, file, 'animal', { gain: k.gain, rate: rnd(...k.rate), panner: pan });
        this.note('animal', a.kind);
      });
    }
  }

  /** ringkasan untuk pengujian (?dev=1) */
  stats() {
    const list = [...this.engine.active].filter((a) => !a.stopped || a.cat === 'music');
    return {
      state: this.engine.ctx?.state || 'belum aktif', zone: this.zone, music: this.music && { zone: this.music.zone, leaving: this.music.leaving, gain: this.music.handle.gain.gain.value },
      musicSources: [...this.engine.active].filter((a) => a.cat === 'music').length,
      active: list.map((a) => a.name), failed: [...this.engine.failed],
      bus: Object.fromEntries(Object.entries(this.engine.bus).map(([k, g]) => [k, g.gain.value]))
    };
  }
}

/** titik loop tanpa hening awal/akhir bawaan MP3 */
function trimLoop(buffer) {
  const d = buffer.getChannelData(0), rate = buffer.sampleRate, limit = 0.002;
  let a = 0, b = d.length - 1;
  while (a < rate && Math.abs(d[a]) < limit) a++;
  while (b > d.length - 3 * rate && Math.abs(d[b]) < limit) b--;
  return { loopStart: a / rate, loopEnd: (b + 1) / rate };
}
