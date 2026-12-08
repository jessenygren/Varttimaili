import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Coffee,
  CornerUpRight,
  Flag,
  Flame,
  Fuel,
  Gauge,
  MapPin,
  Package,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react';
import { CAR_MODELS, getCarModel } from '../../data/cars';
import { CarModel, MechanicalFailureType } from '../../types';
import {
  evaluateLeaderboardRecordAlerts,
  submitCarToSharedLeaderboard,
} from '../../data/leaderboard';
import {
  E75City,
  E75Direction,
  E75_DISTANCE_SCALE,
  getCitiesForDirection,
  getCityById,
  getEndDistanceKm,
} from '../../data/e75Route';
import { WEATHER_DATA } from '../../data/world';
import { audioEngine } from '../../engine/audioEngine';
import { drawTopDownCarModel } from '../../engine/carCanvasRenderer';
import { computeCarSpecs, evaluateTorqueCurveAtRpm, getHiddenKnockoffRisk } from '../../engine/carSpecs';
import { buildGearRatios } from '../../engine/dragPhysics';
import { useGameStore } from '../../store/useGameStore';
import { useI18n } from '../../i18n/translations';
import { GrillikahvilaModal } from '../locations/GrillikahvilaModal';
import { TopStatusBar } from '../TopStatusBar';

interface TrafficCar {
  id: number;
  posM: number;
  velMs: number;
  color: string;
  modelId: string;
  bodyStyle: CarModel['bodyStyle'];
  lengthPx: number;
  widthPx: number;
  overtaken: boolean;
}

interface E75Stats {
  direction: E75Direction;
  topSpeedKmh: number;
  time0to100: number | null;
  time100to200: number | null;
  time0to200: number | null;
  time0to300: number | null;
  distanceKm: number;
  durationSec: number;
  overtakenCount: number;
  passedCities: string[];
  nextCityName: string | null;
  nextCityRemainingKm: number;
  reachedEndOfRoad: boolean;
  deliveredCourierCity: E75City | null;
  fuelLeft: number;
  fuelUsed: number;
  refuelSpent: number;
  nosRemainingPct: number;
  isNewBest: boolean;
  breakdownType?: MechanicalFailureType;
  breakdownTitle?: string;
  breakdownReason?: string;
}

interface HudState {
  phase: 'ramp' | 'highway';
  lane: 'ramp' | 'right' | 'left';
  speedKmh: number;
  topSpeedKmh: number;
  rpm: number;
  redline: number;
  optimalShiftRpm: number;
  gear: number;
  maxGears: number;
  boost: number;
  nosPct: number;
  nosActive: boolean;
  distanceKm: number;
  nextCityName: string | null;
  nextCityRemainingKm: number;
  overtakenCount: number;
  time0to100: number | null;
  time100to200: number | null;
  blockedAhead: boolean;
  fuelLeft: number;
  fuelCapacity: number;
  bannerText: string | null;
  courierDelivered: boolean;
}

const RAMP_LENGTH_M = 230;
const TRAFFIC_COLORS = [
  '#cbd5e1',
  '#94a3b8',
  '#3b82f6',
  '#ef4444',
  '#f8fafc',
  '#22c55e',
  '#475569',
  '#eab308',
];
const TRAFFIC_POOL = CAR_MODELS.filter(
  (m) => m.bodyStyle !== 'topfuel' && m.bodyStyle !== 'promod' && !m.rewardOnly
);

export function E75HighwayCanvas() {
  const { lang, tx } = useI18n();
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const money = useGameStore((s) => s.money);
  const weather = useGameStore((s) => s.weather);
  const muted = useGameStore((s) => s.muted);
  const activeCourierCityId = useGameStore((s) => s.activeCourierCityId);
  const recordE75Run = useGameStore((s) => s.recordE75Run);
  const setLocation = useGameStore((s) => s.setLocation);
  const openKujalaRepair = useGameStore((s) => s.openKujalaRepair);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const weatherInfo = WEATHER_DATA[weather];
  const specs = useMemo(
    () => (activeCar ? computeCarSpecs(activeCar, weatherInfo) : null),
    [activeCar, weatherInfo]
  );
  const activeCourierCity = activeCourierCityId ? getCityById(activeCourierCityId) ?? null : null;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [direction, setDirection] = useState<E75Direction | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [summary, setSummary] = useState<E75Stats | null>(null);
  const [atGrillikahvila, setAtGrillikahvila] = useState(false);
  const [throttlePressed, setThrottlePressed] = useState(false);
  const [nosPressed, setNosPressed] = useState(false);

  const pausedForCafeRef = useRef(false);
  pausedForCafeRef.current = atGrillikahvila;

  // Pause engine audio cleanly when stepping inside Nelostien Grillikahvila
  useEffect(() => {
    if (!direction || summary || !activeModel || !specs) return;
    if (atGrillikahvila) {
      controlsRef.current.throttle = false;
      controlsRef.current.nos = false;
      setThrottlePressed(false);
      setNosPressed(false);
      audioEngine.stopEngine();
    } else {
      audioEngine.startEngine(specs.effectiveEngineType, specs.exhaustDiameterInches, specs.isDiesel);
    }
  }, [atGrillikahvila, direction, summary, activeModel, specs]);

  const controlsRef = useRef({
    throttle: false,
    nos: false,
    shiftUpQueued: false,
    shiftDownQueued: false,
    targetLane: 'right' as 'right' | 'left',
  });

  const simRef = useRef({
    posM: 0,
    velMs: 0,
    rpm: specs?.idleRpm ?? 900,
    gear: 1,
    boost: 0,
    shiftCooldown: 0,
    nosRemaining: activeCar?.nosBottles ?? 0,
    nosActive: false,
    fuelLeft: activeCar?.fuel ?? 20,
    fuelUsed: 0,
    refuelSpent: 0,
    laneX: 1.85,
    phase: 'ramp' as 'ramp' | 'highway',
    clock: 0,
    accelStartClock: null as number | null,
    reached100Clock: null as number | null,
    time0to100: null as number | null,
    time100to200: null as number | null,
    time0to200: null as number | null,
    time0to300: null as number | null,
    topSpeedKmh: 0,
    overtakenCount: 0,
    blockedAhead: false,
    traffic: [] as TrafficCar[],
    nextTrafficId: 1,
    passedCityIds: [] as string[],
    bannerText: null as string | null,
    bannerTimer: 0,
    deliveredCourierCity: null as E75City | null,
    breakdownType: 'none' as MechanicalFailureType,
    breakdownTitle: '',
    breakdownReason: '',
    breakdownTimer: 0,
    ended: false,
  });

  const [hud, setHud] = useState<HudState>({
    phase: 'ramp',
    lane: 'ramp',
    speedKmh: 0,
    topSpeedKmh: 0,
    rpm: specs?.idleRpm ?? 900,
    redline: specs?.redlineRpm ?? 6500,
    optimalShiftRpm: specs?.optimalShiftRpm ?? 6000,
    gear: 1,
    maxGears: specs?.gears ?? 5,
    boost: 0,
    nosPct: activeCar?.nosBottles ?? 0,
    nosActive: false,
    distanceKm: 0,
    nextCityName: null,
    nextCityRemainingKm: 0,
    overtakenCount: 0,
    time0to100: null,
    time100to200: null,
    blockedAhead: false,
    fuelLeft: activeCar?.fuel ?? 20,
    fuelCapacity: activeModel?.fuelCapacity ?? 50,
    bannerText: null,
    courierDelivered: false,
  });

  if (!activeCar || !activeModel || !specs) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#0b0f17] p-6 text-center text-white">
        <p className="text-lg font-bold">
          {tx('Valitse ensin toimiva auto tallista!', 'Select a working car from your garage first!')}
        </p>
        <button
          type="button"
          onClick={() => setLocation('map')}
          className="comic-btn mt-4 rounded-xl bg-amber-400 px-5 py-2.5 font-black text-slate-950"
        >
          {tx('Palaa kartalle', 'Back to Map')}
        </button>
      </div>
    );
  }

  const isEv = activeModel.engineType === 'electric';
  const refuelUnitCost = isEv ? 25 : 40;

  // Build summary snapshot helper
  const finishRun = (reachedEndOfRoad: boolean) => {
    if (!direction) return;
    const s = simRef.current;
    s.ended = true;
    const cities = getCitiesForDirection(direction);
    const roadKm = Math.min(
      getEndDistanceKm(direction),
      Number(((s.posM / 1000) * E75_DISTANCE_SCALE).toFixed(1))
    );
    const nextCity = cities.find((c) => c.distanceKm > roadKm) ?? null;
    const passedNames = cities.filter((c) => s.passedCityIds.includes(c.id)).map((c) => c.name);
    const topKmh = Math.round(s.topSpeedKmh);
    const prevBest = activeCar.bestTopSpeedKmh ?? 0;

    setSummary({
      direction,
      topSpeedKmh: topKmh,
      time0to100: s.time0to100,
      time100to200: s.time100to200,
      time0to200: s.time0to200,
      time0to300: s.time0to300,
      distanceKm: roadKm,
      durationSec: Number(s.clock.toFixed(1)),
      overtakenCount: s.overtakenCount,
      passedCities: passedNames,
      nextCityName: nextCity ? nextCity.name : null,
      nextCityRemainingKm: nextCity ? Number(Math.max(0, nextCity.distanceKm - roadKm).toFixed(1)) : 0,
      reachedEndOfRoad,
      deliveredCourierCity: s.deliveredCourierCity,
      fuelLeft: s.fuelLeft,
      fuelUsed: Number(s.fuelUsed.toFixed(2)),
      refuelSpent: s.refuelSpent,
      nosRemainingPct: Math.round(s.nosRemaining),
      isNewBest: topKmh > prevBest && topKmh > 0,
      breakdownType: s.breakdownType,
      breakdownTitle: s.breakdownTitle,
      breakdownReason: s.breakdownReason,
    });

    // Securely sync updated car top speed to shared leaderboard if opted in
    const st = useGameStore.getState();
    if (st.leaderboardOptIn && st.playerNickname.trim()) {
      const updatedCar = st.cars.find((c) => c.instanceId === activeCar.instanceId) ?? activeCar;
      void submitCarToSharedLeaderboard(
        { ...updatedCar, bestTopSpeedKmh: Math.max(updatedCar.bestTopSpeedKmh ?? 0, topKmh) },
        st.playerNickname,
        st.playerAvatar,
        st.playerAvatarBg
      );
    }
  };

  // On-the-fly refuel / recharge right on the motorway!
  const handleRefuelOnTheFly = () => {
    const s = simRef.current;
    const availableMoney = Math.max(0, money - s.refuelSpent);
    const charge = availableMoney >= refuelUnitCost ? refuelUnitCost : 0;
    s.fuelLeft = activeModel.fuelCapacity;
    s.refuelSpent += charge;
    s.bannerText = isEv
      ? tx(
          `⚡ PIKALADATTU LENNOSTA! Akku 100 %${charge > 0 ? ` (-${charge} €)` : ' (Hätälataus 0 €)'}`,
          `⚡ FAST-CHARGED ON THE FLY! Battery 100%${charge > 0 ? ` (-€${charge})` : ' (Emergency Charge €0)'}`
        )
      : tx(
          `⛽ TANKATTU LENNOSTA! Tankki täynnä${charge > 0 ? ` (-${charge} €)` : ' (Hätätankkaus 0 €)'}`,
          `⛽ REFUELED ON THE FLY! Tank full${charge > 0 ? ` (-€${charge})` : ' (Emergency Refuel €0)'}`
        );
    s.bannerTimer = 2.6;
    audioEngine.playFuelPumpSfx();
  };

  // Engine sound lifecycle
  useEffect(() => {
    if (!direction || summary) {
      audioEngine.stopEngine();
      return;
    }
    audioEngine.setMuted(muted);
    audioEngine.startEngine(specs.effectiveEngineType, specs.exhaustDiameterInches, specs.isDiesel);
    return () => {
      audioEngine.stopEngine();
    };
  }, [activeModel.engineType, specs.exhaustDiameterInches, muted, direction, summary, runKey]);

  // Keyboard controls
  useEffect(() => {
    if (!direction || summary) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedForCafeRef.current) return;
      if (e.repeat) return;
      audioEngine.unlock();
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        controlsRef.current.throttle = true;
        setThrottlePressed(true);
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') {
        e.preventDefault();
        controlsRef.current.shiftUpQueued = true;
      } else if (e.code === 'KeyQ' || e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        controlsRef.current.shiftDownQueued = true;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        controlsRef.current.targetLane = 'left';
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        controlsRef.current.targetLane = 'right';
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
  }, [direction, summary]);

  // Main physics + E75 motorway render loop
  useEffect(() => {
    if (!direction || summary) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cities = getCitiesForDirection(direction);
    const endDistKm = getEndDistanceKm(direction);

    controlsRef.current = {
      throttle: false,
      nos: false,
      shiftUpQueued: false,
      shiftDownQueued: false,
      targetLane: 'right',
    };
    simRef.current = {
      posM: 0,
      velMs: 0,
      rpm: specs.idleRpm,
      gear: 1,
      boost: 0,
      shiftCooldown: 0,
      nosRemaining: activeCar.nosBottles,
      nosActive: false,
      fuelLeft: activeCar.fuel,
      fuelUsed: 0,
      refuelSpent: 0,
      laneX: 1.85,
      phase: 'ramp',
      clock: 0,
      accelStartClock: null,
      reached100Clock: null,
      time0to100: null,
      time100to200: null,
      time0to200: null,
      time0to300: null,
      topSpeedKmh: 0,
      overtakenCount: 0,
      blockedAhead: false,
      traffic: [],
      nextTrafficId: 1,
      passedCityIds: [],
      bannerText: null,
      bannerTimer: 0,
      deliveredCourierCity: null,
      breakdownType: 'none',
      breakdownTitle: '',
      breakdownReason: '',
      breakdownTimer: 0,
      ended: false,
    };

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const rawRatios = buildGearRatios(specs.gears, activeCar.tuning.finalDrive * 0.82);
    const wheelRadiusM = 0.335;

    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    const fixedDt = 1 / 120;
    let hudTick = 0;

    const stepPhysics = (dt: number) => {
      const s = simRef.current;
      if (s.ended) return;
      const inp = controlsRef.current;
      s.clock += dt;

      if (s.bannerTimer > 0) {
        s.bannerTimer = Math.max(0, s.bannerTimer - dt);
        if (s.bannerTimer === 0) s.bannerText = null;
      }

      if (s.accelStartClock === null && inp.throttle) {
        s.accelStartClock = s.clock;
      }

      // Wrong fuel in tank blows up the engine right on the motorway!
      if (specs.wrongFuel && inp.throttle && s.accelStartClock !== null && s.clock - s.accelStartClock > 1.1) {
        audioEngine.playFailureBang();
        useGameStore.setState((st) => ({
          cars: st.cars.map((c) =>
            c.instanceId === activeCar.instanceId
              ? { ...c, condition: { ...c.condition, engine: 0 } }
              : c
          ),
          toastMessage: specs.isDiesel
            ? tx(
                '💥 MOOTTORI LEIKKASI KIINNI! Tankkasit bensaa diesel-autoon!',
                '💥 ENGINE SEIZED! You put petrol in a diesel car!'
              )
            : tx(
                '💥 MOOTTORI LEIKKASI KIINNI! Tankkasit dieseliä bensa-autoon!',
                '💥 ENGINE SEIZED! You put diesel in a petrol car!'
              ),
        }));
        useGameStore.getState().unlockAchievements(['wrong_fuel_oops']);
        finishRun(false);
        return;
      }

      // Breakdown coasting animation on E75 (~1.8s of smoke/sparks/fishtail before showing clear modal!)
      if (s.breakdownType !== 'none') {
        s.breakdownTimer += dt;
        const decel = s.breakdownType === 'tires' ? 9.5 : s.breakdownType === 'diff' ? 11 : 6.5;
        s.velMs = Math.max(0, s.velMs - decel * dt);
        s.posM += s.velMs * dt;
        s.rpm = Math.max(0, s.rpm - 3500 * dt);
        if (s.breakdownTimer >= 1.85 || s.velMs <= 1.2) {
          finishRun(false);
        }
        return;
      }

      // Small realistic random mechanical breakdown chance during sustained high-speed E75 pulls
      if (inp.throttle && s.velMs > 38 && s.clock > 4) {
        const knockoff = getHiddenKnockoffRisk(activeCar);
        const minCond = Math.min(
          activeCar.condition.engine,
          activeCar.condition.gearbox,
          activeCar.condition.diff ?? 100,
          activeCar.condition.tires
        );
        const wearScale = Math.max(0.4, (115 - minCond) / 45);
        const speedScale = Math.min(2.5, s.velMs / 50);
        const knockoffRate = knockoff.totalRisk * 0.028 * speedScale;
        if (Math.random() < (0.0014 * wearScale * speedScale + knockoffRate) * dt) {
          const engW = 0.4 + knockoff.engineRisk * 2.5;
          const gbW = 0.25 + knockoff.gearboxRisk * 2.5;
          const diffW = 0.15;
          const tireW = 0.2 + knockoff.tireRisk * 2.5;
          const roll = Math.random() * (engW + gbW + diffW + tireW);

          let failType: MechanicalFailureType;
          let condField: keyof typeof activeCar.condition;
          let title: string;
          let reason: string;

          if (roll < engW) {
            failType = isEv ? 'ev_battery' : 'engine';
            condField = isEv ? 'evBattery' : 'engine';
            title = isEv
              ? tx('AKKU / LÄMPÖKARKAAMINEN MOTARILLA!', 'BATTERY THERMAL RUNAWAY ON HIGHWAY!')
              : tx('KONERIKKO MOOTTORITIELLÄ!', 'BLOWN ENGINE ON THE HIGHWAY!');
            reason = isEv
              ? tx(
                  'Korkeajänniteakku ylikuumeni kovassa vauhdissa! Pohjan alta nousee savua ja kipinöitä.',
                  'High-voltage battery overheated at high speed! Smoke and sparks are pouring from underneath.'
                )
              : tx(
                  'Kansipahvi paloi ja moottori leikkasi kiinni! Konepellin alta puskee paksua valkoista savua.',
                  'Head gasket blew and the engine seized! Thick white smoke is pouring from under the hood.'
                );
          } else if (roll < engW + gbW) {
            failType = isEv ? 'ev_inverter' : 'gearbox';
            condField = isEv ? 'evInverter' : 'gearbox';
            title = isEv
              ? tx('INVERTTERI KÄRÄHTI MOTARILLA!', 'INVERTER FRIED ON THE HIGHWAY!')
              : tx('VAIHDELAATIKKO LEVISI MOTARILLA!', 'GEARBOX BLOWN ON THE HIGHWAY!');
            reason = isEv
              ? tx(
                  'Invertteri kärähti ylikuormituksessa! Sininen valokaari katkaisi vedon kokonaan.',
                  'Inverter shorted out under load! A blue electrical arc cut all power.'
                )
              : tx(
                  'Vaihdelaatikon rattaat pettivät kesken kiihdytyksen — kipinät lensivät auton alta ja veto katkesi!',
                  'Gearbox gears shredded under hard acceleration — sparks flew underneath and drive was lost!'
                );
          } else if (roll < engW + gbW + diffW) {
            failType = 'diff';
            condField = 'diff';
            title = tx('PERÄ HAJOSI MOOTTORITIELLÄ!', 'DIFFERENTIAL BLOWN ON THE HIGHWAY!');
            reason = tx(
              'Taka-akselin tasauspyörästö rusahti poikki kovassa väännössä ja veto katkesi!',
              'The rear differential snapped under heavy torque and all drive was lost!'
            );
          } else {
            failType = 'tires';
            condField = 'tires';
            title = tx('RENGASRIKKO MOOTTORITIELLÄ!', 'TIRE BLOWOUT ON THE HIGHWAY!');
            reason = tx(
              'Rengas räjähti kovassa vauhdissa ja auto alkoi heittelehtiä! Renkaita ei voi korjata — osta uudet.',
              'A tire blew out at high speed, sending the car fishtailing! Tires cannot be repaired — buy new ones.'
            );
          }

          audioEngine.playFailureForType(failType);
          s.breakdownType = failType;
          s.breakdownTitle = title;
          s.breakdownReason = reason;
          s.breakdownTimer = 0.01;
          s.bannerText = `💥 ${title}`;
          s.bannerTimer = 3.0;

          useGameStore.setState((st) => ({
            cars: st.cars.map((c) =>
              c.instanceId === activeCar.instanceId
                ? {
                    ...c,
                    condition: {
                      ...c.condition,
                      [condField]: condField === 'tires' ? 0 : 8,
                    },
                  }
                : c
            ),
            toastMessage: `💥 ${title}`,
          }));
          useGameStore.getState().unlockAchievements(['breakdown_survivor']);
          return;
        }
      }

      if (s.shiftCooldown > 0) {
        s.shiftCooldown = Math.max(0, s.shiftCooldown - dt);
      }

      if (inp.shiftUpQueued && s.gear < specs.gears && s.shiftCooldown <= 0) {
        s.gear += 1;
        s.shiftCooldown = 0.12;
        audioEngine.playShiftClunk(specs.hasTurbo);
        if (specs.hasTurbo) s.boost = Math.max(0.35, s.boost * 0.72);
      } else if (inp.shiftDownQueued && s.gear > 1 && s.shiftCooldown <= 0) {
        s.gear -= 1;
        s.shiftCooldown = 0.12;
        audioEngine.playShiftClunk(specs.hasTurbo);
      }
      inp.shiftUpQueued = false;
      inp.shiftDownQueued = false;

      if (specs.hasNos && inp.nos && inp.throttle && s.nosRemaining > 0 && s.fuelLeft > 0) {
        s.nosActive = true;
        s.nosRemaining = Math.max(0, s.nosRemaining - dt * 16);
      } else {
        s.nosActive = false;
      }

      if (s.phase === 'ramp') {
        const rampProgress = Math.min(1, s.posM / RAMP_LENGTH_M);
        const smooth = rampProgress * rampProgress * (3 - 2 * rampProgress);
        s.laneX = 1.85 - smooth * 1.35;
        if (s.posM >= RAMP_LENGTH_M) {
          s.phase = 'highway';
          s.laneX = 0.5;
        }
      } else {
        const desiredX = inp.targetLane === 'left' ? -0.5 : 0.5;
        const diff = desiredX - s.laneX;
        const steerSpeed = 2.8;
        if (Math.abs(diff) < steerSpeed * dt) {
          s.laneX = desiredX;
        } else {
          s.laneX += Math.sign(diff) * steerSpeed * dt;
        }
      }

      const gearRatio = rawRatios[s.gear - 1];
      const wheelRpm = (s.velMs / (2 * Math.PI * wheelRadiusM)) * 60 * gearRatio;

      if (inp.throttle && s.shiftCooldown <= 0 && s.fuelLeft > 0) {
        if (specs.hasTurbo) {
          s.boost = Math.min(1, s.boost + dt * 1.45);
        }
        const targetRpm = Math.max(specs.idleRpm + 700, wheelRpm);
        s.rpm = Math.min(
          specs.redlineRpm * 1.015,
          s.rpm + (targetRpm - s.rpm) * Math.min(1, dt * 12)
        );
        if (s.velMs < 4) {
          s.rpm = Math.max(s.rpm, specs.idleRpm + 1400);
        }
      } else {
        s.boost = Math.max(0, s.boost - dt * 2.2);
        const coastRpm = Math.max(specs.idleRpm, wheelRpm);
        s.rpm += (coastRpm - s.rpm) * Math.min(1, dt * 8);
      }

      const torqueCurve = evaluateTorqueCurveAtRpm(s.rpm, specs);
      const onLimiter = s.rpm >= specs.redlineRpm * 1.005;
      const limiterMult = onLimiter ? 0.08 : 1.0;
      const boostFactor = specs.hasTurbo ? 0.72 + s.boost * 0.34 : 1.0;
      const nosMult = s.nosActive ? 1 + specs.nosHpBonus / Math.max(80, specs.hp) : 1.0;

      let driveForceN = 0;
      if (inp.throttle && s.shiftCooldown <= 0 && s.fuelLeft > 0) {
        const effectiveTorque = specs.torqueNm * torqueCurve * boostFactor * nosMult * limiterMult;
        const powerAssist = 1 + Math.max(0, (specs.hp / Math.max(100, specs.torqueNm) - 0.6) * 0.5);
        driveForceN = (effectiveTorque * gearRatio * 0.88 * powerAssist) / wheelRadiusM;

        const maxTractionN = specs.grip * specs.weightKg * 9.81 * 1.18;
        driveForceN = Math.min(driveForceN, maxTractionN);

        const burnRate = isEv
          ? (specs.hp / 320) * 0.2 * dt
          : (specs.hp / 260) * 0.16 * (s.nosActive ? 1.25 : 1) * dt;
        s.fuelLeft = Math.max(0, s.fuelLeft - burnRate);
        s.fuelUsed += burnRate;
      }

      const cdA = 0.66;
      const dragForceN = 0.5 * 1.225 * cdA * s.velMs * s.velMs;
      const rollingResistN = s.velMs > 0.2 ? specs.weightKg * 9.81 * 0.014 : 0;

      const netAccel = (driveForceN - dragForceN - rollingResistN) / specs.weightKg;
      s.velMs = Math.max(0, s.velMs + netAccel * dt);

      // Traffic cars — STRICTLY ONLY IN THE RIGHT LANE, ONLY spawn once player is on the left overtaking lane!
      const trafficSpeedMs = 120 / 3.6;
      const minGapM = 50;
      const inLeftLane = s.phase === 'highway' && s.laneX <= -0.15;

      const hasRoomAt = (posM: number) =>
        s.traffic.every((tc) => Math.abs(tc.posM - posM) >= minGapM);

      const spawnTrafficAt = (posM: number) => {
        const pickedModel = TRAFFIC_POOL[Math.floor(Math.random() * TRAFFIC_POOL.length)];
        const color =
          Math.random() < 0.45
            ? pickedModel.defaultColor
            : TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];
        s.traffic.push({
          id: s.nextTrafficId++,
          posM,
          velMs: trafficSpeedMs,
          color,
          modelId: pickedModel.id,
          bodyStyle: pickedModel.bodyStyle,
          lengthPx: pickedModel.bodyStyle === 'van' || pickedModel.bodyStyle === 'pickup' ? 70 : 60,
          widthPx: pickedModel.bodyStyle === 'van' ? 30 : 27,
          overtaken: false,
        });
      };

      if (inLeftLane) {
        const aheadWindowStart = s.posM + 66;
        const aheadWindowEnd = s.posM + 260;
        let cursor = aheadWindowStart;
        while (cursor < aheadWindowEnd && s.traffic.length < 8) {
          if (hasRoomAt(cursor)) {
            spawnTrafficAt(cursor);
            cursor += minGapM + 14 + Math.random() * 26;
          } else {
            cursor += 20;
          }
        }
      }

      s.blockedAhead = false;
      const inRightLane = s.phase === 'highway' && s.laneX > 0.05;

      for (const tc of s.traffic) {
        tc.posM += tc.velMs * dt;
        const gapM = tc.posM - s.posM;
        if (inRightLane && gapM > 0 && gapM < 26) {
          s.blockedAhead = true;
          if (gapM < 11 && s.velMs > tc.velMs) {
            s.velMs = Math.max(tc.velMs, s.velMs - 18 * dt);
          }
        }
        if (!tc.overtaken && inLeftLane && s.posM > tc.posM + 4) {
          tc.overtaken = true;
          s.overtakenCount += 1;
        }
      }

      s.traffic = s.traffic.filter((tc) => tc.posM > s.posM - 75 && tc.posM < s.posM + 290);

      s.posM += s.velMs * dt;

      // Speed & acceleration telemetry
      const speedKmh = s.velMs * 3.6;
      if (speedKmh > s.topSpeedKmh) {
        s.topSpeedKmh = speedKmh;
      }
      if (s.accelStartClock !== null) {
        const elapsed = s.clock - s.accelStartClock;
        if (s.time0to100 === null && speedKmh >= 100) {
          s.time0to100 = Number(elapsed.toFixed(2));
          s.reached100Clock = s.clock;
        }
        if (s.time0to200 === null && speedKmh >= 200) {
          s.time0to200 = Number(elapsed.toFixed(2));
          if (s.reached100Clock !== null) {
            s.time100to200 = Number((s.clock - s.reached100Clock).toFixed(2));
          }
        }
        if (s.time0to300 === null && speedKmh >= 300) {
          s.time0to300 = Number(elapsed.toFixed(2));
        }
      }

      // Check city milestones along Valtatie 4 / E75!
      const roadKm = (s.posM / 1000) * E75_DISTANCE_SCALE;
      for (const city of cities) {
        if (roadKm >= city.distanceKm && !s.passedCityIds.includes(city.id)) {
          s.passedCityIds.push(city.id);

          // Check if this city completes the player's active courier gig!
          if (activeCourierCity && activeCourierCity.id === city.id && !s.deliveredCourierCity) {
            s.deliveredCourierCity = city;
            s.bannerText = tx(
              `📦 KURIIRIKEIKKA TOIMITETTU: ${city.name.toUpperCase()} (+${city.rewardEur.toLocaleString('fi-FI')} €)!`,
              `📦 COURIER JOB DELIVERED: ${city.name.toUpperCase()} (+€${city.rewardEur.toLocaleString('en-US')})!`
            );
            s.bannerTimer = 4.2;
            audioEngine.playCashRegisterSfx();
          } else {
            s.bannerText = tx(
              `📍 SAAPUMINEN: ${city.name.toUpperCase()} (${city.distanceKm} km)!`,
              `📍 ARRIVED: ${city.name.toUpperCase()} (${city.distanceKm} km)!`
            );
            s.bannerTimer = 3.2;
            audioEngine.playTreeBeep('green');
          }
        }
      }

      // Reached the end of Valtatie 4 (Helsinki South or Rovaniemi North)!
      if (roadKm >= endDistKm) {
        finishRun(true);
      }
    };

    const renderScene = (w: number, h: number) => {
      const s = simRef.current;
      const pxPerMeter = 12;
      const playerScreenY = h * 0.72;
      const highwayCenterX = w * 0.46;
      const laneWidth = Math.min(82, Math.max(58, w * 0.14));

      ctx.fillStyle = '#152e1b';
      ctx.fillRect(0, 0, w, h);

      // Gravel shoulder verge strips along both edges of E75
      const roadLeft = highwayCenterX - laneWidth - 18;
      const roadWidth = laneWidth * 2 + 36;
      ctx.fillStyle = '#29352c';
      ctx.fillRect(roadLeft - 24, 0, roadWidth + 48, h);

      // Scrolling multi-layered 3-tone Finnish pine forest
      const treeSpacingM = 16;
      const firstTreeM = Math.floor((s.posM - 40) / treeSpacingM) * treeSpacingM;
      for (let m = firstTreeM; m < s.posM + 105; m += treeSpacingM) {
        const sy = playerScreenY - (m - s.posM) * pxPerMeter;
        if (sy < -60 || sy > h + 60) continue;
        const seed = Math.abs(Math.sin(m * 12.9898) * 43758.5453) % 1;
        const leftTreeX = highwayCenterX - laneWidth * 1.95 - seed * 70;
        const rightTreeX = highwayCenterX + laneWidth * 2.6 + (1 - seed) * 75;

        const drawHighwayPine = (tx: number, ty: number, r: number) => {
          ctx.fillStyle = 'rgba(4, 12, 8, 0.52)';
          ctx.beginPath();
          ctx.arc(tx + 5, ty + 5, r * 1.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#113a21';
          ctx.beginPath();
          ctx.arc(tx, ty, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#16532e';
          ctx.beginPath();
          ctx.arc(tx - r * 0.14, ty - r * 0.14, r * 0.72, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#227442';
          ctx.beginPath();
          ctx.arc(tx - r * 0.25, ty - r * 0.25, r * 0.36, 0, Math.PI * 2);
          ctx.fill();
        };

        drawHighwayPine(leftTreeX, sy, 22 + seed * 10);
        drawHighwayPine(rightTreeX, sy + 10, 20 + (1 - seed) * 12);
      }

      // Graded motorway asphalt with subtle tire-track wear grooves
      const hwyGrad = ctx.createLinearGradient(roadLeft, 0, roadLeft + roadWidth, 0);
      hwyGrad.addColorStop(0, '#263141');
      hwyGrad.addColorStop(0.25, '#334155');
      hwyGrad.addColorStop(0.5, '#2b3749');
      hwyGrad.addColorStop(0.75, '#334155');
      hwyGrad.addColorStop(1, '#263141');
      ctx.fillStyle = hwyGrad;
      ctx.fillRect(roadLeft, 0, roadWidth, h);

      // Subtle worn tire grooves in both lanes
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(highwayCenterX - laneWidth * 0.65, 0, laneWidth * 0.32, h);
      ctx.fillRect(highwayCenterX + laneWidth * 0.33, 0, laneWidth * 0.32, h);

      // Left median steel guardrail + reflective posts every 25m
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(roadLeft - 8, 0, 5, h);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(roadLeft - 7, 0, 2, h);
      const firstPostM = Math.floor((s.posM - 30) / 25) * 25;
      for (let pm = firstPostM; pm < s.posM + 95; pm += 25) {
        const py = playerScreenY - (pm - s.posM) * pxPerMeter;
        if (py < -20 || py > h + 20) continue;
        // Yellow reflector on left median guardrail & white reflector post on right shoulder
        ctx.fillStyle = '#facc15';
        ctx.fillRect(roadLeft - 7, py - 2, 3, 5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(roadLeft + roadWidth + 5, py - 2, 3, 6);
      }

      // Right-side Nelostien Grillikahvila rest stop (Northbound E75 at km 22)
      if (direction === 'north') {
        const cafePosM = (22 / E75_DISTANCE_SCALE) * 1000;
        const cafeY = playerScreenY - (cafePosM - s.posM) * pxPerMeter;
        // Rest-area approach sign 95m before the café
        const signY = playerScreenY - (cafePosM - 95 - s.posM) * pxPerMeter;
        if (signY > -50 && signY < h + 50) {
          const sx = roadLeft + roadWidth + 14;
          ctx.save();
          ctx.fillStyle = '#1d4ed8';
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx, signY - 14, 54, 28, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('☕ P', sx + 27, signY + 4);
          ctx.restore();
        }
        // Rest-stop asphalt turn-off + Grillikahvila building with warm indoor windows
        if (cafeY > -260 && cafeY < h + 260) {
          const bayX = roadLeft + roadWidth;
          ctx.save();
          // Asphalt parking apron
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.moveTo(bayX, cafeY - 140);
          ctx.lineTo(bayX + 115, cafeY - 95);
          ctx.lineTo(bayX + 115, cafeY + 95);
          ctx.lineTo(bayX, cafeY + 140);
          ctx.closePath();
          ctx.fill();
          // Parking stall lines
          ctx.strokeStyle = 'rgba(248,250,252,0.55)';
          ctx.lineWidth = 1.5;
          for (let py = -45; py <= 45; py += 30) {
            ctx.beginPath();
            ctx.moveTo(bayX + 14, cafeY + py);
            ctx.lineTo(bayX + 46, cafeY + py);
            ctx.stroke();
          }
          // Grillikahvila building roof & warm lit indoor seating glow
          ctx.fillStyle = '#7c2d12';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(bayX + 52, cafeY - 62, 58, 124, 5);
          ctx.fill();
          ctx.stroke();
          // Warm interior window glow facing the parking lot
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(bayX + 49, cafeY - 46, 5, 92);
          ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
          ctx.fillRect(bayX + 34, cafeY - 46, 15, 92);
          // Roof sign text
          ctx.save();
          ctx.translate(bayX + 82, cafeY);
          ctx.rotate(-Math.PI / 2);
          ctx.fillStyle = '#fef3c7';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('GRILLIKAHVILA', 0, 4);
          ctx.restore();
          ctx.restore();
        }
      }

      // Right-side Liittymäramppi
      const rampEndY = playerScreenY - (RAMP_LENGTH_M - s.posM) * pxPerMeter;
      const rampStartY = playerScreenY - (-40 - s.posM) * pxPerMeter;
      if (rampEndY < h + 80 && rampStartY > -80) {
        ctx.save();
        ctx.fillStyle = '#3b485b';
        ctx.beginPath();
        const rampOuterOffset = laneWidth * 2.35;
        ctx.moveTo(highwayCenterX + laneWidth + 14, rampEndY - 30);
        ctx.lineTo(highwayCenterX + laneWidth + 14, rampStartY);
        ctx.lineTo(highwayCenterX + rampOuterOffset + 26, rampStartY);
        ctx.lineTo(highwayCenterX + rampOuterOffset + 26, rampEndY + 140);
        ctx.quadraticCurveTo(
          highwayCenterX + laneWidth * 1.8,
          rampEndY + 20,
          highwayCenterX + laneWidth + 14,
          rampEndY - 30
        );
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(highwayCenterX + laneWidth + 14, rampEndY + 25);
        ctx.lineTo(highwayCenterX + laneWidth + 14, rampStartY);
        ctx.stroke();

        // Overhead green E75 gantry sign matching chosen direction!
        const signY = playerScreenY - (RAMP_LENGTH_M * 0.55 - s.posM) * pxPerMeter;
        if (signY > -60 && signY < h + 60) {
          ctx.fillStyle = '#15803d';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          const signW = 210;
          const signH = 38;
          ctx.fillRect(highwayCenterX - signW / 2 + 24, signY - signH / 2, signW, signH);
          ctx.strokeRect(highwayCenterX - signW / 2 + 24, signY - signH / 2, signW, signH);
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 14px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            direction === 'north' ? 'E75  HEINOLA / JYVÄSKYLÄ ↑' : 'E75  HELSINKI ↑  120',
            highwayCenterX + 24,
            signY + 5
          );
        }
        ctx.restore();
      }

      // Outer white edge lines
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(roadLeft + 10, 0);
      ctx.lineTo(roadLeft + 10, h);
      ctx.moveTo(roadLeft + roadWidth - 10, 0);
      ctx.lineTo(roadLeft + roadWidth - 10, h);
      ctx.stroke();

      // Dashed white lane divider
      ctx.save();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3;
      ctx.setLineDash([28, 32]);
      ctx.lineDashOffset = -(s.posM * pxPerMeter) % 60;
      ctx.beginPath();
      ctx.moveTo(highwayCenterX, 0);
      ctx.lineTo(highwayCenterX, h);
      ctx.stroke();
      ctx.restore();

      // Periodic overhead highway city gantry signs every 500m of canvas travel!
      const roadKm = (s.posM / 1000) * E75_DISTANCE_SCALE;
      const nextCity = cities.find((c) => c.distanceKm > roadKm);
      const firstGantryM = Math.floor(s.posM / 500) * 500;
      for (let m = firstGantryM; m < s.posM + 100; m += 500) {
        if (m < RAMP_LENGTH_M + 200) continue;
        const gy = playerScreenY - (m - s.posM) * pxPerMeter;
        if (gy < -50 || gy > h + 50 || !nextCity) continue;
        const remKm = Math.max(0, nextCity.distanceKm - (m / 1000) * E75_DISTANCE_SCALE);
        ctx.save();
        ctx.fillStyle = '#15803d';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        const sw = 200;
        const sh = 32;
        ctx.fillRect(highwayCenterX - sw / 2, gy - sh / 2, sw, sh);
        ctx.strokeRect(highwayCenterX - sw / 2, gy - sh / 2, sw, sh);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`E75  ${nextCity.name.toUpperCase()}  ${Math.ceil(remKm)} km`, highwayCenterX, gy + 4);
        ctx.restore();
      }

      // Draw Right-Lane Traffic Cars
      const rightLaneCenterX = highwayCenterX + laneWidth * 0.5;
      for (const tc of s.traffic) {
        const ty = playerScreenY - (tc.posM - s.posM) * pxPerMeter;
        if (ty < -90 || ty > h + 90) continue;
        ctx.save();
        ctx.translate(rightLaneCenterX, ty);
        const cw = tc.widthPx;
        const cl = tc.lengthPx;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
        ctx.fillRect(-cw / 2 + 4, -cl / 2 + 4, cw, cl);

        // Draw real rendered game car model for E75 highway traffic!
        drawTopDownCarModel(
          ctx,
          0,
          0,
          tc.color,
          tc.modelId,
          tc.bodyStyle,
          false,
          false
        );
        ctx.restore();
      }

      // Draw Player Car (with fishtail swerve + smoke/sparks on E75 breakdown!)
      const blowoutSwerve =
        s.breakdownType === 'tires'
          ? Math.sin(s.breakdownTimer * 14) * Math.min(20, s.velMs * 0.55)
          : 0;
      const blowoutRot =
        s.breakdownType === 'tires'
          ? Math.cos(s.breakdownTimer * 14) * Math.min(0.32, s.velMs * 0.01)
          : 0;
      const playerX = highwayCenterX + s.laneX * laneWidth + blowoutSwerve;
      ctx.save();
      ctx.translate(playerX, playerScreenY);
      const desiredX =
        s.phase === 'ramp' ? 0.5 : controlsRef.current.targetLane === 'left' ? -0.5 : 0.5;
      const steerTilt =
        s.breakdownType === 'tires'
          ? blowoutRot
          : Math.max(-0.14, Math.min(0.14, (desiredX - s.laneX) * 0.16));
      ctx.rotate(steerTilt);

      // Diesel "Voimasavu" rolling coal trail behind the car on E75!
      if (specs.voimasavuLevel > 0.1 && controlsRef.current.throttle && s.fuelLeft > 0) {
        const plumeCount = Math.round(4 + specs.voimasavuLevel * 6);
        for (let p = 0; p < plumeCount; p++) {
          const t = p / plumeCount;
          const px = 9 + Math.sin(s.clock * 22 + p * 1.7) * (3 + t * 14);
          const py = 34 + t * (55 + specs.voimasavuLevel * 75);
          const rad = 7 + t * (14 + specs.voimasavuLevel * 14);
          const grad = ctx.createRadialGradient(px, py, rad * 0.15, px, py, rad);
          grad.addColorStop(0, `rgba(6, 8, 12, ${(1 - t) * (0.52 + specs.voimasavuLevel * 0.38)})`);
          grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      drawTopDownCarModel(
        ctx,
        0,
        0,
        activeCar.color,
        activeCar.modelId,
        activeModel.bodyStyle,
        false,
        s.nosActive,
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

      // Breakdown visual effects on E75!
      if (s.breakdownType === 'engine' || s.breakdownType === 'ev_battery') {
        const smokeY = activeModel.isMidEngine ? 8 : -20;
        for (let i = 0; i < 6; i++) {
          const t = (s.breakdownTimer * 4 + i * 0.2) % 1;
          const rad = 10 + t * 22;
          ctx.fillStyle = `rgba(248, 250, 252, ${(1 - t) * 0.72})`;
          ctx.beginPath();
          ctx.arc(Math.sin(s.clock * 14 + i) * 10, smokeY + t * 52, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (s.breakdownType === 'gearbox' || s.breakdownType === 'diff' || s.breakdownType === 'ev_inverter') {
        const sparkY = s.breakdownType === 'diff' ? 24 : 4;
        ctx.fillStyle = s.breakdownType === 'ev_inverter' ? '#38bdf8' : '#fb923c';
        for (let i = 0; i < 8; i++) {
          ctx.fillRect(
            (Math.random() - 0.5) * 28,
            sparkY + Math.random() * 32,
            2.5,
            7
          );
        }
      }
      ctx.restore();

      // v0.7 Beta: Wangan-Midnight Anime Speed Lines above 150 km/h or NOS
      const speedKmh = s.velMs * 3.6;
      if (speedKmh > 150 || s.nosActive) {
        const intensity = Math.min(1, Math.max(s.nosActive ? 0.85 : 0, (speedKmh - 150) / 145));
        ctx.save();
        ctx.strokeStyle = s.nosActive
          ? `rgba(56, 189, 248, ${0.22 + intensity * 0.35})`
          : `rgba(241, 245, 249, ${0.15 + intensity * 0.28})`;
        ctx.lineWidth = s.nosActive ? 2.6 : 2;
        for (let i = 0; i < 18; i++) {
          // Concentrate speed lines on left & right screen edges for true anime tunnel-vision!
          const isLeft = i % 2 === 0;
          const edgeBand = w * 0.22;
          const sx = isLeft
            ? ((i * 37 + s.clock * 95) % edgeBand)
            : w - ((i * 41 + s.clock * 95) % edgeBand);
          const sy = (i * 113 + s.posM * 22) % h;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + 36 + intensity * 64);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      const frameDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (pausedForCafeRef.current) {
        const rect = canvas.getBoundingClientRect();
        renderScene(rect.width, rect.height);
        rafId = requestAnimationFrame(loop);
        return;
      }

      accumulator += frameDt;

      while (accumulator >= fixedDt) {
        stepPhysics(fixedDt);
        accumulator -= fixedDt;
      }

      const s = simRef.current;
      audioEngine.updateEngine({
        rpm: s.rpm,
        redline: specs.redlineRpm,
        throttle: controlsRef.current.throttle && s.fuelLeft > 0,
        boostLevel: s.boost,
        hasTurbo: specs.hasTurbo,
        hasSupercharger: specs.hasSupercharger,
        wheelspin: 0,
        nosActive: s.nosActive,
        failed: false,
      });

      const rect = canvas.getBoundingClientRect();
      renderScene(rect.width, rect.height);

      hudTick += frameDt;
      if (hudTick >= 0.04) {
        hudTick = 0;
        const roadKm = Math.min(
          endDistKm,
          Number(((s.posM / 1000) * E75_DISTANCE_SCALE).toFixed(1))
        );
        const nextCity = cities.find((c) => c.distanceKm > roadKm) ?? null;
        setHud({
          phase: s.phase,
          lane: s.phase === 'ramp' ? 'ramp' : s.laneX < 0 ? 'left' : 'right',
          speedKmh: Math.round(s.velMs * 3.6),
          topSpeedKmh: Math.round(s.topSpeedKmh),
          rpm: s.rpm,
          redline: specs.redlineRpm,
          optimalShiftRpm: specs.optimalShiftRpm,
          gear: s.gear,
          maxGears: specs.gears,
          boost: s.boost,
          nosPct: Math.round(s.nosRemaining),
          nosActive: s.nosActive,
          distanceKm: roadKm,
          nextCityName: nextCity ? nextCity.name : null,
          nextCityRemainingKm: nextCity
            ? Number(Math.max(0, nextCity.distanceKm - roadKm).toFixed(1))
            : 0,
          overtakenCount: s.overtakenCount,
          time0to100: s.time0to100,
          time100to200: s.time100to200,
          blockedAhead: s.blockedAhead,
          fuelLeft: s.fuelLeft,
          fuelCapacity: activeModel.fuelCapacity,
          bannerText: s.bannerText,
          courierDelivered: s.deliveredCourierCity !== null,
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeCar, activeModel, specs, isEv, direction, summary, runKey, activeCourierCity]);

  // Direction picker screen before entering the on-ramp (with TopStatusBar + Comic E75 Banner!)
  if (!direction) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#0b0f17] text-slate-100">
        <TopStatusBar />
        <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-[#0b1322] via-[#101c2e] to-[#090d16] p-4">
          <div className="comic-card w-full max-w-2xl overflow-hidden bg-[#141c2c]">
            {/* Comic Banner Graphic for Nelostie E75 */}
            <div className="relative h-44 w-full overflow-hidden border-b-2 border-slate-950 bg-slate-900 sm:h-56">
              <img
                src="/scenes/motari_e75.jpg"
                alt="Nelostie E75 Motari"
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141c2c] via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setLocation('map')}
                className="comic-btn absolute left-3 top-3 flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-sm font-black text-slate-950 hover:bg-amber-300"
              >
                <ArrowLeft className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                <span>{tx('Takaisin kartalle', 'Back to Map')}</span>
              </button>
              <div className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-emerald-500 px-2.5 py-0.5 text-xs font-black text-slate-950 shadow-[2px_2px_0_#020617]">
                <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('NELOSTIE E75 • LAHTI', 'HIGHWAY E75 • LAHTI')}
              </div>
            </div>

            <div className="p-5">
              <h1 className="font-comic text-3xl tracking-wide text-white">
                {tx('VALITSE AJOSUUNTA MOTARILLA', 'CHOOSE HIGHWAY DIRECTION')}
              </h1>
              <p className="mt-1 text-xs text-slate-300">
                {tx('Testaa', 'Test top speed in')}{' '}
                <strong>{activeModel.name}</strong> ({specs.hp} {tx('hv', 'hp')}){' '}
                {tx(
                  'huippunopeuksia tai aja PREsson kuriirikeikka perille asti. Voit poistua rampista milloin tahansa ja tankata tarvittaessa lennosta!',
                  'or deliver an PREsso courier job all the way to your destination. Exit at any ramp and refuel on the fly!'
                )}
              </p>

              {activeCourierCity && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-amber-400/70 bg-amber-950/50 p-3 text-xs text-amber-100">
                  <Package className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
                  <div>
                    <div className="font-black text-amber-300">
                      {tx('Aktiivinen kuriirikeikka:', 'Active courier job:')}{' '}
                      {activeCourierCity.name} ({activeCourierCity.distanceKm} km)
                    </div>
                    <div>
                      {tx('Suunta:', 'Direction:')}{' '}
                      <strong>
                        {activeCourierCity.direction === 'north'
                          ? tx('↑ Pohjoiseen', '↑ Northbound')
                          : tx('↓ Etelään', '↓ Southbound')}
                      </strong>{' '}
                      • {tx('Palkkio:', 'Reward:')}{' '}
                      <strong className="text-emerald-400">
                        +{activeCourierCity.rewardEur.toLocaleString(lang === 'en' ? 'en-US' : 'fi-FI')} €
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDirection('north')}
                  className={`comic-btn flex flex-col items-start gap-1 rounded-2xl p-4 text-left transition ${
                    activeCourierCity?.direction === 'north'
                      ? 'bg-amber-400 text-slate-950 ring-2 ring-white'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-comic text-2xl tracking-wide">
                    <ArrowUp className="h-5 w-5" aria-hidden="true" />
                    <span>{tx('POHJOISEEN', 'NORTHBOUND')}</span>
                  </div>
                  <div className="text-[11px] font-black opacity-90">
                    {tx(
                      'Grillikahvila (22 km) → Heinola → Jyväskylä → Oulu → Rovaniemi',
                      'Highway Diner (22 km) → Heinola → Jyväskylä → Oulu → Rovaniemi'
                    )}
                  </div>
                  <div className="mt-1 font-mono text-[11px] font-bold opacity-80">
                    {tx(
                      'Päätepiste: Rovaniemi (730 km) • ☕ Kahvila & Hedelmäpeli',
                      'Destination: Rovaniemi (730 km) • ☕ Diner & Slots'
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDirection('south')}
                  className={`comic-btn flex flex-col items-start gap-1 rounded-2xl p-4 text-left transition ${
                    activeCourierCity?.direction === 'south'
                      ? 'bg-amber-400 text-slate-950 ring-2 ring-white'
                      : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-comic text-2xl tracking-wide">
                    <ArrowDown className="h-5 w-5" aria-hidden="true" />
                    <span>{tx('ETELÄÄN', 'SOUTHBOUND')}</span>
                  </div>
                  <div className="text-[11px] font-black opacity-90">
                    Järvenpää → Kerava → Vantaa → Helsinki
                  </div>
                  <div className="mt-1 font-mono text-[11px] font-bold opacity-80">
                    {tx('Päätepiste: Helsinki (105 km)', 'Destination: Helsinki (105 km)')}
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setLocation('map')}
                className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                {tx('← Palaa Lahden kartalle', '← Back to Map')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const rpmPct = Math.min(100, Math.round((hud.rpm / Math.max(1000, hud.redline)) * 100));
  const shiftLightOn = hud.gear < hud.maxGears && hud.rpm >= hud.optimalShiftRpm * 0.94;
  const fuelPct = Math.round((hud.fuelLeft / Math.max(1, hud.fuelCapacity)) * 100);
  const lowFuel = fuelPct <= 25;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#0b131e] select-none touch-none">
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Top HUD Bar + On-the-Fly Refuel + "Poistu seuraavasta rampista" */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-2.5 safe-top">
        <div className="mx-auto max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-emerald-600 px-2.5 py-1.5 text-xs font-black text-white shadow-[2px_2px_0_#020617]">
              {direction === 'north' ? (
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                E75 {direction === 'north' ? tx('POHJOINEN', 'NORTH') : tx('ETELÄ', 'SOUTH')} •{' '}
                {hud.phase === 'ramp'
                  ? tx('RAMPPI', 'ON-RAMP')
                  : hud.lane === 'left'
                    ? tx('OHITUSKAISTA', 'PASSING LANE')
                    : tx('OIKEA', 'RIGHT LANE')}
              </span>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              {direction === 'north' && (
                <button
                  type="button"
                  onClick={() => setAtGrillikahvila(true)}
                  title={tx(
                    'Pysähdy Nelostien Grillikahvilaan (kahvi, lihapiirakka, lehti, juorut & hedelmäpeli)',
                    'Stop at Highway Diner (coffee, meat pie, magazine, rumors & slot machine)'
                  )}
                  className={`comic-btn flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-black transition ${
                    hud.distanceKm >= 16 && hud.distanceKm <= 27
                      ? 'animate-pulse bg-amber-400 text-slate-950 ring-2 ring-white'
                      : 'bg-amber-500/90 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tx('Grillikahvila', 'Highway Diner')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRefuelOnTheFly}
                title={
                  isEv
                    ? tx(
                        `Pikalataa akku lennosta (${refuelUnitCost} €)`,
                        `Fast-charge battery on the fly (€${refuelUnitCost})`
                      )
                    : tx(
                        `Tankkaa täyteen lennosta (${refuelUnitCost} €)`,
                        `Refuel full tank on the fly (€${refuelUnitCost})`
                      )
                }
                className={`comic-btn flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-black transition ${
                  lowFuel
                    ? 'animate-pulse bg-red-500 text-white hover:bg-red-400'
                    : 'bg-slate-800 text-emerald-300 hover:bg-slate-700'
                }`}
              >
                {isEv ? (
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Fuel className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {fuelPct}% • {isEv ? tx('Lataa', 'Charge') : tx('Tankkaa', 'Refuel')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => finishRun(false)}
                className="comic-btn flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-amber-300"
              >
                <CornerUpRight className="h-4 w-4" aria-hidden="true" />
                <span>{tx('Poistu seuraavasta rampista', 'Take Next Exit')}</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700/80 bg-slate-950/85 p-2.5 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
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
                  <div className="font-mono text-2xl font-black leading-none text-white">
                    {hud.speedKmh}{' '}
                    <span className="text-xs font-semibold text-slate-400">km/h</span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                    {tx('Huippu', 'Top')}: <strong className="text-amber-300">{hud.topSpeedKmh} km/h</strong> •{' '}
                    {tx('Ohitettu', 'Passed')}:{' '}
                    <strong className="text-emerald-400">{hud.overtakenCount}</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <div className="rounded-lg bg-slate-900 px-2 py-1 text-right">
                  <div className="text-slate-400">{tx('AJETTU', 'DIST')}</div>
                  <div className="font-bold text-white">{hud.distanceKm.toFixed(1)} km</div>
                </div>
                {hud.nextCityName && (
                  <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-2 py-1 text-right">
                    <div className="text-[10px] font-bold text-emerald-300">
                      {hud.nextCityName.toUpperCase()}
                    </div>
                    <div className="font-black text-white">
                      {hud.nextCityRemainingKm.toFixed(1)} km
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Active Courier Progress Strip */}
            {activeCourierCity && activeCourierCity.direction === direction && (
              <div className="mt-1.5 flex items-center justify-between rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200">
                <span className="flex items-center gap-1">
                  <Package className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  {tx('Kuriiri', 'Courier')} → {activeCourierCity.name} (
                  {activeCourierCity.rewardEur.toLocaleString(lang === 'en' ? 'en-US' : 'fi-FI')} €)
                </span>
                <span className="font-mono font-black text-emerald-300">
                  {hud.courierDelivered
                    ? tx('✅ TOIMITETTU!', '✅ DELIVERED!')
                    : `${Math.max(0, activeCourierCity.distanceKm - hud.distanceKm).toFixed(1)} ${tx('km jäljellä', 'km left')}`}
                </span>
              </div>
            )}

            {/* RPM Bar */}
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-[width] duration-75 ${
                  rpmPct >= 93 ? 'bg-red-500' : rpmPct >= 75 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${rpmPct}%` }}
              />
            </div>

            {/* Arrival / Refuel / Lane prompt */}
            {hud.bannerText ? (
              <div className="mt-1.5 text-center text-xs font-black text-emerald-300">
                {hud.bannerText}
              </div>
            ) : hud.fuelLeft <= 0.1 ? (
              <div className="mt-1.5 animate-pulse text-center text-xs font-black text-red-400">
                ⚠️{' '}
                {isEv
                  ? tx('AKKU TYHJÄ! Paina ylhäältä Lataa!', 'BATTERY EMPTY! Tap Charge above!')
                  : tx('POLTTOAINE LOPPUI! Paina ylhäältä Tankkaa!', 'OUT OF FUEL! Tap Refuel above!')}
              </div>
            ) : hud.phase === 'ramp' ? (
              <div className="mt-1.5 text-center text-[11px] font-black text-emerald-300">
                {tx(
                  '🛣️ Kiihdytä liittymärampilta moottoritielle!',
                  '🛣️ Accelerate down the on-ramp onto the highway!'
                )}
              </div>
            ) : hud.lane === 'right' ? (
              <div
                className={`mt-1.5 text-center text-[11px] font-black ${
                  hud.blockedAhead ? 'animate-pulse text-red-400' : 'text-amber-300'
                }`}
              >
                {hud.blockedAhead
                  ? tx(
                      '⚠️ Hitaampi auto edessä — vaihda vasemmalle ohituskaistalle!',
                      '⚠️ Slower traffic ahead — move to the left passing lane!'
                    )
                  : tx(
                      '⬅️ Vaihda vasemmalle ohituskaistalle ohittaaksesi ja ajaaksesi huiput!',
                      '⬅️ Move to the left passing lane to overtake and hit top speed!'
                    )}
              </div>
            ) : (
              <div className="mt-1.5 text-center text-[11px] font-black text-sky-300">
                {tx('🚀 Vapaa ohituskaista — anna palaa!', '🚀 Clear passing lane — floor it!')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Cockpit Controls */}
      {!summary && (
        <div className="absolute inset-x-0 bottom-0 z-20 p-3 safe-bottom">
          <div className="mx-auto flex max-w-2xl items-end justify-between gap-2">
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={hud.phase === 'ramp'}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    controlsRef.current.targetLane = 'left';
                  }}
                  className={`flex h-12 items-center justify-center gap-1 rounded-2xl border-2 px-3 text-xs font-black transition touch-none select-none ${
                    hud.phase === 'ramp'
                      ? 'border-slate-800 bg-slate-900/50 text-slate-600'
                      : hud.lane === 'left'
                        ? 'border-sky-300 bg-sky-500 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.6)]'
                        : 'animate-pulse border-amber-400 bg-amber-400/20 text-amber-200'
                  }`}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{tx('OHITUSKAISTA', 'PASSING LANE')}</span>
                </button>
                <button
                  type="button"
                  disabled={hud.phase === 'ramp'}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    controlsRef.current.targetLane = 'right';
                  }}
                  className={`flex h-12 items-center justify-center gap-1 rounded-2xl border-2 px-3 text-xs font-black transition touch-none select-none ${
                    hud.phase === 'ramp'
                      ? 'border-slate-800 bg-slate-900/50 text-slate-600'
                      : hud.lane === 'right'
                        ? 'border-slate-300 bg-slate-200 text-slate-950'
                        : 'border-slate-600 bg-slate-900/85 text-slate-300'
                  }`}
                >
                  <span>{tx('OIKEA', 'RIGHT')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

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
                    className={`flex h-14 w-16 items-center justify-center gap-1 rounded-2xl border-2 text-xs font-black touch-none select-none ${
                      nosPressed
                        ? 'border-sky-300 bg-sky-500 text-slate-950'
                        : 'border-sky-500/70 bg-sky-950/85 text-sky-300'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    NOS
                  </button>
                )}
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    controlsRef.current.shiftDownQueued = true;
                  }}
                  className="flex h-14 w-16 items-center justify-center rounded-2xl border-2 border-slate-600 bg-slate-900/90 text-xs font-black text-slate-200 active:scale-95 touch-none select-none"
                >
                  {tx('VAIHDE -', 'SHIFT -')}
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    controlsRef.current.shiftUpQueued = true;
                  }}
                  className={`flex h-14 flex-1 items-center justify-center rounded-2xl border-2 px-4 text-sm font-black transition active:scale-95 touch-none select-none ${
                    shiftLightOn
                      ? 'border-red-300 bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.8)]'
                      : 'border-amber-500/80 bg-amber-500/20 text-amber-300 backdrop-blur-sm'
                  }`}
                >
                  {tx('VAIHDE +', 'SHIFT +')}
                </button>
              </div>
            </div>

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
              className={`flex h-28 w-28 flex-col items-center justify-center rounded-2xl border-2 font-black tracking-widest transition touch-none select-none sm:h-32 sm:w-36 ${
                throttlePressed
                  ? 'scale-95 border-emerald-300 bg-emerald-500 text-slate-950 shadow-[0_0_28px_rgba(16,185,129,0.75)]'
                  : 'border-emerald-500/80 bg-emerald-950/80 text-emerald-300 backdrop-blur-sm'
              }`}
            >
              <span className="text-lg sm:text-xl">{tx('KAASU', 'GAS')}</span>
              <span className="mt-1 text-[10px] font-semibold opacity-75">
                {tx('PIDÄ POHJASSA', 'HOLD DOWN')}
              </span>
            </button>
          </div>

          <div className="mt-1.5 hidden text-center text-[11px] text-slate-400 sm:block">
            {tx('Näppäimistö:', 'Keyboard:')}{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5">Space / W / ↑</kbd>{' '}
            {tx('Kaasu', 'Throttle')} •{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5">A / ←</kbd>{' '}
            {tx('Ohituskaista', 'Passing Lane')} •{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5">D / →</kbd>{' '}
            {tx('Oikea kaista', 'Right Lane')} •{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5">Shift / E</kbd>{' '}
            {tx('Vaihde +', 'Shift +')} •{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5">Q / S</kbd>{' '}
            {tx('Vaihde -', 'Shift -')} •{' '}
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5">N</kbd> NOS
          </div>
        </div>
      )}

      {/* E75 Exit Ramp / End-of-Road Stats Summary Card */}
      {summary && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={tx('Nelostie E75 ajon statistiikka', 'Highway E75 Run Statistics')}
        >
          <div className="comic-card max-h-[92vh] w-full max-w-md overflow-y-auto bg-[#131a28] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1 rounded-md border border-slate-950 bg-emerald-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950">
                  {summary.reachedEndOfRoad ? (
                    <>
                      <Flag className="h-3 w-3" aria-hidden="true" />
                      {tx('Nelostie ajettu loppuun!', 'Highway E75 Completed!')}
                    </>
                  ) : (
                    `E75 ${summary.direction === 'north' ? tx('Pohjoinen', 'North') : tx('Etelä', 'South')} • ${tx('Rampista ulos', 'Exited Highway')}`
                  )}
                </div>
                <h2 className="mt-1 font-comic text-3xl tracking-wide text-white">
                  {tx('MOTARIAJON STATSIT', 'HIGHWAY RUN STATS')}
                </h2>
                <p className="text-xs font-bold text-slate-400">
                  {activeModel.name} ({specs.hp} {tx('hv', 'hp')})
                </p>
              </div>
              {summary.isNewBest && (
                <span className="inline-flex items-center gap-1 rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-1 text-[11px] font-black text-slate-950">
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('ENNÄTYS!', 'NEW BEST!')}
                </span>
              )}
            </div>

            {summary.isNewBest && (() => {
              const st = useGameStore.getState();
              const latestCar =
                st.cars.find((c) => c.instanceId === activeCar.instanceId) ?? activeCar;
              const lbAlerts = evaluateLeaderboardRecordAlerts({
                leaderboardOptIn: st.leaderboardOptIn,
                car: latestCar,
                playerNickname: st.playerNickname,
                playerAvatar: st.playerAvatar,
                playerAvatarBg: st.playerAvatarBg,
                newTopSpeedKmh: summary.topSpeedKmh,
              });
              if (lbAlerts.length === 0) return null;
              return (
                <div className="mt-3 rounded-xl border-2 border-amber-400 bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-1.5 font-black uppercase tracking-wider text-amber-300">
                    <Trophy className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>{tx('🏆 UUSI LEADERBOARD-ENNÄTYS!', '🏆 NEW LEADERBOARD RECORD!')}</span>
                  </div>
                  <ul className="mt-1 space-y-0.5 font-mono text-[11px] font-bold text-amber-100">
                    {lbAlerts.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              );
            })()}

            {summary.deliveredCourierCity && (
              <div className="mt-3 flex items-center justify-between rounded-xl border-2 border-emerald-400 bg-emerald-950/60 p-3 text-xs">
                <div className="flex items-center gap-2 font-black text-emerald-200">
                  <Package className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                  <span>
                    {tx('Kuriirikeikka:', 'Courier Job:')} {summary.deliveredCourierCity.name}
                  </span>
                </div>
                <span className="font-mono text-base font-black text-amber-300">
                  +{summary.deliveredCourierCity.rewardEur.toLocaleString(lang === 'en' ? 'en-US' : 'fi-FI')} €
                </span>
              </div>
            )}

            {/* Clear, prominent E75 Breakdown Alert Banner + Direct Repair Actions! */}
            {summary.breakdownType && summary.breakdownType !== 'none' && (
              <div className="mt-3 rounded-2xl border-2 border-red-500 bg-red-950/85 p-3.5 text-left">
                <div className="font-comic text-xl tracking-wide text-red-300">
                  💥{' '}
                  {summary.breakdownTitle ||
                    tx('AUTO RIKKOUTUI MOOTTORITIELLÄ!', 'CAR BROKE DOWN ON THE HIGHWAY!')}
                </div>
                <p className="mt-1 text-xs font-bold text-red-100">{summary.breakdownReason}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {summary.breakdownType !== 'tires' ? (
                    <button
                      type="button"
                      onClick={() => {
                        recordE75Run({
                          topSpeedKmh: summary.topSpeedKmh,
                          distanceKm: summary.distanceKm,
                          fuelLeft: summary.fuelLeft,
                          nosRemainingPct: summary.nosRemainingPct,
                          refuelSpent: summary.refuelSpent,
                          deliveredCourierCityId: summary.deliveredCourierCity?.id ?? null,
                          reachedEndOfRoad: false,
                          direction: summary.direction,
                        });
                        openKujalaRepair();
                      }}
                      className="rounded-xl bg-red-500 px-3.5 py-2 text-xs font-black uppercase text-white hover:bg-red-400"
                    >
                      {tx('🔧 Korjaa Kujalassa →', '🔧 Repair at Kujala →')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        recordE75Run({
                          topSpeedKmh: summary.topSpeedKmh,
                          distanceKm: summary.distanceKm,
                          fuelLeft: summary.fuelLeft,
                          nosRemainingPct: summary.nosRemainingPct,
                          refuelSpent: summary.refuelSpent,
                          deliveredCourierCityId: summary.deliveredCourierCity?.id ?? null,
                          reachedEndOfRoad: false,
                          direction: summary.direction,
                        });
                        setLocation('kujala');
                      }}
                      className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black uppercase text-slate-950 hover:bg-amber-300"
                    >
                      {tx('🛞 Osta uudet renkaat Kujalasta →', '🛞 Buy New Tires at Kujala →')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      recordE75Run({
                        topSpeedKmh: summary.topSpeedKmh,
                        distanceKm: summary.distanceKm,
                        fuelLeft: summary.fuelLeft,
                        nosRemainingPct: summary.nosRemainingPct,
                        refuelSpent: summary.refuelSpent,
                        deliveredCourierCityId: summary.deliveredCourierCity?.id ?? null,
                        reachedEndOfRoad: false,
                        direction: summary.direction,
                      });
                      setLocation('sopenkorpi');
                    }}
                    className="rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-black uppercase text-white hover:bg-slate-700"
                  >
                    {tx('🏠 Oma talli', '🏠 My Garage')}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-3 rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-slate-900 to-slate-950 p-4 text-center">
              <div className="text-xs font-black uppercase tracking-widest text-slate-400">
                {tx('Huippunopeus', 'Top Speed')}
              </div>
              <div className="mt-1 font-mono text-5xl font-black text-amber-400">
                {summary.topSpeedKmh}{' '}
                <span className="text-xl font-bold text-amber-200">km/h</span>
              </div>
            </div>

            {/* Distance + Next City Card */}
            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs">
              <div className="flex items-center justify-between font-bold">
                <span className="text-slate-400">{tx('Ajettu matka:', 'Distance Driven:')}</span>
                <span className="font-mono text-white">{summary.distanceKm.toFixed(1)} km</span>
              </div>
              <div className="mt-1 flex items-center justify-between font-bold">
                <span className="flex items-center gap-1 text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  {tx('Seuraava kaupunki:', 'Next City:')}
                </span>
                <span className="font-mono text-emerald-300">
                  {summary.reachedEndOfRoad
                    ? summary.direction === 'north'
                      ? tx('🏁 Rovaniemi saavutettu!', '🏁 Reached Rovaniemi!')
                      : tx('🏁 Helsinki saavutettu!', '🏁 Reached Helsinki!')
                    : summary.nextCityName
                      ? `${summary.nextCityName} (${summary.nextCityRemainingKm.toFixed(1)} km)`
                      : '—'}
                </span>
              </div>
              {summary.passedCities.length > 0 && (
                <div className="mt-1.5 text-[11px] text-slate-300">
                  <span className="font-bold text-slate-400">
                    {tx('Ohitetut kaupungit:', 'Cities Passed:')}
                  </span>{' '}
                  {summary.passedCities.join(' → ')}
                </div>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="comic-panel p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-400">0–100 km/h</div>
                <div className="font-mono text-lg font-black text-sky-300">
                  {summary.time0to100 !== null ? `${summary.time0to100} s` : '—'}
                </div>
              </div>
              <div className="comic-panel p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-400">100–200 km/h</div>
                <div className="font-mono text-lg font-black text-amber-300">
                  {summary.time100to200 !== null ? `${summary.time100to200} s` : '—'}
                </div>
              </div>
              <div className="comic-panel p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-400">0–200 km/h</div>
                <div className="font-mono text-lg font-black text-white">
                  {summary.time0to200 !== null ? `${summary.time0to200} s` : '—'}
                </div>
              </div>
              <div className="comic-panel p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  {summary.time0to300 !== null ? '0–300 km/h' : tx('Ohitetut autot', 'Cars Passed')}
                </div>
                <div className="font-mono text-lg font-black text-emerald-400">
                  {summary.time0to300 !== null
                    ? `${summary.time0to300} s`
                    : lang === 'en'
                      ? `${summary.overtakenCount}`
                      : `${summary.overtakenCount} kpl`}
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 font-mono text-xs text-slate-300">
              <span>
                {tx('Ohitettu:', 'Passed:')} {summary.overtakenCount}
              </span>
              <span>
                {tx('Kulutus:', 'Used:')} {summary.fuelUsed.toFixed(1)} {isEv ? 'kWh' : 'L'}
              </span>
              {summary.refuelSpent > 0 && (
                <span className="text-amber-300">
                  {tx('Tankkaukset:', 'Refuels:')} -{summary.refuelSpent} €
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSummary(null);
                  setDirection(null);
                  setRunKey((k) => k + 1);
                }}
                className="comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-black text-white hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{tx('Uusi veto', 'New Run')}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  recordE75Run({
                    topSpeedKmh: summary.topSpeedKmh,
                    distanceKm: summary.distanceKm,
                    fuelLeft: summary.fuelLeft,
                    nosRemainingPct: summary.nosRemainingPct,
                    refuelSpent: summary.refuelSpent,
                    deliveredCourierCityId: summary.deliveredCourierCity?.id ?? null,
                    reachedEndOfRoad: summary.reachedEndOfRoad,
                    direction: summary.direction,
                  })
                }
                className="comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
              >
                <span>{tx('Palaa kartalle →', 'Back to Map →')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Nelostien Grillikahvila Rest Stop Overlay (mid-drive pause) */}
      {atGrillikahvila && !summary && (
        <GrillikahvilaModal
          roadKm={hud.distanceKm}
          onClose={() => setAtGrillikahvila(false)}
        />
      )}
    </div>
  );
}
