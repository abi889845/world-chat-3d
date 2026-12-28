/**
 * Three.js scene, camera, renderer, lighting, quality tiers
 */

import * as THREE from 'three';
import { createDayNight } from '../world/day-night.js';

export class SceneManager {
  constructor(canvas, quality = 'medium') {
    this.canvas = canvas;
    this.quality = quality;
    this.clock = new THREE.Clock();

    const pixelRatioCap = quality === 'low' ? 1 : quality === 'high' ? 2 : 1.5;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: quality !== 'low',
      powerPreference: quality === 'high' ? 'high-performance' : 'default',
      alpha: false
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x87b8e0, 1);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87b8e0);
    this.scene.fog = new THREE.Fog(0x9ec8e8, 40, quality === 'low' ? 120 : quality === 'high' ? 220 : 160);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 400);

    this._setupLights(quality);

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
  }

  _setupLights(quality) {
    const ambient = new THREE.AmbientLight(0xb0c4d8, 0.55);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xddeeff, 0x445533, 0.45);
    this.scene.add(hemi);

    this.sun = new THREE.DirectionalLight(0xfff2dd, 1.05);
    this.sun.position.set(40, 80, 30);
    this.sun.castShadow = quality !== 'low';
    if (this.sun.castShadow) {
      const s = quality === 'high' ? 2048 : 1024;
      this.sun.shadow.mapSize.set(s, s);
      this.sun.shadow.camera.near = 1;
      this.sun.shadow.camera.far = 200;
      this.sun.shadow.camera.left = -60;
      this.sun.shadow.camera.right = 60;
      this.sun.shadow.camera.top = 60;
      this.sun.shadow.camera.bottom = -60;
      this.sun.shadow.bias = -0.0002;
    }
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setQuality(quality) {
    this.quality = quality;
    const cap = quality === 'low' ? 1 : quality === 'high' ? 2 : 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    this.renderer.shadowMap.enabled = quality !== 'low';
    this.sun.castShadow = quality !== 'low';
    if (this.scene.fog) {
      this.scene.fog.far = quality === 'low' ? 120 : quality === 'high' ? 220 : 160;
    }
    this.resize();
  }

  render() {
    (this.dayNight ||= createDayNight(this))();
    this.renderer.render(this.scene, this.camera);
  }

  getDelta() {
    return Math.min(this.clock.getDelta(), 0.05);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
