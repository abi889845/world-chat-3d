/**
 * WORLD CHAT 3D — entry (Character Creator → world)
 */

import * as THREE from 'three';
import { SceneManager } from './three/scene-manager.js';
import { TerrainWorld } from './world/terrain.js';
import { Village, VILLAGE } from './world/village.js';
import { RestAreaPOI, REST_AREA } from './world/poi-rest-area.js';
import { CharacterController } from './characters/character-controller.js';
import { InputManager } from './controls/input-manager.js';
import { NetClient } from './multiplayer/network.js';
import { resolveServer } from './network/server-config.js';
import { CharacterCreator, toSpawnOptions, loadConfig, saveConfig } from './creator/character-creator.js';
import { GuardianSystem } from './admin/guardians.js';
import { setupShops } from './shop/shops.js';
import { loadWallet } from './shop/wallet.js';
import { Wardrobe } from './inventory/wardrobe.js';
import { inventory } from './inventory/inventory.js';
import { AdminMode } from './admin/admin-mode.js';
import { NpcSystem } from './npc/npc-system.js';
import { RegionManager } from './world/regions/region-manager.js';
import { REGIONS, ROADS } from './world/regions/region-data.js';
import { TravelSystem } from './travel/travel-system.js';
import { setupAchievements, SECRETS } from './achievements/achievement-ui.js';
import { createAdaptiveResolution } from './three/adaptive-resolution.js';
import { chooseMode, addModeButton } from './multiplayer/mode-menu.js';
import { initSocial } from './multiplayer/social.js';
import { store, onlineToken } from './account/storage.js';
import { GameAudio } from './audio/game-audio.js';
import { addCreatorButton, addHudButton } from './audio/audio-ui.js';

const creatorEl = document.getElementById('creator');
const loading = document.getElementById('loading');
const hud = document.getElementById('hud');
const canvas = document.getElementById('game-canvas');
const creatorCanvas = document.getElementById('creator-canvas');
const connStatus = document.getElementById('conn-status');
const chatPanel = document.getElementById('chat-panel');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const playersPanel = document.getElementById('players-panel');
const playersList = document.getElementById('players-list');
const chatFeed = document.getElementById('chat-feed');
const modelNotice = document.getElementById('model-notice');

const MAX_CHAT_FEED = 20;
let chatFeedItems = [];

let npcSystem;
let shops, guardians;
let regions, travel, achievements, adaptResolution;
let sceneMgr, terrain, animals, restArea, localPlayer, input, net;
let remotePlayers = new Map();
let quality = 'medium';
let running = false;
let characterCreator = null;
let adminMode = null;
let camSens = 1;
const audio = new GameAudio();
if (new URLSearchParams(location.search).has('dev')) window.wc3dAudio = audio; // untuk pengujian
addCreatorButton();
try { camSens = Number(store.getItem('wc3d-sens')) || 1; } catch {}

// Pengatur sensitivitas kamera (preferensi lokal di perangkat ini)
function setupSensitivity() {
  const hud = document.getElementById('hud');
  if (!hud || document.getElementById('sens-box')) return;
  const box = document.createElement('div');
  box.id = 'sens-box';
  box.style.cssText = 'position:absolute;top:72px;right:12px;z-index:46;text-align:right;color:#fff;font-size:12px';
  box.innerHTML = '<button type="button" style="border:0;border-radius:999px;padding:7px 12px;background:rgba(0,0,0,.55);color:#fff">🎚 Kamera</button>' +
    '<label hidden style="display:block;margin-top:6px;padding:10px;border-radius:12px;background:rgba(0,0,0,.75)">Sensitivitas <b></b><br><input type="range" min="0.4" max="2.5" step="0.1" style="width:150px"></label>';
  const btn = box.querySelector('button'), panel = box.querySelector('label'), range = box.querySelector('input'), val = box.querySelector('b');
  range.value = camSens;
  val.textContent = camSens.toFixed(1) + 'x';
  btn.onclick = () => {
    panel.hidden = !panel.hidden;
    panel.style.display = panel.hidden ? 'none' : 'block';
    document.exitPointerLock?.();
    btn.blur();
  };
  panel.style.display = 'none';
  range.oninput = () => {
    camSens = Number(range.value);
    val.textContent = camSens.toFixed(1) + 'x';
    try { store.setItem('wc3d-sens', camSens); } catch {}
  };
  range.onchange = () => range.blur();
  hud.appendChild(box);
}

const cameraRig = { yaw: 0, pitch: 0.35, distance: 7, minDist: 2.5, maxDist: 14 };

let creatorBound = false;

function bootCreator() {
  if (!creatorCanvas || !creatorEl) {
    console.error('[main] creator UI missing');
    return;
  }
  characterCreator = new CharacterCreator(creatorCanvas, creatorEl);
  if (creatorBound) return;
  creatorBound = true;

  document.getElementById('btn-save-char')?.addEventListener('click', () => {
    const name = document.getElementById('creator-name')?.value || 'Traveler';
    characterCreator.cfg.name = name.trim().substring(0, 20);
    characterCreator.cfg.quality = document.getElementById('cfg-quality')?.value || 'medium';
    characterCreator.cfg.roomId = document.getElementById('cfg-room')?.value || 'main';
    characterCreator.save();
    alert('Karakter disimpan di perangkat ini.');
  });

  document.getElementById('btn-reset-char')?.addEventListener('click', () => {
    characterCreator.reset();
  });

  document.getElementById('btn-enter-world')?.addEventListener('click', () => {
    enterWorldFromCreator();
  });
}

async function enterWorldFromCreator() {
  if (!characterCreator) return;

  const name = (document.getElementById('creator-name')?.value || 'Traveler').trim().substring(0, 20);
  characterCreator.cfg.name = name;
  characterCreator.cfg.quality = document.getElementById('cfg-quality')?.value || 'medium';
  characterCreator.cfg.roomId =
    (document.getElementById('cfg-room')?.value || 'main').trim() || 'main';
  characterCreator.save();

  const choice = await chooseMode(characterCreator.cfg.roomId);
  if (!choice || !characterCreator) return;
  const opts = toSpawnOptions(characterCreator.getConfig());
  Object.assign(opts, choice);
  quality = opts.quality || 'medium';

  creatorEl.classList.add('hidden');
  try {
    characterCreator.dispose();
  } catch (_) {}
  characterCreator = null;

  if (loading) loading.classList.remove('hidden');

  try {
    await initWorld(opts);
  } catch (err) {
    console.error(err);
    alert('Gagal memulai: ' + (err.message || err));
    if (loading) loading.classList.add('hidden');
    creatorEl.classList.remove('hidden');
    bootCreator();
  }
}

async function initWorld(opts) {
  if (!canvas) throw new Error('game-canvas not found');

  sceneMgr = new SceneManager(canvas, quality);
  terrain = new TerrainWorld(sceneMgr.scene, quality);
  // pohon/batu procedural tidak tumbuh di wilayah baru dan di jalan
  const roadZones = ROADS.flatMap(({ points }) => points.slice(1).flatMap(([bx, bz], i) => {
    const [ax, az] = points[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4);
    return Array.from({ length: n + 1 }, (_, k) => ({ x: ax + ((bx - ax) * k) / n, z: az + ((bz - az) * k) / n, r: 4.5 }));
  }));
  terrain.setPropExclusionZones([{ x: REST_AREA.x, z: REST_AREA.z, r: REST_AREA.clearRadius }, { x: VILLAGE.x, z: VILLAGE.z, r: VILLAGE.r + 6 },
    ...REGIONS.filter((r) => r.load).map((r) => ({ x: r.x, z: r.z, r: r.radius + 4 })), ...roadZones, ...SECRETS.map((s) => ({ x: s.x, z: s.z, r: 4 }))]);
  terrain.forceRefreshChunks(REST_AREA.x, REST_AREA.z);

  animals = new Village(sceneMgr.scene, quality);
  regions = new RegionManager(sceneMgr.scene, quality, terrain.chunkRes);
  animals.grassBlocked = (x, z) => regions.paved(x, z);

  restArea = new RestAreaPOI(sceneMgr.scene, terrain, quality);
  const poiStatus = await restArea.init();
  console.info('[POI]', poiStatus);
  if (poiStatus.missing?.length && modelNotice) {
    modelNotice.textContent = 'Rest area: aset belum lengkap — ' + poiStatus.missing.join(', ');
    modelNotice.classList.remove('hidden');
    setTimeout(() => modelNotice.classList.add('hidden'), 10000);
  }

  const sx = REST_AREA.x + 4;
  const sz = REST_AREA.z + 5;
  const sy = terrain.getHeight(sx, sz);

  localPlayer = new CharacterController(sceneMgr.scene, {
    isLocal: true,
    name: opts.name,
    color: opts.color,
    clothingColor: opts.clothingColor || opts.color,
    clothing: opts.clothing,
    hat: opts.hat,
    accessory: opts.accessory,
    gender: opts.gender,
    skin: opts.skin,
    eyeColor: opts.eyeColor,
    hairStyle: opts.hairStyle,
    hairColor: opts.hairColor,
    pants: opts.pants,
    shoes: opts.shoes,
    pantsColor: opts.pantsColor,
    shoeColor: opts.shoeColor,
    accessories: opts.accessories,
    accessoryColors: opts.accessoryColors,
    x: sx,
    y: sy,
    z: sz
  });
  await localPlayer.init();

  if (localPlayer.isPlaceholder && modelNotice && !poiStatus.missing?.length) {
    modelNotice.textContent = localPlayer.loadMessage || 'Menggunakan avatar modular';
    modelNotice.classList.remove('hidden');
    setTimeout(() => modelNotice?.classList.add('hidden'), 8000);
  }

  input = new InputManager(canvas);
  setupHUD();
  setupSensitivity();
  npcSystem = new NpcSystem({ scene: sceneMgr.scene, village: animals, input, hud });
  travel = new TravelSystem({ scene: sceneMgr.scene, hud, input, regions, terrain, player: localPlayer });

  // Kualitas High: resolusi dikunci, tidak pernah diturunkan otomatis
  adaptResolution = quality === 'high' ? () => {} : createAdaptiveResolution(sceneMgr.renderer);

  net = new NetClient();
  await loadWallet(); // barang belian harus dikenal sebelum tampilan disaring
  let wardrobeCfg = inventory.sanitize(loadConfig());
  new Wardrobe({
    hud,
    input,
    getConfig: () => ({ ...wardrobeCfg, accessories: { ...wardrobeCfg.accessories }, accessoryColors: { ...wardrobeCfg.accessoryColors } }),
    apply: (cfg) => {
      wardrobeCfg = cfg;
      saveConfig(cfg);
      const look = toSpawnOptions(cfg);
      delete look.name; delete look.roomId; delete look.quality;
      localPlayer.setAppearance(look);
      net.setLook(look);
    }
  });
  achievements = setupAchievements({ scene: sceneMgr.scene, hud, input, npcIds: npcSystem.entries.map((e) => e.data.id) });
  shops = setupShops({ scene: sceneMgr.scene, hud, input });
  guardians = new GuardianSystem(sceneMgr.scene);
  audio.attach(animals);
  addHudButton(hud);
  net.onWelcome = () => {
    for (const [id, rp] of remotePlayers) {
      if (!net.players.has(id)) { rp.dispose(); remotePlayers.delete(id); }
    }
    if (connStatus) {
      connStatus.textContent = '● Connected';
      connStatus.style.color = '#7dffa0';
    }
    renderChatHistory();
    updatePlayersList();
  };
  net.onPlayerJoin = async (p) => {
    await addRemotePlayer(p);
    updatePlayersList();
  };
  net.onPlayerLeave = (id) => {
    const rp = remotePlayers.get(id);
    if (rp) {
      rp.dispose();
      remotePlayers.delete(id);
    }
    updatePlayersList();
  };
  net.onPlayerState = (msg) => {
    const rp = remotePlayers.get(msg.id);
    if (rp && msg.look) rp.setAppearance(msg.look);
    if (rp) rp.setNetworkState(msg.x, msg.y, msg.z, msg.rotY, msg.anim);
    if (rp) {
      rp.setModel(msg.model || '');
      rp.el = msg.el || '';
      rp.gatk = msg.gatk || 0;
      if (rp.seenAtk !== undefined && msg.atk > rp.seenAtk) rp.root?.userData.attack?.(rp.model === 'mawar' ? (msg.atk % 2 ? 'gun' : 'sword') : undefined);
      rp.seenAtk = msg.atk;
    }
  };
  net.onChat = (msg) => {
    appendChat(msg);
    if (msg.from !== localPlayer.name) audio.effect('chat', 0.5);
  };
  net.onChatRejected = ({ reason, retryIn }) => {
    // kembalikan teks supaya pesan tidak hilang
    if (chatInput && !chatInput.value) chatInput.value = lastSentText;
    if (reason === 'cooldown') showCooldown(retryIn || 1000, 'Terlalu cepat, tunggu sebentar…');
    else showCooldown(reason === 'duplicate' ? 2500 : 1500, reason === 'duplicate' ? 'Pesan yang sama baru saja dikirim' : 'Pesan kosong', false);
  };
  net.onDisconnect = () => {
    if (connStatus) {
      connStatus.textContent = '● Koneksi terputus, menyambung ulang...';
      connStatus.style.color = '#ff9800';
    }
  };

  addModeButton(hud, opts.mode);
  if (opts.mode !== 'solo') initSocial(hud, opts);
  if (opts.mode === 'solo') {
    if (connStatus) { connStatus.textContent = '● Mode Solo'; connStatus.style.color = '#8fd3ff'; }
  } else net.resolveUrl = opts.mode === 'global' ? async () => (await resolveServer()).base : null;
  if (opts.mode !== 'solo') net.connect(opts.url, {
    name: opts.name,
    color: opts.color,
    clothing: opts.clothing,
    hat: opts.hat,
    accessory: opts.accessory,
    look: opts,
    roomId: opts.roomId,
    token: opts.mode === 'global' ? onlineToken() : undefined,
    x: localPlayer.position.x,
    y: localPlayer.position.y,
    z: localPlayer.position.z
  });

  if (loading) loading.classList.add('hidden');
  if (hud) hud.classList.remove('hidden');
  if (canvas) canvas.style.display = 'block';

  // Admin button only in-world
  if (!adminMode) {
    adminMode = new AdminMode({
      onSelectCharacter: (entry) => {
        const model = ['reaper', 'sekar', 'penguasa', 'yami', 'mawar'].includes(entry.id) ? entry.id : '';
        localPlayer.setModel(model);
        dispatchEvent(new Event('wc3d:model'));
        document.getElementById('premium-actions').classList.toggle('hidden', !model);
        document.getElementById('btn-attack').classList.toggle('hidden', !model);
        const special = document.getElementById('btn-scythe');
        special.classList.toggle('hidden', !['reaper', 'penguasa', 'yami', 'mawar'].includes(model));
        special.textContent = ['penguasa', 'yami', 'mawar'].includes(model) ? 'Terbang' : 'Sabit: di tangan';
      }
    });
  }
  adminMode.showButton(true);
  hud.addEventListener('click', (e) => { if (e.target.closest('button') && !e.target.closest('#btn-jump,#btn-run,#btn-attack')) audio.effect('click', 0.4); });
  addEventListener('wc3d:npc-talk', () => audio.effect('click', 0.6));
  addEventListener('wc3d:teleport', () => audio.effect('teleport', 0.6));
  addEventListener('wc3d:achievement', () => audio.effect('achievement', 0.7));

  let scytheMode = 0;
  const btnScythe = document.getElementById('btn-scythe');
  btnScythe.addEventListener('click', () => {
    if (localPlayer.root.userData.toggleFly) { // pose melayang bawaan karakter (hanya tampilan)
      btnScythe.textContent = localPlayer.root.userData.toggleFly() ? 'Mendarat' : 'Terbang';
      return;
    }
    scytheMode = (scytheMode + 1) % 3;
    localPlayer.root.userData.setScythe?.(scytheMode);
    btnScythe.textContent = 'Sabit: ' + ['di tangan', 'di punggung', 'dilepas'][scytheMode];
  });
  const slash = (kind) => {
    if (!localPlayer.attack(kind)) return;
    scytheMode = 0;
    if (!localPlayer.root.userData.toggleFly) btnScythe.textContent = 'Sabit: di tangan';
  };
  document.getElementById('btn-attack').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    slash();
  });
  // Mawar Kelam: tombol jurus terpisah (tombol 1 / 2 di PC)
  const mawarSkills = [['sword', '🗡️ Pedang', 'Digit1'], ['gun', '🔫 Shotgun', 'Digit2']].map(([kind, label, key]) => {
    const b = document.getElementById('premium-actions').appendChild(document.createElement('button'));
    b.type = 'button'; b.textContent = label; b.style.touchAction = 'none';
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); slash(kind); });
    window.addEventListener('keydown', (e) => { if (e.code === key && !e.repeat && !input.chatOpen && localPlayer.model === 'mawar') slash(kind); });
    return b;
  });
  const showMawarSkills = () => mawarSkills.forEach((b) => { b.style.display = localPlayer.model === 'mawar' ? '' : 'none'; });
  showMawarSkills();
  addEventListener('wc3d:model', showMawarSkills);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyF' && !input.chatOpen) slash();
  });

  running = true;
  requestAnimationFrame(loop);
}

const pendingPlayers = new Set();

async function addRemotePlayer(data) {
  if (remotePlayers.has(data.id) || pendingPlayers.has(data.id)) return;
  pendingPlayers.add(data.id);
  const p = new CharacterController(sceneMgr.scene, {
    ...data.look,
    id: data.id,
    name: data.name,
    color: data.color,
    clothing: data.clothing,
    hat: data.hat,
    accessory: data.accessory,
    x: data.x,
    y: data.y,
    z: data.z,
    rotY: data.rotY || 0,
    isLocal: false
  });
  try {
    const shownLook = data.look;
    await p.init();
    const latest = net.players.get(data.id);
    if (!latest) { p.dispose(); return; }
    remotePlayers.set(data.id, p);
    // pakaian diganti saat avatar masih dimuat
    if (latest.look && latest.look !== shownLook) await p.setAppearance(latest.look);
    if (data.model) await p.setModel(data.model);
    updatePlayersList();
  } finally {
    pendingPlayers.delete(data.id);
  }
}

function setupHUD() {
  const btnChat = document.getElementById('btn-chat');
  if (btnChat) {
    btnChat.addEventListener('click', (e) => {
      e.preventDefault();
      toggleChat();
    });
    btnChat.addEventListener(
      'touchend',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleChat();
      },
      { passive: false }
    );
  }

  document.getElementById('btn-players')?.addEventListener('click', togglePlayers);
  document.getElementById('btn-close-players')?.addEventListener('click', () => {
    playersPanel?.classList.add('hidden');
    if (input) input.playersOpen = false;
  });
  const send = document.getElementById('chat-send');
  // fokus tetap di kolom ketik: keyboard HP tidak menutup dan menggeser tombol sebelum klik terjadi
  send?.addEventListener('pointerdown', (e) => e.preventDefault());
  send?.addEventListener('click', sendChat);
  chatInput?.addEventListener('keydown', (e) => {
    if (e.code === 'Enter') {
      e.preventDefault();
      sendChat();
    }
    if (e.code === 'Escape' || e.code === 'Tab') {
      e.preventDefault();
      toggleChat(false);
    }
    e.stopPropagation();
  });

  window.addEventListener('keydown', (e) => {
    if (!input) return;
    // Tab = daftar pemain (sesuai README)
    if (e.code === 'Tab' && !e.repeat && !input.chatOpen && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) {
      e.preventDefault();
      if (!hud.classList.contains('hidden')) togglePlayers();
    }
    if (e.code === 'Enter' && !input.chatOpen) {
      toggleChat(true);
      e.preventDefault();
    }
    if (e.code === 'Escape') {
      if (input.chatOpen) toggleChat(false);
      if (input.playersOpen) {
        playersPanel?.classList.add('hidden');
        input.playersOpen = false;
      }
      document.exitPointerLock?.();
    }
  });
}

function toggleChat(force) {
  if (!chatPanel || !input) return;
  const currentlyHidden = chatPanel.classList.contains('hidden');
  const open = force === true || (force !== false && currentlyHidden);
  if (open) {
    chatPanel.classList.remove('hidden');
    input.chatOpen = true;
    input.keys = {};
    input.run = false;
    document.exitPointerLock?.();
    setTimeout(() => {
      chatInput?.focus();
    }, 50);
  } else {
    chatPanel.classList.add('hidden');
    input.chatOpen = false;
    chatInput?.blur();
  }
}

function togglePlayers() {
  if (!playersPanel || !input) return;
  const open = playersPanel.classList.contains('hidden');
  if (open) {
    playersPanel.classList.remove('hidden');
    input.playersOpen = true;
    document.exitPointerLock?.();
    updatePlayersList();
  } else {
    playersPanel.classList.add('hidden');
    input.playersOpen = false;
  }
}

function sendChat() {
  if (!chatInput || !net) return;
  const text = chatInput.value.trim();
  if (!text) return;
  if (performance.now() < cooldownUntil) {
    showCooldown(cooldownUntil - performance.now(), 'Terlalu cepat, tunggu sebentar…');
    return;
  }
  if (!net.sendChat(text)) return; // sedang tidak tersambung: teks tetap di kolom
  lastSentText = text;
  chatInput.value = '';
  showCooldown(1000, '');
}

let lastSentText = '';
let cooldownUntil = 0;
let cooldownTimer;
/** indikator sederhana; hanya memengaruhi tombol kirim, bukan gerakan */
function showCooldown(ms, message, lock = true) {
  const note = document.getElementById('chat-cooldown');
  const button = document.getElementById('chat-send');
  clearTimeout(cooldownTimer);
  if (lock) cooldownUntil = performance.now() + ms;
  if (note) note.textContent = message;
  if (button) button.disabled = lock;
  cooldownTimer = setTimeout(() => {
    if (note) note.textContent = '';
    if (button) button.disabled = false;
  }, ms);
}

function appendChat(msg) {
  if (chatMessages) {
    const div = document.createElement('div');
    div.className = 'chat-line';
    fillChat(div, `${msg.from}:`, ` ${msg.text}`);
    chatMessages.appendChild(div);
    while (chatMessages.children.length > 100) chatMessages.removeChild(chatMessages.firstChild);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  pushChatFeed(msg);
}

function pushChatFeed(msg) {
  if (!chatFeed) return;
  const div = document.createElement('div');
  div.className = 'chat-feed-line';
  fillChat(div, msg.from, msg.text);
  chatFeed.appendChild(div);
  chatFeedItems.push(div);
  while (chatFeedItems.length > MAX_CHAT_FEED) {
    const old = chatFeedItems.shift();
    old?.remove();
  }
}

function renderChatHistory() {
  if (!net) return;
  if (chatMessages) {
    chatMessages.innerHTML = '';
    for (const m of net.chatLog || []) {
      const div = document.createElement('div');
      div.className = 'chat-line';
      fillChat(div, `${m.from}:`, ` ${m.text}`);
      chatMessages.appendChild(div);
    }
  }
  if (chatFeed) {
    chatFeed.innerHTML = '';
    chatFeedItems = [];
    for (const m of (net.chatLog || []).slice(-12)) pushChatFeed(m);
  }
}

function updatePlayersList() {
  if (!playersList || !localPlayer) return;
  playersList.innerHTML = '';
  const li0 = document.createElement('li');
  fillPlayer(li0, localPlayer.color, `${localPlayer.name} (kamu)`);
  playersList.appendChild(li0);
  for (const p of remotePlayers.values()) {
    const li = document.createElement('li');
    fillPlayer(li, p.color, p.name);
    playersList.appendChild(li);
  }
}

/** teks dari pemain lain selalu lewat textContent, tidak pernah innerHTML */
function fillChat(el, from, text) {
  const who = document.createElement('span');
  who.className = 'from';
  who.textContent = from;
  el.replaceChildren(who, document.createTextNode(text));
}

function fillPlayer(el, color, name) {
  const dot = document.createElement('span');
  dot.className = 'player-dot';
  dot.style.background = /^#[0-9a-f]{6}$/i.test(color) ? color : '#4CAF50';
  el.replaceChildren(dot, document.createTextNode(name));
}

function updateCamera(dt) {
  if (!localPlayer || !input || !sceneMgr || !terrain) return;
  const look = input.getLookDelta();
  cameraRig.yaw -= look.dx * camSens;
  cameraRig.pitch += look.dy * camSens;
  cameraRig.pitch = Math.max(-0.9, Math.min(1.1, cameraRig.pitch));

  const z = input.getZoomDelta ? input.getZoomDelta() : 0;
  if (z) {
    cameraRig.distance *= 1 + z * 0.06;
    cameraRig.distance = Math.max(cameraRig.minDist, Math.min(cameraRig.maxDist, cameraRig.distance));
  }

  // Ikuti karakter dengan halus (langsung lompat jika pindah jauh)
  const p = localPlayer.position;
  const k = 1 - Math.exp(-18 * dt);
  const f = cameraRig.focus || (cameraRig.focus = { x: p.x, y: p.y + 1.4, z: p.z });
  const jump = Math.hypot(p.x - f.x, p.z - f.z) > 8;
  f.x += (p.x - f.x) * (jump ? 1 : k);
  f.y += (p.y + 1.4 - f.y) * (jump ? 1 : k);
  f.z += (p.z - f.z) * (jump ? 1 : k);
  const px = f.x, py = f.y, pz = f.z;
  const cp = Math.cos(cameraRig.pitch);
  const sp = Math.sin(cameraRig.pitch);
  const cy = Math.cos(cameraRig.yaw);
  const sy = Math.sin(cameraRig.yaw);

  // Dekatkan kamera jika terhalang rumah/objek besar; menjauh lagi pelan-pelan
  let free = cameraRig.distance;
  for (let d = 0.6; d < free; d += 0.25) {
    const x = px + sy * cp * d, y = py + sp * d, z = pz + cy * cp * d;
    const hit = regions?.blocksCamera(x, y, z) || animals?.colliders.some((o) => !o.follow && o.r > 1 &&
      Math.hypot(x - o.x, z - o.z) < o.r && y < terrain.getHeight(o.x, o.z) + 4.5);
    if (hit) { free = Math.max(1.2, d - 0.3); break; }
  }
  const cur = cameraRig.current ?? free;
  const dist = (cameraRig.current = free < cur ? free : cur + (free - cur) * (1 - Math.exp(-6 * dt)));

  let ex = px + sy * cp * dist;
  let ey = py + sp * dist;
  let ez = pz + cy * cp * dist;
  const ground = terrain.getHeight(ex, ez) + 0.5;
  if (ey < ground) ey = ground;

  sceneMgr.camera.position.set(ex, ey, ez);
  sceneMgr.camera.lookAt(px, py, pz);
}

function loop() {
  if (!running) return;
  const dt = sceneMgr.getDelta();

  input.endFrame();
  localPlayer.updateLocal(
    dt,
    travel.busy ? { moveX: 0, moveZ: 0, run: false, jump: false }
      : { moveX: input.moveX, moveZ: input.moveZ, run: input.run, jump: input.jump },
    cameraRig.yaw,
    (x, z) => terrain.getHeight(x, z)
  );
  terrain.updateChunks(localPlayer.position.x, localPlayer.position.z);
  animals.collide(localPlayer.position);
  regions.collide(localPlayer.position);
  travel.collide(localPlayer.position);
  regions.update(localPlayer.position);
  localPlayer._applyTransform();
  animals.update(dt, localPlayer.position);
  audio.update(dt, localPlayer, cameraRig.yaw, travel.busy);
  npcSystem.update(dt, localPlayer.position);
  travel.update(dt);
  shops.update(localPlayer.position);
  achievements.update(dt, localPlayer.position, !travel.busy && !!(input.moveX || input.moveZ));
  updateCamera(dt);

  for (const [id, data] of net.players) {
    if (!remotePlayers.has(id)) addRemotePlayer(data);
  }
  for (const rp of remotePlayers.values()) rp.updateRemote(dt);

  guardians.update(dt, localPlayer, remotePlayers);
  net.sendState({ ...localPlayer.getSyncState(), ...guardians.netState() });
  sceneMgr.render();
  adaptResolution();
  requestAnimationFrame(loop);
}

// Boot Character Creator (no btn-play)
bootCreator();
