export const CLASSES = {
  bike: {
    id: "bike",
    name: "Needle",
    desc: "Speeder bike. Sharp, quick off the line, fragile.",
    top: 90,
    accel: 36,
    grip: 9.5,
    turn: 2.35,
    mass: 0.7,
    hull: 82,
    w: 1.6,
    len: 3.8,
    deepMul: 0.79,
    skimMul: 0.94,
  },
  skimmer: {
    id: "skimmer",
    name: "Skimmer",
    desc: "Skim speeder. Light and sharp, quickest across open water, fragile.",
    top: 92,
    accel: 32,
    grip: 8.6,
    turn: 2.1,
    mass: 0.8,
    hull: 84,
    w: 2.4,
    len: 4.8,
    deepMul: 0.78,
    skimMul: 1.06,
  },
  cruiser: {
    id: "cruiser",
    name: "Cruiser",
    desc: "Landspeeder. Balanced, forgiving, good in a shunt.",
    top: 94,
    accel: 29,
    grip: 7.6,
    turn: 1.85,
    mass: 1,
    hull: 100,
    w: 2.7,
    len: 5.2,
    deepMul: 0.8,
    skimMul: 0.95,
  },
  twinjet: {
    id: "twinjet",
    name: "Twinjet",
    desc: "Twin-engine sled. Highest top speed, wide, heavy.",
    top: 111,
    accel: 25,
    grip: 6.4,
    turn: 1.6,
    mass: 1.5,
    hull: 130,
    w: 4.2,
    len: 6,
    deepMul: 0.77,
    skimMul: 0.94,
  },
  amphib: {
    id: "amphib",
    name: "Diver",
    desc: "Amphibious hull. Slower on land, fastest underwater.",
    top: 88,
    accel: 28,
    grip: 7.2,
    turn: 1.9,
    mass: 1.1,
    hull: 110,
    w: 3.1,
    len: 5.2,
    deepMul: 1.12,
    skimMul: 1.02,
  },
};
export const CLASS_IDS = Object.keys(CLASSES);
export const VEHICLES = [
  {
    id: "kestrel",
    size: {
      w: 1.69,
      len: 4.64,
    },
    body: {
      cg: [0.05, 0.55],
      f: 3.2,
      z: 0.55,
      roll: 1.25,
      pitch: 0.9,
      yaw: 0.5,
    },
    cls: "bike",
    name: "Vantor Kestrel",
    color: 15226155,
    trim: 1842982,
    m: {
      top: 1.026,
      accel: 1.028,
      grip: 1,
      hull: 1,
    },
  },
  {
    id: "wisp",
    size: {
      w: 2.05,
      len: 3.65,
    },
    body: {
      cg: [-0.05, 0.5],
      f: 3.6,
      z: 0.6,
      roll: 1.35,
      pitch: 0.8,
      yaw: 0.6,
    },
    cls: "bike",
    name: "Ilex Wisp",
    color: 4183744,
    trim: 2106412,
    m: {
      top: 1.02,
      accel: 0.995,
      grip: 1.08,
      hull: 0.94,
    },
  },
  {
    id: "petrel",
    size: {
      w: 3.25,
      len: 5.74,
    },
    body: {
      cg: [-0.22, 0.35],
      f: 2.4,
      z: 0.5,
      roll: 1.1,
      pitch: 1.3,
      yaw: 0.8,
    },
    cls: "skimmer",
    name: "Corvane Petrel",
    color: 1685224,
    trim: 1712168,
    m: {
      top: 0.951,
      accel: 0.986,
      grip: 1.04,
      hull: 0.96,
    },
  },
  {
    id: "skate",
    size: {
      w: 3.41,
      len: 6.85,
    },
    body: {
      cg: [-0.15, 0.4],
      f: 2.2,
      z: 0.55,
      roll: 1,
      pitch: 1.15,
      yaw: 0.9,
    },
    cls: "skimmer",
    name: "Halcyon Skate",
    color: 15223434,
    trim: 2237998,
    m: {
      top: 0.962,
      accel: 0.934,
      grip: 0.98,
      hull: 1.1,
    },
  },
  {
    id: "meridian",
    size: {
      w: 3.95,
      len: 6.85,
    },
    body: {
      cg: [0, 0.6],
      f: 1.9,
      z: 0.6,
      roll: 0.8,
      pitch: 1,
      yaw: 0.7,
    },
    cls: "cruiser",
    name: "Halden Meridian",
    color: 3108832,
    trim: 14278116,
    m: {
      top: 1.03,
      accel: 1.015,
      grip: 1,
      hull: 1,
    },
  },
  {
    id: "brute",
    size: {
      w: 3.1,
      len: 7.07,
    },
    body: {
      cg: [0.08, 0.7],
      f: 1.6,
      z: 0.5,
      roll: 0.7,
      pitch: 1.1,
      yaw: 0.9,
    },
    cls: "cruiser",
    name: "Orrik Brute",
    color: 13214247,
    trim: 2499098,
    m: {
      top: 1.043,
      accel: 0.993,
      grip: 0.96,
      hull: 1.18,
    },
  },
  {
    id: "sunder",
    size: {
      w: 4.31,
      len: 7.51,
    },
    body: {
      cg: [0.28, 0.5],
      f: 1.4,
      z: 0.45,
      roll: 0.6,
      pitch: 1.2,
      yaw: 1.3,
    },
    cls: "twinjet",
    name: "Kaddic Sunder",
    color: 12067631,
    trim: 2763310,
    m: {
      top: 0.992,
      accel: 0.987,
      grip: 0.96,
      hull: 1,
    },
  },
  {
    id: "longhaul",
    size: {
      w: 5.62,
      len: 8.84,
    },
    body: {
      cg: [0.22, 0.6],
      f: 1.25,
      z: 0.5,
      roll: 0.55,
      pitch: 1.1,
      yaw: 1.4,
    },
    cls: "twinjet",
    name: "Tessaly Longhaul",
    color: 8017110,
    trim: 15131093,
    m: {
      top: 0.945,
      accel: 1.027,
      grip: 1.05,
      hull: 1.04,
    },
  },
  {
    id: "pike",
    size: {
      w: 5.09,
      len: 7.29,
    },
    body: {
      cg: [-0.05, 0.3],
      f: 1.8,
      z: 0.7,
      roll: 0.75,
      pitch: 0.8,
      yaw: 0.6,
    },
    cls: "amphib",
    name: "Maro Pike",
    color: 15775774,
    trim: 1062204,
    m: {
      top: 1.008,
      accel: 1.012,
      grip: 1,
      hull: 1,
    },
  },
  {
    id: "bulwark",
    size: {
      w: 4.43,
      len: 5.41,
    },
    body: {
      cg: [0, 0.35],
      f: 1.5,
      z: 0.75,
      roll: 0.6,
      pitch: 0.75,
      yaw: 0.6,
    },
    cls: "amphib",
    name: "Deepwright Bulwark",
    color: 14711583,
    trim: 1454650,
    m: {
      top: 1.017,
      accel: 1,
      grip: 0.97,
      hull: 1.16,
    },
  },
  {
    id: "toot",
    body: {
      cg: [0, 0.3],
      f: 3.8,
      z: 0.5,
      roll: 1.3,
      pitch: 1,
      yaw: 0.5,
    },
    cls: "bike",
    name: "Toot Toot",
    color: 16748480,
    trim: 9429192,
    secret: true,
    size: {
      w: 1,
      len: 1.6,
    },
    m: {
      top: 1.026,
      accel: 1.008,
      grip: 1.04,
      hull: 1.06,
    },
  },
];
const oi = (i, e, t, color, size) => {
  const a = VEHICLES.find((r) => r.id === i);
  VEHICLES.push({
    id: e,
    air: true,
    secret: true,
    cls: a.cls,
    name: t,
    color,
    trim: 2237998,
    size,
    body: {
      ...a.body,
    },
    m: {
      ...a.m,
    },
  });
};
oi("kestrel", "air_p51", "Laminar Escort", 10134426, {
  w: 2.94,
  len: 3.94,
});
oi("kestrel", "air_bf109", "Inline Interceptor", 7309898, {
  w: 2.97,
  len: 4.23,
});
oi("kestrel", "air_spit", "Elliptic Fighter", 5922634, {
  w: 2.97,
  len: 3.99,
});
oi("kestrel", "air_mig21", "Delta Dart", 12106944, {
  w: 2.12,
  len: 5.59,
});
oi("petrel", "air_f4", "Twin-seat Interceptor", 10127962, {
  w: 3.47,
  len: 6.69,
});
oi("petrel", "air_sr71", "High-altitude Recon", 1842466, {
  w: 3.52,
  len: 8,
});
oi("meridian", "air_a10", "Tank Buster", 4869973, {
  w: 4.81,
  len: 6.39,
});
oi("meridian", "air_c47", "Twin Transport", 8161852, {
  w: 5.02,
  len: 5.16,
});
oi("sunder", "air_b17", "Heavy Bomber", 5204538, {
  w: 5.8,
  len: 6.17,
});
oi("sunder", "air_b737", "Narrow-body Liner", 15658734, {
  w: 5.38,
  len: 8.79,
});
oi("sunder", "air_b787", "Wide-body Liner", 15921906, {
  w: 5.74,
  len: 7.98,
});
oi("petrel", "air_f22", "Stealth Fighter", 9278361, {
  w: 3.84,
  len: 6.81,
});
oi("sunder", "air_concorde", "Supersonic Liner", 15263978, {
  w: 3.59,
  len: 9.27,
});
oi("sunder", "air_b2", "Flying Wing", 2763824, {
  w: 6.22,
  len: 3.51,
});
for (const i of ["air_p51", "air_bf109", "air_spit", "air_mig21"]) {
  const e = VEHICLES.find((t) => t.id === i);
  e.m = {
    ...e.m,
    hull: e.m.hull * 1.3,
  };
}
export const Kr = VEHICLES.filter((i) => i.air).map((i) => i.id);
export const ov = {
  toottoot: "toot",
  wingsup: "hangar",
};
export const Ci = (i) => VEHICLES.find((e) => e.id === i) || VEHICLES[0];
export const UPGRADES = {
  engine: {
    name: "Engine",
    desc: "+3% top speed per level",
    cost: 300,
  },
  thruster: {
    name: "Thrusters",
    desc: "+6% acceleration per level",
    cost: 240,
  },
  vanes: {
    name: "Vanes",
    desc: "+5% grip and turn per level",
    cost: 240,
  },
  coolant: {
    name: "Coolant",
    desc: "-10% Overburn heat per level",
    cost: 220,
  },
  plating: {
    name: "Plating",
    desc: "+12% hull per level",
    cost: 200,
  },
  intake: {
    name: "Intake",
    desc: "+15% Surge refill per level",
    cost: 220,
  },
  battery: {
    name: "Battery",
    desc: "-12% ability cooldown per level",
    cost: 220,
  },
};
export const UPGRADE_IDS = Object.keys(UPGRADES);
export const MAX_LEVEL = 4;
export const PARTS = {
  gills: {
    name: "Gill Vents",
    desc: "Dive kit. Lets this hull follow the course under water, at nearly a Diver's pace. Without it the machine stays on the surface.",
    cost: 420,
  },
  ramplate: {
    name: "Ram Plate",
    desc: "Side-rams hit 50% harder and cost you less hull.",
    cost: 380,
  },
  slipcoil: {
    name: "Slip Coil",
    desc: "Doubles the slipstream bonus behind another racer.",
    cost: 360,
  },
  heatsink: {
    name: "Heat Sink",
    desc: "Engine cools twice as fast underwater.",
    cost: 340,
  },
  keel: {
    name: "Keel Fins",
    desc: "Full grip in water instead of the usual float.",
    cost: 360,
  },
  twincell: {
    name: "Twin Cell",
    desc: "Fits a second ability, on its own button.",
    cost: 450,
  },
};
export const PART_IDS = Object.keys(PARTS);
export const k0 = {
  standard: {
    name: "Standard",
    desc: "No bias.",
  },
  afterburner: {
    name: "Afterburner",
    desc: "Surge refills 40% faster. Overburn heats 15% faster.",
    surge: 1.4,
    heat: 1.15,
  },
  ramjet: {
    name: "Ramjet",
    desc: "Overburn is 4% faster and heats 12% slower. Surge refills 25% slower.",
    burnTop: 1.04,
    heat: 0.88,
    surge: 0.75,
  },
  ironclad: {
    name: "Ironclad",
    desc: "20% more hull. 2% less top speed.",
    hull: 1.2,
    top: 0.98,
  },
};
export const $f = Object.keys(k0);
export const emptyLoadout = () => ({
  engine: 0,
  thruster: 0,
  vanes: 0,
  coolant: 0,
  plating: 0,
  intake: 0,
  battery: 0,
  parts: [],
});
export function statsFor(vehicleId, loadout = emptyLoadout()) {
  const t = Ci(vehicleId),
    n = CLASSES[t.cls],
    s = loadout,
    a = (h) => (s.parts || []).includes(h),
    r = 1 + 0.05 * (s.vanes || 0),
    o = k0[s.core] || k0.standard;
  let deepMul = n.deepMul;
  a("gills") && deepMul < 1 && (deepMul = Math.max(0.97, n.skimMul + 0.03));
  const canDive = n.id === "amphib" || a("gills");
  return {
    vehicle: t.id,
    cls: n.id,
    top: n.top * t.m.top * (1 + 0.03 * (s.engine || 0)) * (o.top || 1),
    burnTop: o.burnTop || 1,
    accel: n.accel * t.m.accel * (1 + 0.06 * (s.thruster || 0)),
    grip: n.grip * t.m.grip * r,
    turn: n.turn * r,
    mass: n.mass,
    hull: 2 * n.hull * t.m.hull * (1 + 0.12 * (s.plating || 0)) * (o.hull || 1),
    w: t.size ? t.size.w : n.w,
    len: t.size ? t.size.len : n.len,
    deepMul,
    canDive,
    skimMul: n.skimMul,
    heatRate: 0.25 * (1 - 0.1 * (s.coolant || 0)) * (o.heat || 1),
    surgeRefill: 0.05 * (1 + 0.15 * (s.intake || 0)) * (o.surge || 1),
    abCd: 1 - 0.12 * (s.battery || 0),
    ramMul: a("ramplate") ? 1.5 : 1,
    ramSelf: a("ramplate") ? 0.15 : 0.3,
    draftMul: a("slipcoil") ? 2 : 1,
    deepCool: a("heatsink") ? 4.4 : 2.2,
    waterGrip: a("keel") || n.id === "amphib" ? 1 : 0.62,
  };
}
