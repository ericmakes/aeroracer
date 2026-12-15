export const at = 0;
const Eh = Math.PI * 2;
const D2R = Math.PI / 180;
const Vr = (i, e, t) => ((t = Math.min(1, Math.max(0, (t - i) / (e - i)))), t * t * (3 - 2 * t));
const qx = (i) => ((i %= Eh), i < 0 ? i + Eh : i);
const Xx = (i) => ((i = qx(i)), i > Math.PI ? i - Eh : i);
export function keyed(keys) {
  return (e) => {
    e = ((e % 360) + 360) % 360;
    for (let s = 0; s < keys.length; s++) {
      const a = keys[s],
        r = keys[(s + 1) % keys.length],
        o = a[0],
        l = s + 1 < keys.length ? r[0] : r[0] + 360;
      if (e >= o && e <= l) return a[1] + (r[1] - a[1]) * Vr(o, l, e);
    }
    const t = keys[keys.length - 1],
      n = keys[0];
    return t[1] + (n[1] - t[1]) * Vr(t[0] - 360, n[0], e);
  };
}
export const chicane = (deg, e, amp, freq, sig) => {
  let a = deg - e;
  return (a > 180 && (a -= 360), a < -180 && (a += 360), amp * Math.exp(-(a / sig) * (a / sig)) * Math.sin(freq * a * D2R));
};
export function rMaster(deg) {
  const e = deg * D2R;
  return (
    760 +
    120 * Math.sin(2 * e + 0.6) +
    55 * Math.sin(3 * e - 1.1) +
    chicane(deg, 48, 26, 17, 13) +
    chicane(deg, 92, 34, 12, 11) +
    chicane(deg, 200, 30, 15, 16) +
    chicane(deg, 318, 28, 16, 12)
  );
}
export const yMaster = keyed([
  [0, 34],
  [30, 44],
  [62, 40],
  [84, 22],
  [104, 0.6],
  [146, 0.6],
  [163, -15],
  [190, -21],
  [214, -14],
  [232, -19],
  [250, 0.6],
  [272, 0.6],
  [292, 10],
  [330, 26],
]);
export const wMaster = keyed([
  [0, 24],
  [45, 19],
  [80, 23],
  [110, 34],
  [146, 32],
  [165, 22],
  [205, 20],
  [235, 23],
  [255, 32],
  [290, 24],
  [330, 22],
]);
export function rInner(deg) {
  const e = deg * D2R;
  return 330 + 30 * Math.sin(3 * e + 0.4) + chicane(deg, 20, 20, 13, 18) + chicane(deg, 250, 18, 14, 16);
}
export const yInner = keyed([
  [0, 0.6],
  [40, 0.6],
  [70, 7],
  [110, 7],
  [150, 0.6],
  [215, 0.6],
  [240, -11],
  [285, -12],
  [312, 0.6],
]);
export const wInner = keyed([
  [0, 30],
  [70, 22],
  [150, 30],
  [240, 20],
  [312, 28],
]);
export function masterWeight(i, b, bl) {
  return (n) => {
    let s = (((n - i) % 360) + 360) % 360;
    const a = (((b - i) % 360) + 360) % 360;
    if (s <= a) return Math.min(Vr(0, bl, s + bl / 2), Vr(0, bl, a - s + bl / 2));
    const r = s - a,
      o = 360 - a;
    return Math.max(1 - Vr(0, bl, r + bl / 2), 1 - Vr(0, bl, o - r + bl / 2));
  };
}
function Qx(i) {
  const e = i * D2R;
  return 540 + 70 * Math.sin(2 * e - 0.4) + 38 * Math.sin(3 * e + 0.9) + chicane(i, 76, 24, 14, 13) + chicane(i, 232, 26, 13, 14);
}
const ev = keyed([
  [0, 9],
  [30, 10],
  [52, 0.6],
  [92, 0.6],
  [114, -15],
  [150, -18],
  [172, 0.6],
  [198, 0.6],
  [216, 7],
  [246, 8],
  [264, 0.6],
  [286, -17],
  [318, -14],
  [338, 0.6],
  [352, 6],
]);
const tv = keyed([
  [0, 26],
  [52, 32],
  [114, 22],
  [172, 32],
  [216, 24],
  [264, 30],
  [286, 22],
  [338, 28],
]);
export const lobes =
  (i, e, t, n, s, a = []) =>
  (r) => {
    const o = r * D2R;
    let l = i + e * Math.sin(2 * o + t) + n * Math.sin(3 * o + s);
    for (const c of a) l += chicane(r, c[0], c[1], c[2], c[3]);
    return l;
  };
const nv = (i, e, t = 22) => ({
  r: lobes(i, i * 0.07, 0.6, i * 0.04, 2.1),
  y: () => e,
  w: () => t,
});
export const beside = (off, e) => ({
  off,
  y: e,
});
export const BIOME_MAPS = {
  highland: {
    id: "highland",
    name: "Redwall Circuit",
    blurb: "Canyon only: rock walls on both sides, all the way round.",
    start: 10,
    laps: 3,
    group: "highland",
    course: {
      r: lobes(520, 56, 0.7, 18, -0.5, [
        [60, 10, 9, 18],
        [205, 24, 14, 13],
        [310, 9, 9, 18],
      ]),
      y: keyed([
        [0, 30],
        [40, 40],
        [85, 27],
        [130, 36],
        [180, 24],
        [225, 33],
        [270, 41],
        [320, 28],
      ]),
      w: keyed([
        [0, 26],
        [85, 23],
        [180, 27],
        [270, 24],
      ]),
    },
  },
  dunes: {
    id: "dunes",
    name: "Dune Sea",
    blurb: "Open desert only: no walls, wide lanes, long sweepers.",
    start: 20,
    laps: 3,
    group: "dunes",
    course: {
      r: lobes(520, 80, -0.2, 30, 1.1, [
        [95, 22, 12, 15],
        [250, 24, 13, 14],
      ]),
      y: keyed([
        [0, 8],
        [50, 12],
        [100, 5],
        [150, 10],
        [200, 4.5],
        [250, 13],
        [300, 6],
      ]),
      w: keyed([
        [0, 32],
        [100, 36],
        [200, 30],
        [300, 34],
      ]),
    },
  },
  lagoon: {
    id: "lagoon",
    name: "Lagoon Sprint",
    blurb: "Surface water only: buoyed lanes inside a ring of cliffs.",
    start: 0,
    laps: 3,
    group: "lagoon",
    course: {
      r: lobes(430, 56, 1.3, 30, 0.2, [
        [40, 20, 13, 15],
        [170, 22, 14, 14],
        [290, 20, 13, 15],
      ]),
      y: () => 0.6,
      w: keyed([
        [0, 32],
        [120, 28],
        [240, 34],
      ]),
    },
    scenery: [beside(92, 34), beside(-92, 30)],
  },
  abyss: {
    id: "abyss",
    name: "Abyss Run",
    blurb: "Underwater only: reef, kelp and the drop-off. Every hull dives.",
    start: 0,
    laps: 3,
    group: "abyss",
    submerge: true,
    course: {
      r: lobes(440, 60, -0.9, 32, 0.8, [
        [70, 22, 13, 14],
        [200, 24, 14, 14],
        [320, 20, 13, 15],
      ]),
      y: keyed([
        [0, -12],
        [45, -19],
        [100, -14],
        [150, -21],
        [205, -13],
        [260, -20],
        [310, -15],
      ]),
      w: keyed([
        [0, 24],
        [100, 21],
        [205, 25],
        [310, 22],
      ]),
    },
    scenery: [beside(84, 30), beside(-84, 26)],
  },
  shelf: {
    id: "shelf",
    name: "Shelf Run",
    blurb: "Ice shelf only: snow, pressure ridges, no water.",
    start: 8,
    laps: 3,
    biome: "ice",
    group: "shelf",
    course: {
      r: lobes(520, 70, -0.4, 36, 0.9, [
        [76, 24, 14, 13],
        [232, 26, 13, 14],
      ]),
      y: keyed([
        [0, 8],
        [60, 10],
        [120, 6],
        [180, 9],
        [240, 7],
        [300, 10],
      ]),
      w: keyed([
        [0, 28],
        [120, 24],
        [240, 30],
      ]),
    },
  },
  leads: {
    id: "leads",
    name: "Open Leads",
    blurb: "Surface water only, between the floes and bergs.",
    start: 0,
    laps: 3,
    biome: "ice",
    group: "leads",
    course: {
      r: lobes(450, 60, 0.5, 30, -1, [
        [50, 20, 13, 15],
        [190, 22, 14, 14],
        [300, 20, 13, 15],
      ]),
      y: () => 0.6,
      w: keyed([
        [0, 32],
        [120, 28],
        [240, 34],
      ]),
    },
    scenery: [beside(88, 8), beside(-88, 8)],
  },
  keels: {
    id: "keels",
    name: "Under the Keels",
    blurb: "Underwater only, beneath the bergs. Every hull dives.",
    start: 0,
    laps: 3,
    biome: "ice",
    group: "keels",
    submerge: true,
    course: {
      r: lobes(450, 58, -0.2, 30, 1.4, [
        [80, 22, 13, 14],
        [215, 24, 14, 14],
        [325, 20, 13, 15],
      ]),
      y: keyed([
        [0, -13],
        [50, -18],
        [105, -14],
        [160, -19],
        [215, -13],
        [270, -18],
        [320, -15],
      ]),
      w: keyed([
        [0, 24],
        [105, 21],
        [215, 25],
        [320, 22],
      ]),
    },
    scenery: [nv(690, 8)],
  },
};
export const CIRCUITS = {
  grand: {
    id: "grand",
    name: "Orren Grand Loop",
    blurb: "The full island: canyon, lagoon, trench.",
    w: () => 1,
    start: 14,
    laps: 2,
  },
  canyon: {
    id: "canyon",
    name: "Canyon Dive",
    blurb: "Highland canyon, coast drop, lagoon cut.",
    w: masterWeight(-16, 172, 56),
    start: 14,
    laps: 3,
  },
  trench: {
    id: "trench",
    name: "Trench Run",
    blurb: "Long deepwater trench and the cliff esses.",
    w: masterWeight(136, 342, 56),
    start: 300,
    laps: 3,
  },
  floe: {
    id: "floe",
    name: "Icefall Passage",
    blurb: "Pack ice: over the shelf, between the bergs and under their keels.",
    w: () => 1,
    start: 8,
    laps: 2,
    biome: "ice",
    course: {
      r: Qx,
      y: ev,
      w: tv,
    },
  },
};
Object.assign(CIRCUITS, BIOME_MAPS);
export const CIRCUIT_IDS = Object.keys(CIRCUITS);
const Yf = 1.3;
const Kf = 1.3;
function sv(i, e) {
  if (i.course)
    return {
      r: i.course.r(e) * Yf,
      y: i.course.y(e),
      width: i.course.w(e) * Kf,
    };
  const t = i.w(e);
  return {
    r: (t * rMaster(e) + (1 - t) * rInner(e)) * Yf,
    y: t * yMaster(e) + (1 - t) * yInner(e),
    width: (t * wMaster(e) + (1 - t) * wInner(e)) * Kf,
  };
}
function av(i) {
  return i > 1.3 ? "land" : i > -1.6 ? "skim" : "deep";
}
const G2 = /* @__PURE__ */ new Map();
export function buildTrack(i, reverse = false) {
  const key = i + (reverse ? ":r" : "");
  if (G2.has(key)) return G2.get(key);
  const n = CIRCUITS[i] || CIRCUITS_SCENERY[i],
    s = 7200,
    a = [],
    r = [],
    o = [],
    l = [];
  for (let L = 0; L <= s; L++) {
    const U = L / s,
      O = n.start + (reverse ? -360 * U : 360 * U),
      V = sv(n, O);
    (a.push(V.r * Math.cos(O * D2R)), r.push(-V.r * Math.sin(O * D2R)), o.push(V.y), l.push(V.width));
  }
  const c = [0];
  for (let L = 1; L <= s; L++) c.push(c[L - 1] + Math.hypot(a[L] - a[L - 1], r[L] - r[L - 1]));
  const h = c[s],
    u = Math.round(h / 3),
    f = h / u,
    d = new Float32Array(u),
    m = new Float32Array(u),
    b = new Float32Array(u),
    g = new Float32Array(u);
  let p = 0;
  for (let L = 0; L < u; L++) {
    const U = L * f;
    for (; c[p + 1] < U;) p++;
    const O = (U - c[p]) / (c[p + 1] - c[p] || 1);
    ((d[L] = a[p] + (a[p + 1] - a[p]) * O),
      (b[L] = r[p] + (r[p + 1] - r[p]) * O),
      (m[L] = o[p] + (o[p + 1] - o[p]) * O),
      (g[L] = l[p] + (l[p + 1] - l[p]) * O));
  }
  const x = new Float32Array(u),
    v = new Float32Array(u),
    M = new Float32Array(u),
    k = new Float32Array(u),
    P = new Float32Array(u);
  for (let L = 0; L < u; L++) {
    const U = (L + u - 1) % u,
      O = (L + 1) % u,
      V = d[O] - d[U],
      ae = b[O] - b[U],
      ue = Math.hypot(V, ae) || 1;
    ((x[L] = V / ue), (v[L] = ae / ue), (P[L] = Math.atan2(-v[L], x[L])), (k[L] = (m[O] - m[U]) / (2 * f)));
  }
  const w = new Float32Array(u);
  for (let L = 0; L < u; L++) w[L] = Xx(P[(L + 1) % u] - P[(L + u - 1) % u]) / (2 * f);
  for (let L = 0; L < u; L++) {
    let U = 0;
    for (let O = -2; O <= 2; O++) U += w[(L + O + u) % u];
    M[L] = U / 5;
  }
  const zones = new Array(u),
    S = new Float32Array(u);
  for (let L = 0; L < u; L++) zones[L] = av(m[L]);
  {
    const L = new Int32Array(u),
      U = new Int32Array(u);
    let O = 0;
    for (let V = 0; V < 2 * u; V++) ((O = zones[V % u] !== "land" ? O + 1 : 0), (L[V % u] = O));
    O = 0;
    for (let V = 2 * u - 1; V >= 0; V--) ((O = zones[V % u] !== "land" ? O + 1 : 0), (U[V % u] = O));
    for (let V = 0; V < u; V++) {
      const ae = Math.min(L[V], U[V]) * f,
        ue = Math.min(1, ae / 90);
      g[V] *= 1 + 0.34 * ue * ue * (3 - 2 * ue);
    }
  }
  {
    const L = new Int32Array(u),
      U = new Int32Array(u);
    let O = 0;
    for (let V = 0; V < 2 * u; V++) ((O = zones[V % u] === "skim" ? O + 1 : 0), (L[V % u] = O));
    O = 0;
    for (let V = 2 * u - 1; V >= 0; V--) ((O = zones[V % u] === "skim" ? O + 1 : 0), (U[V % u] = O));
    for (let V = 0; V < u; V++) {
      const ae = Math.min(L[V], U[V]) * f;
      S[V] = Math.min(1, Math.max(0, (ae - 14) / 80)) * 9;
    }
  }
  const y = {
    id: i,
    reverse,
    key,
    name: n.name + (reverse ? " (Reverse)" : ""),
    blurb: n.blurb,
    defaultLaps: n.laps,
    biome: n.biome || "island",
    group: n.group || n.biome || "island",
    submerge: !!n.submerge,
    n: u,
    ds: f,
    length: h,
    X: d,
    Y: m,
    Z: b,
    W: g,
    TX: x,
    TZ: v,
    K: M,
    SL: k,
    zones,
    pads: [],
    hazards: [],
    idx(L) {
      return ((L %= h), L < 0 && (L += h), L / f);
    },
    lerp(L, U) {
      const O = this.idx(U),
        V = Math.floor(O) % u,
        ae = (V + 1) % u,
        ue = O - Math.floor(O);
      return L[V] + (L[ae] - L[V]) * ue;
    },
    kappa(L) {
      return this.lerp(M, L);
    },
    width(L) {
      return this.lerp(g, L);
    },
    elev(L) {
      return this.lerp(m, L);
    },
    slope(L) {
      return this.lerp(k, L);
    },
    zone(L) {
      return zones[Math.floor(this.idx(L)) % u];
    },
    dive(L) {
      return this.lerp(S, L);
    },
    pos(L, U, O = {}) {
      const V = this.idx(L),
        ae = Math.floor(V) % u,
        ue = (ae + 1) % u,
        _e = V - Math.floor(V),
        Ee = x[ae] + (x[ue] - x[ae]) * _e,
        te = v[ae] + (v[ue] - v[ae]) * _e;
      return (
        (O.x = d[ae] + (d[ue] - d[ae]) * _e + te * U),
        (O.z = b[ae] + (b[ue] - b[ae]) * _e - Ee * U),
        (O.y = m[ae] + (m[ue] - m[ae]) * _e),
        (O.tx = Ee),
        (O.tz = te),
        (O.slope = k[ae] + (k[ue] - k[ae]) * _e),
        O
      );
    },
    kappaAhead(L, U, O) {
      let V = 0;
      for (let ae = U; ae <= O; ae += f * 2) {
        const ue = this.kappa(L + ae);
        Math.abs(ue) > Math.abs(V) && (V = ue);
      }
      return V;
    },
  };
  let _ = i.length * 7919 + (reverse ? 13 : 0);
  const C = () => ((_ = (_ * 1664525 + 1013904223) >>> 0), _ / 4294967296),
    E = h / Math.max(5, Math.round(h / 520));
  for (let L = E * 0.5; L < h; L += E) {
    let U = L,
      O = 9;
    for (let ae = -90; ae <= 90; ae += 15) {
      const ue = Math.abs(y.kappaAhead(L + ae, -20, 60));
      ue < O && ((O = ue), (U = L + ae));
    }
    const V = y.width(U) / 2;
    y.pads.push({
      s: (U + h) % h,
      d: (C() - 0.5) * V * 0.9,
      r: 4.2,
    });
  }
  for (let L = 180; L < h - 60; L += 150 + C() * 170) {
    const U = y.zone(L),
      O = y.width(L) / 2;
    if (y.pads.some((ae) => Math.abs(ae.s - L) < 40)) continue;
    const V = (C() < 0.5 ? -1 : 1) * (0.25 + C() * 0.55) * O;
    U === "deep"
      ? y.hazards.push({
          s: L,
          d: V,
          r: 5.5,
          type: "kelp",
        })
      : U === "land" &&
        C() < 0.33 &&
        y.hazards.push({
          s: L,
          d: Math.sign(V) * Math.min(Math.abs(V), O - 7.5),
          r: 2.6,
          type: "rock",
        });
  }
  y.vents = [];
  for (let L = 430; L < h - 200; L += 470) {
    if (
      y.zone(L) !== "land" ||
      y.zone(L + 70) !== "land" ||
      y.zone(L - 30) !== "land" ||
      y.pads.some((V) => Math.abs(V.s - L - 28) < 60) ||
      y.hazards.some((V) => Math.abs(V.s - L - 28) < 55)
    )
      continue;
    const U = y.width(L) / 2,
      O = Math.round(L / 470) % 2 ? 1 : -1;
    y.vents.push({
      s: L,
      len: 56,
      d: O * U * 0.5,
      half: U * 0.42,
    });
  }
  y.ramps = [];
  {
    let L = -1e9,
      U = 1;
    for (let O = 220; O < h - 260; O += 20) {
      if (O - L < 1250) continue;
      let V = true;
      for (let ue = -20; ue <= 110 && V; ue += 10)
        (y.zone(O + ue) === "deep" || Math.abs(y.kappa(O + ue)) > (ue <= 90 ? 22e-4 : 45e-4) || Math.abs(y.slope(O + ue)) > 0.09 || y.width(O + ue) < 24) &&
          (V = false);
      for (let ue = 110; ue <= 200 && V; ue += 10) (Math.abs(y.kappa(O + ue)) > 6e-3 || y.zone(O + ue) === "deep") && (V = false);
      if (!V || y.zone(O) !== y.zone(O + 60) || y.pads.some((ue) => Math.abs(ue.s - O) < 70)) continue;
      const ae = y.width(O) / 2;
      (y.ramps.push({
        s: O,
        d: U * ae * 0.15,
        half: 3.6,
        len: 7,
        water: y.zone(O) !== "land",
      }),
        (U = -U),
        (L = O));
    }
  }
  {
    const L = (U, O, V) =>
      y.ramps.some((ae) => {
        let ue = U - ae.s;
        return (ue > h / 2 && (ue -= h), ue < -h / 2 && (ue += h), ue > O && ue < V);
      });
    ((y.hazards = y.hazards.filter((U) => U.type !== "rock" || !L(U.s, -90, 215))), (y.vents = y.vents.filter((U) => !L(U.s, -110, 130))));
  }
  let I = 1;
  for (let L = 150; L < h - 60; L += 560)
    y.zone(L) !== "deep" ||
      y.zone(L - 45) !== "deep" ||
      y.zone(L + 45) !== "deep" ||
      (y.pads.push({
        s: L,
        d: ((I * y.width(L)) / 2) * 0.42,
        r: 4.2,
        top: true,
      }),
      (I = -I));
  ((y.buoys = []), (y.buoyCell = /* @__PURE__ */ new Map()));
  for (let L = 0; L < h; L += 7) {
    const U = y.zone(L);
    if (!((U !== "skim" && U !== "deep") || Math.floor(L / 7) % 2 !== 0))
      for (const O of [1, -1]) {
        const V = y.buoys.length;
        y.buoys.push({
          s: L,
          d: O * (y.width(L) / 2 - 0.5),
        });
        const ae = Math.floor(L / 14);
        (y.buoyCell.has(ae) || y.buoyCell.set(ae, []), y.buoyCell.get(ae).push(V));
      }
  }
  return (G2.set(key, y), y);
}
export function allRoutes(group = "island") {
  const e = [];
  for (const t of CIRCUIT_IDS) {
    const n = CIRCUITS[t];
    (n.group || n.biome || "island") === group &&
      (e.push(buildTrack(t)),
      (n.scenery || []).forEach((s, a) => {
        const r = t + "~" + a;
        (CIRCUITS_SCENERY[r] ||
          (CIRCUITS_SCENERY[r] = {
            id: r,
            name: r,
            blurb: "",
            start: 0,
            laps: 1,
            biome: n.biome,
            group,
            course:
              s.off !== void 0
                ? {
                    r: (o) => n.course.r(o) + s.off,
                    y: () => s.y,
                    w: () => 16,
                  }
                : s,
          }),
          e.push(buildTrack(r)));
      }));
  }
  return e;
}
export const CIRCUITS_SCENERY = {};
