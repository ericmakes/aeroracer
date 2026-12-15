import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { at } from "../sim/track.js";
import { Ir } from "./world.js";
import { MODELS, creatureTime, spawn } from "./creatures.js";

function E_() {
  const i = [];
  for (let n = 0; n < 9; n++) {
    const s = (n / 9) * Math.PI * 2,
      a = new TorusGeometry(0.9, 0.2, 8, 22, Math.PI * 1.12);
    (a.rotateY(Math.PI / 2), a.rotateZ((Math.PI / 2) * 0), a.rotateX(s), a.scale(1.05, 1, 1), i.push(a));
  }
  const e = new SphereGeometry(0.86, 20, 14);
  i.push(e);
  for (let n = 0; n < 14; n++) {
    const s = (n / 14) * Math.PI * 2,
      a = new ConeGeometry(0.11, 0.34, 6);
    (a.translate(0, 1.2, 0), a.rotateX(s), i.push(a));
  }
  for (const n of [0.45, -0.45]) {
    const s = new SphereGeometry(0.42, 12, 10);
    (s.scale(0.5, 1, 1), s.translate(n * 2.05, 0, 0), i.push(s));
  }
  const t = mergeGeometries(i.map((n) => n.toNonIndexed()));
  return (t.computeVertexNormals(), t);
}
function R_() {
  const i = [
      [0, 0.02],
      [0.35, 0.34],
      [1.1, 0.62],
      [2.2, 0.72],
      [3.6, 0.6],
      [5, 0.36],
      [6, 0.16],
      [6.5, 0.05],
    ].map(([a, r]) => new Vector2(r, a)),
    e = new LatheGeometry(i, 18);
  (e.rotateX(-Math.PI / 2), e.translate(0, 0, 2.6), e.scale(0.72, 1, 1));
  const t = (a) => {
      const r = new BufferGeometry();
      return (
        r.setAttribute("position", new Float32BufferAttribute(a, 3)),
        r.setAttribute(
          "normal",
          new Float32BufferAttribute(
            a.map((o, l) => (l % 3 === 0 ? 1 : 0)),
            3,
          ),
        ),
        r.setAttribute("uv", new Float32BufferAttribute(new Array((a.length / 3) * 2).fill(0.5), 2)),
        r
      );
    },
    n = [
      e.toNonIndexed(),
      t([0, 0.55, 0.9, 0, 1.55, -0.2, 0, 0.5, -0.5]),
      t([0, 0, -3.5, 0, 1.3, -4.6, 0, 0.1, -4, 0, 0, -3.5, 0, 0.1, -4, 0, -0.9, -4.5]),
      t([0.4, -0.2, 1.2, 1.7, -0.6, 0.2, 0.4, -0.25, 0.4]),
      t([-0.4, -0.2, 1.2, -1.7, -0.6, 0.2, -0.4, -0.25, 0.4]),
    ];
  for (let a = 0; a < 7; a++)
    for (const r of [1, -1]) {
      const o = new ConeGeometry(0.05, 0.2, 4);
      (o.rotateX(Math.PI), o.translate(r * (0.12 + a * 0.035), -0.16, 2.45 - a * 0.12), n.push(o.toNonIndexed()));
    }
  return mergeGeometries(n);
}
let oh = null;
function vs(i, e, opacity = 0.5) {
  if (!oh) {
    const s = document.createElement("canvas");
    s.width = s.height = 64;
    const a = s.getContext("2d"),
      r = a.createRadialGradient(32, 32, 2, 32, 32, 32);
    (r.addColorStop(0, "rgba(0,0,0,1)"),
      r.addColorStop(0.55, "rgba(0,0,0,0.75)"),
      r.addColorStop(1, "rgba(0,0,0,0)"),
      (a.fillStyle = r),
      a.fillRect(0, 0, 64, 64),
      (oh = new CanvasTexture(s)));
  }
  const n = new Mesh(
    new PlaneGeometry(2, 2),
    new MeshBasicMaterial({
      map: oh,
      color: 0,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    }),
  );
  return ((n.rotation.x = -Math.PI / 2), n.scale.set(i, e, 1), (n.renderOrder = 2), n);
}
const Md = true;
const Oh = 1;
export function C_(i, e, t, n = null) {
  const s = i.track.biome === "ice",
    a = i.creatures || [];
  if (!a.length)
    return {
      update() {},
      burst() {
        return null;
      },
    };
  const r = E_(),
    o = R_(),
    l = new MeshStandardMaterial({
      color: 9067068,
      roughness: 0.75,
      metalness: 0.1,
    }),
    c = new MeshStandardMaterial({
      color: 5337210,
      roughness: 0.5,
      metalness: 0.2,
      side: DoubleSide,
      emissive: 399388,
    });
  c.onBeforeCompile = (m) => {
    ((m.uniforms.uTime = t.uTime),
      (m.vertexShader = m.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
uniform float uTime;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
 transformed.x += sin(uTime * 5.0 + transformed.z * 0.9) * 0.22 * smoothstep(2.0, -4.5, transformed.z);`,
        )));
  };
  const h = new MeshBasicMaterial({
      color: new Color(1, 0.25, 0.1).multiplyScalar(4),
      toneMapped: false,
    }),
    u = new MeshBasicMaterial({
      color: new Color(1, 0.35, 0.1).multiplyScalar(2.5),
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
      side: DoubleSide,
      depthWrite: false,
    }),
    f = a.map((m) => {
      const b = new Group(),
        spin = new Group();
      b.add(spin);
      const mdl = m.type === "maw" ? spawn("seamonster") : s ? spawn("colossus") : null;
      (mdl && s && mdl.g.scale.setScalar(0.85 + (m.phase % 1) * 0.35), mdl && spin.add(mdl.g));
      const x = m.type === "strider" ? (mdl && s ? vs(3.1, 4.8, 0.75) : vs(mdl ? 1.9 : 2.2, mdl ? 3.2 : 2.2, 0.5)) : mdl ? vs(9, 27, 0.42) : null;
      x && ((x.position.y = m.type === "strider" ? -1.62 : -1.78), spin.add(x));
      const v = new Mesh(m.type === "strider" ? r : o, m.type === "strider" ? l : c);
      if (((v.castShadow = true), mdl || spin.add(v), m.type === "maw" && !mdl))
        for (const w of [1, -1]) {
          const T = new Mesh(new SphereGeometry(0.09, 8, 6), h);
          (T.position.set(w * 0.33, 0.2, 2), spin.add(T));
        }
      else v.scale.setScalar(1.7);
      if (m.type === "maw" && !mdl) {
        v.scale.setScalar(1.5);
        for (const w of spin.children) w !== v && w.position.multiplyScalar(1.5);
      }
      const beam = new Mesh(new CylinderGeometry(0.06, 0.06, 7, 6), u);
      ((beam.position.y = 4.2), b.add(beam));
      const cap = new Mesh(new OctahedronGeometry(0.5), h);
      ((cap.position.y = 7.9), b.add(cap));
      const ring = new Mesh(new RingGeometry(m.r + 0.5, m.r + 0.8, 28), u);
      return (
        (ring.rotation.x = -Math.PI / 2),
        b.add(ring),
        e.add(b),
        {
          c: m,
          g: b,
          spin,
          ring,
          mdl,
          beam,
          cap,
          p: {},
          lastD: m.d,
        }
      );
    }),
    d = [];
  if (s && MODELS.colossus) {
    const m = i.track,
      b = m.length,
      g = {};
    let p = 0;
    for (let x = 0; x < 40 && p < 3; x++) {
      const v = ((x * 0.61803 + 0.17) % 1) * b;
      if (m.zone(v) !== "land" || m.zone((v + 60) % b) !== "land" || m.zone((v - 60 + b) % b) !== "land") continue;
      p++;
      const M = x % 2 ? 1 : -1;
      for (let k = 0; k < 5; k++) {
        const P = spawn("colossus");
        if (!P) break;
        const w = (v - 40 + k * 20 + Math.random() * 8 + b) % b,
          T = M * (m.width(w) / 2 + 12 + Math.random() * 14);
        (m.pos(w, T, g),
          P.g.scale.setScalar(0.8 + Math.random() * 0.6),
          P.g.position.set(g.x, g.y - 0.25, g.z),
          (P.g.rotation.y = Math.random() * 6.28),
          e.add(P.g),
          P.g.add(vs(2.6, 3.6, 0.45)),
          d.push({
            g: P.g,
            y: g.y - 0.25,
            ph: Math.random() * 6.28,
          }));
      }
    }
  }
  return {
    update(m, b, g) {
      creatureTime.value = b;
      for (const v of d) ((v.g.rotation.z = Math.sin(b * 0.6 + v.ph) * 0.02), (v.g.position.y = v.y + Math.abs(Math.sin(b * 0.5 + v.ph)) * 0.05));
      const p = g.length,
        x = i.humans.length ? i.humans : i.racers.slice(0, 1);
      for (const v of f) {
        const M = v.c;
        if (
          ((v.g.visible = M.away <= 0),
          v.g.visible &&
            v.mdl &&
            (v.g.visible = x.some((P) => {
              let w = M.s - P.s;
              return (w > p / 2 && (w -= p), w < -p / 2 && (w += p), w > -60 && w < 420);
            })),
          !v.g.visible)
        )
          continue;
        g.pos(M.s, M.d, v.p);
        const k = v.p;
        if ((v.mdl && v.mdl.mixer && v.mdl.mixer.update(m), M.type === "strider" && v.mdl)) {
          const P = b * 5 + M.phase;
          (v.g.position.set(k.x, k.y + 1.7, k.z),
            (v.mdl.g.position.y = -1.7 + Math.abs(Math.sin(P)) * 0.07),
            (v.spin.rotation.y = Math.atan2(k.tx, k.tz) + (((M.dir > 0 ? 1 : -1) * Math.PI) / 2) * Oh),
            (v.mdl.g.rotation.z = Math.sin(P) * 0.035),
            (v.ring.position.y = -1.62),
            n && s && Math.random() < m * 7 && n(k.x + (Math.random() - 0.5) * 4, k.y + 0.2, k.z + (Math.random() - 0.5) * 4));
        } else if (M.type === "strider")
          (v.g.position.set(k.x, k.y + 1.7, k.z),
            (v.spin.rotation.y = Math.atan2(k.tx, k.tz)),
            (v.spin.rotation.z += -(M.d - v.lastD) / 1.7),
            (v.ring.position.y = -1.62));
        else if (
          (v.g.position.set(k.x, k.y + 1.9 + Math.sin(b * 1.3 + M.phase) * 0.3, k.z),
          (v.spin.rotation.y = Math.atan2(k.tx, k.tz) + Math.PI + Math.max(-0.6, Math.min(0.6, (M.d - v.lastD) * 12))),
          (v.ring.position.y = -1.8),
          v.mdl &&
            ((v.turn = (v.turn ?? Math.PI) + (((M.face || -1) > 0 ? 0 : Math.PI) - (v.turn ?? Math.PI)) * Math.min(1, m * 3)),
            (v.spin.rotation.y = Math.atan2(k.tx, k.tz) + v.turn + Math.max(-0.6, Math.min(0.6, (M.d - v.lastD) * 12))),
            (v.mdl.g.position.y = Math.min(-3.2, at - 0.8 - v.mdl.h - v.g.position.y)),
            n && Math.random() < m * 9))
        ) {
          const P = Math.random() * 6.28,
            w = 4 + Math.random() * 16;
          n(k.x + Math.cos(P) * w, k.y + 0.9, k.z + Math.sin(P) * w, "deep");
        }
        ((v.lastD = M.d), v.ring.scale.setScalar(1 + 0.12 * Math.sin(b * 6)));
      }
    },
    where(m) {
      const b = f[m];
      return b ? b.g.position : null;
    },
  };
}
export function k_(i, e) {
  i.setWeather(e);
  const wet = e === "rain" || e === "storm";
  let n = null,
    s = 4 + Math.random() * 5,
    a = 0;
  if (wet) {
    const r = e === "storm" ? 2600 : 1700,
      o = new Float32Array(r * 6),
      l = new Float32Array(r * 2);
    for (let u = 0; u < r; u++) {
      const f = Math.random() * 44,
        d = Math.random() * 30,
        m = Math.random() * 44;
      (o.set([f, d, m, f, d, m], u * 6), l.set([0, 1], u * 2));
    }
    const c = new BufferGeometry();
    (c.setAttribute("position", new BufferAttribute(o, 3)), c.setAttribute("aEnd", new BufferAttribute(l, 1)));
    const h = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uCam: {
          value: new Vector3(),
        },
        uTime: i.uniforms.uTime,
        uWind: {
          value: new Vector2(e === "storm" ? 9 : 2.5, 3),
        },
        uVel: {
          value: new Vector3(),
        },
      },
      vertexShader: `uniform vec3 uCam, uVel; uniform float uTime; uniform vec2 uWind; attribute float aEnd; varying float vA;
        void main(){ vec3 p = position; float fall = 26.0; p.y -= uTime * fall; p.xz += uWind * uTime;
          p = mod(p - uCam + vec3(22.0, 15.0, 22.0), vec3(44.0, 30.0, 44.0)) - vec3(22.0, 15.0, 22.0) + uCam;        // a box of rain that wraps around the camera
          vec3 dir = normalize(vec3(uWind.x, -fall, uWind.y) - uVel * 0.6); p += dir * aEnd * 0.9;                    // streak length; leans with the wind and against travel
          vA = (1.0 - aEnd) * 0.5 + 0.2; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(vec3(0.75, 0.82, 0.9), vA * 0.5); }",
    });
    ((n = new LineSegments(c, h)), (n.frustumCulled = false), (n.renderOrder = 12), i.scene.add(n));
  }
  return {
    wet,
    id: e,
    update(r) {
      let o = false;
      return (
        e === "storm" && ((s -= r), s <= 0 && ((s = 5 + Math.random() * 9), (a = 1), (o = true))),
        (a = Math.max(0, a - r * (a > 0.6 ? 9 : 2.2))),
        a > 0.3 && a < 0.6 && Math.random() < 0.2 && (a = 0.9),
        (i.wx.flash = a),
        o
      );
    },
    prepare(r, o, l) {
      n && ((n.visible = !o), n.material.uniforms.uCam.value.copy(r.position), l && n.material.uniforms.uVel.value.copy(l));
    },
  };
}
export function L_(i, e, t) {
  if (!i.vents || !i.vents.length) return;
  const n = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      blending: AdditiveBlending,
      uniforms: {
        uTime: t.uTime,
      },
      vertexShader:
        "varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying vec2 vUv; varying vec3 vW; uniform float uTime;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main(){ vec2 p = vW.xz * 0.55; vec2 c = floor(p), f = fract(p); float d = 9.0;                      // cracks: the borders between cells of a jittered grid
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = vec2(h(c + g), h(c + g + 7.3)); d = min(d, length(g + o - f)); }
        float d2 = 9.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = vec2(h(c + g), h(c + g + 7.3)); float q = length(g + o - f); if (q > d + 0.0001) d2 = min(d2, q); }
        float crack = 1.0 - smoothstep(0.0, 0.09, d2 - d);
        float pulse = 0.55 + 0.45 * n(vW.xz * 0.2 + uTime * 0.35);
        float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        vec3 col = mix(vec3(2.6, 0.5, 0.05), vec3(5.0, 2.4, 0.5), crack * pulse) * (crack * 0.9 + 0.1 * pulse) * pulse;
        gl_FragColor = vec4(col * edge, 1.0); }`,
    }),
    s = {};
  for (const a of i.vents) {
    const o = [],
      l = [],
      c = [];
    for (let f = 0; f <= 14; f++) {
      const d = a.s + (a.len * f) / 14;
      for (const m of [-1, 1]) (i.pos(d, a.d + m * a.half, s), o.push(s.x, s.y + 0.14, s.z), l.push(m < 0 ? 0 : 1, f / 14));
    }
    for (let f = 0; f < 14; f++) {
      const d = f * 2;
      c.push(d, d + 1, d + 2, d + 1, d + 3, d + 2);
    }
    const h = new BufferGeometry();
    (h.setAttribute("position", new Float32BufferAttribute(o, 3)), h.setAttribute("uv", new Float32BufferAttribute(l, 2)), h.setIndex(c));
    const u = new Mesh(h, n);
    ((u.renderOrder = 3), e.add(u));
  }
}
function lh(i, e, t = false) {
  return (
    (i.onBeforeCompile = (n) => {
      ((n.vertexShader = n.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vTriP; varying vec3 vTriN;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
 vTriP = position; vTriN = normal;`,
        )),
        (n.fragmentShader = n.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
varying vec3 vTriP; varying vec3 vTriN;`,
          )
          .replace(
            "#include <map_fragment>",
            `#ifdef USE_MAP
 { vec3 tw = pow(abs(normalize(vTriN)), vec3(4.0)); tw /= (tw.x + tw.y + tw.z); vec3 tp = vTriP * ` +
              e.toFixed(4) +
              "; diffuseColor *= texture2D(map, tp.zy) * tw.x + texture2D(map, tp.xz) * tw.y + texture2D(map, tp.xy) * tw.z;" +
              (t ? " diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), smoothstep(0.55, 0.85, normalize(vTriN).y) * 0.85);" : "") +
              ` }
#endif`,
          )));
    }),
    (i.customProgramCacheKey = () => "tri" + e.toFixed(4) + t),
    i
  );
}
export function P_(i, e, t) {
  const n = i.dangers;
  if (!n)
    return {
      update() {},
      tag() {
        return null;
      },
    };
  const s = i.track.biome === "ice",
    a = {},
    r = i.track,
    o = r.length;
  let l = new IcosahedronGeometry(1, 5);
  (l.deleteAttribute("normal"), (l = mergeVertices(l, 1e-4)));
  {
    const Z = l.attributes.position;
    for (let B = 0; B < Z.count; B++) {
      const G = Z.getX(B),
        z = Z.getY(B),
        R = Z.getZ(B),
        A = 1 + 0.16 * Math.sin(G * 5.1 + z * 3.3) + 0.12 * Math.sin(R * 6.7 + G * 2.1) + 0.08 * Math.sin(z * 9.3);
      Z.setXYZ(B, G * A, z * A * 0.86, R * A);
    }
    l.computeVertexNormals();
  }
  const c = new MeshStandardMaterial({
      color: s ? 12178150 : 9064248,
      roughness: 0.9,
      metalness: 0,
      flatShading: true,
    }),
    h = new MeshBasicMaterial({
      color: new Color(1, 0.35, 0.1).multiplyScalar(2.5),
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
      side: DoubleSide,
      depthWrite: false,
    }),
    u = new MeshBasicMaterial({
      color: new Color(1, 0.25, 0.1).multiplyScalar(4),
      toneMapped: false,
    }),
    f = new MeshBasicMaterial({
      color: new Color(1, 0.5, 0.1).multiplyScalar(3.2),
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
      side: DoubleSide,
      depthWrite: false,
    }),
    d = new MeshBasicMaterial({
      color: new Color(0.85, 0.9, 1).multiplyScalar(3.2),
      toneMapped: false,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    }),
    m = new MeshBasicMaterial({
      color: new Color(1, 1, 1).multiplyScalar(1.6),
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: DoubleSide,
    }),
    b = new MeshStandardMaterial({
      color: s ? 5925496 : 3811874,
      roughness: 1,
    });
  let g = l,
    p = c,
    x = 1;
  {
    const Z = s ? null : Ir("ph_boulder"),
      B = Z
        ? Z[0]
        : Ir("lo")
          ? {
              geo: Ir("lo"),
              mat: Ir("face").mat,
            }
          : Ir("face");
    if (B && B.geo) {
      const G = B.geo.clone();
      G.computeBoundingBox();
      const z = G.boundingBox.getCenter(new Vector3());
      (G.boundingBox.getSize(new Vector3()),
        G.translate(-z.x, -z.y, -z.z),
        G.attributes.normal || G.computeVertexNormals(),
        (p = B.mat.clone()),
        (p.flatShading = false),
        s || p.color.setRGB(1.55, 0.95, 0.72),
        p.map && ((p.map = p.map.clone()), (p.map.wrapS = p.map.wrapT = RepeatWrapping), p.map.repeat.set(2, 1), (p.map.needsUpdate = true), lh(p, 0.45)));
    }
  }
  const v = (() => {
      const Z = document.createElement("canvas");
      Z.width = Z.height = 256;
      const B = Z.getContext("2d");
      ((B.fillStyle = "#dcebf5"), B.fillRect(0, 0, 256, 256));
      for (let z = 0; z < 900; z++) {
        const R = (200 + Math.random() * 55) | 0;
        ((B.fillStyle = "rgba(" + (R - 30) + "," + (R - 8) + "," + R + ",0.35)"),
          B.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 14, 2 + Math.random() * 14));
      }
      B.lineWidth = 1.3;
      for (let z = 0; z < 26; z++) {
        ((B.strokeStyle = z % 3 ? "rgba(70,120,160,0.55)" : "rgba(255,255,255,0.9)"), B.beginPath());
        let R = Math.random() * 256,
          A = Math.random() * 256;
        B.moveTo(R, A);
        for (let X = 0; X < 7; X++) ((R += (Math.random() - 0.5) * 70), (A += (Math.random() - 0.5) * 70), B.lineTo(R, A));
        B.stroke();
      }
      const G = new CanvasTexture(Z);
      return ((G.wrapS = G.wrapT = RepeatWrapping), (G.colorSpace = SRGBColorSpace), G);
    })(),
    M = (() => {
      const Z = Ir("iceD"),
        B = new MeshStandardMaterial({
          map: Z || v,
          normalMap: null,
          color: new Color(1.15, 1.4, 1.6),
          roughness: 0.32,
          metalness: 0,
          emissive: new Color(0.02, 0.06, 0.09),
        });
      return (Z && (Z.wrapS = Z.wrapT = RepeatWrapping), lh(B, Z ? 0.35 : 0.6, true));
    })(),
    k = new MeshBasicMaterial({
      color: 4165557,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
    P = new MeshBasicMaterial({
      color: 16777215,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
    w = (() => {
      let Z = new CylinderGeometry(0.9, 2, 9, 18, 12);
      (Z.deleteAttribute("normal"), Z.deleteAttribute("uv"), (Z = mergeVertices(Z, 1e-4)));
      const B = Z.attributes.position,
        G = [];
      for (let z = 0; z < B.count; z++) {
        const R = B.getX(z),
          A = B.getY(z),
          X = B.getZ(z),
          ie = Math.atan2(X, R),
          Q = 1 + 0.22 * Math.sin(ie * 3 + A * 0.9) + 0.14 * Math.sin(ie * 7 + A * 2.3) + 0.1 * Math.sin(A * 4.1 + ie),
          ne = A > 4.4 ? 0.9 * Math.sin(ie * 2 + 1) + 0.5 * Math.sin(ie * 5) : 0;
        (B.setXYZ(z, R * Q, A + ne, X * Q), G.push((ie / 6.2832) * 3, A / 4));
      }
      return (Z.setAttribute("uv", new Float32BufferAttribute(G, 2)), Z.computeVertexNormals(), Z);
    })(),
    T = p.clone();
  (s || T.color.setRGB(2.1, 1.5, 1.2), T.map && ((T.map = T.map.clone()), T.map.repeat.set(1, 1), (T.map.needsUpdate = true), lh(T, 0.22)));
  const S = (() => {
    const Z = document.createElement("canvas");
    ((Z.width = 8), (Z.height = 64));
    const B = Z.getContext("2d");
    for (let z = 0; z < 8; z++) ((B.fillStyle = z % 2 ? "#f2ead8" : "#c8321a"), B.fillRect(0, z * 8, 8, 8));
    const map = new CanvasTexture(Z);
    return (
      (map.colorSpace = SRGBColorSpace),
      new MeshStandardMaterial({
        map,
        roughness: 0.6,
        metalness: 0.1,
      })
    );
  })();
  new MeshBasicMaterial({
    color: new Color(1, 0.16, 0.05).multiplyScalar(2.2),
    toneMapped: false,
  });
  const y = [],
    _ = [],
    C = [],
    E = [],
    I = [],
    L = [],
    U = [],
    O = [],
    V = [],
    ae = [],
    ue = [],
    _e = [];
  let Ee = null;
  const te = () => {
    if (Ee) return Ee;
    const Z = document.createElement("canvas");
    Z.width = Z.height = 128;
    const B = Z.getContext("2d");
    for (let G = 0; G < 22; G++) {
      const z = 30 + Math.random() * 68,
        R = 34 + Math.random() * 60,
        A = 14 + Math.random() * 26,
        X = B.createRadialGradient(z, R, 1, z, R, A);
      (X.addColorStop(0, "rgba(255,255,255,0.34)"), X.addColorStop(1, "rgba(255,255,255,0)"), (B.fillStyle = X), B.fillRect(0, 0, 128, 128));
    }
    return ((Ee = new CanvasTexture(Z)), Ee);
  };
  let F = null;
  const J = () => {
    if (F) return F;
    const Z = document.createElement("canvas");
    Z.width = Z.height = 128;
    const B = Z.getContext("2d");
    for (let G = 0; G < 150; G++) {
      const z = Math.random() * 128,
        R = Math.random() * 70,
        A = 30 + Math.random() * 60,
        X = 0.05 + Math.random() * 0.16 * (1 - Math.abs(z - 64) / 64),
        ie = B.createLinearGradient(z, R, z - 14, R + A);
      (ie.addColorStop(0, "rgba(255,255,255,0)"),
        ie.addColorStop(0.4, "rgba(255,255,255," + X + ")"),
        ie.addColorStop(1, "rgba(255,255,255,0)"),
        (B.strokeStyle = ie),
        (B.lineWidth = 1 + Math.random() * 2),
        B.beginPath(),
        B.moveTo(z, R),
        B.lineTo(z - 14, R + A),
        B.stroke());
    }
    return ((F = new CanvasTexture(Z)), F);
  };
  let $ = null;
  const W = () => {
    if ($) return $;
    const Z = document.createElement("canvas");
    ((Z.width = 64), (Z.height = 64));
    const B = Z.getContext("2d");
    ((B.strokeStyle = "#fff"), (B.lineWidth = 9));
    for (const G of [50, 22]) (B.beginPath(), B.moveTo(8, G), B.lineTo(32, G - 16), B.lineTo(56, G), B.stroke());
    return (
      (B.fillStyle = "rgba(255,255,255,0.12)"),
      B.fillRect(0, 0, 64, 64),
      (B.fillStyle = "#fff"),
      B.fillRect(0, 0, 4, 64),
      B.fillRect(60, 0, 4, 64),
      ($ = new CanvasTexture(Z)),
      ($.wrapT = RepeatWrapping),
      $
    );
  };
  let j = null;
  const ee = () => {
      if (j) return j;
      const Z = document.createElement("canvas");
      ((Z.width = 128), (Z.height = 256));
      const B = Z.getContext("2d");
      ((B.fillStyle = "#245468"), B.fillRect(0, 0, 128, 256));
      for (let G = 0; G < 90; G++) {
        const z = Math.random() * 256,
          R = 10 + Math.random() * 108,
          A = 8 + Math.random() * 30;
        ((B.strokeStyle = "rgba(210,235,245," + (0.08 + Math.random() * 0.16) + ")"),
          (B.lineWidth = 1 + Math.random() * 1.5),
          B.beginPath(),
          B.moveTo(R - A / 2, z),
          B.quadraticCurveTo(R, z - 3 - Math.random() * 4, R + A / 2, z),
          B.stroke());
      }
      for (let G = 0; G < 256; G++) {
        const z = 12 + 6 * Math.sin((G / 256) * 6.2832 * 2) + 4 * Math.sin((G / 256) * 6.2832 * 5 + 1) + 2 * Math.sin((G / 256) * 6.2832 * 11 + 2);
        for (const R of [0, 1]) {
          B.clearRect(R ? 128 - z : 0, G, z, 1);
          {
            const A =
              0.5 +
              0.28 * Math.sin((G / 256) * 6.2832 * 3 + R * 2.1) +
              0.17 * Math.sin((G / 256) * 6.2832 * 7 + 1.3 + R) +
              0.12 * Math.sin((G / 256) * 6.2832 * 17 + 4 * R) +
              (Math.random() - 0.5) * 0.25;
            if (A > 0.3) {
              const X = 1 + (A - 0.3) * 7;
              ((B.fillStyle = "rgba(255,255,255," + Math.min(0.9, 0.25 + A * 0.7).toFixed(2) + ")"), B.fillRect(R ? 128 - z - X : z, G, X, 1));
            }
          }
          ((B.fillStyle = "rgba(190,225,235,0.3)"), B.fillRect(R ? 128 - z - 8 : z + 2, G, 6, 1));
        }
      }
      return ((j = new CanvasTexture(Z)), (j.wrapT = RepeatWrapping), (j.colorSpace = SRGBColorSpace), j);
    },
    K = (Z, B, G, z, R, A) => {
      const X = Math.max(2, Math.round(B / 8)),
        ie = [],
        Q = [],
        ne = [];
      for (let de = 0; de <= X; de++) {
        const be = (Z - B / 2 + (de * B) / X + o) % o;
        for (const Ce of [G, z]) (r.pos(be, Ce, a), ie.push(a.x, a.y + R, a.z), ne.push(Ce === G ? 0 : 1, (de * B) / X / (A || 14)));
        if (de < X) {
          const Ce = de * 2;
          Q.push(Ce, Ce + 2, Ce + 1, Ce + 1, Ce + 2, Ce + 3);
        }
      }
      const re = new BufferGeometry();
      return (
        re.setAttribute("position", new Float32BufferAttribute(ie, 3)),
        re.setAttribute("uv", new Float32BufferAttribute(ne, 2)),
        re.setIndex(Q),
        re.computeVertexNormals(),
        re
      );
    };
  for (const Z of n.items)
    if (Z.type === "rockfall")
      for (const B of Z.rocks) {
        const G = new Group(),
          z = new Mesh(g, p);
        (z.scale.setScalar(B.r * x), (z.castShadow = true), G.add(z));
        {
          const A = vs(B.r * 1.25, B.r * 1.25, 0.5);
          ((A.position.y = -B.r * 0.8 + 0.06), G.add(A));
        }
        const ring = new Mesh(new RingGeometry(B.r + 0.4, B.r + 0.8, 24), h);
        ((ring.rotation.x = -Math.PI / 2), G.add(ring));
        {
          const A = new Mesh(new CylinderGeometry(0.07, 0.07, 8, 6), h);
          ((A.position.y = B.r + 4.4), G.add(A));
          const X = new Mesh(new OctahedronGeometry(0.6), u);
          ((X.position.y = B.r + 9), G.add(X));
        }
        ((G.visible = false),
          e.add(G),
          y.push({
            it: Z,
            k: B,
            g: G,
            m: z,
            ring,
          }));
      }
    else if (Z.type === "geyser")
      for (const B of Z.vents) {
        const G = new Group(),
          z = new Mesh(new CylinderGeometry(0.7, 1.9, 0.5, 12), b);
        ((z.position.y = 0.2), G.add(z));
        const ring = new Mesh(new RingGeometry(B.r + 0.1, B.r + 0.45, 28), h);
        ((ring.rotation.x = -Math.PI / 2), (ring.position.y = 0.12), G.add(ring));
        const col = new Mesh(new CylinderGeometry(1, 0.45, 1, 12, 1, true), m);
        ((col.visible = false),
          G.add(col),
          r.pos(B.s, B.d, a),
          G.position.set(a.x, a.y, a.z),
          e.add(G),
          _.push({
            v: B,
            g: G,
            ring,
            col,
            x: a.x,
            y: a.y,
            z: a.z,
          }));
      }
    else if (Z.type === "bolts")
      for (let B = 0; B < 4; B++) {
        const G = new Group(),
          ring = new Mesh(new RingGeometry(3.9, 5.5, 36), f);
        ((ring.rotation.x = -Math.PI / 2), (ring.position.y = 0.15), G.add(ring));
        const R = [];
        {
          let X = 0,
            ie = 0,
            Q = 0;
          const ne = (re, de, be, Ce, Me, ke, Ue) => {
            const ze = new Vector3(re, de, be),
              Pe = new Vector3(Ce, Me, ke),
              Ne = new CylinderGeometry(Ue, Ue * 0.8, ze.distanceTo(Pe), 5);
            (Ne.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), Pe.clone().sub(ze).normalize())),
              Ne.translate((re + Ce) / 2, (de + Me) / 2, (be + ke) / 2),
              R.push(Ne));
          };
          for (let re = 0; re < 14; re++) {
            const de = X + (Math.random() - 0.5) * 17,
              be = ie + (Math.random() - 0.5) * 17,
              Ce = Q + 9 + Math.random() * 9;
            if ((ne(X, Q, ie, de, Ce, be, 0.09 + re * 8e-3), re === 2 || re === 4 || re === 6 || re === 8)) {
              let Me = de,
                ke = Ce,
                Ue = be;
              for (let ze = 0; ze < 3; ze++) {
                const Pe = Me + (Math.random() - 0.5) * 16,
                  Ne = ke - 4 - Math.random() * 6,
                  tt = Ue + (Math.random() - 0.5) * 16;
                (ne(Me, ke, Ue, Pe, Ne, tt, 0.1 - ze * 0.025), (Me = Pe), (ke = Ne), (Ue = tt));
              }
            }
            ((X = de), (Q = Ce), (ie = be));
          }
        }
        const beam = new Mesh(mergeGeometries(R), d);
        G.add(beam);
        {
          const X = new SpriteMaterial({
            map: te(),
            color: new Color(0.6, 0.75, 1).multiplyScalar(2.5),
            transparent: true,
            opacity: 0.5,
            depthWrite: false,
            blending: AdditiveBlending,
            fog: false,
          });
          for (const [ie, Q, ne] of [[1.5, 15, 6]]) {
            const re = new Sprite(X);
            ((re.position.y = ie), re.scale.set(Q, ne, 1), beam.add(re));
          }
        }
        {
          const X = new Mesh(
            beam.geometry,
            new MeshBasicMaterial({
              color: new Color(0.5, 0.65, 1).multiplyScalar(2),
              transparent: true,
              opacity: 0.4,
              depthWrite: false,
              blending: AdditiveBlending,
            }),
          );
          (X.scale.set(1, 1, 1), (X.onBeforeRender = () => {}));
          const ie = beam.geometry.clone(),
            Q = ie.attributes.position,
            ne = ie.attributes.normal;
          for (let re = 0; re < Q.count; re++) Q.setXYZ(re, Q.getX(re) + ne.getX(re) * 0.55, Q.getY(re), Q.getZ(re) + ne.getZ(re) * 0.55);
          ((X.geometry = ie), beam.add(X));
        }
        ((G.visible = false),
          e.add(G),
          C.push({
            it: Z,
            g: G,
            ring,
            beam,
          }));
      }
    else if (Z.type === "burrower") {
      const mdl = spawn("worm");
      if (!mdl) continue;
      const G = new Group();
      G.add(mdl.g);
      const ring = new Mesh(new RingGeometry(Z.worm.r + 0.3, Z.worm.r + 0.8, 28), h);
      ((ring.rotation.x = -Math.PI / 2), (ring.position.y = 0.14), G.add(ring));
      {
        const X = vs(Z.worm.r * 2.4, Z.worm.r * 2.4, 0.6);
        ((X.position.y = 0.07), G.add(X));
        for (let ie = 0; ie < 9; ie++) {
          const Q = ie * 0.7 + Math.random() * 0.4,
            ne = Z.worm.r * (1.15 + Math.random() * 0.7),
            re = new Mesh(g, p);
          (re.scale.set(0.5 + Math.random() * 0.7, 0.3 + Math.random() * 0.4, 0.5 + Math.random() * 0.6).multiplyScalar(x),
            re.position.set(Math.cos(Q) * ne, 0.15, Math.sin(Q) * ne),
            re.rotation.set(Math.random(), Math.random() * 6, Math.random()),
            (re.castShadow = true),
            G.add(re));
        }
      }
      const R = new Mesh(new CylinderGeometry(0.07, 0.07, 8, 6), h);
      ((R.position.y = 11), G.add(R));
      const A = new Mesh(new OctahedronGeometry(0.6), u);
      ((A.position.y = 15.6),
        G.add(A),
        (G.visible = false),
        e.add(G),
        I.push({
          it: Z,
          g: G,
          mdl,
          ring,
        }));
    } else if (Z.type === "leviathan") {
      const mdl = spawn("whale");
      if (!mdl) continue;
      const G = new Group();
      G.add(mdl.g);
      const z = vs(10, 30, 0.5);
      (G.add(z),
        (G.visible = false),
        e.add(G),
        L.push({
          it: Z,
          g: G,
          mdl,
          sh: z,
        }));
    } else if (Z.type === "swarm") {
      const B = MODELS.bat;
      if (!B) continue;
      const G = 80,
        z = new Group(),
        meshes = B.geos.map((ie, Q) => {
          const ne = new BufferGeometry();
          (ne.setIndex(B.geos[0].index),
            ne.setAttribute("position", B.geos[0].attributes.position),
            ne.setAttribute("normal", B.geos[0].attributes.normal),
            ne.setAttribute("aNext", B.geos[1].attributes.position));
          const re = B.mat.clone(),
            de = {
              value: 0,
            };
          ((re.onBeforeCompile = (Ce) => {
            ((Ce.uniforms.uMix = de),
              (Ce.vertexShader = Ce.vertexShader
                .replace(
                  "#include <common>",
                  `#include <common>
attribute vec3 aNext; uniform float uMix;`,
                )
                .replace("#include <begin_vertex>", "vec3 transformed = mix(position, aNext, uMix);")));
          }),
            (re.customProgramCacheKey = () => "batflap"));
          const be = new InstancedMesh(ne, re, G / 4);
          return ((be.userData.mix = de), (be.userData.pose = -1), (be.frustumCulled = false), (be.castShadow = false), z.add(be), be);
        }),
        bats = [];
      for (let ie = 0; ie < G; ie++) {
        const Q = Math.random() * 6.28,
          ne = Math.sqrt(Math.random()) * Z.sw.r;
        bats.push({
          k: 0.9 + Math.random() * 0.8,
          a: Q,
          r: 1.2 + ne,
          w: ((Math.random() < 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.3) * 6) / (3 + ne),
          x: Math.cos(Q) * ne,
          z: Math.sin(Q) * ne,
          y: 1.6 + Math.random() * 4.2,
          ph: Math.random() * 6.28,
          sp: 1.5 + Math.random() * 2,
        });
      }
      const shs = [];
      for (let ie = 0; ie < 26; ie++) {
        const Q = vs(0.9, 0.9, 0.42);
        ((Q.position.y = 0.09), z.add(Q), shs.push(Q));
      }
      ((z.visible = false),
        e.add(z),
        U.push({
          it: Z,
          g: z,
          meshes,
          bats,
          shs,
          geos: B.geos,
          flap: 0,
        }));
    } else if (Z.type === "gate") {
      const B = new Group(),
        G = new CylinderGeometry(0.35, 0.5, 4.2, 10);
      for (const X of Z.posts) {
        r.pos(X.s, 0, a);
        const ie = new Mesh(G, S);
        (ie.position.set(a.x, a.y + 2.1, a.z), (ie.castShadow = true), B.add(ie));
        const Q = new Mesh(new SphereGeometry(0.42, 10, 8), u);
        (Q.position.set(a.x, a.y + 4.4, a.z), B.add(Q));
      }
      const z = r.width(Z.s) / 2,
        bar = new Group();
      {
        const X = document.createElement("canvas");
        ((X.width = 256), (X.height = 64));
        const ie = X.getContext("2d");
        ((ie.fillStyle = "#ff3a12"), ie.fillRect(0, 0, 256, 64), (ie.fillStyle = "#fff4e0"));
        for (let re = -64; re < 256; re += 48)
          (ie.beginPath(), ie.moveTo(re, 64), ie.lineTo(re + 24, 64), ie.lineTo(re + 56, 0), ie.lineTo(re + 32, 0), ie.fill());
        const map = new CanvasTexture(X);
        map.colorSpace = SRGBColorSpace;
        const ne = new Mesh(
          new BoxGeometry(z - 0.6, 3.4, 0.5),
          new MeshBasicMaterial({
            map,
            color: new Color(1.7, 1.7, 1.7),
            toneMapped: false,
          }),
        );
        ((ne.position.y = 2.4), (ne.castShadow = true), bar.add(ne));
      }
      for (const X of [-1, 1]) {
        const ie = new Mesh(new BoxGeometry(0.5, 3.4, 0.5), b);
        if (X > 0) {
          const Q = new Mesh(new CylinderGeometry(0.09, 0.09, 9, 6), h);
          ((Q.position.y = 9), bar.add(Q));
          const ne = new Mesh(new OctahedronGeometry(0.9), u);
          ((ne.position.y = 14), bar.add(ne));
        }
        ((ie.scale.y = 1.3), ie.position.set((X * (z - 0.6)) / 2, 2.2, 0), bar.add(ie));
      }
      const arrow = new Mesh(
        new ConeGeometry(1.5, 3, 4),
        new MeshBasicMaterial({
          color: new Color(0.2, 1, 0.5).multiplyScalar(3),
          toneMapped: false,
        }),
      );
      ((arrow.position.y = 7),
        e.add(B, bar, arrow),
        O.push({
          it: Z,
          bar,
          arrow,
        }));
    } else if (Z.type === "tide") {
      const B = r.width(Z.s) / 2,
        G = K(Z.s, Z.len, Z.side > 0 ? 0 : -B, Z.side > 0 ? B : 0, 0),
        map = ee(),
        R = new Mesh(
          G,
          new MeshStandardMaterial({
            color: s ? 16777215 : 16768456,
            map,
            roughness: 0.06,
            metalness: 0.55,
            envMapIntensity: 1.6,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        );
      ((R.renderOrder = 3), e.add(R));
      const wet = new Mesh(
        K(Z.s, Z.len + 6, Z.side > 0 ? -2.6 : -B, Z.side > 0 ? B : 2.6, 0.04),
        new MeshBasicMaterial({
          color: 1839628,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      ((wet.renderOrder = 2),
        e.add(wet),
        V.push({
          it: Z,
          m: R,
          tx: map,
          wet,
        }));
    } else if (Z.type === "ledge") {
      const B = r.width(Z.s) / 2,
        G = Z.side > 0 ? B - Z.wide : -B,
        z = K(Z.s, Z.len, G, G + Z.wide, 0.1, 5),
        R = new Mesh(
          z,
          new MeshBasicMaterial({
            map: W(),
            color: new Color(0.05, 1, 0.3).multiplyScalar(1.6),
            toneMapped: false,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -4,
          }),
        );
      ((R.renderOrder = 3), e.add(R));
      const rub = new Group();
      for (let X = 0; X < 14; X++) {
        const ie = (Z.s - Z.len / 2 + ((X + Math.random()) * Z.len) / 14 + o) % o;
        r.pos(ie, G + Math.random() * Z.wide, a);
        const Q = new Mesh(g, p);
        (Q.scale.set(0.7 + Math.random(), 0.4 + Math.random() * 0.6, 0.7 + Math.random()).multiplyScalar(x),
          Q.position.set(a.x, a.y + 0.2, a.z),
          Q.rotation.set(Math.random(), Math.random() * 6, Math.random()),
          (Q.castShadow = true),
          rub.add(Q));
      }
      ((rub.visible = false),
        e.add(rub),
        ae.push({
          it: Z,
          m: R,
          rub,
        }));
    } else if (Z.type === "floes")
      for (const B of Z.floes) {
        const G = new Group(),
          z = new Mesh(l, M);
        (z.scale.set(B.r * 1.25, 1.5, B.r * 1.25), (z.position.y = 0.35), (z.castShadow = true), G.add(z));
        {
          const A = new Mesh(l, k);
          (A.scale.set(B.r * 1.7, 0.5, B.r * 1.7), (A.position.y = -0.75), G.add(A));
        }
        const R = new Mesh(new RingGeometry(B.r * 1.2, B.r * 1.55, 28), P);
        ((R.rotation.x = -Math.PI / 2),
          (R.position.y = -0.18),
          G.add(R),
          (G.rotation.y = Math.random() * 6),
          e.add(G),
          ue.push({
            f: B,
            m: G,
          }));
      }
    else if (Z.type === "pillars")
      for (const B of Z.pillars) {
        const G = new Group(),
          z = new Mesh(w, T);
        ((z.rotation.y = Math.random() * 6), (z.castShadow = true), G.add(z));
        {
          const A = vs(3.2, 3.2, 0.55);
          ((A.position.y = 0.08), G.add(A));
          for (let X = 0; X < 6; X++) {
            const ie = X * 1.05 + Math.random() * 0.5,
              Q = new Mesh(g, p);
            (Q.scale.set(0.5 + Math.random() * 0.5, 0.3 + Math.random() * 0.3, 0.5 + Math.random() * 0.5).multiplyScalar(x),
              Q.position.set(Math.cos(ie) * 2.4, 0.15, Math.sin(ie) * 2.4),
              Q.rotation.set(Math.random(), Math.random() * 6, Math.random()),
              G.add(Q));
          }
        }
        const ring = new Mesh(new RingGeometry(B.r + 0.3, B.r + 0.9, 24), h);
        ((ring.rotation.x = -Math.PI / 2),
          G.add(ring),
          r.pos(B.s, B.d, a),
          G.position.set(a.x, a.y, a.z),
          (ring.position.y = 0.14),
          (G.visible = false),
          e.add(G),
          _e.push({
            k: B,
            it: Z,
            g: G,
            m: z,
            ring,
          }));
      }
    else if (Z.type === "front") {
      const B = (color) =>
          new SpriteMaterial({
            map: te(),
            color,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            fog: false,
          }),
        G = [B(s ? 7110550 : 8807484), B(s ? 9413562 : 11108687), B(s ? 12832990 : 13609080)],
        z = new SpriteMaterial({
          map: J(),
          color: s ? 15003126 : 13214321,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          fog: false,
        });
      for (let R = 0; R < 44; R++) {
        const A = new Sprite(z);
        (A.scale.set(26 + Math.random() * 16, 20, 1),
          (A.visible = false),
          (A.renderOrder = 8),
          e.add(A),
          E.push({
            it: Z,
            m: A,
            off: (R < 22 ? 0 : Z.len) + (R < 22 ? 9 : -9) + (Math.random() - 0.5) * 6,
            d: (Math.random() * 2 - 1) * 100,
            y: 8,
            ph: Math.random() * 6.28,
            veil: true,
          }));
      }
      for (let R = 0; R < 160; R++) {
        const A = Math.random(),
          X = 3 + A * A * 62,
          ie = new Sprite(G[X < 16 ? 0 : X < 38 ? 1 : 2]);
        (ie.scale.setScalar(X < 16 ? 16 + Math.random() * 14 : 30 + Math.random() * 38),
          (ie.visible = false),
          (ie.renderOrder = 7),
          e.add(ie),
          E.push({
            it: Z,
            m: ie,
            off: (R < 80 ? 0 : Z.len) + (Math.random() - 0.5) * 12 - (R < 80 ? 1 : -1) * X * 0.25,
            d: (Math.random() * 2 - 1) * 110,
            y: X,
            ph: Math.random() * 6.28,
          }));
      }
    }
  let se = 0;
  const H = new Matrix4(),
    q = new Quaternion(),
    D = new Euler(),
    ce = new Vector3(),
    he = new Vector3(1, 1, 1);
  return {
    flash: 0,
    shade: 0,
    update(Z, B) {
      this.flash = 0;
      {
        let z = 0;
        for (const R of n.items)
          if (R.type === "front" && R.on) {
            const A = Math.min(1, R.t / 2, (R.life - R.t) / 3);
            for (const X of i.humans) {
              const ie = (((R.s - X.s) % o) + o) % o,
                Q = (((X.s - R.s) % o) + o) % o;
              z = Math.max(z, A * (Q < R.len ? 1 : ie < 220 ? 1 - ie / 220 : 0));
            }
          }
        this.shade += (z - this.shade) * Math.min(1, Z * 2);
      }
      se += Z;
      const G = se > 0.05;
      G && (se = 0);
      for (const z of O) {
        const R = z.it,
          A = r.width(R.s) / 2;
        (r.pos(R.s, (R.side * A) / 2, a),
          z.bar.position.set(a.x, a.y, a.z),
          (z.bar.rotation.y = Math.atan2(a.tx, a.tz) + Math.PI / 2),
          (z.bar.visible = !R.warn || Math.sin(B * 16) > 0),
          r.pos((R.s - 66 + o) % o, (-R.side * A) / 2, a),
          z.arrow.position.set(a.x, a.y + 6 + Math.sin(B * 3) * 0.4, a.z),
          (z.arrow.rotation.x = Math.PI),
          (z.arrow.visible = !R.warn));
      }
      for (const z of V)
        ((z.tx.offset.y = -B * 0.35),
          (z.m.material.opacity = Math.min(0.82, z.it.level * 1.1)),
          (z.m.position.y = 0.05 + z.it.level * 0.5),
          (z.m.visible = z.it.level > 0.02),
          (z.wet.visible = z.m.visible),
          (z.wet.material.opacity = Math.min(0.38, z.it.level * 0.6)),
          G &&
            z.it.level > 0.45 &&
            Math.random() < 0.5 &&
            (r.pos((z.it.s + (Math.random() - 0.5) * z.it.len + o) % o, (z.it.side * Math.random() * r.width(z.it.s)) / 2, a),
            t.spray(a.x, a.y + 0.4, a.z, 0, 2, 0)));
      for (const z of ae) {
        const R = z.it;
        ((z.m.material.map.offset.y = -B * 1.2),
          (z.m.visible = R.state < 2 && (R.state === 0 || Math.sin(B * 18) > 0)),
          (z.rub.visible = R.state === 2),
          R.state === 1 &&
            G &&
            (r.pos((R.s + (Math.random() - 0.5) * R.len + o) % o, R.side * (r.width(R.s) / 2 - Math.random() * R.wide), a),
            t.dust(a.x, a.y + 0.4, a.z, "land")));
      }
      for (const z of ue)
        (r.pos(z.f.s, z.f.d, a),
          z.m.position.set(a.x, Math.max(a.y, at) + 0.3 + Math.sin(B * 1.1 + z.f.r) * 0.12, a.z),
          z.m.children[1].scale.setScalar(1 + 0.06 * Math.sin(B * 2 + z.f.r)));
      for (const z of _e) {
        const R = z.k;
        ((z.g.visible = z.it.state > 0),
          z.g.visible &&
            ((z.ring.visible = z.it.state === 1),
            (z.m.position.y = -4.6 + R.up * 9),
            z.it.state === 1 && G && t.dust(z.g.position.x, z.g.position.y + 0.3, z.g.position.z, "land")));
      }
      for (const z of I) {
        const { it: R, g: A, mdl } = z,
          ie = R.worm;
        if (
          ((A.visible = R.phase !== "idle"),
          !!A.visible &&
            (r.pos(ie.s, ie.d, a),
            A.position.set(a.x, a.y, a.z),
            (A.rotation.y = Math.atan2(a.tx, a.tz) + Math.PI),
            (mdl.g.position.y = (-0.2 - (1 - ie.up) * 0.86) * mdl.h),
            (mdl.g.rotation.y = Math.sin(B * 1.7) * 0.25),
            (mdl.g.rotation.z = Math.sin(B * 2.3) * 0.05 * ie.up),
            z.ring.scale.setScalar(R.phase === "warn" ? 1 + 0.2 * Math.sin(B * 14) : 1),
            G && (R.phase === "warn" || ie.up < 1 || Math.random() < 0.3)))
        ) {
          const Q = Math.random() * 6.28,
            ne = Math.random() * ie.r;
          (t.dust(a.x + Math.cos(Q) * ne, a.y + 0.3, a.z + Math.sin(Q) * ne, "land"),
            R.phase !== "up" && t.grit(a.x, a.y + 0.4, a.z, Math.cos(Q) * 4, Math.sin(Q) * 4));
        }
      }
      for (const z of L) {
        const { it: R, g: A } = z,
          X = R.whale;
        ((A.visible = X.away <= 0),
          A.visible &&
            (r.pos(X.s, X.d, a),
            A.position.set(a.x, a.y + Math.sin(B * 0.7) * 0.5, a.z),
            (z.mdl.g.position.y = Math.min(-2.6, at - 0.8 - z.mdl.h - A.position.y)),
            (z.sh.position.y = -1.75 - (A.position.y - a.y)),
            A.rotation.set(Math.sin(B * 0.9) * 0.03, Math.atan2(a.tx, a.tz) + ((R.dir * Math.PI) / 2) * Oh, 0)));
      }
      for (const z of U) {
        const { it: R, g: A } = z,
          X = R.sw;
        if (((A.visible = R.on), !!A.visible)) {
          (r.pos(X.s, X.d, a),
            A.position.set(a.x, Math.max(a.y, r.zone(X.s) === "land" ? a.y : at), a.z),
            Math.atan2(a.tx, a.tz) + ((R.dir * Math.PI) / 2) * Oh,
            (z.flap += Z * 22));
          for (let ie = 0; ie < z.meshes.length; ie++) {
            const Q = z.meshes[ie],
              ne = z.flap + ie * 1.37,
              re = Math.floor(ne) % z.geos.length,
              de = ne - Math.floor(ne);
            (Q.userData.pose !== re &&
              ((Q.userData.pose = re),
              Q.geometry.setAttribute("position", z.geos[re].attributes.position),
              Q.geometry.setAttribute("normal", z.geos[re].attributes.normal),
              Q.geometry.setAttribute("aNext", z.geos[(re + 1) % z.geos.length].attributes.position)),
              (Q.userData.mix.value = de));
          }
          for (let ie = 0; ie < z.bats.length; ie++) {
            const Q = z.bats[ie],
              ne = Q.a + B * Q.w,
              re = Q.r * (0.72 + 0.28 * Math.sin(B * Q.sp * 0.6 + Q.ph)),
              de = Q.y + Math.sin(B * Q.sp * 0.9 + Q.ph * 2) * 1.3;
            (ce.set(Math.cos(ne) * re, de, Math.sin(ne) * re),
              D.set(Math.cos(B * Q.sp * 0.9 + Q.ph * 2) * -0.25, Math.atan2(-Math.sin(ne) * Q.w, Math.cos(ne) * Q.w), -Math.sign(Q.w) * 0.45, "YXZ"),
              q.setFromEuler(D),
              H.compose(ce, q, he.setScalar(Q.k)),
              z.meshes[ie % z.meshes.length].setMatrixAt(Math.floor(ie / z.meshes.length), H),
              ie % 3 === 0 && z.shs[ie / 3] && z.shs[ie / 3].position.set(ce.x, 0.09, ce.z));
          }
          for (const ie of z.meshes) ie.instanceMatrix.needsUpdate = true;
        }
      }
      for (const z of y) {
        const { it: R, k: A, g: X } = z,
          ie = r.width(R.s) / 2;
        (R.phase === "warn" &&
          G &&
          (r.pos(A.s, R.side * (ie + 0.5), a),
          t.dust(a.x, a.y + 2 + Math.random() * 5, a.z, "land"),
          Math.random() < 0.5 && t.grit(a.x, a.y + 3, a.z, -a.tz * R.side * 3, a.tx * R.side * 3)),
          (X.visible = R.phase === "fall" && A.go && !A.done),
          X.visible &&
            (r.pos(A.s, A.d, a),
            X.position.set(a.x, a.y + A.r * 0.8, a.z),
            (z.ring.position.y = -A.r * 0.8 + 0.12),
            z.m.rotation.set(0, Math.atan2(a.tx, a.tz), 0),
            z.m.rotateZ(A.spin * R.side),
            G && t.dust(a.x, a.y + 0.3, a.z, "land")));
      }
      for (const z of _) {
        const R = z.v;
        if (((z.ring.visible = R.on > 0), z.ring.scale.setScalar(R.on === 1 ? 1 + 0.25 * Math.sin(B * 14) : 1), (z.col.visible = R.on === 2), R.on === 2)) {
          const A = 13 + Math.sin(B * 9 + R.ph) * 1.5;
          if ((z.col.scale.set(1, A, 1), (z.col.position.y = A / 2), G))
            for (let X = 0; X < 4; X++) t.spray(z.x, z.y + 0.5 + X * 3, z.z, (Math.random() - 0.5) * 3, 13 + Math.random() * 8, (Math.random() - 0.5) * 3);
        } else R.on === 1 && G && t.spray(z.x, z.y + 0.4, z.z, 0, 2.5, 0);
      }
      for (let z = 0; z < C.length; z++) {
        const R = C[z],
          A = R.it.marks[z];
        ((R.g.visible = !!A),
          A &&
            (r.pos(A.s, A.d, a),
            R.g.position.set(a.x, Math.max(a.y, r.zone(A.s) === "land" ? a.y : at), a.z),
            (R.ring.visible = A.t > 0),
            R.ring.scale.setScalar(0.35 + (0.65 * Math.max(0, A.t)) / 1.6),
            (R.beam.visible = A.flash > 0),
            A.flash > 0 && (this.flash = Math.max(this.flash, Math.min(1, A.flash / 0.3))),
            A.flash > 0.26 &&
              !A.shown &&
              ((A.shown = true), t.flash(a.x, R.g.position.y + 1, a.z, 0.8, 0.9, 1.4, 30), t.ringAt(a.x, R.g.position.y + 0.3, a.z, 14, 0.5, 0.9, 1, 1.6))));
      }
      for (const z of E) {
        if (((z.m.visible = z.it.on), !z.it.on)) continue;
        const R = (z.it.s + z.off + o) % o;
        (r.pos(R, z.d, a),
          z.m.position.set(a.x + Math.sin(B * 0.5 + z.ph) * 4, Math.max(a.y, at) + z.y + Math.sin(B * 0.7 + z.ph) * 2, a.z + Math.cos(B * 0.4 + z.ph) * 4),
          (z.m.material.opacity = Math.min(1, z.it.t / 2, (z.it.life - z.it.t) / 3) * (z.veil ? 0.55 : 0.9)));
      }
    },
    tag(Z) {
      let B = null,
        G = 110;
      const z = (R, A, X, ie) => {
        let Q = R - Z.s;
        (Q < 0 && (Q += o), Q < G && Math.abs(A - Z.d) < X + Z.stats.w / 2 + 3 && ((G = Q), (B = ie)));
      };
      for (const R of n.items)
        if (R.type === "rockfall") {
          if (R.phase !== "idle") {
            let A = R.s - Z.s;
            (A < 0 && (A += o), A < 240 && A < G + 130 && ((B = s ? "ICE FALL" : "ROCKFALL"), (G = Math.min(G, A))));
          }
        } else if (R.type === "geyser") for (const A of R.vents) A.on && z(A.s, A.d, A.r, "GEYSER");
        else if (R.type === "bolts") for (const A of R.marks) A.t > 0 && z(A.s, A.d, A.r, "LIGHTNING \xB7 STEER OFF THE RING");
        else if (R.type === "gate") {
          let A = R.s - Z.s;
          (A < 0 && (A += o),
            A < 230 && A < G + 120 && ((B = R.warn ? "FORK CHANGING" : "FORK \xB7 KEEP " + (R.side > 0 === Md ? "RIGHT" : "LEFT")), (G = Math.min(G, A))));
        } else if (R.type === "tide") {
          if (R.level > 0.3) {
            let A = R.s - Z.s;
            (A < 0 && (A += o), A < 200 && A < G + 90 && ((B = "TIDE \xB7 KEEP " + (R.side > 0 === Md ? "RIGHT" : "LEFT")), (G = Math.min(G, A))));
          }
        } else if (R.type === "ledge") {
          let A = R.s - Z.s;
          (A < 0 && (A += o),
            A < 200 &&
              A < G + 90 &&
              ((B = R.state === 2 ? "SHORTCUT COLLAPSED" : R.state === 1 ? "SHORTCUT GIVING WAY" : "SHORTCUT \xB7 " + (3 - R.uses) + " LEFT"),
              (G = Math.min(G, A))));
        } else if (R.type === "floes") for (const A of R.floes) z(A.s, A.d, A.r, "ICE FLOES");
        else if (R.type === "pillars") {
          if (R.state === 1 || R.state === 2) for (const A of R.pillars) z(A.s, A.d, A.r + 2, "PILLARS");
        } else if (R.type === "burrower") {
          if (R.phase !== "idle") {
            let A = R.s - Z.s;
            (A < 0 && (A += o), A < 240 && A < G + 130 && ((B = "BURROWER"), (G = Math.min(G, A))));
          }
        } else if (R.type === "leviathan") {
          if (R.whale.away <= 0) {
            let A = R.s - Z.s;
            (A < 0 && (A += o), A < 260 && A < G + 150 && ((B = "LEVIATHAN CROSSING"), (G = Math.min(G, A))));
          }
        } else if (R.type === "swarm" && R.on) {
          let A = R.s - Z.s;
          (A < 0 && (A += o), A < 200 && A < G + 90 && ((B = "SWARM"), (G = Math.min(G, A))));
        }
      return B;
    },
  };
}
const ch = /* @__PURE__ */ new Map();
function _d(i) {
  if (ch.has(i.uuid)) return ch.get(i.uuid);
  i.computeBoundingBox();
  const e = i.boundingBox,
    t = e.getSize(new Vector3()),
    n = e.getCenter(new Vector3());
  let s = 7 + Math.round(t.x * 100 + t.z * 10);
  const a = () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296 - 0.5),
    r = [
      [0, 0, 0.42],
      [0.3, 0, 0.14],
      [-0.3, 0, 0.14],
      [0.3, -0.1, -0.2],
      [-0.3, -0.1, -0.2],
      [0, 0, -0.42],
      [0, 0.35, -0.05],
    ].map(([b, g, p]) => new Vector3(n.x + (b + a() * 0.12) * t.x, n.y + (g + a() * 0.2) * t.y, n.z + (p + a() * 0.1) * t.z)),
    o = i.attributes.position,
    l = i.index ? i.index.array : null,
    c = (l ? l.length : o.count) / 3,
    h = r.map(() => []),
    u = r.map(() => new Vector3()),
    f = r.map(() => 0),
    d = new Vector3();
  for (let b = 0; b < c; b++) {
    const g = l ? l[b * 3] : b * 3,
      p = l ? l[b * 3 + 1] : b * 3 + 1,
      x = l ? l[b * 3 + 2] : b * 3 + 2;
    d.set((o.getX(g) + o.getX(p) + o.getX(x)) / 3, (o.getY(g) + o.getY(p) + o.getY(x)) / 3, (o.getZ(g) + o.getZ(p) + o.getZ(x)) / 3);
    let v = 0,
      M = 1e9;
    for (let k = 0; k < r.length; k++) {
      const P = d.distanceToSquared(r[k]);
      P < M && ((M = P), (v = k));
    }
    (h[v].push(g, p, x), u[v].add(d), f[v]++);
  }
  const m = [];
  return (
    h.forEach((b, g) => {
      if (b.length < 30) return;
      const geometry = new BufferGeometry();
      for (const M in i.attributes) geometry.setAttribute(M, i.attributes[M]);
      geometry.setIndex(b);
      const centre = u[g].multiplyScalar(1 / f[g]);
      geometry.boundingSphere = new Sphere(centre.clone(), Math.max(t.x, t.y, t.z));
      let rad = 0;
      for (let M = 0; M < b.length; M += 7) (d.fromBufferAttribute(o, b[M]), (rad = Math.max(rad, d.distanceTo(centre))));
      m.push({
        geometry,
        centre,
        rad,
      });
    }),
    ch.set(i.uuid, m),
    m
  );
}
export function I_(i, e, t) {
  const n = [];
  new Matrix4();
  const s = new Quaternion(),
    a = new Vector3(),
    r = new Vector3(),
    o = new Vector3(),
    l = new MeshStandardMaterial({
      color: 4868688,
      roughness: 0.8,
      metalness: 0.4,
      side: BackSide,
      emissive: 1051658,
    });
  return {
    wreck(c, h, u, f, zone, ground) {
      let b = null;
      if (
        (c.traverse((v) => {
          !b && v.isMesh && v.geometry.attributes.position.count > 2e3 && (b = v);
        }),
        !b)
      )
        return 0;
      (c.updateWorldMatrix(true, true), b.matrixWorld.decompose(r, s, a));
      const g = _d(b.geometry),
        under = zone === "deep",
        x = b.material.clone();
      ((x.color = b.material.color.clone().multiplyScalar(under ? 0.85 : 0.72)),
        (x.roughness = 0.8),
        (x.clearcoat = 0),
        (x.onBeforeCompile = b.material.onBeforeCompile),
        (x.customProgramCacheKey = b.material.customProgramCacheKey));
      for (const v of g) {
        const pivot = new Group(),
          k = new Mesh(v.geometry, x),
          P = new Mesh(v.geometry, l);
        (k.position.copy(v.centre).multiplyScalar(-1),
          P.position.copy(k.position),
          (k.castShadow = true),
          pivot.add(k, P),
          pivot.position.copy(v.centre).applyMatrix4(b.matrixWorld),
          pivot.quaternion.copy(s),
          pivot.scale.copy(a),
          i.add(pivot));
        const w = o.copy(v.centre).applyQuaternion(s).setY(0),
          T = w.length() || 1;
        w.multiplyScalar(1 / T);
        const S = under ? 0.45 : 1;
        n.push({
          pivot,
          id: h,
          under,
          zone,
          ground,
          rad: (v.rad || 0.5) * Math.max(a.x, a.y, a.z),
          t: 0,
          life: 9 + Math.random() * 2,
          burn: 0.5 + Math.random() * 1.1,
          vx: (u * (0.55 + Math.random() * 0.4) + w.x * (4 + Math.random() * 9)) * S,
          vz: (f * (0.55 + Math.random() * 0.4) + w.z * (4 + Math.random() * 9)) * S,
          vy: (3 + Math.random() * 9) * S,
          ax: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
          w: (4 + Math.random() * 9) * S,
          bounces: 0,
        });
      }
      return g.length;
    },
    shed(c, h, u, f, d, m) {
      let b = null;
      if (
        (c.traverse((v) => {
          !b && v.isMesh && v.geometry.attributes.position.count > 2e3 && (b = v);
        }),
        !b || !_d(b.geometry).length)
      )
        return;
      const p = n.length;
      this.wreck(c, h, u, f, d, m);
      const x = p + Math.floor(Math.random() * (n.length - p));
      for (let v = n.length - 1; v >= p; v--)
        v !== x ? (i.remove(n[v].pivot), n.splice(v, 1)) : (n[v].pivot.scale.multiplyScalar(0.4), (n[v].rad *= 0.4), (n[v].life = 2.2), (n[v].burn = 0.5));
    },
    update(c) {
      for (let h = n.length - 1; h >= 0; h--) {
        const u = n[h],
          f = u.pivot.position;
        u.t += c;
        const d = u.under ? 3.5 : 24,
          m = u.under ? 1.6 : 0.12;
        ((u.vy -= d * c),
          (u.vx *= Math.exp(-m * c)),
          (u.vz *= Math.exp(-m * c)),
          u.under && (u.vy *= Math.exp(-1.2 * c)),
          (f.x += u.vx * c),
          (f.y += u.vy * c),
          (f.z += u.vz * c),
          s.setFromAxisAngle(u.ax, u.w * c),
          u.pivot.quaternion.premultiply(s));
        const b = u.zone === "skim" ? -1e9 : u.ground + Math.max(0.35, u.rad * 0.8);
        if (
          (u.zone === "skim" &&
            !u.wet &&
            f.y < at &&
            ((u.wet = true), (u.under = true), (u.vy *= 0.3), (u.vx *= 0.5), (u.vz *= 0.5), (u.w *= 0.4), (u.burn = 0), e.splash(f.x, at, f.z)),
          f.y < b && u.vy < 0)
        ) {
          ((f.y = b), u.bounces++);
          const x = -u.vy;
          ((u.vy = x > 2 ? x * 0.36 : 0),
            (u.vx *= 0.72),
            (u.vz *= 0.72),
            (u.w *= 0.6),
            u.ax.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
            x > 3 && (u.under ? e.kick(f.x, f.y, f.z, "deep") : e.sparks(f.x, f.y, f.z, Math.min(12, 3 + x))));
        }
        const g = Math.hypot(u.vx, u.vz);
        if (u.t < u.burn)
          for (u.em = (u.em || 0) + Math.hypot(u.vx, u.vy, u.vz) * c + c * 4; u.em > 0.8;)
            ((u.em -= 0.8), e.ember(f.x - u.vx * c * Math.random(), f.y - u.vy * c * Math.random(), f.z - u.vz * c * Math.random(), u.under));
        else f.y <= b + 0.05 && g > 6 && !u.under && Math.random() < c * 40 && e.grind(f.x, f.y - 0.2, f.z, -u.vx * 0.3, -u.vz * 0.3, 1, false);
        !u.under && f.y <= b + 0.05 && u.t < u.life - 1 && u.zone !== "skim" && Math.random() < c * 9 && e.burn(f.x, f.y, f.z);
        const p = u.life - u.t;
        (p < 0.6 && u.pivot.scale.multiplyScalar(Math.max(0.01, 1 - c * 3.2)), p <= 0 && (i.remove(u.pivot), n.splice(h, 1)));
      }
    },
    centre(c, h) {
      let u = 0;
      h.set(0, 0, 0);
      for (const f of n) f.id === c && (h.add(f.pivot.position), u++);
      return u ? h.multiplyScalar(1 / u) : null;
    },
    count: () => n.length,
    clear() {
      for (const c of n) i.remove(c.pivot);
      n.length = 0;
    },
  };
}
