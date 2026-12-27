/**
 * Shared input for mobile + desktop (move, look, run, jump, zoom)
 */

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.moveX = 0;
    this.moveZ = 0;
    this.run = false;
    this.jump = false;
    this.jumpPressed = false;
    this.lookDX = 0;
    this.lookDY = 0;
    this.zoomDelta = 0;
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
    this._pinchDist = null;

    this._frameLookDX = 0;
    this._frameLookDY = 0;
    this._frameZoom = 0;

    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.run = true;
      if (e.code === 'Space') {
        e.preventDefault();
        this.jumpPressed = true;
      }
      if (e.code === 'Tab') e.preventDefault();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.run = false;
    });

    // Tombol tidak boleh tersangkut saat pindah tab / Alt+Tab
    window.addEventListener('blur', () => {
      this.keys = {};
      this.run = false;
    });

    this.canvas.addEventListener('click', () => {
      if (!this.isTouch && !this.chatOpen && !this.playersOpen && !this.wardrobeOpen && !this.shopOpen && !this.travelOpen && !this.achOpen) {
        this.canvas.requestPointerLock?.();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });

    document.addEventListener('mousemove', (e) => {
      if (this.pointerLocked) {
        this.lookDX += e.movementX * 0.0022;
        this.lookDY += e.movementY * 0.0022;
      }
    });

    window.addEventListener(
      'wheel',
      (e) => {
        if (this.chatOpen || this.playersOpen || this.wardrobeOpen || this.shopOpen || this.travelOpen || this.achOpen) return;
        this.zoomDelta += e.deltaY > 0 ? 1 : -1;
      },
      { passive: true }
    );

    // Jump button (HUD)
    const jumpBtn = document.getElementById('btn-jump');
    if (jumpBtn) {
      const pulseJump = () => {
        this.jumpPressed = true;
      };
      jumpBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        pulseJump();
      });
      jumpBtn.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          pulseJump();
        },
        { passive: false }
      );
    }

    // Run button (HUD)
    const runBtn = document.getElementById('btn-run');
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
      runBtn.addEventListener('pointerup', () => setRun(false));
      runBtn.addEventListener('pointercancel', () => setRun(false));
      runBtn.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          setRun(true);
        },
        { passive: false }
      );
      runBtn.addEventListener(
        'touchend',
        (e) => {
          e.preventDefault();
          setRun(false);
        },
        { passive: false }
      );
    }

    if (this.isTouch) {
      document.body.classList.add('is-touch');
      this._bindTouch();
    }
  }

  _bindTouch() {
    const joyZone = document.getElementById('joystick-zone') || document.getElementById('joystick');
    const knob = document.getElementById('joystick-knob') || document.querySelector('#joystick .knob');
    const camZone = document.getElementById('camera-zone') || this.canvas;
    const maxR = 55;

    const onJoyStart = (x, y, id) => {
      this.joyActive = true;
      this.joyId = id;
      this.joyOrigin.x = x;
      this.joyOrigin.y = y;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
    };

    const onCamStart = (x, y, id) => {
      this.camActive = true;
      this.camId = id;
      this.camLast.x = x;
      this.camLast.y = y;
    };

    if (joyZone) {
      joyZone.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length === 0) return;
          const t = e.changedTouches[0];
          e.preventDefault();
          e.stopPropagation();
          if (this.joyId !== null) return;
          onJoyStart(t.clientX, t.clientY, t.identifier);
        },
        { passive: false }
      );
    }

    if (camZone) {
      camZone.addEventListener(
        'touchstart',
        (e) => {
          if (this.camId !== null) { // jari kedua di area kamera = cubit zoom
            e.preventDefault();
            const o = [...e.touches].find((q) => q.identifier === this.camId);
            const n = e.changedTouches[0];
            if (o && n) {
              this.pinchId = n.identifier;
              this._pinchDist = Math.hypot(o.clientX - n.clientX, o.clientY - n.clientY);
            }
            return;
          }
          const t = e.changedTouches[0];
          if (!t) return;
          // Don't steal joystick touches
          if (joyZone) {
            const r = joyZone.getBoundingClientRect();
            if (
              t.clientX >= r.left &&
              t.clientX <= r.right &&
              t.clientY >= r.top &&
              t.clientY <= r.bottom
            ) {
              return;
            }
          }
          e.preventDefault();
          onCamStart(t.clientX, t.clientY, t.identifier);
        },
        { passive: false }
      );
    }

    window.addEventListener(
      'touchmove',
      (e) => {
        // Pinch: hanya dua jari di area kamera, joystick tetap jalan
        if (this._pinchDist != null) {
          const a = [...e.touches].find((q) => q.identifier === this.camId);
          const b = [...e.touches].find((q) => q.identifier === this.pinchId);
          if (a && b) {
            const dist = Math.max(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), 1);
            this.zoomDelta += (this._pinchDist / dist - 1) * 8;
            this._pinchDist = dist;
          }
        }

        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this.joyId) {
            e.preventDefault();
            this._updateJoy(t.clientX, t.clientY, knob, maxR);
          }
          if (t.identifier === this.camId) {
            e.preventDefault();
            if (this._pinchDist != null) { this.camLast.x = t.clientX; this.camLast.y = t.clientY; continue; }
            this.lookDX += (t.clientX - this.camLast.x) * 0.0045;
            this.lookDY += (t.clientY - this.camLast.y) * 0.0045;
            this.camLast.x = t.clientX;
            this.camLast.y = t.clientY;
          }
        }
      },
      { passive: false }
    );

    const endTouch = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.joyId) {
          this.joyActive = false;
          this.joyId = null;
          this.joyVec.x = 0;
          this.joyVec.y = 0;
          if (knob) knob.style.transform = 'translate(0px, 0px)';
        }
        if (t.identifier === this.camId) {
          this.camActive = false;
          this.camId = null;
          this._pinchDist = null;
        }
        if (t.identifier === this.pinchId) {
          this.pinchId = null;
          this._pinchDist = null;
        }
      }
    };

    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);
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
    let mx = 0;
    let mz = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) mz -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) mz += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;

    if (this.isTouch && (this.joyActive || Math.hypot(this.joyVec.x, this.joyVec.y) > 0.02)) {
      mx = this.joyVec.x;
      mz = this.joyVec.y;
    }

    if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) this.run = true;

    const len = Math.hypot(mx, mz);
    if (len > 1) {
      mx /= len;
      mz /= len;
    }
    this.moveX = mx;
    this.moveZ = mz;

    this.jump = this.jumpPressed;
    this.jumpPressed = false;

    this._frameLookDX = this.lookDX;
    this._frameLookDY = this.lookDY;
    this._frameZoom = this.zoomDelta;
    this.lookDX = 0;
    this.lookDY = 0;
    this.zoomDelta = 0;
  }

  getLookDelta() {
    return { dx: this._frameLookDX || 0, dy: this._frameLookDY || 0 };
  }

  getZoomDelta() {
    return this._frameZoom || 0;
  }
}
