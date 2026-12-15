// Pooled particles: one additive pool (exhaust, sparks, fire) and one soft
// pool (dust, spray, bubbles, smoke).
import * as THREE from 'three';

function spriteTex(soft) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (soft) { gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

class Pool {
  constructor(max, additive) {
    this.max = max; this.n = 0; this.head = 0;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    this.life = new Float32Array(max); this.span = new Float32Array(max); this.size = new Float32Array(max); this.grow = new Float32Array(max); this.grav = new Float32Array(max);
    this.aSize = new Float32Array(max); this.aAlpha = new Float32Array(max);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.aSize, 1)); geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.aAlpha, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { uTex: { value: spriteTex(!additive) }, uScale: { value: 600 } },
      vertexShader: `attribute float aSize, aAlpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uScale;
        void main(){ vC = color; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize * uScale / max(0.1, -mv.z); }`,
      fragmentShader: `uniform sampler2D uTex; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC * ${additive ? 't.a * vA' : '1.0'}, ${additive ? '1.0' : 't.a * vA * 0.55'}); }`,
    });
    this.points = new THREE.Points(geo, mat); this.points.frustumCulled = false; this.points.renderOrder = additive ? 8 : 7;
  }
  emit(x, y, z, vx, vy, vz, life, size, r, g, b, grow = 0, grav = 0) {
    const i = this.head; this.head = (this.head + 1) % this.max;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.col[i * 3] = r; this.col[i * 3 + 1] = g; this.col[i * 3 + 2] = b;
    this.life[i] = life; this.span[i] = life; this.size[i] = size; this.grow[i] = grow; this.grav[i] = grav;
  }
  update(dt) {
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) { this.aAlpha[i] = 0; this.aSize[i] = 0; continue; }
      this.life[i] -= dt;
      this.vel[i * 3 + 1] -= this.grav[i] * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const t = Math.max(0, this.life[i] / this.span[i]);
      this.aAlpha[i] = t; this.aSize[i] = this.size[i] + this.grow[i] * (1 - t);
    }
    const a = this.points.geometry.attributes;
    a.position.needsUpdate = a.color.needsUpdate = a.aSize.needsUpdate = a.aAlpha.needsUpdate = true;
  }
}

export function makeFx(scene) {
  const add = new Pool(2600, true), soft = new Pool(2200, false);
  scene.add(add.points, soft.points);
  const R = Math.random;
  return {
    add, soft,
    update(dt) { add.update(dt); soft.update(dt); },
    setScale(h) { add.points.material.uniforms.uScale.value = h * 0.9; soft.points.material.uniforms.uScale.value = h * 0.9; },
    exhaust(p, vx, vy, vz, boost, under) {
      const c = boost === 2 ? [1, 0.45, 0.12] : boost === 1 ? [0.45, 0.85, 1] : [0.35, 0.6, 1];
      add.emit(p.x, p.y, p.z, vx + (R() - 0.5) * 2, vy + (R() - 0.5) * 2, vz + (R() - 0.5) * 2, 0.06 + R() * 0.06 + boost * 0.03, 0.2 + boost * 0.1, c[0], c[1], c[2], -0.15);
      if (under && R() < 0.35) soft.emit(p.x, p.y, p.z, vx * 0.05 + (R() - 0.5) * 2, 1.5 + R() * 2.5, vz * 0.05 + (R() - 0.5) * 2, 0.7 + R() * 0.6, 0.04 + R() * 0.06, 0.75, 0.95, 1, 0.04);
    },
    dust(x, y, z, zone) {
      if (zone === 'land') soft.emit(x + (R() - 0.5) * 2, y + 0.2, z + (R() - 0.5) * 2, (R() - 0.5) * 3, 1 + R() * 2, (R() - 0.5) * 3, 0.5 + R() * 0.3, 0.3, 0.78, 0.66, 0.5, 0.8);
      else if (zone === 'skim') soft.emit(x + (R() - 0.5) * 2, y + 0.1, z + (R() - 0.5) * 2, (R() - 0.5) * 7, 3 + R() * 6, (R() - 0.5) * 7, 0.4 + R() * 0.3, 0.2, 0.92, 0.98, 1, 0.45, 14);
      else soft.emit(x + (R() - 0.5) * 2, y - 0.4, z + (R() - 0.5) * 2, (R() - 0.5) * 2, 0.5 + R(), (R() - 0.5) * 2, 0.8 + R() * 0.6, 0.2, 0.45, 0.6, 0.55, 0.5);
    },
    sparks(x, y, z, n = 8) { for (let i = 0; i < n; i++) add.emit(x, y, z, (R() - 0.5) * 22, R() * 12, (R() - 0.5) * 22, 0.2 + R() * 0.25, 0.12, 1, 0.75, 0.3, 0, 26); },
    explode(x, y, z, under) {
      for (let i = 0; i < 60; i++) add.emit(x, y, z, (R() - 0.5) * 34, R() * 22, (R() - 0.5) * 34, 0.35 + R() * 0.6, 0.6 + R() * 1.0, 1, 0.5 + R() * 0.3, 0.12, 0.8, under ? -4 : 9);
      for (let i = 0; i < 12; i++) soft.emit(x, y, z, (R() - 0.5) * 12, R() * 9, (R() - 0.5) * 12, 0.6 + R() * 0.6, 0.6, under ? 0.55 : 0.16, under ? 0.7 : 0.15, under ? 0.75 : 0.15, 1.0, under ? -5 : -1);
    },
    ambientBubbles(cam) {
      soft.emit(cam.x + (R() - 0.5) * 70, cam.y - 6 + (R() - 0.5) * 14, cam.z + (R() - 0.5) * 70, 0, 1.2 + R() * 1.6, 0, 3.5, 0.05 + R() * 0.08, 0.7, 0.95, 1);
    },
    /** short coloured burst: near misses, overtakes, laps */
    flash(x, y, z, r, g, b, n = 14) { for (let i = 0; i < n; i++) add.emit(x, y, z, (R() - 0.5) * 16, (R() - 0.2) * 12, (R() - 0.5) * 16, 0.25 + R() * 0.3, 0.16 + R() * 0.12, r, g, b, 0, 6); },
    /** finish line: a shower of coloured pieces */
    confetti(x, y, z) {
      const cols = [[1, 0.25, 0.2], [1, 0.8, 0.15], [0.2, 0.9, 1], [0.4, 1, 0.45], [1, 0.4, 0.9], [1, 1, 1]];
      for (let i = 0; i < 160; i++) { const c = cols[i % cols.length]; add.emit(x + (R() - 0.5) * 14, y + R() * 5, z + (R() - 0.5) * 14, (R() - 0.5) * 18, 4 + R() * 12, (R() - 0.5) * 18, 1.4 + R() * 1.4, 0.2 + R() * 0.16, c[0], c[1], c[2], 0, 9); }
    },
    speedline(cam, fwd, right, up, under) {
      const a = R() * 6.28, rad = 5 + R() * 9, d = 26 + R() * 30;
      const x = cam.x + fwd.x * d + (right.x * Math.cos(a) + up.x * Math.sin(a)) * rad, y = cam.y + fwd.y * d + (right.y * Math.cos(a) + up.y * Math.sin(a)) * rad, z = cam.z + fwd.z * d + (right.z * Math.cos(a) + up.z * Math.sin(a)) * rad;
      if (under) soft.emit(x, y, z, 0, 0.6, 0, 0.5, 0.16, 0.8, 1, 1); else add.emit(x, y, z, 0, 0, 0, 0.3, 0.14, 0.7, 0.75, 0.8);
    },
  };
}

let _streak = null, _foam = null;
/** soft-edged streak: bright core, feathered sides */
function streakTex() {
  if (_streak) return _streak;
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(0.65, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 8); _streak = new THREE.CanvasTexture(c); return _streak;
}
/** churned foam: two feathered rails with broken lace between them */
export function foamTex() {
  if (_foam) return _foam;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), img = g.createImageData(S, S);
  let seed = 3; const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const noise = new Float32Array(S * S); for (let i = 0; i < S * S; i++) noise[i] = R();
  // smooth (bilinear) value noise, so the foam is soft lace instead of pixel dither
  const bl = (x, y, s) => { const fx = x / s, fy = y / s, xi = Math.floor(fx), yi = Math.floor(fy), u = fx - xi, v = fy - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), n = (a, b) => noise[((b % S + S) % S) * S + ((a % S + S) % S)];
    return (n(xi, yi) * (1 - su) + n(xi + 1, yi) * su) * (1 - sv) + (n(xi, yi + 1) * (1 - su) + n(xi + 1, yi + 1) * su) * sv; };
  const sm = (x, y) => bl(x, y, 6) * 0.5 + bl(x, y, 13) * 0.33 + bl(x, y, 29) * 0.17;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / (S - 1), e = Math.min(u, 1 - u) * 2;                         // 0 at the edges, 1 in the middle
    const rail = Math.exp(-Math.pow((e - 0.22) / 0.13, 2)), lace = Math.max(0, sm(x, y * 2) - 0.45) * 2.2 * Math.min(1, e * 3);
    const v = Math.min(1, rail * (0.45 + 0.9 * sm(x * 2, y)) + lace * 0.5) * Math.min(1, e * 4) * Math.min(1, e * 4);
    const o = (y * S + x) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = 255 * v; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); _foam = new THREE.CanvasTexture(c); _foam.wrapT = THREE.RepeatWrapping; return _foam;
}
/** ribbon that follows a moving point: engine light streaks and surface wakes */
export class Trail {
  constructor(scene, n, { additive = true, color = 0xffffff, map = null } = {}) {
    this.n = n; this.additive = additive; this.fresh = true;
    this.hist = new Float32Array(n * 6);            // per sample: position, right vector
    this.pos = new Float32Array(n * 2 * 3); this.col = new Float32Array(n * 2 * 4);
    const uv = new Float32Array(n * 2 * 2); for (let i = 0; i < n; i++) uv.set([0, i / (n - 1) * 3, 1, i / (n - 1) * 3], i * 4);
    const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mat = new THREE.MeshBasicMaterial({ color, map: map || streakTex(), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !additive });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = additive ? 9 : 6; scene.add(this.mesh);
  }
  reset() { this.fresh = true; }
  /** head position, sideways unit vector, half width at the head, brightness 0..1, spread = how much the tail widens */
  push(x, y, z, rx, rz, width, power, spread = -1) {
    const n = this.n, h = this.hist;
    if (this.fresh) { for (let i = 0; i < n; i++) h.set([x, y, z, rx, 0, rz], i * 6); this.fresh = false; }
    else { h.copyWithin(6, 0, (n - 1) * 6); h.set([x, y, z, rx, 0, rz], 0); }
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), w = width * (spread < 0 ? 1 - t * 0.85 : 1 + t * spread), o = i * 6, a = power * (1 - t) * (1 - t) * (1 - t) * Math.min(1, t * 7);      // eases in at the head: no hard leading edge
      this.pos.set([h[o] + h[o + 3] * w, h[o + 1], h[o + 2] + h[o + 5] * w, h[o] - h[o + 3] * w, h[o + 1], h[o + 2] - h[o + 5] * w], i * 6);
      const c = a;
      this.col.set([c, c, c, a, c, c, c, a], i * 8);
    }
    const at = this.mesh.geometry.attributes; at.position.needsUpdate = at.color.needsUpdate = true;
    this.mesh.visible = power > 0.01;
  }
}
