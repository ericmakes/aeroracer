// Keyboard + Gamepad input. Pads use the W3C "standard" mapping by default
// (what Chrome reports for 8BitDo Pro controllers in X-input or Switch mode)
// and can be remapped per pad from Options for anything that reports oddly.
import { noInput } from './sim/physics.js';

export const ACTIONS = [
  ['throttle', 'Accelerate'], ['brake', 'Brake'], ['surge', 'Surge boost'], ['overburn', 'Overburn (hold)'],
  ['drift', 'Drift'], ['ramL', 'Ram left'], ['ramR', 'Ram right'], ['pause', 'Pause'],
];
const DEFAULT_BIND = { throttle: { b: 7 }, brake: { b: 6 }, surge: { b: 0 }, overburn: { b: 2 }, drift: { b: 1 }, ramL: { b: 4 }, ramR: { b: 5 }, pause: { b: 9 }, steer: { a: 0 } };

const KB = [
  { left: 'KeyA', right: 'KeyD', throttle: 'KeyW', brake: 'KeyS', surge: 'Space', overburn: 'ShiftLeft', drift: 'KeyC', ramL: 'KeyQ', ramR: 'KeyE' },
  { left: 'ArrowLeft', right: 'ArrowRight', throttle: 'ArrowUp', brake: 'ArrowDown', surge: 'Slash', overburn: 'Period', drift: 'Comma', ramL: 'KeyN', ramR: 'KeyM' },
];

const keys = new Set();
const pressed = new Set();       // keys that went down since last menu poll
let binds = {};
try { binds = JSON.parse(localStorage.getItem('tb_binds') || '{}'); } catch { binds = {}; }

export function initInput() {
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
}

let padsBlocked = false;
export const gamepadsBlocked = () => padsBlocked;
export function pads() {
  // some embedded viewers forbid the Gamepad API outright; the game must still run on keys there
  let list = [];
  if (!padsBlocked && navigator.getGamepads) { try { list = Array.from(navigator.getGamepads()).filter(Boolean); } catch { padsBlocked = true; } }
  return list.filter(p => p.connected).sort((a, b) => a.index - b.index);
}
export const padLabel = (p) => (p.id || 'Gamepad').replace(/\s*\(.*?\)\s*/g, ' ').trim().slice(0, 34);

function bindFor(pad) { return binds[pad.id] || DEFAULT_BIND; }
function read(pad, bd) {
  if (!bd) return 0;
  if (bd.b != null) { const b = pad.buttons[bd.b]; return b ? Math.max(b.value || 0, b.pressed ? 1 : 0) : 0; }
  if (bd.a != null) { const v = pad.axes[bd.a] || 0; return bd.dir ? Math.max(0, v * bd.dir) : v; }
  return 0;
}
const dead = (v, d = 0.14) => (Math.abs(v) < d ? 0 : (v - Math.sign(v) * d) / (1 - d));

/** which device each player drives with */
export function devices(nPlayers) {
  const ps = pads();
  if (nPlayers === 1) return [{ pad: ps[0] || null, kb: [0, 1] }];
  if (ps.length >= 2) return [{ pad: ps[0], kb: [] }, { pad: ps[1], kb: [] }];
  if (ps.length === 1) return [{ pad: ps[0], kb: [] }, { pad: null, kb: [0, 1] }];
  return [{ pad: null, kb: [0] }, { pad: null, kb: [1] }];
}
export function deviceText(dev) {
  if (dev.pad) return padLabel(dev.pad);
  return dev.kb.length === 2 ? 'Keyboard (WASD or arrows)' : dev.kb[0] === 0 ? 'Keyboard (WASD)' : 'Keyboard (arrows)';
}

const edge = [{}, {}];           // per-player ram/pause edge detection
export function readPlayer(i, dev, out = noInput()) {
  let steer = 0, throttle = 0, brake = 0, surge = false, overburn = false, drift = false, ramL = false, ramR = false, pause = false;
  if (dev.pad) {
    const p = dev.pad, bd = bindFor(p);
    steer = dead(read(p, bd.steer));
    if (p.mapping === 'standard' && !binds[p.id]) {        // d-pad steers too
      if (p.buttons[14]?.pressed) steer = -1; if (p.buttons[15]?.pressed) steer = 1;
    }
    throttle = read(p, bd.throttle); brake = read(p, bd.brake);
    surge = read(p, bd.surge) > 0.5; overburn = read(p, bd.overburn) > 0.5; drift = read(p, bd.drift) > 0.5;
    ramL = read(p, bd.ramL) > 0.5; ramR = read(p, bd.ramR) > 0.5; pause = read(p, bd.pause) > 0.5;
  }
  for (const k of dev.kb) {
    const m = KB[k];
    if (keys.has(m.left)) steer -= 1; if (keys.has(m.right)) steer += 1;
    if (keys.has(m.throttle)) throttle = 1; if (keys.has(m.brake)) brake = 1;
    surge ||= keys.has(m.surge); overburn ||= keys.has(m.overburn); drift ||= keys.has(m.drift);
    ramL ||= keys.has(m.ramL); ramR ||= keys.has(m.ramR);
  }
  const e = edge[i];
  out.steer = Math.max(-1, Math.min(1, steer)); out.throttle = throttle; out.brake = brake;
  out.surge = surge; out.overburn = overburn; out.drift = drift;
  out.ram = ramL && !e.ramL ? 1 : ramR && !e.ramR ? -1 : 0;     // +1 = left (positive d)
  out.pauseHit = pause && !e.pause;
  e.ramL = ramL; e.ramR = ramR; e.pause = pause;
  return out;
}

// ---- menu navigation: any device ------------------------------------------
const navPrev = {};
let repeatAt = 0, repeatDir = null;
export function readMenu(now) {
  const m = { up: false, down: false, left: false, right: false, confirm: false, back: false, alt: false, start: false };
  const hit = (c) => pressed.has(c);
  m.up = hit('ArrowUp') || hit('KeyW'); m.down = hit('ArrowDown') || hit('KeyS');
  m.left = hit('ArrowLeft') || hit('KeyA'); m.right = hit('ArrowRight') || hit('KeyD');
  m.confirm = hit('Enter') || hit('Space'); m.back = hit('Escape') || hit('Backspace'); m.alt = hit('Tab') || hit('KeyX');
  m.start = hit('Enter');
  pressed.clear();
  if (now < menuLock) for (const k in m) m[k] = false;
  let held = null;
  for (const p of pads()) {
    const b = (n) => !!p.buttons[n]?.pressed, ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    const cur = { up: b(12) || ay < -0.6, down: b(13) || ay > 0.6, left: b(14) || ax < -0.6, right: b(15) || ax > 0.6,
                  confirm: b(0), back: b(1), alt: b(2) || b(3), start: b(9) };
    const prev = navPrev[p.index] || {};
    if (now >= menuLock) for (const k in cur) if (cur[k] && !prev[k]) m[k] = true;
    if (now < menuLock) { for (const k in cur) cur[k] = cur[k] || !!prev[k]; }   // still held from before the menu
    for (const k of ['up', 'down', 'left', 'right']) if (cur[k]) held = k;
    navPrev[p.index] = cur;
  }
  for (const k of [['ArrowUp', 'up'], ['ArrowDown', 'down'], ['ArrowLeft', 'left'], ['ArrowRight', 'right'], ['KeyW', 'up'], ['KeyS', 'down'], ['KeyA', 'left'], ['KeyD', 'right']]) if (keys.has(k[0])) held = k[1];
  if (held !== repeatDir) { repeatDir = held; repeatAt = now + 0.38; }
  else if (held && now > repeatAt) { m[held] = true; repeatAt = now + 0.11; }
  return m;
}
export const clearPressed = () => pressed.clear();
/** call when a menu appears mid-play: anything still held (boost at the flag, Start) must be
 *  released before it counts, and nothing registers for a short beat */
let menuLock = 0;
export function armMenu(now, hold = 0.45) {
  for (const p of pads()) navPrev[p.index] = { up: true, down: true, left: true, right: true, confirm: true, back: true, alt: true, start: true };
  pressed.clear(); menuLock = now + hold; repeatDir = null;
}
/** stable player-to-device binding for the length of an event */
export function lockDevices(nPlayers) { return devices(nPlayers).map(d => ({ padIndex: d.pad ? d.pad.index : null, usesPad: !!d.pad, kb: d.kb })); }
export function resolveDevices(locks) {
  const ps = pads(), taken = new Set(locks.filter(l => l.usesPad).map(l => l.padIndex));
  return locks.map(l => {
    if (!l.usesPad) return { pad: null, kb: l.kb, missing: false };
    let pad = ps.find(p => p.index === l.padIndex);
    if (!pad) { pad = ps.find(p => !taken.has(p.index)); if (pad) { taken.delete(l.padIndex); l.padIndex = pad.index; taken.add(pad.index); } }   // re-paired under a new index
    return { pad: pad || null, kb: [], missing: !pad };
  });
}
/** true once per physical key press, even if the key was released within a frame */
export const keyHit = (code) => pressed.has(code);

// ---- remapping -------------------------------------------------------------
/** returns the first button or axis newly activated on `pad`, or null */
export function captureBinding(pad, baseline) {
  for (let i = 0; i < pad.buttons.length; i++) if (pad.buttons[i].pressed && !baseline.b[i]) return { b: i };
  for (let i = 0; i < pad.axes.length; i++) if (Math.abs(pad.axes[i] - baseline.a[i]) > 0.6) return { a: i, dir: Math.sign(pad.axes[i] - baseline.a[i]) };
  return null;
}
export const snapshot = (pad) => ({ b: pad.buttons.map(b => b.pressed), a: Array.from(pad.axes) });
export function saveBinding(pad, map) { binds[pad.id] = map; try { localStorage.setItem('tb_binds', JSON.stringify(binds)); } catch { /* private mode */ } }
export function resetBinding(pad) { delete binds[pad.id]; try { localStorage.setItem('tb_binds', JSON.stringify(binds)); } catch { /* private mode */ } }
export const hasCustomBinding = (pad) => !!binds[pad.id];

export function rumble(dev, strong, ms) {
  const act = dev?.pad?.vibrationActuator;
  if (act?.playEffect) act.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * 0.6 }).catch(() => {});
}
