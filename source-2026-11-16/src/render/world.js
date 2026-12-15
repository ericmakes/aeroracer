// The island: terrain carved around every route, sea, sky, track surface,
// barriers and scenery. Built once per race for the chosen circuit.
import * as THREE from 'three';
import { allRoutes, SEA } from '../sim/track.js';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---- value noise ------------------------------------------------------------
function hash(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
function fbm(x, y, o = 4) { let a = 0, amp = 0.5, f = 1; for (let i = 0; i < o; i++) { a += amp * vnoise(x * f, y * f); f *= 2.03; amp *= 0.5; } return a; }

// terrain bed height for a track elevation: skim lanes sit over open water
const bedOf = (y) => (y >= 2.5 ? y : y >= 0.8 ? lerp(-6, 2.5, (y - 0.8) / 1.7) : Math.min(y, -6));

let terrainCache = null;
/** height field shared by every circuit, so the other routes are visible as you race */
function terrainData() {
  if (terrainCache) return terrainCache;
  const pts = [];
  for (const t of allRoutes()) for (let i = 0; i < t.n; i += 4) pts.push(t.X[i], t.Z[i], bedOf(t.Y[i]), t.W[i]);
  const N = 512, SIZE = 3000, half = SIZE / 2, step = SIZE / (N - 1);
  const H = new Float32Array(N * N), D = new Float32Array(N * N);
  const np = pts.length / 4;
  // coarse bucket grid so each vertex only looks at nearby route points
  const B = 20, bs = SIZE / B, buckets = Array.from({ length: B * B }, () => []);
  for (let p = 0; p < np; p++) { const bx = Math.min(B - 1, Math.max(0, Math.floor((pts[p * 4] + half) / bs))), bz = Math.min(B - 1, Math.max(0, Math.floor((pts[p * 4 + 1] + half) / bs))); buckets[bz * B + bx].push(p); }
  for (let j = 0; j < N; j++) {
    const z = -half + j * step;
    for (let i = 0; i < N; i++) {
      const x = -half + i * step;
      const bx = Math.min(B - 1, Math.max(0, Math.floor((x + half) / bs))), bz = Math.min(B - 1, Math.max(0, Math.floor((z + half) / bs)));
      let sw = 0, sy = 0, dmin = 1e9, wNear = 24, yNear = 0;
      for (let oz = -2; oz <= 2; oz++) for (let ox = -2; ox <= 2; ox++) {
        const cx = bx + ox, cz = bz + oz; if (cx < 0 || cz < 0 || cx >= B || cz >= B) continue;
        for (const p of buckets[cz * B + cx]) {
          const dx = pts[p * 4] - x, dz = pts[p * 4 + 1] - z, d2 = dx * dx + dz * dz;
          const w = 1 / ((d2 + 30) * (d2 + 30)); sw += w; sy += w * pts[p * 4 + 2];
          if (d2 < dmin) { dmin = d2; wNear = pts[p * 4 + 3]; yNear = pts[p * 4 + 2]; }
        }
      }
      dmin = Math.sqrt(dmin);
      const r = Math.hypot(x, z);
      let h;
      if (sw === 0 || dmin > 280) {             // far from every route
        const island = sstep(1250, 900, r) * sstep(120, 420, r);
        h = lerp(-38, 8 + fbm(x * 0.003, z * 0.003) * 46, island * 0.6) - 4;
        if (sw > 0) h = lerp(sy / sw, h, sstep(280, 420, dmin));
        dmin = Math.max(dmin, 300);
      } else {
        const base = sy / sw, edge = wNear / 2 + 11;
        const t = sstep(edge, edge + 55, dmin);
        const n1 = fbm(x * 0.0045 + 7, z * 0.0045 - 3), n2 = fbm(x * 0.021, z * 0.021, 3);
        if (dmin < edge) h = base - 1.2;
        else if (base > 1.5) {
          const canyon = sstep(14, 30, base);                       // highlands: walls both sides
          const tc = sstep(edge, edge + lerp(55, 26, canyon), dmin);
          h = base - 1.2 + tc * lerp((n1 - 0.3) * 62, 16 + n1 * 62, canyon) + tc * n2 * 9;
          // bedding: walls step back in ledges instead of rising as smooth dunes
          const ledge = 8.5, lw = (h - base) / ledge + (n2 - 0.5) * 0.9, hq = (Math.round(lw) + sstep(0.38, 0.5, Math.abs(lw - Math.round(lw))) * Math.sign(lw - Math.round(lw)) * 0.5) * ledge + base;      // flat benches, near-vertical risers, edges warped so no two ledges line up
          h = lerp(h, hq, 0.86 * sstep(edge + 6, edge + 22, dmin));
          h += canyon * sstep(edge + 30, edge + 70, dmin) * Math.abs(fbm(x * 0.03 + 11, z * 0.03, 3) - 0.5) * 34;      // broken skyline: buttes and notches along the rim
        }
        else {
          h = base - 1.2 + t * ((n1 - 0.32) * 30 + n2 * 5);
          h = Math.min(h, -3.6 + sstep(70, 190, dmin) * 36 * Math.max(0, n1 - 0.42) * 3);
        }
        const far = sstep(200, 280, dmin);
        if (far > 0) { const island = sstep(1250, 900, r) * sstep(120, 420, r); h = lerp(h, lerp(-38, 8 + fbm(x * 0.003, z * 0.003) * 46, island * 0.6) - 4, far * 0.6); }
      }
      h += sstep(250, 40, r) * 150 * (0.75 + 0.5 * fbm(x * 0.012, z * 0.012, 3));     // central peak
      h = lerp(h, -42, sstep(1180, 1480, r));                                          // open ocean
      H[j * N + i] = h; D[j * N + i] = dmin;
    }
  }
  const depth = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) depth[i] = Math.max(0, Math.min(255, -H[i] * 10));      // 0.1 m steps, 0..25.5 m
  terrainCache = { H, D, N, SIZE, step, half, depth };
  return terrainCache;
}

export function terrainHeight(x, z) {
  const { H, N, step, half } = terrainData();
  const fx = Math.min(N - 1.001, Math.max(0, (x + half) / step)), fz = Math.min(N - 1.001, Math.max(0, (z + half) / step));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  return lerp(lerp(H[j * N + i], H[j * N + i + 1], u), lerp(H[(j + 1) * N + i], H[(j + 1) * N + i + 1], u), v);
}

// ---- textures ---------------------------------------------------------------
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function grainTex() {
  return canvasTex(512, (g, s) => {
    const img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const n = fbm(x * 0.03, y * 0.03, 5) * 0.6 + fbm(x * 0.19, y * 0.19, 3) * 0.4 + (hash(x, y) - 0.5) * 0.12;
      const strata = 0.5 + 0.5 * Math.sin(y * 0.11 + fbm(x * 0.02, y * 0.008, 3) * 7);
      const v = Math.max(0, Math.min(255, 208 + (n - 0.5) * 120 + strata * 22));
      const o = (y * s + x) * 4; img.data[o] = v; img.data[o + 1] = v; img.data[o + 2] = v; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}
let _rockN = null;
/** tileable rock normal map: ridged noise for fractures, fine grain on top */
function rockNormalTex() {
  if (_rockN) return _rockN;
  const S = 512, H = new Float32Array(S * S);
  const per = (x, y, f) => { const fx = x / S * f, fy = y / S * f, xi = Math.floor(fx), yi = Math.floor(fy), u = fx - xi, v = fy - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const hh = (a, b) => hash(((a % f) + f) % f + f * 17, ((b % f) + f) % f + f * 31); return lerp(lerp(hh(xi, yi), hh(xi + 1, yi), su), lerp(hh(xi, yi + 1), hh(xi + 1, yi + 1), su), sv); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let h = 0, amp = 1, f = 4; for (let o = 0; o < 6; o++) { const n = per(x, y, f); h += amp * (o < 4 ? 1 - Math.abs(n * 2 - 1) : n); amp *= 0.52; f *= 2; }
    h += 0.5 * (1 - Math.abs(per(x, y * 3, 8) * 2 - 1));                                   // horizontal bedding
    H[y * S + x] = h;
  }
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), img = g.createImageData(S, S);
  const at = (x, y) => H[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = (at(x + 1, y) - at(x - 1, y)) * 3.2, dy = (at(x, y + 1) - at(x, y - 1)) * 3.2, l = Math.hypot(dx, dy, 1), o = (y * S + x) * 4;
    img.data[o] = (-dx / l * 0.5 + 0.5) * 255; img.data[o + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[o + 3] = 255; }
  g.putImageData(img, 0, 0);
  _rockN = new THREE.CanvasTexture(c); _rockN.wrapS = _rockN.wrapT = THREE.RepeatWrapping; _rockN.anisotropy = 8;
  return _rockN;
}
function roadTex() {
  // 2048 px so the deck stays crisp a metre from the camera
  return canvasTex(2048, (g, s) => {
    const k = s / 512;
    g.fillStyle = '#6a6f77'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 60000; i++) { const v = 70 + Math.random() * 80; g.fillStyle = `rgba(${v},${v + 4},${v + 10},0.3)`; g.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 3, 2 + Math.random() * 22); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(10,11,13,${0.015 + Math.random() * 0.035})`; g.beginPath(); g.ellipse(Math.random() * s, Math.random() * s, 4 + Math.random() * 26, 10 + Math.random() * 70, 0, 0, 6.3); g.fill(); }   // oil and scorch
    g.strokeStyle = 'rgba(16,18,22,0.95)'; g.lineWidth = 3 * k;                    // plate seams
    for (let y = 0; y <= s; y += 128 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); }
    for (let x = 0; x <= s; x += 170 * k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); }
    g.strokeStyle = 'rgba(120,128,138,0.35)'; g.lineWidth = 1 * k;                 // worn seam highlights
    for (let y = 2 * k; y <= s; y += 128 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); }
    g.fillStyle = 'rgba(236,238,240,0.9)';                                         // dashed centre line, chipped
    g.fillRect(s / 2 - 4 * k, 20 * k, 8 * k, 200 * k); g.fillRect(s / 2 - 4 * k, 276 * k, 8 * k, 200 * k);
    g.fillStyle = 'rgba(255,176,46,0.92)'; g.fillRect(6 * k, 0, 12 * k, s); g.fillRect(s - 18 * k, 0, 12 * k, s);   // edge lines
    for (let i = 0; i < 46; i++) { const x = 40 * k + Math.random() * (s - 80 * k), y = Math.random() * s, w = 14 + Math.random() * 30, l = 200 + Math.random() * 700; const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(14,15,18,0)'); gr.addColorStop(0.5, 'rgba(14,15,18,0.16)'); gr.addColorStop(1, 'rgba(14,15,18,0)'); g.fillStyle = gr; g.fillRect(x, y, w, l); }   // soft repulsor scorch
  });
}
let _panel = null;
function panelTex() {
  return _panel ||= canvasTex(256, (g, s) => {
    g.fillStyle = '#8a8d92'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2500; i++) { const v = 110 + Math.random() * 60; g.fillStyle = `rgba(${v},${v},${v + 6},0.35)`; g.fillRect(Math.random() * s, Math.random() * s, 2 + Math.random() * 10, 1 + Math.random() * 2); }
    g.fillStyle = '#2c2f35'; g.fillRect(0, 0, 6, s); g.fillRect(s / 2 - 3, 0, 6, s);                    // panel joints
    g.fillStyle = '#c8cbd0'; g.fillRect(0, s * 0.06, s, s * 0.05);                                       // top rail highlight
    g.fillStyle = '#e0a020'; for (let x = 16; x < s; x += 64) { g.beginPath(); g.moveTo(x, s * 0.62); g.lineTo(x + 26, s * 0.62); g.lineTo(x + 14, s * 0.9); g.lineTo(x - 12, s * 0.9); g.fill(); }   // hazard slashes
    g.fillStyle = '#1e2126'; g.fillRect(0, s * 0.94, s, s * 0.06);
  });
}
let _roadBump = null;
function roadBump() {
  if (_roadBump) return _roadBump;
  _roadBump = canvasTex(1024, (g, s) => {
    g.scale(2, 2); s = 512;
    g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) { const v = 100 + Math.random() * 60; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * s, Math.random() * s, 2, 2 + Math.random() * 10); }
    g.fillStyle = '#202020'; for (let y = 0; y <= s; y += 128) g.fillRect(0, y - 2, s, 4); for (let x = 0; x <= s; x += 170) g.fillRect(x - 2, 0, 4, s);
    g.fillStyle = '#b0b0b0'; for (let y = 16; y < s; y += 128) for (let x = 14; x < s; x += 170) { g.beginPath(); g.arc(x, y, 3, 0, 6.3); g.fill(); g.beginPath(); g.arc(x + 142, y, 3, 0, 6.3); g.fill(); }
  });
  _roadBump.colorSpace = THREE.NoColorSpace;
  return _roadBump;
}
function chevronTex() {
  const t = canvasTex(128, (g, s) => {
    g.clearRect(0, 0, s, s);
    g.strokeStyle = '#fff'; g.lineWidth = 16; g.lineJoin = 'miter';
    for (let k = 0; k < 3; k++) { const y = 26 + k * 38; g.globalAlpha = 1 - k * 0.25; g.beginPath(); g.moveTo(14, y + 28); g.lineTo(64, y - 14); g.lineTo(114, y + 28); g.stroke(); }
  });
  return t;
}

const CAUSTIC_GLSL = `
float tbCaustic(vec2 p, float t){
  float c = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 q = p * (1.0 + fi * 0.65) + vec2(t * 0.21 * (fi + 1.0), -t * 0.17);
    c += pow(abs(sin(q.x + sin(q.y * 1.3 + t * 0.6)) + sin(q.y + sin(q.x * 1.7 - t * 0.5))) * 0.5, 3.0);
  }
  return c / 3.0;
}`;
/** inject world-space caustics below sea level into a standard material */
function addCaustics(mat, uniforms, strength = 1, triplanar = false) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uniforms.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTbWp;\nvarying vec3 vTbN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTbWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvTbN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vTbWp;\nvarying vec3 vTbN;\nuniform float uTime;\n${CAUSTIC_GLSL}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (vTbWp.y < -0.2) {
          float tbC = tbCaustic(vTbWp.xz * 0.8, uTime * 1.6);
          totalEmissiveRadiance += vec3(0.30, 0.80, 0.74) * tbC * ${strength.toFixed(2)} * 0.55 * clamp(-vTbWp.y * 0.25, 0.0, 1.0) * exp(vTbWp.y * 0.03);
        }`);
    // steep faces sample the grain from the side, so cliffs are not stretched smears
    if (triplanar) { sh.uniforms.tbNormalMap = { value: rockNormalTex() };
      sh.fragmentShader = sh.fragmentShader.replace('uniform float uTime;', 'uniform float uTime;\nuniform sampler2D tbNormalMap;'); }
    if (triplanar) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `
        { vec3 tbN0 = normalize(vTbN); vec3 tbB = pow(abs(tbN0), vec3(4.0)); tbB /= (tbB.x + tbB.y + tbB.z);
          float tbNear = smoothstep(420.0, 40.0, length(vViewPosition));
          vec2 uX = vTbWp.zy * 0.031, uY = vTbWp.xz * 0.031, uZ = vTbWp.xy * 0.031;
          vec2 tX = (texture2D(tbNormalMap, uX).xy * 2.0 - 1.0) * 1.3 + (texture2D(tbNormalMap, uX * 5.7).xy * 2.0 - 1.0) * 0.75 * tbNear;
          vec2 tY = (texture2D(tbNormalMap, uY).xy * 2.0 - 1.0) * 1.3 + (texture2D(tbNormalMap, uY * 5.7).xy * 2.0 - 1.0) * 0.75 * tbNear;
          vec2 tZ = (texture2D(tbNormalMap, uZ).xy * 2.0 - 1.0) * 1.3 + (texture2D(tbNormalMap, uZ * 5.7).xy * 2.0 - 1.0) * 0.75 * tbNear;
          // UDN blend: each projection tilts the world normal in its own plane
          vec3 nX = vec3(tX + tbN0.zy, tbN0.x), nY = vec3(tY + tbN0.xz, tbN0.y), nZ = vec3(tZ + tbN0.xy, tbN0.z);
          vec3 tbWN = normalize(nX.zyx * tbB.x + nY.xzy * tbB.y + nZ.xyz * tbB.z);
          normal = normalize(mat3(viewMatrix) * tbWN); }`).replace('#include <map_fragment>', `
        vec3 tbW = pow(abs(normalize(vTbN)), vec3(4.0)); tbW /= (tbW.x + tbW.y + tbW.z);
        diffuseColor *= texture2D(map, vTbWp.zy * 0.037) * tbW.x + texture2D(map, vTbWp.xz * 0.037) * tbW.y + texture2D(map, vTbWp.xy * 0.037) * tbW.z;
        diffuseColor.rgb *= mix(1.0, 0.55 + 0.9 * (texture2D(map, vTbWp.zy * 0.31).r * tbW.x + texture2D(map, vTbWp.xz * 0.31).r * tbW.y + texture2D(map, vTbWp.xy * 0.31).r * tbW.z), smoothstep(200.0, 20.0, length(vViewPosition)));
        if (vTbWp.y > 0.8) {                                   // sandstone bedding on cliff faces: broad bands plus thin dark seams
          float tbWarp = texture2D(map, vTbWp.xz * 0.006).r * 5.0 + texture2D(map, vTbWp.xz * 0.05).r * 0.8;
          float tbBand = smoothstep(-0.25, 0.25, sin(vTbWp.y * 0.85 + tbWarp));
          float tbSeam = smoothstep(0.93, 1.0, abs(sin(vTbWp.y * 2.9 + tbWarp * 1.7)));
          float tbFace = 1.0 - tbW.y;                           // only where the ground is steep
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.70, 0.56, 0.50), vec3(1.12, 1.02, 0.92), tbBand) * (1.0 - 0.4 * tbSeam), tbFace * 0.9);
        }`);
  };
  return mat;
}

function buildTerrain(uniforms) {
  const { H, D, N, SIZE, step, half } = terrainData();
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, N - 1, N - 1);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = new Float32Array(N * N * 3);
  const c = new THREE.Color(), a = new THREE.Color(), b = new THREE.Color();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, h = H[k], x = -half + i * step, z = -half + j * step;
    pos.setY(k, h);
    const hx = H[j * N + Math.min(N - 1, i + 1)] - H[j * N + Math.max(0, i - 1)], hz = H[Math.min(N - 1, j + 1) * N + i] - H[Math.max(0, j - 1) * N + i];
    const slope = Math.min(1, Math.hypot(hx, hz) / (2 * step) * 1.3);
    const n = fbm(x * 0.02, z * 0.02, 3);
    if (h > 0.6) {
      const band = sstep(0.25, 0.75, 0.5 + 0.5 * Math.sin(h * 0.55 + n * 4));
      a.setRGB(0.98, 0.60, 0.24); b.setRGB(0.74, 0.24, 0.08);              // sandstone strata
      c.copy(a).lerp(b, band * 0.85);
      if (Math.abs(Math.sin(h * 1.9 + n * 6)) < 0.12) c.multiplyScalar(0.72);          // thin dark bedding lines
      a.setRGB(0.90, 0.80, 0.60); c.lerp(a, sstep(4, 0.8, h));             // pale beach sand
      a.setRGB(0.52, 0.20, 0.10); c.lerp(a, slope * 0.35);                  // dark steep faces
      a.setRGB(0.47, 0.52, 0.30); c.lerp(a, sstep(0.52, 0.7, n) * (1 - slope) * sstep(6, 14, h) * 0.75);   // scrub
      a.setRGB(0.93, 0.88, 0.80); c.lerp(a, sstep(90, 150, h) * 0.7);
    } else {
      a.setRGB(0.74, 0.64, 0.40); b.setRGB(0.30, 0.34, 0.30);
      c.copy(a).lerp(b, sstep(0.5, -7, h));                                 // sand to deep silt
      a.setRGB(0.20, 0.26, 0.30); c.lerp(a, slope * 0.6);
      const cn = fbm(x * 0.05 + 40, z * 0.05, 3);
      if (cn > 0.56 && h > -26) { a.setHSL(0.02 + 0.1 * hash(i, j), 0.75, 0.55); c.lerp(a, sstep(0.56, 0.7, cn) * 0.65); }   // coral shelves
    }
    const shade = 0.82 + 0.3 * n;
    col[k * 3] = c.r * shade; col[k * 3 + 1] = c.g * shade; col[k * 3 + 2] = c.b * shade;
    void D;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 110, uv.getY(k) * 110);
  const tex = grainTex();
  const mat = addCaustics(new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.9, metalness: 0 }), uniforms, 0.28, true);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.matrixAutoUpdate = false; mesh.receiveShadow = true; mesh.castShadow = true;
  return mesh;
}

let _depthTex = null;
function depthTexture() {
  if (_depthTex) return _depthTex;
  const { depth, N } = terrainData();
  _depthTex = new THREE.DataTexture(depth, N, N, THREE.RedFormat, THREE.UnsignedByteType);
  _depthTex.magFilter = _depthTex.minFilter = THREE.LinearFilter; _depthTex.wrapS = _depthTex.wrapT = THREE.ClampToEdgeWrapping; _depthTex.needsUpdate = true;
  return _depthTex;
}
function buildWater(uniforms) {
  const geo = new THREE.PlaneGeometry(9000, 9000, 1, 1); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    uniforms: { uTime: uniforms.uTime, uSun: uniforms.uSun, uCam: { value: new THREE.Vector3() }, uUnder: { value: 0 },
                uDepth: { value: depthTexture() }, uSky: { value: new THREE.Color(0x8fc4ea) }, uDeep: { value: new THREE.Color(0x06405c) }, uFog: { value: new THREE.Color(0xb4d6ea) }, uFogD: { value: 0.00042 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uTime, uUnder, uFogD; uniform vec3 uSun, uCam, uSky, uDeep, uFog; uniform sampler2D uDepth; varying vec3 vW;
      float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float wnz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(wh(i), wh(i+vec2(1,0)), f.x), mix(wh(i+vec2(0,1)), wh(i+vec2(1,1)), f.x), f.y); }
      vec3 wn(vec2 p, float t){
        vec2 d = vec2(0.0);
        d += vec2(cos(p.x*0.11 + t*1.1), cos(p.y*0.13 - t*0.9)) * 0.10;
        d += vec2(cos(p.x*0.31 - p.y*0.2 + t*1.7), cos(p.y*0.37 + p.x*0.17 + t*1.4)) * 0.07;
        d += vec2(cos(p.x*0.9 + p.y*0.6 + t*2.6), cos(p.y*1.1 - p.x*0.5 - t*2.2)) * 0.035;
        d += vec2(cos(p.x*2.3 - t*3.4), cos(p.y*2.7 + t*3.1)) * 0.015;
        return normalize(vec3(-d.x, 1.0, -d.y));
      }
      void main(){
        vec3 V = normalize(uCam - vW); float dist = length(uCam - vW);
        vec3 N = wn(vW.xz, uTime); N = normalize(mix(N, vec3(0.0,1.0,0.0), clamp(dist/900.0, 0.0, 0.85)));
        vec3 col; float a;
        if (uUnder < 0.5) {
          float depth = texture2D(uDepth, (vW.xz + 1500.0) / 3000.0).r * 25.5;
          float fr = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
          vec3 R = reflect(-V, N); R.y = abs(R.y);
          // reflected sky: deep blue overhead, pale at the horizon, with the sun's glow
          vec3 sky = mix(vec3(0.58, 0.78, 0.92) * 1.2, vec3(0.10, 0.30, 0.74), pow(R.y, 0.45));
          float sd = max(dot(R, uSun), 0.0);
          vec3 Ng = wn(vW.xz * 3.1, uTime * 1.6);                                     // fine glitter normal
          float glit = pow(max(dot(reflect(-V, normalize(N + (Ng - vec3(0.0, 1.0, 0.0)) * 0.6)), uSun), 0.0), 380.0);
          vec3 spec = vec3(1.0, 0.93, 0.78) * (pow(sd, 240.0) * 5.0 + pow(sd, 22.0) * 0.25 + glit * 9.0);
          // body colour by depth: clear turquoise shallows over sand, navy over the drop-off
          vec3 body = mix(vec3(0.10, 0.60, 0.58), uDeep, smoothstep(0.3, 11.0, depth)) * (0.9 + 0.5 * max(uSun.y, 0.0));
          body += vec3(0.05, 0.20, 0.18) * smoothstep(0.1, 0.3, Ng.x + Ng.z) * (1.0 - clamp(dist / 160.0, 0.0, 1.0));   // light through the crests
          float sparkle = pow(max(Ng.x + Ng.z, 0.0) * 2.6, 9.0) * (1.0 - clamp(dist / 420.0, 0.0, 1.0)) * (0.4 + 1.6 * pow(max(dot(normalize(vec3(V.x, 0.0, V.z)), -normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0), 2.0));
          col = mix(body, sky, fr) + spec + vec3(1.0, 0.96, 0.88) * sparkle * 0.9;
          // shoreline: breaking bands that roll in, plus lace over the shallows
          float nz = wnz(vW.xz * 0.35 + uTime * 0.25);
          float band = smoothstep(0.55, 1.0, sin(depth * 5.5 + uTime * 1.4 + nz * 3.0)) * smoothstep(1.6, 0.25, depth);
          float lace = smoothstep(0.62, 0.9, wnz(vW.xz * 1.3 + vec2(uTime * 0.3, 0.0)) * wnz(vW.xz * 2.9 - uTime * 0.2) * 2.2) * smoothstep(3.0, 0.4, depth);
          float foam = clamp(band + lace * 0.7 + smoothstep(0.35, 0.0, depth), 0.0, 1.0);
          col = mix(col, vec3(1.25), foam * 0.85);
          a = mix(mix(0.62, 0.95, smoothstep(0.2, 5.0, depth)), 1.0, max(fr, foam));
          col = mix(col, uFog * vec3(0.72, 0.86, 0.98), 1.0 - exp(-dist * uFogD * 0.55));      // sea keeps its colour to the horizon
        } else {
          // from below: Snell's window, bright overhead and dark toward the horizon
          // rippled silver ceiling, brightest overhead, fading into the fog with distance
          vec3 N2 = normalize(mix(wn(vW.xz * 2.4, uTime * 1.6), vec3(0.0, 1.0, 0.0), clamp(dist / 110.0, 0.0, 0.92)));
          float up = max(dot(-N, V), 0.0);
          float win = smoothstep(0.05, 0.9, up + (N2.x + N2.z) * 1.2);
          float rip = smoothstep(0.0, 0.3, abs(N2.x + N2.z));
          col = mix(vec3(0.06, 0.36, 0.44), vec3(0.66, 0.96, 0.98), win) * (0.75 + 0.35 * rip) + vec3(0.9, 1.0, 0.95) * pow(max(dot(reflect(V, N2), uSun), 0.0), 30.0) * 0.6;
          a = 0.97;
          col = mix(col, uFog, 1.0 - exp(-dist * uFogD * 0.8));
        }
        gl_FragColor = vec4(col, a);
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.position.y = SEA; m.renderOrder = 5; m.frustumCulled = false;
  return m;
}

function buildRoad(track, uniforms) {
  const n = track.n, pos = new Float32Array((n + 1) * 2 * 3), uv = new Float32Array((n + 1) * 2 * 2), col = new Float32Array((n + 1) * 2 * 4), idx = [];
  const p = {};
  let v = 0;
  for (let i = 0; i <= n; i++) {
    const s = (i % n) * track.ds, w = track.width(s) / 2, y = track.elev(s);
    // the deck fades out over open water (skim lanes are marked by buoys only)
    const alpha = y > 0 ? sstep(0.9, 2.6, y) : sstep(-3.0, -6.5, y);
    for (const side of [1, -1]) {
      track.pos(s, side * w, p);
      pos.set([p.x, p.y, p.z], v * 3); uv.set([side > 0 ? 0 : 1, i * track.ds / 24], v * 2); col.set([1, 1, 1, alpha], v * 4); v++;
    }
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = addCaustics(new THREE.MeshStandardMaterial({ map: roadTex(), vertexColors: true, transparent: true, alphaTest: 0.04, roughness: 0.62, metalness: 0.08, envMapIntensity: 0.6, bumpMap: roadBump(), bumpScale: 1.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), uniforms, 1.5);
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 1; m.receiveShadow = true;
  return m;
}

function buildBarriers(track) {
  const g = new THREE.Group();
  const n = track.n, H = 1.25;
  for (const side of [1, -1]) {
    const pos = [], col = [], idx = [], gpos = [], gcol = [], gidx = [], uvs = [];
    const p = {};
    for (let i = 0; i <= n; i++) {
      const s = (i % n) * track.ds, w = track.width(s) / 2 + 0.3, zone = track.zone(s), y = track.elev(s);
      track.pos(s, side * w, p);
      const k = Math.abs(track.kappa(s)) > 0.008 ? 1 : 0;
      const wallA = zone === 'skim' ? 0 : 1;
      pos.push(p.x, p.y - 1.0, p.z, p.x, p.y + H, p.z);
      uvs.push(s / 5, 0, s / 5, 1);
      const dark = zone === 'deep' ? [0.42, 0.62, 0.68] : [0.78, 0.70, 0.62];
      col.push(...dark.map(c => c * 0.7), wallA, ...dark, wallA);
      // glowing cap: amber on land, cyan in water, red-white through corners
      const cc = k ? ((Math.floor(s / 6) % 2) ? [1, 0.12, 0.08] : [1, 1, 1]) : zone === 'land' ? [1, 0.62, 0.12] : [0.15, 0.95, 1];
      const gy = zone === 'skim' ? Math.max(y, SEA) + 0.5 : p.y + H;
      gpos.push(p.x, gy, p.z, p.x, gy + (zone === 'skim' ? 0.6 : 0.42), p.z); gcol.push(...cc.map(c => c * 1.7), ...cc.map(c => c * 1.7));      // HDR: these carry the bloom
      if (i < n) { const a = i * 2; const q = side > 0 ? [a, a + 2, a + 1, a + 1, a + 2, a + 3] : [a, a + 1, a + 2, a + 1, a + 3, a + 2]; idx.push(...q); gidx.push(...q); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const wall = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: panelTex(), vertexColors: true, transparent: true, alphaTest: 0.5, roughness: 0.6, metalness: 0.5, side: THREE.DoubleSide })); wall.castShadow = wall.receiveShadow = true; g.add(wall);
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(gpos, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(gcol, 3)); gg.setIndex(gidx);
    g.add(new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, fog: true })));
  }
  return g;
}

function rockGeo(seed) {
  const geo = mergeVertices(new THREE.IcosahedronGeometry(1, 3)), p = geo.attributes.position;      // welded, so normals are smooth
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 0.72 + 0.6 * fbm(x * 1.7 + seed, y * 1.7 + z * 1.3 + seed, 3);
    p.setXYZ(i, x * k, y * k * 0.85, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

/** a butte: stacked strata, each band its own radius and tone, ledges between them */
function spireGeo(seed) {
  const R = 18, S = 30, geo = new THREE.CylinderGeometry(1, 1, 1, R, S), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) + 0.5, z = p.getZ(i), rad = Math.hypot(x, z), ang = Math.atan2(z, x);
    const band = Math.floor(y * 11 + fbm(Math.cos(ang) * 1.3 + seed, Math.sin(ang) * 1.3, 2) * 1.6), hb = hash(band + seed * 7, 3);
    const taper = 0.42 + 0.58 * Math.pow(1 - y, 0.55), k = taper * (0.78 + 0.3 * hb) * (0.8 + 0.4 * fbm(Math.cos(ang) * 2.2 + seed, Math.sin(ang) * 2.2 + y * 3, 3));
    const rr = rad > 0.01 ? k : 0;
    p.setXYZ(i, Math.cos(ang) * rr * (rad > 0.01 ? 1 : 0), y - 0.5 + (rad < 0.99 && y > 0.9 ? 0.02 * hb : 0), Math.sin(ang) * rr * (rad > 0.01 ? 1 : 0));
    c.setRGB(0.98, 0.62, 0.3).lerp(new THREE.Color(0.62, 0.22, 0.09), hb).multiplyScalar(hb < 0.18 ? 0.6 : 1);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  return geo;
}
/** reef-building shapes, each roughly one unit tall and wide */
function coralGeos() {
  const parts = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  let sd = 5; const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const branch = (x, y, z, dx, dy, dz, len, r, lvl) => {          // staghorn: forking tapered limbs
    const cg = new THREE.CylinderGeometry(r * 0.62, r, len, 6, 1); cg.translate(0, len / 2, 0);
    dir.set(dx, dy, dz).normalize(); q.setFromUnitVectors(up, dir); cg.applyMatrix4(m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1))); parts.push(cg);
    const ex = x + dir.x * len, ey = y + dir.y * len, ez = z + dir.z * len;
    if (lvl > 0) for (let k = 0; k < 2 + (lvl > 1 ? 1 : 0); k++) branch(ex, ey, ez, dir.x + (rn() - 0.5) * 1.5, dir.y + 0.5 + rn() * 0.4, dir.z + (rn() - 0.5) * 1.5, len * 0.68, r * 0.62, lvl - 1);
    else { const tip = new THREE.SphereGeometry(r * 0.66, 6, 4); tip.translate(ex, ey, ez); parts.push(tip); }
  };
  for (let k = 0; k < 4; k++) branch((rn() - 0.5) * 0.25, 0, (rn() - 0.5) * 0.25, (rn() - 0.5) * 1.1, 1, (rn() - 0.5) * 1.1, 0.34, 0.085, 2);
  const stag = mergeGeometries(parts); parts.length = 0;
  // table: a wide, thin, slightly dished plate on a stout stalk
  { const st = new THREE.CylinderGeometry(0.16, 0.26, 0.55, 8); st.translate(0, 0.27, 0); parts.push(st);
    const pl = new THREE.CylinderGeometry(1, 0.55, 0.14, 28, 2), pp = pl.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z), k = 0.82 + 0.18 * Math.sin(a * 5 + 1) + 0.08 * Math.sin(a * 13); pp.setXYZ(i, x * k, pp.getY(i) + rr * rr * 0.12, z * k); }
    pl.translate(0, 0.6, 0); parts.push(pl);
    const p2 = pl.clone(); p2.scale(0.6, 0.8, 0.6); p2.translate(0.5, -0.22, 0.3); parts.push(p2); }
  const table = mergeGeometries(parts); parts.length = 0;
  // tubes: a cluster of open pipes of uneven height
  for (let k = 0; k < 9; k++) { const a = k * 2.4, rr = k === 0 ? 0 : 0.2 + 0.26 * rn(), h = 0.5 + rn() * 0.7, r = 0.1 + rn() * 0.07;
    const tg = new THREE.CylinderGeometry(r * 1.25, r * 0.8, h, 9, 1, true); tg.translate(Math.cos(a) * rr, h / 2, Math.sin(a) * rr); tg.rotateZ((rn() - 0.5) * 0.25); parts.push(tg);
    const rim = new THREE.TorusGeometry(r * 1.25, r * 0.22, 5, 9); rim.rotateX(Math.PI / 2); rim.translate(Math.cos(a) * rr, h, Math.sin(a) * rr); parts.push(rim); }
  const tube = mergeGeometries(parts);
  for (const gq of [stag, table, tube]) gq.computeVertexNormals();
  return [stag, table, tube];
}

function buildScenery(track, uniforms) {
  const g = new THREE.Group();
  let seed = 99;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), v3 = new THREE.Vector3(), p = {};
  const grain = grainTex();

  // boulders and spires along the land sections, coral and kelp along the water
  const rocks = [], spires = [], corals = [], kelps = [], buoys = [], lane = [];
  for (let s = 0; s < track.length; s += 7) {
    const zone = track.zone(s), w = track.width(s) / 2;
    for (const side of [1, -1]) {
      const d = side * (w + 5 + rnd() * rnd() * 46);
      track.pos(s, d, p);
      const gy = terrainHeight(p.x, p.z);
      const steep = Math.hypot(terrainHeight(p.x + 4, p.z) - terrainHeight(p.x - 4, p.z), terrainHeight(p.x, p.z + 4) - terrainHeight(p.x, p.z - 4)) / 8;
      if (zone === 'land') {
        if (steep > 0.3) continue;                             // boulders do not cling to walls
        if (rnd() < 0.42 && gy > 1) rocks.push([p.x, gy, p.z, 0.8 + rnd() * rnd() * 2.6]);
        if (rnd() < 0.045 && Math.abs(d) > w + 9 && gy > 1) spires.push([p.x, gy, p.z, 3 + rnd() * 5, 12 + rnd() * 28]);
      } else if (gy < -2.5) {
        if (zone === 'skim' && Math.abs(d) < w + track.dive(s) + 3.5) continue;      // the dive lanes stay clear
        const room = -gy - 0.9;                               // nothing breaks the surface
        if (rnd() < 0.85) corals.push([p.x, gy, p.z, Math.min(room / 2.4, 1.0 + rnd() * 1.6), rnd()]);
        if (rnd() < 0.6) kelps.push([p.x, gy, p.z, 5 + rnd() * 11]);
        if (rnd() < 0.2) rocks.push([p.x, gy, p.z, Math.min(room / 1.3, 1 + rnd() * 3.5)]);
      }
    }
    if (zone === 'skim' && Math.floor(s / 7) % 2 === 0) for (const side of [1, -1]) { track.pos(s, side * (w + 0.3), p); buoys.push([p.x, SEA, p.z]);
      const dv = track.dive(s); if (dv > 1) { track.pos(s, side * (w + dv + 0.4), p); lane.push([p.x, SEA - 3.4, p.z]); } }      // submerged lane lights mark the outer edge of the dive lane
  }
  for (const h of track.hazards) if (h.type === 'kelp') for (let k = 0; k < 16; k++) {
    track.pos(h.s + (rnd() - 0.5) * 16, h.d + (rnd() - 0.5) * h.r * 1.7, p);
    kelps.push([p.x, p.y - 1, p.z, 6 + rnd() * 7]);
  }

  const rockMat = addCaustics(new THREE.MeshStandardMaterial({ color: 0xa8826a, map: grain, roughness: 0.95, flatShading: false }), uniforms);
  const rk = new THREE.InstancedMesh(rockGeo(3), rockMat, rocks.length);
  rocks.forEach((r, i) => { e.set(rnd() * 6, rnd() * 6, rnd() * 6); q.setFromEuler(e); sc.set(r[3], r[3] * (0.6 + rnd() * 0.5), r[3]); m4.compose(v3.set(r[0], r[1] - r[3] * 0.1, r[2]), q, sc); rk.setMatrixAt(i, m4); rk.setColorAt(i, new THREE.Color().setHSL(0.06 + rnd() * 0.04, 0.3 + rnd() * 0.2, r[1] < 0 ? 0.5 : 0.52 + rnd() * 0.15)); });
  rk.castShadow = rk.receiveShadow = true; g.add(rk);
  const spMat = addCaustics(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, map: grain, roughness: 0.95 }), uniforms);
  for (const sd of [11, 23]) { const list = spires.filter((_, i) => (i % 2) === (sd === 11 ? 0 : 1)); if (!list.length) continue;
    const sp = new THREE.InstancedMesh(spireGeo(sd), spMat, list.length);
    list.forEach((r, i) => { e.set((rnd() - 0.5) * 0.08, rnd() * 6, (rnd() - 0.5) * 0.08); q.setFromEuler(e); sc.set(r[3] * 1.5, r[4] * 1.7, r[3] * 1.5); m4.compose(v3.set(r[0], r[1] + r[4] * 0.8, r[2]), q, sc); sp.setMatrixAt(i, m4); sp.setColorAt(i, new THREE.Color().setHSL(0.06, 0.1, 0.78 + rnd() * 0.2)); });
    sp.castShadow = sp.receiveShadow = true; g.add(sp); }

  const coralGeo = mergeVertices(new THREE.IcosahedronGeometry(1, 4));
  { const cp = coralGeo.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i); const k = 0.8 + 0.28 * Math.sin(x * 7) * Math.sin(y * 7 + 1) * Math.sin(z * 7 + 2) + 0.12 * fbm(x * 3 + 5, z * 3 + y * 2, 2); cp.setXYZ(i, x * k, Math.max(-0.15, y) * k * 0.9, z * k); } coralGeo.computeVertexNormals(); }
  const coralMat = addCaustics(new THREE.MeshStandardMaterial({ roughness: 0.85, map: grain, emissive: 0x30180c, side: THREE.DoubleSide }), uniforms, 0.8);
  const hues = [0.98, 0.04, 0.09, 0.14, 0.86, 0.78];       // reds, oranges, yellow, pink, violet: nothing that reads as ice
  { const kinds = [coralGeo, ...coralGeos()], grow = [1, 2.3, 1.7, 1.9], lists = kinds.map(() => []);
    corals.forEach((r, i) => lists[(i * 7 + Math.floor(r[4] * 13)) % 4].push(r));        // brain, staghorn, table, tube
    kinds.forEach((geo, kI) => { const list = lists[kI]; if (!list.length) return;
      const co = new THREE.InstancedMesh(geo, coralMat, list.length);
      list.forEach((r, i) => { e.set(0, rnd() * 6, 0); q.setFromEuler(e); const k = r[3] * grow[kI]; sc.set(k, Math.min(k * (0.8 + rnd() * 0.5), (-r[1] - 0.9) / (kI ? 1.25 : 1)), k); m4.compose(v3.set(r[0], r[1] - 0.1, r[2]), q, sc); co.setMatrixAt(i, m4); co.setColorAt(i, new THREE.Color().setHSL(hues[Math.floor(r[4] * hues.length)], 0.95, 0.62)); });
      co.castShadow = co.receiveShadow = true; g.add(co); }); }
  if (lane.length) { const lm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.75, 0.15).multiplyScalar(4), toneMapped: false }), lane.length);
    lane.forEach((r, i) => { m4.makeTranslation(r[0], r[1], r[2]); lm.setMatrixAt(i, m4); }); g.add(lm); }

  // kelp: tapered ribbons swaying in the vertex shader
  const kg = new THREE.PlaneGeometry(0.5, 1, 2, 12); kg.translate(0, 0.5, 0);
  const kmat = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.6, emissive: 0x06160a });
  kmat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uniforms.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float kh = position.y; vec4 kw = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        transformed.x *= (1.0 - kh * 0.6) * (1.0 + 0.5 * sin(kh * 28.0));      // scalloped frond edge
        transformed.x += sin(uTime * 1.3 + kw.x * 0.3 + kh * 5.0) * 0.5 * kh * kh + sin(kh * 9.0 + kw.z) * 0.12;
        transformed.z += cos(uTime * 1.1 + kw.z * 0.3 + kh * 4.0) * 0.5 * kh * kh;`);
  };
  const ke = new THREE.InstancedMesh(kg, kmat, kelps.length * 6);
  let ki = 0;
  for (const r of kelps) for (let k = 0; k < 6; k++) { e.set(0, rnd() * 6, 0); q.setFromEuler(e); const top = Math.min(r[3], -r[1] - 0.8); sc.set(0.8 + rnd() * 0.8, Math.max(1.5, top * (0.45 + rnd() * 0.55)), 1); m4.compose(v3.set(r[0] + (rnd() - 0.5) * 2.4, r[1], r[2] + (rnd() - 0.5) * 2.4), q, sc); ke.setMatrixAt(ki, m4); ke.setColorAt(ki++, new THREE.Color().setHSL(0.24 + rnd() * 0.1, 0.55, 0.2 + rnd() * 0.14)); }
  g.add(ke);

  const bg = new THREE.CylinderGeometry(0.35, 0.5, 1.6, 8); bg.translate(0, 0.5, 0);
  const bu = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, emissive: 0x0bb8c8, emissiveIntensity: 1.6, roughness: 0.4 }), buoys.length);
  buoys.forEach((r, i) => { m4.makeTranslation(r[0], r[1], r[2]); bu.setMatrixAt(i, m4); });
  g.add(bu);

  // chevron boards on the outside of every real corner, facing oncoming traffic
  { const boards = [];
    for (let s = 0; s < track.length; s += 13) { const k = track.kappa(s); if (Math.abs(k) < 0.0048) continue; const side = k > 0 ? -1 : 1, w = track.width(s) / 2 + 0.9; const c = track.pos(s, side * w, {}); boards.push([c.x, (track.zone(s) === 'skim' ? Math.max(c.y, SEA) : c.y) + 2.3, c.z, Math.atan2(c.tx, c.tz), side]); }
    const tex = canvasTex(128, (cx, sz) => { cx.fillStyle = '#d21f1f'; cx.fillRect(0, 0, sz, sz); cx.strokeStyle = '#fff'; cx.lineWidth = 20; cx.lineJoin = 'miter'; for (const x0 of [14, 62]) { cx.beginPath(); cx.moveTo(x0, 18); cx.lineTo(x0 + 44, 64); cx.lineTo(x0, 110); cx.stroke(); } });
    for (const sgn of [1, -1]) { const list = boards.filter(bd => bd[4] === sgn); if (!list.length) continue;
      const t2 = tex.clone(); t2.needsUpdate = true; if (sgn === -1) { t2.wrapS = THREE.RepeatWrapping; t2.repeat.x = -1; }      // outside-right boards (left-hand bends) point left; arrows always point into the turn
      const bm = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: t2, side: THREE.DoubleSide, toneMapped: false }), list.length);
      list.forEach((bd, i) => { e.set(0, bd[3] + Math.PI + sgn * 0.5, 0); q.setFromEuler(e); m4.compose(v3.set(bd[0], bd[1], bd[2]), q, sc.set(1, 1, 1)); bm.setMatrixAt(i, m4); });
      g.add(bm); } }

  // gantries over the course, plus the start gate
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: 0.5, metalness: 0.8 });
  const addGate = (s, start) => {
    const w = track.width(s) / 2 + 1.5, zone = track.zone(s);
    const c = track.pos(s, 0, {}), gy = zone === 'skim' ? SEA - 5 : c.y - 1;
    const grp = new THREE.Group(), hgt = start ? 13 : 10;
    for (const side of [1, -1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.4, hgt + (c.y - gy), 1.4), gateMat); post.position.set(side * w, (hgt + gy - c.y) / 2 + 0.0 - (c.y - gy) / 2 + (c.y - gy) / 2, 0); post.position.y = (hgt - (c.y - gy)) / 2; grp.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w * 2 + 1.4, start ? 2.6 : 1.3, 1.6), gateMat); beam.position.y = hgt - 0.6; grp.add(beam);
    const lightCol = start ? 0xffffff : zone === 'land' ? 0xffa22e : 0x25f0ff;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 2 - 1, 0.35, 1.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(lightCol).multiplyScalar(3), toneMapped: false })); strip.position.y = hgt - (start ? 2.1 : 1.4); grp.add(strip);
    if (start) {
      const chk = canvasTex(256, (cx, sz) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { cx.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; cx.fillRect(x * sz / 16, y * sz / 4, sz / 16, sz / 4); } });
      const board = new THREE.Mesh(new THREE.PlaneGeometry(w * 2 - 2, 2.2), new THREE.MeshBasicMaterial({ map: chk, side: THREE.DoubleSide })); board.position.set(0, hgt - 0.6, 0.85); grp.add(board);
      const b2 = board.clone(); b2.position.z = -0.85; grp.add(b2);
    }
    grp.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial) o.castShadow = true; });
    grp.position.set(c.x, c.y, c.z); grp.rotation.y = Math.atan2(c.tx, c.tz);
    g.add(grp);
  };
  addGate(0, true);
  for (let s = 330; s < track.length - 150; s += 420) addGate(s, false);

  // start line stripe
  { const c = track.pos(0, 0, {}), w = track.width(0);
    const chk = canvasTex(256, (cx, sz) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 16; x++) { cx.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; cx.fillRect(x * sz / 16, y * sz / 2, sz / 16, sz / 2); } });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(w, 3), new THREE.MeshBasicMaterial({ map: chk, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    line.rotation.x = -Math.PI / 2; const holder = new THREE.Group(); holder.add(line); holder.position.set(c.x, c.y + 0.06, c.z); holder.rotation.y = Math.atan2(c.tx, c.tz); g.add(holder); }

  // boost pads
  const chev = chevronTex();
  const padMat = new THREE.MeshBasicMaterial({ map: chev, color: 0x36ff9a, transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  for (const pad of track.pads) {
    const c = track.pos(pad.s, pad.d, {}), zone = track.zone(pad.s);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(pad.r * 2, 10), padMat); quad.rotation.x = -Math.PI / 2;
    const holder = new THREE.Group(); holder.add(quad);
    holder.position.set(c.x, (zone === 'skim' ? Math.max(c.y, SEA) : c.y) + 0.25, c.z); holder.rotation.y = Math.atan2(c.tx, c.tz) + Math.PI; holder.rotation.x = 0;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(pad.r, 0.22, 8, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x36ff9a).multiplyScalar(2.6), toneMapped: false })); ring.position.y = 2.2; holder.add(ring);
    g.add(holder);
  }
  // rock hazards on the racing surface, each with a warning beacon
  const hz = rockGeo(21);
  for (const h of track.hazards) if (h.type === 'rock') {
    const c = track.pos(h.s, h.d, {});
    const rock = new THREE.Mesh(hz, rockMat); rock.scale.set(h.r, h.r * 1.5, h.r); rock.position.set(c.x, c.y + h.r * 0.5, c.z); g.add(rock);
    const bc = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3020).multiplyScalar(4), toneMapped: false })); bc.position.set(c.x, c.y + h.r * 1.7 + 0.6, c.z); g.add(bc);
  }
  // ---- trackside dressing ----
  { // lamp standards along the land sections, light shafts and fish schools along the deep ones
    const posts = [], shafts = [], schools = [];
    for (let s = 20; s < track.length; s += 46) {
      const zone = track.zone(s), w = track.width(s) / 2, side = (Math.floor(s / 46) % 2) ? 1 : -1;
      if (zone === 'land') { const c = track.pos(s, side * (w + 2.2), {}); posts.push([c.x, c.y, c.z, Math.atan2(c.tx, c.tz), side]); }
      if (zone === 'deep') {
        for (let k = 0; k < 2; k++) { const c = track.pos(s + rnd() * 40, (rnd() - 0.5) * (w * 2 + 50), {}); shafts.push([c.x, c.z, 2 + rnd() * 4, rnd() * 6.28]); }
        if (rnd() < 0.7) { const c = track.pos(s, side * (w + 6 + rnd() * 14), {}); schools.push([c.x, Math.min(-2.5, c.y + 3 + rnd() * 5), c.z]); }
      }
    }
    const steel = new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.45, metalness: 0.9 });
    const pg = new THREE.CylinderGeometry(0.14, 0.2, 8.5, 8); pg.translate(0, 4.25, 0);
    const ag = new THREE.BoxGeometry(0.14, 0.14, 3.0); ag.translate(0, 8.4, 1.4);
    const lg = new THREE.BoxGeometry(0.5, 0.12, 1.1); lg.translate(0, 8.28, 2.5);
    const pm = new THREE.InstancedMesh(pg, steel, posts.length), am = new THREE.InstancedMesh(ag, steel, posts.length);
    const lm = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.82, 0.5).multiplyScalar(5), toneMapped: false }), posts.length);
    posts.forEach((r, i) => { e.set(0, r[3] + (r[4] > 0 ? Math.PI / 2 : -Math.PI / 2), 0); q.setFromEuler(e); m4.compose(v3.set(r[0], r[1] - 1, r[2]), q, sc.set(1, 1, 1)); pm.setMatrixAt(i, m4); am.setMatrixAt(i, m4); lm.setMatrixAt(i, m4); });
    pm.castShadow = am.castShadow = true; g.add(pm, am, lm);

    // god rays: soft additive cones hanging from the surface
    const cg = new THREE.CylinderGeometry(0.6, 1, 1, 10, 1, true); cg.translate(0, -0.5, 0);
    const cmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: uniforms.uTime },
      vertexShader: `varying float vY; varying float vPh; varying float vF; void main(){ vY = -position.y; vPh = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * mat3(instanceMatrix) * vec3(normal.x, 0.0, normal.z)); vF = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uTime; varying float vY; varying float vPh; varying float vF; void main(){ float a = (1.0 - vY) * smoothstep(0.0, 0.12, vY) * (0.5 + 0.5 * sin(uTime * 0.7 + vPh)) * vF * vF * vF; gl_FragColor = vec4(vec3(0.35, 0.95, 0.9) * a * 0.11, 1.0); }` });
    const sm = new THREE.InstancedMesh(cg, cmat, shafts.length);
    shafts.forEach((r, i) => { const gy = terrainHeight(r[0], r[1]); const hgt = Math.max(4, -gy); e.set(0.12 * Math.sin(r[3]), r[3], 0.12 * Math.cos(r[3])); q.setFromEuler(e); m4.compose(v3.set(r[0], 0, r[1]), q, sc.set(r[2] * (1 + hgt * 0.08), hgt, r[2] * (1 + hgt * 0.08))); sm.setMatrixAt(i, m4); });
    sm.renderOrder = 6; sm.frustumCulled = false; g.add(sm);

    // fish: each instance circles its school centre, body flexing as it swims
    const body = new THREE.SphereGeometry(1, 10, 8); body.scale(0.07, 0.15, 0.42);
    { const bp = body.attributes.position; for (let i = 0; i < bp.count; i++) { const z = bp.getZ(i); if (z < 0) bp.setXYZ(i, bp.getX(i) * (1 + z * 1.6), bp.getY(i) * (1 + z * 1.5), z); } }      // taper toward the tail
    const fin = (pts) => { const fgq = new THREE.BufferGeometry(); fgq.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); fgq.setAttribute('normal', new THREE.Float32BufferAttribute(pts.map((_, i) => (i % 3 === 0 ? 1 : 0)), 3)); fgq.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pts.length / 3 * 2).fill(0.5), 2)); return fgq.toNonIndexed(); };
    const fg = mergeGeometries([body.toNonIndexed(), fin([0, 0, -0.36, 0, 0.22, -0.66, 0, 0, -0.52, 0, 0, -0.36, 0, 0, -0.52, 0, -0.22, -0.66]), fin([0, 0.13, 0.12, 0, 0.27, -0.1, 0, 0.12, -0.16])]);
    const fmat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.6, emissive: 0x0a2a30, side: THREE.DoubleSide });
    fmat.onBeforeCompile = (sh) => { sh.uniforms.uTime = uniforms.uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nattribute vec3 aSwim;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float fa = uTime * aSwim.y + aSwim.z; float fc = cos(fa), fs = sin(fa);
          transformed.x += sin(uTime * 9.0 + transformed.z * 5.0 + aSwim.z) * 0.07 * (0.4 - transformed.z);
          vec3 fp = transformed + vec3(aSwim.x, sin(fa * 2.3 + aSwim.z) * 0.6, 0.0);
          transformed = vec3(fp.x * fc + fp.z * fs, fp.y, -fp.x * fs + fp.z * fc);`); };
    const per = 26, fm = new THREE.InstancedMesh(fg, fmat, schools.length * per), swim = new Float32Array(schools.length * per * 3);
    let fi = 0;
    for (const r of schools) { const hue = rnd(); for (let k = 0; k < per; k++) { m4.makeTranslation(r[0], r[1] + (rnd() - 0.5) * 2.5, r[2]); fm.setMatrixAt(fi, m4); fm.setColorAt(fi, new THREE.Color().setHSL(hue < 0.5 ? 0.09 + rnd() * 0.05 : 0.55 + rnd() * 0.06, 0.85, 0.6)); swim.set([3 + rnd() * 5, (0.35 + rnd() * 0.3) * (hue < 0.5 ? 1 : -1), rnd() * 6.28], fi * 3); fi++; } }
    fg.setAttribute('aSwim', new THREE.InstancedBufferAttribute(swim, 3)); fm.frustumCulled = false; g.add(fm);

    // grandstand and holo banner at the line
    const c0 = track.pos(0, 0, {}), w0 = track.width(0) / 2, yaw0 = Math.atan2(c0.tx, c0.tz);
    const holo = canvasTex(512, (cx, sz) => { cx.clearRect(0, 0, sz, sz); cx.fillStyle = '#fff'; cx.font = 'italic 800 92px "Avenir Next Condensed","Arial Narrow",sans-serif'; cx.textAlign = 'center'; cx.fillText('TIDEBREAK', sz / 2, 150); cx.font = '700 34px "Avenir Next Condensed","Arial Narrow",sans-serif'; cx.fillText('O R R E N   S H O A L S   L E A G U E', sz / 2, 205); cx.fillRect(40, 232, sz - 80, 5); });
    for (const face of [0, Math.PI]) { const hb = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: holo, color: new THREE.Color(0.25, 0.9, 1.0).multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); const hg = new THREE.Group(); hg.add(hb); hb.position.y = 12; hg.position.set(c0.x + c0.tx * 60, c0.y + 4, c0.z + c0.tz * 60); hg.rotation.y = yaw0 + face; g.add(hg); }
  }
  return g;
}


function buildSky(sunDir) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: sunDir.clone() }, uTime: { value: 0 }, uUnder: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform vec3 uSun; uniform float uTime, uUnder; varying vec3 vD;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float fb(vec2 p){ float a = 0.0, w = 0.5; for(int i=0;i<5;i++){ a += w*n2(p); p = p*2.03 + 7.1; w *= 0.5; } return a; }
      void main(){
        vec3 d = normalize(vD); float y = max(d.y, 0.0);
        vec3 zen = vec3(0.08, 0.26, 0.74) * 1.15, hor = vec3(0.58, 0.78, 0.92) * 1.3;
        vec3 col = mix(hor, zen, pow(y, 0.48));
        float sd = max(dot(d, uSun), 0.0);
        col += vec3(1.0, 0.82, 0.55) * pow(sd, 6.0) * 0.22 + vec3(1.0, 0.93, 0.78) * pow(sd, 1400.0) * 3.2 + vec3(1.0, 0.9, 0.7) * pow(sd, 120.0) * 0.5;
        // high wisps and a few cumulus banks near the horizon
        vec2 uv = d.xz / (d.y + 0.18);
        float c = smoothstep(0.52, 0.86, fb(uv * 1.4 + uTime * 0.004)) * smoothstep(0.02, 0.22, d.y);
        vec3 cl = mix(vec3(0.74, 0.80, 0.90), vec3(1.0, 0.97, 0.90), clamp(dot(d, uSun) * 0.5 + 0.6, 0.0, 1.0)) * 1.45;
        col = mix(col, cl, c * 0.85);
        col = mix(col, vec3(0.66, 0.84, 0.94) * 1.25, smoothstep(0.0, -0.08, d.y));
        if (uUnder > 0.5) {
          vec3 fogc = vec3(0.023, 0.314, 0.352);                     // linear value of the sea fog colour
          float up = smoothstep(0.0, 0.85, d.y);
          vec2 q = d.xz / (abs(d.y) + 0.25);
          float rays = pow(fb(vec2(q.x * 2.2 + uTime * 0.05, q.y * 0.6)), 3.0) * smoothstep(0.05, 0.6, d.y);
          float ripple = fb(q * 3.0 + uTime * 0.12);
          col = mix(fogc, vec3(0.20, 0.62, 0.66) * 1.4, up) + vec3(0.35, 0.8, 0.75) * rays * 1.8 + vec3(0.5, 0.9, 0.9) * smoothstep(0.55, 0.9, ripple) * up * 0.5;
          col = mix(col, fogc * 0.8, smoothstep(0.0, -0.6, d.y));
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), mat); m.frustumCulled = false; m.renderOrder = -10;
  return m;
}

export function buildWorld(track, renderer, opts = {}) {
  const scene = new THREE.Scene();
  const uniforms = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3() } };
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(63), THREE.MathUtils.degToRad(215));
  uniforms.uSun.value.copy(sunDir);

  const sky = buildSky(sunDir); scene.add(sky);
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene(); envScene.add(buildSky(sunDir));
  scene.environment = pm.fromScene(envScene, 0, 0.1, 9000).texture; pm.dispose();
  scene.environmentIntensity = 0.6;

  const sun = new THREE.DirectionalLight(0xfff0d8, 4.4); sun.position.copy(sunDir).multiplyScalar(100); scene.add(sun); scene.add(sun.target);
  if (opts.shadow) {
    sun.castShadow = true; sun.shadow.mapSize.set(opts.shadow, opts.shadow);
    const sc = sun.shadow.camera; sc.left = -95; sc.right = 95; sc.top = 95; sc.bottom = -95; sc.near = 10; sc.far = 520; sc.updateProjectionMatrix();
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12;
  }
  const hemi = new THREE.HemisphereLight(0xdfe8f5, 0xb07a48, 0.5); scene.add(hemi);

  const terrain = buildTerrain(uniforms); scene.add(terrain);
  const water = buildWater(uniforms); scene.add(water);
  scene.add(buildRoad(track, uniforms));
  scene.add(buildBarriers(track));
  scene.add(buildScenery(track, uniforms));

  const fogAir = new THREE.FogExp2(0xb4d6ea, 0.00042), fogSea = new THREE.FogExp2(0x2a98a0, 0.0125);
  const bgSea = new THREE.Color(0x0e6373);
  scene.fog = fogAir;

  return {
    scene, uniforms, water, sky, sun, hemi,
    /** set per-view atmosphere before rendering from `cam` */
    /** aim the shadow box at a player; snapped to texels so shadows do not crawl */
    focus(x, y, z) {
      if (!opts.shadow) return;
      const tex = 190 / opts.shadow; sun.target.position.set(Math.round(x / tex) * tex, y, Math.round(z / tex) * tex);
      sun.position.copy(sun.target.position).addScaledVector(sunDir, 260); sun.target.updateMatrixWorld();
    },
    prepare(cam, time) {
      uniforms.uTime.value = time;
      const under = cam.position.y < SEA - 0.05;
      scene.fog = under ? fogSea : fogAir;
      scene.background = null; void bgSea;
      sky.material.uniforms.uUnder.value = under ? 1 : 0;
      sun.intensity = under ? 2.2 : 4.4; sun.color.set(under ? 0x9fe8e0 : 0xfff0d8);
      hemi.intensity = under ? 1.4 : 0.5; hemi.color.set(under ? 0x8fe6e6 : 0xe6edf5); hemi.groundColor.set(under ? 0x1a5560 : 0xb07a48);
      scene.environmentIntensity = under ? 0.5 : 0.6;
      const wu = water.material.uniforms;
      wu.uCam.value.copy(cam.position); wu.uUnder.value = under ? 1 : 0;
      wu.uFog.value.set(under ? 0x2a98a0 : 0xb4d6ea); wu.uFogD.value = under ? 0.009 : 0.00042;
      sky.material.uniforms.uTime.value = time;
      return under;
    },
    dispose() {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); } } });
      scene.environment?.dispose();
    },
  };
}
