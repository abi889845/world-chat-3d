import { setWorldTime } from '../world/day-night.js';
/**
 * WebSocket multiplayer client (preserved from v1)
 */

import { logout } from '../account/accounts.js';

export class NetClient {
  constructor() {
    this.ws = null;
    this.id = null;
    this.connected = false;
    this.players = new Map();
    this.chatLog = [];
    this.onWelcome = null;
    this.onPlayerJoin = null;
    this.onPlayerLeave = null;
    this.onPlayerState = null;
    this.onChat = null;
    this.onChatRejected = null;
    this.onDisconnect = null;
    this.lastStateSend = 0;
    this.serverUrl = null;
    this._joinPayload = null;
    this.resolveUrl = null; // Global: ambil alamat terbaru sebelum menyambung ulang
  }

  connect(url, joinPayload) {
    this.serverUrl = url;
    this._joinPayload = joinPayload;
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
    }

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    let wsUrl = url;
    if (!wsUrl || wsUrl === 'auto') {
      wsUrl = `${protocol}//${location.host}`;
    } else if (wsUrl.startsWith('http')) {
      wsUrl = wsUrl.replace(/^http/, 'ws');
    }

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      this.connected = true;
      this.ws.send(JSON.stringify({ type: 'join', ...joinPayload }));
    };

    this.ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }

      switch (msg.type) {
        case 'welcome':
          setWorldTime(msg.now);
          this.id = msg.id;
          this.players.clear();
          for (const p of msg.players) {
            if (p.id !== this.id) this.players.set(p.id, p);
          }
          this.chatLog = msg.chat || [];
          this.onWelcome?.(msg);
          break;
        case 'playerJoin':
          if (msg.player.id !== this.id) {
            this.players.set(msg.player.id, msg.player);
            this.onPlayerJoin?.(msg.player);
          }
          break;
        case 'playerLeave':
          this.players.delete(msg.id);
          this.onPlayerLeave?.(msg.id);
          break;
        case 'playerState':
          if (msg.id !== this.id) {
            const p = this.players.get(msg.id);
            if (p) {
              p.x = msg.x; p.y = msg.y; p.z = msg.z;
              p.rotY = msg.rotY; p.anim = msg.anim;
              if (msg.look) p.look = msg.look;
            }
            this.onPlayerState?.(msg);
          }
          break;
        case 'chatRejected':
          this.onChatRejected?.(msg);
          break;
        case 'chat':
          this.chatLog.push(msg.msg);
          if (this.chatLog.length > 80) this.chatLog.shift();
          this.onChat?.(msg.msg);
          break;
      }
    };

    this.ws.onclose = (ev) => {
      this.connected = false;
      if (ev.code === 4001) { this._joinPayload = null; logout(); return; } // sesi habis: login ulang
      this.onDisconnect?.();
      setTimeout(async () => {
        const url = (await this.resolveUrl?.()) || this.serverUrl;
        if (!this.connected && this._joinPayload) {
          this.connect(url, this._joinPayload);
        }
      }, 3000);
    };

    this.ws.onerror = () => {};
  }

  sendState(state) {
    if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
    const now = performance.now();
    if (now - this.lastStateSend < 50) return;
    this.lastStateSend = now;
    const look = this._pendingLook;
    this._pendingLook = undefined;
    this.ws.send(JSON.stringify({ type: 'state', ...state, ...(look && { look }) }));
  }

  /** tampilan baru dikirim sekali; juga dipakai saat reconnect */
  setLook(look) {
    if (this._joinPayload) Object.assign(this._joinPayload, { look, clothing: look.clothing, hat: look.hat, accessory: look.accessory });
    this._pendingLook = look;
  }

  sendChat(text) {
    if (!this.connected || !this.ws || this.ws.readyState !== 1) return false;
    this.ws.send(JSON.stringify({ type: 'chat', text }));
    return true;
  }
}
