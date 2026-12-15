import { ks, Ls } from "./render/reef.js";
import bubbles from "./assets/bubbles.mp3?url";
import creature1 from "./assets/creature1.mp3?url";
import creature2 from "./assets/creature2.mp3?url";
import drop1 from "./assets/drop1.mp3?url";
import drop2 from "./assets/drop2.mp3?url";
import glass from "./assets/glass.mp3?url";
import hit1 from "./assets/hit1.mp3?url";
import hit2 from "./assets/hit2.mp3?url";
import hit3 from "./assets/hit3.mp3?url";
import hit4 from "./assets/hit4.mp3?url";
import hit5 from "./assets/hit5.mp3?url";
import hurt from "./assets/hurt.mp3?url";
import hydraulic from "./assets/hydraulic.mp3?url";
import impact1 from "./assets/impact1.mp3?url";
import impact2 from "./assets/impact2.mp3?url";
import laser from "./assets/laser.mp3?url";
import magic from "./assets/magic.mp3?url";
import rain from "./assets/rain.mp3?url";
import scrape1 from "./assets/scrape1.mp3?url";
import scrape2 from "./assets/scrape2.mp3?url";
import sea from "./assets/sea.mp3?url";
import swoosh1 from "./assets/swoosh1.mp3?url";
import swoosh2 from "./assets/swoosh2.mp3?url";
import thud1 from "./assets/thud1.mp3?url";
import thud2 from "./assets/thud2.mp3?url";
import KS from "./assets/under.mp3?url";
import whoosh1 from "./assets/whoosh1.mp3?url";
import whoosh2 from "./assets/whoosh2.mp3?url";
import whoosh3 from "./assets/whoosh3.mp3?url";
import eng_small from "./assets/eng_small.wav?url";
import eng_med from "./assets/eng_med.wav?url";
import eng_large from "./assets/eng_large.wav?url";
import eng_heavy from "./assets/eng_heavy.wav?url";
import rocket from "./assets/rocket.wav?url";
import warp from "./assets/warp.mp3?url";
import jingle_win from "./assets/jingle_win.mp3?url";
import jingle_lose from "./assets/jingle_lose.mp3?url";
import ui_move from "./assets/ui_move.mp3?url";
import ui_select from "./assets/ui_select.mp3?url";
import ui_back from "./assets/ui_back.mp3?url";
import ui_deny from "./assets/ui_deny.mp3?url";
import uT from "./assets/race1.mp3?url";
import fT from "./assets/race2.mp3?url";
import dT from "./assets/menu.mp3?url";

const pT = {
  race: [uT, fT],
  menu: [dT],
};
const mT = {
  eng_small,
  eng_med,
  eng_large,
  eng_heavy,
  rocket,
  warp,
  jingle_win,
  jingle_lose,
  ui_move,
  ui_select,
  ui_back,
  ui_deny,
  bubbles,
  creature1,
  creature2,
  drop1,
  drop2,
  glass,
  hit1,
  hit2,
  hit3,
  hit4,
  hit5,
  hurt,
  hydraulic,
  impact1,
  impact2,
  laser,
  magic,
  rain,
  scrape1,
  scrape2,
  sea,
  swoosh1,
  swoosh2,
  thud1,
  thud2,
  under: KS,
  whoosh1,
  whoosh2,
  whoosh3,
};
const gT = /* @__PURE__ */ new Set(["rain", "sea", "under", "bubbles"]);
const jn = {};
function bT(i) {
  const e = i.sampleRate,
    t = Math.floor(0.06 * e),
    n = Math.floor(0.5 * e),
    s = i.length - 2 * t - n;
  if (s < n * 2) return i;
  const a = ve.createBuffer(1, s, e),
    r = i.getChannelData(0),
    o = a.getChannelData(0);
  for (let l = 0; l < s; l++) {
    o[l] = r[t + n + l];
    const c = l - (s - n);
    if (c >= 0) {
      const h = c / n;
      o[l] = o[l] * Math.cos((h * Math.PI) / 2) + r[t + c] * Math.sin((h * Math.PI) / 2);
    }
  }
  return a;
}
function xT() {
  for (const [i, e] of Object.entries(mT))
    ks([e])
      .then(() => {
        try {
          const t = Ls(e);
          ve.decodeAudioData(
            t.buffer.slice(t.byteOffset, t.byteOffset + t.byteLength),
            (n) => {
              jn[i] = gT.has(i) ? bT(n) : n;
            },
            () => {},
          );
        } catch {}
      })
      .catch(() => {});
}
export const bankSize = () => Object.keys(jn).length;
export const audio = () => ({
  ctx: ve ? ve.state : null,
  bank: Object.keys(jn).length,
  engines: I0.map((i) => (i.rec ? "recorded" : "synth") + ":" + i.cls),
  music: ct
    ? {
        kind: ct.kind,
        recorded: !!ct.rec,
        t: ct.el ? +ct.el.currentTime.toFixed(1) : null,
        paused: ct.el ? ct.el.paused : null,
        err: ct.el && ct.el.error ? ct.el.error.code : null,
      }
    : null,
});
const Ln = (i, e) => i + (1 + Math.floor(Math.random() * e));
function lt(i, e = 0.5, t = 1, n = 0, s = 0, a = 0) {
  const r = jn[i];
  if (!ve || !r) return false;
  const o = ve.createBufferSource(),
    l = ve.createGain();
  if (((o.buffer = r), (o.playbackRate.value = t), (l.gain.value = e), a)) {
    const c = ve.createBiquadFilter();
    ((c.type = "lowpass"), (c.frequency.value = a), o.connect(c), c.connect(l));
  } else o.connect(l);
  return (Ds(l, n), o.start(ve.currentTime + s), true);
}
function jh(i, e = 0) {
  const t = ve.createBufferSource(),
    n = ve.createGain(),
    s = ve.createBiquadFilter();
  return (
    (t.buffer = jn[i]),
    (t.loop = true),
    (s.type = "lowpass"),
    (s.frequency.value = e || 16e3),
    (n.gain.value = 0),
    t.connect(s),
    s.connect(n),
    n.connect(Os),
    t.start(),
    {
      n: t,
      g: n,
      lp: s,
      real: true,
    }
  );
}
let ve = null;
let ys = null;
let Os = null;
let Ba = null;
let sa = 0;
let da = null;
let Wr = null;
let ii = null;
let il = null;
let sl = null;
const I0 = [];
let Sp = 0.7;
export function initAudio() {
  if (ve) {
    ve.state === "suspended" && ve.resume();
    return;
  }
  const i = window.AudioContext || window.webkitAudioContext;
  if (!i) return;
  ((ve = new i()), (ys = ve.createGain()), (ys.gain.value = Sp));
  const e = ve.createDynamicsCompressor();
  (ys.connect(e),
    e.connect(ve.destination),
    (Os = ve.createGain()),
    (Ba = ve.createBiquadFilter()),
    (Ba.type = "lowpass"),
    (Ba.frequency.value = 2e4),
    Os.connect(Ba),
    Ba.connect(ys),
    (da = ve.createBuffer(1, ve.sampleRate * 2, ve.sampleRate)));
  const t = da.getChannelData(0);
  for (let n = 0; n < t.length; n++) t[n] = Math.random() * 2 - 1;
  try {
    const n = Math.floor(ve.sampleRate * 1.8),
      s = ve.createBuffer(2, n, ve.sampleRate);
    for (let r = 0; r < 2; r++) {
      const o = s.getChannelData(r);
      for (let l = 0; l < n; l++) o[l] = (Math.random() * 2 - 1) * Math.pow(1 - l / n, 2.6);
    }
    const a = ve.createConvolver();
    ((a.buffer = s), (Wr = ve.createGain()), (Wr.gain.value = 0.32), Wr.connect(a), a.connect(ys));
  } catch {
    Wr = null;
  }
  xT();
}
export function duck(i, e) {
  if (!ve || !Os) return;
  const t = ve.currentTime,
    n = Os.gain;
  (n.cancelScheduledValues(t), n.setTargetAtTime(1 - Math.min(0.75, i), t, 0.012), n.setTargetAtTime(1, t + e, 0.22));
}
export function setSlow(i) {
  !ve || !Ba || Ba.frequency.setTargetAtTime(i ? 520 : 2e4, ve.currentTime, i ? 0.05 : 0.18);
}
const Ds = (i, e = 0) => {
  if (sa && ve.createStereoPanner) {
    const t = ve.createStereoPanner();
    ((t.pan.value = sa), i.connect(t), (i = t));
  }
  if ((i.connect(ys), e && Wr)) {
    const t = ve.createGain();
    ((t.gain.value = e), i.connect(t), t.connect(Wr));
  }
};
export function Yh(i) {
  ((Sp = i), ys && (ys.gain.value = i));
}
export function makeEngine(pan) {
  const e = ve.createOscillator(),
    t = ve.createOscillator(),
    n = ve.createBiquadFilter(),
    s = ve.createGain(),
    a = ve.createBufferSource(),
    r = ve.createGain(),
    o = ve.createBiquadFilter(),
    l = ve.createStereoPanner ? ve.createStereoPanner() : null;
  ((e.type = "sawtooth"),
    (t.type = "square"),
    (n.type = "lowpass"),
    (n.frequency.value = 600),
    (s.gain.value = 0),
    (a.buffer = da),
    (a.loop = true),
    (o.type = "bandpass"),
    (o.frequency.value = 900),
    (o.Q.value = 0.7),
    (r.gain.value = 0),
    e.connect(n),
    t.connect(n),
    n.connect(s),
    a.connect(o),
    o.connect(r));
  const c = ve.createGain(),
    lfo = ve.createOscillator(),
    u = ve.createGain();
  ((lfo.type = "square"), (lfo.frequency.value = 11), (u.gain.value = 0));
  {
    const v = ve.createBiquadFilter();
    ((v.type = "lowpass"), (v.frequency.value = 70), lfo.connect(v), v.connect(u));
  }
  (u.connect(c.gain), c.connect(Os), lfo.start(), l ? ((l.pan.value = pan), s.connect(l), r.connect(l), l.connect(c)) : (s.connect(c), r.connect(c)));
  const f = ve.createOscillator(),
    d = ve.createGain();
  ((f.type = "triangle"), (d.gain.value = 0), f.connect(d));
  const m = ve.createBufferSource(),
    b = ve.createBiquadFilter(),
    g = ve.createGain(),
    p = ve.createOscillator(),
    x = ve.createGain();
  return (
    (m.buffer = da),
    (m.loop = true),
    (m.playbackRate.value = 1.7),
    (b.type = "bandpass"),
    (b.frequency.value = 3400),
    (b.Q.value = 2.2),
    (g.gain.value = 0),
    m.connect(b),
    b.connect(g),
    (p.type = "sawtooth"),
    (p.frequency.value = 1900),
    (x.gain.value = 0.25),
    p.connect(x),
    x.connect(b),
    l ? (d.connect(l), g.connect(l)) : (d.connect(c), g.connect(c)),
    e.start(),
    t.start(),
    f.start(),
    a.start(),
    m.start(),
    p.start(),
    {
      o1: e,
      o2: t,
      o3: f,
      wg: d,
      lp: n,
      g: s,
      ng: r,
      nf: o,
      sg: g,
      sf: b,
      so: p,
      sn: m,
      tr: c,
      lfo,
      lg: u,
      pan,
      dest: l || c,
    }
  );
}
const Dd = {
  bike: ["eng_small", 1.25],
  skimmer: ["eng_small", 1],
  cruiser: ["eng_med", 1],
  amphib: ["eng_med", 0.8],
  twinjet: ["eng_large", 1],
};
function Tp(i) {
  if (i.rec || !ve) return;
  const [e, pitch] = Dd[i.cls] || Dd.cruiser;
  if (!jn[e] || !jn.rocket) return;
  const n = (s) => {
    const a = ve.createBufferSource(),
      r = ve.createBiquadFilter(),
      o = ve.createGain();
    return (
      (a.buffer = s),
      (a.loop = true),
      (r.type = "lowpass"),
      (r.frequency.value = 12e3),
      (o.gain.value = 0),
      a.connect(r),
      r.connect(o),
      o.connect(i.dest),
      a.start(0, Math.random() * s.duration),
      {
        n: a,
        lp: r,
        g: o,
      }
    );
  };
  i.rec = {
    main: n(jn[e]),
    low: i.cls === "twinjet" && jn.eng_heavy ? n(jn.eng_heavy) : null,
    roar: n(jn.rocket),
    pitch,
  };
}
export function startEngines(i, e = []) {
  if ((stopEngines(), !!ve))
    for (let t = 0; t < i; t++) {
      const n = makeEngine(i === 1 ? 0 : t === 0 ? -0.45 : 0.45);
      ((n.cls = e[t] || "cruiser"), I0.push(n), Tp(n));
    }
}
export function stopEngines() {
  setAmbience(0, 0);
  for (const i of I0) {
    try {
      (i.o1.stop(), i.o2.stop(), i.o3.stop(), i.so.stop(), i.sn.stop(), i.lfo.stop());
    } catch {}
    if ((i.tr.disconnect(), i.g.disconnect(), i.ng.disconnect(), i.wg.disconnect(), i.sg.disconnect(), i.rec)) {
      for (const e of [i.rec.main, i.rec.low, i.rec.roar])
        if (e) {
          try {
            e.n.stop();
          } catch {}
          e.g.disconnect();
        }
    }
  }
  I0.length = 0;
}
export function setEngine(i, e, t, n, s, a, r = 0, o = 0) {
  const l = I0[i];
  if (!l || !ve) return;
  const c = ve.currentTime;
  {
    const d = Math.min(0.38, Math.max(0, o) * 0.38);
    (l.lg.gain.setTargetAtTime(d, c, 0.15),
      l.tr.gain.setTargetAtTime(1 - d, c, 0.15),
      l.lfo.frequency.setTargetAtTime(10 + 3.5 * Math.sin(c * 2.3) + 2 * Math.sin(c * 5.1), c, 0.05));
  }
  (l.o3.frequency.setTargetAtTime(420 + e * 14 + n * 260, c, 0.08),
    l.wg.gain.setTargetAtTime(a ? ((s ? 4e-3 : 0.012) + t * 0.012 + n * 0.012) * (l.rec ? 0.4 : 1) : 0, c, 0.1),
    a &&
      r > 0.25 &&
      c - (l.scrT || 0) > 0.55 &&
      ((l.scrT = c), lt(Ln("scrape", 2), Math.min(0.4, 0.15 + r * 0.25) * (s ? 0.4 : 1), 0.8 + Math.random() * 0.35, 0.2, 0, s ? 900 : 0)),
    l.sg.gain.setTargetAtTime(a && r > 0.25 ? Math.min(0.22, r * 0.22) * (s ? 0.4 : 1) : 0, c, 0.03),
    l.sf.frequency.setTargetAtTime(s ? 900 : 2600 + e * 12, c, 0.05));
  const h = 48 + e * 1.55 + n * 26;
  (l.o1.frequency.setTargetAtTime(h, c, 0.05),
    l.o2.frequency.setTargetAtTime(h * 0.503, c, 0.05),
    l.lp.frequency.setTargetAtTime((s ? 260 : 520) + e * (s ? 3 : 9) + t * 300, c, 0.08),
    Tp(l));
  const u = l.rec,
    f = u ? 0.3 : 1;
  if (u) {
    const d = Math.min(1.4, e / 100),
      m = s ? 700 : 14e3;
    (u.main.n.playbackRate.setTargetAtTime(u.pitch * (0.62 + d * 0.75 + n * 0.14 + t * 0.06), c, 0.12),
      u.main.lp.frequency.setTargetAtTime(m, c, 0.2),
      u.main.g.gain.setTargetAtTime(a ? (0.16 + t * 0.12 + d * 0.1) * (s ? 0.7 : 1) : 0, c, 0.12),
      u.low &&
        (u.low.n.playbackRate.setTargetAtTime(0.7 + d * 0.6, c, 0.15),
        u.low.lp.frequency.setTargetAtTime(m, c, 0.2),
        u.low.g.gain.setTargetAtTime(a ? 0.1 + t * 0.08 : 0, c, 0.15)),
      u.roar.n.playbackRate.setTargetAtTime(0.9 + d * 0.3, c, 0.1),
      u.roar.lp.frequency.setTargetAtTime(s ? 500 : 9e3, c, 0.2),
      u.roar.g.gain.setTargetAtTime(a ? Math.min(0.5, n * 0.42) : 0, c, n > 0 ? 0.06 : 0.25),
      a && n > 0 && !l.wasBoost && lt("warp", 0.3, 1.1, 0.25, 0, s ? 900 : 0),
      (l.wasBoost = n > 0));
  }
  (l.g.gain.setTargetAtTime(a ? (0.045 + t * 0.035) * f : 0, c, 0.08),
    l.nf.frequency.setTargetAtTime(s ? 320 : 700 + e * 14, c, 0.1),
    l.ng.gain.setTargetAtTime(a ? Math.min(0.2, e * 11e-4 + n * 0.07) : 0, c, 0.1));
}
export function tone(freq, dur, type = "sine", vol = 0.2, slide = 0) {
  if (!ve) return;
  const a = ve.createOscillator(),
    r = ve.createGain(),
    o = ve.currentTime;
  ((a.type = type),
    a.frequency.setValueAtTime(freq, o),
    slide && a.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), o + dur),
    r.gain.setValueAtTime(vol, o),
    r.gain.exponentialRampToValueAtTime(1e-3, o + dur),
    a.connect(r),
    r.connect(ys),
    a.start(o),
    a.stop(o + dur + 0.02));
}
export function burst(i, e, t, n = 0, s = "lowpass", a = 60, r = 0) {
  if (!ve) return;
  const o = ve.createBufferSource(),
    l = ve.createBiquadFilter(),
    c = ve.createGain(),
    h = ve.currentTime + r;
  ((o.buffer = da),
    (l.type = s),
    l.frequency.setValueAtTime(e, h),
    l.frequency.exponentialRampToValueAtTime(a, h + i),
    c.gain.setValueAtTime(t, h),
    c.gain.exponentialRampToValueAtTime(1e-3, h + i),
    o.connect(l),
    l.connect(c),
    Ds(c, n),
    o.start(h, Math.random()),
    o.stop(h + i + 0.02));
}
function zd(i, e, t = 0.5) {
  if (!ve) return;
  const n = ve.currentTime,
    s = ve.createGain();
  ((s.gain.value = e),
    Ds(s, 0.5),
    [
      [1, 1],
      [2.76, 0.6],
      [5.4, 0.35],
      [8.93, 0.2],
      [13.3, 0.1],
    ].forEach(([a, r], o) => {
      const l = ve.createOscillator(),
        c = ve.createGain();
      ((l.frequency.value = i * a * (0.97 + Math.random() * 0.06)),
        c.gain.setValueAtTime(r, n),
        c.gain.exponentialRampToValueAtTime(1e-3, n + t / (1 + o * 0.6)),
        l.connect(c),
        c.connect(s),
        l.start(n),
        l.stop(n + t + 0.05));
    }),
    burst(0.12, 1400, e * 0.9));
}
function MT(i) {
  if (!ve) return;
  const e = ve.currentTime;
  (burst(0.09, i ? 1200 : 7e3, 0.9, 0.3), burst(i ? 1.8 : 1.4, i ? 500 : 2600, 0.8, 0.6));
  const t = ve.createOscillator(),
    n = ve.createGain();
  if (
    (t.frequency.setValueAtTime(110, e),
    t.frequency.exponentialRampToValueAtTime(28, e + 0.9),
    n.gain.setValueAtTime(0.7, e),
    n.gain.exponentialRampToValueAtTime(1e-3, e + 1),
    t.connect(n),
    Ds(n),
    t.start(e),
    t.stop(e + 1.05),
    i)
  )
    for (let s = 0; s < 7; s++) setTimeout(() => tone(260 + Math.random() * 500, 0.09, "sine", 0.06, 300), 150 + Math.random() * 900);
  else
    for (let s = 0; s < 9; s++)
      setTimeout(
        () => burst(0.03 + Math.random() * 0.05, 3e3 + Math.random() * 5e3, 0.12 + Math.random() * 0.14, 0.4, "bandpass", 900),
        120 + Math.random() * 900,
      );
  (setTimeout(() => burst(1.6, 300, 0.22, 0.8), 250),
    lt("thud2", 0.9, 0.42, 0.4, 0, i ? 500 : 0),
    lt(Ln("impact", 2), 0.7, i ? 0.45 : 0.62, 0.5, 0.02, i ? 700 : 0),
    i
      ? lt("bubbles", 0.6, 0.9, 0.3, 0.1)
      : (lt("glass", 0.35, 0.8, 0.4, 0.12),
        lt("drop1", 0.4, 0.7, 0.5, 0.45 + Math.random() * 0.3),
        lt("drop2", 0.35, 0.85, 0.5, 0.8 + Math.random() * 0.5),
        lt(Ln("hit", 5), 0.3, 0.55, 0.6, 0.25)));
}
function al(i, e = 0.2) {
  if (!ve) return;
  const t = ve.createBufferSource(),
    n = ve.createBiquadFilter(),
    s = ve.createGain(),
    a = ve.currentTime;
  ((t.buffer = da),
    (n.type = "bandpass"),
    (n.Q.value = 1.4),
    n.frequency.setValueAtTime(i ? 400 : 2600, a),
    n.frequency.exponentialRampToValueAtTime(i ? 2800 : 300, a + 0.32),
    s.gain.setValueAtTime(1e-3, a),
    s.gain.exponentialRampToValueAtTime(e, a + 0.08),
    s.gain.exponentialRampToValueAtTime(1e-3, a + 0.36),
    t.connect(n),
    n.connect(s),
    Ds(s, 0.2),
    t.start(a, Math.random()),
    t.stop(a + 0.4));
}
function _T(i = 0.22) {
  if (!ve) return;
  const e = ve.currentTime,
    t = ve.createOscillator(),
    n = ve.createOscillator(),
    s = ve.createGain(),
    a = ve.createBiquadFilter(),
    r = ve.createGain();
  ((t.type = "sawtooth"),
    t.frequency.setValueAtTime(95, e),
    t.frequency.exponentialRampToValueAtTime(48, e + 0.7),
    (n.frequency.value = 31),
    (s.gain.value = 18),
    n.connect(s),
    s.connect(t.frequency),
    (a.type = "lowpass"),
    a.frequency.setValueAtTime(900, e),
    a.frequency.exponentialRampToValueAtTime(220, e + 0.7),
    r.gain.setValueAtTime(1e-3, e),
    r.gain.exponentialRampToValueAtTime(i, e + 0.06),
    r.gain.exponentialRampToValueAtTime(1e-3, e + 0.75),
    t.connect(a),
    a.connect(r),
    Ds(r, 0.5),
    t.start(e),
    n.start(e),
    t.stop(e + 0.8),
    n.stop(e + 0.8));
}
let Ud = 0;
export const sfx = {
  move: () => {
    lt("ui_move", 0.35) || tone(520, 0.05, "triangle", 0.08);
  },
  select: () => {
    lt("ui_select", 0.4) || (tone(660, 0.07, "triangle", 0.12), tone(990, 0.1, "triangle", 0.1));
  },
  back: () => {
    lt("ui_back", 0.4) || tone(300, 0.08, "triangle", 0.1);
  },
  deny: () => {
    lt("ui_deny", 0.35) || tone(140, 0.16, "square", 0.08);
  },
  count: () => tone(440, 0.14, "square", 0.12),
  go: () => tone(880, 0.5, "square", 0.14),
  hit: (i = 1, e = "hull", t = 0) => {
    if (!ve) return;
    const n = Math.min(1, i / 22),
      s = Math.random,
      a = ve.currentTime;
    sa = Math.max(-0.8, Math.min(0.8, t));
    try {
      sfx._hit(i, e, n, s, a);
    } finally {
      sa = 0;
    }
  },
  _hit: (i, e, t, n, s) => {
    (t > 0.3 && e !== "soft" && duck(0.2 + 0.32 * t, 0.1 + 0.22 * t),
      t > 0.55 &&
        e !== "soft" &&
        (lt(Ln("scrape", 2), 0.1 + 0.12 * t, 0.2 + n() * 0.07, 0.5, 0.12 + n() * 0.08, 850),
        e === "hull" &&
          (lt(n() < 0.5 ? "drop1" : "drop2", 0.16 + 0.14 * t, 0.6 + n() * 0.3, 0.5, 0.3 + n() * 0.25),
          t > 0.8 && lt("glass", 0.14, 0.7 + n() * 0.2, 0.4, 0.08))));
    {
      const r = ve.createOscillator(),
        o = ve.createGain(),
        l = 0.2 + 0.3 * t;
      (r.frequency.setValueAtTime(78 + n() * 26, s),
        r.frequency.exponentialRampToValueAtTime(34, s + l),
        o.gain.setValueAtTime((0.22 + 0.5 * t) * (e === "wall" ? 0.55 : 1), s),
        o.gain.exponentialRampToValueAtTime(1e-3, s + l),
        r.connect(o),
        Ds(o, 0.15),
        r.start(s),
        r.stop(s + l + 0.03));
    }
    burst(0.12 + 0.22 * t, 380 + n() * 160, 0.16 + 0.3 * t, 0.3);
    let a;
    do a = 1 + Math.floor(n() * 5);
    while (a === Ud);
    if (((Ud = a), e === "wall")) {
      (lt(n() < 0.5 ? "thud1" : "thud2", 0.3 + 0.3 * t, 0.62 + n() * 0.22, 0.3),
        lt(Ln("scrape", 2), 0.12 + 0.08 * t, 0.5 + n() * 0.2, 0.3, 0.03, 2400),
        lt("hit" + a, 0.3 + 0.4 * t, 0.62 + n() * 0.2, 0.4),
        t > 0.55 && lt("hit" + ((a % 5) + 1), 0.12 + 0.2 * t, 0.4 + n() * 0.1, 0.5, 0.09 + n() * 0.06));
      for (let r = 0, o = 2 + Math.round(t * 5); r < o; r++)
        burst(0.03 + n() * 0.05, 1500 + n() * 2500, 0.05 + n() * 0.07, 0.4, "bandpass", 700, 0.06 + n() * (0.3 + 0.5 * t));
    } else if (e === "rock") {
      (lt("thud2", 0.3 + 0.55 * t, 0.4 + n() * 0.12, 0.35),
        lt(Ln("impact", 2), 0.1 + 0.5 * t, 0.72 + n() * 0.2, 0.5, 0.01),
        lt("hit" + a, 0.15 + 0.2 * t, 0.34 + n() * 0.1, 0.4));
      for (let r = 0, o = 3 + Math.round(t * 4); r < o; r++)
        burst(0.04 + n() * 0.07, 700 + n() * 1400, 0.06 + n() * 0.08, 0.4, "bandpass", 300, 0.08 + n() * 0.6);
    } else
      e === "soft"
        ? lt("thud1", 0.4 + 0.3 * t, 0.7 + n() * 0.2, 0.2)
        : (lt("hit" + a, 0.22 + 0.4 * t, 0.36 + n() * 0.24, 0.4) || zd(110 + n() * 60, 0.12 + 0.2 * t, 0.4 + 0.5 * t),
          zd(62 + n() * 46, 0.07 + 0.14 * t, 0.45 + 0.5 * t),
          t > 0.4 ? lt(Ln("impact", 2), 0.3 * t, 0.6 + n() * 0.2, 0.5, 0.02) : lt("thud1", 0.25 + 0.3 * t, 0.6 + n() * 0.2, 0.2));
  },
  wreck: (i = false) => {
    (duck(0.6, 1.1), MT(i));
  },
  takedown: (i = 0) => {
    if (ve) {
      sa = Math.max(-0.8, Math.min(0.8, i));
      try {
        const e = Math.random;
        (duck(0.3, 0.35),
          lt("thud2", 0.5, 0.5, 0.5, 0, 2200),
          lt(Ln("impact", 2), 0.42, 0.74, 0.6, 0.02, 3200),
          burst(0.6, 1900, 0.34, 0.6),
          burst(0.06, 5200, 0.4, 0.3));
        for (let t = 0; t < 5; t++) setTimeout(() => burst(0.03 + e() * 0.05, 2500 + e() * 4e3, 0.07 + e() * 0.07, 0.4, "bandpass", 900), 140 + e() * 700);
      } finally {
        sa = 0;
      }
      setTimeout(() => {
        (tone(392, 0.1, "triangle", 0.13), setTimeout(() => tone(587, 0.1, "triangle", 0.13), 90), setTimeout(() => tone(784, 0.26, "triangle", 0.14), 180));
      }, 260);
    }
  },
  strain: (i = 0.5, e = false) => {
    if (!ve) return;
    const t = Math.random;
    lt(Ln("scrape", 2), (0.06 + 0.1 * i) * (e ? 0.5 : 1), 0.15 + t() * 0.07, 0.35, 0, e ? 420 : 700);
    const n = ve.createOscillator(),
      s = ve.createBiquadFilter(),
      a = ve.createGain(),
      r = ve.currentTime,
      o = 0.45 + 0.35 * i,
      l = 70 + t() * 40;
    ((n.type = "sawtooth"),
      n.frequency.setValueAtTime(l, r),
      n.frequency.linearRampToValueAtTime(l * (0.78 + t() * 0.5), r + o),
      (s.type = "bandpass"),
      (s.frequency.value = 260 + t() * 160),
      (s.Q.value = 5),
      a.gain.setValueAtTime(1e-4, r),
      a.gain.exponentialRampToValueAtTime(0.05 + 0.07 * i, r + 0.12),
      a.gain.exponentialRampToValueAtTime(1e-4, r + o),
      n.connect(s),
      s.connect(a),
      Ds(a, 0.3),
      n.start(r),
      n.stop(r + o + 0.03));
  },
  pad: () => {
    (lt(Ln("swoosh", 2), 0.45, 1.35, 0.2) || al(true, 0.25), tone(500, 0.35, "sawtooth", 0.07, 900));
  },
  ram: () => {
    (lt(Ln("swoosh", 2), 0.55, 0.85, 0.2) || al(false, 0.3), burst(0.1, 2400, 0.15));
  },
  lap: (i = false) => {
    (tone(700, 0.1, "square", 0.1),
      tone(1050, 0.18, "square", 0.1),
      i && (setTimeout(() => tone(1050, 0.1, "square", 0.1), 170), setTimeout(() => tone(1400, 0.32, "square", 0.11), 340)));
  },
  warn: () => tone(1250, 0.07, "square", 0.1),
  finish: () => {
    lt("jingle_win", 0.5, 1, 0.2) ||
      (tone(523, 0.12, "square", 0.12), setTimeout(() => tone(659, 0.12, "square", 0.12), 120), setTimeout(() => tone(784, 0.3, "square", 0.12), 240));
  },
  out: () => {
    lt("jingle_lose", 0.5, 1, 0.2) || tone(200, 0.5, "sawtooth", 0.14, -120);
  },
  geyser: () => {
    ve && (duck(0.3, 0.3), lt("thud1", 0.5, 0.6, 0.4), burst(1.1, 2400, 0.42, 0.5, "bandpass", 700), burst(0.5, 300, 0.4, 0.3, "lowpass", 80));
  },
  struck: () => {
    if (!ve) return;
    duck(0.5, 0.5);
    const i = ve.createOscillator(),
      e = ve.createGain(),
      t = ve.currentTime;
    ((i.type = "sawtooth"),
      i.frequency.setValueAtTime(2400, t),
      i.frequency.exponentialRampToValueAtTime(90, t + 0.35),
      e.gain.setValueAtTime(0.22, t),
      e.gain.exponentialRampToValueAtTime(1e-3, t + 0.4),
      i.connect(e),
      Ds(e, 0.3),
      i.start(t),
      i.stop(t + 0.42),
      burst(0.14, 7e3, 0.5, 0.4, "highpass", 3e3),
      lt(Ln("impact", 2), 0.5, 0.5, 0.7, 0.03));
  },
  rumbleLow: (i = 1, e = 2.4) => {
    if (ve) {
      burst(e, 120, 0.5 * i, 0.4, "lowpass", 45);
      for (let t = 0; t < 7; t++)
        lt(t % 2 ? "thud1" : "thud2", (0.14 + Math.random() * 0.14) * i, 0.42 + Math.random() * 0.25, 0.5, 0.15 + (t * e) / 8 + Math.random() * 0.12, 900);
    }
  },
  pass: (i = 0.5, e = 0) => {
    if (ve) {
      sa = Math.max(-0.8, Math.min(0.8, e));
      try {
        lt(Ln("whoosh", 3), 0.16 + 0.3 * i, 0.9 + 0.5 * i + Math.random() * 0.15, 0.15) || burst(0.22, 1400 + 1200 * i, 0.1 + 0.16 * i, 0.15, "bandpass", 500);
      } finally {
        sa = 0;
      }
    }
  },
  near: () => {
    lt(Ln("whoosh", 3), 0.6, 0.7 + Math.random() * 0.3, 0.25) || al(false, 0.34);
  },
  overtake: () => {
    (tone(660, 0.07, "square", 0.08), setTimeout(() => tone(990, 0.12, "square", 0.08), 70));
  },
  buy: () => {
    (tone(880, 0.08, "triangle", 0.12), tone(1320, 0.16, "triangle", 0.12));
  },
  splash: () => {
    (burst(0.7, 5e3, 0.3, 0.4), burst(0.35, 900, 0.25));
    for (let i = 0; i < 5; i++) setTimeout(() => tone(300 + Math.random() * 600, 0.07, "sine", 0.05, 350), 80 + Math.random() * 400);
  },
  ability: (i) => {
    i === "shield"
      ? (lt("magic", 0.3, 1.25, 0.4), tone(420, 0.5, "sine", 0.14, 500), tone(840, 0.4, "triangle", 0.06, 300))
      : i === "pulse"
        ? (lt("laser", 0.4, 0.5, 0.5), burst(0.5, 900, 0.4, 0.6), tone(120, 0.4, "sine", 0.3, -80))
        : (lt("hydraulic", 0.35, 1.2, 0.2), tone(520, 0.12, "triangle", 0.12), setTimeout(() => tone(780, 0.2, "triangle", 0.12), 110));
  },
  blocked: () => tone(1500, 0.08, "sine", 0.1, -600),
  jump: () => {
    lt(Ln("whoosh", 3), 0.4, 1.3, 0.15) || al(true, 0.22);
  },
  land: () => {
    (lt("thud1", 0.45, 0.6, 0.2), burst(0.16, 500, 0.3), tone(70, 0.18, "sine", 0.3, -30));
  },
  growl: () => {
    lt(Ln("creature", 2), 0.55, 0.62, 0.5) || _T();
  },
  kill: () => {
    (lt("hurt", 0.5, 0.7, 0.4), burst(0.2, 1800, 0.3, 0.3), tone(320, 0.25, "sawtooth", 0.12, -250));
  },
  vault: () => tone(1100, 0.1, "triangle", 0.09, 500),
  thunder: () => {
    if (ve) {
      (lt(Ln("impact", 2), 0.6, 0.38, 0.9, 0.1), burst(0.25, 5e3, 0.5, 0.9));
      for (let i = 0; i < 5; i++)
        setTimeout(() => burst(0.9 + Math.random(), 180 + Math.random() * 200, 0.35 + Math.random() * 0.25, 0.9), 150 + i * 330 + Math.random() * 200);
    }
  },
};
export function setRain(i) {
  if (ve) {
    if (ii && !ii.real && jn.rain) {
      ii.g.disconnect();
      try {
        ii.n.stop();
      } catch {}
      ii = null;
    }
    if ((!ii && i > 0 && jn.rain && (ii = jh("rain", 9e3)), !ii && i > 0)) {
      const e = ve.createBufferSource(),
        t = ve.createBiquadFilter(),
        n = ve.createBiquadFilter(),
        s = ve.createGain();
      ((e.buffer = da),
        (e.loop = true),
        (t.type = "highpass"),
        (t.frequency.value = 1800),
        (n.type = "lowpass"),
        (n.frequency.value = 9e3),
        (s.gain.value = 0),
        e.connect(t),
        t.connect(n),
        n.connect(s),
        s.connect(Os),
        e.start(),
        (ii = {
          n: e,
          g: s,
          lp: n,
        }));
    }
    ii && ii.g.gain.setTargetAtTime(i * (ii.real ? 0.3 : 0.11), ve.currentTime, 0.4);
  }
}
export function setAmbience(i, e) {
  if (!ve) return;
  const t = ve.currentTime;
  (!il && i > 0 && jn.sea && (il = jh("sea")),
    !sl && e > 0 && jn.under && (sl = jh("under")),
    il && il.g.gain.setTargetAtTime(i * 0.16, t, 0.5),
    sl && sl.g.gain.setTargetAtTime(e * 0.3, t, 0.3));
}
export function ST(i) {
  ii && ve && ii.lp.frequency.setTargetAtTime(i ? 500 : 9e3, ve.currentTime, 0.2);
}
let ct = null;
const zr = (i) => 73.42 * Math.pow(2, i / 12);
export const PROG = [
  [0, 3, 7, 10],
  [-4, 0, 3, 7],
  [-2, 2, 5, 9],
  [-5, -1, 2, 7],
];
let AT = 0;
export function ar(kind = "race") {
  if (!ve) return;
  stopMusic();
  const e = pT[kind === "menu" ? "menu" : "race"];
  if (e && e.length && typeof Audio < "u")
    try {
      const t = new Audio(e[kind === "menu" ? 0 : AT++ % e.length]);
      ((t.loop = true), (t.preload = "auto"));
      const n = ve.createMediaElementSource(t),
        bus = ve.createGain(),
        a = ve.createBiquadFilter();
      ((a.type = "lowpass"),
        (a.frequency.value = 18e3),
        (bus.gain.value = 0),
        n.connect(bus),
        bus.connect(a),
        a.connect(Os),
        bus.gain.setTargetAtTime(kind === "menu" ? 0.5 : 0.42, ve.currentTime, 0.8));
      const r = (ct = {
        kind,
        bus,
        lp: a,
        el: t,
        timer: 0,
        drive: 0,
        rec: true,
      });
      t.play().catch(() => {
        ct === r && ((ct = null), bus.disconnect(), startMusic(kind));
      });
      return;
    } catch {}
  startMusic(kind);
}
export function startMusic(kind) {
  if (!ve) return;
  const bus = ve.createGain(),
    t = ve.createBiquadFilter();
  ((t.type = "lowpass"),
    (t.frequency.value = kind === "menu" ? 1400 : 9e3),
    (bus.gain.value = 0),
    bus.connect(t),
    t.connect(Os),
    bus.gain.setTargetAtTime(kind === "menu" ? 0.16 : 0.24, ve.currentTime, 0.8),
    (ct = {
      kind,
      bus,
      lp: t,
      step: 0,
      next: ve.currentTime + 0.1,
      bpm: kind === "menu" ? 96 : 132,
      timer: 0,
      drive: 0,
    }),
    (ct.timer = setInterval(schedule, 60)));
}
export function stopMusic() {
  if (!ct) return;
  if ((clearInterval(ct.timer), ct.el)) {
    const e = ct.el;
    setTimeout(() => {
      try {
        (e.pause(), (e.src = ""));
      } catch {}
    }, 900);
  }
  const i = ct.bus;
  (i.gain.setTargetAtTime(0, ve.currentTime, 0.15), setTimeout(() => i.disconnect(), 900), (ct = null));
}
export function setMusic(i, e, t = null) {
  if (!ct || !ve) return;
  (Number.isFinite(e) || (e = 0), (ct.drive = e));
  const n = t === null ? 1 : t ? 1.15 : 0.7;
  (ct.lp.frequency.setTargetAtTime(i ? 520 : ct.rec ? 18e3 : ct.kind === "menu" ? 1400 : 2600 + e * 9e3, ve.currentTime, 0.25),
    ct.rec
      ? ct.bus.gain.setTargetAtTime(ct.kind === "menu" ? 0.5 : (0.36 + e * 0.12) * n, ve.currentTime, t ? 1.2 : 0.4)
      : ct.kind !== "menu" && ct.bus.gain.setTargetAtTime(0.24 * n, ve.currentTime, t ? 1.2 : 0.4));
}
export function voice(type, f, t, dur, vol, cut, slide = 0) {
  const o = ve.createOscillator(),
    l = ve.createGain(),
    c = ve.createBiquadFilter();
  ((o.type = type),
    o.frequency.setValueAtTime(f, t),
    slide && o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur),
    (c.type = "lowpass"),
    c.frequency.setValueAtTime(cut, t),
    c.frequency.exponentialRampToValueAtTime(Math.max(80, cut * 0.25), t + dur),
    l.gain.setValueAtTime(1e-4, t),
    l.gain.exponentialRampToValueAtTime(vol, t + 8e-3),
    l.gain.exponentialRampToValueAtTime(1e-4, t + dur),
    o.connect(c),
    c.connect(l),
    l.connect(ct.bus),
    o.start(t),
    o.stop(t + dur + 0.03));
}
function hat(i, vol, dur = 0.04) {
  const n = ve.createBufferSource(),
    s = ve.createBiquadFilter(),
    a = ve.createGain();
  ((n.buffer = da),
    (s.type = "highpass"),
    (s.frequency.value = 7e3),
    a.gain.setValueAtTime(vol, i),
    a.gain.exponentialRampToValueAtTime(1e-4, i + dur),
    n.connect(s),
    s.connect(a),
    a.connect(ct.bus),
    n.start(i, Math.random()),
    n.stop(i + dur + 0.02));
}
export function schedule() {
  if (!ct || !ve) return;
  const i = 60 / ct.bpm / 4;
  for (; ct.next < ve.currentTime + 0.18;) {
    const e = ct.step,
      t = ct.next,
      n = Math.floor(e / 16) % 4,
      s = e % 16,
      a = PROG[n];
    if (ct.kind === "race") {
      if (
        (s % 4 === 0 && voice("sine", 150, t, 0.16, 0.9, 400, 42),
        s % 4 === 2 ? hat(t, 0.16 + ct.drive * 0.1) : s % 2 === 1 && ct.drive > 0.35 && hat(t, 0.07, 0.025),
        (s === 4 || s === 12) && (hat(t, 0.22, 0.12), voice("triangle", 190, t, 0.1, 0.25, 900, 120)),
        [0, 3, 6, 8, 11, 14].includes(s) && voice("sawtooth", zr(a[0]), t, i * 1.7, 0.42, 500 + ct.drive * 900),
        voice("square", zr(a[[0, 1, 2, 3, 2, 1, 3, 2][s % 8]] + 24), t, i * 0.9, 0.07 + ct.drive * 0.05, 1800 + ct.drive * 2600),
        s === 0)
      )
        for (const o of a) voice("sawtooth", zr(o + 12), t, i * 15, 0.035, 900);
    } else {
      if (s === 0) for (const o of a) voice("sawtooth", zr(o + 12), t, i * 16, 0.06, 700);
      (s % 4 === 0 && voice("triangle", zr(a[((e / 4) % 4) | 0] + 24), t, i * 3.5, 0.09, 1600), s % 8 === 0 && voice("sine", zr(a[0]), t, i * 7, 0.3, 300));
    }
    (ct.step++, (ct.next += i));
  }
}
