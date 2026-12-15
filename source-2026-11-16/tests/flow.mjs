// Browser flow test: drives the real menus with the keyboard in headless Chrome,
// plays events on autopilot, and fails on any console error.
// usage: node tests/flow.mjs [screenshotDir]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] ? path.resolve(process.argv[2]) : null; if (outDir) fs.mkdirSync(outDir, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on('pageerror', e => errs.push('pageerror: ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
let pass = 0; const fails = [];
const ok = (c, l) => { if (c) pass++; else { fails.push(l); console.log('  FAIL ' + l); } };
const key = async (k, n = 1) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await p.waitForTimeout(90); } };
const title = () => p.evaluate(() => document.querySelector('#menu .title')?.textContent || document.querySelector('#menu .logo')?.textContent || '');
const focus = () => p.evaluate(() => document.querySelector('#menu .item.f .l')?.firstChild?.textContent || '');
const state = () => p.evaluate(() => window.__tb.G.state);
const shot = async (name) => { if (!outDir) return; await p.evaluate(() => { window.__tb.G.noRender = false; }); await p.waitForTimeout(2600); await p.screenshot({ path: path.join(outDir, name + '.png') }); await p.evaluate(() => { window.__tb.G.noRender = true; }); };
const goto = async (label) => { for (let i = 0; i < 14; i++) { if ((await focus()).toLowerCase().startsWith(label.toLowerCase())) return true; await key('ArrowDown'); } return false; };
const playOut = async () => {      // autopilot the current event to the results screen
  await p.evaluate(() => { window.__tb.autopilot(); });
  await p.waitForTimeout(400);
  await p.evaluate(() => window.__tb.fast(900));
  await p.waitForFunction(() => window.__tb.G.state === 'results', null, { timeout: 60000 });
  await p.waitForTimeout(950);       // results ignore input for 0.8s so a held boost can't skip them
};

await p.goto('file://' + path.join(ROOT, 'dist', 'index.html'));
await p.waitForFunction(() => window.__tb && document.querySelector('#menu .logo'), null, { timeout: 90000 });
await p.evaluate(() => { window.__tb.G.noRender = true; });
ok((await title()).includes('Tide'), 'title screen shows'); await shot('ui_01_title');
await key('Enter'); ok((await title()) === 'Tidebreak', 'main menu opens'); await shot('ui_02_main');
ok((await focus()) === 'League Run', 'first item focused');
await key('Escape'); ok((await title()).includes('Tide') && !(await focus()), 'back returns to title'); await key('Enter');

// ---- arcade, one player
ok(await goto('Arcade'), 'arcade listed'); await key('Enter'); ok((await title()) === 'Event setup', 'arcade setup opens'); await shot('ui_03_arcade');
ok(await goto('Continue'), 'continue item'); await key('Enter'); ok((await title()) === 'Choose your machine', 'machine select opens');
await key('ArrowRight'); await p.waitForTimeout(500); await shot('ui_04_machine');
ok(await goto('Start'), 'start item'); await key('Enter');
ok((await state()) === 'race', 'race starts'); ok(await p.evaluate(() => document.querySelectorAll('#hud .hud').length === 1), 'one HUD');
await p.waitForTimeout(4500); await shot('ui_05_race');
ok(await p.evaluate(() => window.__tb.G.race.state === 'racing'), 'countdown completes');
await key('Escape'); ok((await state()) === 'paused' && (await title()) === 'Paused', 'pause works'); await p.waitForTimeout(300); await shot('ui_06_pause');
const t0 = await p.evaluate(() => window.__tb.G.race.time); await p.waitForTimeout(600);
ok(await p.evaluate((t) => window.__tb.G.race.time === t, t0), 'sim frozen while paused');
await key('Escape'); ok((await state()) === 'race', 'resume works');
await playOut(); ok((await title()) === 'Results', 'results screen'); await shot('ui_07_results');
ok(await p.evaluate(() => document.querySelectorAll('table.res tr').length === 9), 'eight result rows');
await key('Enter'); ok((await state()) === 'race', 'race again restarts');
await key('Escape'); await p.waitForTimeout(300); await goto('Quit'); await key('Enter'); ok((await title()) === 'Tidebreak' && (await state()) === 'menu', 'quit returns to main menu');

// ---- arcade, two players split screen, every mode
for (const mode of ['Race', 'Elimination', 'Takedown', 'Time Trial']) {
  await goto('Arcade'); await key('Enter');
  for (let i = 0; i < 4; i++) { if (await p.evaluate(() => document.querySelector('#menu .item.f .v')?.textContent) === mode) break; await key('ArrowRight'); }
  await goto('Players'); if (await p.evaluate(() => document.querySelector('#menu .item.f .v')?.textContent) !== '2') await key('ArrowRight');
  await goto('Continue'); await key('Enter'); await goto('Start'); await key('Enter');
  ok((await state()) === 'race' && await p.evaluate(() => document.querySelectorAll('#hud .hud').length === 2), `2P ${mode}: starts with two HUDs`);
  if (mode === 'Race') { await p.waitForTimeout(4200); await shot('ui_08_split'); }
  await playOut(); ok((await title()) === 'Results', `2P ${mode}: reaches results`);
  await goto('Main menu'); await key('Enter'); ok((await title()) === 'Tidebreak', `2P ${mode}: back to menu`);
}

// ---- league run: new run, play heat, shop, hub, save and continue
await goto('League Run'); await key('Enter'); ok((await title()) === 'Enter the league', 'league menu'); await shot('ui_09_league');
await goto('Start'); await key('Enter'); ok((await title()) === 'Choose your heat', 'hub opens'); await shot('ui_10_hub');
await key('Enter'); await goto('Start'); await key('Enter'); ok((await state()) === 'race', 'league heat starts');
await playOut(); const verdict = await title(); ok(['Heat cleared', 'Heat failed'].includes(verdict), `league verdict (${verdict})`); await shot('ui_11_league_result');
ok(await p.evaluate(() => !!window.__tb.store().run), 'run saved');
if (verdict === 'Heat cleared') { await key('Enter'); ok((await title()).includes('credits'), 'shop opens'); await shot('ui_12_shop'); await key('Enter'); await goto('Done'); await key('Enter'); }
else { await goto('Back to the hangar'); await key('Enter'); }
ok((await title()) === 'Choose your heat', 'back at hub'); await goto('Save and quit'); await key('Enter');
await goto('League Run'); await key('Enter'); ok(await goto('Continue saved run'), 'continue offered'); await key('Enter'); ok((await title()) === 'Choose your heat', 'continue resumes hub');
await key('Escape');

// ---- scenarios, tour, garage, options
await goto('Scenarios'); await key('Enter'); await goto('Deepwater'); await p.waitForTimeout(300); await shot('ui_13_scenarios'); await key('Enter'); ok((await title()) === 'Trench Qualifying', 'scenario briefing');
await key('Enter'); ok((await state()) === 'race', 'scenario starts'); await playOut(); ok(['Event cleared', 'Event failed'].includes(await title()), 'scenario verdict');
await goto('Main menu'); if (!(await focus()).startsWith('Main')) { await key('Enter'); await goto('Quit'); } await key('Enter');
if ((await title()) !== 'Tidebreak') { await goto('Quit scenario'); await key('Enter'); }
ok((await title()) === 'Tidebreak', 'scenario exits to menu');
await goto('Versus Tour'); await key('Enter'); await goto('Start'); await key('Enter'); ok((await title()).length > 0 && (await focus()) === 'Start round', 'tour briefing'); await shot('ui_14_tour');
await key('Enter'); ok((await state()) === 'race', 'tour round starts'); await playOut(); ok((await title()) === 'Round results', 'tour round results');
await key('Enter'); ok((await title()) === 'Player 1: pick one', 'P1 upgrade pick'); await key('Enter'); ok((await title()) === 'Player 2: pick one', 'P2 upgrade pick'); await key('Enter');
ok((await focus()) === 'Start round', 'tour round 2 briefing'); await goto('Quit tour'); await key('Enter');
await goto('Garage'); await key('Enter'); await key('ArrowDown'); await p.waitForTimeout(300); await shot('ui_15_garage'); ok((await title()).startsWith('League Marks'), 'garage opens'); await key('Escape');
await goto('Options'); await key('Enter'); ok((await title()) === 'Settings', 'options open'); await shot('ui_16_options');
await goto('Controls'); await key('Enter'); ok((await title()) === 'Controls', 'controls card'); await shot('ui_17_controls'); await key('Escape'); await key('Escape');
ok((await title()) === 'Tidebreak', 'options back out');

ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 4).join(' | '));
console.log(`\n${pass} passed, ${fails.length} failed`);
await b.close();
if (fails.length) { console.log('FLOW-FAIL'); process.exit(1); }
console.log('FLOW-OK');
