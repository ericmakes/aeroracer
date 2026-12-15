import { CLASSES, VEHICLES, Ci } from "./sim/vehicles.js";

const fp = "aeroracer_scans_v1";
export const Ad = 8;
const zi = 128;
const wt = 512;
const dp = 256;
const pp = {
  bike: "kestrel",
  skimmer: "petrel",
  cruiser: "meridian",
  twinjet: "sunder",
  amphib: "pike",
};
const oa = (i, e) => {
  const t = document.createElement("canvas");
  return ((t.width = i), (t.height = e), t);
};
const Qi = (i) =>
  i.getContext("2d", {
    willReadFrequently: true,
  });
function Ed(i, e, t) {
  const n = e.length,
    s = [],
    a = new Uint8Array(n);
  for (let o = 0; o < t; o++) {
    const l = e[Math.floor(((o + 0.5) * n) / t)] * 3;
    s.push([i[l], i[l + 1], i[l + 2]]);
  }
  for (let o = 0; o < 8; o++) {
    const l = s.map(() => [0, 0, 0, 0]);
    for (let c = 0; c < n; c++) {
      const h = e[c] * 3;
      let u = 0,
        f = 1e12;
      for (let m = 0; m < t; m++) {
        const b = (i[h] - s[m][0]) ** 2 + (i[h + 1] - s[m][1]) ** 2 + (i[h + 2] - s[m][2]) ** 2;
        b < f && ((f = b), (u = m));
      }
      a[c] = u;
      const d = l[u];
      ((d[0] += i[h]), (d[1] += i[h + 1]), (d[2] += i[h + 2]), d[3]++);
    }
    for (let c = 0; c < t; c++) l[c][3] && (s[c] = [l[c][0] / l[c][3], l[c][1] / l[c][3], l[c][2] / l[c][3]]);
  }
  const r = s.map(() => [0, 0]);
  for (let o = 0; o < n; o++) {
    const l = e[o] * 3,
      c = s[a[o]];
    ((r[a[o]][0] += Math.sqrt((i[l] - c[0]) ** 2 + (i[l + 1] - c[1]) ** 2 + (i[l + 2] - c[2]) ** 2)), r[a[o]][1]++);
  }
  return s
    .map((o, l) => ({
      c: o,
      s: r[l][1] ? r[l][0] / r[l][1] : 0,
      n: r[l][1],
    }))
    .filter((o) => o.n > n * 0.02);
}
function Rd(i, e, t, n = 1) {
  let s = 1e12;
  for (const a of t) {
    let r = i[e] - a.c[0];
    r < 0 && (r *= n);
    const o = Math.sqrt(r * r + (i[e + 1] - a.c[1]) ** 2 + (i[e + 2] - a.c[2]) ** 2) / (a.s + 7);
    o < s && (s = o);
  }
  return s;
}
function Gh(i, e, t) {
  const n = new Int32Array(e * t),
    s = [];
  let a = 0,
    r = 0,
    o = 0;
  for (let c = 0; c < e * t; c++) {
    if (!i[c] || n[c]) continue;
    o++;
    let h = 0,
      u = 0,
      f = 0;
    for (s.push(c), n[c] = o; s.length;) {
      const g = s.pop(),
        p = g % e,
        x = (g - p) / e;
      (h++,
        (u += p),
        (f += x),
        p > 0 && i[g - 1] && !n[g - 1] && ((n[g - 1] = o), s.push(g - 1)),
        p < e - 1 && i[g + 1] && !n[g + 1] && ((n[g + 1] = o), s.push(g + 1)),
        x > 0 && i[g - e] && !n[g - e] && ((n[g - e] = o), s.push(g - e)),
        x < t - 1 && i[g + e] && !n[g + e] && ((n[g + e] = o), s.push(g + e)));
    }
    const d = u / h / e - 0.5,
      m = f / h / t - 0.5,
      b = h * (1.15 - Math.min(1, Math.hypot(d, m) * 1.6));
    b > r && ((r = b), (a = o));
  }
  if (!a) return null;
  const l = new Uint8Array(e * t);
  for (let c = 0; c < e * t; c++) l[c] = n[c] === a ? 1 : 0;
  return l;
}
function J_(i, e, t, n, s, a) {
  let r = 0;
  for (let h = 0; h < e * t; h++) r += i[h];
  const o = new Int32Array(e * t),
    l = [];
  let c = 0;
  for (let h = 0; h < e * t; h++) {
    if (i[h] || o[h]) continue;
    c++;
    const u = [];
    let f = false;
    for (l.push(h), o[h] = c; l.length;) {
      const m = l.pop(),
        b = m % e,
        g = (m - b) / e;
      (u.push(m),
        (b === 0 || g === 0 || b === e - 1 || g === t - 1) && (f = true),
        b > 0 && !i[m - 1] && !o[m - 1] && ((o[m - 1] = c), l.push(m - 1)),
        b < e - 1 && !i[m + 1] && !o[m + 1] && ((o[m + 1] = c), l.push(m + 1)),
        g > 0 && !i[m - e] && !o[m - e] && ((o[m - e] = c), l.push(m - e)),
        g < t - 1 && !i[m + e] && !o[m + e] && ((o[m + e] = c), l.push(m + e)));
    }
    if (f) continue;
    let d = 0;
    if (s) for (const m of u) d += s[m];
    if (((d = s ? d / u.length : 0), u.length < r * n || d > a)) for (const m of u) i[m] = 1;
  }
}
function xo(i, e, t, n) {
  const s = new Float32Array(e * t),
    a = new Float32Array(e * t);
  for (let r = 0; r < t; r++)
    for (let o = 0; o < e; o++) {
      let l = 0,
        c = 0;
      for (let h = -n; h <= n; h++) {
        const u = o + h;
        u >= 0 && u < e && ((l += i[r * e + u]), c++);
      }
      s[r * e + o] = l / c;
    }
  for (let r = 0; r < t; r++)
    for (let o = 0; o < e; o++) {
      let l = 0,
        c = 0;
      for (let h = -n; h <= n; h++) {
        const u = r + h;
        u >= 0 && u < t && ((l += s[u * e + o]), c++);
      }
      a[r * e + o] = l / c;
    }
  return a;
}
export function segment(src) {
  const e = src.naturalWidth || src.width,
    t = src.naturalHeight || src.height,
    n = 224 / Math.max(e, t),
    s = Math.max(8, Math.round(e * n)),
    a = Math.max(8, Math.round(t * n)),
    r = oa(s, a),
    o = Qi(r);
  o.drawImage(src, 0, 0, s, a);
  const l = o.getImageData(0, 0, s, a).data,
    c = new Float32Array(s * a * 3);
  for (let E = 0; E < s * a; E++) {
    const I = l[E * 4],
      L = l[E * 4 + 1],
      U = l[E * 4 + 2],
      O = 0.299 * I + 0.587 * L + 0.114 * U;
    ((c[E * 3] = 0.5 * O), (c[E * 3 + 1] = (70 * (U - L)) / (O + 24)), (c[E * 3 + 2] = (70 * (I - L)) / (O + 24)));
  }
  const h = Math.max(3, Math.round(0.07 * Math.min(s, a))),
    u = [];
  for (let E = 0; E < a; E++) for (let I = 0; I < s; I++) (I < h || E < h || I >= s - h || E >= a - h) && u.push(E * s + I);
  const f = Ed(c, u, 3);
  let d = new Float32Array(s * a);
  for (let E = 0; E < s * a; E++) d[E] = Rd(c, E * 3, f, 0.45);
  d = xo(d, s, a, 1);
  const m = Float32Array.from(d).sort(),
    b = m[Math.floor(m.length * 0.995)] || 1,
    g = new Float32Array(64);
  for (let E = 0; E < s * a; E++) g[Math.min(63, Math.floor((d[E] / b) * 64))]++;
  let p = 0;
  for (let E = 0; E < 64; E++) p += E * g[E];
  let x = 0,
    v = 0,
    M = -1,
    k = 32;
  for (let E = 0; E < 64; E++) {
    if (((x += g[E]), !x)) continue;
    const I = s * a - x;
    if (!I) break;
    v += E * g[E];
    const L = v / x,
      U = (p - v) / I,
      O = x * I * (L - U) ** 2;
    O > M && ((M = O), (k = E));
  }
  const P = ((k + 0.5) / 64) * b,
    w = new Uint8Array(s * a);
  for (let E = 0; E < s * a; E++) w[E] = d[E] > P ? 1 : 0;
  let T = Gh(w, s, a),
    S = 0;
  if (T) for (let E = 0; E < s * a; E++) S += T[E];
  if (!T || S < s * a * 0.01) {
    T = new Uint8Array(s * a);
    for (let E = 0; E < a; E++) for (let I = 0; I < s; I++) T[E * s + I] = ((I / s - 0.5) / 0.3) ** 2 + ((E / a - 0.5) / 0.3) ** 2 < 1 ? 1 : 0;
  }
  const y = [];
  for (let E = 0; E < s * a; E++) T[E] && y.push(E);
  const _ = Ed(c, y, 4);
  let score = new Float32Array(s * a);
  for (let E = 0; E < s * a; E++) {
    const I = d[E],
      L = Rd(c, E * 3, _);
    score[E] = I / (I + L + 1e-6);
  }
  return (
    (score = xo(score, s, a, 1)),
    {
      src,
      sw: e,
      sh: t,
      W: s,
      H: a,
      score,
    }
  );
}
function Q_(i, e) {
  return i < 0.34
    ? ["bike", "long and narrow"]
    : e < 0.55
      ? ["skimmer", "open, spindly outline"]
      : i >= 0.72
        ? ["amphib", "stout, nearly as wide as long"]
        : e >= 0.82
          ? ["twinjet", "a solid slab"]
          : ["cruiser", "middling proportions"];
}
export function shape(i, { tight = 0.5, turn = 0, flip = false } = {}) {
  const { W: s, H: a, score, src, sw: l, sh: c } = i,
    h = 0.28 + 0.44 * tight,
    u = new Uint8Array(s * a);
  for (let q = 0; q < s * a; q++) u[q] = score[q] > h ? 1 : 0;
  const f = Gh(u, s, a);
  if (!f) return null;
  J_(f, s, a, 0.015, score, h * 0.45);
  let d = xo(Float32Array.from(f), s, a, 2);
  for (let q = 0; q < s * a; q++) f[q] = d[q] > 0.5 ? 1 : 0;
  const m = Gh(f, s, a);
  if (!m) return null;
  d = xo(Float32Array.from(m), s, a, 1);
  let b = 0,
    g = 0,
    p = 0;
  for (let q = 0; q < a; q++) for (let D = 0; D < s; D++) m[q * s + D] && (b++, (g += D), (p += q));
  if (b < 40) return null;
  ((g /= b), (p /= b));
  let x = 0,
    v = 0,
    M = 0;
  for (let q = 0; q < a; q++) for (let D = 0; D < s; D++) m[q * s + D] && ((x += (D - g) ** 2), (v += (q - p) ** 2), (M += (D - g) * (q - p)));
  const k = 0.5 * Math.atan2(2 * M, x - v) + (turn * Math.PI) / 2;
  let P = Math.cos(k),
    w = Math.sin(k);
  const T = () => {
    const q = w,
      D = -P;
    let ce = 1e9,
      he = -1e9,
      Z = 1e9,
      B = -1e9,
      G = 0,
      bot = 0;
    const R = [];
    for (let A = 0; A < a; A++)
      for (let X = 0; X < s; X++)
        if (m[A * s + X]) {
          const ie = (X - g) * q + (A - p) * D,
            Q = (X - g) * P + (A - p) * w;
          (ie < ce && (ce = ie), ie > he && (he = ie), Q < Z && (Z = Q), Q > B && (B = Q), R.push(Q));
        }
    for (const A of R) {
      const X = (A - Z) / (B - Z || 1);
      X < 0.33 ? G++ : X > 0.67 && bot++;
    }
    return {
      ux: q,
      uy: D,
      u0: ce,
      u1: he,
      v0: Z,
      v1: B,
      top: G,
      bot,
    };
  };
  let S = T();
  S.top > S.bot != !!flip && ((P = -P), (w = -w), (S = T()));
  const y = 0.035,
    _ = (S.u1 - S.u0) * (1 + 2 * y),
    C = (S.v1 - S.v0) * (1 + 2 * y),
    E = S.u0 - (S.u1 - S.u0) * y,
    I = S.v0 - (S.v1 - S.v0) * y,
    L = (q, D, ce, he, Z = true) => {
      const B = oa(q, q),
        G = Qi(B);
      ((G.fillStyle = "#000"), G.fillRect(0, 0, q, q), (G.imageSmoothingEnabled = Z), (G.imageSmoothingQuality = "high"));
      const z = (S.ux * q) / _,
        R = (S.uy * q) / _,
        A = (P * q) / C,
        X = (w * q) / C;
      return (G.setTransform(z, A, R, X, -(g * z + p * R) - (E * q) / _, -(g * A + p * X) - (I * q) / C), G.scale(ce, he), G.drawImage(D, 0, 0), B);
    },
    rgb = L(wt, src, s / l, a / c),
    O = oa(s, a),
    V = Qi(O),
    ae = V.createImageData(s, a);
  for (let q = 0; q < s * a; q++) {
    const D = Math.round(d[q] * 255);
    ((ae.data[q * 4] = ae.data[q * 4 + 1] = ae.data[q * 4 + 2] = D), (ae.data[q * 4 + 3] = 255));
  }
  V.putImageData(ae, 0, 0);
  const mask = L(dp, O, 1, 1),
    _e = Qi(rgb).getImageData(0, 0, wt, wt).data,
    Ee = Qi(L(wt, O, 1, 1)).getImageData(0, 0, wt, wt).data;
  let te = 0,
    F = 0,
    J = 0,
    $ = 0,
    W = 0;
  for (let q = 0; q < wt * wt; q += 3) Ee[q * 4] > 128 && ((te += _e[q * 4]), (F += _e[q * 4 + 1]), (J += _e[q * 4 + 2]), $++);
  for (let q = 0; q < wt * wt; q++) Ee[q * 4] > 128 && W++;
  const color = $ ? (Math.round(te / $) << 16) | (Math.round(F / $) << 8) | Math.round(J / $) : 8952234,
    aspect = _ / C,
    fill = (W / (wt * wt)) * (1 + 2 * y) ** 2,
    [cls, why] = Q_(Math.min(aspect, 1 / aspect), fill);
  return {
    rgb,
    mask,
    aspect,
    fill,
    color,
    cls,
    why,
  };
}
function eS(i, e) {
  const photo = oa(wt, wt),
    n = Qi(photo);
  n.drawImage(i, 0, 0, wt, wt);
  const s = n.getImageData(0, 0, wt, wt),
    a = s.data,
    r = oa(wt, wt),
    o = Qi(r);
  ((o.imageSmoothingQuality = "high"), o.drawImage(e, 0, 0, wt, wt));
  const l = o.getImageData(0, 0, wt, wt).data,
    c = new Uint8Array(wt * wt);
  for (let M = 0; M < wt * wt; M++) c[M] = l[M * 4] > 150 ? 1 : 0;
  for (let M = 0; M < 10; M++) {
    const k = [];
    for (let P = 1; P < wt - 1; P++)
      for (let w = 1; w < wt - 1; w++) {
        const T = P * wt + w;
        if (c[T]) continue;
        let S = 0,
          y = 0,
          _ = 0,
          C = 0;
        for (const E of [T - 1, T + 1, T - wt, T + wt]) c[E] && ((S += a[E * 4]), (y += a[E * 4 + 1]), (_ += a[E * 4 + 2]), C++);
        C && k.push(T, S / C, y / C, _ / C);
      }
    for (let P = 0; P < k.length; P += 4) {
      const w = k[P];
      ((a[w * 4] = k[P + 1]), (a[w * 4 + 1] = k[P + 2]), (a[w * 4 + 2] = k[P + 3]), (c[w] = 1));
    }
  }
  for (let M = 0; M < wt * wt; M++) {
    const k = a[M * 4],
      P = a[M * 4 + 1],
      w = a[M * 4 + 2],
      T = 0.299 * k + 0.587 * P + 0.114 * w;
    for (let S = 0; S < 3; S++) {
      let y = a[M * 4 + S];
      ((y = T + (y - T) * 1.18), (y = (y - 128) * 1.1 + 132), (a[M * 4 + S] = y < 0 ? 0 : y > 255 ? 255 : y));
    }
    a[M * 4 + 3] = 255;
  }
  n.putImageData(s, 0, 0);
  const bump = oa(256, 256),
    u = Qi(bump);
  u.drawImage(photo, 0, 0, 256, 256);
  const f = u.getImageData(0, 0, 256, 256),
    d = new Float32Array(256 * 256);
  for (let M = 0; M < 256 * 256; M++) d[M] = 0.299 * f.data[M * 4] + 0.587 * f.data[M * 4 + 1] + 0.114 * f.data[M * 4 + 2];
  const m = xo(d, 256, 256, 1),
    b = xo(d, 256, 256, 9);
  for (let M = 0; M < 256 * 256; M++) {
    const k = Math.max(0, Math.min(255, 128 + (m[M] - b[M]) * 1.6));
    ((f.data[M * 4] = f.data[M * 4 + 1] = f.data[M * 4 + 2] = k), (f.data[M * 4 + 3] = 255));
  }
  u.putImageData(f, 0, 0);
  for (let M = 0; M < wt * wt; M++) a[M * 4 + 3] = l[M * 4];
  n.putImageData(s, 0, 0);
  const g = oa(zi, zi),
    p = Qi(g);
  ((p.imageSmoothingQuality = "high"), p.drawImage(e, 0, 0, zi, zi));
  const x = p.getImageData(0, 0, zi, zi).data,
    mask = new Float32Array(zi * zi);
  for (let M = 0; M < zi * zi; M++) mask[M] = x[M * 4] / 255;
  return {
    photo,
    bump,
    mask,
    N: zi,
  };
}
function tS(i, e) {
  const t = Ci(pp[i]).size,
    n = t.w * t.len,
    s = Math.max(0.28, Math.min(1.2, e));
  let a = Math.sqrt(n / s),
    r = s * a;
  const o = Math.min(1, 5.6 / r, 8.8 / a);
  return {
    w: +(r * o).toFixed(2),
    len: +(a * o).toFixed(2),
  };
}
export function register(i) {
  const e = Ci(pp[i.cls] || "meridian"),
    t = eS(i.rgb, i.mask),
    n = {
      id: i.id,
      custom: true,
      secret: true,
      cls: e.cls,
      name: i.name,
      color: i.color,
      trim: 2237998,
      m: {
        ...e.m,
      },
      body: e.body,
      size: tS(e.cls, i.aspect),
      scan: {
        ...t,
        aspect: i.aspect,
        rev: (i.rev = (i.rev || 0) + 1),
      },
    },
    s = VEHICLES.findIndex((a) => a.id === i.id);
  return (s >= 0 ? (VEHICLES[s] = n) : VEHICLES.push(n), n);
}
export function bp(i) {
  const e = VEHICLES.findIndex((t) => t.id === i && t.custom);
  e >= 0 && VEHICLES.splice(e, 1);
}
const Is = [];
export const scans = () => Is;
function xp() {
  try {
    return (
      localStorage.setItem(
        fp,
        JSON.stringify(
          Is.map((i) => ({
            id: i.id,
            name: i.name,
            cls: i.cls,
            aspect: i.aspect,
            color: i.color,
            rgb: i.rgb.toDataURL("image/jpeg", 0.86),
            mask: i.mask.toDataURL("image/png"),
          })),
        ),
      ),
      true
    );
  } catch {
    return false;
  }
}
const Cd = (i, e) =>
  new Promise((t, n) => {
    const s = new Image();
    ((s.onload = () => {
      const a = oa(e, e);
      (Qi(a).drawImage(s, 0, 0, e, e), t(a));
    }),
      (s.onerror = n),
      (s.src = i));
  });
export async function nS() {
  let i = [];
  try {
    i = JSON.parse(localStorage.getItem(fp) || "[]");
  } catch {
    i = [];
  }
  for (const e of i)
    try {
      if (!CLASSES[e.cls]) continue;
      const t = {
        ...e,
        rgb: await Cd(e.rgb, wt),
        mask: await Cd(e.mask, dp),
      };
      (Is.push(t), register(t));
    } catch {}
}
export function keep(i) {
  const e = Is.findIndex((t) => t.id === i.id);
  return (e >= 0 ? (Is[e] = i) : Is.push(i), register(i), xp());
}
export function iS(i) {
  const e = Is.findIndex((t) => t.id === i);
  (e >= 0 && Is.splice(e, 1), bp(i), xp());
}
export const sS = () => {
  let i = 1;
  for (; Is.some((e) => e.id === "scan" + i);) i++;
  return "scan" + i;
};
