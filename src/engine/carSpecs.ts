import { getCarModel } from '../data/cars';
import { getEngineSwap } from '../data/engines';
import { computeCarRating } from './carRating';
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

export interface HiddenKnockoffRisk {
  engineRisk: number;
  gearboxRisk: number;
  tireRisk: number;
  totalRisk: number;
  knockoffCount: number;
}

/**
 * Computes hidden failure/wear risk from cheap unbranded AladdinBaba.auto parts.
 * Intentionally NEVER surfaced in the UI — players discover the reliability downside on the strip or E75!
 */
export function getHiddenKnockoffRisk(car: OwnedCar): HiddenKnockoffRisk {
  const induction = INDUCTION_PARTS.find((p) => p.id === car.parts.induction);
  const exhaust = EXHAUST_PARTS.find((p) => p.id === car.parts.exhaust);
  const gearbox = GEARBOX_PARTS.find((p) => p.id === car.parts.gearbox);
  const tires = TIRE_PARTS.find((p) => p.id === car.parts.tires);
  const weight = WEIGHT_PARTS.find((p) => p.id === car.parts.weight);
  const nos = NOS_PARTS.find((p) => p.id === car.parts.nos);

  const engineRisk =
    (induction?.hiddenFailureRisk ?? 0) +
    (exhaust?.hiddenFailureRisk ?? 0) * 0.7 +
    (nos?.hiddenFailureRisk ?? 0) * 0.45 +
    (weight?.hiddenFailureRisk ?? 0) * 0.25;
  const gearboxRisk =
    (gearbox?.hiddenFailureRisk ?? 0) +
    (weight?.hiddenFailureRisk ?? 0) * 0.2;
  const tireRisk =
    (tires?.hiddenFailureRisk ?? 0) +
    (weight?.hiddenFailureRisk ?? 0) * 0.25;

  const parts = [induction, exhaust, gearbox, tires, weight, nos];
  const knockoffCount = parts.filter((p) => Boolean(p?.aladdinOnly)).length;
  const totalRisk = engineRisk + gearboxRisk + tireRisk;

  return { engineRisk, gearboxRisk, tireRisk, totalRisk, knockoffCount };
}

export function computeCarSpecs(car: OwnedCar, weather?: WeatherInfo): ComputedCarSpecs {
  const model = getCarModel(car.modelId);
  const swap = getEngineSwap(car.swappedEngineId);
  const effectiveEngineType = swap ? swap.engineType : model.engineType;
  const isDiesel = swap ? swap.isDiesel : Boolean(model.isDiesel);
  const isEv = effectiveEngineType === 'electric';

  const induction = INDUCTION_PARTS.find((p) => p.id === car.parts.induction) ?? INDUCTION_PARTS[0];
  const exhaust = EXHAUST_PARTS.find((p) => p.id === car.parts.exhaust) ?? EXHAUST_PARTS[0];
  const gearbox = GEARBOX_PARTS.find((p) => p.id === car.parts.gearbox) ?? GEARBOX_PARTS[0];
  const tires = TIRE_PARTS.find((p) => p.id === car.parts.tires) ?? TIRE_PARTS[0];
  const weightPart = WEIGHT_PARTS.find((p) => p.id === car.parts.weight) ?? WEIGHT_PARTS[0];
  const nosPart = NOS_PARTS.find((p) => p.id === car.parts.nos) ?? NOS_PARTS[0];
  const fuelInfo = FUEL_GRADES[car.fuelGrade] ?? FUEL_GRADES['98E5'];

  const hasTurbo =
    induction.id === 'turbo_street' ||
    induction.id === 'diesel_pump_7mm' ||
    induction.id === 'holset_hx40' ||
    induction.id === 'twin_scroll_gtx' ||
    induction.id === 'twin_turbo' ||
    induction.id === 'turbo_race' ||
    induction.id === 'precision_88' ||
    induction.id === 'alibaba_turbo_t34' ||
    induction.id === 'alibaba_gt45_big';
  const hasSupercharger =
    induction.id === 'supercharger' ||
    induction.id === 'blower_pro' ||
    induction.id === 'alibaba_electric_blower';
  const hasForcedInduction = hasTurbo || hasSupercharger;

  let hp = swap ? swap.baseHp : model.baseHp;
  let torque = swap ? swap.baseTorqueNm : model.baseTorqueNm;
  let redline = swap ? swap.redlineRpm : model.redlineRpm;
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
    model.baseWeightKg +
      (swap ? swap.weightDeltaKg : 0) +
      (weightPart.weightDeltaKg ?? 0) +
      (exhaust.weightDeltaKg ?? 0)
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
  // Strong swapped iron/billet engines carry inherent structural strength
  const swapReliabilityMap: Record<string, number> = {
    swap_tdi_pd: 12,
    swap_b230ft: 14,
    swap_k20a: 10,
    swap_om606: 18,
    swap_m50b25t: 12,
    swap_2jzgte: 20,
    swap_ls3: 16,
    swap_cummins59: 24,
    swap_hellcat: 22,
    swap_promod_hemi: 32,
  };
  const swapRelBonus = swap ? (swapReliabilityMap[swap.id] ?? 10) : 0;

  let engineStressRisk = 8;
  if (hasForcedInduction) {
    const safeBoost = induction.maxSafeBoost ?? 1.0;
    const overBoost = Math.max(0, car.tuning.boostBar - safeBoost);
    engineStressRisk += car.tuning.boostBar * 16 + overBoost * 52;
  }
  if (car.fuelGrade === 'NITRO' && !model.requiresNitro) {
    engineStressRisk += 28;
  }
  engineStressRisk -= engineReliability + swapRelBonus;
  engineStressRisk -= fuelInfo.knockResistance;
  // Worn engine increases risk
  engineStressRisk += Math.max(0, (70 - car.condition.engine) * 0.65);
  engineStressRisk = Math.round(Math.max(2, Math.min(99, engineStressRisk)));

  // Gearbox stress risk — based on REAL torque capacity (Nm), not stock car's tiny baseTorqueNm!
  const stockGearboxCap = Math.max(220, model.baseTorqueNm * 1.28);
  const ratedTorqueNm = gearbox.maxTorqueNm
    ? Math.max(gearbox.maxTorqueNm, stockGearboxCap)
    : stockGearboxCap;
  const loadRatio = torque / Math.max(150, ratedTorqueNm);

  let gearboxStressRisk: number;
  if (isEv) {
    gearboxStressRisk = 4;
  } else if (loadRatio <= 0.7) {
    // Comfortably under rated torque capacity (2%..12%)
    gearboxStressRisk = 2 + loadRatio * 14;
  } else if (loadRatio <= 1.0) {
    // Working between 70% and 100% of rated capacity (12%..36% — safe to race!)
    gearboxStressRisk = 12 + ((loadRatio - 0.7) / 0.3) * 24;
  } else {
    // Overloaded beyond gearbox rating — ramps steeply into red danger zone!
    gearboxStressRisk = 36 + (loadRatio - 1.0) * 95;
  }
  // Worn gearbox adds risk (e.g. 0% broken gearbox adds +45% risk until repaired)
  gearboxStressRisk += Math.max(0, (70 - car.condition.gearbox) * 0.65);
  gearboxStressRisk = Math.round(Math.max(2, Math.min(99, gearboxStressRisk)));

  // Determine authentic engine powerband character (low-end torque monster vs high-revving screamer)
  const isBigTurbo =
    !isDiesel &&
    (induction.id === 'turbo_race' ||
      induction.id === 'precision_88' ||
      induction.id === 'twin_scroll_gtx' ||
      induction.id === 'alibaba_gt45_big');

  let powerband: ComputedCarSpecs['powerband'];
  let powerbandLabel: string;

  if (isEv) {
    powerband = 'electric';
    powerbandLabel = '⚡ Sähkö — Välitön täysvääntö 0 RPM:stä';
  } else if (isDiesel) {
    powerband = 'diesel';
    powerbandLabel = '🚜 Diesel — Vahva alavääntö (vaihda aikaisin!)';
  } else if (
    hasSupercharger ||
    (effectiveEngineType === 'v8' && redline < 7400) ||
    redline <= 5900 ||
    model.bodyStyle === 'pickup' ||
    model.bodyStyle === 'van'
  ) {
    powerband = 'low_end';
    powerbandLabel = '💪 Alavääntökone — Vetää vahvasti jo alakierroksilta';
  } else if (isBigTurbo) {
    powerband = 'big_turbo';
    powerbandLabel = '🌀 Iso Turbo — Räjähtävä ahtopotku yläalueella';
  } else if (
    effectiveEngineType === 'rotary' ||
    effectiveEngineType === 'v10' ||
    effectiveEngineType === 'v12' ||
    redline >= 7400
  ) {
    powerband = 'high_rev';
    powerbandLabel = '🔥 Kierroskone — Herää kunnolla yläkierroksilla';
  } else {
    powerband = 'balanced';
    powerbandLabel = '⚖️ Tasainen vääntö — Vahva keskialue';
  }

  // Peak Torque RPM, Peak HP RPM & Optimal Shift RPM matched to the engine's real character
  const rpmSpan = Math.max(1000, redline - model.idleRpm);
  const pbConfig: Record<
    ComputedCarSpecs['powerband'],
    { tqFrac: number; hpFrac: number; shiftFrac: number }
  > = {
    electric: { tqFrac: 0.08, hpFrac: 0.72, shiftFrac: 0.92 },
    diesel: { tqFrac: 0.34, hpFrac: 0.72, shiftFrac: 0.84 },
    low_end: { tqFrac: 0.44, hpFrac: 0.79, shiftFrac: 0.89 },
    balanced: { tqFrac: 0.58, hpFrac: 0.86, shiftFrac: 0.935 },
    big_turbo: { tqFrac: 0.7, hpFrac: 0.9, shiftFrac: 0.955 },
    high_rev: { tqFrac: 0.75, hpFrac: 0.93, shiftFrac: 0.968 },
  };
  const cfg = pbConfig[powerband];
  const peakTorqueRpm = Math.round(model.idleRpm + rpmSpan * cfg.tqFrac);
  const peakHpRpm = Math.round(model.idleRpm + rpmSpan * cfg.hpFrac);
  const optimalShiftRpm = Math.round(model.idleRpm + rpmSpan * cfg.shiftFrac);

  // Estimate 1/4 mile ET using classic power-to-weight drag formula tuned to match physics
  const effectiveHp = hp + (nosPart.nosHp ?? 0) * (car.nosBottles > 0 ? 0.35 : 0);
  const weightLbs = weightKg * 2.20462;
  const rawEt = 5.825 * Math.pow(weightLbs / Math.max(40, effectiveHp), 1 / 3);
  const gripAdj = Math.max(-0.9, Math.min(1.4, (1.15 - grip) * 1.45));
  const estimatedEt = Math.max(4.5, Number((rawEt + gripAdj).toFixed(2)));

  // Wrong fuel detection: petrol in diesel OR diesel in petrol!
  const wrongFuel =
    !isEv &&
    ((isDiesel && car.fuelGrade !== 'DIESEL') || (!isDiesel && car.fuelGrade === 'DIESEL'));

  // Diesel "Voimasavu" (thick black rolling-coal exhaust plume intensity 0..1)
  let voimasavuLevel = 0;
  if (isDiesel && !wrongFuel) {
    if (induction.id === 'diesel_pump_7mm') voimasavuLevel += 0.55;
    if (induction.id === 'holset_hx40' || induction.id === 'turbo_race' || induction.id === 'precision_88') {
      voimasavuLevel += 0.45;
    } else if (hasForcedInduction) {
      voimasavuLevel += 0.28;
    }
    if (exhaust.id === 'pipe_35_diesel' || exhaust.id === 'pipe_40' || exhaust.id === 'pipe_hood_exit') {
      voimasavuLevel += 0.35;
    } else if (exhaust.id !== 'pipe_20') {
      voimasavuLevel += 0.15;
    }
    if (car.tuning.boostBar >= 1.2) voimasavuLevel += 0.2;
    voimasavuLevel = Number(Math.min(1, voimasavuLevel).toFixed(2));
  }

  const roundedHp = Math.round(hp);
  const roundedWeight = Math.round(weightKg);
  const rating = computeCarRating({
    hp: roundedHp,
    weightKg: roundedWeight,
    grip,
    nosHpBonus: nosPart.nosHp ?? 0,
  });

  return {
    hp: roundedHp,
    torqueNm: Math.round(torque),
    weightKg: roundedWeight,
    grip: Number(grip.toFixed(2)),
    redlineRpm: Math.round(redline),
    idleRpm: model.idleRpm,
    gears: isEv ? model.gears : (gearbox.gearsOverride ?? model.gears),
    exhaustDiameterInches: exhaust.diameterInches ?? 2.0,
    hasTurbo,
    hasSupercharger,
    hasNos: nosPart.id !== 'none',
    nosHpBonus: nosPart.nosHp ?? 0,
    engineStressRisk,
    gearboxStressRisk,
    estimatedEt,
    peakHpRpm,
    peakTorqueRpm,
    optimalShiftRpm,
    powerband,
    powerbandLabel,
    isDiesel,
    voimasavuLevel,
    wrongFuel,
    effectiveEngineType,
    swappedEngineName: swap?.name,
    carClass: rating.carClass,
    pi: rating.pi,
    hpPerTon: rating.hpPerTon,
  };
}

/**
 * Evaluates normalized torque multiplier (0..1) at any RPM according to the engine's
 * authentic powerband (instant EV torque, early diesel torque, muscular low-end V8/pushrod,
 * balanced street engine, big-turbo top surge, or high-revving screamer).
 */
export function evaluateTorqueCurveAtRpm(rpm: number, specs: ComputedCarSpecs): number {
  const span = Math.max(1000, specs.redlineRpm - specs.idleRpm);
  const t = Math.max(0, Math.min(1.12, (rpm - specs.idleRpm) / span));

  switch (specs.powerband) {
    case 'electric': {
      // Instant 100% torque from standstill, tapering gently only at very high motor RPM
      return t <= 0.55 ? 1.0 : Math.max(0.62, 1.0 - (t - 0.55) * 0.72);
    }
    case 'diesel': {
      // Huge low-end torque right off idle, peaking around 34%, falling off sharply near redline
      const dist = t - 0.34;
      const shape = Math.exp(-(dist * dist) / (t < 0.34 ? 0.14 : 0.22));
      const base = 0.72 + 0.28 * shape;
      const topDrop = t > 0.76 ? Math.max(0.42, 1 - (t - 0.76) * 1.95) : 1;
      return Math.max(0.35, Math.min(1, base * topDrop));
    }
    case 'low_end': {
      // Fat low-to-mid torque (V8, supercharged, classic 8V/pushrod, trucks)
      const dist = t - 0.44;
      const shape = Math.exp(-(dist * dist) / 0.28);
      const base = 0.74 + 0.26 * shape;
      const topDrop = t > 0.85 ? Math.max(0.68, 1 - (t - 0.85) * 1.35) : 1;
      return Math.max(0.45, Math.min(1, base * topDrop));
    }
    case 'big_turbo': {
      // Softer off-boost bottom end, explosive mid-to-high surge
      const dist = t - 0.7;
      const shape = Math.exp(-(dist * dist) / 0.13);
      const base = 0.42 + 0.58 * shape;
      const topDrop = t > 0.94 ? Math.max(0.8, 1 - (t - 0.94) * 1.4) : 1;
      return Math.max(0.38, Math.min(1, base * topDrop));
    }
    case 'high_rev': {
      // Modest low-end, screams alive at high RPM all the way to redline (VTEC/Rotary/V10/V12)
      const dist = t - 0.76;
      const shape = Math.exp(-(dist * dist) / 0.16);
      const base = 0.45 + 0.55 * shape;
      const topDrop = t > 0.96 ? Math.max(0.86, 1 - (t - 0.96) * 1.1) : 1;
      return Math.max(0.4, Math.min(1, base * topDrop));
    }
    case 'balanced':
    default: {
      const dist = t - 0.58;
      const shape = Math.exp(-(dist * dist) / 0.24);
      const base = 0.6 + 0.4 * shape;
      const topDrop = t > 0.9 ? Math.max(0.76, 1 - (t - 0.9) * 1.2) : 1;
      return Math.max(0.45, Math.min(1, base * topDrop));
    }
  }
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
    const torqueFrac = evaluateTorqueCurveAtRpm(rpm, specs);
    const torqueNm = Math.round(specs.torqueNm * torqueFrac);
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
  const isDragster = model.bodyStyle === 'topfuel' || model.bodyStyle === 'promod';
  return {
    instanceId: `${modelId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    modelId: model.id,
    color: color ?? model.defaultColor,
    parts: {
      induction: defaultInduction,
      exhaust: isDragster ? 'pipe_40' : 'pipe_20',
      gearbox: isDragster ? 'race_dogbox' : 'stock',
      tires: isDragster ? 'dragslick' : 'street',
      weight: isDragster ? 'fiberglass' : 'stock',
      nos: 'none',
    },
    machining: [],
    swappedEngineId: undefined,
    tuning: {
      boostBar: hasForced ? (isDragster ? 1.8 : 0.85) : 0,
      finalDrive: isDragster ? 3.55 : 3.73,
      tirePressurePsi: isDragster ? 16 : 26,
      launchRpm: Math.round(model.redlineRpm * 0.55),
    },
    condition: {
      engine: 100,
      gearbox: 100,
      tires: 100,
    },
    fuel: Math.round(model.fuelCapacity * 0.75),
    fuelGrade: model.requiresNitro ? 'NITRO' : model.isDiesel ? 'DIESEL' : '98E5',
    nosBottles: 0,
    bestEt: null,
    bestTrapKmh: null,
    racesRun: 0,
  };
}
