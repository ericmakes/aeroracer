// Persistent progress in localStorage. Everything degrades to defaults if
// storage is unavailable.
const KEY = 'tidebreak_save_v1';
const defaults = () => ({
  marks: 0, unlocked: ['kestrel', 'meridian', 'sunder', 'pike'], best: {}, ghosts: {}, medals: {}, runsWon: 0,
  run: null, settings: { split: 'h', volume: 0.7, difficulty: 'normal', shake: true }, events: 0,
});
let data = defaults();
export function loadSave() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const p = JSON.parse(raw); data = { ...defaults(), ...p, settings: { ...defaults().settings, ...(p.settings || {}) } }; } } catch { data = defaults(); }
  return data;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage unavailable */ } }
export const store = () => data;
export function resetSave() { data = defaults(); save(); }
export const UNLOCK_COST = 2;
export function recordBest(trackKey, lap) {
  if (!lap) return false;
  if (!data.best[trackKey] || lap < data.best[trackKey]) { data.best[trackKey] = lap; save(); return true; }
  return false;
}
