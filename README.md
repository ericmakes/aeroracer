# Aeroracer

A browser racer for desktop and phone. Play: https://aeroracer.netlify.app

## What is in this repository

1. `site/` is the current built game (build `c68787e`, 15 December 2026). This folder is what gets published.
2. `wrangler.jsonc` tells Cloudflare to publish `site/`.
3. `source-2026-11-16/` is the last full, readable source snapshot (16 November 2026). The game in `site/` is a month newer than this source; the newer source exists only as the minified code inside `site/assets/index-*.js`.

Asset licences and credits are listed in the game under Options > Credits.
