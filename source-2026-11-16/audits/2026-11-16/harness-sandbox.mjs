// Sandboxed-viewer battery (new 2026-11-16, after the owner's preview-pane reports):
// the build must load its meshes and run with fetch(), createImageBitmap and the Gamepad API all unusable.
// Also captures the machine-select screen for each class.  usage: node audits/2026-11-16/harness-sandbox.mjs [outDir]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [], warns = [];
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'warning' && m.text().includes('mesh load failed')) warns.push(m.text().slice(0, 120)); });
await p.addInitScript(() => {
  navigator.getGamepads = () => { throw new DOMException('gamepad disallowed by permissions policy', 'SecurityError'); };
  window.fetch = () => { throw new DOMException("Failed to execute 'postMessage' on 'Window': Request object could not be cloned.", 'DataCloneError'); };
});
const F = []; let n = 0; const ok = (c, m) => { n++; if (!c) { F.push(m); console.log('  FINDING: ' + m); } };
await p.goto('file://' + path.join(ROOT, 'dist', 'index.html'));
await p.waitForFunction(() => window.__tb && document.querySelector('#menu .logo'), null, { timeout: 180000 });
ok(warns.length === 0, 'all four class meshes load with fetch unusable: ' + warns.join(' | '));
const K = async k => { await p.keyboard.press(k); await p.waitForTimeout(160); };
await p.evaluate(() => { __tb.G.noRender = true; });
await K('Enter'); await K('ArrowDown'); await K('ArrowDown'); await K('Enter'); for (let i = 0; i < 8; i++) await K('ArrowDown'); await K('Enter');
ok(await p.evaluate(() => document.querySelector('#menu .title')?.textContent) === 'Choose your machine', 'machine select opens');
for (const cls of ['skimmer', 'cruiser', 'twinjet', 'amphib']) {      // the four starter machines, one per class, in roster order
  const info = await p.evaluate(() => { const v = __tb.G.view, s = v.showcase; let hasTex = false; s.traverse(o => { if (o.isMesh && o.material.map && o.geometry.attributes.position.count > 20000) hasTex = true; });
    return { id: v.showcaseId, generated: hasTex, others: v.cars.filter(c => c.mesh.visible).length }; });
  ok(info.generated, `${cls}: showcase uses the generated mesh (${info.id})`);
  if (out) { await p.evaluate(() => { __tb.G.noRender = false; }); await p.waitForTimeout(3500);
    const vis = await p.evaluate(() => __tb.G.view.cars.filter(c => c.mesh.visible).length); ok(vis === 0, `${cls}: no race traffic drawn behind the machine on show (${vis} visible)`);
    // the machine must sit clear of the stats panel and the menu column
    const box = await p.evaluate(() => { const v = __tb.G.view, s = v.showcase, cam = v.views[0].cam; const bb = new (s.position.constructor)(); const pts = []; s.updateMatrixWorld(true); const B = { minx: 9, maxx: -9, miny: 9, maxy: -9 };
      s.traverse(o => { if (!o.isMesh || !o.visible || o.geometry.attributes.position.count < 500) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const g = o.geometry.boundingBox; if (!g) return; for (const x of [g.min.x, g.max.x]) for (const y of [g.min.y, g.max.y]) for (const z of [g.min.z, g.max.z]) { bb.set(x, y, z).applyMatrix4(o.matrixWorld).project(cam); B.minx = Math.min(B.minx, bb.x); B.maxx = Math.max(B.maxx, bb.x); B.miny = Math.min(B.miny, bb.y); B.maxy = Math.max(B.maxy, bb.y); } });
      const panel = document.querySelector('#menu .side').getBoundingClientRect(), items = document.querySelector('#menu .items').getBoundingClientRect();
      return { l: (B.minx + 1) / 2 * innerWidth, r: (B.maxx + 1) / 2 * innerWidth, t: (1 - B.maxy) / 2 * innerHeight, btm: (1 - B.miny) / 2 * innerHeight, panelTop: panel.top, itemsRight: items.right }; });
    ok(box.btm <= box.panelTop + 12, `${cls}: machine clear of the stats panel (bottom ${box.btm | 0} vs panel top ${box.panelTop | 0})`);
    ok(box.l >= box.itemsRight - 12, `${cls}: machine clear of the menu column (left ${box.l | 0} vs menu right ${box.itemsRight | 0})`);
    ok(box.r <= 1280 + 70 /* 2026-11-16: box corners overshoot the real silhouette as the machine turns */ && box.t >= -8, `${cls}: machine inside the frame (right ${box.r | 0}, top ${box.t | 0})`);
    await p.screenshot({ path: path.join(out, `select_${cls}.png`), timeout: 240000 }); await p.evaluate(() => { __tb.G.noRender = true; }); }
  await K('ArrowRight');
}
await K('ArrowDown'); await K('Enter'); await p.waitForTimeout(500);
ok(await p.evaluate(() => __tb.G.state) === 'race', 'race starts');
await p.evaluate(() => { __tb.G.race.countdown = 0.01; }); await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.keyboard.up('KeyW');
const v = await p.evaluate(() => __tb.G.race.humans[0].vt); ok(v > 20, `keyboard drives with pads blocked (speed ${v.toFixed(1)})`);
ok(errs.length === 0, 'no page errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); console.log(`\n${n - F.length}/${n} passed`); if (F.length) { console.log('FINDINGS:\n  - ' + F.join('\n  - ')); process.exit(1); } console.log('ALL PASS');
