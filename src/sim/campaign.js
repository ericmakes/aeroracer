import { CLASSES, VEHICLES, UPGRADES, UPGRADE_IDS, MAX_LEVEL, PARTS, PART_IDS, emptyLoadout } from "./vehicles.js";
import { POINTS, RIVAL_NAMES, mulberry } from "./race.js";

const Jo = (i, e) => e[Math.floor(i() * e.length)];
export const STORY = {
  intro:
    "Orren Shoals, far edge of the settled lanes. The Aeroracer League pays in hard credit and asks no questions. Juno Marrek has a hangar, a debt, and a seat for you.",
  beats: [
    'Juno: "Qualifier heat. Finish top six and the League gives us a berth. Wreck it and we are scrap dealers by sundown."',
    'Juno: "You are on the board. The Tidewardens noticed. So did Corvane Hale, and he does not share podiums."',
    'Juno: "Hale\u2019s crew leaned on our parts supplier. Win credit on the course, I will find the parts myself."',
    "A Tidewarden steward offers a sponsor decal and a warning: the trench favours hulls built for it.",
    'Juno: "Two heats from the final. They will start hitting you on purpose now. Hit back."',
    'Juno: "Hale has not lost on Orren in three seasons. He brakes late into the coast switchback. Remember that."',
    'The Championship. Corvane Hale on the grid, the whole shoal watching. Juno: "Bring my ship home. First, preferably."',
  ],
  win: "Hale\u2019s streak ends on the Grand Loop. The debt is paid, the hangar is yours, and the League wants you off-world next season.",
  lose: "The run ends here. Juno keeps the lights on, barely. The League takes new entries every tide.",
};
export const EVENT_TITLES = {
  race: "Circuit Heat",
  elimination: "Cull Heat",
  takedown: "Scrapyard Rules",
  timetrial: "Qualifying Lap",
};
export function makeOption(rng, step, league = "open") {
  const n = league === "deep",
    final = step === 6,
    a = step < 1 ? ["race"] : step < 3 ? ["race", "race", "elimination", "timetrial"] : ["race", "race", "elimination", "takedown"],
    mode = final ? "race" : Jo(rng, a),
    circuit = final
      ? n
        ? "trench"
        : league === "storm"
          ? "canyon"
          : "grand"
      : Jo(rng, n ? ["trench", "trench", "grand", "canyon"] : ["canyon", "trench", "grand"]),
    classLock = n ? "amphib" : final ? null : rng() < 0.55 ? Jo(rng, Object.keys(CLASSES)) : null,
    difficulty = step < 2 ? "easy" : "normal",
    target = final ? 1 : step === 0 ? 7 : step < 5 ? 4 : 3;
  return {
    mode,
    circuit,
    reverse: !final && rng() < 0.3,
    classLock,
    difficulty,
    target,
    laps: mode === "timetrial" || circuit === "grand" ? 2 : 3,
    reward: 320 + step * 70 + (mode !== "race" ? 60 : 0),
    title: final ? (n ? "Deepwater Championship" : league === "storm" ? "Stormfront Championship" : "League Championship") : EVENT_TITLES[mode],
    ...(league === "storm"
      ? {
          wx: Jo(rng, ["rain", "storm", "storm", "heat"]),
        }
      : {}),
    final,
    seed: Math.floor(rng() * 1e9),
    aiLevel: final ? 1 : Math.min(2, Math.floor(step * 0.25)),
  };
}
export const LEAGUES = {
  open: {
    id: "open",
    name: "Aeroracer League",
    blurb: "All classes. Seven events to the Championship on the Grand Loop.",
  },
  deep: {
    id: "deep",
    name: "Deepwater League",
    blurb: "Divers only. Trench-heavy events, the final is run underwater.",
  },
  storm: {
    id: "storm",
    name: "Stormfront League",
    blurb: "All classes. Every event is run in rain, storm or heatwave; the final is in the Canyon.",
  },
};
export const TIERS = {
  relaxed: "Relaxed",
  standard: "Standard",
  fierce: "Fierce",
};
export function newRun(seed, coop = false, league = "open", tier = "standard", core = "standard") {
  const a = mulberry(seed),
    nodes = [];
  for (let o = 0; o < 7; o++) nodes.push(o === 6 ? [makeOption(a, o, league)] : [makeOption(a, o, league), makeOption(a, o, league)]);
  return {
    kind: "campaign",
    seed,
    coop,
    league,
    tier,
    step: 0,
    credits: 250,
    strikes: 3,
    loadout: {
      ...emptyLoadout(),
      core,
    },
    nodes,
    history: [],
    state: "active",
    shop: null,
    rngState: Math.floor(a() * 1e9),
  };
}
function j2(i) {
  const e = emptyLoadout();
  for (const t of ["engine", "thruster", "vanes"]) e[t] = Math.min(MAX_LEVEL, i);
  return e;
}
export const V4 = (i) => i.wx || ["clear", "clear", "clear", "clear", "heat", "rain", "rain", "storm", "dusk", "dusk"][(i.seed >>> 3) % 10];
export function eventConfig(run, opt, humans) {
  const n = {
    circuit: opt.circuit,
    reverse: opt.reverse,
    mode: opt.mode,
    laps: opt.laps,
    difficulty: opt.difficulty,
    seed: opt.seed,
    fieldSize: 8,
    classLock: opt.classLock,
    team: run.kind !== "tour" && humans.length > 1,
    aiLoadout: j2(opt.aiLevel || 0),
    weather: V4(opt),
    humans: humans.map((s, a) => ({
      vehicle: s.vehicle,
      name: s.name,
      loadout: run.loadouts ? run.loadouts[a] : opt.loadout || run.loadout,
    })),
  };
  return (
    run.roster && (n.roster = run.roster),
    run.kind === "campaign" && (n.mercy = Math.max(0, 3 - run.strikes) * 0.03),
    opt.final &&
      run.kind === "campaign" &&
      (n.rival = {
        name: "Corvane Hale",
        vehicle: run.league === "deep" ? "bulwark" : run.league === "storm" ? "meridian" : "sunder",
        skill: 0.955,
      }),
    run.kind === "campaign" && run.tier === "relaxed"
      ? ((n.difficulty = "easy"), (n.aiLoadout = j2(0)), n.rival && ((n.rival.diff = "normal"), (n.rival.skill = 0.94)))
      : run.kind === "campaign" &&
        run.tier === "fierce" &&
        ((n.difficulty = opt.difficulty === "easy" ? "normal" : "hard"), (n.aiLoadout = j2((opt.aiLevel || 0) + 1)), n.rival && (n.rival.skill = 1.05)),
    n
  );
}
export function trialPlace(track, bestLap) {
  if (!bestLap) return 8;
  const t = track.length / 82,
    n = bestLap / t;
  return n < 0.94 ? 1 : n < 0.99 ? 2 : n < 1.04 ? 3 : n < 1.1 ? 4 : n < 1.2 ? 6 : 8;
}
export function teamPlace(results, track, mode) {
  const n = results.filter((s) => s.human >= 0);
  return Math.min(...(mode === "timetrial" ? n.map((s) => trialPlace(track, s.bestLap)) : n.map((s) => s.place)));
}
export function rollShop(run) {
  const e = mulberry(run.rngState + run.step * 977 + run.history.length * 31),
    t = UPGRADE_IDS.filter((s) => (run.loadout[s] || 0) < MAX_LEVEL)
      .sort(() => e() - 0.5)
      .slice(0, 3)
      .map((s) => ({
        kind: "upgrade",
        id: s,
        name: `${UPGRADES[s].name} Mk ${(run.loadout[s] || 0) + 1}`,
        desc: UPGRADES[s].desc,
        cost: UPGRADES[s].cost + (run.loadout[s] || 0) * 90,
      })),
    n = PART_IDS.filter((s) => !run.loadout.parts.includes(s))
      .sort(() => e() - 0.5)
      .slice(0, 1)
      .map((s) => ({
        kind: "part",
        id: s,
        name: PARTS[s].name,
        desc: PARTS[s].desc,
        cost: PARTS[s].cost,
      }));
  return [...t, ...n];
}
export function buy(run, item, loadout = run.loadout) {
  if (run.credits < item.cost) return false;
  if (item.kind === "upgrade") {
    if ((loadout[item.id] || 0) >= MAX_LEVEL) return false;
    loadout[item.id] = (loadout[item.id] || 0) + 1;
  } else {
    if (loadout.parts.includes(item.id)) return false;
    loadout.parts.push(item.id);
  }
  return ((run.credits -= item.cost), (item.sold = true), true);
}
export const X4 = {
  clean: {
    name: "Clean Run",
    desc: "finish without being wrecked",
    pay: 160,
    met: (i) => i.every((e) => e.wrecks === 0 && e.lapsDone > 0),
  },
  bounty: {
    name: "Bounty",
    desc: "wreck a rival",
    pay: 180,
    met: (i) => i.some((e) => e.takedowns >= 1),
  },
  daring: {
    name: "Daredevil",
    desc: "three near misses",
    pay: 140,
    met: (i) => i.some((e) => e.nears >= 3),
  },
  podium: {
    name: "Podium",
    desc: "finish in the top three",
    pay: 150,
    met: (i) => i.some((e) => e.place <= 3),
  },
};
export function j4(i) {
  if (i.mode === "timetrial") return "clean";
  const e = ["clean", "bounty", "daring"].concat(i.target > 3 ? ["podium"] : []);
  return e[(i.seed >>> 7) % e.length];
}
export function applyResult(run, opt, results, track) {
  const place = teamPlace(results, track, opt.mode),
    passed = place <= opt.target;
  let earned = passed ? opt.reward + Math.max(0, 4 - place) * 60 : 80;
  const o = run.kind === "campaign" || !run.kind ? j4(opt) : null,
    l = o && X4[o],
    contract = l
      ? {
          id: o,
          name: l.name,
          pay: l.pay,
          met: !!l.met(results.filter((h) => h.human >= 0)),
        }
      : null;
  return (
    contract && contract.met && (earned += contract.pay),
    (run.credits += earned),
    run.history.push({
      step: run.step,
      title: opt.title,
      place,
      passed,
    }),
    passed
      ? (run.step++, run.step >= run.nodes.length ? (run.state = "won") : (run.shop = rollShop(run)))
      : (run.strikes--, run.strikes <= 0 && (run.state = "lost")),
    {
      passed,
      place,
      earned,
      contract,
    }
  );
}
export const SCENARIOS = [
  {
    id: "deepwater",
    name: "Deepwater Debut",
    pilot: "Ysolde Kann",
    blurb: "A salvage diver\u2019s first League weekend. Divers only; the trench is your home water.",
    vehicle: "pike",
    loadout: {
      ...emptyLoadout(),
      engine: 1,
      parts: ["heatsink"],
    },
    events: [
      {
        mode: "timetrial",
        circuit: "trench",
        laps: 2,
        target: 3,
        title: "Trench Qualifying",
      },
      {
        mode: "race",
        circuit: "trench",
        laps: 3,
        classLock: "amphib",
        difficulty: "normal",
        target: 3,
        title: "Diver Cup Heat",
      },
      {
        mode: "race",
        circuit: "grand",
        laps: 2,
        difficulty: "normal",
        target: 3,
        title: "Open Final",
      },
    ],
  },
  {
    id: "glass",
    name: "Glass Cannon",
    pilot: "Dax Orrin",
    blurb: "An over-tuned Needle with paper plating. Fast enough to win, if it survives.",
    vehicle: "kestrel",
    loadout: {
      ...emptyLoadout(),
      engine: 3,
      thruster: 2,
      parts: ["slipcoil"],
    },
    events: [
      {
        mode: "race",
        circuit: "canyon",
        laps: 3,
        classLock: "bike",
        difficulty: "normal",
        target: 3,
        title: "Needle Sprint",
      },
      {
        mode: "elimination",
        circuit: "canyon",
        reverse: true,
        difficulty: "normal",
        target: 3,
        title: "Canyon Cull",
      },
      {
        mode: "race",
        circuit: "grand",
        reverse: true,
        laps: 2,
        difficulty: "hard",
        target: 3,
        title: "Reverse Grand",
      },
    ],
  },
  {
    id: "heavy",
    name: "Heavy Weather",
    pilot: "Brannoch Tull",
    blurb: "A dock enforcer in a Twinjet. The League calls it racing. He calls it work.",
    vehicle: "sunder",
    loadout: {
      ...emptyLoadout(),
      plating: 2,
      parts: ["ramplate"],
    },
    events: [
      {
        mode: "takedown",
        circuit: "canyon",
        difficulty: "normal",
        target: 3,
        title: "Dockside Brawl",
      },
      {
        mode: "race",
        circuit: "trench",
        reverse: true,
        laps: 3,
        difficulty: "normal",
        target: 3,
        title: "Trench Push",
      },
      {
        mode: "takedown",
        circuit: "grand",
        difficulty: "hard",
        target: 2,
        title: "Last Shift",
      },
    ],
  },
];
export function newScenario(i) {
  const e = SCENARIOS.find((t) => t.id === i);
  return {
    kind: "scenario",
    id: i,
    step: 0,
    strikes: 2,
    loadout: JSON.parse(JSON.stringify(e.loadout)),
    state: "active",
    history: [],
    credits: 0,
    nodes: e.events.map((t, n) => [
      {
        difficulty: "normal",
        laps: 3,
        reward: 0,
        seed: 1e3 + n * 37 + i.length,
        ...t,
        final: n === e.events.length - 1,
      },
    ]),
  };
}
export function newTour(seed, races = 4) {
  const t = mulberry(seed),
    nodes = [],
    s = ["canyon", "trench", "grand"];
  for (let l = 0; l < races; l++) {
    const mode = l === races - 1 ? "elimination" : Jo(t, ["race", "race", "elimination", "takedown"]),
      circuit = s[l % 3];
    nodes.push([
      {
        mode,
        circuit,
        reverse: t() < 0.35,
        difficulty: "normal",
        target: 8,
        reward: 0,
        laps: circuit === "grand" ? 2 : 3,
        title: l === races - 1 ? "Final: Knockout" : `Round ${l + 1}: ${EVENT_TITLES[mode]}`,
        seed: Math.floor(t() * 1e9),
        aiLevel: Math.min(3, l),
        final: l === races - 1,
      },
    ]);
  }
  const a = RIVAL_NAMES.slice().sort(() => t() - 0.5),
    r = VEHICLES.filter((l) => !l.secret).sort(() => t() - 0.5),
    roster = Array.from(
      {
        length: 6,
      },
      (l, c) => ({
        name: a[c],
        vehicle: r[c % r.length].id,
      }),
    );
  return {
    kind: "tour",
    seed,
    step: 0,
    nodes,
    state: "active",
    history: [],
    points: {},
    credits: 0,
    roster,
    loadouts: [emptyLoadout(), emptyLoadout()],
    rngState: Math.floor(t() * 1e9),
    picks: null,
  };
}
export function applyTourResult(run, results) {
  for (const t of results) run.points[t.name] = (run.points[t.name] || 0) + (POINTS[t.place - 1] || 0);
  return (
    run.history.push({
      step: run.step,
      results: results.map((t) => ({
        name: t.name,
        place: t.place,
        human: t.human,
      })),
    }),
    run.step++,
    run.step >= run.nodes.length && (run.state = "won"),
    standings(run)
  );
}
export function standings(run) {
  return Object.entries(run.points)
    .map(([e, pts]) => ({
      name: e,
      pts,
    }))
    .sort((e, t) => t.pts - e.pts);
}
export function tourOffers(run, player) {
  const t = mulberry(run.rngState + run.step * 53 + player * 7),
    n = run.loadouts[player];
  return UPGRADE_IDS.filter((s) => n[s] < MAX_LEVEL)
    .sort(() => t() - 0.5)
    .slice(0, 3)
    .map((s) => ({
      kind: "upgrade",
      id: s,
      name: `${UPGRADES[s].name} Mk ${n[s] + 1}`,
      desc: UPGRADES[s].desc,
      cost: 0,
    }));
}
