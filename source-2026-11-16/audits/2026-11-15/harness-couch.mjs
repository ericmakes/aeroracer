// Couch battery (skill kit §13), run against the real build in headless Chrome
// with fake standard-mapping pads. Frames are stepped by hand, drawing is off.
// usage: node audits/2026-11-15/harness-couch.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
const errs = []; p.on('pageerror', e => errs.push(String(e)));
const F = []; let n = 0; const ok = (c, m) => { n++; if (!c) { F.push(m); console.log('  FINDING: ' + m); } };
await p.goto('file://' + path.join(ROOT, 'dist', 'index.html'));
await p.waitForFunction(() => window.__tb && document.querySelector('#menu .logo'), null, { timeout: 90000 });
await p.evaluate(() => {
  const T = window.__tb; T.G.noRender = true; T.G.frozen = true;
  window.buzz = [];
  const mk = (i, pressed = [], ax = [0, 0, 0, 0]) => ({ index: i, id: 'Fake Pad ' + i, connected: true, mapping: 'standard', axes: ax,
    buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: pressed.includes(k), value: pressed.includes(k) ? 1 : 0 })),
    vibrationActuator: { playEffect: () => { window.buzz.push(i); return Promise.resolve(); } } });
  window.PADS = [null, null, null, null];
  navigator.getGamepads = () => window.PADS;
  let clock = 100;
  window.setPad = (i, pressed, ax) => { window.PADS[i] = pressed === null ? null : mk(i, pressed || [], ax); };
  window.frames = (k = 1) => { for (let j = 0; j < k; j++) { clock += 1 / 60; T.step(1 / 60, clock); } };
  window.press = (i, btn) => { window.setPad(i, [btn]); window.frames(2); window.setPad(i, []); window.frames(2); };
  window.title = () => document.querySelector('#menu .title')?.textContent || '';
  window.focus = () => document.querySelector('#menu .item.f .l')?.firstChild?.textContent || '';
  window.goto = (i, label) => { for (let k = 0; k < 14; k++) { if (window.focus().toLowerCase().startsWith(label.toLowerCase())) return true; window.press(i, 13); } return false; };
  window.val = () => document.querySelector('#menu .item.f .v')?.textContent || '';
});
const ev = (fn, ...a) => p.evaluate(fn, ...a);

console.log('A menu nav by device');
await ev(() => { setPad(0, []); setPad(2, []); frames(2); press(0, 0); });
ok(await ev(() => title()) === 'Tidebreak', 'A1 pad 0 confirm opens main menu: ' + await ev(() => title()));
await ev(() => press(2, 13)); ok(await ev(() => focus()) === 'Scenarios', 'A2 pad at index 2 d-pad moves focus: ' + await ev(() => focus()));
await ev(() => { setPad(0, [], [0, 1, 0, 0]); frames(2); setPad(0, []); frames(2); }); ok(await ev(() => focus()) === 'Arcade', 'A3 left stick moves focus: ' + await ev(() => focus()));
await ev(() => press(2, 0)); ok(await ev(() => title()) === 'Event setup', 'A4 pad 2 confirm opens arcade');
await ev(() => press(0, 1)); ok(await ev(() => title()) === 'Tidebreak', 'A5 pad B backs out');

console.log('B/J device assignment with a gap (pads at index 0 and 2)');
const start2P = async (mode = 'Race') => ev((mode) => { goto(0, 'Arcade'); press(0, 0); for (let i = 0; i < 4 && val() !== mode; i++) press(0, 15); goto(0, 'Players'); if (val() !== '2') press(0, 15); goto(0, 'Continue'); press(0, 0); goto(0, 'Start'); press(0, 0); return __tb.G.state; }, mode);
ok(await start2P() === 'race', 'B1 two-player race starts from pads');
await ev(() => { const r = __tb.G.race; r.countdown = 0.01; frames(3); });
const iso = async (padIdx, pressed, ax, k = 40) => ev(([padIdx, pressed, ax, k]) => { const r = __tb.G.race, [a, b] = r.humans;
  // isolate: park both humans far from the pack and each other on a straight
  r.racers.forEach((q, i) => { q.s = 400 + i * 60; q.d = 0; q.vt = 30; q.vn = 0; q.yaw = 0; q.hull = q.stats.hull; q.heat = 0; q.wrecked = 0; q.invuln = 0; q.lap = 0; q.ramCd = 0; q.surge = 1; });
  a.s = 1200; b.s = 1500;
  const s0 = [a.yaw, a.vt, b.yaw, b.vt]; setPad(padIdx, pressed, ax); frames(k);
  const out = { dyawA: a.yaw - s0[0], dvA: a.vt - s0[1], dyawB: b.yaw - s0[2], dvB: b.vt - s0[3], boostA: a.boosting, boostB: b.boosting, driftA: a.drifting, driftB: b.drifting, ramA: a.ramCd, ramB: b.ramCd, vnA: a.vn, vnB: b.vn };
  setPad(padIdx, []); frames(2); return out; }, [padIdx, pressed, ax, k]);
console.log('C per-device isolation, every verb');
let o = await iso(0, [7], [0, 0, 0, 0]); ok(o.dvA > 8 && o.dvB < 1, `C1 pad0 RT accelerates P1 only (dvA=${o.dvA.toFixed(1)}, dvB=${o.dvB.toFixed(1)})`);
o = await iso(2, [7], [0, 0, 0, 0]); ok(o.dvB > 8 && o.dvA < 1, `C2 pad2 RT accelerates P2 only (dvA=${o.dvA.toFixed(1)}, dvB=${o.dvB.toFixed(1)})`);
o = await iso(0, [7], [1, 0, 0, 0], 12); ok(o.dyawA < -0.05 && Math.abs(o.dyawB) < -o.dyawA / 3, `C3 pad0 stick right turns P1 right only (${o.dyawA.toFixed(2)}, ${o.dyawB.toFixed(2)})`);
o = await iso(2, [7, 14], [0, 0, 0, 0], 12); ok(o.dyawB > 0.05 && Math.abs(o.dyawA) < o.dyawB / 3 /* 2026-11-15: idle hull drifts with road curvature; compare, don't zero */, `C4 pad2 d-pad left turns P2 left only (${o.dyawA.toFixed(2)}, ${o.dyawB.toFixed(2)})`);
o = await iso(0, [7, 0]); ok(o.boostA === 1 && o.boostB === 0, 'C5 A = Surge, owner only');
o = await iso(2, [7, 2]); ok(o.boostB === 2 && o.boostA === 0, 'C6 X = Overburn, owner only');
o = await iso(0, [6], [0, 0, 0, 0]); ok(o.dvA < -15 && Math.abs(o.dvB) < 6, `C7 LT brakes P1 only (${o.dvA.toFixed(1)})`);
o = await iso(0, [4], [0, 0, 0, 0], 3); ok(o.ramA > 0 && o.vnA > 5 && o.ramB === 0, `C8 LB rams left (vn=${o.vnA.toFixed(1)})`);
o = await iso(2, [5], [0, 0, 0, 0], 3); ok(o.ramB > 0 && o.vnB < -5 && o.ramA === 0, `C9 RB rams right (vn=${o.vnB.toFixed(1)})`);

console.log('E keyboard coexistence');
o = await ev(() => { const [a, b] = __tb.G.race.humans; a.s = 1200; b.s = 1500; const v = [a.vt, b.vt]; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); frames(40); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); return [a.vt - v[0], b.vt - v[1]]; });
ok(o[0] < 1 && o[1] < 1, `E1 with two pads the keyboard drives nobody (${o.map(x => x.toFixed(1))})`);

console.log('F pause matrix');
for (const i of [0, 2]) {
  await ev((i) => press(i, 9), i); ok(await ev(() => __tb.G.state) === 'paused', `F${i}a Start on pad ${i} pauses`);
  const t0 = await ev(() => { const t = __tb.G.race.time; frames(30); return [t, __tb.G.race.time]; }); ok(t0[0] === t0[1], `F${i}b sim frozen`);
  await ev((i) => { frames(20); press(i === 0 ? 2 : 0, 1); }, i); ok(await ev(() => __tb.G.state) === 'race', `F${i}c the other pad's B resumes`);
}

console.log('I haptic routing');
o = await ev(() => { buzz.length = 0; const [a, b] = __tb.G.race.humans; a.s = 1200; b.s = 1500; a.heat = 1.2; setPad(0, [7, 2]); frames(3); setPad(0, []); frames(2); return buzz.slice(); });
ok(o.length >= 1 && o.every(x => x === 0), `I1 P1's wreck buzzes pad 0 only (${JSON.stringify(o)})`);

console.log('H disconnect mid-race');
o = await ev(() => { const [a, b] = __tb.G.race.humans; frames(200); a.s = 1200; b.s = 1500; a.vt = b.vt = 40; a.wrecked = 0;
  window.PADS[0] = null; dispatchEvent(Object.assign(new Event('gamepaddisconnected'), { gamepad: { id: 'Fake Pad 0', index: 0 } })); frames(2);
  const paused = __tb.G.state; frames(20) /* 2026-11-15: menus ignore input for a beat after opening */; press(2, 0);            // P2 resumes from the pause menu
  const st = __tb.G.state; const v = [a.vt, b.vt, a.yaw]; setPad(2, [7]); frames(30);   // 2026-11-15: throttle only; full lock put P2 in the wall and hid the speed gain
  const r = { paused, st, dvA: a.vt - v[0], dvB: b.vt - v[1], dyawA: a.yaw - v[2] }; setPad(2, []); frames(2); return r; });
ok(o.paused === 'paused', 'H1 unplugging a pad pauses the race');
ok(o.dvB > 5, `H2 remaining pad still drives its own machine (dvB=${o.dvB.toFixed(1)})`);
ok(o.dvA <= 0.5 && Math.abs(o.dyawA) < 0.1, `H3 remaining pad must NOT take over the absent player's machine (dvA=${o.dvA.toFixed(1)}, dyawA=${o.dyawA.toFixed(2)})`);
o = await ev(() => { const [a] = __tb.G.race.humans; setPad(0, []); frames(2); const v = a.vt; setPad(0, [7]); frames(30); const r = a.vt - v; setPad(0, []); frames(2); return r; });
ok(o > 5, `H4 reconnect resumes control of P1 (dv=${o.toFixed(1)})`);

console.log('G results nav, held buttons at the flag');
o = await ev(() => { __tb.autopilot(); __tb.fast(900); setPad(0, [0, 7]);            // P1 is still holding Surge + throttle as the event ends
  for (let i = 0; i < 400 && __tb.G.state !== 'results'; i++) frames(1);
  const t1 = title(); frames(90); const st = __tb.G.state, t2 = title(); setPad(0, []); frames(2); return { t1, st, t2 }; });
ok(o.t1 === 'Results', 'G1 results screen appears: ' + o.t1);
ok(o.st === 'results' && o.t2 === 'Results', `G2 a button held through the finish must not auto-select "Race again" (state=${o.st}, title=${o.t2})`);
if (await ev(() => __tb.G.state) !== 'results') await ev(() => { __tb.fast(900); for (let i = 0; i < 400 && __tb.G.state !== 'results'; i++) frames(1); frames(60); });
await ev(() => { goto(2, 'Main menu'); press(2, 0); }); ok(await ev(() => title()) === 'Tidebreak', 'G3 pad 2 can leave the results screen');

console.log('single pad + keyboard');
o = await ev(() => { setPad(2, null); frames(2); goto(0, 'Arcade'); press(0, 0); goto(0, 'Continue'); press(0, 0); const sub = [...document.querySelectorAll('#menu .item .s')].map(e => e.textContent); goto(0, 'Start'); press(0, 0);
  const r = __tb.G.race; r.countdown = 0.01; frames(3); const [a, b] = r.humans; a.s = 1200; b.s = 1500; const v = [a.vt, b.vt];
  dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' })); frames(40); dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' })); return { sub, dvA: a.vt - v[0], dvB: b.vt - v[1] }; });
ok(o.sub[0]?.includes('Fake Pad 0') && o.sub[1]?.includes('Keyboard'), 'K1 machine select names each player\'s device: ' + JSON.stringify(o.sub));
ok(o.dvB > 5 && o.dvA < 1, `K2 one pad: keyboard drives P2 only (${o.dvA.toFixed(1)}, ${o.dvB.toFixed(1)})`);

ok(errs.length === 0, 'no page errors: ' + errs.slice(0, 3).join(' | '));
await b.close();
console.log(`\n${n - F.length}/${n} passed`);
if (F.length) { console.log('FINDINGS:\n  - ' + F.join('\n  - ')); process.exit(1); }
console.log('ALL PASS');
