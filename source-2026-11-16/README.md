# Tidebreak

Original repulsor racer: one island (Orren Shoals), three circuits plus reverses, four machine classes
(Skimmer, Cruiser, Twinjet, amphibious Diver), land, sea-surface and underwater sections.
Modes: League Run (two leagues, three rival tiers, solo or two-player co-op), Scenarios, Arcade
(Race, Elimination, Takedown, Time Trial; versus or team), Versus Tour. Two-player split screen.

## Run
    npm install
    npm run build        # writes dist/index.html, one self-contained file
    open dist/index.html # or: npm run dev
Use Chrome. Pads: W3C standard mapping (8BitDo Pro in X-input or Switch mode); Options > Remap for anything else.

## Controls
Pad: left stick / d-pad steer · RT accelerate · LT brake · A Surge · hold X Overburn · B drift · LB / RB ram · Start pause
Keys P1: W A S D · Space · Left Shift · C · Q E      Keys P2: arrows · / · . · , · N M      Esc or P pause

## Verify
    npm run gate                                   # headless sim gate (node only)
    node tests/flow.mjs                            # menu flows in headless Chrome
    node audits/2026-11-15/harness-couch.mjs       # fake-pad couch battery
    node audits/2026-11-15/harness-curve.mjs       # difficulty curve, perf smoke
    node gauntlet/photographer.mjs gauntlet/shots/x   # fixed-pose screenshots

Layout: `src/sim` pure logic (no renderer), `src/render` three.js, `src/main.js` flows, `audits/` reports and harnesses, `gauntlet/` direction, critic charter, log, shots.
