// Deterministic photographer: one browser per shot, fixed poses, no opinions.
// usage: node gauntlet/photographer.mjs <outDir> [shotId,shotId...]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
export const SHOTS = {
  '01_canyon_land':   'grand,0.06,meridian,1',
  '02_coast_drop':    'grand,0.235,sunder,1',
  '03_lagoon_skim':   'grand,z:skim:1:0.5,kestrel,1',
  '04_dive':          'grand,z:deep:1:0.04,pike,1',
  '05_trench_deep':   'grand,z:deep:1:0.5,pike,1',
  '06_trench_bike':   'trench,z:deep:1:0.6,kestrel,1',
  '07_climb_out':     'grand,z:skim:2:0.3,meridian,1',
  '08_cliffs':        'grand,0.88,longhaul,1',
  '09_split_land':    'canyon,0.08,meridian,2',
  '10_split_deep':    'trench,z:deep:1:0.4,sunder,2',
  '11_inner_lagoon':  'canyon,z:skim:2:0.5,bulwark,1',
  '12_start_grid':    'canyon,grid,brute,1',
  '13_close_bike':    'trench,grid,kestrel,1,close',
  '14_close_cruiser': 'trench,grid,meridian,1,close',
  '15_close_twinjet': 'trench,grid,sunder,1,close',
  '16_close_diver':   'trench,grid,pike,1,close',
  '17_close_wisp':    'trench,grid,wisp,1,close',
  '18_close_brute':   'trench,grid,brute,1,close',
  '19_close_longhaul':'trench,grid,longhaul,1,close',
  '20_close_bulwark': 'trench,grid,bulwark,1,close',
  '21_dive_lane':     'grand,z:skim:1:0.5,pike,1',
};
const out = path.resolve(process.argv[2] || path.join(HERE, 'shots', 'latest'));
const ids = process.argv[3] ? process.argv[3].split(',') : Object.keys(SHOTS);
fs.mkdirSync(out, { recursive: true });
const file = 'file://' + path.join(ROOT, 'dist', 'index.html');
for (const id of ids) {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`${file}?shot=${SHOTS[id] || id}${process.env.SHOT_EXTRA || ''}`);
  try { await p.waitForFunction(() => window.__shotReady === true, null, { timeout: 120000, polling: 250 }); } catch { errs.push('timeout'); }
  await p.screenshot({ path: path.join(out, id + '.png') });
  console.log(id, errs.length ? 'ERR ' + errs.slice(0, 3).join(' | ') : 'ok');
  await b.close();
}
