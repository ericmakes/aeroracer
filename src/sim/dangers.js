import { damage, O4 } from "./physics.js";

const on = (i, e) => (i > e / 2 ? i - e : i < -e / 2 ? i + e : i);
function W2(i) {
  return () => {
    ((i |= 0), (i = (i + 1831565813) | 0));
    let e = Math.imul(i ^ (i >>> 15), 1 | i);
    return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
  };
}
function Pr(i, e, t, n, s = false) {
  const a = [],
    r = i.length;
  let o = -1;
  const l = s
    ? (c) =>
        c < 220 ||
        c > r - 260 ||
        (i.ramps || []).some((h) => Math.abs(on(h.s - c, r)) < 110) ||
        i.hazards.some((h) => Math.abs(on(h.s - c, r)) < 35) ||
        n.some((h) => Math.abs(on(h - c, r)) < 130)
    : (c) =>
        c < 220 ||
        c > r - 260 ||
        (i.ramps || []).some((h) => Math.abs(on(h.s - c, r)) < 150) ||
        i.pads.some((h) => Math.abs(on(h.s - c, r)) < 70) ||
        i.hazards.some((h) => Math.abs(on(h.s - c, r)) < 60) ||
        n.some((h) => Math.abs(on(h - c, r)) < 260);
  for (let c = 0; c <= r; c += 20) {
    const h = c < r && i.zone(c) === e && !l(c);
    (h && o < 0 && (o = c), !h && o >= 0 && (c - o >= t && a.push((o + c) / 2), (o = -1)));
  }
  return a;
}
const bv = false;
export function xv(i, e, t, n) {
  const rnd = W2((e ^ 1374496523) >>> 0),
    items = [],
    r = [],
    o = i.length,
    l = t.weather;
  (rnd(), rnd(), rnd());
  const c = (g) => (g.length ? g.splice(Math.floor(rnd() * g.length), 1)[0] : null),
    h = Pr(i, "land", 120, r);
  if (n && rnd() < 1 / 3) {
    const home = c(h) ?? c(Pr(i, "land", 50, []));
    if (home != null) {
      const dir = rnd() < 0.5 ? 1 : -1,
        herd = [];
      for (let v = 0; v < 10; v++) {
        const M = {
          id: n.length,
          type: "strider",
          herd: true,
          skip: v % 5 >= 3,
          s: (home - 16 + rnd() * 32 + o) % o,
          home,
          d: 0,
          dir,
          speed: 6 + rnd() * 2.5,
          r: 1.7,
          tall: 2.2,
          away: 1e9,
          lunge: 0,
          phase: rnd() * 6.28,
          enter: v * 0.75 + rnd() * 0.5,
        };
        M.skip || (n.push(M), herd.push(M));
      }
      items.push({
        type: "stampede",
        s: home,
        herd,
        lap: Math.floor(rnd() * 2),
        state: 0,
        t: 0,
      });
    }
  }
  rnd() < 0.67;
  for (let g = 0; g < 2; g++) {
    const p = c(h);
    if (p == null) break;
    r.push(p);
    const side = rnd() < 0.5 ? 1 : -1,
      rocks = [];
    for (let M = 0; M < 4; M++)
      rocks.push({
        type: "rock",
        s: (p - 14 + M * 9 + rnd() * 4 + o) % o,
        d: 0,
        r: 2 + rnd() * 0.8,
        tall: 5,
        away: 1,
        vd: 9 + rnd() * 4,
        delay: M * 0.35 + rnd() * 0.3,
        spin: 0,
        hitT: {},
      });
    items.push({
      type: "rockfall",
      s: p,
      side,
      phase: "idle",
      t: 0,
      next: 14 + rnd() * 22,
      rocks,
    });
  }
  ((l === "storm" || (l === "rain" && rnd() < 0.5)) &&
    items.push({
      type: "bolts",
      next: 9 + rnd() * 6,
      gap: l === "storm" ? [7, 12] : [13, 21],
      marks: [],
    }),
    l !== "storm" &&
      rnd() < 0.34 &&
      i.zones.some((g) => g !== "deep") &&
      items.push({
        type: "front",
        s: 0,
        len: 220,
        speed: 26,
        on: false,
        at: 22 + rnd() * 30,
        life: 45,
      }));
  const rnd2 = W2((e ^ 795749141) >>> 0);
  (rnd2(), rnd2(), rnd2());
  const f = (g) => (g.length ? g.splice(Math.floor(rnd2() * g.length), 1)[0] : null);
  for (const g of items) g.type === "stampede" && r.push(g.s);
  if (i.biome !== "ice" && rnd2() < 0.5) {
    const g = f(Pr(i, "land", 40, r, true));
    g != null &&
      (r.push(g),
      items.push({
        type: "burrower",
        s: g,
        phase: "idle",
        t: 0,
        next: 6 + rnd2() * 10,
        worm: {
          type: "worm",
          s: g,
          d: 0,
          r: 3,
          tall: 99,
          away: 1,
          up: 0,
          hitT: {},
        },
      }));
  }
  if (rnd2() < 0.5) {
    const g = f(Pr(i, "deep", 40, r, true));
    g != null &&
      (r.push(g),
      items.push({
        type: "leviathan",
        s: g,
        next: 4 + rnd2() * 8,
        dir: 1,
        whale: {
          type: "whale",
          s: g,
          d: 0,
          r: 17,
          tall: 99,
          away: 1,
          hitT: {},
        },
      }));
  }
  if (rnd2() < 0.5) {
    const g = f(Pr(i, "land", 40, r, true));
    g != null &&
      (r.push(g),
      items.push({
        type: "swarm",
        s: g,
        next: 5 + rnd2() * 10,
        dir: 1,
        on: false,
        sw: {
          s: g,
          d: 0,
          r: 6,
          hitT: {},
        },
      }));
  }
  const rnd3 = W2((e ^ 2084213205) >>> 0);
  (rnd3(), rnd3(), rnd3());
  const m = (g) => (g.length ? g.splice(Math.floor(rnd3() * g.length), 1)[0] : null),
    b = (g, p) => {
      const x = m(Pr(i, g, p, r, true));
      return (x != null && r.push(x), x);
    };
  if (rnd3() < 0.45) {
    const g = b("land", 160);
    if (g != null) {
      const posts = [];
      for (let v = 0; v < 9; v++)
        posts.push({
          type: "post",
          s: (g - 60 + v * 15 + o) % o,
          d: 0,
          r: 0.7,
          tall: 99,
          away: 0,
          hitT: {},
        });
      const x = i.width(g) / 2;
      items.push({
        type: "gate",
        s: g,
        side: rnd3() < 0.5 ? 1 : -1,
        t: 0,
        posts,
        bar: {
          type: "bar",
          s: g,
          d: 0,
          r: x / 2 - 0.4,
          tall: 99,
          away: 0,
          hitT: {},
        },
      });
    }
  }
  if (rnd3() < 0.45) {
    const g = b("land", 140);
    g != null &&
      items.push({
        type: "tide",
        s: g,
        len: 120,
        side: rnd3() < 0.5 ? 1 : -1,
        ph: rnd3() * 16,
        level: 0,
        wetT: {},
      });
  }
  if (rnd3() < 0.45) {
    const g = b("land", 130);
    g != null &&
      items.push({
        type: "ledge",
        s: g,
        len: 110,
        side: rnd3() < 0.5 ? 1 : -1,
        wide: 6,
        uses: 0,
        state: 0,
        t: 0,
        inT: {},
        hitT: {},
      });
  }
  if (i.biome === "ice" && rnd3() < 0.6) {
    const g = b("skim", 110);
    if (g != null) {
      const floes = [];
      for (let x = 0; x < 5; x++) {
        const v = (g - 44 + x * 22 + o) % o,
          M = i.width(v) / 2 - 3;
        floes.push({
          type: "floe",
          s: v,
          d: (rnd3() * 2 - 1) * M,
          r: 3.2 + rnd3() * 1.2,
          tall: 2.5,
          away: 0,
          vd: (rnd3() < 0.5 ? 1 : -1) * (1.5 + rnd3() * 1.5),
          hitT: {},
        });
      }
      items.push({
        type: "floes",
        s: g,
        floes,
      });
    }
  }
  if (rnd3() < 0.45) {
    const g = b("land", 90);
    if (g != null) {
      const p = i.width(g) / 2 - 2.5,
        pillars = [];
      for (let v = 0; v < 3; v++)
        pillars.push({
          type: "pillar",
          s: (g + (rnd3() - 0.5) * 16 + o) % o,
          d: (v - 1) * p * 0.75 + (rnd3() - 0.5) * 3,
          r: 1.7,
          tall: 99,
          away: 1,
          up: 0,
          hitT: {},
        });
      items.push({
        type: "pillars",
        s: g,
        state: 0,
        t: 0,
        cool: 0,
        pillars,
      });
    }
  }
  return {
    items,
    rnd,
    rnd2,
    rnd3,
    obs: [],
  };
}
export function vv(i, e) {
  const t = i.dangers;
  if (!t) return;
  const { track, racers, time } = i,
    r = track.length,
    o = t.rnd;
  if (i.state !== "racing") {
    t.obs.length = 0;
    for (const f of i.creatures) t.obs.push(f);
    return;
  }
  const l = (f) => !(f.wrecked > 0 || f.eliminated || f.finished || f.diving || f.over),
    c = (text) => {
      (i.feed.push({
        t: time,
        text,
        who: -1,
      }),
        i.feed.length > 40 && i.feed.shift());
    },
    h = (f, d, m, b, danger, p = 1) => {
      if (!l(f) || f.invuln > 0 || (f.sub && track.zone(d.s) !== "deep")) return;
      const x = on(f.s - d.s, r),
        v = f.d - d.d;
      if (Math.abs(x) > (p + f.stats.len / 2) * 0.9 || Math.abs(v) > (d.r + f.stats.w / 2) * 0.9 || time - (d.hitT[f.id] || -9) < 1) return;
      d.hitT[f.id] = time;
      const M = Math.max(0, f.vt);
      (damage(f, m + M * 0.1, time, -1),
        (f.vt = -O4(M)),
        (f.vn += (v >= 0 ? 1 : -1) * 11),
        (f.scrape = 1),
        (f.scrapeSide = v >= 0 ? -1 : 1),
        f.events.push({
          type: "hit",
          power: Math.max(12, M * 0.6),
          kind: "rock",
          danger,
          solid: true,
        }));
    };
  let u = null;
  for (const f of racers) l(f) && (!u || f.progressM > u.progressM) && (u = f);
  for (const f of t.items)
    if (f.type === "rockfall") {
      const d = track.width(f.s) / 2;
      if (f.phase === "idle") ((f.next -= e), f.next <= 0 && ((f.phase = "warn"), (f.t = 1.8)));
      else if (f.phase === "warn") {
        if (((f.t -= e), f.t <= 0)) {
          ((f.phase = "fall"), (f.t = 0));
          for (const m of f.rocks) ((m.d = f.side * (d + 1.5)), (m.away = 1), (m.go = false), (m.hitT = {}));
        }
      } else {
        f.t += e;
        let m = false;
        for (const b of f.rocks)
          if (!b.done) {
            if (((m = true), !b.go))
              if (f.t >= b.delay) ((b.go = true), (b.away = 0));
              else continue;
            if (((b.d -= f.side * b.vd * e), (b.spin += (b.vd * e) / b.r), b.d * -f.side > d + 1.5)) {
              ((b.done = true), (b.away = 1));
              continue;
            }
            for (const g of racers) {
              if (!l(g) || g.invuln > 0 || g.h > 3.4 || (g.sub && track.zone(b.s) !== "deep")) continue;
              const p = on(g.s - b.s, r),
                x = g.d - b.d;
              Math.abs(p) > (b.r + g.stats.len / 2) * 0.9 ||
                Math.abs(x) > (b.r + g.stats.w / 2) * 0.9 ||
                time - (b.hitT[g.id] || -9) < 1 ||
                ((b.hitT[g.id] = time),
                damage(g, 9 + Math.max(0, g.vt) * 0.11, time, -1),
                (g.vt *= 0.55),
                (g.vn += (x >= 0 ? 1 : -1) * 8 - f.side * 4),
                (g.scrape = 1),
                (g.scrapeSide = x >= 0 ? -1 : 1),
                g.events.push({
                  type: "hit",
                  power: Math.max(12, g.vt * 0.5),
                  kind: "rock",
                  danger: "rockfall",
                }));
            }
          }
        if (!m) {
          ((f.phase = "idle"), (f.next = 24 + o() * 24));
          for (const b of f.rocks) b.done = false;
        }
      }
    } else if (f.type === "geyser")
      for (const d of f.vents) {
        const m = (time + d.ph) % f.period;
        if (((d.on = m < 1.1 ? 1 : m < 2.3 ? 2 : 0), (d.away = d.on ? 0 : 1), d.on === 2))
          for (const b of racers) {
            if (!l(b) || b.sub || b.h > 7) continue;
            const g = on(b.s - d.s, r),
              p = b.d - d.d;
            Math.abs(g) > d.r + b.stats.len / 2 ||
              Math.abs(p) > d.r + b.stats.w / 2 ||
              time - (d.hitT[b.id] || -9) < 2.5 ||
              ((d.hitT[b.id] = time),
              (b.vh = Math.max(b.vh, 9.5)),
              (b.h = Math.max(b.h, 1e-3)),
              (b.heat = Math.min(0.99, b.heat + 0.2)),
              b.events.push({
                type: "geyser",
              }));
          }
      }
    else if (f.type === "bolts") {
      if (((f.next -= e), f.next <= 0)) {
        f.next = f.gap[0] + o() * (f.gap[1] - f.gap[0]);
        const d = racers.filter(l);
        if (d.length) {
          const m = d[Math.floor(o() * d.length)],
            b = (m.s + 110 + o() * 70 + Math.max(0, m.vt) * 1) % r,
            g = track.width(b) / 2 - 2;
          track.zone(b) !== "deep" &&
            f.marks.push({
              s: b,
              d: Math.max(-g, Math.min(g, m.d + (o() - 0.5) * 8)),
              r: 5.5,
              t: 1.6,
              flash: 0,
            });
        }
      }
      for (const d of f.marks)
        if (d.t > 0) {
          if (((d.t -= e), d.t <= 0)) {
            ((d.flash = 0.3), (i.strikeN = (i.strikeN || 0) + 1));
            for (const m of racers) {
              if (!l(m) || m.sub || m.invuln > 0 || m.h > 3 || m.shieldT > 0) continue;
              const b = on(m.s - d.s, r),
                g = m.d - d.d;
              Math.hypot(b, g) > d.r + 1 ||
                ((m.stun = Math.max(m.stun, 1.3)),
                (m.vt *= 0.8),
                (m.heat = Math.min(0.99, m.heat + 0.1)),
                damage(m, 6, time, -1),
                m.events.push({
                  type: "struck",
                }));
            }
          }
        } else d.flash -= e;
      f.marks = f.marks.filter((d) => d.t > 0 || d.flash > 0);
    } else if (f.type === "front")
      (!f.on && !f.gone && time >= f.at && u && ((f.on = true), (f.s = (u.s + 520) % r), (f.t = 0), c("STORM FRONT AHEAD")),
        f.on && ((f.t += e), (f.s = (f.s - f.speed * e + r) % r), f.t > f.life && ((f.on = false), (f.gone = true))));
    else if (f.type === "stampede") {
      if (f.state === 0 && u && u.lap >= Math.min(f.lap, i.laps - 1)) {
        const d = on(f.s - u.s, r);
        if (d > 150 && d < 330) {
          ((f.state = 1), (f.t = 0), c("STAMPEDE AHEAD"));
          for (const m of i.humans)
            m.events.push({
              type: "stampede",
            });
        }
      }
      if (f.state === 1) {
        f.t += e;
        let d = 0;
        for (const m of f.herd) {
          const b = track.width(m.s) / 2 - 1.6;
          if (!m.gone) {
            if ((d++, !m.in)) {
              f.t >= m.enter && ((m.in = true), (m.away = 0), (m.d = -m.dir * b));
              continue;
            }
            (m.away > 0 || m.d * m.dir >= b - 0.4) && ((m.gone = true), (m.away = 1e9));
          }
        }
        d || (f.state = 2);
      }
    } else if (f.type === "burrower") {
      const d = f.worm,
        m = track.width(f.s) / 2 - 3;
      if (f.phase === "idle")
        ((f.next -= e),
          f.next <= 0 &&
            racers.some((b) => {
              if (!l(b)) return false;
              const g = on(f.s - b.s, r);
              return g > 120 && g < 260;
            }) &&
            ((f.phase = "warn"), (f.t = 1.6), (d.d = (t.rnd2() * 2 - 1) * m), (d.away = 0), (d.up = 0), (d.hitT = {})));
      else if (f.phase === "warn") ((f.t -= e), f.t <= 0 && ((f.phase = "up"), (f.t = 0)));
      else if (f.phase === "up") {
        if (((f.t += e), (d.up = Math.min(1, f.t / 0.45)), f.t > 3.2 && ((f.phase = "sink"), (f.t = 0)), d.up > 0.5))
          for (const b of racers) {
            if (!l(b) || b.invuln > 0 || b.h > 7 || b.sub) continue;
            const g = on(b.s - d.s, r),
              p = b.d - d.d;
            Math.abs(g) > (d.r + b.stats.len / 2) * 0.9 ||
              Math.abs(p) > (d.r + b.stats.w / 2) * 0.9 ||
              time - (d.hitT[b.id] || -9) < 1 ||
              ((d.hitT[b.id] = time),
              damage(b, 10 + Math.max(0, b.vt) * 0.11, time, -1),
              (b.vt *= 0.5),
              (b.vn += (p >= 0 ? 1 : -1) * 9),
              (b.scrape = 1),
              (b.scrapeSide = p >= 0 ? -1 : 1),
              b.events.push({
                type: "hit",
                power: Math.max(12, b.vt * 0.5),
                kind: "rock",
                danger: "burrower",
              }));
          }
      } else ((f.t += e), (d.up = Math.max(0, 1 - f.t / 0.8)), f.t > 0.8 && ((f.phase = "idle"), (d.away = 1), (f.next = 14 + t.rnd2() * 18)));
    } else if (f.type === "leviathan") {
      const d = f.whale,
        m = track.width(f.s) / 2;
      if (d.away > 0)
        ((f.next -= e),
          f.next <= 0 &&
            racers.some((b) => {
              if (!l(b)) return false;
              const g = on(f.s - b.s, r);
              return g > 150 && g < 380;
            }) &&
            ((f.dir = t.rnd2() < 0.5 ? 1 : -1), (d.d = -f.dir * (m + 26)), (d.away = 0), (d.hitT = {})));
      else {
        ((d.d += f.dir * 4.5 * e), d.d * f.dir > m + 26 && ((d.away = 1), (f.next = 16 + t.rnd2() * 20)));
        for (const b of racers) {
          if (!l(b) || b.invuln > 0 || track.zone(b.s) !== "deep") continue;
          const g = on(b.s - d.s, r),
            p = b.d - d.d;
          Math.abs(g) > 5.7 + b.stats.len / 2 ||
            Math.abs(p) > d.r + b.stats.w / 2 ||
            time - (d.hitT[b.id] || -9) < 1.2 ||
            ((d.hitT[b.id] = time),
            damage(b, 8 + Math.max(0, b.vt) * 0.08, time, -1),
            (b.vt *= 0.6),
            (b.vn += (p >= 0 ? 1 : -1) * 6),
            b.events.push({
              type: "hit",
              power: Math.max(12, b.vt * 0.5),
              kind: "hull",
              danger: "leviathan",
            }));
        }
      }
    } else if (f.type === "swarm") {
      const d = f.sw,
        m = track.width(f.s) / 2;
      if (!f.on)
        ((f.next -= e),
          f.next <= 0 &&
            racers.some((b) => {
              if (!l(b)) return false;
              const g = on(f.s - b.s, r);
              return g > 120 && g < 300;
            }) &&
            ((f.on = true), (f.dir = t.rnd2() < 0.5 ? 1 : -1), (d.d = -f.dir * (m + 7)), (d.hitT = {})));
      else {
        ((d.d += f.dir * 6 * e), d.d * f.dir > m + 7 && ((f.on = false), (f.next = 16 + t.rnd2() * 18)));
        for (const b of racers) {
          if (!l(b) || b.sub || b.h > 9) continue;
          const g = on(b.s - d.s, r),
            p = b.d - d.d;
          Math.hypot(g, p) > d.r + 1 ||
            time - (d.hitT[b.id] || -9) < 1.5 ||
            ((d.hitT[b.id] = time),
            (b.vt *= 0.9),
            b.invuln > 0 || damage(b, 1.5, time, -1),
            b.events.push({
              type: "swarm",
            }));
        }
      }
    } else if (f.type === "gate") {
      f.t += e;
      const d = f.t % 18;
      (d < e && (f.side = -f.side), (f.warn = d > 15));
      const m = track.width(f.s) / 2;
      f.bar.d = (f.side * m) / 2;
      for (const b of racers) h(b, f.bar, 8, 0.45, "gate", 1.2);
    } else if (f.type === "tide") {
      if (((f.level = Math.max(0, Math.sin(((time + f.ph) / 16) * 6.2832))), f.level > 0.45))
        for (const d of racers) {
          if (!l(d) || d.sub || d.h > 1.6) continue;
          const m = on(d.s - f.s, r);
          Math.abs(m) > f.len / 2 ||
            d.d * f.side < 0 ||
            ((d.vt -= d.vt * 1.1 * f.level * e),
            time - (f.wetT[d.id] || -9) > 0.5 &&
              ((f.wetT[d.id] = time),
              d.events.push({
                type: "tide",
              })));
        }
    } else if (f.type === "ledge") {
      const d = track.width(f.s) / 2;
      f.state === 1 && ((f.t -= e), f.t <= 0 && (f.state = 2));
      for (const m of racers) {
        if (!l(m) || m.sub || m.h > 2.2) continue;
        const b = on(m.s - f.s, r);
        if (!(Math.abs(b) < f.len / 2 && m.d * f.side > d - f.wide)) {
          f.inT[m.id] = false;
          continue;
        }
        f.state < 2
          ? ((m.vt += 16 * e), f.inT[m.id] || ((f.inT[m.id] = true), f.uses++, f.uses >= 3 && f.state === 0 && ((f.state = 1), (f.t = 1.5))))
          : time - (f.hitT[m.id] || -9) > 1.5 &&
            !(m.invuln > 0) &&
            ((f.hitT[m.id] = time),
            damage(m, 7, time, -1),
            (m.vt *= 0.6),
            (m.vn -= f.side * 7),
            (m.scrape = 1),
            (m.scrapeSide = f.side > 0 ? 1 : -1),
            m.events.push({
              type: "hit",
              power: Math.max(12, m.vt * 0.5),
              kind: "rock",
              danger: "ledge",
            }));
      }
    } else if (f.type === "floes")
      for (const d of f.floes) {
        const m = track.width(d.s) / 2 - 2;
        ((d.d += d.vd * e), Math.abs(d.d) > m && ((d.d = Math.sign(d.d) * m), (d.vd = -d.vd)));
        for (const b of racers) b.h > 2.4 || h(b, d, 5, 0.65, "floe");
      }
    else if (f.type === "pillars") {
      if (
        (f.cool > 0 && (f.cool -= e),
        f.state === 0 &&
          f.cool <= 0 &&
          racers.some((d) => {
            if (!l(d)) return false;
            const m = on(f.s - d.s, r);
            return m > 140 && m < 160;
          }))
      ) {
        ((f.state = 1), (f.t = 1.2));
        for (const d of f.pillars) ((d.away = 0), (d.up = 0), (d.hitT = {}));
      } else if (f.state === 1) ((f.t -= e), f.t <= 0 && ((f.state = 2), (f.t = 7)));
      else if (f.state === 2) {
        f.t -= e;
        for (const d of f.pillars) {
          d.up = Math.min(1, d.up + e / 0.35);
          for (const m of racers) h(m, d, 6, 0.5, "pillar");
        }
        f.t <= 0 && (f.state = 3);
      } else if (f.state === 3) {
        let d = true;
        for (const m of f.pillars) ((m.up = Math.max(0, m.up - e / 0.8)), m.up > 0 && (d = false));
        if (d) {
          ((f.state = 0), (f.cool = 20));
          for (const m of f.pillars) m.away = 1;
        }
      }
    }
  t.obs.length = 0;
  for (const f of i.creatures) t.obs.push(f);
  for (const f of t.items)
    if (f.type === "rockfall") for (const d of f.rocks) t.obs.push(d);
    else if (f.type === "geyser") for (const d of f.vents) t.obs.push(d);
    else if (f.type === "burrower") t.obs.push(f.worm);
    else if (f.type === "leviathan") t.obs.push(f.whale);
    else if (f.type === "gate") t.obs.push(f.bar);
    else if (f.type === "floes") for (const d of f.floes) t.obs.push(d);
    else if (f.type === "pillars") {
      if (f.state === 2) for (const d of f.pillars) t.obs.push(d);
    } else
      f.type === "ledge" &&
        f.state === 2 &&
        (f.ob ||
          (f.ob = {
            type: "rubble",
            s: f.s,
            d: f.side * (track.width(f.s) / 2 - f.wide / 2),
            r: f.wide / 2,
            tall: 99,
            away: 0,
          }),
        t.obs.push(f.ob));
}
export function ed(i, e) {
  const t = i.dangers;
  if (!t) return 0;
  for (const n of t.items)
    if (n.type === "front" && n.on) {
      const s = i.track.length;
      let a = on(e - n.s, s);
      return (a < 0 || a > n.len ? 0 : Math.min(1, a / 40, (n.len - a) / 40)) * Math.min(1, n.t / 2, (n.life - n.t) / 3);
    }
  return 0;
}
