import { ComputedCarSpecs, OwnedCar, RaceSetupPayload, WeatherInfo } from '../types';
import { evaluateTorqueCurveAtRpm, getHiddenKnockoffRisk } from './carSpecs';

export const QUARTER_MILE_M = 402.336;
export const EIGHTH_MILE_M = 201.168;
export const SIXTY_FT_M = 18.288;

export type RacePhase = 'burnout' | 'staging' | 'countdown' | 'racing' | 'finished';

export interface RaceLiveState {
  phase: RacePhase;
  burnoutTimer: number; // counts down from 3.0
  stagingTimer: number; // waits for throttle release + brief 0.55s staging beat
  tireTemp: number; // 20..110 (optimal 58..84)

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
  playerFailure: 'none' | 'engine' | 'gearbox';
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

  raceClock: number; // seconds since green light
  finishHoldTimer: number; // short pause after finish before showing Aikakortti
  tireWearAccum: number;
  engineWearAccum: number;
  gearboxWearAccum: number;
}

export function buildGearRatios(numGears: number, finalDrive: number): number[] {
  // Realistic progressive drag gear ratios (including 1-speed & 2-speed EVs)
  const baseSets: Record<number, number[]> = {
    1: [1.15],
    2: [2.05, 1.12],
    3: [2.45, 1.48, 1.0],
    4: [3.15, 2.02, 1.38, 1.0],
    5: [3.45, 2.25, 1.56, 1.16, 0.9],
    6: [3.62, 2.38, 1.68, 1.26, 1.0, 0.82],
  };
  const set = baseSets[numGears] ?? baseSets[5];
  return set.map((r) => r * finalDrive);
}

export function createInitialRaceState(
  car: OwnedCar,
  setup: RaceSetupPayload
): RaceLiveState {
  const [minRt, maxRt] = setup.rivalReactionRange;
  const aiRt = Number((minRt + Math.random() * (maxRt - minRt)).toFixed(3));
  const aiTargetEt = Number((setup.rivalTargetEt + (Math.random() * 0.24 - 0.12)).toFixed(3));
  const aiTargetTrapMs = (setup.rivalTargetTrapKmh + (Math.random() * 6 - 3)) / 3.6;

  return {
    phase: 'burnout',
    burnoutTimer: 3.0,
    stagingTimer: 0.55,
    tireTemp: 24,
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

    raceClock: 0,
    finishHoldTimer: 0,
    tireWearAccum: 2,
    engineWearAccum: 2,
    gearboxWearAccum: 2,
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
  failed?: 'engine' | 'gearbox';
}

export function stepRacePhysics(
  state: RaceLiveState,
  dt: number,
  input: RaceControlInput,
  car: OwnedCar,
  specs: ComputedCarSpecs,
  weather: WeatherInfo,
  fokus = 80
): StepEvents {
  const events: StepEvents = {};

  if (state.playerFlameTimer > 0) {
    state.playerFlameTimer = Math.max(0, state.playerFlameTimer - dt);
  }
  if (state.perfectShiftTimer > 0) {
    state.perfectShiftTimer = Math.max(0, state.perfectShiftTimer - dt);
  }
  if (state.perfectShiftBannerTimer > 0) {
    state.perfectShiftBannerTimer = Math.max(0, state.perfectShiftBannerTimer - dt);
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
    if (input.throttle) {
      state.playerRpm += (specs.redlineRpm * 0.88 - state.playerRpm) * Math.min(1, dt * 8);
      state.playerWheelspin = 0.92;
      state.tireTemp = Math.min(110, state.tireTemp + dt * 34);
      state.tireWearAccum += dt * (state.tireTemp > 86 ? 4.5 : 1.6);
      if (specs.hasTurbo) {
        state.playerBoost = Math.min(0.65, state.playerBoost + dt * 0.9);
      }
    } else {
      state.playerRpm += (specs.idleRpm - state.playerRpm) * Math.min(1, dt * 6);
      state.playerWheelspin = 0;
      state.tireTemp = Math.max(20, state.tireTemp - dt * 5);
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

  // --- PHASE 1.5: STAGING (WAIT FOR PLAYER TO RELEASE THROTTLE AFTER BURNOUT — NEVER DQ HERE!) ---
  if (state.phase === 'staging') {
    state.playerWheelspin = 0;
    state.playerBoost = Math.max(0, state.playerBoost - dt * 2.5);
    state.playerRpm += (specs.idleRpm - state.playerRpm) * Math.min(1, dt * 7);

    if (input.throttle) {
      // Wait patiently until the player lets off the gas pedal from the burnout!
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

    // Ambers at 0.6s, 1.1s, 1.6s; Green at 2.1s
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

    // Check false start ONLY if player actively hits throttle during amber lights before green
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

  // Update AI opponent smoothly along a realistic drag velocity profile
  if (state.raceClock >= state.aiRt) {
    state.aiLaunched = true;
    const aiElapsed = state.raceClock - state.aiRt;
    // Smooth acceleration curve: x(t) = 402.336 * (t / T)^1.68 -> realistic 60ft, 1/8, 1/4 splits
    const progress = aiElapsed / state.aiTargetEt;
    const prevPos = state.aiPosM;
    if (progress <= 1.25) {
      state.aiPosM = QUARTER_MILE_M * Math.pow(progress, 1.68);
      state.aiVelMs = Math.max(0, (state.aiPosM - prevPos) / dt);
    } else {
      state.aiPosM += state.aiVelMs * dt * 0.985;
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

  // Handle Player launch:
  // High Fokus (50..100%) shaves up to -0.045s off RT; exhausted Fokus (0..50%) adds up to +0.120s penalty!
  if (state.phase === 'racing' && !state.playerLaunched && input.throttle) {
    state.playerLaunched = true;
    const clampedFokus = Math.max(0, Math.min(100, fokus));
    const rtAdjust =
      clampedFokus >= 50
        ? -((clampedFokus - 50) / 50) * 0.045
        : ((50 - clampedFokus) / 50) * 0.12;
    state.playerRt = Number(Math.max(0.005, state.raceClock + rtAdjust).toFixed(3));
    // Launch control kick to configured launchRpm
    state.playerRpm = Math.min(specs.redlineRpm * 0.92, Math.max(specs.idleRpm + 800, car.tuning.launchRpm));
    if (specs.hasTurbo) {
      state.playerBoost = 0.45;
    }
  }

  // Handle gear shifts
  if (state.playerShiftCooldown > 0) {
    state.playerShiftCooldown = Math.max(0, state.playerShiftCooldown - dt);
  }

  const gearRatios = buildGearRatios(specs.gears, car.tuning.finalDrive);
  const wheelRadiusM = 0.325;

  if (state.phase === 'racing' && state.playerFailure === 'none') {
    // Wrong fuel in tank (petrol in diesel OR diesel in petrol) blows the engine immediately under load!
    if (specs.wrongFuel && state.playerLaunched && state.raceClock >= 0.65) {
      state.playerFailure = 'engine';
      state.engineWearAccum = 95;
      state.phase = 'finished';
      state.finishHoldTimer = 2.0;
      events.failed = 'engine';
      return events;
    }

    // Small realistic random mechanical breakdown chance under hard full-throttle load
    // (~1.2% per race on a fresh quality car, dramatically higher with cheap AladdinBaba parts!)
    if (state.playerLaunched && input.throttle && state.raceClock > 1.2) {
      const knockoff = getHiddenKnockoffRisk(car);
      const engWearFactor = Math.max(0.25, (110 - car.condition.engine) / 45);
      const gbWearFactor = Math.max(0.25, (110 - car.condition.gearbox) / 45);
      const nosKnockoffBonus =
        state.playerNosActive && car.parts.nos === 'alibaba_nos_150' ? 0.085 : 0;
      const engChancePerSec =
        (0.0012 + (specs.engineStressRisk / 100) * 0.0038) * engWearFactor +
        knockoff.engineRisk * 0.125 +
        nosKnockoffBonus;
      const gbChancePerSec =
        (0.001 + (specs.gearboxStressRisk / 100) * 0.0032) * gbWearFactor +
        knockoff.gearboxRisk * 0.125;

      // Cheap knockoff parts also chew through condition noticeably faster under full load
      if (knockoff.engineRisk > 0) {
        state.engineWearAccum += dt * knockoff.engineRisk * 6.5;
      }
      if (knockoff.gearboxRisk > 0) {
        state.gearboxWearAccum += dt * knockoff.gearboxRisk * 6.5;
      }
      if (knockoff.tireRisk > 0) {
        state.tireWearAccum += dt * knockoff.tireRisk * 7.5;
      }

      if (Math.random() < engChancePerSec * dt) {
        state.playerFailure = 'engine';
        state.engineWearAccum = Math.max(state.engineWearAccum, 88);
        state.phase = 'finished';
        state.finishHoldTimer = 2.0;
        events.failed = 'engine';
        return events;
      }
      if (Math.random() < gbChancePerSec * dt) {
        state.playerFailure = 'gearbox';
        state.gearboxWearAccum = Math.max(state.gearboxWearAccum, 88);
        state.phase = 'finished';
        state.finishHoldTimer = 2.0;
        events.failed = 'gearbox';
        return events;
      }
    }

    if (input.shiftUpPressed && state.playerGear < specs.gears && state.playerShiftCooldown <= 0) {
      // Shift quality check: near optimalShiftRpm gives faster shift + boost retention + torque surge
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

      const clampedFokus = Math.max(0, Math.min(100, fokus));
      // Fatigue penalty: low/0% Fokus slows down gear shifts by up to +45%!
      if (clampedFokus < 40) {
        const fatigueRatio = (40 - clampedFokus) / 40; // 0..1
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
      state.playerFlameTimer = specs.exhaustDiameterInches >= 3.0 ? 0.22 : 0.08;
      events.shifted = true;

      // Hard shift gearbox stress
      const rpmRatio = state.playerRpm / specs.redlineRpm;
      if (rpmRatio > 0.97 && !isPerfectShift) {
        state.gearboxWearAccum += 1.2;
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
  const totalRatio = gearRatios[state.playerGear - 1];
  const wheelRpmFromSpeed = (state.playerVelMs / (2 * Math.PI * wheelRadiusM)) * 60 * totalRatio;

  const canApplyPower =
    state.phase === 'racing' &&
    state.playerLaunched &&
    state.playerFailure === 'none' &&
    input.throttle &&
    state.playerShiftCooldown <= 0;

  // NOS logic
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

  // Tire temperature grip multiplier
  let tireTempMult = 1.0;
  if (state.tireTemp >= 58 && state.tireTemp <= 84) {
    tireTempMult = 1.08 + weather.burnoutNeededBonus; // Optimal green zone!
  } else if (state.tireTemp > 84) {
    tireTempMult = Math.max(0.84, 1.05 - (state.tireTemp - 84) * 0.01); // Overheated
  } else {
    // Cold tires
    tireTempMult = 0.92 - weather.burnoutNeededBonus * 0.5 + ((state.tireTemp - 20) / 38) * 0.14;
  }

  const g = 9.81;
  // Traction force limit in Newtons
  const tractionLimitN = specs.grip * tireTempMult * specs.weightKg * g * 1.16;

  let accelMs2 = 0;

  if (canApplyPower) {
    // Compute torque at current RPM using the engine's authentic powerband (low-end vs high-rev)
    const torqueCurve = evaluateTorqueCurveAtRpm(state.playerRpm, specs);

    // Rev limiter cut above redline
    const onLimiter = state.playerRpm >= specs.redlineRpm * 1.01;
    const limiterMult = onLimiter ? 0.12 : 1.0;

    // Turbo boost factor
    const boostFactor = specs.hasTurbo ? 0.68 + state.playerBoost * 0.36 : 1.0;

    // NOS bonus
    const nosMult = state.playerNosActive ? 1 + specs.nosHpBonus / Math.max(80, specs.hp) : 1.0;

    // Clean Perfect Shift smoothness kick (+4% brief torque retention)
    const perfectShiftMult = state.perfectShiftTimer > 0 ? 1.04 : 1.0;

    // Effective power-derived torque scaled cleanly so ET matches estimatedEt
    const effectiveTorque =
      specs.torqueNm * torqueCurve * boostFactor * nosMult * limiterMult * perfectShiftMult;

    // Wheel force F = (T * gearRatio * drivetrainEff) / wheelRadius
    // Boosted slightly by hp/torque scaling so high-RPM cars shine
    const powerAssist = 1 + Math.max(0, (specs.hp / Math.max(100, specs.torqueNm) - 0.65) * 0.45);
    const wheelForceN = (effectiveTorque * totalRatio * 0.88 * powerAssist) / wheelRadiusM;

    if (wheelForceN > tractionLimitN) {
      // Wheelspin!
      const excessRatio = (wheelForceN - tractionLimitN) / tractionLimitN;
      state.playerWheelspin = Math.min(1, excessRatio * 0.85);
      // Spinning tires deliver ~84% of peak traction until they hook
      const hookedForce = tractionLimitN * (0.86 - Math.min(0.14, excessRatio * 0.08));
      accelMs2 = hookedForce / specs.weightKg;
      state.tireWearAccum += dt * (1.8 + state.playerWheelspin * 3.0);
    } else {
      state.playerWheelspin = Math.max(0, state.playerWheelspin - dt * 5);
      accelMs2 = wheelForceN / specs.weightKg;
    }

    // Aerodynamic drag + rolling resistance
    const dragForceN = 0.5 * 1.225 * 0.36 * 2.05 * state.playerVelMs * state.playerVelMs;
    const rollingN = specs.weightKg * g * 0.015;
    accelMs2 -= (dragForceN + rollingN) / specs.weightKg;

    // RPM tracking (includes wheelspin flare)
    const targetRpm = Math.max(
      specs.idleRpm + 500,
      wheelRpmFromSpeed * (1 + state.playerWheelspin * 0.28)
    );
    state.playerRpm += (Math.min(specs.redlineRpm * 1.04, targetRpm) - state.playerRpm) * Math.min(1, dt * 15);

    // Mechanical stress buildup (can cause Konerikko or Vaihdelaatikko levisi!)
    let stressRate = 0;
    if (onLimiter) {
      stressRate += 26;
      state.engineWearAccum += dt * 4.5;
    }
    if (specs.engineStressRisk > 58) {
      stressRate += (specs.engineStressRisk - 55) * 0.42;
    }
    if (specs.gearboxStressRisk > 62) {
      stressRate += (specs.gearboxStressRisk - 58) * 0.38;
    }
    if (state.playerNosActive && specs.engineStressRisk > 45) {
      stressRate += 18;
    }
    state.playerStressMeter += stressRate * dt;

    if (state.playerStressMeter >= 100) {
      const isGearbox = specs.gearboxStressRisk > specs.engineStressRisk;
      state.playerFailure = isGearbox ? 'gearbox' : 'engine';
      state.playerNosActive = false;
      state.playerWheelspin = 0;
      events.failed = state.playerFailure;
    }
  } else {
    // Coasting / braking after finish / shift cut
    state.playerWheelspin = Math.max(0, state.playerWheelspin - dt * 6);
    const dragDecel =
      (0.5 * 1.225 * 0.42 * 2.1 * state.playerVelMs * state.playerVelMs + specs.weightKg * g * 0.025) /
      specs.weightKg;
    const finishBrake = state.phase === 'finished' ? 9.5 : 0;
    accelMs2 = -(dragDecel + finishBrake);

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

  // If mechanical failure happened and car coasted almost to a halt (or AI finished well ahead)
  if (
    state.phase === 'racing' &&
    state.playerFailure !== 'none' &&
    (state.playerVelMs < 2.5 || (state.aiQuarter !== null && state.raceClock > state.aiQuarter + 2.5))
  ) {
    state.phase = 'finished';
    state.finishHoldTimer = 1.2;
  }

  if (state.phase === 'finished') {
    state.finishHoldTimer = Math.max(0, state.finishHoldTimer - dt);
  }

  return events;
}
