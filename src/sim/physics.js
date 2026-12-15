export const L0 = 1 / 120;
const cv = 9.8;
const kh = (i, e, t) => (i < e ? e : i > t ? t : i);
export const noInput = () => ({
  steer: 0,
  throttle: 0,
  brake: 0,
  surge: false,
  overburn: false,
  drift: false,
  ram: 0,
  jump: false,
  ability: false,
  ability2: false,
});
export function makeRacer(i, stats, opts = {}) {
  return {
    id: i,
    stats,
    name: opts.name || i,
    human: opts.human ?? -1,
    team: opts.team ?? -1,
    ai: opts.ai || null,
    s: 0,
    d: 0,
    yaw: 0,
    vt: 0,
    vn: 0,
    heat: 0,
    surge: 0.5,
    hull: stats.hull,
    lap: -1,
    finished: false,
    finishTime: 0,
    eliminated: false,
    bestLap: 0,
    lapStart: 0,
    lastLap: 0,
    wrecked: 0,
    invuln: 0,
    wrecks: 0,
    takedowns: 0,
    score: 0,
    padT: 0,
    ramT: 0,
    ramCd: 0,
    ramDir: 0,
    lastHitBy: -1,
    lastHitT: 0,
    drafting: false,
    zone: "land",
    boosting: 0,
    scrape: 0,
    drifting: false,
    inKelp: false,
    h: 0,
    vh: 0,
    jumpCd: 0,
    scrapeSide: 0,
    wx: null,
    limp: 0,
    vt0: 0,
    blown: false,
    kin: 0,
    driftT: 0,
    straightT: 0,
    sig: 0,
    ability: opts.ability || null,
    abCd: 0,
    ability2: opts.ability2 || null,
    abCd2: 0,
    shieldT: 0,
    stun: 0,
    corrT: 0,
    nearCd: 0,
    diving: false,
    trace: [],
    bestTrace: null,
    prevPlace: 0,
    input: noInput(),
    events: [],
    fev: [],
    progress() {
      return this.lap * 1e6 + this.s;
    },
  };
}
export const forwardSpeed = (r) => r.vt * Math.cos(r.yaw) + r.vn * Math.sin(r.yaw);
export function wreck(r, time, cause) {
  r.wrecked > 0 ||
    r.invuln > 0 ||
    ((r.vt0 = r.vt),
    (r.limp = 0),
    (r.blown = cause === "heat"),
    (r.wrecked = 2.4),
    r.wrecks++,
    (r.vt *= r.blown ? 0.9 : 0.2),
    (r.vn = 0),
    (r.heat = 0),
    r.events.push({
      type: "wreck",
      cause,
      by: time - r.lastHitT < 3 ? r.lastHitBy : -1,
    }));
}
export const FORGIVE = 0.86;
const Jf = 9.5;
const hv = 24;
export const Ji = {
  shield: {
    id: "shield",
    name: "Shield",
    desc: "Three seconds in which nothing damages the hull.",
    cd: 14,
  },
  pulse: {
    id: "pulse",
    name: "Pulse",
    desc: "Throws nearby rivals aside and scatters wildlife.",
    cd: 11,
  },
  repair: {
    id: "repair",
    name: "Patch",
    desc: "Restores a third of the hull, clears damage and sheds heat.",
    cd: 22,
  },
  bolt: {
    id: "bolt",
    name: "Ion Bolt",
    desc: "Strikes the nearest rival ahead within 70 m: it loses speed and its engine stalls for a moment.",
    cd: 12,
  },
  corrode: {
    id: "corrode",
    name: "Corrosion Vent",
    desc: "For four seconds, rivals close behind take hull damage and engine heat.",
    cd: 16,
  },
};
export const nc = Object.keys(Ji);
export const uo = {
  clear: {
    id: "clear",
    name: "Clear",
    grip: 1,
    gust: 0,
    heat: 1,
    cool: 1,
  },
  rain: {
    id: "rain",
    name: "Rain",
    grip: 0.75,
    gust: 0,
    heat: 0.8,
    cool: 1.3,
  },
  storm: {
    id: "storm",
    name: "Storm",
    grip: 0.66,
    gust: 26,
    heat: 0.75,
    cool: 1.4,
  },
  dusk: {
    id: "dusk",
    name: "Dusk",
    grip: 1,
    gust: 0,
    heat: 0.9,
    cool: 1.1,
  },
  heat: {
    id: "heat",
    name: "Heatwave",
    grip: 1,
    gust: 0,
    heat: 1.35,
    cool: 0.7,
  },
};
export const Qf = Object.keys(uo);
export function nearMiss(r) {
  ((r.nears = (r.nears || 0) + 1),
    (r.nearCd = 1.6),
    (r.surge = Math.min(1, r.surge + 0.12)),
    r.events.push({
      type: "near",
    }));
}
export function stepRacer(i, track, dt, time) {
  const s = i.stats,
    a = i.input;
  if (
    ((i.events.length = 0),
    (i.scrape = Math.max(0, i.scrape - dt * 4)),
    (i.invuln = Math.max(0, i.invuln - dt)),
    (i.ramCd = Math.max(0, i.ramCd - dt)),
    (i.nearCd = Math.max(0, i.nearCd - dt)),
    (i.ramT = Math.max(0, i.ramT - dt)),
    (i.padT = Math.max(0, i.padT - dt)),
    (i.jumpCd = Math.max(0, i.jumpCd - dt)),
    (i.h > 0 || i.vh > 0) &&
      ((i.vh -= hv * dt),
      (i.h += i.vh * dt),
      i.h <= 0 &&
        ((i.h = 0),
        (i.vh = 0),
        i.events.push({
          type: "land",
        }))),
    i.wrecked > 0)
  ) {
    ((i.wrecked -= dt),
      (i.vt = Math.max(0, i.vt - (i.blown ? 16 : 40) * dt)),
      (i.vn *= 0.9),
      H2(i, track, dt),
      wall(i, track, time, false),
      i.wrecked <= 0 &&
        ((i.wrecked = 0),
        (i.d = 0),
        (i.yaw = 0),
        (i.vn = 0),
        (i.vt = 22),
        (i.hull = s.hull * 0.6),
        (i.invuln = 2.2),
        (i.heat = 0),
        i.events.push({
          type: "respawn",
        })));
    return;
  }
  if ((i.finished && !i.coastOn) || i.eliminated) {
    ((i.vt = Math.max(0, i.vt - 18 * dt)), (i.vn *= 0.92), (i.yaw *= 0.9), H2(i, track, dt), wall(i, track, time, false));
    return;
  }
  const r = track.zone(i.s);
  i.over = r === "deep" && !s.canDive && !track.submerge;
  const o = i.over ? "skim" : r;
  ((i.zone = o),
    time - (i.lastDmgT || -9) > 4 && i.hull < s.hull && (i.hull = Math.min(s.hull, i.hull + 5 * dt)),
    i.limp && i.hull >= s.hull * 0.6 && (i.limp = 0));
  const l = o !== "land";
  ((i.diving = s.cls === "amphib" && o === "skim" && Math.abs(i.d) > track.width(i.s) / 2 - s.w / 2 + 0.4), (i.sub = o === "deep" || i.diving));
  const c = o !== "land";
  i.lvlCd = Math.max(0, (i.lvlCd || 0) - dt);
  const h = i.lvlCd <= 0;
  (c &&
    i.wasWet === false &&
    i.h < 0.6 &&
    h &&
    ((i.lvlCd = 0.6),
    i.events.push({
      type: "splash",
      power: Math.max(0, i.vt),
    }),
    (i.vt *= 0.87)),
    i.sub && i.wasSub === false && h
      ? ((i.lvlCd = 0.6),
        i.events.push({
          type: "plunge",
          power: Math.max(0, i.vt),
        }),
        (i.vt *= 0.9))
      : !i.sub &&
        i.wasSub === true &&
        h &&
        ((i.lvlCd = 0.6),
        i.events.push({
          type: "breach",
          power: Math.max(0, i.vt),
        })),
    (i.wasWet = c),
    (i.wasSub = i.sub));
  const u = i.diving ? s.deepMul * 1.04 : o === "deep" ? (track.submerge && !s.canDive ? 1 : s.deepMul) : o === "skim" ? s.skimMul : 1;
  let f = s.top * u,
    d = s.accel * (o === "deep" ? Math.min(1, u + 0.12) : 1),
    m = s.grip * (l ? s.waterGrip : 1);
  (i.wx && o !== "deep" && (m *= i.wx.grip),
    i.h > 0.05 && (m *= 0.25),
    a.jump &&
      i.h === 0 &&
      i.jumpCd <= 0 &&
      !i.diving &&
      ((i.vh = o === "deep" ? Jf * 0.8 : Jf),
      (i.h = 1e-3),
      (i.jumpCd = 1.1),
      i.events.push({
        type: "jump",
      })),
    (i.sig = Math.max(0, i.sig - dt)),
    s.cls === "bike"
      ? a.brake > 0.3 && forwardSpeed(i) > 20
        ? (i.kin = Math.min(1, i.kin + a.brake * 0.9 * dt))
        : i.kin > 0.25
          ? ((i.sig = 0.5 + i.kin * 1.3),
            (i.sigK = 1),
            i.events.push({
              type: "sig",
              kind: "burst",
            }),
            (i.kin = 0))
          : (i.kin = Math.max(0, i.kin - 0.5 * dt))
      : s.cls === "cruiser"
        ? a.drift && forwardSpeed(i) > 25 && Math.abs(a.steer) > 0.3
          ? (i.driftT = Math.min(2.2, i.driftT + dt))
          : (i.driftT > 0.6 &&
              ((i.sig = 0.5 + i.driftT * 0.6),
              (i.sigK = 1),
              i.events.push({
                type: "sig",
                kind: "drift",
              })),
            (i.driftT = 0))
        : s.cls === "twinjet" &&
          (Math.abs(a.steer) < 0.25 && a.throttle > 0.8 && !a.brake
            ? ((i.straightT = Math.min(4, i.straightT + dt)),
              i.straightT > 1.5 &&
                !i.spooled &&
                ((i.spooled = true),
                i.events.push({
                  type: "sig",
                  kind: "spool",
                })))
            : ((i.straightT = Math.max(0, i.straightT - dt * 3)), i.straightT < 1 && (i.spooled = false)),
          (f *= 1 + 0.02 * Math.max(0, i.straightT - 1))),
    i.sig > 0 && ((f *= 1.2), (d *= 2.2)),
    (i.abCd = Math.max(0, i.abCd - dt)),
    (i.abCd2 = Math.max(0, i.abCd2 - dt)),
    (i.shieldT = Math.max(0, i.shieldT - dt)));
  const b = (kind) => {
    const S = Ji[kind].cd * (s.abCd || 1) * (i.human < 0 ? 2 : 1);
    return (
      i.events.push({
        type: "ability",
        kind,
      }),
      kind === "shield"
        ? (i.shieldT = 3)
        : kind === "repair"
          ? ((i.hull = Math.min(s.hull, i.hull + s.hull * 0.35)), (i.limp = 0), (i.heat = Math.max(0, i.heat - 0.3)))
          : kind === "pulse"
            ? (i.pulse = true)
            : kind === "bolt"
              ? (i.bolt = 1)
              : kind === "corrode" && (i.corrT = 4),
      S
    );
  };
  if (
    (a.ability && i.ability && i.abCd <= 0 && (i.abCd = b(i.ability)),
    a.ability2 && i.ability2 && i.abCd2 <= 0 && ((i.abCd2 = b(i.ability2)), i.ability2 === "bolt" && (i.bolt = 2)),
    (i.inVent = false),
    o === "land" && track.vents)
  )
    for (const T of track.vents) {
      let S = i.s - T.s;
      if ((S > track.length / 2 && (S -= track.length), S < -track.length / 2 && (S += track.length), S > 0 && S < T.len && Math.abs(i.d - T.d) < T.half)) {
        i.inVent = true;
        break;
      }
    }
  const g = i.wx ? (i.wx.heat ?? 1) : 1,
    p = i.wx ? (i.wx.cool ?? 1) : 1;
  ((i.stun = Math.max(0, i.stun - dt)),
    (i.corrT = Math.max(0, i.corrT - dt)),
    i.inVent && i.h < 0.5 && (i.heat = Math.min(0.99, i.heat + 0.36 * g * dt)),
    (i.boosting = 0));
  let x = 1;
  if (
    (i.stun > 0
      ? ((d *= 0.35), (f *= 0.8))
      : a.overburn && a.throttle > 0.2
        ? ((i.boosting = 2), (x = 1.36 * (s.burnTop || 1)), (d *= 2.3), (i.heat += s.heatRate * g * dt))
        : a.surge &&
          i.surge > (i.wasSurge ? 0 : 0.1) &&
          !i.surgeOut &&
          a.throttle > 0.2 &&
          ((i.boosting = 1), (x = 1.17), (d *= 1.7), (i.surge = Math.max(0, i.surge - 0.23 * dt)), i.surge <= 0 && (i.surgeOut = true)),
    i.boosting !== 2 && (i.heat = Math.max(0, i.heat - 0.11 * (o === "deep" ? 1 : p) * (o === "deep" ? s.deepCool : o === "skim" ? 1.4 : 1) * dt)),
    i.boosting !== 1 && (i.surge = Math.min(1, i.surge + s.surgeRefill * dt)),
    i.surgeOut && !a.surge && (i.surgeOut = false),
    (i.wasSurge = i.boosting === 1),
    (i.topB = x >= (i.topB || 1) ? x : (i.topB || 1) + (x - (i.topB || 1)) * (1 - Math.exp(-dt / 0.45))),
    (f *= i.topB),
    i.padT > 0 && ((f *= 1.26), (d *= 2.4)),
    i.drafting && ((f *= 1 + 0.045 * s.draftMul), (i.surge = Math.min(1, i.surge + 0.12 * s.draftMul * dt))),
    i.inKelp && s.cls !== "amphib" && (f *= 0.72),
    i.heat >= 1)
  ) {
    ((i.heat = 1), wreck(i, time, "heat"));
    return;
  }
  let v = forwardSpeed(i),
    M = -i.vt * Math.sin(i.yaw) + i.vn * Math.cos(i.yaw);
  i.drifting = a.drift && v > 25;
  const k = s.cls === "skimmer" && v > 55 ? (o === "skim" ? 1.3 : 1.14) : 1;
  (k > 1 && o === "skim" && (m *= 1.25), (i.banking = k > 1 && Math.abs(a.steer) > 0.4));
  const P = ((s.turn * k * (i.drifting ? 1.5 : 1)) / (1 + v / 150)) * kh(v / 12, 0.25, 1) * (i.human >= 0 && !i.drifting ? 0.88 : 1);
  {
    const T = Math.abs(a.steer) < Math.abs(i.steerS || 0) && a.steer * (i.steerS || 0) >= 0,
      S = (0.09 + 0.15 * s.mass) * (T ? 0.5 : 1),
      y = 1 - Math.exp(-dt / S);
    i.steerS = (i.steerS || 0) + (a.steer - (i.steerS || 0)) * y;
  }
  i.yaw += -i.steerS * P * dt;
  const w = i.padT > 0 && !a.brake ? Math.max(a.throttle, 0.6) : a.throttle;
  (w > 0 && v < f && (v += d * w * (1 - (v / f) * (v / f) * 0.85) * dt),
    v > f && (v -= (v - f) * (l ? 2.2 : 1.4) * dt),
    (v -= v * (w > 0 ? 0.02 : 0.16) * dt),
    a.brake > 0 && (v = Math.max(0, v - (62 / Math.max(1, 0.55 + 0.45 * s.mass)) * a.brake * dt)),
    (v -= cv * track.slope(i.s) * 0.55 * dt),
    (v = Math.max(-4, v)),
    i.wx && i.wx.gust && o !== "deep" && (M += Math.sin(time * 0.9 + i.s * 4e-3) * Math.sin(time * 0.23) * i.wx.gust * dt),
    i.drifting && ((m *= 0.3), (i.surge = Math.min(1, i.surge + Math.abs(M) * 6e-3 * dt))),
    (M *= Math.exp(-m * dt)),
    a.ram &&
      i.ramCd <= 0 &&
      ((i.ramCd = 1.6),
      (i.ramT = 0.38),
      (i.ramDir = a.ram > 0 ? 1 : -1),
      (M += i.ramDir * 15),
      i.events.push({
        type: "ram",
      })),
    (i.vt = v * Math.cos(i.yaw) - M * Math.sin(i.yaw)),
    (i.vn = v * Math.sin(i.yaw) + M * Math.cos(i.yaw)),
    i.s,
    H2(i, track, dt),
    wall(i, track, time, true));
  for (const T of track.pads) {
    if (T.top ? !i.over : i.over) continue;
    let S = i.s - T.s;
    (S > track.length / 2 && (S -= track.length),
      S < -track.length / 2 && (S += track.length),
      Math.abs(S) < 5 &&
        Math.abs(i.d - T.d) < T.r + s.w / 2 &&
        i.padT < 0.9 &&
        ((i.padT = T.top ? 0.45 : 1.3),
        i.events.push({
          type: "pad",
        })));
  }
  if (((i.rampCd = Math.max(0, (i.rampCd || 0) - dt)), track.ramps && !i.over && !i.diving && i.rampCd <= 0 && i.h < 0.4))
    for (const T of track.ramps) {
      let S = i.s - T.s;
      if (
        (S > track.length / 2 && (S -= track.length),
        S < -track.length / 2 && (S += track.length),
        Math.abs(S) < T.len / 2 && Math.abs(i.d - T.d) < T.half + s.w / 2 && i.vt > 12)
      ) {
        ((i.rampCd = 2),
          (i.vh = 6.5 + Math.min(2, i.vt * 0.022)),
          (i.h = Math.max(i.h, 1e-3)),
          (i.padT = Math.max(i.padT, 1.7)),
          (i.jumpCd = Math.max(i.jumpCd, 0.4)),
          i.events.push({
            type: "ramp",
          }));
        break;
      }
    }
  i.inKelp = false;
  for (const T of track.hazards) {
    if (i.over) break;
    let S = i.s - T.s;
    (S > track.length / 2 && (S -= track.length), S < -track.length / 2 && (S += track.length));
    const y = i.d - T.d;
    if (T.type === "kelp") Math.abs(S) < 9 && Math.abs(y) < T.r && (i.inKelp = true);
    else if (!(Math.abs(S) < (T.r + s.len / 2) * FORGIVE && Math.abs(y) < (T.r + s.w / 2) * FORGIVE))
      Math.abs(S) < 2.5 && Math.abs(y) < T.r + s.w / 2 + 1.2 && i.vt > 45 && i.nearCd <= 0 && nearMiss(i);
    else if (i.invuln <= 0) {
      const power = Math.max(0, i.vt);
      (damage(i, 8 + power * 0.22, time, -1),
        (i.vt = -O4(power)),
        (i.vn = (y >= 0 ? 1 : -1) * 12),
        (i.d = T.d + (y >= 0 ? 1 : -1) * (T.r + s.w / 2 + 0.2)),
        (i.scrape = 1),
        i.events.push({
          type: "hit",
          power,
          kind: "rock",
          solid: true,
        }));
    }
  }
}
function H2(i, track, dt) {
  const n = track.kappa(i.s),
    s = (i.vt * dt) / kh(1 - i.d * n, 0.35, 3),
    a = n * s * (1 - (i.aid || 0));
  if (i.aid) {
    const h = Math.abs(i.d) - (track.width(i.s) / 2 - i.stats.w / 2 - 3.5);
    h > 0 && (i.vn -= Math.sign(i.d) * h * 9 * i.aid * dt);
  }
  const r = Math.cos(a),
    o = Math.sin(a),
    l = i.vt * r + i.vn * o,
    c = -i.vt * o + i.vn * r;
  ((i.vt = l),
    (i.vn = c),
    (i.yaw -= a),
    (i.yaw = kh(i.yaw, -1.35, 1.35)),
    (i.s += s),
    (i.d += i.vn * dt),
    i.s >= track.length
      ? ((i.s -= track.length),
        i.lap++,
        i.events.push({
          type: "lap",
        }))
      : i.s < 0 && ((i.s += track.length), i.lap--));
}
export function damage(r, amount, time, n) {
  if (r.invuln > 0 || r.wrecked > 0) return;
  if (r.shieldT > 0) {
    r.events.push({
      type: "blocked",
    });
    return;
  }
  const s = r.hull;
  ((r.hull -= amount),
    (r.lastDmgT = time),
    !r.limp &&
      r.hull > 0 &&
      r.hull < r.stats.hull * 0.4 &&
      s >= r.stats.hull * 0.4 &&
      ((r.limp = (r.id + Math.floor(time * 7)) % 2 ? 1 : -1),
      r.events.push({
        type: "limp",
        side: r.limp,
      })),
    n >= 0 && ((r.lastHitBy = n), (r.lastHitT = time)),
    r.hull <= 0 && ((r.hull = 0), wreck(r, time, "hull")));
}
export const O4 = (i) => Math.min(9, 4 + Math.max(0, i) * 0.07);
const fv = (i, e) => i.biome !== "ice" && i.zone(e) === "land" && i.elev(e) > 16;
export function wall(r, track, time, n) {
  const s = track.width(r.s) / 2 - r.stats.w / 2 + (r.stats.cls === "amphib" ? track.dive(r.s) : 0);
  if (Math.abs(r.d) <= s) return;
  const a = r.d > 0 ? 1 : -1;
  r.d = a * s;
  const power = r.vn * a;
  if (power > 0) {
    ((r.vn = -r.vn * 0.3), (r.vt *= 1 - Math.min(0.45, power * 0.011)), (r.yaw *= 0.55));
    const o = fv(track, r.s);
    (o && ((r.scrape = 1), (r.scrapeSide = a)),
      o &&
        n &&
        power > 7 &&
        (damage(r, (power - 7) * 0.9, time, -1),
        r.events.push({
          type: "hit",
          power,
          kind: "wall",
        })));
  }
}
export function collide(racers, track, time, ghost = false) {
  for (const a of racers)
    if (a.pulse) {
      a.pulse = false;
      for (const r of racers) {
        if (r === a || r.wrecked > 0 || r.eliminated || r.finished) continue;
        let o = r.s - a.s;
        (o > track.length / 2 && (o -= track.length), o < -track.length / 2 && (o += track.length));
        const l = r.d - a.d;
        if (Math.abs(o) < 16 && Math.abs(l) < 12) {
          const c = 1 - Math.hypot(o, l) / 20;
          ((r.vn += (((l >= 0 ? 1 : -1) * 16 * c) / r.stats.mass) * 0.8),
            (r.vt *= 1 - 0.18 * c),
            r.events.push({
              type: "hit",
              power: 14,
            }));
        }
      }
      a.pulsed = time;
    }
  const s = track.length;
  for (const a of racers) {
    if (a.bolt) {
      ((a.bolt2 = a.bolt === 2), (a.bolt = 0));
      let r = null,
        o = 70;
      for (const l of racers) {
        if (l === a || l.wrecked > 0 || l.eliminated || l.finished || !!l.sub != !!a.sub) continue;
        let c = l.s - a.s;
        (c > s / 2 && (c -= s), c < -s / 2 && (c += s), c > 0 && c < o && Math.abs(l.d - a.d) < 9 && ((o = c), (r = l)));
      }
      if (r) {
        if (r.shieldT > 0)
          r.events.push({
            type: "blocked",
          });
        else {
          const l = a.human < 0 ? 0.6 : 1;
          ((r.vt *= 1 - 0.28 * l),
            (r.stun = 1.2 * l),
            damage(r, 9 * l, time, a.id),
            r.events.push({
              type: "hit",
              power: 16,
            }));
        }
        a.events.push({
          type: "bolt",
          target: r.id,
        });
      } else
        (a.bolt2 ? (a.abCd2 *= 0.4) : (a.abCd *= 0.4),
          a.events.push({
            type: "bolt",
            target: -1,
          }));
    }
    if (a.corrT > 0 && a.wrecked <= 0)
      for (const r of racers) {
        if (r === a || r.wrecked > 0 || r.eliminated || r.finished || r.invuln > 0 || r.shieldT > 0 || !!r.sub != !!a.sub) continue;
        let o = r.s - a.s;
        (o > s / 2 && (o -= s),
          o < -s / 2 && (o += s),
          o < -1 && o > -24 && Math.abs(r.d - a.d) < 6 && (damage(r, 7 * L0, time, a.id), (r.heat = Math.min(0.95, r.heat + 0.3 * L0)), (r.corroded = 0.3)));
      }
  }
  for (const a of racers) a.drafting = false;
  for (let a = 0; a < racers.length; a++) {
    const r = racers[a];
    if (!(r.wrecked > 0 || r.eliminated))
      for (let o = a + 1; o < racers.length; o++) {
        const l = racers[o];
        if (l.wrecked > 0 || l.eliminated) continue;
        let c = l.s - r.s;
        (c > s / 2 && (c -= s), c < -s / 2 && (c += s));
        const h = l.d - r.d;
        if (Math.abs(h) < 3.2 && Math.abs(c) < 34 && Math.abs(c) > 4) {
          const M = c > 0 ? r : l;
          (c > 0 ? l : r).vt > 40 && (M.drafting = true);
        }
        if (ghost || r.finished || l.finished || r.invuln > 0 || l.invuln > 0 || !!r.sub != !!l.sub) continue;
        const u = ((r.stats.len + l.stats.len) / 2) * FORGIVE,
          f = ((r.stats.w + l.stats.w) / 2) * FORGIVE,
          d = u - Math.abs(c),
          m = f - Math.abs(h);
        if (d > 0 && m <= 0 && m > -1.1 && Math.abs(r.vt - l.vt) > 5) {
          const M = r.vt > l.vt ? r : l;
          M.nearCd <= 0 && M.wrecked <= 0 && nearMiss(M);
        }
        if (d <= 0 || m <= 0) continue;
        const b = r.stats.mass,
          g = l.stats.mass,
          p = b + g;
        let power;
        if (m < d) {
          const M = h >= 0 ? 1 : -1;
          if (((r.d -= M * m * (g / p)), (l.d += M * m * (b / p)), (power = (r.vn - l.vn) * M), power > 0)) {
            const k = (power * 1.5) / p;
            ((r.vn -= M * k * g), (l.vn += M * k * b));
          }
        } else {
          const M = c >= 0 ? 1 : -1;
          if (((r.s -= M * d * (g / p)), (l.s += M * d * (b / p)), r.s < 0 && (r.s = 0), l.s < 0 && (l.s = 0), (power = (r.vt - l.vt) * M), power > 0)) {
            const k = (power * 1.3) / p;
            ((r.vt -= M * k * g),
              (l.vt += M * k * b),
              power > 2 &&
                (r.events.push({
                  type: "bump",
                  power,
                  kind: "hull",
                }),
                l.events.push({
                  type: "bump",
                  power,
                  kind: "hull",
                })));
          }
        }
        const v = m < d;
        if (power > (v ? 3 : 6)) {
          const M = (v ? (power - 3) * 0.85 : Math.min(26, (power - 6) * 0.5)) * (time < 10 ? 0.25 : 1),
            k = v && r.ramT > 0,
            P = v && l.ramT > 0,
            w = k || P ? 1 : 0.5,
            T = r.boosting === 2 ? 1.5 : 1,
            S = l.boosting === 2 ? 1.5 : 1;
          (damage(l, T * w * M * b * (k ? 2.6 * r.stats.ramMul : 1) * (P ? l.stats.ramSelf : 1), time, r.id),
            damage(r, S * w * M * g * (P ? 2.6 * l.stats.ramMul : 1) * (k ? r.stats.ramSelf : 1), time, l.id),
            (r.scrape = l.scrape = 1),
            (r.scrapeSide = h >= 0 ? 1 : -1),
            (l.scrapeSide = -r.scrapeSide),
            r.events.push({
              type: "hit",
              power: power * 2,
              kind: "hull",
            }),
            l.events.push({
              type: "hit",
              power: power * 2,
              kind: "hull",
            }));
        }
      }
  }
}
export function pv(i, e, t) {
  if (!(!i || !t.buoys.length))
    for (const n of e) {
      if (n.finished || n.eliminated || n.wrecked > 0 || n.diving || n.h > 1.2) continue;
      const s = t.zone(n.s);
      if (s === "land" || (s === "deep" && !n.over)) continue;
      const a = Math.floor(n.s / 14);
      for (let r = a - 1; r <= a + 1; r++) {
        const o = t.buoyCell.get(r);
        if (o)
          for (const l of o) {
            if (i[l]) continue;
            const c = t.buoys[l];
            Math.abs(n.s - c.s) < (n.stats.len / 2) * FORGIVE + 0.5 &&
              Math.abs(n.d - c.d) < (n.stats.w / 2) * FORGIVE + 0.55 &&
              ((i[l] = 1),
              n.events.push({
                type: "buoy",
                i: l,
                power: Math.max(0, n.vt),
              }),
              (n.vt *= 0.975));
          }
      }
    }
}
export function mv(i, e, t = 1) {
  const n = [];
  let s = 0;
  for (let home = 260; home < i.length - 200; home += 170) {
    const r = i.zone(home);
    if (
      r === "skim" ||
      e() > 0.78 * t ||
      i.zone(home - 40) !== r ||
      i.zone(home + 40) !== r ||
      i.pads.some((l) => Math.abs(l.s - home) < 45) ||
      i.hazards.some((l) => Math.abs(l.s - home) < 45)
    )
      continue;
    const o = r === "land";
    (o && s++ % 3 !== 1) ||
      n.push({
        id: n.length,
        type: o ? "strider" : "maw",
        s: home,
        home,
        d: (e() - 0.5) * 6,
        dir: e() < 0.5 ? 1 : -1,
        speed: o ? 3.2 + e() * 2 : 4.2,
        r: o ? 1.7 : 9,
        tall: o ? 2.2 : 40,
        away: 0,
        lunge: 0,
        phase: e() * 6.28,
      });
  }
  {
    for (let a = n.length - 1; a >= 0; a--)
      if (n[a].type === "maw") {
        const r = n[a];
        n.some((o, l) => l < a && o.type === "maw" && Math.abs(o.s - r.s) < 700) && n.splice(a, 1);
      }
    n.forEach((a, r) => {
      a.id = r;
    });
  }
  return n;
}
export function gv(i, e, t, n, s) {
  const a = t.length;
  for (const r of i) {
    for (const l of e)
      if (l.pulsed === s && r.away <= 0) {
        let c = r.s - l.s;
        (c > a / 2 && (c -= a),
          c < -a / 2 && (c += a),
          Math.abs(c) < 40 &&
            ((r.away = 14),
            l.events.push({
              type: "kill",
              creature: r.type,
              cid: r.id,
            })));
      }
    if (r.away > 0) {
      ((r.away -= n), r.away <= 0 && ((r.away = 0), (r.d = r.dir * (t.width(r.s) / 2 - 1.6))));
      continue;
    }
    const o = t.width(r.s) / 2 - 1.6;
    if (r.type === "strider") ((r.d += r.dir * r.speed * n), Math.abs(r.d) > o && ((r.d = Math.sign(r.d) * o), (r.dir = -r.dir)));
    else {
      if (r.lo === void 0) {
        let g = 0,
          p = 0;
        for (; g < 1500 && t.zone(r.home - g - 10) === "deep";) g += 10;
        for (; p < 1500 && t.zone(r.home + p + 10) === "deep";) p += 10;
        ((r.lo = -Math.max(0, g - 40)), (r.hi = Math.max(0, p - 40)), (r.off = 0), (r.hitT = {}));
      }
      let l = null,
        c = 260,
        h = 0;
      for (const g of e) {
        if (g.wrecked > 0 || g.eliminated || g.over || g.finished || t.zone(g.s) !== "deep") continue;
        let p = g.s - r.s;
        (p > a / 2 && (p -= a), p < -a / 2 && (p += a), Math.abs(p) < c && ((c = Math.abs(p)), (l = g), (h = p)));
      }
      ((r.lunge = l ? 1 : 0), r.stall > 0 && (r.stall -= n));
      const u = r.stall > 0 ? 0 : l ? 0.6 * l.stats.top * (l.stats.deepMul || 1) : 6,
        f = l ? Math.max(r.lo, Math.min(r.hi, r.off + h)) : 0,
        d = Math.max(-u * n, Math.min(u * n, f - r.off));
      ((r.off += d), (r.s = (((r.home + r.off) % a) + a) % a), Math.abs(d) > 0.02 && (r.face = d > 0 ? 1 : -1));
      const m = l ? l.d : Math.sin(s * 0.5 + r.phase) * o * 0.7,
        b = (l ? 9 : r.speed) * n;
      ((r.d += Math.max(-b, Math.min(b, m - r.d))), (r.d = Math.max(-o, Math.min(o, r.d))));
    }
    for (const l of e) {
      if (l.wrecked > 0 || l.eliminated || l.finished || l.diving || l.over) continue;
      let c = l.s - r.s;
      (c > a / 2 && (c -= a), c < -a / 2 && (c += a));
      const h = l.d - r.d,
        u = l.ramT > 0 ? 1.6 : 0;
      if (!(Math.abs(c) > (r.r + l.stats.len / 2) * FORGIVE || Math.abs(h) > (r.r + l.stats.w / 2) * FORGIVE + u)) {
        if (l.ramT > 0) {
          ((r.away = 14),
            (l.surge = Math.min(1, l.surge + 0.25)),
            (l.score += 25),
            l.events.push({
              type: "kill",
              creature: r.type,
              cid: r.id,
            }));
          continue;
        }
        if (l.h > r.tall * 0.5) {
          (l.vaultC !== r.id || s - l.vaultT > 1) &&
            ((l.vaultC = r.id),
            (l.vaultT = s),
            (l.surge = Math.min(1, l.surge + 0.12)),
            l.events.push({
              type: "vault",
            }));
          continue;
        }
        if (!(Math.abs(h) > (r.r + l.stats.w / 2) * FORGIVE || l.invuln > 0)) {
          if (r.type === "maw") {
            if (s - (r.hitT[l.id] || -9) < 2.5) continue;
            ((r.hitT[l.id] = s),
              (r.stall = 1.2),
              damage(l, l.stats.hull * 0.25, s, -1),
              (l.vt *= 0.62),
              (l.vn += (h >= 0 ? 1 : -1) * 9),
              (l.scrape = 1),
              (l.scrapeSide = h >= 0 ? -1 : 1),
              l.events.push({
                type: "hit",
                power: Math.max(14, l.vt * 0.5),
                creature: r.type,
              }));
            continue;
          }
          (damage(l, 6 + Math.max(0, l.vt) * (r.type === "maw" ? 0.1 : 0.09), s, -1),
            (l.vt *= 0.62),
            (l.vn += (h >= 0 ? 1 : -1) * 7),
            (l.scrape = 1),
            (l.scrapeSide = h >= 0 ? -1 : 1),
            l.events.push({
              type: "hit",
              power: Math.max(8, l.vt * 0.5),
              creature: r.type,
            }),
            (r.away = 6));
        }
      }
    }
  }
}
