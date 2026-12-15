# Aeroracer

A browser racer for desktop and phone. Play: https://aeroracer.netlify.app

## Layout

1. `src/`, `index.html`, `package.json`, `vite*.config.js`: the game's source. `npm install`, then `npm run build:web` (hosted build, into `dist-web/`) or `npm run build` (one self-contained `dist/index.html`).
2. `site/`: the built game that is published. `wrangler.jsonc` tells Cloudflare to publish this folder.
3. `source-2026-11-16/`: the last hand-written source snapshot (16 November 2026), kept as the map for restoring file layout, names and comments.
4. `tools/recovery/`: how `src/game.js` was rebuilt from the published build on 16 December 2026, and the proof that it builds the same game.

## State of the source

`src/game.js` is one file with machine-shortened names and no comments. It builds a game identical to the published one. Splitting it back into files and restoring names and tests is in progress.

Asset licences and credits are listed in the game under Options > Credits.
