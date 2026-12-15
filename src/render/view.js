import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  ConeGeometry,
  DoubleSide,
  EqualStencilFunc,
  HalfFloatType,
  IcosahedronGeometry,
  InvertStencilOp,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  NormalBlending,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  ShaderMaterial,
  Sphere,
  SpotLight,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { at } from "../sim/track.js";
import { Ci } from "../sim/vehicles.js";
import { forwardSpeed, Ji } from "../sim/physics.js";
import { ed } from "../sim/dangers.js";
import { Xw } from "./world.js";
import { uTime, buildVehicle, i_ } from "./models.js";
import { makeFx, foamTex, Trail } from "./fx.js";
import { C_, k_, L_, P_, I_ } from "./chaos.js";
import { QUALITY, makePost } from "./post.js";

const X_ = {
  cg: [0, 0.5],
  f: 2,
  z: 0.6,
  roll: 1,
  pitch: 1,
  yaw: 1,
};
const j_ = (i = 0, e = 0) => ({
  p: 0,
  pv: 0,
  r: 0,
  rv: 0,
  y: 0,
  yv: 0,
  h: 0,
  hv: 0,
  vt: i,
  hd: e,
  at: 0,
  yr: 0,
  air: false,
});
function Y_(i, e, t, n) {
  if (!(n > 0)) return i;
  let s = t.hd - i.hd;
  (s > Math.PI && (s -= 2 * Math.PI), s < -Math.PI && (s += 2 * Math.PI));
  const a = Math.min(1, n * 10);
  ((i.at += (Math.max(-45, Math.min(30, (t.vt - i.vt) / n)) - i.at) * a),
    (i.yr += (Math.max(-3, Math.min(3, s / n)) - i.yr) * a),
    (i.vt = t.vt),
    (i.hd = t.hd));
  const r = Math.min(1, Math.abs(t.vt * i.yr) / 30),
    o = (t.steer * 0.42 * Math.min(1, Math.abs(t.vt) / 20) - t.vn * 0.012 * (t.drifting ? 2 : 1)) * (0.55 + 0.75 * r) * e.roll,
    l = -Math.atan(t.slope) - i.at * 34e-4 * e.pitch - t.vh * 0.035,
    c = Math.max(-0.14, Math.min(0.14, i.yr * 0.1 * e.yaw)) * Math.min(1, Math.abs(t.vt) / 30),
    h = -(0.07 * r + (t.boosting ? 0.04 : 0)) * (1 + e.cg[1]);
  (i.air && !t.air && (i.hv -= 0.8 + 0.96 / Math.max(0.6, t.mass)), (i.air = t.air));
  const u = 2 * Math.PI * e.f,
    f = Math.max(1, Math.ceil(n * 90)),
    d = n / f;
  for (let m = 0; m < f; m++)
    ((i.pv += (u * u * (l - i.p) - 2 * e.z * u * i.pv) * d),
      (i.p += i.pv * d),
      (i.rv += (u * u * (o - i.r) - 2 * e.z * u * i.rv) * d),
      (i.r += i.rv * d),
      (i.yv += (u * u * (c - i.y) - 2 * e.z * u * i.yv) * d),
      (i.y += i.yv * d),
      (i.hv += (u * u * (h - i.h) - 2 * e.z * u * i.hv) * d),
      (i.h += i.hv * d));
  return (i.h < -0.7 && ((i.h = -0.7), (i.hv = 0)), i.h > 0.5 && ((i.h = 0.5), (i.hv = 0)), i);
}
const Td = {
  passed: {
    clean: ["Clean pass. Keep up.", "Nothing personal."],
    rammer: ["Move over.", "Out of my lane."],
    blocker: ["You are not getting that back.", "Door is closed."],
    charger: ["Too slow!", "See you at the line."],
  },
  tookYou: {
    clean: ["Sorry. Racing incident."],
    rammer: ["Told you to move.", "Stay down."],
    blocker: ["You pushed. I pushed back."],
    charger: ["Should have lifted.", "Wrong place, wrong speed."],
  },
  youTook: {
    clean: ["That was uncalled for."],
    rammer: ["Lucky hit. I owe you one."],
    blocker: ["You will pay for that."],
    charger: ["I will be back before the lap is out."],
  },
  wrecked: {
    clean: ["Are you all right back there?"],
    rammer: ["Did that all by yourself."],
    blocker: ["That looked expensive."],
    charger: ["Nice driving.", "Thanks for the place."],
  },
};
const K_ = {
  clean: "clean",
  rammer: "rammer",
  blocker: "blocker",
  charger: "charger",
};
const ti = {};
const jo = {
  land: [1.06, 0.035, 0.28, 0.58],
  sea: [0.95, 0.07, 0.6, 0.6],
  reef: [1.38, 0.15, 0.55, 0.55],
  ice: [0.88, 0.12, 0.5, 0.64],
  iceU: [1.25, 0.1, 0.5, 0.6],
};
const $_ = 5.2;
export const fmtT = (i) => {
  if (!i) return "--:--.--";
  const e = Math.floor(i / 60),
    t = i - e * 60;
  return `${e}:${t < 10 ? "0" : ""}${t.toFixed(2)}`;
};
export const ord = (n) => n + (["st", "nd", "rd"][((((n + 90) % 100) - 10) % 10) - 1] || "th");
export class RaceView {
  constructor(e, race, hudRoot, opts = {}) {
    ((this.r = e), (this.race = race), (this.opts = opts), (this.time = 0), (this.quality = QUALITY[opts.quality] ? opts.quality : "high"));
    const a = QUALITY[this.quality];
    ((this.noShadow = !(a.shadow > 0)),
      (e.toneMapping = NoToneMapping),
      (e.shadowMap.enabled = a.shadow > 0),
      (e.shadowMap.type = PCFSoftShadowMap),
      (this.world = Xw(race.track, e, {
        shadow: a.shadow,
        lite: !!a.lite,
        tod: race.cfg && race.cfg.tod,
      })),
      (this.fx = makeFx(this.world.scene)),
      L_(race.track, this.world.scene, this.world.uniforms),
      (this.crash = I_(this.world.scene, this.fx, race.track)),
      (this.wild = C_(race, this.world.scene, this.world.uniforms, (o, l, c, h = "land") => this.fx && this.fx.dust(o, l, c, h))),
      (this.wxfx = k_(this.world, (race.weather && race.weather.id) || "clear")),
      (this.thunder = false),
      (this.danger = P_(race, this.world.scene, this.fx)),
      this.world.warm && !opts.attract && this.world.warm(e),
      (this.boom = new PointLight(16752704, 0, 45, 1.8)),
      this.world.scene.add(this.boom),
      (this.cars = race.racers.map((o) => {
        const mesh = buildVehicle(o.stats.vehicle);
        (this.world.scene.add(mesh),
          i_(mesh, o.id * 3.71 + 1.3),
          mesh.userData.model.traverse((u) => u.layers.enable(1)),
          (mesh.userData.shadow.visible = true),
          mesh.traverse((u) => {
            u.isMesh && (u.castShadow = false);
          }));
        const trails = mesh.userData.glows.map(() => new Trail(this.world.scene, 8)),
          wake = new Trail(this.world.scene, 30, {
            color: new Color(0.75, 0.95, 1),
            map: foamTex(),
          });
        return {
          rc: o,
          mesh,
          y: null,
          roll: 0,
          pitch: 0,
          wreckSpin: 0,
          pos: new Vector3(),
          fwd: new Vector3(0, 0, 1),
          flash: 0,
          trails,
          wake,
        };
      })));
    const r = race.humans;
    this.views = (r.length ? r : [null]).map((human, idx) => ({
      human,
      idx,
      cam: new PerspectiveCamera(64, 1, 0.3, 9e3),
      camPos: null,
      look: new Vector3(),
      shake: 0,
      under: false,
      orbit: 0,
      hud: null,
      msg: "",
      msgT: 0,
      lastPlace: 0,
      lastLap: -1,
    }));
    for (const o of this.views)
      o.human && ((o.spot = new SpotLight(16769724, 0, 80, 0.5, 0.75, 1.5)), this.world.scene.add(o.spot), this.world.scene.add(o.spot.target));
    if (
      ((this.hudRoot = hudRoot),
      opts.attract || this.buildHud(),
      (this.showcase = null),
      (this.showcaseId = null),
      (this.ghost = null),
      race.ghost && race.ghost.trace && race.ghost.trace.length > 60)
    ) {
      const o = buildVehicle(race.ghost.vehicle),
        l = new MeshBasicMaterial({
          color: 8382719,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
        });
      (o.traverse((c) => {
        c.isMesh && ((c.material = l), (c.castShadow = false));
      }),
        (o.userData.shadow.visible = false));
      for (const c of o.userData.glows) ((c.flame.visible = false), (c.mesh.visible = false));
      (this.world.scene.add(o), (this.ghost = o));
    }
    ((this.post = makePost(e, this.quality, (o, l, c) => this.drawViews(o, l, c), opts.aa)),
      (this._v = new Vector3()),
      (this._q = {}),
      (this.miniPts = this.buildMini()),
      this.update(0, true));
  }
  buildHud() {
    const e = this.views.length > 1;
    this.hudRoot.innerHTML = "";
    for (const n of this.views) {
      const s = document.createElement("div");
      ((s.className = "hud" + (e ? " two" + ((this.opts.split || "h") === "v" ? " vs" : "") : " gr")),
        (s.innerHTML = `
        <div class="h-place"><span class="pl"></span><span class="of"></span><span class="h-tag">P${n.idx + 1}</span><div class="h-gap"></div><div class="h-comm"></div></div>
        <canvas class="mini" width="180" height="180"></canvas>
        <div class="h-lap"><div class="lab"></div><div class="val"></div><div class="tm"></div></div>
        <div class="h-speed"><div class="zone"></div><span class="num">0</span><span class="unit">KPH</span></div>
        <div class="h-bars">
          <div class="bar surge"><i></i><b>SURGE</b></div>
          <div class="bar heat"><i></i><b>HEAT</b></div>
          <div class="bar hull"><i></i><b>HULL</b></div>
        </div>
        <div class="h-top"><svg viewBox="0 0 1000 60" preserveAspectRatio="none"><polyline points="0,6 250,6 285,44 715,44 750,6 1000,6" /></svg><div class="t-time"></div><div class="strip">${this.race.racers.map((r) => `<i class="${r === n.human ? "me" : ""}"></i>`).join("")}</div></div>
        <div class="h-msg"></div><div class="h-mate" style="display:none">P${2 - n.idx}</div><div class="h-big"></div>`),
        this.hudRoot.appendChild(s));
      const a = (r) => s.querySelector(r);
      n.hud = {
        el: s,
        pl: a(".pl"),
        of: a(".of"),
        lapLab: a(".h-lap .lab"),
        lapVal: a(".h-lap .val"),
        tm: a(".tm"),
        num: a(".num"),
        zone: a(".zone"),
        tTime: a(".t-time"),
        dots: [...s.querySelectorAll(".strip i")],
        surge: a(".surge i"),
        heat: a(".heat i"),
        heatBar: a(".heat"),
        hull: a(".hull i"),
        msg: a(".h-msg"),
        mini: a(".mini"),
        gap: a(".h-gap"),
        comm: a(".h-comm"),
        mate: a(".h-mate"),
        big: a(".h-big"),
      };
    }
    {
      const n = this.rects(1e3, 1e3);
      this.views.forEach((s, a) => {
        const [r, o, l, c] = n[a],
          h = s.hud.el.style;
        ((h.left = r / 10 + "%"), (h.top = (1e3 - o - c) / 10 + "%"), (h.width = l / 10 + "%"), (h.height = c / 10 + "%"));
      });
    }
    const t = document.createElement("div");
    ((t.className = "hud-shared"),
      (t.innerHTML = '<div class="feed"></div><div class="big"></div><div class="banner"></div>'),
      this.hudRoot.appendChild(t),
      (this.feed = t.querySelector(".feed")),
      (this.big = t.querySelector(".big")),
      (this.banner = t.querySelector(".banner")),
      (this.shared = t),
      (this.feedSeen = 0),
      (this.lastBig = ""));
  }
  buildMini() {
    const e = this.race.track;
    let t = 1e9,
      n = -1e9,
      s = 1e9,
      a = -1e9;
    for (let h = 0; h < e.n; h += 6) ((t = Math.min(t, e.X[h])), (n = Math.max(n, e.X[h])), (s = Math.min(s, e.Z[h])), (a = Math.max(a, e.Z[h])));
    const r = 160 / Math.max(n - t, a - s),
      o = (t + n) / 2,
      l = (s + a) / 2;
    this.miniMap = (h, u) => [90 + (h - o) * r, 90 + (u - l) * r];
    const c = [];
    for (let h = 0; h < e.n; h += 6) c.push([...this.miniMap(e.X[h], e.Z[h]), e.zones[h]]);
    return c;
  }
  drawMini(e, t) {
    const n = e.getContext("2d");
    (n.clearRect(0, 0, 180, 180), (n.lineWidth = 5), (n.lineCap = "round"));
    const s = this.miniPts;
    for (let r = 0; r < s.length; r++) {
      const o = s[r],
        l = s[(r + 1) % s.length];
      ((n.strokeStyle = o[2] === "land" ? "rgba(255,190,90,0.85)" : o[2] === "skim" ? "rgba(120,230,255,0.85)" : "rgba(40,140,190,0.9)"),
        n.beginPath(),
        n.moveTo(o[0], o[1]),
        n.lineTo(l[0], l[1]),
        n.stroke());
    }
    const a = {};
    for (const r of this.cars) {
      const o = r.rc;
      if (o.eliminated) continue;
      this.race.track.pos(o.s, o.d, a);
      const [l, c] = this.miniMap(a.x, a.z);
      ((n.fillStyle = o === t ? "#fff" : o.human >= 0 ? "#ffe14a" : o.rival ? "#ff3b30" : "#11161c"),
        (n.strokeStyle = o.human >= 0 ? "#000" : "#fff"),
        (n.lineWidth = 1.5),
        n.beginPath(),
        n.arc(l, c, o === t ? 7 : o.human >= 0 ? 5 : 3.5, 0, 6.3),
        n.fill(),
        n.stroke());
    }
  }
  updateHud(e = 1 / 60) {
    const t = this.race,
      n = this.views.length > 1;
    for (const a of this.views) {
      const r = a.human,
        o = a.hud;
      if (!r || !o) continue;
      const l = Math.max(0, forwardSpeed(r));
      if (((o.num.textContent = Math.round(l * $_)), o.tTime)) {
        o.tTime.textContent = fmtT(Math.max(0, this.race.time));
        const p = this.race.track.length;
        this.race.racers.forEach((x, v) => {
          const M = o.dots[v];
          M && ((M.style.left = (((((x.s % p) + p) % p) / p) * 100).toFixed(1) + "%"), (M.style.display = x.eliminated ? "none" : ""));
        });
      }
      const c = [],
        h = (this.glyphs && this.glyphs[a.idx]) || {
          jump: "Y",
          ram: "LB/RB",
          ability: "L3",
        };
      if (
        (r.diving
          ? c.push("DIVE LANE")
          : r.zone === "deep"
            ? c.push("SUBMERGED")
            : r.over
              ? c.push("SURFACE \xB7 DIVERS RUN BELOW")
              : r.zone === "skim" && c.push(r.stats.cls === "amphib" && this.race.track.dive(r.s) > 4 ? "SURFACE \xB7 DIVE LANES OPEN" : "SURFACE"),
        t.creatures.length && r.wrecked <= 0 && !r.over && !r.diving)
      ) {
        let p = null,
          x = 95;
        for (const v of t.creatures) {
          if (v.away > 0) continue;
          let M = v.s - r.s;
          (M < 0 && (M += t.track.length), M < x && Math.abs(v.d - r.d) < v.r + r.stats.w / 2 + 2.5 && ((x = M), (p = v)));
        }
        {
          const v = this.danger && this.danger.tag(r);
          v ? c.push(v) : ed(t, r.s) > 0.3 && c.push("STORM FRONT");
        }
        p &&
          c.push(
            h.t
              ? p.type === "strider"
                ? "TUMBLER \xB7 TAP JUMP"
                : "MAW \xB7 TAP RAM OR STEER"
              : p.type === "strider"
                ? `TUMBLER \xB7 JUMP [${h.jump}]`
                : `MAW \xB7 RAM [${h.ram}] OR STEER`,
          );
      }
      (r.stun > 0 && c.push("ION HIT \xB7 ENGINE STALLED"),
        r.corroded > 0 && (c.push("CORROSION \xB7 DROP BACK OR PASS"), (r.corroded -= e)),
        r.ability &&
          c.push(
            r.shieldT > 0
              ? "SHIELD UP"
              : r.corrT > 0
                ? "VENTING"
                : r.abCd > 0
                  ? `${Ji[r.ability].name.toUpperCase()} ${r.abCd.toFixed(0)}`
                  : `${Ji[r.ability].name.toUpperCase()} READY` + (h.t ? "" : ` [${h.ability}]`),
          ),
        r.ability2 &&
          c.push(
            r.abCd2 > 0
              ? `${Ji[r.ability2].name.toUpperCase()} ${r.abCd2.toFixed(0)}`
              : `${Ji[r.ability2].name.toUpperCase()} READY` + (h.t ? "" : ` [${h.ability2 || "R3"}]`),
          ),
        r.sig > 0
          ? c.push(r.stats.cls === "bike" ? "KINETIC BURST" : "DRIFT BOOST")
          : r.kin > 0.25
            ? c.push("KINETIC " + Math.round(r.kin * 100) + "%")
            : r.driftT > 0.6
              ? c.push("DRIFT CHARGED")
              : r.spooled
                ? c.push("ENGINES SPOOLED +" + Math.round(2 * Math.max(0, r.straightT - 1)) + "%")
                : r.banking && c.push("BANKING"),
        r.inVent && c.push("VENT FIELD \xB7 HEAT RISING"),
        r.limp && r.wrecked <= 0 && c.push("HULL CRITICAL"),
        r.drafting && c.push("SLIPSTREAM"),
        r.inKelp && r.stats.cls !== "amphib" && c.push("KELP DRAG"),
        r.ramCd > 0 && r.wrecked <= 0 && c.push("RAM " + r.ramCd.toFixed(1)));
      const u = c.join(" \xB7 ");
      (o.zone.textContent !== u && (o.zone.textContent = u),
        (o.zone.className = "zone " + r.zone),
        (o.surge.style.transform = `scaleX(${r.surge})`),
        (o.heat.style.transform = `scaleX(${r.heat})`),
        o.heatBar.classList.toggle("hot", r.heat > 0.75),
        o.heatBar.classList.toggle("on", r.boosting === 2),
        (o.hull.style.transform = `scaleX(${Math.max(0, r.hull / r.stats.hull)})`),
        (o.hull.style.background = r.hull / r.stats.hull < 0.3 ? "#ff4030" : ""));
      const f = t.racers.length;
      (t.mode === "timetrial"
        ? ((o.pl.textContent = fmtT(r.bestLap)), (o.of.textContent = " BEST"), o.pl.classList.add("small"))
        : t.mode === "takedown"
          ? ((o.pl.textContent = r.score), (o.of.textContent = ` PTS \xB7 ${ord(r.place)}`))
          : ((o.pl.textContent = ord(r.place)), (o.of.textContent = ` / ${f}`)),
        t.mode === "takedown"
          ? ((o.lapLab.textContent = "TIME LEFT"),
            (o.lapVal.textContent = fmtT(Math.max(0, t.timeLimit - t.time))),
            (o.tm.textContent = `${r.takedowns} takedowns`))
          : t.mode === "elimination"
            ? ((o.lapLab.textContent = "NEXT CUT"),
              (o.lapVal.textContent = Math.max(0, t.elimAt - t.time).toFixed(1)),
              (o.tm.textContent = `${t.racers.filter((p) => !p.eliminated).length} left`))
            : ((o.lapLab.textContent = "LAP"),
              (o.lapVal.textContent = `${Math.min(t.laps, Math.max(1, r.lap + 1))} / ${t.laps}`),
              (o.tm.textContent = t.state === "racing" && r.lap >= 0 && !r.finished ? fmtT(t.time - r.lapStart) : fmtT(r.lastLap))));
      let d = "";
      if ((t.mode === "race" || t.mode === "elimination") && t.state === "racing" && !r.finished && !r.eliminated) {
        const p = t.track.length,
          x = r.lap * p + r.s,
          v = Math.max(25, l),
          M = t.order[r.place - 2],
          k = t.order[r.place],
          P = (T) => Math.abs(T.lap * p + T.s - x) / v,
          w = (T) => (document.body.classList.contains("touch") ? "" : " " + (T.human >= 0 ? "P" + (T.human + 1) : T.name.split(" ")[0]));
        (M && !M.finished && !M.eliminated && (d += `\u25B2 ${P(M).toFixed(1)}s${w(M)}`),
          k && !k.eliminated && (d += `${d ? "   " : ""}\u25BC ${P(k).toFixed(1)}s${w(k)}`));
      }
      if (n && t.state === "racing" && t.endTimer > 0 && (t.mode === "race" || t.mode === "timetrial")) {
        const p = Math.max(0, Math.ceil(45 - t.endTimer)),
          x = this.views[1 - a.idx].human;
        r.finished
          ? (d = x && !x.finished ? `Waiting for P${2 - a.idx} \xB7 ${p}s` : "")
          : ((d = `${d ? d + "  \xB7  " : ""}RACE ENDS IN ${p}s`),
            a.endSaid || ((a.endSaid = true), this.flash(a, `P${2 - a.idx} FINISHED \xB7 ${p} S LEFT`, 2.8)));
      }
      if (n && o.mate) {
        const p = this.views[1 - a.idx].human,
          x = p && this.cars[p.id];
        let v = false;
        if (x && !p.eliminated && x.mesh.visible && t.state !== "done") {
          const M = this._pv || (this._pv = new Vector3());
          M.set(x.pos.x, x.pos.y + 2.4, x.pos.z).applyMatrix4(a.cam.matrixWorldInverse);
          const k = -M.z;
          k > 6 &&
            k < 420 &&
            (M.applyMatrix4(a.cam.projectionMatrix),
            Math.abs(M.x) < 0.95 &&
              M.y < 0.9 &&
              M.y > -0.8 &&
              ((v = true), (o.mate.style.left = ((M.x * 0.5 + 0.5) * 100).toFixed(1) + "%"), (o.mate.style.top = ((0.5 - M.y * 0.5) * 100).toFixed(1) + "%")));
        }
        o.mate.style.display = v ? "" : "none";
      }
      (o.gap.textContent !== d && (o.gap.textContent = d),
        r.lap !== a.lastLap &&
          t.state === "racing" &&
          (r.lap === t.laps - 1 && r.lap > 0 && t.mode === "race"
            ? this.flash(a, "FINAL LAP")
            : r.lap > 0 && r.lastLap && !r.finished && this.flash(a, fmtT(r.lastLap)),
          (a.lastLap = r.lap)));
      let m = a.msgT > 0 ? a.msg : "";
      (r.wrecked > 0
        ? (m = r.heat === 0 && r.hull > 0 ? "ENGINE BLOWN" : "WRECKED")
        : r.eliminated
          ? (m = a.spec ? "ELIMINATED \xB7 WATCHING " + (a.spec.human >= 0 ? "P" + (a.spec.human + 1) : a.spec.name.split(" ")[0].toUpperCase()) : "ELIMINATED")
          : r.finished
            ? (m = t.mode === "timetrial" ? "RUN COMPLETE" : `FINISHED ${ord(r.place)}`)
            : r.heat > 0.86 && (m = "OVERHEAT"),
        o.msg.textContent !== m && (o.msg.textContent = m),
        o.msg.classList.toggle("warn", r.heat > 0.86 || r.wrecked > 0 || r.eliminated),
        o.msg.classList.toggle("low", r.wrecked > 0),
        o.el.classList.toggle("under", a.under),
        o.el.classList.toggle("fin", n && (r.finished || r.eliminated)),
        (a.commT = (a.commT || 0) - e),
        (a.commCd = (a.commCd || 0) - e));
      const b = (p, x, v) => {
        if (!p || p.human >= 0 || !p.ai || (!v && a.commCd > 0)) return;
        const M = Td[x][p.ai.style] || Td[x].clean;
        ((a.comm = `<b>${p.name}</b> \u201C${M[(p.id + Math.floor(t.time)) % M.length]}\u201D`), (a.commT = 3.4), (a.commCd = 11));
      };
      if (t.state === "countdown") {
        const p = t.racers.filter((x) => x.human < 0 && x.ai && Math.abs(x.id - r.id) <= 2).slice(0, 3);
        ((a.comm = p.length ? "Beside you: " + p.map((x) => `<b>${x.name}</b> (${K_[x.ai.style] || "clean"})`).join(", ") : ""), (a.commT = 0.5));
      } else if (t.mode !== "timetrial") {
        a.lastPlace &&
          r.place > a.lastPlace &&
          r.wrecked <= 0 &&
          t.time > 6 &&
          b(
            t.racers.find((p) => p.place === r.place - 1),
            "passed",
          );
        for (const p of r.fev)
          p.type === "wreck"
            ? b(p.by >= 0 ? t.racers[p.by] : t.racers.find((x) => x.human < 0 && x.place === Math.max(1, r.place - 1)), p.by >= 0 ? "tookYou" : "wrecked", true)
            : p.type === "takedown" && b(t.racers[p.victim], "youTook", true);
      }
      a.lastPlace = r.place;
      const g = a.commT > 0 && !!a.comm;
      (g && o.comm.innerHTML !== a.comm && (o.comm.innerHTML = a.comm), o.comm.classList.toggle("on", g));
      for (const p of r.fev)
        (p.type === "near" && (this.flash(a, "CLOSE! +SURGE", 0.9), this.pulse(o.el, "fx-near")),
          p.type === "hit" && (p.solid || p.creature)
            ? (this.pulse(o.el, "fx-hit"), (a.jolt = Math.min(1, 0.55 + (p.power || 0) * 0.012)))
            : p.type === "overtake"
              ? this.pulse(o.pl, "fx-pop")
              : p.type === "finish" && this.pulse(o.el, "fx-finish"));
      this.drawMini(o.mini, r);
    }
    const s = t.state === "countdown" ? (t.countdown > 3 ? "" : String(Math.ceil(t.countdown))) : t.time < 1 ? "GO" : "";
    if (s === "GO" && this.lastBig !== "GO" && t.weather && t.weather.id !== "clear")
      for (const a of this.views) this.flash(a, t.weather.name.toUpperCase() + (t.weather.grip < 1 ? " \xB7 LOW GRIP" : ""), 2.6);
    if (s !== this.lastBig) {
      if (n)
        for (const a of this.views) {
          const r = a.hud.big;
          ((r.textContent = s), (r.className = "h-big " + (s === "GO" ? "go" : "pop")), r.offsetWidth);
        }
      else ((this.big.textContent = s), (this.big.className = "big " + (s === "GO" ? "go" : "pop")), this.big.offsetWidth);
      this.lastBig = s;
    }
    for (; this.feedSeen < t.feed.length;) {
      const a = t.feed[this.feedSeen++],
        r = document.createElement("div");
      for (r.textContent = a.text, this.feed.appendChild(r), setTimeout(() => r.remove(), 3600); this.feed.children.length > 3;) this.feed.firstChild.remove();
    }
    (this.shared.classList.toggle("two", n), this.shared.classList.toggle("vs", n && (this.opts.split || "h") === "v"));
  }
  flash(e, t, n = 2) {
    ((e.msg = t), (e.msgT = n));
  }
  pulse(e, t) {
    (e.classList.remove(t), e.offsetWidth, e.classList.add(t));
  }
  setGlyphs(glyphs) {
    this.glyphs = glyphs;
  }
  setBanner(e) {
    this.banner && (this.banner.textContent = e || "");
  }
  placeCar(e, t, n) {
    const s = e.rc,
      a = this.race.track,
      r = this._q;
    a.pos(s.s, s.d, r);
    const o = r.tz,
      l = -r.tx,
      c = Math.cos(s.yaw),
      h = Math.sin(s.yaw),
      u = r.tx * c + o * h,
      f = r.tz * c + l * h,
      d = s.over ? "skim" : a.zone(s.s);
    s.over && (r.y = at);
    const m = (d === "deep" ? 1.7 : 1.25) + Math.sin(this.time * 3.1 + s.id * 1.7) * 0.09,
      b = (s.diving ? at - 2.6 : (d === "skim" ? Math.max(r.y, at + 0.15) : r.y) + m) + (s.h || 0);
    ((e.y = e.y == null || n || s.h > 0 ? b : e.y + (b - e.y) * Math.min(1, t * 9)), e.pos.set(r.x, e.y, r.z), e.fwd.set(u, 0, f));
    const g = e.mesh,
      p = g.userData;
    (g.position.copy(e.pos), (g.rotation.y = Math.atan2(u, f)), g.updateMatrixWorld(true));
    const steer = s.wrecked > 0 ? 0 : s.input.steer,
      v = p.body || (p.body = Ci(s.stats.vehicle).body || X_),
      M = g.rotation.y,
      k = e.b && !n ? e.b : (e.b = j_(s.vt, M));
    if (
      (Y_(
        k,
        v,
        {
          vt: s.vt,
          hd: M,
          steer,
          vn: s.vn,
          drifting: s.drifting,
          slope: r.slope,
          vh: s.vh || 0,
          boosting: !!s.boosting,
          air: s.h > 0,
          mass: s.stats.mass,
        },
        t,
      ),
      (e.roll = k.r),
      (e.pitch = k.p),
      s.wrecked > 0)
    )
      ((e.wreckSpin += t * 9), p.tilt.position.set(0, 0, 0), p.tilt.rotation.set(e.wreckSpin * 0.6, e.wreckSpin, e.wreckSpin * 0.8));
    else {
      e.wreckSpin = 0;
      const F = Math.max(0, ((e.hk || 0) - 0.35) / 0.65),
        J = F * ((s.id % 2 ? 1 : -1) * 0.055 + Math.sin(this.time * 23 + s.id) * 0.012 + Math.sin(this.time * 37.1 + s.id * 1.7) * 7e-3);
      p.tilt.rotation.set(e.pitch + F * Math.sin(this.time * 29.3 + s.id) * 6e-3, k.y, e.roll + J);
      const $ = this._cg || (this._cg = new Vector3()),
        W = this._cg2 || (this._cg2 = new Vector3());
      ($.set(0, v.cg[1], v.cg[0] * s.stats.len), W.copy($).applyEuler(p.tilt.rotation), p.tilt.position.set($.x - W.x, $.y - W.y + k.h, $.z - W.z));
      const j = p.hull;
      if (j && !s.diving) {
        const ee = (d === "skim" ? Math.max(r.y, at) : r.y) - e.y;
        let K = 0;
        for (const se of [-0.4, 0.4])
          for (const H of [-0.45, 0.45])
            (W.set(se * j.w, j.lo, H * j.len)
              .applyEuler(p.tilt.rotation)
              .add(p.tilt.position),
              (K = Math.max(K, ee + r.slope * W.z + 0.12 - W.y)));
        ((p.tilt.position.y += K), (e.lift = K));
      }
    }
    if (p.air) {
      const F = p.air,
        J = Math.abs(s.vt) / Math.max(1, s.stats.top),
        $ = s.wrecked > 0 ? 0 : Math.min(1, Math.max(0, (J - 0.3) / 0.25));
      e.airK = n || e.airK === void 0 ? $ : e.airK + ($ - e.airK) * Math.min(1, t * 2.2);
      const W = e.airK * e.airK * (3 - 2 * e.airK),
        j = p.hull,
        ee = j && !s.diving ? Math.max(0, p.tilt.position.y + j.lo - ((d === "skim" ? Math.max(r.y, at) : r.y) - e.y)) : 0;
      ((p.model.position.y = s.diving ? 0 : -(ee - 0.03) * (1 - W) - 0.35 * W),
        (p.model.rotation.x = s.wrecked > 0 ? 0 : -Math.sin(Math.PI * Math.min(1, e.airK)) * 0.13),
        (F.gear.visible = e.airK < 0.85));
      for (const K of F.spin) K.rotation.z -= t * (22 + 30 * Math.min(1, J));
    }
    ((g.visible = !s.eliminated && !(s.wrecked > 0) && !this.showcase), s.invuln > 0 && s.wrecked <= 0 && (g.visible = Math.floor(this.time * 14) % 2 === 0));
    for (const F of e.trails) F.mesh.visible = F.mesh.visible && g.visible && (e.lod || 0) < 3;
    const P = d === "skim" ? Math.max(r.y, at) + 0.05 : r.y + 0.06;
    e.gy = P;
    {
      if (!e.blob) {
        const j = document.createElement("canvas");
        j.width = j.height = 64;
        const ee = j.getContext("2d"),
          K = ee.createRadialGradient(32, 32, 2, 32, 32, 31);
        (K.addColorStop(0, "rgba(0,0,0,0.95)"),
          K.addColorStop(0.62, "rgba(0,0,0,0.9)"),
          K.addColorStop(0.84, "rgba(0,0,0,0.45)"),
          K.addColorStop(1, "rgba(0,0,0,0)"),
          (ee.fillStyle = K),
          ee.fillRect(0, 0, 64, 64),
          (e.blob = new Mesh(
            new PlaneGeometry(2, 2),
            new MeshBasicMaterial({
              map: new CanvasTexture(j),
              transparent: true,
              depthWrite: false,
              fog: false,
            }),
          )),
          (e.blob.rotation.x = -Math.PI / 2),
          (e.blob.renderOrder = 2),
          this.world.scene.add(e.blob));
      }
      const F = Math.max(0, g.position.y - P),
        J = 1 + F * 0.07;
      if (((e.blob.visible = g.visible && d !== "deep" && !s.diving), !e.glowG)) {
        const j = document.createElement("canvas");
        j.width = j.height = 64;
        const ee = j.getContext("2d"),
          K = ee.createRadialGradient(32, 32, 1, 32, 32, 31);
        (K.addColorStop(0, "rgba(255,255,255,0.9)"),
          K.addColorStop(0.35, "rgba(255,255,255,0.35)"),
          K.addColorStop(1, "rgba(255,255,255,0)"),
          (ee.fillStyle = K),
          ee.fillRect(0, 0, 64, 64),
          (e.glowG = new Mesh(
            new PlaneGeometry(2, 2),
            new MeshBasicMaterial({
              map: new CanvasTexture(j),
              transparent: true,
              depthWrite: false,
              fog: false,
              blending: AdditiveBlending,
              toneMapped: false,
            }),
          )),
          (e.glowG.rotation.x = -Math.PI / 2),
          (e.glowG.renderOrder = 3),
          this.world.scene.add(e.glowG));
      }
      {
        const j = s.wrecked > 0 || s.eliminated ? 0 : Math.min(1, s.input.throttle) * 0.5 + (s.boosting ? 0.75 : 0),
          ee = p.hull || {
            w: s.stats.w,
            len: s.stats.len,
          },
          K = p.glows[0] ? p.glows[0].mesh.material.color : null,
          se = Math.max(0, g.position.y - P);
        if (((e.glowG.visible = g.visible && d !== "deep" && !s.diving && j > 0.02 && !!K), e.glowG.visible)) {
          const H = ee.len * 1.1;
          (e.glowG.position.set(g.position.x - u * H, P + 0.06, g.position.z - f * H),
            (e.glowG.rotation.z = Math.atan2(u, f)),
            e.glowG.scale.set(ee.w * 0.8, ee.len * 1.5, 1));
          const q = Math.max(K.r, K.g, K.b, 1e-3),
            D = (j * (this.fx.cold ? 0.28 : 0.8)) / (1 + se * 0.5);
          e.glowG.material.color.setRGB((K.r / q) * D, (K.g / q) * D, (K.b / q) * D);
        }
      }
      {
        if (!e.sh) {
          e.sh = [];
          const ee = this.shMat || (this.shMat = this.world.shMat),
            K = p.lodHull || (p.model && p.model.userData.lodHull);
          {
            p.model.updateMatrixWorld(true);
            const se = new Matrix4().copy(p.model.matrixWorld).invert(),
              H = [],
              q = new Matrix4();
            if (
              (p.model.traverse((D) => {
                if (!D.isMesh || D.isPoints || !D.material || D.material.transparent || D.material.blending !== NormalBlending || D.material.isShaderMaterial)
                  return;
                const ce = K && D === K[0] ? K[2] : D.geometry,
                  he = new BufferGeometry();
                (he.setAttribute("position", ce.attributes.position.clone()), ce.index && he.setIndex(ce.index.clone()));
                const Z = he.index ? he.toNonIndexed() : he;
                (Z.applyMatrix4(q.multiplyMatrices(se, D.matrixWorld)), H.push(Z));
              }),
              H.length)
            ) {
              let D = null;
              try {
                D = mergeGeometries(H);
              } catch {
                D = null;
              }
              if (D) {
                const ce = new Mesh(D, ee);
                ((ce.matrixAutoUpdate = false),
                  (ce.frustumCulled = false),
                  (ce.renderOrder = 2),
                  (ce.castShadow = false),
                  this.world.scene.add(ce),
                  e.sh.push([ce, p.model]));
              }
            }
          }
        }
        const j = g.visible && !s.diving && !this.showcase && (e.lod || 0) < 2;
        if (((e.shOn = j), this.shMat)) {
          const ee = Math.min(1, this.world.wx.sun ?? 1);
          ((this.shMat.opacity = 0.1 + 0.3 * ee), this.world.shMatSea && (this.world.shMatSea.opacity = 0.06 + 0.16 * ee));
        }
        if (j) {
          const ee = this.world.sunDir,
            K = Math.hypot(ee.x, ee.z),
            se = Math.max(ee.y, K * 0.8, (K * Math.max(0, g.position.y - P)) / 1.3),
            H = this._shL || (this._shL = new Vector3()),
            q = this._shN || (this._shN = new Vector3());
          if ((H.set(-ee.x, -se, -ee.z).normalize(), d === "skim")) q.set(0, 1, 0);
          else {
            const z = this.race.track,
              R = z.pos(s.s + 2, s.d, this._sa || (this._sa = {})),
              A = R.x,
              X = R.y,
              ie = R.z,
              Q = z.pos(s.s - 2, s.d, this._sa),
              ne = A - Q.x,
              re = X - Q.y,
              de = ie - Q.z,
              be = z.pos(s.s, s.d + 2, this._sa),
              Ce = be.x,
              Me = be.y,
              ke = be.z,
              Ue = z.pos(s.s, s.d - 2, this._sa),
              ze = Ce - Ue.x,
              Pe = Me - Ue.y,
              Ne = ke - Ue.z;
            (q.set(re * Ne - de * Pe, de * ze - ne * Ne, ne * Pe - re * ze).normalize(), q.y < 0 && q.multiplyScalar(-1), q.y > 0.5 || q.set(0, 1, 0));
          }
          const D = q.dot(H),
            ce = q.x * g.position.x + q.y * (P + (d === "skim" ? 0.04 : 0.14)) + q.z * g.position.z,
            he = this._shP || (this._shP = new Matrix4());
          (he.set(
            1 - (H.x * q.x) / D,
            (-H.x * q.y) / D,
            (-H.x * q.z) / D,
            (H.x * ce) / D,
            (-H.y * q.x) / D,
            1 - (H.y * q.y) / D,
            (-H.y * q.z) / D,
            (H.y * ce) / D,
            (-H.z * q.x) / D,
            (-H.z * q.y) / D,
            1 - (H.z * q.z) / D,
            (H.z * ce) / D,
            0,
            0,
            0,
            1,
          ),
            g.updateMatrixWorld(true));
          const Z = d === "skim" ? 6 : 2,
            B = d === "skim" || d === "deep" ? this.world.shMatSea || this.shMat : this.shMat;
          for (const z of e.sh)
            ((z[0].visible = z[1].visible),
              (z[0].renderOrder = Z),
              (z[0].material = B),
              z[0].matrix.multiplyMatrices(he, z[1].matrixWorld),
              z[0].matrixWorld.copy(z[0].matrix));
          const G = (e.lod || 0) < 1;
          if (G && !e.sh2) {
            if (!this.shHalo) {
              const z = (A, X, ie) => {
                  const Q = A.clone();
                  return (
                    (Q.stencilFunc = EqualStencilFunc),
                    (Q.stencilRef = 0),
                    (Q.stencilZPass = InvertStencilOp),
                    (Q.stencilWriteMask = X),
                    (Q.userData.k = ie),
                    (Q.userData.base = A),
                    Q
                  );
                },
                R = this.world.shMatSea || this.shMat;
              this.shHalo = [
                [z(this.shMat, 2, 0.6), z(this.shMat, 4, 0.27)],
                [z(R, 2, 0.6), z(R, 4, 0.27)],
              ];
            }
            e.sh2 = [];
            for (const z of e.sh)
              for (let R = 0; R < 2; R++) {
                const A = new Mesh(z[0].geometry, this.shHalo[0][R]);
                ((A.matrixAutoUpdate = false), (A.frustumCulled = false), (A.castShadow = false), this.world.scene.add(A), e.sh2.push([A, z[1], R]));
              }
          }
          if (e.sh2) {
            const z = B !== this.shMat ? 1 : 0,
              R = this._shS || (this._shS = new Matrix4()),
              A = this._shQ || (this._shQ = new Matrix4()),
              X = g.position.x,
              ie = g.position.z;
            for (const Q of this.shHalo) for (const ne of Q) ne.opacity = ne.userData.base.opacity * ne.userData.k;
            for (const Q of e.sh2) {
              if (((Q[0].visible = G && Q[1].visible), !Q[0].visible)) continue;
              const ne = Q[2] ? 1.1 : 1.05;
              (R.set(ne, 0, 0, X * (1 - ne), 0, 1, 0, 0, 0, 0, ne, ie * (1 - ne), 0, 0, 0, 1),
                A.multiplyMatrices(he, R),
                (Q[0].renderOrder = Z + 0.1 + Q[2] * 0.1),
                (Q[0].material = this.shHalo[z][Q[2]]),
                Q[0].matrix.multiplyMatrices(A, Q[1].matrixWorld),
                Q[0].matrixWorld.copy(Q[0].matrix));
            }
          }
        } else {
          for (const ee of e.sh) ee[0].visible = false;
          if (e.sh2) for (const ee of e.sh2) ee[0].visible = false;
        }
      }
      (e.blob.position.set(g.position.x, P + 0.04, g.position.z), (e.blob.rotation.z = Math.atan2(u, f)));
      const $ = p.hull || {
          w: s.stats.w,
          len: s.stats.len,
        },
        W = p.air && !this.noShadow;
      (e.blob.scale.set($.w * (W ? 0.3 : 0.74) * J, $.len * (W ? 0.5 : 0.62) * J, 1),
        (e.blob.material.opacity = (e.shOn ? (W ? 0.16 : 0.3) : this.noShadow ? 0.85 : W ? 0.34 : 0.74) / (1 + F * (this.noShadow && !e.shOn ? 0.2 : 0.32))));
    }
    ((s.shieldT > 0 || e.shield) &&
      (e.shield ||
        ((e.shield = new Mesh(
          new IcosahedronGeometry(1, 2),
          new MeshBasicMaterial({
            color: new Color(0.3, 0.8, 1.6),
            transparent: true,
            opacity: 0.22,
            blending: AdditiveBlending,
            depthWrite: false,
            wireframe: false,
            toneMapped: false,
          }),
        )),
        (e.shieldW = new Mesh(
          e.shield.geometry,
          new MeshBasicMaterial({
            color: new Color(0.6, 1.4, 2.4),
            wireframe: true,
            transparent: true,
            opacity: 0.5,
            toneMapped: false,
          }),
        )),
        e.shield.add(e.shieldW),
        g.add(e.shield)),
      (e.shield.visible = s.shieldT > 0),
      e.shield.scale.set(p.vw * 0.75, Math.max(1.2, p.vw * 0.4), p.vl * 0.68),
      (e.shield.rotation.y += t * 0.8),
      (e.shield.material.opacity = 0.12 + 0.12 * Math.min(1, s.shieldT) + 0.05 * Math.sin(this.time * 20))),
      (p.shadow.position.y = P - e.y),
      p.shadow.scale.setScalar(1 / (1 + (s.h || 0) * 0.35)),
      (p.shadow.material.opacity = s.diving ? 0 : d === "deep" ? 0.4 : 0.55));
    {
      const F = (this.race.weather && this.race.weather.id) || "clear",
        J = e.pos.y < at - 0.8,
        $ =
          s.wrecked > 0 || s.eliminated || !g.visible
            ? 0
            : Math.max(this.world.wx.dark ?? (F === "dusk" ? 1 : F === "storm" ? 0.8 : F === "rain" ? 0.35 : 0), J ? 0.75 : 0);
      e.lampK = e.lampK === void 0 ? $ : e.lampK + ($ - e.lampK) * Math.min(1, t * 1.6);
      const W = e.lampK;
      if (W > 0.01 && !e.lamps) {
        if (!ti.dot) {
          const ee = (K) => {
            const se = document.createElement("canvas");
            return ((se.width = se.height = 64), K(se.getContext("2d")), new CanvasTexture(se));
          };
          ((ti.dot = ee((K) => {
            const se = K.createRadialGradient(32, 32, 0, 32, 32, 32);
            (se.addColorStop(0, "rgba(255,255,255,1)"),
              se.addColorStop(0.18, "rgba(255,255,255,0.85)"),
              se.addColorStop(0.5, "rgba(255,255,255,0.16)"),
              se.addColorStop(1, "rgba(255,255,255,0)"),
              (K.fillStyle = se),
              K.fillRect(0, 0, 64, 64));
          })),
            (ti.pool = ee((K) => {
              (K.save(), K.translate(32, 0), K.scale(1, 2.1));
              const se = K.createRadialGradient(0, 9, 0, 0, 9, 21);
              (se.addColorStop(0, "rgba(255,255,255,0.95)"),
                se.addColorStop(0.35, "rgba(255,255,255,0.5)"),
                se.addColorStop(1, "rgba(255,255,255,0)"),
                (K.fillStyle = se),
                K.fillRect(-32, 0, 64, 32),
                K.restore());
            })),
            (ti.beam = ee((K) => {
              const se = K.createLinearGradient(0, 0, 0, 64);
              (se.addColorStop(0, "rgba(255,255,255,0.75)"),
                se.addColorStop(0.25, "rgba(255,255,255,0.3)"),
                se.addColorStop(1, "rgba(255,255,255,0)"),
                (K.fillStyle = se),
                K.fillRect(0, 0, 64, 64));
            })),
            (ti.cone = new ConeGeometry(1.7, 15, 18, 1, true)),
            ti.cone.rotateX(-Math.PI / 2),
            ti.cone.translate(0, 0, 7.5),
            (ti.geo = new PlaneGeometry(1, 1)),
            ti.geo.rotateX(-Math.PI / 2),
            ti.geo.translate(0, 0, 0.5));
        }
        const j = p.hull || {
          w: s.stats.w,
          len: s.stats.len,
        };
        e.lamps = [];
        for (const ee of [-1, 1]) {
          const K = new Mesh(
            new CircleGeometry(0.2, 16),
            new MeshBasicMaterial({
              map: ti.dot,
              transparent: true,
              depthWrite: false,
              blending: AdditiveBlending,
              toneMapped: false,
              fog: false,
            }),
          );
          (K.position.set(ee * j.w * 0.2, 0.06, j.len * 0.47), (K.renderOrder = 7), p.model.add(K), e.lamps.push(K));
          const se = new Mesh(
            ti.cone,
            new ShaderMaterial({
              uniforms: {
                uCol: {
                  value: new Color(0, 0, 0),
                },
              },
              transparent: true,
              depthWrite: false,
              side: DoubleSide,
              blending: AdditiveBlending,
              toneMapped: false,
              vertexShader:
                "varying vec3 vN, vV; varying float vT; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; vT = uv.y; gl_Position = projectionMatrix * mv; }",
              fragmentShader:
                "uniform vec3 uCol; varying vec3 vN, vV; varying float vT; void main() { float a = pow(abs(dot(normalize(vN), normalize(vV))), 2.2) * vT * vT * smoothstep(1.0, 0.93, vT); gl_FragColor = vec4(uCol * a, 1.0); }",
            }),
          );
          (se.position.copy(K.position), (se.rotation.x = 0.07), (se.renderOrder = 6), p.model.add(se), (e.beams = e.beams || []).push(se));
        }
        ((e.pool = new Mesh(
          ti.geo,
          new MeshBasicMaterial({
            map: ti.pool,
            transparent: true,
            depthWrite: false,
            fog: false,
            blending: AdditiveBlending,
            toneMapped: false,
          }),
        )),
          (e.pool.renderOrder = 3),
          this.world.scene.add(e.pool));
      }
      if (
        (e.lampFl > 0
          ? ((e.lampFl -= t),
            (e.lampFT = (e.lampFT || 0) - t),
            e.lampFT <= 0 && ((e.lampFT = 0.03 + Math.random() * 0.06), (e.lampFk = Math.random() < 0.5 ? 0.08 + Math.random() * 0.25 : 1)))
          : (e.lampFk = 1),
        e.lamps)
      ) {
        const j = (0.94 + 0.06 * Math.sin(this.time * 31 + s.id * 5)) * (e.lampFk === void 0 ? 1 : e.lampFk);
        for (const H of e.lamps) ((H.visible = W > 0.01), H.material.color.setRGB(2.6 * W * j, 2.25 * W * j, 1.7 * W * j));
        {
          const H = W * (J ? 0.55 : 0.3) * j;
          for (const q of e.beams) ((q.visible = W > 0.01), q.material.uniforms.uCol.value.setRGB(H, H * 0.9, H * 0.7));
        }
        const ee = p.hull || {
            w: s.stats.w,
            len: s.stats.len,
          },
          K = d === "skim" && !J,
          se = K ? at + 0.1 : P + 0.09;
        if (((e.pool.visible = W > 0.01 && g.visible && !J && !s.diving), e.pool.visible)) {
          (e.pool.position.set(e.pos.x + e.fwd.x * ee.len * 0.45, se, e.pos.z + e.fwd.z * ee.len * 0.45),
            (e.pool.rotation.y = Math.atan2(e.fwd.x, e.fwd.z)),
            e.pool.scale.set(Math.max(4.5, ee.w * 2.2), 1, 17));
          const H = 1 / (1 + Math.max(0, g.position.y - se - 1) * 0.35);
          e.pool.material.color.setRGB(0.6 * W * H * j, 0.52 * W * H * j, 0.38 * W * H * j);
        }
      }
      for (const j of this.views)
        j.human === s &&
          j.spot &&
          ((j.spot.intensity = W * 900 * (e.lampFk === void 0 ? 1 : e.lampFk)),
          W > 0.01 &&
            (j.spot.position.set(e.pos.x + e.fwd.x * 1.5, e.pos.y + 0.5, e.pos.z + e.fwd.z * 1.5),
            j.spot.target.position.set(e.pos.x + e.fwd.x * 34, e.pos.y - 2.2, e.pos.z + e.fwd.z * 34),
            j.spot.target.updateMatrixWorld()));
    }
    const w = globalThis.__plume,
      T = w && w.boost !== void 0 ? w.boost : s.boosting,
      S = w && w.thr !== void 0 ? w.thr : s.input.throttle,
      y = Math.max(0, forwardSpeed(s)),
      _ = s.wrecked <= 0 && !s.eliminated,
      C = this.race.state !== "countdown";
    let E = _ ? Math.min(1, S) : 0;
    (!C && _ && (E = Math.max(E, Math.max(0, Math.sin(this.time * (2.1 + (s.id % 3) * 0.5) + s.id * 1.7)) ** 6 * 0.7)),
      (e.spool = e.spool === void 0 ? E : e.spool + (E - e.spool) * Math.min(1, t * (E > e.spool ? 6 : 2.6))),
      C && e.wasRacing === false && (e.flareT = 0),
      (e.wasRacing = C),
      (e.thrPrev || 0) > 0.6 && S < 0.2 && _ && !T && (e.popT = 0),
      (e.thrPrev = S),
      (e.popT = (e.popT === void 0 ? 9 : e.popT) + t));
    const I = Math.max(0, 1 - e.popT / 0.16),
      L = T === 2 ? 1 : T === 1 ? 0.6 : 0.16 + e.spool * 0.36,
      U = w && w.burn !== void 0 ? w.burn : p.burn;
    let O = T === 2 ? 1 : T === 1 ? (U ? 1 : 0.16) : U ? 1 : 0.2,
      V = T === 2 ? 0.34 : T === 1 ? (U ? 0.62 : 0.72) : 0.42,
      ae = T === 2 ? 0.05 : T === 1 ? (U ? 0.16 : 1) : U ? 0.08 : 1;
    (I > 0 && ((O += (1 - O) * I), (V += (0.5 - V) * I), (ae += (0.12 - ae) * I)),
      p.toot &&
        ((O = 0.38 + T * 0.2),
        (V = 0.95),
        (ae = 0.1),
        _ &&
          g.visible &&
          S > 0.1 &&
          Math.random() < t * 22 &&
          (this._v.copy(p.glows[0].pos), p.model.localToWorld(this._v), this.fx.puff(this._v.x, this._v.y, this._v.z, -e.fwd.x * 3, -e.fwd.z * 3))));
    const ue = e.fwd.z,
      _e = -e.fwd.x;
    {
      const F =
          e.fwdP ||
          (e.fwdP = {
            x: e.fwd.x,
            z: e.fwd.z,
          }),
        J = p.model.matrixWorld.elements,
        $ = Math.hypot(J[0], J[2]) || 1,
        W = t > 0 ? ((e.fwd.x - F.x) * J[0] + (e.fwd.z - F.z) * J[2]) / $ / t : 0;
      ((F.x = e.fwd.x),
        (F.z = e.fwd.z),
        (e.turnK = (e.turnK || 0) + (Math.max(-1, Math.min(1, W * 0.6)) - (e.turnK || 0)) * Math.min(1, t * 5)),
        n && (e.turnK = 0),
        w && w.turn !== void 0 && (e.turnK = w.turn),
        w && w.spool !== void 0 && (e.spool = w.spool));
    }
    {
      const F = s.boosting > 0;
      (F && !e.wasB && (e.flareT = 0), (e.wasB = F), (e.flareT = (e.flareT === void 0 ? 9 : e.flareT) + t));
    }
    const Ee = Math.max(0, 1 - e.flareT / 0.5);
    p.glows.forEach((F, J) => {
      const $ = 1.5 + L * 3.2;
      F.mesh.material.color.setRGB(O * $ + L * L * 1.5, V * $ + L * L * 1.5, ae * $ + L * L * 1.5);
      const W = Math.abs(F.pos.x) > 0.05 ? Math.sign(F.pos.x) : 0,
        j = 1 - 0.3 * W * e.turnK,
        ee = 0.93 + 0.07 * Math.sin(this.time * 61 + s.id * 3 + J * 2.1) + 0.05 * Math.sin(this.time * 23.7 + J),
        K = F.r * (4 + e.spool * 4.6 + (T === 2 ? 12.5 : T === 1 ? 8 : 0)) * (1 + 1.1 * Ee + 0.5 * I) * j * ee,
        se = e.pos.y < at - 0.8,
        H = (T === 2 ? 1.3 : T === 1 ? 1 : 0.8 + 0.2 * e.spool) * (1 + 0.5 * Ee);
      (F.flame.scale.set(H, H, K), (F.flame.visible = _ && g.visible && !se));
      const q = F.flame.material.uniforms;
      if (q) {
        const ce = (0.8 + L * 0.55) * ee * (1 + 0.8 * Ee),
          he = (e.turnK * K * 0.2) / H;
        (q.uCol.value.setRGB(O * 1.5, V * 1.5, ae * 1.5),
          q.uHot.value.setRGB(U || T === 2 ? 1 : 0.6, U || T === 2 ? 0.78 : 0.85, U || T === 2 ? 0.3 : 1),
          (q.uGain.value = ce * 0.6),
          (q.uTaper.value = T === 2 ? 0.8 : 1.15),
          (q.uLen.value = K),
          (q.uDia.value = T === 1 ? 1 : T === 2 ? 0.35 : 0.25 + 0.4 * e.spool),
          (q.uN.value = T ? 6 : 3 + 2 * e.spool),
          (q.uRag.value = T === 2 ? 1.25 : U ? 0.85 : 0.45),
          q.uBend.value.set(he, 0),
          (q.uBulge.value = T === 2 ? 0.5 : 0.22));
        const Z = F.core.material.uniforms;
        (Z.uCol.value.setRGB(0.3 + O * 0.7, 0.3 + V * 0.7, 0.3 + ae * 0.7),
          Z.uHot.value.setRGB(1, 1, 1),
          (Z.uGain.value = ce * 0.62),
          (Z.uTaper.value = 1.3),
          (Z.uLen.value = K * 0.58),
          (Z.uDia.value = q.uDia.value * 1.3),
          (Z.uN.value = q.uN.value * 0.58),
          (Z.uRag.value = q.uRag.value * 0.5),
          Z.uBend.value.set((he * 0.34) / 0.46, 0),
          (Z.uBulge.value = 0.15));
      }
      _ &&
        g.visible &&
        !se &&
        (T === 2 || I > 0.5 || Ee > 0.6) &&
        Math.random() < t * (T === 2 ? 26 : 60) &&
        (this._v.copy(F.pos),
        p.model.localToWorld(this._v),
        this.fx.grit(this._v.x, this._v.y, this._v.z, -e.fwd.x * 9 + e.fwd.x * y * 0.5, -e.fwd.z * 9 + e.fwd.z * y * 0.5));
      const D = e.trails[J];
      if (
        ((!_ || n) && D.reset(),
        this._v.copy(F.pos),
        p.model.localToWorld(this._v),
        D.mat.color.setRGB(O * 1.6, V * 1.6, ae * 1.6),
        D.push(this._v.x, this._v.y, this._v.z, ue, _e, F.r * 1.1, _ ? Math.min(1, y / 70) * (0.12 + L * 0.6) * (se ? 0.25 : 1) : 0),
        se && _ && g.visible && J < 3 && !n)
      ) {
        ((e.bubD = e.bubD || [0, 0, 0]), (e.bubD[J] += y * t));
        let ce = 0;
        for (; e.bubD[J] > 1 && ce++ < 8;) {
          e.bubD[J] -= 1;
          const he = e.bubD[J] + (ce - 1) * 1;
          this.fx.bubbles(this._v.x - e.fwd.x * he, this._v.y, this._v.z - e.fwd.z * he, F.r);
        }
      }
    });
    const te = d === "skim" && !s.diving && _ && y > 12 && g.visible;
    if (((!te || n) && e.wake.reset(), te && y > 25 && Math.random() < Math.min(1, y / 60) * 0.8))
      for (const F of [-1, 1]) {
        const J = -e.fwd.z * F,
          $ = e.fwd.x * F,
          W = 0.5 + Math.random();
        this.fx.spray(
          e.pos.x + J * p.vw * 0.45 - e.fwd.x * (0.5 + Math.random() * 1.5),
          at + 0.15,
          e.pos.z + $ * p.vw * 0.45 - e.fwd.z * (0.5 + Math.random() * 1.5),
          J * (3 + y * 0.05) * W + ue * 0.25,
          2.5 + y * 0.035 * W,
          $ * (3 + y * 0.05) * W + _e * 0.25,
        );
      }
    if (te && y > 45) {
      const F = Math.min(4, 1 + Math.floor(y / 50));
      for (let J = 0; J < F; J++) {
        const $ = (Math.random() - 0.5) * p.vw * 0.5,
          W = Math.min(9, 2.5 + y * 0.045 * (0.5 + Math.random()));
        this.fx.spray(
          e.pos.x - e.fwd.x * (1.2 + Math.random()) - e.fwd.z * $,
          at + 0.2,
          e.pos.z - e.fwd.z * (1.2 + Math.random()) + e.fwd.x * $,
          ue * 0.55 + (Math.random() - 0.5) * 2.5,
          W,
          _e * 0.55 + (Math.random() - 0.5) * 2.5,
        );
      }
    }
    e.wake.push(e.pos.x + e.fwd.x * 0.6, at + 0.07, e.pos.z + e.fwd.z * 0.6, ue, _e, Math.max(1.3, p.vw * 0.36), te ? Math.min(0.6, y / 80) : 0, 2.2);
  }
  emitFx(e, t) {
    const n = e.rc;
    if (n.eliminated) return;
    const s = forwardSpeed(n),
      a = n.zone,
      r = e.mesh.userData,
      o = this._v;
    for (const l of n.fev) {
      if (l.type === "wreck") {
        if (
          (this.crash.wreck(
            r.model,
            n.id,
            e.fwd.x * Math.max(6, (n.vt0 || 0) * (n.blown ? 0.8 : 0.3)),
            e.fwd.z * Math.max(6, (n.vt0 || 0) * (n.blown ? 0.8 : 0.3)),
            a,
            e.gy,
          ),
          (this.siteT = a === "deep" ? 0 : 5),
          n.human >= 0)
        ) {
          const c = this.views.find((h) => h.human === n);
          c && ((c.crashT = 2), (c.crashSite = null), (c.crashA = Math.atan2(-e.fwd.x, -e.fwd.z) + 0.9), (c.crashPos = e.pos.clone()));
        }
        (this.fx.explode(e.pos.x, e.pos.y, e.pos.z, a === "deep", e.fwd.x * n.vt * 0.4, e.fwd.z * n.vt * 0.4, e.gy),
          this.boom.position.set(e.pos.x, e.pos.y + 1.5, e.pos.z),
          (this.boom.intensity = a === "deep" ? 220 : 420),
          a === "skim" && this.fx.seaSite(e.pos.x, at, e.pos.z),
          this.boom.color.set(a === "deep" ? 10479871 : 16752704));
      }
      if (
        ((l.type === "hit" || l.type === "bump" || l.type === "ram" || l.type === "buoy" || l.type === "blocked" || l.type === "rock" || l.type === "kelp") &&
          (e.lampFl = Math.max(e.lampFl || 0, l.type === "hit" ? Math.min(0.9, 0.3 + (l.power || 0) * 0.02) : 0.35)),
        l.type === "hit" && l.power > 22 && n.wrecked <= 0 && !r.toot && this.crash.shed(r.model, -1, e.fwd.x * n.vt * 0.7, e.fwd.z * n.vt * 0.7, a, e.gy),
        l.type === "hit" &&
          (l.solid || l.creature) &&
          this.fx.impact(e.pos.x + e.fwd.x * 2.4, e.pos.y + 0.3, e.pos.z + e.fwd.z * 2.4, l.power || 20, a, e.fwd.x * n.vt, e.fwd.z * n.vt),
        l.type === "hit")
      ) {
        const c = n.scrapeSide || 0;
        this.fx.sparks(e.pos.x + e.fwd.z * c * r.vw * 0.5, e.pos.y, e.pos.z - e.fwd.x * c * r.vw * 0.5, Math.min(26, 8 + l.power * 0.6), a === "deep");
      }
      if ((l.type === "jump" && this.fx.kick(e.pos.x, e.pos.y - 1.1, e.pos.z, a), l.type === "buoy")) {
        const c = this.world.breakBuoy(l.i);
        if (c) {
          const h = Math.min(30, l.power * 0.3);
          this.fx.sparks(c.x, at + 1, c.z, 22, false);
          for (let u = 0; u < 14; u++) {
            const f = Math.random() * 6.28,
              d = 2 + Math.random() * 6;
            this.fx.spray(
              c.x,
              at + 0.3,
              c.z,
              e.fwd.x * h * Math.random() + Math.cos(f) * d,
              5 + Math.random() * 9,
              e.fwd.z * h * Math.random() + Math.sin(f) * d,
            );
          }
          this.fx.ringAt(c.x, at + 0.1, c.z, 6, 0.9, 0.95, 1, 0.9);
        }
      }
      if (l.type === "splash" || l.type === "plunge" || l.type === "breach") {
        const c = Math.min(26, 8 + Math.round(l.power / 6)),
          h = l.type === "plunge" ? 1.35 : l.type === "breach" ? 1.15 : 1,
          u = Math.min(40, l.power * 0.35);
        for (let f = 0; f < c; f++) {
          const d = Math.random() * 6.28,
            m = Math.random() * r.vw * 0.8,
            b = 3 + Math.random() * 7 * h;
          this.fx.spray(
            e.pos.x + Math.cos(d) * m + e.fwd.x * 1.5,
            at + 0.2,
            e.pos.z + Math.sin(d) * m + e.fwd.z * 1.5,
            e.fwd.x * u * (0.3 + Math.random() * 0.5) + Math.cos(d) * b,
            (4 + Math.random() * 9) * h,
            e.fwd.z * u * (0.3 + Math.random() * 0.5) + Math.sin(d) * b,
          );
        }
        this.fx.ringAt(e.pos.x, at + 0.1, e.pos.z, 9 * h, 0.9, 0.95, 1, 1.1);
      }
      if (
        (l.type === "land" && (this.fx.kick(e.pos.x, e.pos.y - 1.1, e.pos.z, a), this.fx.kick(e.pos.x, e.pos.y - 1.1, e.pos.z, a)),
        l.type === "ability" &&
          (l.kind === "pulse"
            ? (this.fx.ringAt(e.pos.x, e.pos.y - 0.6, e.pos.z, 16, 0.4, 0.5, 0.9, 1.6), this.fx.kick(e.pos.x, e.pos.y - 1, e.pos.z, a))
            : l.kind === "repair" && this.fx.flash(e.pos.x, e.pos.y, e.pos.z, 0.4, 1, 0.5, 24)),
        l.type === "bolt")
      ) {
        this.fx.flash(e.pos.x + e.fwd.x * 3, e.pos.y, e.pos.z + e.fwd.z * 3, 0.5, 0.75, 1, 22);
        const c = l.target >= 0 && this.cars[l.target];
        c && (this.fx.flash(c.pos.x, c.pos.y, c.pos.z, 0.55, 0.8, 1, 30), this.fx.sparks(c.pos.x, c.pos.y, c.pos.z, 22, a === "deep"));
      }
      if (
        (n.corrT > 0 && Math.random() < 0.5 && this.fx.puff(e.pos.x - e.fwd.x * 3, e.pos.y - 0.3, e.pos.z - e.fwd.z * 3, 0.45, 0.8, 0.25),
        l.type === "blocked" && this.fx.flash(e.pos.x, e.pos.y, e.pos.z, 0.5, 0.85, 1, 10),
        l.type === "sig" && this.fx.flash(e.pos.x - e.fwd.x * 2, e.pos.y, e.pos.z - e.fwd.z * 2, 1, 0.75, 0.3, 14),
        l.type === "vault" && this.fx.flash(e.pos.x, e.pos.y, e.pos.z, 0.5, 1, 0.5, 16),
        l.type === "kill")
      ) {
        const c = this.wild.where(l.cid) || e.pos;
        this.fx.scatter(c.x, c.y, c.z, a === "deep");
      }
      (l.type === "ram" && this.fx.sparks(e.pos.x, e.pos.y, e.pos.z, 10),
        l.type === "near" && this.fx.flash(e.pos.x, e.pos.y, e.pos.z, 0.4, 0.9, 1, 14),
        l.type === "overtake" && this.fx.flash(e.pos.x, e.pos.y + 0.6, e.pos.z, 1, 0.85, 0.3, 18),
        l.type === "lap" && n.human >= 0 && n.lap > 0 && this.fx.flash(e.pos.x, e.pos.y + 0.6, e.pos.z, 0.5, 1, 0.6, 26),
        l.type === "finish" && this.fx.confetti(e.pos.x + e.fwd.x * 6, e.pos.y + 3, e.pos.z + e.fwd.z * 6));
    }
    if (!(n.wrecked > 0)) {
      if (s > 8 && (a === "deep" || n.boosting === 2) && Math.random() < 0.6) {
        const l = r.glows[(Math.random() * r.glows.length) | 0];
        (o.copy(l.pos), r.model.localToWorld(o), this.fx.exhaust(o, e.fwd.x * s * 0.6, 0, e.fwd.z * s * 0.6, n.boosting, a === "deep"));
      }
      if (s > 30) {
        const l = a === "land" ? (Math.random() < Math.min(0.95, s / 70) ? 2 : 0) : Math.random() < (a === "skim" ? 0.25 : 0.3) ? 1 : 0;
        this.fx.cold = !!(this.race && this.race.track && this.race.track.biome === "ice");
        for (let c = 0; c < l; c++) this.fx.dust(e.pos.x - e.fwd.x * (2.5 + c * 1.5), e.pos.y - 1.2, e.pos.z - e.fwd.z * (2.5 + c * 1.5), a);
      }
      {
        let l = 1e9;
        for (const u of this.views) {
          const f = u.cam.position,
            d = f.x - e.pos.x,
            m = f.z - e.pos.z,
            b = d * d + m * m;
          b < l && (l = b);
        }
        l = Math.sqrt(l);
        const c = l > 110 ? 3 : l > 55 ? 2 : l > 40 ? 1 : 0,
          h = (l > 28 || (this.views.length > 1 && l > 12)) && !(n.human >= 0);
        if (c !== e.lod || h !== e.lodFar) {
          if (((e.lodFar = h), !e.lodM)) {
            e.lodM = [];
            const f = new Sphere();
            r.model.traverse((d) => {
              d.isMesh &&
                (d.geometry.boundingSphere || d.geometry.computeBoundingSphere(),
                d.getWorldScale(f.center),
                e.lodM.push([d, d.castShadow, d.geometry.boundingSphere.radius * Math.max(f.center.x, f.center.y, f.center.z) < 0.22]));
            });
          }
          for (const [f, d, m] of e.lodM)
            ((f.castShadow = d && c < 2),
              c >= 1 ? f.layers.disable(1) : f.layers.enable(1),
              m && c >= 1 && !(n.human >= 0) ? f.layers.disable(0) : f.layers.enable(0));
          const u = r.lodHull || (r.model && r.model.userData.lodHull);
          (u && (u[0].geometry = h ? u[2] : u[1]), (e.lod = c));
        }
      }
      {
        const l = n.wrecked > 0 ? 0 : 1 - n.hull / n.stats.hull,
          c = Math.max(0, Math.min(1, (l - 0.04) / 0.66));
        ((e.hk = l),
          r.dmg && (r.dmg.value.y = 0.55 + 0.45 * Math.abs(Math.sin(this.time * 9 + n.id * 2.3) * Math.sin(this.time * 3.7 + n.id))),
          (e.dmgK = (e.dmgK || 0) + (c - (e.dmgK || 0)) * Math.min(1, t * (c > (e.dmgK || 0) ? 3 : 1.2))),
          r.dmg && (r.dmg.value.x = e.dmgK));
        const h = l > 0.7 ? 3 : l > 0.45 ? 2 : l > 0.2 ? 1 : 0;
        if (
          (l > 0.55 && Math.random() < t * (l - 0.45) * 1.6 && (e.lampFl = Math.max(e.lampFl || 0, 0.25 + Math.random() * 0.3)),
          h && n.wrecked <= 0 && !n.eliminated && e.mesh.visible && Math.random() < t * (10 + h * 9))
        ) {
          const u = r.glows[(Math.random() * r.glows.length) | 0];
          u &&
            (o.copy(u.pos),
            (o.z *= 0.35),
            (o.y += 0.25),
            r.model.localToWorld(o),
            this.fx.hurt(o.x, o.y, o.z, e.fwd.x * s, e.fwd.z * s, h, a === "deep"),
            h >= 2 && Math.random() < 0.12 && a !== "deep" && this.fx.grit(o.x, o.y, o.z, -e.fwd.x * s * 0.3, -e.fwd.z * s * 0.3));
        }
      }
      if (
        (n.limp &&
          n.wrecked <= 0 &&
          !n.eliminated &&
          e.mesh.visible &&
          Math.random() < t * 30 &&
          this.fx.limp(e.pos.x - e.fwd.x * r.vl * 0.3, e.pos.y + 0.2, e.pos.z - e.fwd.z * r.vl * 0.3, a === "deep"),
        n.scrape > 0.2 && s > 6)
      ) {
        const l = n.scrapeSide || 0,
          c = e.fwd.z * l * r.vw * 0.5,
          h = -e.fwd.x * l * r.vw * 0.5,
          u = Math.min(5, 1 + Math.floor(n.scrape * s * 0.05));
        this.fx.grind(
          e.pos.x + c + e.fwd.x * (Math.random() - 0.3) * r.vl * 0.4,
          e.pos.y - 0.4,
          e.pos.z + h + e.fwd.z * (Math.random() - 0.3) * r.vl * 0.4,
          -e.fwd.x * s * 0.45 - c * 3,
          -e.fwd.z * s * 0.45 - h * 3,
          u,
          a === "deep",
        );
      }
    }
  }
  setOutro() {
    this.outroT = 0;
  }
  updateCam(e, t, n) {
    const s = e.cam;
    let a;
    if (e.human) {
      if (((a = this.cars[e.human.id]), e.human.eliminated && this.views.length > 1 && ((e.specT = (e.specT || 0) + t), e.specT > 2.5))) {
        const _ = this.views[1 - e.idx].human,
          C = _ && !_.eliminated ? _ : this.race.order.find((E) => !E.eliminated);
        C && ((a = this.cars[C.id]), (e.spec = C));
      }
    } else {
      const _ = this.race.order;
      a = this.cars[(_[Math.min(2, _.length - 1)] || _[0]).id];
    }
    const r = a.rc,
      o = Math.max(0, forwardSpeed(r)),
      l = this.race.track,
      c = l.pos(r.s, r.d, {}),
      h = l.pos(r.s + 16 + o * 0.4, r.d * 0.4, {}),
      u = h.x - c.x,
      f = h.z - c.z,
      d = Math.hypot(u, f) || 1,
      m = this._v.set(a.fwd.x * 0.42 + c.tx * 0.28 + (u / d) * 0.3, 0, a.fwd.z * 0.42 + c.tz * 0.28 + (f / d) * 0.3).normalize();
    !e.dir || n ? (e.dir = m.clone()) : e.dir.lerp(m, 1 - Math.exp(-t * 6)).normalize();
    const b = e.dir,
      g = r.boosting === 2 ? 1 : r.boosting === 1 ? 0.5 : r.padT > 0 ? 0.6 : 0;
    e.boostS = (e.boostS || 0) + (g - (e.boostS || 0)) * (1 - Math.exp(-t * (g > (e.boostS || 0) ? 14 : 4)));
    const p = e.boostS;
    e.lag = (e.lag || 0) + (p * 2 - (e.lag || 0)) * (1 - Math.exp(-t * (p * 2 > (e.lag || 0) ? 6 : 1.6)));
    let x = Math.min(11.5, Math.max(a.mesh.userData.toot ? 3.2 : 4.2, (a.mesh.userData.camW || a.mesh.userData.vw) * 2.3)) + e.lag,
      v = 1.05 + x * 0.185;
    r.diving && (v -= 0.4);
    let M = a.pos.x - b.x * x,
      k = a.pos.z - b.z * x,
      P = a.pos.y + v - c.slope * x * 0.6;
    if (!e.human) {
      e.orbit += t * 0.12;
      const _ = Math.sin(e.orbit) * 0.9,
        C = Math.cos(_),
        E = Math.sin(_),
        I = b.x * C - b.z * E,
        L = b.x * E + b.z * C;
      ((x = 13), (M = a.pos.x - I * x), (k = a.pos.z - L * x), (P = a.pos.y + 4.5));
    }
    let w = 0;
    if (this.outroT != null && e.human) {
      const _ = this.outroT,
        C = Math.min(1, Math.max(0, (_ - 0.5) / 3.4));
      w = C * C * (3 - 2 * C);
      const E = l.width(r.s) / 2 - 2,
        I = r.d > 0 ? -1 : 1,
        L = -x + (x + 9 + Math.max(0, _ - 3.9) * 0.7) * w,
        U = l.pos(r.s + L, Math.max(-E, Math.min(E, r.d + I * (1 + 4.2 * Math.sin(Math.PI * Math.min(1, w * 0.72))))), {});
      ((M += (U.x - M) * w), (k += (U.z - k) * w), (P += (a.pos.y + 1.25 + 0.5 * w - P) * w));
    }
    if (!e.camPos || n) e.camPos = new Vector3(M, P, k);
    else if (e.human) ((e.camPos.x = M), (e.camPos.z = k), (e.camPos.y += (P - e.camPos.y) * (1 - Math.exp(-t * 10))));
    else {
      const _ = 1 - Math.exp(-t * 7.5);
      ((e.camPos.x += (M - e.camPos.x) * _), (e.camPos.z += (k - e.camPos.z) * _), (e.camPos.y += (P - e.camPos.y) * (1 - Math.exp(-t * 9))));
    }
    if (
      (e.jolt > 0.01 ? (e.jolt *= Math.exp(-t * 5.5)) : (e.jolt = 0),
      (e.shake +=
        (((r.boosting === 2 ? 0.07 : 0) + r.scrape * 0.12 + (o > 95 ? 0.02 : 0)) * (this.opts.shake === false ? 0 : 1) - e.shake) * Math.min(1, t * 10)),
      e.crashT > 0 && e.human)
    ) {
      e.crashT -= e.realDt || t;
      const _ = this.crash.centre(r.id, this._v);
      if (
        (_ &&
          (e.crashSite || (e.crashSite = e.crashPos.clone()), _.multiplyScalar(0.3).addScaledVector(e.crashSite, 0.7), e.crashPos.lerp(_, Math.min(1, t * 4))),
        r.wrecked > 0.25 && e.crashT > 0)
      ) {
        e.crashA += (e.realDt || t) * 0.55;
        const C = 19 - Math.min(4, (2 - e.crashT) * 2.5);
        (e.camPos.set(
          e.crashPos.x + Math.sin(e.crashA) * C,
          Math.max(e.crashPos.y, a.gy == null ? e.crashPos.y : a.gy) + 3.4 + (2 - e.crashT) * 0.8,
          e.crashPos.z + Math.cos(e.crashA) * C,
        ),
          s.position.copy(e.camPos),
          e.look.copy(e.crashPos),
          (e.look.y += 2.2),
          s.lookAt(e.look),
          (s.fov += (48 - s.fov) * Math.min(1, t * 6)),
          (e.msgT -= t),
          (e.blur = 0),
          s.updateProjectionMatrix());
        return;
      }
      e.crashT = 0;
    }
    if ((s.position.copy(e.camPos), e.jolt > 0.01 && this.opts.shake !== false)) {
      const _ = 1.1 * e.jolt;
      ((s.position.x += (Math.random() - 0.5) * _),
        (s.position.y += (Math.random() - 0.5) * _ * 0.7 + 0.5 * e.jolt),
        (s.position.z += (Math.random() - 0.5) * _));
    }
    e.shake > 2e-3 &&
      ((s.position.x += (Math.random() - 0.5) * e.shake), (s.position.y += (Math.random() - 0.5) * e.shake), (s.position.z += (Math.random() - 0.5) * e.shake));
    const T = s.aspect > 2.6 && e.human;
    (e.look.set(a.pos.x + b.x * 12, a.pos.y + (T ? -0.5 : 0.9) + c.slope * 12, a.pos.z + b.z * 12),
      w > 0 && ((e.look.x += (a.pos.x - e.look.x) * w), (e.look.y += (a.pos.y + 0.7 - e.look.y) * w), (e.look.z += (a.pos.z - e.look.z) * w)),
      s.lookAt(e.look),
      (e.roll = (e.roll || 0) + ((e.human && this.opts.shake !== false ? a.roll * 0.38 : 0) - (e.roll || 0)) * (1 - Math.exp(-t * 5))),
      Math.abs(e.roll) > 5e-4 && s.rotateZ(-e.roll));
    const S = (64 + Math.min(1, o / 125) * 15 + p * 9 - (e.jolt || 0) * 7) * (T ? 0.8 : 1);
    {
      const _ = r.boosting > 0 && r.wrecked <= 0;
      if (_ && !e.wasBoost && ((e.kickT = 0), e.hud))
        for (const I of [e.hud.num, e.hud.surge && e.hud.surge.parentElement]) I && (I.classList.remove("pop"), I.offsetWidth, I.classList.add("pop"));
      ((e.wasBoost = _), (e.kickT = e.kickT === void 0 ? 9 : e.kickT + t));
      const C = e.kickT,
        E = this.views.length > 1 ? 0.5 : 1;
      ((e.kick = (C < 0.08 ? C / 0.08 : Math.max(0, 1 - (C - 0.08) / 0.35) ** 2) * E),
        (e.kickFov = (C < 0.08 ? C / 0.08 : Math.max(0, 1 - (C - 0.08) / 0.6) ** 2) * E),
        (e.kickLines = Math.max(0, 1 - C / 0.6) * E));
    }
    if (
      ((e.fovBase = (e.fovBase || s.fov) + (S - (e.fovBase || s.fov)) * Math.min(1, t * 5)),
      (s.fov = e.fovBase + (this.opts.calm ? 0 : 11 * e.kickFov)),
      e.kick > 0.01 && this.opts.shake !== false)
    ) {
      const _ = 0.16 * e.kick;
      ((s.position.x += (Math.random() - 0.5) * _), (s.position.y += (Math.random() - 0.5) * _));
    }
    e.msgT -= t;
    const y = e.human ? Math.max(0, (o - 55) / 75) * 0.55 + p * 0.55 : 0;
    if (((e.blur = (e.blur || 0) + (y - (e.blur || 0)) * Math.min(1, t * 4)), o > 70 && e.human)) {
      s.updateMatrixWorld();
      const _ = s.matrixWorld.elements,
        C = p > 0 ? 3 : 1;
      for (let E = 0; E < C; E++)
        this.fx.speedline(
          s.position,
          {
            x: -_[8],
            y: -_[9],
            z: -_[10],
          },
          {
            x: _[0],
            y: _[1],
            z: _[2],
          },
          {
            x: _[4],
            y: _[5],
            z: _[6],
          },
          s.position.y < at,
        );
    }
    s.position.y < at - 0.3 && this.fx.ambientBubbles(s.position);
  }
  setShowcase(showcaseId) {
    if (
      showcaseId !== this.showcaseId &&
      (this.showcase && (this.world.scene.remove(this.showcase), (this.showcase = null)), (this.showcaseId = showcaseId), showcaseId)
    ) {
      ((this.showcase = buildVehicle(showcaseId)), (this.showcase.userData.shadow.visible = false));
      for (const t of this.showcase.userData.glows) t.flame.scale.set(1, 1, t.r * 2.5);
      this.world.scene.add(this.showcase);
    }
  }
  update(e, t = false, n = e) {
    ((this.time += e), (uTime.value = this.time), this.outroT != null && (this.outroT += e));
    for (const s of this.views) s.realDt = n;
    for (const s of this.cars) (this.placeCar(s, e, t), !t && !this.opts.nofx && this.emitFx(s, e));
    if (this.ghost) {
      const s = this.race.humans[0],
        a = this.race.ghost.trace,
        r = this.race.track,
        o = a.length / 3,
        l = s && s.lap >= 0 && !s.finished ? (this.race.time - s.lapStart) * 20 : -1,
        c = Math.floor(l);
      if (((this.ghost.visible = l >= 0 && c < o - 1 && !this.showcase), this.ghost.visible)) {
        const h = l - c,
          u = a[c * 3] + (((a[c * 3 + 3] - a[c * 3] + r.length * 1.5) % r.length) - r.length * 0.5) * h,
          f = a[c * 3 + 1] + (a[c * 3 + 4] - a[c * 3 + 1]) * h,
          d = a[c * 3 + 2] + (a[c * 3 + 5] - a[c * 3 + 2]) * h,
          m = r.pos(u, f, {}),
          b = Math.cos(d),
          g = Math.sin(d),
          p = m.tx * b + m.tz * g,
          x = m.tz * b - m.tx * g,
          v = r.zone(u);
        (this.ghost.position.set(m.x, (v === "skim" ? Math.max(m.y, at + 0.15) : m.y) + (v === "deep" ? 1.7 : 1.25), m.z),
          (this.ghost.rotation.y = Math.atan2(p, x)));
      }
    }
    for (const s of this.views) this.updateCam(s, e, t);
    if ((this.fx.update(e), this.crash.update(e), this.race.track.vents))
      for (const s of this.race.track.vents)
        for (const a of this.race.humans) {
          let r = s.s - a.s;
          if ((r < -s.len && (r += this.race.track.length), r < 160 && r > -s.len && Math.random() < e * 26)) {
            const o = this.race.track.pos(s.s + Math.random() * s.len, s.d + (Math.random() * 2 - 1) * s.half, {});
            this.fx.add.emit(
              o.x,
              o.y + 0.2,
              o.z,
              Math.random() - 0.5,
              2 + Math.random() * 4,
              Math.random() - 0.5,
              0.8 + Math.random() * 0.8,
              0.07 + Math.random() * 0.06,
              1,
              0.5,
              0.12,
              0,
              -1.5,
            );
          }
        }
    (this.wild.update(e, this.time, this.race.track),
      this.danger && this.danger.update(e, this.time),
      this.wxfx.update(e) && (this.thunder = true),
      this.danger && this.danger.flash > 0 && (this.world.wx.flash = Math.max(this.world.wx.flash, this.danger.flash)),
      this.danger && (this.world.wx.shade = this.danger.shade || 0),
      (this.siteT = Math.max(0, (this.siteT || 0) - e)),
      (this.boom.intensity = Math.max(
        this.boom.intensity * Math.exp(-e * 7),
        this.siteT > 0 ? (40 + 25 * Math.sin(this.time * 31) * Math.sin(this.time * 17)) * Math.min(1, this.siteT / 2) : 0,
      )));
    {
      const s = this.world.water.material.uniforms.uRip.value,
        a = this.world.water.material.uniforms.uRipDir.value;
      let r = 0;
      for (const o of this.cars) {
        if (r >= s.length) break;
        const l = o.rc;
        if (l.zone !== "skim" || l.diving || l.eliminated || !o.mesh.visible) continue;
        const c = Math.max(0, forwardSpeed(l));
        (a[r].set(o.fwd.x, o.fwd.z), s[r++].set(o.pos.x - o.fwd.x * 2, o.pos.z - o.fwd.z * 2, Math.min(1, 0.25 + c / 70) * (l.h > 0.3 ? 0.2 : 1), c));
      }
      for (; r < s.length; r++) s[r].z = 0;
    }
    if (this.showcase) {
      const s = this.views[0].cam;
      s.updateMatrixWorld();
      const a = s.matrixWorld.elements,
        r = this.showcase.userData,
        o = Math.tan((s.fov * Math.PI) / 360),
        l = s.aspect,
        c = (Math.max(r.vl, r.vw) * 2.35) / (o * l),
        h = 0.52 * c * o * l,
        u = 0.42 * c * o;
      (this.showcase.position.set(
        s.position.x - a[8] * c + a[0] * h + a[4] * u,
        s.position.y - a[9] * c + a[1] * h + a[5] * u,
        s.position.z - a[10] * c + a[2] * h + a[6] * u,
      ),
        (this.showcase.rotation.y = this.time * 0.6),
        this.showcase.userData.tilt.rotation.set(0.12, 0, 0.1));
    }
    this.opts.attract || this.updateHud(e);
  }
  rects(e, t) {
    const n = this.views.length,
      s = this.opts.split || "h";
    return n === 1
      ? [[0, 0, e, t]]
      : s === "v"
        ? [
            [0, 0, Math.floor(e / 2) - 1, t],
            [Math.ceil(e / 2) + 1, 0, Math.floor(e / 2) - 1, t],
          ]
        : [
            [0, Math.ceil(t / 2) + 1, e, Math.floor(t / 2) - 1],
            [0, 0, e, Math.floor(t / 2) - 1],
          ];
  }
  drawViews(e, t, n) {
    const s = this.r,
      a = this.rects(t, n);
    (this.views.forEach((r, o) => {
      const [l, c, h, u] = a[o];
      ((r.cam.aspect = h / u),
        r.cam.updateProjectionMatrix(),
        (this.world.frontK = r.human && this.race.dangers ? ed(this.race, r.human.s) : 0),
        (r.under = this.world.prepare(r.cam, this.time, Math.max(0.6, Math.min(1.15, u / 1e3)))),
        this.wxfx.prepare(
          r.cam,
          r.under,
          r.human ? this._v.set(this.cars[r.human.id].fwd.x, 0, this.cars[r.human.id].fwd.z).multiplyScalar(Math.max(0, r.human.vt)) : null,
        ),
        this.world.focus(r.look.x, r.look.y, r.look.z),
        this.fx.setScale(u));
      {
        const d = this.world.water.material.uniforms;
        let m = 0;
        if (!r.under && this.post.q.bloom && this.views.length === 1) {
          this.mirRT ||
            ((this.mirRT = new WebGLRenderTarget(640, 360, {
              type: HalfFloatType,
            })),
            (this.mirCam = new PerspectiveCamera()),
            this.mirCam.layers.set(1),
            this.world.sun.layers.enable(1),
            this.world.hemi.layers.enable(1));
          const b = this.mirCam,
            g = r.cam,
            p = this._mirD || (this._mirD = new Vector3()),
            x = this._mirT || (this._mirT = new Vector3());
          (g.getWorldDirection(p),
            (b.fov = g.fov),
            (b.aspect = g.aspect),
            (b.near = g.near),
            (b.far = 700),
            b.updateProjectionMatrix(),
            x.copy(g.position).add(p),
            (x.y = 2 * at - x.y),
            b.position.set(g.position.x, 2 * at - g.position.y, g.position.z),
            b.up.set(0, -1, 0),
            b.lookAt(x),
            b.updateMatrixWorld());
          const v = s.getRenderTarget(),
            M = this._mirC || (this._mirC = new Color()),
            k = s.getClearAlpha(),
            P = s.shadowMap.autoUpdate;
          (s.getClearColor(M),
            (s.shadowMap.autoUpdate = false),
            s.setRenderTarget(this.mirRT),
            s.setClearColor(0, 0),
            s.clear(),
            s.render(this.world.scene, b),
            s.setRenderTarget(v),
            s.setClearColor(M, k),
            (s.shadowMap.autoUpdate = P),
            (d.uMir.value = this.mirRT.texture),
            d.uMirVP.value.multiplyMatrices(b.projectionMatrix, b.matrixWorldInverse),
            (m = 0.85));
        }
        d.uMirK.value = m;
      }
      (e(l, c, h, u), s.render(this.world.scene, r.cam));
      const f = this.post.grade.uniforms;
      (f.uRect.value[o].set(l / t, c / n, h / t, u / n), (f.uUnder.value[o] = r.under ? 1 : 0));
      {
        const d = !!(this.race && this.race.track && this.race.track.biome === "ice"),
          m = r.human ? r.human.zone : "land",
          b = r.under ? (d ? jo.iceU : jo.reef) : d ? jo.ice : m === "land" ? jo.land : jo.sea;
        (r.gr || (r.gr = new Vector4(b[0], b[1], b[2], b[3])),
          (r.gr.x += (b[0] - r.gr.x) * 0.08),
          (r.gr.y += (b[1] - r.gr.y) * 0.08),
          (r.gr.z += (b[2] - r.gr.z) * 0.08),
          (r.gr.w += (b[3] - r.gr.w) * 0.08),
          f.uGr.value[o].copy(r.gr));
      }
      ((f.uSpeed.value[o] = this.opts.calm ? 0 : r.blur || 0), f.uKick.value[o].set(this.opts.calm ? 0 : r.kick || 0, this.opts.calm ? 0 : r.kickLines || 0));
      {
        const d = this.world.sunDir,
          m = this._sunP || (this._sunP = new Vector3()),
          b = this._camF || (this._camF = new Vector3());
        r.cam.getWorldDirection(b);
        const g = b.dot(d);
        m.copy(r.cam.position).addScaledVector(d, 5e3).project(r.cam);
        const p = g > 0.05 && this.post.q.bloom ? Math.min(1, (g - 0.05) * 2.2) * 0.36 * (this.world.wx.sun ?? 1) : 0;
        f.uSunUV.value[o].set(m.x * 0.5 + 0.5, m.y * 0.5 + 0.5, p);
      }
      if (r.hud) {
        const d = r.hud.el.style;
        ((d.left = (l / t) * 100 + "%"), (d.top = ((n - c - u) / n) * 100 + "%"), (d.width = (h / t) * 100 + "%"), (d.height = (u / n) * 100 + "%"));
      }
    }),
      this.views.length === 1 && this.post.grade.uniforms.uRect.value[1].set(0, 0, 0, 0));
  }
  syncEnv() {
    const e = this.world.scene,
      t = e.environment,
      n = e.environmentIntensity;
    (t === this._env && n === this._envK && e.children.length === this._envN) ||
      ((this._env = t),
      (this._envK = n),
      (this._envN = e.children.length),
      e.traverse((s) => {
        if (s.isMesh)
          for (const a of Array.isArray(s.material) ? s.material : [s.material]) {
            if (!a || !a.isMeshStandardMaterial) continue;
            const r = a.userData.envF ?? (a.envMap ? null : a.envMapIntensity);
            if (!(r == null || r === 1)) {
              if (((a.userData.envF = r), a.envMap !== t)) {
                const o = !!a.envMap;
                ((a.envMap = t), o || (a.needsUpdate = true));
              }
              a.envMapIntensity = r * n;
            }
          }
      }));
  }
  render() {
    (this.syncEnv(), (this.post.grade.uniforms.uTime.value = this.time), this.post.render());
  }
  resize() {
    this.post.setSize();
  }
  dispose() {
    (this.post.dispose(), this.world.dispose(), this.opts.attract || (this.hudRoot.innerHTML = ""));
  }
}
