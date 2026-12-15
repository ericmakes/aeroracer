# gauntlet-log (append-only)

## Round 1 — 2026-11-15 — shots gauntlet/shots/round-1
Critic (fresh context): A1 REVISE 4/10 · A2 REVISE 3/10 · A3 REVISE 3/10 · B1 REVISE 4/10.
Root causes found by the builder from the notes:
- A2 "milky lane, props on the surface": the invisible road deck over open water still wrote depth, so the sea was never drawn inside the lane and the seabed showed through. Fix: alphaTest on the deck.
- L1 everywhere: the chase camera was a position spring; at speed the machine ran ~16 m away from it. Fix: smooth the direction, keep the distance rigid; frame per class.
- A3: caustics were at a 57 m period (read as blotches), ceiling was a flat dark colour, kelp were 2 m paper blades.
- Three poses were wrong for their task (06, 10, 11). Fix: zone-addressed poses (z:<zone>:<run>:<fraction>).
- B1: one shared minimap on the divider; third gauge unreadable. Fix: minimap per half, equal gauges, P1/P2 tags.
Also: sandstone palette and strata, no boulders on steep faces, chevron boards on corners, 11 m flat shoulder so terrain never pokes through the kerb, softer sun disc, rock hazards clear of the edge line.
Gate 401/401, flow 55/55, couch 33/33 after the changes.

## Round 2 — shots gauntlet/shots/round-2
Critic (fresh context): A1 REVISE 5/10 · A2 REVISE 4/10 · A3 REVISE 5/10 · B1 REVISE 6/10.
Builder changes: camera framed on each model's measured width; triplanar cliff texture; 7.8 m terrain grid; textured barrier panels; chevrons on gentler bends; smoother underwater ceiling and lighter fog; darker seabed sand; more and brighter coral; ripple light on the sea near the camera; fewer and smaller sparks; no exhaust on the grid; status line and minimap get dark backing; rock hazards further from the edge.
Gate 395/395, flow 55/55, couch 33/33.

## Round 3 (cap) — shots gauntlet/shots/round-3
Critic (fresh context): A1 REVISE 6/10 · A2 REVISE 7/10 · A3 REVISE 6/10 · B1 PASS 7/10.
Real defect found by the critic: corner chevrons pointed the wrong way (mirrored texture on the wrong side). Fixed.
Post-round changes, NOT judged by a critic (shots in gauntlet/shots/round-3-post): chevron direction, wider framing at rest, smaller boulders and none on slopes over 0.3, no banking at a standstill, brighter underwater fog matched to the dome, warm coral hues only, taller edge glow, less surface spray.
Open after the cap (PARKED for the owner's eyes on a real GPU): A1 cliff surface detail at close range; A3 whether the ceiling reads as a water surface in motion; overall whether the machines look good enough.
Gate 395/395, flow 55/55, couch 33/33, curve pass.

## Round 4 — owner verdict on the previous build: "These still look like Claude shapes". Direction v2 adds L8 (not primitives) and L9 (lit, graded image); new task C1 with close-up shots 13-16.
Builder, before the round: HDR post chain (bloom, speed blur, grade, vignette, grain), sun shadows, lofted hulls with clearcoat liveries, afterburner cones and light trails, foam wakes, depth-coloured sea with shoreline foam, lamp standards, light shafts, fish schools.
Critic (fresh context): A1 REVISE 4 · A2 REVISE 5 · A3 REVISE 4 · B1 REVISE 5 · C1 REVISE 3. Key notes: machines still read as parts stuck together with no fillets; no visible cast shadow under them; cliffs are smooth dunes with blocky texture; wakes are hard quads.

## Round 5 — shots gauntlet/shots/round-5
Builder: hulls rebuilt as signed-distance bodies polygonised by surface nets (src/render/sdf.js), so every volume fillets into its neighbour and intakes, cockpits and diffusers are cut from the solid; glass canopies over seated pilots; turbine faces in the nozzles; a filleted rider on the bike. Cliffs terraced into ledges with a triplanar rock normal map. Lighter deck, stronger key light and weaker fill so cast shadows read. Soft foam texture, water sparkle, smaller bubbles.
Critic (fresh context): A1 REVISE 5 · A2 REVISE 6 · A3 REVISE 5 · B1 REVISE 6 · C1 REVISE 4 (round 4: 4, 5, 4, 5, 3).
C1 verdict: each hull is now one continuous body, but reads as an inflated shape with primitive parts attached; no designed crease lines, no material separation, shared engine and canopy units. "Placeholder tier" against commercial vehicle art.
Critic's stated ceiling: crease lines, material breakup and procedural decals are reachable in code; authored silhouette design, hard-surface panel modelling and baked texture detail are not, without sculpted meshes and authored textures.
Open decision for the owner: bring in authored or generated meshes for the four machines (as the kea game did for its props), or keep iterating on code-generated hulls.

## Round 6 — shots gauntlet/shots/round-6
Builder: the four machines replaced with generated meshes (original concept art -> Meshy 7 image-to-3D via the owner's Higgsfield account, textures cut to 1024 px WebP, inlined in the build). Team colour is painted in the shader onto bright unsaturated paintwork only. Engine cores, flames and trails re-attached at each mesh's nozzles. Code-built hulls remain as the fallback (?nomesh).
Critic (fresh context): A1 REVISE 5 · A2 REVISE 6 · A3 REVISE 5 · B1 REVISE 6 · C1 REVISE 6 (round 5: 5, 6, 5, 6, 4).
C1: "the machines now read as designed vehicles, not primitives"; "mid-tier indie or older mobile level, roughly one generation short of commercial racing vehicle art". Remaining tells: flat cone/disc exhausts, faceted cruiser hull, flat-plate fins, one uniform paint material, opaque glass, no livery.
Critic's weakest item overall: canyon walls (smeared, strata-less) filling 40-60% of land frames.

## Round 7 — shots gauntlet/shots/round-7
Builder: strata painted in the terrain shader on steep faces; speed blur halved and pushed to the frame edge; sea keeps its colour to the horizon with longer-range sparkle; denser underwater fog, stronger road caustics, weaker seabed caustics; welded (smooth) rocks and coral; clearcoat on the generated paint; soft additive engine cores; wakes ease in at the hull; countdown digit raised.
Critic (fresh context): A1 REVISE 6 · A2 REVISE 6 · A3 REVISE 6 · B1 REVISE 6 · C1 REVISE 6 (round 6: 5, 6, 5, 6, 6).
Critic's weakest item: environment surfaces (walls, seabed, road) are smooth geometry with low-frequency texture, "a generation behind the machines sitting on them".
Post-round, not judged: engine cores moved out of the nozzles (they were hidden inside the mesh at idle).

## Round 8 — shots gauntlet/shots/round-8
Owner direction before the round: "Do all" (feel, audit fixes, environment, second machines, ghost, dive lanes); then "make sure the proportions are right, there has to clearly be room for a pilot"; then "skim speeders are cool, don't need the bikes".
Builder: second machine per class as generated meshes (Wisp, Brute, Longhaul, Bulwark); every machine rescaled against a 1.8 m seated pilot (tools/inspect.mjs); bike class retired and replaced by a Skimmer class (fastest on surface water) that still wears the two bike meshes as placeholders; terrain grid 384 -> 512 with warped benches and a broken rim; strata buttes; staghorn, table and tube coral; fish with bodies and fins; Diver-only dive lanes under the surface with lane lights; time-trial ghost; near-miss, overtake, lap and finish effects; hit-stop; boost camera lag and corner look-ahead; loading screen; staggered grid; softened contact for the first 10 s.
Critic (fresh context): A1 REVISE 6 · A2 REVISE 6 · A3 REVISE 6 · B1 REVISE 6 · C1 REVISE 6 (round 7: 6, 6, 6, 6, 6). No task passed.
Critic's weakest item: 19_close_longhaul (box fuselage, plain tapered pods, pin-size engine glow).
Open notes not yet worked: no fish visible in the three underwater shots; new coral reads as primitives at close range; wake is a hard-edged quad in 11 and 21; skimmer leaves no wake at speed in 03; white unshaded buoys; "CLOSE! +SURGE" banner touches the minimap in split screen; exhaust cones hard-edged on Pike and Bulwark; engines barely lit on Brute, Longhaul, Meridian.
A1, A2, A3, B1, C1 have all now passed the three-round cap: PARKED for the owner's eyes on a real GPU.
Gate 411/411, flow 55/55, couch 33/33, sandbox 9/9, curve pass.
