// Draws one race: world, vehicles, particles, chase cameras, split-screen HUD.
import * as THREE from 'three';
import { buildWorld } from './world.js';
import { buildVehicle } from './models.js';
import { makeFx, Trail, foamTex } from './fx.js';
import { makePost, QUALITY } from './post.js';
import { SEA } from '../sim/track.js';
import { forwardSpeed } from '../sim/physics.js';
import { MODES } from '../sim/race.js';
import { vehicleById, CLASSES } from '../sim/vehicles.js';

const KPH = 5.2;       // display scale: arcade numbers, not physical units
const fmtT = (t) => { if (!t) return '--:--.--'; const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`; };
const ord = (n) => n + (['st', 'nd', 'rd'][((n + 90) % 100 - 10) % 10 - 1] || 'th');
export { fmtT, ord };

export class RaceView {
  constructor(renderer, race, hudRoot, opts = {}) {
    this.r = renderer; this.race = race; this.opts = opts; this.time = 0;
    this.quality = QUALITY[opts.quality] ? opts.quality : 'high';
    const Q = QUALITY[this.quality];
    renderer.toneMapping = THREE.NoToneMapping;                 // tone mapping happens once, in the grade pass
    renderer.shadowMap.enabled = Q.shadow > 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.world = buildWorld(race.track, renderer, { shadow: Q.shadow });
    this.fx = makeFx(this.world.scene);
    this.cars = race.racers.map(rc => {
      const m = buildVehicle(rc.stats.vehicle); this.world.scene.add(m);
      m.userData.shadow.visible = true;            // soft contact shadow under every hull, on top of the sun shadow
      const trails = m.userData.glows.map(() => new Trail(this.world.scene, 8));
      const wake = new Trail(this.world.scene, 30, { color: new THREE.Color(0.75, 0.95, 1.0), map: foamTex() });
      return { rc, mesh: m, y: null, roll: 0, pitch: 0, wreckSpin: 0, pos: new THREE.Vector3(), fwd: new THREE.Vector3(0, 0, 1), flash: 0, trails, wake };
    });
    const humans = race.humans;
    this.views = (humans.length ? humans : [null]).map((h, i) => ({
      human: h, idx: i, cam: new THREE.PerspectiveCamera(64, 1, 0.3, 9000), camPos: null, look: new THREE.Vector3(), shake: 0, under: false,
      orbit: 0, hud: null, msg: '', msgT: 0, lastPlace: 0, lastLap: -1,
    }));
    this.hudRoot = hudRoot;
    if (!opts.attract) this.buildHud();
    this.showcase = null; this.showcaseId = null;
    // time-trial ghost: the saved best lap, drawn as a translucent machine
    this.ghost = null;
    if (race.ghost && race.ghost.trace && race.ghost.trace.length > 60) {
      const gm = buildVehicle(race.ghost.vehicle), mat = new THREE.MeshBasicMaterial({ color: 0x7fe8ff, transparent: true, opacity: 0.3, depthWrite: false });
      gm.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = false; } });
      gm.userData.shadow.visible = false; for (const g of gm.userData.glows) { g.flame.visible = false; g.mesh.visible = false; }
      this.world.scene.add(gm); this.ghost = gm;
    }
    this.post = makePost(renderer, this.quality, (setRect, W, H) => this.drawViews(setRect, W, H));
    this._v = new THREE.Vector3(); this._q = {};
    this.miniPts = this.buildMini();
    this.update(0, true);
  }

  // ---- HUD -----------------------------------------------------------------
  buildHud() {
    const two = this.views.length > 1;
    this.hudRoot.innerHTML = '';
    for (const v of this.views) {
      const el = document.createElement('div'); el.className = 'hud' + (two ? ' two' : '');
      el.innerHTML = `
        <div class="h-place"><span class="pl"></span><span class="of"></span><span class="h-tag">P${v.idx + 1}</span><div class="h-gap"></div></div>
        <canvas class="mini" width="180" height="180"></canvas>
        <div class="h-lap"><div class="lab"></div><div class="val"></div><div class="tm"></div></div>
        <div class="h-speed"><div class="zone"></div><span class="num">0</span><span class="unit">KPH</span></div>
        <div class="h-bars">
          <div class="bar surge"><i></i><b>SURGE</b></div>
          <div class="bar heat"><i></i><b>HEAT</b></div>
          <div class="bar hull"><i></i><b>HULL</b></div>
        </div>
        <div class="h-msg"></div>`;
      this.hudRoot.appendChild(el);
      const q = (s) => el.querySelector(s);
      v.hud = { el, pl: q('.pl'), of: q('.of'), lapLab: q('.h-lap .lab'), lapVal: q('.h-lap .val'), tm: q('.tm'), num: q('.num'), zone: q('.zone'),
                surge: q('.surge i'), heat: q('.heat i'), heatBar: q('.heat'), hull: q('.hull i'), msg: q('.h-msg'), mini: q('.mini'), gap: q('.h-gap') };
    }
    const shared = document.createElement('div'); shared.className = 'hud-shared';
    shared.innerHTML = `<div class="feed"></div><div class="big"></div><div class="banner"></div>`;
    this.hudRoot.appendChild(shared);
    this.feed = shared.querySelector('.feed'); this.big = shared.querySelector('.big'); this.banner = shared.querySelector('.banner');
    this.shared = shared; this.feedSeen = 0; this.lastBig = '';
  }

  buildMini() {
    const t = this.race.track; let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
    for (let i = 0; i < t.n; i += 6) { minX = Math.min(minX, t.X[i]); maxX = Math.max(maxX, t.X[i]); minZ = Math.min(minZ, t.Z[i]); maxZ = Math.max(maxZ, t.Z[i]); }
    const sc = 160 / Math.max(maxX - minX, maxZ - minZ), cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    this.miniMap = (x, z) => [90 + (x - cx) * sc, 90 + (z - cz) * sc];
    const pts = []; for (let i = 0; i < t.n; i += 6) pts.push([...this.miniMap(t.X[i], t.Z[i]), t.zones[i]]);
    return pts;
  }

  drawMini(canvas, me) {
    const g = canvas.getContext('2d'); g.clearRect(0, 0, 180, 180);
    g.lineWidth = 5; g.lineCap = 'round';
    const P = this.miniPts;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      g.strokeStyle = a[2] === 'land' ? 'rgba(255,190,90,0.85)' : a[2] === 'skim' ? 'rgba(120,230,255,0.85)' : 'rgba(40,140,190,0.9)';
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    const p = {};
    for (const c of this.cars) {
      const rc = c.rc; if (rc.eliminated) continue;
      this.race.track.pos(rc.s, rc.d, p); const [x, y] = this.miniMap(p.x, p.z);
      g.fillStyle = rc === me ? '#fff' : rc.human >= 0 ? '#ffe14a' : rc.rival ? '#ff3b30' : '#11161c';
      g.strokeStyle = rc.human >= 0 ? '#000' : '#fff'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(x, y, rc === me ? 7 : rc.human >= 0 ? 5 : 3.5, 0, 6.3); g.fill(); g.stroke();
    }
  }

  updateHud() {
    const race = this.race, two = this.views.length > 1;
    for (const v of this.views) {
      const rc = v.human, h = v.hud; if (!rc || !h) continue;
      const f = Math.max(0, forwardSpeed(rc));
      h.num.textContent = Math.round(f * KPH);
      // status line: where you are, plus the systems that are quietly acting on you
      const tags = [];
      if (rc.diving) tags.push('DIVE LANE'); else if (rc.zone === 'deep') tags.push('SUBMERGED'); else if (rc.zone === 'skim') tags.push(rc.stats.cls === 'amphib' && this.race.track.dive(rc.s) > 4 ? 'SURFACE · DIVE LANES OPEN' : 'SURFACE');
      if (rc.drafting) tags.push('SLIPSTREAM'); if (rc.inKelp && rc.stats.cls !== 'amphib') tags.push('KELP DRAG');
      if (rc.ramCd > 0 && rc.wrecked <= 0) tags.push('RAM ' + rc.ramCd.toFixed(1));
      const tagText = tags.join(' · '); if (h.zone.textContent !== tagText) h.zone.textContent = tagText;
      h.zone.className = 'zone ' + rc.zone;
      h.surge.style.transform = `scaleX(${rc.surge})`;
      h.heat.style.transform = `scaleX(${rc.heat})`;
      h.heatBar.classList.toggle('hot', rc.heat > 0.75);
      h.heatBar.classList.toggle('on', rc.boosting === 2);
      h.hull.style.transform = `scaleX(${Math.max(0, rc.hull / rc.stats.hull)})`;
      h.hull.style.background = rc.hull / rc.stats.hull < 0.3 ? '#ff4030' : '';
      const n = race.racers.length;
      if (race.mode === 'timetrial') { h.pl.textContent = fmtT(rc.bestLap); h.of.textContent = ' BEST'; h.pl.classList.add('small'); }
      else if (race.mode === 'takedown') { h.pl.textContent = rc.score; h.of.textContent = ` PTS · ${ord(rc.place)}`; }
      else { h.pl.textContent = ord(rc.place); h.of.textContent = ` / ${n}`; }
      if (race.mode === 'takedown') { h.lapLab.textContent = 'TIME LEFT'; h.lapVal.textContent = fmtT(Math.max(0, race.timeLimit - race.time)); h.tm.textContent = `${rc.takedowns} takedowns`; }
      else if (race.mode === 'elimination') { h.lapLab.textContent = 'NEXT CUT'; h.lapVal.textContent = Math.max(0, race.elimAt - race.time).toFixed(1); h.tm.textContent = `${race.racers.filter(r => !r.eliminated).length} left`; }
      else { h.lapLab.textContent = 'LAP'; h.lapVal.textContent = `${Math.min(race.laps, Math.max(1, rc.lap + 1))} / ${race.laps}`; h.tm.textContent = race.state === 'racing' && rc.lap >= 0 && !rc.finished ? fmtT(race.time - rc.lapStart) : fmtT(rc.lastLap); }
      // gap to the machines either side of you on the road, in seconds at current pace
      let gapText = '';
      if ((race.mode === 'race' || race.mode === 'elimination') && race.state === 'racing' && !rc.finished && !rc.eliminated) {
        const L = race.track.length, me = rc.lap * L + rc.s, pace = Math.max(25, f);
        const ahead = race.order[rc.place - 2], behind = race.order[rc.place];
        const sec = (o) => Math.abs((o.lap * L + o.s) - me) / pace;
        if (ahead && !ahead.finished && !ahead.eliminated) gapText += `▲ ${sec(ahead).toFixed(1)}s ${ahead.name.split(' ')[0]}`;
        if (behind && !behind.eliminated) gapText += `${gapText ? '   ' : ''}▼ ${sec(behind).toFixed(1)}s ${behind.name.split(' ')[0]}`;
      }
      if (h.gap.textContent !== gapText) h.gap.textContent = gapText;
      // transient messages
      if (rc.lap !== v.lastLap && race.state === 'racing') {
        if (rc.lap === race.laps - 1 && rc.lap > 0 && race.mode === 'race') this.flash(v, 'FINAL LAP');
        else if (rc.lap > 0 && rc.lastLap && !rc.finished) this.flash(v, fmtT(rc.lastLap));
        v.lastLap = rc.lap;
      }
      let msg = v.msgT > 0 ? v.msg : '';
      if (rc.wrecked > 0) msg = rc.heat === 0 && rc.hull > 0 ? 'ENGINE BLOWN' : 'WRECKED';
      else if (rc.eliminated) msg = 'ELIMINATED';
      else if (rc.finished) msg = race.mode === 'timetrial' ? 'RUN COMPLETE' : `FINISHED ${ord(rc.place)}`;
      else if (rc.heat > 0.86) msg = 'OVERHEAT';
      if (h.msg.textContent !== msg) h.msg.textContent = msg;
      h.msg.classList.toggle('warn', rc.heat > 0.86 || rc.wrecked > 0 || rc.eliminated);
      h.el.classList.toggle('under', v.under);
      for (const e of rc.fev) {            // moments worth marking
        if (e.type === 'near') { this.flash(v, 'CLOSE! +SURGE', 0.9); this.pulse(h.el, 'fx-near'); }
        else if (e.type === 'overtake') this.pulse(h.pl, 'fx-pop');
        else if (e.type === 'finish') this.pulse(h.el, 'fx-finish');
      }
      this.drawMini(h.mini, rc);
    }
    const big = race.state === 'countdown' ? (race.countdown > 3 ? '' : String(Math.ceil(race.countdown))) : race.time < 1 ? 'GO' : '';
    if (big !== this.lastBig) { this.big.textContent = big; this.big.className = 'big ' + (big === 'GO' ? 'go' : 'pop'); void this.big.offsetWidth; this.lastBig = big; }
    while (this.feedSeen < race.feed.length) {
      const e = race.feed[this.feedSeen++]; const d = document.createElement('div'); d.textContent = e.text; this.feed.appendChild(d);
      setTimeout(() => d.remove(), 3600); while (this.feed.children.length > 3) this.feed.firstChild.remove();
    }
    this.shared.classList.toggle('two', two);
  }
  flash(v, text, t = 2) { v.msg = text; v.msgT = t; }
  pulse(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  setBanner(text) { if (this.banner) this.banner.textContent = text || ''; }

  // ---- vehicles and cameras --------------------------------------------------
  placeCar(c, dt, snap) {
    const rc = c.rc, t = this.race.track, p = this._q;
    t.pos(rc.s, rc.d, p);
    const lx = p.tz, lz = -p.tx;                       // left of travel
    const cy = Math.cos(rc.yaw), sy = Math.sin(rc.yaw);
    const fx = p.tx * cy + lx * sy, fz = p.tz * cy + lz * sy;
    const zone = t.zone(rc.s);
    const hover = (zone === 'deep' ? 1.7 : 1.25) + Math.sin(this.time * 3.1 + rc.id * 1.7) * 0.09;
    const ty = rc.diving ? SEA - 2.6 : (zone === 'skim' ? Math.max(p.y, SEA + 0.15) : p.y) + hover;      // dive lane: under the surface
    c.y = c.y == null || snap ? ty : c.y + (ty - c.y) * Math.min(1, dt * 9);
    c.pos.set(p.x, c.y, p.z); c.fwd.set(fx, 0, fz);
    const m = c.mesh, ud = m.userData;
    m.position.copy(c.pos); m.rotation.y = Math.atan2(fx, fz); m.updateMatrixWorld(true);
    const steer = rc.wrecked > 0 ? 0 : rc.input.steer;
    const k = Math.min(1, dt * 7);
    c.roll += ((steer * 0.42 * Math.min(1, Math.abs(rc.vt) / 20) + rc.vn * 0.012 * (rc.drifting ? 2 : 1) * -1) - c.roll) * k;   // no banking at a standstill
    c.pitch += ((-Math.atan(p.slope) + (rc.boosting ? -0.03 : 0) + rc.input.brake * 0.05) - c.pitch) * k;
    if (rc.wrecked > 0) { c.wreckSpin += dt * 9; ud.tilt.rotation.set(c.wreckSpin * 0.6, c.wreckSpin, c.wreckSpin * 0.8); }
    else { c.wreckSpin = 0; ud.tilt.rotation.set(c.pitch, 0, c.roll); }
    m.visible = !rc.eliminated && !(rc.wrecked > 0 && rc.wrecked < 1.9) && !this.showcase;     // the field clears off while a machine is on show
    if (rc.invuln > 0 && rc.wrecked <= 0) m.visible = Math.floor(this.time * 14) % 2 === 0;
    for (const tr of c.trails) tr.mesh.visible = tr.mesh.visible && m.visible;
    // ground shadow sits on the surface below the hull
    const gy = zone === 'skim' ? Math.max(p.y, SEA) + 0.05 : p.y + 0.06;
    ud.shadow.position.y = gy - c.y; ud.shadow.material.opacity = rc.diving ? 0 : zone === 'deep' ? 0.4 : 0.55;
    // engines: hot core, afterburner cone, light streak; all HDR so the bloom picks them up
    const boost = rc.boosting, thr = rc.input.throttle, f = Math.max(0, forwardSpeed(rc));
    const alive = rc.wrecked <= 0 && !rc.eliminated;
    const heat = boost === 2 ? 1 : boost === 1 ? 0.6 : 0.18 + thr * 0.22;
    const cr = boost === 2 ? 1.0 : boost === 1 ? 0.45 : 0.10, cg = boost === 2 ? 0.42 : boost === 1 ? 0.95 : 0.50, cb = boost === 2 ? 0.10 : 1.0;
    const sxv = c.fwd.z, szv = -c.fwd.x;
    ud.glows.forEach((g, i) => {
      const k = 1.0 + heat * 5.0;
      g.mesh.material.color.setRGB(cr * k + heat * heat * 1.5, cg * k + heat * heat * 1.5, cb * k + heat * heat * 1.5);
      g.flame.material.color.setRGB(cr * (0.35 + heat * 3.6), cg * (0.35 + heat * 3.6), cb * (0.35 + heat * 3.6));
      const len = g.r * (2.2 + thr * 3 + boost * 5.5) * (0.92 + 0.16 * Math.sin(this.time * 55 + rc.id * 3 + i));
      g.flame.scale.set(1, 1, len); g.flame.visible = alive && m.visible;
      const tr = c.trails[i];
      if (!alive || snap) tr.reset();
      this._v.copy(g.pos); ud.model.localToWorld(this._v);
      tr.mat.color.setRGB(cr * 1.6, cg * 1.6, cb * 1.6);
      tr.push(this._v.x, this._v.y, this._v.z, sxv, szv, g.r * 1.1, alive ? Math.min(1, f / 70) * (0.12 + heat * 0.6) : 0);
    });
    // wake on the sea surface
    const onSea = zone === 'skim' && !rc.diving && alive && f > 12 && m.visible;
    if (!onSea || snap) c.wake.reset();
    c.wake.push(c.pos.x + c.fwd.x * 0.6, SEA + 0.07, c.pos.z + c.fwd.z * 0.6, sxv, szv, ud.vw * 0.42, onSea ? Math.min(0.9, f / 60) : 0, 2.2);
  }

  emitFx(c, dt) {
    const rc = c.rc; if (rc.eliminated) return;
    const f = forwardSpeed(rc), zone = rc.zone, ud = c.mesh.userData, v = this._v;
    for (const e of rc.fev) {
      if (e.type === 'wreck') this.fx.explode(c.pos.x, c.pos.y, c.pos.z, zone === 'deep');
      if (e.type === 'hit') this.fx.sparks(c.pos.x, c.pos.y, c.pos.z, Math.min(9, 3 + e.power * 0.25));
      if (e.type === 'ram') this.fx.sparks(c.pos.x, c.pos.y, c.pos.z, 10);
      if (e.type === 'near') this.fx.flash(c.pos.x, c.pos.y, c.pos.z, 0.4, 0.9, 1.0, 14);
      if (e.type === 'overtake') this.fx.flash(c.pos.x, c.pos.y + 0.6, c.pos.z, 1.0, 0.85, 0.3, 18);
      if (e.type === 'lap' && rc.human >= 0 && rc.lap > 0) this.fx.flash(c.pos.x, c.pos.y + 0.6, c.pos.z, 0.5, 1.0, 0.6, 26);
      if (e.type === 'finish') this.fx.confetti(c.pos.x + c.fwd.x * 6, c.pos.y + 3, c.pos.z + c.fwd.z * 6);
    }
    if (rc.wrecked > 0) return;
    if (f > 8 && (zone === 'deep' || rc.boosting === 2) && Math.random() < 0.6) {      // bubbles underwater, embers on Overburn
      const g = ud.glows[(Math.random() * ud.glows.length) | 0];
      v.copy(g.pos); ud.model.localToWorld(v);
      this.fx.exhaust(v, c.fwd.x * f * 0.6, 0, c.fwd.z * f * 0.6, rc.boosting, zone === 'deep');
    }
    if (f > 30 && Math.random() < (zone === 'skim' ? 0.25 : 0.3)) this.fx.dust(c.pos.x - c.fwd.x * 2.5, c.pos.y - 1.2, c.pos.z - c.fwd.z * 2.5, zone);
    if (rc.scrape > 0.5 && Math.random() < 0.3) this.fx.sparks(c.pos.x, c.pos.y - 0.3, c.pos.z, 1);
  }

  updateCam(v, dt, snap) {
    const cam = v.cam;
    let c;
    if (v.human) c = this.cars[v.human.id];
    else { const order = this.race.order; c = this.cars[(order[Math.min(2, order.length - 1)] || order[0]).id]; }   // attract: follow third place
    const rc = c.rc, f = Math.max(0, forwardSpeed(rc));
    const t = this.race.track, p = t.pos(rc.s, rc.d, {});
    // aim between where the hull points and where the road goes
    // the direction is smoothed, the distance is not: a position spring would let a boosting machine run away from its camera
    // look-ahead: lean the view toward where the road is about to go, so corners open up before the machine turns
    const la = t.pos(rc.s + 16 + f * 0.4, rc.d * 0.4, {}), lax = la.x - p.x, laz = la.z - p.z, lal = Math.hypot(lax, laz) || 1;
    const want = this._v.set(c.fwd.x * 0.42 + p.tx * 0.28 + lax / lal * 0.30, 0, c.fwd.z * 0.42 + p.tz * 0.28 + laz / lal * 0.30).normalize();
    if (!v.dir || snap) v.dir = want.clone(); else v.dir.lerp(want, 1 - Math.exp(-dt * 6)).normalize();
    const dir = v.dir;
    const boost = rc.boosting === 2 ? 1 : rc.boosting === 1 ? 0.5 : rc.padT > 0 ? 0.6 : 0;
    // framed per class so every machine fills roughly a tenth of the view
    // framed on the model's real width so every class fills 10-16% of the view
    // the camera hangs back for a moment when a boost kicks in, then catches up: the machine visibly surges away
    v.lag = (v.lag || 0) + (boost * 2.0 - (v.lag || 0)) * (1 - Math.exp(-dt * (boost * 2.0 > (v.lag || 0) ? 6 : 1.6)));
    let dist = Math.min(12.5, Math.max(5.5, c.mesh.userData.vw * 3.4)) + v.lag, hgt = 1.5 + dist * 0.2;
    if (rc.diving) hgt -= 0.4;
    let tx = c.pos.x - dir.x * dist, tz = c.pos.z - dir.z * dist, ty = c.pos.y + hgt - p.slope * dist * 0.6;
    if (!v.human) { v.orbit += dt * 0.12; const a = Math.sin(v.orbit) * 0.9; const ca = Math.cos(a), sa = Math.sin(a); const ox = dir.x * ca - dir.z * sa, oz = dir.x * sa + dir.z * ca; dist = 13; tx = c.pos.x - ox * dist; tz = c.pos.z - oz * dist; ty = c.pos.y + 4.5; }
    if (!v.camPos || snap) v.camPos = new THREE.Vector3(tx, ty, tz);
    else if (v.human) { v.camPos.x = tx; v.camPos.z = tz; v.camPos.y += (ty - v.camPos.y) * (1 - Math.exp(-dt * 10)); }
    else { const k = 1 - Math.exp(-dt * 7.5); v.camPos.x += (tx - v.camPos.x) * k; v.camPos.z += (tz - v.camPos.z) * k; v.camPos.y += (ty - v.camPos.y) * (1 - Math.exp(-dt * 9)); }
    v.shake += (((rc.boosting === 2 ? 0.07 : 0) + rc.scrape * 0.12 + (f > 95 ? 0.02 : 0)) * (this.opts.shake === false ? 0 : 1) - v.shake) * Math.min(1, dt * 10);
    cam.position.copy(v.camPos);
    if (v.shake > 0.002) { cam.position.x += (Math.random() - 0.5) * v.shake; cam.position.y += (Math.random() - 0.5) * v.shake; cam.position.z += (Math.random() - 0.5) * v.shake; }
    v.look.set(c.pos.x + dir.x * 12, c.pos.y + 0.9 + p.slope * 12, c.pos.z + dir.z * 12);
    cam.lookAt(v.look);
    const fov = 62 + Math.min(1, f / 125) * 14 + boost * 9;
    cam.fov += (fov - cam.fov) * Math.min(1, dt * 5);
    v.msgT -= dt;
    const wantBlur = v.human ? Math.max(0, (f - 55) / 75) * 0.55 + boost * 0.55 : 0;
    v.blur = (v.blur || 0) + (wantBlur - (v.blur || 0)) * Math.min(1, dt * 4);
    // speed streaks
    if (f > 70 && v.human) { cam.updateMatrixWorld(); const e = cam.matrixWorld.elements; const n = boost > 0 ? 3 : 1;
      for (let i = 0; i < n; i++) this.fx.speedline(cam.position, { x: -e[8], y: -e[9], z: -e[10] }, { x: e[0], y: e[1], z: e[2] }, { x: e[4], y: e[5], z: e[6] }, cam.position.y < SEA); }
    if (cam.position.y < SEA - 0.3) this.fx.ambientBubbles(cam.position);
  }

  setShowcase(id) {
    if (id === this.showcaseId) return;
    if (this.showcase) { this.world.scene.remove(this.showcase); this.showcase = null; }
    this.showcaseId = id;
    if (id) { this.showcase = buildVehicle(id); this.showcase.userData.shadow.visible = false; for (const g of this.showcase.userData.glows) g.flame.scale.set(1, 1, g.r * 2.5); this.world.scene.add(this.showcase); }
  }

  update(dt, snap = false) {
    this.time += dt;
    for (const c of this.cars) { this.placeCar(c, dt, snap); if (!snap && !this.opts.nofx) this.emitFx(c, dt); }
    if (this.ghost) {        // replay the best lap against player one's lap clock
      const h = this.race.humans[0], tr = this.race.ghost.trace, t = this.race.track, n = tr.length / 3;
      const u = h && h.lap >= 0 && !h.finished ? (this.race.time - h.lapStart) * 20 : -1, i = Math.floor(u);
      this.ghost.visible = u >= 0 && i < n - 1 && !this.showcase;
      if (this.ghost.visible) {
        const k = u - i, s = tr[i * 3] + ((tr[i * 3 + 3] - tr[i * 3] + t.length * 1.5) % t.length - t.length * 0.5) * k, d = tr[i * 3 + 1] + (tr[i * 3 + 4] - tr[i * 3 + 1]) * k, yaw = tr[i * 3 + 2] + (tr[i * 3 + 5] - tr[i * 3 + 2]) * k;
        const p = t.pos(s, d, {}), cy = Math.cos(yaw), sy = Math.sin(yaw), fx = p.tx * cy + p.tz * sy, fz = p.tz * cy - p.tx * sy, zone = t.zone(s);
        this.ghost.position.set(p.x, (zone === 'skim' ? Math.max(p.y, SEA + 0.15) : p.y) + (zone === 'deep' ? 1.7 : 1.25), p.z); this.ghost.rotation.y = Math.atan2(fx, fz);
      }
    }
    for (const v of this.views) this.updateCam(v, dt, snap);
    this.fx.update(dt);
    if (this.showcase) {
      const cam = this.views[0].cam; cam.updateMatrixWorld();
      const e = cam.matrixWorld.elements;
      // framed on the model's own size, in the upper right: clear of the menu column and of the stats panel below
      const su = this.showcase.userData, th = Math.tan(cam.fov * Math.PI / 360), asp = cam.aspect; void CLASSES;
      const d = Math.max(su.vl, su.vw) * 2.35 / (th * asp);          // far enough that the whole machine fits as it turns
      const sx = 0.52 * d * th * asp, sy = 0.42 * d * th;             // centred in the upper right
      this.showcase.position.set(cam.position.x - e[8] * d + e[0] * sx + e[4] * sy, cam.position.y - e[9] * d + e[1] * sx + e[5] * sy, cam.position.z - e[10] * d + e[2] * sx + e[6] * sy);
      this.showcase.rotation.y = this.time * 0.6;
      this.showcase.userData.tilt.rotation.set(0.12, 0, 0.1);
    }
    if (!this.opts.attract) this.updateHud();
  }

  rects(w, h) {
    const n = this.views.length, split = this.opts.split || 'h';
    if (n === 1) return [[0, 0, w, h]];
    return split === 'v' ? [[0, 0, Math.floor(w / 2) - 1, h], [Math.ceil(w / 2) + 1, 0, Math.floor(w / 2) - 1, h]]
                         : [[0, Math.ceil(h / 2) + 1, w, Math.floor(h / 2) - 1], [0, 0, w, Math.floor(h / 2) - 1]];   // P1 on top
  }

  /** called by the post chain: draw each player's view into its rectangle of the HDR target */
  drawViews(setRect, W, H) {
    const r = this.r, rects = this.rects(W, H);
    this.views.forEach((v, i) => {
      const [x, y, vw, vh] = rects[i];
      v.cam.aspect = vw / vh; v.cam.updateProjectionMatrix();
      v.under = this.world.prepare(v.cam, this.time);
      this.world.focus(v.look.x, v.look.y, v.look.z);
      this.fx.setScale(vh);
      setRect(x, y, vw, vh);
      r.render(this.world.scene, v.cam);
      const u = this.post.grade.uniforms;
      u.uRect.value[i].set(x / W, y / H, vw / W, vh / H); u.uUnder.value[i] = v.under ? 1 : 0; u.uSpeed.value[i] = v.blur || 0;
      if (v.hud) { const s = v.hud.el.style; s.left = (x / W * 100) + '%'; s.top = ((H - y - vh) / H * 100) + '%'; s.width = (vw / W * 100) + '%'; s.height = (vh / H * 100) + '%'; }
    });
    if (this.views.length === 1) this.post.grade.uniforms.uRect.value[1].set(0, 0, 0, 0);
  }
  render() { this.post.grade.uniforms.uTime.value = this.time; this.post.render(); }
  resize() { this.post.setSize(); }

  dispose() {
    this.post.dispose();
    this.world.dispose();
    if (!this.opts.attract) this.hudRoot.innerHTML = '';
  }
}
export { MODES };
