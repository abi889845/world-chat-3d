/**
 * Load GLB avatar or modular stylized avatar (shared with Character Creator)
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildAvatar } from '../creator/avatar-builder.js';

const AVATAR_URL = 'assets/characters/player/avatar.glb';
// avatar.glb opsional: jika tidak ada, jangan diminta ulang untuk tiap pemain/ganti baju
let avatarMissing = false;

export async function loadPlayerAvatar(options = {}) {
  if (avatarMissing) return buildAvatar(options);
  const loader = new GLTFLoader();

  try {
    const gltf = await new Promise((resolve, reject) => {
      loader.load(AVATAR_URL, resolve, undefined, reject);
    });

    const root = gltf.scene;
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0.01) root.scale.multiplyScalar(1.7 / size.y);
    box.setFromObject(root);
    root.position.y -= box.min.y;

    const mixer = new THREE.AnimationMixer(root);
    const clips = mapClips(gltf.animations);

    return {
      root,
      mixer,
      clips,
      isPlaceholder: false,
      isModular: false,
      groundOffset: 0,
      message: 'avatar.glb loaded'
    };
  } catch (err) {
    if (/\b404\b/.test(err?.message || '')) avatarMissing = true;
    console.warn('[character-loader] using modular avatar:', err.message || err);
    return buildAvatar(options);
  }
}

function mapClips(animations) {
  const clips = {};
  const aliases = {
    idle: ['idle', 'standing', 'wait'],
    walk: ['walk', 'walking'],
    run: ['run', 'running', 'sprint'],
    jump: ['jump', 'jumping'],
    fall: ['fall', 'falling', 'air'],
    land: ['land', 'landing']
  };
  for (const anim of animations || []) {
    const name = (anim.name || '').toLowerCase();
    clips[anim.name] = anim;
    for (const [key, list] of Object.entries(aliases)) {
      if (list.some((a) => name.includes(a))) clips[key] = anim;
    }
  }
  return clips;
}
