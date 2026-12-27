/**
 * Unified input: keyboard + mouse + touch joystick
 * Run button uses pointer events so it works reliably on Android.
 */

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.moveX = 0;
    this.moveZ = 0;
    this.run = false;
    this.lookDX = 0;
    this.lookDY = 0;
    this.chatOpen = false;
    this.playersOpen = false;

    this.keys = {};
    this.isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    this.pointerLocked = false;

    this.joyActive = false;
    this.joyId = null;
    this.joyOrigin = { x: 0, y: 0 };
    this.joyVec = { x: 0, y: 0 };

    this.camActive = false;
    this.camId = null;
    this.camLast = { x: 0, y: 0 };

    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.run = true;
      if (e.code === 'Tab') e.preventDefault();
    });
    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.run = false;
    });

    this.canvas.addEventListener('click', () => {
      if (!this.isTouch && !this.chatOpen && !this.playersOpen) {
        this.canvas.requestPointerLock?.();
      }
    });
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });
    document.addEventListener('mousemove', e => {
      if (this.pointerLocked) {
        this.lookDX += e.movementX * 0.0022;
        this.lookDY += e.movementY * 0.0022;
      }
    });

    if (this.isTouch) {
      document.body.classList.add('is-touch');
      this._bindTouch();
    }
  }

  _bindTouch() {
    const joyZone = document.getElementById('joystick-zone');
    const camZone = document.getElementById('camera-zone');
    const base = document.getElementById('joystick-base');
    const knob = document.getElementById('joystick-knob');
    const runBtn = document.getElementById('btn-run');
    const maxR = 48;

    // --- Joystick ---
    const onJoyStart = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const t = e.changedTouches ? e.changedTouches[0] : e;
      this.joyActive = true;
      this.joyId = t.identifier != null ? t.identifier : 'mouse';
      const rect = base.getBoundingClientRect();
      this.joyOrigin.x = rect.left + rect.width / 2;
      this.joyOrigin.y = rect.top + rect.height / 2;
      this._updateJoy(t.clientX, t.clientY, knob, maxR);
    };
    joyZone.addEventListener('touchstart', onJoyStart, { passive: false });

    // --- Camera drag (right side) - only if not on a button ---
    const onCamStart = (e) => {
      // ignore if target is a button
      if (e.target.closest && e.target.closest('.hud-btn, .panel, #chat-panel, #players-panel')) return;
      e.preventDefault();
      const t = e.changedTouches ? e.changedTouches[0] : e;
      this.camActive = true;
      this.camId = t.identifier != null ? t.identifier : 'mouse';
      this.camLast.x = t.clientX;
      this.camLast.y = t.clientY;
    };
    camZone.addEventListener('touchstart', onCamStart, { passive: false });

    window.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyId) {
          e.preventDefault();
          this._updateJoy(t.clientX, t.clientY, knob, maxR);
        }
        if (t.identifier === this.camId) {
          e.preventDefault();
          this.lookDX += (t.clientX - this.camLast.x) * 0.0045;
          this.lookDY += (t.clientY - this.camLast.y) * 0.0045;
          this.camLast.x = t.clientX;
          this.camLast.y = t.clientY;
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyId) {
          this.joyActive = false;
          this.joyId = null;
          this.joyVec.x = 0;
          this.joyVec.y = 0;
          if (knob) knob.style.transform = 'translate(0,0)';
        }
        if (t.identifier === this.camId) {
          this.camActive = false;
          this.camId = null;
        }
      }
    };
    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);

    // --- Run button: pointer events (more reliable on Android) ---
    if (runBtn) {
      const setRun = (on) => {
        this.run = on;
        runBtn.classList.toggle('active', on);
      };
      runBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        runBtn.setPointerCapture?.(e.pointerId);
        setRun(true);
      });
      runBtn.addEventListener('pointerup', (e) => {
        e.preventDefault();
        setRun(false);
      });
      runBtn.addEventListener('pointercancel', () => setRun(false));
      runBtn.addEventListener('pointerleave', (e) => {
        // only release if we lost capture
        if (this.run) setRun(false);
      });
      // also touch fallback
      runBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setRun(true);
      }, { passive: false });
      runBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        setRun(false);
      }, { passive: false });
      runBtn.addEventListener('touchcancel', () => setRun(false));
    }
  }

  _updateJoy(cx, cy, knob, maxR) {
    let dx = cx - this.joyOrigin.x;
    let dy = cy - this.joyOrigin.y;
    const len = Math.hypot(dx, dy) || 1;
    if (len > maxR) {
      dx = (dx / len) * maxR;
      dy = (dy / len) * maxR;
    }
    this.joyVec.x = dx / maxR;
    this.joyVec.y = dy / maxR;
    if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  endFrame() {
    let mx = 0, mz = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) mz -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) mz += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;

    if (this.isTouch && (this.joyActive || Math.hypot(this.joyVec.x, this.joyVec.y) > 0.02)) {
      mx = this.joyVec.x;
      mz = this.joyVec.y;
    }

    // keyboard run already set via shift; keep touch run as-is
    if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) this.run = true;

    const len = Math.hypot(mx, mz);
    if (len > 1) { mx /= len; mz /= len; }
    this.moveX = mx;
    this.moveZ = mz;

    this._frameLookDX = this.lookDX;
    this._frameLookDY = this.lookDY;
    this.lookDX = 0;
    this.lookDY = 0;
  }

  getLookDelta() {
    return { dx: this._frameLookDX || 0, dy: this._frameLookDY || 0 };
  }
}
