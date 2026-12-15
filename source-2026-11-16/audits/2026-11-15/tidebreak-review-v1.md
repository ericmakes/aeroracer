# Tidebreak review v1 (2026-11-15) — Standard scope, first audit

## 0. Verdict
The build is a complete, mechanically sound first slice: one planet, three circuits plus reverses, four classes / eight machines, four modes, League Run (two leagues, three rival tiers), three Scenarios, Versus Tour, two-player split screen, pad remapping. The audit found **two couch showstoppers and one campaign cliff, all three fixed in this pass with harnesses that now pass**. What no tool here can certify is frame rate on a real GPU, handling feel, and whether it is fun. Those are on the eyeball list.

## Method
Specimen: `dist/index.html` built from commit under audit (single file, ~620 KB); sim modules in `src/sim` tested directly under node (same source the build bundles, not a twin).

Capability map: state root `window.__tb.G` (`state`: menu | race | paused | results | shot); tick `tick(race, inputs)` at fixed 1/120 s, driven by `advance()` from `step(dt, now)`; input seam `readPlayer(i, dev)` (held) and `readMenu(now)` (edges), per-event device locks in `G.locks`; entities `race.racers[]` (`s, d, yaw, vt, vn, heat, surge, hull, lap, wrecked, invuln, eliminated, finished`); level data `buildTrack(id, reverse)`; persistence `save.js` → `localStorage['tidebreak_save_v1']`; headless: sim needs no stubs; browser harnesses use Playwright + software GL with drawing switched off.

| Tool | Proves | Blind to |
|---|---|---|
| `tests/gate.mjs` (node, 386 assertions) | sim laws, modes, campaign logic, determinism | everything visual, feel |
| `tests/flow.mjs` (browser, 55) | every menu path by keyboard, events reach results, no console errors | pads, pixels |
| `audits/2026-11-15/harness-couch.mjs` (browser, 33) | pad nav, device isolation, pause, haptics, disconnect | real hardware, real 8BitDo firmware |
| `audits/2026-11-15/harness-curve.mjs` (node) | difficulty curve by scripted bot, tick cost, adversarial states | human skill |
| Captures (`gauntlet/photographer.mjs`) | scenes render, layout | motion, frame rate (software GL runs ~1 fps here) |
| Owner's eyes | taste, feel, fun, performance | nothing |

Skipped with reason: join-room matrix and late join (the game has no join room; player count is a menu value). Pixel tripwire folded into the gauntlet photographer.

## SHOWSTOPPER (both fixed)
- **S1. Unplugging one pad handed that player's machine to the other pad.** Devices were re-derived every frame from "first pad, second pad". Who notices: any two-player session the first time a pad sleeps or drops Bluetooth. Harness: couch H2-H4 (failed 3/3 before). Fix: `lockDevices()` / `resolveDevices()` in `src/input.js`, bound in `launch()`; the pause menu now names the disconnected player; a pad that returns under a new index is re-adopted.
- **S2. A button still held at the flag skipped the results screen.** Holding Surge (A) across the finish fired "Race again" the frame results opened. Who notices: nearly everyone, first race. Harness: couch G2. Fix: `armMenu()` in `src/input.js`, called on results (0.8 s) and pause (0.2 s): held buttons must be released first.

## HIGH (fixed)
- **H1. Campaign cliff.** A bot at the same skill as the 'hard' AI cleared the Championship 0/12, events 5-6 under 20%. Who notices: every player, by the fifth heat. Harness: `harness-curve.mjs`. Fix (`src/sim/campaign.js`): AI upgrade creep cut, field at 'normal' with only the rival at 'hard'; new Rivals tier on the league menu (Relaxed / Standard / Fierce). After: hard bot 33% at the final on Standard; mid-skill bot 100% on Relaxed.
- **H2. Nothing taught the controls in a race.** The only controls card was two menus deep. Who notices: a guest handed a pad. Fix: the first three events print the controls on the grid in the terms of the device in use (pad or keys), with the mode's one-line rule.
- **H3. A race with idle players never ended** (ran to the 15-minute hard cap). Found by the gate's couch section. Fix: 60 s after the winner if no player has finished.
- **H4. Tour standings grew a new set of rivals each round.** Fix: fixed six-rival roster per tour.

## MEDIUM (fixed unless noted)
- Slipstream, kelp drag and ram cooldown were simulated but invisible: now on the HUD status line. Who notices: anyone wondering why they sped up or slowed down.
- Overheat had no sound; finish and elimination were silent: added.
- Results listed unfinished rivals as a wall of DNF: now projected times marked "est".
- Menus ignored the mouse: items are clickable.
- No reduced-motion control: Camera shake option added.
- **Open:** no music. **Open:** no gap-to-rival readout. **Open:** time trial has no ghost.

## OPPORTUNITIES (ranked by impact ÷ effort)
1. **Gap readout** (+0.8 s to the machine ahead / behind) in `view.js updateHud`. Small; racing-genre staple. *Best one-session build.*
2. **Music**: a synthesised loop per zone (land / underwater low-pass) in `audio.js`.
3. **Time-trial ghost** of the saved best lap (`save.js` + `view.js`).
4. **Dive lanes**: optional submerged shortcut lanes on skim sections that only Divers can take (the owner's "both eventually" item b).
5. **Second planet** with its own circuit set; the track builder is parametric, so this is content work.
6. **Rear-view / look-back button**; **camera distance option**.
7. **Livery choice** per player so two of the same machine read apart in split screen.
8. **Photo finish + race replay camera** on the results screen.

Prediction, the next three asks: (a) "it needs music", (b) "show me how far ahead I am", (c) "more tracks / another planet".

## Convention diff
| Convention (arcade racers) | This game | Earned? |
|---|---|---|
| RT accelerate, LT brake | same | - |
| A = boost | A = Surge | - |
| Second, riskier boost on a face button | hold X = Overburn | yes: mirrors the source game's two-boost design |
| Drift on B / X | B | - |
| Shunt on bumpers or stick | LB / RB | - |
| Start pauses | same | - |
| Minimap, position, lap, lap timer | present | - |
| Gap to rivals | absent | no → opportunity 1 |
| Music | absent | no → opportunity 2 |
| Ghost in time trial | absent | no → opportunity 3 |
| Reset-to-track button | not needed: the course is walled and wrecks respawn | yes |

One-sentence test: "Right trigger goes, left trigger stops, A is the safe boost, hold X for the dangerous one, B drifts, bumpers ram." Passes.
First contact: 7 inputs from boot to a League grid, 6 to an Arcade grid; controls shown on that grid.

## Certification (all new)
| Battery | Result |
|---|---|
| Gate | 386 / 386 |
| Flow | 55 / 55 |
| Couch | 33 / 33 (was 28 / 33) |
| Curve + perf + adversarial | pass; sim cost 0.03 ms per frame |

## Personas
- Veteran: "The two-boost heat game works; I want my gap to the leader." (opp 1)
- Casual partner: "It told me the buttons on the start line. Good. Why is there no music?" (H2, opp 2)
- Kid: "Mine is the same as yours." (opp 7)

## Scorecard
Boot-to-play B · Input parity A- · Couch ceremony B+ · Feedback & juice C+ (no music) · Fairness & mercy B · Persistence B+ · Robustness A- · Convention fit B · First five minutes B.

## Design credits
Deterministic seeded sim with injectable RNG; class balance within 8% per circuit with Divers fastest on the trench; water that both cools the engine and slows non-Divers gives every circuit a real choice of machine.

## Eyeball list (owner only)
1. Frame rate on the Mac in split screen. Not measurable here.
2. Handling feel per class; drift; whether Overburn is fun or just risky.
3. Camera distance and FOV at speed; underwater readability.
4. Real 8BitDo Pro pads: mapping reported by Chrome, rumble, trigger range.
5. Whether the machines look good enough.
