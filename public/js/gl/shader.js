/**
 * Shader compile & program helpers
 */

export function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error('Shader compile error: ' + info);
  }
  return shader;
}

export function createProgram(gl, vsSource, fsSource) {
  const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error('Program link error: ' + info);
  }
  return program;
}

export function getUniforms(gl, program, names) {
  const u = {};
  for (const n of names) {
    u[n] = gl.getUniformLocation(program, n);
  }
  return u;
}

export function getAttributes(gl, program, names) {
  const a = {};
  for (const n of names) {
    a[n] = gl.getAttribLocation(program, n);
  }
  return a;
}

// ---- Common shaders ----

export const TERRAIN_VS = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aColor;

uniform mat4 uMVP;
uniform mat4 uModel;
uniform mat3 uNormalMat;

varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vFog;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(uNormalMat * aNormal);
  vColor = aColor;
  gl_Position = uMVP * vec4(aPosition, 1.0);
  // simple distance fog factor (will refine in FS)
  float dist = length(gl_Position.xyz);
  vFog = clamp(1.0 - dist / 180.0, 0.0, 1.0);
}
`;

export const TERRAIN_FS = `
precision mediump float;

uniform vec3 uLightDir;
uniform vec3 uAmbient;
uniform vec3 uFogColor;
uniform float uTime;

varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vFog;

void main() {
  vec3 N = normalize(vNormal);
  float diff = max(dot(N, uLightDir), 0.0);
  vec3 col = vColor * (uAmbient + diff * 0.75);
  // slight height tint
  col += vec3(0.02, 0.03, 0.01) * (vWorldPos.y * 0.02);
  col = mix(uFogColor, col, vFog);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const SOLID_VS = `
attribute vec3 aPosition;
attribute vec3 aNormal;

uniform mat4 uMVP;
uniform mat4 uModel;
uniform mat3 uNormalMat;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vFog;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(uNormalMat * aNormal);
  gl_Position = uMVP * vec4(aPosition, 1.0);
  float dist = length(gl_Position.xyz);
  vFog = clamp(1.0 - dist / 160.0, 0.0, 1.0);
}
`;

export const SOLID_FS = `
precision mediump float;

uniform vec3 uColor;
uniform vec3 uLightDir;
uniform vec3 uAmbient;
uniform vec3 uFogColor;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vFog;

void main() {
  vec3 N = normalize(vNormal);
  float diff = max(dot(N, uLightDir), 0.15);
  vec3 col = uColor * (uAmbient + diff * 0.85);
  col = mix(uFogColor, col, vFog);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const SKY_VS = `
attribute vec3 aPosition;
uniform mat4 uMVP;
varying vec3 vDir;

void main() {
  vDir = aPosition;
  vec4 pos = uMVP * vec4(aPosition, 1.0);
  gl_Position = pos.xyww; // force depth = 1
}
`;

export const SKY_FS = `
precision mediump float;
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
uniform float uTime;
varying vec3 vDir;

void main() {
  float t = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uBottomColor, uTopColor, t);
  // simple sun glow
  float sun = max(0.0, dot(normalize(vDir), normalize(vec3(0.4, 0.7, 0.3))));
  col += vec3(1.0, 0.9, 0.6) * pow(sun, 32.0) * 0.6;
  gl_FragColor = vec4(col, 1.0);
}
`;
