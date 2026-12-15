// Vehicle classes, the roster, upgrades and parts. All names are original.
// w/len are the contact box of the hull core (wings and fins overhang it); the drawn machines are sized for a 1.8 m pilot
export const CLASSES = {
  skimmer: { id: 'skimmer', name: 'Skimmer',  desc: 'Skim speeder. Light and sharp, quickest across open water, fragile.',
             top: 90, accel: 35, grip: 9.2, turn: 2.25, mass: 0.7, hull: 76,  w: 2.0, len: 4.4, deepMul: 0.79, skimMul: 1.05 },
  cruiser: { id: 'cruiser', name: 'Cruiser',  desc: 'Landspeeder. Balanced, forgiving, good in a shunt.',
             top: 94, accel: 29, grip: 7.6, turn: 1.85, mass: 1.0, hull: 100, w: 2.7, len: 5.2, deepMul: 0.80, skimMul: 0.95 },
  twinjet: { id: 'twinjet', name: 'Twinjet',  desc: 'Twin-engine sled. Highest top speed, wide, heavy.',
             top: 111, accel: 25, grip: 6.4, turn: 1.6, mass: 1.5, hull: 130, w: 4.2, len: 6.0, deepMul: 0.77, skimMul: 0.94 },
  amphib:  { id: 'amphib',  name: 'Diver',    desc: 'Amphibious hull. Slower on land, fastest underwater.',
             top: 88, accel: 28, grip: 7.2, turn: 1.9, mass: 1.1, hull: 110, w: 3.1, len: 5.2, deepMul: 1.03, skimMul: 1.02 },
};
export const CLASS_IDS = Object.keys(CLASSES);

// two machines per class in this slice; m = stat multipliers over the class base
export const VEHICLES = [
  { id: 'kestrel',  cls: 'skimmer', name: 'Vantor Kestrel',   color: 0xe8552b, trim: 0x1c1f26, m: { top: 1.00, accel: 1.04, grip: 1.00, hull: 1.00 } },
  { id: 'wisp',     cls: 'skimmer', name: 'Ilex Wisp',        color: 0x3fd6c0, trim: 0x20242c, m: { top: 0.98, accel: 1.00, grip: 1.08, hull: 0.94 } },
  { id: 'meridian', cls: 'cruiser', name: 'Halden Meridian',  color: 0x2f6fe0, trim: 0xd9dde4, m: { top: 1.00, accel: 1.00, grip: 1.00, hull: 1.00 } },
  { id: 'brute',    cls: 'cruiser', name: 'Orrik Brute',      color: 0xc9a227, trim: 0x26221a, m: { top: 0.98, accel: 0.96, grip: 0.96, hull: 1.18 } },
  { id: 'sunder',   cls: 'twinjet', name: 'Kaddic Sunder',    color: 0xb8232f, trim: 0x2a2a2e, m: { top: 1.02, accel: 0.97, grip: 0.96, hull: 1.00 } },
  { id: 'longhaul', cls: 'twinjet', name: 'Tessaly Longhaul', color: 0x7a54d6, trim: 0xe6e1d5, m: { top: 0.99, accel: 1.03, grip: 1.05, hull: 1.04 } },
  { id: 'pike',     cls: 'amphib',  name: 'Maro Pike',        color: 0xf0b81e, trim: 0x10353c, m: { top: 1.00, accel: 1.00, grip: 1.00, hull: 1.00 } },
  { id: 'bulwark',  cls: 'amphib',  name: 'Deepwright Bulwark', color: 0xe07b1f, trim: 0x16323a, m: { top: 0.98, accel: 0.97, grip: 0.97, hull: 1.16 } },
];
export const vehicleById = (id) => VEHICLES.find(v => v.id === id) || VEHICLES[0];
export const vehiclesOf = (cls) => VEHICLES.filter(v => v.cls === cls);

// levelled upgrades (0..4) bought between races
export const UPGRADES = {
  engine:   { name: 'Engine',    desc: '+3% top speed per level',      cost: 300 },
  thruster: { name: 'Thrusters', desc: '+6% acceleration per level',   cost: 240 },
  vanes:    { name: 'Vanes',     desc: '+5% grip and turn per level',  cost: 240 },
  coolant:  { name: 'Coolant',   desc: '-10% Overburn heat per level', cost: 220 },
  plating:  { name: 'Plating',   desc: '+12% hull per level',          cost: 200 },
  intake:   { name: 'Intake',    desc: '+15% Surge refill per level',  cost: 220 },
};
export const UPGRADE_IDS = Object.keys(UPGRADES);
export const MAX_LEVEL = 4;

// one-off parts: a run can carry several
export const PARTS = {
  gills:    { name: 'Gill Vents',   desc: 'Halves the underwater speed penalty (no effect on Divers).', cost: 420 },
  ramplate: { name: 'Ram Plate',    desc: 'Side-rams hit 50% harder and cost you less hull.',           cost: 380 },
  slipcoil: { name: 'Slip Coil',    desc: 'Doubles the slipstream bonus behind another racer.',         cost: 360 },
  heatsink: { name: 'Heat Sink',    desc: 'Engine cools twice as fast underwater.',                     cost: 340 },
  keel:     { name: 'Keel Fins',    desc: 'Full grip in water instead of the usual float.',             cost: 360 },
};
export const PART_IDS = Object.keys(PARTS);

export const emptyLoadout = () => ({ engine: 0, thruster: 0, vanes: 0, coolant: 0, plating: 0, intake: 0, parts: [] });

/** resolved stats for a vehicle + loadout */
export function statsFor(vehicleId, loadout = emptyLoadout()) {
  const v = vehicleById(vehicleId), c = CLASSES[v.cls], L = loadout, has = (p) => (L.parts || []).includes(p);
  const vanes = 1 + 0.05 * (L.vanes || 0);
  let deepMul = c.deepMul;
  if (has('gills') && deepMul < 1) deepMul = 1 - (1 - deepMul) / 2;
  return {
    vehicle: v.id, cls: c.id,
    top: c.top * v.m.top * (1 + 0.03 * (L.engine || 0)),
    accel: c.accel * v.m.accel * (1 + 0.06 * (L.thruster || 0)),
    grip: c.grip * v.m.grip * vanes,
    turn: c.turn * vanes,
    mass: c.mass,
    hull: c.hull * v.m.hull * (1 + 0.12 * (L.plating || 0)),
    w: c.w, len: c.len, deepMul, skimMul: c.skimMul,
    heatRate: 0.25 * (1 - 0.10 * (L.coolant || 0)),
    surgeRefill: 0.05 * (1 + 0.15 * (L.intake || 0)),
    ramMul: has('ramplate') ? 1.5 : 1, ramSelf: has('ramplate') ? 0.15 : 0.3,
    draftMul: has('slipcoil') ? 2 : 1,
    deepCool: has('heatsink') ? 4.4 : 2.2,
    waterGrip: has('keel') || c.id === 'amphib' ? 1 : 0.62,
  };
}
