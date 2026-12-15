// Tidebreak: boot, frame loop, and every menu flow.
import * as THREE from 'three';
import { createRace, advance, tick, MODES, MODE_IDS } from './sim/race.js';
import { CIRCUITS, CIRCUIT_IDS, buildTrack } from './sim/track.js';
import { VEHICLES, CLASSES, CLASS_IDS, vehicleById, statsFor, emptyLoadout, UPGRADES, UPGRADE_IDS, PARTS } from './sim/vehicles.js';
import { DIFFICULTY, makeAI } from './sim/ai.js';
import { noInput, forwardSpeed } from './sim/physics.js';
import { newRun, eventConfig, applyResult, buy, rollShop, STORY, LEAGUES, TIERS, SCENARIOS, newScenario, newTour, applyTourResult, standings, tourOffers, teamPlace, trialPlace } from './sim/campaign.js';
import { RaceView, fmtT, ord } from './render/view.js';
import { QUALITY } from './render/post.js';
import { preloadMeshes } from './render/models.js';
import { initInput, readPlayer, readMenu, devices, deviceText, pads, padLabel, rumble, ACTIONS, captureBinding, snapshot, saveBinding, resetBinding, hasCustomBinding, clearPressed, keyHit, armMenu, lockDevices, resolveDevices, gamepadsBlocked } from './input.js';
import { initAudio, setVolume, startEngines, stopEngines, setEngine, sfx, startMusic, stopMusic, setMusic } from './audio.js';
import { Menu, esc, initMenuPointer } from './menu.js';
import { loadSave, save, store, resetSave, UNLOCK_COST, recordBest } from './save.js';

const canvas = document.getElementById('gl'), hudRoot = document.getElementById('hud');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
let resScale = 1;                      // dynamic resolution: drops if the machine cannot hold frame rate
function resize() { const q = QUALITY[S?.settings?.quality] || QUALITY.high; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.ratio) * resScale); renderer.setSize(innerWidth, innerHeight, false); G?.view?.resize(); }
addEventListener('resize', resize);

const G = { state: 'menu', race: null, view: null, onDone: null, cfg: null, overT: 0, inputs: [noInput(), noInput()], last: 0, remap: null, lastCount: 9, zones: ['land', 'land'], frozen: false };
const S = loadSave(); resize();
setVolume(S.settings.volume);
initInput(); initMenuPointer();
const params = new URLSearchParams(location.search);

let toastT = 0;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
addEventListener('gamepadconnected', (e) => toast(`${padLabel(e.gamepad)} connected`));
addEventListener('gamepaddisconnected', (e) => { toast(`${padLabel(e.gamepad)} disconnected`); if (G.state === 'race') pauseMenu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'race') pauseMenu(); });

// ---- race lifecycle ---------------------------------------------------------
function setRace(cfg, attract) {
  if (G.view) G.view.dispose();
  G.race = createRace(cfg); G.cfg = cfg;
  G.view = new RaceView(renderer, G.race, hudRoot, { attract, split: S.settings.split, shake: S.settings.shake, nofx: params.has('nofx'), quality: params.get('q') || S.settings.quality });
  G.overT = 0; G.lastCount = 9; G.zones = ["land", "land"]; G.flags = [{}, {}]; G.hitStop = 0;
}
function startAttract() {
  stopEngines();
  setRace({ circuit: CIRCUIT_IDS[Math.floor(Math.random() * 3)], mode: 'race', laps: 9, difficulty: 'hard', seed: Math.floor(Math.random() * 1e6), fieldSize: 8, humans: [] }, true);
  G.race.countdown = 0.01;
  // let the pack spread out before anyone sees it
  for (let i = 0; i < 120 * 14; i++) tick(G.race, []);
  G.view.update(0, true);
  G.state = 'menu';
}
function launch(cfg, onDone) {
  cfg.ghost = cfg.mode === 'timetrial' ? (S.ghosts || {})[cfg.circuit + (cfg.reverse ? ':r' : '')] || null : null;
  Menu.reset(null);
  setRace(cfg, false);
  G.onDone = onDone; G.state = 'race'; G.locks = lockDevices(G.race.humans.length);
  initAudio(); startEngines(G.race.humans.length); if (S.settings.music !== false) startMusic('race'); else stopMusic();
  const t = G.race.track;
  // first-contact: the first few events spell the controls out on the grid, in the player's own device terms
  const anyPad = resolveDevices(G.locks).some(d => d.pad);
  const help = anyPad ? 'RT accelerate · LT brake · A Surge · hold X Overburn (watch HEAT) · B drift · LB / RB ram' : 'W accelerate · S brake · A D steer · Space Surge · hold Shift Overburn (watch HEAT) · C drift · Q E ram';
  const teach = (S.events || 0) < 3; S.events = (S.events || 0) + 1; save();
  G.view.setBanner(`${t.name} · ${MODES[G.race.mode].name} · ${MODES[G.race.mode].desc}` + (teach ? `\n${help}` : ''));
  const view = G.view; setTimeout(() => { if (G.view === view) view.setBanner(''); }, teach ? 12000 : 5000);
}
function restartEvent() { launch(G.cfg, G.onDone); }
function toMenu(screenFn) { startAttract(); Menu.reset(null); if (S.settings.music !== false) startMusic('menu'); screenFn(); }

// ---- shared bits ------------------------------------------------------------
const PLAYER_NAMES = ['Player 1', 'Player 2'];
const circuitLabel = (o) => `${CIRCUITS[o.circuit].name}${o.reverse ? ' (Reverse)' : ''}`;
const cyc = (arr, cur, dir) => arr[(arr.indexOf(cur) + dir + arr.length) % arr.length];
function statBars(id, loadout) {
  const st = statsFor(id, loadout || emptyLoadout()), v = vehicleById(id), c = CLASSES[v.cls];
  const bar = (label, val, lo, hi) => `<div class="stat"><span>${label}</span><i style="--w:${Math.round(Math.max(0.06, Math.min(1, (val - lo) / (hi - lo))) * 100)}%"></i></div>`;
  return `<div class="cls">${esc(c.name)} class</div><h3>${esc(v.name)}</h3><div>${esc(c.desc)}</div>`
    + bar('Top speed', st.top, 80, 125) + bar('Accel', st.accel, 18, 46) + bar('Handling', st.grip, 4.5, 11.5) + bar('Hull', st.hull, 55, 190) + bar('Underwater', st.deepMul, 0.6, 1.08);
}
function loadoutLine(l) {
  const ups = UPGRADE_IDS.filter(u => l[u] > 0).map(u => `${UPGRADES[u].name} ${l[u]}`), parts = (l.parts || []).map(p => PARTS[p].name);
  return [...ups, ...parts].join(' · ') || 'Stock';
}
function resultsTable(race) {
  const m = race.mode;
  const col = m === 'takedown' ? ['SCORE', r => r.score] : m === 'timetrial' ? ['BEST LAP', r => fmtT(r.bestLap)] : m === 'elimination' ? ['OUT AT', r => (r.place === 1 ? 'Survived' : fmtT(race.racers[r.id].finishTime))] : ['TIME', r => (r.time ? fmtT(r.time) + (r.projected ? ' est' : '') : '-')];
  let h = `<table class="res"><tr><th>POS</th><th>PILOT</th><th>MACHINE</th><th>${col[0]}</th><th>BEST LAP</th><th>KO</th></tr>`;
  for (const r of race.results) h += `<tr class="${r.human === 0 ? 'me' : r.human === 1 ? 'me2' : ''}"><td>${ord(r.place)}</td><td>${esc(r.name)}</td><td>${esc(vehicleById(r.vehicle).name)}</td><td>${col[1](r)}</td><td>${fmtT(r.bestLap)}</td><td>${r.takedowns}</td></tr>`;
  return h + '</table>';
}
function noteBests(race) {
  let nb = false;
  for (const r of race.results) if (r.human >= 0 && r.bestLap && recordBest(race.track.key, r.bestLap)) {
    nb = true;
    if (race.mode === 'timetrial' && r.trace) { S.ghosts ||= {}; S.ghosts[race.track.key] = { vehicle: r.vehicle, lap: r.bestLap, trace: r.trace }; save(); }   // new best lap becomes the ghost
  }
  return nb;
}

/** pick a machine per player. opts: { players, classLock, loadout, title } */
function vehicleSelect(opts, done, onBack) {
  const allowed = VEHICLES.filter(v => (!opts.classLock || v.cls === opts.classLock) && S.unlocked.includes(v.id));
  const pick = Array.from({ length: opts.players }, (_, i) => allowed[Math.min(i, allowed.length - 1)].id);
  let focusP = 0;
  const show = () => G.view.setShowcase(pick[focusP]);
  Menu.open({
    kicker: opts.kicker || 'Machine select', title: opts.title || 'Choose your machine',
    body: () => (opts.classLock ? `This event is locked to the <b>${esc(CLASSES[opts.classLock].name)}</b> class. ` : '') + (opts.note || ''),
    items: () => [
      ...pick.map((id, p) => ({ label: `${PLAYER_NAMES[p]}`, sub: deviceText(devices(opts.players)[p]), value: vehicleById(id).name,
        onLeft: () => { pick[p] = cyc(allowed.map(v => v.id), id, -1); show(); }, onRight: () => { pick[p] = cyc(allowed.map(v => v.id), id, 1); show(); },
        onFocus: () => { focusP = p; show(); } })),
      { label: 'Start', onGo: () => { G.view.setShowcase(null); done(pick.map((v, i) => ({ vehicle: v, name: PLAYER_NAMES[i] }))); } },
    ],
    side: () => statBars(pick[focusP], opts.loadout),
    onBack: () => { G.view.setShowcase(null); Menu.pop(); onBack?.(); },
  });
}

// ---- title and main menu -----------------------------------------------------
function titleScreen() {
  Menu.reset({
    logo: 'Tide<span>break</span><small>Repulsor League · Orren Shoals</small>',
    body: () => (pads(), gamepadsBlocked() ? '<span class="bad">Controllers are blocked in this window.</span> Open this file in Chrome to use pads. Keyboard works here.' : ''),
    items: () => [], hint: 'Press A or Enter', onBack: false, onGo: () => { initAudio(); if (S.settings.music !== false) startMusic('menu'); mainMenu(); },
  });
}
function mainMenu() {
  const desc = {
    league: 'Seven-event run to the Championship. Pick your route, bank credits, buy upgrades between heats. One or two players as a team.',
    scen: 'Short curated tours with a fixed pilot and machine. Three events each.',
    arcade: 'Any circuit, any mode, any machine. One or two players, versus or as a team.',
    tour: 'Two players, four rounds, points on the board. Free upgrade pick between rounds.',
    garage: 'Inspect every machine. Spend League Marks to unlock the second machine in each class.',
    opt: 'Split-screen layout, volume, controls, pad remapping.',
  };
  let cur = 'league';
  const it = (id, label, go) => ({ label, onGo: go, onFocus: () => { cur = id; } });
  Menu.reset({
    kicker: 'Orren Shoals', title: 'Tidebreak',
    items: () => [it('league', 'League Run', leagueMenu), it('scen', 'Scenarios', scenarioMenu), it('arcade', 'Arcade', arcadeMenu),
      it('tour', 'Versus Tour', tourMenu), it('garage', 'Garage', garage), it('opt', 'Options', options)],
    body: () => esc(desc[cur]) + `<br><span class="amber">League Marks: ${S.marks}</span> · Runs won: ${S.runsWon}`,
    onBack: titleScreen,
  });
}

// ---- arcade -----------------------------------------------------------------
const A = { mode: 'race', circuit: 'grand', reverse: false, laps: 2, difficulty: S.settings.difficulty, players: 1, team: false, classLock: null };
function arcadeMenu() {
  const classOpts = [null, ...CLASS_IDS];
  Menu.open({
    kicker: 'Arcade', title: 'Event setup',
    items: () => [
      { label: 'Mode', sub: MODES[A.mode].desc, value: MODES[A.mode].name, onLeft: () => { A.mode = cyc(MODE_IDS, A.mode, -1); }, onRight: () => { A.mode = cyc(MODE_IDS, A.mode, 1); } },
      { label: 'Circuit', sub: CIRCUITS[A.circuit].blurb + (S.best[A.circuit + (A.reverse ? ':r' : '')] ? ` Best lap ${fmtT(S.best[A.circuit + (A.reverse ? ':r' : '')])}.` : ''), value: CIRCUITS[A.circuit].name,
        onLeft: () => { A.circuit = cyc(CIRCUIT_IDS, A.circuit, -1); A.laps = CIRCUITS[A.circuit].laps; }, onRight: () => { A.circuit = cyc(CIRCUIT_IDS, A.circuit, 1); A.laps = CIRCUITS[A.circuit].laps; } },
      { label: 'Direction', value: A.reverse ? 'Reverse' : 'Forward', onLeft: () => { A.reverse = !A.reverse; }, onRight: () => { A.reverse = !A.reverse; } },
      { label: 'Laps', value: A.mode === 'takedown' || A.mode === 'elimination' ? 'n/a' : String(A.laps), onLeft: () => { A.laps = Math.max(1, A.laps - 1); }, onRight: () => { A.laps = Math.min(6, A.laps + 1); } },
      { label: 'Rivals', value: A.mode === 'timetrial' ? 'None' : DIFFICULTY[A.difficulty].name, onLeft: () => { A.difficulty = cyc(Object.keys(DIFFICULTY), A.difficulty, -1); }, onRight: () => { A.difficulty = cyc(Object.keys(DIFFICULTY), A.difficulty, 1); } },
      { label: 'Class', sub: 'Lock the whole field to one class, or leave it open.', value: A.classLock ? CLASSES[A.classLock].name : 'Open', onLeft: () => { A.classLock = cyc(classOpts, A.classLock, -1); }, onRight: () => { A.classLock = cyc(classOpts, A.classLock, 1); } },
      { label: 'Players', sub: A.players === 2 ? 'Split screen.' : '', value: String(A.players), onLeft: () => { A.players = 3 - A.players; }, onRight: () => { A.players = 3 - A.players; } },
      { label: 'Two-player rules', value: A.players === 1 ? 'n/a' : A.team ? 'Team (co-op)' : 'Versus', disabled: A.players === 1, onLeft: () => { A.team = !A.team; }, onRight: () => { A.team = !A.team; } },
      { label: 'Continue', onGo: () => vehicleSelect({ players: A.players, classLock: A.classLock, kicker: 'Arcade' }, (humans) => {
        S.settings.difficulty = A.difficulty; save();
        launch({ circuit: A.circuit, reverse: A.reverse, mode: A.mode, laps: A.laps, difficulty: A.difficulty, seed: Math.floor(Math.random() * 1e9), fieldSize: 8, classLock: A.classLock, team: A.team && A.players === 2, humans }, arcadeDone);
      }) },
    ],
  });
}
function arcadeDone(race) {
  const nb = noteBests(race);
  let verdict = '';
  if (race.cfg.team && race.humans.length === 2) verdict = `<b>Team result: ${ord(teamPlace(race.results, race.track, race.mode))}</b><br>`;
  else if (race.mode === 'timetrial') verdict = race.results.filter(r => r.human >= 0).map(r => `${esc(r.name)}: <b>${fmtT(r.bestLap)}</b> (${['', 'Gold', 'Silver', 'Bronze'][trialPlace(race.track, r.bestLap)] || 'no medal'})`).join('<br>') + '<br>';
  Menu.reset({
    kicker: `${race.track.name} · ${MODES[race.mode].name}`, title: 'Results', wide: true, dim: true,
    body: () => verdict + (nb ? '<span class="good">New best lap recorded.</span><br>' : '') + resultsTable(race),
    items: () => [{ label: 'Race again', onGo: restartEvent }, { label: 'Change setup', onGo: () => toMenu(() => { mainMenu(); arcadeMenu(); }) }, { label: 'Main menu', onGo: () => toMenu(mainMenu) }],
    onBack: false,
  });
}

// ---- league run (campaign) ---------------------------------------------------
const L = { players: 1, league: 'open', tier: 'standard' };
function leagueMenu() {
  Menu.open({
    kicker: 'League Run', title: 'Enter the league',
    body: () => esc(LEAGUES[L.league].blurb) + '<br>' + esc(STORY.intro),
    items: () => [
      { label: 'Players', sub: L.players === 2 ? 'Co-op: the better finisher counts for the team. Upgrades are shared.' : 'Solo run.', value: String(L.players), onLeft: () => { L.players = 3 - L.players; }, onRight: () => { L.players = 3 - L.players; } },
      { label: 'League', value: LEAGUES[L.league].name, onLeft: () => { L.league = cyc(Object.keys(LEAGUES), L.league, -1); }, onRight: () => { L.league = cyc(Object.keys(LEAGUES), L.league, 1); } },
      { label: 'Rivals', sub: L.tier === 'relaxed' ? 'Easier field in stock machines. Good for a first run.' : L.tier === 'fierce' ? 'Faster, upgraded field.' : 'The intended challenge.', value: TIERS[L.tier], onLeft: () => { L.tier = cyc(Object.keys(TIERS), L.tier, -1); }, onRight: () => { L.tier = cyc(Object.keys(TIERS), L.tier, 1); } },
      ...(S.run ? [{ label: 'Continue saved run', sub: `${LEAGUES[S.run.league || 'open'].name} · Event ${S.run.step + 1} of 7 · ${S.run.credits} credits · ${S.run.coop ? 'co-op' : 'solo'}`, onGo: () => { L.players = S.run.coop ? 2 : 1; hub(); } }] : []),
      { label: S.run ? 'Start new run (replaces saved run)' : 'Start run', onGo: () => { S.run = newRun(Math.floor(Math.random() * 1e9), L.players === 2, L.league, L.tier); save(); hub(); } },
    ],
  });
}
function optionLine(o) {
  const bits = [circuitLabel(o), MODES[o.mode].name, o.classLock ? `${CLASSES[o.classLock].name} only` : 'Open class', o.mode === 'timetrial' ? `Par time for top ${o.target}` : o.target === 1 ? 'Must win' : `Finish top ${o.target}`];
  if (o.reward) bits.push(`${o.reward} cr`);
  return bits.join(' · ');
}
function hub() {
  const run = S.run; if (!run) return mainMenu();
  const opts = run.nodes[run.step];
  Menu.reset({
    kicker: () => `${LEAGUES[run.league || 'open'].name} · Event ${run.step + 1} of ${run.nodes.length}`, title: () => (opts[0].final ? 'Championship' : 'Choose your heat'),
    body: () => `${esc(STORY.beats[Math.min(run.step, STORY.beats.length - 1)])}<br><span class="amber">${run.credits} credits</span> · Retries left: <b>${run.strikes}</b> · Fit: ${esc(loadoutLine(run.loadout))}`,
    items: () => [
      ...opts.map((o, i) => ({ label: `${opts.length > 1 ? (i ? 'B: ' : 'A: ') : ''}${o.title}`, sub: optionLine(o), onGo: () => vehicleSelect({ players: run.coop ? 2 : 1, classLock: o.classLock, loadout: run.loadout, kicker: o.title, title: circuitLabel(o) }, (humans) => launch(eventConfig(run, o, humans), (race) => leagueDone(race, o)), hub) })),
      { label: 'Parts shop', sub: run.shop?.some(x => !x.sold) ? 'Upgrades on offer.' : 'Nothing new until the next heat.', disabled: !run.shop?.some(x => !x.sold), onGo: () => shop(hub) },
      { label: 'Save and quit', onGo: () => { save(); toMenu(mainMenu); } },
    ],
    onBack: () => { save(); toMenu(mainMenu); },
  });
}
function shop(after) {
  const run = S.run;
  Menu.open({
    kicker: 'Parts shop', title: () => `${run.credits} credits`,
    body: () => `Current fit: ${esc(loadoutLine(run.loadout))}. Upgrades apply to every machine you fly this run${run.coop ? ', for both pilots' : ''}.`,
    items: () => [
      ...run.shop.map(it => ({ label: it.name, sub: it.desc, value: it.sold ? 'Fitted' : `${it.cost} cr`, disabled: it.sold || run.credits < it.cost,
        onGo: () => { if (buy(run, it)) { sfx.buy(); save(); } } })),
      { label: 'Done', onGo: () => { Menu.pop(); after(); } },
    ],
    onBack: () => { Menu.pop(); after(); },
  });
}
function leagueDone(race, opt) {
  const run = S.run; noteBests(race);
  const out = applyResult(run, opt, race.results, race.track);
  let extra = '';
  if (run.state === 'won') { const m = 3 + run.strikes; S.marks += m; S.runsWon++; extra = `<br>${esc(STORY.win)}<br><span class="amber">+${m} League Marks</span>`; }
  if (run.state === 'lost') extra = `<br>${esc(STORY.lose)}`;
  const ended = run.state !== 'active';
  if (ended) S.run = null;
  save();
  const need = opt.mode === 'timetrial' ? 'par time' : opt.target === 1 ? 'a win' : `top ${opt.target}`;
  Menu.reset({
    kicker: `${opt.title} · ${race.track.name}`, title: out.passed ? (run.state === 'won' ? 'Champion' : 'Heat cleared') : 'Heat failed', wide: true, dim: true,
    body: () => `<span class="${out.passed ? 'good' : 'bad'}">${race.humans.length > 1 ? 'Team result' : 'Result'}: ${ord(out.place)} (needed ${need})</span> · +${out.earned} credits${!out.passed && !ended ? ` · Retries left: ${run.strikes}` : ''}${extra}<br>` + resultsTable(race),
    items: () => (ended ? [{ label: 'Main menu', onGo: () => toMenu(mainMenu) }]
      : out.passed ? [{ label: 'To the parts shop', onGo: () => { startAttract(); shop(hub); } }, { label: 'Skip to next heat', onGo: () => { startAttract(); hub(); } }]
        : [{ label: 'Retry heat', onGo: restartEvent }, { label: 'Back to the hangar', onGo: () => { startAttract(); hub(); } }]),
    onBack: false,
  });
}

// ---- scenarios ---------------------------------------------------------------
let scPlayers = 1;
function scenarioMenu() {
  Menu.open({
    kicker: 'Scenarios', title: 'Pick a story',
    items: () => [
      { label: 'Players', value: String(scPlayers), sub: scPlayers === 2 ? 'Both pilots fly the scenario machine as a team.' : '', onLeft: () => { scPlayers = 3 - scPlayers; }, onRight: () => { scPlayers = 3 - scPlayers; } },
      ...SCENARIOS.map(sc => ({ label: `${sc.name}${S.medals[sc.id] ? ' ✓' : ''}`, sub: `${sc.pilot} · ${vehicleById(sc.vehicle).name} · ${sc.blurb}`, onFocus: () => G.view.setShowcase(sc.vehicle),
        onGo: () => { G.view.setShowcase(null); scenarioStep(newScenario(sc.id), sc); } })),
    ],
    onBack: () => { G.view.setShowcase(null); Menu.pop(); },
  });
}
function scenarioStep(run, sc) {
  const o = run.nodes[run.step][0];
  Menu.reset({
    kicker: `${sc.name} · Event ${run.step + 1} of ${run.nodes.length}`, title: o.title,
    body: () => `${esc(sc.blurb)}<br>${esc(optionLine(o))}<br>Machine: <b>${esc(vehicleById(sc.vehicle).name)}</b> · Fit: ${esc(loadoutLine(run.loadout))} · Retries left: <b>${run.strikes}</b>`,
    items: () => [
      { label: 'Start', onGo: () => launch(eventConfig(run, o, Array.from({ length: scPlayers }, (_, i) => ({ vehicle: sc.vehicle, name: i ? 'Player 2' : (scPlayers === 1 ? sc.pilot : 'Player 1') }))), (race) => {
        noteBests(race);
        const out = applyResult(run, o, race.results, race.track);
        if (run.state === 'won') { S.medals[sc.id] = true; S.marks += 1; save(); }
        const ended = run.state !== 'active';
        Menu.reset({
          kicker: `${sc.name} · ${o.title}`, title: run.state === 'won' ? 'Scenario complete' : out.passed ? 'Event cleared' : 'Event failed', wide: true, dim: true,
          body: () => `<span class="${out.passed ? 'good' : 'bad'}">Result: ${ord(out.place)}</span>${run.state === 'won' ? ' · <span class="amber">+1 League Mark</span>' : ''}<br>` + resultsTable(race),
          items: () => (ended ? [{ label: 'Main menu', onGo: () => toMenu(mainMenu) }] : out.passed ? [{ label: 'Next event', onGo: () => { startAttract(); scenarioStep(run, sc); } }] : [{ label: 'Retry', onGo: () => { startAttract(); scenarioStep(run, sc); } }, { label: 'Main menu', onGo: () => toMenu(mainMenu) }]),
          onBack: false,
        });
      }) },
      { label: 'Quit scenario', onGo: () => toMenu(mainMenu) },
    ],
    onBack: () => toMenu(mainMenu),
  });
}

// ---- versus tour -------------------------------------------------------------
function tourMenu() {
  vehicleSelect({ players: 2, kicker: 'Versus Tour', title: 'Four rounds, two pilots', note: 'Points for every finishing place. Rivals fill the grid.' }, (humans) => {
    const run = newTour(Math.floor(Math.random() * 1e9)); run.humans = humans; tourRound(run);
  });
}
function tourRound(run) {
  const o = run.nodes[run.step][0];
  Menu.reset({
    kicker: `Versus Tour · Round ${run.step + 1} of ${run.nodes.length}`, title: o.title.split(': ')[1] || o.title,
    body: () => `${esc(optionLine(o))}<br>P1 fit: ${esc(loadoutLine(run.loadouts[0]))}<br>P2 fit: ${esc(loadoutLine(run.loadouts[1]))}` + standingsHtml(run),
    items: () => [{ label: 'Start round', onGo: () => launch(eventConfig(run, o, run.humans), (race) => {
      noteBests(race); applyTourResult(run, race.results);
      const done = run.state === 'won', st = standings(run);
      Menu.reset({
        kicker: `Versus Tour · ${race.track.name}`, title: done ? `${st[0].name} wins the tour` : 'Round results', wide: true, dim: true,
        body: () => resultsTable(race) + standingsHtml(run),
        items: () => (done ? [{ label: 'Main menu', onGo: () => toMenu(mainMenu) }] : [{ label: 'Continue', onGo: () => { startAttract(); tourPick(run, 0); } }]),
        onBack: false,
      });
    }) }, { label: 'Quit tour', onGo: () => toMenu(mainMenu) }],
    onBack: () => toMenu(mainMenu),
  });
}
function standingsHtml(run) {
  const st = standings(run); if (!st.length) return '';
  return '<br><table class="res"><tr><th>STANDINGS</th><th>PTS</th></tr>' + st.map(s => `<tr class="${s.name === 'Player 1' ? 'me' : s.name === 'Player 2' ? 'me2' : ''}"><td>${esc(s.name)}</td><td>${s.pts}</td></tr>`).join('') + '</table>';
}
function tourPick(run, p) {
  const offers = tourOffers(run, p);
  const next = () => (p === 0 ? tourPick(run, 1) : tourRound(run));
  if (!offers.length) return next();
  Menu.reset({
    kicker: 'Versus Tour · Free upgrade', title: `${PLAYER_NAMES[p]}: pick one`,
    items: () => offers.map(it => ({ label: it.name, sub: it.desc, onGo: () => { run.loadouts[p][it.id]++; sfx.buy(); next(); } })),
    onBack: false,
  });
}

// ---- garage ------------------------------------------------------------------
function garage() {
  let cur = VEHICLES[0].id;
  Menu.open({
    kicker: 'Garage', title: () => `League Marks: ${S.marks}`,
    items: () => VEHICLES.map(v => {
      const own = S.unlocked.includes(v.id);
      return { label: v.name, sub: `${CLASSES[v.cls].name} class`, value: own ? 'Owned' : `Unlock: ${UNLOCK_COST} marks`, disabled: !own && S.marks < UNLOCK_COST, onFocus: () => { cur = v.id; G.view.setShowcase(v.id); },
        onGo: own ? undefined : () => { S.marks -= UNLOCK_COST; S.unlocked.push(v.id); save(); sfx.buy(); } };
    }),
    side: () => statBars(cur),
    onBack: () => { G.view.setShowcase(null); Menu.pop(); },
  });
}

// ---- options -----------------------------------------------------------------
function controlsHtml() {
  const rows = [['Steer', 'Left stick / D-pad', 'A D · ← →'], ['Accelerate', 'RT (R2)', 'W · ↑'], ['Brake', 'LT (L2)', 'S · ↓'], ['Surge boost', 'A (bottom face)', 'Space · /'],
    ['Overburn (hold)', 'X (left face)', 'Left Shift · .'], ['Drift', 'B (right face)', 'C · ,'], ['Ram left / right', 'LB / RB', 'Q E · N M'], ['Pause', 'Start (+)', 'Esc · P']];
  return '<div class="keys"><span class="th">ACTION</span><span class="th">PAD</span><span class="th">KEYS (P1 · P2)</span>' + rows.map(r => `<b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span>`).join('') + '</div>'
    + '<br>Surge refills on its own and faster in a slipstream or a drift. Overburn is stronger but heats the engine: hit 100% and it blows. Water cools it. Divers are quickest underwater; everything else slows down.';
}
function options() {
  Menu.open({
    kicker: 'Options', title: 'Settings',
    body: () => { const ps = pads(); if (gamepadsBlocked()) return '<span class="bad">This window blocks controllers.</span> Open the file in Chrome to use pads; the keyboard works here.'; return ps.length ? 'Pads: ' + ps.map((p, i) => `<b>P${i + 1}</b> ${esc(padLabel(p))}${p.mapping === 'standard' ? '' : ' (non-standard layout: use Remap)'}`).join(' · ') : 'No pad detected. Press any button on the controller to wake it. If a pad connects but buttons are wrong, use Remap below.'; },
    items: () => [
      { label: 'Split screen', value: S.settings.split === 'h' ? 'Top / bottom' : 'Side by side', onLeft: () => { S.settings.split = S.settings.split === 'h' ? 'v' : 'h'; save(); }, onRight: () => { S.settings.split = S.settings.split === 'h' ? 'v' : 'h'; save(); } },
      { label: 'Volume', value: `${Math.round(S.settings.volume * 100)}%`, onLeft: () => { S.settings.volume = Math.max(0, S.settings.volume - 0.1); setVolume(S.settings.volume); save(); }, onRight: () => { S.settings.volume = Math.min(1, S.settings.volume + 0.1); setVolume(S.settings.volume); save(); } },
      { label: 'Graphics', sub: 'High: shadows, bloom, 4x anti-aliasing. Takes effect at the next event.', value: QUALITY[S.settings.quality || 'high'].name, onLeft: () => { S.settings.quality = cyc(Object.keys(QUALITY), S.settings.quality || 'high', -1); save(); resize(); }, onRight: () => { S.settings.quality = cyc(Object.keys(QUALITY), S.settings.quality || 'high', 1); save(); resize(); } },
      { label: 'Auto resolution', sub: 'Lowers render resolution when the frame rate drops.', value: S.settings.autoRes === false ? 'Off' : 'On', onLeft: () => { S.settings.autoRes = S.settings.autoRes === false; save(); }, onRight: () => { S.settings.autoRes = S.settings.autoRes === false; save(); } },
      { label: 'Camera shake', sub: 'Turn off to reduce motion.', value: S.settings.shake ? 'On' : 'Off', onLeft: () => { S.settings.shake = !S.settings.shake; save(); }, onRight: () => { S.settings.shake = !S.settings.shake; save(); } },
      { label: 'Music', value: S.settings.music === false ? 'Off' : 'On', onLeft: () => { S.settings.music = S.settings.music === false; save(); if (S.settings.music) startMusic('menu'); else stopMusic(); }, onRight: () => { S.settings.music = S.settings.music === false; save(); if (S.settings.music) startMusic('menu'); else stopMusic(); } },
      { label: 'Controls', onGo: () => Menu.open({ kicker: 'Options', title: 'Controls', wide: true, body: controlsHtml, items: () => [{ label: 'Back', onGo: () => Menu.pop() }] }) },
      { label: 'Remap pad 1', disabled: !pads()[0], value: pads()[0] && hasCustomBinding(pads()[0]) ? 'Custom' : 'Default', onGo: () => remap(0) },
      { label: 'Remap pad 2', disabled: !pads()[1], value: pads()[1] && hasCustomBinding(pads()[1]) ? 'Custom' : 'Default', onGo: () => remap(1) },
      { label: 'Reset pad mappings', onGo: () => { for (const p of pads()) resetBinding(p); toast('Pad mappings reset'); } },
      { label: 'Erase save data', onGo: () => Menu.open({ kicker: 'Options', title: 'Erase everything?', body: () => 'Marks, unlocks, best laps and the saved run will be deleted.', items: () => [{ label: 'Cancel', onGo: () => Menu.pop() }, { label: 'Erase', onGo: () => { resetSave(); Object.assign(S, store()); location.reload(); } }] }) },
    ],
  });
}
function remap(i) {
  const pad = pads()[i]; if (!pad) return;
  const steps = [['steer', 'Push the steering stick RIGHT'], ...ACTIONS.map(a => [a[0], `Press: ${a[1]}`])];
  G.remap = { index: pad.index, step: 0, steps, map: {}, base: snapshot(pad), wait: 0.4 };
  Menu.open({ kicker: `Remap pad ${i + 1}`, title: () => G.remap ? G.remap.steps[G.remap.step][1] : 'Done', body: () => `${esc(padLabel(pad))}<br>Step ${G.remap ? G.remap.step + 1 : steps.length} of ${steps.length}. Esc cancels.`, items: () => [], hint: 'Esc cancels', onBack: () => { G.remap = null; Menu.pop(); }, onGo: () => {} });
}
function remapTick(dt) {
  const R = G.remap, pad = pads().find(p => p.index === R.index);
  if (!pad) { G.remap = null; Menu.pop(); return; }
  if (R.wait > 0) { R.wait -= dt; if (R.wait <= 0) R.base = snapshot(pad); return; }
  const b = captureBinding(pad, R.base); if (!b) return;
  const key = R.steps[R.step][0];
  R.map[key] = key === 'steer' ? { a: b.a ?? 0 } : (b.a != null ? b : b);
  if (key === 'steer' && b.a == null) return;          // steering needs an axis
  sfx.select(); R.step++; R.wait = 0.45;
  if (R.step >= R.steps.length) { saveBinding(pad, R.map); G.remap = null; Menu.pop(); toast('Pad mapping saved'); }
  else Menu.render();
}

// ---- pause -------------------------------------------------------------------
function pauseMenu() {
  if (G.state !== 'race' || G.race.over) return;
  G.state = 'paused'; stopEngines(); stopMusic(); armMenu(G.now || 0, 0.2);
  const gone = G.locks ? resolveDevices(G.locks).map((d, i) => (d.missing ? `Player ${i + 1}` : null)).filter(Boolean) : [];
  Menu.reset({
    kicker: `${G.race.track.name} · ${MODES[G.race.mode].name}`, title: 'Paused', dim: true,
    body: () => (gone.length ? `<span class="bad">${gone.join(' and ')}: controller disconnected.</span> Reconnect it (press any button on the pad), then resume.` : ''),
    items: () => [{ label: 'Resume', onGo: resume }, { label: 'Restart event', onGo: restartEvent }, { label: 'Controls', onGo: () => Menu.open({ kicker: 'Paused', title: 'Controls', wide: true, dim: true, body: controlsHtml, items: () => [{ label: 'Back', onGo: () => Menu.pop() }] }) },
      { label: 'Quit to menu', onGo: () => { if (S.run) save(); toMenu(mainMenu); } }],
    onBack: resume,
  });
}
function resume() { Menu.reset(null); G.state = 'race'; startEngines(G.race.humans.length); if (S.settings.music !== false) startMusic('race'); G.last = performance.now(); }

// ---- frame loop --------------------------------------------------------------
function frame(now) {
  requestAnimationFrame(frame);
  if (G.frozen) return;
  const dt = Math.min(0.05, (now - G.last) / 1000 || 0.016); G.last = now;
  // hold frame rate before resolution: step the render scale down if frames run long, back up if there is headroom
  if (S.settings.autoRes !== false && !G.noRender) { G.ft = (G.ft || 16) * 0.97 + dt * 1000 * 0.03; G.ftN = (G.ftN || 0) + 1;
    if (G.ftN > 150) { if (G.ft > 21 && resScale > 0.55) { resScale = Math.max(0.55, resScale - 0.12); G.ftN = 0; resize(); } else if (G.ft < 12.5 && resScale < 1) { resScale = Math.min(1, resScale + 0.06); G.ftN = 0; resize(); } } }
  step(dt, now / 1000);
}
function step(dt, nowS) {
  const race = G.race, view = G.view; G.now = nowS;
  if (G.remap) { remapTick(dt); if (readMenu(nowS).back) Menu.back(); }
  else if (Menu.active) Menu.handle(readMenu(nowS));
  if (G.state === 'race') {
    const devs = resolveDevices(G.locks);            // a pad that drops out never hands its player to another pad
    let pause = false;
    race.humans.forEach((h, i) => { readPlayer(i, devs[i], G.inputs[i]); if (G.inputs[i].pauseHit) pause = true; });
    if (keyHit('Escape') || keyHit('KeyP')) pause = true;
    clearPressed();
    // hit-stop: big impacts hold the action for a few frames so they land
    const stop = G.hitStop > 0; if (stop) G.hitStop -= dt;
    advance(race, stop ? dt * 0.06 : dt, G.inputs);
    view.update(stop ? dt * 0.3 : dt);
    feedback(race, devs, nowS);
    if (race.over) { G.overT += dt; if (G.overT > 2.4) { G.state = 'results'; stopEngines(); if (S.settings.music !== false) startMusic('menu'); armMenu(nowS, 0.8); G.onDone(race); } }
    else if (pause) pauseMenu();
  } else if (G.state === 'menu') {
    advance(race, dt, []);
    if (race.over) startAttract(); else view.update(dt);
    for (const r of race.racers) r.fev.length = 0;
  } else if (G.state === 'results') {
    advance(race, dt, G.inputs.map(() => noInput())); view.update(dt);
    for (const r of race.racers) r.fev.length = 0;
  }
  if (!G.noRender) G.view.render();        // tests switch drawing off: software GL is ~1 fps
}
function feedback(race, devs, nowS) {
  if (race.state === 'countdown') { const c = Math.ceil(race.countdown); if (c !== G.lastCount && c <= 3) { sfx.count(); G.lastCount = c; } }
  else if (G.lastCount > 0) { sfx.go(); G.lastCount = 0; }
  race.humans.forEach((h, i) => {
    for (const e of h.fev) {
      if (e.type === 'hit') { sfx.hit(e.power); rumble(devs[i], Math.min(1, 0.3 + e.power * 0.03), 160); if (e.power > 16 && S.settings.shake !== false) G.hitStop = Math.max(G.hitStop || 0, 0.06); }
      else if (e.type === 'wreck') { sfx.wreck(); rumble(devs[i], 1, 600); if (S.settings.shake !== false) G.hitStop = Math.max(G.hitStop || 0, 0.11); }
      else if (e.type === 'near') { sfx.near(); rumble(devs[i], 0.25, 90); }
      else if (e.type === 'overtake') sfx.overtake();
      else if (e.type === 'pad') { sfx.pad(); rumble(devs[i], 0.3, 200); }
      else if (e.type === 'ram') sfx.ram();
      else if (e.type === 'lap' && h.lap > 0) sfx.lap();
    }
    const fl = G.flags[i] ||= {};
    if (h.heat > 0.75 && h.boosting === 2 && nowS - (fl.warn || 0) > 0.28) { sfx.warn(); fl.warn = nowS; }   // audible overheat warning
    if (h.finished && !fl.fin) { fl.fin = true; sfx.finish(); }
    if (h.eliminated && !fl.out) { fl.out = true; sfx.out(); }
    if ((h.zone === 'deep') !== (G.zones[i] === 'deep')) sfx.splash();
    G.zones[i] = h.zone;
    setEngine(i, Math.max(0, forwardSpeed(h)), h.input.throttle, h.boosting, h.zone === 'deep', h.wrecked <= 0 && !h.eliminated && race.state !== 'done');
  });
  setMusic(race.humans.length > 0 && race.humans.every(h => h.zone === 'deep'), Math.min(1, Math.max(...race.humans.map(h => (h.boosting ? 0.6 : 0) + Math.max(0, forwardSpeed(h)) / 160))));
  for (const r of race.racers) r.fev.length = 0;
}

// ---- photographer / test hooks -----------------------------------------------
// ?shot=<circuit>,<fraction of lap>,<vehicle>,<players>[,<mode>] poses a deterministic frame.
function poseShot(spec) {
  const [circuit, frac, vehicle, players, mode] = spec.split(',');
  const n = Number(players || 1);
  const humans = Array.from({ length: n }, (_, i) => ({ vehicle: i ? 'pike' : (vehicle || 'meridian'), name: PLAYER_NAMES[i] }));
  const close = mode === 'close';
  setRace({ circuit: circuit || 'grand', mode: close ? 'race' : (mode || 'race'), laps: 3, difficulty: 'hard', seed: 4242, fieldSize: 8, humans, autopilot: true }, false);
  const race = G.race, tr = race.track;
  let target = Number(frac || 0.1) * tr.length;
  if (String(frac).startsWith('z:')) {          // z:<zone>:<nth run>:<fraction into the run>
    const [, zone, nth, into] = frac.split(':'); const runs = []; let st = -1;
    for (let i = 1; i <= tr.n; i++) { const z = tr.zones[i % tr.n] === zone; if (z && st < 0) st = i; if (!z && st >= 0) { if (i - st > 20) runs.push([st, i]); st = -1; } }
    const r = runs[Math.min(runs.length - 1, Number(nth || 1) - 1)] || [0, 10]; target = (r[0] + (r[1] - r[0]) * Number(into || 0.5)) * tr.ds;
  }
  let guard = 0;
  if (frac === 'grid') { for (let i = 0; i < 100; i++) tick(race, []); }            // on the grid, mid-countdown
  else { race.countdown = 0.01; while (guard++ < 120 * 200 && !(race.humans[0].lap >= 0 && race.humans[0].s >= target)) tick(race, []); }
  for (const r of race.racers) r.fev.length = 0;
  G.view.update(0, true);
  for (let i = 0; i < (frac === 'grid' ? 20 : 50); i++) { advance(race, 1 / 60, []); G.view.update(1 / 60); for (const r of race.racers) r.fev.length = 0; }
  if (close) {            // beauty pose: rear three-quarter, close in, HUD hidden
    const car = G.view.cars[race.humans[0].id], cam = G.view.views[0].cam, f = car.fwd, d = car.mesh.userData.vl;
    cam.position.set(car.pos.x - f.x * d * 0.95 + f.z * d * 0.7, car.pos.y + d * 0.32, car.pos.z - f.z * d * 0.95 - f.x * d * 0.7); cam.fov = 42; cam.lookAt(car.pos.x + f.x * d * 0.1, car.pos.y - 0.1, car.pos.z + f.z * d * 0.1);
    hudRoot.style.display = 'none';
  }
  G.state = 'shot'; G.view.render(); G.frozen = true;
  window.__shotReady = true;
}
// test hooks: hand the players to the AI and run the sim ahead without rendering
function autopilot() { G.race.cfg.autopilot = true; for (const h of G.race.humans) h.ai ||= makeAI('hard', Math.random, 0); }
function fast(seconds) { let n = 0; while (!G.race.over && n++ < seconds * 120) tick(G.race, []); for (const r of G.race.racers) r.fev.length = 0; return G.race.over; }
window.__tb = { G, S, Menu, launch, step, tick, mainMenu, startAttract, poseShot, store, autopilot, fast };

if (!params.has('nomesh')) await preloadMeshes();          // generated class meshes; falls back to the built hulls
document.getElementById('boot')?.remove();
startAttract();
if (params.get('shot')) poseShot(params.get('shot'));
else { titleScreen(); requestAnimationFrame(frame); }
