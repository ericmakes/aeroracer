// A single event: grid, countdown, rules for each mode, results.
import { buildTrack } from './track.js';
import { statsFor, VEHICLES, emptyLoadout, CLASSES } from './vehicles.js';
import { makeRacer, stepRacer, collide, DT, forwardSpeed, noInput } from './physics.js';
import { makeAI, driveAI } from './ai.js';

export const MODES = {
  race:        { id: 'race',        name: 'Race',        desc: 'First across the line after the set laps.' },
  elimination: { id: 'elimination', name: 'Elimination', desc: 'Last place is cut every 20 seconds.' },
  takedown:    { id: 'takedown',    name: 'Takedown',    desc: 'Score by wrecking rivals before time runs out.' },
  timetrial:   { id: 'timetrial',   name: 'Time Trial',  desc: 'Empty course. Best single lap counts.' },
};
export const MODE_IDS = Object.keys(MODES);
export const POINTS = [25, 18, 15, 12, 10, 8, 6, 4];

export const RIVAL_NAMES = ['Sael Varrow', 'Ibbo Trask', 'Maren Dusk', 'Kol Havrik', 'Yune Oster', 'Dagmar Pell', 'Rix Calloway', 'Teodric Vane', 'Lio Samarre'];

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * cfg: { circuit, reverse, mode, laps, difficulty, seed, fieldSize, team,
 *        humans: [{ vehicle, loadout, name }], classLock, aiLoadout, rival }
 */
export function createRace(cfg) {
  const track = buildTrack(cfg.circuit, !!cfg.reverse);
  const rng = mulberry(cfg.seed ?? 1);
  const mode = cfg.mode || 'race';
  const racers = [];
  const humans = cfg.humans || [];
  const field = mode === 'timetrial' ? humans.length : Math.max(humans.length, cfg.fieldSize ?? 8);
  const pool = VEHICLES.filter(v => !cfg.classLock || v.cls === cfg.classLock).sort(() => rng() - 0.5);
  const names = RIVAL_NAMES.slice().sort(() => rng() - 0.5);
  const nAI = field - humans.length;
  for (let i = 0; i < nAI; i++) {
    const fixed = cfg.roster && cfg.roster[i];        // tours keep the same rivals all series
    const v = fixed ? { id: fixed.vehicle } : pool[i % pool.length];
    const rival = cfg.rival && i === 0;
    const r = makeRacer(racers.length, statsFor(rival && cfg.rival.vehicle ? cfg.rival.vehicle : v.id, cfg.aiLoadout || emptyLoadout()), {
      name: rival ? cfg.rival.name : fixed ? fixed.name : names[i % names.length],
      ai: makeAI(rival ? (cfg.rival.diff || 'hard') : (cfg.difficulty || 'normal'), rng, (i % 3) - 1),
    });
    if (rival) { r.ai.skill *= cfg.rival.skill ?? 1.03; r.rival = true; }
    racers.push(r);
  }
  humans.forEach((h, i) => {
    racers.push(makeRacer(racers.length, statsFor(h.vehicle, h.loadout || emptyLoadout()), { name: h.name || `Player ${i + 1}`, human: i, team: cfg.team ? 0 : i,
      ai: cfg.autopilot ? makeAI(typeof cfg.autopilot === 'string' ? cfg.autopilot : 'hard', rng, 0) : null }));
  });
  if (mode === 'takedown') for (const r of racers) { r.stats = { ...r.stats, hull: r.stats.hull * 0.6 }; r.hull = r.stats.hull; }

  // grid: two columns, humans at the back (AI first in the array)
  racers.forEach((r, i) => {
    const row = Math.floor(i / 2), col = i % 2;          // staggered two-by-two: no hull sits beside or over another
    r.s = track.length - 14 - row * 11 - col * 5.5; r.d = (col ? -1 : 1) * Math.min(4.8, track.width(r.s) / 2 - 3);
    r.lap = -1;
  });
  if (mode === 'timetrial') racers.forEach((r, i) => { r.s = track.length - 12; r.d = (i ? -3.5 : 3.5) * (racers.length > 1 ? 1 : 0); });

  const race = {
    cfg, track, mode, racers, humans: racers.filter(r => r.human >= 0),
    laps: cfg.laps || track.defaultLaps,
    time: 0, countdown: 3.2, state: 'countdown', order: racers.slice(), feed: [],
    elimAt: 26, timeLimit: mode === 'takedown' ? 150 : mode === 'timetrial' ? 0 : 0, over: false, endTimer: 0,
    acc: 0, tickN: 0, ghost: cfg.ghost || null,
  };
  rank(race);
  return race;
}

function rank(race) {
  const { mode } = race;
  const arr = race.racers.slice();
  if (mode === 'takedown') arr.sort((a, b) => b.score - a.score || b.progress() - a.progress());
  else if (mode === 'timetrial') arr.sort((a, b) => (a.bestLap || 1e9) - (b.bestLap || 1e9));
  else arr.sort((a, b) => {
    if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
    if (a.eliminated && b.eliminated) return b.elimOrder - a.elimOrder;
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    return b.progress() - a.progress();
  });
  race.order = arr;
  arr.forEach((r, i) => { r.place = i + 1; });
}

function say(race, text, who = -1) { race.feed.push({ t: race.time, text, who }); if (race.feed.length > 40) race.feed.shift(); }

/** advance by one fixed tick. inputs: per-human input objects, index = human slot */
export function tick(race, inputs) {
  const { track, racers } = race, dt = DT;
  if (race.state === 'countdown') {
    race.countdown -= dt;
    for (const r of racers) r.events.length = 0;
    if (race.countdown <= 0) { race.state = 'racing'; for (const r of racers) r.lapStart = 0; }
    return;
  }
  if (race.state === 'done') return;
  race.time += dt;

  let lead = null;
  for (const r of racers) { r.progressM = r.lap * track.length + r.s; if (r.human >= 0 && !r.eliminated) lead = lead == null ? r.progressM : Math.max(lead, r.progressM); }
  for (const r of racers) {
    if (r.human >= 0 && !race.cfg.autopilot) { const inp = inputs[r.human]; r.input = inp ? inp : noInput(); }
    else if (!r.finished && !r.eliminated && r.wrecked <= 0) driveAI(r, track, racers, dt, lead);
    stepRacer(r, track, dt, race.time);
  }
  collide(racers, track, race.time, race.mode === 'timetrial');

  for (const r of racers) {
    if (r.fev.length > 48) r.fev.length = 0;
    for (const e of r.events) {
      r.fev.push(e);                     // per-frame copy for the renderer and audio
      if (e.type === 'lap' && !r.finished && r.lap >= 1) {
        r.lastLap = race.time - r.lapStart; r.lapStart = race.time;
        if (!r.bestLap || r.lastLap < r.bestLap) { r.bestLap = r.lastLap; if (r.trace.length > 20) r.bestTrace = r.trace; }
        r.trace = [];
        if (race.mode === 'race' && r.lap >= race.laps) { r.finished = true; r.finishTime = race.time; say(race, `${r.name} finishes`, r.id); }
        if (race.mode === 'timetrial' && r.lap >= race.laps) { r.finished = true; r.finishTime = race.time; }
      } else if (e.type === 'lap' && r.lap === 0) { r.lapStart = race.time; r.trace = []; }
      else if (e.type === 'wreck') {
        if (e.by >= 0 && racers[e.by]) {
          const k = racers[e.by]; k.takedowns++; k.score += 100; k.surge = 1;
          say(race, `${k.name} took down ${r.name}`, k.id);
        } else say(race, e.cause === 'heat' ? `${r.name} blew the engine` : `${r.name} wrecked`, r.id);
        if (race.mode === 'takedown') r.score = Math.max(0, r.score - 25);
      }
    }
  }

  if (race.mode === 'elimination' && race.time >= race.elimAt) {
    rank(race);
    const alive = race.order.filter(r => !r.eliminated);
    if (alive.length > 1) {
      const out = alive[alive.length - 1];
      out.eliminated = true; out.elimOrder = alive.length; out.finishTime = race.time;
      say(race, `${out.name} eliminated`, out.id);
      race.elimAt += 20;
    }
    const left = race.racers.filter(r => !r.eliminated);
    if (left.length === 1) { left[0].finished = true; left[0].finishTime = race.time; left[0].elimOrder = 1; }
  }
  rank(race);
  race.tickN++;
  for (const r of race.humans) {
    if (r.prevPlace && r.place < r.prevPlace && race.time > 4 && !r.finished && r.wrecked <= 0 && race.mode !== 'timetrial') r.fev.push({ type: 'overtake' });
    r.prevPlace = r.place;
    if (r.finished && !r.finFlag) { r.finFlag = true; r.fev.push({ type: 'finish', place: r.place }); }
    // 20 Hz trace of the current time-trial lap, kept as the ghost if it turns out to be the best
    if (race.mode === 'timetrial' && r.lap >= 0 && !r.finished && race.tickN % 6 === 0) r.trace.push(Math.round(r.s * 100) / 100, Math.round(r.d * 100) / 100, Math.round(r.yaw * 1000) / 1000);
  }

  // end conditions
  const hs = race.humans;
  let end = false;
  if (race.mode === 'takedown') end = race.time >= race.timeLimit;
  else if (race.mode === 'elimination') end = racers.filter(r => !r.eliminated).length <= 1 || hs.every(h => h.eliminated);
  else end = hs.length ? hs.every(h => h.finished) : racers.every(r => r.finished);
  if (!end && (race.mode === 'race' || race.mode === 'timetrial')) {
    // nobody is held hostage: 45s after the first player finishes, or 60s after the winner
    // if no player has finished at all (idle pad, walked away)
    if (hs.some(h => h.finished)) { race.endTimer += dt; if (race.endTimer > 45) end = true; }
    else if (racers.some(r => r.finished)) { race.idleTimer = (race.idleTimer || 0) + dt; if (race.idleTimer > 60) end = true; }
    else if (race.mode === 'timetrial' && race.time > 300) end = true;
  }
  if (race.time > 900) end = true;
  if (end) finish(race);
}

function finish(race) {
  race.state = 'done'; race.over = true;
  rank(race);
  const L = race.track.length;
  // unfinished racers keep their running order behind the finishers
  // racers still on course when the event ends are classified in running order with a
  // projected time from their average pace, so the table never reads as a wall of DNFs
  const project = (r) => { const prog = Math.max(1, r.lap * L + r.s + L), pace = prog / Math.max(1, race.time); return race.time + Math.max(0, (race.laps + 1) * L - prog) / Math.max(25, pace); };
  let last = 0;
  race.results = race.order.map((r, i) => ({
    id: r.id, name: r.name, human: r.human, team: r.team, place: i + 1, vehicle: r.stats.vehicle,
    time: (last = r.finished ? r.finishTime : race.mode === 'race' ? Math.max(last + 0.05, project(r)) : 0), projected: !r.finished, bestLap: r.bestLap, takedowns: r.takedowns, wrecks: r.wrecks, score: r.score,
    points: POINTS[i] || 0, lapsDone: Math.max(0, r.lap), prog: r.lap * L + r.s, trace: r.human >= 0 ? r.bestTrace : null,
  }));
}

/** run whole frames: advance by dt seconds of wall time in fixed ticks */
export function advance(race, dtReal, inputs) {
  race.acc += Math.min(dtReal, 0.1);
  let n = 0;
  while (race.acc >= DT && n < 14) { tick(race, inputs); race.acc -= DT; n++; }
  if (n >= 14) race.acc = 0;
}

export { forwardSpeed, CLASSES };
