import { useEffect, useRef, useState } from 'react';
import { Flame, SkipForward, X } from 'lucide-react';
import { getCarModel } from '../../data/cars';
import { WEATHER_DATA } from '../../data/world';
import { audioEngine } from '../../engine/audioEngine';
import { drawTopDownCarModel } from '../../engine/carCanvasRenderer';
import { computeCarSpecs } from '../../engine/carSpecs';
import {
  createInitialRaceState,
  QUARTER_MILE_M,
  RaceLiveState,
  stepRacePhysics,
} from '../../engine/dragPhysics';
import { useGameStore } from '../../store/useGameStore';
import { pickSpeechBubble, useI18n } from '../../i18n/translations';
import { MechanicalFailureType, RaceSetupPayload } from '../../types';
import { RivalAvatar } from '../art/RivalAvatar';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  kind:
    | 'smoke'
    | 'burnout_smoke'
    | 'white_smoke'
    | 'flame'
    | 'spark'
    | 'blue_spark'
    | 'dark_smoke'
    | 'voimasavu';
}

interface SkidMarkSegment {
  m1: number;
  m2: number;
  alpha: number;
  width: number;
}

interface HudSnapshot {
  phase: RaceLiveState['phase'];
  burnoutTimer: number;
  tireTemp: number;
  rpm: number;
  redline: number;
  optimalShiftRpm: number;
  gear: number;
  maxGears: number;
  speedKmh: number;
  boost: number;
  nosPct: number;
  nosActive: boolean;
  posM: number;
  aiPosM: number;
  falseStart: boolean;
  failure: MechanicalFailureType;
  stressPct: number;
  perfectShiftBannerTimer: number;
  perfectShiftCount: number;
}

export function DragRaceCanvas({ setup }: { setup: RaceSetupPayload }) {
  const { lang, tx } = useI18n();
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const weather = useGameStore((s) => s.weather);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const fokus = useGameStore((s) => s.fiilis);
  const muted = useGameStore((s) => s.muted);
  const screenShakeEnabled = useGameStore((s) => s.screenShakeEnabled);
  const language = useGameStore((s) => s.language);
  const completeRace = useGameStore((s) => s.completeRace);

  const activeCar = cars.find((c) => c.instanceId === activeCarId)!;
  const activeModel = getCarModel(activeCar.modelId);
  const rivalModel = getCarModel(setup.rivalCarModelId);
  const weatherInfo = WEATHER_DATA[weather];
  const specs = computeCarSpecs(activeCar, weatherInfo, timeOfDay);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const raceStateRef = useRef<RaceLiveState>(
    createInitialRaceState(activeCar, setup, weatherInfo, timeOfDay)
  );
  const particlesRef = useRef<Particle[]>([]);
  const skidMarksRef = useRef<SkidMarkSegment[]>([]);
  const burnoutRubberRef = useRef(0);
  const lastSkidPosRef = useRef(0);
  const finishedDispatchedRef = useRef(false);

  // v0.7 Beta: Suomi-core Rival Speech Bubble state & cooldown refs
  const [rivalSpeech, setRivalSpeech] = useState<{ text: string; speaker: string } | null>(null);
  const speechStateRef = useRef({
    shownPreLaunch: false,
    shownWheelspin: false,
    shownAiLead: false,
    shownPlayerOvertake: false,
    shownAiBreakdown: false,
    lastWasBehind: false,
    clearAt: 0,
  });

  // Control refs (multi-touch + keyboard)
  const controlsRef = useRef({
    throttle: false,
    nos: false,
    shiftUpQueued: false,
    shiftDownQueued: false,
    skipBurnoutQueued: false,
  });

  // Visual pressed states for touch buttons
  const [throttlePressed, setThrottlePressed] = useState(false);
  const [nosPressed, setNosPressed] = useState(false);

  const [hud, setHud] = useState<HudSnapshot>({
    phase: 'burnout',
    burnoutTimer: 3.0,
    tireTemp: 24,
    rpm: specs.idleRpm,
    redline: specs.redlineRpm,
    optimalShiftRpm: specs.optimalShiftRpm,
    gear: 1,
    maxGears: specs.gears,
    speedKmh: 0,
    boost: 0,
    nosPct: activeCar.nosBottles,
    nosActive: false,
    posM: 0,
    aiPosM: 0,
    falseStart: false,
    failure: 'none',
    stressPct: 0,
    perfectShiftBannerTimer: 0,
    perfectShiftCount: 0,
  });

  // Start & clean up procedural Web Audio engine + launch crowd ambience (no crowd at Kukonkoivu!)
  useEffect(() => {
    audioEngine.setMuted(muted);
    audioEngine.startEngine(specs.effectiveEngineType, specs.exhaustDiameterInches, specs.isDiesel);
    if (setup.venue !== 'kukonkoivu' && setup.venue !== 'street') {
      audioEngine.startCrowdAmbience();
    }
    return () => {
      audioEngine.stopEngine();
      audioEngine.stopCrowdAmbience();
    };
  }, [specs.effectiveEngineType, specs.exhaustDiameterInches, specs.isDiesel, muted, setup.venue]);

  // Desktop keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      audioEngine.unlock();
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        controlsRef.current.throttle = true;
        setThrottlePressed(true);
      } else if (
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight' ||
        e.code === 'ArrowRight' ||
        e.code === 'KeyD'
      ) {
        e.preventDefault();
        controlsRef.current.shiftUpQueued = true;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        controlsRef.current.shiftDownQueued = true;
      } else if (e.code === 'KeyN') {
        e.preventDefault();
        controlsRef.current.nos = true;
        setNosPressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        controlsRef.current.throttle = false;
        setThrottlePressed(false);
      } else if (e.code === 'KeyN') {
        controlsRef.current.nos = false;
        setNosPressed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60 FPS Canvas + Fixed-Timestep Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    const fixedDt = 1 / 120;
    let hudTick = 0;

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const loop = (now: number) => {
      const frameDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      accumulator += frameDt;

      const state = raceStateRef.current;

      // Fixed-timestep physics update
      while (accumulator >= fixedDt) {
        const events = stepRacePhysics(
          state,
          fixedDt,
          {
            throttle: controlsRef.current.throttle,
            nos: controlsRef.current.nos,
            shiftUpPressed: controlsRef.current.shiftUpQueued,
            shiftDownPressed: controlsRef.current.shiftDownQueued,
            skipBurnoutPressed: controlsRef.current.skipBurnoutQueued,
          },
          activeCar,
          specs,
          weatherInfo,
          fokus,
          timeOfDay
        );

        controlsRef.current.shiftUpQueued = false;
        controlsRef.current.shiftDownQueued = false;
        controlsRef.current.skipBurnoutQueued = false;

        if (events.treeBeep) audioEngine.playTreeBeep(events.treeBeep);
        if (events.shifted) audioEngine.playShiftClunk(specs.hasTurbo);
        if (events.perfectShift) audioEngine.playTreeBeep('green');
        if (events.failed) audioEngine.playFailureForType(events.failed);
        if (events.aiFailed) audioEngine.playFailureForType(events.aiFailed);

        accumulator -= fixedDt;
      }

      // Update continuous engine audio
      audioEngine.updateEngine({
        rpm: state.playerRpm,
        redline: specs.redlineRpm,
        throttle:
          controlsRef.current.throttle &&
          state.phase !== 'countdown' &&
          state.phase !== 'staging',
        boostLevel: state.playerBoost,
        hasTurbo: specs.hasTurbo,
        hasSupercharger: specs.hasSupercharger,
        wheelspin: state.playerWheelspin,
        nosActive: state.playerNosActive,
        failed: state.playerFailure !== 'none',
      });

      // Update launch crowd cheering — swells on green-light launch and fades smoothly as cars pull away!
      audioEngine.updateCrowdDistance(
        state.playerPosM,
        state.phase === 'racing' && state.playerPosM < 35
      );

      // Check race completion dispatch
      if (state.phase === 'finished' && state.finishHoldTimer <= 0 && !finishedDispatchedRef.current) {
        finishedDispatchedRef.current = true;
        const aiFinalEt = state.aiQuarter ?? state.aiTargetEt;
        const aiFinalTrap = state.aiTrapKmh || Math.round(state.aiTargetTrapMs * 3.6);
        const playerTotalTime =
          state.playerQuarter !== null ? state.playerRt + state.playerQuarter : Infinity;
        const aiTotalTime = state.aiRt + aiFinalEt;
        const playerWon =
          !state.playerFalseStart &&
          state.playerFailure === 'none' &&
          (state.aiFalseStart ||
            (state.playerQuarter !== null &&
              (state.aiFailure !== 'none' || playerTotalTime <= aiTotalTime)));

        const isEv = activeModel.engineType === 'electric';
        const fuelUsed = isEv
          ? Number((4.8 + (specs.hp / 450) * 3.2).toFixed(1))
          : Number((2.4 + (specs.hp / 350) * 1.6).toFixed(1));
        const nosUsed = Math.max(0, Math.round(activeCar.nosBottles - state.playerNosRemaining));

        completeRace({
          mode: setup.mode,
          opponentName: setup.rivalName,
          opponentCarName: setup.rivalCarName,
          playerWon,
          falseStart: state.playerFalseStart,
          opponentFalseStart: state.aiFalseStart,
          mechanicalFailure: state.playerFailure,
          opponentFailure: state.aiFailure,
          failureReasonText: state.playerFailureReason || undefined,
          playerRt: state.playerRt,
          player60ft: state.player60ft,
          playerEighthEt: state.playerEighth,
          playerQuarterEt: state.playerQuarter,
          playerTrapKmh: state.playerTrapKmh,
          opponentRt: state.aiRt,
          opponent60ft: state.ai60ft || Number((aiFinalEt * 0.145).toFixed(3)),
          opponentEighthEt: state.aiEighth || Number((aiFinalEt * 0.64).toFixed(3)),
          opponentQuarterEt: state.aiFailure !== 'none' ? 99.999 : aiFinalEt,
          opponentTrapKmh: state.aiFailure !== 'none' ? 0 : aiFinalTrap,
          prizeMoney: 0,
          sponsorMoney: 0,
          fuelUsed,
          nosUsed,
          engineWear: Math.round(isEv ? state.evBatteryWearAccum : state.engineWearAccum),
          gearboxWear: Math.round(isEv ? state.evInverterWearAccum : state.gearboxWearAccum),
          diffWear: Math.round(state.diffWearAccum),
          tireWear: Math.round(state.tireWearAccum),
          newRecord: false,
        });
        return;
      }

      // --- RENDER 2.5D VERTICAL TRACK ON CANVAS ---
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const pxPerMeter = 13.5;

      // Subtle camera shake at high speed / launch / failure (respects Settings -> screenShakeEnabled)
      let shakeX = 0;
      let shakeY = 0;
      if (screenShakeEnabled && state.phase === 'racing') {
        const speedShake = Math.min(2.8, (state.playerVelMs / 72) * 2.3);
        const spinShake = state.playerWheelspin * 2.5;
        const nosShake = state.playerNosActive ? 1.8 : 0;
        const failShake = state.playerFailure !== 'none' && state.playerFailureTimer < 0.7 ? 5.2 : 0;
        const amp = speedShake + spinShake + nosShake + failShake;
        shakeX = (Math.random() - 0.5) * amp;
        shakeY = (Math.random() - 0.5) * amp;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      const isStreetRace = setup.venue === 'street';
      const isKukonkoivu = setup.venue === 'kukonkoivu';

      // Background: Urban night city blocks, Kukonkoivu industrial concrete yard, or Finnish pine forest
      ctx.fillStyle = isStreetRace
        ? '#0b0f1a'
        : isKukonkoivu
          ? '#1e242b'
          : weather === 'cool_evening'
            ? '#0d1a14'
            : '#13261c';
      ctx.fillRect(-10, -10, w + 20, h + 20);

      // Street / Runway asphalt dimensions
      const trackW = Math.min(340, w * 0.72);
      const trackLeft = (w - trackW) / 2;
      const trackRight = trackLeft + trackW;
      const centerX = w / 2;

      // Player anchor Y (lower third, leaving room for bottom controls)
      const playerScreenY = h * 0.64;
      const camPosM = state.playerPosM;

      // Helper: convert world meters to screen Y (moving upward as meters increase)
      const worldToY = (meters: number) => playerScreenY - (meters - camPosM) * pxPerMeter;

      if (isStreetRace) {
        // ================= URBAN NIGHT STREET ENVIRONMENT (NO SPECTATORS, NO AIRFIELD) =================
        // Paved sidewalks on both sides of the street
        const sidewalkW = 36;
        ctx.fillStyle = '#252e40';
        ctx.fillRect(trackLeft - sidewalkW, -10, sidewalkW, h + 20);
        ctx.fillRect(trackRight, -10, sidewalkW, h + 20);

        // Sidewalk paving slab lines
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.lineWidth = 1.5;
        const firstSlab = Math.floor((camPosM - 20) / 3);
        const lastSlab = Math.ceil((camPosM + 80) / 3);
        for (let s = firstSlab; s <= lastSlab; s++) {
          const sy = worldToY(s * 3);
          if (sy < -10 || sy > h + 10) continue;
          ctx.beginPath();
          ctx.moveTo(trackLeft - sidewalkW, sy);
          ctx.lineTo(trackLeft, sy);
          ctx.moveTo(trackRight, sy);
          ctx.lineTo(trackRight + sidewalkW, sy);
          ctx.stroke();
        }

        // City buildings lining both sides of the street (apartments, shops, neon signs)
        const neonLabels = ['GRILLI', '24H', 'BAARI', 'KAHVILA', 'PIZZA', 'KINO'];
        const neonColors = ['#ec4899', '#38bdf8', '#f59e0b', '#22c55e', '#f97316', '#a855f7'];
        const firstBldg = Math.floor((camPosM - 30) / 24);
        const lastBldg = Math.ceil((camPosM + 95) / 24);
        for (let b = firstBldg; b <= lastBldg; b++) {
          const bTopY = worldToY((b + 1) * 24 - 2);
          const bBotY = worldToY(b * 24 + 2);
          if (bBotY < -40 || bTopY > h + 40) continue;
          const bH = bBotY - bTopY;

          for (const side of ['left', 'right'] as const) {
            const isLeft = side === 'left';
            const seed = Math.abs(b * 31 + (isLeft ? 7 : 19));
            // Occasional side-street alley gap
            if (seed % 5 === 0) continue;

            const bW = 78 + (seed % 38);
            const bx = isLeft ? trackLeft - sidewalkW - bW - 2 : trackRight + sidewalkW + 2;

            // Building roof footprint
            const roofShades = ['#182032', '#1e273a', '#161e2e', '#232c42'];
            ctx.fillStyle = roofShades[seed % roofShades.length];
            ctx.fillRect(bx, bTopY, bW, bH);
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(bx, bTopY, bW, bH);

            // Rooftop HVAC / skylight details
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(bx + 12, bTopY + 14, 22, 16);
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx + 12, bTopY + 14, 22, 16);

            // Warm lit facade windows along street edge
            const winX = isLeft ? bx + bW - 8 : bx + 3;
            for (let wy = bTopY + 12; wy < bBotY - 14; wy += 24) {
              const lit = (seed + Math.floor(wy)) % 3 !== 0;
              ctx.fillStyle = lit ? '#fde047' : '#0f172a';
              ctx.fillRect(winX, wy, 5, 13);
            }

            // Occasional glowing neon shop sign protruding over sidewalk
            if (seed % 3 === 1) {
              const signColor = neonColors[seed % neonColors.length];
              const signY = (bTopY + bBotY) / 2;
              const signX = isLeft ? trackLeft - sidewalkW + 2 : trackRight + sidewalkW - 30;
              ctx.save();
              ctx.shadowColor = signColor;
              ctx.shadowBlur = 12;
              ctx.fillStyle = '#090d16';
              ctx.strokeStyle = signColor;
              ctx.lineWidth = 1.8;
              ctx.fillRect(signX, signY - 8, 28, 16);
              ctx.strokeRect(signX, signY - 8, 28, 16);
              ctx.fillStyle = signColor;
              ctx.font = 'bold 7px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(neonLabels[seed % neonLabels.length], signX + 14, signY + 2.5);
              ctx.restore();
            }
          }
        }
      } else {
        // ================= OFFICIAL VESIVEHMAA AIRFIELD (TREES, HANGARS, SPECTATORS) =================
        // Spectator grandstand zones along the 402m strip
        const isOfficialCrowd = setup.mode === 'season' || setup.mode === 'sidebet';
        const spectatorZones = isOfficialCrowd
          ? [
              { startM: -6, endM: 50, bothSides: true, rows: 3 },
              { startM: 186, endM: 218, bothSides: true, rows: 2 },
              { startM: 378, endM: 414, bothSides: true, rows: 3 },
            ]
          : [{ startM: -4, endM: 18, bothSides: false, rows: 1 }];

        const isInSpectatorZone = (m: number) =>
          spectatorZones.some((z) => m >= z.startM - 6 && m <= z.endM + 6);

        // Draw Finnish pine trees & occasional airfield hangars scrolling on sides
        const firstTreeIdx = Math.max(-2, Math.floor((camPosM - 30) / 14));
        const lastTreeIdx = Math.ceil((camPosM + 90) / 14);
        for (let i = firstTreeIdx; i <= lastTreeIdx; i++) {
          const worldM = i * 14;
          if (isInSpectatorZone(worldM)) continue;
          const ty = worldToY(worldM);
          if (ty < -80 || ty > h + 80) continue;

          // Airfield hangar on right side at 126m and 294m (detailed corrugated roof + tarmac apron)
          if (i === 9 || i === 21) {
            // Tarmac apron leading to hangar
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(trackRight + 6, ty - 42, 88, 84);
            // Hangar shadow
            ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
            ctx.fillRect(trackRight + 22, ty - 31, 74, 72);
            // Hangar corrugated roof
            ctx.fillStyle = '#334155';
            ctx.fillRect(trackRight + 18, ty - 34, 74, 68);
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.5;
            for (let rx = trackRight + 24; rx < trackRight + 88; rx += 7) {
              ctx.beginPath();
              ctx.moveTo(rx, ty - 34);
              ctx.lineTo(rx, ty + 34);
              ctx.stroke();
            }
            // Roof ridge beam & skylight
            ctx.fillStyle = '#64748b';
            ctx.fillRect(trackRight + 53, ty - 34, 4, 68);
            ctx.fillStyle = '#38bdf8';
            ctx.globalAlpha = 0.35;
            ctx.fillRect(trackRight + 26, ty - 26, 20, 12);
            ctx.fillRect(trackRight + 64, ty - 26, 20, 12);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2;
            ctx.strokeRect(trackRight + 18, ty - 34, 74, 68);
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 8px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(i === 9 ? 'EFLA HANGAR 1' : 'EFLA HANGAR 2', trackRight + 55, ty + 16);
          } else {
            // Multi-layered 3-tone Finnish pine trees on left and right shoulders
            const offsetL = ((i * 37) % 24) + 24;
            const offsetR = ((i * 53) % 24) + 24;
            const rL = 14 + (Math.abs(i * 17) % 8);
            const rR = 14 + (Math.abs(i * 23) % 8);

            const drawPine = (tx: number, tyPos: number, rad: number) => {
              // Ground cast shadow
              ctx.fillStyle = 'rgba(4, 12, 8, 0.58)';
              ctx.beginPath();
              ctx.arc(tx + 5, tyPos + 5, rad * 1.04, 0, Math.PI * 2);
              ctx.fill();
              // Dark outer spruce needles
              ctx.fillStyle = weather === 'cool_evening' ? '#0f291c' : '#143322';
              ctx.beginPath();
              ctx.arc(tx, tyPos, rad, 0, Math.PI * 2);
              ctx.fill();
              // Mid canopy layer
              ctx.fillStyle = weather === 'cool_evening' ? '#19402b' : '#1e5235';
              ctx.beginPath();
              ctx.arc(tx - rad * 0.12, tyPos - rad * 0.12, rad * 0.72, 0, Math.PI * 2);
              ctx.fill();
              // Sunlit top crown highlight
              ctx.fillStyle = weather === 'cool_evening' ? '#24593c' : '#2d7049';
              ctx.beginPath();
              ctx.arc(tx - rad * 0.22, tyPos - rad * 0.22, rad * 0.36, 0, Math.PI * 2);
              ctx.fill();
            };

            drawPine(trackLeft - offsetL, ty, rL);
            drawPine(trackRight + offsetR, ty, rR);
          }
        }

        // Draw Spectator Grandstands, Safety Barriers, Cheering Crowds & Camera Flashes
        const shirtColors = [
          '#ef4444',
          '#38bdf8',
          '#f59e0b',
          '#10b981',
          '#a855f7',
          '#f97316',
          '#ec4899',
          '#e2e8f0',
          '#facc15',
        ];
        const capColors = ['#0f172a', '#fde047', '#dc2626', '#1d4ed8', '#f8fafc', '#78350f', '#fed7aa'];

        for (let zIdx = 0; zIdx < spectatorZones.length; zIdx++) {
          const zone = spectatorZones[zIdx];
          const yTop = worldToY(zone.endM);
          const yBot = worldToY(zone.startM);
          if (yBot < -40 || yTop > h + 40) continue;

          const standH = yBot - yTop;
          const sides = zone.bothSides ? (['left', 'right'] as const) : (['left'] as const);
          const standW = zone.rows * 16 + 10;

          for (const side of sides) {
            const isLeft = side === 'left';
            const barrierX = isLeft ? trackLeft - 14 : trackRight + 10;
            const standX = isLeft ? trackLeft - 18 - standW : trackRight + 18;

            // Bleacher base / shadow
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(standX + (isLeft ? -2 : 2), yTop + 3, standW, standH);
            ctx.fillStyle = '#334155';
            ctx.fillRect(standX, yTop, standW, standH);
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2;
            ctx.strokeRect(standX, yTop, standW, standH);

            // Tiered wooden/metal bleacher planks
            for (let r = 0; r < zone.rows; r++) {
              const plankX = isLeft ? standX + standW - 14 - r * 16 : standX + 4 + r * 16;
              ctx.fillStyle = r % 2 === 0 ? '#64748b' : '#475569';
              ctx.fillRect(plankX, yTop + 4, 11, standH - 8);
            }

            // Red & white safety barrier between crowd and track
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(barrierX, yTop, 4, standH);
            ctx.fillStyle = '#ef4444';
            for (let by = yTop; by < yBot - 6; by += 18) {
              ctx.fillRect(barrierX, by, 4, 9);
            }

            // Cheering cartoon spectators
            const rowSpacingM = 1.65;
            const count = Math.floor((zone.endM - zone.startM) / rowSpacingM);
            for (let r = 0; r < zone.rows; r++) {
              const seatX = isLeft ? standX + standW - 9 - r * 16 : standX + 9 + r * 16;
              for (let s = 0; s < count; s++) {
                const seed = zIdx * 1000 + (isLeft ? 100 : 500) + r * 73 + s * 17;
                if (seed % 11 === 0) continue;

                const specM = zone.startM + 1 + s * rowSpacingM;
                const sy = worldToY(specM);
                if (sy < -16 || sy > h + 16) continue;

                const distToCar = Math.abs(specM - camPosM);
                const hype = state.phase === 'racing' && distToCar < 35 ? 2.4 : 1.0;
                const bob = Math.sin(now * 0.008 * hype + seed) * (1.4 * hype);
                const px = seatX + ((seed % 5) - 2) * 0.8 + (isLeft ? bob : -bob) * 0.4;
                const py = sy + bob * 0.6;

                ctx.fillStyle = shirtColors[seed % shirtColors.length];
                ctx.beginPath();
                ctx.ellipse(px, py, 5.2, 4.2, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#020617';
                ctx.lineWidth = 1.2;
                ctx.stroke();

                ctx.fillStyle = capColors[(seed * 3) % capColors.length];
                ctx.beginPath();
                ctx.arc(px + (isLeft ? 1.5 : -1.5), py, 3.1, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                if (isOfficialCrowd && (seed + Math.floor(now / 180)) % 97 === 0) {
                  const flashGrad = ctx.createRadialGradient(px, py, 1, px, py, 16);
                  flashGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
                  flashGrad.addColorStop(0.4, 'rgba(254, 240, 138, 0.55)');
                  flashGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
                  ctx.fillStyle = flashGrad;
                  ctx.beginPath();
                  ctx.arc(px, py, 16, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
            }
          }
        }
      }

      // Road / Runway asphalt with realistic lateral tonal gradient
      const asphaltGrad = ctx.createLinearGradient(trackLeft, 0, trackRight, 0);
      if (isStreetRace) {
        asphaltGrad.addColorStop(0, '#141925');
        asphaltGrad.addColorStop(0.5, '#1d2434');
        asphaltGrad.addColorStop(1, '#141925');
      } else if (weather === 'windy_damp') {
        asphaltGrad.addColorStop(0, '#181e29');
        asphaltGrad.addColorStop(0.5, '#252e3f');
        asphaltGrad.addColorStop(1, '#181e29');
      } else {
        asphaltGrad.addColorStop(0, '#1f2531');
        asphaltGrad.addColorStop(0.5, '#2b3242');
        asphaltGrad.addColorStop(1, '#1f2531');
      }
      ctx.fillStyle = asphaltGrad;
      ctx.fillRect(trackLeft, -10, trackW, h + 20);

      // Scrolling concrete runway expansion joints & subtle asphalt texture every 16m
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.28)';
      ctx.lineWidth = 1.5;
      const firstJoint = Math.floor((camPosM - 20) / 16);
      const lastJoint = Math.ceil((camPosM + 85) / 16);
      for (let j = firstJoint; j <= lastJoint; j++) {
        const jy = worldToY(j * 16);
        if (jy < -10 || jy > h + 10) continue;
        ctx.beginPath();
        ctx.moveTo(trackLeft, jy);
        ctx.lineTo(trackRight, jy);
        ctx.stroke();
      }

      // Curb / Shoulder concrete edges with crisp painted white edge lines
      ctx.fillStyle = isStreetRace ? '#64748b' : '#475569';
      ctx.fillRect(trackLeft - 6, -10, 6, h + 20);
      ctx.fillRect(trackRight, -10, 6, h + 20);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.45)';
      ctx.fillRect(trackLeft + 3, -10, 2, h + 20);
      ctx.fillRect(trackRight - 5, -10, 2, h + 20);

      if (isStreetRace) {
        // Zebra Crosswalks (Suojatiet) at city intersections
        const crosswalkMeters = [10, 118, 226, 334, 396];
        for (const cm of crosswalkMeters) {
          const cy = worldToY(cm);
          if (cy < -40 || cy > h + 40) continue;
          ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
          for (let sx = trackLeft + 14; sx < trackRight - 18; sx += 24) {
            ctx.fillRect(sx, cy - 12, 13, 24);
          }
        }
      } else {
        // Rubbered-in VHT launch grooves (0m to 105m) on Vesivehmaa airfield
        const grooveStartY = worldToY(105);
        const grooveEndY = worldToY(-8);
        const vhtGrad = ctx.createLinearGradient(0, grooveEndY, 0, grooveStartY);
        vhtGrad.addColorStop(0, 'rgba(6, 9, 15, 0.52)');
        vhtGrad.addColorStop(0.75, 'rgba(10, 14, 22, 0.34)');
        vhtGrad.addColorStop(1, 'rgba(10, 14, 22, 0)');
        ctx.fillStyle = vhtGrad;
        ctx.fillRect(centerX - trackW * 0.34, grooveStartY, trackW * 0.2, grooveEndY - grooveStartY);
        ctx.fillRect(centerX + trackW * 0.14, grooveStartY, trackW * 0.2, grooveEndY - grooveStartY);

        // Painted runway lane numbers ('1' and '2') behind the start line
        const laneNumY = worldToY(-4.5);
        if (laneNumY > -40 && laneNumY < h + 40) {
          ctx.fillStyle = 'rgba(248, 250, 252, 0.24)';
          ctx.font = '900 28px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('1', centerX - trackW * 0.24, laneNumY);
          ctx.fillText('2', centerX + trackW * 0.24, laneNumY);
        }

        // Trackside sponsor boards along Vesivehmaa strip (KUJALA TUNING, MÖYSÄN ESSO, BTi)
        const sponsorBoards = [
          { m: 75, text: 'KUJALA TUNING', bg: '#f59e0b', fg: '#020617' },
          { m: 155, text: 'MÖYSÄN ESSO', bg: '#dc2626', fg: '#f8fafc' },
          { m: 260, text: 'BTi MAGAZINE', bg: '#0284c7', fg: '#f8fafc' },
          { m: 345, text: 'VESIVEHMAA 402M', bg: '#10b981', fg: '#020617' },
        ];
        for (const sb of sponsorBoards) {
          const sy = worldToY(sb.m);
          if (sy < -30 || sy > h + 30) continue;
          ctx.save();
          ctx.translate(trackLeft - 14, sy);
          ctx.rotate(-Math.PI / 2);
          ctx.fillStyle = sb.bg;
          ctx.fillRect(-34, -6, 68, 12);
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(-34, -6, 68, 12);
          ctx.fillStyle = sb.fg;
          ctx.font = 'bold 7.5px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(sb.text, 0, 2.5);
          ctx.restore();
        }
      }

      // Dashed center lane divider
      ctx.strokeStyle = isStreetRace ? 'rgba(250, 204, 21, 0.72)' : 'rgba(248, 250, 252, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([18, 18]);
      ctx.lineDashOffset = (camPosM * pxPerMeter) % 36;
      ctx.beginPath();
      ctx.moveTo(centerX, -10);
      ctx.lineTo(centerX, h + 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Distance marker boards (Start, 60ft, 201m, 402m)
      const markers = [
        { m: 0, label: lang === 'en' ? 'START' : 'LÄHTÖ', color: '#f8fafc' },
        { m: 18.288, label: '60 FT', color: '#38bdf8' },
        { m: 201.168, label: '201 M (1/8)', color: '#f59e0b' },
        { m: QUARTER_MILE_M, label: lang === 'en' ? 'FINISH 402 M' : 'MAALI 402 M', color: '#10b981' },
      ];

      for (const mk of markers) {
        const my = worldToY(mk.m);
        if (my < -40 || my > h + 40) continue;

        if (mk.m === QUARTER_MILE_M) {
          // Checkered finish line
          const sq = 12;
          for (let x = trackLeft; x < trackRight; x += sq) {
            const idx = Math.floor((x - trackLeft) / sq);
            ctx.fillStyle = idx % 2 === 0 ? '#f8fafc' : '#0f172a';
            ctx.fillRect(x, my - 6, Math.min(sq, trackRight - x), 6);
            ctx.fillStyle = idx % 2 === 0 ? '#0f172a' : '#f8fafc';
            ctx.fillRect(x, my, Math.min(sq, trackRight - x), 6);
          }
        } else {
          ctx.strokeStyle = mk.color;
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(trackLeft, my);
          ctx.lineTo(trackRight, my);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Board label on left shoulder
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(trackLeft - 68, my - 10, 60, 20);
        ctx.strokeStyle = mk.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(trackLeft - 68, my - 10, 60, 20);
        ctx.fillStyle = mk.color;
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(mk.label, trackLeft - 38, my + 3);
      }

      // Lane X positions
      const playerLaneX = centerX - trackW * 0.24;
      const aiLaneX = centerX + trackW * 0.24;
      const wheelTrackHalf = 11.5;
      const isFwd = activeModel.drivetrain === 'FWD';
      const isAwd = activeModel.drivetrain === 'AWD';
      const drivenAxleOffsetY = isFwd ? -17 : 21;

      // Record burnout rubber pad & grip-driven asphalt skidmarks ("lakut")
      if (state.phase === 'burnout' && state.playerWheelspin > 0.1) {
        burnoutRubberRef.current = Math.min(1, burnoutRubberRef.current + frameDt * 0.55);
      }
      if (state.phase === 'racing') {
        if (state.playerWheelspin > 0.06 && state.playerPosM > lastSkidPosRef.current + 0.15) {
          // Bad grip = sustained high wheelspin = long thick black stripes; good grip = short crisp marks
          const spinIntensity = Math.min(1, state.playerWheelspin);
          skidMarksRef.current.push({
            m1: lastSkidPosRef.current,
            m2: state.playerPosM,
            alpha: Math.min(0.88, 0.25 + spinIntensity * 0.65),
            width: 4.5 + spinIntensity * 3.2,
          });
          lastSkidPosRef.current = state.playerPosM;
        } else if (state.playerPosM > lastSkidPosRef.current) {
          lastSkidPosRef.current = state.playerPosM;
        }
      }

      // Draw fresh burnout rubber pads at the starting line (0m)
      if (burnoutRubberRef.current > 0.02) {
        const padY = worldToY(0) + drivenAxleOffsetY;
        if (padY > -60 && padY < h + 60) {
          ctx.fillStyle = `rgba(6, 8, 12, ${burnoutRubberRef.current * 0.82})`;
          ctx.beginPath();
          ctx.roundRect(playerLaneX - wheelTrackHalf - 4.5, padY - 12, 9, 26, 4);
          ctx.roundRect(playerLaneX + wheelTrackHalf - 4.5, padY - 12, 9, 26, 4);
          ctx.fill();
        }
      }

      // Draw physics-driven twin black rubber skidmarks laid down during launch/wheelspin
      for (const seg of skidMarksRef.current) {
        const y1 = worldToY(seg.m1) + drivenAxleOffsetY;
        const y2 = worldToY(seg.m2) + drivenAxleOffsetY;
        if (Math.max(y1, y2) < -20 || Math.min(y1, y2) > h + 20) continue;

        ctx.strokeStyle = `rgba(7, 9, 14, ${seg.alpha})`;
        ctx.lineWidth = seg.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(playerLaneX - wheelTrackHalf, y1);
        ctx.lineTo(playerLaneX - wheelTrackHalf, y2);
        ctx.moveTo(playerLaneX + wheelTrackHalf, y1);
        ctx.lineTo(playerLaneX + wheelTrackHalf, y2);
        ctx.stroke();

        // Subtle hot rubber outer haze
        ctx.strokeStyle = `rgba(15, 23, 42, ${seg.alpha * 0.35})`;
        ctx.lineWidth = seg.width + 3;
        ctx.stroke();
      }

      // Diesel "Voimasavu" (thick pitch-black soot plume rolling out of the tailpipe!)
      if (
        specs.voimasavuLevel > 0.1 &&
        controlsRef.current.throttle &&
        (state.phase === 'racing' || state.phase === 'burnout') &&
        state.playerFailure === 'none'
      ) {
        const puffCount = Math.max(1, Math.round(1 + specs.voimasavuLevel * 3));
        for (let i = 0; i < puffCount; i++) {
          particlesRef.current.push({
            x: playerLaneX + 9 + (Math.random() - 0.5) * 6,
            y: playerScreenY + 34 + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * (24 + specs.voimasavuLevel * 28),
            vy: 60 + state.playerVelMs * 1.4 + Math.random() * 55,
            size: 8 + specs.voimasavuLevel * 12 + Math.random() * 6,
            alpha: Math.min(0.92, 0.45 + specs.voimasavuLevel * 0.48),
            life: 0,
            maxLife: 0.55 + specs.voimasavuLevel * 0.45,
            kind: 'voimasavu',
          });
        }
      }

      // Spawn thick billowing burnout smoke & launch wheelspin smoke
      if (state.playerWheelspin > 0.08) {
        if (state.phase === 'burnout') {
          // Dense rising burnout smoke clouds billowing from both driven wheels
          const wheels = isAwd
            ? [
                [-wheelTrackHalf, 22],
                [wheelTrackHalf, 22],
                [-wheelTrackHalf, -17],
                [wheelTrackHalf, -17],
              ]
            : [
                [-wheelTrackHalf, drivenAxleOffsetY],
                [wheelTrackHalf, drivenAxleOffsetY],
              ];
          for (const [wx, wy] of wheels) {
            for (let i = 0; i < 3; i++) {
              const sideSpread = wx < 0 ? -1 : 1;
              particlesRef.current.push({
                x: playerLaneX + wx + (Math.random() - 0.5) * 7,
                y: playerScreenY + wy + (Math.random() - 0.5) * 6,
                vx: sideSpread * (16 + Math.random() * 34) + (Math.random() - 0.5) * 18,
                vy: -12 + Math.random() * 44,
                size: 9 + Math.random() * 11,
                alpha: 0.52 * state.playerWheelspin,
                life: 0,
                maxLife: 0.75 + Math.random() * 0.55,
                kind: 'burnout_smoke',
              });
            }
          }
        } else {
          // Launch / wheelspin tire smoke trailing behind driven wheels
          const count = Math.max(1, Math.ceil(state.playerWheelspin * 3));
          for (let i = 0; i < count; i++) {
            const side = Math.random() > 0.5 ? wheelTrackHalf : -wheelTrackHalf;
            particlesRef.current.push({
              x: playerLaneX + side + (Math.random() - 0.5) * 5,
              y: playerScreenY + drivenAxleOffsetY + 4,
              vx: (Math.random() - 0.5) * 26,
              vy: 45 + Math.random() * 65,
              size: 7 + Math.random() * 9,
              alpha: 0.45 * state.playerWheelspin,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.35,
              kind: 'smoke',
            });
          }
        }
      }
      if (state.playerFailure !== 'none') {
        particlesRef.current.push({
          x: playerLaneX + (Math.random() - 0.5) * 14,
          y: playerScreenY - 12,
          vx: (Math.random() - 0.5) * 45,
          vy: 45 + Math.random() * 60,
          size: 10 + Math.random() * 12,
          alpha: 0.65,
          life: 0,
          maxLife: 0.6,
          kind: 'dark_smoke',
        });
        if (Math.random() < 0.6) {
          particlesRef.current.push({
            x: playerLaneX + (Math.random() - 0.5) * 12,
            y: playerScreenY,
            vx: (Math.random() - 0.5) * 120,
            vy: 70 + Math.random() * 100,
            size: 2.5,
            alpha: 1,
            life: 0,
            maxLife: 0.3,
            kind: 'spark',
          });
        }
      }

      // Update & draw particles
      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += frameDt;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx * frameDt;
        p.y += p.vy * frameDt;
        p.size += frameDt * (p.kind === 'spark' ? 0 : p.kind === 'burnout_smoke' ? 28 : 18);
        const t = 1 - p.life / p.maxLife;

        if (p.kind === 'burnout_smoke') {
          const grad = ctx.createRadialGradient(p.x, p.y, p.size * 0.15, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(248, 250, 252, ${p.alpha * t})`);
          grad.addColorStop(0.55, `rgba(226, 232, 240, ${p.alpha * t * 0.65})`);
          grad.addColorStop(1, 'rgba(203, 213, 225, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'smoke') {
          ctx.fillStyle = `rgba(226, 232, 240, ${p.alpha * t})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'voimasavu') {
          const grad = ctx.createRadialGradient(p.x, p.y, p.size * 0.15, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(5, 7, 11, ${p.alpha * t})`);
          grad.addColorStop(0.55, `rgba(17, 24, 39, ${p.alpha * t * 0.78})`);
          grad.addColorStop(1, 'rgba(30, 41, 59, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'white_smoke') {
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(248, 250, 252, ${p.alpha * t})`);
          grad.addColorStop(1, 'rgba(203, 213, 225, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'dark_smoke') {
          ctx.fillStyle = `rgba(30, 41, 59, ${p.alpha * t})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'spark') {
          ctx.fillStyle = `rgba(251, 146, 60, ${t})`;
          ctx.fillRect(p.x, p.y, p.size, p.size * 2.5);
        } else if (p.kind === 'blue_spark') {
          ctx.fillStyle = `rgba(56, 189, 248, ${t})`;
          ctx.fillRect(p.x, p.y, p.size * 1.1, p.size * 2.8);
        }
        alive.push(p);
      }
      particlesRef.current = alive;

      // Spawn failure-specific particles for BOTH Player and AI!
      const spawnFailureFx = (
        cx: number,
        cy: number,
        failType: MechanicalFailureType,
        isMidEng: boolean,
        failTimer: number
      ) => {
        if (failType === 'none') return;
        const hoodY = isMidEng ? cy + 8 : cy - 22;
        if (failType === 'engine') {
          // Thick white smoke from hood OR mid-engine bay!
          for (let i = 0; i < 3; i++) {
            particlesRef.current.push({
              x: cx + (Math.random() - 0.5) * 14,
              y: hoodY + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 28,
              vy: 35 + Math.random() * 45,
              size: 10 + Math.random() * 14,
              alpha: 0.78,
              life: 0.9,
              maxLife: 0.9,
              kind: 'white_smoke',
            });
          }
        } else if (failType === 'gearbox') {
          if (failTimer < 1.6) {
            for (let i = 0; i < 4; i++) {
              particlesRef.current.push({
                x: cx + (Math.random() - 0.5) * 10,
                y: cy + 4,
                vx: (Math.random() - 0.5) * 90,
                vy: 70 + Math.random() * 90,
                size: 2.5 + Math.random() * 2,
                alpha: 1,
                life: 0.35,
                maxLife: 0.35,
                kind: 'spark',
              });
            }
          }
        } else if (failType === 'diff') {
          if (failTimer < 1.8) {
            for (let i = 0; i < 5; i++) {
              particlesRef.current.push({
                x: cx + (Math.random() - 0.5) * 16,
                y: cy + 24,
                vx: (Math.random() - 0.5) * 110,
                vy: 85 + Math.random() * 110,
                size: 2.8 + Math.random() * 2,
                alpha: 1,
                life: 0.4,
                maxLife: 0.4,
                kind: 'spark',
              });
            }
          }
        } else if (failType === 'ev_battery') {
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * 16,
            y: cy + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 30,
            vy: 30 + Math.random() * 40,
            size: 11 + Math.random() * 12,
            alpha: 0.72,
            life: 0.85,
            maxLife: 0.85,
            kind: 'white_smoke',
          });
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * 14,
            y: cy + 8,
            vx: (Math.random() - 0.5) * 110,
            vy: 50 + Math.random() * 70,
            size: 2.8,
            alpha: 1,
            life: 0.3,
            maxLife: 0.3,
            kind: Math.random() < 0.5 ? 'blue_spark' : 'spark',
          });
        } else if (failType === 'ev_inverter') {
          if (failTimer < 1.4) {
            for (let i = 0; i < 4; i++) {
              particlesRef.current.push({
                x: cx + (Math.random() - 0.5) * 14,
                y: cy - 6,
                vx: (Math.random() - 0.5) * 130,
                vy: 40 + Math.random() * 80,
                size: 3.2,
                alpha: 1,
                life: 0.25,
                maxLife: 0.25,
                kind: 'blue_spark',
              });
            }
          }
        } else if (failType === 'ev_motor') {
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * 12,
            y: cy + 12,
            vx: (Math.random() - 0.5) * 26,
            vy: 35 + Math.random() * 45,
            size: 9 + Math.random() * 10,
            alpha: 0.65,
            life: 0.75,
            maxLife: 0.75,
            kind: 'dark_smoke',
          });
        }
      };

      const aiScreenY = worldToY(state.aiPosM);
      // AI wet wheelspin smoke
      if (state.aiWheelspin > 0.2 && aiScreenY > -100 && aiScreenY < h + 100) {
        particlesRef.current.push({
          x: aiLaneX + (Math.random() < 0.5 ? -10 : 10),
          y: aiScreenY + 24,
          vx: (Math.random() - 0.5) * 18,
          vy: 25 + Math.random() * 30,
          size: 7 + Math.random() * 6,
          alpha: 0.45,
          life: 0.5,
          maxLife: 0.5,
          kind: 'white_smoke',
        });
      }

      // Fishtail swerve offsets on tire blowout!
      const playerBlowoutSwerveX =
        state.playerFailure === 'tires'
          ? Math.sin(state.playerFailureTimer * 13) * Math.min(18, state.playerVelMs * 0.55)
          : 0;
      const playerBlowoutRot =
        state.playerFailure === 'tires'
          ? Math.cos(state.playerFailureTimer * 13) * Math.min(0.32, state.playerVelMs * 0.01)
          : 0;
      const aiBlowoutSwerveX =
        state.aiFailure === 'tires'
          ? Math.sin(state.aiFailureTimer * 13) * Math.min(16, state.aiVelMs * 0.55)
          : 0;
      const aiBlowoutRot =
        state.aiFailure === 'tires'
          ? Math.cos(state.aiFailureTimer * 13) * Math.min(0.3, state.aiVelMs * 0.01)
          : 0;

      spawnFailureFx(
        playerLaneX + playerBlowoutSwerveX,
        playerScreenY,
        state.playerFailure,
        Boolean(activeModel.isMidEngine),
        state.playerFailureTimer
      );
      if (aiScreenY > -140 && aiScreenY < h + 140) {
        spawnFailureFx(
          aiLaneX + aiBlowoutSwerveX,
          aiScreenY,
          state.aiFailure,
          Boolean(rivalModel.isMidEngine),
          state.aiFailureTimer
        );
      }

      // Kukonkoivu industrial props along track edges (warehouses, shipping containers, trucks — NO spectators!)
      if (isKukonkoivu) {
        const firstInd = Math.floor((camPosM - 30) / 36);
        const lastInd = Math.ceil((camPosM + 95) / 36);
        for (let b = firstInd; b <= lastInd; b++) {
          const bTopY = worldToY((b + 1) * 36 - 4);
          const bBotY = worldToY(b * 36 + 4);
          if (bBotY < -50 || bTopY > h + 50) continue;
          const bH = bBotY - bTopY;
          for (const side of ['left', 'right'] as const) {
            const isLeft = side === 'left';
            const seed = Math.abs(b * 23 + (isLeft ? 5 : 13));
            const bW = 84 + (seed % 32);
            const bx = isLeft ? trackLeft - bW - 18 : trackRight + 18;
            // Corrugated steel warehouse roof
            ctx.fillStyle = seed % 2 === 0 ? '#334155' : '#273449';
            ctx.fillRect(bx, bTopY, bW, bH);
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, bTopY, bW, bH);
            // Shipping container near loading dock
            const cColor = ['#b91c1c', '#1d4ed8', '#d97706', '#15803d'][seed % 4];
            ctx.fillStyle = cColor;
            ctx.fillRect(isLeft ? trackLeft - 14 : trackRight + 4, bTopY + 12, 10, 38);
          }
        }
      }

      // Night Street Race: Car Headlight Cones slicing forward on dark asphalt
      if (isStreetRace) {
        const drawHeadlights = (cx: number, cy: number) => {
          const beamGrad = ctx.createLinearGradient(cx, cy - 26, cx, cy - 165);
          beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.38)');
          beamGrad.addColorStop(0.5, 'rgba(254, 249, 195, 0.14)');
          beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(cx - 11, cy - 26);
          ctx.lineTo(cx - 34, cy - 165);
          ctx.lineTo(cx + 34, cy - 165);
          ctx.lineTo(cx + 11, cy - 26);
          ctx.closePath();
          ctx.fill();
        };
        if (aiScreenY > -140 && aiScreenY < h + 200) {
          drawHeadlights(aiLaneX, aiScreenY);
        }
        drawHeadlights(playerLaneX, playerScreenY);
      }

      // Draw AI Car (with fishtail rotation if tire blew!)
      if (aiScreenY > -140 && aiScreenY < h + 140) {
        ctx.save();
        ctx.translate(aiLaneX + aiBlowoutSwerveX, aiScreenY);
        ctx.rotate(aiBlowoutRot);
        drawTopDownCarModel(
          ctx,
          0,
          0,
          setup.rivalColor,
          setup.rivalCarModelId,
          setup.rivalBodyStyle,
          state.aiFailure === 'none' && state.aiVelMs > 45 && Math.random() < 0.15,
          false,
          {
            hasDragSlicks: (setup.rivalHp ?? 200) > 420,
            hasSpoiler: (setup.rivalHp ?? 200) > 520,
            hasBlowerScoop: (setup.rivalHp ?? 200) > 680 && rivalModel.engineType !== 'electric',
          }
        );
        ctx.restore();
      }

      // Draw Player Car (with fishtail rotation if tire blew + EV inverter blue arc flash!)
      ctx.save();
      ctx.translate(playerLaneX + playerBlowoutSwerveX, playerScreenY);
      ctx.rotate(playerBlowoutRot);
      drawTopDownCarModel(
        ctx,
        0,
        0,
        activeCar.color,
        activeCar.modelId,
        activeModel.bodyStyle,
        state.playerFlameTimer > 0,
        state.playerNosActive,
        {
          windowTint: activeCar.windowTint,
          headlightType: activeCar.headlightType,
          liveryWrap: activeCar.liveryWrap,
          hasDragSlicks:
            activeCar.parts.tires === 'dragslick' ||
            activeCar.parts.tires === 'pro_slick_big' ||
            activeCar.parts.tires === 'hoosier_qtp' ||
            activeCar.parts.tires === 'drag_radial',
          hasSpoiler: specs.hp >= 420 || activeCar.parts.weight === 'stripped',
          hasBlowerScoop:
            activeCar.parts.induction === 'supercharger' ||
            activeCar.parts.induction === 'blower_pro' ||
            activeCar.parts.induction === 'twin_turbo' ||
            activeCar.parts.induction === 'precision_88',
          rustLevel: activeCar.rustLevel ?? 0,
        }
      );
      if (state.playerFailure === 'ev_inverter' && state.playerFailureTimer < 0.45) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Night Street Race: Overhead Street Lamps (Katulamput) & Traffic Lights (Liikennevalot)
      if (isStreetRace) {
        // Warm glowing street lamps along both sidewalks every 26m
        const firstLamp = Math.floor((camPosM - 25) / 26);
        const lastLamp = Math.ceil((camPosM + 95) / 26);
        for (let l = firstLamp; l <= lastLamp; l++) {
          const ly = worldToY(l * 26);
          if (ly < -80 || ly > h + 80) continue;

          for (const side of ['left', 'right'] as const) {
            const isLeft = side === 'left';
            const poleX = isLeft ? trackLeft - 14 : trackRight + 14;
            const headX = isLeft ? trackLeft + 10 : trackRight - 10;

            // Warm golden sodium street-lamp pool on road
            const glow = ctx.createRadialGradient(headX, ly, 4, headX, ly, 66);
            glow.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
            glow.addColorStop(0.45, 'rgba(251, 146, 60, 0.14)');
            glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(headX, ly, 66, 0, Math.PI * 2);
            ctx.fill();

            // Metallic lamp arm + pole base
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(poleX, ly);
            ctx.lineTo(headX, ly);
            ctx.stroke();

            ctx.fillStyle = '#475569';
            ctx.beginPath();
            ctx.arc(poleX, ly, 4, 0, Math.PI * 2);
            ctx.fill();

            // Glowing bulb housing
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(headX, ly, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // City intersection traffic light gantries (Liikennevalot) above crosswalks
        const trafficLightMeters = [118, 226, 334, 396];
        for (const tm of trafficLightMeters) {
          const ty = worldToY(tm + 4);
          if (ty < -40 || ty > h + 40) continue;

          // Overhead steel gantry beam across the street
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(trackLeft - 14, ty);
          ctx.lineTo(trackRight + 14, ty);
          ctx.stroke();

          // Two hanging traffic light boxes (one over each lane)
          for (const lx of [playerLaneX, aiLaneX]) {
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1.5;
            ctx.fillRect(lx - 13, ty - 6, 26, 12);
            ctx.strokeRect(lx - 13, ty - 6, 26, 12);

            // Red, amber, green traffic bulbs (green lit for night racing!)
            ctx.fillStyle = '#450a0a';
            ctx.beginPath();
            ctx.arc(lx - 7, ty, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#451a03';
            ctx.beginPath();
            ctx.arc(lx, ty, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.shadowColor = '#22c55e';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.arc(lx + 7, ty, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // Draw Christmas Tree (Lähtövalot) near start line during burnout/staging/countdown/early launch
      if (
        state.phase === 'countdown' ||
        state.phase === 'staging' ||
        state.phase === 'burnout' ||
        state.raceClock < 1.2
      ) {
        const treeX = centerX;
        const treeY = Math.max(120, Math.min(h * 0.32, worldToY(10)));
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(treeX - 24, treeY - 78, 48, 134, 8);
        ctx.fill();
        ctx.stroke();

        // Pre-stage / Stage small yellow LEDs
        const staged = state.phase !== 'burnout';
        ctx.fillStyle = staged ? '#fbbf24' : '#334155';
        ctx.beginPath();
        ctx.arc(treeX - 9, treeY - 64, 4, 0, Math.PI * 2);
        ctx.arc(treeX + 9, treeY - 64, 4, 0, Math.PI * 2);
        ctx.fill();

        // 3 Amber bulbs
        for (let i = 0; i < 3; i++) {
          const lit = state.amberCount >= i + 1;
          ctx.fillStyle = lit ? '#f59e0b' : '#292524';
          if (lit) {
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 14;
          }
          ctx.beginPath();
          ctx.arc(treeX, treeY - 40 + i * 24, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Green & Red bottom bulbs
        ctx.fillStyle = state.greenLit ? '#10b981' : '#064e3b';
        if (state.greenLit) {
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 18;
        }
        ctx.beginPath();
        ctx.arc(treeX - 10, treeY + 34, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = state.redLit ? '#ef4444' : '#450a0a';
        if (state.redLit) {
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 18;
        }
        ctx.beginPath();
        ctx.arc(treeX + 10, treeY + 34, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Overhead Finish Line Steel Timing Gantry (402m) on Vesivehmaa
      if (!isStreetRace) {
        const finY = worldToY(QUARTER_MILE_M);
        if (finY > -40 && finY < h + 40) {
          ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
          ctx.fillRect(trackLeft - 14, finY + 6, trackW + 28, 10);
          ctx.fillStyle = '#334155';
          ctx.fillRect(trackLeft - 14, finY - 7, trackW + 28, 12);
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(trackLeft - 14, finY - 7, trackW + 28, 12);
          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('VESIVEHMAA 402M FINISH', centerX, finY + 1.5);
        }
      }

      // High-speed motion streaks & subtle tunnel-vision vignette above 170 km/h (or during NOS!)
      const currentSpeedKmh = state.playerVelMs * 3.6;
      if (state.phase === 'racing' && (currentSpeedKmh > 170 || state.playerNosActive)) {
        const intensity = Math.min(1, Math.max(state.playerNosActive ? 0.55 : 0, (currentSpeedKmh - 170) / 160));
        ctx.save();
        ctx.strokeStyle = state.playerNosActive
          ? `rgba(56, 189, 248, ${0.26 * intensity})`
          : `rgba(248, 250, 252, ${0.18 * intensity})`;
        ctx.lineWidth = 1.6;
        const streakCount = Math.floor(8 + intensity * 14);
        for (let s = 0; s < streakCount; s++) {
          const sx = ((s * 97 + Math.floor(now * 0.4)) % w);
          // Keep streaks near edges so cars stay crystal clear
          if (sx > trackLeft + 24 && sx < trackRight - 24) continue;
          const sy = ((s * 173 + now * (0.9 + intensity * 1.4)) % (h + 80)) - 40;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + 28 + intensity * 46);
          ctx.stroke();
        }
        // Subtle cinematic edge vignette
        const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.34, w / 2, h / 2, w * 0.78);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, state.playerNosActive ? `rgba(14, 165, 233, ${0.16 * intensity})` : `rgba(2, 6, 23, ${0.28 * intensity})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // v0.7 Beta: Anime Weather & Time-of-Day Atmospheric Overlay
      if (weather === 'windy_damp') {
        // Glossy wet asphalt reflection puddles scrolling past
        ctx.save();
        ctx.fillStyle = 'rgba(125, 211, 252, 0.11)';
        for (let p = 0; p < 6; p++) {
          const py = ((p * 173 + camPosM * pxPerMeter) % (h + 120)) - 60;
          const px = w * 0.5 + (p % 2 === 0 ? -42 : 44);
          ctx.beginPath();
          ctx.ellipse(px, py, 24 + (p % 3) * 8, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Crisp slanted anime rain streaks
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i < 42; i++) {
          const rx = ((i * 83 + now * 0.28) % (w + 80)) - 40;
          const ry = (i * 53 + now * 0.82) % h;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 10, ry + 24);
        }
        ctx.stroke();
        ctx.restore();
      } else if (weather === 'cool_evening' || timeOfDay === 'evening') {
        // Wangan twilight warm-indigo anime tint
        const duskGrad = ctx.createLinearGradient(0, 0, 0, h);
        duskGrad.addColorStop(0, 'rgba(30, 27, 75, 0.28)');
        duskGrad.addColorStop(1, 'rgba(124, 45, 18, 0.12)');
        ctx.fillStyle = duskGrad;
        ctx.fillRect(0, 0, w, h);
      } else if (timeOfDay === 'morning') {
        // Fresh crisp Finnish morning anime sunlight tint
        ctx.fillStyle = 'rgba(254, 243, 199, 0.06)';
        ctx.fillRect(0, 0, w, h);
      } else if (timeOfDay === 'night') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();

      // Rival Speech Bubble Triggers (guaranteed visible pre-launch & mid-race reactions)
      if (setup.mode !== 'test' && setup.rivalName) {
        const sp = speechStateRef.current;
        const triggerBubble = (
          situation: 'preLaunch' | 'aiWheelspin' | 'aiLeading' | 'playerOvertake' | 'aiBreakdown',
          durationMs = 3400
        ) => {
          setRivalSpeech({
            speaker: setup.rivalName,
            text: pickSpeechBubble(situation, language),
          });
          sp.clearAt = now + durationMs;
        };

        if (!sp.shownPreLaunch && (state.phase === 'burnout' || state.phase === 'staging')) {
          sp.shownPreLaunch = true;
          triggerBubble('preLaunch', 4000);
        } else if (
          !sp.shownAiBreakdown &&
          state.phase === 'racing' &&
          state.aiFailure !== 'none'
        ) {
          sp.shownAiBreakdown = true;
          triggerBubble('aiBreakdown', 3800);
        } else if (
          !sp.shownWheelspin &&
          state.phase === 'racing' &&
          state.aiPosM > 5 &&
          state.aiPosM < 85 &&
          state.aiVelMs < state.playerVelMs * 0.8 &&
          state.playerPosM > 15
        ) {
          sp.shownWheelspin = true;
          triggerBubble('aiWheelspin', 3000);
        } else if (
          !sp.shownAiLead &&
          state.phase === 'racing' &&
          state.aiPosM > 70 &&
          state.aiPosM - state.playerPosM > 3
        ) {
          sp.shownAiLead = true;
          sp.lastWasBehind = true;
          triggerBubble('aiLeading', 3000);
        } else if (
          !sp.shownPlayerOvertake &&
          state.phase === 'racing' &&
          state.playerPosM > 95 &&
          state.playerPosM - state.aiPosM > 3
        ) {
          sp.shownPlayerOvertake = true;
          triggerBubble('playerOvertake', 3000);
        }

        if (sp.clearAt > 0 && now > sp.clearAt) {
          sp.clearAt = 0;
          setRivalSpeech(null);
        }
      }

      // Throttle React HUD updates to ~24 Hz for silky smooth performance
      hudTick += frameDt;
      if (hudTick >= 0.04) {
        hudTick = 0;
        setHud({
          phase: state.phase,
          burnoutTimer: state.burnoutTimer,
          tireTemp: state.tireTemp,
          rpm: state.playerRpm,
          redline: specs.redlineRpm,
          optimalShiftRpm: specs.optimalShiftRpm,
          gear: state.playerGear,
          maxGears: specs.gears,
          speedKmh: Math.round(state.playerVelMs * 3.6),
          boost: state.playerBoost,
          nosPct: Math.round(state.playerNosRemaining),
          nosActive: state.playerNosActive,
          posM: state.playerPosM,
          aiPosM: state.aiPosM,
          falseStart: state.playerFalseStart,
          failure: state.playerFailure,
          stressPct: Math.min(100, Math.round(state.playerStressMeter)),
          perfectShiftBannerTimer: state.perfectShiftBannerTimer,
          perfectShiftCount: state.perfectShiftCount,
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeCar, activeModel, specs, setup, weather, weatherInfo, fokus, completeRace]);

  const rpmPct = Math.min(100, Math.round((hud.rpm / Math.max(1000, hud.redline)) * 100));
  const clampedFokus = Math.max(0, Math.min(100, fokus));
  const perfectWindowPct = 0.045 + (clampedFokus / 100) * 0.055;
  const optimalCenterPct = (hud.optimalShiftRpm / Math.max(1000, hud.redline)) * 100;
  const perfectLeftPct = Math.max(0, optimalCenterPct - perfectWindowPct * 100);
  const perfectWidthPct = Math.min(100 - perfectLeftPct, perfectWindowPct * 200);

  const shiftLightOn =
    hud.phase === 'racing' &&
    hud.gear < hud.maxGears &&
    hud.rpm >= hud.optimalShiftRpm * (1 - perfectWindowPct);
  const playerProgressPct = Math.min(100, Math.max(0, (hud.posM / QUARTER_MILE_M) * 100));
  const aiProgressPct = Math.min(100, Math.max(0, (hud.aiPosM / QUARTER_MILE_M) * 100));

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#090d16] select-none touch-none">
      {/* Fullscreen HTML5 Canvas 2D */}
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Rival Speech Bubble — positioned cleanly BELOW the top Telemetry HUD */}
      {rivalSpeech && (
        <div
          className="pointer-events-none absolute right-3 top-[160px] z-40 max-w-[260px] animate-view-enter sm:right-6 sm:top-[146px] sm:max-w-[310px]"
          aria-live="polite"
        >
          <div className="anime-speech-bubble flex items-center gap-2.5 px-3 py-2 text-left">
            <div className="shrink-0">
              <RivalAvatar
                archetype={setup.rivalAvatar}
                bg={setup.rivalAvatarBg}
                seed={setup.rivalName}
                size={34}
              />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[10px] font-black uppercase tracking-wider text-red-600">
                {rivalSpeech.speaker}
              </div>
              <div className="mt-0.5 text-xs font-black leading-snug text-slate-950 sm:text-sm">
                “{rivalSpeech.text}”
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Compact Telemetry HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-2.5 safe-top">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-700/80 bg-slate-950/85 p-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            {/* Gear + Speed */}
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border font-mono text-2xl font-black ${
                  shiftLightOn
                    ? 'border-red-400 bg-red-500 text-white shadow-[0_0_16px_#ef4444]'
                    : 'border-slate-700 bg-slate-900 text-amber-400'
                }`}
              >
                {hud.gear}
              </div>
              <div>
                <div className="font-mono text-xl font-black leading-none text-white">
                  {hud.speedKmh} <span className="text-xs font-semibold text-slate-400">km/h</span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                  {Math.round(hud.rpm)} RPM{' '}
                  {shiftLightOn && <strong className="text-red-400">{tx('• VAIHDA!', '• SHIFT!')}</strong>}
                </div>
              </div>
            </div>

            {/* Boost / NOS / Abort */}
            <div className="flex items-center gap-2">
              {(specs.hasTurbo || specs.hasSupercharger) && (
                <div className="rounded-lg bg-slate-900 px-2 py-1 text-right font-mono text-[11px]">
                  <div className="text-slate-400">BOOST</div>
                  <div className="font-bold text-sky-400">
                    {(hud.boost * activeCar.tuning.boostBar).toFixed(2)} bar
                  </div>
                </div>
              )}
              {specs.hasNos && (
                <div className="rounded-lg bg-slate-900 px-2 py-1 text-right font-mono text-[11px]">
                  <div className="text-slate-400">NOS</div>
                  <div className={`font-bold ${hud.nosActive ? 'text-sky-300' : 'text-amber-400'}`}>
                    {hud.nosPct}%
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => useGameStore.setState({ activeRace: null })}
                aria-label={tx('Keskeytä lähtö', 'Abort race')}
                className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RPM Bar with visible Perfect Shift Fokus Zone */}
          <div className="relative mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-800">
            {hud.maxGears > 1 && (
              <div
                className="pointer-events-none absolute inset-y-0 z-10 border-x border-emerald-200/90 bg-emerald-400/35"
                style={{ left: `${perfectLeftPct}%`, width: `${perfectWidthPct}%` }}
                title={tx('Täydellinen vaihtoalue', 'Perfect shift zone')}
              />
            )}
            <div
              className={`h-full transition-[width] duration-75 ${
                rpmPct >= 96
                  ? 'bg-red-500'
                  : shiftLightOn
                    ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]'
                    : rpmPct >= 75
                      ? 'bg-amber-400'
                      : 'bg-sky-400'
              }`}
              style={{ width: `${rpmPct}%` }}
            />
          </div>

          {/* Subtle Perfect Shift feedback */}
          {hud.perfectShiftBannerTimer > 0 && (
            <div className="mt-1.5 flex justify-center text-[11px] font-black">
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-500/30 px-2 py-0.5 text-emerald-200">
                {tx('⚡ TÄYDELLINEN VAIHTO!', '⚡ PERFECT SHIFT!')}
              </span>
            </div>
          )}

          {/* Burnout Tire Temp Gauge */}
          {hud.phase === 'burnout' && (
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex-1">
                <div className="mb-0.5 flex justify-between text-[11px] font-bold">
                  <span className="text-amber-300">
                    {tx(
                      `KUMINPOLTTO (${hud.burnoutTimer.toFixed(1)} s) — Pidä KAASU pohjassa!`,
                      `BURNOUT (${hud.burnoutTimer.toFixed(1)} s) — Hold GAS down!`
                    )}
                  </span>
                  <span
                    className={
                      hud.tireTemp >= 58 && hud.tireTemp <= 84
                        ? 'text-emerald-400'
                        : hud.tireTemp > 84
                          ? 'text-red-400'
                          : 'text-slate-300'
                    }
                  >
                    {Math.round(hud.tireTemp)} °C
                  </span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  {/* Optimal green zone 58-84°C */}
                  <div
                    className="absolute inset-y-0 bg-emerald-500/35"
                    style={{ left: '52%', width: '26%' }}
                  />
                  <div
                    className="h-full bg-amber-400"
                    style={{ width: `${Math.min(100, (hud.tireTemp / 110) * 100)}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  controlsRef.current.skipBurnoutQueued = true;
                }}
                className="pointer-events-auto flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-slate-700"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Ohita', 'Skip')}
              </button>
            </div>
          )}

          {/* Staging hint — wait for player to lift off throttle after burnout */}
          {hud.phase === 'staging' && (
            <div className="mt-2 rounded-lg border border-amber-400/70 bg-amber-500/20 px-3 py-1.5 text-center text-xs font-black text-amber-200">
              {throttlePressed
                ? tx(
                    '✋ KUMINPOLTTO VALMIS — NOSTA KAASU NYT käynnistääksesi lähtövalot!',
                    '✋ BURNOUT COMPLETE — RELEASE THROTTLE NOW to start the lights!'
                  )
                : tx(
                    '🚦 VIIVALLA — VALMISTAUDU LÄHTÖVALOIHIN!',
                    '🚦 STAGED — GET READY FOR THE LIGHTS!'
                  )}
            </div>
          )}

          {/* Countdown hint */}
          {hud.phase === 'countdown' && (
            <div className="mt-2 rounded-lg border border-red-400/60 bg-red-500/20 px-3 py-1.5 text-center text-xs font-black text-amber-200">
              {tx(
                '🟡 ODOTA VIHREÄÄ VALOA — älä paina kaasua ennen vihreää!',
                '🟡 WAIT FOR GREEN — do not press throttle early!'
              )}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Center Pre-Race Callout when player needs to lift off gas after burnout */}
      {hud.phase === 'staging' && throttlePressed && (
        <div className="pointer-events-none absolute inset-x-4 top-1/3 z-20 flex justify-center">
          <div className="rounded-2xl border-[3px] border-slate-950 bg-amber-400 px-6 py-4 text-center text-slate-950 shadow-[5px_5px_0_#020617]">
            <div className="font-comic text-3xl tracking-wider">
              {tx('✋ NOSTA KAASU!', '✋ RELEASE THROTTLE!')}
            </div>
            <div className="mt-1 text-xs font-black">
              {tx(
                'Kuminpoltto valmis — päästä kaasu irti niin lähtövalot alkavat!',
                'Burnout complete — lift off the throttle to trigger the starting lights!'
              )}
            </div>
          </div>
        </div>
      )}

      {/* Center Status Banners (False Start / Mechanical Failure) */}
      {(hud.falseStart || hud.failure !== 'none') && (
        <div className="pointer-events-none absolute inset-x-4 top-1/3 z-20 flex justify-center">
          <div className="rounded-2xl border-2 border-red-500 bg-red-950/90 px-6 py-4 text-center shadow-2xl">
            <div className="text-2xl font-black tracking-wider text-red-400">
              {hud.falseStart
                ? tx('VARASLÄHTÖ! (DQ)', 'FALSE START! (DQ)')
                : hud.failure === 'engine'
                  ? tx('KONERIKKO!', 'ENGINE BLOWN!')
                  : hud.failure === 'diff'
                    ? tx('PERÄ HAJOSI!', 'DIFFERENTIAL BLOWN!')
                    : hud.failure === 'tires'
                      ? tx('RENGASRIKKO!', 'TIRE BLOWOUT!')
                      : hud.failure === 'ev_battery'
                        ? tx('AKKU VAURIOITUI!', 'BATTERY DAMAGED!')
                        : hud.failure === 'ev_inverter'
                          ? tx('INVERTTERI KÄRÄHTI!', 'INVERTER FRIED!')
                          : hud.failure === 'ev_motor'
                            ? tx('SÄHKÖMOOTTORI PALOI!', 'ELECTRIC MOTOR BURNED OUT!')
                            : tx('VAIHDELAATIKKO LEVISI!', 'GEARBOX BLOWN!')}
            </div>
            <div className="mt-1 text-xs text-red-200">
              {hud.falseStart
                ? tx('Lähdit ennen vihreää valoa.', 'You launched before the green light.')
                : tx(
                    'Konepellin alta nousee savua — auto rullaa pysähdyksiin...',
                    'Smoke is pouring out — coasting to a stop...'
                  )}
            </div>
          </div>
        </div>
      )}

      {/* Right-edge Vertical 402m Progress Bar */}
      <div className="pointer-events-none absolute right-2.5 top-1/2 z-10 flex h-48 -translate-y-1/2 flex-col items-center gap-1">
        <span className="font-mono text-[9px] font-bold text-emerald-400">402m</span>
        <div className="relative h-full w-3 rounded-full border border-slate-700 bg-slate-950/80">
          {/* AI dot */}
          <div
            className="absolute left-0.5 h-2 w-2 rounded-full bg-slate-400"
            style={{ bottom: `${aiProgressPct}%` }}
          />
          {/* Player dot */}
          <div
            className="absolute left-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]"
            style={{ bottom: `${playerProgressPct}%` }}
          />
        </div>
        <span className="font-mono text-[9px] text-slate-400">0m</span>
      </div>

      {/* Bottom Ergonomic Multi-Touch Cockpit Controls */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-3 safe-bottom">
        <div className="mx-auto flex max-w-2xl items-end justify-between gap-3">
          {/* Left Thumb Cluster: Shift Up (Large), Shift Down, NOS */}
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              {specs.hasNos && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    audioEngine.unlock();
                    controlsRef.current.nos = true;
                    setNosPressed(true);
                  }}
                  onPointerUp={() => {
                    controlsRef.current.nos = false;
                    setNosPressed(false);
                  }}
                  onPointerLeave={() => {
                    controlsRef.current.nos = false;
                    setNosPressed(false);
                  }}
                  onPointerCancel={() => {
                    controlsRef.current.nos = false;
                    setNosPressed(false);
                  }}
                  className={`flex h-14 w-20 items-center justify-center gap-1 rounded-2xl border-2 text-xs font-black tracking-wider transition touch-none select-none ${
                    nosPressed
                      ? 'scale-95 border-sky-300 bg-sky-500 text-slate-950 shadow-[0_0_20px_#38bdf8]'
                      : 'border-sky-500/70 bg-sky-950/85 text-sky-300'
                  }`}
                >
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  NOS
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  audioEngine.unlock();
                  controlsRef.current.shiftDownQueued = true;
                }}
                className="flex h-14 w-20 items-center justify-center rounded-2xl border-2 border-slate-600 bg-slate-900/90 text-xs font-black text-slate-200 active:scale-95 active:bg-slate-700 touch-none select-none"
              >
                {tx('VAIHDE -', 'SHIFT -')}
              </button>
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                audioEngine.unlock();
                controlsRef.current.shiftUpQueued = true;
              }}
              className={`flex h-20 w-42 items-center justify-center rounded-2xl border-2 text-lg font-black tracking-wider transition active:scale-95 touch-none select-none ${
                shiftLightOn
                  ? 'border-red-300 bg-red-600 text-white shadow-[0_0_24px_rgba(239,68,68,0.8)]'
                  : 'border-amber-500/80 bg-amber-500/20 text-amber-300 backdrop-blur-sm'
              }`}
            >
              {tx('VAIHDE +', 'SHIFT +')}
            </button>
          </div>

          {/* Right Thumb: Large Holdable KAASU Pedal */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              audioEngine.unlock();
              controlsRef.current.throttle = true;
              setThrottlePressed(true);
            }}
            onPointerUp={() => {
              controlsRef.current.throttle = false;
              setThrottlePressed(false);
            }}
            onPointerLeave={() => {
              controlsRef.current.throttle = false;
              setThrottlePressed(false);
            }}
            onPointerCancel={() => {
              controlsRef.current.throttle = false;
              setThrottlePressed(false);
            }}
            className={`flex h-36 w-32 flex-col items-center justify-center rounded-2xl border-2 font-black tracking-widest transition touch-none select-none sm:w-40 ${
              throttlePressed
                ? 'scale-95 border-emerald-300 bg-emerald-500 text-slate-950 shadow-[0_0_28px_rgba(16,185,129,0.75)]'
                : 'border-emerald-500/80 bg-emerald-950/80 text-emerald-300 backdrop-blur-sm'
            }`}
          >
            <span className="text-xl">{tx('KAASU', 'GAS')}</span>
            <span className="mt-1 text-[10px] font-semibold opacity-75">
              {tx('PIDÄ POHJASSA', 'HOLD DOWN')}
            </span>
          </button>
        </div>

        <div className="mt-1.5 hidden text-center text-[11px] text-slate-400 sm:block">
          {tx('Näppäimistö:', 'Keyboard:')}{' '}
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5">Space / W / ↑</kbd>{' '}
          {tx('Kaasu', 'Throttle')} •{' '}
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5">Shift / D / →</kbd>{' '}
          {tx('Vaihde +', 'Shift +')} •{' '}
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5">S / ↓</kbd>{' '}
          {tx('Vaihde -', 'Shift -')} •{' '}
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5">N</kbd> NOS
        </div>
      </div>
    </div>
  );
}
