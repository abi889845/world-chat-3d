/**
 * Stable time-based procedural animation (no root Y writes — terrain owns world Y)
 */
export class CharacterAnimation {
  constructor(root, mixer, clips, isPlaceholder) {
    this.root = root;
    this.mixer = mixer;
    this.clips = clips || {};
    this.isPlaceholder = isPlaceholder;
    this.state = 'idle';
    this.prevState = 'idle';
    this.time = 0;
    this.cycle = 0; // walk phase 0..2PI continuous
    this.currentAction = null;
    this.actions = {};

    if (mixer && clips) {
      for (const key of ['idle', 'walk', 'run', 'jump', 'fall', 'land']) {
        if (clips[key]) {
          const a = mixer.clipAction(clips[key]);
          a.enabled = true;
          this.actions[key] = a;
        }
      }
      if (this.actions.idle) {
        this.actions.idle.play();
        this.currentAction = this.actions.idle;
      }
    }

    this.hips = root.getObjectByName('hips');
    this.spine = root.getObjectByName('spine');
    this.head = root.getObjectByName('head');
    this.legL = root.getObjectByName('legL');
    this.legR = root.getObjectByName('legR');
    this.shinL = root.getObjectByName('shinL');
    this.shinR = root.getObjectByName('shinR');
    this.armL = root.getObjectByName('armL');
    this.armR = root.getObjectByName('armR');
    this.foreL = root.getObjectByName('foreArmL');
    this.foreR = root.getObjectByName('foreArmR');

    this._hipsBase = this.hips ? this.hips.position.y : 1;
    this._fade = 1;
  }

  setState(next) {
    if (!next || next === this.state) return;
    this.prevState = this.state;
    this.state = next;
    this._fade = 0;
    if (!this.isPlaceholder && this.mixer) {
      const nextAction = this.actions[next];
      if (nextAction) {
        if (this.currentAction && this.currentAction !== nextAction) {
          this.currentAction.fadeOut(0.2);
        }
        nextAction.reset().fadeIn(0.2).play();
        this.currentAction = nextAction;
      }
    }
  }

  update(dt) {
    // clamp dt to avoid spikes on hitch
    const d = Math.min(Math.max(dt, 0), 0.05);
    this.time += d;
    this._fade = Math.min(1, this._fade + d * 5);
    if (this.mixer) this.mixer.update(d);
    if (this.isPlaceholder) this._procedural(d);
    this.root.userData.tick?.(this.time, this.state);
  }

  _procedural(d) {
    const s = this.state;
    const t = this.time;

    // Never write this.root.position — CharacterController owns world transform

    if (s === 'jump' || s === 'fall') {
      this._setPose({
        legL: -0.5, legR: -0.5, shinL: 0.65, shinR: 0.65,
        armL: -0.65, armR: -0.65, foreL: -0.25, foreR: -0.25,
        hipsY: this._hipsBase, hipsYaw: 0, spineX: 0.08, headY: 0
      });
      return;
    }
    if (s === 'land') {
      this._setPose({
        legL: 0.2, legR: 0.2, shinL: 0.45, shinR: 0.45,
        armL: 0.15, armR: 0.15, foreL: 0.2, foreR: 0.2,
        hipsY: this._hipsBase - 0.03, hipsYaw: 0, spineX: 0.12, headY: 0
      });
      return;
    }

    const moving = s === 'walk' || s === 'run';
    const isRun = s === 'run';

    if (!moving) {
      const breath = Math.sin(t * 2.0) * 0.01;
      const sway = Math.sin(t * 0.9) * 0.025;
      this._setPose({
        legL: 0.03, legR: 0.03, shinL: 0.06, shinR: 0.06,
        armL: Math.sin(t * 1.2) * 0.04, armR: -Math.sin(t * 1.2) * 0.04,
        foreL: 0.12, foreR: 0.12,
        hipsY: this._hipsBase + breath, hipsYaw: sway * 0.1,
        spineX: breath * 0.5, headY: Math.sin(t * 0.55) * 0.06
      });
      return;
    }

    // Continuous phase in radians (stable with variable dt)
    const speed = isRun ? 10.5 : 7.2;
    this.cycle += d * speed;
    if (this.cycle > Math.PI * 2) this.cycle -= Math.PI * 2;
    const swing = Math.sin(this.cycle);
    const swingOpp = Math.sin(this.cycle + Math.PI);
    const thighAmp = isRun ? 0.65 : 0.42;
    const shinAmp = isRun ? 0.75 : 0.48;
    const armAmp = isRun ? 0.55 : 0.32;

    const kneeL = 0.08 + Math.max(0, -swing) * shinAmp;
    const kneeR = 0.08 + Math.max(0, -swingOpp) * shinAmp;

    this._setPose({
      legL: swing * thighAmp,
      legR: swingOpp * thighAmp,
      shinL: kneeL,
      shinR: kneeR,
      armL: -swing * armAmp,
      armR: -swingOpp * armAmp,
      foreL: 0.2 + Math.max(0, swing) * 0.25,
      foreR: 0.2 + Math.max(0, swingOpp) * 0.25,
      hipsY: this._hipsBase + Math.abs(swing) * (isRun ? 0.04 : 0.022),
      hipsYaw: swing * 0.05,
      spineX: isRun ? 0.1 : 0.04,
      headY: -swing * 0.03
    });
  }

  _setPose(p) {
    const setX = (o, v) => { if (o) o.rotation.x = v; };
    setX(this.legL, p.legL);
    setX(this.legR, p.legR);
    setX(this.shinL, p.shinL);
    setX(this.shinR, p.shinR);
    setX(this.armL, p.armL);
    setX(this.armR, p.armR);
    setX(this.foreL, p.foreL);
    setX(this.foreR, p.foreR);
    if (this.hips) {
      this.hips.position.y = p.hipsY;
      this.hips.rotation.y = p.hipsYaw || 0;
      this.hips.rotation.x = 0;
      this.hips.rotation.z = 0;
    }
    if (this.spine) {
      this.spine.rotation.x = p.spineX || 0;
      this.spine.rotation.y = -(p.hipsYaw || 0) * 0.8;
    }
    if (this.head) {
      this.head.rotation.y = p.headY || 0;
      this.head.rotation.x = 0;
    }
  }
}
