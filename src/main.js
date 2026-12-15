import "./style.css";
import "three";
import "./sim/track.js";
import "./sim/vehicles.js";
import "./sim/physics.js";
import "./sim/dangers.js";
import "./sim/ai.js";
import "./sim/race.js";
import "./sim/campaign.js";
import "./render/reef.js";
import "./render/gltf.js";
import "./render/world.js";
import "./render/sdf.js";
import "./render/models.js";
import "./render/fx.js";
import "./render/creatures.js";
import "./render/chaos.js";
import "./render/post.js";
import "./render/view.js";
import "./scan.js";
import "./input.js";
import "./audio.js";
import "./menu.js";
import "./save.js";
import * as THREE from "three";
import { NoToneMapping, SRGBColorSpace, WebGLRenderer } from "three";
import { CIRCUITS, CIRCUIT_IDS } from "./sim/track.js";
import { CLASSES, CLASS_IDS, VEHICLES, Kr, ov, Ci, UPGRADES, UPGRADE_IDS, PARTS, k0, $f, emptyLoadout, statsFor } from "./sim/vehicles.js";
import { noInput, forwardSpeed, Ji, nc, uo, Qf, damage } from "./sim/physics.js";
import { DIFFICULTY, makeAI } from "./sim/ai.js";
import { MODES, MODE_IDS, createRace, tick, advance } from "./sim/race.js";
import {
  STORY,
  LEAGUES,
  TIERS,
  newRun,
  V4,
  eventConfig,
  trialPlace,
  teamPlace,
  buy,
  X4,
  j4,
  applyResult,
  SCENARIOS,
  newScenario,
  newTour,
  applyTourResult,
  standings,
  tourOffers,
} from "./sim/campaign.js";
import { GLTFLoader } from "./render/gltf.js";
import { Sw } from "./render/world.js";
import { preloadMeshes, tp, buildVehicle } from "./render/models.js";
import { f_ } from "./render/fx.js";
import { preloadCreatures, CREATURES } from "./render/creatures.js";
import { QUALITY } from "./render/post.js";
import { fmtT, ord, RaceView } from "./render/view.js";
import { Ad, segment, shape, register, bp, scans, nS, keep, iS, sS } from "./scan.js";
import {
  Dt,
  ju,
  rS,
  oS,
  ACTIONS,
  initInput,
  wp,
  pads,
  padLabel,
  devices,
  deviceText,
  readPlayer,
  readMenu,
  gS,
  bS,
  xS,
  vS,
  armMenu,
  yS,
  resolveDevices,
  Pd,
  captureBinding,
  snapshot,
  MS,
  _S,
  Id,
  rumble,
} from "./input.js";
import {
  bankSize,
  audio,
  initAudio,
  duck,
  setSlow,
  Yh,
  startEngines,
  stopEngines,
  setEngine,
  sfx,
  setRain,
  setAmbience,
  ST,
  ar,
  stopMusic,
  setMusic,
} from "./audio.js";
import { esc, Menu, initMenuPointer } from "./menu.js";
import { kT, bt, store, LT, dh, PT } from "./save.js";

export const canvas = document.getElementById("gl");
const zs = document.getElementById("hud");
const rr = new WebGLRenderer({
  canvas,
  antialias: true,
  stencil: true,
  powerPreference: "high-performance",
});
rr.toneMapping = NoToneMapping;
rr.outputColorSpace = SRGBColorSpace;
let bs = 1;
export const params = new URLSearchParams(location.search);
const g0 = () => params.get("q") || xe?.settings?.quality || (ju() ? "mobile" : "high");
let hc = false;
function DT(i) {
  if (hc || typeof xe > "u" || !xe || params.has("shot")) return;
  hc = true;
  const e = !!(oe && oe.view && oe.view.views.length > 1),
    t = innerWidth + "x" + innerHeight + (e ? "x2b" : ""),
    n = xe.settings.resLearn,
    s = Math.min(devicePixelRatio || 1, i.ratio);
  bs = n && n.k === t && n.v > 0.3 && n.v <= 1 ? n.v : Math.max(0.4, Math.min(1, Math.sqrt((e ? 9e5 : 105e4) / (innerWidth * innerHeight * s * s))));
}
function Fd() {
  ((xe.settings.resLearn = {
    k: innerWidth + "x" + innerHeight + (oe && oe.view && oe.view.views.length > 1 ? "x2b" : ""),
    v: Math.round(bs * 100) / 100,
  }),
    bt());
}
export function resize() {
  const i = QUALITY[g0()] || QUALITY.high;
  (DT(i), rr.setPixelRatio(Math.min(devicePixelRatio || 1, i.ratio) * bs), rr.setSize(innerWidth, innerHeight, false), oe?.view?.resize());
}
addEventListener("resize", () => {
  ((hc = false), resize());
});
const z0 = document.createElement("div");
z0.id = "fade";
document.body.appendChild(z0);
const Ya = document.createElement("div");
Ya.id = "outro";
Ya.innerHTML = '<i class="t"></i><i class="b"></i><span class="cap"></span>';
document.body.appendChild(Ya);
const ui = document.createElement("div");
ui.id = "train";
document.body.appendChild(ui);
const oe = {
  state: "menu",
  race: null,
  view: null,
  onDone: null,
  cfg: null,
  overT: 0,
  inputs: [noInput(), noInput()],
  last: 0,
  remap: null,
  lastCount: 9,
  zones: ["land", "land"],
  frozen: false,
};
const xe = kT();
resize();
Yh(xe.settings.volume);
initInput();
initMenuPointer();
rS(() => {
  oe.remap || Menu.back();
});
let Bd = 0;
export function toast(i, e = 2600) {
  const t = document.getElementById("toast");
  ((t.textContent = i), t.classList.add("on"), clearTimeout(Bd), (Bd = setTimeout(() => t.classList.remove("on"), e)));
}
let rl = "";
addEventListener("keydown", (i) => {
  if (!(oe.state === "race" || i.key.length !== 1)) {
    /[a-z]/i.test(i.key) && (rl = (rl + i.key.toLowerCase()).slice(-16));
    for (const [e, t] of Object.entries(ov)) rl.endsWith(e) && ((rl = ""), kp(t));
  }
});
function kp(i) {
  if (i === "hangar") {
    if (Kr.every((e) => xe.unlocked.includes(e))) {
      toast("The hangar is already open");
      return;
    }
    for (const e of Kr) xe.unlocked.includes(e) || xe.unlocked.push(e);
    (bt(), sfx.buy(), toast(`Hangar unlocked: ${Kr.length} aircraft in the garage. ${zT}`, 6500), tp());
    return;
  }
  xe.unlocked.includes(i)
    ? toast(`${Ci(i).name} is already in the garage`)
    : (xe.unlocked.push(i), bt(), sfx.buy(), toast(`Secret racer unlocked: ${Ci(i).name}`));
}
const zT = "Racing regulations: missiles and machine guns have been disabled on all imported aircraft.";
const UT = {
  UUDDLRLR: "toot",
  LRLRUUDD: "hangar",
};
let ol = "";
function NT(i) {
  const e = i.up ? "U" : i.down ? "D" : i.left ? "L" : i.right ? "R" : i.confirm || i.back ? "x" : "";
  if (e) {
    ol = (ol + e).slice(-12);
    for (const [t, n] of Object.entries(UT)) ol.endsWith(t) && ((ol = ""), kp(n));
  }
}
addEventListener("gamepadconnected", (i) => toast(`${padLabel(i.gamepad)} connected`));
addEventListener("gamepaddisconnected", (i) => {
  (toast(`${padLabel(i.gamepad)} disconnected`), oe.state === "race" && pauseMenu());
});
document.addEventListener("visibilitychange", () => {
  document.hidden && oe.state === "race" && pauseMenu();
});
export function setRace(cfg, attract) {
  (oe.view && oe.view.dispose(),
    (oe.race = createRace(cfg)),
    (oe.cfg = cfg),
    (oe.strikeN = 0),
    (oe.view = new RaceView(rr, oe.race, zs, {
      attract,
      split: xe.settings.split,
      shake: xe.settings.shake && !xe.settings.calm,
      calm: !!xe.settings.calm,
      nofx: params.has("nofx"),
      quality: g0(),
      aa: params.has("aa") ? Number(params.get("aa")) : params.has("shot") ? 4 : (xe.settings.aa ?? 2),
    })),
    !attract && !params.has("shot") && oe.view.views.length > 1 != !!oe.wasTwo && ((oe.wasTwo = oe.view.views.length > 1), (hc = false), (it.kx = 0), resize()),
    (oe.train = null),
    ui.classList.remove("on"),
    (oe.overT = 0),
    (oe.outro = false),
    Ya.classList.remove("on"),
    zs.classList.remove("outro"),
    zs.classList.remove("off"),
    (z0.style.opacity = "0"),
    (oe.lastCount = 9),
    (oe.zones = ["land", "land"]),
    (oe.flags = [{}, {}]),
    (oe.hitStop = 0),
    (oe.slowmo = 0));
}
export function startAttract() {
  (stopEngines(),
    setRain(0),
    setSlow(false),
    setRace(
      {
        circuit: CIRCUIT_IDS[Math.floor(Math.random() * 3)],
        mode: "race",
        laps: 9,
        difficulty: "hard",
        seed: Math.floor(Math.random() * 1e6),
        fieldSize: 8,
        humans: [],
        weather: Pp(),
        tod: b0(Lp),
      },
      true,
    ),
    (oe.race.countdown = 0.01));
  for (let i = 0; i < 120 * 14; i++) tick(oe.race, []);
  (oe.view.update(0, true), (oe.state = "menu"));
}
const Od = ["dawn", "morning", "noon", "afternoon", "golden", "night"];
const Kh = {
  dawn: "Dawn",
  morning: "Morning",
  noon: "Midday",
  afternoon: "Afternoon",
  golden: "Sunset",
  night: "Night",
};
const b0 = (i) => {
  let e = 0;
  for (const n of i) e += n[1];
  let t = Math.random() * e;
  for (const n of i) if (((t -= n[1]), t <= 0)) return n[0];
  return i[0][0];
};
const Lp = [
  ["dawn", 1.25],
  ["morning", 1],
  ["noon", 1],
  ["afternoon", 1],
  ["golden", 1.25],
  ["night", 1],
];
const Pp = () =>
  b0([
    ["clear", 5],
    ["heat", 1],
    ["rain", 2],
    ["storm", 1.5],
  ]);
const FT = (i) =>
  b0(
    i === "heat"
      ? [
          ["morning", 1],
          ["noon", 2],
          ["afternoon", 2],
        ]
      : i === "dusk"
        ? [
            ["golden", 3],
            ["dawn", 1],
          ]
        : Lp,
  );
function BT(i) {
  return (
    (i.weather === void 0 || i.weather === "random") && (i._rw = true),
    (i.tod === void 0 || i.tod === "random") && (i._rt = true),
    i._rw && (i.weather = Pp()),
    i._rt && (i.tod = FT(i.weather)),
    i
  );
}
export function launch(cfg, onDone) {
  (BT(cfg),
    cfg.dangers === void 0 && (cfg.dangers = xe.settings.dangers !== false && !cfg.training),
    (cfg.humans || []).length === 2 && !cfg.training && ((oe.gridFlip = !oe.gridFlip), (cfg.gridFlip = oe.gridFlip)));
  for (const f of cfg.humans || []) {
    f.ability ??= xe.settings.ability || "shield";
    const d = xe.settings.ability2;
    d && d !== f.ability && (cfg.mercy === void 0 || (f.loadout && (f.loadout.parts || []).includes("twincell"))) && (f.ability2 ??= d);
  }
  ((cfg.ghost = (cfg.mode === "timetrial" && (xe.ghosts || {})[cfg.circuit + (cfg.reverse ? ":r" : "")]) || null),
    Menu.reset(null),
    setRace(cfg, false),
    oe.view.update(0, true),
    (oe.onDone = onDone),
    (oe.state = "race"),
    (oe.locks = yS(oe.race.humans.length, oe.race.humans.length === 2 ? oe.seats : null)),
    initAudio(),
    startEngines(
      oe.race.humans.length,
      oe.race.humans.map((f) => f.stats.cls),
    ),
    xe.settings.music !== false ? ar("race") : stopMusic(),
    setRain(oe.race.weather.id === "storm" ? 1 : oe.race.weather.id === "rain" ? 0.7 : 0));
  const t = oe.race.track,
    n = resolveDevices(oe.locks).some((f) => f.pad);
  oe.view.setGlyphs(
    resolveDevices(oe.locks).map((f, d) =>
      Dt.on && d === 0 && !f.pad
        ? {
            t: true,
          }
        : f.pad
          ? {
              jump: "Y",
              ram: "LB/RB",
              ability: "L3",
              ability2: "R3",
            }
          : f.kb && f.kb.length && f.kb[0] === 1
            ? {
                jump: "L",
                ram: "N/M",
                ability: "K",
                ability2: "J",
              }
            : {
                jump: "F",
                ram: "Q/E",
                ability: "R",
                ability2: "T",
              },
    ),
  );
  const s = n
      ? "RT accelerate \xB7 LT brake \xB7 A Surge \xB7 hold X Overburn (watch HEAT) \xB7 B drift \xB7 LB / RB ram \xB7 Y jump \xB7 L3 ability \xB7 R3 second ability"
      : "W accelerate \xB7 S brake \xB7 A D steer \xB7 Space Surge \xB7 hold Shift Overburn (watch HEAT) \xB7 C drift \xB7 Q E ram \xB7 F jump \xB7 R ability \xB7 T second ability",
    a =
      "Steer with the left thumb \xB7 the machine accelerates by itself \xB7 Brake slows it \xB7 Surge is a short boost \xB7 hold Burn for top speed and watch HEAT \xB7 Drift through corners \xB7 Ram shoves a rival",
    r =
      "Arrow keys steer, accelerate and brake \xB7 / Surge \xB7 hold . Overburn (watch HEAT) \xB7 , drift \xB7 N M ram \xB7 L jump \xB7 K ability \xB7 J second ability",
    o = (xe.events || 0) < 3;
  ((xe.events = (xe.events || 0) + 1), bt(), (oe.teach = o && oe.race.humans.length ? [] : null));
  const l = resolveDevices(oe.locks),
    c = (f) =>
      f.pad
        ? s
        : f.kb[0] !== 1
          ? "W accelerate \xB7 S brake \xB7 A D steer \xB7 Space Surge \xB7 hold Shift Overburn (watch HEAT) \xB7 C drift \xB7 Q E ram \xB7 F jump \xB7 R ability \xB7 T second ability"
          : r,
    h =
      l.length === 2
        ? c(l[0]) === c(l[1])
          ? c(l[0])
          : l.map((f, d) => `P${d + 1}: ` + c(f)).join(`
`)
        : Dt.on && !n
          ? a
          : s;
  oe.view.setBanner(
    Dt.on && !n
      ? `${t.name} \xB7 ${oe.race.weather.name} \xB7 ${Kh[oe.view.world.tod] || ""}`
      : `${t.name} \xB7 ${oe.race.weather.name} \xB7 ${Kh[oe.view.world.tod] || ""} \xB7 ${MODES[oe.race.mode].name} \xB7 ${MODES[oe.race.mode].desc}` +
          (o
            ? `
${h}`
            : ""),
  );
  const u = oe.view;
  (setTimeout(
    () => {
      oe.view === u && u.setBanner("");
    },
    o ? 12e3 : 5e3,
  ),
    cfg.training &&
      ((oe.teach = null),
      oe.view.setBanner(""),
      (oe.train = {
        i: 0,
        acc: 0,
        seen: {},
        cd: 0,
      })));
}
function Qu() {
  launch(oe.cfg, oe.onDone);
}
function Kn(i) {
  (startAttract(), Menu.reset(null), xe.settings.music !== false && ar("menu"), i());
}
const Gs = ["Player 1", "Player 2"];
export const circuitLabel = (o) => `${CIRCUITS[o.circuit].name}${o.reverse ? " (Reverse)" : ""}`;
const Lt = (i, e, t) => i[(i.indexOf(e) + t + i.length) % i.length];
export function statBars(i, loadout) {
  const t = statsFor(i, loadout || emptyLoadout()),
    n = Ci(i),
    s = CLASSES[n.cls],
    a = (r, o, l, c) => `<div class="stat"><span>${r}</span><i style="--w:${Math.round(Math.max(0.06, Math.min(1, (o - l) / (c - l))) * 100)}%"></i></div>`;
  return (
    `<div class="cls">${esc(s.name)} class</div><h3>${esc(n.name)}</h3><div>${esc(s.desc)}</div>` +
    a("Top speed", t.top, 80, 125) +
    a("Accel", t.accel, 18, 46) +
    a("Handling", t.grip, 4.5, 11.5) +
    a("Hull", t.hull, 55, 190) +
    a("Underwater", t.deepMul, 0.6, 1.08)
  );
}
export function loadoutLine(l) {
  const e = UPGRADE_IDS.filter((n) => l[n] > 0).map((n) => `${UPGRADES[n].name} ${l[n]}`),
    t = (l.parts || []).map((n) => PARTS[n].name);
  return [...e, ...t].join(" \xB7 ") || "Stock";
}
export function resultsTable(race) {
  const e = race.mode,
    t =
      e === "takedown"
        ? ["SCORE", (s) => s.score]
        : e === "timetrial"
          ? ["BEST LAP", (s) => fmtT(s.bestLap)]
          : e === "elimination"
            ? ["OUT AT", (s) => (s.place === 1 ? "Survived" : fmtT(race.racers[s.id].finishTime))]
            : ["TIME", (s) => (s.time ? fmtT(s.time) + (s.projected ? " est" : "") : "-")];
  let n = `<table class="res"><tr><th>POS</th><th>PILOT</th><th>MACHINE</th><th>${t[0]}</th><th>BEST LAP</th><th>KO</th></tr>`;
  for (const s of race.results)
    n += `<tr class="${s.human === 0 ? "me" : s.human === 1 ? "me2" : ""}"><td>${ord(s.place)}</td><td>${esc(s.name)}</td><td>${esc(Ci(s.vehicle).name)}</td><td>${t[1](s)}</td><td>${fmtT(s.bestLap)}</td><td>${s.takedowns}</td></tr>`;
  return n + "</table>";
}
export function noteBests(race) {
  let e = false;
  for (const t of race.results)
    t.human >= 0 &&
      t.bestLap &&
      PT(race.track.key, t.bestLap) &&
      ((e = true),
      race.mode === "timetrial" &&
        t.trace &&
        ((xe.ghosts ||= {}),
        (xe.ghosts[race.track.key] = {
          vehicle: t.vehicle,
          lap: t.bestLap,
          trace: t.trace,
        }),
        bt()));
  return e;
}
export function vehicleSelect(opts, done, onBack) {
  if (opts.players === 2) return OT(opts, done, onBack);
  const n = VEHICLES.filter((o) => (!opts.classLock || o.cls === opts.classLock) && (xe.unlocked.includes(o.id) || (o.custom && o.id !== "scanpreview"))),
    s = Array.from(
      {
        length: opts.players,
      },
      (o, l) => n[Math.min(l, n.length - 1)].id,
    );
  let a = 0;
  const r = () => oe.view.setShowcase(s[a]);
  Menu.open({
    kicker: opts.kicker || "Machine select",
    title: opts.title || "Choose your machine",
    body: () => (opts.classLock ? `This event is locked to the <b>${esc(CLASSES[opts.classLock].name)}</b> class. ` : "") + (opts.note || ""),
    items: () => [
      ...s.map((o, l) => ({
        label: `${Gs[l]}`,
        sub: deviceText(devices(opts.players)[l]),
        value: Ci(o).name,
        onLeft: () => {
          ((s[l] = Lt(
            n.map((c) => c.id),
            o,
            -1,
          )),
            r());
        },
        onRight: () => {
          ((s[l] = Lt(
            n.map((c) => c.id),
            o,
            1,
          )),
            r());
        },
        onFocus: () => {
          ((a = l), r());
        },
      })),
      {
        label: "Start",
        onGo: () => {
          (oe.view.setShowcase(null),
            done(
              s.map((vehicle, l) => ({
                vehicle,
                name: Gs[l],
              })),
            ));
        },
      },
    ],
    side: () => statBars(s[a], opts.loadout),
    onBack: () => {
      (oe.view.setShowcase(null), Menu.pop(), onBack?.());
    },
  });
}
function OT(i, done, onBack) {
  const n = VEHICLES.filter((c) => (!i.classLock || c.cls === i.classLock) && (xe.unlocked.includes(c.id) || (c.custom && c.id !== "scanpreview"))),
    ids = n.map((c) => c.id),
    a = (c) => !!c && (c.startsWith("kb") || pads().some((h) => "pad:" + h.index === c)),
    r = (oe.join = {
      seats: [null, null],
      pick: [ids[0], ids[Math.min(1, ids.length - 1)]],
      ready: [false, false],
      goT: 0,
      last: 0,
      ids,
      done,
      onBack,
      loadout: i.loadout,
    });
  if (oe.seats && oe.seats.every(a)) r.seats = oe.seats.slice();
  else {
    const c = xS();
    a(c) && (r.seats[0] = c);
  }
  (oe.picks || []).forEach((c, h) => {
    ids.includes(c) && (r.pick[h] = c);
  });
  const o = (c) =>
      c.startsWith("pad:")
        ? padLabel(
            pads().find((h) => "pad:" + h.index === c) || {
              id: "Controller",
            },
          ) + (pads().length > 1 ? " \xB7 pad " + (pads().findIndex((h) => "pad:" + h.index === c) + 1) : "")
        : c === "kb0"
          ? "Keyboard (WASD)"
          : "Keyboard (arrows)",
    l = (c) => (c.startsWith("pad:") ? ["Left / Right", "A", "B"] : c === "kb0" ? ["A / D", "Space", "Esc"] : ["\u2190 / \u2192", "Enter", "Esc"]);
  (oe.view.setShowcase(r.pick[0]),
    gS(),
    Menu.open({
      kicker: i.kicker || "Machine select",
      title: i.title || "Choose your machines",
      wide: true,
      onBack: false,
      body: () =>
        (i.classLock ? `This event is locked to the <b>${esc(CLASSES[i.classLock].name)}</b> class. ` : "") +
        (i.note || "") +
        '<div class="join">' +
        [0, 1]
          .map((c) => {
            const h = r.seats[c];
            if (!h)
              return `<div class="jp"><div class="jt">${Gs[c]}</div><div class="jw">Press to join</div><div class="jk"><b>A</b> on a controller<br><b>Space</b> for the WASD keys<br><b>Enter</b> for the arrow keys</div></div>`;
            const u = l(h);
            return `<div class="jp on${r.ready[c] ? " rdy" : ""}"><div class="jt">${Gs[c]}<span>${esc(o(h))}</span></div>${statBars(r.pick[c], r.loadout)}<div class="js">${r.ready[c] ? "READY" : `<b>${u[0]}</b> machine \xB7 <b>${u[1]}</b> ready`}</div><div class="jb"><b>${u[2]}</b> ${r.ready[c] ? "change machine" : "leave"}</div></div>`;
          })
          .join("") +
        "</div>",
      items: () => [],
      hint: "The event starts when both players are ready",
    }));
}
function GT(i) {
  const e = oe.join;
  let t = false;
  const n = () => {
    ((oe.join = null), oe.view.setShowcase(null), sfx.back(), armMenu(oe.now || 0, 0.25), Menu.pop(), e.onBack?.());
  };
  e.seats.forEach((a, r) => {
    a && a.startsWith("pad:") && !pads().some((o) => "pad:" + o.index === a) && ((e.seats[r] = null), (e.ready[r] = false), (t = true));
  });
  const s = e.seats.some((a) => a && a.startsWith("kb"));
  for (const a of bS()) {
    const r = e.seats.indexOf(a.id);
    if (r < 0) {
      if (a.confirm) {
        const o = e.seats.indexOf(null);
        o >= 0 && ((e.seats[o] = a.id), (e.last = o), oe.view.setShowcase(e.pick[o]), sfx.select(), (t = true));
      } else if (a.back && !(a.kb != null && s)) {
        if (a.kb === 1 && !s) continue;
        n();
        return;
      }
      continue;
    }
    if (a.back) {
      (e.ready[r] ? (e.ready[r] = false) : (e.seats[r] = null), (e.goT = 0), sfx.back(), (t = true));
      continue;
    }
    e.ready[r] ||
      (a.left || a.right
        ? ((e.pick[r] = Lt(e.ids, e.pick[r], a.left ? -1 : 1)), (e.last = r), oe.view.setShowcase(e.pick[r]), sfx.move(), (t = true))
        : a.confirm && ((e.ready[r] = true), sfx.select(), (t = true)));
  }
  if (e.ready[0] && e.ready[1] && e.seats[0] && e.seats[1]) {
    if (((e.goT += i), e.goT > 0.6)) {
      ((oe.seats = e.seats.slice()),
        (oe.picks = e.pick.slice()),
        (oe.join = null),
        oe.view.setShowcase(null),
        e.done(
          e.pick.map((vehicle, r) => ({
            vehicle,
            name: Gs[r],
          })),
        ));
      return;
    }
  } else e.goT = 0;
  t && Menu.active && Menu.render();
}
export function titleScreen() {
  Menu.reset({
    logo: "Aero<span>racer</span><small>Aeroracer League \xB7 Orren Shoals</small>",
    body: () => (
      pads(),
      wp() ? '<span class="bad">Controllers are blocked in this window.</span> Open this file in Chrome to use pads. Keyboard works here.' : ""
    ),
    items: () => [],
    get hint() {
      return ju() || Dt.on ? "Tap to start" : "Press A or Enter";
    },
    onBack: false,
    onGo: () => {
      (initAudio(), xe.settings.music !== false && ar("menu"), mainMenu(), !xe.trained && !(xe.events > 0) && !navigator.webdriver && HT());
    },
  });
}
function HT() {
  Menu.open({
    kicker: "First flight",
    title: "Take the training lap?",
    dim: true,
    body: () => "One guided lap, alone on the course. It teaches every control, then the boost rings, ramps, rocks, vents and water. About two minutes.",
    items: () => [
      {
        label: "Start training",
        onGo,
      },
      {
        label: "Skip",
        onGo: () => {
          ((xe.trained = true), bt(), Menu.pop());
        },
      },
    ],
    onBack: () => {
      ((xe.trained = true), bt(), Menu.pop());
    },
  });
}
export function onGo() {
  ((xe.trained = true),
    bt(),
    launch(
      {
        circuit: "grand",
        mode: "timetrial",
        laps: 2,
        difficulty: "easy",
        seed: 77,
        fieldSize: 1,
        humans: [
          {
            vehicle: "meridian",
            name: Gs[0],
          },
        ],
        weather: "clear",
        tod: "afternoon",
        training: true,
      },
      (i) => {
        Menu.reset({
          kicker: "Training",
          title: "Training complete",
          dim: true,
          body: () =>
            "Green rings and ramps give speed. Rocks, walls and rivals cost hull. Surge refills by itself; Overburn is faster and builds heat. The League Run is the main event.",
          items: () => [
            {
              label: "Continue",
              onGo: () => Kn(mainMenu),
            },
            {
              label: "Run it again",
              onGo,
            },
          ],
          onBack: () => Kn(mainMenu),
        });
      },
    ));
}
function VT(i, e, t, n) {
  if (!i.humans.length) return;
  const s = oe.train,
    a = i.humans[0],
    r = oe.inputs[0],
    o = oe.view.views[0],
    l = e[0] && e[0].pad,
    c = Dt.on && !l,
    h = (d, m, b) => (l ? d : c ? b : m),
    u = i.track.length,
    f = [
      ["ACCELERATE", c ? "The machine accelerates by itself" : "Hold " + h("RT", "W", ""), () => (a.vt > 32 ? 1 : 0)],
      ["STEER", h("Left stick", "A and D", "Left thumb") + " \xB7 the machine leans in, then turns", () => (Math.abs(r.steer) > 0.4 ? t : 0), 0.9],
      ["BRAKE", h("LT", "S", "BRAKE") + " \xB7 heavy machines take longer to stop", () => (r.brake > 0.3 ? t : 0), 0.35],
      ["SURGE", h("A", "Space", "SURGE") + " \xB7 a boost from the SURGE bar \xB7 the bar refills by itself", () => (a.boosting === 1 ? t : 0), 0.7],
      ["OVERBURN", "Hold " + h("X", "Shift", "BURN") + " \xB7 top speed \xB7 HEAT climbs, let go before the bar fills", () => (a.boosting === 2 ? t : 0), 1],
      [
        "DRIFT",
        "Hold " + h("B", "C", "DRIFT") + " and steer \xB7 slides through a corner and charges Surge",
        () => (a.drifting && Math.abs(r.steer) > 0.3 ? t : 0),
        0.6,
      ],
      ["JUMP", h("Y", "F", "JUMP") + " \xB7 a short hop over wildlife and low obstacles", () => (a.h > 0.3 ? 1 : 0)],
      ["RAM", h("LB or RB", "Q or E", "RAM") + " \xB7 a sideways shove \xB7 it damages a rival alongside", () => (a.ramT > 0 ? 1 : 0)],
      ["ABILITY", h("L3 (press the left stick)", "R", "ABILITY") + " \xB7 your chosen ability, on a cooldown", () => (a.abCd > 0 ? 1 : 0)],
    ];
  if (i.state !== "racing" || a.finished) {
    (ui.classList.toggle("on", i.state === "countdown"),
      i.state === "countdown" && (ui.innerHTML = "<b>TRAINING</b><span>Nine controls, then the course. Take your time.</span>"));
    return;
  }
  if (s.i < f.length) {
    const d = f[s.i];
    ((s.acc += d[2]()),
      ui.classList.add("on"),
      (ui.innerHTML = `<small>${s.i + 1} / ${f.length}</small><b>${d[0]}</b><span>${esc(d[1])}</span>`),
      s.acc >= (d[3] || 1) && (s.i++, (s.acc = 0), sfx.select(), ui.classList.remove("pop"), ui.offsetWidth, ui.classList.add("pop")));
  } else
    s.fin ||
      ((s.fin = true),
      (ui.innerHTML = "<b>CONTROLS DONE</b><span>Now the course. Each feature is named as it comes up.</span>"),
      setTimeout(() => ui.classList.remove("on"), 4200));
  if (n >= s.cd && !(o.msgT > 0) && !(a.wrecked > 0)) {
    const d = (p, x = 15, v = 180) => {
        let M = p.s - a.s;
        return (M < -u / 2 && (M += u), M > u / 2 && (M -= u), M > x && M < v);
      },
      m = i.track,
      b = m.zone(a.s + 60),
      g = (p, x) => {
        ((s.seen[p] = 1), (s.cd = n + 4.2), oe.view.flash(o, x, 3.8));
      };
    !s.seen.ramp && m.ramps.some((p) => d(p))
      ? g("ramp", "RAMP AHEAD \xB7 IT LAUNCHES YOU AND BOOSTS")
      : !s.seen.skim && (b === "skim" || a.zone === "skim")
        ? g("skim", "OPEN WATER \xB7 BUOYS MARK THE LANE \xB7 SKIMMERS ARE FASTEST HERE")
        : !s.seen.deep && (b === "deep" || a.zone === "deep")
          ? g("deep", "THE COURSE DIVES \xB7 DIVERS ARE FASTEST UNDER WATER")
          : !s.seen.pad && m.pads.some((p) => !p.top && d(p))
            ? g("pad", "GREEN RING AHEAD \xB7 BOOST PAD \xB7 DRIVE THROUGH IT")
            : !s.seen.rock && m.hazards.some((p) => p.type === "rock" && d(p))
              ? g("rock", "ROCK WITH A BEACON \xB7 HITTING IT COSTS HULL AND SPEED")
              : !s.seen.vent && m.vents.some((p) => d(p))
                ? g("vent", "VENT FIELD \xB7 HOT GROUND \xB7 HEAT RISES ON IT")
                : !s.seen.kelp && m.hazards.some((p) => p.type === "kelp" && d(p))
                  ? g("kelp", "KELP \xB7 IT SLOWS EVERY HULL EXCEPT A DIVER")
                  : !s.seen.beast && i.creatures.some((p) => !(p.away > 0) && d(p))
                    ? g("beast", "WILDLIFE \xB7 JUMP IT, OR RAM IT FOR SURGE")
                    : !s.seen.hull && a.hull < a.stats.hull * 0.8
                      ? g("hull", "HULL BAR \xB7 AT ZERO THE MACHINE WRECKS AND RESPAWNS")
                      : !s.seen.wall &&
                        i.time > 25 &&
                        s.fin &&
                        Object.keys(s.seen).length >= 2 &&
                        g("wall", "WALLS AND BUOYS SCRAPE HULL \xB7 STAY IN THE LANE");
  }
}
export function mainMenu() {
  const i = {
    league: "Seven-event run to the Championship. Pick your route, bank credits, buy upgrades between heats. One or two players as a team.",
    scen: "Short curated tours with a fixed pilot and machine. Three events each.",
    arcade: "Any circuit, any mode, any machine. One or two players, versus or as a team.",
    tour: "Two players, four rounds, points on the board. Free upgrade pick between rounds.",
    garage: "Inspect every machine. Spend League Marks to unlock the second machine in each class.",
    opt: "Split-screen layout, volume, controls, pad remapping.",
    train: "One guided lap, alone on the course: every control, then what the course puts in your way and what it gives you. About two minutes.",
  };
  let e = "league";
  const t = (n, label, a) => ({
    label,
    onGo: a,
    onFocus: () => {
      e = n;
    },
  });
  Menu.reset({
    kicker: "Orren Shoals",
    title: "Aeroracer",
    items: () => [
      t("league", "League Run", leagueMenu),
      t("scen", "Scenarios", scenarioMenu),
      t("arcade", "Arcade", arcadeMenu),
      t("tour", "Versus Tour", tourMenu),
      t("garage", "Garage", garage),
      t("opt", "Options", QT),
      t("train", "Training", onGo),
    ],
    body: () => esc(i[e]) + `<br><span class="amber">League Marks: ${xe.marks}</span> \xB7 Runs won: ${xe.runsWon}`,
    onBack: titleScreen,
  });
}
const Le = {
  mode: "race",
  circuit: "grand",
  reverse: false,
  laps: 2,
  difficulty: xe.settings.difficulty,
  players: 1,
  team: false,
  classLock: null,
  field: 8,
  weather: "random",
  tod: "random",
  wildlife: true,
};
export function arcadeMenu() {
  const i = [null, ...CLASS_IDS];
  Menu.open({
    kicker: "Arcade",
    title: "Event setup",
    items: () => [
      {
        label: "Mode",
        sub: MODES[Le.mode].desc,
        value: MODES[Le.mode].name,
        onLeft: () => {
          Le.mode = Lt(MODE_IDS, Le.mode, -1);
        },
        onRight: () => {
          Le.mode = Lt(MODE_IDS, Le.mode, 1);
        },
      },
      {
        label: "Circuit",
        sub:
          CIRCUITS[Le.circuit].blurb +
          (xe.best[Le.circuit + (Le.reverse ? ":r" : "")] ? ` Best lap ${fmtT(xe.best[Le.circuit + (Le.reverse ? ":r" : "")])}.` : ""),
        value: CIRCUITS[Le.circuit].name,
        onLeft: () => {
          ((Le.circuit = Lt(CIRCUIT_IDS, Le.circuit, -1)), (Le.laps = CIRCUITS[Le.circuit].laps));
        },
        onRight: () => {
          ((Le.circuit = Lt(CIRCUIT_IDS, Le.circuit, 1)), (Le.laps = CIRCUITS[Le.circuit].laps));
        },
      },
      {
        label: "Direction",
        value: Le.reverse ? "Reverse" : "Forward",
        onLeft: () => {
          Le.reverse = !Le.reverse;
        },
        onRight: () => {
          Le.reverse = !Le.reverse;
        },
      },
      {
        label: "Laps",
        value: Le.mode === "takedown" || Le.mode === "elimination" ? "n/a" : String(Le.laps),
        onLeft: () => {
          Le.laps = Math.max(1, Le.laps - 1);
        },
        onRight: () => {
          Le.laps = Math.min(6, Le.laps + 1);
        },
      },
      {
        label: "Rivals",
        value: Le.mode === "timetrial" ? "None" : DIFFICULTY[Le.difficulty].name,
        onLeft: () => {
          Le.difficulty = Lt(Object.keys(DIFFICULTY), Le.difficulty, -1);
        },
        onRight: () => {
          Le.difficulty = Lt(Object.keys(DIFFICULTY), Le.difficulty, 1);
        },
      },
      {
        label: "Field",
        sub: "Machines on the grid, players included.",
        value: Le.mode === "timetrial" ? "n/a" : String(Le.field),
        onLeft: () => {
          Le.field = Le.field === 8 ? 12 : 8;
        },
        onRight: () => {
          Le.field = Le.field === 8 ? 12 : 8;
        },
      },
      {
        label: "Ability",
        sub: Ji[xe.settings.ability || "shield"].desc + " Press L3 (pad) or R / K (keys).",
        value: Ji[xe.settings.ability || "shield"].name,
        onLeft: () => {
          ((xe.settings.ability = Lt(nc, xe.settings.ability || "shield", -1)), bt());
        },
        onRight: () => {
          ((xe.settings.ability = Lt(nc, xe.settings.ability || "shield", 1)), bt());
        },
      },
      {
        label: "Weather",
        sub: "Random draws a new sky for every race. Rain and storms cut grip above the water; storms add crosswinds.",
        value: Le.weather === "random" ? "Random" : uo[Le.weather].name,
        onLeft: () => {
          Le.weather = Lt(["random", ...Qf], Le.weather, -1);
        },
        onRight: () => {
          Le.weather = Lt(["random", ...Qf], Le.weather, 1);
        },
      },
      {
        label: "Time of day",
        sub: "Random draws a new hour for every race. Lamps come on when it is dark.",
        value: Le.tod === "random" ? "Random" : Kh[Le.tod],
        onLeft: () => {
          Le.tod = Lt(["random", ...Od], Le.tod, -1);
        },
        onRight: () => {
          Le.tod = Lt(["random", ...Od], Le.tod, 1);
        },
      },
      {
        label: "Wildlife",
        sub: "Striders cross the road on land (shaggy trunked beasts on the ice); a sea monster hunts in the deep and takes a quarter of the hull at a touch. Jump them or ram them.",
        value: Le.mode === "timetrial" ? "n/a" : Le.wildlife ? "On" : "Off",
        onLeft: () => {
          Le.wildlife = !Le.wildlife;
        },
        onRight: () => {
          Le.wildlife = !Le.wildlife;
        },
      },
      {
        label: "Class",
        sub: "Lock the whole field to one class, or leave it open.",
        value: Le.classLock ? CLASSES[Le.classLock].name : "Open",
        onLeft: () => {
          Le.classLock = Lt(i, Le.classLock, -1);
        },
        onRight: () => {
          Le.classLock = Lt(i, Le.classLock, 1);
        },
      },
      {
        label: "Players",
        sub: Le.players === 2 ? "Split screen." : "",
        value: String(Le.players),
        onLeft: () => {
          Le.players = 3 - Le.players;
        },
        onRight: () => {
          Le.players = 3 - Le.players;
        },
      },
      {
        label: "Two-player rules",
        value: Le.players === 1 ? "n/a" : Le.team ? "Team (co-op)" : "Versus",
        disabled: Le.players === 1,
        onLeft: () => {
          Le.team = !Le.team;
        },
        onRight: () => {
          Le.team = !Le.team;
        },
      },
      {
        label: "Continue",
        onGo: () =>
          vehicleSelect(
            {
              players: Le.players,
              classLock: Le.classLock,
              kicker: "Arcade",
            },
            (humans) => {
              ((xe.settings.difficulty = Le.difficulty),
                bt(),
                launch(
                  {
                    circuit: Le.circuit,
                    reverse: Le.reverse,
                    mode: Le.mode,
                    laps: Le.laps,
                    difficulty: Le.difficulty,
                    seed: Math.floor(Math.random() * 1e9),
                    fieldSize: Le.field,
                    weather: Le.weather,
                    tod: Le.tod,
                    wildlife: Le.wildlife,
                    classLock: Le.classLock,
                    team: Le.team && Le.players === 2,
                    humans,
                  },
                  arcadeDone,
                ));
            },
          ),
      },
    ],
  });
}
export function arcadeDone(race) {
  const e = noteBests(race);
  let t = "";
  if (race.cfg.team && race.humans.length === 2) t = `<b>Team result: ${ord(teamPlace(race.results, race.track, race.mode))}</b><br>`;
  else if (race.humans.length === 2 && race.mode !== "timetrial") {
    const n = race.results.find((a) => a.human === 0),
      s = race.results.find((a) => a.human === 1);
    n &&
      s &&
      (t = `<b>${n.place < s.place ? "Player 1" : "Player 2"} wins the duel</b> \xB7 ${ord(Math.min(n.place, s.place))} against ${ord(Math.max(n.place, s.place))}<br>`);
  } else
    race.mode === "timetrial" &&
      (t =
        race.results
          .filter((n) => n.human >= 0)
          .map((n) => `${esc(n.name)}: <b>${fmtT(n.bestLap)}</b> (${["", "Gold", "Silver", "Bronze"][trialPlace(race.track, n.bestLap)] || "no medal"})`)
          .join("<br>") + "<br>");
  Menu.reset({
    kicker: `${race.track.name} \xB7 ${MODES[race.mode].name}`,
    title: "Results",
    wide: true,
    dim: true,
    body: () => t + (e ? '<span class="good">New best lap recorded.</span><br>' : "") + resultsTable(race),
    items: () => [
      {
        label: "Race again",
        onGo: Qu,
      },
      {
        label: "Change setup",
        onGo: () =>
          Kn(() => {
            (mainMenu(), arcadeMenu());
          }),
      },
      {
        label: "Main menu",
        onGo: () => Kn(mainMenu),
      },
    ],
    onBack: false,
  });
}
const Ut = {
  players: 1,
  league: "open",
  tier: "standard",
  core: "standard",
};
let Gd = false;
export function leagueMenu() {
  (Gd || ((Gd = true), !xe.run && !(xe.marks > 0) && (Ut.tier = "relaxed")),
    Menu.open({
      kicker: "League Run",
      title: "Enter the league",
      body: () => esc(LEAGUES[Ut.league].blurb) + "<br>" + esc(STORY.intro),
      items: () => [
        {
          label: "Players",
          sub: Ut.players === 2 ? "Co-op: the better finisher counts for the team. Upgrades are shared." : "Solo run.",
          value: String(Ut.players),
          onLeft: () => {
            Ut.players = 3 - Ut.players;
          },
          onRight: () => {
            Ut.players = 3 - Ut.players;
          },
        },
        {
          label: "League",
          value: LEAGUES[Ut.league].name,
          onLeft: () => {
            Ut.league = Lt(Object.keys(LEAGUES), Ut.league, -1);
          },
          onRight: () => {
            Ut.league = Lt(Object.keys(LEAGUES), Ut.league, 1);
          },
        },
        {
          label: "Rivals",
          sub:
            Ut.tier === "relaxed"
              ? "Easier field in stock machines. Good for a first run."
              : Ut.tier === "fierce"
                ? "Faster, upgraded field."
                : "The intended challenge.",
          value: TIERS[Ut.tier],
          onLeft: () => {
            Ut.tier = Lt(Object.keys(TIERS), Ut.tier, -1);
          },
          onRight: () => {
            Ut.tier = Lt(Object.keys(TIERS), Ut.tier, 1);
          },
        },
        {
          label: "Engine core",
          sub: k0[Ut.core].desc + " Fixed for the whole run.",
          value: k0[Ut.core].name,
          onLeft: () => {
            Ut.core = Lt($f, Ut.core, -1);
          },
          onRight: () => {
            Ut.core = Lt($f, Ut.core, 1);
          },
        },
        ...(xe.run
          ? [
              {
                label: "Continue saved run",
                sub: `${LEAGUES[xe.run.league || "open"].name} \xB7 Event ${xe.run.step + 1} of 7 \xB7 ${xe.run.credits} credits \xB7 ${xe.run.coop ? "co-op" : "solo"}`,
                onGo: () => {
                  ((Ut.players = xe.run.coop ? 2 : 1), hub());
                },
              },
            ]
          : []),
        {
          label: xe.run ? "Start new run (replaces saved run)" : "Start run",
          onGo: () => {
            ((xe.run = newRun(Math.floor(Math.random() * 1e9), Ut.players === 2, Ut.league, Ut.tier, Ut.core)), bt(), hub());
          },
        },
      ],
    }));
}
export function optionLine(o) {
  const e = [
    circuitLabel(o),
    MODES[o.mode].name,
    o.classLock ? `${CLASSES[o.classLock].name} only` : "Open class",
    o.mode === "timetrial" ? `Par time for top ${o.target}` : o.target === 1 ? "Must win" : `Finish top ${o.target}`,
  ];
  o.mode;
  {
    const t = V4(o);
    t !== "clear" && e.push(uo[t].name + (uo[t].grip < 1 ? " (low grip)" : ""));
  }
  if ((o.reward && e.push(`${o.reward} cr`), xe.run && xe.run.kind === "campaign")) {
    const t = X4[j4(o)];
    e.push(`Contract: ${t.name}, ${t.desc} (+${t.pay} cr)`);
  }
  return e.join(" \xB7 ");
}
function hub() {
  const i = xe.run;
  if (!i) return mainMenu();
  const e = i.nodes[i.step];
  Menu.reset({
    kicker: () => `${LEAGUES[i.league || "open"].name} \xB7 Event ${i.step + 1} of ${i.nodes.length}`,
    title: () => (e[0].final ? "Championship" : "Choose your heat"),
    body: () =>
      `${esc(STORY.beats[Math.min(i.step, STORY.beats.length - 1)])}<br><span class="amber">${i.credits} credits</span> \xB7 Retries left: <b>${i.strikes}</b> \xB7 Fit: ${esc(loadoutLine(i.loadout))}`,
    items: () => [
      ...e.map((t, n) => ({
        label: `${e.length > 1 ? (n ? "B: " : "A: ") : ""}${t.title}`,
        sub: optionLine(t),
        onGo: () =>
          vehicleSelect(
            {
              players: i.coop ? 2 : 1,
              classLock: t.classLock,
              loadout: i.loadout,
              kicker: t.title,
              title: circuitLabel(t),
            },
            (s) => launch(eventConfig(i, t, s), (a) => leagueDone(a, t)),
            hub,
          ),
      })),
      {
        label: "Parts shop",
        sub: i.shop?.some((t) => !t.sold) ? "Upgrades on offer." : "Nothing new until the next heat.",
        disabled: !i.shop?.some((t) => !t.sold),
        onGo: () => shop(hub),
      },
      {
        label: "Save and quit",
        onGo: () => {
          (bt(), Kn(mainMenu));
        },
      },
    ],
    onBack: () => {
      (bt(), Kn(mainMenu));
    },
  });
}
export function shop(after) {
  const e = xe.run;
  Menu.open({
    kicker: "Parts shop",
    title: () => `${e.credits} credits`,
    body: () => `Current fit: ${esc(loadoutLine(e.loadout))}. Upgrades apply to every machine you fly this run${e.coop ? ", for both pilots" : ""}.`,
    items: () => [
      ...e.shop.map((t) => ({
        label: t.name,
        sub: t.desc,
        value: t.sold ? "Fitted" : `${t.cost} cr`,
        disabled: t.sold || e.credits < t.cost,
        onGo: () => {
          buy(e, t) && (sfx.buy(), bt());
        },
      })),
      {
        label: "Done",
        onGo: () => {
          (Menu.pop(), after());
        },
      },
    ],
    onBack: () => {
      (Menu.pop(), after());
    },
  });
}
export function leagueDone(race, opt) {
  const t = xe.run;
  noteBests(race);
  const n = applyResult(t, opt, race.results, race.track);
  let s = "";
  if (t.state === "won") {
    const o = 3 + t.strikes;
    ((xe.marks += o), xe.runsWon++, (s = `<br>${esc(STORY.win)}<br><span class="amber">+${o} League Marks</span>`));
  }
  (t.state === "won" && (xe.lostStreak = 0),
    t.state === "lost" &&
      ((s = `<br>${esc(STORY.lose)}`),
      t.tier !== "relaxed" &&
        ((xe.lostStreak = (xe.lostStreak || 0) + 1),
        xe.lostStreak >= 2 &&
          (s += '<br><span class="amber">Two runs lost in a row. Rivals: Relaxed on the League Run screen gives an easier field in stock machines.</span>'))),
    n.contract &&
      (s =
        `<br>Contract, ${esc(n.contract.name)}: ` +
        (n.contract.met ? `<span class="good">met, +${n.contract.pay} credits</span>` : '<span class="bad">not met</span>') +
        s));
  const a = t.state !== "active";
  (a && (xe.run = null), bt());
  const r = opt.mode === "timetrial" ? "par time" : opt.target === 1 ? "a win" : `top ${opt.target}`;
  Menu.reset({
    kicker: `${opt.title} \xB7 ${race.track.name}`,
    title: n.passed ? (t.state === "won" ? "Champion" : "Heat cleared") : "Heat failed",
    wide: true,
    dim: true,
    body: () =>
      `<span class="${n.passed ? "good" : "bad"}">${race.humans.length > 1 ? "Team result" : "Result"}: ${ord(n.place)} (needed ${r})</span> \xB7 +${n.earned} credits${!n.passed && !a ? ` \xB7 Retries left: ${t.strikes}` : ""}${s}<br>` +
      resultsTable(race),
    items: () =>
      a
        ? [
            {
              label: "Main menu",
              onGo: () => Kn(mainMenu),
            },
          ]
        : n.passed
          ? [
              {
                label: "To the parts shop",
                onGo: () => {
                  (startAttract(), shop(hub));
                },
              },
              {
                label: "Skip to next heat",
                onGo: () => {
                  (startAttract(), hub());
                },
              },
            ]
          : [
              {
                label: "Retry heat",
                onGo: Qu,
              },
              {
                label: "Back to the hangar",
                onGo: () => {
                  (startAttract(), hub());
                },
              },
            ],
    onBack: false,
  });
}
let aa = 1;
export function scenarioMenu() {
  Menu.open({
    kicker: "Scenarios",
    title: "Pick a story",
    items: () => [
      {
        label: "Players",
        value: String(aa),
        sub: aa === 2 ? "Both pilots fly the scenario machine as a team." : "",
        onLeft: () => {
          aa = 3 - aa;
        },
        onRight: () => {
          aa = 3 - aa;
        },
      },
      ...SCENARIOS.map((i) => ({
        label: `${i.name}${xe.medals[i.id] ? " \u2713" : ""}`,
        sub: `${i.pilot} \xB7 ${Ci(i.vehicle).name} \xB7 ${i.blurb}`,
        onFocus: () => oe.view.setShowcase(i.vehicle),
        onGo: () => {
          (oe.view.setShowcase(null), scenarioStep(newScenario(i.id), i));
        },
      })),
    ],
    onBack: () => {
      (oe.view.setShowcase(null), Menu.pop());
    },
  });
}
export function scenarioStep(run, sc) {
  const t = run.nodes[run.step][0];
  Menu.reset({
    kicker: `${sc.name} \xB7 Event ${run.step + 1} of ${run.nodes.length}`,
    title: t.title,
    body: () =>
      `${esc(sc.blurb)}<br>${esc(optionLine(t))}<br>Machine: <b>${esc(Ci(sc.vehicle).name)}</b> \xB7 Fit: ${esc(loadoutLine(run.loadout))} \xB7 Retries left: <b>${run.strikes}</b>`,
    items: () => [
      {
        label: "Start",
        onGo: () =>
          launch(
            eventConfig(
              run,
              t,
              Array.from(
                {
                  length: aa,
                },
                (n, s) => ({
                  vehicle: sc.vehicle,
                  name: s ? "Player 2" : aa === 1 ? sc.pilot : "Player 1",
                }),
              ),
            ),
            (n) => {
              noteBests(n);
              const s = applyResult(run, t, n.results, n.track);
              run.state === "won" && ((xe.medals[sc.id] = true), (xe.marks += 1), bt());
              const a = run.state !== "active";
              Menu.reset({
                kicker: `${sc.name} \xB7 ${t.title}`,
                title: run.state === "won" ? "Scenario complete" : s.passed ? "Event cleared" : "Event failed",
                wide: true,
                dim: true,
                body: () =>
                  `<span class="${s.passed ? "good" : "bad"}">Result: ${ord(s.place)}</span>${run.state === "won" ? ' \xB7 <span class="amber">+1 League Mark</span>' : ""}<br>` +
                  resultsTable(n),
                items: () =>
                  a
                    ? [
                        {
                          label: "Main menu",
                          onGo: () => Kn(mainMenu),
                        },
                      ]
                    : s.passed
                      ? [
                          {
                            label: "Next event",
                            onGo: () => {
                              (startAttract(), scenarioStep(run, sc));
                            },
                          },
                        ]
                      : [
                          {
                            label: "Retry",
                            onGo: () => {
                              (startAttract(), scenarioStep(run, sc));
                            },
                          },
                          {
                            label: "Main menu",
                            onGo: () => Kn(mainMenu),
                          },
                        ],
                onBack: false,
              });
            },
          ),
      },
      {
        label: "Quit scenario",
        onGo: () => Kn(mainMenu),
      },
    ],
    onBack: () => Kn(mainMenu),
  });
}
export function tourMenu() {
  vehicleSelect(
    {
      players: 2,
      kicker: "Versus Tour",
      title: "Four rounds, two pilots",
      note: "Points for every finishing place. Rivals fill the grid.",
    },
    (i) => {
      const e = newTour(Math.floor(Math.random() * 1e9));
      ((e.humans = i), tourRound(e));
    },
  );
}
export function tourRound(run) {
  const e = run.nodes[run.step][0];
  Menu.reset({
    kicker: `Versus Tour \xB7 Round ${run.step + 1} of ${run.nodes.length}`,
    title: e.title.split(": ")[1] || e.title,
    body: () => `${esc(optionLine(e))}<br>P1 fit: ${esc(loadoutLine(run.loadouts[0]))}<br>P2 fit: ${esc(loadoutLine(run.loadouts[1]))}` + standingsHtml(run),
    items: () => [
      {
        label: "Start round",
        onGo: () =>
          launch(eventConfig(run, e, run.humans), (t) => {
            (noteBests(t), applyTourResult(run, t.results));
            const n = run.state === "won",
              s = standings(run);
            Menu.reset({
              kicker: `Versus Tour \xB7 ${t.track.name}`,
              title: n ? `${s[0].name} wins the tour` : "Round results",
              wide: true,
              dim: true,
              body: () => {
                const a = run.points["Player 1"] || 0,
                  r = run.points["Player 2"] || 0,
                  o = t.results.find((c) => c.human === 0),
                  l = t.results.find((c) => c.human === 1);
                return (
                  (n
                    ? `<b>${a === r ? "Player 1 and Player 2 finish level" : (a > r ? "Player 1" : "Player 2") + " beats " + (a > r ? "Player 2" : "Player 1")}</b> \xB7 ${Math.max(a, r)} points to ${Math.min(a, r)}<br>`
                    : o && l
                      ? `<b>${o.place < l.place ? "Player 1" : "Player 2"} takes the round</b> \xB7 ${ord(Math.min(o.place, l.place))} against ${ord(Math.max(o.place, l.place))} \xB7 tour: Player 1 ${a}, Player 2 ${r}<br>`
                      : "") +
                  resultsTable(t) +
                  standingsHtml(run)
                );
              },
              items: () =>
                n
                  ? [
                      {
                        label: "Main menu",
                        onGo: () => Kn(mainMenu),
                      },
                    ]
                  : [
                      {
                        label: "Continue",
                        onGo: () => {
                          (startAttract(), tourPick(run, 0));
                        },
                      },
                    ],
              onBack: false,
            });
          }),
      },
      {
        label: "Quit tour",
        onGo: () => Kn(mainMenu),
      },
    ],
    onBack: () => Kn(mainMenu),
  });
}
export function standingsHtml(run) {
  const e = standings(run);
  return e.length
    ? '<br><table class="res"><tr><th>STANDINGS</th><th>PTS</th></tr>' +
        e
          .map((t) => `<tr class="${t.name === "Player 1" ? "me" : t.name === "Player 2" ? "me2" : ""}"><td>${esc(t.name)}</td><td>${t.pts}</td></tr>`)
          .join("") +
        "</table>"
    : "";
}
export function tourPick(run, seat) {
  const t = tourOffers(run, seat),
    n = () => (seat === 0 ? tourPick(run, 1) : tourRound(run));
  if (!t.length) return n();
  Menu.reset({
    kicker: "Versus Tour \xB7 Free upgrade",
    title: `${Gs[seat]}: pick one`,
    seat,
    hint: `${Gs[seat]} chooses, on their own controller or keys`,
    items: () =>
      t.map((s) => ({
        label: s.name,
        sub: s.desc,
        onGo: () => {
          (run.loadouts[seat][s.id]++, sfx.buy(), n());
        },
      })),
    onBack: false,
  });
}
const Ur = (() => {
  const i = document.createElement("input");
  return ((i.type = "file"), (i.accept = "image/*"), (i.style.display = "none"), document.body.appendChild(i), i);
})();
const ll = ["Desk Comet", "Drawer Dart", "Pocket Rocket", "Shelf Runner", "Bench Special", "Found Object", "Odd Job", "Spare Part"];
async function KT(i) {
  try {
    return await createImageBitmap(i, {
      imageOrientation: "from-image",
    });
  } catch {}
  return await new Promise((e, t) => {
    const n = new Image(),
      s = URL.createObjectURL(i);
    ((n.onload = () => {
      (URL.revokeObjectURL(s), e(n));
    }),
      (n.onerror = () => {
        (URL.revokeObjectURL(s), t(new Error("unreadable")));
      }),
      (n.src = s));
  });
}
function $T() {
  const i = {
      seg: null,
      out: null,
      tight: 0.5,
      turn: 0,
      flip: false,
      cls: null,
      name: ll[scans().length % ll.length],
      msg: "",
    },
    e = () => i.cls || (i.out && i.out.cls),
    t = () => {
      i.seg &&
        ((i.out = shape(i.seg, i)),
        oe.view.setShowcase(null),
        i.out
          ? (register({
              id: "scanpreview",
              name: i.name,
              cls: e(),
              aspect: i.out.aspect,
              color: i.out.color,
              rgb: i.out.rgb,
              mask: i.out.mask,
            }),
            oe.view.setShowcase("scanpreview"),
            (i.msg = ""))
          : (i.msg = "Nothing could be cut from that picture. Try the object on a plain surface that contrasts with it."));
    };
  Ur.onchange = async () => {
    const r = Ur.files && Ur.files[0];
    if (((Ur.value = ""), !!r)) {
      try {
        ((i.seg = segment(await KT(r))), (i.tight = 0.5), (i.turn = 0), (i.flip = false), (i.cls = null), t());
      } catch {
        i.msg = "That file could not be read as a picture.";
      }
      Menu.top === a && Menu.render();
    }
  };
  const onBack = () => {
      (oe.view.setShowcase(null), bp("scanpreview"), (Ur.onchange = null), Menu.pop());
    },
    s = [null, ...CLASS_IDS],
    a = {
      kicker: "Garage \xB7 Scan an object",
      title: () => (i.out ? i.name : "Photograph anything"),
      body: () =>
        (i.out
          ? `<canvas id="scanprev" width="168" height="168" style="float:right;margin:0 0 6px 14px;border-radius:6px;background:#12161c"></canvas>Class: <b>${esc(CLASSES[e()].name)}</b>${i.cls ? "" : ` (chosen from its shape: ${esc(i.out.why)})`}. It takes that class's stats, so it is no faster or slower than a stock machine.<br>If the cut-out is wrong, adjust it below.`
          : "A mouse, a bottle, scissors, a phone: one object, seen from above, on a plain surface that contrasts with it. The game cuts it out, makes it a hull and fits engines and a cockpit.") +
        (i.msg ? `<br><b>${esc(i.msg)}</b>` : ""),
      items: () => [
        {
          label: i.seg ? "Use another photo" : "Take or choose a photo",
          sub: "Use touch, the mouse or Enter: a gamepad cannot open the camera",
          onGo: () => Ur.click(),
        },
        ...(i.out
          ? [
              {
                label: "Cut-out",
                sub: "Left takes in more of the picture, right trims harder",
                value: `${Math.round(i.tight * 100)}`,
                onLeft: () => {
                  ((i.tight = Math.max(0, +(i.tight - 0.06).toFixed(2))), t());
                },
                onRight: () => {
                  ((i.tight = Math.min(1, +(i.tight + 0.06).toFixed(2))), t());
                },
              },
              {
                label: "Turn a quarter",
                sub: "Which way the hull points",
                onGo: () => {
                  ((i.turn = (i.turn + 1) % 4), t());
                },
              },
              {
                label: "Swap nose and tail",
                onGo: () => {
                  ((i.flip = !i.flip), t());
                },
              },
              {
                label: "Class",
                value: i.cls ? CLASSES[i.cls].name : `Auto (${CLASSES[i.out.cls].name})`,
                onLeft: () => {
                  ((i.cls = Lt(s, i.cls, -1)), t());
                },
                onRight: () => {
                  ((i.cls = Lt(s, i.cls, 1)), t());
                },
              },
              {
                label: "Name",
                sub: "Left / Right for suggestions; select to type one",
                value: i.name,
                onLeft: () => {
                  i.name = Lt(ll, i.name, -1);
                },
                onRight: () => {
                  i.name = Lt(ll, i.name, 1);
                },
                onGo: () => {
                  const r = window.prompt("Name this machine", i.name);
                  r && r.trim() && (i.name = r.trim().slice(0, 22));
                },
              },
              {
                label: "Add to the garage",
                onGo: () => {
                  const r = keep({
                    id: sS(),
                    name: i.name,
                    cls: e(),
                    aspect: i.out.aspect,
                    color: i.out.color,
                    rgb: i.out.rgb,
                    mask: i.out.mask,
                  });
                  (sfx.buy(),
                    toast(r ? `${i.name} is in the garage` : `${i.name} is ready, but this browser would not store it: it lasts until the page closes`),
                    onBack());
                },
              },
            ]
          : []),
      ],
      onRender: (r) => {
        const o = r.querySelector("#scanprev");
        if (!o || !i.out) return;
        const l = o.getContext("2d"),
          c = o.width;
        for (let m = 0; m < c; m += 12) for (let b = 0; b < c; b += 12) ((l.fillStyle = ((b + m) / 12) % 2 ? "#1b212a" : "#252c37"), l.fillRect(b, m, 12, 12));
        const h = document.createElement("canvas");
        h.width = h.height = c;
        const u = h.getContext("2d");
        u.drawImage(i.out.mask, 0, 0, c, c);
        const f = u.getImageData(0, 0, c, c);
        u.drawImage(i.out.rgb, 0, 0, c, c);
        const d = u.getImageData(0, 0, c, c);
        for (let m = 0; m < c * c; m++) d.data[m * 4 + 3] = f.data[m * 4] > 127 ? 255 : 46;
        (u.putImageData(d, 0, 0), l.drawImage(h, 0, 0), (l.fillStyle = "#fff"), (l.font = "700 10px sans-serif"), l.fillText("NOSE", c / 2 - 14, 11));
      },
      side: () => (i.out ? statBars("scanpreview") : ""),
      onBack,
    };
  Menu.open(a);
}
function ZT() {
  let i = null;
  Menu.open({
    kicker: "Garage",
    title: "Hangar",
    items: () =>
      VEHICLES.filter((e) => e.air && xe.unlocked.includes(e.id)).map((e) => ({
        label: e.name,
        sub: `${CLASSES[e.cls].name} class`,
        value: "Owned",
        onFocus: () => {
          ((i = e.id), oe.view.setShowcase(e.id));
        },
      })),
    side: () => (i ? statBars(i) : ""),
    onBack: () => {
      (oe.view.setShowcase(null), Menu.pop());
    },
  });
}
export function garage() {
  let i = VEHICLES[0].id;
  Menu.open({
    kicker: "Garage",
    title: () => `League Marks: ${xe.marks}`,
    items: () => [
      {
        label: "Scan an object",
        sub: "Photograph anything on the desk; it becomes a machine you can race",
        value: `${scans().length} / ${Ad}`,
        disabled: scans().length >= Ad,
        onFocus: () => {
          (oe.view.setShowcase(null), (i = null));
        },
        onGo: () => $T(),
      },
      ...(Kr.some((e) => xe.unlocked.includes(e))
        ? [
            {
              label: "Hangar",
              sub: "Aircraft, fitted to racing size",
              value: `${Kr.filter((e) => xe.unlocked.includes(e)).length} aircraft`,
              onFocus: () => {
                (oe.view.setShowcase(null), (i = null));
              },
              onGo: () => ZT(),
            },
          ]
        : []),
      ...VEHICLES.filter((e) => e.id !== "scanpreview" && !e.air && (!e.secret || xe.unlocked.includes(e.id) || e.custom)).map((e) => {
        const t = xe.unlocked.includes(e.id);
        return e.custom
          ? {
              label: e.name,
              sub: `${CLASSES[e.cls].name} class \xB7 scanned`,
              value: "Remove",
              onFocus: () => {
                ((i = e.id), oe.view.setShowcase(e.id));
              },
              onGo: () =>
                Menu.open({
                  kicker: "Garage",
                  title: `Remove ${e.name}?`,
                  items: () => [
                    {
                      label: "Keep it",
                      onGo: () => Menu.pop(),
                    },
                    {
                      label: "Remove from the garage",
                      onGo: () => {
                        (oe.view.setShowcase(null), iS(e.id), Menu.pop());
                      },
                    },
                  ],
                }),
            }
          : {
              label: e.name,
              sub: `${CLASSES[e.cls].name} class`,
              value: t ? "Owned" : `Unlock: ${dh} marks`,
              disabled: !t && xe.marks < dh,
              onFocus: () => {
                ((i = e.id), oe.view.setShowcase(e.id));
              },
              onGo: t
                ? void 0
                : () => {
                    ((xe.marks -= dh), xe.unlocked.push(e.id), bt(), sfx.buy());
                  },
            };
      }),
    ],
    side: () => (i ? statBars(i) : ""),
    onBack: () => {
      (oe.view.setShowcase(null), Menu.pop());
    },
  });
}
export function body() {
  return (
    '<div class="keys"><span class="th">ACTION</span><span class="th">PAD</span><span class="th">KEYS (P1 \xB7 P2)</span>' +
    [
      ["Steer", "Left stick / D-pad", "A D \xB7 \u2190 \u2192"],
      ["Accelerate", "RT (R2)", "W \xB7 \u2191"],
      ["Brake", "LT (L2)", "S \xB7 \u2193"],
      ["Surge boost", "A (bottom face)", "Space \xB7 /"],
      ["Overburn (hold)", "X (left face)", "Left Shift \xB7 ."],
      ["Drift", "B (right face)", "C \xB7 ,"],
      ["Ram left / right", "LB / RB", "Q E \xB7 N M"],
      ["Jump", "Y (top face)", "F \xB7 L"],
      ["Ability", "L3 (left stick click)", "R \xB7 K"],
      ["Pause", "Start (+)", "Esc \xB7 P"],
    ]
      .map((e) => `<b>${e[0]}</b><span>${e[1]}</span><span>${e[2]}</span>`)
      .join("") +
    "</div><br>Surge refills on its own and faster in a slipstream or a drift. Overburn is stronger but heats the engine: hit 100% and it blows. Water cools it. Divers are quickest underwater; everything else slows down.<br>Each class has its own trick: bikes store a burst while braking and fire it on release; cruisers earn a boost from a held drift; twinjets spool up on straights; skimmers bank hard at speed; divers take the dive lanes.<br>Vent fields (glowing ground) feed heat into the engine.<br>Wildlife: jump the striders on land; ram a strider or a maw to drive it off. Rain and storms cut grip above the water."
  );
}
function QT() {
  Menu.open({
    kicker: "Options",
    title: "Settings",
    body: () => {
      const i = pads();
      return wp()
        ? '<span class="bad">This window blocks controllers.</span> Open the file in Chrome to use pads; the keyboard works here.'
        : i.length
          ? "Pads: " +
            i.map((e, t) => `<b>P${t + 1}</b> ${esc(padLabel(e))}${e.mapping === "standard" ? "" : " (non-standard layout: use Remap)"}`).join(" \xB7 ")
          : "No pad detected. Press any button on the controller to wake it. If a pad connects but buttons are wrong, use Remap below.";
    },
    items: () => [
      {
        label: "Split screen",
        value: xe.settings.split === "h" ? "Top / bottom" : "Side by side",
        onLeft: () => {
          ((xe.settings.split = xe.settings.split === "h" ? "v" : "h"), bt());
        },
        onRight: () => {
          ((xe.settings.split = xe.settings.split === "h" ? "v" : "h"), bt());
        },
      },
      {
        label: "Volume",
        value: `${Math.round(xe.settings.volume * 100)}%`,
        onLeft: () => {
          ((xe.settings.volume = Math.max(0, xe.settings.volume - 0.1)), Yh(xe.settings.volume), bt());
        },
        onRight: () => {
          ((xe.settings.volume = Math.min(1, xe.settings.volume + 0.1)), Yh(xe.settings.volume), bt());
        },
      },
      {
        label: "Anti-aliasing",
        sub: "Smooths edges on High and Medium. 4x is cleanest and costs the most frame time; Off is fastest. Takes effect at the next event.",
        value: {
          0: "Off",
          2: "2x",
          4: "4x",
        }[xe.settings.aa ?? 2],
        onLeft: () => {
          ((xe.settings.aa = Lt([0, 2, 4], xe.settings.aa ?? 2, -1)), bt());
        },
        onRight: () => {
          ((xe.settings.aa = Lt([0, 2, 4], xe.settings.aa ?? 2, 1)), bt());
        },
      },
      {
        label: "Graphics",
        sub: "High: shadows, bloom, anti-aliasing. Mobile: half the scenery, for phones. Takes effect at the next event.",
        value: QUALITY[g0()].name,
        onLeft: () => {
          ((xe.settings.quality = Lt(Object.keys(QUALITY), g0(), -1)), bt(), resize());
        },
        onRight: () => {
          ((xe.settings.quality = Lt(Object.keys(QUALITY), g0(), 1)), bt(), resize());
        },
      },
      {
        label: "Auto resolution",
        sub: "Lowers render resolution when the frame rate drops.",
        value: xe.settings.autoRes === false ? "Off" : "On",
        onLeft: () => {
          ((xe.settings.autoRes = xe.settings.autoRes === false), bt());
        },
        onRight: () => {
          ((xe.settings.autoRes = xe.settings.autoRes === false), bt());
        },
      },
      {
        label: "Reduced motion",
        sub: "Turns off camera shake, the boost kick, speed streaks and edge blur. Takes effect at the next event.",
        value: xe.settings.calm ? "On" : "Off",
        onLeft: () => {
          ((xe.settings.calm = !xe.settings.calm), bt());
        },
        onRight: () => {
          ((xe.settings.calm = !xe.settings.calm), bt());
        },
      },
      {
        label: "Random dangers",
        sub: "Rockfalls, lightning, storm fronts, stampedes, burrowing worms, a leviathan in the deep, swarms, a fork that closes, a tidal lane, a collapsing shortcut, ice floes and pillars, different from race to race. Off gives a clean course. Takes effect at the next event.",
        value: xe.settings.dangers !== false ? "On" : "Off",
        onLeft: () => {
          ((xe.settings.dangers = xe.settings.dangers === false), bt());
        },
        onRight: () => {
          ((xe.settings.dangers = xe.settings.dangers === false), bt());
        },
      },
      {
        label: "Camera shake",
        sub: "Turn off to reduce motion.",
        value: xe.settings.shake ? "On" : "Off",
        onLeft: () => {
          ((xe.settings.shake = !xe.settings.shake), bt());
        },
        onRight: () => {
          ((xe.settings.shake = !xe.settings.shake), bt());
        },
      },
      {
        label: "Music",
        value: xe.settings.music === false ? "Off" : "On",
        onLeft: () => {
          ((xe.settings.music = xe.settings.music === false), bt(), xe.settings.music ? ar("menu") : stopMusic());
        },
        onRight: () => {
          ((xe.settings.music = xe.settings.music === false), bt(), xe.settings.music ? ar("menu") : stopMusic());
        },
      },
      {
        label: "Second ability",
        sub:
          (xe.settings.ability2 ? Ji[xe.settings.ability2].desc + " " : "") +
          "Press R3 (pad) or T / J (keys). Free in Arcade, Tour and Scenarios; a League Run needs the Twin Cell part.",
        value: xe.settings.ability2 ? Ji[xe.settings.ability2].name : "None",
        onLeft: () => {
          ((xe.settings.ability2 = Lt([null, ...nc], xe.settings.ability2 || null, -1)), bt());
        },
        onRight: () => {
          ((xe.settings.ability2 = Lt([null, ...nc], xe.settings.ability2 || null, 1)), bt());
        },
      },
      {
        label: "Controls",
        onGo: () =>
          Menu.open({
            kicker: "Options",
            title: "Controls",
            wide: true,
            body,
            items: () => [
              {
                label: "Back",
                onGo: () => Menu.pop(),
              },
            ],
          }),
      },
      {
        label: "Remap pad 1",
        disabled: !pads()[0],
        value: pads()[0] && Id(pads()[0]) ? "Custom" : "Default",
        onGo: () => remap(0),
      },
      {
        label: "Remap pad 2",
        disabled: !pads()[1],
        value: pads()[1] && Id(pads()[1]) ? "Custom" : "Default",
        onGo: () => remap(1),
      },
      {
        label: "Reset pad mappings",
        onGo: () => {
          for (const i of pads()) _S(i);
          toast("Pad mappings reset");
        },
      },
      {
        label: "Credits",
        onGo: () =>
          Menu.open({
            kicker: "Options",
            title: "Credits",
            body: () =>
              'Set pieces (Sketchfab): "Oil Rig - Low Poly" by Benkos, "Rock (17)" by mohamedhussien, "Rocks Set Stone Collection Scan" by Pers Scans, "Broadcast tower (Game ready)" by PT34, "Sunken Ship low Poly" by megamaniac, "Icy Terrain Export" by josevega, "Hopi Buttes Volcano - Bidahochi Basin, Arizona" by Nate Loper (all CC BY 4.0); "Stylaster sanguineus" by The Smithsonian Institution (CC0). Creatures (Sketchfab, all CC BY 4.0, recoloured and simplified): "Sand Death Worm" by eon, "alien whale" by joshuajacobson95, "Sea Monster animated" by CharlieCatling, "Bat flying" by rafaelrafi. Hangar aircraft models (Sketchfab, CC BY 4.0, markings removed, shapes resized): "P51", "Bf109", "B17", "C47", "F4", "Mig21", "Sr71", "Concorde", "Boeing737" and "Boeing787" by manilov.ap; "Spitfire Mk IXe" by martinsifrar; "Lockheed Martin F-22 Raptor" by andertan; "B2 Spirit" by dannzjs; "YA-10B Warthog" by 42manako. Sound effects: "Oculus Audio Pack 01" by Oculus VR, LLC, licensed under CC BY 4.0. Trimmed, transcoded and pitched for this game. Music: "Determined Pursuit" by Emma_MA (CC0); "Dream Raid Part I" and "The Fall of Arcana" by Matthew Pablo (CC BY 3.0, matthewpablo.com). Engines, boost and jingles: "Sci-Fi Sound Effects Library" by Little Robot Sound Factory (CC BY 3.0, littlerobotsoundfactory.com); heavy engine loop by Nayckron (CC BY 3.0); rocket engine by theMinesAreShakin (CC0). Some of the sounds in this project were created by David McKee (ViRiX) soundcloud.com/virix. All from OpenGameArt.org; levels matched, shortened and re-encoded. 3D scans, all CC BY 4.0, reduced and recoloured: "Handmade Red Rock Cliff Wall Photoscanned" by Ben Simonsen, "Recent iceberg in Magdalenefjorden, Svalbard" by Erik Schytt Mannerfelt, "Juniper" by evolveduk, "Dried Sagebrush" by yanix, "Lowpoly Rocks" by Lo\xEFc Norgeot, "Sandstone Cliff Rock" by Vishal Pandey, "Svalbard Ausfonna Glacier Wall" by Sircher; "Lobed Star Coral / Orbicella annularis" and "Thin Leaf Lettuce Coral" by patric_ocean; "Gardineroseris planulata underwater colony" by therlab (all via Sketchfab). Coral specimens: Smithsonian Institution, CC0. Textures and skies: Poly Haven and ambientCG, CC0.',
            items: () => [
              {
                label: "Back",
                onGo: () => Menu.pop(),
              },
            ],
          }),
      },
      {
        label: "Erase save data",
        onGo: () =>
          Menu.open({
            kicker: "Options",
            title: "Erase everything?",
            body: () => "Marks, unlocks, best laps and the saved run will be deleted.",
            items: () => [
              {
                label: "Cancel",
                onGo: () => Menu.pop(),
              },
              {
                label: "Erase",
                onGo: () => {
                  (LT(), Object.assign(xe, store()), location.reload());
                },
              },
            ],
          }),
      },
    ],
  });
}
export function remap(i) {
  const e = pads()[i];
  if (!e) return;
  const steps = [["steer", "Push the steering stick RIGHT"], ...ACTIONS.map((n) => [n[0], `Press: ${n[1]}`])];
  ((oe.remap = {
    index: e.index,
    step: 0,
    steps,
    map: {},
    base: snapshot(e),
    wait: 0.4,
  }),
    Menu.open({
      kicker: `Remap pad ${i + 1}`,
      title: () => (oe.remap ? oe.remap.steps[oe.remap.step][1] : "Done"),
      body: () => `${esc(padLabel(e))}<br>Step ${oe.remap ? oe.remap.step + 1 : steps.length} of ${steps.length}. Esc cancels.`,
      items: () => [],
      hint: "Esc cancels",
      onBack: () => {
        ((oe.remap = null), Menu.pop());
      },
      onGo: () => {},
    }));
}
export function remapTick(dt) {
  const e = oe.remap,
    t = pads().find((a) => a.index === e.index);
  if (!t) {
    ((oe.remap = null), Menu.pop());
    return;
  }
  if (e.wait > 0) {
    ((e.wait -= dt), e.wait <= 0 && (e.base = snapshot(t)));
    return;
  }
  const n = captureBinding(t, e.base);
  if (!n) return;
  const s = e.steps[e.step][0];
  ((e.map[s] =
    s === "steer"
      ? {
          a: n.a ?? 0,
        }
      : (n.a != null, n)),
    !(s === "steer" && n.a == null) &&
      (sfx.select(),
      e.step++,
      (e.wait = 0.45),
      e.step >= e.steps.length ? (MS(t, e.map), (oe.remap = null), Menu.pop(), toast("Pad mapping saved")) : Menu.render()));
}
export function pauseMenu(i = null) {
  if (oe.state !== "race" || oe.race.over) return;
  ((oe.state = "paused"), zs.classList.add("off"), ui.classList.remove("on"), stopEngines(), stopMusic(), armMenu(oe.now || 0, 0.2));
  const e = oe.locks
    ? resolveDevices(oe.locks)
        .map((t, n) => (t.missing ? `Player ${n + 1}` : null))
        .filter(Boolean)
    : [];
  Menu.reset({
    kicker: `${oe.race.track.name} \xB7 ${MODES[oe.race.mode].name}`,
    title: "Paused",
    dim: true,
    body: () =>
      (i != null && oe.race.humans.length > 1 && !e.length ? `Paused by <b>Player ${i + 1}</b>. Either player can resume.` : "") +
      (e.length ? `<span class="bad">${e.join(" and ")}: controller disconnected.</span> Reconnect it (press any button on the pad), then resume.` : ""),
    items: () => [
      {
        label: "Resume",
        onGo: resume,
      },
      {
        label: "Restart event",
        onGo: Qu,
      },
      {
        label: "Controls",
        onGo: () =>
          Menu.open({
            kicker: "Paused",
            title: "Controls",
            wide: true,
            dim: true,
            body,
            items: () => [
              {
                label: "Back",
                onGo: () => Menu.pop(),
              },
            ],
          }),
      },
      {
        label: "Quit to menu",
        onGo: () => {
          (xe.run && bt(), Kn(mainMenu));
        },
      },
    ],
    onBack: resume,
  });
}
export function resume() {
  (Menu.reset(null),
    zs.classList.remove("off"),
    (oe.state = "race"),
    startEngines(
      oe.race.humans.length,
      oe.race.humans.map((i) => i.stats.cls),
    ),
    setRain(oe.race.weather.id === "storm" ? 1 : oe.race.weather.id === "rain" ? 0.7 : 0),
    xe.settings.music !== false && ar("race"),
    (oe.last = performance.now()));
}
const it = {
  hist: [],
  R: 16.667,
  k: 1,
  kx: 0,
  n: 0,
  miss: 0,
  clean: 0,
  hold: 600,
  prevRaf: 0,
  raised: false,
};
function Op(i) {
  if ((requestAnimationFrame(Op), oe.frozen)) return;
  if (it.prevRaf) {
    const s = i - it.prevRaf;
    if (s > 3 && s < 40 && (it.hist.push(s), it.hist.length > 90 && it.hist.shift(), it.hist.length >= 30)) {
      const a = it.hist.slice().sort((r, o) => r - o);
      ((it.R = Math.min(20, Math.max(5, a[Math.floor(a.length * 0.1)]))), (it.k = Math.max(1, Math.round(16.667 / it.R))));
    }
  }
  it.prevRaf = i;
  const e = it.R * (it.k + it.kx);
  if (it.k + it.kx > 1 && oe.last && i - oe.last < e - it.R * 0.5) return;
  const t = i - oe.last,
    n = Math.min(0.05, t / 1e3 || 0.016);
  if (((oe.last = i), xe.settings.autoRes !== false && !oe.noRender)) {
    if ((it.n++, t > e * 1.4 && it.miss++, it.n >= 120)) {
      const s = it.miss / it.n;
      ((it.n = 0), (it.miss = 0));
      const a = oe.view && oe.view.views.length > 1 ? 1 : 0.4;
      s > 0.1 && bs > a
        ? (it.raised && (it.hold = Math.min(7200, it.hold * 2)), (it.raised = false), (it.clean = 0), (bs = Math.max(a, bs - 0.1)), resize(), Fd())
        : s > 0.1 && it.kx < 2
          ? (it.raised && (it.hold = Math.min(7200, it.hold * 2)), (it.raised = false), (it.clean = 0), it.kx++)
          : s <= 0.02 && it.kx > 0
            ? ((it.clean += 120), it.clean >= it.hold ? ((it.clean = 0), (it.raised = true), it.kx--) : it.clean >= 240 && (it.raised = false))
            : s <= 0.02
              ? ((it.clean += 120),
                it.clean >= it.hold && bs < 1
                  ? ((it.clean = 0), (it.raised = true), (bs = Math.min(1, bs + 0.06)), resize(), Fd())
                  : it.clean >= 240 && (it.raised = false))
              : (it.clean = 0);
    }
    oe.ft = (oe.ft || 16) * 0.97 + t * 0.03;
  }
  Gp(n, i / 1e3);
}
function Gp(dt, nowS) {
  let t = oe.race,
    n = oe.view;
  if (((oe.now = nowS), oe.remap)) (remapTick(dt), readMenu(nowS).back && Menu.back());
  else if (oe.join) GT(dt);
  else if (Menu.active) {
    const s = Menu.top && Menu.top.seat,
      a = s != null && oe.seats ? oe.seats[s] : null,
      r = readMenu(nowS, a, !!(a && oe.seats.every((o) => o && o.startsWith("kb"))));
    (NT(r), Menu.handle(r));
  }
  if (
    ((t = oe.race),
    (n = oe.view),
    oS(oe.state === "race" && !Menu.active, Menu.active && !oe.remap && Menu.top && Menu.top.onBack !== false),
    oe.state === "race")
  ) {
    const s = resolveDevices(oe.locks);
    let a = false,
      r = null;
    (t.humans.forEach((c, h) => {
      (readPlayer(h, s[h], oe.inputs[h]), oe.inputs[h].pauseHit && ((a = true), (r = h)));
    }),
      (Pd("Escape") || Pd("KeyP")) && (a = true),
      vS());
    const o = oe.hitStop > 0;
    (o && (oe.hitStop -= dt), oe.slowmo > 0 && (oe.slowmo -= dt));
    const l = oe.slowmo > 0 ? 0.28 + 0.72 * Math.max(0, 1 - oe.slowmo / 0.35) * (oe.slowmo < 0.35 ? 1 : 0) : 1;
    if (
      (advance(t, o ? dt * 0.06 : dt * l, oe.inputs), n.update(o ? dt * 0.3 : dt * l, false, dt), feedback(t, s, nowS), oe.train && VT(t, s, dt, nowS), t.over)
    ) {
      const c = oe.noRender || !t.humans.length ? 1.6 : 10;
      (oe.outro ||
        ((oe.outro = true),
        (t.coast = true),
        autopilot(),
        n.setOutro(),
        (Ya.querySelector(".cap").textContent =
          t.humans.length === 1 && t.results
            ? (() => {
                const h = t.results.find((u) => u.human === 0);
                return h ? ord(h.place) + " place \xB7 " + t.track.name : "";
              })()
            : t.humans.length > 1 && t.results
              ? t.humans
                  .map((h, u) => {
                    const f = t.results.find((d) => d.human === u);
                    return f ? `P${u + 1} ${ord(f.place)}` : "";
                  })
                  .filter(Boolean)
                  .join(" \xB7 ") +
                " \xB7 " +
                t.track.name
              : t.track.name),
        Ya.classList.add("on"),
        zs.classList.add("outro")),
        (oe.overT += dt),
        oe.overT > 1.5 && oe.overT < c - 1 && (a || oe.inputs.some((h) => h.jump)) && (oe.overT = c - 1),
        (z0.style.opacity = String(Math.max(0, Math.min(1, (oe.overT - (c - 1)) / 0.85)))),
        oe.overT > c &&
          ((oe.state = "results"),
          (oe.outro = false),
          Ya.classList.remove("on"),
          zs.classList.remove("outro"),
          zs.classList.add("off"),
          (z0.style.opacity = "0"),
          stopEngines(),
          xe.settings.music !== false && ar("menu"),
          armMenu(nowS, 0.8),
          oe.onDone(t)));
    } else a && pauseMenu(r);
  } else if (oe.state === "menu") {
    (advance(t, dt, []), t.over ? startAttract() : n.update(dt));
    for (const s of t.racers) s.fev.length = 0;
  } else if (oe.state === "results") {
    (advance(
      t,
      dt,
      oe.inputs.map(() => noInput()),
    ),
      n.update(dt));
    for (const s of t.racers) s.fev.length = 0;
  }
  oe.noRender || oe.view.render();
}
export function feedback(race, devs, nowS) {
  (oe.view && oe.view.thunder && ((oe.view.thunder = false), setTimeout(() => sfx.thunder(), 300 + Math.random() * 900)),
    ST(race.humans.some((n) => n.zone === "deep")));
  {
    const n = race.humans.length || 1;
    setAmbience((race.humans.filter((s) => s.zone === "skim").length / n) * 0.85 + 0.15, race.humans.filter((s) => s.zone === "deep").length / n);
  }
  if (nowS - (oe.growlT || 0) > 2.5) {
    for (const n of race.creatures)
      if (
        n.type === "maw" &&
        n.away <= 0 &&
        n.lunge &&
        race.humans.some((s) => {
          let a = n.s - s.s;
          return (a < 0 && (a += race.track.length), a < 45);
        })
      ) {
        (sfx.growl(), (oe.growlT = nowS));
        break;
      }
  }
  if (race.state === "countdown") {
    const n = Math.ceil(race.countdown);
    n !== oe.lastCount && n <= 3 && (sfx.count(), (oe.lastCount = n));
  } else oe.lastCount > 0 && (sfx.go(), (oe.lastCount = 0));
  if (
    (oe.teach && !race.humans.length && (oe.teach = null),
    oe.teach &&
      race.state === "racing" &&
      race.humans.forEach((n, s) => {
        if (n.finished) return;
        const a = oe.inputs[s],
          r = oe.view.views[s],
          o = (oe.teach[s] ||= {
            cd: 0,
          }),
          l = devs[s],
          c = l && l.pad,
          h = Dt.on && s === 0 && !c,
          u = !c && l && l.kb.length && l.kb[0] === 1,
          f = (d, m, b, g) => (c ? d : h ? b : u ? g : m);
        if (
          (a.surge && (o.surge = 2),
          a.drift && (o.drift = 2),
          a.ram && (o.ram = 2),
          a.overburn && (o.burn = 2),
          nowS >= o.cd && !(r.msgT > 0) && !(n.wrecked > 0))
        ) {
          const d = Math.abs(race.track.kappa(n.s + 30)),
            m = (b, g) => {
              ((o[b] = 1), (o.cd = nowS + 7), oe.view.flash(r, g, 3.2));
            };
          !o.surge && race.time > 3 && n.surge >= 0.98
            ? m("surge", f("A", "SPACE", "SURGE", "/") + " \xB7 SURGE")
            : !o.drift && race.time > 7 && d > 0.011 && n.vt > 40
              ? m("drift", "HOLD " + f("B", "C", "DRIFT", ",") + " \xB7 DRIFT THROUGH THE CORNER")
              : !o.ram &&
                  race.time > 10 &&
                  race.racers.some((b) => {
                    if (b === n || b.wrecked > 0) return false;
                    let g = b.s - n.s;
                    return (
                      g > race.track.length / 2 && (g -= race.track.length),
                      g < -race.track.length / 2 && (g += race.track.length),
                      Math.abs(g) < 5 && Math.abs(b.d - n.d) < 6
                    );
                  })
                ? m("ram", f("LB / RB", "Q / E", "RAM", "N / M") + " \xB7 RAM THE RIVAL BESIDE YOU")
                : !o.burn &&
                  race.time > 16 &&
                  d < 3e-3 &&
                  n.heat < 0.25 &&
                  n.vt > 40 &&
                  m("burn", "HOLD " + f("X", "SHIFT", "BURN", ".") + " \xB7 OVERBURN \xB7 WATCH HEAT");
        }
      }),
    race.humans.forEach((n, s) => {
      const a = devs;
      n.finished && race.humans.length > 1 && (devs = devs.map((o, l) => (l === s ? null : o)));
      for (const o of n.fev) {
        o.type === "buoy" && (sfx.hit(9), sfx.splash(), rumble(devs[s], 0.5, 140));
        const l = (race.humans.length > 1 ? (s === 0 ? -0.4 : 0.4) : 0) - (n.scrapeSide || 0) * (race.humans.length > 1 ? 0.3 : 0.55);
        if ((o.type === "bump" && (sfx.hit(Math.min(8, o.power * 0.5), "hull"), rumble(devs[s], 0.22, 90)), o.type === "hit"))
          (sfx.hit(o.power, o.creature ? "soft" : o.kind || "hull", o.creature ? 0 : l),
            rumble(devs[s], Math.min(1, 0.3 + o.power * 0.03), 160),
            o.power > 16 && xe.settings.shake !== false && (oe.hitStop = Math.max(oe.hitStop || 0, 0.06)));
        else if (o.type === "wreck")
          (sfx.wreck(n.zone === "deep"),
            rumble(devs[s], 1, 600),
            xe.settings.shake !== false && (oe.hitStop = Math.max(oe.hitStop || 0, 0.11)),
            race.humans.length === 1 && xe.settings.slowmo !== false && (oe.slowmo = 1.5));
        else if (o.type === "limp") (sfx.warn(), rumble(devs[s], 0.8, 250));
        else if (o.type === "near") (sfx.near(), rumble(devs[s], 0.25, 90));
        else if (o.type === "overtake") sfx.overtake();
        else if (o.type === "pad") (sfx.pad(), rumble(devs[s], 0.3, 200));
        else if (o.type === "ramp") (sfx.pad(), sfx.jump(), rumble(devs[s], 0.5, 260));
        else if (o.type === "ram") sfx.ram();
        else if (o.type === "sig") (sfx.pad(), rumble(devs[s], 0.4, 120));
        else if (o.type === "ability") (sfx.ability(o.kind), rumble(devs[s], 0.5, 140));
        else if (o.type === "blocked") sfx.blocked();
        else if (o.type === "jump") sfx.jump();
        else if (o.type === "splash" || o.type === "plunge" || o.type === "breach") (sfx.splash(), rumble(devs[s], o.type === "plunge" ? 0.6 : 0.4, 140));
        else if (o.type === "land") (sfx.land(), rumble(devs[s], 0.35, 90));
        else if (o.type === "respawn") {
          (sfx.pad(), rumble(devs[s], 0.3, 120));
          const c = oe.view.views[s];
          c && oe.view.flash(c, "BACK ON COURSE", 1.2);
        } else
          o.type === "vault"
            ? sfx.vault()
            : o.type === "kill"
              ? (sfx.kill(), rumble(devs[s], 0.6, 160))
              : o.type === "geyser"
                ? (sfx.geyser(), rumble(devs[s], 0.8, 260))
                : o.type === "struck"
                  ? (sfx.struck(), rumble(devs[s], 1, 350))
                  : o.type === "stampede"
                    ? sfx.rumbleLow(0.8, 3)
                    : o.type === "swarm"
                      ? (sfx.pass(0.9, 0), rumble(devs[s], 0.35, 220))
                      : o.type === "takedown"
                        ? (sfx.takedown(l), rumble(devs[s], 0.7, 220))
                        : o.type === "lap" &&
                          n.lap > 0 &&
                          sfx.lap((race.mode === "race" || race.mode === "timetrial") && race.laps > 1 && n.lap === race.laps - 1);
      }
      devs = a;
      const r = (oe.flags[s] ||= {});
      (n.heat > 0.75 && n.boosting === 2 && nowS - (r.warn || 0) > 0.28 && (sfx.warn(), (r.warn = nowS)),
        n.finished && !r.fin && ((r.fin = true), sfx.finish()),
        n.eliminated && !r.out && ((r.out = true), sfx.out()),
        (n.zone === "deep") != (oe.zones[s] === "deep") && sfx.splash(),
        (oe.zones[s] = n.zone),
        setEngine(
          s,
          Math.max(0, forwardSpeed(n)),
          n.input.throttle,
          n.boosting,
          n.zone === "deep",
          n.wrecked <= 0 && !n.eliminated && race.state !== "done",
          n.scrape,
          n.limp ? 1 : 0,
        ));
      {
        const o = Math.abs(race.track.kappa(n.s)) * n.vt * n.vt;
        o > 60 &&
          n.wrecked <= 0 &&
          !n.finished &&
          race.state === "racing" &&
          nowS - (r.strain || 0) > 2.6 + s * 0.37 &&
          ((r.strain = nowS + Math.random() * 0.8), sfx.strain(Math.min(1, (o - 60) / 70), n.zone === "deep"));
      }
    }),
    setSlow(oe.slowmo > 0.3),
    race.dangers && race.humans.length)
  ) {
    const n = race.track.length,
      s = (a, r) =>
        race.humans.some((o) => {
          let l = a - o.s;
          return (l > n / 2 && (l -= n), l < -n / 2 && (l += n), Math.abs(l) < r);
        });
    (race.strikeN || 0) !== (oe.strikeN || 0) && ((oe.strikeN = race.strikeN || 0), sfx.thunder());
    for (const a of race.dangers.items)
      a.type === "rockfall"
        ? a.phase !== a.heard && ((a.heard = a.phase), a.phase === "warn" && s(a.s, 320) && sfx.rumbleLow(0.9, 3.2))
        : a.type === "burrower" && a.phase !== a.heard && ((a.heard = a.phase), a.phase === "warn" && s(a.s, 320) && sfx.rumbleLow(1, 2.4));
  }
  if (race.state === "racing" && race.humans.length) {
    const n = race.track.length,
      s = race.humans.length > 1;
    let a = 0;
    oe.passCd ||= {};
    for (const r of race.racers) {
      if (r.human >= 0 || r.eliminated) continue;
      let o = null,
        l = 1e9,
        c = 0;
      if (
        (race.humans.forEach((b, g) => {
          if (b.finished || b.eliminated || !!b.sub != !!r.sub) return;
          let p = r.s - b.s;
          (p > n / 2 && (p -= n), p < -n / 2 && (p += n), Math.abs(p) < Math.abs(l) && ((l = p), (o = b), (c = g)));
        }),
        !o)
      )
        continue;
      const h = Math.sign(r.d - o.d) || 0,
        u = (s ? (c === 0 ? -0.4 : 0.4) : 0) - h * (s ? 0.3 : 0.6),
        f = Math.abs(l);
      if (f < 70 && a < 2)
        for (const b of r.fev) {
          const g = 1 - f / 70;
          if (
            (b.type === "hit" && !b.creature
              ? (sfx.hit(Math.min(6, b.power * 0.5) * g, b.kind || "hull", u), a++)
              : b.type === "wreck" && !(b.by >= 0 && race.racers[b.by] && race.racers[b.by].human >= 0) && (sfx.hit(6 * g, "rock", u), a++),
            a >= 2)
          )
            break;
        }
      const d = o.vt - r.vt,
        m = d !== 0 ? l / d : 99;
      r.wrecked <= 0 &&
        o.wrecked <= 0 &&
        Math.abs(d) > 14 &&
        m > 0.1 &&
        m < 0.24 &&
        Math.abs(r.d - o.d) < 9 &&
        nowS - (oe.passCd[r.id + "_" + c] || 0) > 2.5 &&
        ((oe.passCd[r.id + "_" + c] = nowS), sfx.pass(Math.min(1, (Math.abs(d) - 14) / 40), u));
    }
  }
  setMusic(
    race.humans.length > 0 && race.humans.every((n) => n.zone === "deep"),
    Math.min(1, Math.max(...race.humans.map((n) => (n.boosting ? 0.6 : 0) + Math.max(0, forwardSpeed(n)) / 160))),
    race.humans.length
      ? race.mode === "takedown"
        ? race.timeLimit - race.time < 30
        : race.mode === "elimination"
          ? race.racers.filter((n) => !n.eliminated).length <= 3
          : race.humans.some((n) => n.lap >= race.laps - 1)
      : null,
  );
  for (const n of race.racers) n.fev.length = 0;
}
export function poseShot(spec) {
  const [e, t, n, s, a] = spec.split(","),
    r = Number(s || 1),
    humans = Array.from(
      {
        length: r,
      },
      (d, m) => ({
        vehicle: m ? "pike" : n || "meridian",
        name: Gs[m],
      }),
    ),
    l = a === "close";
  setRace(
    {
      circuit: e || "grand",
      mode: l ? "race" : a || "race",
      laps: 3,
      difficulty: "hard",
      seed: Number(params.get("seed") || 4242),
      fieldSize: Number(params.get("field") || 8),
      humans,
      autopilot: true,
      weather: params.get("wx") || "clear",
      tod: params.get("tod") || "afternoon",
      dangers: params.has("dangers"),
      seed2: 0,
    },
    false,
  );
  const c = oe.race,
    h = c.track;
  let u = Number(t || 0.1) * h.length;
  if (String(t).startsWith("z:")) {
    const [, d, m, b] = t.split(":"),
      g = [];
    let p = -1;
    for (let v = 1; v <= h.n; v++) {
      const M = h.zones[v % h.n] === d;
      (M && p < 0 && (p = v), !M && p >= 0 && (v - p > 20 && g.push([p, v]), (p = -1)));
    }
    const x = g[Math.min(g.length - 1, Number(m || 1) - 1)] || [0, 10];
    u = (x[0] + (x[1] - x[0]) * Number(b || 0.5)) * h.ds;
  }
  if (String(t).startsWith("c:")) {
    const d = c.creatures[Number(t.slice(2))] || c.creatures[0];
    u = d ? (d.s - 95 + h.length) % h.length : u;
  }
  if (String(t).startsWith("v:")) {
    const d = h.vents[Number(t.slice(2))] || h.vents[0];
    u = d ? (d.s - 110 + h.length) % h.length : u;
  }
  let f = 0;
  if (t === "grid") for (let d = 0; d < 100; d++) tick(c, []);
  else for (c.countdown = 0.01; f++ < 120 * 200 && !(c.humans[0].lap >= 0 && c.humans[0].s >= u);) tick(c, []);
  for (const d of c.racers) d.fev.length = 0;
  oe.view.update(0, true);
  for (let d = 0; d < (t === "grid" ? 20 : 50); d++) {
    (advance(c, 1 / 60, []), oe.view.update(1 / 60));
    for (const m of c.racers) m.fev.length = 0;
  }
  if (params.get("boom")) {
    const d = c.humans[0];
    ((d.invuln = 0),
      (d.vt = Math.max(d.vt, 70)),
      params.get("blown")
        ? (d.heat = 1.01)
        : (damage(d, 9999, c.time, -1),
          d.fev.push({
            type: "wreck",
            cause: "hull",
            by: -1,
          }),
          (d.events.length = 0)));
    for (let m = 0; m < Number(params.get("boom")); m++) {
      (advance(c, 1 / 240, []), oe.view.update(1 / 240, false, 1 / 60));
      for (const b of c.racers) b.fev.length = 0;
    }
  }
  if (l) {
    const d = oe.view.cars[c.humans[0].id],
      m = oe.view.views[0].cam,
      b = d.fwd,
      g = d.mesh.userData.toot,
      p = Math.max(d.mesh.userData.vl, 2.6);
    (m.position.set(d.pos.x - b.x * p * 0.95 + b.z * p * 0.7, d.pos.y + p * 0.32, d.pos.z - b.z * p * 0.95 - b.x * p * 0.7),
      (m.fov = 42),
      m.lookAt(d.pos.x + b.x * p * 0.1, d.pos.y + (g ? 0.6 : -0.1), d.pos.z + b.z * p * 0.1),
      (zs.style.display = "none"));
  }
  ((oe.state = "shot"), oe.view.render(), (oe.frozen = true), (window.__shotReady = true));
}
export function autopilot() {
  oe.race.cfg.autopilot = true;
  for (const i of oe.race.humans) i.ai ||= makeAI("hard", Math.random, 0);
}
export function fast(seconds) {
  let e = 0;
  for (; !oe.race.over && e++ < seconds * 120;) tick(oe.race, []);
  for (const t of oe.race.racers) t.fev.length = 0;
  return oe.race.over;
}
window.__tb = {
  CREATURES,
  GLTFLoader,
  sfx,
  initAudio,
  startEngines,
  setEngine,
  duck,
  setSlow,
  THREE,
  buildVehicle,
  statsFor,
  VEHICLES,
  scan: {
    segment,
    shape,
    register,
    keep,
    scans,
  },
  show: (i) => oe.view && oe.view.setShowcase(i),
  viewReady: () => !!oe.view,
  audio,
  g: () => oe,
  info: () => ({
    ...(() => {
      const i = {};
      let e = 0,
        calls = 0;
      return (
        oe.view?.world.scene.traverse((n) => {
          if (!n.isMesh || !n.visible || !n.geometry) return;
          const s = n.geometry,
            a = ((s.index ? s.index.count : s.attributes.position.count) / 3) * (n.isInstancedMesh ? n.count : 1);
          ((e += a), calls++);
          const r = Math.round((s.index ? s.index.count : s.attributes.position.count) / 3) + "x" + (n.isInstancedMesh ? n.count : 1);
          i[r] = (i[r] || 0) + a;
        }),
        {
          tris: Math.round(e),
          calls,
          top: Object.entries(i)
            .sort((n, s) => s[1] - n[1])
            .slice(0, 30)
            .map(([n, s]) => n + "=" + Math.round(s / 1e3) + "k")
            .join(" "),
        }
      );
    })(),
    geos: rr.info.memory.geometries,
    tex: rr.info.memory.textures,
    bootMs: Math.round(performance.now()),
  }),
  G: oe,
  S: xe,
  Menu,
  launch,
  step: Gp,
  tick,
  mainMenu,
  startAttract,
  poseShot,
  store,
  autopilot,
  fast,
  sfx,
  initAudio,
  setRain,
  setAmbience,
  bankSize,
};
await f_();
await Sw();
await preloadCreatures();
params.has("nomesh") || (await preloadMeshes());
(Kr.some((i) => xe.unlocked.includes(i)) || params.has("shot")) && (await tp());
await nS();
document.getElementById("boot")?.remove();
startAttract();
params.get("shot") ? poseShot(params.get("shot")) : (titleScreen(), requestAnimationFrame(Op));
