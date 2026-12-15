import {
  AdditiveBlending,
  BackSide,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  ClampToEdgeWrapping,
  Color,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  EquirectangularReflectionMapping,
  Euler,
  Float32BufferAttribute,
  FloatType,
  FogExp2,
  FrontSide,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  LinearFilter,
  LinearSRGBColorSpace,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  NotEqualStencilFunc,
  Object3D,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  RGBAFormat,
  RedFormat,
  RepeatWrapping,
  ReplaceStencilOp,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShaderChunk,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  TextureLoader,
  TorusGeometry,
  TubeGeometry,
  UnsignedByteType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { at, allRoutes } from "../sim/track.js";
import { ks, Ls, Iv, Dv, zv, Uv } from "./reef.js";
import { GLTFLoader } from "./gltf.js";
import wy from "../assets/cliff_d.webp?url";
import My from "../assets/cliff_n.webp?url";
import _y from "../assets/gnd_d.webp?url";
import Sy from "../assets/gnd_n.webp?url";
import Ty from "../assets/sand_d.webp?url";
import Ay from "../assets/snow_d.webp?url";
import Ey from "../assets/snow_n.webp?url";
import Ry from "../assets/csand_d.webp?url";
import Cy from "../assets/ice_d.webp?url";
import ky from "../assets/ice_n.webp?url";
import Ly from "../assets/foam_o.webp?url";
import hd from "../assets/sky_clear.hdr?url";
import ud from "../assets/sky_dusk.hdr?url";
import fd from "../assets/sky_over.hdr?url";
import Iy from "../assets/rock_face_01.glb?url";
import Dy from "../assets/coastal_cliff_01.glb?url";
import zy from "../assets/rock_lo.glb?url";
import Uy from "../assets/buoy.glb?url";
import Ny from "../assets/marker.glb?url";
import Fy from "../assets/wreck.glb?url";
import By from "../assets/arch.glb?url";
import Oy from "../assets/juniper.glb?url";
import Gy from "../assets/sage.glb?url";
import Hy from "../assets/cobbles.glb?url";
import Vy from "../assets/outcrop.glb?url";
import Wy from "../assets/c_wall.glb?url";
import qy from "../assets/c_over.glb?url";
import Xy from "../assets/c_pillar.glb?url";
import jy from "../assets/c_talus.glb?url";
import Yy from "../assets/rig.glb?url";
import Ky from "../assets/butte.glb?url";
import $y from "../assets/island.glb?url";
import Zy from "../assets/gantry.glb?url";
import Jy from "../assets/gtower.glb?url";
import Qy from "../assets/ph_boulder.glb?url";
import ew from "../assets/ph_rock_a.glb?url";
import tw from "../assets/ph_rock_b.glb?url";
import nw from "../assets/ph_cliff.glb?url";
import iw from "../assets/ph_barrier.glb?url";
import sw from "../assets/ph_barrel.glb?url";
import aw from "../assets/ph_flood.glb?url";
import rw from "../assets/tower.glb?url";
import ow from "../assets/stack.glb?url";
import lw from "../assets/coralscan.glb?url";
import cw from "../assets/ship.glb?url";
import hw from "../assets/massif.glb?url";
import uw from "../assets/red_cliff.glb?url";
import fw from "../assets/berg_scan.glb?url";
import dw from "../assets/fern.glb?url";
import pw from "../assets/glacier.glb?url";
import mw from "../assets/coral_lobed.glb?url";
import gw from "../assets/coral_lettuce.glb?url";
import bw from "../assets/coral_gard.glb?url";
import xw from "../assets/si_staghorn.glb?url";
import vw from "../assets/si_elkhorn.glb?url";
import yw from "../assets/si_table.glb?url";
import ww from "../assets/si_brain.glb?url";
import Mw from "../assets/si_pocillopora.glb?url";
import _w from "../assets/si_clam.glb?url";

const ht = (i, e, t) => ((t = Math.min(1, Math.max(0, (t - i) / (e - i)))), t * t * (3 - 2 * t));
const Kt = (i, e, t) => i + (e - i) * t;
function dd(i, e = 11) {
  i.computeBoundingBox();
  const t = i.boundingBox,
    n = t.getSize(new Vector3()),
    s = Math.max(n.x, n.y, n.z) / e,
    a = i.attributes.position,
    r = i.index,
    o = /* @__PURE__ */ new Map(),
    l = [],
    c = new Int32Array(a.count);
  for (let p = 0; p < a.count; p++) {
    const x = a.getX(p),
      v = a.getY(p),
      M = a.getZ(p),
      k = Math.floor((x - t.min.x) / s) + Math.floor((v - t.min.y) / s) * 97 + Math.floor((M - t.min.z) / s) * 9409;
    let P = o.get(k);
    (P === void 0 && ((P = l.length / 4), o.set(k, P), l.push(0, 0, 0, 0)),
      (l[P * 4] += x),
      (l[P * 4 + 1] += v),
      (l[P * 4 + 2] += M),
      l[P * 4 + 3]++,
      (c[p] = P));
  }
  const h = (r ? r.count : a.count) / 3,
    u = /* @__PURE__ */ new Set(),
    f = [];
  for (let p = 0; p < h; p++) {
    const x = c[r ? r.getX(p * 3) : p * 3],
      v = c[r ? r.getX(p * 3 + 1) : p * 3 + 1],
      M = c[r ? r.getX(p * 3 + 2) : p * 3 + 2];
    if (x === v || v === M || x === M) continue;
    const k = [x, v, M].sort((w, T) => w - T),
      P = k[0] + k[1] * 4099 + k[2] * 16801801;
    u.has(P) || (u.add(P), f.push(x, v, M));
  }
  const d = new Float32Array((l.length / 4) * 3),
    m = new Float32Array(d.length),
    b = Math.max(0.05, n.y);
  for (let p = 0; p < l.length / 4; p++) {
    const x = l[p * 4 + 3];
    ((d[p * 3] = l[p * 4] / x), (d[p * 3 + 1] = l[p * 4 + 1] / x), (d[p * 3 + 2] = l[p * 4 + 2] / x));
    const v = 0.6 + 0.55 * Math.min(1, (d[p * 3 + 1] - t.min.y) / b);
    m[p * 3] = m[p * 3 + 1] = m[p * 3 + 2] = v;
  }
  const g = new BufferGeometry();
  return (
    g.setAttribute("position", new BufferAttribute(d, 3)),
    g.setAttribute("color", new BufferAttribute(m, 3)),
    g.setIndex(f),
    g.computeVertexNormals(),
    g.computeBoundingBox(),
    g.computeBoundingSphere(),
    g
  );
}
const le = {};
export const Ir = (i) => le[i];
export async function Sw() {
  const i = new TextureLoader(),
    e = (_, C) =>
      new Promise((E) =>
        i.load(
          _,
          (I) => {
            ((I.wrapS = I.wrapT = RepeatWrapping), (I.colorSpace = C ? SRGBColorSpace : NoColorSpace), (I.anisotropy = 8), E(I));
          },
          void 0,
          () => E(null),
        ),
      ),
    t = async (_) => (await ks([_]).catch(() => {}), n(_)),
    n = (_) =>
      new Promise((C) => {
        try {
          const E = Ls(_),
            I = window.createImageBitmap;
          window.createImageBitmap = void 0;
          try {
            new GLTFLoader().parse(
              E.buffer,
              "",
              (L) => {
                let U = null;
                (L.scene.traverse((O) => {
                  O.isMesh && !U && (U = O);
                }),
                  C(
                    U
                      ? {
                          geo: U.geometry,
                          mat: U.material,
                        }
                      : null,
                  ));
              },
              () => C(null),
            );
          } finally {
            window.createImageBitmap = I;
          }
        } catch {
          C(null);
        }
      }),
    [snowD, snowN, csandD] = await Promise.all([e(Ay, true), e(Ey, false), e(Ry, true)]);
  Object.assign(le, {
    snowD,
    snowN,
    csandD,
  });
  {
    const [iceD, iceN, foamO] = await Promise.all([e(Cy, true), e(ky, false), e(Ly, false)]);
    Object.assign(le, {
      iceD,
      iceN,
      foamO,
    });
  }
  const [cliffD, cliffN, gndD, gndN, mossD, f, d, m] = await Promise.all([
    e(wy, true),
    e(My, false),
    e(_y, true),
    e(Sy, false),
    e(Ty, true),
    t(Iy),
    t(Dy),
    t(zy),
  ]);
  if (m) {
    const _ = m.geo;
    _.computeBoundingBox();
    const C = _.boundingBox.getCenter(new Vector3());
    _.translate(-C.x, -C.y, -C.z);
    const E = _.clone();
    (E.rotateY(Math.PI), E.rotateX(0.5), E.scale(0.92, 0.85, 1.05));
    const I = mergeGeometries([_, E]);
    I.computeBoundingBox();
    let L = I.boundingBox.getSize(new Vector3());
    (L.x < L.y && L.x <= L.z ? I.rotateZ(Math.PI / 2) : L.z < L.y && L.z < L.x && I.rotateX(Math.PI / 2),
      I.computeBoundingBox(),
      (L = I.boundingBox.getSize(new Vector3())));
    const U = 0.6 * Math.max(L.x, L.z);
    (L.y < U && I.scale(1, U / L.y, 1), I.computeVertexNormals(), I.computeBoundingBox(), (le.lo = I));
  }
  cliffD &&
    cliffN &&
    gndD &&
    gndN &&
    mossD &&
    Object.assign(le, {
      cliffD,
      cliffN,
      gndD,
      gndN,
      mossD,
    });
  for (const [_, C] of [
    ["face", f],
    ["cliff", d],
  ])
    C &&
      (C.geo.computeBoundingBox(),
      _ === "face" && C.geo.computeVertexNormals(),
      (C.mat.side = FrontSide),
      (C.mat.envMapIntensity = 1.3),
      (C.mat.aoMap = null),
      (C.mat.metalnessMap = null),
      (C.mat.metalness = 0),
      _ === "face" ? C.mat.color.setRGB(3.7, 2.5, 1.6) : C.mat.color.setRGB(8, 6.2, 4.4),
      C.mat.map && (C.mat.map.anisotropy = 8),
      (le[_] = C));
  await ks([hd, ud, fd]).catch(() => {});
  try {
    le.sky = {};
    for (const [_, C] of [
      ["clear", hd],
      ["dusk", ud],
      ["over", fd],
    ]) {
      const E = Ls(C),
        I = new RGBELoader().setDataType(FloatType).parse(E.buffer);
      for (let U = 0; U < I.data.length; U++) I.data[U] > 24 && (I.data[U] = 24);
      const L = new DataTexture(I.data, I.width, I.height, RGBAFormat, FloatType);
      ((L.mapping = EquirectangularReflectionMapping),
        (L.colorSpace = LinearSRGBColorSpace),
        (L.minFilter = L.magFilter = LinearFilter),
        (L.flipY = true),
        (L.needsUpdate = true),
        (le.sky[_] = L));
    }
  } catch {
    le.sky = null;
  }
  const b = async (_) => (await ks([_]).catch(() => {}), g(_)),
    g = (_) =>
      new Promise((C) => {
        try {
          const E = Ls(_),
            I = window.createImageBitmap;
          window.createImageBitmap = void 0;
          try {
            new GLTFLoader().parse(
              E.buffer,
              "",
              (L) => {
                const U = [];
                (L.scene.updateMatrixWorld(true),
                  L.scene.traverse((O) => {
                    if (O.isMesh) {
                      const geo = O.geometry.clone();
                      (geo.applyMatrix4(O.matrixWorld),
                        geo.computeBoundingBox(),
                        U.push({
                          geo,
                          mat: O.material,
                        }));
                    }
                  }),
                  C(U.length ? U : null));
              },
              () => C(null),
            );
          } finally {
            window.createImageBitmap = I;
          }
        } catch {
          C(null);
        }
      }),
    [p, x, v, M] = await Promise.all([b(Uy), b(Ny), b(Fy), b(dw)]);
  if (M) {
    for (const _ of M) {
      const C = _.geo.boundingBox.getCenter(new Vector3());
      (_.geo.translate(-C.x, -_.geo.boundingBox.min.y, -C.z),
        _.geo.computeBoundingBox(),
        (_.mat.side = DoubleSide),
        (_.mat.alphaTest = 0.45),
        (_.mat.transparent = false),
        (_.mat.metalnessMap = null),
        (_.mat.metalness = 0),
        (_.mat.aoMap = null),
        (_.mat.roughnessMap = null),
        (_.mat.roughness = 0.85),
        _.mat.color.setRGB(3.2, 2.9, 1.7),
        (_.mat.emissive = new Color(0.03, 0.035, 0.01)));
    }
    le.fern = M.sort((_, C) => _.geo.attributes.position.count - C.geo.attributes.position.count);
  }
  (p && (le.buoy = p[0]), x && (le.marker = x[0]), v && (le.wreck = v));
  for (const [_, C] of [
    ["juniper", Oy],
    ["sage", Gy],
    ["cobbles", Hy],
    ["outcrop", Vy],
    ["c_wall", Wy],
    ["c_over", qy],
    ["c_pillar", Xy],
    ["c_talus", jy],
    ["rig", Yy],
    ["butte", Ky],
    ["island", $y],
    ["gantry", Zy],
    ["gtower", Jy],
    ["ph_boulder", Qy],
    ["ph_rock_a", ew],
    ["ph_rock_b", tw],
    ["ph_cliff", nw],
    ["ph_barrier", iw],
    ["ph_barrel", sw],
    ["ph_flood", aw],
    ["tower", rw],
    ["stack", ow],
    ["coralscan", lw],
    ["ship", cw],
    ["massif", hw],
  ]) {
    const E = await b(C);
    E &&
      (E.forEach((I) => {
        (I.geo.computeBoundingBox(), I.geo.attributes.normal || I.geo.computeVertexNormals());
      }),
      (le[_] = E));
  }
  {
    const _ = await b(By);
    _ && (le.arch = _);
    const C = await b(uw);
    C && (le.redCliff = C);
    const E = await b(fw);
    E && (le.bergScan = E);
  }
  const k = async (_) => {
      const parts = await b(_);
      if (!parts) return null;
      const E = new Box3();
      for (const O of parts) E.union(O.geo.boundingBox);
      const I = E.getCenter(new Vector3()),
        L = E.getSize(new Vector3()),
        U = 1 / Math.max(L.x, L.z);
      for (const O of parts)
        (O.geo.translate(-I.x, -E.min.y, -I.z),
          O.geo.scale(U, U, U),
          O.geo.computeBoundingBox(),
          O.geo.computeBoundingSphere(),
          (O.mat.metalness = 0),
          (O.mat.metalnessMap = null),
          (O.mat.roughnessMap = null),
          (O.mat.roughness = 0.85),
          (O.mat.aoMap = null),
          (O.mat.side = DoubleSide),
          O.mat.map && (O.mat.map.anisotropy = 4));
      return {
        parts,
        h: L.y * U,
      };
    },
    [P, w, T, S, ...y] = await Promise.all([pw, mw, gw, bw, xw, vw, yw, ww, Mw, _w].map(k));
  (P && (le.glacier = P),
    (le.reefScans = [w, T].filter(Boolean)),
    (le.siGeos = y.filter(Boolean).map((_) => {
      let C =
        _.parts.length > 1
          ? mergeGeometries(
              _.parts.map((L) => {
                const U = L.geo.clone();
                for (const O of Object.keys(U.attributes)) O !== "position" && O !== "normal" && U.deleteAttribute(O);
                return U;
              }),
            )
          : _.parts[0].geo;
      for (const L of Object.keys(C.attributes)) L !== "position" && L !== "normal" && C.deleteAttribute(L);
      const E = C.attributes.position,
        I = new Float32Array(E.count * 3);
      for (let L = 0; L < E.count; L++) {
        const U = 0.6 + 0.55 * Math.min(1, E.getY(L) / Math.max(0.05, _.h));
        I[L * 3] = I[L * 3 + 1] = I[L * 3 + 2] = U;
      }
      return (C.setAttribute("color", new BufferAttribute(I, 3)), C);
    })),
    (le.siMid = le.siGeos.map((_) => dd(_, 16))),
    (le.siLow = le.siGeos.map((_) => dd(_, 12))),
    le.lo && (le.loLow = le.lo),
    await new Promise((_) => setTimeout(_, 120)));
}
export function hash(x, y) {
  let t = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  return ((t = Math.imul(t ^ (t >>> 13), 1274126177)), ((t ^ (t >>> 16)) >>> 0) / 4294967296);
}
export function vnoise(x, y) {
  const t = Math.floor(x),
    n = Math.floor(y),
    s = x - t,
    a = y - n,
    r = s * s * (3 - 2 * s),
    o = a * a * (3 - 2 * a);
  return Kt(Kt(hash(t, n), hash(t + 1, n), r), Kt(hash(t, n + 1), hash(t + 1, n + 1), r), o);
}
function fbm(x, y, o = 4) {
  let n = 0,
    s = 0.5,
    a = 1;
  for (let r = 0; r < o; r++) ((n += s * vnoise(x * a, y * a)), (a *= 2.03), (s *= 0.5));
  return n;
}
export const bedOf = (y) => (y >= 2.5 ? y : y >= 0.8 ? Kt(-6, 2.5, (y - 0.8) / 1.7) : Math.min(y, -6));
let ea = null;
function Q4() {
  if (ea || !le.csandD || !le.csandD.image || typeof document > "u") return ea || le.csandD;
  const i = le.csandD.image,
    e = document.createElement("canvas");
  ((e.width = i.width), (e.height = i.height));
  const t = e.getContext("2d");
  t.drawImage(i, 0, 0);
  const n = t.getImageData(0, 0, e.width, e.height),
    s = n.data;
  for (let a = 0; a < s.length; a += 4)
    ((s[a] = Math.min(255, 40 + s[a] * 1.52)), (s[a + 1] = Math.min(255, 32 + s[a + 1] * 1.42)), (s[a + 2] = Math.min(255, 18 + s[a + 2] * 1.22)));
  return (
    t.putImageData(n, 0, 0),
    (ea = new CanvasTexture(e)),
    (ea.wrapS = ea.wrapT = RepeatWrapping),
    (ea.colorSpace = SRGBColorSpace),
    (ea.anisotropy = 8),
    ea
  );
}
let cn = "island";
let bn = "island";
const Z1 = {};
export function terrainData() {
  if (Z1[cn]) return Z1[cn];
  const i = bn === "ice",
    e = [];
  for (const p of allRoutes(cn)) for (let x = 0; x < p.n; x += 4) e.push(p.X[x], p.Z[x], bedOf(p.Y[x]), p.W[x]);
  const t = 512,
    SIZE = 3e3,
    half = SIZE / 2,
    step = SIZE / (t - 1),
    r = new Float32Array(t * t),
    o = new Float32Array(t * t),
    l = e.length / 4,
    c = 20,
    h = SIZE / c,
    u = Array.from(
      {
        length: c * c,
      },
      () => [],
    );
  for (let p = 0; p < l; p++) {
    const x = Math.min(c - 1, Math.max(0, Math.floor((e[p * 4] + half) / h))),
      v = Math.min(c - 1, Math.max(0, Math.floor((e[p * 4 + 1] + half) / h)));
    u[v * c + x].push(p);
  }
  let f = 0,
    d = 0;
  const m = new Uint8Array(t * t),
    sample = (p, x) => {
      d = 0;
      const v = Math.min(c - 1, Math.max(0, Math.floor((p + half) / h))),
        M = Math.min(c - 1, Math.max(0, Math.floor((x + half) / h)));
      let k = 0,
        P = 0,
        w = 1e9,
        T = 24;
      for (let _ = -2; _ <= 2; _++)
        for (let C = -2; C <= 2; C++) {
          const E = v + C,
            I = M + _;
          if (!(E < 0 || I < 0 || E >= c || I >= c))
            for (const L of u[I * c + E]) {
              const U = e[L * 4] - p,
                O = e[L * 4 + 1] - x,
                V = U * U + O * O,
                ae = 1 / ((V + 30) * (V + 30));
              ((k += ae), (P += ae * e[L * 4 + 2]), V < w && ((w = V), (T = e[L * 4 + 3])));
            }
        }
      w = Math.sqrt(w);
      const S = Math.hypot(p, x);
      let y;
      if (k === 0 || w > 280) {
        const _ = ht(1250, 900, S) * ht(120, 420, S);
        ((y = Kt(-38, i ? 2 + fbm(p * 3e-3, x * 3e-3) * 9 : 8 + fbm(p * 3e-3, x * 3e-3) * 46, _ * 0.6) - 4),
          k > 0 && (y = Kt(P / k, y, ht(280, 420, w))),
          (w = Math.max(w, 300)));
      } else {
        const _ = P / k,
          C = T / 2 + 11,
          E = ht(C, C + 55, w),
          I = fbm(p * 45e-4 + 7, x * 45e-4 - 3),
          L = fbm(p * 0.021, x * 0.021, 3);
        if (w < C) y = _ - 1.2;
        else if (_ > 1.5 && i)
          y = _ - 1.2 + E * ((I - 0.4) * 10 + L * 2.5) + ht(C + 4, C + 30, w) * Math.pow(Math.abs(fbm(p * 0.02 + 3, x * 0.02 + 8, 3) - 0.5) * 2, 2) * 16;
        else if (_ > 1.5 && cn === "dunes") {
          const O = 1 - Math.abs(fbm(p * 75e-4 + 2, x * 75e-4 - 5, 2) - 0.5) * 2,
            V = 1 - Math.abs(fbm(p * 0.021 - 7, x * 0.021 + 3, 2) - 0.5) * 2;
          y = _ - 1.2 + E * (O * O * 17 + V * V * 4.5 + (I - 0.4) * 9);
        } else if (_ > 1.5) {
          const O = ht(14, 30, _);
          w > C - 2 && w < C + 80 && (d = 1);
          const V =
              w +
              (fbm(p * 0.03 + 5, x * 0.03 - 9, 2) - 0.5) * 34 * ht(C, C + 9, w) +
              (Math.abs(fbm(p * 0.011 - 4, x * 0.011 + 2, 2) - 0.5) - 0.12) * 60 * ht(C, C + 14, w) +
              (fbm(p * 0.17 + 2, x * 0.17 - 6, 2) - 0.5) * 11 * ht(C + 3, C + 12, w),
            ae = ht(C, C + Kt(55, 26, O), V);
          y = _ - 1.2 + ae * Kt((I - 0.3) * 62, 16 + I * 62, O) + ae * L * 9;
          const ue = 8.5,
            _e = (y - _) / ue + (L - 0.5) * 0.9,
            Ee = (Math.round(_e) + ht(0.38, 0.5, Math.abs(_e - Math.round(_e))) * Math.sign(_e - Math.round(_e)) * 0.5) * ue + _;
          y = Kt(y, Ee, 0.86 * ht(C + 1.5, C + 9, V));
          {
            const F = Math.round(y / 2.8 + (L - 0.5) * 0.6) * 2.8;
            y = Kt(y, F, 0.8 * ht(C + 1.5, C + 9, V));
          }
          ((y = Math.max(y, _ - 1.2 + Math.min(5.5, Math.max(0, V - C - 0.5) * 0.62) * (0.55 + 0.9 * L))),
            (y +=
              O *
              ht(C + 30, C + 70, w) *
              (Math.abs(fbm(p * 0.03 + 11, x * 0.03, 3) - 0.5) * 34 + Math.max(0, fbm(p * 8e-3 - 3, x * 8e-3 + 6, 2) - 0.45) * 90)));
        } else if (((y = _ - 1.2 + E * ((I - 0.32) * 30 + L * 5)), (y = Math.min(y, -3.6 + ht(70, 190, w) * 36 * Math.max(0, I - 0.42) * 3)), _ < -2.5 && !i)) {
          const V = Math.floor(p / 52),
            ae = Math.floor(x / 52);
          let ue = 0;
          for (let Ee = -1; Ee <= 1; Ee++)
            for (let te = -1; te <= 1; te++) {
              const F = V + te,
                J = ae + Ee;
              if (hash(F + 3, J + 7) > 0.5) continue;
              const $ = (F + 0.2 + 0.6 * hash(F, J)) * 52,
                W = (J + 0.2 + 0.6 * hash(J + 31, F + 17)) * 52,
                j = 11 + 13 * hash(F + 5, J + 9),
                ee = Math.hypot(p - $, x - W);
              ue = Math.max(ue, ht(j, j * 0.3, ee) * (4 + 8 * hash(F + 11, J + 13)));
            }
          const _e = ht(0.55, 0.35, I);
          ((y = Kt(y, Math.round(y / 2.5) * 2.5 - 0.6, _e * 0.7 * E)),
            (y += Math.min(ue, Math.max(0, -y - 1.8)) * ht(C + 5, C + 18, w)),
            (y -= ht(0.6, 0.72, fbm(p * 55e-4 + 50, x * 55e-4 + 20)) * ht(C + 28, C + 60, w) * 17));
        }
        const U = ht(200, 280, w);
        if (U > 0) {
          const O = ht(1250, 900, S) * ht(120, 420, S);
          y = Kt(y, Kt(-38, i ? 2 + fbm(p * 3e-3, x * 3e-3) * 9 : 8 + fbm(p * 3e-3, x * 3e-3) * 46, O * 0.6) - 4, U * 0.6);
        }
      }
      return ((y += ht(250, 40, S) * (i ? 55 : 150) * (0.75 + 0.5 * fbm(p * 0.012, x * 0.012, 3))), (y = Kt(y, -42, ht(1180, 1480, S))), (f = w), y);
    };
  for (let p = 0; p < t; p++) {
    const x = -half + p * step;
    for (let v = 0; v < t; v++) ((r[p * t + v] = sample(-half + v * step, x)), (o[p * t + v] = f), (m[p * t + v] = d));
  }
  const depth = new Uint8Array(t * t);
  for (let p = 0; p < t * t; p++) depth[p] = Math.max(0, Math.min(255, -r[p] * 10));
  return (
    (Z1[cn] = {
      H: r,
      D: o,
      N: t,
      SIZE,
      step,
      half,
      depth,
      sample,
      Wl: m,
    }),
    Z1[cn]
  );
}
export function terrainHeight(i, z) {
  const { H: t, N: n, step, half, fine } = terrainData(),
    o = Math.min(n - 1.001, Math.max(0, (i + half) / step)),
    l = Math.min(n - 1.001, Math.max(0, (z + half) / step)),
    c = Math.floor(o),
    h = Math.floor(l),
    u = o - c,
    f = l - h;
  if (fine && fine.R[h * n + c]) {
    const d = o * fine.K,
      m = l * fine.K,
      b = Math.min(Math.floor(d), (c + 1) * fine.K - 1),
      g = Math.min(Math.floor(m), (h + 1) * fine.K - 1),
      p = d - b,
      x = m - g,
      v = fine.GN,
      M = fine.P,
      k = (P, w) => M[fine.ids.get(w * v + P) * 3 + 1];
    return Kt(Kt(k(b, g), k(b + 1, g), p), Kt(k(b, g + 1), k(b + 1, g + 1), p), x);
  }
  return Kt(Kt(t[h * n + c], t[h * n + c + 1], u), Kt(t[(h + 1) * n + c], t[(h + 1) * n + c + 1], u), f);
}
export function canvasTex(size, draw, repeat = 1) {
  const n = document.createElement("canvas");
  ((n.width = n.height = size), draw(n.getContext("2d"), size));
  const s = new CanvasTexture(n);
  return ((s.wrapS = s.wrapT = RepeatWrapping), s.repeat.set(repeat, repeat), (s.anisotropy = 8), (s.colorSpace = SRGBColorSpace), s);
}
export function grainTex() {
  return canvasTex(512, (i, e) => {
    const t = i.createImageData(e, e);
    for (let n = 0; n < e; n++)
      for (let s = 0; s < e; s++) {
        const a = fbm(s * 0.03, n * 0.03, 5) * 0.6 + fbm(s * 0.19, n * 0.19, 3) * 0.4 + (hash(s, n) - 0.5) * 0.12,
          r = 0.5 + 0.5 * Math.sin(n * 0.11 + fbm(s * 0.02, n * 8e-3, 3) * 7),
          o = Math.max(0, Math.min(255, 208 + (a - 0.5) * 120 + r * 22)),
          l = (n * e + s) * 4;
        ((t.data[l] = o), (t.data[l + 1] = o), (t.data[l + 2] = o), (t.data[l + 3] = 255));
      }
    i.putImageData(t, 0, 0);
  });
}
let Ia = null;
export function rockNormalTex() {
  if (Ia) return Ia;
  const i = 512,
    e = new Float32Array(i * i),
    t = (o, l, c) => {
      const h = (o / i) * c,
        u = (l / i) * c,
        f = Math.floor(h),
        d = Math.floor(u),
        m = h - f,
        b = u - d,
        g = m * m * (3 - 2 * m),
        p = b * b * (3 - 2 * b),
        x = (v, M) => hash((((v % c) + c) % c) + c * 17, (((M % c) + c) % c) + c * 31);
      return Kt(Kt(x(f, d), x(f + 1, d), g), Kt(x(f, d + 1), x(f + 1, d + 1), g), p);
    };
  for (let o = 0; o < i; o++)
    for (let l = 0; l < i; l++) {
      let c = 0,
        h = 1,
        u = 4;
      for (let f = 0; f < 6; f++) {
        const d = t(l, o, u);
        ((c += h * (f < 4 ? 1 - Math.abs(d * 2 - 1) : d)), (h *= 0.52), (u *= 2));
      }
      ((c += 0.5 * (1 - Math.abs(t(l, o * 3, 8) * 2 - 1))), (e[o * i + l] = c));
    }
  const n = document.createElement("canvas");
  n.width = n.height = i;
  const s = n.getContext("2d"),
    a = s.createImageData(i, i),
    r = (o, l) => e[((l + i) % i) * i + ((o + i) % i)];
  for (let o = 0; o < i; o++)
    for (let l = 0; l < i; l++) {
      const c = (r(l + 1, o) - r(l - 1, o)) * 3.2,
        h = (r(l, o + 1) - r(l, o - 1)) * 3.2,
        u = Math.hypot(c, h, 1),
        f = (o * i + l) * 4;
      ((a.data[f] = ((-c / u) * 0.5 + 0.5) * 255),
        (a.data[f + 1] = ((-h / u) * 0.5 + 0.5) * 255),
        (a.data[f + 2] = ((1 / u) * 0.5 + 0.5) * 255),
        (a.data[f + 3] = 255));
    }
  return (s.putImageData(a, 0, 0), (Ia = new CanvasTexture(n)), (Ia.wrapS = Ia.wrapT = RepeatWrapping), (Ia.anisotropy = 8), Ia);
}
export function roadTex() {
  return canvasTex(2048, (i, e) => {
    const t = e / 512;
    ((i.fillStyle = "#6a6f77"), i.fillRect(0, 0, e, e));
    for (let n = 0; n < 6e4; n++) {
      const s = 70 + Math.random() * 80;
      ((i.fillStyle = `rgba(${s},${s + 4},${s + 10},0.3)`), i.fillRect(Math.random() * e, Math.random() * e, 1 + Math.random() * 3, 2 + Math.random() * 22));
    }
    for (let n = 0; n < 900; n++)
      ((i.fillStyle = `rgba(10,11,13,${0.015 + Math.random() * 0.035})`),
        i.beginPath(),
        i.ellipse(Math.random() * e, Math.random() * e, 4 + Math.random() * 26, 10 + Math.random() * 70, 0, 0, 6.3),
        i.fill());
    ((i.strokeStyle = "rgba(16,18,22,0.95)"), (i.lineWidth = 3 * t));
    for (let n = 0; n <= e; n += 128 * t) (i.beginPath(), i.moveTo(0, n), i.lineTo(e, n), i.stroke());
    for (let n = 0; n <= e; n += 170 * t) (i.beginPath(), i.moveTo(n, 0), i.lineTo(n, e), i.stroke());
    ((i.strokeStyle = "rgba(120,128,138,0.35)"), (i.lineWidth = 1 * t));
    for (let n = 2 * t; n <= e; n += 128 * t) (i.beginPath(), i.moveTo(0, n), i.lineTo(e, n), i.stroke());
    ((i.fillStyle = "rgba(236,238,240,0.9)"),
      i.fillRect(e / 2 - 4 * t, 20 * t, 8 * t, 200 * t),
      i.fillRect(e / 2 - 4 * t, 276 * t, 8 * t, 200 * t),
      (i.fillStyle = "rgba(255,176,46,0.92)"),
      i.fillRect(6 * t, 0, 12 * t, e),
      i.fillRect(e - 18 * t, 0, 12 * t, e));
    for (let n = 0; n < 46; n++) {
      const s = 40 * t + Math.random() * (e - 80 * t),
        a = Math.random() * e,
        r = 14 + Math.random() * 30,
        o = 200 + Math.random() * 700,
        l = i.createLinearGradient(s, 0, s + r, 0);
      (l.addColorStop(0, "rgba(14,15,18,0)"),
        l.addColorStop(0.5, "rgba(14,15,18,0.16)"),
        l.addColorStop(1, "rgba(14,15,18,0)"),
        (i.fillStyle = l),
        i.fillRect(s, a, r, o));
    }
  });
}
let Rw = null;
export function panelTex() {
  return (Rw ||= canvasTex(256, (i, e) => {
    ((i.fillStyle = "#8a8d92"), i.fillRect(0, 0, e, e));
    for (let t = 0; t < 2500; t++) {
      const n = 110 + Math.random() * 60;
      ((i.fillStyle = `rgba(${n},${n},${n + 6},0.35)`), i.fillRect(Math.random() * e, Math.random() * e, 2 + Math.random() * 10, 1 + Math.random() * 2));
    }
    ((i.fillStyle = "#2c2f35"),
      i.fillRect(0, 0, 6, e),
      i.fillRect(e / 2 - 3, 0, 6, e),
      (i.fillStyle = "#c8cbd0"),
      i.fillRect(0, e * 0.06, e, e * 0.05),
      (i.fillStyle = "#e0a020"));
    for (let t = 16; t < e; t += 64)
      (i.beginPath(), i.moveTo(t, e * 0.62), i.lineTo(t + 26, e * 0.62), i.lineTo(t + 14, e * 0.9), i.lineTo(t - 12, e * 0.9), i.fill());
    ((i.fillStyle = "#1e2126"), i.fillRect(0, e * 0.94, e, e * 0.06));
  }));
}
let Vo = null;
export function roadBump() {
  return (
    Vo ||
    ((Vo = canvasTex(1024, (i, e) => {
      (i.scale(2, 2), (e = 512), (i.fillStyle = "#808080"), i.fillRect(0, 0, e, e));
      for (let t = 0; t < 9e3; t++) {
        const n = 100 + Math.random() * 60;
        ((i.fillStyle = `rgb(${n},${n},${n})`), i.fillRect(Math.random() * e, Math.random() * e, 2, 2 + Math.random() * 10));
      }
      i.fillStyle = "#202020";
      for (let t = 0; t <= e; t += 128) i.fillRect(0, t - 2, e, 4);
      for (let t = 0; t <= e; t += 170) i.fillRect(t - 2, 0, 4, e);
      i.fillStyle = "#b0b0b0";
      for (let t = 16; t < e; t += 128)
        for (let n = 14; n < e; n += 170) (i.beginPath(), i.arc(n, t, 3, 0, 6.3), i.fill(), i.beginPath(), i.arc(n + 142, t, 3, 0, 6.3), i.fill());
    })),
    (Vo.colorSpace = NoColorSpace),
    Vo)
  );
}
export function chevronTex() {
  return canvasTex(128, (e, t) => {
    (e.clearRect(0, 0, t, t), (e.strokeStyle = "#fff"), (e.lineWidth = 16), (e.lineJoin = "miter"));
    for (let n = 0; n < 3; n++) {
      const s = 26 + n * 38;
      ((e.globalAlpha = 1 - n * 0.25), e.beginPath(), e.moveTo(14, s + 28), e.lineTo(64, s - 14), e.lineTo(114, s + 28), e.stroke());
    }
  });
}
const Pw = `
float tbCaustic(vec2 p, float t){
  float c = 0.0; p *= 1.5;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    vec2 q = p * (1.0 + fi * 0.7) + vec2(t * 0.21 * (fi + 1.0), -t * 0.17);
    float a = sin(q.x + sin(q.y * 1.3 + t * 0.6) * 1.3), b = sin(q.y + sin(q.x * 1.7 - t * 0.5) * 1.3);
    c += pow(1.0 - abs(a), 6.0) + pow(1.0 - abs(b), 6.0);
  }
  return c * 0.55;
}`;
export function addCaustics(mat, uniforms, strength = 1, triplanar = false) {
  const s = bn;
  return (
    (mat.onBeforeCompile = (a) => {
      ((a.uniforms.uTime = uniforms.uTime),
        (a.uniforms.uGroundWet = uniforms.uGroundWet || {
          value: 0,
        }),
        (a.vertexShader = a.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
varying vec3 vTbWp;
varying vec3 vTbN;`,
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
#ifdef USE_INSTANCING
vTbWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
vTbN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
#else
vTbWp = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTbN = normalize(mat3(modelMatrix) * normal);
#endif`,
          )),
        (a.fragmentShader = a.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
varying vec3 vTbWp;
varying vec3 vTbN;
uniform float uTime;
uniform float uGroundWet;
${Pw}`,
          )
          .replace(
            "#include <emissivemap_fragment>",
            `#include <emissivemap_fragment>
        if (vTbWp.y > 0.6 && uGroundWet > 0.0) { float tbGw = uGroundWet * (0.5 + 0.5 * smoothstep(0.2, 0.95, normalize(vTbN).y)); diffuseColor.rgb *= 1.0 - 0.34 * tbGw; roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.42, tbGw); }            /* rain-wet ground and rock above the waterline: darker and glossier, more so on level faces */
        ${triplanar && s !== "ice" ? "if (vTbWp.y > 0.8) { float tbF2 = 1.0 - abs(normalize(vTbN).y); totalEmissiveRadiance += diffuseColor.rgb * vec3(0.20, 0.09, 0.035) * tbF2; }            /* r58: light thrown back by the sunlit floor and the far wall; shade on a rock face stays red-orange */" : ""}
        if (vTbWp.y < -0.2) {
          float tbC = tbCaustic(vTbWp.xz * 0.8, uTime * 1.6);
          totalEmissiveRadiance += vec3(0.30, 0.80, 0.74) * tbC * ${(strength * (bn === "ice" ? 0.25 : 1) * (cn === "abyss" || cn === "keels" ? 0.5 : 1)).toFixed(2)} * 0.55 * (0.18 + 0.82 * smoothstep(-0.15, 0.7, normalize(vTbN).y)) * clamp(-vTbWp.y * 0.25, 0.0, 1.0) * exp(vTbWp.y * 0.045);            /* 2026-11-19 critic r83: the light net lay at one strength over everything, vertical coral faces included; it now falls on upward faces, is a third weaker and fades faster with depth */
        }`,
          )));
      const r = triplanar && le.cliffD;
      if (r) {
        const o = s === "ice" && le.snowD;
        (Object.assign(a.uniforms, {
          tbIceD: {
            value: le.iceD || le.snowD,
          },
          tbCliffD: {
            value: o ? le.snowD : le.cliffD,
          },
          tbCliffN: {
            value: o ? le.snowN : le.cliffN,
          },
          tbGndD: {
            value: o ? le.snowD : cn === "dunes" && le.csandD ? Q4() : le.gndD,
          },
          tbGndN: {
            value: o ? le.snowN : le.gndN,
          },
          tbMossD: {
            value: le.mossD,
          },
          tbIce: {
            value: o ? 1 : 0,
          },
          tbSandD: {
            value: le.csandD || le.gndD,
          },
        }),
          (a.fragmentShader = a.fragmentShader
            .replace(
              "uniform float uTime;",
              `uniform float uTime;
uniform sampler2D tbCliffD, tbCliffN, tbGndD, tbGndN, tbMossD, tbSandD, tbIceD;
uniform float tbIce;
float tbIceBare; float tbWetK;
vec3 tbPhoto; float tbSteep;`,
            )
            .replace(
              "#include <map_fragment>",
              `
        { vec3 n0 = normalize(vTbN); vec3 w = pow(abs(n0), vec3(5.0)); w /= (w.x + w.y + w.z); tbSteep = 1.0 - w.y;
          /* 2026-11-20 frame rate (Mac M4: this block was the largest single cost, about 14 texture reads on every pixel of ground and wall).
             Each group of reads is now skipped where its share of the result is zero: the cliff photographs on level ground, the ground photographs on
             sheer faces, the sea-bed set above the waterline, and the close-up grain beyond the distance at which it fades out. The picture is unchanged. */
          float dist = length(vViewPosition), wc = w.x + w.z, under = smoothstep(0.6, -2.5, vTbWp.y);
          vec2 cX = vec2(vTbWp.z, vTbWp.y) * 0.052, cZ = vec2(vTbWp.x, vTbWp.y) * 0.052, gU = vTbWp.xz * 0.11;
          vec3 cl = vec3(0.0), fl = vec3(0.0), ms = vec3(0.0);
          if (under > 0.0) { ms = texture2D(tbMossD, gU * 0.7).rgb; if (tbIce > 0.5) ms = vec3(dot(ms, vec3(0.34))) * vec3(0.55, 0.68, 0.82); }      // under the ice the rock is bare and cold
          if (wc > 0.004) {
            cl = (texture2D(tbCliffD, cX).rgb * w.x + texture2D(tbCliffD, cZ).rgb * w.z) / max(1e-4, wc);
            vec3 clFar = (texture2D(tbCliffD, cX * 0.19 + 0.37).rgb * w.x + texture2D(tbCliffD, cZ * 0.19 + 0.37).rgb * w.z) / max(1e-4, wc);
            cl = mix(cl, clFar, 0.2 + 0.45 * smoothstep(60.0, 420.0, dist));                // a second, much larger copy hides the repeat at distance
            if (dist < 160.0) { float hf = dot(texture2D(tbCliffD, cX * 4.3).rgb * w.x + texture2D(tbCliffD, cZ * 4.3).rgb * w.z, vec3(0.34)) / max(1e-4, wc), lf = dot(cl, vec3(0.34)); cl *= mix(1.0, clamp(0.55 + 0.45 * hf / max(0.02, lf), 0.5, 1.6), smoothstep(160.0, 20.0, dist)); }      // close up, a finer copy of the same rock gives the face its grain
            cl = mix(cl, mix(cl, ms * 1.4, 0.75), under); }
          if (w.y > 0.004) {
            vec3 gd = mix(texture2D(tbGndD, gU).rgb, texture2D(tbGndD, gU * 0.13 + 0.21).rgb, 0.35 + 0.4 * smoothstep(40.0, 300.0, dist));
            if (dist < 70.0) gd *= mix(1.0, 0.6 + 0.4 * dot(texture2D(tbGndD, gU * 3.7).rgb, vec3(0.34)) / max(0.03, dot(gd, vec3(0.34))), smoothstep(70.0, 8.0, dist));
            { float pn = sin(vTbWp.x * 0.021 + sin(vTbWp.z * 0.017) * 2.0) * sin(vTbWp.z * 0.019 + sin(vTbWp.x * 0.013) * 2.0) + 0.35 * sin(vTbWp.x * 0.11 + vTbWp.z * 0.07); if (tbIce < 0.5 && pn > 0.05) gd = mix(gd, texture2D(tbSandD, gU * 0.8).rgb * 0.62, smoothstep(0.05, 0.6, pn) * 0.75); }      // drifts of blown sand lie across the cracked ground
            fl = gd;
            if (under > 0.0) {            // under water the level ground is rippled sand; reef rock shows where the bed is rough or steep
              float sw = sin(vTbWp.x * 2.3 + sin(vTbWp.z * 0.37) * 2.2 + texture2D(tbGndD, gU * 0.5).r * 3.0);
              vec3 sand = (tbIce > 0.5 ? vec3(0.42, 0.48, 0.54) : texture2D(tbSandD, gU * 1.3).rgb * 1.75) * (0.86 + 0.14 * sw) * (0.9 + 0.2 * texture2D(tbGndD, gU * 2.3).r);
              float reef = max(smoothstep(0.70, 0.80, texture2D(tbGndD, vTbWp.xz * 0.0045).r), tbSteep * 2.0);
              if (tbIce > 0.5) reef = max(reef, smoothstep(-0.1, 0.5, sin(vTbWp.x * 0.05 + sin(vTbWp.z * 0.041) * 2.0) * sin(vTbWp.z * 0.047 + sin(vTbWp.x * 0.033) * 2.0)) * 0.85);      // under the ice: silt lying between outcrops of dark rock
              fl = mix(gd, mix(sand, ms * 1.5, reef), under); } }
          tbPhoto = cl * wc + fl * w.y; }`,
            )
            .replace(
              "#include <color_fragment>",
              `
        { vec3 vc = vColor.rgb; float under = smoothstep(0.6, -2.0, vTbWp.y);
          vec3 tint = mix(vec3(dot(vc, vec3(0.34))), vc, 0.6) * 1.9;                     // the island's own colour plan, pulled back toward what the camera saw
          diffuseColor.rgb = mix(mix(tbPhoto * 1.25, tbPhoto * tint * 1.6, 0.45), tbPhoto * 1.15, under);
          if (tbIce < 0.5 && vTbWp.y > -0.1 && vTbWp.y < 1.6) {            // the swash zone: each wave runs up the sand, leaves it dark and wet, and draws back behind a line of foam
            float ph = uTime * 0.85 + sin(vTbWp.x * 0.07) * 2.0 + sin(vTbWp.z * 0.09) * 2.0, reach = 0.40 + 0.30 * sin(ph);
            float wetK = smoothstep(reach + 0.55, reach + 0.05, vTbWp.y) * (1.0 - tbSteep);
            diffuseColor.rgb *= mix(1.0, 0.58, wetK);
            float edge = smoothstep(0.09, 0.0, abs(vTbWp.y - reach)) * (0.55 + 0.45 * cos(ph)) + smoothstep(0.05, 0.0, abs(vTbWp.y - (reach - 0.16))) * 0.35;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.98, 1.0), clamp(edge, 0.0, 1.0) * 0.85 * (1.0 - tbSteep));
            tbWetK = wetK; }
          if (tbIce > 0.5) { float sg = sin(dot(vTbWp.xz, vec2(0.93, 0.36)) * 1.3 + sin(vTbWp.z * 0.19) * 2.6 + tbPhoto.r * 4.0), dr = sin(dot(vTbWp.xz, vec2(0.93, 0.36)) * 0.17 + sin(vTbWp.x * 0.05) * 3.0);
            vec3 snow = tbPhoto * vc * vec3(1.3, 1.16, 1.02) * (0.93 + 0.03 * sg + 0.05 * dr);
            // wind-scoured blue ice shows through the snow in broad patches; crevasses cut dark blue lines across the shelf; melt pools lie in the hollows
            float bn = sin(vTbWp.x * 0.017 + sin(vTbWp.z * 0.013) * 2.4) * sin(vTbWp.z * 0.021 + sin(vTbWp.x * 0.011) * 2.1) + 0.3 * sin(vTbWp.x * 0.09 + vTbWp.z * 0.06 + tbPhoto.g * 3.0);
            float bare = smoothstep(0.18, 0.5, bn) * (1.0 - tbSteep);
            vec3 ic = texture2D(tbIceD, vTbWp.xz * 0.045).rgb; ic = mix(ic, texture2D(tbIceD, vTbWp.xz * 0.011 + 0.3).rgb, 0.4);
            vec3 blue = mix(vec3(0.20, 0.50, 0.70), vec3(0.72, 0.90, 0.98), dot(ic, vec3(0.34))) * 1.05;
            float cw = vTbWp.x * 0.031 + sin(vTbWp.z * 0.023) * 2.2 + sin(vTbWp.z * 0.007) * 3.0, cv = abs(fract(cw) - 0.5);
            float crev = smoothstep(0.035, 0.008, cv) * smoothstep(0.2, 0.6, sin(vTbWp.z * 0.011 + floor(cw) * 2.7)) * (1.0 - tbSteep);
            float pool = smoothstep(0.82, 0.93, sin(vTbWp.x * 0.029 + 1.7) * sin(vTbWp.z * 0.033 + 0.4) * 0.5 + 0.5 + 0.08 * sin(vTbWp.x * 0.2 + vTbWp.z * 0.17));
            snow = mix(snow, blue, bare * 0.85); snow = mix(snow, vec3(0.10, 0.52, 0.66), pool * 0.9 * (1.0 - tbSteep)); snow = mix(snow, vec3(0.03, 0.16, 0.30), crev);
            tbIceBare = max(bare, pool);
            diffuseColor.rgb = mix(snow, tbPhoto * 1.1, under); } }`,
            )
            .replace(
              "#include <normal_fragment_maps>",
              `
        { vec3 n0 = normalize(vTbN); vec3 w = pow(abs(n0), vec3(5.0)); w /= (w.x + w.y + w.z);
          vec2 cX = vec2(vTbWp.z, vTbWp.y) * 0.052, cZ = vec2(vTbWp.x, vTbWp.y) * 0.052, gU = vTbWp.xz * 0.11;
          vec2 tX = vec2(0.0), tZ = vec2(0.0), tY = vec2(0.0);            // each face's relief is read only where that face has a share
          if (w.x > 0.004) tX = (texture2D(tbCliffN, cX).xy * 2.0 - 1.0) * 2.0 + (texture2D(tbCliffN, cX * 4.3).xy * 2.0 - 1.0) * 0.9;
          if (w.z > 0.004) tZ = (texture2D(tbCliffN, cZ).xy * 2.0 - 1.0) * 2.0 + (texture2D(tbCliffN, cZ * 4.3).xy * 2.0 - 1.0) * 0.9;
          if (w.y > 0.004) tY = (texture2D(tbGndN, gU).xy * 2.0 - 1.0) * 1.2;
          if (tbIce > 0.5 && vTbWp.y > 0.3) tY += vec2(0.93, 0.36) * cos(dot(vTbWp.xz, vec2(0.93, 0.36)) * 1.3 + sin(vTbWp.z * 0.19) * 2.6 + tbPhoto.r * 4.0) * 0.16;      // wind-cut ridges in the snow
          vec3 nX = vec3(tX + n0.zy, n0.x), nY = vec3(tY + n0.xz, n0.y), nZ = vec3(tZ + n0.xy, n0.z);
          normal = normalize(mat3(viewMatrix) * normalize(nX.zyx * w.x + nY.xzy * w.y + nZ.xyz * w.z)); }`,
            )
            .replace(
              "#include <roughnessmap_fragment>",
              `#include <roughnessmap_fragment>
 roughnessFactor = mix(0.93, 0.8, tbSteep); if (tbIce > 0.5) roughnessFactor = mix(mix(0.85, 0.28, tbSteep), 0.16, tbIceBare); roughnessFactor = mix(roughnessFactor, 0.22, tbWetK);`,
            )));
      }
      (triplanar &&
        !r &&
        ((a.uniforms.tbNormalMap = {
          value: rockNormalTex(),
        }),
        (a.fragmentShader = a.fragmentShader.replace(
          "uniform float uTime;",
          `uniform float uTime;
uniform sampler2D tbNormalMap;`,
        ))),
        triplanar &&
          !r &&
          (a.fragmentShader = a.fragmentShader
            .replace(
              "#include <normal_fragment_maps>",
              `
        { vec3 tbN0 = normalize(vTbN); vec3 tbB = pow(abs(tbN0), vec3(4.0)); tbB /= (tbB.x + tbB.y + tbB.z);
          float tbNear = smoothstep(420.0, 40.0, length(vViewPosition));
          vec2 uX = vTbWp.zy * 0.031, uY = vTbWp.xz * 0.031, uZ = vTbWp.xy * 0.031;
          vec2 tX = (texture2D(tbNormalMap, uX).xy * 2.0 - 1.0) * 1.3 + (texture2D(tbNormalMap, uX * 5.7).xy * 2.0 - 1.0) * 0.75 * tbNear;
          vec2 tY = (texture2D(tbNormalMap, uY).xy * 2.0 - 1.0) * 1.3 + (texture2D(tbNormalMap, uY * 5.7).xy * 2.0 - 1.0) * 0.75 * tbNear;
          vec2 tZ = (texture2D(tbNormalMap, uZ).xy * 2.0 - 1.0) * 1.3 + (texture2D(tbNormalMap, uZ * 5.7).xy * 2.0 - 1.0) * 0.75 * tbNear;
          // UDN blend: each projection tilts the world normal in its own plane
          vec3 nX = vec3(tX + tbN0.zy, tbN0.x), nY = vec3(tY + tbN0.xz, tbN0.y), nZ = vec3(tZ + tbN0.xy, tbN0.z);
          vec3 tbWN = normalize(nX.zyx * tbB.x + nY.xzy * tbB.y + nZ.xyz * tbB.z);
          normal = normalize(mat3(viewMatrix) * tbWN); }`,
            )
            .replace(
              "#include <map_fragment>",
              `
        vec3 tbW = pow(abs(normalize(vTbN)), vec3(4.0)); tbW /= (tbW.x + tbW.y + tbW.z);
        diffuseColor *= texture2D(map, vTbWp.zy * 0.037) * tbW.x + texture2D(map, vTbWp.xz * 0.037) * tbW.y + texture2D(map, vTbWp.xy * 0.037) * tbW.z;
        diffuseColor.rgb *= mix(1.0, 0.55 + 0.9 * (texture2D(map, vTbWp.zy * 0.31).r * tbW.x + texture2D(map, vTbWp.xz * 0.31).r * tbW.y + texture2D(map, vTbWp.xy * 0.31).r * tbW.z), smoothstep(200.0, 20.0, length(vViewPosition)));
        if (vTbWp.y > 0.8) {                                   // sandstone bedding on cliff faces: broad bands plus thin dark seams
          float tbWarp = texture2D(map, vTbWp.xz * 0.006).r * 5.0 + texture2D(map, vTbWp.xz * 0.05).r * 0.8;
          float tbBand = smoothstep(-0.25, 0.25, sin(vTbWp.y * 0.85 + tbWarp));
          float tbSeam = smoothstep(0.93, 1.0, abs(sin(vTbWp.y * 2.9 + tbWarp * 1.7)));
          float tbFace = 1.0 - tbW.y;                           // only where the ground is steep
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.70, 0.56, 0.50), vec3(1.12, 1.02, 0.92), tbBand) * (1.0 - 0.4 * tbSeam), tbFace * 0.9);
          /* r55 (reference delta): desert varnish runs down the faces in dark streaks, and the rock is orange-salmon, not umber */
          float tbStreak = texture2D(map, vec2((vTbWp.x + vTbWp.z) * 0.07, vTbWp.y * 0.006)).r * 0.6 + texture2D(map, vec2((vTbWp.x - vTbWp.z) * 0.19, vTbWp.y * 0.011)).r * 0.4;
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.58, 0.46, 0.44), smoothstep(0.42, 0.7, tbStreak) * tbFace * 0.55);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(1.16, 0.98, 0.84), tbFace);
        }`,
            )));
    }),
    mat
  );
}
function Iw(i) {
  const { H: e, D: t, N: n, SIZE, step, half } = terrainData(),
    o = new PlaneGeometry(SIZE, SIZE, n - 1, n - 1);
  o.rotateX(-Math.PI / 2);
  const l = o.attributes.position,
    c = new Float32Array(n * n * 3),
    h = new Color(),
    u = new Color(),
    f = new Color(),
    d = (M, k, P, w, T, S, y = 99) => {
      const _ = fbm(P * 0.02, w * 0.02, 3);
      if (bn === "ice") {
        if (M > 0.6) {
          if (
            (u.setRGB(0.92, 0.95, 0.99),
            f.setRGB(0.5, 0.74, 0.92),
            h.copy(u).lerp(f, Math.min(1, k * 1.3)),
            u.setRGB(0.8, 0.89, 0.97),
            h.lerp(u, _ * 0.5),
            k < 0.3)
          ) {
            const E = fbm(P * 0.085 + 7, w * 0.085 - 3, 2);
            (u.setRGB(0.62, 0.78, 0.93),
              h.lerp(u, (1 - k / 0.3) * 0.5 * ht(0.5, 0.72, E)),
              h.multiplyScalar(1 - (1 - k / 0.3) * 0.2 * ht(27, 43, y) * (y < 90 ? 1 : 0)));
          }
        } else (u.setRGB(0.4, 0.48, 0.56), f.setRGB(0.12, 0.18, 0.26), h.copy(u).lerp(f, ht(0.5, -12, M)));
      } else if (M > 0.6 && cn === "dunes")
        (u.setRGB(0.97, 0.83, 0.6), f.setRGB(0.8, 0.58, 0.36), h.copy(u).lerp(f, Math.min(1, k * 1.6)), u.setRGB(1, 0.9, 0.72), h.lerp(u, _ * 0.35));
      else if (M > 0.6) {
        const E = ht(0.25, 0.75, 0.5 + 0.5 * Math.sin(M * 0.55 + _ * 4));
        if (
          (u.setRGB(0.98, 0.6, 0.24),
          f.setRGB(0.74, 0.24, 0.08),
          h.copy(u).lerp(f, E * 0.85),
          Math.abs(Math.sin(M * 1.9 + _ * 6)) < 0.12 && h.multiplyScalar(0.72),
          u.setRGB(0.9, 0.8, 0.6),
          h.lerp(u, ht(4, 0.8, M)),
          u.setRGB(0.66, 0.27, 0.13),
          h.lerp(u, k * 0.18),
          M > 6)
        ) {
          const I = Math.sin(M * 0.105 + _ * 2.2);
          I > 0.72 && (u.setRGB(0.97, 0.84, 0.66), h.lerp(u, ht(0.72, 0.9, I) * 0.7));
        }
        if (M > 4 && k < 0.2) {
          (u.setRGB(0.93, 0.76, 0.54), h.lerp(u, (1 - k / 0.2) * 0.75));
          const I = ht(15, 21, y) * ht(40, 27, y);
          I > 0 && (u.setRGB(0.66, 0.36, 0.22), h.lerp(u, I * (0.45 + 0.4 * _)));
        }
        if (k < 0.3) {
          const I = fbm(P * 0.085 + 7, w * 0.085 - 3, 2),
            L = fbm(P * 0.31 - 11, w * 0.31 + 5, 2),
            U = 1 - k / 0.3;
          (h.multiplyScalar(1 - U * (0.3 * ht(0.42, 0.68, I) + 0.12 * (L - 0.5))),
            u.setRGB(0.98, 0.88, 0.7),
            h.lerp(u, U * 0.35 * ht(0.6, 0.36, I)),
            h.multiplyScalar(1 - U * 0.34 * ht(27, 43, y) * (y < 90 ? 1 : 0)));
        }
        (u.setRGB(0.47, 0.52, 0.3), h.lerp(u, ht(0.52, 0.7, _) * (1 - k) * ht(6, 14, M) * 0.75), u.setRGB(0.93, 0.88, 0.8), h.lerp(u, ht(90, 150, M) * 0.7));
      } else {
        (u.setRGB(0.74, 0.64, 0.4), f.setRGB(0.3, 0.34, 0.3), h.copy(u).lerp(f, ht(0.5, -7, M)), u.setRGB(0.2, 0.26, 0.3), h.lerp(u, k * 0.6));
        const E = fbm(P * 0.05 + 40, w * 0.05, 3);
        E > 0.56 && M > -26 && (u.setHSL(0.02 + 0.1 * hash(T, S), 0.75, 0.55), h.lerp(u, ht(0.56, 0.7, E) * 0.65));
      }
      return 0.82 + 0.3 * _;
    };
  for (let M = 0; M < n; M++)
    for (let k = 0; k < n; k++) {
      const P = M * n + k,
        w = e[P],
        T = -half + k * step,
        S = -half + M * step;
      l.setY(P, w);
      const y = e[M * n + Math.min(n - 1, k + 1)] - e[M * n + Math.max(0, k - 1)],
        _ = e[Math.min(n - 1, M + 1) * n + k] - e[Math.max(0, M - 1) * n + k],
        C = Math.min(1, (Math.hypot(y, _) / (2 * step)) * 1.3),
        E = d(w, C, T, S, k, M, t[P]);
      ((c[P * 3] = h.r * E), (c[P * 3 + 1] = h.g * E), (c[P * 3 + 2] = h.b * E));
    }
  (o.setAttribute("color", new BufferAttribute(c, 3)), o.computeVertexNormals());
  const m = o.attributes.uv;
  for (let M = 0; M < m.count; M++) m.setXY(M, m.getX(M) * 110, m.getY(M) * 110);
  const map = grainTex(),
    g = addCaustics(
      new MeshStandardMaterial({
        vertexColors: true,
        map,
        roughness: 0.9,
        metalness: 0,
      }),
      i,
      0.85,
      true,
    ),
    p = new Mesh(o, g);
  ((p.matrixAutoUpdate = false), (p.receiveShadow = true), (p.castShadow = true));
  const x = terrainData(),
    v = 4;
  if (!jt && bn !== "ice" && x.sample) {
    if (!x.fine) {
      const y = new Uint8Array(n * n);
      let cells = 0;
      for (let te = 0; te < n - 1; te++)
        for (let F = 0; F < n - 1; F++)
          (x.Wl[te * n + F] || x.Wl[te * n + F + 1] || x.Wl[(te + 1) * n + F] || x.Wl[(te + 1) * n + F + 1]) && ((y[te * n + F] = 1), cells++);
      const C = (te, F) => te >= 0 && F >= 0 && te < n - 1 && F < n - 1 && y[F * n + te] === 1,
        ids = /* @__PURE__ */ new Map(),
        I = [],
        L = (n - 1) * v + 1,
        U = step / v,
        O = (te, F) => {
          const J = F * L + te;
          let $ = ids.get(J);
          if ($ !== void 0) return $;
          const W = Math.floor(te / v),
            j = Math.floor(F / v),
            ee = te % v,
            K = F % v,
            se = -half + te * U,
            H = -half + F * U;
          let q;
          return (
            ee === 0 && K === 0
              ? (q = e[j * n + W])
              : ee === 0
                ? (q = C(W - 1, j) && C(W, j) ? x.sample(se, H) : Kt(e[j * n + W], e[(j + 1) * n + W], K / v))
                : K === 0
                  ? (q = C(W, j - 1) && C(W, j) ? x.sample(se, H) : Kt(e[j * n + W], e[j * n + W + 1], ee / v))
                  : (q = x.sample(se, H)),
            ($ = I.length / 3),
            I.push(se, q, H),
            ids.set(J, $),
            $
          );
        },
        fidx = [];
      for (let te = 0; te < n - 1; te++)
        for (let F = 0; F < n - 1; F++)
          if (y[te * n + F])
            for (let J = 0; J < v; J++)
              for (let $ = 0; $ < v; $++) {
                const W = O(F * v + $, te * v + J),
                  j = O(F * v + $, te * v + J + 1),
                  ee = O(F * v + $ + 1, te * v + J + 1),
                  K = O(F * v + $ + 1, te * v + J);
                fidx.push(W, j, K, j, ee, K);
              }
      const ae = (te, F) => {
          const J = ids.get(F * L + te);
          return J === void 0 ? null : I[J * 3 + 1];
        },
        ue = I.length / 3,
        fcol = new Float32Array(ue * 3),
        fuv = new Float32Array(ue * 2);
      for (const [te, F] of ids) {
        const J = te % L,
          $ = (te - J) / L,
          W = I[F * 3 + 1],
          j = I[F * 3],
          ee = I[F * 3 + 2],
          K = ae(J - 1, $),
          se = ae(J + 1, $),
          H = ae(J, $ - 1),
          q = ae(J, $ + 1),
          D = ((se ?? W) - (K ?? W)) / (se !== null && K !== null ? 2 : 1),
          ce = ((q ?? W) - (H ?? W)) / (q !== null && H !== null ? 2 : 1),
          he = Math.min(1, (Math.hypot(D, ce) / U) * 1.3),
          Z = d(W, he, j, ee, Math.floor(J / v), Math.floor($ / v), t[Math.min(n - 1, Math.round($ / v)) * n + Math.min(n - 1, Math.round(J / v))]);
        let B = 0,
          G = 0;
        for (const [A, X] of [
          [-2, 0],
          [2, 0],
          [0, -2],
          [0, 2],
          [-1, -1],
          [1, 1],
          [-1, 1],
          [1, -1],
        ]) {
          const ie = ae(J + A, $ + X);
          ie !== null && ((B += ie), G++);
        }
        const z = G ? B / G - W : 0,
          R = Math.max(0.5, Math.min(1.16, 1 - z * 0.11));
        ((fcol[F * 3] = h.r * Z * R),
          (fcol[F * 3 + 1] = h.g * Z * R),
          (fcol[F * 3 + 2] = h.b * Z * R),
          (fuv[F * 2] = ((j + half) / SIZE) * 110),
          (fuv[F * 2 + 1] = (1 - (ee + half) / SIZE) * 110));
      }
      ((x.fine = {
        R: y,
        ids,
        P: new Float32Array(I),
        GN: L,
        K: v,
        fs: U,
        fidx,
        fcol,
        fuv,
        cells,
      }),
        typeof window < "u" &&
          (window.__fine = {
            R: y,
            N: n,
            step,
            half,
            Wl: x.Wl,
            H: e,
            cells,
          }));
    }
    const M = x.fine,
      k = M.R,
      P = [];
    for (let y = 0; y < n - 1; y++)
      for (let _ = 0; _ < n - 1; _++) {
        if (k[y * n + _]) continue;
        const C = _ + n * y,
          E = _ + n * (y + 1),
          I = _ + 1 + n * (y + 1),
          L = _ + 1 + n * y;
        P.push(C, E, L, E, I, L);
      }
    o.setIndex(P);
    const w = new BufferGeometry();
    (w.setAttribute("position", new BufferAttribute(M.P, 3)),
      w.setAttribute("color", new BufferAttribute(M.fcol, 3)),
      w.setAttribute("uv", new BufferAttribute(M.fuv, 2)),
      w.setIndex(M.fidx),
      w.computeVertexNormals());
    const T = new Mesh(w, g);
    ((T.matrixAutoUpdate = false), (T.receiveShadow = true), (T.castShadow = true));
    const S = new Group();
    return (S.add(p, T), (S.matrixAutoUpdate = false), (S.userData.fineCells = M.cells), (S.userData.fineTris = M.fidx.length / 3), S);
  }
  return p;
}
const Z2 = {};
export function depthTexture() {
  if (Z2[cn]) return Z2[cn];
  const { depth, N: e } = terrainData(),
    t = (Z2[cn] = new DataTexture(depth, e, e, RedFormat, UnsignedByteType));
  return ((t.magFilter = t.minFilter = LinearFilter), (t.wrapS = t.wrapT = ClampToEdgeWrapping), (t.needsUpdate = true), t);
}
function zw(i) {
  const n = new Float32Array(65232),
    s = [];
  for (let l = 0; l <= 150; l++) {
    const c = l === 0 ? 0 : 1.5 * Math.pow(3066.6666666666665, l / 150);
    for (let h = 0; h < 144; h++) {
      const u = (h / 144) * Math.PI * 2 + ((l % 2) * Math.PI) / 144,
        f = (l * 144 + h) * 3;
      ((n[f] = Math.cos(u) * c), (n[f + 1] = 0), (n[f + 2] = Math.sin(u) * c));
    }
  }
  for (let l = 0; l < 150; l++)
    for (let c = 0; c < 144; c++) {
      const h = l * 144 + c,
        u = l * 144 + ((c + 1) % 144),
        f = (l + 1) * 144 + c,
        d = (l + 1) * 144 + ((c + 1) % 144);
      s.push(h, f, u, u, f, d);
    }
  const a = new BufferGeometry();
  (a.setAttribute("position", new BufferAttribute(n, 3)), a.setIndex(s));
  const r = new ShaderMaterial({
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
      uniforms: {
        uTime: i.uTime,
        uSun: i.uSun,
        uCam: {
          value: new Vector3(),
        },
        uUnder: {
          value: 0,
        },
        uRip: {
          value: Array.from(
            {
              length: 12,
            },
            () => new Vector4(0, 0, 0, 0),
          ),
        },
        uRipDir: {
          value: Array.from(
            {
              length: 12,
            },
            () => new Vector2(0, 1),
          ),
        },
        uChop: {
          value: 1,
        },
        uWet: {
          value: 0,
        },
        uMir: {
          value: null,
        },
        uMirVP: {
          value: new Matrix4(),
        },
        uMirK: {
          value: 0,
        },
        uSkyTex: {
          value: null,
        },
        uFoam: {
          value: le.foamO || null,
        },
        uFoamK: {
          value: le.foamO ? 1 : 0,
        },
        uSkyK: {
          value: 0,
        },
        uSkyRot: {
          value: 0,
        },
        uCold: {
          value: 0,
        },
        uDepth: {
          value: depthTexture(),
        },
        uSky: {
          value: new Color(9422058),
        },
        uDeep: {
          value: new Color(409692),
        },
        uFog: {
          value: new Color(11851498),
        },
        uFogD: {
          value: 42e-5,
        },
      },
      vertexShader: `uniform float uTime, uChop, uUnder; uniform vec3 uCam; uniform sampler2D uDepth; varying vec3 vW; varying float vAmp;
      // ocean swell: many travelling waves of shrinking length, each one dragging the next sideways so crests bunch and never line up in a grid
      vec2 wdx(vec2 p, vec2 d, float f, float ts){ float x = dot(d, p) * f + ts; float w = exp(sin(x) - 1.0); return vec2(w, -w * cos(x)); }
      float swell(vec2 p, float t, int n){ float ph = 0.0, f = 0.11, tm = 1.6, wt = 1.0, sum = 0.0, ws = 0.0;
        for (int i = 0; i < 14; i++) { if (i >= n) break; vec2 d = vec2(sin(ph), cos(ph)); vec2 r = wdx(p, d, f, t * tm); p += d * r.y * wt * 2.2; sum += r.x * wt; ws += wt; wt = mix(wt, 0.0, 0.2); f *= 1.19; tm *= 1.07; ph += 1232.399963; }
        return sum / ws; }

      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float dist = length(w.xz - uCam.xz);
        float depth = texture2D(uDepth, (w.xz + 1500.0) / 3000.0).r * 25.5;
        vAmp = (0.35 + 0.3 * uChop) * smoothstep(0.3, 5.0, depth) * (1.0 - smoothstep(250.0, 700.0, dist)) * (1.0 - uUnder);      // calm at the shore, flat far away and from below
        w.y += (swell(w.xz, uTime, 7) - 0.45) * vAmp;
        vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
      uniform sampler2D uMir; uniform mat4 uMirVP; uniform float uMirK;
      uniform float uTime, uUnder, uFogD, uChop, uWet, uSkyK, uSkyRot, uCold; uniform vec3 uSun, uCam, uSky, uDeep, uFog; uniform vec4 uRip[12]; uniform vec2 uRipDir[12]; uniform sampler2D uDepth, uSkyTex, uFoam; uniform float uFoamK; varying vec3 vW; varying float vAmp;
      // ocean swell: many travelling waves of shrinking length, each one dragging the next sideways so crests bunch and never line up in a grid
      vec2 wdx(vec2 p, vec2 d, float f, float ts){ float x = dot(d, p) * f + ts; float w = exp(sin(x) - 1.0); return vec2(w, -w * cos(x)); }
      float swell(vec2 p, float t, int n){ float ph = 0.0, f = 0.11, tm = 1.6, wt = 1.0, sum = 0.0, ws = 0.0;
        for (int i = 0; i < 14; i++) { if (i >= n) break; vec2 d = vec2(sin(ph), cos(ph)); vec2 r = wdx(p, d, f, t * tm); p += d * r.y * wt * 2.2; sum += r.x * wt; ws += wt; wt = mix(wt, 0.0, 0.2); f *= 1.19; tm *= 1.07; ph += 1232.399963; }
        return sum / ws; }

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
        // surface normal from the swell itself (finite differences), with fine wind ripple laid over it near the viewer
        float e = 0.12 + dist * 0.004, amp = 0.55 + 0.45 * uChop;
        int oct = dist < 260.0 ? 10 : 6;            // fewer wave octaves where they are smaller than a pixel
        float h0 = swell(vW.xz, uTime, oct), hx = swell(vW.xz + vec2(e, 0.0), uTime, oct), hz = swell(vW.xz + vec2(0.0, e), uTime, oct);
        vec3 N = normalize(vec3(-(hx - h0) * amp * 2.6 / e, 1.0, -(hz - h0) * amp * 2.6 / e));
        vec3 Nr = wn(vW.xz * 2.2, uTime * 1.3); N = normalize(N + vec3(Nr.x, 0.0, Nr.z) * 0.55 * uChop * (1.0 - clamp(dist / 220.0, 0.0, 1.0)));
        { vec3 Nf = wn(vW.xz * 7.3 + 11.0, uTime * 2.1), Nf2 = wn(vW.xz * 17.0 - 5.0, uTime * 2.9); N = normalize(N + (vec3(Nf.x, 0.0, Nf.z) * 0.32 + vec3(Nf2.x, 0.0, Nf2.z) * 0.2) * uChop * (1.0 - clamp(dist / 90.0, 0.0, 1.0))); }      // capillary ripple: the fine wrinkling that only shows close to the lens
        N = normalize(mix(N, vec3(0.0, 1.0, 0.0), clamp(dist / 2600.0, 0.0, 0.7)));
        // the surface answers to what moves on it: ring waves and churned foam around every machine (xy = position, z = strength, w = speed)
        float churn = 0.0, wakeF = 0.0, shade = 0.0;
        for (int i = 0; i < 12; i++) { vec4 rp = uRip[i]; if (rp.z <= 0.0) continue; vec2 dv = vW.xz - rp.xy; float dl = length(dv) + 0.001; if (dl > 110.0) continue;
          // the wake a hull leaves: two arms opening behind it at the Kelvin angle, a churned lane between them, and its shadow on the water
          { vec2 fd = uRipDir[i]; float al = -dot(dv, fd), lt = dot(dv, vec2(-fd.y, fd.x)); float len = 12.0 + rp.w * 0.22;
            if (al > 0.0 && al < len) { float fall = (1.0 - al / len) * rp.z * smoothstep(0.0, 2.5, al); fall *= fall; float wd = 0.3 + al * 0.035; float arm = exp(-pow((abs(lt) - al * 0.33) / wd, 2.0));
              float brk = smoothstep(0.25, 0.75, wnz(vec2(al * 0.9 - uTime * 4.0, lt * 2.2)) * 0.6 + wnz(vW.xz * 1.9 + uTime * 0.7) * 0.6);
              wakeF += arm * fall * (0.55 + 0.45 * brk) * 1.15 + exp(-lt * lt / (0.8 + al * 0.12)) * fall * brk * 0.55;            /* 2026-11-20 critic r86: the wake read as loose dots; the two arms are now wider, brighter and unbroken, the lane between them stays broken */
              N.xz += vec2(-fd.y, fd.x) * sign(lt) * arm * fall * 0.35; }
            shade += exp(-dot(dv + fd * 2.0, dv + fd * 2.0) * 0.09) * 0.38; }
          if (dl > 46.0) continue;
          float env = rp.z * exp(-dl * 0.11) * smoothstep(0.4, 2.5, dl);
          N.xz += (dv / dl) * sin(dl * 1.3 - uTime * 7.0 + wnz(vW.xz * 0.4) * 3.0) * env * 0.16 * smoothstep(30.0, 6.0, dl);      // a short, broken wash, not radar rings
          churn += rp.z * exp(-dl * 0.9) * 0.9; }
        // rain pocks the surface with fine fast rings
        if (uWet > 0.0) { vec2 rc = floor(vW.xz * 0.9), rf = fract(vW.xz * 0.9) - 0.5; float rh = wh(rc + floor(uTime * 2.3 + wh(rc) * 7.0)); float rt = fract(uTime * 2.3 + wh(rc) * 7.0);
          float rr = length(rf - (vec2(rh, wh(rc + 3.7 + rh)) - 0.5) * 0.5); N.xz += normalize(rf + 0.001) * sin(rr * 40.0 - rt * 14.0) * smoothstep(0.32, 0.0, abs(rr - rt * 0.4)) * (1.0 - rt) * 0.5 * uWet * step(dist, 140.0); }
        N = normalize(N);
        vec3 col; float a;
        if (uUnder < 0.5) {
          float depth = texture2D(uDepth, (vW.xz + 1500.0) / 3000.0).r * 25.5;
          float depthB = 0.0; for (int di = 0; di < 6; di++) { float da = float(di) * 1.0472; depthB += texture2D(uDepth, (vW.xz + vec2(cos(da), sin(da)) * 14.0 + 1500.0) / 3000.0).r * 25.5; } depthB = mix(depth, depthB / 6.0, smoothstep(1.0, 3.0, depth));
          float fr = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
          vec3 R = reflect(-V, N); R.y = abs(R.y);
          // reflected sky: deep blue overhead, pale at the horizon, with the sun's glow
          vec3 sky = mix(vec3(0.58, 0.78, 0.92) * 1.2, vec3(0.10, 0.30, 0.74), pow(R.y, 0.45));
          sky = mix(sky, uFog * 0.95, min(1.0, uWet * 1.3));                           // overcast sky in the reflection
          if (uSkyK > 0.0) sky = min(texture2D(uSkyTex, vec2(atan(R.z, R.x) * 0.15915494 + 0.5 + uSkyRot, asin(clamp(R.y, -1.0, 1.0)) * 0.31830989 + 0.5)).rgb * uSkyK * 0.85, vec3(mix(0.82, 0.42, uCold)));            /* r53: reflected cloud capped lower; it lay on the sea as white smears */      // the captured sky itself
          float sd = max(dot(R, uSun), 0.0) * (1.0 - min(1.0, uWet * 1.2));
          vec3 Ng = wn(vW.xz * 3.1, uTime * 1.6);                                     // fine glitter normal
          float glit = pow(max(dot(reflect(-V, normalize(N + (Ng - vec3(0.0, 1.0, 0.0)) * 0.6)), uSun), 0.0), 380.0);
          vec3 Hh = normalize(V + uSun); float nh = max(dot(normalize(N + (Ng - vec3(0.0, 1.0, 0.0)) * 0.9), Hh), 0.0);
          float facet = smoothstep(0.56, 0.86, wnz(vW.xz * 5.0 + uTime * 1.7) * 0.55 + wnz(vW.xz * 11.0 - uTime * 2.3) * 0.55);            // the sheen breaks into separate glints, never a flat white sheet
          float path = (pow(nh, 900.0) * 26.0 + pow(nh, 70.0) * (0.08 + 1.1 * facet * (1.0 - clamp(dist / 1100.0, 0.0, 1.0)))) * (1.0 - min(1.0, uWet * 1.2)) * (1.0 - 0.7 * uCold);            // the sun's path: hard glints on the facets that face it, a soft sheen around them
          vec3 spec = vec3(1.0, 0.93, 0.78) * (pow(sd, 240.0) * 5.0 + pow(sd, 22.0) * 0.08 + glit * 9.0 + path) * (1.0 - 0.55 * uCold);
          spec = mix(spec, min(spec, vec3(0.85)), uCold);            /* 2026-11-18: cold water glare no longer clips to a white sheet */
          // body colour by depth: clear turquoise shallows over sand, navy over the drop-off
          // under rain and storm the sea loses its tropical colour: slate shallows over near-black depths
          // water takes its colour from what it absorbs: pale green over sand in the first metre, then blue-green, then near-black blue
          vec3 shal = mix(vec3(0.16, 0.56, 0.50), vec3(0.17, 0.27, 0.30), uWet), mid = mix(vec3(0.03, 0.26, 0.30), vec3(0.05, 0.12, 0.15), uWet), deepC = mix(vec3(0.008, 0.07, 0.13), vec3(0.015, 0.04, 0.06), uWet);
          shal = mix(shal, vec3(0.20, 0.40, 0.46), uCold); mid = mix(mid, vec3(0.03, 0.14, 0.22), uCold); deepC = mix(deepC, vec3(0.006, 0.035, 0.08), uCold);      // polar water: steel blue over black
          vec3 body = mix(mix(shal, mid, smoothstep(0.2, 2.5, depthB)), deepC, smoothstep(2.0, 11.0, depthB)) * (0.85 + 0.5 * max(uSun.y, 0.0));
          body += vec3(0.02, 0.08, 0.07) * smoothstep(0.1, 0.3, Ng.x + Ng.z) * (1.0 - clamp(dist / 160.0, 0.0, 1.0));   // light through the crests
          float sparkle = pow(max(Ng.x + Ng.z, 0.0) * 2.9, 9.0) * (1.0 - clamp(dist / 700.0, 0.0, 1.0)) * (0.9 + 1.6 * pow(max(dot(normalize(vec3(V.x, 0.0, V.z)), -normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0), 2.0));
          // light scatters through the thin water of a crest: the green-blue glow on the sunward face of a wave
          float crest = smoothstep(0.55, 0.95, h0); float thru = pow(max(dot(V, -normalize(vec3(uSun.x, 0.15, uSun.z))), 0.0), 3.0);
          body += vec3(0.02, 0.16, 0.14) * crest * (0.2 + 1.4 * thru) * (1.0 - uWet * 0.6);
          col = mix(body, sky, fr) + spec + vec3(1.0, 0.96, 0.88) * sparkle * 3.4 * (0.2 + 2.6 * facet);            /* r53: the sparkle is carried by the small facets, as points of light and not soft pale patches */
          // the machines mirrored in the water (2026-11-18): a second, small picture of the hulls alone taken from under the surface, looked up at this point and rippled by the waves
          if (uMirK > 0.0) { vec4 mc = uMirVP * vec4(vW.x, ${at.toFixed(3)}, vW.z, 1.0); vec2 muv = mc.xy / mc.w * 0.5 + 0.5 + N.xz * 0.045;
            if (mc.w > 0.0 && muv.x > 0.0 && muv.x < 1.0 && muv.y > 0.0 && muv.y < 1.0) { vec4 mr = texture2D(uMir, muv); col = mix(col, mr.rgb * 0.75, clamp(mr.a, 0.0, 1.0) * uMirK * (0.4 + 0.6 * fr)); } }
          float cap = smoothstep(0.80, 0.97, h0 + (wnz(vW.xz * 1.7 + uTime * 0.4) - 0.5) * 0.25) * smoothstep(1.25, 2.0, uChop) * (1.0 - clamp(dist / 500.0, 0.0, 1.0));      // whitecaps when the wind is up
          // shoreline: breaking bands that roll in, plus lace over the shallows
          float nz = wnz(vW.xz * 0.35 + uTime * 0.25);
          float band = smoothstep(0.55, 1.0, sin(depth * 5.5 + uTime * 1.4 + nz * 3.0)) * smoothstep(0.9, 0.2, depth);
          { float phW = uTime * 0.85 + sin(vW.x * 0.07) * 2.0 + sin(vW.z * 0.09) * 2.0; band = band * 1.6 + smoothstep(0.30 + 0.16 * sin(phW), 0.0, depth) * (0.75 + 0.25 * nz); }      // the lip of each wave whitens as it reaches the sand
          float lace = smoothstep(0.72, 0.95, wnz(vW.xz * 1.3 + vec2(uTime * 0.3, 0.0)) * wnz(vW.xz * 2.9 - uTime * 0.2) * 2.2) * smoothstep(0.8, 0.2, depth);
          float foam = clamp(band * 0.35 + lace * 0.12 + smoothstep(0.16, 0.05, depth) * smoothstep(0.0, 0.04, depth) * (0.4 + 0.6 * nz), 0.0, 1.0);      // a thin broken line where water meets sand, nothing over a sandbar
          body *= 1.0 - min(0.6, shade);
          foam = clamp(foam + cap * 0.8 + min(1.0, wakeF) + smoothstep(0.45, 1.0, churn) * (0.55 + 0.45 * wnz(vW.xz * 2.2 - uTime * 0.6)), 0.0, 1.0);
          col = mix(col, vec3(0.02, 0.44, 0.46) * (0.75 + 0.5 * max(uSun.y, 0.0)), smoothstep(5.0, 0.4, depthB) * 0.72 * (1.0 - uWet) * (1.0 - uCold));      // over sand the sea goes turquoise, whatever the sky is doing
          if (uFoamK > 0.5) { vec2 fw = (vec2(wnz(vW.xz * 0.023), wnz(vW.xz * 0.023 + 7.3)) - 0.5) * 2.4; float fl = texture2D(uFoam, mat2(0.8, 0.6, -0.6, 0.8) * vW.xz * 0.083 + fw * 0.35 + vec2(uTime * 0.012, 0.0)).r, fl2 = texture2D(uFoam, vW.xz * 0.31 + fw - vec2(0.0, uTime * 0.017)).r;            /* critic r83: the foam photograph repeated in a visible grid; one layer is turned and both are bent by slow noise */
            foam = clamp(foam * min(1.25, (0.2 + 2.6 * fl) * (0.45 + 1.3 * fl2)) * smoothstep(0.1, 0.5, fl + fl2) + smoothstep(0.8, 1.0, foam) * 0.25, 0.0, 1.0); }      // real foam breaks into lace and streaks, never a solid sheet or a row of dots
          col = mix(col, vec3(mix(1.25, 0.9, uCold)), foam * mix(0.85, 0.6, uCold));            // 2026-11-18: wake foam on cold water was a white sheet
          // clear water: the bed shows through the shallows and when looking straight down, less so at a glancing angle
          a = mix(mix(0.86, 0.985, smoothstep(0.0, 0.5, depth)), 1.0, max(fr * smoothstep(0.0, 0.5, depth), foam));      // sand shows through only in the last half metre; over a sandbar the water reads as pale turquoise, not as bare bright sand
          col = mix(col, uFog * vec3(0.72, 0.86, 0.98), 1.0 - exp(-dist * uFogD * 0.3)); col = mix(col, uFog * vec3(0.9, 0.97, 1.04), smoothstep(900.0, 3200.0, dist) * 0.6);      // sea keeps its colour to the horizon, then melts into the air: no hard line where it meets the sky
        } else {
          // from below: Snell's window, bright overhead and dark toward the horizon
          // rippled silver ceiling, brightest overhead, fading into the fog with distance
          vec3 N2 = normalize(mix(wn(vW.xz * 2.4, uTime * 1.6), vec3(0.0, 1.0, 0.0), clamp(dist / 110.0, 0.0, 0.92)));
          float up = max(dot(-N, V), 0.0);
          float win = smoothstep(0.05, 0.9, up + (N2.x + N2.z) * 1.2);
          float rip = smoothstep(0.0, 0.3, abs(N2.x + N2.z));
          // the underside of the sea: a net of bright ripple lines, darkest toward the horizon, with the sun burning through overhead
          float net = pow(1.0 - abs(sin((N2.x * 9.0 + vW.x * 0.35) + sin(vW.z * 0.4 + uTime * 0.7))) * abs(sin((N2.z * 9.0 + vW.z * 0.33) - sin(vW.x * 0.37 - uTime * 0.6))), 5.0);
          vec3 sunU = normalize(vec3(uSun.x * 0.7, uSun.y, uSun.z * 0.7)); float sdU = max(dot(-V, sunU), 0.0);
          float snell = smoothstep(0.62, 0.78, up);            // Snell's window: the sky is only visible in a bright disc overhead; beyond it the surface mirrors the dark water
          col = mix(vec3(0.02, 0.16, 0.22), vec3(0.50, 0.90, 0.92), win * (0.5 + 0.5 * snell)) * (0.7 + 0.3 * rip) + vec3(0.35, 0.6, 0.6) * snell * 0.35 + vec3(0.75, 1.0, 0.95) * sqrt(net) * net * 0.45 * (0.25 + 0.75 * win) * (0.3 + 0.7 * snell) * (1.0 - clamp(dist / 160.0, 0.0, 1.0))
              + vec3(1.0, 0.98, 0.9) * (pow(sdU, 60.0) * 3.0 + pow(sdU, 6.0) * 0.5);
          if (uCold > 0.5) {            /* 2026-11-18 r51: the lid of sea ice was two soft noise tones and read as a blank ceiling. It is now separate plates (cells), each its own thickness, with bright leads of open water between them and the grain of the foam photograph across each plate */
            vec2 pv = vW.xz * 0.11 + (vec2(wnz(vW.xz * 0.3), wnz(vW.xz * 0.3 + 9.1)) - 0.5) * 0.5, pi = floor(pv), pf = fract(pv); float d1 = 9.0, d2 = 9.0, pid = 0.0;
            for (int yy = -1; yy <= 1; yy++) for (int xx = -1; xx <= 1; xx++) { vec2 o = vec2(float(xx), float(yy)); float hs = wh(pi + o); vec2 pt = o + vec2(hs, fract(hs * 57.3)) - pf; float dd = dot(pt, pt); if (dd < d1) { d2 = d1; d1 = dd; pid = hs; } else if (dd < d2) d2 = dd; }
            float lead = smoothstep(0.11, 0.0, sqrt(d2) - sqrt(d1));
            float grain = uFoamK > 0.5 ? texture2D(uFoam, vW.xz * 0.13).r * 0.6 + texture2D(uFoam, vW.xz * 0.47).r * 0.4 : wnz(vW.xz * 2.3);
            vec3 iceU = mix(vec3(0.06, 0.25, 0.35), vec3(0.40, 0.72, 0.82), pid * 0.75 + 0.1) * (0.55 + 1.0 * grain);
            iceU = mix(iceU, vec3(0.70, 1.0, 1.0), lead * 0.85);
            col = mix(col * 1.25, iceU, (1.0 - step(0.8, pid)) * 0.92); }
          a = 0.97;
          col = mix(col, uFog, 1.0 - exp(-dist * uFogD * mix(0.8, 0.22, uCold)));
        }
        gl_FragColor = vec4(col, a);
      }`,
    }),
    o = new Mesh(a, r);
  return ((o.position.y = at), (o.renderOrder = 5), (o.frustumCulled = false), o);
}
export function buildRoad(track, uniforms) {
  const t = track.n,
    n = new Float32Array((t + 1) * 2 * 3),
    s = new Float32Array((t + 1) * 2 * 2),
    a = new Float32Array((t + 1) * 2 * 4),
    r = [],
    o = {};
  let l = 0;
  for (let d = 0; d <= t; d++) {
    const m = (d % t) * track.ds,
      b = track.width(m) / 2,
      g = track.elev(m),
      p = g > 0 ? ht(0.9, 2.6, g) : ht(-3, -6.5, g);
    for (const x of [1, -1])
      (track.pos(m, x * b, o), n.set([o.x, o.y, o.z], l * 3), s.set([x > 0 ? 0 : 1, (d * track.ds) / 24], l * 2), a.set([1, 1, 1, p], l * 4), l++);
    if (d < t) {
      const x = d * 2;
      r.push(x, x + 1, x + 2, x + 1, x + 3, x + 2);
    }
  }
  const c = new BufferGeometry();
  (c.setAttribute("position", new BufferAttribute(n, 3)),
    c.setAttribute("uv", new BufferAttribute(s, 2)),
    c.setAttribute("color", new BufferAttribute(a, 4)),
    c.setIndex(r),
    c.computeVertexNormals());
  let u = addCaustics(
    new MeshStandardMaterial({
      map: roadTex(),
      vertexColors: true,
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.62,
      metalness: 0.08,
      envMapIntensity: 0.6,
      bumpMap: roadBump(),
      bumpScale: 1.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    uniforms,
    1.5,
  );
  if (le.gndD) {
    ((u = addCaustics(
      new MeshStandardMaterial({
        vertexColors: true,
        transparent: true,
        alphaTest: 0.02,
        roughness: 0.9,
        metalness: 0,
        envMapIntensity: 1.6,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      uniforms,
      0.6,
    )),
      (u.defines = {
        USE_UV: "",
      }));
    const d = u.onBeforeCompile,
      m = bn === "ice" && le.snowD,
      b = m && cn === "shelf";
    (m && ((u.roughness = b ? 0.86 : 0.44), (u.envMapIntensity = b ? 0.45 : 0.9)),
      (u.onBeforeCompile = (g) => {
        (d(g),
          (g.uniforms.tbRoadD = {
            value: m ? le.snowD : cn === "dunes" && le.csandD ? Q4() : le.gndD,
          }),
          (g.uniforms.tbRoadN = {
            value: m ? le.snowN : le.gndN,
          }),
          (g.uniforms.tbIce = {
            value: b ? 0.4 : m ? 1 : 0,
          }),
          (g.uniforms.tbWetK = uniforms.uGroundWet),
          (g.fragmentShader = g.fragmentShader
            .replace(
              "uniform float uTime;",
              `uniform float uTime;
uniform sampler2D tbRoadD, tbRoadN;
uniform float tbIce, tbWetK;
float tbWet;`,
            )
            .replace(
              "#include <map_fragment>",
              `
        { vec2 gU = vTbWp.xz * 0.16; vec3 ph = mix(texture2D(tbRoadD, gU).rgb, texture2D(tbRoadD, gU * 0.21 + 0.4).rgb, 0.4);
          float under = smoothstep(0.5, -2.0, vTbWp.y), across = abs(vUv.x - 0.5) * 2.0;
          float sw = sin(vTbWp.x * 2.3 + sin(vTbWp.z * 0.37) * 2.2 + texture2D(tbRoadD, vTbWp.xz * 0.055).r * 3.0);
          vec3 packed = mix(ph * vec3(1.6, 1.3, 1.02), vec3(0.80, 0.74, 0.60) * (0.9 + 0.1 * sw) * 1.15, under);
          if (tbIce > 0.2 && tbIce < 0.5) packed = mix(ph * vec3(0.80, 0.88, 0.98) * (0.93 + 0.07 * sw), vec3(0.42, 0.48, 0.54), under);
          if (tbIce > 0.5) packed = mix(ph * vec3(0.40, 0.52, 0.70), vec3(0.42, 0.48, 0.54) * (0.9 + 0.1 * sw), under);            /* r53: the ice lane is scoured blue ice, darker than the snow beside it; it was the same pale tone */
          packed *= 1.0 - 0.2 * smoothstep(0.6, 0.0, across) * (0.5 + 0.5 * texture2D(tbRoadD, vec2(vUv.x * 2.0, vUv.y * 0.35)).r);      // the racing line is scoured darker
          { float st = texture2D(tbRoadD, vec2(vUv.x * 9.0, vUv.y * 0.06)).r, rut = smoothstep(0.14, 0.0, abs(across - 0.38)) * (0.55 + 0.45 * st);
            packed *= (1.0 - 0.36 * rut * (1.0 - under)) * (1.0 + mix(0.6, 0.9, tbIce) * smoothstep(0.78, 0.93, across) * (1.0 - under)) * (1.0 - 0.32 * smoothstep(0.07, 0.0, abs(across - 0.74)) * (1.0 - under));
            /* 2026-11-20 critic r86 ("no skid marks"): scrape marks. Every 36 m of lane may carry one pair of thin dark lines a few metres long, at its own place across the lane and a little askew, where a hull has touched down. */
            { float cyv = vUv.y * 0.667, ci = floor(cyv), cf = fract(cyv), h1 = fract(sin(ci * 12.9898) * 43758.5453), h2 = fract(sin(ci * 78.233) * 24634.63), h3 = fract(sin(ci * 39.34) * 9812.7);
              float x0 = 0.18 + 0.6 * h1 + (h3 - 0.5) * 0.22 * (cf - 0.5), win = smoothstep(0.08, 0.16, cf) * smoothstep(0.5 + 0.35 * h3, 0.36 + 0.35 * h3, cf);
              float pr = min(abs(vUv.x - x0), abs(vUv.x - x0 - 0.05)), skid = smoothstep(0.011, 0.004, pr) * win * step(0.5, h2) * (0.55 + 0.45 * st);
              packed *= 1.0 - 0.45 * skid * (1.0 - under) * (1.0 - 0.5 * tbIce); } }            /* r53: a brighter thrown ridge with a dark scoured line inside it, so the lane edge reads */      // two worn ruts and a paler ridge of thrown dust at the edge
          /* 2026-11-19 (reference: the wet track in Galactic Racer): standing water in the low, worn parts of the land lane. Dark, mirror-smooth, and it carries the sky and the engine light. */
          tbWet = (1.0 - tbIce) * (1.0 - under) * smoothstep(0.0, 0.06, tbWetK) * smoothstep(mix(0.66, 0.34, tbWetK), mix(0.74, 0.48, tbWetK), (0.52 + 0.3 * sin(vTbWp.x * 0.13 + sin(vTbWp.z * 0.11) * 1.7) * sin(vTbWp.z * 0.17 + sin(vTbWp.x * 0.07) * 1.9) + 0.1 * sin(vTbWp.x * 0.61 + vTbWp.z * 0.37) * sin(vTbWp.z * 0.53 - vTbWp.x * 0.29)))            /* 2026-11-20 (owner's recording): the puddle mask was read from the cracked-ground photograph, so the cracks themselves filled with bright water and the lane showed a glowing net of cells; it is now smooth pools */ * smoothstep(0.95, 0.6, across);
          packed *= mix(1.0, 0.55, tbWet);
          diffuseColor.rgb *= packed; diffuseColor.a *= smoothstep(1.0, mix(0.8, 0.1, under), across) * mix(1.0, 0.4, under); }`,
            )
            .replace(
              "#include <roughnessmap_fragment>",
              `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.06, tbWet);`,
            )
            .replace(
              "#include <normal_fragment_maps>",
              `
        { vec2 t = (texture2D(tbRoadN, vTbWp.xz * 0.16).xy * 2.0 - 1.0) * 0.8 * (1.0 - 0.92 * tbWet); vec3 n0 = normalize(vTbN); normal = normalize(mat3(viewMatrix) * normalize(vec3(n0.x + t.x, n0.y, n0.z + t.y))); }`,
            )));
      }));
  }
  const f = new Mesh(c, u);
  return ((f.renderOrder = 1), (f.receiveShadow = true), (f.userData.road = true), f);
}
export function buildBarriers(i, e) {
  const t = new Group(),
    n = i.n,
    s = 1.25,
    a = !!(le.lo && le.face);
  for (const r of [1, -1]) {
    const o = [],
      l = [],
      c = [],
      h = [],
      u = [],
      f = [],
      d = [],
      m = {};
    for (let x = 0; x <= n; x++) {
      const v = (x % n) * i.ds,
        M = i.width(v) / 2 + 0.3,
        k = i.zone(v),
        P = i.elev(v);
      i.pos(v, r * M, m);
      const w = Math.abs(i.kappa(v)) > 8e-3 ? 1 : 0,
        T = k === "skim" ? 0 : 1;
      (o.push(m.x, m.y - 1, m.z, m.x, m.y + s, m.z), d.push(v / 5, 0, v / 5, 1));
      const S = k === "deep" ? [0.42, 0.62, 0.68] : [0.78, 0.7, 0.62];
      l.push(...S.map((E) => E * 0.7), T, ...S, T);
      const y = w ? (Math.floor(v / 6) % 2 ? [1, 0.12, 0.08] : [1, 1, 1]) : k === "land" ? [1, 0.62, 0.12] : [0.15, 0.95, 1],
        _ = k === "skim" ? Math.max(P, at) + 0.5 : a ? m.y + 0.05 : m.y + s,
        C = a && k !== "skim" ? 1.1 : 1.7;
      if ((h.push(m.x, _, m.z, m.x, _ + (k === "skim" ? 0.6 : a ? 0.16 : 0.42), m.z), u.push(...y.map((E) => E * C), ...y.map((E) => E * C)), x < n)) {
        const E = x * 2,
          I = r > 0 ? [E, E + 2, E + 1, E + 1, E + 2, E + 3] : [E, E + 1, E + 2, E + 1, E + 3, E + 2];
        (c.push(...I), f.push(...I));
      }
    }
    const b = new BufferGeometry();
    (b.setAttribute("position", new Float32BufferAttribute(o, 3)),
      b.setAttribute("color", new Float32BufferAttribute(l, 4)),
      b.setAttribute("uv", new Float32BufferAttribute(d, 2)),
      b.setIndex(c),
      b.computeVertexNormals());
    const g = new Mesh(
      b,
      new MeshStandardMaterial({
        map: panelTex(),
        vertexColors: true,
        transparent: true,
        alphaTest: 0.5,
        roughness: 0.6,
        metalness: 0.5,
        side: DoubleSide,
      }),
    );
    ((g.castShadow = g.receiveShadow = true), a || t.add(g));
    const p = new BufferGeometry();
    (p.setAttribute("position", new Float32BufferAttribute(h, 3)),
      p.setAttribute("color", new Float32BufferAttribute(u, 3)),
      p.setIndex(f),
      a ||
        t.add(
          new Mesh(
            p,
            new MeshBasicMaterial({
              vertexColors: true,
              side: DoubleSide,
              toneMapped: false,
              fog: true,
            }),
          ),
        ));
  }
  if (a) {
    let r = 4242;
    const o = () => ((r = (r * 1664525 + 1013904223) >>> 0), r / 4294967296),
      l = bn !== "ice" && le.cobbles ? le.cobbles[3].geo : le.lo;
    if (l !== le.lo && !l.userData.planned) {
      const k = l.attributes.position.count,
        P = new Float32Array(k * 3);
      for (let w = 0; w < k; w++) ((P[w * 3] = 0.6), (P[w * 3 + 1] = 0.36), (P[w * 3 + 2] = 0.25));
      (l.setAttribute("color", new Float32BufferAttribute(P, 3)), (l.userData.planned = true));
    }
    const c = [],
      h = {},
      u = l.boundingBox,
      f = u.getCenter(new Vector3()),
      d = u.getSize(new Vector3()).length() / 2;
    for (let k = 0; k < i.length; k += 4.5 + o() * 5) {
      const P = i.zone(k);
      if (P !== "skim")
        for (const w of [1, -1]) {
          if (o() < 0.18) continue;
          const T = 0.7 + o() * o() * 2.2;
          i.pos(k + o() * 3, w * (i.width(k) / 2 + 0.5 + T * 0.55 + o() * 0.8), h);
          const S = P === "land" ? Math.min(h.y, terrainHeight(h.x, h.z)) : h.y;
          c.push([h.x, S - T * 0.1, h.z, T / d]);
        }
    }
    jt && c.splice(0, c.length, ...t0(c, 0.45));
    const m =
        bn === "ice"
          ? e0(e, le.face.mat)
          : l !== le.lo
            ? addCaustics(
                new MeshStandardMaterial({
                  vertexColors: true,
                  roughness: 0.9,
                  metalness: 0,
                }),
                e,
                0.85,
                true,
              )
            : addCaustics(le.face.mat.clone(), e),
      b = new InstancedMesh(l, m, c.length),
      g = new Matrix4(),
      p = new Quaternion(),
      x = new Euler(),
      v = new Vector3(),
      M = new Vector3();
    (c.forEach((k, P) => {
      (x.set(o() * 6.28, o() * 6.28, o() * 6.28),
        p.setFromEuler(x),
        v.set(k[3] * (0.8 + o() * 0.5), k[3] * (0.6 + o() * 0.4), k[3] * (0.8 + o() * 0.5)),
        M.copy(f).multiply(v).multiplyScalar(-1).applyQuaternion(p),
        (M.x += k[0]),
        (M.y += k[1]),
        (M.z += k[2]),
        g.compose(M, p, v),
        b.setMatrixAt(P, g),
        b.setColorAt(P, new Color().setHSL(0.07, 0.2, 0.8 + o() * 0.2)));
    }),
      (b.castShadow = b.receiveShadow = true),
      t.add(b));
  }
  return t;
}
export function rockGeo(seed) {
  const e = mergeVertices(new IcosahedronGeometry(1, 3)),
    t = e.attributes.position;
  for (let n = 0; n < t.count; n++) {
    const s = t.getX(n),
      a = t.getY(n),
      r = t.getZ(n),
      o = 0.72 + 0.6 * fbm(s * 1.7 + seed, a * 1.7 + r * 1.3 + seed, 3);
    t.setXYZ(n, s * o, a * o * 0.85, r * o);
  }
  return (e.computeVertexNormals(), e);
}
export function spireGeo(seed) {
  const n = new CylinderGeometry(1, 1, 1, 18, 30),
    s = n.attributes.position,
    a = new Float32Array(s.count * 3),
    r = new Color();
  for (let o = 0; o < s.count; o++) {
    const l = s.getX(o),
      c = s.getY(o) + 0.5,
      h = s.getZ(o),
      u = Math.hypot(l, h),
      f = Math.atan2(h, l),
      d = Math.floor(c * 11 + fbm(Math.cos(f) * 1.3 + seed, Math.sin(f) * 1.3, 2) * 1.6),
      m = hash(d + seed * 7, 3),
      b = 0.42 + 0.58 * Math.pow(1 - c, 0.55),
      g = b * (0.78 + 0.3 * m) * (0.8 + 0.4 * fbm(Math.cos(f) * 2.2 + seed, Math.sin(f) * 2.2 + c * 3, 3)),
      p = u > 0.01 ? g : 0;
    (s.setXYZ(o, Math.cos(f) * p * (u > 0.01 ? 1 : 0), c - 0.5 + (u < 0.99 && c > 0.9 ? 0.02 * m : 0), Math.sin(f) * p * (u > 0.01 ? 1 : 0)),
      r
        .setRGB(0.98, 0.62, 0.3)
        .lerp(new Color(0.62, 0.22, 0.09), m)
        .multiplyScalar(m < 0.18 ? 0.6 : 1),
      (a[o * 3] = r.r),
      (a[o * 3 + 1] = r.g),
      (a[o * 3 + 2] = r.b));
  }
  return (n.setAttribute("color", new BufferAttribute(a, 3)), n.computeVertexNormals(), n);
}
function Qo(i) {
  const e = addCaustics(
    new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.34,
      metalness: 0,
      envMapIntensity: 1.1,
      emissive: new Color(0.02, 0.06, 0.09),
    }),
    i,
    1,
  );
  if (!le.cliffD) return e;
  const t = e.onBeforeCompile;
  return (
    (e.onBeforeCompile = (n) => {
      (t(n),
        (n.uniforms.bgD = {
          value: le.cliffD,
        }),
        (n.uniforms.bgN = {
          value: le.cliffN,
        }),
        (n.uniforms.bgI = {
          value: le.iceD || le.cliffD,
        }),
        (n.uniforms.bgIN = {
          value: le.iceN || le.cliffN,
        }),
        (n.fragmentShader = n.fragmentShader
          .replace(
            "uniform float uTime;",
            `uniform float uTime;
uniform sampler2D bgD, bgN, bgI, bgIN;
float bgL; float bgCrack; vec3 bgIc;`,
          )
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
        { vec3 n0 = normalize(vTbN); vec3 w = pow(abs(n0), vec3(4.0)); w /= (w.x + w.y + w.z);
          vec2 cX = vec2(vTbWp.z, vTbWp.y * 2.0) * 0.03, cZ = vec2(vTbWp.x, vTbWp.y * 2.0) * 0.03, cY = vTbWp.xz * 0.045;
          bgL = clamp(dot(texture2D(bgD, cX).rgb * w.x + texture2D(bgD, cZ).rgb * w.z + texture2D(bgD, cY).rgb * w.y, vec3(0.34)) * 5.0, 0.0, 1.0);
          bgCrack = smoothstep(0.5, 0.18, bgL);
          float band = 0.5 + 0.5 * sin(vTbWp.y * 1.3 + bgL * 7.0 + vTbWp.x * 0.05);
          float bgF = clamp(dot(texture2D(bgD, cX * 3.7).rgb * w.x + texture2D(bgD, cZ * 3.7).rgb * w.z + texture2D(bgD, cY * 3.7).rgb * w.y, vec3(0.34)) * 5.0, 0.0, 1.0);
          float below = step(vTbWp.y, 0.0);
          float bgBig = clamp(texture2D(bgD, (vTbWp.xz + vTbWp.y * 0.7) * 0.012).r * 5.0, 0.0, 1.0);            /* 2026-11-18: broad light and dark masses across the keel, so a wall of ice under water is not one flat tone */
          diffuseColor.rgb *= 0.78 * (0.84 + 0.16 * band) * mix(0.72 + 0.4 * bgL + 0.25 * bgF, 0.2 + 1.1 * bgL + 0.9 * bgF * bgF, below);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.50, 0.76), bgCrack * 0.85 * (1.0 - w.y * 0.6));
          { vec2 iX = vTbWp.zy * 0.06, iZ = vTbWp.xy * 0.06, iY = vTbWp.xz * 0.06; bgIc = texture2D(bgI, iX).rgb * w.x + texture2D(bgI, iZ).rgb * w.z + texture2D(bgI, iY).rgb * w.y;
            vec3 far = texture2D(bgI, iX * 0.23 + 0.4).rgb * w.x + texture2D(bgI, iZ * 0.23 + 0.4).rgb * w.z + texture2D(bgI, iY * 0.23 + 0.4).rgb * w.y; bgIc = mix(bgIc, far, 0.45);
            diffuseColor.rgb *= mix(vec3(1.0), bgIc * 1.9, mix(0.45, 0.9, below)); }
          diffuseColor.rgb *= mix(1.0, 0.4 + 1.15 * bgBig, below); }`,
          )
          .replace(
            "#include <normal_fragment_maps>",
            `#include <normal_fragment_maps>
        { vec3 n0 = normalize(vTbN); vec3 w = pow(abs(n0), vec3(4.0)); w /= (w.x + w.y + w.z);
          vec2 cX = vec2(vTbWp.z, vTbWp.y * 2.0) * 0.03, cZ = vec2(vTbWp.x, vTbWp.y * 2.0) * 0.03, cY = vTbWp.xz * 0.045;
          vec2 tX = (texture2D(bgN, cX).xy * 2.0 - 1.0) * 2.6 + (texture2D(bgN, cX * 3.7).xy * 2.0 - 1.0) * 1.0, tZ = (texture2D(bgN, cZ).xy * 2.0 - 1.0) * 2.6 + (texture2D(bgN, cZ * 3.7).xy * 2.0 - 1.0) * 1.0, tY = (texture2D(bgN, cY).xy * 2.0 - 1.0) * 1.4;
          vec3 nX = vec3(tX + n0.zy, n0.x), nY = vec3(tY + n0.xz, n0.y), nZ = vec3(tZ + n0.xy, n0.z);
          normal = normalize(mat3(viewMatrix) * normalize(nX.zyx * w.x + nY.xzy * w.y + nZ.xyz * w.z)); }`,
          )
          .replace(
            "#include <emissivemap_fragment>",
            `#include <emissivemap_fragment>
        if (vTbWp.y < 0.0) { float d = -vTbWp.y, side = 1.0 - abs(normalize(vTbN).y);
          float big = texture2D(bgD, vTbWp.xz * 0.011 + 0.3).r * 5.0, dap = tbCaustic(vTbWp.xz * 0.16, uTime * 0.5);
          vec3 through = vec3(0.025, 0.15, 0.22) * (0.10 + 1.5 * side + 1.7 * big * big * (0.3 + bgL)) * exp(-d * 0.045) + vec3(0.12, 0.55, 0.62) * bgCrack * 0.3 * exp(-d * 0.06);      // daylight carried down through the ice, brighter where it is thin or cracked
          float fine = clamp(dot(texture2D(bgD, vTbWp.xz * 0.11).rgb, vec3(0.34)) * 5.0, 0.0, 1.0) * clamp(dot(texture2D(bgD, vTbWp.xz * 0.37 + 0.2).rgb, vec3(0.34)) * 5.0, 0.0, 1.0);
          through *= (0.62 + 1.15 * fine) * (0.25 + 2.6 * dot(bgIc, vec3(0.34)) * dot(bgIc, vec3(0.34)));
          through *= 0.3 * (0.35 + 1.3 * clamp(texture2D(bgD, (vTbWp.xz + vTbWp.y * 0.7) * 0.012).r * 5.0, 0.0, 1.0));            /* 2026-11-18: the glow was flattening the keel to one cyan; less of it lets the strata and cracks carry the surface */            // the ice is not one colour: bubbles, dirt bands and clear lenses
          totalEmissiveRadiance += through + vec3(0.10, 0.50, 0.55) * dap * 0.11 * exp(-d * 0.05) + vec3(0.45, 0.85, 0.9) * smoothstep(2.2, 0.0, d) * 0.3;
          float v1 = texture2D(bgD, vTbWp.xz * 0.0065 + 0.11).r * 5.0, v2 = texture2D(bgD, vTbWp.zx * 0.004 + 0.57).r * 5.0;
          float vein = smoothstep(0.05, 0.0, abs(v1 - 0.45)) + 0.7 * smoothstep(0.035, 0.0, abs(v2 - 0.5));            // crevasses: daylight leaking down bright cracks in the keel
          totalEmissiveRadiance += vec3(0.45, 0.95, 1.0) * vein * 0.6 * (0.5 + 0.5 * (1.0 - side)) * exp(-d * 0.03) + vec3(0.10, 0.45, 0.55) * smoothstep(0.25, 0.0, abs(v1 - 0.45)) * 0.35 * exp(-d * 0.03); }`,
          )));
    }),
    e
  );
}
function e0(i, e) {
  if (le.cliffD) {
    const n = Qo(i);
    return ((n.vertexColors = false), n.color.setRGB(0.86, 0.93, 1), (n.roughness = 0.5), n);
  }
  const t = new MeshStandardMaterial({
    color: new Color(0.9, 0.95, 1),
    roughness: 0.55,
    metalness: 0,
    envMapIntensity: 1.3,
    emissive: new Color(0.02, 0.07, 0.11),
    normalMap: e ? e.normalMap : null,
  });
  return addCaustics(t, i, 0.9);
}
function Bw(i, e) {
  const t = new Group();
  let n = 777;
  const s = () => ((n = (n * 1664525 + 1013904223) >>> 0), n / 4294967296),
    a = [1, 2, 3].map((m) => {
      const b = mergeVertices(new IcosahedronGeometry(1, 5)),
        g = b.attributes.position,
        p = new Float32Array(g.count * 3),
        x = new Color(),
        v = new Color(),
        M = new Vector3();
      for (let k = 0; k < g.count; k++) {
        M.fromBufferAttribute(g, k).normalize();
        const P = fbm(M.x * 1.6 + m * 7, M.z * 1.6 + M.y * 1.3, 3),
          w = fbm(M.x * 5 + m, M.z * 5 - M.y * 4, 2),
          T = 0.72 + 0.5 * P + 0.12 * w;
        let S = M.x * T,
          y = M.y * T,
          _ = M.z * T;
        if (y > 0)
          y =
            m === 3
              ? Math.min(y * 1.1, 0.42 + 0.5 * P * P + 0.08 * w) * (0.55 + 0.45 * ht(0.75, 0.2, Math.hypot(M.x, M.z)))
              : Math.min(y * 0.55, 0.2 + 0.16 * P + 0.05 * w);
        else {
          const C = Math.min(1, -y);
          ((S *= 1 - 0.45 * C * C), (_ *= 1 - 0.45 * C * C), (y *= 1.15 * (0.7 + 0.4 * fbm(M.x * 4.5 + m * 3, M.z * 4.5 - m, 2))));
        }
        (g.setXYZ(k, S, y, _),
          y > 0.03
            ? x.setRGB(0.95, 0.97, 1)
            : y > -0.1
              ? (x.setRGB(0.95, 0.97, 1), v.setRGB(0.72, 0.9, 0.96), x.lerp(v, (0.03 - y) / 0.13))
              : (x.setRGB(0.36, 0.72, 0.88), v.setRGB(0.08, 0.3, 0.52), x.lerp(v, Math.min(1, (-y - 0.1) / 0.9))),
          (p[k * 3] = x.r),
          (p[k * 3 + 1] = x.g),
          (p[k * 3 + 2] = x.b));
      }
      return (b.setAttribute("color", new BufferAttribute(p, 3)), b.computeVertexNormals(), b);
    }),
    r = Qo(e),
    o = [[], [], []],
    l = {};
  for (let m = 0; m < i.length; m += 14) {
    const b = i.zone(m),
      g = i.width(m) / 2,
      p = i.elev(m);
    if (b !== "land") {
      for (const x of [1, -1]) {
        if (s() < 0.18) continue;
        const v = 7 + s() * s() * 34,
          M = s() * s() * 90;
        (i.pos(m + s() * 12, x * (g + 5 + v * 0.8 + M), l), o[Math.floor(s() * 3)].push([l.x, l.z, v, v * (0.7 + s() * 0.8), s() * 6.28, M + 1]));
      }
      if (b === "deep" && p < -9 && Math.floor(m / 14) % 3 === 0) {
        const x = -p - 5.5,
          v = 24 + s() * 26;
        (i.pos(m, (s() - 0.5) * g, l), o[Math.floor(s() * 3)].push([l.x, l.z, v, x / 1.2, s() * 6.28]));
      }
    }
  }
  const c = new Matrix4(),
    h = new Quaternion(),
    u = new Euler(),
    f = new Vector3(),
    d = new Vector3();
  if (
    (o.forEach((m, b) => {
      if (!m.length) return;
      const g = new InstancedMesh(a[b], r, m.length);
      (m.forEach((p, x) => {
        (u.set(0, p[4], 0), h.setFromEuler(u), f.set(p[2], p[3], p[2]), c.compose(d.set(p[0], at, p[1]), h, f), g.setMatrixAt(x, c));
      }),
        (g.castShadow = g.receiveShadow = true),
        t.add(g));
    }),
    le.glacier)
  ) {
    const m = [];
    (o.forEach((p) =>
      p.forEach((x) => {
        x[2] >= 9 && x[5] && m.push(x);
      }),
    ),
      m.sort((p, x) => p[5] - x[5]),
      (m.length = Math.min(m.length, jt ? 12 : 36)));
    const b = le.glacier,
      g = m.map((p) => {
        const x = p[2] * 1.9,
          v = x * (1.5 + s() * 0.9);
        return (u.set(0, p[4], 0), h.setFromEuler(u), new Matrix4().compose(new Vector3(p[0], at - 0.3 * b.h * v, p[1]), h.clone(), new Vector3(x, v, x)));
      });
    for (const p of b.parts) {
      const x = p.mat.clone();
      (x.color.setRGB(1.25, 1.3, 1.38), (x.roughness = 0.5), (x.envMapIntensity = 1));
      const v = addCaustics(x, e, 0.6),
        M = v.onBeforeCompile;
      ((v.onBeforeCompile = (P, w) => {
        (M && M(P, w),
          (P.fragmentShader = P.fragmentShader
            .replace(
              "uniform float uTime;",
              `uniform float uTime;
float gfH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gfN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(gfH(i), gfH(i+vec2(1,0)), f.x), mix(gfH(i+vec2(0,1)), gfH(i+vec2(1,1)), f.x), f.y); }`,
            )
            .replace(
              "#include <map_fragment>",
              `#include <map_fragment>
  if (vTbWp.y < 0.0) { /* r52: below the water the stretched scan was a smooth smear; broken tone and pale cracks give the keel a surface */ vec2 gp = vec2(vTbWp.x + vTbWp.z, vTbWp.y * 1.6) * 0.35; float n1 = gfN(gp) * 0.6 + gfN(gp * 3.1) * 0.3 + gfN(gp * 9.0) * 0.1; float cr = smoothstep(0.05, 0.0, abs(gfN(gp * 1.7 + 7.0) - 0.5)); diffuseColor.rgb *= 0.45 + 1.1 * n1; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.95, 1.0), cr * 0.6); }
  { float tbL = dot(diffuseColor.rgb, vec3(0.3333)); diffuseColor.rgb = mix(vec3(0.60, 0.80, 0.93), diffuseColor.rgb, smoothstep(0.03, 0.16, tbL)); float tbW = max(diffuseColor.r, diffuseColor.g) - diffuseColor.b; diffuseColor.rgb = mix(diffuseColor.rgb, tbL * vec3(0.88, 1.0, 1.1), smoothstep(-0.02, 0.06, tbW)); /* r51: green and yellow texels of the scan (lichen, dirt, bad colour) go to ice */ }`,
            )));
      }),
        (v.customProgramCacheKey = () => "glacier-fill"));
      const k = new InstancedMesh(p.geo, v, m.length);
      (g.forEach((P, w) => k.setMatrixAt(w, P)), (k.castShadow = k.receiveShadow = true), t.add(k));
    }
    {
      const p = Qo(e);
      ((p.vertexColors = false), p.color.setRGB(0.5, 0.68, 0.84));
      const x = new SphereGeometry(1, 14, 10);
      (x.scale(0.5, 0.47 * b.h, 0.3), x.translate(0, 0.44 * b.h, 0));
      const v = new InstancedMesh(x, p, m.length);
      (g.forEach((M, k) => v.setMatrixAt(k, M)), t.add(v));
    }
  } else if (le.face) {
    const m = [];
    if (
      (o.forEach((b) =>
        b.forEach((g) => {
          g[2] >= 9 && g[5] && m.push(g);
        }),
      ),
      m.sort((b, g) => b[5] - g[5]),
      (m.length = Math.min(m.length, 60)),
      m.length)
    ) {
      const b = Qo(e);
      ((b.vertexColors = false), (b.side = DoubleSide), b.color.setRGB(0.93, 0.97, 1));
      const g = le.face.geo.boundingBox,
        p = g.getCenter(new Vector3()),
        x = g.max.x - g.min.x,
        v = new InstancedMesh(le.face.geo, b, m.length * 2);
      let M = 0;
      for (const k of m)
        for (let P = 0; P < 2; P++) {
          const w = ((k[2] * (0.34 + s() * 0.1) * 2) / x) * (P ? 0.8 : 1),
            T = k[4] + P * Math.PI + (s() - 0.5) * 0.5;
          (u.set(0, T, 0),
            h.setFromEuler(u),
            d.set(-p.x * w, 0, -g.max.z * w * 0.6).applyQuaternion(h),
            c.compose(d.set(k[0] + d.x, at - 0.25 * w - g.min.y * w, k[1] + d.z), h, f.set(w, w * (0.5 + s() * 0.35), w)),
            v.setMatrixAt(M++, c));
        }
      ((v.castShadow = v.receiveShadow = true), t.add(v));
    }
  }
  {
    const m = new CylinderGeometry(1, 0.9, 0.7, 9),
      b = [];
    for (let x = 0; x < i.length; x += 9)
      if (i.zone(x) !== "land") {
        for (const v of [1, -1])
          for (let M = 0; M < 2; M++) {
            const k = 1.5 + s() * s() * 9;
            (i.pos(x + s() * 9, v * (i.width(x) / 2 + 5 + k + s() * 140), l), b.push([l.x, l.z, k]));
          }
        if (i.zone(x) === "deep" && i.elev(x) < -7)
          for (let v = 0; v < 1; v++) {
            const M = 3 + s() * s() * 8;
            (i.pos(x + s() * 9, (s() - 0.5) * (i.width(x) + 40), l), b.push([l.x, l.z, M]));
          }
      }
    const g = Qo(e);
    ((g.vertexColors = false), g.color.setRGB(0.95, 0.97, 1), (g.roughness = 0.6));
    const p = new InstancedMesh(m, g, b.length);
    (b.forEach((x, v) => {
      (u.set(0, s() * 6.28, 0),
        h.setFromEuler(u),
        f.set(x[2] * (0.7 + s() * 0.6), 1, x[2] * (0.7 + s() * 0.6)),
        c.compose(d.set(x[0], at - 0.2, x[1]), h, f),
        p.setMatrixAt(v, c));
    }),
      (p.receiveShadow = true),
      t.add(p));
  }
  return t;
}
let Wo = null;
function md() {
  if (Wo) return Wo;
  const i = document.createElement("canvas");
  i.width = i.height = 256;
  const e = i.getContext("2d");
  e.clearRect(0, 0, 256, 256);
  for (let t = 0; t < 900; t++) {
    const n = Math.random() * 6.283,
      s = 40 + Math.random() * 86,
      a = 128 + Math.cos(n) * s,
      r = 128 + Math.sin(n) * s,
      o = 1 - Math.abs(s - 78) / 50;
    ((e.fillStyle = `rgba(255,255,255,${(0.08 + 0.35 * Math.random()) * Math.max(0.15, o)})`),
      e.beginPath(),
      e.ellipse(a, r, 2 + Math.random() * 7, 1 + Math.random() * 3, n + 1.57, 0, 6.283),
      e.fill());
  }
  return ((Wo = new CanvasTexture(i)), (Wo.colorSpace = SRGBColorSpace), Wo);
}
export function buildScenery(track, uniforms) {
  const t = new Group();
  let n = 99;
  const s = () => ((n = (n * 1664525 + 1013904223) >>> 0), n / 4294967296),
    a = new Matrix4(),
    r = new Quaternion(),
    o = new Euler(),
    l = new Vector3(),
    c = new Vector3(),
    h = {},
    map = grainTex();
  ((fl.length = 0), (ra.length = 0));
  const f = [],
    d = [],
    m = [],
    b = [],
    g = [],
    p = [];
  for (let te = 0; te < track.length; te += 7) {
    const F = track.zone(te),
      J = track.width(te) / 2;
    for (const $ of [1, -1]) {
      const W = $ * (J + 5 + s() * s() * 46);
      track.pos(te, W, h);
      const j = terrainHeight(h.x, h.z),
        ee = Math.hypot(terrainHeight(h.x + 4, h.z) - terrainHeight(h.x - 4, h.z), terrainHeight(h.x, h.z + 4) - terrainHeight(h.x, h.z - 4)) / 8;
      if (F === "land") {
        if (ee > 0.3) continue;
        (s() < 0.42 && j > 1 && f.push([h.x, j, h.z, 0.8 + s() * s() * 2.6]),
          s() < 0.045 && Math.abs(W) > J + 9 && j > 1 && d.push([h.x, j, h.z, 3 + s() * 5, 12 + s() * 28]));
      } else if (j < -2.5) {
        if (F === "skim" && Math.abs(W) < J + track.dive(te) + 3.5) continue;
        const K = -j - 0.9;
        if ((s() < 0.85 && m.push([h.x, j, h.z, Math.min(K / 2.4, 1 + s() * 1.6), s()]), cn === "abyss"))
          for (let se = 0; se < 3; se++) {
            const H = (s() - 0.5) * 9,
              q = (s() - 0.5) * 9,
              D = terrainHeight(h.x + H, h.z + q);
            D < -2.5 && m.push([h.x + H, D, h.z + q, Math.min((-D - 0.9) / 2.4, 1.6 + s() * 2.6), s()]);
          }
        s() < 0.6 && b.push([h.x, j, h.z, 5 + s() * 11]);
      }
    }
    if ((F === "skim" || F === "deep") && Math.floor(te / 7) % 2 === 0)
      for (const $ of [1, -1]) {
        const W = track.dive(te);
        W > 1 && (track.pos(te, $ * (J + W + 0.4), h), p.push([h.x, at - 3.4, h.z]));
      }
  }
  const x = bn === "ice";
  x && ((d.length = 0), (m.length = 0), (b.length = 0));
  for (const te of track.hazards)
    if (te.type === "kelp")
      for (let F = 0; F < 16; F++) (track.pos(te.s + (s() - 0.5) * 16, te.d + (s() - 0.5) * te.r * 1.7, h), b.push([h.x, h.y - 1, h.z, 6 + s() * 7]));
  const v = addCaustics(
    new MeshStandardMaterial({
      color: 11043434,
      map,
      roughness: 0.95,
      flatShading: false,
    }),
    uniforms,
  );
  if (le.face) {
    let K = function () {
        return addCaustics(
          new MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.9,
            metalness: 0,
            side: DoubleSide,
          }),
          uniforms,
          0.85,
          true,
        );
      },
      se = function (H) {
        if (H.userData.planned) return H;
        const q = H.attributes.position.count,
          D = new Float32Array(q * 3);
        for (let ce = 0; ce < q; ce++) ((D[ce * 3] = 0.6), (D[ce * 3 + 1] = 0.36), (D[ce * 3 + 2] = 0.25));
        return (H.setAttribute("color", new Float32BufferAttribute(D, 3)), (H.userData.planned = true), H);
      };
    const te = le.face.geo.boundingBox,
      F = te.getCenter(new Vector3()),
      J = te.getSize(new Vector3()),
      $ = Math.max(J.x, J.y, J.z) / 2,
      W = x ? e0(uniforms, le.face.mat) : addCaustics(le.face.mat.clone(), uniforms),
      j = [];
    for (const H of f) j.push([H[0], H[1] + H[3] * 0.25, H[2], (H[3] * 1.15) / $, 1]);
    for (const H of d) {
      const q = H[3] * 3.2,
        D = q / ($ * 2),
        ce = Math.max(2, Math.min(5, Math.round((H[4] * 1.5) / (J.y * D * 0.8))));
      let he = H[1] - 1;
      for (let Z = 0; Z < ce; Z++) {
        const B = D * (1 - Z * 0.12);
        (j.push([H[0] + (s() - 0.5) * q * 0.12, he + J.y * B * 0.5, H[2] + (s() - 0.5) * q * 0.12, B, 0]), (he += J.y * B * 0.8));
      }
    }
    if (jt) {
      const H = j.filter((D) => D[4] === 0),
        q = t0(
          j.filter((D) => D[4] !== 0),
          0.35,
        );
      ((j.length = 0), j.push(...H, ...q));
    }
    if (le.lo) {
      const H = j.filter((D) => D[4] === 1),
        q = j.filter((D) => D[4] !== 1);
      if (((j.length = 0), j.push(...q), H.length)) {
        const D = !x && le.cobbles ? le.cobbles[1].geo : le.lo,
          ce = D.boundingBox,
          he = ce.getSize(new Vector3()).length() / 2,
          Z = ce.getCenter(new Vector3()),
          B = x ? new InstancedMesh(le.lo, W, H.length) : new InstancedMesh(se(D), K(), H.length);
        (H.forEach((G, z) => {
          const R = ((G[3] * $) / he) * 1.25;
          (o.set((s() - 0.5) * 0.5, s() * 6.28, (s() - 0.5) * 0.5),
            r.setFromEuler(o),
            c.copy(Z).multiplyScalar(-R).applyQuaternion(r),
            a.compose(c.set(G[0] + c.x, G[1] + c.y, G[2] + c.z), r, l.set(R, R * (0.75 + s() * 0.4), R)),
            B.setMatrixAt(z, a));
        }),
          (B.castShadow = B.receiveShadow = true),
          t.add(B));
      }
    }
    const ee = new InstancedMesh(le.face.geo, W, j.length);
    if (
      (x || (ee.visible = false),
      j.forEach((H, q) => {
        (H[4] ? o.set((s() - 0.5) * 0.8, s() * 6.28, (s() - 0.5) * 0.8) : o.set((s() - 0.5) * 0.2, s() * 6.28, (s() - 0.5) * 0.2),
          r.setFromEuler(o),
          l.setScalar(H[3]),
          c
            .copy(F)
            .multiplyScalar(-H[3])
            .applyQuaternion(r)
            .add(new Vector3(H[0], H[1], H[2])),
          a.compose(c, r, l),
          ee.setMatrixAt(q, a),
          ee.setColorAt(q, new Color().setHSL(0.07, 0.2, 0.85 + s() * 0.15)));
      }),
      (ee.castShadow = ee.receiveShadow = true),
      t.add(ee),
      qo(
        t,
        f.map((H) => [H[0], H[1], H[2], H[3] * 1.7]),
      ),
      !x)
    ) {
      let H = -1;
      for (let q = track.length * 0.12; q < track.length * 0.9; q += 20) {
        let D = true;
        for (let ce = -80; ce <= 80; ce += 20) track.zone(q + ce) !== "land" && (D = false);
        if (D) {
          H = q;
          break;
        }
      }
      if (H >= 0 && le.arch) {
        const q = track.pos(H, 0),
          D = track.pos(H, 1),
          ce = D.x - q.x,
          he = D.z - q.z,
          Z = track.width(H) / 2,
          B = (2 * Z + 7) / (0.38 * 1.9),
          G = new Group();
        for (const z of le.arch) {
          const R = K();
          R.side = DoubleSide;
          const A = new Mesh(se(z.geo), R);
          ((A.castShadow = A.receiveShadow = true), G.add(A));
        }
        (G.scale.setScalar(B),
          (G.rotation.y = Math.atan2(-he, ce)),
          G.position.set(q.x, q.y - 1.2 + 0.62 * B, q.z),
          t.add(G),
          typeof window < "u" && (window.__arch = H / track.length));
      } else if (H >= 0) {
        const q = track.pos(H, 0),
          D = track.pos(H, 1),
          ce = D.x - q.x,
          he = D.z - q.z,
          Z = track.width(H) / 2,
          B = Math.atan2(ce, he),
          G = Math.max(J.x, J.z),
          z = [],
          R = (re, de, be, Ce, Me) => z.push([q.x + ce * re, de, q.z + he * re, be / G, Ce / J.y, B + Me]),
          A = J.x >= J.z ? Math.atan2(-he, ce) : B,
          X = (re, de, be, Ce, Me) => {
            (R(re, de, be, Ce, Me), R(re, de, be * 0.97, Ce * 0.97, Me + Math.PI));
          };
        for (const re of [1, -1]) {
          const de = re * (Z + 9);
          let be = q.y - 2;
          for (let Ce = 0; Ce < 4; Ce++) {
            const Me = 14 - Ce * 1,
              ke = 9;
            (X(de - re * Ce * 0.8, be + ke / 2, Me, ke, A - B + Ce * 0.5 * re), (be += ke * 0.74));
          }
        }
        const ie = Z + 9,
          Q = q.y + 25;
        for (let re = -4; re <= 4; re++) {
          const de = re / 4;
          X(de * ie * 0.95, Q + 3.5 * (1 - de * de), ie * 0.5, 9.5, A - B + (re % 2) * 0.14);
        }
        const ne = new InstancedMesh(le.face.geo, W, z.length);
        (z.forEach((re, de) => {
          (o.set(0, re[5], 0),
            r.setFromEuler(o),
            l.set(re[3], re[4], re[3]),
            c
              .copy(F)
              .multiply(l)
              .multiplyScalar(-1)
              .applyQuaternion(r)
              .add(new Vector3(re[0], re[1], re[2])),
            a.compose(c, r, l),
            ne.setMatrixAt(de, a),
            ne.setColorAt(de, new Color().setHSL(0.07, 0.2, 0.88)));
        }),
          (ne.castShadow = ne.receiveShadow = true),
          t.add(ne),
          typeof window < "u" && (window.__arch = H / track.length));
      }
    }
    {
      const H = [];
      for (let q = 0; q < track.length; q += 15) {
        const D = track.pos(q, 0);
        H.push([D.x, D.z, track.width(q) / 2]);
      }
      (le.redCliff, le.bergScan);
    }
    if (le.cliff && x) {
      const H = le.cliff.geo.boundingBox;
      H.getSize(new Vector3());
      const q = [];
      for (let D = 40; D < track.length; D += 55)
        if (!(track.zone(D) !== "land" || track.zone(D + 30) !== "land"))
          for (const ce of [1, -1]) {
            if (s() < 0.45) continue;
            const he = ce * (track.width(D) / 2 + 30 + s() * 30);
            track.pos(D, he, h);
            const Z = h.x,
              B = h.z,
              G = terrainHeight(Z, B);
            G < 2 || (track.pos(D + 8, he, h), q.push([Z, G, B, Math.atan2(h.x - Z, h.z - B) + Math.PI / 2 + (ce > 0 ? Math.PI : 0), 0.5 + s() * 0.4]));
          }
      if ((jt && q.splice(0, q.length, ...t0(q, 0.5)), q.length)) {
        const D = new InstancedMesh(le.cliff.geo, x ? e0(uniforms, le.cliff.mat) : le.cliff.mat, q.length);
        (q.forEach((ce, he) => {
          (o.set(0, ce[3], 0),
            r.setFromEuler(o),
            l.set(ce[4], ce[4] * 1.8, ce[4] * 1.4),
            a.compose(c.set(ce[0], ce[1] - 1.5 - H.min.y * ce[4], ce[2]), r, l),
            D.setMatrixAt(he, a));
        }),
          (D.castShadow = D.receiveShadow = true),
          t.add(D));
      }
    }
  } else {
    const te = new InstancedMesh(rockGeo(3), v, f.length);
    (f.forEach((J, $) => {
      (o.set(s() * 6, s() * 6, s() * 6),
        r.setFromEuler(o),
        l.set(J[3], J[3] * (0.6 + s() * 0.5), J[3]),
        a.compose(c.set(J[0], J[1] - J[3] * 0.1, J[2]), r, l),
        te.setMatrixAt($, a),
        te.setColorAt($, new Color().setHSL(0.06 + s() * 0.04, 0.3 + s() * 0.2, J[1] < 0 ? 0.5 : 0.52 + s() * 0.15)));
    }),
      (te.castShadow = te.receiveShadow = true),
      t.add(te));
    const F = addCaustics(
      new MeshStandardMaterial({
        color: 16777215,
        vertexColors: true,
        map,
        roughness: 0.95,
      }),
      uniforms,
    );
    for (const J of [11, 23]) {
      const $ = d.filter((j, ee) => ee % 2 === (J === 11 ? 0 : 1));
      if (!$.length) continue;
      const W = new InstancedMesh(spireGeo(J), F, $.length);
      ($.forEach((j, ee) => {
        (o.set((s() - 0.5) * 0.08, s() * 6, (s() - 0.5) * 0.08),
          r.setFromEuler(o),
          l.set(j[3] * 1.5, j[4] * 1.7, j[3] * 1.5),
          a.compose(c.set(j[0], j[1] + j[4] * 0.8, j[2]), r, l),
          W.setMatrixAt(ee, a),
          W.setColorAt(ee, new Color().setHSL(0.06, 0.1, 0.78 + s() * 0.2)));
      }),
        (W.castShadow = W.receiveShadow = true),
        t.add(W));
    }
  }
  const M = mergeVertices(new IcosahedronGeometry(1, 4));
  {
    const te = M.attributes.position;
    for (let F = 0; F < te.count; F++) {
      const J = te.getX(F),
        $ = te.getY(F),
        W = te.getZ(F),
        j = 0.8 + 0.28 * Math.sin(J * 7) * Math.sin($ * 7 + 1) * Math.sin(W * 7 + 2) + 0.12 * fbm(J * 3 + 5, W * 3 + $ * 2, 2);
      te.setXYZ(F, J * j, Math.max(-0.15, $) * j * 0.9, W * j);
    }
    M.computeVertexNormals();
  }
  if (
    (addCaustics(
      new MeshStandardMaterial({
        roughness: 0.85,
        map,
        emissive: 3151884,
        side: DoubleSide,
      }),
      uniforms,
      0.8,
    ),
    !x)
  ) {
    const te = le.siGeos && le.siGeos.length >= 4,
      F = te ? le.siGeos : Iv(),
      J = te ? F.map((se, H) => [3.4, 2.8, 2.2, 2.6, 2.8, 2.2][H] || 3) : [3.2, 2.6, 3.2, 2.6, 3.6],
      $ = F.map(() => []),
      W = addCaustics(
        new MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.9,
          metalness: 0,
        }),
        uniforms,
        0.9,
      );
    if (le.mossD) {
      const se = W.onBeforeCompile;
      W.onBeforeCompile = (H) => {
        (se(H),
          (H.uniforms.rfD = {
            value: le.mossD,
          }),
          (H.uniforms.rfN = {
            value: le.gndN,
          }),
          (H.fragmentShader = H.fragmentShader
            .replace(
              "uniform float uTime;",
              `uniform float uTime;
uniform sampler2D rfD, rfN;`,
            )
            .replace(
              "#include <color_fragment>",
              `#include <color_fragment>
          { vec3 n0 = normalize(vTbN); vec3 w = pow(abs(n0), vec3(3.0)); w /= (w.x + w.y + w.z);
            vec3 ph = texture2D(rfD, vTbWp.zy * 0.9).rgb * w.x + texture2D(rfD, vTbWp.xz * 0.9).rgb * w.y + texture2D(rfD, vTbWp.xy * 0.9).rgb * w.z;
            float l = dot(ph, vec3(0.34)), pol = texture2D(rfD, vTbWp.xz * 6.0 + vTbWp.y * 3.1).g;
            vec3 c = diffuseColor.rgb; c = mix(vec3(dot(c, vec3(0.34))), c, 0.9) * 1.2;            // living coral is dusty, not paint
            diffuseColor.rgb = c * (0.45 + 1.9 * l) * (0.8 + 0.6 * pol) + ph * 0.25; }`,
            )
            .replace(
              "#include <normal_fragment_maps>",
              `#include <normal_fragment_maps>
          { vec3 n0 = normalize(vTbN); vec2 t = (texture2D(rfN, vTbWp.xz * 1.1 + vTbWp.y * 0.7).xy * 2.0 - 1.0) * 1.1; normal = normalize(normal + mat3(viewMatrix) * vec3(t.x, 0.0, t.y)); }`,
            )));
      };
    }
    const j = [
      [0.07, 0.55, 0.46],
      [0.1, 0.45, 0.52],
      [0.95, 0.48, 0.52],
      [0.02, 0.58, 0.44],
      [0.78, 0.34, 0.5],
      [0.13, 0.62, 0.48],
      [0.3, 0.3, 0.38],
      [0.55, 0.3, 0.5],
    ];
    for (let se = 0; se < track.length; se += 5) {
      if (track.zone(se) === "land") continue;
      const H = track.elev(se);
      for (const q of [1, -1])
        for (let D = 0; D < 7; D++) {
          track.pos(se + s() * 5, q * (track.width(se) / 2 + 8 + s() * 70), h);
          const ce = terrainHeight(h.x, h.z);
          ce > -2.2 || ce < H + 2.2 || $[Math.floor(s() * F.length)].push([h.x, ce, h.z, 0.9 + s() * 1.5, s()]);
        }
    }
    if (
      (m.forEach((se, H) => {
        const q = fbm(se[0] * 0.03 + 9, se[2] * 0.03 + 4, 2);
        if (!(q < 0.27) && ($[(H * 7 + Math.floor(se[4] * 13)) % F.length].push(se), q > 0.4))
          for (let D = 0; D < 4; D++)
            $[(H + D * 3) % F.length].push([se[0] + (s() - 0.5) * 5, terrainHeight(se[0], se[2]), se[2] + (s() - 0.5) * 5, se[3] * (0.5 + s() * 0.6), s()]);
      }),
      le.lo && le.face)
    ) {
      const se = [];
      for (let H = 0; H < track.length; H += 6)
        if (track.zone(H) !== "land")
          for (const q of [1, -1]) {
            if (s() > 0.55) continue;
            const D = track.width(H) / 2;
            track.pos(H + s() * 6, q * (D + track.dive(H) + 4 + s() * s() * 16), h);
            const ce = terrainHeight(h.x, h.z);
            if (ce > -3.5) continue;
            const he = Math.min(0.9 + s() * 2.4, (-ce - 1.2) / 1.3);
            if (!(he < 0.6)) {
              se.push([h.x, ce, h.z, he]);
              for (let Z = 0; Z < 7; Z++) {
                const B = s() * 6.28,
                  G = he * (0.2 + s() * 1.1),
                  z = h.x + Math.cos(B) * G,
                  R = h.z + Math.sin(B) * G,
                  A = G < he * 0.75;
                $[Math.floor(s() * F.length)].push([z, A ? ce + he * (0.55 - (0.3 * G) / he) : terrainHeight(z, R), R, 0.5 + s() * 0.9, s()]);
              }
            }
          }
      if (se.length && le.reefScans && le.reefScans.length)
        le.reefScans.forEach((H, q) => {
          const D = Ui(
            se.filter((he, Z) => Z % le.reefScans.length === q),
            jt ? 0.1 : 0.4,
          );
          if (!D.length) return;
          const ce = D.map((he) => {
            const Z = he[3] * 2.7;
            return (
              o.set(0, s() * 6.28, 0),
              r.setFromEuler(o),
              new Matrix4().compose(new Vector3(he[0], he[1] - 0.12 * Z * H.h, he[2]), r.clone(), new Vector3(Z, Z * (0.9 + s() * 0.4), Z))
            );
          });
          for (const he of H.parts) {
            const Z = he.mat.clone();
            Z.color.setRGB(1.5, 1.5, 1.45);
            const B = new InstancedMesh(he.geo, addCaustics(Z, uniforms, 0.9), D.length);
            (ce.forEach((G, z) => B.setMatrixAt(z, G)), (B.castShadow = B.receiveShadow = true), t.add(B));
          }
        });
      else if (se.length) {
        const H = new InstancedMesh(F[1], W, se.length);
        (se.forEach((q, D) => {
          const ce = q[3] * 1.25;
          (o.set((s() - 0.5) * 0.3, s() * 6.28, (s() - 0.5) * 0.3),
            r.setFromEuler(o),
            a.compose(c.set(q[0], q[1] - 0.1 * ce, q[2]), r, l.set(ce * (0.8 + s() * 0.5), ce * (0.75 + s() * 0.4), ce * (0.8 + s() * 0.5))),
            H.setMatrixAt(D, a),
            H.setColorAt(D, new Color().setHSL(0.07 + s() * 0.06, 0.22, 0.3 + s() * 0.1)));
        }),
          (H.castShadow = H.receiveShadow = true),
          t.add(H));
      }
    }
    F.forEach((se, H) => {
      const q = Ui($[H], jt ? 0.1 : 0.36),
        D = te ? (jt ? 0 : 5) : 1;
      for (const [ce, he] of [
        [se, q.filter((Z, B) => D && B % D === 0)],
        [te ? (jt ? le.siLow : le.siMid)[H] : se, q.filter((Z, B) => !(D && B % D === 0))],
      ]) {
        if (!he.length) continue;
        const Z = new InstancedMesh(ce, W, he.length);
        (he.forEach((B, G) => {
          (o.set((s() - 0.5) * 0.25, s() * 6.28, (s() - 0.5) * 0.25), r.setFromEuler(o));
          const z = Math.min(B[3] * J[H], (-B[1] - 0.8) / 1.1);
          (l.set(z, z * (0.85 + s() * 0.3), z), a.compose(c.set(B[0], B[1] - 0.06 * z, B[2]), r, l), Z.setMatrixAt(G, a));
          const R = j[Math.floor(s() * j.length)];
          Z.setColorAt(G, new Color().setHSL(R[0], R[1], R[2] + (s() - 0.5) * 0.08));
        }),
          (Z.castShadow = Z.receiveShadow = true),
          t.add(Z));
      }
    });
    const ee = m.filter((se, H) => H % 5 === 0 && fbm(se[0] * 0.03 + 9, se[2] * 0.03 + 4, 2) > 0.5 && -se[1] > 3 && false);
    if (ee.length) {
      const se = new MeshStandardMaterial({
        map: Dv(),
        alphaTest: 0.35,
        side: DoubleSide,
        roughness: 0.9,
      });
      se.alphaMap = se.map;
      const H = new InstancedMesh(zv(), se, ee.length);
      (ee.forEach((q, D) => {
        (o.set(0, 0.6 + (s() - 0.5) * 0.8, 0), r.setFromEuler(o));
        const ce = 0.8 + s() * 1.1;
        (l.set(ce, ce, ce),
          a.compose(c.set(q[0] + 1.5, q[1] - 0.05, q[2] + 1.2), r, l),
          H.setMatrixAt(D, a),
          H.setColorAt(D, new Color().setHSL([0.96, 0.78, 0.08][D % 3], 0.5, 0.42)));
      }),
        t.add(H));
    }
    const K = [];
    for (let se = 0; se < track.length; se += 5)
      if (track.zone(se) !== "land")
        for (const H of [1, -1])
          for (let q = 0; q < 14; q++) {
            const D = H * (track.width(se) / 2 + track.dive(se) + 1.5 + s() * s() * 60);
            track.pos(se + s() * 5, D, h);
            const ce = terrainHeight(h.x, h.z);
            ce > -2.2 ||
              fbm(h.x * 0.02 + 30, h.z * 0.02 + 11, 2) < 0.44 ||
              Math.hypot(terrainHeight(h.x + 3, h.z) - terrainHeight(h.x - 3, h.z), terrainHeight(h.x, h.z + 3) - terrainHeight(h.x, h.z - 3)) / 6 > 0.25 ||
              K.push([h.x, ce, h.z]);
          }
    if (K.length) {
      const se = new MeshStandardMaterial({
        color: 7313992,
        side: DoubleSide,
        roughness: 0.8,
        emissive: 662536,
      });
      ((se.onBeforeCompile = (q) => {
        ((q.uniforms.uTime = uniforms.uTime),
          (q.vertexShader = q.vertexShader
            .replace(
              "#include <common>",
              `#include <common>
uniform float uTime;`,
            )
            .replace(
              "#include <begin_vertex>",
              `#include <begin_vertex>
          vec4 gw = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float gh = position.y;
          transformed.x += sin(uTime * 1.1 + gw.x * 0.4 + gw.z * 0.27) * 0.22 * gh * gh; transformed.z += cos(uTime * 0.9 + gw.z * 0.35) * 0.16 * gh * gh;`,
            )));
      }),
        jt && K.splice(0, K.length, ...t0(K, 0.22)));
      const H = new InstancedMesh(Uv(), se, K.length);
      (K.forEach((q, D) => {
        (o.set(0, s() * 6.28, 0), r.setFromEuler(o));
        const ce = 0.9 + s() * 1;
        (l.set(ce, ce * (0.8 + s() * 0.6), ce),
          a.compose(c.set(q[0], q[1] - 0.05, q[2]), r, l),
          H.setMatrixAt(D, a),
          H.setColorAt(D, new Color().setHSL(0.2 + s() * 0.07, 0.36, 0.27 + s() * 0.12)));
      }),
        t.add(H));
    }
  }
  if (p.length) {
    const te = new InstancedMesh(
      new SphereGeometry(0.28, 8, 6),
      new MeshBasicMaterial({
        color: new Color(1, 0.75, 0.15).multiplyScalar(4),
        toneMapped: false,
      }),
      p.length,
    );
    (p.forEach((F, J) => {
      (a.makeTranslation(F[0], F[1], F[2]), te.setMatrixAt(J, a));
    }),
      t.add(te));
  }
  const k = new PlaneGeometry(0.5, 1, 2, 28);
  k.translate(0, 0.5, 0);
  const P = new MeshStandardMaterial({
    color: bn === "ice" ? 4157304 : 16777215,
    side: DoubleSide,
    roughness: 0.6,
    emissive: 398858,
  });
  P.onBeforeCompile = (te) => {
    ((te.uniforms.uTime = uniforms.uTime),
      (te.vertexShader = te.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec2 vKelp;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
vKelp = vec2(position.x * 2.0, position.y);`,
        )),
      (te.fragmentShader = te.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec2 vKelp;`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        { float rib = smoothstep(0.16, 0.0, abs(vKelp.x)), edge = smoothstep(0.55, 1.0, abs(vKelp.x)), fr = 0.5 + 0.5 * sin(vKelp.y * 46.0 + vKelp.x * 3.0);
          diffuseColor.rgb *= (0.45 + 0.9 * vKelp.y) * (1.0 - 0.45 * rib) * (0.82 + 0.18 * fr) * (1.0 + 0.5 * edge);      // dark stipe, pale ruffled margins, lighter toward the tip
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.5, 1.25, 0.6), edge * 0.5 * vKelp.y); }`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
 totalEmissiveRadiance += diffuseColor.rgb * 0.22 * vKelp.y; if (length(vViewPosition) < 5.0) discard;`,
        )),
      (te.vertexShader = te.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
uniform float uTime;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        float kh = position.y; vec4 kw = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        transformed.x *= (1.0 - kh * 0.82) * (0.75 + 0.25 * sin(kh * 5.0 + kw.x)) * 0.62;      // a long blade that narrows to its tip
        transformed.x += sin(uTime * 0.9 + kw.x * 0.3 + kh * 3.0) * 0.55 * kh * kh + sin(kh * 4.0 + kw.z) * 0.1;
        transformed.z += cos(uTime * 0.8 + kw.z * 0.3 + kh * 2.6) * 0.5 * kh * kh;`,
        )));
  };
  const w = jt ? 3 : 6,
    T = new InstancedMesh(k, P, b.length * w);
  let S = 0;
  for (const te of b)
    for (let F = 0; F < w; F++) {
      (o.set(0, s() * 6, 0), r.setFromEuler(o));
      const J = Math.min(te[3], -te[1] - 0.8);
      (l.set(0.8 + s() * 0.8, Math.max(1.5, J * (0.45 + s() * 0.55)), 1),
        a.compose(c.set(te[0] + (s() - 0.5) * 2.4, te[1], te[2] + (s() - 0.5) * 2.4), r, l),
        T.setMatrixAt(S, a),
        T.setColorAt(S++, x ? new Color().setHSL(0.53 + s() * 0.03, 0.3, 0.62 + s() * 0.15) : new Color().setHSL(0.15 + s() * 0.07, 0.42, 0.15 + s() * 0.1)));
    }
  if ((t.add(T), le.buoy)) {
    track.buoys.forEach((F, J) => {
      (track.pos(F.s, F.d, h), g.push([h.x, at, h.z, J]));
    });
    const te = [
      [le.buoy, g.filter((F, J) => J % 4 !== 0), 1.15],
      [le.marker || le.buoy, g.filter((F, J) => J % 4 === 0), le.marker ? 0.62 : 1.5],
    ];
    for (const [F, J, $] of te) {
      if (!J.length) continue;
      const W = F.mat.clone();
      ((W.envMapIntensity = 1), (W.aoMap = null));
      for (let j = 0; j < J.length; j += 14) {
        const ee = J.slice(j, j + 14),
          K = new InstancedMesh(F.geo, W, ee.length);
        (ee.forEach((se, H) => {
          (o.set((s() - 0.5) * 0.16, s() * 6.28, (s() - 0.5) * 0.16),
            r.setFromEuler(o),
            a.compose(c.set(se[0], se[1] - 0.1, se[2]), r, l.set($, $, $)),
            K.setMatrixAt(H, a),
            (fl[se[3]] = [K, H, se[0], se[2]]));
        }),
          K.computeBoundingSphere(),
          t.add(K),
          ra.push(K));
      }
    }
  } else {
    const te = new CylinderGeometry(0.35, 0.5, 1.6, 8);
    te.translate(0, 0.5, 0);
    const F = new InstancedMesh(
      te,
      new MeshStandardMaterial({
        color: 13226710,
        emissive: 768200,
        emissiveIntensity: 0.7,
        roughness: 0.5,
      }),
      g.length,
    );
    (track.buoys.forEach((J, $) => {
      (track.pos(J.s, J.d, h), g.push([h.x, at, h.z, $]));
    }),
      g.forEach((J, $) => {
        (a.makeTranslation(J[0], J[1], J[2]), F.setMatrixAt($, a), (fl[J[3]] = [F, $, J[0], J[2]]));
      }),
      t.add(F),
      ra.push(F));
  }
  function y() {
    return addCaustics(
      new MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.9,
        metalness: 0,
        side: DoubleSide,
      }),
      uniforms,
      0.85,
      true,
    );
  }
  function _(te) {
    if (te.userData.planned) return te;
    const F = te.attributes.position.count,
      J = new Float32Array(F * 3);
    for (let $ = 0; $ < F; $++) ((J[$ * 3] = 0.6), (J[$ * 3 + 1] = 0.36), (J[$ * 3 + 2] = 0.25));
    return (te.setAttribute("color", new Float32BufferAttribute(J, 3)), (te.userData.planned = true), te);
  }
  if (le.lo && le.face) {
    const te = [];
    for (let F = 0; F < track.length; F += 4) {
      if (track.zone(F) !== "land") continue;
      const J = track.width(F) / 2;
      for (let $ = 0; $ < (jt ? 5 : 10); $++) {
        const W = s() < 0.5 ? 1 : -1,
          j = s() * s(),
          ee = W * ((j > 0.2 ? J + 3 : J * 0.96) + s() * s() * 30);
        track.pos(F + s() * 4, ee, h);
        const K = terrainHeight(h.x, h.z);
        if (K < 0.8) continue;
        const se = Math.hypot(terrainHeight(h.x + 3, h.z) - terrainHeight(h.x - 3, h.z), terrainHeight(h.x, h.z + 3) - terrainHeight(h.x, h.z - 3)) / 6;
        se > 0.55 || te.push([h.x, K, h.z, Math.min(0.6, (0.12 + j * 0.7) * (1 + (j > 0.2 ? se * 2.5 : 0)))]);
      }
    }
    if ((te.splice(0, te.length, ...Ui(te, jt ? 0.2 : 0.85)), te.length)) {
      const F = le.lo.boundingBox,
        J = F.getSize(new Vector3()).length() / 2,
        $ = F.getCenter(new Vector3());
      if (!x && le.cobbles) {
        const j = le.cobbles.length,
          ee = y();
        (le.cobbles.forEach((K, se) => {
          const H = te.filter((Z, B) => B % j === se);
          if (!H.length) return;
          const q = K.geo.boundingBox,
            D = q.getSize(new Vector3()).length() / 2,
            ce = q.getCenter(new Vector3()),
            he = new InstancedMesh(_(K.geo), ee, H.length);
          (H.forEach((Z, B) => {
            const G = (Z[3] * 1.5) / D;
            (o.set(s() * 6.28, s() * 6.28, s() * 6.28),
              r.setFromEuler(o),
              c.copy(ce).multiplyScalar(-G).applyQuaternion(r),
              a.compose(c.set(Z[0] + c.x, Z[1] + Z[3] * 0.3 + c.y, Z[2] + c.z), r, l.set(G, G * (0.7 + s() * 0.4), G)),
              he.setMatrixAt(B, a));
          }),
            (he.castShadow = he.receiveShadow = true),
            t.add(he));
        }),
          (te.length = 0));
      }
      const W = x ? new InstancedMesh(le.lo, e0(uniforms, le.face.mat), te.length) : new InstancedMesh(_(le.lo), y(), te.length);
      (te.forEach((j, ee) => {
        const K = j[3] / J;
        (o.set((s() - 0.5) * 0.7, s() * 6.28, (s() - 0.5) * 0.7),
          r.setFromEuler(o),
          c.copy($).multiplyScalar(-K).applyQuaternion(r),
          a.compose(c.set(j[0] + c.x, j[1] + j[3] * 0.25 + c.y, j[2] + c.z), r, l.set(K, K * (0.6 + s() * 0.5), K)),
          W.setMatrixAt(ee, a));
      }),
        (W.castShadow = false),
        (W.receiveShadow = true),
        t.add(W),
        qo(
          t,
          te.filter((j) => j[3] > 0.35).map((j) => [j[0], j[1], j[2], j[3] * 1.5]),
        ));
    }
  }
  if (!x && le.outcrop && le.face) {
    const te = le.outcrop[0].geo.boundingBox,
      F = te.getSize(new Vector3()),
      J = te.getCenter(new Vector3()),
      $ = [];
    for (let j = 0; j < track.length; j += 11) {
      if (track.zone(j) !== "land") continue;
      const ee = track.width(j) / 2;
      for (const K of [1, -1]) {
        if (s() < 0.45) continue;
        const se = K * (ee + 6 + s() * 9);
        track.pos(j + s() * 11, se, h);
        const H = terrainHeight(h.x, h.z);
        H < 1.5 || $.push([h.x, H, h.z, 1.6 + s() * s() * 3.4]);
      }
    }
    const W = jt ? Ui($, 0.4) : $;
    if (W.length) {
      const j = new InstancedMesh(_(le.outcrop[0].geo), y(), W.length);
      (W.forEach((ee, K) => {
        const se = ee[3] / F.x;
        (o.set((s() - 0.5) * 0.5, s() * 6.28, (s() - 0.5) * 0.5), r.setFromEuler(o));
        const H = se * (1 + s() * 0.9);
        (c.set(-J.x * se, -te.min.y * H - F.y * H * 0.2, -J.z * se).applyQuaternion(r),
          a.compose(c.set(ee[0] + c.x, ee[1] + c.y, ee[2] + c.z), r, l.set(se, H, se)),
          j.setMatrixAt(K, a));
      }),
        (j.castShadow = j.receiveShadow = true),
        t.add(j),
        qo(
          t,
          W.map((ee) => [ee[0], ee[1], ee[2], ee[3] * 0.9]),
        ));
    }
  }
  {
    const te = [];
    t.userData.floodMats = te;
    const F = ($, W, j, ee, K) => {
        if (!$ || !W.length) return null;
        ($.geo.attributes.normal || $.geo.computeVertexNormals(), $.geo.boundingBox || $.geo.computeBoundingBox());
        const se = $.geo.boundingBox,
          H = se.getCenter(new Vector3()),
          q = se.getSize(new Vector3()),
          D = $.mat.clone();
        (j && D.color.setRGB(j[0], j[1], j[2]), (D.envMapIntensity = 0.5), K && K(D));
        const ce = new InstancedMesh($.geo, D, W.length);
        return (
          W.forEach((he, Z) => {
            const B = he[3] / Math.max(q.x, q.z);
            (o.set(he[6] || 0, he[4] || 0, he[7] || 0),
              r.setFromEuler(o),
              c.set(-H.x * B, -se.min.y * B - q.y * B * (he[5] || 0), -H.z * B).applyQuaternion(r),
              a.compose(c.set(he[0] + c.x, he[1] + c.y, he[2] + c.z), r, l.set(B, B, B)),
              ce.setMatrixAt(Z, a));
          }),
          (ce.castShadow = !!ee),
          (ce.receiveShadow = true),
          t.add(ce),
          ce
        );
      },
      J = x ? [0.95, 1, 1.08] : [1.28, 0.92, 0.74];
    if (!x && le.ph_rock_a && le.ph_rock_b) {
      const $ = [],
        W = [];
      for (let K = 0; K < track.length; K += 7) {
        if (track.zone(K) !== "land") continue;
        const se = track.width(K) / 2;
        for (const H of [1, -1]) {
          if (s() < 0.5) continue;
          const q = H * (se + 1.6 + s() * s() * 9);
          track.pos(K + s() * 7, q, h);
          const D = terrainHeight(h.x, h.z);
          D < 1.5 || (s() < 0.5 ? $ : W).push([h.x, D, h.z, 0.45 + s() * s() * 1.5, s() * 6.28, 0.22, (s() - 0.5) * 0.4, (s() - 0.5) * 0.4]);
        }
      }
      const j = jt ? Ui($, 0.4) : $,
        ee = jt ? Ui(W, 0.4) : W;
      (F(le.ph_rock_a[0], j, J, false),
        F(le.ph_rock_b[0], ee, J, false),
        qo(
          t,
          [...j, ...ee].filter((K) => K[3] > 0.7).map((K) => [K[0], K[1], K[2], K[3] * 0.9]),
        ));
    }
    if (!x && le.ph_boulder && le.ph_cliff) {
      const $ = [],
        W = [];
      for (let K = 0; K < track.length; K += 23) {
        if (track.zone(K) !== "land") continue;
        const se = track.width(K) / 2;
        for (const H of [1, -1]) {
          if (s() < 0.55) continue;
          const q = H * (se + 7 + s() * 12);
          track.pos(K + s() * 23, q, h);
          const D = terrainHeight(h.x, h.z);
          D < 1.5 ||
            (s() < 0.6
              ? $.push([h.x, D, h.z, 2.2 + s() * 2.6, s() * 6.28, 0.18, (s() - 0.5) * 0.3, (s() - 0.5) * 0.3])
              : W.push([h.x, D, h.z, 5 + s() * 5, s() * 6.28, 0.12]));
        }
      }
      const j = jt ? Ui($, 0.5) : $,
        ee = jt ? Ui(W, 0.5) : W;
      (F(le.ph_boulder[0], j, J, true),
        F(le.ph_cliff[0], ee, [J[0] * 1.25, J[1] * 1.2, J[2] * 1.15], true),
        qo(
          t,
          [...j, ...ee].map((K) => [K[0], K[1], K[2], K[3] * 0.8]),
        ));
    }
    if (track.zone(0) === "land") {
      const $ = track.length,
        W = [],
        j = [],
        ee = [];
      for (let K = -64; K <= 30; K += 1.75)
        for (const se of [1, -1]) {
          const H = (K + $) % $,
            q = track.width(H) / 2;
          track.pos(H, se * (q + 1.1), h);
          const D = terrainHeight(h.x, h.z);
          Math.abs(D - h.y) > 1.2 || W.push([h.x, Math.max(D, h.y) - 0.03, h.z, 1.7, Math.atan2(h.tx, h.tz) + Math.PI / 2 + (s() - 0.5) * 0.05, 0]);
        }
      for (const K of [-46, -18, 9, 24])
        for (const se of [1, -1]) {
          const H = (K + $) % $,
            q = track.width(H) / 2;
          for (let D = 0; D < 3 + Math.floor(s() * 2); D++) {
            track.pos(H + s() * 2.4, se * (q + 2.4 + s() * 1.6), h);
            const ce = terrainHeight(h.x, h.z);
            Math.abs(ce - h.y) > 1.6 || j.push([h.x, ce - 0.02, h.z, 0.62, s() * 6.28, 0, D === 3 ? Math.PI / 2 : 0]);
          }
        }
      for (const K of [-34, -6, 16])
        for (const se of [1, -1]) {
          const H = (K + $) % $,
            q = track.width(H) / 2;
          track.pos(H, se * (q + 2.6), h);
          const D = terrainHeight(h.x, h.z);
          Math.abs(D - h.y) > 1.6 || ee.push([h.x, D, h.z, 2.3, Math.atan2(-h.tz * se, h.tx * se), 0]);
        }
      (le.ph_barrier && F(le.ph_barrier[0], W, x ? [0.9, 0.95, 1] : [1, 0.93, 0.86], true),
        le.ph_barrel &&
          F(le.ph_barrel[0], j, [0.95, 0.9, 0.85], true, (K) => {
            K.metalness = Math.min(K.metalness, 0.6);
          }),
        le.ph_flood &&
          le.ph_flood.forEach((K, se) =>
            F(K, ee, null, se === 0, (H) => {
              (se > 0 || le.ph_flood.length === 1) &&
                ((H.emissive = new Color(16773330)), (H.emissiveMap = H.map || null), (H.emissiveIntensity = 0), te.push(H));
            }),
          ));
    }
  }
  if (!x && le.sage && le.juniper) {
    const te = le.sage[0],
      F = te.geo.boundingBox,
      J = F.max.y - F.min.y,
      $ = [],
      W = [];
    for (let K = 0; K < track.length; K += 4) {
      if (track.zone(K) !== "land") continue;
      const se = track.width(K) / 2;
      for (let H = 0; H < 5; H++) {
        const q = s() < 0.5 ? 1 : -1,
          D = q * (se + 1.2 + s() * s() * 30);
        track.pos(K + s() * 4, D, h);
        const ce = terrainHeight(h.x, h.z);
        ce < 1.5 ||
          Math.hypot(terrainHeight(h.x + 1.5, h.z) - terrainHeight(h.x - 1.5, h.z), terrainHeight(h.x, h.z + 1.5) - terrainHeight(h.x, h.z - 1.5)) / 3 > 0.8 ||
          $.push([h.x, ce, h.z, 0.7 + s() * 0.9]);
      }
      for (let H = 0; H < 2; H++) {
        const q = s() < 0.5 ? 1 : -1,
          D = q * (se + 4 + s() * 70);
        track.pos(K + s() * 4, D, h);
        const ce = terrainHeight(h.x, h.z);
        ce < 2 ||
          Math.hypot(terrainHeight(h.x + 1.5, h.z) - terrainHeight(h.x - 1.5, h.z), terrainHeight(h.x, h.z + 1.5) - terrainHeight(h.x, h.z - 1.5)) / 3 > 0.5 ||
          s() < 0.3 ||
          W.push([h.x, ce, h.z, 0.75 + s() * 0.6]);
      }
    }
    const j = Ui($, jt ? 0.2 : 0.6),
      ee = jt ? Ui(W, 0.25) : W;
    if (j.length) {
      const K = te.mat.clone();
      ((K.alphaTest = 0.3), (K.side = DoubleSide), (K.metalness = 0), (K.roughness = 0.9), K.color.setRGB(2.3, 2.2, 1.8));
      const se = new InstancedMesh(te.geo, K, j.length * 2);
      let H = 0;
      const q = new Color();
      for (const D of j)
        for (let ce = 0; ce < 2; ce++) {
          (o.set((s() - 0.5) * 0.9, s() * 6.28, (s() - 0.5) * 0.9), r.setFromEuler(o));
          const he = (D[3] / J) * (0.8 + s() * 0.5);
          (a.compose(c.set(D[0] + (s() - 0.5) * 0.5, D[1] - F.min.y * he - 0.05, D[2] + (s() - 0.5) * 0.5), r, l.set(he * 1.5, he, he * 1.5)),
            se.setMatrixAt(H, a),
            se.setColorAt(H++, q.setHSL(0.1 + s() * 0.12, 0.25, 0.62 + s() * 0.3)));
        }
      ((se.castShadow = false), (se.receiveShadow = true), t.add(se));
    }
    ee.length;
  }
  if (le.fern && !x && !(le.sage && le.juniper)) {
    const te = le.fern.map(() => []);
    for (let F = 0; F < track.length; F += 4.5) {
      if (track.zone(F) !== "land") continue;
      const J = track.width(F) / 2;
      for (let $ = 0; $ < (jt ? 4 : 7); $++) {
        const W = s() < 0.5 ? 1 : -1,
          j = W * (J + 1.5 + s() * 34);
        track.pos(F + s() * 4.5, j, h);
        const ee = terrainHeight(h.x, h.z);
        if (ee < 1.5) continue;
        const K = Math.hypot(terrainHeight(h.x + 3, h.z) - terrainHeight(h.x - 3, h.z), terrainHeight(h.x, h.z + 3) - terrainHeight(h.x, h.z - 3)) / 6;
        if (K > 0.7 || (K < 0.12 && vnoise(h.x * 0.05, h.z * 0.05) < 0.62)) continue;
        const se = s();
        te[se < 0.5 ? 0 : 1].push([h.x, ee - 0.05, h.z, 1.8 + s() * 2.4]);
      }
    }
    (te.forEach((F, J) => {
      const $ = t0(F, 0.18);
      if (!$.length) return;
      const W = le.fern[J],
        j = new InstancedMesh(W.geo, W.mat, $.length);
      ($.forEach((ee, K) => {
        (o.set((s() - 0.5) * 0.3, s() * 6.28, (s() - 0.5) * 0.3),
          r.setFromEuler(o),
          a.compose(c.set(ee[0], ee[1], ee[2]), r, l.set(ee[3], ee[3] * (0.9 + s() * 0.7), ee[3])),
          j.setMatrixAt(K, a),
          j.setColorAt(K, new Color().setHSL(0.11 + s() * 0.07, 0.3, 0.4 + s() * 0.22)));
      }),
        (j.castShadow = j.receiveShadow = true),
        t.add(j));
    }),
      typeof window < "u" && (window.__fernN = te.map((F) => F.length)));
  }
  if (le.wreck && !x) {
    let te = null,
      F = -1;
    for (let J = 0; J < track.length && !te; J += 4) {
      const $ = track.zone(J) === "deep";
      if (($ && F < 0 && (F = J), !$ && F >= 0)) {
        if (J - F > 120) {
          const W = F + (J - F) * 0.45,
            j = track.width(W) / 2;
          let ee = null;
          for (const K of [1, -1]) {
            track.pos(W, K * (j + 10), h);
            const se = terrainHeight(h.x, h.z);
            (!ee || se < ee[1]) && (ee = [h.x, se, h.z, W, Math.atan2(-h.tz, h.tx)]);
          }
          te = ee;
        }
        F = -1;
      }
    }
    if (te) {
      const J = new Group();
      for (const W of le.wreck) {
        const j = W.mat.clone();
        (j.color.setRGB(0.75, 0.95, 0.9),
          (j.metalnessMap = null),
          (j.metalness = 0),
          (j.aoMap = null),
          (j.side = DoubleSide),
          J.add(new Mesh(W.geo, addCaustics(j, uniforms))));
      }
      const $ = Math.min(1, (-te[1] + 4) / 24);
      (J.scale.setScalar($),
        J.position.set(te[0], te[1] + 0.6 * $, te[2]),
        (J.rotation.order = "YXZ"),
        J.rotation.set(0.3, te[4] + 0.25, 0.1),
        t.add(J),
        typeof window < "u" &&
          (window.__wreck = [
            te[3] / track.length,
            te[1],
            J.position.toArray().map(Math.round),
            (({ x: W, y: j, z: ee }) => [W, j, ee].map(Math.round))(track.pos(te[3], 0, {})),
            track.zone(te[3]),
            track.elev(te[3]),
            le.wreck.length,
            J.rotation.toArray(),
          ]));
    }
  }
  {
    const te = [];
    for (let $ = 0; $ < track.length; $ += 26) {
      const W = track.kappa($);
      if (Math.abs(W) < 48e-4) continue;
      const j = W > 0 ? -1 : 1,
        ee = track.width($) / 2 + 0.9,
        K = track.pos($, j * ee, {});
      te.push([K.x, (track.zone($) === "skim" ? Math.max(K.y, at) : K.y) + 2.3, K.z, Math.atan2(K.tx, K.tz), j]);
    }
    const F = !!le.face,
      J = canvasTex(128, ($, W) => {
        if ((($.fillStyle = F ? "#8f3b2a" : "#d21f1f"), $.fillRect(0, 0, W, W), F))
          for (let j = 0; j < 260; j++)
            (($.fillStyle = `rgba(${(40 + s() * 60) | 0},${(25 + s() * 30) | 0},${(15 + s() * 20) | 0},${0.05 + s() * 0.2})`),
              $.fillRect(s() * W, s() * W, 1 + s() * 14, 1 + s() * 3));
        (($.strokeStyle = F ? "#d9cfb8" : "#fff"), ($.lineWidth = 20), ($.lineJoin = "miter"));
        for (const j of [14, 62]) ($.beginPath(), $.moveTo(j, 18), $.lineTo(j + 44, 64), $.lineTo(j, 110), $.stroke());
        if (F) {
          for (let j = 0; j < 90; j++) {
            $.fillStyle = s() < 0.5 ? "rgba(143,59,42,0.75)" : "rgba(84,66,52,0.8)";
            const ee = s() < 0.45;
            $.fillRect(ee ? (s() < 0.5 ? s() * 6 : W - s() * 8) : s() * W, s() * W, 1 + s() * 5, 1 + s() * 3);
          }
          $.fillStyle = "rgba(40,30,24,0.35)";
          for (const j of [42, 86]) $.fillRect(0, j, W, 1.5);
          $.fillStyle = "#2a2622";
          for (const [j, ee] of [
            [9, 9],
            [119, 9],
            [9, 119],
            [119, 119],
          ])
            ($.beginPath(), $.arc(j, ee, 2.6, 0, 6.28), $.fill());
        }
      });
    for (const $ of [1, -1]) {
      const W = te.filter((D) => D[4] === $);
      if (!W.length) continue;
      const j = J.clone();
      ((j.needsUpdate = true), $ === -1 && ((j.wrapS = RepeatWrapping), (j.repeat.x = -1)));
      const ee = new MeshStandardMaterial({
          color: 5193780,
          roughness: 0.95,
        }),
        K = new MeshStandardMaterial({
          map: j,
          roughness: 0.9,
          metalness: 0,
        }),
        se = F
          ? new InstancedMesh(new BoxGeometry(2.6, 1.3, 0.09), [ee, ee, ee, ee, K, ee], W.length)
          : new InstancedMesh(
              new PlaneGeometry(2.6, 1.3),
              new MeshBasicMaterial({
                map: j,
                side: DoubleSide,
                toneMapped: false,
              }),
              W.length,
            );
      F && (se.castShadow = true);
      const H = F ? 0.72 : 1,
        q = F ? 0.75 : 0;
      if (
        (W.forEach((D, ce) => {
          (o.set(F ? (s() - 0.5) * 0.08 : 0, D[3] + Math.PI + $ * 0.5, F ? (s() - 0.5) * 0.1 : 0),
            r.setFromEuler(o),
            a.compose(c.set(D[0], D[1] - q, D[2]), r, l.set(H, H, H)),
            se.setMatrixAt(ce, a));
        }),
        t.add(se),
        F)
      ) {
        const D = new BoxGeometry(0.11, 2.75, 0.11);
        D.translate(0, -1.02, -0.1);
        const ce = new InstancedMesh(
          D,
          new MeshStandardMaterial({
            color: 4865072,
            roughness: 0.95,
          }),
          W.length * 2,
        );
        let he = 0;
        (W.forEach((Z) => {
          (o.set(0, Z[3] + Math.PI + $ * 0.5, 0), r.setFromEuler(o));
          for (const B of [-0.7, 0.7])
            (c.set(B, 0, 0).applyQuaternion(r), a.compose(c.set(Z[0] + c.x, Z[1] - q, Z[2] + c.z), r, l.set(1, 1, 1)), ce.setMatrixAt(he++, a));
        }),
          (ce.castShadow = true),
          t.add(ce));
      }
    }
  }
  const C = new MeshStandardMaterial({
      color: 2764342,
      roughness: 0.5,
      metalness: 0.8,
    }),
    E = addCaustics(
      new MeshStandardMaterial({
        color: 5917244,
        roughness: 0.9,
      }),
      uniforms,
      0.8,
    ),
    I = [11880495, 14208436, 3108730].map((color) =>
      addCaustics(
        new MeshStandardMaterial({
          color,
          roughness: 0.95,
          side: DoubleSide,
        }),
        uniforms,
        0.8,
      ),
    ),
    L = new SphereGeometry(0.2, 8, 6),
    U = new MeshBasicMaterial({
      color: new Color(16777215).multiplyScalar(4),
      toneMapped: false,
    }),
    O = new MeshBasicMaterial({
      color: new Color(16752704).multiplyScalar(4),
      toneMapped: false,
    }),
    V = (te, F) => {
      const J = track.width(te) / 2 + 1.5,
        $ = track.zone(te),
        W = track.pos(te, 0, {}),
        j = $ === "skim" ? at - 5 : W.y - 1,
        ee = new Group(),
        K = $ === "deep" ? Math.max(3.5, Math.min(F ? 13 : 10, at - W.y - 1.6)) : F ? 13 : 10;
      if (le.face && F && le.gantry) {
        const D = new Box3();
        le.gantry.forEach((Q) => D.union(Q.geo.boundingBox));
        const ce = D.getSize(new Vector3()),
          he = D.getCenter(new Vector3()),
          Z = (J * 2 + 3) / 0.62,
          B = Z / ce.x,
          G = ce.y * B,
          z = ce.z * B * 0.7,
          R = j - W.y,
          A = new Group();
        for (const Q of le.gantry) {
          const ne = new Mesh(Q.geo, Q.mat);
          ((Q.mat.envMapIntensity = 0.6), ne.position.set(-he.x, -D.min.y, -he.z), (ne.castShadow = true), (ne.receiveShadow = true), A.add(ne));
        }
        (A.scale.set(B, B, B * 0.7), (A.position.y = R), ee.add(A));
        const X = canvasTex(256, (Q, ne) => {
            for (let re = 0; re < 4; re++)
              for (let de = 0; de < 16; de++)
                ((Q.fillStyle = (de + re) % 2 ? "#1c1a18" : "#e4dccb"), Q.fillRect((de * ne) / 16, (re * ne) / 4, ne / 16, ne / 4));
          }),
          ie = new MeshStandardMaterial({
            map: X,
            roughness: 0.9,
          });
        for (const Q of [1, -1]) {
          const ne = new Mesh(new PlaneGeometry(Z * 0.5, G * 0.15), ie);
          (ne.position.set(0, R + G * 0.765, Q * (z / 2 + 0.08)), Q < 0 && (ne.rotation.y = Math.PI), ee.add(ne));
        }
        for (const Q of [-0.22, -0.113, -6e-3, 0.1, 0.21]) {
          const ne = new Mesh(
            new BoxGeometry(Z * 0.035, 0.12, z * 0.3),
            new MeshBasicMaterial({
              color: new Color(16773328).multiplyScalar(4),
              toneMapped: false,
            }),
          );
          (ne.position.set(Q * Z, R + G * 0.6, 0), ee.add(ne));
        }
        (ee.position.set(W.x, W.y, W.z), (ee.rotation.y = Math.atan2(W.tx, W.tz)), t.add(ee));
        return;
      }
      if (le.face) {
        const D = [];
        for (const B of [1, -1]) {
          const G = K + (W.y - j),
            z = new Mesh(new CylinderGeometry(0.12, 0.24, G, 7), E);
          (z.position.set(B * J, K - G / 2, 0), (z.rotation.z = -B * 0.04), (z.castShadow = true), ee.add(z), D.push(new Vector3(B * J, K - 0.2, 0)));
          const R = new Mesh(L, F ? U : O);
          (R.position.set(B * J, K + 0.15, 0), ee.add(R));
        }
        const ce = Math.max(8, Math.round((J * 2) / 1.5)),
          he = F ? 1 : 1.8,
          Z = [];
        for (let B = 0; B <= ce; B++) {
          const G = B / ce;
          Z.push(new Vector3(Kt(D[0].x, D[1].x, G), D[0].y - he * 4 * G * (1 - G), 0));
        }
        if ((ee.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(Z), ce * 2, 0.03, 4), E)), F)) {
          const B = canvasTex(256, (A, X) => {
              for (let ie = 0; ie < 4; ie++)
                for (let Q = 0; Q < 16; Q++) ((A.fillStyle = (Q + ie) % 2 ? "#1c1a18" : "#e4dccb"), A.fillRect((Q * X) / 16, (ie * X) / 4, X / 16, X / 4));
            }),
            G = new PlaneGeometry(J * 2 - 3, 2, 24, 1),
            z = G.attributes.position;
          for (let A = 0; A < z.count; A++) {
            const X = z.getX(A) / (J * 2 - 3) + 0.5;
            (z.setY(A, z.getY(A) - he * 4 * X * (1 - X)), z.setZ(A, Math.sin(X * 19) * 0.12));
          }
          G.computeVertexNormals();
          const R = new Mesh(
            G,
            new MeshStandardMaterial({
              map: B,
              side: DoubleSide,
              roughness: 0.95,
            }),
          );
          ((R.position.y = K - 1.35), ee.add(R));
        } else
          for (let B = 1; B < ce; B++) {
            const G = new BufferGeometry(),
              z = Z[B],
              R = 0.42,
              A = 1 + (B % 3) * 0.15;
            (G.setAttribute(
              "position",
              new Float32BufferAttribute([z.x - R, z.y, 0, z.x + R, z.y, 0, z.x + Math.sin(B * 2.3) * 0.12, z.y - A, Math.sin(B * 1.7) * 0.25], 3),
            ),
              G.computeVertexNormals(),
              ee.add(new Mesh(G, I[B % 3])));
          }
        (Ww(ee), ee.position.set(W.x, W.y, W.z), (ee.rotation.y = Math.atan2(W.tx, W.tz)), t.add(ee));
        return;
      }
      for (const D of [1, -1]) {
        const ce = new Mesh(new BoxGeometry(1.4, K + (W.y - j), 1.4), C);
        (ce.position.set(D * J, (K + j - W.y) / 2 + 0 - (W.y - j) / 2 + (W.y - j) / 2, 0), (ce.position.y = (K - (W.y - j)) / 2), ee.add(ce));
      }
      const se = new Mesh(new BoxGeometry(J * 2 + 1.4, F ? 2.6 : 1.3, 1.6), C);
      ((se.position.y = K - 0.6), ee.add(se));
      const H = F ? 16777215 : $ === "land" ? 16753198 : 2486527,
        q = new Mesh(
          new BoxGeometry(J * 2 - 1, 0.35, 1.7),
          new MeshBasicMaterial({
            color: new Color(H).multiplyScalar(3),
            toneMapped: false,
          }),
        );
      if (((q.position.y = K - (F ? 2.1 : 1.4)), ee.add(q), F)) {
        const D = canvasTex(256, (Z, B) => {
            for (let G = 0; G < 4; G++)
              for (let z = 0; z < 16; z++) ((Z.fillStyle = (z + G) % 2 ? "#111" : "#f4f4f4"), Z.fillRect((z * B) / 16, (G * B) / 4, B / 16, B / 4));
          }),
          ce = new Mesh(
            new PlaneGeometry(J * 2 - 2, 2.2),
            new MeshBasicMaterial({
              map: D,
              side: DoubleSide,
            }),
          );
        (ce.position.set(0, K - 0.6, 0.85), ee.add(ce));
        const he = ce.clone();
        ((he.position.z = -0.85), ee.add(he));
      }
      (ee.traverse((D) => {
        D.isMesh && D.material.isMeshStandardMaterial && (D.castShadow = true);
      }),
        ee.position.set(W.x, W.y, W.z),
        (ee.rotation.y = Math.atan2(W.tx, W.tz)),
        t.add(ee));
    };
  V(0, true);
  for (let te = 330; te < track.length - 150; te += 420) V(te, false);
  {
    const te = track.pos(0, 0, {}),
      F = track.width(0),
      J = canvasTex(256, (j, ee) => {
        for (let K = 0; K < 2; K++)
          for (let se = 0; se < 16; se++) ((j.fillStyle = (se + K) % 2 ? "#111" : "#f4f4f4"), j.fillRect((se * ee) / 16, (K * ee) / 2, ee / 16, ee / 2));
      }),
      $ = new Mesh(
        new PlaneGeometry(F, 3),
        new MeshBasicMaterial({
          map: J,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        }),
      );
    $.rotation.x = -Math.PI / 2;
    const W = new Group();
    (W.add($), W.position.set(te.x, te.y + 0.06, te.z), (W.rotation.y = Math.atan2(te.tx, te.tz)), t.add(W));
  }
  const ae = chevronTex(),
    ue = new MeshBasicMaterial({
      map: ae,
      color: 3604378,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    });
  for (const te of track.pads) {
    const F = track.pos(te.s, te.d, {}),
      J = track.zone(te.s),
      $ = new Mesh(new PlaneGeometry(te.r * 2, 10), ue);
    $.rotation.x = -Math.PI / 2;
    const W = new Group();
    (W.add($),
      W.position.set(F.x, (te.top ? at : J === "skim" ? Math.max(F.y, at) : F.y) + 0.25, F.z),
      (W.rotation.y = Math.atan2(F.tx, F.tz) + Math.PI),
      (W.rotation.x = 0));
    const j = new Mesh(
      new TorusGeometry(te.r, 0.22, 8, 28),
      new MeshBasicMaterial({
        color: new Color(3604378).multiplyScalar(2.6),
        toneMapped: false,
      }),
    );
    ((j.position.y = 2.2), W.add(j), t.add(W));
  }
  if (track.ramps && track.ramps.length) {
    const te = new MeshBasicMaterial({
        map: ae,
        color: new Color(16754234).multiplyScalar(1.5),
        transparent: true,
        toneMapped: false,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
      }),
      F = new MeshStandardMaterial({
        color: 3752010,
        roughness: 0.55,
        metalness: 0.7,
      }),
      J = new MeshBasicMaterial({
        color: new Color(16754234).multiplyScalar(2.4),
        toneMapped: false,
      });
    for (const $ of track.ramps) {
      const W = track.pos($.s, $.d, {}),
        j = $.half,
        ee = $.len,
        K = 1.35,
        se = $.water ? Math.max(W.y, at) : W.y,
        H = new Group();
      (H.position.set(W.x, se, W.z), (H.rotation.y = Math.atan2(W.tx, W.tz) + Math.PI));
      const q = new BufferGeometry(),
        D = [
          [-j, 0, ee / 2],
          [j, 0, ee / 2],
          [-j, 0, -ee / 2],
          [j, 0, -ee / 2],
          [-j, K, -ee / 2],
          [j, K, -ee / 2],
        ],
        ce = [
          [0, 1, 5],
          [0, 5, 4],
          [2, 4, 5],
          [2, 5, 3],
          [0, 4, 2],
          [1, 3, 5],
        ],
        he = [];
      for (const R of ce) for (const A of R) he.push(...D[A]);
      (q.setAttribute("position", new Float32BufferAttribute(he, 3)), q.computeVertexNormals());
      const Z = new Mesh(q, F);
      ((Z.castShadow = Z.receiveShadow = true), H.add(Z));
      const B = Math.hypot(ee, K),
        G = Math.atan2(K, ee),
        z = new Mesh(new PlaneGeometry(j * 2 - 0.5, B - 0.4), te);
      ((z.rotation.x = -(Math.PI / 2 - G)), z.position.set(0, K / 2 + 0.06, 0), H.add(z));
      for (const R of [-1, 1]) {
        const A = new Mesh(new CylinderGeometry(0.09, 0.09, 2.6, 6), F);
        (A.position.set(R * (j + 0.2), 1.3, -ee / 2), H.add(A));
        const X = new Mesh(new SphereGeometry(0.24, 8, 6), J);
        (X.position.set(R * (j + 0.2), 2.7, -ee / 2), H.add(X));
      }
      if ($.water) {
        const R = new Mesh(new BoxGeometry(j * 2 + 1.2, 0.7, ee + 1.2), F);
        ((R.position.y = -0.3), (R.receiveShadow = true), (R.castShadow = true), H.add(R));
      }
      t.add(H);
    }
  }
  const _e = rockGeo(21);
  let Ee = null;
  for (const te of track.hazards)
    if (te.type === "rock") {
      const F = track.pos(te.s, te.d, {});
      if (le.face) {
        const $ = bn === "ice",
          W =
            !$ && le.ph_boulder
              ? le.ph_boulder[0]
              : le.lo
                ? {
                    geo: le.lo,
                    mat: le.face.mat,
                  }
                : le.face;
        (W.geo.boundingBox || W.geo.computeBoundingBox(), W.geo.attributes.normal || W.geo.computeVertexNormals());
        const j = W.geo.boundingBox,
          ee = j.getCenter(new Vector3()),
          K = j.getSize(new Vector3()),
          se = (te.r * 2.1) / Math.max(K.x, K.z),
          H = Math.max(se, (te.r * 1.3) / K.y);
        Ee || ((Ee = $ ? e0(uniforms, W.mat) : W.mat.clone()), $ || (Ee.color.setRGB(1.28, 0.92, 0.74), (Ee.envMapIntensity = 0.5)));
        const q = new Mesh(W.geo, Ee),
          D = te.s * 0.37,
          ce = Math.cos(D),
          he = Math.sin(D);
        (q.scale.set(se, H, se),
          (q.rotation.y = D),
          q.position.set(F.x - (ee.x * ce + ee.z * he) * se, F.y - 0.25 - j.min.y * H, F.z - (-ee.x * he + ee.z * ce) * se),
          (q.castShadow = q.receiveShadow = true),
          t.add(q));
      } else {
        const $ = new Mesh(_e, v);
        ($.scale.set(te.r, te.r * 1.5, te.r), $.position.set(F.x, F.y + te.r * 0.5, F.z), t.add($));
      }
      const J = new Mesh(
        new SphereGeometry(0.2, 10, 8),
        new MeshBasicMaterial({
          color: new Color(16724e3).multiplyScalar(4),
          toneMapped: false,
        }),
      );
      (J.position.set(F.x, F.y + te.r * 1.7 + 0.6, F.z), t.add(J));
      {
        const $ = new Mesh(
          new CylinderGeometry(0.04, 0.05, te.r * 1.7 + 0.8, 5),
          new MeshStandardMaterial({
            color: 3945257,
            roughness: 0.95,
          }),
        );
        ($.position.set(F.x, F.y + (te.r * 1.7 + 0.6) / 2 - 0.1, F.z), t.add($));
      }
    }
  if (!jt) {
    const te = [];
    for (let F = 34; F < track.length; F += 38) {
      if (track.zone(F) !== "land") continue;
      const J = Math.floor(F / 38) % 2 ? 1 : -1,
        $ = track.pos(F, J * (track.width(F) / 2 + 3.6), {}),
        W = terrainHeight($.x, $.z);
      W > $.y + 3 || W < $.y - 4 || te.push([$.x, W, $.z, Math.atan2($.tx, $.tz), J]);
    }
    if (te.length) {
      const F = new CylinderGeometry(0.07, 0.13, 8.6, 6);
      F.translate(0, 4.3, 0);
      const J = new PlaneGeometry(1.15, 4.6, 3, 10);
      {
        const ce = J.attributes.position;
        for (let he = 0; he < ce.count; he++) {
          const Z = 0.5 - ce.getY(he) / 4.6;
          ce.setZ(he, Math.sin(Z * 5.2 + ce.getX(he) * 1.4) * 0.16 * (0.3 + Z));
        }
        (J.translate(0.68, 5.9, 0), J.computeVertexNormals());
      }
      const $ = new SphereGeometry(0.17, 8, 6);
      $.translate(0, 8.7, 0);
      const W = new InstancedMesh(
          F,
          new MeshStandardMaterial({
            color: 2894376,
            roughness: 0.6,
            metalness: 0.7,
          }),
          te.length,
        ),
        j = new InstancedMesh(
          J,
          new MeshStandardMaterial({
            color: 16777215,
            roughness: 0.95,
            side: DoubleSide,
          }),
          te.length,
        ),
        ee = new InstancedMesh(
          $,
          new MeshBasicMaterial({
            color: new Color(1, 0.62, 0.24).multiplyScalar(4),
            toneMapped: false,
          }),
          te.length,
        ),
        K = new Matrix4(),
        se = new Quaternion(),
        H = new Euler(),
        q = new Color(),
        D = [12075050, 14272416, 3107676, 13208107, 3426670];
      (te.forEach((ce, he) => {
        (H.set(0, ce[3] + (ce[4] > 0 ? 0 : Math.PI), ce[4] * 0.03),
          se.setFromEuler(H),
          K.compose(new Vector3(ce[0], ce[1] - 0.3, ce[2]), se, new Vector3(1, 0.9 + s() * 0.3, 1)),
          W.setMatrixAt(he, K),
          j.setMatrixAt(he, K),
          ee.setMatrixAt(he, K),
          j.setColorAt(he, q.setHex(D[Math.floor(s() * D.length)])));
      }),
        (W.castShadow = j.castShadow = true),
        t.add(W, j, ee));
    }
    {
      const F = [],
        J = [];
      for (let $ = 10; $ < track.length; $ += 7) {
        if (track.zone($) !== "land" || track.zone($ + 7) !== "land") continue;
        const W = Math.floor($ / 420) % 2 ? 1 : -1,
          j = track.pos($, W * (track.width($) / 2 + 6.2), {}),
          ee = track.pos($ + 7, W * (track.width($ + 7) / 2 + 6.2), {}),
          K = terrainHeight(j.x, j.z),
          se = terrainHeight(ee.x, ee.z);
        Math.abs(K - j.y) > 2.2 ||
          Math.abs(se - ee.y) > 2.2 ||
          Math.floor($ / 140) % 3 === 2 ||
          (F.push([j.x, K + 0.75, j.z, ee.x, se + 0.75, ee.z]), J.push([j.x, K, j.z]));
      }
      if (F.length) {
        const $ = new CylinderGeometry(0.26, 0.26, 1, 10);
        $.rotateX(Math.PI / 2);
        const W = new BoxGeometry(0.16, 0.9, 0.7);
        W.translate(0, 0.35, 0);
        const j = new InstancedMesh(
            $,
            new MeshStandardMaterial({
              color: bn === "ice" ? 10134443 : 9071178,
              roughness: 0.5,
              metalness: 0.8,
            }),
            F.length,
          ),
          ee = new InstancedMesh(
            W,
            new MeshStandardMaterial({
              color: 3815478,
              roughness: 0.8,
              metalness: 0.4,
            }),
            J.length,
          ),
          K = new Object3D(),
          se = new Vector3(),
          H = new Vector3();
        (F.forEach((q, D) => {
          (se.set(q[0], q[1], q[2]),
            H.set(q[3], q[4], q[5]),
            K.position.copy(se).add(H).multiplyScalar(0.5),
            K.lookAt(H),
            K.scale.set(1, 1, se.distanceTo(H) + 0.1),
            K.updateMatrix(),
            j.setMatrixAt(D, K.matrix));
        }),
          J.forEach((q, D) => {
            (K.position.set(q[0], q[1], q[2]), K.rotation.set(0, 0, 0), K.scale.set(1, 1, 1), K.updateMatrix(), ee.setMatrixAt(D, K.matrix));
          }),
          (j.castShadow = true),
          t.add(j, ee));
      }
    }
    {
      const F = track.length,
        J = bn === "ice",
        $ = new Color(J ? 11717350 : 14207156),
        W = (G, z, R, A, X, ie = 0, Q = {}) => {
          if (!G) return null;
          const ne = new Box3();
          G.forEach((ke) => ne.union(ke.geo.boundingBox));
          const re = ne.getSize(new Vector3()),
            de = ne.getCenter(new Vector3()),
            be = X / Math.max(re.x, re.z),
            Ce = new Group(),
            Me = new Group();
          Ce.position.set(-de.x, -ne.min.y, -de.z);
          for (const ke of G) {
            let Ue = ke.mat;
            if (Q.far) {
              Ue = new MeshBasicMaterial({
                map: ke.mat.map || null,
                fog: false,
              });
              const Pe = Q.far,
                Ne = $;
              ((Ue.onBeforeCompile = (tt) => {
                tt.fragmentShader = tt.fragmentShader.replace(
                  "#include <map_fragment>",
                  `#include <map_fragment>
 diffuseColor.rgb = mix(diffuseColor.rgb * 1.7, vec3(${Ne.r.toFixed(3)}, ${Ne.g.toFixed(3)}, ${Ne.b.toFixed(3)}) * 1.75, ${Pe.toFixed(2)});`,
                );
              }),
                (Ue.customProgramCacheKey = () => "tb-far-" + Pe));
            } else Q.sea && (Ue = addCaustics(ke.mat, uniforms, 1));
            const ze = new Mesh(ke.geo, Ue);
            ((ze.castShadow = !Q.far), (ze.receiveShadow = !Q.far), Ce.add(ze));
          }
          return (
            Me.add(Ce),
            Me.scale.setScalar(be),
            Me.rotation.set(Q.tiltX || 0, ie, Q.tiltZ || 0),
            Me.position.set(z, R - (Q.sink || 0), A),
            t.add(Me),
            typeof window < "u" && (window.__pieces ||= []).push([Q.tag || "", Math.round(z), Math.round(R), Math.round(A), Math.round(re.y * be)]),
            Me
          );
        },
        j = (G) => {
          let z = -1,
            R = null;
          for (let A = 0; A <= F; A += 10) {
            const X = A < F ? track.zone(A) : null;
            (X === G && z < 0 && (z = A), X !== G && z >= 0 && ((!R || A - z > R[1] - R[0]) && (R = [z, A]), (z = -1)));
          }
          return R ? (R[0] + R[1]) / 2 : null;
        },
        ee = j("land"),
        K = j("skim"),
        se = j("deep");
      let H = 0,
        q = 0,
        D = 0,
        ce = 0;
      for (let G = 0; G < F; G += 25) {
        const z = track.pos(G, 0, {});
        ((H += z.x), (q += z.z), D++);
      }
      ((H /= D), (q /= D));
      for (let G = 0; G < F; G += 25) {
        const z = track.pos(G, 0, {});
        ce = Math.max(ce, Math.hypot(z.x - H, z.z - q));
      }
      const he = (G, z) => [H + Math.cos(G) * (ce + z * 0.5 + 260), q + Math.sin(G) * (ce + z * 0.5 + 260)],
        Z = (G, z, R, A, X = 0.5) => {
          const ie = new Mesh(
            new SphereGeometry(X, 10, 8),
            new MeshBasicMaterial({
              color: new Color(A).multiplyScalar(5),
              toneMapped: false,
            }),
          );
          (ie.position.set(G, z, R), t.add(ie));
        },
        B = (G) => {
          if (!le.tower) return;
          const z = track.width(G) / 2 + 8,
            R = track.pos(G, -z, {}),
            A = track.pos(G, z, {}),
            X = terrainHeight(R.x, R.z),
            ie = terrainHeight(A.x, A.z);
          if (Math.abs(X - R.y) > 6 || Math.abs(ie - A.y) > 6) return;
          const Q = new Box3();
          le.tower.forEach((Pe) => Q.union(Pe.geo.boundingBox));
          const ne = Q.getSize(new Vector3()),
            re = 8,
            de = (ne.y * re) / Math.max(ne.x, ne.z),
            be = Math.max(X, ie) + de * 0.62;
          (W(le.tower, R.x, X, R.z, re, 0, {
            sink: 0.5,
            tag: "gate",
          }),
            W(le.tower, A.x, ie, A.z, re, 0, {
              sink: 0.5,
              tag: "gate",
            }));
          const Ce = new Vector3(R.x, be, R.z),
            Me = new Vector3(A.x, be, A.z),
            ke = Ce.distanceTo(Me),
            Ue = new MeshStandardMaterial({
              color: 4869458,
              roughness: 0.5,
              metalness: 0.8,
            });
          for (const Pe of [0, 2.6]) {
            const Ne = new Mesh(new BoxGeometry(0.5, 0.5, ke), Ue);
            (Ne.position.copy(Ce).add(Me).multiplyScalar(0.5), (Ne.position.y += Pe), Ne.lookAt(Me.x, be + Pe, Me.z), (Ne.castShadow = true), t.add(Ne));
          }
          const ze = Math.max(6, Math.round(ke / 3.2));
          for (let Pe = 0; Pe <= ze; Pe++) {
            const Ne = Pe / ze,
              tt = Ce.x + (Me.x - Ce.x) * Ne,
              Gt = Ce.z + (Me.z - Ce.z) * Ne;
            if ((Z(tt, be - 0.5, Gt, Pe % 2 ? 16756816 : 16773328, 0.28), Pe % 2 === 0 && Pe > 0 && Pe < ze)) {
              const fe = new Mesh(new BoxGeometry(0.18, 2.6, 0.18), Ue);
              (fe.position.set(tt, be + 1.3, Gt), t.add(fe));
            }
          }
          (Z(R.x, X + de + 0.6, R.z, 16722456, 0.7), Z(A.x, ie + de + 0.6, A.z, 16722456, 0.7));
        };
      if (!J && le.c_wall && cn !== "dunes") {
        const G = (Q, ne) => {
            if (!Q || !ne.length) return;
            const re = new Box3();
            Q.forEach((Me) => re.union(Me.geo.boundingBox));
            const de = re.getSize(new Vector3()),
              be = re.getCenter(new Vector3()),
              Ce = new Object3D();
            for (const Me of Q) {
              const ke = Me.geo.clone();
              (ke.translate(-be.x, -re.min.y, -be.z),
                ke.attributes.normal || ke.computeVertexNormals(),
                (Me.mat.envMapIntensity = 0.6),
                Me.mat.color.setRGB(1.34, 1.22, 1.08));
              const Ue = new InstancedMesh(ke, Me.mat, ne.length);
              (ne.forEach((ze, Pe) => {
                const Ne = ze.foot / Math.max(de.x, de.z);
                (Ce.position.set(ze.x, ze.y - (ze.sink || 0) * Ne * de.y, ze.z),
                  Ce.rotation.set(ze.tx || 0, ze.yaw, ze.tz || 0),
                  Ce.scale.set(Ne * (ze.sx || 1), Ne * (ze.tall || 1), Ne * (ze.sz || 1)),
                  Ce.updateMatrix(),
                  Ue.setMatrixAt(Pe, Ce.matrix),
                  ze.lum && Ue.setColorAt(Pe, new Color(ze.lum, ze.lum, ze.lum)));
              }),
                (Ue.castShadow = true),
                (Ue.receiveShadow = true),
                t.add(Ue));
            }
          },
          z = [],
          R = [],
          A = [],
          X = [];
        let ie = 0;
        for (let Q = 20; Q < F; Q += 17)
          if (track.zone(Q) === "land")
            for (const ne of [1, -1]) {
              const re = track.width(Q) / 2;
              let de = null;
              for (let Ne = re + 7; Ne < 75; Ne += 2) {
                const tt = track.pos(Q, ne * Ne, {});
                if (terrainHeight(tt.x, tt.z) - tt.y > 5) {
                  de = [Ne, tt];
                  break;
                }
              }
              if (!de) continue;
              const [be, Ce] = de,
                Me = track.pos(Q, 0, {}),
                ke = Math.atan2(Me.x - Ce.x, Me.z - Ce.z),
                Ue = (ie++ + (ne > 0 ? 0 : 2)) % 4,
                ze = track.pos(Q, ne * (be + 3), {}),
                Pe = terrainHeight(track.pos(Q, ne * (be - 3), {}).x, track.pos(Q, ne * (be - 3), {}).z);
              if (Ue === 0 || Ue === 1)
                z.push({
                  x: ze.x,
                  y: Pe,
                  z: ze.z,
                  foot: 26 + s() * 12,
                  yaw: ke + (s() - 0.5) * 0.3,
                  sink: 0.06,
                  tall: 0.9 + s() * 0.5,
                });
              else if (Ue === 2)
                R.push({
                  x: ze.x,
                  y: Pe,
                  z: ze.z,
                  foot: 20 + s() * 9,
                  yaw: ke + (s() - 0.5) * 0.3,
                  sink: 0.05,
                  tall: 0.9 + s() * 0.3,
                });
              else {
                const Ne = track.pos(Q, ne * (be - 1.5), {});
                s() < 0.5 &&
                  A.push({
                    x: Ne.x,
                    y: terrainHeight(Ne.x, Ne.z),
                    z: Ne.z,
                    foot: 5 + s() * s() * 9,
                    yaw: s() * 6.28,
                    sink: 0.15 + s() * 0.35,
                    tx: (s() - 0.5) * 0.7,
                    tz: (s() - 0.5) * 0.7,
                    sx: 0.7 + s() * 0.6,
                    sz: 0.7 + s() * 0.6,
                    tall: 0.6 + s() * 0.7,
                    lum: 0.86 + s() * 0.22,
                  });
              }
              if (ie % 9 === 4 && be > re + 22) {
                const Ne = track.pos(Q + 8, ne * (re + 13 + s() * (be - re - 20)), {}),
                  tt = terrainHeight(Ne.x, Ne.z);
                Math.abs(tt - Ne.y) < 2.5 &&
                  X.push({
                    x: Ne.x,
                    y: tt,
                    z: Ne.z,
                    foot: 6 + s() * 5,
                    yaw: s() * 6.28,
                    sink: 0.04,
                    tall: 0.8 + s() * 0.5,
                  });
              }
            }
        (G(le.c_wall, z),
          G(le.c_over, R),
          G(le.c_talus, A),
          G(le.c_pillar, X),
          typeof window < "u" && (window.__canyonPieces = [z.length, R.length, A.length, X.length]));
      }
      if (le.gtower)
        for (const G of [1, -1]) {
          const z = F - 30,
            R = track.width(z) / 2 + 13,
            A = track.pos(z, G * R, {}),
            X = terrainHeight(A.x, A.z);
          if (Math.abs(X - A.y) < 3 && X > 0.5) {
            W(le.gtower, A.x, X, A.z, 7, Math.atan2(A.tx, A.tz) + (G > 0 ? -1.57 : 1.57), {
              sink: 0.4,
              tag: "marshal",
            });
            break;
          }
        }
      if (ee !== null) {
        B(ee - 60);
        const G = F * 0.5,
          z = (((ee + G) % F) + F) % F;
        track.zone(z) === "land" && B(z);
      }
      if (J) {
        const G = K !== null ? K : ee;
        if (G !== null && le.rig) {
          const z = track.pos(G, 150, {});
          W(le.rig, z.x, Math.max(0, terrainHeight(z.x, z.z)), z.z, 50, 0.8, {
            sink: 20,
            tag: "rigIce",
          });
          for (const [R, A] of [
            [15, 15],
            [-15, 15],
            [15, -15],
            [-15, -15],
          ])
            Z(z.x + R, Math.max(0, terrainHeight(z.x, z.z)) + 9, z.z + A, 16756816, 0.6);
        }
        if (ee !== null && le.ship) {
          const z = (((ee + 90) % F) + F) % F,
            R = track.pos(z, -(track.width(z) / 2 + 24), {});
          W(le.ship, R.x, Math.max(0, terrainHeight(R.x, R.z)), R.z, 34, Math.atan2(R.tx, R.tz) + 0.9, {
            sink: 3.5,
            tiltZ: 0.22,
            tag: "shipIce",
          });
        }
      } else {
        if (K !== null && le.rig) {
          const G = track.pos((((K - 110) % F) + F) % F, 135, {});
          if (terrainHeight(G.x, G.z) < -1) {
            W(le.rig, G.x, 0, G.z, 46, 2.4, {
              sink: 19,
              tag: "rig2",
            });
            for (const [z, R] of [
              [14, 14],
              [-14, 14],
              [14, -14],
              [-14, -14],
            ])
              Z(G.x + z, 9, G.z + R, 16756816, 0.6);
            Z(G.x, 52, G.z, 16722456, 0.9);
          }
        }
        if (ee !== null && (le.gtower || le.tower)) {
          const G = track.pos(ee, 95, {});
          W(le.gtower || le.tower, G.x, terrainHeight(G.x, G.z), G.z, 13, 0.4, {
            sink: 1,
            tag: "tower",
          });
        }
        if (K !== null && le.stack)
          for (const [G, z, R, A] of [
            [0, 150, 62, 0.6],
            [140, -120, 40, 2.2],
            [-180, -210, 78, 4],
          ]) {
            const X = track.pos((((K + G) % F) + F) % F, z, {}),
              ie = terrainHeight(X.x, X.z);
            if (!(ie > 1.5)) {
              W(le.stack, X.x, Math.min(ie, -1), X.z, R, A, {
                sink: 2,
                tag: "stack",
              });
              {
                const Q = new Mesh(
                  new RingGeometry(R * 0.16, R * 0.46, 40, 1),
                  new MeshBasicMaterial({
                    map: md(),
                    color: new Color(2.2, 2.3, 2.3),
                    transparent: true,
                    opacity: 0.55,
                    depthWrite: false,
                  }),
                );
                ((Q.rotation.x = -Math.PI / 2), Q.position.set(X.x, 0.12, X.z), (Q.renderOrder = 2), t.add(Q));
              }
            }
          }
        if (K !== null && le.rig) {
          const G = track.pos((((K + 60) % F) + F) % F, -330, {});
          terrainHeight(G.x, G.z) < -1 &&
            W(le.rig, G.x, 0, G.z, 64, 1.1, {
              sink: 26,
              tag: "rig",
            });
        }
        if (se !== null && le.ship) {
          const G = track.pos(se, track.width(se) / 2 + 30, {});
          W(le.ship, G.x, terrainHeight(G.x, G.z), G.z, 28, Math.atan2(G.tx, G.tz) + 0.5, {
            sea: true,
            sink: 3,
            tiltZ: 0.32,
            tiltX: 0.08,
            tag: "ship",
          });
        }
        if (le.coralscan) {
          const G = [];
          for (let z = 0; z < F; z += 7)
            if (track.zone(z) === "deep")
              for (const R of [1, -1]) {
                if (s() < 0.35) continue;
                const A = track.pos(z + s() * 6, R * (track.width(z) / 2 + 3 + s() * s() * 34), {}),
                  X = terrainHeight(A.x, A.z);
                X > -3 || G.push([A.x, X, A.z, 1.6 + s() * s() * 3.4, s() * 6.28]);
              }
          if (G.length) {
            const z = new Box3();
            le.coralscan.forEach((ie) => z.union(ie.geo.boundingBox));
            const R = z.max.y - z.min.y,
              A = z.getCenter(new Vector3()),
              X = new Object3D();
            for (const ie of le.coralscan) {
              const Q = ie.geo.clone();
              Q.translate(-A.x, -z.min.y, -A.z);
              const ne = addCaustics(ie.mat, uniforms, 1);
              ne.side = DoubleSide;
              const re = new InstancedMesh(Q, ne, G.length);
              (G.forEach((de, be) => {
                (X.position.set(de[0], de[1] - 0.15, de[2]),
                  X.rotation.set(0, de[4], 0),
                  X.scale.setScalar(de[3] / R),
                  X.updateMatrix(),
                  re.setMatrixAt(be, X.matrix));
              }),
                t.add(re));
            }
          }
        }
        if (le.island || le.butte)
          for (const [G, z] of [
            [0.6, 1500],
            [3.4, 1100],
          ]) {
            const [R, A] = he(G, z);
            W(le.island || le.butte, R, 0, A, z, G, {
              far: le.island ? 0.22 : 0.3,
              sink: z * (le.island ? 0.012 : 0.035),
            });
            const X = new Mesh(
              new RingGeometry(z * 0.36, z * 0.5, 72, 1),
              new MeshBasicMaterial({
                color: 15923190,
                transparent: true,
                opacity: 0.5,
                depthWrite: false,
                fog: false,
              }),
            );
            ((X.rotation.x = -Math.PI / 2), (X.renderOrder = 6), X.position.set(R, at + 0.4, A), t.add(X));
          }
      }
      if (cn !== "island" && cn !== "ice") {
        const G = track.zone(0),
          z = 6;
        for (let R = 0; R < z; R++) {
          const A = ((R + 0.5) / z) * F,
            X = R % 2 ? 1 : -1,
            ie = track.width(A) / 2,
            Q = (ne) => {
              const re = track.pos(A, ne, {});
              return ((re.gy = terrainHeight(re.x, re.z)), (re.yaw = Math.atan2(re.tx, re.tz)), re);
            };
          if (G === "land") {
            if (R % 2 === 0) B(A);
            else if (le.gtower || le.tower) {
              const ne = Q(X * (ie + 15));
              Math.abs(ne.gy - ne.y) < 5 &&
                (W(le.gtower || le.tower, ne.x, ne.gy, ne.z, 9, ne.yaw + X * 1.57, {
                  sink: 0.5,
                  tag: "tower",
                }),
                Z(ne.x, ne.gy + 16, ne.z, 16722456, 0.6));
            }
            if (R % 3 === 1 && le.ship) {
              const ne = Q(-X * (ie + 24));
              Math.abs(ne.gy - ne.y) < 7 &&
                W(le.ship, ne.x, ne.gy, ne.z, 30, ne.yaw + 0.8, {
                  sink: 4.5,
                  tiltZ: 0.26,
                  tag: "wreck",
                });
            }
          } else if (G === "skim") {
            if (le.rig) {
              const ne = Q(X * (ie + 21));
              if (ne.gy < 0.4) {
                W(le.rig, ne.x, 0, ne.z, 24, R * 1.1, {
                  sink: 10,
                  tag: "rigS",
                });
                for (const [re, de] of [
                  [7, 7],
                  [-7, 7],
                  [7, -7],
                  [-7, -7],
                ])
                  Z(ne.x + re, 4.8, ne.z + de, 16756816, 0.4);
                Z(ne.x, 27, ne.z, 16722456, 0.7);
              } else
                ne.gy < 14 &&
                  (le.gtower || le.tower) &&
                  (W(le.gtower || le.tower, ne.x, ne.gy, ne.z, 9, ne.yaw + X * 1.57, {
                    sink: 0.6,
                    tag: "towerS",
                  }),
                  Z(ne.x, ne.gy + 16, ne.z, 16722456, 0.6));
            }
            if ((R % 2 === 0 && B(A), !J && le.stack)) {
              const ne = Q(-X * (ie + 26));
              if (ne.gy < 1.5) {
                W(le.stack, ne.x, Math.min(ne.gy, -1), ne.z, 26, R * 2.1, {
                  sink: 2,
                  tag: "stackS",
                });
                const re = new Mesh(
                  new RingGeometry(26 * 0.16, 26 * 0.46, 40, 1),
                  new MeshBasicMaterial({
                    map: md(),
                    color: new Color(2.2, 2.3, 2.3),
                    transparent: true,
                    opacity: 0.55,
                    depthWrite: false,
                  }),
                );
                ((re.rotation.x = -Math.PI / 2), re.position.set(ne.x, 0.12, ne.z), (re.renderOrder = 2), t.add(re));
              }
            }
            if (J && le.ship && R % 2 === 0) {
              const ne = Q(-X * (ie + 24));
              W(le.ship, ne.x, Math.max(0, ne.gy), ne.z, 32, ne.yaw + 0.9, {
                sink: 3.5,
                tiltZ: 0.22,
                tag: "shipS",
              });
            }
          } else if (R % 2 === 0 && le.ship) {
            const ne = Q(X * (ie + 17));
            W(le.ship, ne.x, ne.gy, ne.z, 28, ne.yaw + 0.5, {
              sea: true,
              sink: 3,
              tiltZ: 0.32,
              tiltX: 0.08,
              tag: "shipD",
            });
          } else if (le.rig) {
            const ne = Q(X * (ie + 22));
            W(le.rig, ne.x, 0, ne.z, 30, R * 1.3, {
              sea: true,
              sink: 12.5,
              tag: "rigD",
            });
            for (const [re, de] of [
              [9, 9],
              [-9, -9],
            ])
              Z(ne.x + re, Math.max(ne.gy + 3, -9), ne.z + de, 16756816, 0.45);
          }
        }
      }
      if (J && le.massif)
        for (const [G, z] of [
          [0.9, 1500],
          [2.9, 1300],
          [4.9, 1500],
        ]) {
          const [R, A] = he(G, z);
          W(le.massif, R, 0, A, z, G, {
            far: 0.35,
            sink: 14,
          });
        }
    }
    {
      const F = track.length,
        J = new MeshStandardMaterial({
          color: 4867908,
          roughness: 0.55,
          metalness: 0.6,
        }),
        $ = new LineBasicMaterial({
          color: 3815478,
          transparent: true,
          opacity: 0.7,
        });
      for (const [W, j, ee, K] of [
        [0.12, 1, 330, 210],
        [0.47, -1, 420, 260],
        [0.78, 1, 380, 180],
      ]) {
        const se = track.pos(W * F, j * ee, {}),
          H = Math.max(0, terrainHeight(se.x, se.z)),
          q = new Mesh(new CylinderGeometry(0.9, 3.4, K, 8), J);
        (q.position.set(se.x, H + K / 2, se.z), t.add(q));
        const D = [];
        for (let Z = 0; Z < 14; Z++) {
          const B = (Z / 14) * Math.PI * 2,
            G = H + K * (0.55 + 0.4 * ((Z % 3) / 2)),
            z = K * 0.42;
          D.push(se.x, G, se.z, se.x + Math.cos(B) * z, H, se.z + Math.sin(B) * z);
        }
        const ce = new BufferGeometry();
        (ce.setAttribute("position", new Float32BufferAttribute(D, 3)), t.add(new LineSegments(ce, $)));
        const he = new Mesh(
          new SphereGeometry(1.6, 8, 6),
          new MeshBasicMaterial({
            color: new Color(1, 0.2, 0.1).multiplyScalar(5),
            toneMapped: false,
          }),
        );
        (he.position.set(se.x, H + K + 1, se.z), t.add(he));
      }
    }
  }
  {
    const te = [],
      F = [],
      J = [];
    for (let re = 20; re < track.length; re += 46) {
      const de = track.zone(re),
        be = track.width(re) / 2,
        Ce = Math.floor(re / 46) % 2 ? 1 : -1;
      if (de === "land" && !le.face) {
        const Me = track.pos(re, Ce * (be + 2.2), {});
        te.push([Me.x, Me.y, Me.z, Math.atan2(Me.tx, Me.tz), Ce]);
      }
      if (de === "deep") {
        for (let Me = 0; Me < 2; Me++) {
          const ke = track.pos(re + s() * 40, (s() - 0.5) * (be * 2 + 50), {});
          F.push([ke.x, ke.z, 2 + s() * 4, s() * 6.28]);
        }
        for (const Me of [1, -1])
          if (bn !== "ice" && s() < 0.85) {
            const ke = track.pos(re + s() * 30, Me * (be + 3 + s() * 9), {});
            J.push([ke.x, Math.min(-2.5, ke.y + 2.5 + s() * 4), ke.z]);
          }
      }
    }
    const $ = new MeshStandardMaterial({
        color: 3817287,
        roughness: 0.45,
        metalness: 0.9,
      }),
      W = new CylinderGeometry(0.14, 0.2, 8.5, 8);
    W.translate(0, 4.25, 0);
    const j = new BoxGeometry(0.14, 0.14, 3);
    j.translate(0, 8.4, 1.4);
    const ee = new BoxGeometry(0.5, 0.12, 1.1);
    ee.translate(0, 8.28, 2.5);
    const K = new InstancedMesh(W, $, te.length),
      se = new InstancedMesh(j, $, te.length),
      H = new InstancedMesh(
        ee,
        new MeshBasicMaterial({
          color: new Color(1, 0.82, 0.5).multiplyScalar(5),
          toneMapped: false,
        }),
        te.length,
      );
    (te.forEach((re, de) => {
      (o.set(0, re[3] + (re[4] > 0 ? Math.PI / 2 : -Math.PI / 2), 0),
        r.setFromEuler(o),
        a.compose(c.set(re[0], re[1] - 1, re[2]), r, l.set(1, 1, 1)),
        K.setMatrixAt(de, a),
        se.setMatrixAt(de, a),
        H.setMatrixAt(de, a));
    }),
      (K.castShadow = se.castShadow = true),
      t.add(K, se, H));
    const q = new CylinderGeometry(0.6, 1, 1, 10, 1, true);
    q.translate(0, -0.5, 0);
    const D = new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uTime: uniforms.uTime,
        },
        vertexShader:
          "varying float vY; varying float vPh; varying float vF; void main(){ vY = -position.y; vPh = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vec3 n = normalMatrix * mat3(instanceMatrix) * vec3(normal.x, 0.0, normal.z); float nl = length(n), ml = length(mv.xyz); vF = (nl > 1e-6 && ml > 1e-6) ? abs(dot(n / nl, -mv.xyz / ml)) : 0.0; gl_Position = projectionMatrix * mv; }",
        fragmentShader:
          "uniform float uTime; varying float vY; varying float vPh; varying float vF; void main(){ float a = (1.0 - vY) * (1.0 - vY) * smoothstep(0.0, 0.3, vY) * (0.5 + 0.5 * sin(uTime * 0.7 + vPh)) * pow(clamp(vF, 0.0, 1.0), 5.0); if (!(a >= 0.0) || !(a <= 4.0)) a = 0.0; gl_FragColor = vec4(vec3(0.35, 0.95, 0.9) * a * 0.09, 1.0); }",
      }),
      ce = new InstancedMesh(q, D, F.length);
    (F.forEach((re, de) => {
      const be = terrainHeight(re[0], re[1]),
        Ce = Math.max(4, -be);
      (o.set(0.12 * Math.sin(re[3]), re[3], 0.12 * Math.cos(re[3])),
        r.setFromEuler(o),
        a.compose(c.set(re[0], 0, re[1]), r, l.set(re[2] * (1 + Ce * 0.08), Ce, re[2] * (1 + Ce * 0.08))),
        ce.setMatrixAt(de, a));
    }),
      (ce.renderOrder = 6),
      (ce.frustumCulled = false),
      t.add(ce));
    const he = new SphereGeometry(1, 12, 10);
    he.scale(0.055, 0.115, 0.32);
    {
      const re = he.attributes.position;
      for (let de = 0; de < re.count; de++) {
        const be = re.getZ(de);
        be < 0 && re.setXYZ(de, re.getX(de) * (1 + be * 3.2), re.getY(de) * (1 + be * 3), be);
      }
    }
    const Z = (re) => {
        const de = new BufferGeometry();
        return (
          de.setAttribute("position", new Float32BufferAttribute(re, 3)),
          de.setAttribute(
            "normal",
            new Float32BufferAttribute(
              re.map((be, Ce) => (Ce % 3 === 0 ? 1 : 0)),
              3,
            ),
          ),
          de.setAttribute("uv", new Float32BufferAttribute(new Array((re.length / 3) * 2).fill(0.5), 2)),
          de.toNonIndexed()
        );
      },
      B = mergeGeometries([
        he.toNonIndexed(),
        Z([0, 0, -0.27, 0, 0.16, -0.5, 0, 0, -0.4, 0, 0, -0.27, 0, 0, -0.4, 0, -0.16, -0.5]),
        Z([0, 0.1, 0.09, 0, 0.2, -0.08, 0, 0.09, -0.12]),
      ]);
    {
      const re = B.attributes.position,
        de = new Float32Array(re.count * 3);
      for (let be = 0; be < re.count; be++) {
        const Ce = 0.45 + 0.85 * ht(0.05, -0.07, re.getY(be));
        de[be * 3] = de[be * 3 + 1] = de[be * 3 + 2] = Ce;
      }
      B.setAttribute("color", new BufferAttribute(de, 3));
    }
    const G = new MeshStandardMaterial({
      color: 16777215,
      vertexColors: true,
      roughness: 0.3,
      metalness: 0.35,
      emissive: 399388,
      side: DoubleSide,
    });
    G.onBeforeCompile = (re) => {
      ((re.uniforms.uTime = uniforms.uTime),
        (re.vertexShader = re.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
uniform float uTime;
attribute vec3 aSwim;`,
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
          float fa = uTime * aSwim.y + aSwim.z; float fc = cos(fa), fs = sin(fa);
          transformed.x += sin(uTime * 9.0 + transformed.z * 10.0 + aSwim.z) * 0.035 * (0.2 - transformed.z);
          vec3 fp = transformed + vec3(aSwim.x, sin(fa * 2.3 + aSwim.z) * 0.6, 0.0);
          transformed = vec3(fp.x * fc + fp.z * fs, fp.y, -fp.x * fs + fp.z * fc);`,
          )));
    };
    const z = jt ? 28 : 70,
      R = new InstancedMesh(B, G, J.length * z),
      A = new Float32Array(J.length * z * 3);
    let X = 0;
    for (const re of J) {
      const de = s();
      for (let be = 0; be < z; be++) {
        const Ce = 0.7 + s() * 0.7;
        (o.set(0, (s() - 0.5) * 0.9, 0),
          r.setFromEuler(o),
          a.compose(c.set(re[0], re[1] + (s() - 0.5) * 3.5, re[2]), r, l.set(Ce, Ce, Ce)),
          R.setMatrixAt(X, a),
          R.setColorAt(X, new Color().setHSL(de < 0.35 ? 0.12 + s() * 0.04 : 0.56 + s() * 0.05, de < 0.35 ? 0.55 : 0.3, 0.62 + s() * 0.12)),
          A.set([1.5 + s() * s() * 7, (0.25 + s() * 0.35) * (de < 0.5 ? 1 : -1), s() * 6.28], X * 3),
          X++);
      }
    }
    (B.setAttribute("aSwim", new InstancedBufferAttribute(A, 3)), (R.frustumCulled = false), t.add(R));
    const ie = track.pos(0, 0, {});
    track.width(0) / 2;
    const Q = Math.atan2(ie.tx, ie.tz),
      ne = canvasTex(512, (re, de) => {
        (re.clearRect(0, 0, de, de), (re.fillStyle = "#fff"));
        {
          let be = 92;
          do ((re.font = "italic 800 " + be + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'), (be -= 4));
          while (be > 30 && re.measureText("AERORACER").width > de - 56);
        }
        ((re.textAlign = "center"),
          re.fillText("AERORACER", de / 2, 150),
          (re.font = '700 34px "Avenir Next Condensed","Arial Narrow",sans-serif'),
          re.fillText("O R R E N   S H O A L S   L E A G U E", de / 2, 205),
          re.fillRect(40, 232, de - 80, 5));
      });
    for (const re of [0, Math.PI]) {
      const de = new Mesh(
          new PlaneGeometry(22, 22),
          new MeshBasicMaterial({
            map: ne,
            color: new Color(0.25, 0.9, 1).multiplyScalar(2.2),
            transparent: true,
            blending: AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
          }),
        ),
        be = new Group();
      (be.add(de), (de.position.y = 12), be.position.set(ie.x + ie.tx * 60, ie.y + 4, ie.z + ie.tz * 60), (be.rotation.y = Q + re), t.add(be));
    }
  }
  return t;
}
export function buildSky(i, value = new Vector3(0.5, 0.4, 0.36)) {
  const t = new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uSun: {
          value: i.clone(),
        },
        uTime: {
          value: 0,
        },
        uUnder: {
          value: 0,
        },
        uWx: {
          value: new Vector3(),
        },
        uVista: {
          value,
        },
        uNight: {
          value: 0,
        },
      },
      vertexShader:
        "varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }",
      fragmentShader: `
      uniform vec3 uSun, uWx, uVista; uniform float uTime, uUnder, uNight; varying vec3 vD;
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
        { // cirrus (2026-11-19): long ice-cloud streaks high up, so an open sky over the sea is not one empty gradient
          vec2 cu = vec2(uv.x * 0.42 + uv.y * 0.3, uv.y * 2.4 - uv.x * 0.5); float ci = smoothstep(0.42, 0.78, fb(cu * 1.2 + 20.0) * 0.7 + fb(cu * 4.1 + 3.0) * 0.3) * smoothstep(0.07, 0.4, d.y);
          col = mix(col, cl * 0.95, ci * 0.3 * (1.0 - c)); }
        col = mix(col, vec3(0.66, 0.84, 0.94) * 1.25, smoothstep(0.0, -0.08, d.y));
        { // the far shore (2026-11-18): two hazed ranges standing on the horizon, so every look has distance in it
          vec2 az = normalize(d.xz + 1e-5);
          float r1 = 0.010 + 0.075 * fb(az * 2.3 + 3.1) * smoothstep(0.30, 0.62, fb(az * 0.9 + 11.0));
          float r2 = 0.004 + 0.034 * fb(az * 4.1 + 7.7) * smoothstep(0.25, 0.55, fb(az * 1.3 + 2.0));
          vec3 haze = col; float lit = 0.75 + 0.5 * clamp(dot(vec3(az.x, 0.0, az.y), uSun), -1.0, 1.0) * -1.0 * 0.4;
          col = mix(col, mix(haze, uVista * 1.15 * lit, 0.22), smoothstep(r1 + 0.003, r1 - 0.003, d.y) * step(-0.02, d.y));
          col = mix(col, mix(haze, uVista * 0.95 * lit, 0.40), smoothstep(r2 + 0.002, r2 - 0.002, d.y) * step(-0.02, d.y));
        }
        // dusk: warm low sun, violet zenith
        vec3 dk = mix(vec3(1.25, 0.56, 0.26), vec3(0.16, 0.14, 0.36), pow(y, 0.42)) + vec3(1.0, 0.5, 0.2) * pow(sd, 5.0) * 0.6 + cl * c * 0.25 * vec3(1.2, 0.7, 0.6);
        col = mix(col, dk, uWx.y);
        // overcast: layered grey cloud deck, darker toward the storm, lit from inside by lightning
        float deck = fb(uv * 0.9 + uTime * 0.012) * 0.6 + fb(uv * 2.6 - uTime * 0.02) * 0.4;
        vec3 oc = mix(vec3(0.42, 0.46, 0.5), vec3(0.16, 0.18, 0.22), smoothstep(0.3, 0.75, deck)) * (1.0 - 0.45 * uWx.x) + vec3(0.9, 0.95, 1.0) * uWx.z * (0.5 + deck);
        col = mix(col, mix(oc, vec3(0.5, 0.54, 0.58), smoothstep(0.25, 0.0, d.y)), min(1.0, uWx.x * 1.15));
        if (uNight > 0.01) {            // night (2026-11-20): a deep blue vault, stars that thin toward the horizon, the moon where the sun would be; cloud and far shore stay as dim shapes
          vec3 nb = mix(vec3(0.030, 0.045, 0.085), vec3(0.004, 0.008, 0.024), pow(y, 0.5));
          vec3 sdir = d * 190.0, sc = floor(sdir); float st = h2(sc.xy + sc.z * 17.0), tw = 0.75 + 0.25 * sin(uTime * 2.0 + st * 90.0);
          float star = step(0.9965, st) * smoothstep(0.42, 0.0, length(fract(sdir) - 0.5)) * smoothstep(0.03, 0.3, d.y) * (1.0 - min(1.0, uWx.x * 1.3)) * (1.0 - c * 0.9);
          vec3 moon = vec3(0.86, 0.92, 1.0) * (smoothstep(0.99955, 0.9997, dot(d, uSun)) * 2.6 + pow(sd, 90.0) * 0.16 + pow(sd, 8.0) * 0.05) * (1.0 - min(1.0, uWx.x) * 0.85);
          vec3 nc = nb + dot(col, vec3(0.3333)) * vec3(0.035, 0.045, 0.07) + vec3(0.9, 0.95, 1.0) * star * tw * 1.6 + moon + vec3(0.9, 0.95, 1.0) * uWx.z * 0.6;
          col = mix(col, nc, uNight); }
        if (uUnder > 0.5) {
          vec3 fogc = vec3(0.0116, 0.175, 0.246) * (1.0 - 0.8 * uNight);                     // linear value of the sea fog colour
          float up = smoothstep(0.0, 0.85, d.y);
          vec2 q = d.xz / (abs(d.y) + 0.25);
          float rays = pow(fb(vec2(q.x * 2.2 + uTime * 0.05, q.y * 0.6)), 3.0) * smoothstep(0.05, 0.6, d.y);
          float ripple = fb(q * 3.0 + uTime * 0.12);
          col = mix(fogc, vec3(0.20, 0.62, 0.66) * 1.4, up) + vec3(0.35, 0.8, 0.75) * rays * 1.8 + vec3(0.5, 0.9, 0.9) * smoothstep(0.55, 0.9, ripple) * up * 0.5;
          col = mix(col, fogc * 0.8, smoothstep(0.0, -0.6, d.y));
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
    }),
    n = new Mesh(new SphereGeometry(4e3, 32, 16), t);
  return ((n.frustumCulled = false), (n.renderOrder = -10), n);
}
{
  const i = new Vector3().setFromSphericalCoords(1, MathUtils.degToRad(63), MathUtils.degToRad(215)),
    e = ShaderChunk,
    t = (u) => u.toFixed(5),
    n = e.fog_pars_vertex,
    s = e.fog_vertex,
    a = e.fog_pars_fragment,
    r = e.fog_fragment,
    o = n.replace("varying float vFogDepth;", "varying float vFogDepth; varying vec3 vFogDir;"),
    l = s.replace("vFogDepth = - mvPosition.z;", "vFogDepth = - mvPosition.z; vFogDir = (vec4(mvPosition.xyz, 0.0) * viewMatrix).xyz;"),
    c = a.replace("varying float vFogDepth;", "varying float vFogDepth; varying vec3 vFogDir;"),
    h = r.replace(
      "gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );",
      `float tbSd = max(dot(normalize(vFogDir), vec3(${t(i.x)}, ${t(i.y)}, ${t(i.z)})), 0.0);
    vec3 tbFog = fogColor * (1.0 + 0.32 * pow(tbSd, 3.0)) + vec3(0.30, 0.19, 0.07) * pow(tbSd, 8.0) * step(0.4, fogColor.r);
    gl_FragColor.rgb = mix( gl_FragColor.rgb, tbFog, fogFactor );`,
    );
  o !== n && l !== s && c !== a && h !== r
    ? ((e.fog_pars_vertex = o), (e.fog_vertex = l), (e.fog_pars_fragment = c), (e.fog_fragment = h))
    : console.warn("fog chunks not patched: this three.js version words them differently");
}
const ra = [];
const fl = [];
const J1 = new Matrix4();
const Gw = new Vector3(0, 0, 0);
let J2 = null;
function qo(i, e) {
  if (((e = e.filter((a) => a[1] > at + 0.2)), !e.length || typeof document > "u")) return;
  if (!J2) {
    const a = document.createElement("canvas");
    a.width = a.height = 64;
    const r = a.getContext("2d"),
      o = r.createRadialGradient(32, 32, 3, 32, 32, 31);
    (o.addColorStop(0, "rgba(0,0,0,0.62)"),
      o.addColorStop(0.55, "rgba(0,0,0,0.3)"),
      o.addColorStop(1, "rgba(0,0,0,0)"),
      (r.fillStyle = o),
      r.fillRect(0, 0, 64, 64),
      (J2 = new CanvasTexture(a)));
  }
  const t = new PlaneGeometry(2, 2);
  t.rotateX(-Math.PI / 2);
  const n = new InstancedMesh(
      t,
      new MeshBasicMaterial({
        map: J2,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      e.length,
    ),
    s = new Matrix4();
  (e.forEach((a, r) => {
    (s.makeScale(a[3], 1, a[3]), s.setPosition(a[0], a[1] + 0.08, a[2]), n.setMatrixAt(r, s));
  }),
    (n.renderOrder = 1),
    i.add(n));
}
let jt = false;
const Ui = (i, e) => (e >= 1 ? i : i.filter((t, n) => (n * 0.618034) % 1 < e));
const t0 = (i, e = 0.5) => (jt ? Ui(i, e) : i);
function Hw(i, e, t, n, s) {
  const a = Math.hypot(e.x, e.z),
    r = new Vector3(-e.x, -Math.max(e.y, a * 0.6), -e.z).normalize(),
    o = new Matrix4(),
    l = new Matrix4(),
    c = new Vector3(),
    h = new Box3(),
    u = new Vector3(),
    f = [],
    d = new Set(n),
    m = (g, p) => {
      h.copy(p).applyMatrix4(g);
      const x = h.max.y - h.min.y;
      if (!(x > 0.15) || x > 14 || h.max.y < at - 0.1) return null;
      h.getCenter(u);
      const v = Math.max(h.max.x - h.min.x, h.max.z - h.min.z) / 2;
      if (v > 6.5 || (v < 0.3 && x < 2) || (x > 5.2 && v > 0.7)) return null;
      const M = terrainHeight(u.x, u.z);
      let k = M,
        P = 2;
      if (((k > h.min.y - 6 && k < h.min.y + 0.6 * x) || (k = h.min.y + 0.12 * x), M < at - 0.05)) ((k = at), c.set(0, 1, 0), (P = 6));
      else {
        const y = terrainHeight(u.x + 1.5, u.z) - terrainHeight(u.x - 1.5, u.z),
          _ = terrainHeight(u.x, u.z + 1.5) - terrainHeight(u.x, u.z - 1.5);
        (c.set(-y / (2 * 1.5), 1, -_ / (2 * 1.5)).normalize(), c.y > 0.7 || c.set(0, 1, 0));
      }
      const w = c.dot(r),
        T = c.x * u.x + c.y * (k + 0.05) + c.z * u.z;
      if (P === 2) {
        const S = (h.max.y - k) / -r.y,
          y = Math.hypot(r.x, r.z) || 1,
          _ = (-r.z / y) * v,
          C = (r.x / y) * v;
        for (const [E, I] of [
          [0.5, 0],
          [1, 0],
          [0.6, 1],
          [0.6, -1],
          [0, 1],
          [0, -1],
        ]) {
          const L = u.x + r.x * S * E + _ * I,
            U = u.z + r.z * S * E + C * I,
            O = (T - c.x * L - c.z * U) / c.y;
          if (Math.abs(terrainHeight(L, U) - O) > 0.55) return null;
        }
      }
      return (
        l.set(
          1 - (r.x * c.x) / w,
          (-r.x * c.y) / w,
          (-r.x * c.z) / w,
          (r.x * T) / w,
          (-r.y * c.x) / w,
          1 - (r.y * c.y) / w,
          (-r.y * c.z) / w,
          (r.y * T) / w,
          (-r.z * c.x) / w,
          (-r.z * c.y) / w,
          1 - (r.z * c.z) / w,
          (r.z * T) / w,
          0,
          0,
          0,
          1,
        ),
        P
      );
    },
    b = [];
  (i.updateMatrixWorld(true),
    i.traverse((g) => {
      if (!g.isMesh || !g.visible || !g.geometry || g.userData.road || g.isSkinnedMesh) return;
      const p = g.material;
      if (!p || (Array.isArray(p) && !p.length)) return;
      const x = Array.isArray(p) ? p[0] : p;
      if (x.transparent || x.alphaTest > 0 || x.isShaderMaterial || x.isMeshBasicMaterial || !(g.castShadow || d.has(g))) return;
      const v = g.geometry;
      (v.index ? v.index.count : v.attributes.position.count) / 3 > 6e4 || b.push(g);
    }));
  for (const g of b) {
    const p = g.geometry;
    if ((p.boundingBox || p.computeBoundingBox(), g.isInstancedMesh)) {
      const x = [],
        v = [];
      let M = 0;
      for (let w = 0; w < g.count; w++) {
        (g.getMatrixAt(w, o), o.premultiply(g.matrixWorld));
        const T = m(o, p.boundingBox);
        T !== null && (x.push(new Matrix4().multiplyMatrices(l, o)), T === 6 && M++, v.push(w));
      }
      if (!x.length || x.length < g.count * 0.5) continue;
      const k = d.has(g),
        P = new InstancedMesh(p, t, k ? g.count : x.length);
      if (k) {
        const w = new Matrix4().makeScale(0, 0, 0);
        for (let T = 0; T < g.count; T++) P.setMatrixAt(T, w);
        v.forEach((T, S) => P.setMatrixAt(T, x[S]));
      } else x.forEach((w, T) => P.setMatrixAt(T, w));
      ((P.renderOrder = M > x.length / 2 ? 6 : 2),
        P.renderOrder === 6 && (P.material = s),
        (P.castShadow = P.receiveShadow = false),
        (P.userData = {
          flat: true,
        }),
        P.computeBoundingSphere(),
        (P.frustumCulled = true),
        f.push([P, g]),
        (g.castShadow = false));
    } else {
      const x = m(g.matrixWorld, p.boundingBox);
      if (x === null) continue;
      const v = new Mesh(p, t);
      ((v.matrixAutoUpdate = false),
        v.matrix.multiplyMatrices(l, g.matrixWorld),
        v.matrixWorld.copy(v.matrix),
        (v.renderOrder = x),
        x === 6 && (v.material = s),
        (v.castShadow = v.receiveShadow = false),
        (v.frustumCulled = false),
        (v.userData = {
          flat: true,
        }),
        f.push([v, g]),
        (g.castShadow = false));
    }
  }
  for (const [flatTwin, p] of f)
    (i.add(flatTwin),
      d.has(p) &&
        (p.userData = {
          ...p.userData,
          flatTwin,
        }));
  return f.filter(([, g]) => d.has(g)).map(([g]) => g);
}
const Vw = new Color();
function Ww(i) {
  const e = /* @__PURE__ */ new Map();
  for (const t of i.children.slice()) {
    if (!t.isMesh || t.isInstancedMesh || t.isSkinnedMesh || Array.isArray(t.material) || t.children.length || t.userData.keep) continue;
    const n = t.material.uuid + "|" + (t.castShadow ? 1 : 0) + (t.receiveShadow ? 1 : 0) + "|" + t.renderOrder;
    let s = e.get(n);
    (s || e.set(n, (s = [])), s.push(t));
  }
  for (const t of e.values()) {
    if (t.length < 2) continue;
    const n = Object.keys(t[0].geometry.attributes).filter((o) =>
      t.every((l) => l.geometry.attributes[o] && l.geometry.attributes[o].itemSize === t[0].geometry.attributes[o].itemSize),
    );
    if (!n.includes("position")) continue;
    const s = t.map((o) => {
      o.updateMatrix();
      let l = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const c of Object.keys(l.attributes)) n.includes(c) || l.deleteAttribute(c);
      return ((l.morphAttributes = {}), l.applyMatrix4(o.matrix), l);
    });
    let a = null;
    try {
      a = mergeGeometries(s);
    } catch {
      a = null;
    }
    if (!a) continue;
    const r = new Mesh(a, t[0].material);
    ((r.castShadow = t[0].castShadow), (r.receiveShadow = t[0].receiveShadow), (r.renderOrder = t[0].renderOrder), i.add(r));
    for (const o of t) i.remove(o);
  }
  return i;
}
let zh = [];
let Uh = [];
const Q2 = /* @__PURE__ */ new Map();
function Nh(i, e) {
  const t = i.uuid + ":" + e;
  if (Q2.has(t)) return Q2.get(t);
  let n = null;
  if (i.index && !(i.groups && i.groups.length > 1) && !(i.morphAttributes && i.morphAttributes.position)) {
    i.boundingBox || i.computeBoundingBox();
    const a = i.boundingBox,
      r = Math.max(a.max.x - a.min.x, a.max.y - a.min.y, a.max.z - a.min.z) / e || 1,
      o = i.attributes.position,
      l = o.count,
      c = /* @__PURE__ */ new Map(),
      h = new Uint32Array(l),
      u = [];
    for (let m = 0; m < l; m++) {
      const b = Math.floor((o.getX(m) - a.min.x) / r) + Math.floor((o.getY(m) - a.min.y) / r) * 1024 + Math.floor((o.getZ(m) - a.min.z) / r) * 1048576;
      let g = c.get(b);
      (g === void 0 && ((g = u.length), c.set(b, g), u.push(m)), (h[m] = g));
    }
    const f = i.index.array,
      d = [];
    for (let m = 0; m < f.length; m += 3) {
      const b = h[f[m]],
        g = h[f[m + 1]],
        p = h[f[m + 2]];
      b !== g && g !== p && b !== p && d.push(b, g, p);
    }
    if (d.length >= 12 && d.length < f.length * 0.6) {
      n = new BufferGeometry();
      for (const m in i.attributes) {
        const b = i.attributes[m],
          g = b.itemSize,
          p = new Float32Array(u.length * g);
        for (let x = 0; x < u.length; x++) for (let v = 0; v < g; v++) p[x * g + v] = b.getComponent(u[x], v);
        n.setAttribute(m, new BufferAttribute(p, g));
      }
      (n.setIndex(d), (n.boundingBox = a.clone()), i.boundingSphere || i.computeBoundingSphere(), (n.boundingSphere = i.boundingSphere.clone()));
    }
  }
  return (Q2.set(t, n), n);
}
function qw(i, e) {
  ((zh = []), (Uh = []));
  const t = [],
    n = [];
  i.traverse((h) => {
    if (!(e.has(h) || !h.visible))
      if (h.isInstancedMesh) {
        const u = ((h.geometry.index ? h.geometry.index.count : h.geometry.attributes.position.count) / 3) * h.count;
        (h.count > 40 || (h.count >= 4 && u > 12e3)) && t.push(h);
      } else h.isMesh && h.frustumCulled && h.geometry.index && h.geometry.index.count > 3e5 && !h.isSkinnedMesh && n.push(h);
  });
  const s = new Matrix4(),
    a = new Vector3(),
    r = new Color(),
    o = 250;
  for (const h of t) {
    const u = /* @__PURE__ */ new Map();
    for (let f = 0; f < h.count; f++) {
      (h.getMatrixAt(f, s), a.setFromMatrixPosition(s));
      const d = Math.floor(a.x / o) + "," + Math.floor(a.z / o);
      let m = u.get(d);
      (m || u.set(d, (m = [])), m.push(f));
    }
    if (!(u.size < 2)) {
      for (const f of u.values()) {
        const d = new InstancedMesh(h.geometry, h.material, f.length);
        (f.forEach((m, b) => {
          (h.getMatrixAt(m, s), d.setMatrixAt(b, s), h.instanceColor && (h.getColorAt(m, r), d.setColorAt(b, r)));
        }),
          d.position.copy(h.position),
          d.quaternion.copy(h.quaternion),
          d.scale.copy(h.scale),
          (d.castShadow = h.castShadow),
          (d.receiveShadow = h.receiveShadow),
          (d.renderOrder = h.renderOrder),
          (d.layers.mask = h.layers.mask),
          (d.userData = h.userData),
          (d.customDepthMaterial = h.customDepthMaterial),
          (d.matrixAutoUpdate = h.matrixAutoUpdate),
          d.matrix.copy(h.matrix),
          d.computeBoundingSphere(),
          (d.boundingSphere.radius += 8),
          (d.frustumCulled = true),
          h.parent.add(d));
        {
          h.geometry.boundingSphere || h.geometry.computeBoundingSphere();
          let m = 0;
          for (let v = 0; v < d.count; v++) {
            d.getMatrixAt(v, s);
            const M = s.elements;
            m = Math.max(m, Math.hypot(M[0], M[1], M[2]), Math.hypot(M[4], M[5], M[6]), Math.hypot(M[8], M[9], M[10]));
          }
          const b = h.geometry.boundingSphere.radius * m,
            cullable = b < 9 || !!h.userData.flat;
          d.updateMatrixWorld(true);
          const p = d.boundingSphere.center.clone().applyMatrix4(d.matrixWorld);
          if (
            (cullable &&
              zh.push({
                m: d,
                c: p,
                r: d.boundingSphere.radius,
                d: h.userData.flat ? 130 : Math.max(220, b * 170),
              }),
            (h.geometry.index ? h.geometry.index.count : h.geometry.attributes.position.count) / 3 >= 400 && !h.userData.flat && !Array.isArray(h.material))
          ) {
            const v = Nh(h.geometry, 12),
              M = Nh(h.geometry, 6) || v;
            if (v) {
              const k = (P, w) => {
                const T = new InstancedMesh(P, h.material, d.count);
                return (
                  (T.instanceMatrix = d.instanceMatrix),
                  d.instanceColor && (T.instanceColor = d.instanceColor),
                  T.position.copy(d.position),
                  T.quaternion.copy(d.quaternion),
                  T.scale.copy(d.scale),
                  (T.matrixAutoUpdate = d.matrixAutoUpdate),
                  T.matrix.copy(d.matrix),
                  (T.castShadow = w && d.castShadow),
                  (T.receiveShadow = d.receiveShadow),
                  (T.renderOrder = d.renderOrder),
                  (T.layers.mask = d.layers.mask),
                  (T.customDepthMaterial = d.customDepthMaterial),
                  (T.boundingSphere = d.boundingSphere.clone()),
                  (T.frustumCulled = true),
                  (T.visible = false),
                  (T.userData = {
                    lod: true,
                  }),
                  h.parent.add(T),
                  T
                );
              };
              Uh.push({
                hi: d,
                l1: k(v, true),
                l2: M === v ? null : k(M, false),
                c: p,
                r: d.boundingSphere.radius,
                d1: Math.max(60, b * 20),
                d2: Math.max(200, b * 55),
                cullable,
              });
            }
          }
        }
      }
      (h.parent.remove(h), h.dispose());
    }
  }
  const l = 640,
    c = new Vector3();
  for (const h of n) {
    const u = h.geometry,
      f = u.index.array,
      d = u.attributes.position,
      m = /* @__PURE__ */ new Map();
    for (let b = 0; b < f.length; b += 3) {
      const g = f[b],
        p = Math.floor(d.getX(g) / l) + "," + Math.floor(d.getZ(g) / l);
      let x = m.get(p);
      (x || m.set(p, (x = [])), x.push(f[b], f[b + 1], f[b + 2]));
    }
    if (!(m.size < 2)) {
      for (const b of m.values()) {
        const g = new BufferGeometry();
        for (const v in u.attributes) g.setAttribute(v, u.attributes[v]);
        g.setIndex(b);
        const p = new Box3();
        for (let v = 0; v < b.length; v++) p.expandByPoint(c.fromBufferAttribute(d, b[v]));
        ((g.boundingBox = p), (g.boundingSphere = p.getBoundingSphere(new Sphere())));
        const x = new Mesh(g, h.material);
        ((x.castShadow = h.castShadow),
          (x.receiveShadow = h.receiveShadow),
          (x.renderOrder = h.renderOrder),
          (x.userData = h.userData),
          (x.matrixAutoUpdate = h.matrixAutoUpdate),
          x.matrix.copy(h.matrix),
          x.position.copy(h.position),
          x.quaternion.copy(h.quaternion),
          x.scale.copy(h.scale),
          h.parent.add(x));
      }
      h.parent.remove(h);
    }
  }
}
export function Xw(i, e, t = {}) {
  jt = !!t.lite;
  const scene = new Scene(),
    uniforms = {
      uTime: {
        value: 0,
      },
      uSun: {
        value: new Vector3(),
      },
      uGroundWet: {
        value: 0.25,
      },
    },
    a = {
      dawn: {
        el: 8,
        az: 100,
        sun: 0.72,
        hemi: 0.8,
        env: 0.8,
        col: 16757388,
        fog: 15120038,
        fogD: 11e-4,
        dusk: 0.7,
        night: 0,
        sky: "dusk",
        dark: 0.5,
        sea: 15247504,
      },
      morning: {
        el: 30,
        az: 128,
        sun: 1,
        hemi: 1,
        env: 1,
        col: 16774370,
        fog: 0,
        fogD: 0,
        dusk: 0,
        night: 0,
        sky: "clear",
        dark: 0,
        sea: 0,
      },
      noon: {
        el: 64,
        az: 180,
        sun: 1.08,
        hemi: 1.05,
        env: 1,
        col: 16775922,
        fog: 0,
        fogD: 0,
        dusk: 0,
        night: 0,
        sky: "clear",
        dark: 0,
        sea: 0,
      },
      afternoon: {
        el: bn === "ice" ? 27 : 20,
        az: 215,
        sun: 1,
        hemi: 1,
        env: 1,
        col: 0,
        fog: 0,
        fogD: 0,
        dusk: 0,
        night: 0,
        sky: "clear",
        dark: 0,
        sea: 0,
      },
      golden: {
        el: 8,
        az: 252,
        sun: 0.8,
        hemi: 0.8,
        env: 0.8,
        col: 16751190,
        fog: 14722184,
        fogD: 7e-4,
        dusk: 1,
        night: 0,
        sky: "dusk",
        dark: 0.6,
        sea: 15902840,
      },
      night: {
        el: 40,
        az: 205,
        sun: 0.4,
        hemi: 0.52,
        env: 0.4,
        col: 11847935,
        fog: 1780292,
        fogD: 11e-4,
        dusk: 0,
        night: 1,
        sky: "over",
        dark: 1,
        sea: 1319996,
      },
    },
    tod = a[t.tod] ? t.tod : "afternoon",
    o = a[tod],
    sunDir = new Vector3().setFromSphericalCoords(1, MathUtils.degToRad(90 - o.el), MathUtils.degToRad(o.az));
  uniforms.uSun.value.copy(sunDir);
  const c = bn === "ice" ? new Vector3(0.86, 0.92, 1) : new Vector3(0.5, 0.4, 0.36),
    sky = buildSky(sunDir, c);
  scene.add(sky);
  const u = new PMREMGenerator(e),
    f = new Scene();
  (f.add(buildSky(sunDir, c)), (scene.environment = u.fromScene(f, 0, 0.1, 9e3).texture), u.dispose(), (scene.environmentIntensity = 0.6));
  const sun = new DirectionalLight(16773336, 4.4);
  if ((sun.position.copy(sunDir).multiplyScalar(100), scene.add(sun), scene.add(sun.target), t.shadow)) {
    ((sun.castShadow = true), sun.shadow.mapSize.set(t.shadow, t.shadow));
    const _ = sun.shadow.camera;
    ((_.left = -95),
      (_.right = 95),
      (_.top = 95),
      (_.bottom = -95),
      (_.near = 10),
      (_.far = 520),
      _.updateProjectionMatrix(),
      (sun.shadow.bias = -6e-4),
      (sun.shadow.normalBias = 0.12));
  }
  const hemi = new HemisphereLight(14674165, 12618328, 0.5);
  (scene.add(hemi), (bn = i.biome || "island"), (cn = i.group || bn));
  const b = bn === "ice",
    g = Iw(uniforms);
  scene.add(g);
  const water = zw(uniforms);
  scene.add(water);
  const x = buildRoad(i, uniforms);
  (scene.add(x),
    scene.add(buildBarriers(i, uniforms)),
    scene.add(buildScenery(i, uniforms)),
    b && (scene.add(Bw(i, uniforms)), (water.material.uniforms.uCold.value = 1)));
  const v = new FogExp2(b ? 11717350 : 14207156, b ? 12e-4 : 15e-4),
    M = new FogExp2(b ? 935264 : 1864840, b ? 58e-4 : 0.0125);
  (new Color(942963), (scene.fog = v));
  const shMat = new MeshBasicMaterial({
      color: 329483,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      fog: false,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: NotEqualStencilFunc,
      stencilZPass: ReplaceStencilOp,
    }),
    shMatSea = shMat.clone();
  shMatSea.opacity = 0.25;
  const w = jt ? [] : Hw(scene, sunDir, shMat, ra, shMatSea);
  qw(scene, /* @__PURE__ */ new Set([...ra, ...w]));
  const T = zh,
    S = Uh;
  for (const _ of ra) {
    if (Array.isArray(_.material)) continue;
    const C = Nh(_.geometry, 16);
    if (!C) continue;
    const E = new InstancedMesh(C, _.material, _.count);
    ((E.instanceMatrix = _.instanceMatrix),
      _.instanceColor && (E.instanceColor = _.instanceColor),
      E.position.copy(_.position),
      E.quaternion.copy(_.quaternion),
      E.scale.copy(_.scale),
      (E.matrixAutoUpdate = _.matrixAutoUpdate),
      E.matrix.copy(_.matrix),
      (E.castShadow = false),
      (E.receiveShadow = _.receiveShadow),
      (E.renderOrder = _.renderOrder),
      (E.frustumCulled = _.frustumCulled),
      (E.visible = false),
      (E.userData = {
        lod: true,
      }),
      _.parent.add(E),
      (_.userData.lodTwin = E));
  }
  {
    const _ = new Vector3();
    scene.traverse((C) => {
      C.userData && C.userData.flat && !C.isInstancedMesh
        ? (_.setFromMatrixPosition(C.matrixWorld),
          T.push({
            m: C,
            c: _.clone(),
            r: 8,
            d: 130,
          }))
        : C.userData &&
          C.userData.flat &&
          C.isInstancedMesh &&
          !w.includes(C) &&
          !T.some((E) => E.m === C) &&
          (C.boundingSphere || C.computeBoundingSphere(),
          T.push({
            m: C,
            c: C.boundingSphere.center.clone(),
            r: C.boundingSphere.radius,
            d: 130,
          }));
    });
  }
  const y = {
    id: "clear",
    sun: 1,
    hemi: 1,
    env: 1,
    sunCol: b ? 16054015 : 16773336,
    fog: b ? 11717350 : 13029600,
    fogD: 12e-4,
    flash: 0,
  };
  return {
    scene,
    uniforms,
    water,
    sky,
    sun,
    hemi,
    wx: y,
    sunDir,
    tod,
    shMat,
    shMatSea,
    breakBuoy(_) {
      const C = fl[_];
      if (!C) return null;
      (C[0].getMatrixAt(C[1], J1), J1.scale(Gw), C[0].setMatrixAt(C[1], J1), (C[0].instanceMatrix.needsUpdate = true));
      const E = C[0].userData.flatTwin;
      return (
        E && (E.setMatrixAt(C[1], J1), (E.instanceMatrix.needsUpdate = true)),
        {
          x: C[2],
          z: C[3],
        }
      );
    },
    setWeather(_) {
      y.id = _;
      const C = water.material.uniforms,
        E = sky.material.uniforms.uWx.value;
      if (
        ((uniforms.uGroundWet.value =
          cn === "dunes" || cn === "shelf"
            ? 0
            : _ === "storm"
              ? 1
              : _ === "rain"
                ? 0.8
                : typeof location < "u" && location.search.includes("shot")
                  ? 0.22
                  : Math.random() < 0.33
                    ? 0
                    : 0.08 + Math.random() * 0.3),
        (y.groundWet = uniforms.uGroundWet.value),
        _ === "dusk" && !o.dusk && (_ = y.id = "clear"),
        le.sky)
      ) {
        const I = le.sky[_ === "rain" || _ === "storm" ? "over" : _ === "dusk" ? "dusk" : o.sky],
          L = new PMREMGenerator(e),
          U = scene.environment;
        ((scene.environment = L.fromEquirectangular(I).texture),
          L.dispose(),
          U?.dispose(),
          (I.wrapS = RepeatWrapping),
          (C.uSkyRot.value = (_ === "rain" || _ === "storm" ? 0.469 : _ === "dusk" ? 0.608 : 0.601) - (Math.atan2(sunDir.z, sunDir.x) / (Math.PI * 2) + 0.5)),
          (C.uSkyTex.value = I),
          (C.uSkyK.value = _ === "storm" ? 0.5 : _ === "rain" ? 0.8 : _ === "dusk" ? 0.9 : 1),
          (y.hdr = (_ === "storm" ? 0.55 : _ === "rain" ? 0.8 : 1) * (o.night ? 0.3 : 1)),
          (C.uSkyK.value *= o.night ? 0.12 : 1));
      }
      _ === "rain"
        ? Object.assign(y, {
            sun: 0.42,
            hemi: 1.5,
            env: 0.8,
            sunCol: 14213352,
            fog: 9411750,
            fogD: 16e-4,
          })
        : _ === "storm"
          ? Object.assign(y, {
              sun: 0.22,
              hemi: 1.25,
              env: 0.6,
              sunCol: 12634840,
              fog: 6121586,
              fogD: 26e-4,
            })
          : _ === "heat"
            ? Object.assign(y, {
                sun: 1.25,
                hemi: 0.9,
                env: 1,
                sunCol: 16770228,
                fog: 15521456,
                fogD: 11e-4,
              })
            : _ === "dusk" &&
              Object.assign(y, {
                sun: 0.8,
                hemi: 0.8,
                env: 0.8,
                sunCol: 16751190,
                fog: 14722184,
                fogD: 7e-4,
              });
      {
        const I = _ === "rain" || _ === "storm",
          L = new Color(),
          U = new Color();
        ((y.sun *= o.sun),
          (y.hemi *= o.hemi),
          (y.env *= o.env),
          o.night && (y.hemi = Math.min(y.hemi, o.hemi * 1.15)),
          _ === "dusk" && ((y.sun /= o.sun), (y.hemi /= o.hemi), (y.env /= o.env)),
          o.col && _ !== "dusk" && (y.sunCol = I ? L.set(y.sunCol).lerp(U.set(o.col), 0.5).getHex() : o.col),
          o.fog &&
            _ !== "dusk" &&
            ((y.fog = I
              ? L.set(y.fog)
                  .lerp(U.set(o.fog), o.night ? 0.85 : 0.45)
                  .getHex()
              : o.fog),
            (y.fogD = I ? Math.max(y.fogD, o.fogD) : o.fogD)));
        let O = [];
        scene.traverse((V) => {
          V.userData && V.userData.floodMats && (O = V.userData.floodMats);
        });
        for (const V of O) V.emissiveIntensity = Math.max(o.dark, _ === "storm" ? 0.8 : _ === "rain" ? 0.35 : 0) * 5;
        ((y.dark = Math.max(o.dark, _ === "storm" ? 0.8 : _ === "rain" ? 0.35 : _ === "dusk" ? 1 : 0)), (y.night = o.night));
        for (const V of ra) {
          const ae = V.material;
          ae &&
            ae.emissive &&
            (ae.emissive.set(16732208),
            (ae.emissiveMap = ae.map || null),
            (ae.emissiveIntensity = o.night ? 0.9 : y.dark > 0.5 ? 0.35 : 0),
            (ae.needsUpdate = true));
        }
        sky.material.uniforms.uNight.value = o.night;
      }
      (E.set(_ === "rain" ? 0.8 : _ === "storm" ? 1 : 0, _ === "dusk" ? 1 : o.dusk, 0),
        C.uSky.value.set(_ === "storm" ? 5661036 : _ === "rain" ? 8951458 : _ === "dusk" ? 15902840 : _ === "heat" ? 12112610 : 9422058),
        o.sea && _ !== "dusk" && C.uSky.value.lerp(new Color(o.sea), _ === "rain" || _ === "storm" ? (o.night ? 0.9 : 0.4) : 1),
        (C.uChop.value = _ === "storm" ? 2.2 : _ === "rain" ? 1.4 : 1),
        (C.uWet.value = _ === "rain" ? 0.7 : _ === "storm" ? 1 : 0),
        (_ === "rain" || _ === "storm") &&
          ((x.material.roughness = 0.18), (x.material.metalness = 0.25), (x.material.envMapIntensity = 1.6), x.material.color.multiplyScalar(0.62)),
        v.color.set(y.fog),
        (v.density = y.fogD));
    },
    focus(_, C, E) {
      if (!t.shadow) return;
      const I = 190 / t.shadow;
      (sun.target.position.set(Math.round(_ / I) * I, C, Math.round(E / I) * I),
        sun.position.copy(sun.target.position).addScaledVector(sunDir, 260),
        sun.target.updateMatrixWorld());
    },
    warm(_) {
      if (!S.length || !_ || !_.setRenderTarget) return;
      const C = new WebGLRenderTarget(16, 16),
        E = new PerspectiveCamera(60, 1, 1, 2e4),
        I = [];
      scene.traverse((U) => {
        (U.isMesh || U.isPoints || U.isLine || U.isSprite) &&
          (I.push([U, U.visible, U.frustumCulled]), (U.visible = !!(U.userData && U.userData.lod)), (U.frustumCulled = false));
      });
      const L = _.shadowMap.autoUpdate;
      _.shadowMap.autoUpdate = false;
      try {
        (_.setRenderTarget(C), _.render(scene, E));
      } catch {}
      (_.setRenderTarget(null), (_.shadowMap.autoUpdate = L));
      for (const [U, O, V] of I) ((U.visible = O), (U.frustumCulled = V));
      C.dispose();
    },
    prepare(_, C, E = 1) {
      if (((uniforms.uTime.value = C), this.noCull)) for (const U of T) U.m.visible = true;
      else for (const U of T) U.m.visible = _.position.distanceTo(U.c) - U.r < U.d * E;
      for (const U of S) {
        const O = U.cullable ? U.hi.visible : true,
          V = _.position.distanceTo(U.c) - U.r,
          ae = this.noCull ? 0 : V > U.d2 * E ? 2 : V > U.d1 * E ? 1 : 0;
        ((U.hi.visible = O && ae === 0), (U.l1.visible = O && (ae === 1 || (ae === 2 && !U.l2))), U.l2 && (U.l2.visible = O && ae === 2));
      }
      const I = _.position.y < at - 0.05;
      for (const U of ra) {
        (U.boundingSphere || U.computeBoundingSphere(),
          (U.visible = !I && (this.noCull || _.position.distanceTo(U.boundingSphere.center) - U.boundingSphere.radius < 650 * E)));
        const O = U.userData.flatTwin,
          V = _.position.distanceTo(U.boundingSphere.center) - U.boundingSphere.radius;
        O && (O.visible = U.visible && V < 190 * E);
        const ae = U.userData.lodTwin;
        if (ae) {
          ae.boundingSphere || (ae.boundingSphere = U.boundingSphere);
          const ue = !this.noCull && V > 90 * E;
          ((ae.visible = U.visible && ue), (U.visible = U.visible && !ue));
        }
      }
      scene.fog = I ? M : v;
      {
        const U = this.frontK || 0;
        ((v.density = y.fogD * (1 + U * 13)), v.color.set(y.fog), U > 0 && v.color.lerp(Vw.set(b ? 15266040 : 13611146), Math.min(1, U * 1.2)));
      }
      ((scene.background = null),
        (sky.material.uniforms.uUnder.value = I ? 1 : 0),
        (sun.intensity = (I ? 2.2 : b ? 3.7 : 4.4) * y.sun * (1 - 0.6 * (y.shade || 0))),
        sun.color.set(I ? 10479840 : y.sunCol),
        (sky.material.uniforms.uWx.value.z = y.flash),
        (hemi.intensity = (I ? 1.4 : b ? 0.5 : 1.05) * y.hemi + (I ? 0 : y.flash * 3)),
        hemi.color.set(I ? 9430758 : b ? 15134197 : 12900607),
        hemi.groundColor.set(I ? 1725792 : b ? 12618328 : 15243864),
        (scene.environmentIntensity = (I ? 0.5 : 0.6) * y.env * (y.hdr ? 1.25 * y.hdr : 1)));
      const L = water.material.uniforms;
      return (
        L.uCam.value.copy(_.position),
        (L.uUnder.value = I ? 1 : 0),
        (water.position.x = _.position.x),
        (water.position.z = _.position.z),
        L.uFog.value.set(I ? (b ? 935264 : 1864840) : y.fog),
        (L.uFogD.value = I ? 9e-3 : y.fogD),
        (sky.material.uniforms.uTime.value = C),
        I
      );
    },
    dispose() {
      (scene.traverse((_) => {
        if ((_.geometry && _.geometry.dispose(), _.material)) {
          const C = Array.isArray(_.material) ? _.material : [_.material];
          for (const E of C) {
            for (const I in E) E[I] && E[I].isTexture && E[I].dispose();
            E.dispose();
          }
        }
      }),
        scene.environment?.dispose());
    },
  };
}
