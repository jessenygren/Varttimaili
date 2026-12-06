import { CERAMIC_TREATMENT, OIL_GRADES, createDefaultFluids } from '../data/modularParts';
import {
  ComputedCarSpecs,
  MechanicalFailureType,
  OwnedCar,
  RaceSetupPayload,
  TimeOfDay,
  WeatherInfo,
} from '../types';
import { evaluateTorqueCurveAtRpm, getHiddenKnockoffRisk } from './carSpecs';

export const QUARTER_MILE_M = 402.336;
export const EIGHTH_MILE_M = 201.168;
export const SIXTY_FT_M = 18.288;

export type RacePhase = 'burnout' | 'staging' | 'countdown' | 'racing' | 'finished';

export const DEFAULT_GEAR_SETS: Record<number, number[]> = {
  1: [1.15],
  2: [1.82, 1.0], // Powerglide 2-speed: tall 1st + direct 1.00 2nd -> huge top speed with 2.20..3.50 final drive!
  3: [2.45, 1.48, 1.0],
  4: [3.15, 2.02, 1.38, 1.0],
  5: [3.45, 2.25, 1.56, 1.16, 0.9],
  6: [3.62, 2.38, 1.68, 1.26, 1.0, 0.82],
};

export interface RaceLiveState {
  phase: RacePhase;
  burnoutTimer: number; // counts down from 3.0
  stagingTimer: number; // waits for throttle release + brief 0.55s staging beat
  tireTemp: number; // 18..110

  // Countdown tree
  treeTimer: number; // 0..2.2s
  amberCount: number; // 0..3
  greenLit: boolean;
  redLit: boolean;

  // Player state
  playerPosM: number;
  playerVelMs: number; // m/s
  playerRpm: number;
  playerGear: number; // 1..gears
  playerBoost: number; // 0..1
  playerWheelspin: number; // 0..1
  playerNosRemaining: number; // 0..100
  playerNosActive: boolean;
  playerShiftCooldown: number;
  playerStressMeter: number; // 0..100 (failure if >= 100)
  playerFailure: MechanicalFailureType;
  playerFailureReason: string;
  playerFailureTimer: number; // seconds elapsed since failure (for swerve/smoke/sparks)
  playerFalseStart: boolean;
  playerLaunched: boolean;
  playerRt: number;
  player60ft: number;
  playerEighth: number;
  playerQuarter: number | null;
  playerTrapKmh: number;
  playerFlameTimer: number;

  // Perfect Shift feedback state
  perfectShiftTimer: number;
  perfectShiftBannerTimer: number;
  perfectShiftCount: number;

  // Opponent state
  aiPosM: number;
  aiVelMs: number;
  aiLaunched: boolean;
  aiRt: number;
  ai60ft: number;
  aiEighth: number;
  aiQuarter: number | null;
  aiTrapKmh: number;
  aiTargetEt: number;
  aiTargetTrapMs: number;
  aiWheelspin: number;
  aiFalseStart: boolean;
  aiFailure: MechanicalFailureType;
  aiFailureTimer: number;
  aiScheduledFailureType: MechanicalFailureType;
  aiScheduledFailureDistM: number | null;

  raceClock: number; // seconds since green light
  finishHoldTimer: number; // short pause after finish before showing Aikakortti
  tireWearAccum: number;
  engineWearAccum: number;
  gearboxWearAccum: number;
  diffWearAccum: number;
  evBatteryWearAccum: number;
  evInverterWearAccum: number;
  evMotorWearAccum: number;
}

export function getBaseGearRatios(numGears: number, customRatios?: number[]): number[] {
  const defaults = DEFAULT_GEAR_SETS[numGears] ?? DEFAULT_GEAR_SETS[5];
  if (!customRatios || customRatios.length !== defaults.length) {
    return [...defaults];
  }
  return customRatios.map((r, i) => {
    const val = Number.isFinite(r) ? r : defaults[i];
    return Math.max(0.55, Math.min(4.8, val));
  });
}

export function buildGearRatios(
  numGears: number,
  finalDrive: number,
  customRatios?: number[]
): number[] {
  const clampedFd = Math.max(2.2, Math.min(4.8, finalDrive));
  const base = getBaseGearRatios(numGears, customRatios);
  return base.map((r) => r * clampedFd);
}

export interface GearCurveSegment {
  gear: number;
  startKmh: number;
  endKmh: number;
  startRpm: number;
  endRpm: number;
}

/**
 * Generates Forza-style gear shift curve segments (speed vs RPM for each gear)
 * so players can visually tune Final Drive & individual gear ratios.
 */
export function computeGearShiftCurve(
  specs: ComputedCarSpecs,
  finalDrive: number,
  customRatios?: number[]
): { segments: GearCurveSegment[]; maxSpeedKmh: number } {
  const ratios = buildGearRatios(specs.gears, finalDrive, customRatios);
  const wheelRadiusM = 0.325;
  const wheelCircM = 2 * Math.PI * wheelRadiusM;
  const segments: GearCurveSegment[] = [];

  let prevEndKmh = 0;
  for (let i = 0; i < ratios.length; i++) {
    const ratio = ratios[i];
    const endMs = (specs.redlineRpm / (60 * ratio)) * wheelCircM;
    const endKmh = Math.round(endMs * 3.6);
    const startKmh = i === 0 ? 0 : prevEndKmh;
    const startRpm =
      i === 0
        ? specs.idleRpm
        : Math.max(
            specs.idleRpm,
            Math.round(((startKmh / 3.6) / wheelCircM) * 60 * ratio)
          );
    segments.push({
      gear: i + 1,
      startKmh,
      endKmh,
      startRpm,
      endRpm: specs.redlineRpm,
    });
    prevEndKmh = endKmh;
  }

  return {
    segments,
    maxSpeedKmh: Math.max(120, prevEndKmh),
  };
}

export function createInitialRaceState(
  car: OwnedCar,
  setup: RaceSetupPayload,
  weather?: WeatherInfo,
  timeOfDay?: TimeOfDay
): RaceLiveState {
  const [minRt, maxRt] = setup.rivalReactionRange;
  const aiRt = Number((minRt + Math.random() * (maxRt - minRt)).toFixed(3));

  // Weather moisture affects AI traction & ET slightly too!
  const moisture = weather?.moisture ?? 'dry';
  const weatherEtPenalty =
    moisture === 'wet' ? 0.55 + Math.random() * 0.45 : moisture === 'damp' ? 0.2 + Math.random() * 0.2 : 0;
  const aiTargetEt = Number(
    (setup.rivalTargetEt + weatherEtPenalty + (Math.random() * 0.22 - 0.11)).toFixed(3)
  );
  const aiTargetTrapMs = (setup.rivalTargetTrapKmh + (Math.random() * 6 - 3)) / 3.6;

  // Very small AI false start chance (~1.5%, never in test runs)
  const isRealOpponent = setup.mode !== 'test';
  const aiFalseStart = isRealOpponent && Math.random() < 0.015;

  // Small AI mechanical failure chance (~3.5% in real races)
  let aiScheduledFailureType: MechanicalFailureType = 'none';
  let aiScheduledFailureDistM: number | null = null;
  if (isRealOpponent && !aiFalseStart && Math.random() < 0.035) {
    const isAiEv = setup.rivalEngineType === 'electric';
    const pool: MechanicalFailureType[] = isAiEv
      ? ['ev_inverter', 'ev_battery', 'ev_motor', 'tires', 'diff']
      : ['engine', 'gearbox', 'diff', 'tires'];
    aiScheduledFailureType = pool[Math.floor(Math.random() * pool.length)];
    aiScheduledFailureDistM = 65 + Math.random() * 240;
  }

  // Starting tire temp depends on time of day & weather
  const startTireTemp =
    timeOfDay === 'afternoon' && moisture === 'dry' ? 28 : timeOfDay === 'night' || moisture === 'wet' ? 18 : 23;

  return {
    phase: 'burnout',
    burnoutTimer: 3.0,
    stagingTimer: 0.55,
    tireTemp: startTireTemp,
    treeTimer: 0,
    amberCount: 0,
    greenLit: false,
    redLit: false,

    playerPosM: 0,
    playerVelMs: 0,
    playerRpm: 1000,
    playerGear: 1,
    playerBoost: 0,
    playerWheelspin: 0,
    playerNosRemaining: car.nosBottles,
    playerNosActive: false,
    playerShiftCooldown: 0,
    playerStressMeter: 0,
    playerFailure: 'none',
    playerFailureReason: '',
    playerFailureTimer: 0,
    playerFalseStart: false,
    playerLaunched: false,
    playerRt: 0,
    player60ft: 0,
    playerEighth: 0,
    playerQuarter: null,
    playerTrapKmh: 0,
    playerFlameTimer: 0,

    perfectShiftTimer: 0,
    perfectShiftBannerTimer: 0,
    perfectShiftCount: 0,

    aiPosM: 0,
    aiVelMs: 0,
    aiLaunched: false,
    aiRt,
    ai60ft: 0,
    aiEighth: 0,
    aiQuarter: null,
    aiTrapKmh: 0,
    aiTargetEt,
    aiTargetTrapMs,
    aiWheelspin: 0,
    aiFalseStart,
    aiFailure: 'none',
    aiFailureTimer: 0,
    aiScheduledFailureType,
    aiScheduledFailureDistM,

    raceClock: 0,
    finishHoldTimer: 0,
    // Dynamic 1–10% base wear (accumulates during run based on stress, oil, mistakes & pressure)
    tireWearAccum: 1.0,
    engineWearAccum: 1.0,
    gearboxWearAccum: 1.0,
    diffWearAccum: 1.0,
    evBatteryWearAccum: 1.0,
    evInverterWearAccum: 1.0,
    evMotorWearAccum: 1.0,
  };
}

export interface RaceControlInput {
  throttle: boolean;
  nos: boolean;
  shiftUpPressed: boolean;
  shiftDownPressed: boolean;
  skipBurnoutPressed: boolean;
}

export interface StepEvents {
  treeBeep?: 'amber' | 'green' | 'red';
  shifted?: boolean;
  perfectShift?: boolean;
  failed?: MechanicalFailureType;
  aiFailed?: MechanicalFailureType;
  aiFalseStart?: boolean;
}

function buildFailureReasonText(
  type: MechanicalFailureType,
  car: OwnedCar,
  specs: ComputedCarSpecs
): string {
  const fluids = car.fluids ?? createDefaultFluids();
  switch (type) {
    case 'engine':
      if (specs.wrongFuel) return 'Väärä polttoaine tankissa tuhosi moottorin välittömästi!';
      if (fluids.engineOil.condition < 25)
        return 'Vanha, mustunut moottoriöljy petti täydellä kuormalla — laakerit leikkasivat kiinni!';
      if (specs.engineStressRisk >= 70)
        return 'Liian kova ahtopaine / rasitus räjäytti moottorin kiertokangen läpi lohkosta!';
      return 'Moottori vaurioitui kovan kiihdytyksen aikana — konepellin alta nousee valkoista savua!';
    case 'gearbox':
      if (fluids.gearboxOil.condition < 25)
        return 'Kulunut vaihteistoöljy kuumensi rattaat — vaihdelaatikko leikkasi kiinni!';
      return 'Vaihdelaatikko ei kestänyt moottorin vääntöä — rattaat silppuuntuivat kipinöiden!';
    case 'diff':
      if (fluids.diffOil.condition < 25)
        return 'Peräöljyn laiminlyönti tuhosi tasauspyörästön — taka-akseli rusahti poikki!';
      return 'Perä hajosi lähdön/vedon kovassa väännössä — taka-akseli lukkiutui hetkeksi!';
    case 'tires': {
      const [minB, maxB] = specs.idealTirePressureRange;
      if (specs.tirePressureBar < minB - 0.25 || specs.tirePressureBar > maxB + 0.25) {
        return `Väärä rengaspaine (${specs.tirePressureBar.toFixed(1)} bar) ylikuumensi ja räjäytti renkaan!`;
      }
      return 'Loppuun ajettu rengas räjähti kesken kiihdytyksen — pito katosi täysin!';
    }
    case 'ev_battery':
      return 'Korkeajänniteakun lämpökarkaaminen! Pohjan alta puskee savua ja sähköisiä kipinöitä.';
    case 'ev_inverter':
      return 'Invertteri kärähti ylikuormituksessa! Sininen valokaari katkaisi sähkövedon.';
    case 'ev_motor':
      return 'Sähkömoottorin käämit paloivat ylikuormalla — tumma käry ja veto poikki!';
    default:
      return '';
  }
}

export function stepRacePhysics(
  state: RaceLiveState,
  dt: number,
  input: RaceControlInput,
  car: OwnedCar,
  specs: ComputedCarSpecs,
  weather: WeatherInfo,
  fokus = 80,
  timeOfDay: TimeOfDay = 'afternoon'
): StepEvents {
  const events: StepEvents = {};
  const isEv = specs.effectiveEngineType === 'electric';
  const fluids = car.fluids ?? createDefaultFluids();
  const engOil = OIL_GRADES[fluids.engineOil.grade] ?? OIL_GRADES.synthetic;
  const gbOil = OIL_GRADES[fluids.gearboxOil.grade] ?? OIL_GRADES.synthetic;
  const diffOil = OIL_GRADES[fluids.diffOil.grade] ?? OIL_GRADES.synthetic;

  const engWearScale =
    engOil.wearMult *
    (fluids.engineOil.ceramicRacesLeft > 0 ? CERAMIC_TREATMENT.wearReductionMult : 1) *
    (fluids.engineOil.condition < 30 ? 1.55 : 1);
  const gbWearScale =
    gbOil.wearMult *
    (fluids.gearboxOil.ceramicRacesLeft > 0 ? CERAMIC_TREATMENT.wearReductionMult : 1) *
    (fluids.gearboxOil.condition < 30 ? 1.55 : 1);
  const diffWearScale =
    diffOil.wearMult *
    (fluids.diffOil.ceramicRacesLeft > 0 ? CERAMIC_TREATMENT.wearReductionMult : 1) *
    (fluids.diffOil.condition < 30 ? 1.55 : 1);

  if (state.playerFlameTimer > 0) {
    state.playerFlameTimer = Math.max(0, state.playerFlameTimer - dt);
  }
  if (state.perfectShiftTimer > 0) {
    state.perfectShiftTimer = Math.max(0, state.perfectShiftTimer - dt);
  }
  if (state.perfectShiftBannerTimer > 0) {
    state.perfectShiftBannerTimer = Math.max(0, state.perfectShiftBannerTimer - dt);
  }
  if (state.playerFailure !== 'none') {
    state.playerFailureTimer += dt;
  }
  if (state.aiFailure !== 'none') {
    state.aiFailureTimer += dt;
  }

  // --- PHASE 1: BURNOUT ---
  if (state.phase === 'burnout') {
    if (input.skipBurnoutPressed) {
      state.phase = 'staging';
      state.stagingTimer = 0.45;
      state.treeTimer = 0;
      state.playerWheelspin = 0;
      state.playerRpm = specs.idleRpm;
      state.playerBoost = 0;
      return events;
    }

    state.burnoutTimer -= dt;
    const heatRate =
      (specs.tireCategory === 'full_slick' ? 32 : specs.tireCategory === 'semislick' ? 35 : 38) *
      (weather.moisture === 'wet' ? 0.65 : timeOfDay === 'morning' || timeOfDay === 'night' ? 0.85 : 1.0);

    if (input.throttle) {
      state.playerRpm += (specs.redlineRpm * 0.88 - state.playerRpm) * Math.min(1, dt * 8);
      state.playerWheelspin = 0.92;
      state.tireTemp = Math.min(110, state.tireTemp + dt * heatRate);
      state.tireWearAccum += dt * (state.tireTemp > 88 ? 2.6 : 0.9);
      if (specs.hasTurbo) {
        state.playerBoost = Math.min(0.65, state.playerBoost + dt * 0.9);
      }
    } else {
      state.playerRpm += (specs.idleRpm - state.playerRpm) * Math.min(1, dt * 6);
      state.playerWheelspin = 0;
      state.tireTemp = Math.max(18, state.tireTemp - dt * 5);
      state.playerBoost = Math.max(0, state.playerBoost - dt * 1.4);
    }

    if (state.burnoutTimer <= 0) {
      state.phase = 'staging';
      state.stagingTimer = 0.55;
      state.treeTimer = 0;
      state.playerWheelspin = 0;
      state.playerBoost = 0;
    }
    return events;
  }

  // --- PHASE 1.5: STAGING ---
  if (state.phase === 'staging') {
    state.playerWheelspin = 0;
    state.playerBoost = Math.max(0, state.playerBoost - dt * 2.5);
    state.playerRpm += (specs.idleRpm - state.playerRpm) * Math.min(1, dt * 7);

    if (input.throttle) {
      state.stagingTimer = 0.55;
    } else {
      state.stagingTimer -= dt;
      if (state.stagingTimer <= 0) {
        state.phase = 'countdown';
        state.treeTimer = 0;
      }
    }
    return events;
  }

  // --- PHASE 2: COUNTDOWN (CHRISTMAS TREE) ---
  if (state.phase === 'countdown') {
    const prevTimer = state.treeTimer;
    state.treeTimer += dt;

    if (prevTimer < 0.6 && state.treeTimer >= 0.6) {
      state.amberCount = 1;
      events.treeBeep = 'amber';
    } else if (prevTimer < 1.1 && state.treeTimer >= 1.1) {
      state.amberCount = 2;
      events.treeBeep = 'amber';
    } else if (prevTimer < 1.6 && state.treeTimer >= 1.6) {
      state.amberCount = 3;
      events.treeBeep = 'amber';
    }

    // Rare AI False Start right before green light!
    if (state.aiFalseStart && prevTimer < 1.88 && state.treeTimer >= 1.88) {
      state.aiLaunched = true;
      state.aiVelMs = 10;
      state.aiPosM = 2.5;
      state.phase = 'finished';
      state.finishHoldTimer = 1.9;
      events.treeBeep = 'red';
      events.aiFalseStart = true;
      return events;
    }

    // Player false start check
    if (input.throttle && state.treeTimer >= 0.45 && state.treeTimer < 2.1) {
      state.playerFalseStart = true;
      state.redLit = true;
      state.phase = 'finished';
      state.finishHoldTimer = 1.6;
      events.treeBeep = 'red';
      return events;
    }

    // Green light!
    if (state.treeTimer >= 2.1) {
      state.greenLit = true;
      state.phase = 'racing';
      state.raceClock = 0;
      events.treeBeep = 'green';
    }

    state.playerRpm += (specs.idleRpm - state.playerRpm) * Math.min(1, dt * 6);
    return events;
  }

  // --- PHASE 3 & 4: RACING / FINISHED COAST ---
  state.raceClock += dt;

  // Update AI opponent
  if (!state.aiFalseStart && state.raceClock >= state.aiRt) {
    state.aiLaunched = true;
    const aiElapsed = state.raceClock - state.aiRt;

    // Trigger scheduled AI mechanical breakdown if reached!
    if (
      state.aiFailure === 'none' &&
      state.aiScheduledFailureType !== 'none' &&
      state.aiScheduledFailureDistM !== null &&
      state.aiPosM >= state.aiScheduledFailureDistM
    ) {
      state.aiFailure = state.aiScheduledFailureType;
      state.aiFailureTimer = 0.01;
      state.aiWheelspin = 0;
      events.aiFailed = state.aiFailure;
    }

    if (state.aiFailure !== 'none') {
      // AI coasts down with brake/drag after breakdown
      const decel = state.aiFailure === 'tires' ? 9.5 : state.aiFailure === 'diff' ? 11.0 : 6.2;
      state.aiVelMs = Math.max(0, state.aiVelMs - decel * dt);
      state.aiPosM += state.aiVelMs * dt;
      state.aiWheelspin = 0;
    } else {
      const progress = aiElapsed / state.aiTargetEt;
      const prevPos = state.aiPosM;
      if (progress <= 1.25) {
        state.aiPosM = QUARTER_MILE_M * Math.pow(progress, 1.68);
        state.aiVelMs = Math.max(0, (state.aiPosM - prevPos) / dt);
      } else {
        state.aiPosM += state.aiVelMs * dt * 0.985;
      }

      // Visual AI wheelspin on damp/wet launches or first 1.2s
      if (weather.moisture === 'wet' && aiElapsed < 2.2) {
        state.aiWheelspin = Math.max(0, 0.85 - aiElapsed * 0.35);
      } else if (weather.moisture === 'damp' && aiElapsed < 1.3) {
        state.aiWheelspin = Math.max(0, 0.55 - aiElapsed * 0.4);
      } else {
        state.aiWheelspin = 0;
      }

      if (state.ai60ft === 0 && state.aiPosM >= SIXTY_FT_M) {
        state.ai60ft = Number(aiElapsed.toFixed(3));
      }
      if (state.aiEighth === 0 && state.aiPosM >= EIGHTH_MILE_M) {
        state.aiEighth = Number(aiElapsed.toFixed(3));
      }
      if (state.aiQuarter === null && state.aiPosM >= QUARTER_MILE_M) {
        state.aiQuarter = Number(aiElapsed.toFixed(3));
        state.aiTrapKmh = Math.round(state.aiTargetTrapMs * 3.6);
      }
    }
  }

  // Handle Player launch
  if (state.phase === 'racing' && !state.playerLaunched && input.throttle) {
    state.playerLaunched = true;
    const clampedFokus = Math.max(0, Math.min(100, fokus));
    const rtAdjust =
      clampedFokus >= 50
        ? -((clampedFokus - 50) / 50) * 0.045
        : ((50 - clampedFokus) / 50) * 0.12;
    state.playerRt = Number(Math.max(0.005, state.raceClock + rtAdjust).toFixed(3));
    state.playerRpm = Math.min(
      specs.redlineRpm * 0.92,
      Math.max(specs.idleRpm + 800, car.tuning.launchRpm)
    );
    if (specs.hasTurbo) {
      state.playerBoost = 0.45;
    }
  }

  // Handle gear shifts
  if (state.playerShiftCooldown > 0) {
    state.playerShiftCooldown = Math.max(0, state.playerShiftCooldown - dt);
  }

  const effectiveFinalDrive = isEv
    ? (car.tuning.evReductionRatio ?? car.tuning.finalDrive)
    : car.tuning.finalDrive;
  const customRatios = !isEv && car.parts.gearbox !== 'stock' ? car.tuning.gearRatios : undefined;
  const gearRatios = buildGearRatios(specs.gears, effectiveFinalDrive, customRatios);
  const wheelRadiusM = 0.325;

  const triggerPlayerFailure = (type: MechanicalFailureType) => {
    state.playerFailure = type;
    state.playerFailureReason = buildFailureReasonText(type, car, specs);
    state.playerFailureTimer = 0.01;
    state.playerNosActive = false;
    state.playerWheelspin = 0;
    if (type === 'engine') state.engineWearAccum = 92;
    else if (type === 'gearbox') state.gearboxWearAccum = 92;
    else if (type === 'diff') state.diffWearAccum = 92;
    else if (type === 'tires') state.tireWearAccum = 95;
    else if (type === 'ev_battery') state.evBatteryWearAccum = 92;
    else if (type === 'ev_inverter') state.evInverterWearAccum = 92;
    else if (type === 'ev_motor') state.evMotorWearAccum = 92;
    events.failed = type;
  };

  if (state.phase === 'racing' && state.playerFailure === 'none') {
    // Wrong fuel blows ICE engine immediately under load
    if (specs.wrongFuel && state.playerLaunched && state.raceClock >= 0.65) {
      triggerPlayerFailure('engine');
      return events;
    }

    // Dynamic wear & realistic mechanical failure probabilities under load
    if (state.playerLaunched && input.throttle && state.raceClock > 0.9) {
      const knockoff = getHiddenKnockoffRisk(car);

      // Wrong tire pressure accelerates tire wear!
      const [minB, maxB] = specs.idealTirePressureRange;
      const pressureOff =
        specs.tirePressureBar < minB
          ? minB - specs.tirePressureBar
          : specs.tirePressureBar > maxB
            ? specs.tirePressureBar - maxB
            : 0;
      if (pressureOff > 0.05) {
        state.tireWearAccum += dt * (pressureOff * 2.4);
      }

      if (isEv) {
        const batRisk = specs.evBatteryRisk ?? 6;
        const invRisk = specs.evInverterRisk ?? 6;
        const motRisk = specs.evMotorRisk ?? 6;
        state.evBatteryWearAccum += dt * (0.22 + (batRisk / 100) * 0.75);
        state.evInverterWearAccum += dt * (0.22 + (invRisk / 100) * 0.85);
        state.evMotorWearAccum += dt * (0.2 + (motRisk / 100) * 0.7);

        if (Math.random() < (0.0005 + (batRisk / 100) * 0.0065) * dt && batRisk > 28) {
          triggerPlayerFailure('ev_battery');
          return events;
        }
        if (Math.random() < (0.0005 + (invRisk / 100) * 0.0075) * dt && invRisk > 28) {
          triggerPlayerFailure('ev_inverter');
          return events;
        }
        if (Math.random() < (0.0005 + (motRisk / 100) * 0.006) * dt && motRisk > 28) {
          triggerPlayerFailure('ev_motor');
          return events;
        }
      } else {
        // ICE continuous dynamic wear scaled by oil quality & ceramic coating
        state.engineWearAccum += dt * (0.2 + (specs.engineStressRisk / 100) * 0.85) * engWearScale;
        state.gearboxWearAccum += dt * (0.18 + (specs.gearboxStressRisk / 100) * 0.75) * gbWearScale;

        const engWearFactor = Math.max(0.25, (110 - car.condition.engine) / 45);
        const gbWearFactor = Math.max(0.25, (110 - car.condition.gearbox) / 45);
        const nosKnockoffBonus =
          state.playerNosActive && car.parts.nos === 'alibaba_nos_150' ? 0.085 : 0;

        const engChancePerSec =
          (0.0008 + (specs.engineStressRisk / 100) * 0.0042) * engWearFactor +
          knockoff.engineRisk * 0.12 +
          nosKnockoffBonus;
        const gbChancePerSec =
          (0.0007 + (specs.gearboxStressRisk / 100) * 0.0038) * gbWearFactor +
          knockoff.gearboxRisk * 0.12;

        if (knockoff.engineRisk > 0) state.engineWearAccum += dt * knockoff.engineRisk * 5.5;
        if (knockoff.gearboxRisk > 0) state.gearboxWearAccum += dt * knockoff.gearboxRisk * 5.5;
        if (knockoff.tireRisk > 0) state.tireWearAccum += dt * knockoff.tireRisk * 6.5;

        if (Math.random() < engChancePerSec * dt) {
          triggerPlayerFailure('engine');
          return events;
        }
        if (Math.random() < gbChancePerSec * dt) {
          triggerPlayerFailure('gearbox');
          return events;
        }
      }

      // Differential & Tire wear + failure checks (apply to both ICE & EV!)
      state.diffWearAccum += dt * (0.16 + (specs.diffStressRisk / 100) * 0.7) * diffWearScale;
      const diffCond = car.condition.diff ?? 100;
      const diffWearFactor = Math.max(0.25, (110 - diffCond) / 45);
      const diffChancePerSec =
        specs.diffStressRisk > 32
          ? (0.0006 + (specs.diffStressRisk / 100) * 0.0045) * diffWearFactor
          : 0;
      if (diffChancePerSec > 0 && Math.random() < diffChancePerSec * dt) {
        triggerPlayerFailure('diff');
        return events;
      }

      const tireChancePerSec =
        specs.tireStressRisk > 40
          ? 0.0008 + ((specs.tireStressRisk - 35) / 65) * 0.012
          : 0;
      if (tireChancePerSec > 0 && Math.random() < tireChancePerSec * dt) {
        triggerPlayerFailure('tires');
        return events;
      }
    }

    // Gear shifts
    if (input.shiftUpPressed && state.playerGear < specs.gears && state.playerShiftCooldown <= 0) {
      let shiftPenalty =
        car.parts.gearbox === 'powerglide_pro' || car.parts.gearbox === 'race_dogbox'
          ? 0.055
          : car.parts.gearbox === 'sequential_6' || car.parts.gearbox === 'alibaba_seq_6'
            ? 0.08
            : car.parts.gearbox === 'reinforced' || car.parts.gearbox === 'alibaba_clutch_6puck'
              ? 0.13
              : car.parts.gearbox === 'sport_clutch'
                ? 0.17
                : 0.21;

      // Kujala Shift Kit (-10% shift time!)
      if (car.machining.includes('shift_kit')) {
        shiftPenalty *= 0.9;
      }

      const clampedFokus = Math.max(0, Math.min(100, fokus));
      if (clampedFokus < 40) {
        const fatigueRatio = (40 - clampedFokus) / 40;
        shiftPenalty *= 1 + fatigueRatio * 0.45;
      }

      const perfectWindowPct = 0.035 + (clampedFokus / 100) * 0.065;
      const isPerfectShift =
        Math.abs(state.playerRpm - specs.optimalShiftRpm) <=
        specs.optimalShiftRpm * perfectWindowPct;

      if (isPerfectShift) {
        shiftPenalty *= 0.75;
        state.perfectShiftTimer = 0.35;
        state.perfectShiftBannerTimer = 0.8;
        state.perfectShiftCount += 1;
        events.perfectShift = true;
      }

      state.playerGear += 1;
      state.playerShiftCooldown = shiftPenalty;
      state.playerFlameTimer = !isEv && specs.exhaustDiameterInches >= 3.0 ? 0.22 : 0.08;
      events.shifted = true;

      // Hard / late shift gearbox & diff stress
      const rpmRatio = state.playerRpm / specs.redlineRpm;
      if (rpmRatio > 0.97 && !isPerfectShift) {
        state.gearboxWearAccum += 1.4 * gbWearScale;
        state.diffWearAccum += 0.6 * diffWearScale;
        state.playerStressMeter += specs.gearboxStressRisk * 0.14;
      }
      if (specs.hasTurbo) {
        state.playerBoost = Math.max(0.25, state.playerBoost * (isPerfectShift ? 0.85 : 0.62));
      }
    } else if (input.shiftDownPressed && state.playerGear > 1 && state.playerShiftCooldown <= 0) {
      state.playerGear -= 1;
      state.playerShiftCooldown = 0.14;
      events.shifted = true;
    }
  }

  // Player longitudinal physics
  const totalRatio = gearRatios[Math.min(gearRatios.length - 1, state.playerGear - 1)];
  const wheelRpmFromSpeed = (state.playerVelMs / (2 * Math.PI * wheelRadiusM)) * 60 * totalRatio;

  const canApplyPower =
    state.phase === 'racing' &&
    state.playerLaunched &&
    state.playerFailure === 'none' &&
    input.throttle &&
    state.playerShiftCooldown <= 0;

  state.playerNosActive =
    canApplyPower && input.nos && specs.hasNos && state.playerNosRemaining > 0;
  if (state.playerNosActive) {
    state.playerNosRemaining = Math.max(0, state.playerNosRemaining - dt * 28);
    state.playerFlameTimer = 0.12;
  }

  // Turbo spool
  if (specs.hasTurbo) {
    if (canApplyPower) {
      const spoolRate = 0.95 + (state.playerRpm / specs.redlineRpm) * 1.4;
      state.playerBoost = Math.min(1, state.playerBoost + dt * spoolRate);
    } else {
      state.playerBoost = Math.max(0, state.playerBoost - dt * 2.2);
    }
  } else if (specs.hasSupercharger) {
    state.playerBoost = canApplyPower ? Math.min(1, state.playerRpm / specs.redlineRpm) : 0.1;
  } else {
    state.playerBoost = 0;
  }

  // Tire-category temperature grip multiplier
  let tireTempMult = 1.0;
  if (specs.tireCategory === 'street') {
    // Forgiving street tires: good grip right away, only degrade if severely overheated
    if (state.tireTemp > 88) {
      tireTempMult = Math.max(0.86, 1.0 - (state.tireTemp - 88) * 0.008);
    } else {
      tireTempMult = 1.02;
    }
  } else if (specs.tireCategory === 'semislick') {
    if (state.tireTemp >= 50 && state.tireTemp <= 84) {
      tireTempMult = 1.08 + weather.burnoutNeededBonus * 0.7;
    } else if (state.tireTemp > 84) {
      tireTempMult = Math.max(0.85, 1.05 - (state.tireTemp - 84) * 0.01);
    } else {
      tireTempMult = 0.9 + ((state.tireTemp - 18) / 32) * 0.15;
    }
  } else {
    // Full slicks: huge payoff in 60..86 °C window, noticeable slip if cold!
    if (state.tireTemp >= 60 && state.tireTemp <= 86) {
      tireTempMult = 1.12 + weather.burnoutNeededBonus;
    } else if (state.tireTemp > 86) {
      tireTempMult = Math.max(0.82, 1.08 - (state.tireTemp - 86) * 0.012);
    } else {
      tireTempMult = 0.8 + ((state.tireTemp - 18) / 42) * 0.26;
    }
  }

  const g = 9.81;
  const tractionLimitN = specs.grip * tireTempMult * specs.weightKg * g * 1.16;

  let accelMs2 = 0;

  if (canApplyPower) {
    const torqueCurve = evaluateTorqueCurveAtRpm(state.playerRpm, specs);
    const onLimiter = state.playerRpm >= specs.redlineRpm * 1.01;
    const limiterMult = onLimiter ? 0.12 : 1.0;
    const boostFactor = specs.hasTurbo ? 0.68 + state.playerBoost * 0.36 : 1.0;
    const nosMult = state.playerNosActive ? 1 + specs.nosHpBonus / Math.max(80, specs.hp) : 1.0;
    const perfectShiftMult = state.perfectShiftTimer > 0 ? 1.04 : 1.0;

    const effectiveTorque =
      specs.torqueNm * torqueCurve * boostFactor * nosMult * limiterMult * perfectShiftMult;

    const powerAssist = 1 + Math.max(0, (specs.hp / Math.max(100, specs.torqueNm) - 0.65) * 0.45);
    const wheelForceN = (effectiveTorque * totalRatio * 0.88 * powerAssist) / wheelRadiusM;

    if (wheelForceN > tractionLimitN) {
      const excessRatio = (wheelForceN - tractionLimitN) / tractionLimitN;
      state.playerWheelspin = Math.min(1, excessRatio * 0.85);
      const hookedForce = tractionLimitN * (0.86 - Math.min(0.14, excessRatio * 0.08));
      accelMs2 = hookedForce / specs.weightKg;
      state.tireWearAccum += dt * (0.7 + state.playerWheelspin * 1.6);
    } else {
      state.playerWheelspin = Math.max(0, state.playerWheelspin - dt * 5);
      accelMs2 = wheelForceN / specs.weightKg;
    }

    const dragForceN = 0.5 * 1.225 * 0.36 * 2.05 * state.playerVelMs * state.playerVelMs;
    const rollingN = specs.weightKg * g * 0.015;
    accelMs2 -= (dragForceN + rollingN) / specs.weightKg;

    const targetRpm = Math.max(
      specs.idleRpm + 500,
      wheelRpmFromSpeed * (1 + state.playerWheelspin * 0.28)
    );
    state.playerRpm +=
      (Math.min(specs.redlineRpm * 1.04, targetRpm) - state.playerRpm) * Math.min(1, dt * 15);

    // Mechanical stress buildup
    let stressRate = 0;
    if (onLimiter && !isEv) {
      stressRate += 26;
      state.engineWearAccum += dt * 3.0 * engWearScale;
    }
    if (!isEv) {
      if (specs.engineStressRisk > 58) stressRate += (specs.engineStressRisk - 55) * 0.42;
      if (specs.gearboxStressRisk > 62) stressRate += (specs.gearboxStressRisk - 58) * 0.38;
      if (state.playerNosActive && specs.engineStressRisk > 45) stressRate += 18;
    } else {
      const maxEvRisk = Math.max(
        specs.evBatteryRisk ?? 0,
        specs.evInverterRisk ?? 0,
        specs.evMotorRisk ?? 0
      );
      if (maxEvRisk > 58) stressRate += (maxEvRisk - 55) * 0.45;
    }
    if (specs.diffStressRisk > 64) {
      stressRate += (specs.diffStressRisk - 60) * 0.36;
    }

    state.playerStressMeter += stressRate * dt;

    if (state.playerStressMeter >= 100) {
      if (isEv) {
        const b = specs.evBatteryRisk ?? 0;
        const inv = specs.evInverterRisk ?? 0;
        const m = specs.evMotorRisk ?? 0;
        const failType: MechanicalFailureType =
          inv >= b && inv >= m ? 'ev_inverter' : b >= m ? 'ev_battery' : 'ev_motor';
        triggerPlayerFailure(failType);
      } else {
        const candidates: Array<{ type: MechanicalFailureType; risk: number }> = [
          { type: 'engine', risk: specs.engineStressRisk },
          { type: 'gearbox', risk: specs.gearboxStressRisk },
          { type: 'diff', risk: specs.diffStressRisk },
        ];
        candidates.sort((a, b) => b.risk - a.risk);
        triggerPlayerFailure(candidates[0].type);
      }
    }
  } else {
    state.playerWheelspin = Math.max(0, state.playerWheelspin - dt * 6);
    const dragDecel =
      (0.5 * 1.225 * 0.42 * 2.1 * state.playerVelMs * state.playerVelMs + specs.weightKg * g * 0.025) /
      specs.weightKg;
    // Different deceleration profiles for failures (diff brief rear lockup, tire blowout heavy drag)
    const failureBrake =
      state.playerFailure === 'diff' && state.playerFailureTimer < 0.35
        ? 14.5
        : state.playerFailure === 'tires'
          ? 8.0
          : 0;
    const finishBrake = state.phase === 'finished' ? 9.5 : 0;
    accelMs2 = -(dragDecel + finishBrake + failureBrake);

    const idleTarget =
      state.playerFailure !== 'none'
        ? 0
        : state.playerLaunched
          ? Math.max(specs.idleRpm, wheelRpmFromSpeed)
          : specs.idleRpm;
    state.playerRpm += (idleTarget - state.playerRpm) * Math.min(1, dt * 7);
  }

  state.playerVelMs = Math.max(0, state.playerVelMs + accelMs2 * dt);
  state.playerPosM += state.playerVelMs * dt;

  // Record splits
  if (state.playerLaunched && state.phase === 'racing') {
    const etNow = Math.max(0, state.raceClock - state.playerRt);
    if (state.player60ft === 0 && state.playerPosM >= SIXTY_FT_M) {
      state.player60ft = Number(etNow.toFixed(3));
    }
    if (state.playerEighth === 0 && state.playerPosM >= EIGHTH_MILE_M) {
      state.playerEighth = Number(etNow.toFixed(3));
    }
    if (state.playerQuarter === null && state.playerPosM >= QUARTER_MILE_M) {
      state.playerQuarter = Number(etNow.toFixed(3));
      state.playerTrapKmh = Math.round(state.playerVelMs * 3.6);
      state.phase = 'finished';
      state.finishHoldTimer = 1.3;
    }
  }

  // Clamp normal dynamic wear to 1–10% unless catastrophic failure occurred!
  if (state.playerFailure === 'none') {
    state.engineWearAccum = Math.min(10, Math.max(1, state.engineWearAccum));
    state.gearboxWearAccum = Math.min(10, Math.max(1, state.gearboxWearAccum));
    state.diffWearAccum = Math.min(10, Math.max(1, state.diffWearAccum));
    state.tireWearAccum = Math.min(10, Math.max(1, state.tireWearAccum));
    state.evBatteryWearAccum = Math.min(10, Math.max(1, state.evBatteryWearAccum));
    state.evInverterWearAccum = Math.min(10, Math.max(1, state.evInverterWearAccum));
    state.evMotorWearAccum = Math.min(10, Math.max(1, state.evMotorWearAccum));
  }

  // End race after breakdown coasting (give 2.2s for breakdown animation to play visibly!)
  if (
    state.phase === 'racing' &&
    state.playerFailure !== 'none' &&
    state.playerFailureTimer >= 2.2 &&
    (state.playerVelMs < 3.0 || state.playerFailureTimer >= 3.2)
  ) {
    state.phase = 'finished';
    state.finishHoldTimer = 1.1;
  }

  if (state.phase === 'finished') {
    state.finishHoldTimer = Math.max(0, state.finishHoldTimer - dt);
  }

  return events;
}
