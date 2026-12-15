# Aeroracer

A browser racer for desktop and phone. Play: https://aeroracer.netlify.app

## Layout

1. `src/`, `index.html`, `package.json`, `vite*.config.js`: the game's source. `npm install`, then `npm run build:web` (hosted build, into `dist-web/`) or `npm run build` (one self-contained `dist/index.html`).
2. Publishing: every push to `main` is built and published by Cloudflare (`npm run build:web`, then the `dist-web/` folder; see `wrangler.jsonc`). `site/` is a copy of the 15 December build.
3. `source-2026-11-16/`: the last hand-written source snapshot (16 November 2026), kept as the map for restoring file layout, names and comments.
4. `tools/recovery/`: how `src/game.js` was rebuilt from the published build on 16 December 2026, and the proof that it builds the same game.

## State of the source

`src/` is split into 23 modules in the original layout (`sim/`, `render/`, `audio.js`, `input.js`, `menu.js`, `save.js`, `scan.js`, `main.js`). About 600 names are restored; the rest are still machine-shortened, and there are no comments. It builds a game identical to the published one (`tools/recovery/canon.mjs` compares builds). `npm run gate` runs the rebuilt rules test (1169 checks; 5 November checks are retired until rewritten). The browser flow test and the danger harnesses are still to be rebuilt.

Asset licences and credits are listed in the game under Options > Credits.
