import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1600, height: 800 } });
for (const a of process.argv.slice(2)) { const [m, q = ''] = a.split('?'); await p.goto('http://localhost:5199/inspect.html?m=' + m + '&' + q); await p.waitForFunction('window.__done', null, { timeout: 60000, polling: 300 }); console.log(m, (await p.evaluate('window.__size')).map(x => x.toFixed(2)).join(' ')); await p.screenshot({ path: `/tmp/insp-${m}.png`, clip: { x: 0, y: 200, width: 1600, height: 400 } }); }
await b.close();
