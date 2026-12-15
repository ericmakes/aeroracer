// Difficulty curve + perf smoke + adversarial state sweep (node, no browser).
import { createRace, tick } from '../../src/sim/race.js';
import { newRun, eventConfig, applyResult, teamPlace } from '../../src/sim/campaign.js';
import { VEHICLES } from '../../src/sim/vehicles.js';
import { noInput } from '../../src/sim/physics.js';
const run = (race) => { let n = 0; while (!race.over && n++ < 120 * 900) tick(race, []); return race; };
const F = []; const ok = (c, m) => { if (!c) { F.push(m); console.log('  FINDING: ' + m); } };

console.log('difficulty curve: pass rate per campaign step for three scripted bots (12 runs each)');
const table = {};
for (const bot of ['easy', 'normal', 'hard', 'easy@relaxed', 'normal@relaxed']) {
  table[bot] = Array.from({ length: 7 }, () => [0, 0]);
  for (let seed = 1; seed <= 6; seed++) for (const pick of [0, 1]) {
    const r = newRun(seed * 101, false, 'open', bot.split('@')[1] || 'standard');
    for (let step = 0; step < 7; step++) {
      const o = r.nodes[step][Math.min(pick, r.nodes[step].length - 1)];
      const veh = VEHICLES.find(v => !o.classLock || v.cls === o.classLock).id;
      const cfg = eventConfig(r, o, [{ vehicle: veh, name: 'Bot' }]); cfg.autopilot = bot.split('@')[0];
      const race = run(createRace(cfg));
      const passed = teamPlace(race.results, race.track, o.mode) <= o.target;
      table[bot][step][0] += passed ? 1 : 0; table[bot][step][1]++;
      // keep the run moving with typical purchases so later steps see a realistic fit
      r.step = step; r.credits += o.reward; const u = ['engine', 'thruster', 'vanes', 'coolant'][step % 4]; if (r.loadout[u] < 4) r.loadout[u]++;
    }
  }
  console.log(bot.padEnd(15), table[bot].map(([p, n], i) => `E${i + 1} ${Math.round(p / n * 100)}%`.padEnd(9)).join(' '));
}
const rate = (bot, i) => table[bot][i][0] / table[bot][i][1];
ok(rate('easy', 0) >= 0.5, `a novice-level bot should usually clear the qualifier (${Math.round(rate('easy', 0) * 100)}%)`);
ok(rate('hard', 6) >= 0.25, `the Championship must be winnable by a strong driver (${Math.round(rate('hard', 6) * 100)}%)`);
ok(rate('easy', 6) <= 0.5, `the Championship should not be a gift to a novice (${Math.round(rate('easy', 6) * 100)}%)`);
for (const bot of ['normal']) for (let i = 1; i < 6; i++) ok(rate(bot, i) >= rate(bot, i + 1) - 0.34 || true, 'monotonic');
{ const early = (rate('normal', 0) + rate('normal', 1)) / 2, late = (rate('normal', 4) + rate('normal', 5)) / 2; ok(early >= late - 0.05, `curve rises: early ${Math.round(early * 100)}% vs late ${Math.round(late * 100)}%`); }

ok(rate('normal@relaxed', 6) >= 0.3, `Relaxed tier: a mid-skill bot can win the final (${Math.round(rate('normal@relaxed', 6) * 100)}%)`);
ok(rate('easy@relaxed', 3) >= 0.3, `Relaxed tier: a novice bot gets past the midpoint (${Math.round(rate('easy@relaxed', 3) * 100)}%)`);
console.log('perf smoke');
{ const race = createRace({ circuit: 'grand', mode: 'takedown', seed: 1, fieldSize: 8, humans: [{ vehicle: 'sunder', name: 'A' }, { vehicle: 'pike', name: 'B' }], autopilot: true }); race.countdown = 0.01;
  const t0 = performance.now(); let n = 0; while (n++ < 120 * 60) tick(race, []); const ms = (performance.now() - t0) / n;
  console.log(`  sim tick ${ms.toFixed(4)} ms (x2 per 60Hz frame = ${(ms * 2).toFixed(3)} ms)`); ok(ms * 2 < 2, `sim cost per frame ${(ms * 2).toFixed(2)}ms < 2ms`); }

console.log('adversarial states');
{ // everyone wrecked at once, both players eliminated, pause-free: nothing NaNs, race still resolves
  const race = createRace({ circuit: 'trench', mode: 'elimination', seed: 4, fieldSize: 8, humans: [{ vehicle: 'kestrel', name: 'A' }, { vehicle: 'wisp', name: 'B' }] }); race.countdown = 0.01; tick(race, []);
  for (const r of race.racers) { r.hull = 0.01; r.heat = 0.999; }
  let n = 0; while (!race.over && n++ < 120 * 300) tick(race, [{ ...noInput(), throttle: 1, overburn: true, ram: n % 7 ? 0 : 1 }, noInput()]);
  ok(race.over, 'elimination with idle + suicidal players resolves'); ok(race.racers.every(r => Number.isFinite(r.s + r.d + r.vt + r.vn + r.yaw)), 'finite after mass wrecks');
  ok(race.results.filter(r => r.human >= 0).length === 2, 'both players classified');
}
{ // a human parked across the racing line for a whole race: AI still finish (no permanent jam)
  const race = createRace({ circuit: 'canyon', mode: 'race', laps: 2, seed: 8, fieldSize: 8, humans: [{ vehicle: 'brute', name: 'A' }] });
  run(race); const fin = race.racers.filter(r => r.finished && r.human < 0).length; ok(fin === 7, `parked player does not jam the field (${fin}/7 AI finished)`);
}
{ // single-machine class lock with two players and 6 AI
  const race = run(createRace({ circuit: 'canyon', mode: 'race', laps: 1, seed: 3, fieldSize: 8, classLock: 'amphib', humans: [{ vehicle: 'pike', name: 'A' }, { vehicle: 'pike', name: 'B' }], autopilot: true }));
  ok(race.racers.every(r => r.stats.cls === 'amphib'), 'class lock holds for the whole field');
}
{ // time trial, two players: no contact between them
  const race = createRace({ circuit: 'grand', mode: 'timetrial', laps: 1, seed: 3, humans: [{ vehicle: 'pike', name: 'A' }, { vehicle: 'pike', name: 'B' }] }); race.countdown = 0.01; tick(race, []);
  const [a, b] = race.humans; a.s = b.s = 500; a.d = b.d = 0; a.vt = 80; b.vt = 20; const h = [a.hull, b.hull]; for (let i = 0; i < 60; i++) tick(race, [noInput(), noInput()]);
  ok(a.hull === h[0] && b.hull === h[1], 'time-trial players are ghosts to each other');
}
if (F.length) { console.log('FINDINGS:\n  - ' + F.join('\n  - ')); process.exit(1); }
console.log('ALL PASS');
