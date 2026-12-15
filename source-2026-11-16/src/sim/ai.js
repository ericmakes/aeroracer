// AI drivers use the same inputs and physics as players.
import { forwardSpeed } from './physics.js';
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

export const DIFFICULTY = {
  easy:   { name: 'Easy',   skill: 0.86, aggression: 0.15, burn: 0.2 },
  normal: { name: 'Normal', skill: 0.94, aggression: 0.35, burn: 0.5 },
  hard:   { name: 'Hard',   skill: 1.00, aggression: 0.6,  burn: 0.8 },
};

export function makeAI(diff, rng, lane = 0) {
  const d = DIFFICULTY[diff] || DIFFICULTY.normal;
  return { skill: d.skill * (0.97 + rng() * 0.06), aggression: d.aggression * (0.6 + rng() * 0.8), burn: d.burn,
           lane: lane * 2.2, rng, think: rng() * 0.3, avoid: 0, wantRam: 0, pace: 1 };
}

export function driveAI(r, track, racers, dt, lead) {
  const ai = r.ai, st = r.stats, inp = r.input;
  const f = Math.max(1, forwardSpeed(r));
  // Divers plan to use the dive lane, but only where it is still open a moment ahead
  const half = track.width(r.s) / 2 - st.w / 2 - 0.6 + (st.cls === 'amphib' ? Math.min(track.dive(r.s), track.dive(r.s + 30 + f * 0.9)) * 0.85 : 0);

  // rubber band toward the leading human so races stay close
  if (lead != null) {
    const gap = r.progressM - lead;               // metres ahead of the best human
    ai.pace = gap > 140 ? 0.93 : gap > 60 ? 0.97 : gap < -260 ? 1.06 : gap < -110 ? 1.03 : 1;
  }

  // racing line: drift to the inside of the next corner
  const look = 30 + f * 0.9;
  const kA = track.kappaAhead(r.s, 10, look);
  let target = clamp(kA / 0.012, -1, 1) * half * 0.72 + ai.lane * (1 - Math.min(1, Math.abs(kA) / 0.01));

  let lift = false;
  // traffic
  ai.avoid *= 0.94; ai.wantRam = 0;
  for (const o of racers) {
    if (o === r || o.wrecked > 0 || o.eliminated) continue;
    let ds = o.s - r.s; if (ds > track.length / 2) ds -= track.length; if (ds < -track.length / 2) ds += track.length;
    const dd = o.d - r.d;
    if (ds > 2 && ds < 30 && Math.abs(dd) < (st.w + o.stats.w) / 2 + 1.2 && o.vt < r.vt + 4) ai.avoid = (dd >= 0 ? -1 : 1) * 4.2;
    if (Math.abs(ds) < 4.5 && Math.abs(dd) < 5.5 && Math.abs(dd) > 1.5 && r.ramCd <= 0 && ai.think <= 0) {
      if (ai.rng() < ai.aggression) ai.wantRam = dd > 0 ? 1 : -1; else ai.think = 0.5;
    }
  }
  for (const h of track.hazards) {
    let ds = h.s - r.s; if (ds < 0) ds += track.length;
    if (ds > 30 + f * 1.3 || (h.type === 'kelp' && st.cls === 'amphib')) continue;
    const clear = h.r + st.w / 2 + 1.6;
    if (Math.abs(h.d - target) < clear || Math.abs(h.d - r.d) < clear) {
      // pass on the side with more road; hold that line until the hazard is behind
      const side = (half - h.d) > (h.d + half) ? 1 : -1;
      target = h.d + side * (clear + 1.2);
      if (h.type === 'rock' && ds < 14 + f * 0.5 && Math.abs(h.d - r.d) < clear - 0.6) lift = true;
    }
  }
  target = clamp(target + ai.avoid, -half, half);

  const wantYaw = Math.atan2((target - r.d) * 1.15, 26 + f * 0.45);
  inp.steer = clamp(-(wantYaw - r.yaw) * 3.2 + r.vn * 0.02, -1, 1);

  // corner speed
  const kMax = Math.abs(track.kappaAhead(r.s, 0, 20 + f * 1.1));
  const aLat = st.grip * 8.2 * ai.skill;
  const vCorner = kMax > 0.0015 ? Math.sqrt(aLat / kMax) : 999;
  const zoneTop = st.top * (r.zone === 'deep' ? st.deepMul : r.zone === 'skim' ? st.skimMul : 1) * ai.skill * ai.pace;
  let vWant = Math.min(vCorner, zoneTop * 1.4);
  if (lift) vWant = Math.min(vWant, 45);            // about to hit a rock: scrub speed rather than wreck
  inp.throttle = f < vWant ? 1 : 0;
  inp.brake = f > vWant * 1.08 ? clamp((f - vWant) / 12, 0.2, 1) : 0;
  if (f > zoneTop && !inp.brake && r.boosting === 0) inp.throttle = 0.4;
  inp.drift = kMax > 0.014 && f > vCorner * 0.9 && Math.abs(r.yaw) < 0.5;

  // boosts on the straights
  const straight = kMax < 0.0045 && Math.abs(r.yaw) < 0.2;
  inp.surge = straight && r.surge > 0.25 && f > 30;
  const cool = r.zone === 'deep' ? 0.75 : 0.55;
  inp.overburn = straight && r.heat < cool * ai.burn && ai.burn > 0.3 && f > 45 && ai.pace >= 1;
  if (r.heat > 0.8) inp.overburn = false;
  if (inp.overburn) inp.surge = false;

  ai.think -= dt;
  inp.ram = 0;
  if (ai.wantRam && ai.think <= 0) { inp.ram = ai.wantRam; ai.think = 1.2; }
}
