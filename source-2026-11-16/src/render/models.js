// Vehicle models. Hulls are lofted surfaces (smooth superellipse sections swept
// along a spine), not primitive assemblies; paint is clearcoat over a painted
// livery with panel-line normals. Original designs. +Z forward, +Y up, +X left.
import * as THREE from 'three';
import { vehicleById } from '../sim/vehicles.js';
import { polygonise, ell, cap, cone, box, smin, smax } from './sdf.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import bikeGlb from '../assets/bike.glb?inline';
import cruiserGlb from '../assets/cruiser.glb?inline';
import twinjetGlb from '../assets/twinjet.glb?inline';
import amphibGlb from '../assets/amphib.glb?inline';
import wispGlb from '../assets/wisp.glb?inline';
import bruteGlb from '../assets/brute.glb?inline';
import longhaulGlb from '../assets/longhaul.glb?inline';
import bulwarkGlb from '../assets/bulwark.glb?inline';

// ---- generated hero meshes ---------------------------------------------------
// Lengths are set so a 1.8 m pilot fits the cockpit (or matches the modelled rider): see tools/inspect.mjs.
// One textured mesh per class (image-to-3D from original concept art). `nose` is the
// direction the nose points along the file's X axis; `len` is the in-game length;
// `noz` are nozzle positions as fractions of the half extents [x, y, z, radius].
const MESH = {
  // PLACEHOLDERS: the skimmer class still wears the two retired bike meshes until skim-speeder meshes are generated
  kestrel: { url: bikeGlb,    nose: -1, len: 4.2, lift: 0.0,  noz: [[0.05, 0.19, -0.75, 0.13], [0.05, -0.21, -0.75, 0.13]] },
  cruiser: { url: cruiserGlb, nose: -1, len: 6.2, lift: 0.05, noz: [[-0.30, 0.34, -0.80, 0.17], [0, 0.34, -0.80, 0.17], [0.30, 0.34, -0.80, 0.17]] },
  twinjet: { url: twinjetGlb, nose: 1,  len: 6.8, lift: 0.1,  noz: [[-0.62, 0.08, -0.76, 0.36], [0.62, 0.08, -0.76, 0.36]] },
  amphib:  { url: amphibGlb,  nose: -1, len: 6.6, lift: 0.1,  noz: [[-0.55, 0.34, -0.80, 0.26], [0.55, 0.34, -0.80, 0.26]] },
  // second machine of each class, keyed by vehicle id (takes precedence over the class mesh)
  wisp:     { url: wispGlb,     nose: -1, len: 3.3, lift: 0.0,  noz: [[0, -0.27, -0.93, 0.24]] },
  brute:    { url: bruteGlb,    nose: -1, len: 6.4, lift: 0.05, noz: [[-0.33, 0.25, -0.93, 0.12], [-0.11, 0.25, -0.93, 0.12], [0.11, 0.25, -0.93, 0.12], [0.33, 0.25, -0.93, 0.12]] },
  longhaul: { url: longhaulGlb, nose: -1, len: 8.0, lift: 0.1,  noz: [[-0.83, -0.4, -0.95, 0.17], [0.83, -0.4, -0.95, 0.17]] },
  bulwark:  { url: bulwarkGlb,  nose: -1, len: 4.9, lift: 0.25, noz: [[0, 0.65, -0.88, 0.3], [-0.26, 0.12, -0.88, 0.3], [0.26, 0.12, -0.88, 0.3]] },
};
const TEMPLATES = new Map();
/** load and normalise the class meshes; the game falls back to the code-built hulls if this fails */
export async function preloadMeshes() {
  const loader = new GLTFLoader();
  await Promise.all(Object.entries(MESH).map(async ([cls, m]) => {
    try {
      // decode the embedded file by hand and decode its textures through <img>: no fetch() anywhere,
      // because sandboxed viewers intercept fetch and fail on it (seen in the Claude preview pane)
      const bin = atob(m.url.slice(m.url.indexOf(',') + 1)), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      const gltf = await new Promise((res, rej) => {
        const saved = window.createImageBitmap; window.createImageBitmap = undefined;       // GLTFLoader then uses TextureLoader
        try { loader.parse(buf.buffer, '', res, rej); } finally { window.createImageBitmap = saved; }
      });
      let mesh = null; gltf.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
      const g = mesh.geometry; g.rotateY(m.nose > 0 ? -Math.PI / 2 : Math.PI / 2);          // file X axis -> game +Z (nose forward)
      g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z);
      const k = m.len / (b.max.z - b.min.z); g.scale(k, k, k); g.computeBoundingBox(); g.computeBoundingSphere();
      // clearcoat over the generated paint so highlights travel along the body lines
      const sm = mesh.material, mat = new THREE.MeshPhysicalMaterial({ map: sm.map, normalMap: sm.normalMap, normalScale: sm.normalScale, roughnessMap: sm.roughnessMap, metalnessMap: sm.metalnessMap,
        roughness: sm.roughness, metalness: sm.metalness, clearcoat: 0.7, clearcoatRoughness: 0.18 });
      mat.envMapIntensity = 1.4; mat.side = THREE.FrontSide; if (mat.map) mat.map.anisotropy = 8;
      TEMPLATES.set(cls, { geometry: g, material: mat, half: g.boundingBox.max.clone(), spec: m });
    } catch (e) { console.warn('mesh load failed, using built hull for', cls, e); }
  }));
  return TEMPLATES.size;
}
const TINTED = new Map();
/** team colour: repaint only the bright, unsaturated paintwork; carbon, metal and glass keep their own colour */
function tintedMaterial(tpl, v) {
  if (TINTED.has(v.id)) return TINTED.get(v.id);
  const m = tpl.material.clone(), tint = { value: new THREE.Color(v.color) }, trim = { value: new THREE.Color(v.trim) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTint = tint; sh.uniforms.uTrim = trim;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTint;\nuniform vec3 uTrim;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float tbL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
          float tbS = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) - min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b);
          float tbM = smoothstep(0.22, 0.5, tbL) * (1.0 - smoothstep(0.08, 0.25, tbS));
          diffuseColor.rgb = mix(diffuseColor.rgb, uTint * (0.55 + tbL * 0.6), tbM); }`);
  };
  m.customProgramCacheKey = () => 'tb-tint';
  TINTED.set(v.id, m); return m;
}
function meshVehicle(v, glows) {
  const tpl = TEMPLATES.get(v.id) || TEMPLATES.get(v.cls); if (!tpl) return null;
  const g = new THREE.Group(), body = new THREE.Mesh(tpl.geometry, tintedMaterial(tpl, v));
  body.castShadow = true; body.position.y = tpl.spec.lift; g.add(body);
  for (const [nx, ny, nz, r] of tpl.spec.noz) {
    const x = nx * tpl.half.x, y = ny * tpl.half.y + tpl.spec.lift, z = nz * tpl.half.z;
    const disc = add(g, new THREE.CircleGeometry(r * 1.15, 24), coreMat(), x, y, z - 0.06, 0, Math.PI, 0); disc.castShadow = false;
    const cg = new THREE.ConeGeometry(r * 0.55, 1, 16, 1, true); cg.rotateX(-Math.PI / 2); cg.translate(0, 0, -0.5);
    const fl = add(g, cg, flameMat(), x, y, z); fl.castShadow = false;
    glows.push({ mesh: disc, flame: fl, pos: new THREE.Vector3(x, y, z - 0.1), r });
  }
  return g;
}


const TAU = Math.PI * 2;

// ---- lofting -----------------------------------------------------------------
const cr = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
const KEYS = ['z', 'w', 'ht', 'hb', 'y', 'x', 'e'];
/**
 * sections: [{ z, w, ht, hb, y, x, e }] ordered tail to nose. w = full width, ht / hb = height above /
 * below the section centre, e = superellipse exponent (2 = ellipse, 4+ = boxy).
 */
export function loft(sections, { n = 28, sub = 6, capTail = true, capNose = true } = {}) {
  const S = sections.map(s => ({ y: 0, x: 0, e: 2.4, hb: s.ht, ...s }));
  const rings = [];
  for (let i = 0; i < S.length - 1; i++) {
    const a = S[Math.max(0, i - 1)], b = S[i], c = S[i + 1], d = S[Math.min(S.length - 1, i + 2)];
    for (let k = 0; k < sub; k++) { const t = k / sub, r = {}; for (const key of KEYS) r[key] = cr(a[key], b[key], c[key], d[key], t); rings.push(r); }
  }
  rings.push({ ...S[S.length - 1] });
  for (const r of rings) { r.w = Math.max(0.001, r.w); r.ht = Math.max(0.001, r.ht); r.hb = Math.max(0.001, r.hb); r.e = Math.max(1.6, r.e); }
  const pos = [], uv = [], idx = [];
  const z0 = rings[0].z, z1 = rings[rings.length - 1].z;
  rings.forEach((r) => {
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * TAU, c = Math.cos(t), s = Math.sin(t), p = 2 / r.e;
      pos.push(r.x + (r.w / 2) * Math.sign(c) * Math.pow(Math.abs(c), p), r.y + (s >= 0 ? r.ht : r.hb) * Math.sign(s) * Math.pow(Math.abs(s), p), r.z);
      uv.push(i / n, (r.z - z0) / (z1 - z0));
    }
  });
  const row = n + 1;
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const cap = (j, flip) => {
    const r = rings[j], ci = pos.length / 3; pos.push(r.x, r.y + (r.ht - r.hb) / 2, r.z); uv.push(0.5, j ? 1 : 0);
    for (let i = 0; i < n; i++) { const a = j * row + i, b = a + 1; if (flip) idx.push(ci, b, a); else idx.push(ci, a, b); }
  };
  if (capTail) cap(0, true); if (capNose) cap(rings.length - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  // weld the u seam so shading is continuous around the hull
  const nrm = g.attributes.normal;
  for (let j = 0; j < rings.length; j++) { const a = j * row, b = a + n; const x = nrm.getX(a) + nrm.getX(b), y = nrm.getY(a) + nrm.getY(b), z = nrm.getZ(a) + nrm.getZ(b), l = Math.hypot(x, y, z) || 1; nrm.setXYZ(a, x / l, y / l, z / l); nrm.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
/** bevelled plate from a 2D outline (in the XZ plane, extruded up by `thick`) */
function plate(pts, thick, bevel = 0.025) {
  const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z))); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 });
  g.rotateX(Math.PI / 2); g.translate(0, thick / 2, 0);        // outline now lies flat: shape y -> model z
  return g;
}
/** vertical fin from a side outline (ZY plane) */
function fin(pts, thick, bevel = 0.02) {
  const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y))); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -thick / 2); g.rotateY(-Math.PI / 2);       // shape x -> model z, shape y -> model y
  return g;
}

// ---- textures ----------------------------------------------------------------
function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
let _panelN = null, _rough = null;
function panelMaps() {
  if (_panelN) return [_panelN, _rough];
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
  let seed = 7; const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  g.strokeStyle = '#303030'; g.lineWidth = 2.5;                 // panel seams: long runs with jogs
  for (let i = 0; i < 9; i++) { const y = (i + 0.5) * S / 9 + (R() - 0.5) * 14; g.beginPath(); g.moveTo(0, y); let x = 0; while (x < S) { x += 30 + R() * 90; g.lineTo(Math.min(S, x), y); if (R() < 0.35) { const j = (R() - 0.5) * 26; g.lineTo(Math.min(S, x), y + j); } } g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, l = 20 + R() * 70; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + l); g.stroke(); }
  g.fillStyle = '#383838'; for (let i = 0; i < 18; i++) g.fillRect(R() * S, R() * S, 16 + R() * 34, 5 + R() * 4);                // vents
  g.fillStyle = '#a8a8a8'; for (let i = 0; i < 240; i++) { g.beginPath(); g.arc(R() * S, R() * S, 1.6, 0, TAU); g.fill(); }       // fasteners
  const src = g.getImageData(0, 0, S, S).data, out = g.createImageData(S, S), rg = g.createImageData(S, S);
  const h = (x, y) => src[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (h(x + 1, y) - h(x - 1, y)) * 2.2, dy = (h(x, y + 1) - h(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1), o = (y * S + x) * 4;
    out.data[o] = (-dx / l * 0.5 + 0.5) * 255; out.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[o + 3] = 255;
    const v = 150 + (0.5 - h(x, y)) * 120 + (R() - 0.5) * 30; rg.data[o] = rg.data[o + 1] = rg.data[o + 2] = v; rg.data[o + 3] = 255;
  }
  const cn = document.createElement('canvas'); cn.width = cn.height = S; cn.getContext('2d').putImageData(out, 0, 0);
  const crr = document.createElement('canvas'); crr.width = crr.height = S; crr.getContext('2d').putImageData(rg, 0, 0);
  _panelN = tex(cn, false); _rough = tex(crr, false);
  return [_panelN, _rough];
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
/** painted livery: u runs around the hull (0.25 = spine, 0.75 = keel), v from tail to nose */
function livery(v, style) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const col = new THREE.Color(v.color), trim = new THREE.Color(v.trim), dark = col.clone().multiplyScalar(0.45), light = col.clone().lerp(new THREE.Color(1, 1, 1), 0.55);
  const cs = (k) => '#' + k.getHexString();
  g.fillStyle = cs(col); g.fillRect(0, 0, S, S);
  g.fillStyle = cs(dark); g.fillRect(S * 0.56, 0, S * 0.38, S);                       // belly
  const U = (u) => u * S, V = (vv) => (1 - vv) * S;                                  // canvas y is flipped against v
  if (style === 0) {                                                                // spine stripe + nose band
    g.fillStyle = cs(trim); g.fillRect(U(0.215), 0, U(0.07), S); g.fillStyle = cs(light); g.fillRect(U(0.243), 0, U(0.014), S);
    g.fillStyle = cs(trim); g.fillRect(0, V(0.93), S, S * 0.05);
  } else if (style === 1) {                                                         // diagonal slashes on the flanks
    g.fillStyle = cs(trim);
    for (const u0 of [0.02, 0.40]) for (let k = 0; k < 3; k++) { g.beginPath(); const a = U(u0), y = V(0.42 + k * 0.1); g.moveTo(a, y); g.lineTo(a + U(0.1), y - 46); g.lineTo(a + U(0.1), y - 22); g.lineTo(a, y + 24); g.fill(); }
    g.fillStyle = cs(light); g.fillRect(0, V(0.2), S, 6);
  } else {                                                                          // two-tone split with pinline
    g.fillStyle = cs(trim); g.fillRect(0, V(0.36), U(0.52), S); g.fillStyle = cs(light); g.fillRect(0, V(0.36) - 5, U(0.52), 5);
    g.fillStyle = cs(col); g.fillRect(U(0.2), V(0.36), U(0.1), S);
  }
  // hazard block and stencil marks near the tail, a class tell on both flanks
  for (const u0 of [0.03, 0.42]) { g.fillStyle = '#f2f2ee'; g.fillRect(U(u0), V(0.16), U(0.07), 30); g.fillStyle = '#16181c'; for (let k = 0; k < 4; k++) g.fillRect(U(u0) + 4 + k * 9, V(0.16) + 5, 5, 20); }
  // grime: streaks swept toward the tail, darker along the keel, chips on leading edges
  let seed = v.id.length * 131 + 5; const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 260; i++) { const x = R() * S, y = R() * S, l = 14 + R() * 70; g.fillStyle = `rgba(12,10,8,${0.03 + R() * 0.07})`; g.fillRect(x, y, 1 + R() * 3, l); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(230,225,215,${0.25 + R() * 0.4})`; g.fillRect(R() * S, V(0.9 + R() * 0.1), 1 + R() * 4, 1 + R() * 3); }
  const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = gr; g.fillRect(0, 0, S, S);   // soot toward the engines
  return tex(c);
}

// ---- materials ---------------------------------------------------------------
function paint(v, style, repeat = [2, 3]) {
  const [nm, rm] = panelMaps(); const n = nm.clone(); n.repeat.set(repeat[0], repeat[1]); n.needsUpdate = true; const r = rm.clone(); r.repeat.set(repeat[0], repeat[1]); r.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({ map: livery(v, style), normalMap: n, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: r, roughness: 0.55, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.25 });
}
function metal(color = 0x2b2f36, rough = 0.42) { const [nm, rm] = panelMaps(); return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.95, normalMap: nm, normalScale: new THREE.Vector2(0.4, 0.4), roughnessMap: rm, envMapIntensity: 1.2 }); }
const glass = () => new THREE.MeshPhysicalMaterial({ color: 0x05090d, roughness: 0.04, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4, transparent: true, opacity: 0.86 });
const glowMat = () => new THREE.MeshBasicMaterial({ color: 0x3fa8ff, toneMapped: false });
let _coreTex = null;
/** radial falloff: white-hot centre fading to nothing, drawn additively */
function coreMat() {
  if (!_coreTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); _coreTex = new THREE.CanvasTexture(c); }
  return new THREE.MeshBasicMaterial({ map: _coreTex, color: 0x3fa8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
}
const lamp = (c, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });

function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m;
}
const mirror = (fn) => { fn(1); fn(-1); };

let _flameTex = null;
function flameMat() {
  if (!_flameTex) {
    const c = document.createElement('canvas'); c.width = 8; c.height = 128; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 128); _flameTex = new THREE.CanvasTexture(c);
  }
  return new THREE.MeshBasicMaterial({ map: _flameTex, color: 0x3fa8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
}
/** convergent nozzle with petals, a hot core disc and an afterburner cone */
function engine(parent, mat, r, len, x, y, z, glows, petals = 10) {
  const prof = [[r * 0.72, 0], [r * 0.9, len * 0.12], [r, len * 0.45], [r * 0.97, len * 0.8], [r * 0.86, len], [r * 0.8, len], [r * 0.9, len * 0.5], [r * 0.6, len * 0.1]].map(([a, b]) => new THREE.Vector2(a, b));
  const g = new THREE.LatheGeometry(prof, 24); g.rotateX(Math.PI / 2); g.translate(0, 0, -len);
  add(parent, g, mat, x, y, z + len * 0.5).material.side = THREE.DoubleSide;
  for (let i = 0; i < petals; i++) { const a = (i / petals) * TAU; add(parent, new THREE.BoxGeometry(r * 1.9 / petals * 2.2, 0.02, len * 0.42), mat, x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98, z - len * 0.26, 0, 0, a + Math.PI / 2); }
  // turbine face: dark spokes over the hot core
  for (let i = 0; i < 6; i++) add(parent, new THREE.BoxGeometry(r * 1.3, 0.025, 0.03), mat, x, y, z - len * 0.28, 0, 0, (i / 6) * Math.PI).castShadow = false;
  add(parent, new THREE.SphereGeometry(r * 0.2, 10, 8), mat, x, y, z - len * 0.27);
  const disc = add(parent, new THREE.CircleGeometry(r * 0.66, 24), glowMat(), x, y, z - len * 0.22, 0, Math.PI, 0); disc.castShadow = false;
  const cone = new THREE.ConeGeometry(r * 0.7, 1, 16, 1, true); cone.rotateX(-Math.PI / 2); cone.translate(0, 0, -0.5);
  const fl = add(parent, cone, flameMat(), x, y, z - len * 0.45); fl.castShadow = false;
  glows.push({ mesh: disc, flame: fl, pos: new THREE.Vector3(x, y, z - len * 0.5), r });
}
function pilotFig(parent, x, y, z, lean = 0.5, s = 1) {
  const suit = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.75, metalness: 0.1 });
  const torso = loft([{ z: -0.28, w: 0.3, ht: 0.14, e: 2.6 }, { z: 0, w: 0.4, ht: 0.17, e: 2.8 }, { z: 0.3, w: 0.44, ht: 0.16, e: 2.8 }, { z: 0.42, w: 0.3, ht: 0.12, e: 2.4 }], { n: 14, sub: 3 });
  const t = add(parent, torso, suit, x, y, z, -lean, 0, 0, s, s, s);
  add(parent, new THREE.SphereGeometry(0.19 * s, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xe8e6e0, roughness: 0.3, clearcoat: 1 }), x, y + Math.sin(lean) * 0.46 * s + 0.1 * s, z + Math.cos(lean) * 0.46 * s);
  add(parent, new THREE.SphereGeometry(0.165 * s, 16, 10, 0, TAU, 0.9, 1.0), glass(), x, y + Math.sin(lean) * 0.46 * s + 0.1 * s, z + Math.cos(lean) * 0.46 * s + 0.045 * s, 1.35, 0, 0);
  return t;
}

// ---- sculpted hulls ----------------------------------------------------------
// Each hull is one signed-distance body: volumes smooth-unioned so they fillet
// into each other, with intakes, cockpits and diffusers cut out of the solid.
const HULL_CACHE = new Map();
function hullGeo(key, f, min, max, paintFn, h = 0.05) {
  const k = key + ':' + paintFn.id;
  if (!HULL_CACHE.has(k)) HULL_CACHE.set(k, polygonise(f, min, max, h, paintFn));
  return HULL_CACHE.get(k);
}
/** paint scheme: body colour, dark keel, trim spine and nose, dark inside every cut */
function scheme(v, { spine = 0.13, noseZ = 9, tailZ = -9, cavity = () => false, band = null }) {
  const base = new THREE.Color(v.color), trim = new THREE.Color(v.trim), dark = base.clone().multiplyScalar(0.3), pin = base.clone().lerp(new THREE.Color(1, 1, 1), 0.7), hole = new THREE.Color(0.012, 0.014, 0.018);
  const out = [0, 0, 0], c = new THREE.Color();
  const fn = (x, y, z, nx, ny) => {
    const ax = Math.abs(x);
    if (cavity(ax, y, z)) c.copy(hole);
    else {
      c.copy(base);
      if (ny < -0.25) c.lerp(dark, Math.min(1, (-ny - 0.25) * 2.2));                 // keel
      if (ny > 0.25 && ax < spine) c.copy(ax > spine - 0.03 ? pin : trim);          // spine stripe with pinline
      if (z > noseZ) c.copy(z < noseZ + 0.06 ? pin : trim);                          // nose cap
      if (z < tailZ) c.lerp(dark, 0.7);                                              // sooted tail
      if (band && band(ax, y, z)) c.copy(trim);
      const n = 0.94 + 0.12 * Math.abs(Math.sin(x * 37.1 + y * 51.7 + z * 29.3));    // slight tonal break-up
      c.multiplyScalar(n);
    }
    out[0] = c.r; out[1] = c.g; out[2] = c.b; return out;
  };
  fn.id = v.id; return fn;
}
function hullMat() {
  const [nm, rm] = panelMaps();
  return new THREE.MeshPhysicalMaterial({ vertexColors: true, normalMap: nm, normalScale: new THREE.Vector2(0.22, 0.22), roughnessMap: rm, roughness: 0.5, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.35 });
}
const halfAbove = (y, y0) => y0 - y;                    // keep the part above y0
const suitMat = () => new THREE.MeshStandardMaterial({ color: 0x1a1d23, roughness: 0.7, metalness: 0.15 });
function helmet(parent, x, y, z, tilt = 0) {
  add(parent, new THREE.SphereGeometry(0.17, 20, 16), new THREE.MeshPhysicalMaterial({ color: 0xeceae4, roughness: 0.25, clearcoat: 1 }), x, y, z, 0, 0, 0, 1, 1.05, 1.12);
  add(parent, new THREE.SphereGeometry(0.175, 18, 12, 0, TAU, 1.0, 0.75), glass(), x, y, z + 0.02, 1.5 + tilt, 0, 0, 1.02, 1, 1.02);
}

// ---- the four classes --------------------------------------------------------
function bike(v, glows) {
  const g = new THREE.Group(), M = metal(), T = metal(v.trim, 0.35);
  const f = (x, y, z) => {
    const a = Math.abs(x);
    let d = ell(a, y, z, 0, 0.0, -0.35, 0.3, 0.3, 1.75);                             // keel body
    d = smin(d, ell(a, y, z, 0, 0.14, 1.25, 0.2, 0.22, 0.95), 0.3);                  // nose fairing
    d = smin(d, ell(a, y, z, 0, 0.3, 0.25, 0.23, 0.2, 0.55), 0.22);                  // tank hump
    d = smin(d, ell(a, y, z, 0, 0.3, -1.45, 0.17, 0.15, 0.62), 0.2);                 // tail cowl
    d = smin(d, ell(a, y, z, 0.2, -0.06, -1.25, 0.24, 0.26, 0.72), 0.2);             // engine block
    d = smin(d, cone(a, y, z, 0.16, 0.02, 1.0, 0.56, -0.04, 2.25, 0.1, 0.05), 0.16); // fork arms
    d = smin(d, ell(a, y, z, 0.56, -0.04, 2.3, 0.2, 0.04, 0.34), 0.08);              // steering vanes
    d = smin(d, ell(a, y, z, 0.33, -0.2, -0.35, 0.1, 0.06, 0.32), 0.1);              // foot pods
    d = smax(d, -ell(a, y, z, 0, 0.5, -0.62, 0.19, 0.1, 0.5), 0.05);                 // saddle recess
    d = smax(d, -cap(a, y, z, 0, -0.16, 0.5, 0, -0.22, 1.5, 0.11), 0.05);            // chin intake
    d = smax(d, -cap(a, y, z, 0.2, -0.06, -1.6, 0.2, -0.06, -2.4, 0.19), 0.03);      // nozzle wells
    return Math.max(d, -1.98 - z);
  };
  const paintFn = scheme(v, { spine: 0.07, noseZ: 1.85, tailZ: -1.75, cavity: (a, y, z) => (z > 0.45 && z < 1.55 && y < -0.1 && a < 0.12) || (z < -1.62 && Math.hypot(a - 0.2, y + 0.06) < 0.185) });
  add(g, hullGeo('bike', f, [-0.85, -0.45, -2.05], [0.85, 0.6, 2.75], paintFn, 0.035), hullMat());
  // rider: torso, arms to the bars, tucked legs, all one filleted figure
  const rider = (x, y, z) => {
    const a = Math.abs(x);
    let d = cone(a, y, z, 0, 0.52, -0.82, 0, 0.8, -0.1, 0.15, 0.19);
    d = smin(d, cap(a, y, z, 0.2, 0.8, -0.1, 0.27, 0.55, 0.42, 0.06), 0.08);
    d = smin(d, cap(a, y, z, 0.12, 0.48, -0.8, 0.31, 0.24, -0.3, 0.09), 0.1);
    d = smin(d, cap(a, y, z, 0.31, 0.24, -0.3, 0.33, -0.14, -0.5, 0.07), 0.08);
    d = smin(d, cap(a, y, z, 0, 0.82, -0.08, 0, 0.92, 0.04, 0.07), 0.06);
    return d;
  };
  if (!HULL_CACHE.has('rider')) HULL_CACHE.set('rider', polygonise(rider, [-0.5, -0.25, -1.05], [0.5, 1.1, 0.55], 0.03));
  const rm = add(g, HULL_CACHE.get('rider'), suitMat()); rm.material.vertexColors = false;
  helmet(g, 0, 1.0, 0.1, 0.25);
  mirror((sx) => {
    add(g, new THREE.CylinderGeometry(0.028, 0.028, 0.5, 8), M, sx * 0.24, 0.5, 0.45, 0, 0, Math.PI / 2 - sx * 0.2);
    add(g, plate([[0, 0], [0.6, -0.25], [0.68, -0.05], [0.12, 0.42]], 0.03), T, sx * 0.24, 0.08, -1.35, 0, 0, sx * 0.45, sx, 1, 1);
    add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), lamp(0x35b8ff, 2.2), sx * 0.3, -0.34, 0.4).castShadow = false;
    engine(g, M, 0.17, 0.6, sx * 0.2, -0.06, -1.9, glows, 8);
  });
  add(g, fin([[-1.95, 0.3], [-1.2, 0.38], [-1.42, 0.86], [-1.9, 0.78]], 0.035), T);
  add(g, new THREE.SphereGeometry(0.06, 10, 8), lamp(0xfff0c0, 4), 0, 0.12, 2.18).castShadow = false;
  return g;
}
function cruiser(v, glows) {
  const g = new THREE.Group(), M = metal(), T = metal(v.trim, 0.3);
  const f = (x, y, z) => {
    const a = Math.abs(x);
    let d = ell(a, y, z, 0, 0.0, -0.3, 1.0, 0.34, 2.35);                             // floor pan
    d = smin(d, ell(a, y, z, 0, -0.05, 1.85, 0.6, 0.2, 1.15), 0.4);                  // nose
    d = smin(d, ell(a, y, z, 0.88, 0.04, -1.05, 0.4, 0.36, 1.45), 0.3);              // rear haunches
    d = smin(d, ell(a, y, z, 0.8, -0.02, 1.15, 0.3, 0.24, 0.75), 0.28);              // front fenders
    d = smin(d, ell(a, y, z, 0, 0.3, 0.1, 0.52, 0.3, 1.05), 0.3);                    // cockpit surround
    d = smin(d, ell(a, y, z, 0, 0.3, -1.6, 0.5, 0.3, 0.95), 0.3);                    // engine deck
    d = smin(d, ell(a, y, z, 0.86, 0.36, -2.1, 0.05, 0.34, 0.5), 0.14);              // tail fins grow out of the haunches
    d = smax(d, -ell(a, y, z, 0, 0.6, 0.12, 0.36, 0.28, 0.74), 0.07);                // cockpit tub
    d = smax(d, -cap(a, y, z, 0.88, 0.1, 0.05, 0.88, 0.1, 1.3, 0.18), 0.06);         // haunch intakes
    d = smax(d, -box(a, y, z, 0, -0.42, -2.3, 0.62, 0.16, 0.6, 0.05), 0.06);         // diffuser
    d = smax(d, -box(a, y, z, 0.42, 0.34, 1.75, 0.16, 0.06, 0.3, 0.03), 0.04);       // bonnet vents
    d = smax(d, halfAbove(y, -0.36), 0.05);
    return Math.max(d, -2.52 - z);
  };
  const paintFn = scheme(v, { spine: 0.16, noseZ: 2.55, tailZ: -2.3,
    cavity: (a, y, z) => (z > 0.25 && z < 1.35 && Math.hypot(a - 0.88, y - 0.1) < 0.16) || (z < -1.75 && y < -0.22 && a < 0.6) || (Math.abs(a - 0.42) < 0.15 && y > 0.2 && z > 1.47 && z < 2.03 && y > 0.24) || (y > 0.36 && Math.hypot(a / 0.36, (z - 0.12) / 0.74) < 0.9 && z > -0.6 && z < 0.85),
    band: (a, y, z) => a > 0.75 && y > 0.0 && Math.abs(z + 0.3 + (a - 0.75) * 1.2) < 0.09 });
  add(g, hullGeo('cruiser', f, [-1.45, -0.42, -2.6], [1.45, 0.82, 3.1], paintFn, 0.045), hullMat());
  if (!HULL_CACHE.has('cr-glass')) HULL_CACHE.set('cr-glass', polygonise((x, y, z) => Math.max(ell(x, y, z, 0, 0.52, 0.12, 0.35, 0.3, 0.72), 0.44 - y), [-0.45, 0.38, -0.7], [0.45, 0.9, 0.95], 0.035));
  add(g, HULL_CACHE.get('cr-glass'), glass()).castShadow = false;
  helmet(g, 0, 0.56, -0.05); add(g, new THREE.BoxGeometry(0.5, 0.22, 0.3), suitMat(), 0, 0.4, -0.18);
  mirror((sx) => {
    add(g, plate([[0, 0], [0.7, -0.1], [0.78, 0.22], [0.1, 0.34]], 0.035), T, sx * 0.5, -0.1, 2.05, 0, 0, 0, sx, 1, 1);
    add(g, new THREE.BoxGeometry(0.5, 0.03, 1.5), lamp(0x35b8ff, 1.6), sx * 0.62, -0.37, -0.3).castShadow = false;
    add(g, new THREE.BoxGeometry(0.2, 0.04, 0.06), lamp(0xfff0c0, 5), sx * 0.42, -0.02, 2.72).castShadow = false;
    add(g, new THREE.BoxGeometry(0.32, 0.05, 0.04), lamp(0xff2a18, 3), sx * 0.86, 0.3, -2.54).castShadow = false;
    engine(g, M, 0.27, 0.8, sx * 0.62, 0.06, -2.45, glows, 12);
  });
  engine(g, M, 0.22, 0.7, 0, 0.3, -2.48, glows, 10);
  add(g, plate([[-1.12, 0], [1.12, 0], [1.0, 0.4], [-1.0, 0.4]], 0.04), T, 0, 0.74, -2.5);
  return g;
}
function twinjet(v, glows) {
  const g = new THREE.Group(), M = metal(), T = metal(v.trim, 0.3);
  const f = (x, y, z) => {
    const a = Math.abs(x);
    let n = ell(a, y, z, 1.4, 0.1, 0.75, 0.6, 0.6, 2.45);                            // nacelle
    n = smin(n, ell(a, y, z, 1.4, 0.62, -0.35, 0.07, 0.42, 0.95), 0.2);              // dorsal blade
    n = smin(n, ell(a, y, z, 2.0, 0.08, 0.1, 0.5, 0.06, 0.85), 0.16);                // outboard strake
    n = Math.max(n, -1.5 - z);
    let d = smin(n, ell(a, y, z, 0.72, 0.04, -0.75, 0.95, 0.1, 1.15), 0.3);          // bridge wing
    d = smin(d, ell(a, y, z, 0, 0.0, -2.25, 0.45, 0.36, 1.35), 0.32);                // tub
    d = smin(d, ell(a, y, z, 0, 0.2, -3.3, 0.6, 0.04, 0.3), 0.14);                   // tail plane
    d = smax(d, -cap(a, y, z, 1.4, 0.1, 2.3, 1.4, 0.1, 3.6, 0.42), 0.06);            // intakes
    d = smax(d, -cap(a, y, z, 1.4, 0.1, -1.2, 1.4, 0.1, -2.2, 0.46), 0.04);          // burner wells
    d = smax(d, -ell(a, y, z, 0, 0.36, -2.05, 0.3, 0.22, 0.62), 0.06);               // cockpit tub
    for (let k = 0; k < 3; k++) d = smax(d, -box(a, y, z, 1.4, 0.1, -0.3 - k * 0.3, 0.7, 0.7, 0.03, 0.02), 0.03) + 0;   // cooling grooves
    return d;
  };
  const paintFn = scheme(v, { spine: 0.11, noseZ: 9, tailZ: -3.2,
    cavity: (a, y, z) => (z > 2.35 && Math.hypot(a - 1.4, y - 0.1) < 0.41) || (z < -1.22 && z > -1.6 && Math.hypot(a - 1.4, y - 0.1) < 0.45) || (y > 0.18 && Math.hypot(a / 0.3, (z + 2.05) / 0.62) < 0.9),
    band: (a, y, z) => (Math.abs(a - 1.4) < 0.62 && z > 2.6) || (Math.abs(z + 0.75) < 0.07 && a > 0.3 && a < 0.9 && y > 0) });
  add(g, hullGeo('twinjet', f, [-2.6, -0.6, -3.7], [2.6, 1.15, 3.3], paintFn, 0.055), hullMat());
  if (!HULL_CACHE.has('tj-glass')) HULL_CACHE.set('tj-glass', polygonise((x, y, z) => Math.max(ell(x, y, z, 0, 0.3, -2.05, 0.29, 0.26, 0.6), 0.24 - y), [-0.4, 0.18, -2.75], [0.4, 0.65, -1.35], 0.03));
  add(g, HULL_CACHE.get('tj-glass'), glass()).castShadow = false;
  helmet(g, 0, 0.36, -2.15);
  mirror((sx) => {
    const X = sx * 1.4;
    add(g, loft([{ z: 2.35, w: 0.34, ht: 0.17, x: X }, { z: 2.9, w: 0.26, ht: 0.13, x: X }, { z: 3.45, w: 0.02, ht: 0.01, x: X }], { n: 16, sub: 4 }), T, 0, 0.1, 0);     // shock cone
    for (let k = 0; k < 8; k++) add(g, new THREE.BoxGeometry(0.02, 0.36, 0.3), M, X + Math.cos(k / 8 * TAU) * 0.26, 0.1 + Math.sin(k / 8 * TAU) * 0.26, 2.5, 0, 0, k / 8 * TAU);   // inlet guide vanes
    add(g, new THREE.BoxGeometry(0.4, 0.03, 1.8), lamp(0x35b8ff, 1.6), X, -0.5, 0.6).castShadow = false;
    add(g, new THREE.BoxGeometry(0.04, 0.05, 0.5), lamp(sx > 0 ? 0xff2a18 : 0x2aff5a, 3), sx * 2.5, 0.08, 0.1).castShadow = false;                                        // nav lights
    engine(g, M, 0.44, 1.0, X, 0.1, -1.6, glows, 14);
  });
  return g;
}
function amphib(v, glows) {
  const g = new THREE.Group(), M = metal(), T = metal(v.trim, 0.3);
  const f = (x, y, z) => {
    const a = Math.abs(x);
    let d = ell(a, y, z, 0, 0.0, -0.1, 0.92, 0.52, 2.7);                             // pressure hull
    d = smin(d, ell(a, y, z, 0, 0.08, 1.55, 0.62, 0.4, 1.2), 0.35);                  // head
    d = smin(d, ell(a, y, z, 1.0, -0.02, 0.45, 0.85, 0.13, 1.15), 0.35);             // wing root
    d = smin(d, ell(a, y, z, 1.75, 0.0, -0.3, 0.6, 0.07, 0.75), 0.3);                // swept tip
    d = smin(d, ell(a, y, z, 0, 0.62, -1.45, 0.07, 0.5, 0.95), 0.22);                // dorsal fin
    d = smin(d, ell(a, y, z, 0, -0.5, -0.5, 0.09, 0.26, 1.2), 0.18);                 // keel
    let pod = ell(a, y, z, 0.68, -0.04, -2.35, 0.44, 0.44, 0.85);                    // ducted propulsors
    pod = Math.max(pod, -3.05 - z);
    d = smin(d, pod, 0.22);
    d = smax(d, -cap(a, y, z, 0.68, -0.04, -2.5, 0.68, -0.04, -3.6, 0.33), 0.04);    // duct bores
    d = smax(d, -cap(a, y, z, 0.68, -0.04, -1.4, 0.68, -0.04, -1.95, 0.22), 0.05);   // pod inlets
    d = smax(d, -ell(a, y, z, 0, 0.58, 0.8, 0.4, 0.3, 0.72), 0.07);                  // canopy seat
    for (let k = 0; k < 4; k++) d = smax(d, -box(a, y, z, 0.86, 0.1, 0.5 - k * 0.22, 0.2, 0.2, 0.035, 0.02), 0.03);   // gill slits
    return d;
  };
  const paintFn = scheme(v, { spine: 0.12, noseZ: 2.45, tailZ: -2.7,
    cavity: (a, y, z) => (z < -2.5 && Math.hypot(a - 0.68, y + 0.04) < 0.32) || (z > -2.0 && z < -1.35 && Math.hypot(a - 0.68, y + 0.04) < 0.2) || (y > 0.32 && Math.hypot(a / 0.4, (z - 0.8) / 0.72) < 0.9),
    band: (a, y, z) => a > 1.55 || (a > 0.3 && a < 1.4 && Math.abs(z - 0.9 + a * 0.55) < 0.06) });
  add(g, hullGeo('amphib', f, [-2.45, -0.85, -3.15], [2.45, 1.2, 2.85], paintFn, 0.055), hullMat());
  if (!HULL_CACHE.has('am-glass')) HULL_CACHE.set('am-glass', polygonise((x, y, z) => Math.max(ell(x, y, z, 0, 0.5, 0.8, 0.39, 0.34, 0.7), 0.4 - y), [-0.5, 0.34, 0.0], [0.5, 0.95, 1.6], 0.035));
  add(g, HULL_CACHE.get('am-glass'), glass()).castShadow = false;
  add(g, new THREE.TorusGeometry(0.4, 0.03, 8, 32), M, 0, 0.42, 0.8, Math.PI / 2, 0, 0, 1, 1.78, 1);
  helmet(g, 0, 0.56, 0.7);
  mirror((sx) => {
    add(g, new THREE.BoxGeometry(0.06, 0.05, 0.5), lamp(0x35b8ff, 2.6), sx * 2.3, 0.02, -0.3).castShadow = false;
    for (let k = 0; k < 5; k++) add(g, new THREE.BoxGeometry(0.025, 0.62, 0.16), M, sx * 0.68, -0.04, -2.75, 0, 0, (k / 5) * Math.PI);    // stator vanes
    add(g, new THREE.SphereGeometry(0.1, 12, 10), lamp(0xfff0c0, 5), sx * 0.36, -0.02, 2.5).castShadow = false;
    add(g, new THREE.BoxGeometry(0.5, 0.03, 1.6), lamp(0x35b8ff, 1.5), sx * 0.5, -0.5, -0.1).castShadow = false;
    engine(g, M, 0.26, 0.5, sx * 0.68, -0.04, -2.8, glows, 0);
  });
  return g;
}

let shadowTex = null;
function blobShadow(w, len) {
  if (!shadowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); shadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.9, len * 1.5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m;
}

export function buildVehicle(vehicleId) {
  const v = vehicleById(vehicleId);
  const glows = [];
  const model = meshVehicle(v, glows) || { skimmer: bike, cruiser, twinjet, amphib }[v.cls](v, glows);
  const root = new THREE.Group(), tilt = new THREE.Group();
  tilt.add(model); root.add(tilt);
  const box = new THREE.Box3().setFromObject(model);
  const shadow = blobShadow(box.max.x - box.min.x, box.max.z - box.min.z); root.add(shadow);
  root.userData = { tilt, model, glows, shadow, cls: v.cls, vw: box.max.x - box.min.x, vl: box.max.z - box.min.z };
  return root;
}
