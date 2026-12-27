/**
 * WebSocket client for local / online multiplayer
 */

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
    this.onDisconnect = null;
    this.lastStateSend = 0;
    this.serverUrl = null;
  }

  connect(url, joinPayload) {
    this.serverUrl = url;
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
    }

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    // If url is relative or empty, use current host
    let wsUrl = url;
    if (!wsUrl || wsUrl === 'auto') {
      wsUrl = `${protocol}//${location.host}`;
    } else if (wsUrl.startsWith('http')) {
      wsUrl = wsUrl.replace(/^http/, 'ws');
    }

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      this.connected = true;
      this.ws.send(JSON.stringify({
        type: 'join',
        ...joinPayload
      }));
    };

    this.ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }

      switch (msg.type) {
        case 'welcome':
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
            }
            this.onPlayerState?.(msg);
          }
          break;
        case 'chat':
          this.chatLog.push(msg.msg);
          if (this.chatLog.length > 80) this.chatLog.shift();
          this.onChat?.(msg.msg);
          break;
        case 'pong':
          break;
      }
    };

    this.ws.onclose = () => {
      this.connected = false;
      this.onDisconnect?.();
      // auto-reconnect after 3s
      setTimeout(() => {
        if (!this.connected) this.connect(this.serverUrl, joinPayload);
      }, 3000);
    };

    this.ws.onerror = () => {};
  }

  sendState(player) {
    if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
    const now = performance.now();
    if (now - this.lastStateSend < 50) return; // ~20 Hz
    this.lastStateSend = now;
    this.ws.send(JSON.stringify({
      type: 'state',
      x: player.x,
      y: player.y,
      z: player.z,
      rotY: player.rotY,
      anim: player.anim
    }));
  }

  sendChat(text) {
    if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
    this.ws.send(JSON.stringify({ type: 'chat', text }));
  }

  getOnlinePlayers() {
    return Array.from(this.players.values());
  }
}
