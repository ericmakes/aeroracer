# Tidebreak review v2 (2026-11-16) — regression mode, Standard scope

## 0. Verdict
The saved harness set from v1 was rerun first and is green. Since v1 the build gained generated machine meshes, an HDR render chain, music, a gap readout and quality options. This pass found **one showstopper from the owner's own machine (crash where the Gamepad API is blocked), one high (meshes failed to load in sandboxed viewers), and one high from the owner's screenshot (machine-select showcase colliding with the stats panel and race traffic)**. All three are fixed with a new saved harness. Frame rate, feel and real pads remain unmeasured: the first real-GPU session has only reached the menus.

## Method
Specimen: `dist/index.html`, 21.8 MB single file with four embedded GLB meshes. Capability map unchanged from v1; additions: `preloadMeshes()` in `src/render/models.js` (templates per class, shader team colour), `makePost()` in `src/render/post.js`, music in `src/audio.js`.

| Tool | Proves | Blind to |
|---|---|---|
| `tests/gate.mjs` | sim laws, modes, campaign logic | visuals, feel |
| `tests/flow.mjs` | menu paths by keyboard, no console errors | pads, pixels |
| `audits/2026-11-15/harness-couch.mjs` | fake-pad isolation, pause, haptics, disconnect | real hardware |
| `audits/2026-11-15/harness-curve.mjs` | difficulty by scripted bot, tick cost | human skill |
| `audits/2026-11-16/harness-sandbox.mjs` (new) | runs with fetch, createImageBitmap and Gamepad API unusable; showcase framing | other viewer restrictions not yet seen |
| Captures | scenes render, layout | motion, frame rate (software GL ~1 fps) |
| Owner's machine | everything | nothing. Two of this pass's three findings came from it |

## SHOWSTOPPER (fixed)
- **S3. Crash in viewers that block the Gamepad API.** `navigator.getGamepads()` threw a SecurityError every frame and the loop died on the first menu. Who notices: anyone opening the file in the Claude preview pane, immediately. Harness: `harness-sandbox.mjs`. Fix: `pads()` in `src/input.js` catches once and marks pads blocked; title and Options say so; keyboard works.

## HIGH (fixed)
- **H5. Generated meshes fell back to the old hulls in the preview pane.** GLTFLoader's fetch of the embedded data was intercepted and failed (`DataCloneError`). Who notices: same audience; they see the old shapes and conclude the meshes never shipped. Fix: `preloadMeshes()` decodes the embedded file by hand and decodes textures through `<img>`; no fetch anywhere.
- **H6. Machine-select showcase sat on top of the stats panel with race traffic passing through it.** Owner screenshot. Fix (`src/render/view.js`): showcase framed from its own size into the upper right; the race field is hidden while a machine is on show. Harness asserts clear of panel, clear of menu, inside frame, zero traffic visible, for all four classes.
- **H7. Collision boxes were narrower than the new meshes** (up to 1 m of visible overlap per side). Fix: class `w`/`len` in `src/sim/vehicles.js` set to the mesh sizes; gate and curve rerun green.

## MEDIUM
- Fixed: engine glow was a flat disc; now a soft additive core. Countdown digit covered the machine ahead; moved up.
- Open: autopilot traffic clips hulls on the grid (two machines interpenetrate in the start shot). Who notices: anyone watching the grid.
- Open: bike nozzle glow placement is approximate.
- Open: 21.8 MB file takes a few seconds to show the title; no loading indicator. Who notices: every launch.
- Open from v1: no time-trial ghost.

## OPPORTUNITIES (ranked)
1. **Loading indicator** before the title (one line in `index.html`). *Best one-session build.*
2. **Environment detail pass**: the critic's weakest item is now walls, seabed and road, a generation behind the machines.
3. **Second machine per class as its own mesh** (currently a repaint of the first).
4. **Time-trial ghost.**
5. **Dive lanes** for Divers; **second planet**.

Prediction check against v1: (a) "needs music" — built before being asked; (b) "show the gap" — built; (c) "more tracks" — not yet asked. New prediction: (a) "the world doesn't match the machines", (b) "frame rate / it stutters" on first real play, (c) "the second machine is just a recolour".

## Certification
| Battery | Result | Rerun / new |
|---|---|---|
| Gate | 395 / 395 | rerun |
| Flow | 55 / 55 | rerun |
| Couch | 33 / 33 | rerun |
| Curve, perf, adversarial | pass; sim 0.025 ms per frame | rerun |
| Sandbox | 25 / 25 | new |

## Scorecard
Boot-to-play B- (load time, no indicator) · Input parity A- · Couch ceremony B+ · Feedback & juice B (music in) · Fairness & mercy B · Persistence B+ · Robustness B+ (two environment crashes found by the owner, not by harness) · Convention fit B+ (gap readout in) · First five minutes B.

## Eyeball list (owner only)
1. Frame rate in Chrome, one and two players, Graphics High.
2. Handling feel per class; whether the wider collision boxes feel fair.
3. Real 8BitDo pads: mapping, triggers, rumble.
4. Whether the music is tolerable.
5. Nozzle glow placement on each machine.
