import { forwardSpeed } from "./physics.js";

const K1 = (i, e, t) => (i < e ? e : i > t ? t : i);
export const DIFFICULTY = {
  easy: {
    name: "Easy",
    skill: 0.78,
    aggression: 0.08,
    burn: 0.1,
  },
  normal: {
    name: "Normal",
    skill: 0.87,
    aggression: 0.22,
    burn: 0.35,
  },
  hard: {
    name: "Hard",
    skill: 0.96,
    aggression: 0.5,
    burn: 0.7,
  },
};
export function makeAI(diff, rng, lane = 0) {
  const n = DIFFICULTY[diff] || DIFFICULTY.normal;
  return {
    skill: n.skill * (0.97 + rng() * 0.06),
    aggression: n.aggression * (0.6 + rng() * 0.8),
    burn: n.burn,
    lane: lane * 2.2,
    rng,
    think: rng() * 0.3,
    avoid: 0,
    wantRam: 0,
    pace: 1,
    style: "clean",
  };
}
export function driveAI(i, e, t, n, s, a = null) {
  const r = i.ai,
    o = i.stats,
    l = i.input,
    c = Math.max(1, forwardSpeed(i)),
    h = e.width(i.s) / 2 - o.w / 2 - 0.6 + (o.cls === "amphib" ? Math.min(e.dive(i.s), e.dive(i.s + 30 + c * 0.9)) * 0.85 : 0);
  if (s != null) {
    const w = i.progressM - s;
    r.pace = w > 320 ? 0.84 : w > 140 ? 0.89 : w > 60 ? 0.95 : w < -260 ? 1.04 : w < -110 ? 1.02 : 1;
  }
  r.style === "charger" && (r.pace *= i.lap < 1 ? 0.985 : 1.02);
  const u = 30 + c * 0.9,
    f = e.kappaAhead(i.s, 10, u);
  let d = K1(f / 0.012, -1, 1) * h * 0.72 + r.lane * (1 - Math.min(1, Math.abs(f) / 0.01)),
    m = false;
  ((r.avoid *= 0.94), (r.wantRam = 0));
  for (const w of t) {
    if (w === i || w.wrecked > 0 || w.eliminated) continue;
    let T = w.s - i.s;
    (T > e.length / 2 && (T -= e.length), T < -e.length / 2 && (T += e.length));
    const S = w.d - i.d;
    (T > 2 && T < 30 && Math.abs(S) < (o.w + w.stats.w) / 2 + 1.2 && w.vt < i.vt + 4 && (r.avoid = (S >= 0 ? -1 : 1) * 4.2),
      Math.abs(T) < 4.5 &&
        Math.abs(S) < 5.5 &&
        Math.abs(S) > 1.5 &&
        i.ramCd <= 0 &&
        r.think <= 0 &&
        (r.rng() < r.aggression * (w.human >= 0 ? 1 : 0.4) ? (r.wantRam = S > 0 ? 1 : -1) : (r.think = 0.5)));
  }
  for (const w of e.hazards) {
    let T = w.s - i.s;
    if ((T < 0 && (T += e.length), T > 30 + c * 1.3 || (w.type === "kelp" && o.cls === "amphib"))) continue;
    const S = w.r + o.w / 2 + 1.6;
    if (Math.abs(w.d - d) < S || Math.abs(w.d - i.d) < S) {
      const y = h - w.d > w.d + h ? 1 : -1;
      ((d = w.d + y * (S + 1.2)), w.type === "rock" && T < 14 + c * 0.5 && Math.abs(w.d - i.d) < S - 0.6 && (m = true));
    }
  }
  if (e.vents)
    for (const w of e.vents) {
      let T = w.s - i.s;
      (T < -w.len && (T += e.length),
        !(T > 40 + c || T < -w.len) && Math.abs(d - w.d) < w.half + o.w / 2 && (d = w.d - Math.sign(w.d) * (w.half + o.w / 2 + 1.5)));
    }
  if (r.style === "blocker") {
    let w = null,
      T = 26;
    for (const S of t) {
      if (S === i || S.wrecked > 0 || S.eliminated) continue;
      let y = i.s - S.s;
      (y < 0 && (y += e.length), y > 3 && y < T && forwardSpeed(S) > c - 2 && ((T = y), (w = S)));
    }
    w && (d = d * 0.35 + w.d * 0.65);
  }
  if (((l.jump = false), a))
    for (const w of a) {
      if (w.away > 0) continue;
      let T = w.s - i.s;
      (T < 0 && (T += e.length),
        !(T > 50 || Math.abs(w.d - i.d) > w.r + o.w / 2 + 1) &&
          (w.type === "strider"
            ? T < Math.max(9, c * 0.3) && (r.pace >= 1 || (w.id + i.id) % 3 !== 0) && (l.jump = true)
            : (r.avoid = (i.d - w.d >= 0 ? 1 : -1) * 5)));
    }
  d = K1(d + r.avoid, -h, h);
  const b = Math.atan2((d - i.d) * 1.15, 26 + c * 0.45);
  l.steer = K1(-(b - i.yaw) * 3.2 + i.vn * 0.02, -1, 1);
  const g = Math.abs(e.kappaAhead(i.s, 0, 20 + c * 1.1)),
    p = o.grip * 8.2 * r.skill * (i.wx && i.zone !== "deep" ? i.wx.grip : 1),
    x = g > 15e-4 ? Math.sqrt(p / g) : 999,
    v = o.top * (i.zone === "deep" ? (e.submerge && !o.canDive ? 1 : o.deepMul) : i.zone === "skim" ? o.skimMul : 1) * r.skill * r.pace;
  let M = Math.min(x, v * 1.4);
  (m && (M = Math.min(M, 45)),
    (l.throttle = c < M ? 1 : 0),
    (l.brake = c > M * 1.08 ? K1((c - M) / 12, 0.2, 1) : 0),
    c > v && !l.brake && i.boosting === 0 && (l.throttle = 0.4),
    (l.drift = g > 0.014 && c > x * 0.9 && Math.abs(i.yaw) < 0.5));
  const k = g < 45e-4 && Math.abs(i.yaw) < 0.2;
  l.surge = k && i.surge > 0.25 && c > 30;
  const P = i.zone === "deep" ? 0.75 : 0.55;
  if (
    ((l.overburn = k && i.heat < P * r.burn && r.burn > 0.3 && c > 45 && r.pace >= 1),
    i.heat > 0.8 && (l.overburn = false),
    l.overburn && (l.surge = false),
    (l.ability = false),
    (r.clock = (r.clock || 0) + n),
    i.ability && i.abCd <= 0 && r.clock > 12 && (r.abT = (r.abT || 0) - n) <= 0)
  ) {
    r.abT = 0.5;
    let w = false;
    const T = e.length;
    if (i.ability === "shield") w = i.hull < o.hull * 0.5 && i.scrape > 0.5;
    else
      for (const S of t) {
        if (S === i || S.wrecked > 0 || S.eliminated || S.finished || S.diving !== i.diving) continue;
        let y = S.s - i.s;
        (y > T / 2 && (y -= T), y < -T / 2 && (y += T));
        const _ = Math.abs(S.d - i.d);
        if (
          (((i.ability === "pulse" && Math.abs(y) < 7 && _ < 6) ||
            (i.ability === "bolt" && y > 12 && y < 55 && _ < 5 && k) ||
            (i.ability === "corrode" && y < -3 && y > -18 && _ < 5)) &&
            (w = true),
          w)
        )
          break;
      }
    w && r.rng() < 0.35 + r.aggression * 0.4 ? (l.ability = true) : w && (r.abT = 2.5);
  }
  ((r.think -= n), (l.ram = 0), r.wantRam && r.think <= 0 && ((l.ram = r.wantRam), (r.think = 1.2)));
}
export function yv(i, e) {
  return (
    (i.style = e),
    e === "rammer" ? (i.aggression = Math.min(1, i.aggression * 1.8 + 0.1)) : e === "clean" && ((i.aggression *= 0.3), (i.skill *= 1.008)),
    i
  );
}
