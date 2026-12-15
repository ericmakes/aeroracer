import {
  BufferAttribute,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  IcosahedronGeometry,
  PlaneGeometry,
  SRGBColorSpace,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const Lh = /* @__PURE__ */ new Map();
export async function ks(i) {
  await Promise.all(
    i
      .filter((e) => e && !e.startsWith("data:") && !Lh.has(e))
      .map(async (e) => {
        const t = await fetch(e);
        if (!t.ok) throw new Error("asset " + e + " " + t.status);
        Lh.set(e, new Uint8Array(await t.arrayBuffer()));
      }),
  );
}
export function Ls(i) {
  if (!i.startsWith("data:")) {
    const n = Lh.get(i);
    if (!n) throw new Error("asset not warmed: " + i);
    return n;
  }
  const e = atob(i.slice(i.indexOf(",") + 1)),
    t = new Uint8Array(e.length);
  for (let n = 0; n < e.length; n++) t[n] = e.charCodeAt(n);
  return t;
}
function K0(i) {
  let e = i >>> 0;
  return () => ((e = (e * 1664525 + 1013904223) >>> 0), e / 4294967296);
}
const Js = (i, e, t) => {
  const n = Math.sin(i * 127.1 + e * 311.7 + t * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
function Ph(i, e, t) {
  const n = Math.floor(i),
    s = Math.floor(e),
    a = Math.floor(t),
    r = i - n,
    o = e - s,
    l = t - a,
    c = r * r * (3 - 2 * r),
    h = o * o * (3 - 2 * o),
    u = l * l * (3 - 2 * l),
    f = (d, m, b) => d + (m - d) * b;
  return f(
    f(f(Js(n, s, a), Js(n + 1, s, a), c), f(Js(n, s + 1, a), Js(n + 1, s + 1, a), c), h),
    f(f(Js(n, s, a + 1), Js(n + 1, s, a + 1), c), f(Js(n, s + 1, a + 1), Js(n + 1, s + 1, a + 1), c), h),
    u,
  );
}
function Hc(i, e) {
  const t = i.attributes.position,
    n = new Float32Array(t.count * 3),
    s = new Vector3();
  for (let a = 0; a < t.count; a++) {
    s.fromBufferAttribute(t, a);
    const o = 0.55 + 0.75 * Math.min(1, Math.max(0, e(s)));
    ((n[a * 3] = o), (n[a * 3 + 1] = o), (n[a * 3 + 2] = o));
  }
  return (i.setAttribute("color", new BufferAttribute(n, 3)), i);
}
function Vu(i, e, t, n = 5) {
  const s = new CatmullRomCurve3(i),
    a = Math.max(4, i.length * 2),
    r = new TubeGeometry(s, a, 1, n, false),
    o = r.attributes.position,
    l = r.attributes.normal,
    c = n + 1;
  for (let d = 0; d <= a; d++) {
    const m = d / a,
      b = e + (t - e) * m,
      g = s.getPointAt(m);
    for (let p = 0; p < c; p++) {
      const x = d * c + p;
      o.setXYZ(x, g.x + l.getX(x) * b, g.y + l.getY(x) * b, g.z + l.getZ(x) * b);
    }
  }
  const h = i[i.length - 1],
    u = new SphereGeometry(t * 1.05, n, 4);
  u.translate(h.x, h.y, h.z);
  const f = mergeGeometries([r.toNonIndexed(), u.toNonIndexed()]);
  return (r.dispose(), u.dispose(), f);
}
function ad(i, e = 1, t = 1) {
  const n = K0(i),
    s = [],
    a = (o, l, c, h, u) => {
      const f = [o.clone()],
        d = l.clone().normalize();
      let m = o.clone();
      for (let b = 1; b <= 3; b++)
        ((d.x += (n() - 0.5) * 0.5), (d.z += (n() - 0.5) * 0.5), (d.y += 0.12 * t), d.normalize(), (m = m.clone().addScaledVector(d, c / 3)), f.push(m));
      if ((s.push(Vu(f, h, h * 0.62)), u > 0)) {
        const b = u > 1 ? 3 : 2;
        for (let g = 0; g < b; g++) {
          const p = n() * 6.28,
            x = 0.5 + n() * 0.6,
            v = new Vector3(d.x + Math.cos(p) * x * e, d.y + 0.35 * t, d.z + Math.sin(p) * x * e);
          a(f[2 + (g % 2)], v, c * (0.62 + n() * 0.2), h * 0.6, u - 1);
        }
      }
    };
  for (let o = 0; o < 4; o++) {
    const l = (o / 4) * 6.28 + n();
    a(new Vector3(Math.cos(l) * 0.08, 0, Math.sin(l) * 0.08), new Vector3(Math.cos(l) * 0.7 * e, 1, Math.sin(l) * 0.7 * e), 0.46, 0.075, 2);
  }
  const r = mergeVertices(mergeGeometries(s), 1e-4);
  return (r.computeVertexNormals(), Hc(r, (o) => o.y / 1.15));
}
function kv(i) {
  const e = mergeVertices(new IcosahedronGeometry(1, 4)),
    t = e.attributes.position,
    n = new Vector3(),
    s = new Float32Array(t.count);
  for (let r = 0; r < t.count; r++) {
    n.fromBufferAttribute(t, r);
    const o = n.clone().normalize(),
      l = Ph(o.x * 2.2 + i, o.y * 2.2, o.z * 2.2) * 5,
      c = Math.sin(o.x * 15 + l * 2) * Math.sin(o.z * 13 - l * 1.6 + o.y * 6),
      h = 1 - Math.abs(c),
      u = 0.9 + 0.07 * h + 0.14 * (Ph(o.x * 1.3 + 9, o.y * 1.3, o.z * 1.3 + i) - 0.5);
    ((s[r] = h), t.setXYZ(r, o.x * u, Math.max(-0.12, o.y * u * 0.62), o.z * u));
  }
  e.computeVertexNormals();
  let a = 0;
  return Hc(e, () => 0.25 + 0.75 * s[a++]);
}
function Lv(i) {
  const e = K0(i),
    t = [];
  for (let s = 0; s < 4; s++) {
    const a = 0.55 + e() * 0.45 - s * 0.06,
      r = 0.18 + s * 0.2 + e() * 0.05,
      o = new Vector2((e() - 0.5) * 0.5, (e() - 0.5) * 0.5),
      l = e() * 6,
      c = new CircleGeometry(1, 40, 0, Math.PI * (1.1 + e() * 0.7));
    (c.rotateX(-Math.PI / 2), c.rotateY(e() * 6.28));
    const h = c.attributes.position;
    for (let d = 0; d < h.count; d++) {
      const m = h.getX(d),
        b = h.getZ(d),
        g = Math.hypot(m, b),
        p = Math.atan2(b, m),
        x = (0.84 + 0.16 * Math.sin(p * 7 + l) + 0.06 * Math.sin(p * 17 + l * 2)) * a;
      h.setXYZ(d, m * x + o.x * g, r + g * g * 0.16 + Math.sin(p * 9 + l) * 0.03 * g, b * x + o.y * g);
    }
    const u = c.toNonIndexed(),
      f = u.clone();
    f.translate(0, -0.035, 0);
    {
      const d = f.attributes.position;
      for (let m = 0; m < d.count; m += 3) {
        const b = d.getX(m),
          g = d.getY(m),
          p = d.getZ(m);
        (d.setXYZ(m, d.getX(m + 1), d.getY(m + 1), d.getZ(m + 1)), d.setXYZ(m + 1, b, g, p));
      }
    }
    t.push(u, f);
  }
  t.push(Vu([new Vector3(0, -0.05, 0), new Vector3(0.03, 0.3, 0.02), new Vector3(-0.02, 0.6, 0), new Vector3(0, 0.85, 0.02)], 0.2, 0.09, 7));
  const n = mergeGeometries(
    t.map((s) => {
      for (const a of Object.keys(s.attributes)) a !== "position" && s.deleteAttribute(a);
      return s;
    }),
  );
  return (n.computeVertexNormals(), Hc(n, (s) => Math.hypot(s.x, s.z) / 0.95));
}
function Pv(i) {
  const e = K0(i),
    t = [];
  for (let a = 0; a < 7; a++) {
    const r = (a / 7) * 6.28 + e(),
      o = 0.25 + e() * 0.45,
      l = 0.45 + e() * 0.5,
      c = 0.11 + e() * 0.06,
      h = [new Vector3(Math.cos(r) * 0.1, 0, Math.sin(r) * 0.1)];
    for (let f = 1; f <= 4; f++) h.push(new Vector3(Math.cos(r) * (0.1 + o * f * 0.13), (l * f) / 4, Math.sin(r) * (0.1 + o * f * 0.13)));
    const u = Vu(h, c * 0.8, c * 1.25, 8);
    t.push(u);
  }
  const n = mergeVertices(mergeGeometries(t), 1e-4),
    s = n.attributes.position;
  for (let a = 0; a < s.count; a++) {
    const r = s.getX(a),
      o = s.getY(a),
      l = s.getZ(a),
      c = 1 + 0.12 * (Ph(r * 9 + i, o * 9, l * 9) - 0.5);
    s.setXYZ(a, r * c, o, l * c);
  }
  return (n.computeVertexNormals(), Hc(n, (a) => a.y / 0.9));
}
export function Iv() {
  return [ad(11, 1, 1), kv(3), Lv(7), Pv(5), ad(29, 1.5, 0.5)];
}
export function Dv() {
  const i = document.createElement("canvas");
  i.width = i.height = 512;
  const e = i.getContext("2d"),
    t = K0(77);
  e.lineCap = "round";
  const n = (a, r, o, l, c, h) => {
    let f = a,
      d = r,
      m = o;
    ((e.lineWidth = c), e.beginPath(), e.moveTo(f, d));
    for (let b = 0; b < 6; b++)
      if (((m += (t() - 0.5) * 0.22), (f += (Math.cos(m) * l) / 6), (d += (Math.sin(m) * l) / 6), e.lineTo(f, d), h > 0 && b > 0 && t() < 0.8)) {
        const g = t() < 0.5 ? -1 : 1;
        (e.stroke(), n(f, d, m + g * (0.35 + t() * 0.35), l * (0.62 + t() * 0.15), c * 0.66, h - 1), (e.lineWidth = c), e.beginPath(), e.moveTo(f, d));
      }
    e.stroke();
  };
  e.strokeStyle = "rgba(255,255,255,1)";
  for (let a = 0; a < 7; a++) n(256, 500, -Math.PI / 2 + (a - 3) * 0.24, 250 + t() * 110, 9, 4);
  const s = new CanvasTexture(i);
  return ((s.colorSpace = SRGBColorSpace), (s.anisotropy = 4), s);
}
export function zv() {
  const i = new PlaneGeometry(1.5, 1.5, 6, 6);
  i.translate(0, 0.75, 0);
  const e = i.attributes.position;
  for (let t = 0; t < e.count; t++) {
    const n = e.getX(t),
      s = e.getY(t);
    e.setZ(t, Math.sin(n * 2.2) * 0.12 * s + Math.sin(s * 3) * 0.04);
  }
  return (i.computeVertexNormals(), i);
}
export function Uv() {
  const i = K0(19),
    e = [];
  for (let n = 0; n < 9; n++) {
    const s = i() * 6.28,
      a = 0.55 + i() * 0.6,
      r = 0.035 + i() * 0.02,
      o = 0.1 + i() * 0.3,
      l = new PlaneGeometry(r, a, 1, 5);
    l.translate(0, a / 2, 0);
    const c = l.attributes.position;
    for (let h = 0; h < c.count; h++) {
      const u = c.getY(h) / a;
      (c.setX(h, c.getX(h) * (1 - u * 0.7)), c.setZ(h, o * u * u * a));
    }
    (l.rotateY(s), l.translate(Math.cos(s) * i() * 0.22, 0, Math.sin(s) * i() * 0.22), e.push(l));
  }
  const t = mergeGeometries(e);
  return (t.computeVertexNormals(), t);
}
