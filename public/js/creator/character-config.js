/**
 * Character appearance config + localStorage
 * Multi-slot accessories + independent colors
 */
import { store } from '../account/storage.js';

const STORAGE_KEY = 'wc3d_character_v3';

export function defaultConfig() {
  return {
    name: 'Traveler',
    gender: 'male',
    skin: '#e8b896',
    eyeColor: '#2a1a10',
    hairStyle: 'short',
    hairColor: '#1a1a1a',
    clothing: 'hoodie',
    pants: 'pants_basic',
    shoes: 'shoes_basic',
    clothingColor: '#4CAF50',
    pantsColor: '#2c3e50',
    shoeColor: '#1a1a1a',
    accessories: {
      head: 'none',
      face: 'none',
      body: 'none',
      back: 'none'
    },
    accessoryColors: {
      head: '#2a5aaa',
      face: '#222222',
      body: '#c0c0c0',
      back: '#dfe6f0'
    },
    quality: 'medium',
    roomId: 'main'
  };
}

function normalizeConfig(cfg) {
  const d = defaultConfig();
  cfg.accessories = {
    head: cfg.accessories?.head || 'none',
    face: cfg.accessories?.face || 'none',
    body: cfg.accessories?.body || 'none',
    back: cfg.accessories?.back || 'none'
  };
  cfg.accessoryColors = {
    head: cfg.accessoryColors?.head || d.accessoryColors.head,
    face: cfg.accessoryColors?.face || d.accessoryColors.face,
    body: cfg.accessoryColors?.body || d.accessoryColors.body,
    back: cfg.accessoryColors?.back || d.accessoryColors.back
  };
  if (!cfg.gender) cfg.gender = 'male';
  return cfg;
}

export function loadConfig() {
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (raw) return normalizeConfig({ ...defaultConfig(), ...JSON.parse(raw) });
    return defaultConfig();
  } catch {
    return defaultConfig();
  }
}

export function saveConfig(cfg) {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(normalizeConfig({ ...cfg })));
    return true;
  } catch (e) {
    console.warn('[character-config] save failed', e);
    return false;
  }
}

export function toSpawnOptions(cfg) {
  cfg = normalizeConfig({ ...defaultConfig(), ...cfg });
  return {
    name: (cfg.name || 'Traveler').trim().substring(0, 20),
    gender: cfg.gender || 'male',
    color: cfg.clothingColor || '#4CAF50',
    clothingColor: cfg.clothingColor,
    clothing: cfg.clothing || 'hoodie',
    hat: cfg.accessories.head || 'none',
    accessory: cfg.accessories.face || 'none',
    skin: cfg.skin,
    eyeColor: cfg.eyeColor,
    hairStyle: cfg.hairStyle,
    hairColor: cfg.hairColor,
    pants: cfg.pants || 'pants_basic',
    shoes: cfg.shoes || 'shoes_basic',
    pantsColor: cfg.pantsColor,
    shoeColor: cfg.shoeColor,
    accessories: { ...cfg.accessories },
    accessoryColors: { ...cfg.accessoryColors },
    quality: cfg.quality || 'medium',
    roomId: cfg.roomId || 'main'
  };
}
