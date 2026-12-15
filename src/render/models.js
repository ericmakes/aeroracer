import {
  AdditiveBlending,
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  FrontSide,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import { Ci } from "../sim/vehicles.js";
import { ks, Ls } from "./reef.js";
import { GLTFLoader } from "./gltf.js";
import { St, Gn, xt, sr, Na, box, polygonise } from "./sdf.js";
import url from "../assets/bike.glb?url";
import Yw from "../assets/p51.glb?url";
import Kw from "../assets/bf109.glb?url";
import $w from "../assets/concorde.glb?url";
import Zw from "../assets/f22.glb?url";
import Jw from "../assets/b2.glb?url";
import Qw from "../assets/spit.glb?url";
import eM from "../assets/b17.glb?url";
import tM from "../assets/c47.glb?url";
import nM from "../assets/f4.glb?url";
import iM from "../assets/mig21.glb?url";
import sM from "../assets/sr71.glb?url";
import aM from "../assets/a10.glb?url";
import rM from "../assets/b737.glb?url";
import oM from "../assets/b787.glb?url";
import lM from "../assets/gen_bike.glb?url";
import cM from "../assets/gen_sled.glb?url";
import hM from "../assets/cruiser.glb?url";
import uM from "../assets/twinjet.glb?url";
import fM from "../assets/amphib.glb?url";
import dM from "../assets/wisp.glb?url";
import pM from "../assets/brute.glb?url";
import mM from "../assets/longhaul.glb?url";
import gM from "../assets/bulwark.glb?url";
import bM from "../assets/petrel.glb?url";
import xM from "../assets/skate.glb?url";
import vM from "../assets/toot.glb?url";
import yM from "../assets/lo_amphib.glb?url";
import wM from "../assets/lo_bike.glb?url";
import MM from "../assets/lo_brute.glb?url";
import _M from "../assets/lo_bulwark.glb?url";
import SM from "../assets/lo_cruiser.glb?url";
import TM from "../assets/lo_gen_bike.glb?url";
import AM from "../assets/lo_gen_sled.glb?url";
import EM from "../assets/lo_longhaul.glb?url";
import RM from "../assets/lo_petrel.glb?url";
import CM from "../assets/lo_skate.glb?url";
import kM from "../assets/lo_toot.glb?url";
import LM from "../assets/lo_twinjet.glb?url";
import PM from "../assets/lo_wisp.glb?url";
import bd from "../assets/rider.glb?url";

export const MESH = {
  bike: {
    url,
    lo: wM,
    nose: -1,
    len: 4.2,
    lift: 0,
    noz: [
      [0.05, 0.19, -0.75, 0.13],
      [0.05, -0.21, -0.75, 0.13],
    ],
  },
  cruiser: {
    url: hM,
    lo: SM,
    nose: -1,
    len: 6.2,
    lift: 0.05,
    noz: [
      [-0.3, 0.34, -0.8, 0.17],
      [0, 0.34, -0.8, 0.17],
      [0.3, 0.34, -0.8, 0.17],
    ],
  },
  twinjet: {
    url: uM,
    lo: LM,
    nose: 1,
    len: 6.8,
    lift: 0.1,
    noz: [
      [-0.62, 0.08, -0.76, 0.36],
      [0.62, 0.08, -0.76, 0.36],
    ],
  },
  amphib: {
    url: fM,
    lo: yM,
    nose: -1,
    len: 6.6,
    lift: 0.1,
    noz: [
      [-0.55, 0.34, -0.8, 0.26],
      [0.55, 0.34, -0.8, 0.26],
    ],
  },
  wisp: {
    url: dM,
    lo: PM,
    nose: -1,
    len: 3.3,
    lift: 0,
    noz: [[0, -0.27, -0.93, 0.24]],
  },
  brute: {
    url: pM,
    lo: MM,
    nose: -1,
    len: 6.4,
    lift: 0.05,
    noz: [
      [-0.33, 0.25, -0.93, 0.12],
      [-0.11, 0.25, -0.93, 0.12],
      [0.11, 0.25, -0.93, 0.12],
      [0.33, 0.25, -0.93, 0.12],
    ],
  },
  longhaul: {
    url: mM,
    lo: EM,
    nose: -1,
    len: 8,
    lift: 0.1,
    noz: [
      [-0.83, -0.4, -0.95, 0.17],
      [0.83, -0.4, -0.95, 0.17],
    ],
  },
  petrel: {
    url: bM,
    lo: RM,
    nose: -1,
    len: 5.2,
    lift: 0.05,
    noz: [[0, 0.14, -0.93, 0.22]],
  },
  skate: {
    url: xM,
    lo: CM,
    nose: -1,
    len: 6.2,
    lift: 0.05,
    noz: [
      [-0.14, 0.04, -0.9, 0.2],
      [0.14, 0.04, -0.9, 0.2],
    ],
  },
  kestrel: {
    url: lM,
    lo: TM,
    nose: -1,
    len: 4.2,
    lift: 0,
    noz: [[0, 0.1, -0.86, 0.3]],
    plain: true,
    rider: [0, -0.24, -0.3, 1.22],
  },
  sunder: {
    url: cM,
    lo: AM,
    nose: -1,
    len: 6.8,
    lift: 0.1,
    noz: [
      [-0.16, 0.2, -0.9, 0.16],
      [0.16, 0.2, -0.9, 0.16],
    ],
    plain: true,
  },
  toot: {
    url: vM,
    lo: kM,
    nose: 0,
    len: 1.15,
    lift: 0.1,
    noz: [[0, -0.73, -0.95, 0.07]],
    plain: true,
  },
  bulwark: {
    url: gM,
    lo: _M,
    nose: -1,
    len: 4.9,
    lift: 0.25,
    noz: [
      [0, 0.65, -0.88, 0.3],
      [-0.26, 0.12, -0.88, 0.3],
      [0.26, 0.12, -0.88, 0.3],
    ],
  },
};
const oc = /* @__PURE__ */ new Map();
export async function preloadMeshes() {
  const i = new GLTFLoader();
  await Promise.all(
    Object.entries(MESH).map(async ([e, spec]) => {
      try {
        await ks([spec.url]);
        const n = Ls(spec.url),
          s = await new Promise((d, m) => {
            const b = window.createImageBitmap;
            window.createImageBitmap = void 0;
            try {
              i.parse(n.buffer, "", d, m);
            } finally {
              window.createImageBitmap = b;
            }
          });
        let a = null;
        s.scene.traverse((d) => {
          d.isMesh && !a && (a = d);
        });
        const geometry = a.geometry;
        (spec.nose && geometry.rotateY(spec.nose > 0 ? -Math.PI / 2 : Math.PI / 2), geometry.computeBoundingBox());
        const o = geometry.boundingBox,
          l = o.getCenter(new Vector3());
        geometry.translate(-l.x, -l.y, -l.z);
        const c = spec.len / (o.max.z - o.min.z);
        (geometry.scale(c, c, c), geometry.computeBoundingBox(), geometry.computeBoundingSphere());
        const h = a.material,
          material = new MeshPhysicalMaterial({
            map: h.map,
            normalMap: h.normalMap,
            normalScale: h.normalScale,
            roughnessMap: h.roughnessMap,
            metalnessMap: h.metalnessMap,
            roughness: h.roughness,
            metalness: h.metalness,
            clearcoat: 0.7,
            clearcoatRoughness: 0.18,
          });
        ((material.envMapIntensity = 1.4), (material.side = FrontSide), material.map && (material.map.anisotropy = 8));
        let f = null;
        if (spec.lo)
          try {
            await ks([spec.lo]);
            const d = await new Promise((b, g) => i.parse(Ls(spec.lo).buffer, "", b, g));
            let m = null;
            (d.scene.traverse((b) => {
              b.isMesh && !m && (m = b);
            }),
              (f = m.geometry),
              spec.nose && f.rotateY(spec.nose > 0 ? -Math.PI / 2 : Math.PI / 2),
              f.translate(-l.x, -l.y, -l.z),
              f.scale(c, c, c),
              f.computeVertexNormals(),
              f.computeBoundingBox(),
              f.computeBoundingSphere());
          } catch {
            f = null;
          }
        oc.set(e, {
          geometry,
          lo: f,
          material,
          half: geometry.boundingBox.max.clone(),
          spec,
        });
      } catch (n) {
        console.warn("mesh load failed, using built hull for", e, n);
      }
    }),
  );
  try {
    await ks([bd]);
    const e = Ls(bd),
      t = await new Promise((c, h) => {
        const u = window.createImageBitmap;
        window.createImageBitmap = void 0;
        try {
          i.parse(e.buffer, "", c, h);
        } finally {
          window.createImageBitmap = u;
        }
      });
    let n = null;
    t.scene.traverse((c) => {
      c.isMesh && !n && (n = c);
    });
    const s = n.geometry;
    (s.attributes.normal || s.computeVertexNormals(), s.rotateY(zM), s.computeBoundingBox());
    const a = s.boundingBox,
      r = a.getCenter(new Vector3());
    s.translate(-r.x, -r.y, -r.z);
    const o = 1.25 / (a.max.y - a.min.y);
    (s.scale(o, o, o), s.computeBoundingBox(), s.computeBoundingSphere());
    const l = n.material;
    (l.map && (l.map.anisotropy = 8), (Ss.geometry = s), (Ss.material = l));
  } catch (e) {
    console.warn("rider load failed, using the built figure", e);
  }
  return oc.size;
}
const Ss = {
  geometry: null,
  material: null,
  mats: /* @__PURE__ */ new Map(),
};
const zM = globalThis.__riderYaw ?? 0;
function UM(i) {
  if (Ss.mats.has(i)) return Ss.mats.get(i);
  const e = Ss.material.clone(),
    t = {
      value: new Color(i),
    };
  return (
    (e.onBeforeCompile = (n) => {
      ((n.uniforms.uTint = t),
        (n.fragmentShader = n.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
uniform vec3 uTint;`,
          )
          .replace(
            "#include <map_fragment>",
            `#include <map_fragment>
      { float rL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), rS = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) - min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b);
        float rM = smoothstep(0.16, 0.34, rL) * (1.0 - smoothstep(0.08, 0.22, rS)); diffuseColor.rgb = mix(diffuseColor.rgb, uTint * (0.35 + rL * 1.1), rM * 0.9); }`,
          )));
    }),
    (e.customProgramCacheKey = () => "tb-rider"),
    Ss.mats.set(i, e),
    e
  );
}
const NM = {
  air_p51: {
    url: Yw,
    yaw: -0.686,
    len: 4.6,
    wide: 4.4,
    span: 2.72,
    lift: 0.25,
    noz: [[0, 0.05, -0.7, 0.16]],
    tail: true,
  },
  air_bf109: {
    url: Kw,
    yaw: Math.PI / 2,
    len: 4.6,
    wide: 4.4,
    span: 2.74,
    lift: 0.3,
    noz: [[0, -0.1, -0.7, 0.16]],
    props: 1,
  },
  air_concorde: {
    url: $w,
    yaw: 0.857,
    len: 8.6,
    wide: 5,
    span: 3.32,
    lift: 0.35,
    noz: [
      [-0.5, -0.45, -0.72, 0.2],
      [-0.36, -0.45, -0.72, 0.2],
      [0.36, -0.45, -0.72, 0.2],
      [0.5, -0.45, -0.72, 0.2],
    ],
    gear: "none",
  },
  air_f22: {
    url: Zw,
    yaw: Math.PI / 2,
    len: 6.4,
    wide: 5,
    span: 3.55,
    lift: 0.3,
    noz: [
      [-0.1, -0.1, -0.72, 0.2],
      [0.1, -0.1, -0.72, 0.2],
    ],
    gear: "none",
  },
  air_spit: {
    url: Qw,
    yaw: 0,
    len: 4.6,
    wide: 4.4,
    span: 2.75,
    lift: 0.3,
    noz: [[0, -0.1, -0.7, 0.16]],
    props: 1,
  },
  air_mig21: {
    url: iM,
    yaw: 0.913,
    len: 5.2,
    wide: 3.4,
    span: 1.96,
    lift: 0.3,
    noz: [[0, 0.05, -0.8, 0.2]],
  },
  air_f4: {
    url: nM,
    yaw: 1.009,
    len: 6.2,
    wide: 4.6,
    span: 3.21,
    lift: 0.3,
    noz: [
      [-0.09, -0.15, -0.5, 0.18],
      [0.09, -0.15, -0.5, 0.18],
    ],
  },
  air_sr71: {
    url: sM,
    yaw: 2.306,
    len: 7.4,
    wide: 4.8,
    span: 3.25,
    lift: 0.3,
    noz: [
      [-0.42, 0, -0.62, 0.22],
      [0.42, 0, -0.62, 0.22],
    ],
  },
  air_a10: {
    url: aM,
    yaw: -Math.PI / 2,
    len: 6.2,
    wide: 6.6,
    span: 4.45,
    lift: 0.35,
    noz: [
      [-0.13, 0.3, -0.5, 0.2],
      [0.13, 0.3, -0.5, 0.2],
    ],
    gear: "none",
  },
  air_c47: {
    url: tM,
    yaw: 0.877,
    len: 6.2,
    wide: 7,
    span: 4.64,
    lift: 0.35,
    noz: [
      [-0.2, -0.15, 0.1, 0.18],
      [0.2, -0.15, 0.1, 0.18],
    ],
    props: true,
  },
  air_b17: {
    url: eM,
    yaw: -Math.PI / 2,
    len: 6.6,
    wide: 7.6,
    span: 5.36,
    lift: 0.35,
    noz: [
      [-0.4, -0.1, 0.05, 0.15],
      [-0.19, -0.1, 0.05, 0.15],
      [0.19, -0.1, 0.05, 0.15],
      [0.4, -0.1, 0.05, 0.15],
    ],
    props: true,
    gear: "fixed",
    outer: 2.03,
  },
  air_b737: {
    url: rM,
    yaw: Math.PI / 2,
    len: 8.2,
    wide: 7.6,
    span: 4.98,
    lift: 0.35,
    noz: [
      [-0.3, -0.55, 0, 0.22],
      [0.3, -0.55, 0, 0.22],
    ],
  },
  air_b787: {
    url: oM,
    yaw: Math.PI / 2,
    len: 8.4,
    wide: 7.8,
    span: 5.31,
    lift: 0.35,
    noz: [
      [-0.3, -0.55, 0.05, 0.24],
      [0.3, -0.55, 0.05, 0.24],
    ],
  },
  air_b2: {
    url: Jw,
    yaw: 0,
    len: 4.2,
    wide: 7.6,
    span: 5.75,
    lift: 0.3,
    noz: [
      [-0.14, 0.1, -0.35, 0.2],
      [0.14, 0.1, -0.35, 0.2],
    ],
  },
};
const Fh = /* @__PURE__ */ new Map();
let Q1 = null;
export function tp() {
  if (Q1) return Q1;
  const i = new GLTFLoader();
  return (
    (Q1 = Promise.all(
      Object.entries(NM).map(async ([e, spec]) => {
        try {
          await ks([spec.url]);
          const n = Ls(spec.url),
            s = await new Promise((_, C) => {
              const E = window.createImageBitmap;
              window.createImageBitmap = void 0;
              try {
                i.parse(n.buffer.slice(n.byteOffset, n.byteOffset + n.byteLength), "", _, C);
              } finally {
                window.createImageBitmap = E;
              }
            }),
            a = new Group();
          (a.add(s.scene), (a.rotation.y = spec.yaw), a.updateMatrixWorld(true));
          {
            let _ = 0,
              C = 0,
              E = 0,
              I = 0,
              L = 0,
              U = 0;
            const O = [],
              V = new Vector3();
            (s.scene.traverse((ee) => {
              if (!ee.isMesh) return;
              const K = ee.geometry.attributes.position,
                se = Math.max(1, Math.floor(K.count / 400));
              for (let H = 0; H < K.count; H += se) (V.fromBufferAttribute(K, H).applyMatrix4(ee.matrixWorld), O.push(V.x, V.z), (C += V.x), (E += V.z), _++);
            }),
              (C /= _),
              (E /= _));
            for (let ee = 0; ee < O.length; ee += 2) {
              const K = O[ee] - C,
                se = O[ee + 1] - E;
              ((I += K * K), (L += se * se), (U += K * se));
            }
            const ae = 0.5 * Math.atan2(2 * U, I - L),
              ue = ae - Math.round(ae / (Math.PI / 2)) * (Math.PI / 2);
            Math.abs(ue) < 0.3 && ((a.rotation.y += ue), a.updateMatrixWorld(true));
            let _e = 0,
              Ee = 0,
              te = 0,
              F = 0,
              J = 0,
              $ = 0;
            const W = [];
            (s.scene.traverse((ee) => {
              if (!ee.isMesh) return;
              const K = ee.geometry.attributes.position,
                se = Math.max(1, Math.floor(K.count / 400));
              for (let H = 0; H < K.count; H += se) (V.fromBufferAttribute(K, H).applyMatrix4(ee.matrixWorld), W.push(V.z, V.y), (Ee += V.z), (_e += V.y), $++);
            }),
              (Ee /= $),
              (_e /= $));
            for (let ee = 0; ee < W.length; ee += 2) {
              const K = W[ee] - Ee,
                se = W[ee + 1] - _e;
              ((F += K * K), (te += se * se), (J += K * se));
            }
            const j = 0.5 * Math.atan2(2 * J, F - te);
            Math.abs(j) > 0.025 && Math.abs(j) < 0.4 && ((a.rotation.x = j), a.updateMatrixWorld(true));
          }
          const r = new Box3().setFromObject(a),
            o = r.getSize(new Vector3()),
            l = r.getCenter(new Vector3()),
            c = Math.min(spec.len / o.z, spec.wide / o.x),
            h = new Matrix4().makeScale(c, c, c).multiply(new Matrix4().makeTranslation(-l.x, -l.y, -l.z)),
            parts = [],
            f = (o.x * c) / 2,
            d = Math.min(f, (spec.span || o.x * c) / 2),
            m = d * 0.4,
            b = (d - m) / Math.max(1e-6, f - m),
            g = (_) => {
              const C = _.attributes.position;
              for (let E = 0; E < C.count; E++) {
                const I = C.getX(E),
                  L = Math.abs(I);
                L > m && C.setX(E, Math.sign(I) * (m + (L - m) * b));
              }
              ((C.needsUpdate = true), _.attributes.normal && _.computeVertexNormals());
            },
            p = [];
          s.scene.traverse((_) => {
            if (!_.isMesh) return;
            const geometry = _.geometry.clone();
            (geometry.applyMatrix4(new Matrix4().multiplyMatrices(h, _.matrixWorld)),
              b < 0.999 && g(geometry),
              geometry.computeBoundingBox(),
              geometry.computeBoundingSphere());
            const material = _.material;
            (material.map && (material.map.anisotropy = 4),
              material.transparent || FM(material, c),
              p.push({
                geometry,
                material,
              }));
          });
          const x = o.z * c,
            v = o.y * c,
            M = [];
          p.forEach((_, C) => {
            for (const tris of BM(_.geometry)) {
              const I = _.geometry.attributes.position,
                L = _.geometry.index ? _.geometry.index.array : null,
                U = new Box3(),
                O = new Vector3();
              for (const V of tris) for (let ae = 0; ae < 3; ae++) U.expandByPoint(O.fromBufferAttribute(I, L ? L[V * 3 + ae] : V * 3 + ae));
              M.push({
                pi: C,
                tris,
                b: U,
                kind: "body",
              });
            }
          });
          const k = M.reduce((_, C) => (C.b.max.z - C.b.min.z > _.b.max.z - _.b.min.z ? C : _), M[0]),
            P = M.reduce((_, C) => Math.min(_, C.b.min.y), 1e9),
            belly = k.b.min.y,
            T = belly - P;
          if (!spec.gear && T > 0.03 * x)
            for (const _ of M) {
              const C = _.b.getSize(new Vector3());
              _ !== k && Math.max(C.x, C.y, C.z) < 0.24 * x && _.b.min.y < P + 0.45 * T && _.b.max.y < belly + 0.3 * v && (_.kind = "gear");
            }
          const props = [];
          if (spec.props) {
            const _ = M.filter((E) => {
                if (E.kind !== "body" || E === k) return false;
                const I = E.b.getSize(new Vector3()),
                  L = Math.max(I.x, I.y);
                return spec.props === 1 && (Math.abs((E.b.min.x + E.b.max.x) / 2) > 0.2 * x || (E.b.min.z + E.b.max.z) / 2 < 0.25 * x)
                  ? false
                  : I.z < 0.05 * x && I.z < 0.4 * L && L > 0.03 * x && L < 0.5 * x;
              }),
              C = [];
            for (const E of _) {
              const I = 0.02 * x;
              let L =
                spec.props === 1
                  ? C[0]
                  : C.find(
                      (U) =>
                        Math.abs((E.b.min.z + E.b.max.z) / 2 - (U.b.min.z + U.b.max.z) / 2) < 0.05 * x &&
                        E.b.min.x - I < U.b.max.x &&
                        E.b.max.x + I > U.b.min.x &&
                        E.b.min.y - I < U.b.max.y &&
                        E.b.max.y + I > U.b.min.y,
                    );
              (L ||
                ((L = {
                  b: E.b.clone(),
                  it: [],
                }),
                C.push(L)),
                L.b.union(E.b),
                L.it.push(E));
            }
            for (const E of C) {
              const I = E.b.getSize(new Vector3()),
                L = Math.max(I.x, I.y),
                U = I.x / Math.max(1e-6, I.y);
              if (L < 0.09 * x || (spec.props !== 1 && (U < 0.5 || U > 2))) continue;
              for (const V of E.it) V.kind = "prop";
              const O = E.b.getCenter(new Vector3());
              props.push({
                x: O.x,
                y: O.y,
                z: E.b.max.z + 0.01,
                r: L / 2,
              });
            }
            if (spec.outer)
              for (const E of props.slice())
                props.push({
                  x: E.x * spec.outer,
                  y: E.y + 0.015 * x,
                  z: E.z - 0.035 * x,
                  r: E.r,
                });
          }
          for (let _ = 0; _ < p.length; _++)
            for (const kind of ["body", "gear"]) {
              const E = [];
              for (const V of M) if (V.pi === _ && V.kind === kind) for (const ae of V.tris) E.push(ae);
              if (!E.length) continue;
              const I = p[_].geometry,
                L = I.index ? I.index.array : null,
                U = new (I.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(E.length * 3);
              E.forEach((V, ae) => {
                for (let ue = 0; ue < 3; ue++) U[ae * 3 + ue] = L ? L[V * 3 + ue] : V * 3 + ue;
              });
              const geometry = new BufferGeometry();
              for (const V in I.attributes) geometry.setAttribute(V, I.attributes[V]);
              (geometry.setIndex(new BufferAttribute(U, 1)),
                geometry.computeBoundingBox(),
                geometry.computeBoundingSphere(),
                parts.push({
                  geometry,
                  material: p[_].material,
                  kind,
                }));
            }
          typeof window < "u" &&
            ((window.__airStats ||= {})[e] = {
              islands: M.length,
              gear: M.filter((_) => _.kind === "gear").length,
              propIslands: M.filter((_) => _.kind === "prop").length,
              discs: props.length,
              drop: +(T / x).toFixed(3),
            });
          const legs = [];
          {
            const _ = (o.x * c) / 2,
              C = (o.z * c) / 2,
              E = Math.min(0.75, _ * 0.3),
              I = new Vector3(),
              L = (U, O, V) => {
                let ae = 1e9;
                for (const ue of M) {
                  if (ue.kind !== "body" || ue.b.max.x < U - V || ue.b.min.x > U + V || ue.b.max.z < O - V || ue.b.min.z > O + V) continue;
                  const _e = p[ue.pi].geometry.attributes.position,
                    Ee = p[ue.pi].geometry.index ? p[ue.pi].geometry.index.array : null;
                  for (const te of ue.tris)
                    for (let F = 0; F < 3; F++)
                      (I.fromBufferAttribute(_e, Ee ? Ee[te * 3 + F] : te * 3 + F), Math.abs(I.x - U) < V && Math.abs(I.z - O) < V && (ae = Math.min(ae, I.y)));
                }
                return ae < 1e8 ? ae : null;
              };
            for (const [U, O] of spec.tail
              ? [
                  [0, -C * 0.8],
                  [-E * 1.3, C * 0.25],
                  [E * 1.3, C * 0.25],
                ]
              : [
                  [0, C * 0.55],
                  [-E, -C * 0.12],
                  [E, -C * 0.12],
                ]) {
              let V = null;
              for (const ae of [0.12, 0.25, 0.5, 1]) if (((V = L(U, O, ae)), V !== null)) break;
              legs.push([U, V === null ? belly : V, O]);
            }
          }
          Fh.set(e, {
            parts,
            props,
            legs,
            hasGear: parts.some((_) => _.kind === "gear") || spec.gear === "fixed",
            belly,
            half: new Vector3((o.x * c) / 2, (o.y * c) / 2, (o.z * c) / 2),
            sqx: (_) => {
              const C = Math.abs(_);
              return C > m ? Math.sign(_) * (m + (C - m) * b) : _;
            },
            spec,
          });
        } catch (n) {
          console.warn("aircraft load failed, using the class hull for", e, n);
        }
      }),
    ).then(() => Fh.size)),
    Q1
  );
}
function FM(i, e) {
  ((i.metalness = Math.min(i.metalness, 0.2)),
    (i.roughness = Math.max(i.roughness, 0.62)),
    (i.envMapIntensity = 0.9),
    (i.onBeforeCompile = (t) => {
      ((t.vertexShader = t.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vMuP; varying vec3 vMuN;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
vMuP = position; vMuN = normal;`,
        )),
        (t.fragmentShader = t.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
      varying vec3 vMuP; varying vec3 vMuN; float muWear;
      float muH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float muN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(muH(i), muH(i + vec3(1, 0, 0)), f.x), mix(muH(i + vec3(0, 1, 0)), muH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(muH(i + vec3(0, 0, 1)), muH(i + vec3(1, 0, 1)), f.x), mix(muH(i + vec3(0, 1, 1)), muH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      float muF(vec3 p) { return muN(p) * 0.55 + muN(p * 2.3) * 0.3 + muN(p * 5.1) * 0.15; }`,
          )
          .replace(
            "#include <map_fragment>",
            `#include <map_fragment>
        { vec3 q = vMuP; vec3 an = abs(normalize(vMuN));
          float broad = muF(q * 1.6), fine = muF(q * 9.0), streak = muF(vec3(q.x * 11.0, q.y * 11.0, q.z * 1.1));
          // seams: lines across the airflow every so often, and along it on the broad surfaces; rivet dots beside them
          float sz = abs(fract(q.z * 2.1 + 0.5 * floor(q.x * 1.3)) - 0.5), sx = abs(fract((an.y > an.x ? q.x : q.y) * 2.6) - 0.5);
          float seam = 1.0 - min(smoothstep(0.0, 0.012, sz), smoothstep(0.0, 0.012, sx));
          vec2 rv = vec2(fract(q.z * 2.1 + 0.5 * floor(q.x * 1.3)) - 0.5, fract((an.y > an.x ? q.x : q.y) * 34.0) - 0.5); float rivet = (1.0 - smoothstep(0.02, 0.035, abs(abs(rv.x) - 0.06))) * (1.0 - smoothstep(0.12, 0.3, abs(rv.y)));
          vec3 base = diffuseColor.rgb; float lum = dot(base, vec3(0.3333));
          base = mix(base, vec3(lum), 0.22) * (0.74 + 0.36 * broad);                       // faded, blotched
          base *= 1.0 - 0.28 * smoothstep(0.45, 0.85, streak) * (0.4 + 0.6 * broad);       // soot and oil pulled back by the airflow
          base *= mix(1.0, 0.72, smoothstep(0.2, -0.9, normalize(vMuN).y) * (0.5 + 0.5 * fine));   // grime underneath
          base = mix(base, base * 1.12 + 0.03, smoothstep(0.3, 0.95, normalize(vMuN).y) * 0.5);    // sun-bleached on top
          base *= 1.0 - 0.45 * seam; base *= 1.0 - 0.25 * rivet;
          float chip = smoothstep(0.80, 0.86, muN(q * 47.0) * 0.6 + fine * 0.5) * 0.7 + smoothstep(0.7, 1.0, normalize(vMuN).z) * smoothstep(0.55, 0.8, fine) * 0.6;   // chips, and wear on the faces that meet the air
          chip = clamp(chip, 0.0, 1.0); base = mix(base, vec3(0.40, 0.41, 0.42) * (0.8 + 0.4 * fine), chip * 0.6);
          muWear = chip; diffuseColor.rgb = base; }`,
          )
          .replace(
            "#include <roughnessmap_fragment>",
            `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (muF(vMuP * 4.0) - 0.5) * 0.35 - muWear * 0.25, 0.3, 0.96);`,
          )
          .replace(
            "#include <metalnessmap_fragment>",
            `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 0.85, muWear * 0.8);`,
          )));
    }),
    (i.customProgramCacheKey = () => "tb-museum"));
}
function BM(i) {
  const e = i.attributes.position,
    t = i.index ? i.index.array : null,
    n = (t ? t.length : e.count) / 3,
    s = /* @__PURE__ */ new Map(),
    a = new Int32Array(e.count);
  for (let c = 0; c < e.count; c++) {
    const h = Math.round(e.getX(c) * 2e3) + "," + Math.round(e.getY(c) * 2e3) + "," + Math.round(e.getZ(c) * 2e3);
    let u = s.get(h);
    (u === void 0 && ((u = s.size), s.set(h, u)), (a[c] = u));
  }
  const r = new Int32Array(s.size);
  for (let c = 0; c < r.length; c++) r[c] = c;
  const o = (c) => {
    for (; r[c] !== c;) ((r[c] = r[r[c]]), (c = r[c]));
    return c;
  };
  for (let c = 0; c < n; c++) {
    const h = o(a[t ? t[c * 3] : c * 3]),
      u = o(a[t ? t[c * 3 + 1] : c * 3 + 1]),
      f = o(a[t ? t[c * 3 + 2] : c * 3 + 2]);
    ((r[u] = h), (r[f] = h));
  }
  const l = /* @__PURE__ */ new Map();
  for (let c = 0; c < n; c++) {
    const h = o(a[t ? t[c * 3] : c * 3]);
    let u = l.get(h);
    (u || l.set(h, (u = [])), u.push(c));
  }
  return [...l.values()];
}
let el = null;
function OM(i) {
  if (!el) {
    const t = document.createElement("canvas");
    t.width = t.height = 256;
    const n = t.getContext("2d");
    n.translate(128, 128);
    const s = n.createRadialGradient(0, 0, 20, 0, 0, 126);
    (s.addColorStop(0, "rgba(40,40,44,0.0)"),
      s.addColorStop(0.5, "rgba(40,40,44,0.10)"),
      s.addColorStop(0.93, "rgba(40,40,44,0.16)"),
      s.addColorStop(0.97, "rgba(230,200,60,0.30)"),
      s.addColorStop(1, "rgba(40,40,44,0)"),
      (n.fillStyle = s),
      n.beginPath(),
      n.arc(0, 0, 126, 0, Ei),
      n.fill());
    for (let a = 0; a < 3; a++) {
      n.rotate(Ei / 3);
      const r = n.createLinearGradient(-60, 0, 60, 0);
      (r.addColorStop(0, "rgba(20,20,24,0)"),
        r.addColorStop(0.5, "rgba(20,20,24,0.34)"),
        r.addColorStop(1, "rgba(20,20,24,0)"),
        (n.fillStyle = r),
        n.beginPath(),
        n.moveTo(0, 0),
        n.arc(0, 0, 122, -0.5, 0.5),
        n.closePath(),
        n.fill());
    }
    ((el = new CanvasTexture(t)), (el.colorSpace = SRGBColorSpace));
  }
  const e = new Mesh(
    new CircleGeometry(i, 40),
    new MeshBasicMaterial({
      map: el,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  return ((e.castShadow = false), e);
}
function GM(i, e) {
  const t = Fh.get(i.id);
  if (!t) return null;
  const n = new Group(),
    s = t.spec.lift + t.half.y,
    gear = new Group(),
    spin = [];
  n.add(gear);
  for (const o of t.parts) {
    const l = new Mesh(o.geometry, o.material);
    ((l.position.y = s),
      (l.castShadow = !o.material.transparent),
      o.kind === "gear" &&
        typeof location < "u" &&
        location.search.includes("airdbg") &&
        (l.material = new MeshBasicMaterial({
          color: 16711680,
        })),
      (o.kind === "gear" ? gear : n).add(l));
  }
  for (const o of t.props) {
    const l = OM(o.r);
    (l.position.set(o.x, o.y + s, o.z), n.add(l), spin.push(l));
  }
  if (!t.hasGear) {
    const o = metal(9080468, 0.4),
      l = new MeshStandardMaterial({
        color: 1315862,
        roughness: 0.9,
      }),
      c = Math.min(...t.legs.map((h) => h[1])) - 0.26 + s;
    for (const [h, u, f] of t.legs) {
      const d = u + s + 0.08,
        m = d - c;
      (Ke(gear, new CylinderGeometry(0.03, 0.035, m, 8), o, h, c + m / 2, f), Ke(gear, new BoxGeometry(0.2, 0.04, 0.04), o, h, c, f));
      for (const b of [-0.07, 0.07]) Ke(gear, new CylinderGeometry(0.12, 0.12, 0.06, 16), l, h + b, c, f, 0, 0, Math.PI / 2);
    }
  }
  n.userData.air = {
    gear,
    spin,
  };
  for (const [o, l, c, h] of t.spec.noz) {
    const u = t.sqx(o * t.half.x),
      f = l * t.half.y + s,
      d = c * t.half.z,
      mesh = Ke(n, new CircleGeometry(h * 1.7, 24), Wu(), u, f, d - 0.06, 0, Math.PI, 0);
    mesh.castShadow = false;
    const b = Vc(h * 0.55),
      flame = Ke(n, b, buildWater(), u, f, d);
    ((flame.castShadow = false),
      e.push({
        mesh,
        flame,
        pos: new Vector3(u, f, d - 0.1),
        r: h,
      }));
  }
  return n;
}
const eh = /* @__PURE__ */ new Map();
export function tintedMaterial(tpl, v) {
  if (eh.has(v.id)) return eh.get(v.id);
  const t = tpl.material.clone(),
    n = {
      value: new Color(v.color),
    },
    s = {
      value: new Color(v.trim),
    };
  return (
    (t.onBeforeCompile = (a) => {
      ((a.uniforms.uTint = n),
        (a.uniforms.uTrim = s),
        (a.fragmentShader = a.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
uniform vec3 uTint;
uniform vec3 uTrim;`,
          )
          .replace(
            "#include <map_fragment>",
            `#include <map_fragment>
        { float tbL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
          float tbS = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) - min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b);
          float tbM = smoothstep(0.22, 0.5, tbL) * (1.0 - smoothstep(0.08, 0.25, tbS));
          diffuseColor.rgb = mix(diffuseColor.rgb, uTint * (0.55 + tbL * 0.6), tbM); }`,
          )));
    }),
    (t.customProgramCacheKey = () => "tb-tint"),
    eh.set(v.id, t),
    t
  );
}
export function meshVehicle(v, glows) {
  const t = oc.get(v.id) || oc.get(v.cls);
  if (!t) return null;
  const n = new Group(),
    s = new Mesh(t.geometry, t.spec.plain ? t.material : tintedMaterial(t, v));
  if (((s.castShadow = true), (s.position.y = t.spec.lift), n.add(s), t.lo && (n.userData.lodHull = [s, t.geometry, t.lo]), t.spec.rider)) {
    const a = globalThis.__rider || t.spec.rider;
    ap(n, a[0], a[1] + t.spec.lift, a[2], a[3], v.color);
  }
  for (const [a, r, o, l] of t.spec.noz) {
    const c = a * t.half.x,
      h = r * t.half.y + t.spec.lift,
      u = o * t.half.z,
      mesh = Ke(n, new CircleGeometry(l * 1.7, 24), Wu(), c, h, u - 0.06, 0, Math.PI, 0);
    mesh.castShadow = false;
    const d = Vc(l * 0.55),
      flame = Ke(n, d, buildWater(), c, h, u);
    ((flame.castShadow = false),
      glows.push({
        mesh,
        flame,
        pos: new Vector3(c, h, u - 0.1),
        r: l,
      }));
  }
  return n;
}
const Ei = Math.PI * 2;
const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
export const KEYS = ["z", "w", "ht", "hb", "y", "x", "e"];
export function loft(sections, { n: e = 28, sub = 6, capTail = true, capNose = true } = {}) {
  const a = sections.map((g) => ({
      y: 0,
      x: 0,
      e: 2.4,
      hb: g.ht,
      ...g,
    })),
    r = [];
  for (let g = 0; g < a.length - 1; g++) {
    const p = a[Math.max(0, g - 1)],
      x = a[g],
      v = a[g + 1],
      M = a[Math.min(a.length - 1, g + 2)];
    for (let k = 0; k < sub; k++) {
      const P = k / sub,
        w = {};
      for (const T of KEYS) w[T] = cr(p[T], x[T], v[T], M[T], P);
      r.push(w);
    }
  }
  r.push({
    ...a[a.length - 1],
  });
  for (const g of r) ((g.w = Math.max(1e-3, g.w)), (g.ht = Math.max(1e-3, g.ht)), (g.hb = Math.max(1e-3, g.hb)), (g.e = Math.max(1.6, g.e)));
  const o = [],
    l = [],
    c = [],
    h = r[0].z,
    u = r[r.length - 1].z;
  r.forEach((g) => {
    for (let p = 0; p <= e; p++) {
      const x = (p / e) * Ei,
        v = Math.cos(x),
        M = Math.sin(x),
        k = 2 / g.e;
      (o.push(g.x + (g.w / 2) * Math.sign(v) * Math.pow(Math.abs(v), k), g.y + (M >= 0 ? g.ht : g.hb) * Math.sign(M) * Math.pow(Math.abs(M), k), g.z),
        l.push(p / e, (g.z - h) / (u - h)));
    }
  });
  const f = e + 1;
  for (let g = 0; g < r.length - 1; g++)
    for (let p = 0; p < e; p++) {
      const x = g * f + p,
        v = x + 1,
        M = x + f,
        k = M + 1;
      c.push(x, v, M, v, k, M);
    }
  const d = (g, p) => {
    const x = r[g],
      v = o.length / 3;
    (o.push(x.x, x.y + (x.ht - x.hb) / 2, x.z), l.push(0.5, g ? 1 : 0));
    for (let M = 0; M < e; M++) {
      const k = g * f + M,
        P = k + 1;
      p ? c.push(v, P, k) : c.push(v, k, P);
    }
  };
  (capTail && d(0, true), capNose && d(r.length - 1, false));
  const m = new BufferGeometry();
  (m.setAttribute("position", new Float32BufferAttribute(o, 3)),
    m.setAttribute("uv", new Float32BufferAttribute(l, 2)),
    m.setIndex(c),
    m.computeVertexNormals());
  const b = m.attributes.normal;
  for (let g = 0; g < r.length; g++) {
    const p = g * f,
      x = p + e,
      v = b.getX(p) + b.getX(x),
      M = b.getY(p) + b.getY(x),
      k = b.getZ(p) + b.getZ(x),
      P = Math.hypot(v, M, k) || 1;
    (b.setXYZ(p, v / P, M / P, k / P), b.setXYZ(x, v / P, M / P, k / P));
  }
  return m;
}
function Bh(i, depth, t = 0.025) {
  const n = new Shape();
  (i.forEach(([a, r], o) => (o ? n.lineTo(a, r) : n.moveTo(a, r))), n.closePath());
  const s = new ExtrudeGeometry(n, {
    depth,
    bevelEnabled: true,
    bevelThickness: t,
    bevelSize: t,
    bevelSegments: 2,
    steps: 1,
  });
  return (s.rotateX(Math.PI / 2), s.translate(0, depth / 2, 0), s);
}
function np(i, depth, t = 0.02) {
  const n = new Shape();
  (i.forEach(([a, r], o) => (o ? n.lineTo(a, r) : n.moveTo(a, r))), n.closePath());
  const s = new ExtrudeGeometry(n, {
    depth,
    bevelEnabled: true,
    bevelThickness: t,
    bevelSize: t,
    bevelSegments: 2,
    steps: 1,
  });
  return (s.translate(0, 0, -depth / 2), s.rotateY(-Math.PI / 2), s);
}
function xd(i, e = true) {
  const t = new CanvasTexture(i);
  return ((t.wrapS = t.wrapT = RepeatWrapping), (t.anisotropy = 8), e && (t.colorSpace = SRGBColorSpace), t);
}
let tl = null;
let th = null;
export function panelMaps() {
  if (tl) return [tl, th];
  const i = 512,
    e = document.createElement("canvas");
  e.width = e.height = i;
  const t = e.getContext("2d");
  ((t.fillStyle = "#808080"), t.fillRect(0, 0, i, i));
  let n = 7;
  const s = () => ((n = (n * 1664525 + 1013904223) >>> 0), n / 4294967296);
  ((t.strokeStyle = "#303030"), (t.lineWidth = 2.5));
  for (let u = 0; u < 9; u++) {
    const f = ((u + 0.5) * i) / 9 + (s() - 0.5) * 14;
    (t.beginPath(), t.moveTo(0, f));
    let d = 0;
    for (; d < i;)
      if (((d += 30 + s() * 90), t.lineTo(Math.min(i, d), f), s() < 0.35)) {
        const m = (s() - 0.5) * 26;
        t.lineTo(Math.min(i, d), f + m);
      }
    t.stroke();
  }
  for (let u = 0; u < 26; u++) {
    const f = s() * i,
      d = s() * i,
      m = 20 + s() * 70;
    (t.beginPath(), t.moveTo(f, d), t.lineTo(f, d + m), t.stroke());
  }
  t.fillStyle = "#383838";
  for (let u = 0; u < 18; u++) t.fillRect(s() * i, s() * i, 16 + s() * 34, 5 + s() * 4);
  t.fillStyle = "#a8a8a8";
  for (let u = 0; u < 240; u++) (t.beginPath(), t.arc(s() * i, s() * i, 1.6, 0, Ei), t.fill());
  const a = t.getImageData(0, 0, i, i).data,
    r = t.createImageData(i, i),
    o = t.createImageData(i, i),
    l = (u, f) => a[(((f + i) % i) * i + ((u + i) % i)) * 4] / 255;
  for (let u = 0; u < i; u++)
    for (let f = 0; f < i; f++) {
      const d = (l(f + 1, u) - l(f - 1, u)) * 2.2,
        m = (l(f, u + 1) - l(f, u - 1)) * 2.2,
        b = Math.hypot(d, m, 1),
        g = (u * i + f) * 4;
      ((r.data[g] = ((-d / b) * 0.5 + 0.5) * 255),
        (r.data[g + 1] = ((m / b) * 0.5 + 0.5) * 255),
        (r.data[g + 2] = ((1 / b) * 0.5 + 0.5) * 255),
        (r.data[g + 3] = 255));
      const p = 150 + (0.5 - l(f, u)) * 120 + (s() - 0.5) * 30;
      ((o.data[g] = o.data[g + 1] = o.data[g + 2] = p), (o.data[g + 3] = 255));
    }
  const c = document.createElement("canvas");
  ((c.width = c.height = i), c.getContext("2d").putImageData(r, 0, 0));
  const h = document.createElement("canvas");
  return ((h.width = h.height = i), h.getContext("2d").putImageData(o, 0, 0), (tl = xd(c, false)), (th = xd(h, false)), [tl, th]);
}
export function metal(color = 2830134, roughness = 0.42) {
  const [normalMap, roughnessMap] = panelMaps();
  return new MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.95,
    normalMap,
    normalScale: new Vector2(0.4, 0.4),
    roughnessMap,
    envMapIntensity: 1.2,
  });
}
const Z0 = () =>
  new MeshPhysicalMaterial({
    color: 329997,
    roughness: 0.04,
    metalness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.4,
    transparent: true,
    opacity: 0.86,
  });
const jM = () =>
  new MeshBasicMaterial({
    color: new Color(4172031).multiplyScalar(4.2),
    toneMapped: false,
  });
let nh = null;
function Wu() {
  if (!nh) {
    const i = document.createElement("canvas");
    i.width = i.height = 64;
    const e = i.getContext("2d"),
      t = e.createRadialGradient(32, 32, 0, 32, 32, 32);
    (t.addColorStop(0, "rgba(255,255,255,1)"),
      t.addColorStop(0.25, "rgba(255,255,255,0.75)"),
      t.addColorStop(0.6, "rgba(255,255,255,0.18)"),
      t.addColorStop(1, "rgba(255,255,255,0)"),
      (e.fillStyle = t),
      e.fillRect(0, 0, 64, 64),
      (nh = new CanvasTexture(i)));
  }
  return new MeshBasicMaterial({
    map: nh,
    color: 4172031,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: DoubleSide,
  });
}
const is = (i, e = 3) =>
  new MeshBasicMaterial({
    color: new Color(i).multiplyScalar(e),
    toneMapped: false,
  });
function Ke(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, o = 0, rz = 0, sx = 1, h = 1, sz = 1) {
  const f = new Mesh(geo, mat);
  return (f.position.set(x, y, z), f.rotation.set(rx, o, rz), f.scale.set(sx, h, sz), (f.castShadow = true), parent.add(f), f);
}
const J0 = (i) => {
  (i(1), i(-1));
};
export const uTime = {
  value: 0,
};
const ih = /* @__PURE__ */ new Map();
function Vc(i) {
  const e = i.toFixed(3);
  if (!ih.has(e)) {
    const t = new CylinderGeometry(i, i, 1, 20, 14, true);
    (t.rotateX(-Math.PI / 2), t.translate(0, 0, -0.5), ih.set(e, t));
  }
  return ih.get(e);
}
export function buildWater() {
  return new ShaderMaterial({
    uniforms: {
      uTime,
      uCol: {
        value: new Color(0.3, 0.55, 1),
      },
      uHot: {
        value: new Color(1, 1, 1),
      },
      uGain: {
        value: 1,
      },
      uDia: {
        value: 0.4,
      },
      uN: {
        value: 5,
      },
      uRag: {
        value: 0.5,
      },
      uSeed: {
        value: Math.random() * 40,
      },
      uLen: {
        value: 2,
      },
      uBend: {
        value: new Vector2(),
      },
      uBulge: {
        value: 0.22,
      },
      uTaper: {
        value: 0.75,
      },
    },
    vertexShader: `uniform vec2 uBend; uniform float uBulge, uTaper, uDia, uN; varying vec3 vN, vV; varying float vT, vA;
      void main() { float t = -position.z; float prof = (1.0 + uBulge * sin(3.14159 * min(1.0, t * 2.4))) * pow(max(1.0 - t, 0.0), uTaper) * (1.0 - 0.16 * min(1.0, uDia) * cos((t * uN - 0.16) * 6.2832) * exp(-t * 2.0));
        vec3 p = vec3(position.xy * prof, position.z); p.xy += uBend * t * t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalMatrix * vec3(normal.xy, 0.0); vV = -mv.xyz; vT = t; vA = atan(position.y, position.x); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol, uHot; uniform float uTime, uGain, uDia, uN, uRag, uSeed, uLen; varying vec3 vN, vV; varying float vT, vA;
      float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      void main() { float nv = abs(dot(normalize(vN), normalize(vV))); float body = pow(nv, 2.4);
        vec3 q = vec3(cos(vA) * 1.4, sin(vA) * 1.4, vT * uLen * 1.3 - uTime * 16.0 + uSeed); float n = n3(q) * 0.65 + n3(q * 2.3) * 0.35;
        float rag = smoothstep(0.0, 0.55, (1.0 - vT) * 1.2 - n * uRag * (0.2 + vT * 1.1));
        float dia = pow(0.5 + 0.5 * cos((vT * uN - 0.16) * 6.2832), 6.0) * exp(-vT * 2.4) * uDia * step(0.02, vT);
        float hot = exp(-vT * 5.5);
        vec3 col = mix(uCol, uHot, clamp(hot * 0.6 + dia * 0.55, 0.0, 1.0)) * (0.32 + 1.5 * hot + 2.4 * dia) * (0.75 + 0.5 * n);
        float a = body * rag * (0.3 + 0.7 * (1.0 - vT) + 0.5 * dia) * smoothstep(0.0, 0.03, vT);
        gl_FragColor = vec4(col * uGain, a); }`,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    toneMapped: false,
  });
}
export function engine(parent, mat, t, len, x, y, z, glows, petals = 10) {
  const c = [
      [t * 0.72, 0],
      [t * 0.9, len * 0.12],
      [t, len * 0.45],
      [t * 0.97, len * 0.8],
      [t * 0.86, len],
      [t * 0.8, len],
      [t * 0.9, len * 0.5],
      [t * 0.6, len * 0.1],
    ].map(([m, b]) => new Vector2(m, b)),
    h = new LatheGeometry(c, 24);
  (h.rotateX(Math.PI / 2), h.translate(0, 0, -len), (Ke(parent, h, mat, x, y, z + len * 0.5).material.side = DoubleSide));
  for (let m = 0; m < petals; m++) {
    const b = (m / petals) * Ei;
    Ke(
      parent,
      new BoxGeometry(((t * 1.9) / petals) * 2.2, 0.02, len * 0.42),
      mat,
      x + Math.cos(b) * t * 0.98,
      y + Math.sin(b) * t * 0.98,
      z - len * 0.26,
      0,
      0,
      b + Math.PI / 2,
    );
  }
  for (let m = 0; m < 6; m++) Ke(parent, new BoxGeometry(t * 1.3, 0.025, 0.03), mat, x, y, z - len * 0.28, 0, 0, (m / 6) * Math.PI).castShadow = false;
  Ke(parent, new SphereGeometry(t * 0.2, 10, 8), mat, x, y, z - len * 0.27);
  const mesh = Ke(parent, new CircleGeometry(t * 0.66, 24), jM(), x, y, z - len * 0.22, 0, Math.PI, 0);
  mesh.castShadow = false;
  const f = Vc(t * 0.7),
    flame = Ke(parent, f, buildWater(), x, y, z - len * 0.45);
  ((flame.castShadow = false),
    glows.push({
      mesh,
      flame,
      pos: new Vector3(x, y, z - len * 0.5),
      r: t,
    }));
}
const Zn = /* @__PURE__ */ new Map();
export function hullGeo(key, f, min, max, paintFn, h = 0.05) {
  const r = key + ":" + paintFn.id;
  return (Zn.has(r) || Zn.set(r, polygonise(f, min, max, h, paintFn)), Zn.get(r));
}
export function scheme(i, { spine = 0.13, noseZ = 9, tailZ = -9, cavity = () => false, band = null }) {
  const r = new Color(i.color),
    o = new Color(i.trim),
    l = r.clone().multiplyScalar(0.3),
    c = r.clone().lerp(new Color(1, 1, 1), 0.7),
    h = new Color(0.012, 0.014, 0.018),
    u = [0, 0, 0],
    f = new Color(),
    d = (m, b, g, p, x) => {
      const v = Math.abs(m);
      if (cavity(v, b, g)) f.copy(h);
      else {
        (f.copy(r),
          x < -0.25 && f.lerp(l, Math.min(1, (-x - 0.25) * 2.2)),
          x > 0.25 && v < spine && f.copy(v > spine - 0.03 ? c : o),
          g > noseZ && f.copy(g < noseZ + 0.06 ? c : o),
          g < tailZ && f.lerp(l, 0.7),
          band && band(v, b, g) && f.copy(o));
        const M = 0.94 + 0.12 * Math.abs(Math.sin(m * 37.1 + b * 51.7 + g * 29.3));
        f.multiplyScalar(M);
      }
      return ((u[0] = f.r), (u[1] = f.g), (u[2] = f.b), u);
    };
  return ((d.id = i.id), d);
}
export function hullMat() {
  const [normalMap, roughnessMap] = panelMaps();
  return new MeshPhysicalMaterial({
    vertexColors: true,
    normalMap,
    normalScale: new Vector2(0.22, 0.22),
    roughnessMap,
    roughness: 0.5,
    metalness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.35,
  });
}
const YM = (i, e) => e - i;
export const suitMat = () =>
  new MeshStandardMaterial({
    color: 1711395,
    roughness: 0.7,
    metalness: 0.15,
  });
export function helmet(i, e, t, n, s = 0, color = 15526628) {
  (Ke(
    i,
    new SphereGeometry(0.17, 20, 16),
    new MeshPhysicalMaterial({
      color,
      roughness: 0.25,
      clearcoat: 1,
    }),
    e,
    t,
    n,
    0,
    0,
    0,
    1,
    1.05,
    1.12,
  ),
    Ke(i, new SphereGeometry(0.175, 18, 12, 0, Ei, 1, 0.75), Z0(), e, t, n + 0.02, 1.5 + s, 0, 0, 1.02, 1, 1.02));
}
function ap(i, e, t, n, s, color) {
  const r = new Group();
  if ((r.position.set(e, t, n), r.scale.setScalar(s), i.add(r), Ss.geometry)) {
    const u = globalThis.__riderOff || [0, 0.45, 0.1],
      f = new Mesh(Ss.geometry, color === void 0 ? Ss.material : UM(color));
    return (f.position.set(u[0], u[1], u[2]), (f.castShadow = true), r.add(f), r);
  }
  const o = (u, f, d) => {
    const m = Math.abs(u);
    let b = xt(m, f, d, 0, 0.755, -0.2, 0.205, 0.125, 0.25);
    return (
      (b = St(b, Na(m, f, d, 0, 0.6, -0.62, 0, 0.71, -0.32, 0.125, 0.15), 0.07)),
      (b = St(b, xt(m, f, d, 0, 0.53, -0.8, 0.185, 0.125, 0.17), 0.07)),
      (b = St(b, xt(m, f, d, 0.215, 0.8, -0.1, 0.085, 0.08, 0.1), 0.05)),
      (b = St(b, Na(m, f, d, 0.225, 0.78, -0.06, 0.315, 0.63, 0.17, 0.07, 0.052), 0.04)),
      (b = St(b, Na(m, f, d, 0.315, 0.63, 0.17, 0.275, 0.555, 0.4, 0.052, 0.04), 0.035)),
      (b = St(b, xt(m, f, d, 0.272, 0.545, 0.455, 0.05, 0.042, 0.072), 0.025)),
      (b = St(b, Na(m, f, d, 0.12, 0.5, -0.76, 0.31, 0.27, -0.31, 0.108, 0.072), 0.06)),
      (b = St(b, xt(m, f, d, 0.315, 0.262, -0.285, 0.07, 0.075, 0.075), 0.03)),
      (b = St(b, Na(m, f, d, 0.315, 0.25, -0.31, 0.33, -0.06, -0.5, 0.062, 0.045), 0.04)),
      (b = St(b, xt(m, f, d, 0.325, 0.12, -0.42, 0.058, 0.11, 0.07), 0.04)),
      (b = St(b, xt(m, f, d, 0.33, -0.13, -0.45, 0.058, 0.055, 0.14), 0.03)),
      (b = St(b, Na(m, f, d, 0, 0.82, -0.08, 0, 0.91, 0.03, 0.062, 0.055), 0.04)),
      b
    );
  };
  Zn.has("rider") ||
    Zn.set(
      "rider",
      polygonise(o, [-0.5, -0.3, -1.05], [0.5, 1.1, 0.6], 0.02, (u, f, d, m) => {
        const b = Math.abs(u),
          g = b > 0.2 && f > 0.5 && d > -0.14,
          p = f < 0.5 && d > -0.74;
        return f < -0.03 || (d > 0.4 && f < 0.63) || (f > 0.845 && b < 0.09)
          ? [0, 0, 0.35]
          : g
            ? d < 0.1
              ? [1, 0, 0]
              : d < 0.15
                ? [0, 1, 0]
                : [0, 0, 1]
            : p
              ? f > 0.2 && Math.abs(m) > 0.45 && b > 0.2
                ? [1, 0, 0]
                : f < 0.2 && f > 0.15
                  ? [0, 1, 0]
                  : [0, 0, 1]
              : f > 0.66 && d > -0.47
                ? [1, 0, 0]
                : f > 0.63 && d > -0.5
                  ? [0, 1, 0]
                  : [0, 0, 1];
      }),
    );
  const l = Zn.get("rider").clone(),
    c = l.attributes.color,
    h = new Color(color === void 0 ? 9279398 : color);
  for (let u = 0; u < c.count; u++) {
    const f = c.getX(u),
      d = c.getY(u),
      m = c.getZ(u);
    c.setXYZ(u, h.r * f * 0.85 + d * 0.82 + m * 0.075, h.g * f * 0.85 + d * 0.82 + m * 0.078, h.b * f * 0.85 + d * 0.8 + m * 0.09);
  }
  Ke(
    r,
    l,
    new MeshStandardMaterial({
      color: 16777215,
      roughness: 0.58,
      metalness: 0.1,
      vertexColors: true,
    }),
  );
  {
    const u = new Group();
    (u.position.set(0, 0.985, 0.1), u.scale.set(0.8, 0.82, 0.92), r.add(u), helmet(u, 0, 0, 0, 0.25, color === void 0 ? 15526628 : color));
    const f = new MeshStandardMaterial({
      color: 1513757,
      roughness: 0.4,
      metalness: 0.4,
    });
    Ke(u, new BoxGeometry(0.2, 0.07, 0.1), f, 0, -0.1, 0.15, 0.3, 0, 0);
  }
  if (color !== void 0) {
    const u = new MeshStandardMaterial({
        color,
        roughness: 0.45,
        metalness: 0.1,
      }),
      f = new MeshStandardMaterial({
        color: 2829875,
        roughness: 0.4,
        metalness: 0.5,
      });
    (Ke(r, new BoxGeometry(0.24, 0.06, 0.52), u, 0, 0.79, -0.46, -0.37, 0, 0),
      Ke(r, new BoxGeometry(0.07, 0.065, 0.4), f, 0, 0.8, -0.44, -0.37, 0, 0),
      J0((d) => {
        (Ke(r, new SphereGeometry(0.095, 14, 10), f, d * 0.21, 0.82, -0.1, 0, 0, 0, 1, 0.8, 1.1),
          Ke(r, new SphereGeometry(0.068, 12, 10), f, d * 0.27, 0.55, 0.42, 0, 0, 0, 1, 0.9, 1.3),
          Ke(r, new SphereGeometry(0.075, 12, 10), u, d * 0.325, 0.25, -0.3, 0, 0, 0, 0.8, 1.1, 1));
      }));
  }
  return r;
}
export function bike(v, glows) {
  const t = new Group(),
    n = metal(),
    s = metal(v.trim, 0.35),
    a = (o, l, c) => {
      const h = Math.abs(o);
      let u = xt(h, l, c, 0, 0, -0.35, 0.3, 0.3, 1.75);
      return (
        (u = St(u, xt(h, l, c, 0, 0.14, 1.25, 0.2, 0.22, 0.95), 0.3)),
        (u = St(u, xt(h, l, c, 0, 0.3, 0.25, 0.23, 0.2, 0.55), 0.22)),
        (u = St(u, xt(h, l, c, 0, 0.3, -1.45, 0.17, 0.15, 0.62), 0.2)),
        (u = St(u, xt(h, l, c, 0.2, -0.06, -1.25, 0.24, 0.26, 0.72), 0.2)),
        (u = St(u, Na(h, l, c, 0.16, 0.02, 1, 0.56, -0.04, 2.25, 0.1, 0.05), 0.16)),
        (u = St(u, xt(h, l, c, 0.56, -0.04, 2.3, 0.2, 0.04, 0.34), 0.08)),
        (u = St(u, xt(h, l, c, 0.33, -0.2, -0.35, 0.1, 0.06, 0.32), 0.1)),
        (u = Gn(u, -xt(h, l, c, 0, 0.5, -0.62, 0.19, 0.1, 0.5), 0.05)),
        (u = Gn(u, -sr(h, l, c, 0, -0.16, 0.5, 0, -0.22, 1.5, 0.11), 0.05)),
        (u = Gn(u, -sr(h, l, c, 0.2, -0.06, -1.6, 0.2, -0.06, -2.4, 0.19), 0.03)),
        Math.max(u, -1.98 - c)
      );
    },
    r = scheme(v, {
      spine: 0.07,
      noseZ: 1.85,
      tailZ: -1.75,
      cavity: (o, l, c) => (c > 0.45 && c < 1.55 && l < -0.1 && o < 0.12) || (c < -1.62 && Math.hypot(o - 0.2, l + 0.06) < 0.185),
    });
  return (
    Ke(t, hullGeo("bike", a, [-0.85, -0.45, -2.05], [0.85, 0.6, 2.75], r, 0.035), hullMat()),
    ap(t, 0, 0, 0, 1),
    J0((o) => {
      (Ke(t, new CylinderGeometry(0.028, 0.028, 0.5, 8), n, o * 0.24, 0.5, 0.45, 0, 0, Math.PI / 2 - o * 0.2),
        Ke(
          t,
          Bh(
            [
              [0, 0],
              [0.6, -0.25],
              [0.68, -0.05],
              [0.12, 0.42],
            ],
            0.03,
          ),
          s,
          o * 0.24,
          0.08,
          -1.35,
          0,
          0,
          o * 0.45,
          o,
          1,
          1,
        ),
        (Ke(t, new CylinderGeometry(0.2, 0.2, 0.04, 20), is(3520767, 2.2), o * 0.3, -0.34, 0.4).castShadow = false),
        engine(t, n, 0.17, 0.6, o * 0.2, -0.06, -1.9, glows, 8));
    }),
    Ke(
      t,
      np(
        [
          [-1.95, 0.3],
          [-1.2, 0.38],
          [-1.42, 0.86],
          [-1.9, 0.78],
        ],
        0.035,
      ),
      s,
    ),
    (Ke(t, new SphereGeometry(0.06, 10, 8), is(16773312, 4), 0, 0.12, 2.18).castShadow = false),
    t
  );
}
export function cruiser(v, glows) {
  const t = new Group(),
    n = metal(),
    s = metal(v.trim, 0.3),
    a = (o, l, c) => {
      const h = Math.abs(o);
      let u = xt(h, l, c, 0, 0, -0.3, 1, 0.34, 2.35);
      return (
        (u = St(u, xt(h, l, c, 0, -0.05, 1.85, 0.6, 0.2, 1.15), 0.4)),
        (u = St(u, xt(h, l, c, 0.88, 0.04, -1.05, 0.4, 0.36, 1.45), 0.3)),
        (u = St(u, xt(h, l, c, 0.8, -0.02, 1.15, 0.3, 0.24, 0.75), 0.28)),
        (u = St(u, xt(h, l, c, 0, 0.3, 0.1, 0.52, 0.3, 1.05), 0.3)),
        (u = St(u, xt(h, l, c, 0, 0.3, -1.6, 0.5, 0.3, 0.95), 0.3)),
        (u = St(u, xt(h, l, c, 0.86, 0.36, -2.1, 0.05, 0.34, 0.5), 0.14)),
        (u = Gn(u, -xt(h, l, c, 0, 0.6, 0.12, 0.36, 0.28, 0.74), 0.07)),
        (u = Gn(u, -sr(h, l, c, 0.88, 0.1, 0.05, 0.88, 0.1, 1.3, 0.18), 0.06)),
        (u = Gn(u, -box(h, l, c, 0, -0.42, -2.3, 0.62, 0.16, 0.6, 0.05), 0.06)),
        (u = Gn(u, -box(h, l, c, 0.42, 0.34, 1.75, 0.16, 0.06, 0.3, 0.03), 0.04)),
        (u = Gn(u, YM(l, -0.36), 0.05)),
        Math.max(u, -2.52 - c)
      );
    },
    r = scheme(v, {
      spine: 0.16,
      noseZ: 2.55,
      tailZ: -2.3,
      cavity: (o, l, c) =>
        (c > 0.25 && c < 1.35 && Math.hypot(o - 0.88, l - 0.1) < 0.16) ||
        (c < -1.75 && l < -0.22 && o < 0.6) ||
        (Math.abs(o - 0.42) < 0.15 && l > 0.2 && c > 1.47 && c < 2.03 && l > 0.24) ||
        (l > 0.36 && Math.hypot(o / 0.36, (c - 0.12) / 0.74) < 0.9 && c > -0.6 && c < 0.85),
      band: (o, l, c) => o > 0.75 && l > 0 && Math.abs(c + 0.3 + (o - 0.75) * 1.2) < 0.09,
    });
  return (
    Ke(t, hullGeo("cruiser", a, [-1.45, -0.42, -2.6], [1.45, 0.82, 3.1], r, 0.045), hullMat()),
    Zn.has("cr-glass") ||
      Zn.set(
        "cr-glass",
        polygonise((o, l, c) => Math.max(xt(o, l, c, 0, 0.52, 0.12, 0.35, 0.3, 0.72), 0.44 - l), [-0.45, 0.38, -0.7], [0.45, 0.9, 0.95], 0.035),
      ),
    (Ke(t, Zn.get("cr-glass"), Z0()).castShadow = false),
    helmet(t, 0, 0.56, -0.05),
    Ke(t, new BoxGeometry(0.5, 0.22, 0.3), suitMat(), 0, 0.4, -0.18),
    J0((o) => {
      (Ke(
        t,
        Bh(
          [
            [0, 0],
            [0.7, -0.1],
            [0.78, 0.22],
            [0.1, 0.34],
          ],
          0.035,
        ),
        s,
        o * 0.5,
        -0.1,
        2.05,
        0,
        0,
        0,
        o,
        1,
        1,
      ),
        (Ke(t, new BoxGeometry(0.5, 0.03, 1.5), is(3520767, 1.6), o * 0.62, -0.37, -0.3).castShadow = false),
        (Ke(t, new BoxGeometry(0.2, 0.04, 0.06), is(16773312, 5), o * 0.42, -0.02, 2.72).castShadow = false),
        (Ke(t, new BoxGeometry(0.32, 0.05, 0.04), is(16722456, 3), o * 0.86, 0.3, -2.54).castShadow = false),
        engine(t, n, 0.27, 0.8, o * 0.62, 0.06, -2.45, glows, 12));
    }),
    engine(t, n, 0.22, 0.7, 0, 0.3, -2.48, glows, 10),
    Ke(
      t,
      Bh(
        [
          [-1.12, 0],
          [1.12, 0],
          [1, 0.4],
          [-1, 0.4],
        ],
        0.04,
      ),
      s,
      0,
      0.74,
      -2.5,
    ),
    t
  );
}
export function twinjet(v, glows) {
  const t = new Group(),
    n = metal(),
    s = metal(v.trim, 0.3),
    a = (o, l, c) => {
      const h = Math.abs(o);
      let u = xt(h, l, c, 1.4, 0.1, 0.75, 0.6, 0.6, 2.45);
      ((u = St(u, xt(h, l, c, 1.4, 0.62, -0.35, 0.07, 0.42, 0.95), 0.2)),
        (u = St(u, xt(h, l, c, 2, 0.08, 0.1, 0.5, 0.06, 0.85), 0.16)),
        (u = Math.max(u, -1.5 - c)));
      let f = St(u, xt(h, l, c, 0.72, 0.04, -0.75, 0.95, 0.1, 1.15), 0.3);
      ((f = St(f, xt(h, l, c, 0, 0, -2.25, 0.45, 0.36, 1.35), 0.32)),
        (f = St(f, xt(h, l, c, 0, 0.2, -3.3, 0.6, 0.04, 0.3), 0.14)),
        (f = Gn(f, -sr(h, l, c, 1.4, 0.1, 2.3, 1.4, 0.1, 3.6, 0.42), 0.06)),
        (f = Gn(f, -sr(h, l, c, 1.4, 0.1, -1.2, 1.4, 0.1, -2.2, 0.46), 0.04)),
        (f = Gn(f, -xt(h, l, c, 0, 0.36, -2.05, 0.3, 0.22, 0.62), 0.06)));
      for (let d = 0; d < 3; d++) f = Gn(f, -box(h, l, c, 1.4, 0.1, -0.3 - d * 0.3, 0.7, 0.7, 0.03, 0.02), 0.03) + 0;
      return f;
    },
    r = scheme(v, {
      spine: 0.11,
      noseZ: 9,
      tailZ: -3.2,
      cavity: (o, l, c) =>
        (c > 2.35 && Math.hypot(o - 1.4, l - 0.1) < 0.41) ||
        (c < -1.22 && c > -1.6 && Math.hypot(o - 1.4, l - 0.1) < 0.45) ||
        (l > 0.18 && Math.hypot(o / 0.3, (c + 2.05) / 0.62) < 0.9),
      band: (o, l, c) => (Math.abs(o - 1.4) < 0.62 && c > 2.6) || (Math.abs(c + 0.75) < 0.07 && o > 0.3 && o < 0.9 && l > 0),
    });
  return (
    Ke(t, hullGeo("twinjet", a, [-2.6, -0.6, -3.7], [2.6, 1.15, 3.3], r, 0.055), hullMat()),
    Zn.has("tj-glass") ||
      Zn.set(
        "tj-glass",
        polygonise((o, l, c) => Math.max(xt(o, l, c, 0, 0.3, -2.05, 0.29, 0.26, 0.6), 0.24 - l), [-0.4, 0.18, -2.75], [0.4, 0.65, -1.35], 0.03),
      ),
    (Ke(t, Zn.get("tj-glass"), Z0()).castShadow = false),
    helmet(t, 0, 0.36, -2.15),
    J0((o) => {
      const l = o * 1.4;
      Ke(
        t,
        loft(
          [
            {
              z: 2.35,
              w: 0.34,
              ht: 0.17,
              x: l,
            },
            {
              z: 2.9,
              w: 0.26,
              ht: 0.13,
              x: l,
            },
            {
              z: 3.45,
              w: 0.02,
              ht: 0.01,
              x: l,
            },
          ],
          {
            n: 16,
            sub: 4,
          },
        ),
        s,
        0,
        0.1,
        0,
      );
      for (let c = 0; c < 8; c++)
        Ke(t, new BoxGeometry(0.02, 0.36, 0.3), n, l + Math.cos((c / 8) * Ei) * 0.26, 0.1 + Math.sin((c / 8) * Ei) * 0.26, 2.5, 0, 0, (c / 8) * Ei);
      ((Ke(t, new BoxGeometry(0.4, 0.03, 1.8), is(3520767, 1.6), l, -0.5, 0.6).castShadow = false),
        (Ke(t, new BoxGeometry(0.04, 0.05, 0.5), is(o > 0 ? 16722456 : 2817882, 3), o * 2.5, 0.08, 0.1).castShadow = false),
        engine(t, n, 0.44, 1, l, 0.1, -1.6, glows, 14));
    }),
    t
  );
}
export function amphib(v, glows) {
  const t = new Group(),
    n = metal();
  metal(v.trim, 0.3);
  const s = (r, o, l) => {
      const c = Math.abs(r);
      let h = xt(c, o, l, 0, 0, -0.1, 0.92, 0.52, 2.7);
      ((h = St(h, xt(c, o, l, 0, 0.08, 1.55, 0.62, 0.4, 1.2), 0.35)),
        (h = St(h, xt(c, o, l, 1, -0.02, 0.45, 0.85, 0.13, 1.15), 0.35)),
        (h = St(h, xt(c, o, l, 1.75, 0, -0.3, 0.6, 0.07, 0.75), 0.3)),
        (h = St(h, xt(c, o, l, 0, 0.62, -1.45, 0.07, 0.5, 0.95), 0.22)),
        (h = St(h, xt(c, o, l, 0, -0.5, -0.5, 0.09, 0.26, 1.2), 0.18)));
      let u = xt(c, o, l, 0.68, -0.04, -2.35, 0.44, 0.44, 0.85);
      ((u = Math.max(u, -3.05 - l)),
        (h = St(h, u, 0.22)),
        (h = Gn(h, -sr(c, o, l, 0.68, -0.04, -2.5, 0.68, -0.04, -3.6, 0.33), 0.04)),
        (h = Gn(h, -sr(c, o, l, 0.68, -0.04, -1.4, 0.68, -0.04, -1.95, 0.22), 0.05)),
        (h = Gn(h, -xt(c, o, l, 0, 0.58, 0.8, 0.4, 0.3, 0.72), 0.07)));
      for (let f = 0; f < 4; f++) h = Gn(h, -box(c, o, l, 0.86, 0.1, 0.5 - f * 0.22, 0.2, 0.2, 0.035, 0.02), 0.03);
      return h;
    },
    a = scheme(v, {
      spine: 0.12,
      noseZ: 2.45,
      tailZ: -2.7,
      cavity: (r, o, l) =>
        (l < -2.5 && Math.hypot(r - 0.68, o + 0.04) < 0.32) ||
        (l > -2 && l < -1.35 && Math.hypot(r - 0.68, o + 0.04) < 0.2) ||
        (o > 0.32 && Math.hypot(r / 0.4, (l - 0.8) / 0.72) < 0.9),
      band: (r, o, l) => r > 1.55 || (r > 0.3 && r < 1.4 && Math.abs(l - 0.9 + r * 0.55) < 0.06),
    });
  return (
    Ke(t, hullGeo("amphib", s, [-2.45, -0.85, -3.15], [2.45, 1.2, 2.85], a, 0.055), hullMat()),
    Zn.has("am-glass") ||
      Zn.set(
        "am-glass",
        polygonise((r, o, l) => Math.max(xt(r, o, l, 0, 0.5, 0.8, 0.39, 0.34, 0.7), 0.4 - o), [-0.5, 0.34, 0], [0.5, 0.95, 1.6], 0.035),
      ),
    (Ke(t, Zn.get("am-glass"), Z0()).castShadow = false),
    Ke(t, new TorusGeometry(0.4, 0.03, 8, 32), n, 0, 0.42, 0.8, Math.PI / 2, 0, 0, 1, 1.78, 1),
    helmet(t, 0, 0.56, 0.7),
    J0((r) => {
      Ke(t, new BoxGeometry(0.06, 0.05, 0.5), is(3520767, 2.6), r * 2.3, 0.02, -0.3).castShadow = false;
      for (let o = 0; o < 5; o++) Ke(t, new BoxGeometry(0.025, 0.62, 0.16), n, r * 0.68, -0.04, -2.75, 0, 0, (o / 5) * Math.PI);
      ((Ke(t, new SphereGeometry(0.1, 12, 10), is(16773312, 5), r * 0.36, -0.02, 2.5).castShadow = false),
        (Ke(t, new BoxGeometry(0.5, 0.03, 1.6), is(3520767, 1.5), r * 0.5, -0.5, -0.1).castShadow = false),
        engine(t, n, 0.26, 0.5, r * 0.68, -0.04, -2.8, glows, 0));
    }),
    t
  );
}
let sh = null;
function QM(i, e) {
  const t = i.scan,
    n = t.N,
    s = t.mask,
    a = new Group(),
    r = i.size.w / 1.1,
    o = (i.size.len / 1.1) * 0.92,
    l = r / (n - 1),
    c = o / (n - 1),
    h = 0.52,
    u = new Float32Array(n * n),
    f = (E, I) => (E < 0 || I < 0 || E >= n || I >= n ? 0 : u[E * n + I]);
  for (let E = 0; E < n * n; E++) u[E] = s[E] >= 0.5 ? 1e6 : 0;
  for (let E = 0; E < n; E++)
    for (let I = 0; I < n; I++) {
      const L = E * n + I;
      u[L] && (u[L] = Math.min(u[L], f(E, I - 1) + 1, f(E - 1, I) + 1, f(E - 1, I - 1) + 1.414, f(E - 1, I + 1) + 1.414));
    }
  for (let E = n - 1; E >= 0; E--)
    for (let I = n - 1; I >= 0; I--) {
      const L = E * n + I;
      u[L] && (u[L] = Math.min(u[L], f(E, I + 1) + 1, f(E + 1, I) + 1, f(E + 1, I + 1) + 1.414, f(E + 1, I - 1) + 1.414));
    }
  let d = 0;
  for (let E = 0; E < n * n; E++) (u[E] && (u[E] = u[E] - 1 + Math.min(1, Math.max(0, (s[E] - 0.5) * 2))), u[E] > d && (d = u[E]));
  const m = Math.max(3, 0.45 * d),
    b = Math.min(0.62, Math.max(0.28, 0.2 * r)),
    g = (E) => {
      const I = u[E];
      if (I <= 0) return 0;
      const L = Math.min(1, I / m);
      return b * (0.75 * Math.sqrt(1 - (1 - L) * (1 - L)) + (0.25 * I) / d);
    },
    p = new Float32Array(n * n * 6),
    x = new Float32Array(n * n * 4),
    v = new Float32Array(n * n * 6),
    M = [];
  for (let E = 0; E < n; E++)
    for (let I = 0; I < n; I++) {
      const L = E * n + I,
        U = g(L),
        O = (0.5 - I / (n - 1)) * r,
        V = (0.5 - E / (n - 1)) * o,
        ae = L + n * n;
      ((p[L * 3] = O),
        (p[L * 3 + 1] = h + U),
        (p[L * 3 + 2] = V),
        (p[ae * 3] = O),
        (p[ae * 3 + 1] = h - U * 0.55),
        (p[ae * 3 + 2] = V),
        (x[L * 2] = x[ae * 2] = I / (n - 1)),
        (x[L * 2 + 1] = x[ae * 2 + 1] = 1 - E / (n - 1)),
        (v[L * 3] = v[L * 3 + 1] = v[L * 3 + 2] = 1),
        (v[ae * 3] = 0.3),
        (v[ae * 3 + 1] = 0.32),
        (v[ae * 3 + 2] = 0.36));
    }
  for (let E = 0; E < n - 1; E++)
    for (let I = 0; I < n - 1; I++) {
      const L = E * n + I,
        U = L + 1,
        O = L + n,
        V = O + 1;
      if (Math.max(s[L], s[U], s[O], s[V]) < 0.02) continue;
      M.push(L, O, U, U, O, V);
      const ae = n * n;
      M.push(L + ae, U + ae, O + ae, U + ae, V + ae, O + ae);
    }
  const k = new BufferGeometry();
  if (
    (k.setAttribute("position", new BufferAttribute(p, 3)),
    k.setAttribute("uv", new BufferAttribute(x, 2)),
    k.setAttribute("color", new BufferAttribute(v, 3)),
    k.setIndex(M),
    k.computeVertexNormals(),
    !t._mat)
  ) {
    const map = new CanvasTexture(t.photo);
    ((map.colorSpace = SRGBColorSpace), (map.anisotropy = 8));
    const bumpMap = new CanvasTexture(t.bump);
    t._mat = new MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 1.6,
      vertexColors: true,
      alphaTest: 0.5,
      side: DoubleSide,
      roughness: 0.4,
      metalness: 0.25,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25,
      envMapIntensity: 1.1,
    });
  }
  const P = new Mesh(k, t._mat);
  ((P.castShadow = true), a.add(P));
  const w = (E, I) => h + g(Math.max(0, Math.min(n - 1, Math.round(E))) * n + Math.max(0, Math.min(n - 1, Math.round(I)))),
    T = (E) => (0.5 - E / (n - 1)) * r,
    S = (E) => (0.5 - E / (n - 1)) * o,
    color = new Color(i.color).multiplyScalar(0.55).lerp(new Color(1843240), 0.45),
    _ = metal(),
    C = new MeshStandardMaterial({
      color,
      roughness: 0.45,
      metalness: 0.6,
      envMapIntensity: 1.1,
    });
  {
    let E = -1,
      I = 0,
      L = 0;
    for (let U = Math.round(n * 0.2); U < n * 0.58; U++)
      for (let O = 0; O < n; O++) {
        const V = u[U * n + O] - Math.abs(U - n * 0.36) * 0.12;
        u[U * n + O] > 0 && V > E && ((E = V), (I = U), (L = O));
      }
    if (E > 0) {
      const U = u[I * n + L],
        O = Math.min(0.62, Math.max(0.2, U * l * 0.8)),
        V = Math.min(o * 0.22, Math.max(O * 1.2, Math.min(O * 2.1, U * c * 0.95))),
        ae = O * 0.78,
        ue = T(L),
        _e = S(I),
        Ee = w(I, L) - ae * 0.22;
      Ke(a, new SphereGeometry(1, 28, 18, 0, Ei, 0, Math.PI * 0.6), Z0(), ue, Ee, _e, 0, 0, 0, O, ae, V).castShadow = false;
      const te = new TorusGeometry(1, 0.07, 8, 36);
      (te.rotateX(Math.PI / 2),
        Ke(a, te, _, ue, Ee + ae * 0.05, _e, 0, 0, 0, O * 1.02, O * 0.9, V * 1.02),
        O > 0.3 && helmet(a, ue, Ee + 0.02, _e - V * 0.1, 0));
    }
  }
  {
    const E = i.cls !== "bike";
    let I = 1e9,
      L = -1e9,
      U = 0,
      O = 0;
    for (let Ee = Math.round(n * 0.68); Ee < n; Ee++)
      for (let te = 0; te < n; te++) s[Ee * n + te] >= 0.5 && (te < I && (I = te), te > L && (L = te), (U += te), O++);
    O || ((I = n * 0.4), (L = n * 0.6), (U = n / 2), (O = 1));
    const V = U / O,
      ae = Math.max(L - V, V - I),
      ue = E ? Math.min(0.55, Math.max(0.2, r * (i.cls === "twinjet" ? 0.13 : 0.1))) : Math.min(0.5, Math.max(0.24, r * 0.2)),
      _e = ue * 3.2;
    for (const Ee of E ? [-0.55, 0.55] : [0]) {
      let te = Math.round(V + Ee * ae),
        F = -1;
      for (let j = 0; j < 12 && F < 0; j++) {
        for (let ee = n - 1; ee >= n * 0.45; ee--)
          if (s[ee * n + te] >= 0.5) {
            F = ee;
            break;
          }
        F < 0 && (te = Math.round(te + (V - te) * 0.3 + Math.sign(V - te)));
      }
      F < 0 && (F = Math.round(n * 0.9));
      const J = T(te),
        $ = S(F),
        W = h + 0.04;
      (Ke(a, new SphereGeometry(1, 20, 14), C, J, W + ue * 0.1, $ + _e * 0.12, 0, 0, 0, ue * 1.18, ue * 1.05, _e * 0.62),
        engine(a, _, ue, _e, J, W, $ - _e * 0.18, e),
        Ke(
          a,
          np(
            [
              [-_e * 0.62, ue * 0.7],
              [_e * 0.1, ue * 0.8],
              [-_e * 0.3, ue * 2.3],
              [-_e * 0.7, ue * 2.15],
            ],
            0.04,
          ),
          C,
          J,
          W,
          $ - _e * 0.1,
        ));
    }
  }
  return a;
}
export function blobShadow(w, len) {
  if (!sh) {
    const n = document.createElement("canvas");
    n.width = n.height = 64;
    const s = n.getContext("2d"),
      a = s.createRadialGradient(32, 32, 2, 32, 32, 31);
    (a.addColorStop(0, "rgba(0,0,0,0.6)"), a.addColorStop(1, "rgba(0,0,0,0)"), (s.fillStyle = a), s.fillRect(0, 0, 64, 64), (sh = new CanvasTexture(n)));
  }
  const t = new Mesh(
    new PlaneGeometry(w * 1.9, len * 1.5),
    new MeshBasicMaterial({
      map: sh,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
    }),
  );
  return ((t.rotation.x = -Math.PI / 2), (t.renderOrder = 2), t);
}
function t_(i, e) {
  const t = new Group(),
    n = (color, roughness = 0.6, I = {}) =>
      new MeshStandardMaterial({
        color,
        roughness,
        ...I,
      }),
    map = (() => {
      const C = document.createElement("canvas");
      C.width = C.height = 128;
      const E = C.getContext("2d");
      ((E.fillStyle = "#ff9ccb"), E.fillRect(0, 0, 128, 128), (E.fillStyle = "#fff"));
      for (let L = 0; L < 4; L++) for (let U = 0; U < 4; U++) (E.beginPath(), E.arc(U * 32 + (L % 2 ? 24 : 8), L * 32 + 16, 6, 0, Ei), E.fill());
      const I = new CanvasTexture(C);
      return ((I.wrapS = I.wrapT = RepeatWrapping), I.repeat.set(3, 2), (I.colorSpace = SRGBColorSpace), I);
    })(),
    a = new MeshStandardMaterial({
      map,
      roughness: 0.8,
    }),
    r = n(16173476, 0.65),
    o = n(1447452, 0.45),
    l = n(9429192, 0.5),
    c = n(16740270, 0.45),
    h = n(13159636, 0.3, {
      metalness: 0.9,
    }),
    u = n(2237482, 0.6),
    f = (C, E) => new CapsuleGeometry(C, E, 6, 14),
    d = (C) => new SphereGeometry(C, 24, 18),
    m = (C, E, I, L, U, O, V, ae) => {
      const ue = new Vector3(I, L, U),
        _e = new Vector3(O, V, ae),
        Ee = _e.clone().sub(ue),
        te = new Mesh(f(E, Ee.length()), C);
      return (
        te.position.copy(ue).add(_e).multiplyScalar(0.5),
        te.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), Ee.normalize()),
        (te.castShadow = true),
        t.add(te),
        te
      );
    };
  (Ke(t, new BoxGeometry(0.2, 0.045, 0.78), l, 0, 0.16, -0.05), Ke(t, new BoxGeometry(0.16, 0.012, 0.56), c, 0, 0.19, -0.08));
  for (const C of [0.42, -0.48])
    (Ke(t, new CylinderGeometry(0.085, 0.085, 0.06, 20), u, 0, 0.085, C, 0, 0, Math.PI / 2),
      Ke(t, new CylinderGeometry(0.04, 0.04, 0.065, 12), c, 0, 0.085, C, 0, 0, Math.PI / 2));
  (m(l, 0.03, 0, 0.16, 0.34, 0, 0.3, 0.42), m(h, 0.022, 0, 0.3, 0.42, 0, 0.88, 0.34), m(h, 0.02, -0.24, 0.88, 0.34, 0.24, 0.88, 0.34));
  for (const C of [1, -1]) m(c, 0.03, C * 0.17, 0.88, 0.34, C * 0.26, 0.88, 0.34);
  Ke(t, new BoxGeometry(0.12, 0.03, 0.2), l, 0, 0.2, -0.5, 0.5);
  const b = new Mesh(f(0.17, 0.2), a);
  (b.position.set(0, 0.66, -0.04),
    (b.rotation.x = 0.28),
    (b.castShadow = true),
    t.add(b),
    m(a, 0.07, 0.07, 0.52, -0.06, 0.05, 0.26, 0.04),
    m(a, 0.07, -0.07, 0.52, -0.08, -0.05, 0.27, -0.22));
  for (const [C, E] of [
    [0.05, 0.07],
    [-0.05, -0.2],
  ])
    Ke(t, d(0.075), l, C, 0.235, E, 0, 0, 0, 1, 0.7, 1.5);
  for (const C of [1, -1]) (m(a, 0.055, C * 0.17, 0.78, 0, C * 0.21, 0.86, 0.3), Ke(t, d(0.06), r, C * 0.21, 0.89, 0.33));
  for (let C = 0; C < 3; C++) Ke(t, d(0.022), n(16777215, 0.4), 0, 0.74 - C * 0.08, 0.125 - C * 0.022);
  const g = 1.06,
    p = 0.07,
    x = 0.27;
  Ke(t, d(x), r, 0, g, p);
  const v = new Mesh(new SphereGeometry(x * 1.05, 28, 18, 0, Ei, 0, Math.PI * 0.56), o);
  (v.position.set(0, g + 0.012, p - 0.03), (v.rotation.x = -0.5), (v.castShadow = true), t.add(v));
  for (const C of [1, -1])
    (Ke(t, d(0.125), o, C * 0.27, g + 0.13, p - 0.1),
      Ke(t, d(0.05), l, C * 0.2, g + 0.2, p - 0.02),
      Ke(t, d(0.05), o, C * 0.085, g - 0.03, p + x * 0.94, 0, 0, 0, 1, 1.25, 0.35),
      Ke(t, d(0.016), n(16777215, 0.2), C * 0.085 + 0.014, g - 5e-3, p + x * 0.94 + 0.018),
      Ke(t, d(0.055), n(16751272, 0.8), C * 0.17, g - 0.11, p + x * 0.82, 0, 0, 0, 1, 0.6, 0.3));
  const M = new Mesh(new TorusGeometry(0.06, 0.012, 8, 16, Math.PI), n(8006700, 0.5));
  (M.position.set(0, g - 0.1, p + x * 0.95), (M.rotation.z = Math.PI), t.add(M));
  const k = 0,
    P = 0.5,
    w = -0.3,
    T = 0.16,
    mesh = Ke(t, new CircleGeometry(T * 1.15, 24), Wu(), k, P, w - 0.06, 0, Math.PI, 0);
  mesh.castShadow = false;
  const y = Vc(T * 0.55),
    flame = Ke(t, y, buildWater(), k, P, w);
  return (
    (flame.castShadow = false),
    e.push({
      mesh,
      flame,
      pos: new Vector3(k, P, w - 0.1),
      r: T,
    }),
    t.scale.setScalar(1.15),
    (t.userData.toot = true),
    t
  );
}
const n_ = /* @__PURE__ */ new Set(["cruiser", "brute", "longhaul", "bulwark", "sunder", "amphib", "twinjet"]);
export function buildVehicle(vehicleId) {
  const e = Ci(vehicleId),
    glows = [],
    model =
      (e.custom && e.scan ? QM(e, glows) : null) ||
      (e.air ? GM(e, glows) : null) ||
      meshVehicle(e, glows) ||
      (e.id === "toot" ? t_(e, glows) : null) ||
      {
        bike,
        skimmer: amphib,
        cruiser,
        twinjet,
        amphib,
      }[e.cls](e, glows),
    s = new Group(),
    tilt = new Group();
  (tilt.add(model), s.add(tilt));
  const r = new Box3().setFromObject(model),
    shadow = blobShadow(r.max.x - r.min.x, r.max.z - r.min.z);
  s.add(shadow);
  const l = new Box3(),
    c = new Box3();
  (model.updateMatrixWorld(true),
    model.traverse((u) => {
      if (!u.isMesh || !u.visible) return;
      const f = Array.isArray(u.material) ? u.material[0] : u.material;
      !f ||
        f.transparent ||
        f.blending === AdditiveBlending ||
        f.depthWrite === false ||
        (u.geometry.boundingBox || u.geometry.computeBoundingBox(), c.copy(u.geometry.boundingBox).applyMatrix4(u.matrixWorld), l.union(c));
    }));
  const hull = l.isEmpty()
    ? null
    : {
        w: l.max.x - l.min.x,
        len: l.max.z - l.min.z,
        lo: l.min.y,
      };
  for (const u of glows)
    if (u.flame.material.uniforms) {
      const f = buildWater();
      ((u.core = new Mesh(u.flame.geometry, f)),
        u.core.scale.set(0.46, 0.46, 0.58),
        (u.core.castShadow = false),
        u.flame.add(u.core),
        (u.flame.renderOrder = 7),
        (u.core.renderOrder = 8));
    }
  return (
    (s.userData = {
      burn: n_.has(vehicleId),
      tilt,
      model,
      glows,
      shadow,
      cls: e.cls,
      toot: e.id === "toot",
      vw: r.max.x - r.min.x,
      vl: r.max.z - r.min.z,
      hull,
      air: model.userData.air || null,
      camW: e.air ? Math.min(r.max.x - r.min.x, 3.3) : 0,
    }),
    s
  );
}
export function i_(i, e) {
  const t = {
      value: new Vector3(0, 1, e),
    },
    n = /* @__PURE__ */ new Map(),
    s = new Vector3();
  (i.userData.model.updateWorldMatrix(true, true),
    i.userData.model.traverse((a) => {
      if (!a.isMesh || !a.material || Array.isArray(a.material)) return;
      const r = a.material;
      if (!r.isMeshStandardMaterial || r.transparent || r.userData.noDmg) return;
      if (n.has(r)) {
        a.material = n.get(r);
        return;
      }
      a.getWorldScale(s);
      const o = {
          value: new Vector2(Math.max(s.x, s.y, s.z), 0),
        },
        l = r.clone(),
        c = r.onBeforeCompile,
        h = r.customProgramCacheKey ? r.customProgramCacheKey() : "";
      ((l.onBeforeCompile = (u, f) => {
        (c && c.call(r, u, f),
          (u.uniforms.uDmg = t),
          (u.uniforms.uDmgS = o),
          (u.vertexShader = u.vertexShader
            .replace(
              "#include <common>",
              `#include <common>
        varying vec3 vDmgP; uniform vec3 uDmg; uniform vec2 uDmgS;
        float dHv(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float dNv(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(dHv(i), dHv(i + vec3(1, 0, 0)), f.x), mix(dHv(i + vec3(0, 1, 0)), dHv(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(dHv(i + vec3(0, 0, 1)), dHv(i + vec3(1, 0, 1)), f.x), mix(dHv(i + vec3(0, 1, 1)), dHv(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`,
            )
            .replace(
              "#include <begin_vertex>",
              `#include <begin_vertex>
        vDmgP = position;
        if (uDmg.x > 0.08) { vec3 qd = position * uDmgS.x * 2.3 + uDmg.z * 1.7; float dn = dNv(qd), kd = (uDmg.x - 0.08) / 0.92; transformed -= normal * smoothstep(0.74 - 0.36 * kd, 0.9 - 0.24 * kd, dn) * 0.14 * kd / uDmgS.x; }            /* 2026-11-21 (owner: "noticeably more damaged as the hull meter goes down"): dents start sooner, cover more of the skin and go twice as deep */`,
            )),
          (u.fragmentShader = u.fragmentShader
            .replace(
              "#include <common>",
              `#include <common>
        uniform vec3 uDmg; uniform vec2 uDmgS; varying vec3 vDmgP;
        float dH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float dN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(dH(i), dH(i + vec3(1, 0, 0)), f.x), mix(dH(i + vec3(0, 1, 0)), dH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(dH(i + vec3(0, 0, 1)), dH(i + vec3(1, 0, 1)), f.x), mix(dH(i + vec3(0, 1, 1)), dH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`,
            )
            .replace(
              "#include <color_fragment>",
              `#include <color_fragment>
        float dmgSoot = 0.0, dmgScr = 0.0, dmgHole = 0.0, dmgEmber = 0.0;
        { /* wear on a sound hull (gauntlet r99: "flat saturated paint with no chipping, grime or metal variation"): faint grime in broad patches and a few fine chips along the body */
          vec3 qw = vDmgP * uDmgS.x + uDmg.z; float gr = dN(qw * 0.9) * 0.6 + dN(qw * 3.3) * 0.4, ch = smoothstep(0.86, 0.93, dN(vec3(qw.x * 15.0, qw.y * 15.0, qw.z * 1.1) + 7.3));
          diffuseColor.rgb *= 0.86 + 0.2 * gr; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.53, 0.5), ch * 0.45); dmgScr = ch * 0.35; }
        if (uDmg.x > 0.004) { vec3 q = vDmgP * uDmgS.x + uDmg.z; float k = uDmg.x, n = dN(q * 1.3) * 0.62 + dN(q * 4.3) * 0.38, t = 1.0 - 0.78 * k;
          dmgSoot = smoothstep(t - 0.13, t + 0.09, n);
          dmgScr = max(dmgScr, smoothstep(0.78 - 0.38 * k, 0.85 - 0.38 * k, dN(vec3(q.x * 15.0, q.y * 15.0, q.z * 1.1) + 7.3))) * (1.0 - dmgSoot);
          diffuseColor.rgb *= 1.0 - 0.2 * k;
          { float gy = dot(diffuseColor.rgb, vec3(0.3333)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gy) * 0.1 + vec3(0.026, 0.021, 0.017), dmgSoot * 0.94); }            /* scorched to charcoal: the paint's colour is burnt out of it, not merely darkened */
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.58, 0.55), dmgScr * 0.75);
          if (k > 0.5) { /* past the half-way mark panels burn through: black breaches with a glowing rim that spread as the hull fails */ float kh = (k - 0.5) / 0.5, hn = dN(q * 2.1 + 13.0) * 0.7 + dN(q * 6.3 + 5.0) * 0.3, th = 0.8 - 0.19 * kh;
            dmgHole = smoothstep(th, th + 0.035, hn); dmgEmber = (smoothstep(th - 0.016, th, hn) - dmgHole) * (0.35 + 0.65 * kh); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.008, 0.007, 0.006), dmgHole); } }`,
            )
            .replace(
              "#include <roughnessmap_fragment>",
              `#include <roughnessmap_fragment>
roughnessFactor = mix(mix(mix(roughnessFactor, 0.94, dmgSoot * 0.9), 0.34, dmgScr * 0.7), 1.0, dmgHole);`,
            )
            .replace(
              "#include <emissivemap_fragment>",
              `#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.5, 0.36, 0.05) * dmgEmber * uDmg.y;`,
            )
            .replace(
              "#include <metalnessmap_fragment>",
              `#include <metalnessmap_fragment>
metalnessFactor = mix(mix(metalnessFactor, 0.0, dmgSoot * 0.85), 0.9, dmgScr * 0.7);`,
            )));
      }),
        (l.customProgramCacheKey = () => h + "|dmg"),
        n.set(r, l),
        (a.material = l));
    }),
    (i.userData.dmg = t));
}
