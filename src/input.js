import { noInput } from "./sim/physics.js";

export const Dt = {
  on: false,
  shown: false,
  steer: 0,
  brake: 0,
  surge: false,
  overburn: false,
  drift: false,
  ram: false,
  ramL: false,
  ramR: false,
  jump: false,
  ability: false,
  pause: false,
};
let Mi = null;
let Fr = null;
let Hh = null;
export const ju = () =>
  typeof window < "u" && (new URLSearchParams(location.search).has("touch") || (window.matchMedia && matchMedia("(pointer: coarse)").matches));
const yp = [
  ["surge", "Surge"],
  ["drift", "Drift"],
  ["jump", "Jump"],
  ["brake", "Brake"],
  ["overburn", "Burn"],
  ["ability", "Ability"],
  ["ram", "Ram"],
  ["pause", "II"],
];
function kd() {
  if (Mi) return;
  (document.body.classList.add("touch"),
    (Dt.on = true),
    (Mi = document.createElement("div")),
    (Mi.id = "touch"),
    (Mi.innerHTML =
      '<div class="t-steer"><div class="t-ring"><span>\u2039 steer \u203A</span><div class="t-knob"></div></div></div>' +
      yp.map(([l, c]) => `<div class="t-b t-${l}" data-k="${l}">${c}</div>`).join("")),
    document.body.appendChild(Mi),
    (Fr = document.createElement("div")),
    (Fr.id = "t-back"),
    (Fr.textContent = "\u2039 Back"),
    document.body.appendChild(Fr),
    Fr.addEventListener("click", (l) => {
      (l.stopPropagation(), Hh && Hh());
    }));
  const i = document.createElement("div");
  ((i.id = "t-rotate"), (i.innerHTML = "<div>Turn the phone sideways</div>"), document.body.appendChild(i));
  for (const l of Mi.querySelectorAll(".t-b")) {
    const c = l.dataset.k,
      h = (u) => {
        ((Dt[c] = c === "brake" ? (u ? 1 : 0) : u), l.classList.toggle("dn", !!u));
      };
    l.addEventListener("pointerdown", (u) => {
      u.preventDefault();
      try {
        l.setPointerCapture(u.pointerId);
      } catch {}
      h(true);
    });
    for (const u of ["pointerup", "pointercancel", "lostpointercapture"]) l.addEventListener(u, () => h(false));
  }
  const e = Mi.querySelector(".t-steer"),
    t = Mi.querySelector(".t-ring"),
    n = Mi.querySelector(".t-knob");
  let s = null,
    a = 0;
  const r = () => Math.max(46, Math.min(innerWidth, innerHeight) * 0.16);
  (e.addEventListener("pointerdown", (l) => {
    (l.preventDefault(), (s = l.pointerId), (a = l.clientX));
    try {
      e.setPointerCapture(s);
    } catch {}
    ((t.style.left = l.clientX + "px"), (t.style.top = l.clientY + "px"), t.classList.add("dn"));
  }),
    e.addEventListener("pointermove", (l) => {
      if (l.pointerId !== s) return;
      const c = Math.max(-1, Math.min(1, (l.clientX - a) / r()));
      ((Dt.steer = Math.sign(c) * Math.pow(Math.abs(c), 1.3)), (n.style.transform = `translate(${c * r()}px, 0)`));
    }));
  const o = (l) => {
    l.pointerId === s && ((s = null), (Dt.steer = 0), (n.style.transform = ""), t.classList.remove("dn"));
  };
  for (const l of ["pointerup", "pointercancel", "lostpointercapture"]) e.addEventListener(l, o);
  for (const l of ["gesturestart", "dblclick", "contextmenu"])
    document.addEventListener(l, (c) => c.preventDefault(), {
      passive: false,
    });
  document.addEventListener(
    "touchmove",
    (l) => {
      (!l.target.closest || !l.target.closest(".items")) && l.preventDefault();
    },
    {
      passive: false,
    },
  );
}
function aS() {
  const i = document.documentElement;
  try {
    !document.fullscreenElement &&
      i.requestFullscreen &&
      i
        .requestFullscreen({
          navigationUI: "hide",
        })
        .then(() => {
          try {
            screen.orientation.lock("landscape").catch(() => {});
          } catch {}
        })
        .catch(() => {});
  } catch {}
}
export function rS(i) {
  ((Hh = i),
    addEventListener("click", () => {
      Dt.on && aS();
    }),
    ju()
      ? kd()
      : addEventListener("touchstart", kd, {
          once: true,
          passive: true,
        }));
}
export function oS(i, e) {
  if (Mi) {
    if (i !== Dt.shown && ((Dt.shown = i), Mi.classList.toggle("show", i), !i)) {
      Dt.steer = 0;
      for (const [t] of yp) Dt[t] = t === "brake" ? 0 : false;
      Mi.querySelectorAll(".dn").forEach((t) => t.classList.remove("dn"));
    }
    Fr.classList.toggle("show", !i && !!e);
  }
}
export const ACTIONS = [
  ["throttle", "Accelerate"],
  ["brake", "Brake"],
  ["surge", "Surge boost"],
  ["overburn", "Overburn (hold)"],
  ["drift", "Drift"],
  ["ramL", "Ram left"],
  ["ramR", "Ram right"],
  ["jump", "Jump"],
  ["ability", "Ability"],
  ["ability2", "Second ability"],
  ["pause", "Pause"],
];
export const DEFAULT_BIND = {
  throttle: {
    b: 7,
  },
  brake: {
    b: 6,
  },
  surge: {
    b: 0,
  },
  overburn: {
    b: 2,
  },
  drift: {
    b: 1,
  },
  ramL: {
    b: 4,
  },
  ramR: {
    b: 5,
  },
  jump: {
    b: 3,
  },
  ability: {
    b: 10,
  },
  ability2: {
    b: 11,
  },
  pause: {
    b: 9,
  },
  steer: {
    a: 0,
  },
};
const KB = [
  {
    left: "KeyA",
    right: "KeyD",
    throttle: "KeyW",
    brake: "KeyS",
    surge: "Space",
    overburn: "ShiftLeft",
    drift: "KeyC",
    ramL: "KeyQ",
    ramR: "KeyE",
    jump: "KeyF",
    ability: "KeyR",
    ability2: "KeyT",
  },
  {
    left: "ArrowLeft",
    right: "ArrowRight",
    throttle: "ArrowUp",
    brake: "ArrowDown",
    surge: "Slash",
    overburn: "Period",
    drift: "Comma",
    ramL: "KeyN",
    ramR: "KeyM",
    jump: "KeyL",
    ability: "KeyK",
    ability2: "KeyJ",
  },
];
const Pn = /* @__PURE__ */ new Set();
const ai = /* @__PURE__ */ new Set();
let Bs = {};
try {
  Bs = JSON.parse(localStorage.getItem("tb_binds") || "{}");
} catch {
  Bs = {};
}
export function initInput() {
  (addEventListener("keydown", (i) => {
    (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(i.code) && i.preventDefault(), Pn.has(i.code) || ai.add(i.code), Pn.add(i.code));
  }),
    addEventListener("keyup", (i) => Pn.delete(i.code)),
    addEventListener("blur", () => Pn.clear()));
}
let Vh = false;
export const wp = () => Vh;
export function pads() {
  let i = [];
  if (!Vh && navigator.getGamepads)
    try {
      i = Array.from(navigator.getGamepads()).filter(Boolean);
    } catch {
      Vh = true;
    }
  return i.filter((e) => e.connected).sort((e, t) => e.index - t.index);
}
export const padLabel = (p) =>
  (p.id || "Gamepad")
    .replace(/\s*\(.*?\)\s*/g, " ")
    .trim()
    .slice(0, 34);
function uS(i) {
  return Bs[i.id] || DEFAULT_BIND;
}
export function read(pad, e) {
  if (!e) return 0;
  if (e.b != null) {
    const t = pad.buttons[e.b];
    return t ? Math.max(t.value || 0, t.pressed ? 1 : 0) : 0;
  }
  if (e.a != null) {
    const t = pad.axes[e.a] || 0;
    return e.dir ? Math.max(0, t * e.dir) : t;
  }
  return 0;
}
const fS = (i, e = 0.14) => (Math.abs(i) < e ? 0 : (i - Math.sign(i) * e) / (1 - e));
export function devices(nPlayers) {
  const e = pads();
  return nPlayers === 1
    ? [
        {
          pad: e[0] || null,
          kb: [0, 1],
        },
      ]
    : e.length >= 2
      ? [
          {
            pad: e[0],
            kb: [],
          },
          {
            pad: e[1],
            kb: [],
          },
        ]
      : e.length === 1
        ? [
            {
              pad: e[0],
              kb: [],
            },
            {
              pad: null,
              kb: [0, 1],
            },
          ]
        : [
            {
              pad: null,
              kb: [0],
            },
            {
              pad: null,
              kb: [1],
            },
          ];
}
export function deviceText(dev) {
  return dev.pad ? padLabel(dev.pad) : dev.kb.length === 2 ? "Keyboard (WASD or arrows)" : dev.kb[0] === 0 ? "Keyboard (WASD)" : "Keyboard (arrows)";
}
export const edge = [{}, {}];
export function readPlayer(i, dev, out = noInput()) {
  let n = 0,
    s = 0,
    a = 0,
    r = false,
    o = false,
    l = false,
    c = false,
    h = false,
    u = false,
    f = false,
    d = false,
    m = false;
  if (dev.pad) {
    const g = dev.pad,
      p = uS(g);
    ((n = fS(read(g, p.steer))),
      (n = Math.sign(n) * Math.pow(Math.abs(n), 1.6)),
      g.mapping === "standard" && !Bs[g.id] && (g.buttons[14]?.pressed && (n = -1), g.buttons[15]?.pressed && (n = 1)),
      (s = read(g, p.throttle)),
      (a = read(g, p.brake)),
      (r = read(g, p.surge) > 0.5),
      (o = read(g, p.overburn) > 0.5),
      (l = read(g, p.drift) > 0.5),
      (c = read(g, p.ramL) > 0.5),
      (h = read(g, p.ramR) > 0.5),
      (u = read(g, p.pause) > 0.5),
      (f = read(g, p.jump || DEFAULT_BIND.jump) > 0.5),
      (d = read(g, p.ability || DEFAULT_BIND.ability) > 0.5),
      (m = read(g, p.ability2 || DEFAULT_BIND.ability2) > 0.5));
  }
  for (const g of dev.kb) {
    const p = KB[g];
    (Pn.has(p.left) && (n -= 1),
      Pn.has(p.right) && (n += 1),
      Pn.has(p.throttle) && (s = 1),
      Pn.has(p.brake) && (a = 1),
      (r ||= Pn.has(p.surge)),
      (o ||= Pn.has(p.overburn)),
      (l ||= Pn.has(p.drift)),
      (c ||= Pn.has(p.ramL) || ai.has(p.ramL)),
      (h ||= Pn.has(p.ramR) || ai.has(p.ramR)),
      (f ||= Pn.has(p.jump) || ai.has(p.jump)),
      (d ||= Pn.has(p.ability) || ai.has(p.ability)),
      (m ||= Pn.has(p.ability2) || ai.has(p.ability2)));
  }
  i === 0 &&
    Dt.on &&
    Dt.shown &&
    !dev.pad &&
    ((n += Dt.steer),
    s || (s = Dt.brake ? 0 : 1),
    (a = Math.max(a, Dt.brake)),
    (r ||= Dt.surge),
    (o ||= Dt.overburn),
    (l ||= Dt.drift),
    (c ||= Dt.ramL || (Dt.ram && Dt.steer < -0.05)),
    (h ||= Dt.ramR || (Dt.ram && Dt.steer >= -0.05)),
    (f ||= Dt.jump),
    (d ||= Dt.ability),
    (u ||= Dt.pause));
  const b = edge[i];
  return (
    (out.steer = Math.max(-1, Math.min(1, n))),
    (out.throttle = s),
    (out.brake = a),
    (out.surge = r),
    (out.overburn = o),
    (out.drift = l),
    (out.jump = f),
    (out.ability = d),
    (out.ability2 = m),
    (out.ram = c && !b.ramL ? 1 : h && !b.ramR ? -1 : 0),
    (out.pauseHit = u && !b.pause),
    (b.ramL = c),
    (b.ramR = h),
    (b.pause = u),
    out
  );
}
const Wh = {};
let uh = 0;
let qh = null;
export function readMenu(i, e = null, t = false) {
  e && e.startsWith("pad:") && !pads().some((o) => "pad:" + o.index === e) && (e = null);
  const n = {
      up: false,
      down: false,
      left: false,
      right: false,
      confirm: false,
      back: false,
      alt: false,
      start: false,
    },
    s =
      e && e.startsWith("kb") && t
        ? e === "kb0"
          ? ["KeyW", "KeyS", "KeyA", "KeyD", "Space", "KeyX"]
          : ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Tab"]
        : null,
    a = (o) => ai.has(o) && !(e && e.startsWith("pad:")) && (!s || s.includes(o) || o === "Escape" || o === "Backspace");
  if (
    ((n.up = a("ArrowUp") || a("KeyW")),
    (n.down = a("ArrowDown") || a("KeyS")),
    (n.left = a("ArrowLeft") || a("KeyA")),
    (n.right = a("ArrowRight") || a("KeyD")),
    (n.confirm = a("Enter") || a("Space")),
    (n.back = a("Escape") || a("Backspace")),
    (n.alt = a("Tab") || a("KeyX")),
    (n.start = a("Enter")),
    a("Enter") ? (ml = "kb1") : a("Space") && (ml = "kb0"),
    ai.clear(),
    i < n0)
  )
    for (const o in n) n[o] = false;
  let r = null;
  for (const o of pads()) {
    const l = (m) => !!o.buttons[m]?.pressed,
      c = o.axes[0] || 0,
      h = o.axes[1] || 0,
      u = {
        up: l(12) || h < -0.6,
        down: l(13) || h > 0.6,
        left: l(14) || c < -0.6,
        right: l(15) || c > 0.6,
        confirm: l(0),
        back: l(1),
        alt: l(2) || l(3),
        start: l(9),
      },
      f = Wh[o.index] || {},
      d = !e || e === "pad:" + o.index;
    if (i >= n0 && d) for (const m in u) u[m] && !f[m] && (n[m] = true);
    if ((i >= n0 && u.confirm && !f.confirm && (ml = "pad:" + o.index), i < n0)) for (const m in u) u[m] = u[m] || !!f[m];
    if (d) for (const m of ["up", "down", "left", "right"]) u[m] && (r = m);
    Wh[o.index] = u;
  }
  for (const o of [
    ["ArrowUp", "up"],
    ["ArrowDown", "down"],
    ["ArrowLeft", "left"],
    ["ArrowRight", "right"],
    ["KeyW", "up"],
    ["KeyS", "down"],
    ["KeyA", "left"],
    ["KeyD", "right"],
  ])
    Pn.has(o[0]) && !(e && e.startsWith("pad:")) && (!s || s.includes(o[0])) && (r = o[1]);
  return (r !== qh ? ((qh = r), (uh = i + 0.38)) : r && i > uh && ((n[r] = true), (uh = i + 0.11)), n);
}
const Xh = {};
export function gS() {
  for (const i of pads())
    Xh[i.index] = {
      left: true,
      right: true,
      confirm: true,
      back: true,
    };
  ai.clear();
}
export function bS() {
  const i = [],
    e = (n) => ai.has(n),
    back = e("Escape") || e("Backspace");
  (i.push({
    id: "kb0",
    kb: 0,
    left: e("KeyA"),
    right: e("KeyD"),
    confirm: e("Space") || e("KeyF"),
    back,
  }),
    i.push({
      id: "kb1",
      kb: 1,
      left: e("ArrowLeft"),
      right: e("ArrowRight"),
      confirm: e("Enter"),
      back,
    }),
    ai.clear());
  for (const pad of pads()) {
    const s = (c) => !!pad.buttons[c]?.pressed,
      a = pad.axes[0] || 0,
      r = {
        left: s(14) || a < -0.6,
        right: s(15) || a > 0.6,
        confirm: s(0) || s(9),
        back: s(1),
      },
      o = Xh[pad.index] || {},
      l = {
        id: "pad:" + pad.index,
        pad,
      };
    for (const c in r) l[c] = r[c] && !o[c];
    ((Xh[pad.index] = r), i.push(l));
  }
  return i;
}
let ml = null;
export const xS = () => ml;
export const vS = () => ai.clear();
let n0 = 0;
export function armMenu(now, hold = 0.45) {
  for (const t of pads())
    Wh[t.index] = {
      up: true,
      down: true,
      left: true,
      right: true,
      confirm: true,
      back: true,
      alt: true,
      start: true,
    };
  (ai.clear(), (n0 = now + hold), (qh = null));
}
export function yS(i, e) {
  if (e && e.length === i && i === 2 && e.every(Boolean)) {
    const t = pads(),
      n = e.filter((s) => s.startsWith("kb")).length;
    if (e.every((s) => s.startsWith("kb") || t.some((a) => "pad:" + a.index === s)))
      return e.map((s) =>
        s.startsWith("pad:")
          ? {
              padIndex: Number(s.slice(4)),
              usesPad: true,
              kb: [],
            }
          : {
              padIndex: null,
              usesPad: false,
              kb: n === 1 ? [Number(s.slice(2)), 1 - Number(s.slice(2))] : [Number(s.slice(2))],
            },
      );
  }
  return devices(i).map((t) => ({
    padIndex: t.pad ? t.pad.index : null,
    usesPad: !!t.pad,
    kb: t.kb,
  }));
}
export function resolveDevices(locks) {
  const e = pads(),
    t = new Set(locks.filter((n) => n.usesPad).map((n) => n.padIndex));
  return locks.map((n) => {
    if (!n.usesPad)
      return {
        pad: null,
        kb: n.kb,
        missing: false,
      };
    let s = e.find((a) => a.index === n.padIndex);
    return (
      s || ((s = e.find((a) => !t.has(a.index))), s && (t.delete(n.padIndex), (n.padIndex = s.index), t.add(s.index))),
      {
        pad: s || null,
        kb: [],
        missing: !s,
      }
    );
  });
}
export const Pd = (i) => ai.has(i);
export function captureBinding(pad, baseline) {
  for (let t = 0; t < pad.buttons.length; t++)
    if (pad.buttons[t].pressed && !baseline.b[t])
      return {
        b: t,
      };
  for (let t = 0; t < pad.axes.length; t++)
    if (Math.abs(pad.axes[t] - baseline.a[t]) > 0.6)
      return {
        a: t,
        dir: Math.sign(pad.axes[t] - baseline.a[t]),
      };
  return null;
}
export const snapshot = (pad) => ({
  b: pad.buttons.map((e) => e.pressed),
  a: Array.from(pad.axes),
});
export function MS(i, e) {
  Bs[i.id] = e;
  try {
    localStorage.setItem("tb_binds", JSON.stringify(Bs));
  } catch {}
}
export function _S(i) {
  delete Bs[i.id];
  try {
    localStorage.setItem("tb_binds", JSON.stringify(Bs));
  } catch {}
}
export const Id = (i) => !!Bs[i.id];
export function rumble(dev, strongMagnitude, duration) {
  const n = dev?.pad?.vibrationActuator;
  n?.playEffect &&
    n
      .playEffect("dual-rumble", {
        duration,
        strongMagnitude,
        weakMagnitude: strongMagnitude * 0.6,
      })
      .catch(() => {});
}
