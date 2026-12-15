// Run structures layered over single events: the League Run campaign,
// curated Scenarios, and the Versus Tour. Pure logic, testable headless.
import { mulberry, POINTS, RIVAL_NAMES } from './race.js';
import { emptyLoadout, UPGRADE_IDS, UPGRADES, PART_IDS, PARTS, MAX_LEVEL, CLASSES, VEHICLES } from './vehicles.js';

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

export const STORY = {
  intro: 'Orren Shoals, far edge of the settled lanes. The Tidebreak League pays in hard credit and asks no questions. Juno Marrek has a hangar, a debt, and a seat for you.',
  beats: [
    'Juno: "Qualifier heat. Finish top four and the League gives us a berth. Wreck it and we are scrap dealers by sundown."',
    'Juno: "You are on the board. The Tidewardens noticed. So did Corvane Hale, and he does not share podiums."',
    'Juno: "Hale’s crew leaned on our parts supplier. Win credit on the course, I will find the parts myself."',
    'A Tidewarden steward offers a sponsor decal and a warning: the trench favours hulls built for it.',
    'Juno: "Two heats from the final. They will start hitting you on purpose now. Hit back."',
    'Juno: "Hale has not lost on Orren in three seasons. He brakes late into the coast switchback. Remember that."',
    'The Championship. Corvane Hale on the grid, the whole shoal watching. Juno: "Bring my ship home. First, preferably."',
  ],
  win: 'Hale’s streak ends on the Grand Loop. The debt is paid, the hangar is yours, and the League wants you off-world next season.',
  lose: 'The run ends here. Juno keeps the lights on, barely. The League takes new entries every tide.',
};

const EVENT_TITLES = { race: 'Circuit Heat', elimination: 'Cull Heat', takedown: 'Scrapyard Rules', timetrial: 'Qualifying Lap' };

function makeOption(rng, step, league = 'open') {
  const deep = league === 'deep';
  const final = step === 6;
  const modes = step < 1 ? ['race'] : step < 3 ? ['race', 'race', 'elimination', 'timetrial'] : ['race', 'race', 'elimination', 'takedown'];
  const mode = final ? 'race' : pick(rng, modes);
  const circuit = final ? (deep ? 'trench' : 'grand') : pick(rng, deep ? ['trench', 'trench', 'grand', 'canyon'] : ['canyon', 'trench', 'grand']);
  const classLock = deep ? 'amphib' : final ? null : rng() < 0.55 ? pick(rng, Object.keys(CLASSES)) : null;
  const difficulty = step < 2 ? 'easy' : 'normal';        // the final's threat is the rival, who always drives at 'hard'
  const target = final ? 1 : step < 2 ? 4 : 3;
  return {
    mode, circuit, reverse: !final && rng() < 0.3, classLock, difficulty, target,
    laps: mode === 'timetrial' ? 2 : circuit === 'grand' ? 2 : 3,
    reward: 320 + step * 70 + (mode !== 'race' ? 60 : 0),
    title: final ? (deep ? 'Deepwater Championship' : 'League Championship') : EVENT_TITLES[mode],
    final, seed: Math.floor(rng() * 1e9),
    aiLevel: final ? 1 : Math.min(2, Math.floor(step * 0.34)),       // the final is a duel with the rival, not a gear check
  };
}

export const LEAGUES = {
  open: { id: 'open', name: 'Tidebreak League', blurb: 'All classes. Seven events to the Championship on the Grand Loop.' },
  deep: { id: 'deep', name: 'Deepwater League', blurb: 'Divers only. Trench-heavy events, the final is run underwater.' },
};

export const TIERS = { relaxed: 'Relaxed', standard: 'Standard', fierce: 'Fierce' };
export function newRun(seed, coop = false, league = 'open', tier = 'standard') {
  const rng = mulberry(seed);
  const nodes = [];
  for (let i = 0; i < 7; i++) nodes.push(i === 6 ? [makeOption(rng, i, league)] : [makeOption(rng, i, league), makeOption(rng, i, league)]);
  return { kind: 'campaign', seed, coop, league, tier, step: 0, credits: 250, strikes: 3, loadout: emptyLoadout(), nodes, history: [], state: 'active', shop: null, rngState: Math.floor(rng() * 1e9) };
}

export function aiLoadoutFor(level) {
  const l = emptyLoadout();
  for (const u of ['engine', 'thruster', 'vanes']) l[u] = Math.min(MAX_LEVEL, level);
  return l;
}

/** race config for an option; humans = [{vehicle,name}] */
export function eventConfig(run, opt, humans) {
  const cfg = {
    circuit: opt.circuit, reverse: opt.reverse, mode: opt.mode, laps: opt.laps, difficulty: opt.difficulty,
    seed: opt.seed, fieldSize: 8, classLock: opt.classLock, team: run.kind !== 'tour' && humans.length > 1,
    aiLoadout: aiLoadoutFor(opt.aiLevel || 0),
    humans: humans.map((h, i) => ({ vehicle: h.vehicle, name: h.name, loadout: run.loadouts ? run.loadouts[i] : (opt.loadout || run.loadout) })),
  };
  if (run.roster) cfg.roster = run.roster;
  if (opt.final && run.kind === 'campaign') cfg.rival = { name: 'Corvane Hale', vehicle: run.league === 'deep' ? 'bulwark' : 'sunder', skill: 0.99 };
  if (run.kind === 'campaign' && run.tier === 'relaxed') {         // gentler field, stock rivals, Hale a tier down
    cfg.difficulty = 'easy'; cfg.aiLoadout = aiLoadoutFor(0); if (cfg.rival) { cfg.rival.diff = 'normal'; cfg.rival.skill = 1.0; }
  } else if (run.kind === 'campaign' && run.tier === 'fierce') {
    cfg.difficulty = opt.difficulty === 'easy' ? 'normal' : 'hard'; cfg.aiLoadout = aiLoadoutFor((opt.aiLevel || 0) + 1); if (cfg.rival) cfg.rival.skill = 1.05;
  }
  return cfg;
}

/** how a time-trial result maps to a "place" for target purposes */
export function trialPlace(track, bestLap) {
  if (!bestLap) return 8;
  const par = track.length / 82;            // a clean lap by an average machine
  const r = bestLap / par;
  return r < 0.94 ? 1 : r < 0.99 ? 2 : r < 1.04 ? 3 : r < 1.10 ? 4 : r < 1.2 ? 6 : 8;
}

export function teamPlace(results, track, mode) {
  const hs = results.filter(r => r.human >= 0);
  if (mode === 'timetrial') return Math.min(...hs.map(h => trialPlace(track, h.bestLap)));
  return Math.min(...hs.map(h => h.place));
}

export function rollShop(run) {
  const rng = mulberry(run.rngState + run.step * 977 + run.history.length * 31);
  const ups = UPGRADE_IDS.filter(u => run.loadout[u] < MAX_LEVEL).sort(() => rng() - 0.5).slice(0, 3)
    .map(u => ({ kind: 'upgrade', id: u, name: `${UPGRADES[u].name} Mk ${run.loadout[u] + 1}`, desc: UPGRADES[u].desc, cost: UPGRADES[u].cost + run.loadout[u] * 90 }));
  const parts = PART_IDS.filter(p => !run.loadout.parts.includes(p)).sort(() => rng() - 0.5).slice(0, 1)
    .map(p => ({ kind: 'part', id: p, name: PARTS[p].name, desc: PARTS[p].desc, cost: PARTS[p].cost }));
  return [...ups, ...parts];
}

export function buy(run, item, loadout = run.loadout) {
  if (run.credits < item.cost) return false;
  if (item.kind === 'upgrade') { if (loadout[item.id] >= MAX_LEVEL) return false; loadout[item.id]++; }
  else { if (loadout.parts.includes(item.id)) return false; loadout.parts.push(item.id); }
  run.credits -= item.cost; item.sold = true;
  return true;
}

/** apply a finished event to the campaign. returns { passed, place, earned } */
export function applyResult(run, opt, results, track) {
  const place = teamPlace(results, track, opt.mode);
  const passed = place <= opt.target;
  const earned = passed ? opt.reward + Math.max(0, 4 - place) * 60 : 80;
  run.credits += earned;
  run.history.push({ step: run.step, title: opt.title, place, passed });
  if (passed) {
    run.step++;
    if (run.step >= run.nodes.length) run.state = 'won';
    else run.shop = rollShop(run);
  } else {
    run.strikes--;
    if (run.strikes <= 0) run.state = 'lost';
  }
  return { passed, place, earned };
}

// ---- scenarios: short curated tours with fixed machines --------------------
export const SCENARIOS = [
  { id: 'deepwater', name: 'Deepwater Debut', pilot: 'Ysolde Kann', blurb: 'A salvage diver’s first League weekend. Divers only; the trench is your home water.',
    vehicle: 'pike', loadout: { ...emptyLoadout(), engine: 1, parts: ['heatsink'] },
    events: [
      { mode: 'timetrial', circuit: 'trench', laps: 2, target: 3, title: 'Trench Qualifying' },
      { mode: 'race', circuit: 'trench', laps: 3, classLock: 'amphib', difficulty: 'normal', target: 3, title: 'Diver Cup Heat' },
      { mode: 'race', circuit: 'grand', laps: 2, difficulty: 'normal', target: 3, title: 'Open Final' },
    ] },
  { id: 'glass', name: 'Glass Cannon', pilot: 'Dax Orrin', blurb: 'An over-tuned Skimmer with paper plating. Fast enough to win, if it survives.',
    vehicle: 'kestrel', loadout: { ...emptyLoadout(), engine: 3, thruster: 2, parts: ['slipcoil'] },
    events: [
      { mode: 'race', circuit: 'canyon', laps: 3, classLock: 'skimmer', difficulty: 'normal', target: 3, title: 'Skimmer Sprint' },
      { mode: 'elimination', circuit: 'canyon', reverse: true, difficulty: 'normal', target: 3, title: 'Canyon Cull' },
      { mode: 'race', circuit: 'grand', reverse: true, laps: 2, difficulty: 'hard', target: 3, title: 'Reverse Grand' },
    ] },
  { id: 'heavy', name: 'Heavy Weather', pilot: 'Brannoch Tull', blurb: 'A dock enforcer in a Twinjet. The League calls it racing. He calls it work.',
    vehicle: 'sunder', loadout: { ...emptyLoadout(), plating: 2, parts: ['ramplate'] },
    events: [
      { mode: 'takedown', circuit: 'canyon', difficulty: 'normal', target: 3, title: 'Dockside Brawl' },
      { mode: 'race', circuit: 'trench', reverse: true, laps: 3, difficulty: 'normal', target: 3, title: 'Trench Push' },
      { mode: 'takedown', circuit: 'grand', difficulty: 'hard', target: 2, title: 'Last Shift' },
    ] },
];

export function newScenario(id) {
  const sc = SCENARIOS.find(s => s.id === id);
  return { kind: 'scenario', id, step: 0, strikes: 2, loadout: JSON.parse(JSON.stringify(sc.loadout)), state: 'active', history: [], credits: 0,
           nodes: sc.events.map((e, i) => [{ difficulty: 'normal', laps: 3, reward: 0, seed: 1000 + i * 37 + id.length, ...e, final: i === sc.events.length - 1 }]) };
}

// ---- versus tour: points series for two players ---------------------------
export function newTour(seed, races = 4) {
  const rng = mulberry(seed);
  const plan = [];
  const circuits = ['canyon', 'trench', 'grand'];
  for (let i = 0; i < races; i++) {
    const mode = i === races - 1 ? 'race' : pick(rng, ['race', 'race', 'elimination', 'takedown']);
    const circuit = circuits[i % 3];
    plan.push([{ mode, circuit, reverse: rng() < 0.35, difficulty: 'normal', target: 8, reward: 0, laps: circuit === 'grand' ? 2 : 3,
      title: `Round ${i + 1}: ${EVENT_TITLES[mode]}`, seed: Math.floor(rng() * 1e9), aiLevel: Math.min(3, i), final: i === races - 1 }]);
  }
  const names = RIVAL_NAMES.slice().sort(() => rng() - 0.5), vs = VEHICLES.slice().sort(() => rng() - 0.5);
  const roster = Array.from({ length: 6 }, (_, i) => ({ name: names[i], vehicle: vs[i % vs.length].id }));
  return { kind: 'tour', seed, step: 0, nodes: plan, state: 'active', history: [], points: {}, credits: 0, roster,
           loadouts: [emptyLoadout(), emptyLoadout()], rngState: Math.floor(rng() * 1e9), picks: null };
}

export function applyTourResult(run, results) {
  for (const r of results) run.points[r.name] = (run.points[r.name] || 0) + (POINTS[r.place - 1] || 0);
  run.history.push({ step: run.step, results: results.map(r => ({ name: r.name, place: r.place, human: r.human })) });
  run.step++;
  if (run.step >= run.nodes.length) run.state = 'won';
  return standings(run);
}
export function standings(run) {
  return Object.entries(run.points).map(([name, pts]) => ({ name, pts })).sort((a, b) => b.pts - a.pts);
}
/** three free upgrade offers for a tour player between rounds */
export function tourOffers(run, player) {
  const rng = mulberry(run.rngState + run.step * 53 + player * 7);
  const l = run.loadouts[player];
  return UPGRADE_IDS.filter(u => l[u] < MAX_LEVEL).sort(() => rng() - 0.5).slice(0, 3)
    .map(u => ({ kind: 'upgrade', id: u, name: `${UPGRADES[u].name} Mk ${l[u] + 1}`, desc: UPGRADES[u].desc, cost: 0 }));
}
