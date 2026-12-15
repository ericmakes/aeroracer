import { buildTrack } from "./track.js";
import { VEHICLES, emptyLoadout, statsFor } from "./vehicles.js";
import { L0, noInput, makeRacer, uo, stepRacer, collide, pv, mv, gv } from "./physics.js";
import { xv, vv } from "./dangers.js";
import { makeAI, driveAI, yv } from "./ai.js";

export const MODES = {
  race: {
    id: "race",
    name: "Race",
    desc: "First across the line after the set laps.",
  },
  elimination: {
    id: "elimination",
    name: "Elimination",
    desc: "Last place is cut every 20 seconds.",
  },
  takedown: {
    id: "takedown",
    name: "Takedown",
    desc: "Score by wrecking rivals before time runs out.",
  },
  timetrial: {
    id: "timetrial",
    name: "Time Trial",
    desc: "Empty course. Best single lap counts.",
  },
};
export const MODE_IDS = Object.keys(MODES);
export const POINTS = [25, 18, 15, 12, 10, 8, 6, 4];
export const RIVAL_NAMES = [
  "Sael Varrow",
  "Ibbo Trask",
  "Maren Dusk",
  "Kol Havrik",
  "Yune Oster",
  "Dagmar Pell",
  "Rix Calloway",
  "Teodric Vane",
  "Lio Samarre",
  "Brannoch Tye",
  "Isolde Marr",
  "Quill Anders",
];
export function mulberry(seed) {
  let e = seed >>> 0;
  return () => {
    ((e |= 0), (e = (e + 1831565813) | 0));
    let t = Math.imul(e ^ (e >>> 15), 1 | e);
    return ((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}
export function createRace(cfg) {
  const track = buildTrack(cfg.circuit, !!cfg.reverse),
    t = mulberry(cfg.seed ?? 1),
    mode = cfg.mode || "race",
    racers = [],
    a = cfg.humans || [],
    r = mode === "timetrial" ? a.length : Math.max(a.length, cfg.fieldSize ?? 8),
    o = VEHICLES.filter((u) => !u.secret && (!cfg.classLock || u.cls === cfg.classLock)).sort(() => t() - 0.5),
    l = RIVAL_NAMES.slice().sort(() => t() - 0.5),
    c = r - a.length;
  for (let u = 0; u < c; u++) {
    const f = cfg.roster && cfg.roster[u],
      d = f
        ? {
            id: f.vehicle,
          }
        : o[u % o.length],
      m = cfg.rival && u === 0,
      b = makeRacer(racers.length, statsFor(m && cfg.rival.vehicle ? cfg.rival.vehicle : d.id, cfg.aiLoadout || emptyLoadout()), {
        name: m ? cfg.rival.name : f ? f.name : l[u % l.length],
        ai: makeAI(m ? cfg.rival.diff || "hard" : cfg.difficulty || "normal", t, (u % 3) - 1),
      });
    (yv(
      b.ai,
      ["clean", "rammer", "blocker", "charger", "clean", "rammer", "charger", "blocker", "clean", "charger", "rammer", "blocker"][
        RIVAL_NAMES.indexOf(b.name) >= 0 ? RIVAL_NAMES.indexOf(b.name) : u % 12
      ],
    ),
      m && ((b.ai.skill *= cfg.rival.skill ?? 1.03), (b.rival = true)),
      cfg.mercy && (b.ai.skill *= 1 - cfg.mercy),
      b.ai.burn > 0.3 &&
        mode !== "timetrial" &&
        (b.ability = {
          rammer: "pulse",
          blocker: "corrode",
          charger: "bolt",
          clean: "shield",
        }[b.ai.style]),
      racers.push(b));
  }
  if (
    (a.forEach((u, human) => {
      (racers.push(
        makeRacer(racers.length, statsFor(u.vehicle, u.loadout || emptyLoadout()), {
          name: u.name || `Player ${human + 1}`,
          human,
          team: cfg.team ? 0 : human,
          ability: u.ability || null,
          ability2: u.ability2 || null,
          ai: cfg.autopilot ? makeAI(typeof cfg.autopilot == "string" ? cfg.autopilot : "hard", t, 0) : null,
        }),
      ),
        (racers[racers.length - 1].aid = cfg.autopilot
          ? 0
          : (cfg.aid ??
            {
              easy: 0.6,
              normal: 0.45,
              hard: 0.2,
            }[cfg.difficulty || "normal"] ??
            0.45)));
    }),
    mode === "takedown")
  )
    for (const u of racers)
      ((u.stats = {
        ...u.stats,
        hull: u.stats.hull * 0.6,
      }),
        (u.hull = u.stats.hull));
  if (
    (racers.forEach((u, f) => {
      const d = Math.floor(f / 2),
        m = f % 2;
      ((u.s = track.length - 14 - d * 11 - m * 5.5), (u.d = (m ? -1 : 1) * Math.min(4.8, track.width(u.s) / 2 - 3)), (u.lap = -1));
    }),
    a.length === 2 && cfg.gridFlip)
  ) {
    const u = racers[racers.length - 2],
      f = racers[racers.length - 1],
      d = u.s,
      m = u.d;
    ((u.s = f.s), (u.d = f.d), (f.s = d), (f.d = m));
  }
  mode === "timetrial" &&
    racers.forEach((u, f) => {
      ((u.s = track.length - 12), (u.d = (f ? -3.5 : 3.5) * (racers.length > 1 ? 1 : 0)));
    });
  const h = {
    cfg,
    track,
    mode,
    racers,
    humans: racers.filter((u) => u.human >= 0),
    laps: cfg.laps || track.defaultLaps,
    time: 0,
    countdown: 3.2,
    state: "countdown",
    order: racers.slice(),
    feed: [],
    elimAt: 26,
    timeLimit: mode === "takedown" ? 150 : 0,
    over: false,
    endTimer: 0,
    acc: 0,
    tickN: 0,
    ghost: cfg.ghost || null,
    weather: uo[cfg.weather] || uo.clear,
    creatures: mode === "timetrial" || cfg.wildlife === false ? [] : mv(track, t, 1),
    buoysDown: new Uint8Array(track.buoys.length),
  };
  for (const u of racers) u.wx = h.weather;
  return (cfg.dangers === true && mode !== "timetrial" && (h.dangers = xv(track, cfg.seed || 1, cfg, h.creatures)), rank(h), h);
}
export function rank(race) {
  const { mode } = race,
    t = race.racers.slice();
  (mode === "takedown"
    ? t.sort((n, s) => s.score - n.score || s.progress() - n.progress())
    : mode === "timetrial"
      ? t.sort((n, s) => (n.bestLap || 1e9) - (s.bestLap || 1e9))
      : t.sort((n, s) =>
          n.eliminated !== s.eliminated
            ? n.eliminated
              ? 1
              : -1
            : n.eliminated && s.eliminated
              ? s.elimOrder - n.elimOrder
              : n.finished && s.finished
                ? n.finishTime - s.finishTime
                : n.finished !== s.finished
                  ? n.finished
                    ? -1
                    : 1
                  : s.progress() - n.progress(),
        ),
    (race.order = t),
    t.forEach((n, s) => {
      n.place = s + 1;
    }));
}
function say(race, text, who = -1) {
  (race.feed.push({
    t: race.time,
    text,
    who,
  }),
    race.feed.length > 40 && race.feed.shift());
}
export function tick(race, inputs) {
  const { track, racers } = race,
    s = L0;
  if (race.state === "countdown") {
    race.countdown -= s;
    for (const c of racers) c.events.length = 0;
    if (race.countdown <= 0) {
      race.state = "racing";
      for (const c of racers) c.lapStart = 0;
    }
    return;
  }
  if (race.state === "done" && !race.coast) return;
  const a = race.state === "done";
  if (a) for (const c of racers) ((c.coastOn = true), (c.invuln = Math.max(c.invuln, 0.5)), (c.heat = Math.min(c.heat, 0.6)));
  race.time += s;
  let r = null;
  for (const c of racers)
    ((c.progressM = c.lap * track.length + c.s), c.human >= 0 && !c.eliminated && (r = r == null ? c.progressM : Math.max(r, c.progressM)));
  for (const c of racers) {
    if (c.human >= 0 && !race.cfg.autopilot && c.finished && !a && race.humans.length > 1 && !c.eliminated)
      ((c.coastOn = true),
        (c.ai ||= makeAI("normal", Math.random, 0)),
        (c.invuln = Math.max(c.invuln, 0.5)),
        (c.heat = Math.min(c.heat, 0.6)),
        c.wrecked <= 0 && driveAI(c, track, racers, s, r, race.dangers ? race.dangers.obs : race.creatures));
    else if (c.human >= 0 && !race.cfg.autopilot) {
      const h = inputs[c.human];
      c.input = h || noInput();
    } else (a || !c.finished) && !c.eliminated && c.wrecked <= 0 && driveAI(c, track, racers, s, r, race.dangers ? race.dangers.obs : race.creatures);
    stepRacer(c, track, s, race.time);
  }
  (collide(racers, track, race.time, race.mode === "timetrial"),
    race.dangers && vv(race, s),
    race.creatures.length && gv(race.creatures, racers, track, s, race.time),
    pv(race.buoysDown, racers, track));
  for (const c of racers) {
    c.fev.length > 48 && (c.fev.length = 0);
    for (const h of c.events)
      if ((c.fev.push(h), h.type === "lap" && !c.finished && c.lap >= 1))
        ((c.lastLap = race.time - c.lapStart),
          (c.lapStart = race.time),
          (!c.bestLap || c.lastLap < c.bestLap) && ((c.bestLap = c.lastLap), c.trace.length > 20 && (c.bestTrace = c.trace)),
          (c.trace = []),
          race.mode === "race" && c.lap >= race.laps && ((c.finished = true), (c.finishTime = race.time), say(race, `${c.name} finishes`, c.id)),
          race.mode === "timetrial" && c.lap >= race.laps && ((c.finished = true), (c.finishTime = race.time)));
      else if (h.type === "lap" && c.lap === 0) ((c.lapStart = race.time), (c.trace = []));
      else if (h.type === "wreck") {
        if (h.by >= 0 && racers[h.by]) {
          const u = racers[h.by];
          (u.takedowns++,
            (u.score += 100),
            (u.surge = 1),
            u.fev.push({
              type: "takedown",
              victim: c.id,
            }),
            say(race, `${u.name} took down ${c.name}`, u.id));
        } else say(race, h.cause === "heat" ? `${c.name} blew the engine` : `${c.name} wrecked`, c.id);
        race.mode === "takedown" && (c.score = Math.max(0, c.score - 25));
      }
  }
  if (a) {
    race.tickN++;
    return;
  }
  if (race.mode === "elimination" && race.time >= race.elimAt) {
    rank(race);
    const c = race.order.filter((u) => !u.eliminated);
    if (c.length > 1) {
      let u = c[c.length - 1];
      (race.humans.length > 1 && c.length === racers.length && u.human >= 0 && (u = [...c].reverse().find((f) => f.human < 0) || u),
        (u.eliminated = true),
        (u.elimOrder = c.length),
        (u.finishTime = race.time),
        say(race, `${u.name} eliminated`, u.id),
        (race.elimAt += 20));
    }
    const h = race.racers.filter((u) => !u.eliminated);
    h.length === 1 && ((h[0].finished = true), (h[0].finishTime = race.time), (h[0].elimOrder = 1));
  }
  (rank(race), race.tickN++);
  for (const c of race.humans)
    (c.prevPlace &&
      c.place < c.prevPlace &&
      race.time > 4 &&
      !c.finished &&
      c.wrecked <= 0 &&
      race.mode !== "timetrial" &&
      c.fev.push({
        type: "overtake",
      }),
      (c.prevPlace = c.place),
      c.finished &&
        !c.finFlag &&
        ((c.finFlag = true),
        c.fev.push({
          type: "finish",
          place: c.place,
        })),
      race.mode === "timetrial" &&
        c.lap >= 0 &&
        !c.finished &&
        race.tickN % 6 === 0 &&
        c.trace.push(Math.round(c.s * 100) / 100, Math.round(c.d * 100) / 100, Math.round(c.yaw * 1e3) / 1e3));
  const o = race.humans;
  let l = false;
  (race.mode === "takedown"
    ? (l = race.time >= race.timeLimit)
    : race.mode === "elimination"
      ? (l = racers.filter((c) => !c.eliminated).length <= 1 || o.every((c) => c.eliminated))
      : (l = o.length ? o.every((c) => c.finished) : racers.every((c) => c.finished)),
    !l &&
      (race.mode === "race" || race.mode === "timetrial") &&
      (o.some((c) => c.finished)
        ? ((race.endTimer += s), race.endTimer > 45 && (l = true))
        : racers.some((c) => c.finished)
          ? ((race.idleTimer = (race.idleTimer || 0) + s), race.idleTimer > 60 && (l = true))
          : race.mode === "timetrial" && race.time > 300 && (l = true)),
    race.time > 900 && (l = true),
    l && finish(race));
}
export function finish(race) {
  ((race.state = "done"), (race.over = true), rank(race));
  const e = race.track.length,
    t = (s) => {
      const a = Math.max(1, s.lap * e + s.s + e),
        r = a / Math.max(1, race.time);
      return race.time + Math.max(0, (race.laps + 1) * e - a) / Math.max(25, r);
    };
  let n = 0;
  race.results = race.order.map((s, a) => ({
    id: s.id,
    name: s.name,
    human: s.human,
    team: s.team,
    place: a + 1,
    vehicle: s.stats.vehicle,
    time: (n = s.finished ? s.finishTime : race.mode === "race" ? Math.max(n + 0.05, t(s)) : 0),
    projected: !s.finished,
    bestLap: s.bestLap,
    takedowns: s.takedowns,
    wrecks: s.wrecks,
    nears: s.nears || 0,
    score: s.score,
    points: POINTS[a] || 0,
    lapsDone: Math.min(race.laps, Math.max(0, s.lap)),
    prog: s.lap * e + s.s,
    trace: s.human >= 0 ? s.bestTrace : null,
  }));
}
export function advance(race, dtReal, inputs) {
  race.acc += Math.min(dtReal, 0.1);
  let n = 0;
  for (; race.acc >= L0 && n < 14;) (tick(race, inputs), (race.acc -= L0), n++);
  n >= 14 && (race.acc = 0);
}
