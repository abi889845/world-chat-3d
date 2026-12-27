/**
 * WebGL Renderer - terrain, sky, characters, animals
 */

import { createProgram, getUniforms, TERRAIN_VS, TERRAIN_FS, SOLID_VS, SOLID_FS, SKY_VS, SKY_FS } from './shader.js';
import { mat4, vec3, degToRad, clamp } from './math.js';
import { buildSphere, createMesh, buildTree } from './mesh.js';
import { drawPlayer } from '../character/player.js';

export class Renderer {
  constructor(canvas, quality = 'medium') {
    this.canvas = canvas;
    this.quality = quality;
    this.gl = canvas.getContext('webgl', {
      antialias: quality !== 'low',
      alpha: false,
      powerPreference: quality === 'high' ? 'high-performance' : 'default'
    });
    if (!this.gl) throw new Error('WebGL not supported');

    const gl = this.gl;
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.clearColor(0.45, 0.65, 0.85, 1);

    this.terrainProg = createProgram(gl, TERRAIN_VS, TERRAIN_FS);
    this.solidProg = createProgram(gl, SOLID_VS, SOLID_FS);
    this.skyProg = createProgram(gl, SKY_VS, SKY_FS);

    this.terrainUni = getUniforms(gl, this.terrainProg, [
      'uMVP', 'uModel', 'uNormalMat', 'uLightDir', 'uAmbient', 'uFogColor', 'uTime'
    ]);
    this.solidUni = getUniforms(gl, this.solidProg, [
      'uMVP', 'uModel', 'uNormalMat', 'uColor', 'uLightDir', 'uAmbient', 'uFogColor'
    ]);
    this.skyUni = getUniforms(gl, this.skyProg, [
      'uMVP', 'uTopColor', 'uBottomColor', 'uTime'
    ]);

    // Attribute locations (queried after link)
    this.terrainAttr = {
      pos: gl.getAttribLocation(this.terrainProg, 'aPosition'),
      nor: gl.getAttribLocation(this.terrainProg, 'aNormal'),
      col: gl.getAttribLocation(this.terrainProg, 'aColor')
    };
    this.solidAttr = {
      pos: gl.getAttribLocation(this.solidProg, 'aPosition'),
      nor: gl.getAttribLocation(this.solidProg, 'aNormal')
    };
    this.skyAttr = {
      pos: gl.getAttribLocation(this.skyProg, 'aPosition')
    };

    this.skyMesh = this._createSky();
    this.treeMesh = null;
    this.treePositions = [];

    this.lightDir = vec3.fromValues(0.4, 0.85, 0.3);
    vec3.normalize(this.lightDir, this.lightDir);
    this.ambient = vec3.fromValues(0.35, 0.38, 0.4);
    this.fogColor = vec3.fromValues(0.55, 0.7, 0.85);

    this.proj = mat4.create();
    this.view = mat4.create();
    this.viewProj = mat4.create();
    this.model = mat4.create();

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  _createSky() {
    const geo = buildSphere(1, 16, 12);
    // invert normals / indices for inside
    const idx = geo.indices.slice().reverse();
    return createMesh(this.gl, geo.positions, geo.normals, idx);
  }

  setTrees(positions) {
    this.treePositions = positions;
    const treeGeo = buildTree();
    this.treeMesh = createMesh(this.gl, treeGeo.positions, treeGeo.normals, treeGeo.indices, treeGeo.colors);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, this.quality === 'low' ? 1 : 2);
    const w = Math.floor(this.canvas.clientWidth * dpr);
    const h = Math.floor(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
    const aspect = w / Math.max(h, 1);
    mat4.perspective(this.proj, degToRad(60), aspect, 0.3, 320);
  }

  updateCamera(cam) {
    mat4.lookAt(this.view, cam.eye, cam.target, cam.up);
    mat4.multiply(this.viewProj, this.proj, this.view);
  }

  clear() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
  }

  drawSky(time) {
    const gl = this.gl;
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.skyProg);

    // sky follows camera position only (no translation in view effectively via xyww)
    const skyVP = mat4.create();
    // remove translation from view
    const v = this.view;
    const rotOnly = mat4.create();
    rotOnly.set(v);
    rotOnly[12] = 0; rotOnly[13] = 0; rotOnly[14] = 0;
    mat4.multiply(skyVP, this.proj, rotOnly);

    gl.uniformMatrix4fv(this.skyUni.uMVP, false, skyVP);
    gl.uniform3fv(this.skyUni.uTopColor, [0.35, 0.55, 0.9]);
    gl.uniform3fv(this.skyUni.uBottomColor, [0.7, 0.82, 0.9]);
    gl.uniform1f(this.skyUni.uTime, time);

    const aPos = this.skyAttr.pos;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skyMesh.position);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.skyMesh.index);
    gl.drawElements(gl.TRIANGLES, this.skyMesh.indexCount, gl.UNSIGNED_SHORT, 0);
    gl.depthFunc(gl.LESS);
  }

  drawTerrain(chunks, time) {
    const gl = this.gl;
    gl.useProgram(this.terrainProg);

    const identity = mat4.create();
    const normalMat = new Float32Array([1,0,0, 0,1,0, 0,0,1]);

    gl.uniformMatrix4fv(this.terrainUni.uModel, false, identity);
    gl.uniformMatrix3fv(this.terrainUni.uNormalMat, false, normalMat);
    gl.uniform3fv(this.terrainUni.uLightDir, this.lightDir);
    gl.uniform3fv(this.terrainUni.uAmbient, this.ambient);
    gl.uniform3fv(this.terrainUni.uFogColor, this.fogColor);
    gl.uniform1f(this.terrainUni.uTime, time);
    gl.uniformMatrix4fv(this.terrainUni.uMVP, false, this.viewProj);

    const aPos = this.terrainAttr.pos;
    const aNor = this.terrainAttr.nor;
    const aCol = this.terrainAttr.col;
    for (const mesh of chunks) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.position);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normal);
      gl.enableVertexAttribArray(aNor);
      gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 0, 0);

      if (mesh.color && aCol >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.color);
        gl.enableVertexAttribArray(aCol);
        gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.index);
      gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
    }
  }

  drawTrees() {
    if (!this.treeMesh || !this.treePositions.length) return;
    const gl = this.gl;
    // use terrain program (has vertex colors)
    gl.useProgram(this.terrainProg);
    const normalMat = new Float32Array([1,0,0, 0,1,0, 0,0,1]);
    gl.uniform3fv(this.terrainUni.uLightDir, this.lightDir);
    gl.uniform3fv(this.terrainUni.uAmbient, this.ambient);
    gl.uniform3fv(this.terrainUni.uFogColor, this.fogColor);

    const aPos = this.terrainAttr.pos;
    const aNor = this.terrainAttr.nor;
    const aCol = this.terrainAttr.col;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.treeMesh.position);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.treeMesh.normal);
    gl.enableVertexAttribArray(aNor);
    gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 0, 0);
    if (this.treeMesh.color && aCol >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.treeMesh.color);
      gl.enableVertexAttribArray(aCol);
      gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.treeMesh.index);

    const model = mat4.create();
    const mvp = mat4.create();
    // limit trees by quality
    const maxTrees = this.quality === 'low' ? 25 : this.quality === 'high' ? 100 : 55;
    let drawn = 0;
    for (const t of this.treePositions) {
      if (drawn >= maxTrees) break;
      mat4.identity(model);
      mat4.translate(model, model, [t.x, t.y, t.z]);
      mat4.rotateY(model, model, t.r);
      mat4.scale(model, model, [t.s, t.s, t.s]);
      mat4.multiply(mvp, this.viewProj, model);
      gl.uniformMatrix4fv(this.terrainUni.uMVP, false, mvp);
      gl.uniformMatrix4fv(this.terrainUni.uModel, false, model);
      gl.uniformMatrix3fv(this.terrainUni.uNormalMat, false, normalMat);
      gl.drawElements(gl.TRIANGLES, this.treeMesh.indexCount, gl.UNSIGNED_SHORT, 0);
      drawn++;
    }
  }

  drawSolidPlayer(player) {
    const gl = this.gl;
    gl.useProgram(this.solidProg);
    // bind attrib locations
    drawPlayer(
      gl, this.solidProg, this.solidUni, player,
      this.viewProj, this.lightDir, this.ambient, this.fogColor
    );
  }

  getViewProj() {
    return this.viewProj;
  }
}
