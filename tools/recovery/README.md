# How the source was recovered (16 December 2026)

The working source was lost; the published build survived. `src/game.js` was rebuilt from the published
`site/assets/index-7AKoIfh0.js`:

1. `stage1.mjs` removed the bundled three.js core, mapped three's minified names back to their real names
   (using the namespace object inside the bundle), turned the 153 asset URLs into imports and wrote `src/game.js`.
2. `canon.mjs` proves a build is the same program as another: it renames every binding by order of first use
   and prints the code, so two builds can be compared with `diff`. The rebuilt bundle and the published bundle
   came out identical (one unused constant aside).
3. `eq.mjs` runs the same seeded race in two builds and compares the racers tick by tick.
