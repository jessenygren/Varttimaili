import { getCarModel } from '../data/cars';
import { getEngineSwap } from '../data/engines';
import {
  ENGINE_SUB_MOD_CATALOG,
  EV_MOD_CATALOG,
  OIL_GRADES,
  WEIGHT_SUB_MOD_CATALOG,
  createDefaultEngineSubMods,
  createDefaultEvMods,
  createDefaultFluids,
  createDefaultWeightSubMods,
  getDiffPart,
} from '../data/modularParts';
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
import {
  ComputedCarSpecs,
  DiffId,
  OwnedCar,
  TimeOfDay,
  TireId,
  WeatherInfo,
} from '../types';
import { computeCarRating } from './carRating';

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

export function getTireCategory(tireId: TireId): 'street' | 'semislick' | 'full_slick' {
  if (tireId === 'street') return 'street';
  if (tireId === 'semislick' || tireId === 'alibaba_semislick') return 'semislick';
  return 'full_slick';
}

export function getIdealTirePressureBar(
  tireCategory: 'street' | 'semislick' | 'full_slick'
): [number, number] {
  if (tireCategory === 'street') return [2.0, 2.4];
  if (tireCategory === 'semislick') return [1.4, 1.8];
  return [0.8, 1.2];
}

export function getCarTirePressureBar(car: OwnedCar): number {
  if (typeof car.tuning.tirePressureBar === 'number' && !Number.isNaN(car.tuning.tirePressureBar)) {
    return Number(Math.max(0.5, Math.min(3.2, car.tuning.tirePressureBar)).toFixed(2));
  }
  // Backwards compatibility with legacy PSI saves
  const psi = car.tuning.tirePressurePsi ?? 26;
  return Number(Math.max(0.5, Math.min(3.2, psi / 14.5038)).toFixed(2));
}

export function computeCarSpecs(
  car: OwnedCar,
  weather?: WeatherInfo,
  timeOfDay?: TimeOfDay
): ComputedCarSpecs {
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
  const diffId: DiffId = car.parts.diff ?? model.defaultDiff ?? 'open';
  const diffPart = getDiffPart(diffId);
  const fuelInfo = FUEL_GRADES[car.fuelGrade] ?? FUEL_GRADES['98E5'];

  const hasTurbo =
    !isEv &&
    (induction.id === 'turbo_street' ||
      induction.id === 'diesel_pump_7mm' ||
      induction.id === 'holset_hx40' ||
      induction.id === 'twin_scroll_gtx' ||
      induction.id === 'twin_turbo' ||
      induction.id === 'turbo_race' ||
      induction.id === 'precision_88' ||
      induction.id === 'alibaba_turbo_t34' ||
      induction.id === 'alibaba_gt45_big');
  const hasSupercharger =
    !isEv &&
    (induction.id === 'supercharger' ||
      induction.id === 'blower_pro' ||
      induction.id === 'alibaba_electric_blower');
  const hasForcedInduction = hasTurbo || hasSupercharger;

  let hp = swap ? swap.baseHp : model.baseHp;
  let torque = swap ? swap.baseTorqueNm : model.baseTorqueNm;
  let redline = swap ? swap.redlineRpm : model.redlineRpm;
  let engineReliability = 0;
  let gearboxReinforceMult = 1.0;
  let diffReinforceMult = 1.0;

  // Apply machining
  for (const mId of car.machining) {
    const m = MACHINING_OPTIONS.find((opt) => opt.id === mId);
    if (m) {
      hp *= m.hpMult;
      torque *= m.torqueMult;
      redline += m.redlineBonus;
      engineReliability += m.reliabilityBonus;
      if (mId === 'gearbox_reinforce') gearboxReinforceMult = 1.15;
      if (mId === 'diff_reinforce') diffReinforceMult = 1.25;
    }
  }

  let extraWeightDeltaKg = 0;
  let evReliabilityBonus = 0;

  if (isEv) {
    // Dedicated EV modular upgrades
    const evMods = car.evMods ?? createDefaultEvMods();
    (Object.keys(EV_MOD_CATALOG) as Array<keyof typeof EV_MOD_CATALOG>).forEach((slot) => {
      const selectedId = evMods[slot];
      const def = EV_MOD_CATALOG[slot].find((m) => m.id === selectedId);
      if (def) {
        hp *= def.hpMult ?? 1;
        torque *= def.torqueMult ?? 1;
        redline += def.redlineBonus ?? 0;
        extraWeightDeltaKg += def.weightDeltaKg ?? 0;
        evReliabilityBonus -= def.evHeatDelta ?? 0;
      }
    });
    // EV Power % slider (60% .. 130%, default 100%)
    const evPowerPct = Math.max(60, Math.min(130, car.tuning.evPowerPct ?? 100));
    const evPowerMult = evPowerPct / 100;
    hp *= evPowerMult;
    torque *= 0.85 + evPowerMult * 0.15;

    // EV condition factors
    const evBatCond = car.condition.evBattery ?? 100;
    const evInvCond = car.condition.evInverter ?? 100;
    const evMotCond = car.condition.evMotor ?? 100;
    const minEvCond = Math.min(evBatCond, evInvCond, evMotCond);
    const evCondFactor = minEvCond >= 70 ? 1 : 0.72 + (minEvCond / 70) * 0.28;
    hp *= evCondFactor;
    torque *= evCondFactor;
  } else {
    // ICE modular Engine sub-mods (intake, header, intercooler, fuelSystem, internals)
    const subMods = car.engineSubMods ?? {};
    (Object.keys(ENGINE_SUB_MOD_CATALOG) as Array<keyof typeof ENGINE_SUB_MOD_CATALOG>).forEach((slot) => {
      const installedId = subMods[slot];
      const def = ENGINE_SUB_MOD_CATALOG[slot].find((m) => m.id === installedId);
      if (def) {
        hp *= def.hpMult ?? 1;
        torque *= def.torqueMult ?? 1;
        redline += def.redlineBonus ?? 0;
        extraWeightDeltaKg += def.weightDeltaKg ?? 0;
        engineReliability += def.reliabilityBonus ?? 0;
      }
    });

    // Apply main induction + boost slider
    hp *= induction.hpMult ?? 1;
    torque *= induction.torqueMult ?? 1;

    if (hasForcedInduction) {
      const boostMult = 0.78 + car.tuning.boostBar * 0.32;
      hp *= boostMult;
      torque *= boostMult;
    }

    // Ignition timing advance (-5..+5 deg)
    const ign = Math.max(-5, Math.min(5, car.tuning.ignitionTiming ?? 0));
    if (ign !== 0) {
      const ignMult = 1 + ign * 0.014;
      hp *= ignMult;
      torque *= ignMult;
    }

    // Apply exhaust
    hp *= exhaust.hpMult ?? 1;
    torque *= 1 + ((exhaust.hpMult ?? 1) - 1) * 0.7;

    // Apply fuel grade
    if (model.requiresNitro && car.fuelGrade !== 'NITRO') {
      hp *= 0.45;
      torque *= 0.45;
    } else {
      hp *= fuelInfo.powerMult;
      torque *= fuelInfo.powerMult;
    }

    // Engine condition affects output slightly below 70%
    const engineCondFactor =
      car.condition.engine >= 70 ? 1 : 0.72 + (car.condition.engine / 70) * 0.28;
    hp *= engineCondFactor;
    torque *= engineCondFactor;
  }

  // Apply weather air-density power multiplier (ICE affected fully, EV very slightly)
  if (weather) {
    const weatherPwr = isEv ? 1 + (weather.powerMultiplier - 1) * 0.2 : weather.powerMultiplier;
    hp *= weatherPwr;
    torque *= weatherPwr;
  }

  // Modular weight reductions
  const weightSubs = car.weightSubMods ?? {};
  for (const wMod of WEIGHT_SUB_MOD_CATALOG) {
    if (weightSubs[wMod.key]) {
      extraWeightDeltaKg += wMod.weightDeltaKg;
    }
  }

  const weightKg = Math.max(
    540,
    model.baseWeightKg +
      (swap ? swap.weightDeltaKg : 0) +
      (weightPart.weightDeltaKg ?? 0) +
      (isEv ? 0 : (exhaust.weightDeltaKg ?? 0)) +
      extraWeightDeltaKg
  );

  // --- Tire Category, Ideal Bar Pressures, Weather Moisture & Asphalt Temperature ---
  const tireCategory = getTireCategory(tires.id);
  const idealTirePressureRange = getIdealTirePressureBar(tireCategory);
  const tirePressureBar = getCarTirePressureBar(car);
  const [idealMinBar, idealMaxBar] = idealTirePressureRange;

  let pressureDistBar = 0;
  if (tirePressureBar < idealMinBar) {
    pressureDistBar = idealMinBar - tirePressureBar;
  } else if (tirePressureBar > idealMaxBar) {
    pressureDistBar = tirePressureBar - idealMaxBar;
  }

  // Inside ideal bar window -> peak contact patch bonus; outside -> progressive grip loss
  const idealPeakBonus =
    tireCategory === 'full_slick' ? 0.14 : tireCategory === 'semislick' ? 0.1 : 0.05;
  const pressurePenaltyRate =
    tireCategory === 'full_slick' ? 0.36 : tireCategory === 'semislick' ? 0.26 : 0.14;
  const pressureGripBonus = Math.max(-0.24, idealPeakBonus - pressureDistBar * pressurePenaltyRate);

  // Tire condition factor (worn tires lose grip sharply below 40%)
  const tireCondFactor =
    car.condition.tires >= 40
      ? 0.76 + (car.condition.tires / 100) * 0.24
      : 0.45 + (car.condition.tires / 40) * 0.4;

  // Moisture & tire compound interaction
  const moisture = weather?.moisture ?? 'dry';
  let moistureMult = 1.0;
  if (moisture === 'wet') {
    moistureMult =
      tireCategory === 'street' ? 0.91 : tireCategory === 'semislick' ? 0.62 : 0.36;
  } else if (moisture === 'damp') {
    moistureMult =
      tireCategory === 'street' ? 0.97 : tireCategory === 'semislick' ? 0.84 : 0.68;
  } else {
    // Dry track: afternoon asphalt is warmest & stickiest
    if (timeOfDay === 'afternoon') moistureMult = 1.03;
    else if (timeOfDay === 'morning' || timeOfDay === 'night') moistureMult = 0.97;
  }

  // Diff grip bonus (open diff spins one tire, Kemppi/LSD/Spool hooks both!)
  const diffCond = car.condition.diff ?? 100;
  const diffCondFactor = diffCond >= 60 ? 1.0 : 0.72 + (diffCond / 60) * 0.28;
  const diffGripBonus = diffPart.gripBonus * diffCondFactor;

  let grip =
    (model.baseGrip + (tires.gripBonus ?? 0) + pressureGripBonus + diffGripBonus) *
    tireCondFactor *
    moistureMult;

  if (weather && moisture === 'dry') {
    grip *= weather.gripMultiplier;
  }
  grip = Math.max(0.35, grip);

  // --- Fluids & Ceramic Protection ---
  const fluids = car.fluids ?? createDefaultFluids();
  const engOilGrade = OIL_GRADES[fluids.engineOil.grade] ?? OIL_GRADES.synthetic;
  const gbOilGrade = OIL_GRADES[fluids.gearboxOil.grade] ?? OIL_GRADES.synthetic;
  const diffOilGrade = OIL_GRADES[fluids.diffOil.grade] ?? OIL_GRADES.synthetic;

  const oilRiskAdjust = (grade: typeof engOilGrade, cond: number, ceramicLeft: number) => {
    let delta = (grade.failureRiskMult - 1) * 10;
    if (cond < 40) delta += (40 - cond) * 0.72;
    if (ceramicLeft > 0) delta -= 12;
    return delta;
  };
  const engOilRiskDelta = oilRiskAdjust(
    engOilGrade,
    fluids.engineOil.condition,
    fluids.engineOil.ceramicRacesLeft
  );
  const gbOilRiskDelta = oilRiskAdjust(
    gbOilGrade,
    fluids.gearboxOil.condition,
    fluids.gearboxOil.ceramicRacesLeft
  );
  const diffOilRiskDelta = oilRiskAdjust(
    diffOilGrade,
    fluids.diffOil.condition,
    fluids.diffOil.ceramicRacesLeft
  );

  // --- Component Stress / Failure Risk Calculations (0 - 99%) ---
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

  let engineStressRisk = 6;
  if (!isEv) {
    if (hasForcedInduction) {
      const safeBoost = induction.maxSafeBoost ?? 1.0;
      const overBoost = Math.max(0, car.tuning.boostBar - safeBoost);
      engineStressRisk += car.tuning.boostBar * 15 + overBoost * 50;
    }
    const ign = Math.max(-5, Math.min(5, car.tuning.ignitionTiming ?? 0));
    if (ign > 0) engineStressRisk += ign * 4.5;
    if (car.fuelGrade === 'NITRO' && !model.requiresNitro) {
      engineStressRisk += 28;
    }
    engineStressRisk -= engineReliability + swapRelBonus;
    engineStressRisk -= fuelInfo.knockResistance;
    engineStressRisk += engOilRiskDelta;
    engineStressRisk += Math.max(0, (70 - car.condition.engine) * 0.7);
  }
  engineStressRisk = Math.round(Math.max(2, Math.min(99, engineStressRisk)));

  // Gearbox stress risk — real Nm rating + optional Kujala gearbox reinforcement (+15%)
  const stockGearboxCap = Math.max(220, model.baseTorqueNm * 1.28);
  const baseGearboxCap = gearbox.maxTorqueNm
    ? Math.max(gearbox.maxTorqueNm, stockGearboxCap)
    : stockGearboxCap;
  const ratedGearboxNm = baseGearboxCap * gearboxReinforceMult;
  const gbLoadRatio = torque / Math.max(150, ratedGearboxNm);

  let gearboxStressRisk: number;
  if (isEv) {
    gearboxStressRisk = 4;
  } else if (gbLoadRatio <= 0.7) {
    gearboxStressRisk = 2 + gbLoadRatio * 14;
  } else if (gbLoadRatio <= 1.0) {
    gearboxStressRisk = 12 + ((gbLoadRatio - 0.7) / 0.3) * 24;
  } else {
    gearboxStressRisk = 36 + (gbLoadRatio - 1.0) * 95;
  }
  if (!isEv) {
    gearboxStressRisk += gbOilRiskDelta;
    gearboxStressRisk += Math.max(0, (70 - car.condition.gearbox) * 0.7);
  }
  gearboxStressRisk = Math.round(Math.max(2, Math.min(99, gearboxStressRisk)));

  // Differential stress risk — real Nm rating + optional Kujala diff reinforcement (+25%)
  const stockDiffCap = Math.max(280, model.baseTorqueNm * 1.35);
  const ratedDiffNm = Math.max(diffPart.maxTorqueNm, stockDiffCap) * diffReinforceMult;
  const diffLoadRatio = torque / Math.max(180, ratedDiffNm);
  let diffStressRisk: number;
  if (diffLoadRatio <= 0.7) {
    diffStressRisk = 2 + diffLoadRatio * 12;
  } else if (diffLoadRatio <= 1.0) {
    diffStressRisk = 10 + ((diffLoadRatio - 0.7) / 0.3) * 22;
  } else {
    diffStressRisk = 32 + (diffLoadRatio - 1.0) * 90;
  }
  diffStressRisk += diffOilRiskDelta;
  diffStressRisk += Math.max(0, (70 - diffCond) * 0.72);
  diffStressRisk = Math.round(Math.max(2, Math.min(99, diffStressRisk)));

  // Tire blowout risk — driven by low tire condition + severely wrong pressure
  let tireStressRisk = 3 + pressureDistBar * 24;
  if (car.condition.tires < 55) {
    tireStressRisk += (55 - car.condition.tires) * 1.25;
  }
  if (car.condition.tires < 20) {
    tireStressRisk += (20 - car.condition.tires) * 2.2;
  }
  tireStressRisk = Math.round(Math.max(2, Math.min(99, tireStressRisk)));

  // EV-specific component risks
  let evBatteryRisk = 0;
  let evInverterRisk = 0;
  let evMotorRisk = 0;
  if (isEv) {
    const evPowerPct = Math.max(60, Math.min(130, car.tuning.evPowerPct ?? 100));
    const overPower = Math.max(0, evPowerPct - 100);
    const evBatCond = car.condition.evBattery ?? 100;
    const evInvCond = car.condition.evInverter ?? 100;
    const evMotCond = car.condition.evMotor ?? 100;

    evBatteryRisk = Math.round(
      Math.max(
        2,
        Math.min(99, 6 + overPower * 1.45 - evReliabilityBonus * 0.5 + Math.max(0, (70 - evBatCond) * 0.8))
      )
    );
    evInverterRisk = Math.round(
      Math.max(
        2,
        Math.min(99, 7 + overPower * 1.8 - evReliabilityBonus * 0.6 + Math.max(0, (70 - evInvCond) * 0.85))
      )
    );
    evMotorRisk = Math.round(
      Math.max(
        2,
        Math.min(99, 5 + overPower * 1.3 - evReliabilityBonus * 0.5 + Math.max(0, (70 - evMotCond) * 0.78))
      )
    );
  }

  // --- Powerband Character ---
  const isBigTurbo =
    !isEv &&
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

  // Estimate 1/4 mile ET
  const effectiveHp = hp + (nosPart.nosHp ?? 0) * (car.nosBottles > 0 ? 0.35 : 0);
  const weightLbs = weightKg * 2.20462;
  const rawEt = 5.825 * Math.pow(weightLbs / Math.max(40, effectiveHp), 1 / 3);
  const gripAdj = Math.max(-0.9, Math.min(1.6, (1.15 - grip) * 1.45));
  const estimatedEt = Math.max(4.5, Number((rawEt + gripAdj).toFixed(2)));

  // Wrong fuel detection
  const wrongFuel =
    !isEv &&
    ((isDiesel && car.fuelGrade !== 'DIESEL') || (!isDiesel && car.fuelGrade === 'DIESEL'));

  // Diesel "Voimasavu"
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

  // --- Showiness (Näyttävyys 0..100) for Cruising Payout Scaling ---
  let showiness = 10 + model.tier * 8; // 18..50 base from tier
  if (model.price >= 500000) showiness += 24;
  else if (model.price >= 150000) showiness += 16;
  else if (model.price >= 50000) showiness += 10;
  else if (model.price >= 15000) showiness += 5;

  if (model.importOnly) showiness += 10;
  if (model.rewardOnly) showiness += 14;

  // Installed performance upgrades add street cred
  const nonStockMainParts = [
    car.parts.induction !== (model.defaultInduction ?? 'na'),
    car.parts.exhaust !== 'pipe_20',
    car.parts.gearbox !== 'stock',
    car.parts.tires !== 'street',
    car.parts.weight !== 'stock',
    car.parts.nos !== 'none',
    diffId !== 'open',
  ].filter(Boolean).length;
  showiness += nonStockMainParts * 2.5;
  showiness += Object.values(car.engineSubMods ?? {}).filter((v) => v && v !== 'stock').length * 2;
  showiness += Object.values(car.evMods ?? {}).filter((v) => v && v !== 'stock').length * 3;
  if (car.swappedEngineId) showiness += 7;
  showiness += car.machining.length * 1.5;

  // Detail Putka cosmetics boost showiness noticeably!
  if (car.windowTint && car.windowTint !== 'none') showiness += 4;
  if (car.headlightType && car.headlightType !== 'halogen') showiness += 4;
  if (car.liveryWrap && car.liveryWrap !== 'none') showiness += 7;
  if (car.customWheelStyle && car.customWheelStyle !== 'stock') showiness += 6;

  // Rust & terrible condition penalize showiness
  if (car.rustLevel && car.rustLevel > 0) {
    showiness -= car.rustLevel * 32;
  }
  const avgCond = (car.condition.engine + car.condition.gearbox + car.condition.tires) / 3;
  if (avgCond < 60) {
    showiness -= (60 - avgCond) * 0.25;
  }
  const finalShowiness = Math.round(Math.max(5, Math.min(100, showiness)));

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
    hasNos: !isEv && nosPart.id !== 'none',
    nosHpBonus: isEv ? 0 : (nosPart.nosHp ?? 0),
    engineStressRisk,
    gearboxStressRisk,
    diffStressRisk,
    tireStressRisk,
    evBatteryRisk: isEv ? evBatteryRisk : 0,
    evInverterRisk: isEv ? evInverterRisk : 0,
    evMotorRisk: isEv ? evMotorRisk : 0,
    tireCategory,
    idealTirePressureRange,
    tirePressureBar,
    showiness: finalShowiness,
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
      return t <= 0.55 ? 1.0 : Math.max(0.62, 1.0 - (t - 0.55) * 0.72);
    }
    case 'diesel': {
      const dist = t - 0.34;
      const shape = Math.exp(-(dist * dist) / (t < 0.34 ? 0.14 : 0.22));
      const base = 0.72 + 0.28 * shape;
      const topDrop = t > 0.76 ? Math.max(0.42, 1 - (t - 0.76) * 1.95) : 1;
      return Math.max(0.35, Math.min(1, base * topDrop));
    }
    case 'low_end': {
      const dist = t - 0.44;
      const shape = Math.exp(-(dist * dist) / 0.28);
      const base = 0.74 + 0.26 * shape;
      const topDrop = t > 0.85 ? Math.max(0.68, 1 - (t - 0.85) * 1.35) : 1;
      return Math.max(0.45, Math.min(1, base * topDrop));
    }
    case 'big_turbo': {
      const dist = t - 0.7;
      const shape = Math.exp(-(dist * dist) / 0.13);
      const base = 0.42 + 0.58 * shape;
      const topDrop = t > 0.94 ? Math.max(0.8, 1 - (t - 0.94) * 1.4) : 1;
      return Math.max(0.38, Math.min(1, base * topDrop));
    }
    case 'high_rev': {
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
    const rawHp = (torqueNm * rpm) / 7127;
    points.push({ rpm, hp: Math.round(rawHp), torqueNm });
  }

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
  const hasForced = defaultInduction !== 'na' && model.engineType !== 'electric';
  const isDragster = model.bodyStyle === 'topfuel' || model.bodyStyle === 'promod';
  const isEv = model.engineType === 'electric';
  const defaultTire: TireId = isDragster ? 'dragslick' : 'street';
  const defaultPressureBar = isDragster ? 1.0 : 2.2;

  return {
    instanceId: `${modelId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    modelId: model.id,
    color: color ?? model.defaultColor,
    parts: {
      induction: defaultInduction,
      exhaust: isDragster ? 'pipe_40' : 'pipe_20',
      gearbox: isDragster ? 'race_dogbox' : 'stock',
      tires: defaultTire,
      weight: isDragster ? 'fiberglass' : 'stock',
      nos: 'none',
      diff: model.defaultDiff ?? (isDragster ? 'race_spool' : 'open'),
    },
    engineSubMods: createDefaultEngineSubMods(),
    weightSubMods: createDefaultWeightSubMods(),
    evMods: isEv ? createDefaultEvMods() : undefined,
    fluids: createDefaultFluids(),
    partConditions: {},
    machining: [],
    swappedEngineId: undefined,
    tuning: {
      boostBar: hasForced ? (isDragster ? 1.8 : 0.85) : 0,
      finalDrive: isDragster ? 3.55 : 3.73,
      tirePressurePsi: Math.round(defaultPressureBar * 14.5038),
      tirePressureBar: defaultPressureBar,
      launchRpm: Math.round(model.redlineRpm * 0.55),
      ignitionTiming: 0,
      evPowerPct: isEv ? 100 : undefined,
      evReductionRatio: isEv ? 3.73 : undefined,
    },
    condition: {
      engine: 100,
      gearbox: 100,
      tires: 100,
      diff: 100,
      evBattery: isEv ? 100 : undefined,
      evInverter: isEv ? 100 : undefined,
      evMotor: isEv ? 100 : undefined,
    },
    fuel: Math.round(model.fuelCapacity * 0.75),
    fuelGrade: model.requiresNitro ? 'NITRO' : model.isDiesel ? 'DIESEL' : '98E5',
    nosBottles: 0,
    bestEt: null,
    bestTrapKmh: null,
    racesRun: 0,
  };
}
