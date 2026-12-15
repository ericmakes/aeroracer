// Track geometry for the planet Orren. Pure math, no renderer imports, so the
// whole sim runs headless under node.
//
// One master course circles the island; shorter circuits follow part of the
// master then cut across the lagoon on an inner connector. Every circuit can be
// run in reverse.
export const SEA = 0;
const TAU = Math.PI * 2;
const D2R = Math.PI / 180;

const sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const wrapA = (a) => { a %= TAU; return a < 0 ? a + TAU : a; };
const wrapPi = (a) => { a = wrapA(a); return a > Math.PI ? a - TAU : a; };

// piecewise smooth keyframes over an angle in degrees (periodic)
function keyed(keys) {
  return (deg) => {
    deg = ((deg % 360) + 360) % 360;
    for (let i = 0; i < keys.length; i++) {
      const a = keys[i], b = keys[(i + 1) % keys.length];
      const a0 = a[0], b0 = i + 1 < keys.length ? b[0] : b[0] + 360;
      if (deg >= a0 && deg <= b0) return a[1] + (b[1] - a[1]) * sstep(a0, b0, deg);
    }
    const a = keys[keys.length - 1], b = keys[0];
    return a[1] + (b[1] - a[1]) * sstep(a[0] - 360, b[0], deg);
  };
}

// localised wiggle: a few tight corners at a chosen bearing
const chicane = (deg, at, amp, freq, sig) => {
  let x = deg - at; if (x > 180) x -= 360; if (x < -180) x += 360;
  return amp * Math.exp(-(x / sig) * (x / sig)) * Math.sin(freq * x * D2R);
};

// ---- master course ----------------------------------------------------------
function rMaster(deg) {
  const t = deg * D2R;
  return 760 + 120 * Math.sin(2 * t + 0.6) + 55 * Math.sin(3 * t - 1.1)
    + chicane(deg, 48, 26, 17, 13)     // canyon esses
    + chicane(deg, 92, 34, 12, 11)     // coast switchback
    + chicane(deg, 200, 30, 15, 16)    // trench slalom
    + chicane(deg, 318, 28, 16, 12);   // cliff esses
}
const yMaster = keyed([
  [0, 34], [30, 44], [62, 40], [84, 22], [104, 0.6], [146, 0.6], [163, -15],
  [190, -21], [214, -14], [232, -19], [250, 0.6], [272, 0.6], [292, 10], [330, 26],
]);
const wMaster = keyed([
  [0, 24], [45, 19], [80, 23], [110, 34], [146, 32], [165, 22], [205, 20], [235, 23],
  [255, 32], [290, 24], [330, 22],
]);

// ---- inner lagoon connector --------------------------------------------------
function rInner(deg) {
  const t = deg * D2R;
  return 330 + 30 * Math.sin(3 * t + 0.4) + chicane(deg, 20, 20, 13, 18) + chicane(deg, 250, 18, 14, 16);
}
const yInner = keyed([
  [0, 0.6], [40, 0.6], [70, 7], [110, 7], [150, 0.6], [215, 0.6], [240, -11], [285, -12], [312, 0.6],
]);
const wInner = keyed([[0, 30], [70, 22], [150, 30], [240, 20], [312, 28]]);

// weight of master (1) vs inner (0): master over [a,b] degrees, blended over `bl`
function masterWeight(a, b, bl) {
  return (deg) => {
    let x = ((deg - a) % 360 + 360) % 360;          // degrees past a
    const span = ((b - a) % 360 + 360) % 360;
    if (x <= span) return Math.min(sstep(0, bl, x + bl / 2), sstep(0, bl, span - x + bl / 2));
    const out = x - span, rem = 360 - span;
    return Math.max(1 - sstep(0, bl, out + bl / 2), 1 - sstep(0, bl, rem - out + bl / 2));
  };
}

export const CIRCUITS = {
  grand:  { id: 'grand',  name: 'Orren Grand Loop', blurb: 'The full island: canyon, lagoon, trench.', w: () => 1, start: 14, laps: 2 },
  canyon: { id: 'canyon', name: 'Canyon Dive',      blurb: 'Highland canyon, coast drop, lagoon cut.', w: masterWeight(-16, 172, 56), start: 14, laps: 3 },
  trench: { id: 'trench', name: 'Trench Run',       blurb: 'Long deepwater trench and the cliff esses.', w: masterWeight(136, 342, 56), start: 300, laps: 3 },
};
export const CIRCUIT_IDS = Object.keys(CIRCUITS);

function sampleCircuit(c, deg) {
  const w = c.w(deg);
  return {
    r: w * rMaster(deg) + (1 - w) * rInner(deg),
    y: w * yMaster(deg) + (1 - w) * yInner(deg),
    width: w * wMaster(deg) + (1 - w) * wInner(deg),
  };
}

export function zoneOf(y) { return y > 1.3 ? 'land' : y > -1.6 ? 'skim' : 'deep'; }

const cache = new Map();
/** Build (and cache) a sampled track. `reverse` runs the same road the other way. */
export function buildTrack(id, reverse = false) {
  const key = id + (reverse ? ':r' : '');
  if (cache.has(key)) return cache.get(key);
  const c = CIRCUITS[id];
  const DENSE = 7200;
  const px = [], pz = [], py = [], pw = [];
  for (let i = 0; i <= DENSE; i++) {
    const f = i / DENSE;
    const deg = c.start + (reverse ? -360 * f : 360 * f);
    const p = sampleCircuit(c, deg);
    px.push(p.r * Math.cos(deg * D2R)); pz.push(-p.r * Math.sin(deg * D2R)); py.push(p.y); pw.push(p.width);
  }
  const cum = [0];
  for (let i = 1; i <= DENSE; i++) cum.push(cum[i - 1] + Math.hypot(px[i] - px[i - 1], pz[i] - pz[i - 1]));
  const length = cum[DENSE];
  const n = Math.round(length / 3), ds = length / n;
  const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), W = new Float32Array(n);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const s = i * ds;
    while (cum[j + 1] < s) j++;
    const f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    X[i] = px[j] + (px[j + 1] - px[j]) * f; Z[i] = pz[j] + (pz[j + 1] - pz[j]) * f;
    Y[i] = py[j] + (py[j + 1] - py[j]) * f; W[i] = pw[j] + (pw[j + 1] - pw[j]) * f;
  }
  const TX = new Float32Array(n), TZ = new Float32Array(n), K = new Float32Array(n), SL = new Float32Array(n);
  const psi = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = (i + n - 1) % n, b = (i + 1) % n;
    const dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1;
    TX[i] = dx / l; TZ[i] = dz / l; psi[i] = Math.atan2(-TZ[i], TX[i]);
    SL[i] = (Y[b] - Y[a]) / (2 * ds);
  }
  const rawK = new Float32Array(n);
  for (let i = 0; i < n; i++) rawK[i] = wrapPi(psi[(i + 1) % n] - psi[(i + n - 1) % n]) / (2 * ds);
  for (let i = 0; i < n; i++) { let a = 0; for (let k = -2; k <= 2; k++) a += rawK[(i + k + n) % n]; K[i] = a / 5; }
  const zones = new Array(n);
  const DVE = new Float32Array(n);          // dive-lane width: extra room beyond the buoys that only amphibious hulls can use
  for (let i = 0; i < n; i++) zones[i] = zoneOf(Y[i]);

  { // distance from each sample to the nearest non-surface sample, both ways round; lanes taper in and out over 80 m
    const fw = new Int32Array(n), bw = new Int32Array(n); let c = 0;
    for (let i = 0; i < 2 * n; i++) { c = zones[i % n] === 'skim' ? c + 1 : 0; fw[i % n] = c; }
    c = 0; for (let i = 2 * n - 1; i >= 0; i--) { c = zones[i % n] === 'skim' ? c + 1 : 0; bw[i % n] = c; }
    for (let i = 0; i < n; i++) { const m = Math.min(fw[i], bw[i]) * ds; DVE[i] = Math.min(1, Math.max(0, (m - 14) / 80)) * 9; }
  }
  const track = {
    id, reverse, key, name: c.name + (reverse ? ' (Reverse)' : ''), blurb: c.blurb, defaultLaps: c.laps,
    n, ds, length, X, Y, Z, W, TX, TZ, K, SL, zones, pads: [], hazards: [],
    idx(s) { s %= length; if (s < 0) s += length; return s / ds; },
    lerp(arr, s) { const f = this.idx(s), i = Math.floor(f) % n, k = (i + 1) % n, t = f - Math.floor(f); return arr[i] + (arr[k] - arr[i]) * t; },
    kappa(s) { return this.lerp(K, s); },
    width(s) { return this.lerp(W, s); },
    elev(s) { return this.lerp(Y, s); },
    slope(s) { return this.lerp(SL, s); },
    zone(s) { return zones[Math.floor(this.idx(s)) % n]; },
    /** metres a Diver may go outside the buoy line here (0 away from open water) */
    dive(s) { return this.lerp(DVE, s); },
    /** world position for track coords (s along, d to the left) */
    pos(s, d, out = {}) {
      const f = this.idx(s), i = Math.floor(f) % n, k = (i + 1) % n, t = f - Math.floor(f);
      const tx = TX[i] + (TX[k] - TX[i]) * t, tz = TZ[i] + (TZ[k] - TZ[i]) * t;
      out.x = X[i] + (X[k] - X[i]) * t + tz * d;
      out.z = Z[i] + (Z[k] - Z[i]) * t - tx * d;
      out.y = Y[i] + (Y[k] - Y[i]) * t;
      out.tx = tx; out.tz = tz; out.slope = SL[i] + (SL[k] - SL[i]) * t;
      return out;
    },
    /** largest |kappa| in [s+a, s+b], with its sign */
    kappaAhead(s, a, b) {
      let best = 0;
      for (let q = a; q <= b; q += ds * 2) { const k = this.kappa(s + q); if (Math.abs(k) > Math.abs(best)) best = k; }
      return best;
    },
  };

  // boost pads and hazards, placed deterministically from the geometry
  let seed = id.length * 7919 + (reverse ? 13 : 0);
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const padEvery = length / Math.max(5, Math.round(length / 520));
  for (let s = padEvery * 0.5; s < length; s += padEvery) {
    let best = s, bk = 9;
    for (let q = -90; q <= 90; q += 15) { const k = Math.abs(track.kappaAhead(s + q, -20, 60)); if (k < bk) { bk = k; best = s + q; } }
    const half = track.width(best) / 2;
    track.pads.push({ s: (best + length) % length, d: (rnd() - 0.5) * half * 0.9, r: 4.2 });
  }
  for (let s = 180; s < length - 60; s += 150 + rnd() * 170) {
    const z = track.zone(s), half = track.width(s) / 2;
    if (track.pads.some(p => Math.abs(p.s - s) < 40)) continue;
    const d = (rnd() < 0.5 ? -1 : 1) * (0.25 + rnd() * 0.55) * half;
    if (z === 'deep') track.hazards.push({ s, d, r: 5.5, type: 'kelp' });
    else if (z === 'land' && rnd() < 0.6) track.hazards.push({ s, d: Math.sign(d) * Math.min(Math.abs(d), half - 7.5), r: 2.6, type: 'rock' });   // clear of the edge line
  }
  cache.set(key, track);
  return track;
}

/** every route on the island, for terrain carving and scenery */
export function allRoutes() {
  return CIRCUIT_IDS.map(id => buildTrack(id));
}
