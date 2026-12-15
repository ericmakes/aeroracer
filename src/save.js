const Rp = "tidebreak_save_v1";
export const defaults = () => ({
  marks: 0,
  unlocked: ["kestrel", "petrel", "meridian", "sunder", "pike"],
  best: {},
  ghosts: {},
  medals: {},
  runsWon: 0,
  run: null,
  settings: {
    split: "h",
    volume: 0.7,
    difficulty: "normal",
    shake: true,
  },
  events: 0,
});
let Oi = defaults();
export function kT() {
  try {
    const i = localStorage.getItem(Rp);
    if (i) {
      const e = JSON.parse(i);
      Oi = {
        ...defaults(),
        ...e,
        settings: {
          ...defaults().settings,
          ...(e.settings || {}),
        },
      };
      for (const t of defaults().unlocked) Oi.unlocked.includes(t) || Oi.unlocked.push(t);
    }
  } catch {
    Oi = defaults();
  }
  return Oi;
}
export function bt() {
  try {
    localStorage.setItem(Rp, JSON.stringify(Oi));
  } catch {}
}
export const store = () => Oi;
export function LT() {
  ((Oi = defaults()), bt());
}
export const dh = 2;
export function PT(i, e) {
  return e && (!Oi.best[i] || e < Oi.best[i]) ? ((Oi.best[i] = e), bt(), true) : false;
}
