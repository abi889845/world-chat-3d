/**
 * Character movement: controller owns world position; animation owns pose only
 */
import { makeNameTag } from '../world/name-tag.js';
import { buildReaper } from '../admin/reaper-avatar.js';
import { buildSekar } from '../admin/sekar-avatar.js';
import { buildPenguasa } from '../admin/penguasa-avatar.js';
import { buildMawar } from '../admin/mawar-avatar.js';
import { buildYami } from '../admin/yami-avatar.js';
import * as THREE from 'three';
import { loadPlayerAvatar } from './character-loader.js';
import { CharacterAnimation } from './character-animation.js';

export class CharacterController {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.options = options;
    this.isLocal = !!options.isLocal;
    this.id = options.id || null;
    this.name = options.name || 'Traveler';
    this.color = options.color || options.clothingColor || '#4CAF50';

    this.position = new THREE.Vector3(options.x || 0, options.y || 2, options.z || 0);
    this.rotationY = options.rotY || 0;
    this.velocityY = 0;
    this.onGround = true;
    this.animState = 'idle';
    this.speed = 0;
    this._displaySpeed = 0; // smoothed for anim hysteresis

    this.root = null;
    this.anim = null;
    this.ready = false;
    this.isPlaceholder = true;
    this.loadMessage = '';

    this.walkSpeed = 4.8;
    this.runSpeed = 9.5;
    this.jumpForce = 8.5;
    this.gravity = 22;
    this.groundOffset = 0;
    this._landTimer = 0;
    this._wasJumping = false;
    this._smoothY = options.y || 2;
  }

  async init() {
    const result = await loadPlayerAvatar({
      color: this.color,
      clothingColor: this.options.clothingColor || this.color,
      hat: this.options.hat,
      clothing: this.options.clothing,
      accessory: this.options.accessory,
      gender: this.options.gender,
      skin: this.options.skin,
      eyeColor: this.options.eyeColor,
      hairStyle: this.options.hairStyle,
      hairColor: this.options.hairColor,
      pants: this.options.pants,
      shoes: this.options.shoes,
      pantsColor: this.options.pantsColor,
      shoeColor: this.options.shoeColor,
      accessories: this.options.accessories || {
        head: this.options.hat || 'none',
        face: 'none',
        body: 'none',
        back: 'none'
      },
      accessoryColors: this.options.accessoryColors || {}
    });

    this.root = result.root;
    this.root.position.copy(this.position);
    this.root.rotation.y = this.rotationY;
    this.scene.add(this.root);

    this.groundOffset = result.groundOffset || 0;
    this.isPlaceholder = result.isPlaceholder;
    this.loadMessage = result.message;
    this._smoothY = this.position.y;

    this.anim = new CharacterAnimation(
      this.root, result.mixer, result.clips, result.isPlaceholder
    );
    this.ready = true;
    this.tag = makeNameTag(this.options.name || 'Traveler', this.options.isLocal === false ? '#ffffff' : '#8dffb0');
    this.scene.add(this.tag);
    this._applyTransform();
    if (result.isPlaceholder) console.info('[character]', result.message);
    return this;
  }

  attack(kind) {
    if (!this.model || performance.now() - (this._lastAtk || 0) < ({ sekar: 1800, penguasa: 3000, yami: 2100, mawar: 1700 }[this.model] || 650)) return false;
    this._lastAtk = performance.now();
    let n = (this.atkCount || 0) + 1;
    if (this.model === 'mawar') { // ganjil = shotgun, genap = pedang (agar pemain lain melihat jurus yang sama)
      if (kind && (n % 2 === 1) !== (kind === 'gun')) n++;
      kind = n % 2 ? 'gun' : 'sword';
    }
    this.atkCount = n;
    this.root.userData.attack?.(kind);
    return true;
  }

  async setModel(model) {
    if (!this.ready || (this.model || '') === model) return;
    this.model = model;
    const build = { reaper: buildReaper, sekar: buildSekar, penguasa: buildPenguasa, yami: buildYami, mawar: buildMawar }[model];
    const result = build
      ? { root: build(), mixer: null, clips: {}, isPlaceholder: true }
      : await loadPlayerAvatar({ ...this.options, color: this.color, clothingColor: this.options.clothingColor || this.color });
    if ((this.model || '') !== model) return;
    const tag = this.tag;
    this.tag = null; // nama tetap dipakai
    this.dispose();
    this.tag = tag;
    this.root = result.root;
    this.anim = new CharacterAnimation(this.root, result.mixer, result.clips, result.isPlaceholder);
    this._applyTransform();
    this.scene.add(this.root);
  }

  /** terapkan pakaian/aksesori baru tanpa memindahkan karakter */
  async setAppearance(look) {
    Object.assign(this.options, look);
    this.color = look.clothingColor || this.color;
    const seq = (this._lookSeq = (this._lookSeq || 0) + 1);
    if (!this.ready || this.model) return; // model admin aktif: dipakai saat kembali
    const result = await loadPlayerAvatar({ ...this.options, color: this.color, clothingColor: this.color });
    if (seq !== this._lookSeq || this.model) return;
    const tag = this.tag;
    this.tag = null;
    this.dispose();
    this.tag = tag;
    this.root = result.root;
    this.anim = new CharacterAnimation(this.root, result.mixer, result.clips, result.isPlaceholder);
    this._applyTransform();
    this.scene.add(this.root);
  }

  updateLocal(dt, input, cameraYaw, getHeight) {
    if (!this.ready) return;
    const d = Math.min(Math.max(dt, 0), 0.05);

    const mx = input.moveX;
    const mz = input.moveZ;
    const len = Math.hypot(mx, mz);
    const running = !!input.run;

    if (len > 0.05) {
      const sin = Math.sin(cameraYaw);
      const cos = Math.cos(cameraYaw);
      const dx = mx * cos + mz * sin;
      const dz = -mx * sin + mz * cos;
      const speed = running ? this.runSpeed : this.walkSpeed;
      const factor = this.onGround ? 1 : 0.55;
      this.position.x += dx * speed * factor * d;
      this.position.z += dz * speed * factor * d;
      this.rotationY = Math.atan2(dx, dz);
      this.speed = speed;
    } else {
      this.speed = 0;
    }

    // Smooth speed for animation (prevent idle/walk flicker)
    const targetDisp = this.speed;
    this._displaySpeed += (targetDisp - this._displaySpeed) * Math.min(1, d * 12);

    if (input.jump && this.onGround) {
      this.velocityY = this.jumpForce;
      this.onGround = false;
      this._wasJumping = true;
      this.animState = 'jump';
    }

    const ground = getHeight(this.position.x, this.position.z) + this.groundOffset;

    if (this.onGround && !this._wasJumping) {
      // Stick to terrain — smooth vertical follow for slopes (no hard snap jitter)
      const dy = ground - this._smoothY;
      // Fast follow downhill/uphill but damped micro-noise
      const follow = Math.min(1, d * 18);
      this._smoothY += dy * follow;
      // If slope drops a lot in one frame, still catch up
      if (Math.abs(dy) > 0.35) this._smoothY = ground;
      this.position.y = this._smoothY;
      this.velocityY = 0;

      // Only leave ground if clearly stepped off a ledge (ground far below)
      // Re-sample a bit ahead is not needed; if next frame ground rises we stick again
    } else {
      // Airborne
      this.velocityY -= this.gravity * d;
      this.position.y += this.velocityY * d;
      this._smoothY = this.position.y;

      if (this.position.y <= ground && this.velocityY <= 0) {
        this.position.y = ground;
        this._smoothY = ground;
        this.velocityY = 0;
        this.onGround = true;
        if (this._wasJumping) {
          this.animState = 'land';
          this._landTimer = 0.2;
          this._wasJumping = false;
        }
      } else {
        this.onGround = false;
        if (this.velocityY < -1) this.animState = 'fall';
        else if (this.velocityY > 0.4) this.animState = 'jump';
      }
    }

    // Animation state with hysteresis
    if (this.onGround) {
      if (this._landTimer > 0) {
        this._landTimer -= d;
        this.animState = 'land';
      } else if (this._displaySpeed > 0.4) {
        this.animState = running || this._displaySpeed > this.walkSpeed + 0.5 ? 'run' : 'walk';
        if (this.speed >= this.runSpeed - 0.1 && running) this.animState = 'run';
        else if (this._displaySpeed > 0.4) this.animState = running ? 'run' : 'walk';
      } else if (this._displaySpeed < 0.2) {
        this.animState = 'idle';
      }
      // else keep previous walk/idle when in dead zone
    }

    this._applyTransform();
    this.anim.setState(this.animState);
    this.anim.update(d);
  }

  updateRemote(dt) {
    if (!this.ready) return;
    this._applyTransform();
    this.anim.setState(this.animState);
    this.anim.update(Math.min(dt, 0.05));
  }

  setNetworkState(x, y, z, rotY, anim) {
    this.position.set(x, y, z);
    this._smoothY = y;
    this.rotationY = rotY;
    if (anim) this.animState = anim;
  }

  _applyTransform() {
    if (!this.root) return;
    // Controller is sole owner of world transform
    this.root.position.x = this.position.x;
    this.root.position.z = this.position.z;
    this.root.position.y = this.position.y;
    this.root.rotation.y = this.rotationY;
    this.tag?.position.set(this.position.x, this.position.y + 2.12, this.position.z);
  }

  getSyncState() {
    return {
      x: this.position.x,
      y: this.position.y,
      z: this.position.z,
      rotY: this.rotationY,
      anim: this.animState,
      model: this.model || '',
      atk: this.atkCount || 0
    };
  }

  dispose() {
    if (this.tag) {
      this.scene.remove(this.tag);
      this.tag.material.map.dispose();
      this.tag.material.dispose();
      this.tag = null;
    }
    if (!this.root) return;
    this.scene.remove(this.root);
    this.root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  }
}
