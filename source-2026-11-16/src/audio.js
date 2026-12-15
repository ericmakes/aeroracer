// Synthesised audio: engine drones per player, boost roar, impacts, UI blips.
let ctx = null, master = null, noiseBuf = null;
const engines = [];
let volume = 0.7;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = volume;
  const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function setVolume(v) { volume = v; if (master) master.gain.value = v; }

function makeEngine(pan) {
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  const n = ctx.createBufferSource(), ng = ctx.createGain(), nf = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  o1.type = 'sawtooth'; o2.type = 'square'; lp.type = 'lowpass'; lp.frequency.value = 600; g.gain.value = 0;
  n.buffer = noiseBuf; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.7; ng.gain.value = 0;
  o1.connect(lp); o2.connect(lp); lp.connect(g); n.connect(nf); nf.connect(ng);
  if (p) { p.pan.value = pan; g.connect(p); ng.connect(p); p.connect(master); } else { g.connect(master); ng.connect(master); }
  o1.start(); o2.start(); n.start();
  return { o1, o2, lp, g, ng, nf };
}
export function startEngines(n) {
  stopEngines(); if (!ctx) return;
  for (let i = 0; i < n; i++) engines.push(makeEngine(n === 1 ? 0 : i === 0 ? -0.45 : 0.45));
}
export function stopEngines() { for (const e of engines) { try { e.o1.stop(); e.o2.stop(); } catch { /* already stopped */ } e.g.disconnect(); e.ng.disconnect(); } engines.length = 0; }
export function setEngine(i, speed, throttle, boost, under, alive) {
  const e = engines[i]; if (!e || !ctx) return; const t = ctx.currentTime;
  const f = 48 + speed * 1.55 + boost * 26;
  e.o1.frequency.setTargetAtTime(f, t, 0.05); e.o2.frequency.setTargetAtTime(f * 0.503, t, 0.05);
  e.lp.frequency.setTargetAtTime((under ? 260 : 520) + speed * (under ? 3 : 9) + throttle * 300, t, 0.08);
  e.g.gain.setTargetAtTime(alive ? 0.045 + throttle * 0.035 : 0, t, 0.08);
  e.nf.frequency.setTargetAtTime(under ? 320 : 700 + speed * 14, t, 0.1);
  e.ng.gain.setTargetAtTime(alive ? Math.min(0.2, speed * 0.0011 + boost * 0.07) : 0, t, 0.1);
}

function tone(freq, dur, type = 'sine', vol = 0.2, slide = 0) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function burst(dur, freq, vol) {
  if (!ctx) return; const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  n.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(60, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  n.connect(f); f.connect(g); g.connect(master); n.start(t, Math.random()); n.stop(t + dur + 0.02);
}
export const sfx = {
  move: () => tone(520, 0.05, 'triangle', 0.08), select: () => { tone(660, 0.07, 'triangle', 0.12); tone(990, 0.1, 'triangle', 0.1); }, back: () => tone(300, 0.08, 'triangle', 0.1),
  deny: () => tone(140, 0.16, 'square', 0.08), count: () => tone(440, 0.14, 'square', 0.12), go: () => tone(880, 0.5, 'square', 0.14),
  hit: (p = 1) => burst(0.22, 900, Math.min(0.5, 0.15 + p * 0.02)), wreck: () => { burst(1.1, 1600, 0.6); tone(90, 0.8, 'sawtooth', 0.25, -60); },
  pad: () => tone(500, 0.35, 'sawtooth', 0.1, 900), ram: () => burst(0.14, 2400, 0.22), lap: () => { tone(700, 0.1, 'square', 0.1); tone(1050, 0.18, 'square', 0.1); },
  warn: () => tone(1250, 0.07, 'square', 0.1), finish: () => { tone(523, 0.12, 'square', 0.12); setTimeout(() => tone(659, 0.12, 'square', 0.12), 120); setTimeout(() => tone(784, 0.3, 'square', 0.12), 240); },
  out: () => tone(200, 0.5, 'sawtooth', 0.14, -120),
  near: () => tone(900, 0.12, 'triangle', 0.12, 700), overtake: () => { tone(660, 0.07, 'square', 0.08); setTimeout(() => tone(990, 0.12, 'square', 0.08), 70); },
  buy: () => { tone(880, 0.08, 'triangle', 0.12); tone(1320, 0.16, 'triangle', 0.12); }, splash: () => burst(0.5, 3000, 0.25),
};

// ---- music -------------------------------------------------------------------
// Synthesised, no samples: kick, hat, bass line and an arpeggio in D minor, scheduled
// on the audio clock. Underwater the whole bus is low-passed; boosting opens it up.
let mus = null;
const N = (semi) => 73.42 * Math.pow(2, semi / 12);          // D2 upward
const PROG = [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9], [-5, -1, 2, 7]];   // Dm7, Bbmaj7, C6, A7 (roots relative to D)
export function startMusic(kind = 'race') {
  if (!ctx) return; stopMusic();
  const bus = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'menu' ? 1400 : 9000; bus.gain.value = 0;
  bus.connect(lp); lp.connect(master); bus.gain.setTargetAtTime(kind === 'menu' ? 0.16 : 0.24, ctx.currentTime, 0.8);
  mus = { kind, bus, lp, step: 0, next: ctx.currentTime + 0.1, bpm: kind === 'menu' ? 96 : 132, timer: 0, drive: 0 };
  mus.timer = setInterval(schedule, 60);
}
export function stopMusic() { if (!mus) return; clearInterval(mus.timer); const b = mus.bus; b.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(() => b.disconnect(), 900); mus = null; }
/** under: any player submerged; drive 0..1: how hard the players are pushing */
export function setMusic(under, drive) { if (!mus || !ctx) return; if (!Number.isFinite(drive)) drive = 0; mus.drive = drive; mus.lp.frequency.setTargetAtTime(under ? 520 : mus.kind === 'menu' ? 1400 : 2600 + drive * 9000, ctx.currentTime, 0.25); }
function voice(type, f, t, dur, vol, cut, slide = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
  fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(Math.max(80, cut * 0.25), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(fl); fl.connect(g); g.connect(mus.bus); o.start(t); o.stop(t + dur + 0.03);
}
function hat(t, vol, dur = 0.04) {
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(g); g.connect(mus.bus); n.start(t, Math.random()); n.stop(t + dur + 0.02);
}
function schedule() {
  if (!mus || !ctx) return;
  const sixteenth = 60 / mus.bpm / 4;
  while (mus.next < ctx.currentTime + 0.18) {
    const s = mus.step, t = mus.next, bar = Math.floor(s / 16) % 4, i = s % 16, ch = PROG[bar], race = mus.kind === 'race';
    if (race) {
      if (i % 4 === 0) voice('sine', 150, t, 0.16, 0.9, 400, 42);                                   // kick
      if (i % 4 === 2) hat(t, 0.16 + mus.drive * 0.1); else if (i % 2 === 1 && mus.drive > 0.35) hat(t, 0.07, 0.025);
      if (i === 4 || i === 12) { hat(t, 0.22, 0.12); voice('triangle', 190, t, 0.1, 0.25, 900, 120); }   // snare-ish
      if ([0, 3, 6, 8, 11, 14].includes(i)) voice('sawtooth', N(ch[0]), t, sixteenth * 1.7, 0.42, 500 + mus.drive * 900);   // bass
      voice('square', N(ch[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]] + 24), t, sixteenth * 0.9, 0.07 + mus.drive * 0.05, 1800 + mus.drive * 2600);   // arp
      if (i === 0) for (const n of ch) voice('sawtooth', N(n + 12), t, sixteenth * 15, 0.035, 900);    // pad
    } else {
      if (i === 0) for (const n of ch) voice('sawtooth', N(n + 12), t, sixteenth * 16, 0.06, 700);
      if (i % 4 === 0) voice('triangle', N(ch[(s / 4) % 4 | 0] + 24), t, sixteenth * 3.5, 0.09, 1600);
      if (i % 8 === 0) voice('sine', N(ch[0]), t, sixteenth * 7, 0.3, 300);
    }
    mus.step++; mus.next += sixteenth;
  }
}
