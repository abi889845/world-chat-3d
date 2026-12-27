/**
 * Character Creator 3D preview (orbit camera, live customization)
 */
import * as THREE from 'three';
import { buildAvatar, applyAppearance } from './avatar-builder.js';
import { loadConfig, saveConfig, defaultConfig, toSpawnOptions } from './character-config.js';
import { inventory } from '../inventory/inventory.js';
import { CATEGORIES } from '../inventory/item-catalog.js';

export class CharacterCreator {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {HTMLElement} rootEl  #creator screen
   */
  constructor(canvas, rootEl) {
    this.canvas = canvas;
    this.rootEl = rootEl;
    this.cfg = inventory.sanitize(loadConfig());
    this.animMode = 'idle';
    this.time = 0;
    this.disposed = false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x1a1d28, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x1a1d28, 8, 18);

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    this.orbit = { theta: 0.35, phi: 0.25, dist: 3.2, targetY: 0.95 };
    this._dragging = false;
    this._lastX = 0;
    this._lastY = 0;
    this._pinch = null;

    this._setupLights();
    this._setupPlatform();
    this._rebuildAvatar();
    this._bindInput();
    this._bindUI();
    this._fillItemOptions();
    this._applyCfgToForm();

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
    this._raf = requestAnimationFrame((t) => this._loop(t));
  }

  _setupLights() {
    this.scene.add(new THREE.AmbientLight(0xb0c0e0, 0.45));
    this.scene.add(new THREE.HemisphereLight(0xddeeff, 0x443322, 0.55));
    const key = new THREE.DirectionalLight(0xfff5e6, 1.15);
    key.position.set(3, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 20;
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -3;
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0x88aaff, 0.35);
    fill.position.set(-4, 2, -2);
    this.scene.add(fill);
  }

  _setupPlatform() {
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.25, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0x2a2f3d, roughness: 0.85, metalness: 0.1 })
    );
    floor.position.y = -0.04;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.02, 8, 48),
      new THREE.MeshStandardMaterial({ color: 0x5b8def, roughness: 0.4, metalness: 0.5 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    this.scene.add(ring);
  }

  _rebuildAvatar() {
    if (this.avatar) {
      this.scene.remove(this.avatar);
      this.avatar.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
    }
    const built = buildAvatar(this.cfg);
    this.avatar = built.root;
    this.scene.add(this.avatar);
    this._hipsY = this.avatar.getObjectByName('hips')?.position.y ?? 0.64;
  }

  updateConfig(partial) {
    // CRITICAL: do not Object.assign accessories (would wipe other slots)
    const acc = partial.accessories;
    const accCol = partial.accessoryColors;
    const rest = { ...partial };
    delete rest.accessories;
    delete rest.accessoryColors;
    Object.assign(this.cfg, rest);

    if (acc) {
      this.cfg.accessories = {
        head: this.cfg.accessories?.head || 'none',
        face: this.cfg.accessories?.face || 'none',
        body: this.cfg.accessories?.body || 'none',
        back: this.cfg.accessories?.back || 'none',
        ...acc
      };
    }
    if (accCol) {
      this.cfg.accessoryColors = {
        head: this.cfg.accessoryColors?.head || '#2a5aaa',
        face: this.cfg.accessoryColors?.face || '#222222',
        body: this.cfg.accessoryColors?.body || '#c0c0c0',
        back: this.cfg.accessoryColors?.back || '#dfe6f0',
        ...accCol
      };
    }

    if (partial.clothing || partial.pants || partial.shoes || partial.hairStyle || partial.gender) {
      this._rebuildAvatar();
    } else {
      applyAppearance(this.avatar, this.cfg);
    }
  }

  setAnim(mode) {
    this.animMode = mode || 'idle';
  }

  getConfig() {
    return { ...this.cfg, accessories: { ...this.cfg.accessories }, accessoryColors: { ...this.cfg.accessoryColors } };
  }

  save() {
    return saveConfig(this.cfg);
  }

  reset() {
    this.cfg = defaultConfig();
    this.cfg.name = document.getElementById('creator-name')?.value || 'Traveler';
    this._rebuildAvatar();
    this._applyCfgToForm();
  }

  _bindInput() {
    const el = this.canvas;
    const onDown = (x, y) => {
      this._dragging = true;
      this._lastX = x;
      this._lastY = y;
    };
    const onMove = (x, y) => {
      if (!this._dragging) return;
      const dx = x - this._lastX;
      const dy = y - this._lastY;
      this._lastX = x;
      this._lastY = y;
      this.orbit.theta -= dx * 0.008;
      this.orbit.phi += dy * 0.006;
      this.orbit.phi = Math.max(-0.2, Math.min(1.2, this.orbit.phi));
    };
    const onUp = () => {
      this._dragging = false;
    };

    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture?.(e.pointerId);
      onDown(e.clientX, e.clientY);
    });
    el.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.orbit.dist *= e.deltaY > 0 ? 1.08 : 0.92;
        this.orbit.dist = Math.max(1.8, Math.min(5.5, this.orbit.dist));
      },
      { passive: false }
    );

    // pinch zoom
    el.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 2) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          this._pinch = d;
        }
      },
      { passive: true }
    );
    el.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 2 && this._pinch) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          const ratio = this._pinch / d;
          this.orbit.dist *= ratio;
          this.orbit.dist = Math.max(1.8, Math.min(5.5, this.orbit.dist));
          this._pinch = d;
        }
      },
      { passive: true }
    );
  }

  _bindUI() {
    const $ = (id) => document.getElementById(id);
    const bindColor = (id, key) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', () => this.updateConfig({ [key]: el.value }));
    };
    bindColor('cfg-skin', 'skin');
    bindColor('cfg-eye', 'eyeColor');
    bindColor('cfg-hair-color', 'hairColor');
    bindColor('cfg-cloth-color', 'clothingColor');
    bindColor('cfg-pants-color', 'pantsColor');
    bindColor('cfg-shoe-color', 'shoeColor');

    const bindSelect = (id, key) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('change', () => this.updateConfig({ [key]: el.value }));
    };
    bindSelect('cfg-hair-style', 'hairStyle');
    bindSelect('cfg-gender', 'gender');
    bindSelect('cfg-clothing', 'clothing');
    bindSelect('cfg-pants', 'pants');
    bindSelect('cfg-shoes', 'shoes');

    const bindAcc = (id, slot) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('change', () => {
        this.updateConfig({ accessories: { [slot]: el.value } });
      });
    };
    bindAcc('cfg-acc-head', 'head');
    bindAcc('cfg-acc-face', 'face');
    bindAcc('cfg-acc-body', 'body');
    bindAcc('cfg-acc-back', 'back');

    const bindAccColor = (id, slot) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', () => {
        this.updateConfig({ accessoryColors: { [slot]: el.value } });
      });
    };
    bindAccColor('cfg-acc-color-head', 'head');
    bindAccColor('cfg-acc-color-face', 'face');
    bindAccColor('cfg-acc-color-body', 'body');
    bindAccColor('cfg-acc-color-back', 'back');

    document.querySelectorAll('[data-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-anim]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.setAnim(btn.dataset.anim);
      });
    });

    document.querySelectorAll('.creator-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.creator-tab').forEach((t) => t.classList.remove('active'));
        document.querySelectorAll('.creator-panel').forEach((p) => p.classList.remove('active'));
        tab.classList.add('active');
        const panel = document.getElementById('panel-' + tab.dataset.panel);
        if (panel) panel.classList.add('active');
      });
    });
  }

  /** isi dropdown dari katalog; item terkunci tampil tapi tidak bisa dipilih */
  _fillItemOptions() {
    for (const cat of CATEGORIES) {
      const select = document.getElementById(cat.select);
      if (!select) continue;
      for (const item of inventory.list(cat.id)) {
        let opt = [...select.options].find((o) => o.value === item.value);
        if (!opt) select.add((opt = new Option(item.name, item.value)));
        const owned = inventory.isOwned(item.id);
        opt.disabled = !owned;
        opt.textContent = (owned ? '' : '🔒 ') + item.name;
      }
    }
  }

  _applyCfgToForm() {
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el && val != null) el.value = val;
    };
    set('creator-name', this.cfg.name);
    set('cfg-skin', this.cfg.skin);
    set('cfg-eye', this.cfg.eyeColor);
    set('cfg-gender', this.cfg.gender || 'male');
    set('cfg-hair-style', this.cfg.hairStyle);
    set('cfg-hair-color', this.cfg.hairColor);
    set('cfg-clothing', this.cfg.clothing);
    set('cfg-pants', this.cfg.pants);
    set('cfg-shoes', this.cfg.shoes);
    set('cfg-cloth-color', this.cfg.clothingColor);
    set('cfg-pants-color', this.cfg.pantsColor);
    set('cfg-shoe-color', this.cfg.shoeColor);
    set('cfg-acc-head', this.cfg.accessories.head);
    set('cfg-acc-face', this.cfg.accessories.face);
    set('cfg-acc-body', this.cfg.accessories.body);
    set('cfg-acc-back', this.cfg.accessories.back);
    set('cfg-acc-color-head', this.cfg.accessoryColors?.head);
    set('cfg-acc-color-face', this.cfg.accessoryColors?.face);
    set('cfg-acc-color-body', this.cfg.accessoryColors?.body);
    set('cfg-acc-color-back', this.cfg.accessoryColors?.back);
    set('cfg-quality', this.cfg.quality);
    set('cfg-room', this.cfg.roomId);
  }

  _updateCamera() {
    const { theta, phi, dist, targetY } = this.orbit;
    const cp = Math.cos(phi);
    const sp = Math.sin(phi);
    const x = Math.sin(theta) * cp * dist;
    const y = targetY + sp * dist;
    const z = Math.cos(theta) * cp * dist;
    this.camera.position.set(x, y, z);
    this.camera.lookAt(0, targetY, 0);
  }

  _animateAvatar(dt) {
    if (!this.avatar) return;
    this.time += dt;
    const t = this.time;
    const mode = this.animMode;
    const legL = this.avatar.getObjectByName('legL');
    const legR = this.avatar.getObjectByName('legR');
    const armL = this.avatar.getObjectByName('armL');
    const armR = this.avatar.getObjectByName('armR');
    const hips = this.avatar.getObjectByName('hips');
    const head = this.avatar.getObjectByName('head');

    let speed = 0;
    let amp = 0;
    if (mode === 'walk') {
      speed = 8;
      amp = 0.55;
    } else if (mode === 'run') {
      speed = 12;
      amp = 0.85;
    } else if (mode === 'jump') {
      if (hips) hips.position.y = this._hipsY + Math.max(0, Math.sin(t * 6) * 0.35);
      if (legL) legL.rotation.x = -0.4;
      if (legR) legR.rotation.x = -0.4;
      if (armL) armL.rotation.x = -0.5;
      if (armR) armR.rotation.x = -0.5;
      return;
    } else {
      // idle
      if (hips) hips.position.y = this._hipsY + Math.sin(t * 2) * 0.012;
      if (head) head.rotation.y = Math.sin(t * 0.7) * 0.08;
      if (armL) armL.rotation.x = Math.sin(t * 1.2) * 0.06;
      if (armR) armR.rotation.x = -Math.sin(t * 1.2) * 0.06;
      if (legL) legL.rotation.x = 0;
      if (legR) legR.rotation.x = 0;
      return;
    }

    const swing = Math.sin(t * speed);
    if (legL) legL.rotation.x = swing * amp;
    if (legR) legR.rotation.x = -swing * amp;
    if (armL) armL.rotation.x = -swing * amp * 0.8;
    if (armR) armR.rotation.x = swing * amp * 0.8;
    if (hips) {
      hips.position.y = this._hipsY + Math.abs(swing) * (mode === 'run' ? 0.06 : 0.03);
      hips.rotation.y = swing * 0.05;
    }
    if (head) head.rotation.y = -swing * 0.04;
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _loop(now) {
    if (this.disposed) return;
    const dt = Math.min(0.05, (now - (this._last || now)) / 1000);
    this._last = now;
    this._animateAvatar(dt);
    this._updateCamera();
    this.renderer.render(this.scene, this.camera);
    this._raf = requestAnimationFrame((t) => this._loop(t));
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose?.();
      }
    });
  }
}

export { loadConfig, saveConfig, toSpawnOptions, defaultConfig };
