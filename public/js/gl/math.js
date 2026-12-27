/**
 * Minimal math helpers for WebGL (mat4 / vec3)
 * Column-major, compatible with WebGL.
 */

export const vec3 = {
  create() { return new Float32Array(3); },
  fromValues(x, y, z) { return new Float32Array([x, y, z]); },
  set(out, x, y, z) { out[0]=x; out[1]=y; out[2]=z; return out; },
  copy(out, a) { out[0]=a[0]; out[1]=a[1]; out[2]=a[2]; return out; },
  add(out, a, b) { out[0]=a[0]+b[0]; out[1]=a[1]+b[1]; out[2]=a[2]+b[2]; return out; },
  sub(out, a, b) { out[0]=a[0]-b[0]; out[1]=a[1]-b[1]; out[2]=a[2]-b[2]; return out; },
  scale(out, a, s) { out[0]=a[0]*s; out[1]=a[1]*s; out[2]=a[2]*s; return out; },
  normalize(out, a) {
    let len = Math.hypot(a[0], a[1], a[2]);
    if (len > 0) { out[0]=a[0]/len; out[1]=a[1]/len; out[2]=a[2]/len; }
    return out;
  },
  cross(out, a, b) {
    const ax=a[0], ay=a[1], az=a[2];
    const bx=b[0], by=b[1], bz=b[2];
    out[0] = ay*bz - az*by;
    out[1] = az*bx - ax*bz;
    out[2] = ax*by - ay*bx;
    return out;
  },
  dot(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; },
  length(a) { return Math.hypot(a[0], a[1], a[2]); },
  lerp(out, a, b, t) {
    out[0] = a[0] + (b[0]-a[0])*t;
    out[1] = a[1] + (b[1]-a[1])*t;
    out[2] = a[2] + (b[2]-a[2])*t;
    return out;
  },
  transformMat4(out, a, m) {
    const x=a[0], y=a[1], z=a[2];
    const w = m[3]*x + m[7]*y + m[11]*z + m[15] || 1;
    out[0] = (m[0]*x + m[4]*y + m[8]*z + m[12]) / w;
    out[1] = (m[1]*x + m[5]*y + m[9]*z + m[13]) / w;
    out[2] = (m[2]*x + m[6]*y + m[10]*z + m[14]) / w;
    return out;
  }
};

export const mat4 = {
  create() {
    const out = new Float32Array(16);
    out[0]=1; out[5]=1; out[10]=1; out[15]=1;
    return out;
  },
  identity(out) {
    out[0]=1; out[1]=0; out[2]=0; out[3]=0;
    out[4]=0; out[5]=1; out[6]=0; out[7]=0;
    out[8]=0; out[9]=0; out[10]=1; out[11]=0;
    out[12]=0; out[13]=0; out[14]=0; out[15]=1;
    return out;
  },
  multiply(out, a, b) {
    const a00=a[0], a01=a[1], a02=a[2], a03=a[3];
    const a10=a[4], a11=a[5], a12=a[6], a13=a[7];
    const a20=a[8], a21=a[9], a22=a[10], a23=a[11];
    const a30=a[12], a31=a[13], a32=a[14], a33=a[15];
    let b0, b1, b2, b3;
    b0=b[0]; b1=b[1]; b2=b[2]; b3=b[3];
    out[0]=b0*a00+b1*a10+b2*a20+b3*a30;
    out[1]=b0*a01+b1*a11+b2*a21+b3*a31;
    out[2]=b0*a02+b1*a12+b2*a22+b3*a32;
    out[3]=b0*a03+b1*a13+b2*a23+b3*a33;
    b0=b[4]; b1=b[5]; b2=b[6]; b3=b[7];
    out[4]=b0*a00+b1*a10+b2*a20+b3*a30;
    out[5]=b0*a01+b1*a11+b2*a21+b3*a31;
    out[6]=b0*a02+b1*a12+b2*a22+b3*a32;
    out[7]=b0*a03+b1*a13+b2*a23+b3*a33;
    b0=b[8]; b1=b[9]; b2=b[10]; b3=b[11];
    out[8]=b0*a00+b1*a10+b2*a20+b3*a30;
    out[9]=b0*a01+b1*a11+b2*a21+b3*a31;
    out[10]=b0*a02+b1*a12+b2*a22+b3*a32;
    out[11]=b0*a03+b1*a13+b2*a23+b3*a33;
    b0=b[12]; b1=b[13]; b2=b[14]; b3=b[15];
    out[12]=b0*a00+b1*a10+b2*a20+b3*a30;
    out[13]=b0*a01+b1*a11+b2*a21+b3*a31;
    out[14]=b0*a02+b1*a12+b2*a22+b3*a32;
    out[15]=b0*a03+b1*a13+b2*a23+b3*a33;
    return out;
  },
  translate(out, a, v) {
    const x=v[0], y=v[1], z=v[2];
    if (a === out) {
      out[12] = a[0]*x + a[4]*y + a[8]*z + a[12];
      out[13] = a[1]*x + a[5]*y + a[9]*z + a[13];
      out[14] = a[2]*x + a[6]*y + a[10]*z + a[14];
      out[15] = a[3]*x + a[7]*y + a[11]*z + a[15];
    } else {
      // full copy then translate
      for (let i=0;i<12;i++) out[i]=a[i];
      out[12] = a[0]*x + a[4]*y + a[8]*z + a[12];
      out[13] = a[1]*x + a[5]*y + a[9]*z + a[13];
      out[14] = a[2]*x + a[6]*y + a[10]*z + a[14];
      out[15] = a[3]*x + a[7]*y + a[11]*z + a[15];
    }
    return out;
  },
  scale(out, a, v) {
    const x=v[0], y=v[1], z=v[2];
    out[0]=a[0]*x; out[1]=a[1]*x; out[2]=a[2]*x; out[3]=a[3]*x;
    out[4]=a[4]*y; out[5]=a[5]*y; out[6]=a[6]*y; out[7]=a[7]*y;
    out[8]=a[8]*z; out[9]=a[9]*z; out[10]=a[10]*z; out[11]=a[11]*z;
    out[12]=a[12]; out[13]=a[13]; out[14]=a[14]; out[15]=a[15];
    return out;
  },
  rotateY(out, a, rad) {
    const s = Math.sin(rad), c = Math.cos(rad);
    const a00=a[0], a01=a[1], a02=a[2], a03=a[3];
    const a20=a[8], a21=a[9], a22=a[10], a23=a[11];
    out[0]=a00*c - a20*s; out[1]=a01*c - a21*s; out[2]=a02*c - a22*s; out[3]=a03*c - a23*s;
    out[8]=a00*s + a20*c; out[9]=a01*s + a21*c; out[10]=a02*s + a22*c; out[11]=a03*s + a23*c;
    if (a !== out) {
      out[4]=a[4]; out[5]=a[5]; out[6]=a[6]; out[7]=a[7];
      out[12]=a[12]; out[13]=a[13]; out[14]=a[14]; out[15]=a[15];
    }
    return out;
  },
  perspective(out, fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy / 2);
    out[0]=f/aspect; out[1]=0; out[2]=0; out[3]=0;
    out[4]=0; out[5]=f; out[6]=0; out[7]=0;
    out[8]=0; out[9]=0; out[11]=-1;
    out[12]=0; out[13]=0; out[15]=0;
    if (far != null && far !== Infinity) {
      const nf = 1 / (near - far);
      out[10] = (far + near) * nf;
      out[14] = 2 * far * near * nf;
    } else {
      out[10] = -1;
      out[14] = -2 * near;
    }
    return out;
  },
  lookAt(out, eye, center, up) {
    const zx = eye[0]-center[0], zy = eye[1]-center[1], zz = eye[2]-center[2];
    let len = Math.hypot(zx, zy, zz);
    let z0 = zx/len, z1 = zy/len, z2 = zz/len;
    let x0 = up[1]*z2 - up[2]*z1;
    let x1 = up[2]*z0 - up[0]*z2;
    let x2 = up[0]*z1 - up[1]*z0;
    len = Math.hypot(x0, x1, x2);
    if (len) { x0/=len; x1/=len; x2/=len; }
    const y0 = z1*x2 - z2*x1;
    const y1 = z2*x0 - z0*x2;
    const y2 = z0*x1 - z1*x0;
    out[0]=x0; out[1]=y0; out[2]=z0; out[3]=0;
    out[4]=x1; out[5]=y1; out[6]=z1; out[7]=0;
    out[8]=x2; out[9]=y2; out[10]=z2; out[11]=0;
    out[12]=-(x0*eye[0]+x1*eye[1]+x2*eye[2]);
    out[13]=-(y0*eye[0]+y1*eye[1]+y2*eye[2]);
    out[14]=-(z0*eye[0]+z1*eye[1]+z2*eye[2]);
    out[15]=1;
    return out;
  },
  invert(out, a) {
    // Simplified invert for affine transforms (good enough for MVP)
    const a00=a[0], a01=a[1], a02=a[2], a03=a[3];
    const a10=a[4], a11=a[5], a12=a[6], a13=a[7];
    const a20=a[8], a21=a[9], a22=a[10], a23=a[11];
    const a30=a[12], a31=a[13], a32=a[14], a33=a[15];
    const b00 = a00*a11 - a01*a10;
    const b01 = a00*a12 - a02*a10;
    const b02 = a00*a13 - a03*a10;
    const b03 = a01*a12 - a02*a11;
    const b04 = a01*a13 - a03*a11;
    const b05 = a02*a13 - a03*a12;
    const b06 = a20*a31 - a21*a30;
    const b07 = a20*a32 - a22*a30;
    const b08 = a20*a33 - a23*a30;
    const b09 = a21*a32 - a22*a31;
    const b10 = a21*a33 - a23*a31;
    const b11 = a22*a33 - a23*a32;
    let det = b00*b11 - b01*b10 + b02*b09 + b03*b08 - b04*b07 + b05*b06;
    if (!det) return null;
    det = 1.0 / det;
    out[0] = (a11*b11 - a12*b10 + a13*b09) * det;
    out[1] = (a02*b10 - a01*b11 - a03*b09) * det;
    out[2] = (a31*b05 - a32*b04 + a33*b03) * det;
    out[3] = (a22*b04 - a21*b05 - a23*b03) * det;
    out[4] = (a12*b08 - a10*b11 - a13*b07) * det;
    out[5] = (a00*b11 - a02*b08 + a03*b07) * det;
    out[6] = (a32*b02 - a30*b05 - a33*b01) * det;
    out[7] = (a20*b05 - a22*b02 + a23*b01) * det;
    out[8] = (a10*b10 - a11*b08 + a13*b06) * det;
    out[9] = (a01*b08 - a00*b10 - a03*b06) * det;
    out[10] = (a30*b04 - a31*b02 + a33*b00) * det;
    out[11] = (a21*b02 - a20*b04 - a23*b00) * det;
    out[12] = (a11*b07 - a10*b09 - a12*b06) * det;
    out[13] = (a00*b09 - a01*b07 + a02*b06) * det;
    out[14] = (a31*b01 - a30*b03 - a32*b00) * det;
    out[15] = (a20*b03 - a21*b01 + a22*b00) * det;
    return out;
  }
};

export function degToRad(d) { return d * Math.PI / 180; }
export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
