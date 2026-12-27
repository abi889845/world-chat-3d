/** Mesin Web Audio ringan: satu bus per kategori, cache buffer, sumber aktif terlacak. */
import { settings } from './audio-settings.js';

export const BASE = 'assets/audio/';
const CATS = ['music', 'ambient', 'animal', 'movement', 'other'];

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.bus = {};
    this.buffers = new Map();   // nama -> Promise<AudioBuffer|null> (kecuali musik)
    this.active = new Set();    // {src, cat, name}
    this.failed = new Set();
    this.onUnlock = [];
    settings.onChange(() => this._applyVolumes());
    const unlock = () => this.unlock();
    for (const type of ['pointerdown', 'pointerup', 'keydown', 'touchend', 'click']) addEventListener(type, unlock, true);
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend(); else this.ctx.resume().catch(() => {});
    });
  }

  get ready() { return !!this.ctx && this.ctx.state === 'running'; }

  /** dipanggil pada interaksi pengguna (aturan autoplay browser) */
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      for (const cat of CATS) {
        const g = this.ctx.createGain();
        g.gain.value = settings.gain(cat); // gain kategori sudah termasuk Master
        g.connect(this.master);
        this.bus[cat] = g;
      }
      this.onUnlock.splice(0).forEach((fn) => fn());
    }
    if (this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => {});
  }

  _applyVolumes() {
    if (!this.ctx) return;
    for (const cat of CATS) this.ramp(this.bus[cat].gain, settings.gain(cat), 0.05);
  }

  /** ramp linear: benar-benar mencapai nol */
  ramp(param, target, seconds) {
    const t = this.ctx.currentTime;
    const now = param.value;
    param.cancelScheduledValues(t);
    param.setValueAtTime(now, t);
    param.linearRampToValueAtTime(target, t + seconds);
  }

  /** rate: resolusi decode (musik memakai 32 kHz agar hemat memori HP) */
  async decode(name, rate) {
    const res = await fetch(BASE + name);
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    const bytes = await res.arrayBuffer();
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const dec = rate && Off ? new Off(1, 1, rate) : this.ctx;
    return new Promise((ok, fail) => dec.decodeAudioData(bytes, ok, fail));
  }

  load(name) {
    if (!this.buffers.has(name)) {
      this.buffers.set(name, this.decode(name).catch((e) => {
        console.warn('[audio]', e.message || e);
        this.failed.add(name);
        this.buffers.delete(name); // boleh dicoba lagi (mis. jaringan sempat putus)
        return null;
      }));
    }
    return this.buffers.get(name);
  }

  count(cat) { let n = 0; for (const a of this.active) if (a.cat === cat) n++; return n; }

  /** mulai sumber dari buffer yang sudah ada; mengembalikan handle */
  start(buffer, name, cat, { gain = 1, rate = 1, loop = false, panner = null, dur = 0 } = {}) {
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain();
    src.buffer = buffer;
    src.loop = loop;
    src.playbackRate.value = rate;
    g.gain.value = gain;
    src.connect(g);
    if (panner) { g.connect(panner); panner.connect(this.bus[cat]); } else g.connect(this.bus[cat]);
    const h = { src, gain: g, panner, cat, name, stopped: false };
    h.stop = (fade = 0.03) => {
      if (h.stopped) return;
      h.stopped = true;
      this.ramp(g.gain, 0, fade);
      src.stop(c.currentTime + fade + 0.01);
    };
    src.onended = () => { this.active.delete(h); src.disconnect(); g.disconnect(); panner?.disconnect(); };
    this.active.add(h);
    src.start();
    if (dur && buffer.duration / rate > dur) { // potong ekor supaya tidak bertumpuk
      const end = c.currentTime + dur;
      g.gain.setValueAtTime(gain, end - 0.06);
      g.gain.linearRampToValueAtTime(0, end);
      src.stop(end);
    }
    return h;
  }

  /** efek sekali bunyi; dilewati jika volume kategori 0 atau belum boleh berbunyi */
  async play(name, cat, opts = {}) {
    if (!this.ready || settings.gain(cat) === 0) return null;
    const asked = performance.now();
    const buffer = await this.load(name);
    if (!buffer || performance.now() - asked > 400 || !this.ready) return null; // terlambat: buang
    return this.start(buffer, name, cat, opts);
  }

  panner(ref, max) {
    const p = this.ctx.createPanner();
    Object.assign(p, { panningModel: 'equalpower', distanceModel: 'linear', refDistance: ref, maxDistance: max, rolloffFactor: 1 });
    return p;
  }

  place(panner, x, y, z) {
    if (panner.positionX) { panner.positionX.value = x; panner.positionY.value = y; panner.positionZ.value = z; }
    else panner.setPosition(x, y, z);
  }

  /** pendengar = posisi karakter; arah = arah kamera */
  listen(x, y, z, yaw) {
    const l = this.ctx.listener, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    if (l.positionX) {
      l.positionX.value = x; l.positionY.value = y; l.positionZ.value = z;
      l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz;
      l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0;
    } else {
      l.setPosition(x, y, z);
      l.setOrientation(fx, 0, fz, 0, 1, 0);
    }
  }
}
