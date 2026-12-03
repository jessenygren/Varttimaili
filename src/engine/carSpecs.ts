import { getCarModel } from '../data/cars';
import {
  EXHAUST_PARTS,
  FUEL_GRADES,
  GEARBOX_PARTS,
  INDUCTION_PARTS,
  MACHINING_OPTIONS,
  NOS_PARTS,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../data/parts';
import { ComputedCarSpecs, OwnedCar, WeatherInfo } from '../types';

export function computeCarSpecs(car: OwnedCar, weather?: WeatherInfo): ComputedCarSpecs {
  const model = getCarModel(car.modelId);
  const induction = INDUCTION_PARTS.find((p) => p.id === car.parts.induction) ?? INDUCTION_PARTS[0];
  const exhaust = EXHAUST_PARTS.find((p) => p.id === car.parts.exhaust) ?? EXHAUST_PARTS[0];
  const gearbox = GEARBOX_PARTS.find((p) => p.id === car.parts.gearbox) ?? GEARBOX_PARTS[0];
  const tires = TIRE_PARTS.find((p) => p.id === car.parts.tires) ?? TIRE_PARTS[0];
  const weightPart = WEIGHT_PARTS.find((p) => p.id === car.parts.weight) ?? WEIGHT_PARTS[0];
  const nosPart = NOS_PARTS.find((p) => p.id === car.parts.nos) ?? NOS_PARTS[0];
  const fuelInfo = FUEL_GRADES[car.fuelGrade];

  const hasTurbo =
    induction.id === 'turbo_street' ||
    induction.id === 'twin_turbo' ||
    induction.id === 'turbo_race' ||
    induction.id === 'precision_88';
  const hasSupercharger = induction.id === 'supercharger' || induction.id === 'blower_pro';
  const hasForcedInduction = hasTurbo || hasSupercharger;

  let hp = model.baseHp;
  let torque = model.baseTorqueNm;
  let redline = model.redlineRpm;
  let engineReliability = 0;

  // Apply machining
  for (const mId of car.machining) {
    const m = MACHINING_OPTIONS.find((opt) => opt.id === mId);
    if (m) {
      hp *= m.hpMult;
      torque *= m.torqueMult;
      redline += m.redlineBonus;
      engineReliability += m.reliabilityBonus;
    }
  }

  // Apply induction base + boost slider
  hp *= induction.hpMult ?? 1;
  torque *= induction.torqueMult ?? 1;

  if (hasForcedInduction) {
    // Boost slider ranges 0.4 to 2.6 bar. Baseline ~0.8 bar
    const boostMult = 0.78 + car.tuning.boostBar * 0.32;
    hp *= boostMult;
    torque *= boostMult;
  }

  // Apply exhaust
  hp *= exhaust.hpMult ?? 1;
  torque *= 1 + ((exhaust.hpMult ?? 1) - 1) * 0.7;

  // Apply fuel grade
  // If car requires nitro (Top Fuel) and doesn't have it, big power loss
  if (model.requiresNitro && car.fuelGrade !== 'NITRO') {
    hp *= 0.45;
    torque *= 0.45;
  } else {
    hp *= fuelInfo.powerMult;
    torque *= fuelInfo.powerMult;
  }

  // Apply weather
  if (weather) {
    hp *= weather.powerMultiplier;
    torque *= weather.powerMultiplier;
  }

  // Engine condition affects output slightly below 70%
  const engineCondFactor =
    car.condition.engine >= 70 ? 1 : 0.72 + (car.condition.engine / 70) * 0.28;
  hp *= engineCondFactor;
  torque *= engineCondFactor;

  // Weight
  const weightKg = Math.max(
    580,
    model.baseWeightKg + (weightPart.weightDeltaKg ?? 0) + (exhaust.weightDeltaKg ?? 0)
  );

  // Grip: base + tires + tire pressure sweet spot (lower PSI = more drag grip, optimal around 15-18 PSI)
  const psiDiff = Math.abs(car.tuning.tirePressurePsi - 16);
  const psiGripBonus = Math.max(-0.12, 0.14 - psiDiff * 0.012);
  const tireCondFactor = 0.68 + (car.condition.tires / 100) * 0.32;
  let grip = (model.baseGrip + (tires.gripBonus ?? 0) + psiGripBonus) * tireCondFactor;
  if (weather) {
    grip *= weather.gripMultiplier;
  }

  // Stress / Failure risk calculations (0 - 100)
  let engineStressRisk = 8;
  if (hasForcedInduction) {
    const safeBoost = induction.maxSafeBoost ?? 1.0;
    const overBoost = Math.max(0, car.tuning.boostBar - safeBoost);
    engineStressRisk += car.tuning.boostBar * 16 + overBoost * 52;
  }
  if (car.fuelGrade === 'NITRO' && !model.requiresNitro) {
    engineStressRisk += 28;
  }
  engineStressRisk -= engineReliability;
  engineStressRisk -= fuelInfo.knockResistance;
  // Worn engine increases risk
  engineStressRisk += Math.max(0, (70 - car.condition.engine) * 0.65);
  engineStressRisk = Math.round(Math.max(2, Math.min(99, engineStressRisk)));

  // Gearbox stress risk
  const torqueRatio = torque / Math.max(120, model.baseTorqueNm);
  let gearboxStressRisk = Math.max(0, (torqueRatio - 1.0) * 42);
  gearboxStressRisk += (hp / 220) * 8;
  gearboxStressRisk -= gearbox.reliabilityBonus ?? 0;
  gearboxStressRisk += Math.max(0, (70 - car.condition.gearbox) * 0.75);
  gearboxStressRisk = Math.round(Math.max(2, Math.min(99, gearboxStressRisk)));

  // Peak HP RPM & Optimal shift RPM
  const peakHpRpm = Math.round(redline * 0.87);
  const optimalShiftRpm = Math.round(redline * 0.945);

  // Estimate 1/4 mile ET using classic power-to-weight drag formula tuned to match physics
  const effectiveHp = hp + (nosPart.nosHp ?? 0) * (car.nosBottles > 0 ? 0.35 : 0);
  const weightLbs = weightKg * 2.20462;
  const rawEt = 5.825 * Math.pow(weightLbs / Math.max(40, effectiveHp), 1 / 3);
  const gripAdj = Math.max(-0.9, Math.min(1.4, (1.15 - grip) * 1.45));
  const estimatedEt = Math.max(4.5, Number((rawEt + gripAdj).toFixed(2)));

  return {
    hp: Math.round(hp),
    torqueNm: Math.round(torque),
    weightKg: Math.round(weightKg),
    grip: Number(grip.toFixed(2)),
    redlineRpm: Math.round(redline),
    idleRpm: model.idleRpm,
    gears: model.gears,
    exhaustDiameterInches: exhaust.diameterInches ?? 2.0,
    hasTurbo,
    hasSupercharger,
    hasNos: nosPart.id !== 'none',
    nosHpBonus: nosPart.nosHp ?? 0,
    engineStressRisk,
    gearboxStressRisk,
    estimatedEt,
    peakHpRpm,
    optimalShiftRpm,
  };
}

export interface DynoPoint {
  rpm: number;
  hp: number;
  torqueNm: number;
}

export function generateDynoCurve(car: OwnedCar): DynoPoint[] {
  const specs = computeCarSpecs(car);
  const points: DynoPoint[] = [];
  const startRpm = Math.max(1000, specs.idleRpm);
  const endRpm = specs.redlineRpm;
  const steps = 18;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rpm = Math.round(startRpm + t * (endRpm - startRpm));
    // Smooth realistic torque curve peaking around 62-72% of RPM range
    const torquePeakT = specs.hasTurbo ? 0.68 : specs.hasSupercharger ? 0.52 : 0.62;
    const dist = t - torquePeakT;
    const shape = Math.exp(-(dist * dist) / (specs.hasTurbo ? 0.14 : 0.24));
    const lowEndBoost = specs.hasSupercharger ? 0.72 : specs.hasTurbo ? 0.42 : 0.56;
    const torqueFrac = Math.min(1, lowEndBoost + (1 - lowEndBoost) * shape);
    // Slight drop right at redline
    const redlineDrop = t > 0.9 ? 1 - (t - 0.9) * 1.2 : 1;
    const torqueNm = Math.round(specs.torqueNm * torqueFrac * redlineDrop);
    // HP = Torque (Nm) * RPM / 7127, scaled so peak matches specs.hp
    const rawHp = (torqueNm * rpm) / 7127;
    points.push({ rpm, hp: Math.round(rawHp), torqueNm });
  }

  // Normalize HP peak to match specs.hp cleanly
  const maxRawHp = Math.max(...points.map((p) => p.hp), 1);
  const scale = specs.hp / maxRawHp;
  return points.map((p) => ({
    ...p,
    hp: Math.round(p.hp * scale),
  }));
}

export function createOwnedCarFromModel(modelId: string, color?: string): OwnedCar {
  const model = getCarModel(modelId);
  const defaultInduction = model.defaultInduction ?? 'na';
  const hasForced = defaultInduction !== 'na';
  return {
    instanceId: `${modelId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    modelId: model.id,
    color: color ?? model.defaultColor,
    parts: {
      induction: defaultInduction,
      exhaust: model.tier >= 4 ? 'pipe_40' : model.tier === 3 ? 'pipe_30' : 'pipe_20',
      gearbox: model.tier >= 4 ? 'race_dogbox' : model.tier === 3 ? 'reinforced' : 'stock',
      tires: model.tier >= 4 ? 'dragslick' : model.tier === 3 ? 'semislick' : 'street',
      weight: model.tier >= 4 ? 'fiberglass' : 'stock',
      nos: 'none',
    },
    machining: [],
    tuning: {
      boostBar: hasForced ? (model.tier >= 4 ? 1.8 : 0.85) : 0,
      finalDrive: model.tier >= 4 ? 3.55 : 3.73,
      tirePressurePsi: model.tier >= 4 ? 16 : 26,
      launchRpm: Math.round(model.redlineRpm * 0.55),
    },
    condition: {
      engine: 100,
      gearbox: 100,
      tires: 100,
    },
    fuel: Math.round(model.fuelCapacity * 0.75),
    fuelGrade: model.requiresNitro ? 'NITRO' : '98E5',
    nosBottles: 0,
    bestEt: null,
    bestTrapKmh: null,
    racesRun: 0,
  };
}
