// Vehicle dynamics in track coordinates (s along the course, d to the left of
// the centreline). Fixed timestep, deterministic, no renderer dependencies.
export const DT = 1 / 120;
const G = 9.8;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

export const noInput = () => ({ steer: 0, throttle: 0, brake: 0, surge: false, overburn: false, drift: false, ram: 0 });

export function makeRacer(id, stats, opts = {}) {
  return {
    id, stats, name: opts.name || id, human: opts.human ?? -1, team: opts.team ?? -1, ai: opts.ai || null,
    s: 0, d: 0, yaw: 0, vt: 0, vn: 0,
    heat: 0, surge: 0.5, hull: stats.hull,
    lap: -1, finished: false, finishTime: 0, eliminated: false, bestLap: 0, lapStart: 0, lastLap: 0,
    wrecked: 0, invuln: 0, wrecks: 0, takedowns: 0, score: 0,
    padT: 0, ramT: 0, ramCd: 0, ramDir: 0, lastHitBy: -1, lastHitT: 0,
    drafting: false, zone: 'land', boosting: 0, scrape: 0, drifting: false, inKelp: false,
    nearCd: 0, diving: false, trace: [], bestTrace: null, prevPlace: 0,
    input: noInput(), events: [], fev: [],
    progress() { return this.lap * 1e6 + this.s; },
  };
}

/** speed along the heading */
export const forwardSpeed = (r) => r.vt * Math.cos(r.yaw) + r.vn * Math.sin(r.yaw);

function wreck(r, time, cause) {
  if (r.wrecked > 0 || r.invuln > 0) return;
  r.wrecked = 2.4; r.wrecks++; r.vt *= 0.2; r.vn = 0; r.heat = 0;
  r.events.push({ type: 'wreck', cause, by: time - r.lastHitT < 3 ? r.lastHitBy : -1 });
}

// contact boxes are a little smaller than the visible hulls: what looks like a near miss is a miss
export const FORGIVE = 0.86;
function nearMiss(r) { r.nearCd = 1.6; r.surge = Math.min(1, r.surge + 0.12); r.events.push({ type: 'near' }); }

export function stepRacer(r, track, dt, time) {
  const st = r.stats, inp = r.input;
  r.events.length = 0;
  r.scrape = Math.max(0, r.scrape - dt * 4);
  r.invuln = Math.max(0, r.invuln - dt);
  r.ramCd = Math.max(0, r.ramCd - dt);
  r.nearCd = Math.max(0, r.nearCd - dt);
  r.ramT = Math.max(0, r.ramT - dt);
  r.padT = Math.max(0, r.padT - dt);

  if (r.wrecked > 0) {
    r.wrecked -= dt;
    r.vt = Math.max(0, r.vt - 40 * dt); r.vn *= 0.9;
    advance(r, track, dt);
    if (r.wrecked <= 0) {           // respawn on the centreline
      r.wrecked = 0; r.d = 0; r.yaw = 0; r.vn = 0; r.vt = 22; r.hull = st.hull * 0.6; r.invuln = 2.2; r.heat = 0;
      r.events.push({ type: 'respawn' });
    }
    return;
  }
  if (r.finished || r.eliminated) {   // coast
    r.vt = Math.max(0, r.vt - 18 * dt); r.vn *= 0.92; r.yaw *= 0.9;
    advance(r, track, dt); wall(r, track, time, false);
    return;
  }

  const zone = track.zone(r.s); r.zone = zone;
  const inWater = zone !== 'land';
  // dive lanes: an amphibious hull that crosses the buoy line on open water runs submerged, under the traffic
  r.diving = st.cls === 'amphib' && zone === 'skim' && Math.abs(r.d) > track.width(r.s) / 2 - st.w / 2 + 0.4;
  const zoneMul = r.diving ? st.deepMul * 1.04 : zone === 'deep' ? st.deepMul : zone === 'skim' ? st.skimMul : 1;
  let top = st.top * zoneMul, accel = st.accel * (zone === 'deep' ? Math.min(1, zoneMul + 0.12) : 1);
  let gripK = st.grip * (inWater ? st.waterGrip : 1);

  // boosts
  r.boosting = 0;
  if (inp.overburn && inp.throttle > 0.2) {
    r.boosting = 2; top *= 1.36; accel *= 2.3;
    r.heat += st.heatRate * dt;
  } else if (inp.surge && r.surge > 0 && inp.throttle > 0.2) {
    r.boosting = 1; top *= 1.17; accel *= 1.7;
    r.surge = Math.max(0, r.surge - 0.34 * dt);
  }
  if (r.boosting !== 2) r.heat = Math.max(0, r.heat - 0.11 * (zone === 'deep' ? st.deepCool : zone === 'skim' ? 1.4 : 1) * dt);
  if (r.boosting !== 1) r.surge = Math.min(1, r.surge + st.surgeRefill * dt);
  if (r.padT > 0) { top *= 1.26; accel *= 2.4; }
  if (r.drafting) { top *= 1 + 0.045 * st.draftMul; r.surge = Math.min(1, r.surge + 0.12 * st.draftMul * dt); }
  if (r.inKelp && st.cls !== 'amphib') top *= 0.72;
  if (r.heat >= 1) { r.heat = 1; wreck(r, time, 'heat'); return; }

  // heading
  let f = forwardSpeed(r), l = -r.vt * Math.sin(r.yaw) + r.vn * Math.cos(r.yaw);
  r.drifting = inp.drift && f > 25;
  const turn = st.turn * (r.drifting ? 1.5 : 1) / (1 + f / 150) * clamp(f / 12, 0.25, 1);
  r.yaw += -inp.steer * turn * dt;

  // thrust, drag, brake along the heading
  const thr = (r.padT > 0 && !inp.brake) ? Math.max(inp.throttle, 0.6) : inp.throttle;
  if (thr > 0 && f < top) f += accel * thr * (1 - (f / top) * (f / top) * 0.85) * dt;
  if (f > top) f -= (f - top) * (inWater ? 2.2 : 1.4) * dt;
  f -= f * (thr > 0 ? 0.02 : 0.16) * dt;
  if (inp.brake > 0) f = Math.max(0, f - 62 * inp.brake * dt);
  f -= G * track.slope(r.s) * 0.55 * dt;
  f = Math.max(-4, f);

  // lateral grip
  if (r.drifting) { gripK *= 0.3; r.surge = Math.min(1, r.surge + Math.abs(l) * 0.006 * dt); }
  l *= Math.exp(-gripK * dt);

  // side ram
  if (inp.ram && r.ramCd <= 0) {
    r.ramCd = 1.6; r.ramT = 0.38; r.ramDir = inp.ram > 0 ? 1 : -1;
    l += r.ramDir * 15;
    r.events.push({ type: 'ram' });
  }

  r.vt = f * Math.cos(r.yaw) - l * Math.sin(r.yaw);
  r.vn = f * Math.sin(r.yaw) + l * Math.cos(r.yaw);

  const s0 = r.s;
  advance(r, track, dt);
  wall(r, track, time, true);

  // pads and hazards
  for (const p of track.pads) {
    let ds = r.s - p.s; if (ds > track.length / 2) ds -= track.length; if (ds < -track.length / 2) ds += track.length;
    if (Math.abs(ds) < 5 && Math.abs(r.d - p.d) < p.r + st.w / 2 && r.padT < 0.9) { r.padT = 1.3; r.events.push({ type: 'pad' }); }
  }
  r.inKelp = false;
  for (const h of track.hazards) {
    let ds = r.s - h.s; if (ds > track.length / 2) ds -= track.length; if (ds < -track.length / 2) ds += track.length;
    const dd = r.d - h.d;
    if (h.type === 'kelp') { if (Math.abs(ds) < 9 && Math.abs(dd) < h.r) r.inKelp = true; }
    else if (!(Math.abs(ds) < (h.r + st.len / 2) * FORGIVE && Math.abs(dd) < (h.r + st.w / 2) * FORGIVE)) {
      // a clean pass close to a rock at speed is rewarded, not punished
      if (Math.abs(ds) < 2.5 && Math.abs(dd) < h.r + st.w / 2 + 1.2 && r.vt > 45 && r.nearCd <= 0) nearMiss(r);
    } else if (r.invuln <= 0) {
      const imp = Math.max(0, r.vt);
      damage(r, 8 + imp * 0.22, time, -1);
      r.vt *= 0.45; r.vn = (dd >= 0 ? 1 : -1) * 9; r.d = h.d + (dd >= 0 ? 1 : -1) * (h.r + st.w / 2 + 0.2);
      r.scrape = 1; r.events.push({ type: 'hit', power: imp });
    }
  }
  void s0;
}

function advance(r, track, dt) {
  const k = track.kappa(r.s);
  const ds = r.vt * dt / clamp(1 - r.d * k, 0.35, 3);
  const dth = k * ds;
  // the frame turns under the vehicle: rotate velocity and heading back
  const c = Math.cos(dth), sn = Math.sin(dth);
  const vt = r.vt * c + r.vn * sn, vn = -r.vt * sn + r.vn * c;
  r.vt = vt; r.vn = vn; r.yaw -= dth;
  r.yaw = clamp(r.yaw, -1.35, 1.35);
  r.s += ds; r.d += r.vn * dt;
  if (r.s >= track.length) { r.s -= track.length; r.lap++; r.events.push({ type: 'lap' }); }
  else if (r.s < 0) { r.s += track.length; r.lap--; }
}

export function damage(r, amount, time, by) {
  if (r.invuln > 0 || r.wrecked > 0) return;
  r.hull -= amount;
  if (by >= 0) { r.lastHitBy = by; r.lastHitT = time; }
  if (r.hull <= 0) { r.hull = 0; wreck(r, time, 'hull'); }
}

function wall(r, track, time, hurt) {
  const half = track.width(r.s) / 2 - r.stats.w / 2 + (r.stats.cls === 'amphib' ? track.dive(r.s) : 0);
  if (Math.abs(r.d) <= half) return;
  const side = r.d > 0 ? 1 : -1;
  r.d = side * half;
  const out = r.vn * side;
  if (out > 0) {
    r.vn = -r.vn * 0.3;
    r.vt *= 1 - Math.min(0.45, out * 0.011);
    r.yaw *= 0.55;
    r.scrape = 1;
    if (hurt && out > 7) { damage(r, (out - 7) * 0.9, time, -1); r.events.push({ type: 'hit', power: out }); }
  }
}

/** pairwise contact: push apart, trade momentum, apply damage */
export function collide(racers, track, time, ghost = false) {
  const L = track.length;
  for (const r of racers) r.drafting = false;
  for (let i = 0; i < racers.length; i++) {
    const a = racers[i];
    if (a.wrecked > 0 || a.eliminated) continue;
    for (let j = i + 1; j < racers.length; j++) {
      const b = racers[j];
      if (b.wrecked > 0 || b.eliminated) continue;
      let ds = b.s - a.s; if (ds > L / 2) ds -= L; if (ds < -L / 2) ds += L;
      const dd = b.d - a.d;
      // slipstream: the one behind gets the tow
      if (Math.abs(dd) < 3.2 && Math.abs(ds) < 34 && Math.abs(ds) > 4) {
        const back = ds > 0 ? a : b, front = ds > 0 ? b : a;
        if (front.vt > 40) back.drafting = true;
      }
      if (ghost || a.finished || b.finished || a.invuln > 0 || b.invuln > 0 || a.diving !== b.diving) continue;
      const ls = (a.stats.len + b.stats.len) / 2 * FORGIVE, lw = (a.stats.w + b.stats.w) / 2 * FORGIVE;
      const ps = ls - Math.abs(ds), pd = lw - Math.abs(dd);
      if (ps > 0 && pd <= 0 && pd > -1.1 && Math.abs(a.vt - b.vt) > 5) {      // squeezed past with under a metre to spare
        const fast = a.vt > b.vt ? a : b; if (fast.nearCd <= 0 && fast.wrecked <= 0) nearMiss(fast);
      }
      if (ps <= 0 || pd <= 0) continue;
      const ma = a.stats.mass, mb = b.stats.mass, tot = ma + mb;
      let rel;
      if (pd < ps) {            // side contact
        const sgn = dd >= 0 ? 1 : -1;
        a.d -= sgn * pd * (mb / tot); b.d += sgn * pd * (ma / tot);
        rel = (a.vn - b.vn) * sgn;
        if (rel > 0) { const imp = rel * 1.5 / tot; a.vn -= sgn * imp * mb; b.vn += sgn * imp * ma; }
      } else {                  // nose to tail
        const sgn = ds >= 0 ? 1 : -1;
        a.s -= sgn * ps * (mb / tot); b.s += sgn * ps * (ma / tot);
        if (a.s < 0) a.s += L; if (b.s < 0) b.s += L;
        rel = (a.vt - b.vt) * sgn;
        if (rel > 0) { const imp = rel * 1.3 / tot; a.vt -= sgn * imp * mb; b.vt += sgn * imp * ma; }
      }
      const side = pd < ps;
      if (rel > (side ? 3 : 6)) {
        // side contact is the weapon (rams hit hard); nose-to-tail bumps mostly cost speed
        const base = (side ? (rel - 3) * 1.3 : Math.min(26, (rel - 6) * 0.5)) * (time < 10 ? 0.25 : 1);      // first-corner scrum: contact costs speed, not the race
        const aRam = side && a.ramT > 0, bRam = side && b.ramT > 0;
        damage(b, base * ma * (aRam ? 2.6 * a.stats.ramMul : 1) * (bRam ? b.stats.ramSelf : 1), time, a.id);
        damage(a, base * mb * (bRam ? 2.6 * b.stats.ramMul : 1) * (aRam ? a.stats.ramSelf : 1), time, b.id);
        a.scrape = b.scrape = 1;
        a.events.push({ type: 'hit', power: rel * 2 }); b.events.push({ type: 'hit', power: rel * 2 });
      }
    }
  }
}
