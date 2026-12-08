import { getCarModel } from './cars';
import { WEATHER_DATA } from './world';
import { computeCarSpecs } from '../engine/carSpecs';
import {
  AvatarArchetype,
  CarParts,
  CustomWheelStyleId,
  FuelGrade,
  HeadlightTypeId,
  LiveryWrapId,
  MachiningId,
  OwnedCar,
  WindowTintId,
} from '../types';

export type LeaderboardCategory =
  | 'quarter_mile'
  | 'top_speed'
  | 'most_wins'
  | 'longest_distance'
  | 'highest_hp';

export interface PublicLeaderboardEntry {
  id: string;
  isPlayer?: boolean;
  isSeed?: boolean;
  driverNickname: string; // Public nickname ONLY — never full playerName!
  avatar: AvatarArchetype;
  avatarBg: string;
  updatedAt: string;
  car: OwnedCar;
  carName: string;
  bestEt: number | null;
  topSpeedKmh: number;
  totalDistanceKm?: number;
  peakHp?: number;
  wins: number;
  losses: number;
}

const TOKEN_STORAGE_KEY = 'varttimaili_lb_client_token_v1';

/** Cryptographically random per-browser ownership token (hashed with SHA-256 on the server). */
export function getOrCreateLeaderboardClientToken(): string {
  try {
    const existing = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (existing && existing.length >= 32) return existing;
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    const token = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    return token;
  } catch {
    return `fallback_${Date.now()}_${Math.random().toString(36).slice(2, 14)}`;
  }
}

function makeSeedCar(opts: {
  id: string;
  modelId: string;
  color: string;
  parts: CarParts;
  machining?: MachiningId[];
  swappedEngineId?: string;
  fuelGrade?: FuelGrade;
  windowTint?: WindowTintId;
  headlightType?: HeadlightTypeId;
  liveryWrap?: LiveryWrapId;
  customWheelStyle?: CustomWheelStyleId;
  customWheelColor?: string;
  bestEt: number;
  bestTrapKmh: number;
  bestTopSpeedKmh: number;
  wins: number;
  losses: number;
}): OwnedCar {
  return {
    instanceId: opts.id,
    modelId: opts.modelId,
    color: opts.color,
    parts: opts.parts,
    machining: opts.machining ?? [],
    swappedEngineId: opts.swappedEngineId,
    tuning: {
      boostBar: opts.parts.induction === 'na' ? 0 : 1.5,
      finalDrive: 3.7,
      tirePressurePsi: 16,
      launchRpm: 4200,
    },
    condition: { engine: 96, gearbox: 96, tires: 95 },
    fuel: 45,
    fuelGrade: opts.fuelGrade ?? 'E85',
    nosBottles: opts.parts.nos === 'none' ? 0 : 100,
    bestEt: opts.bestEt,
    bestTrapKmh: opts.bestTrapKmh,
    bestTopSpeedKmh: opts.bestTopSpeedKmh,
    racesRun: opts.wins + opts.losses,
    wins: opts.wins,
    losses: opts.losses,
    windowTint: opts.windowTint ?? 'none',
    headlightType: opts.headlightType ?? 'halogen',
    liveryWrap: opts.liveryWrap ?? 'none',
    customWheelStyle: opts.customWheelStyle ?? 'stock',
    customWheelColor: opts.customWheelColor,
    rustLevel: 0,
  };
}

/**
 * Seeded Finnish community builds so the Top 10 board is immediately competitive,
 * colorful, and clickable across all 3 categories. Real player records from
 * data/leaderboard.json merge live right alongside and overtake these!
 */
export const SEEDED_LEADERBOARD_ENTRIES: PublicLeaderboardEntry[] = [
  {
    id: 'seed_1',
    isSeed: true,
    driverNickname: 'Nitro-Noora',
    avatar: 'naiskuski_kypara',
    avatarBg: '#ec4899',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_1',
      modelId: 'honda_nsx_na1',
      color: '#7c3aed',
      parts: {
        induction: 'precision_88',
        exhaust: 'pipe_titanium',
        gearbox: 'sequential_6',
        tires: 'pro_slick_big',
        weight: 'carbon_body',
        nos: 'dual_stage_250',
      },
      machining: ['port_head', 'bore_block', 'ecu_standalone', 'billet_crank'],
      windowTint: 'limo',
      headlightType: 'led',
      liveryWrap: 'carbon_hood',
      customWheelStyle: 'bbs',
      customWheelColor: '#f59e0b',
      bestEt: 7.42,
      bestTrapKmh: 312,
      bestTopSpeedKmh: 356,
      wins: 42,
      losses: 6,
    }),
    carName: getCarModel('honda_nsx_na1').name,
    bestEt: 7.42,
    topSpeedKmh: 356,
    wins: 42,
    losses: 6,
  },
  {
    id: 'seed_2',
    isSeed: true,
    driverNickname: 'Turbo-Teppo',
    avatar: 'turbo_nortti',
    avatarBg: '#38bdf8',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_2',
      modelId: 'toyota_starlet_kp61',
      color: '#dc2626',
      parts: {
        induction: 'turbo_race',
        exhaust: 'pipe_hood_exit',
        gearbox: 'race_dogbox',
        tires: 'dragslick',
        weight: 'tube_front',
        nos: 'pro_120',
      },
      machining: ['bore_block', 'cam_grind', 'ecu_standalone'],
      swappedEngineId: 'swap_2jz_gte',
      windowTint: 'dark',
      headlightType: 'xenon',
      liveryWrap: 'racing_stripes',
      customWheelStyle: 'slick',
      bestEt: 8.18,
      bestTrapKmh: 284,
      bestTopSpeedKmh: 331,
      wins: 34,
      losses: 9,
    }),
    carName: getCarModel('toyota_starlet_kp61').name,
    bestEt: 8.18,
    topSpeedKmh: 331,
    wins: 34,
    losses: 9,
  },
  {
    id: 'seed_3',
    isSeed: true,
    driverNickname: 'Vartti-Vesa',
    avatar: 'liekki_kypara',
    avatarBg: '#f97316',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_3',
      modelId: 'honda_s2000',
      color: '#f59e0b',
      parts: {
        induction: 'twin_scroll_gtx',
        exhaust: 'pipe_40',
        gearbox: 'sequential_6',
        tires: 'drag_radial',
        weight: 'fiberglass',
        nos: 'wet_50',
      },
      machining: ['port_head', 'light_flywheel', 'ecu_standalone'],
      windowTint: 'dark',
      headlightType: 'led',
      liveryWrap: 'two_tone_black',
      customWheelStyle: 'bbs',
      customWheelColor: '#e2e8f0',
      bestEt: 8.95,
      bestTrapKmh: 262,
      bestTopSpeedKmh: 308,
      wins: 29,
      losses: 8,
    }),
    carName: getCarModel('honda_s2000').name,
    bestEt: 8.95,
    topSpeedKmh: 308,
    wins: 29,
    losses: 8,
  },
  {
    id: 'seed_4',
    isSeed: true,
    driverNickname: 'Ahto-Arska',
    avatar: 'hitsari_parta',
    avatarBg: '#10b981',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_4',
      modelId: 'corolla_dx',
      color: '#1e293b',
      parts: {
        induction: 'holset_hx40',
        exhaust: 'pipe_side_exit',
        gearbox: 'zf_gs6',
        tires: 'hoosier_qtp',
        weight: 'stripped',
        nos: 'none',
      },
      machining: ['bore_block', 'ecu_standalone'],
      swappedEngineId: 'swap_ls3_v8',
      windowTint: 'limo',
      headlightType: 'kusivalot',
      liveryWrap: 'side_flames',
      customWheelStyle: 'muscle',
      bestEt: 9.48,
      bestTrapKmh: 244,
      bestTopSpeedKmh: 289,
      wins: 24,
      losses: 7,
    }),
    carName: getCarModel('corolla_dx').name,
    bestEt: 9.48,
    topSpeedKmh: 289,
    wins: 24,
    losses: 7,
  },
  {
    id: 'seed_5',
    isSeed: true,
    driverNickname: 'Sliksi-Sami',
    avatar: 'lippalakki_takapiiska',
    avatarBg: '#f59e0b',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_5',
      modelId: 'mazda_323_gtx',
      color: '#e2e8f0',
      parts: {
        induction: 'turbo_street',
        exhaust: 'pipe_30',
        gearbox: 'reinforced',
        tires: 'mh_racemaster',
        weight: 'lexan_windows',
        nos: 'wet_50',
      },
      machining: ['port_head', 'cam_grind'],
      windowTint: 'light',
      headlightType: 'kusivalot',
      liveryWrap: 'rally_stripe',
      customWheelStyle: 'fuchs',
      bestEt: 10.34,
      bestTrapKmh: 221,
      bestTopSpeedKmh: 266,
      wins: 19,
      losses: 6,
    }),
    carName: getCarModel('mazda_323_gtx').name,
    bestEt: 10.34,
    topSpeedKmh: 266,
    wins: 19,
    losses: 6,
  },
  {
    id: 'seed_6',
    isSeed: true,
    driverNickname: 'Mynä-Make',
    avatar: 'koneistamo_pipo',
    avatarBg: '#6366f1',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_6',
      modelId: 'toyota_hiace_sleeper',
      color: '#0d9488',
      parts: {
        induction: 'holset_hx40',
        exhaust: 'pipe_35_diesel',
        gearbox: 'zf_gs6',
        tires: 'drag_radial',
        weight: 'stripped',
        nos: 'none',
      },
      fuelGrade: 'DIESEL',
      windowTint: 'dark',
      headlightType: 'kusivalot',
      liveryWrap: 'none',
      customWheelStyle: 'steel',
      bestEt: 11.12,
      bestTrapKmh: 204,
      bestTopSpeedKmh: 248,
      wins: 16,
      losses: 5,
    }),
    carName: getCarModel('toyota_hiace_sleeper').name,
    bestEt: 11.12,
    topSpeedKmh: 248,
    wins: 16,
    losses: 5,
  },
  {
    id: 'seed_7',
    isSeed: true,
    driverNickname: 'Wankel-Ville',
    avatar: 'irokeesi_huivi',
    avatarBg: '#a855f7',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_7',
      modelId: 'toyota_ae86',
      color: '#e2e8f0',
      parts: {
        induction: 'itb_throttle',
        exhaust: 'pipe_30',
        gearbox: 'sport_clutch',
        tires: 'semislick',
        weight: 'bucket_seats',
        nos: 'dry_35',
      },
      machining: ['port_head', 'light_flywheel'],
      windowTint: 'light',
      headlightType: 'halogen',
      liveryWrap: 'two_tone_black',
      customWheelStyle: 'bbs',
      customWheelColor: '#1e293b',
      bestEt: 11.86,
      bestTrapKmh: 192,
      bestTopSpeedKmh: 234,
      wins: 13,
      losses: 4,
    }),
    carName: getCarModel('toyota_ae86').name,
    bestEt: 11.86,
    topSpeedKmh: 234,
    wins: 13,
    losses: 4,
  },
  {
    id: 'seed_8',
    isSeed: true,
    driverNickname: 'Burnout-Bea',
    avatar: 'naiskuski_aurinkolasit',
    avatarBg: '#ef4444',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_8',
      modelId: 'honda_integra_dc2',
      color: '#2563eb',
      parts: {
        induction: 'cold_air_intake',
        exhaust: 'pipe_25',
        gearbox: 'sport_clutch',
        tires: 'semislick',
        weight: 'bucket_seats',
        nos: 'none',
      },
      machining: ['cam_grind'],
      windowTint: 'dark',
      headlightType: 'xenon',
      liveryWrap: 'carbon_hood',
      customWheelStyle: 'alloy',
      bestEt: 12.64,
      bestTrapKmh: 181,
      bestTopSpeedKmh: 224,
      wins: 10,
      losses: 4,
    }),
    carName: getCarModel('honda_integra_dc2').name,
    bestEt: 12.64,
    topSpeedKmh: 224,
    wins: 10,
    losses: 4,
  },
  {
    id: 'seed_9',
    isSeed: true,
    driverNickname: 'Pelti-Pena',
    avatar: 'amis_viikset',
    avatarBg: '#d97706',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_9',
      modelId: 'honda_civic_eg6',
      color: '#15803d',
      parts: {
        induction: 'cold_air_intake',
        exhaust: 'pipe_25',
        gearbox: 'stock',
        tires: 'sport_radial',
        weight: 'bucket_seats',
        nos: 'none',
      },
      windowTint: 'light',
      headlightType: 'halogen',
      liveryWrap: 'none',
      customWheelStyle: 'alloy',
      bestEt: 13.45,
      bestTrapKmh: 168,
      bestTopSpeedKmh: 212,
      wins: 7,
      losses: 3,
    }),
    carName: getCarModel('honda_civic_eg6').name,
    bestEt: 13.45,
    topSpeedKmh: 212,
    wins: 7,
    losses: 3,
  },
  {
    id: 'seed_10',
    isSeed: true,
    driverNickname: 'Kaasari-Kalle',
    avatar: 'kalastajahattu',
    avatarBg: '#0d9488',
    updatedAt: '2026-06-01T12:00:00Z',
    car: makeSeedCar({
      id: 'seed_car_10',
      modelId: 'datsun_100a',
      color: '#ea580c',
      parts: {
        induction: 'cold_air_intake',
        exhaust: 'pipe_25',
        gearbox: 'stock',
        tires: 'sport_radial',
        weight: 'stripped',
        nos: 'none',
      },
      windowTint: 'none',
      headlightType: 'kusivalot',
      liveryWrap: 'racing_stripes',
      customWheelStyle: 'fuchs',
      bestEt: 14.32,
      bestTrapKmh: 156,
      bestTopSpeedKmh: 196,
      wins: 5,
      losses: 3,
    }),
    carName: getCarModel('datsun_100a').name,
    bestEt: 14.32,
    topSpeedKmh: 196,
    wins: 5,
    losses: 3,
  },
];

function rawServerEntryToPublic(raw: {
  id: string;
  driverNickname: string;
  avatar: string;
  avatarBg: string;
  updatedAt: string;
  car: OwnedCar;
}): PublicLeaderboardEntry {
  const model = getCarModel(raw.car.modelId);
  const topSpeed = Math.max(raw.car.bestTrapKmh ?? 0, raw.car.bestTopSpeedKmh ?? 0);
  const fullCar: OwnedCar = {
    ...raw.car,
    tuning: raw.car.tuning ?? {
      boostBar: raw.car.parts.induction === 'na' ? 0 : 1.2,
      finalDrive: 3.7,
      tirePressurePsi: 16,
      launchRpm: 3800,
    },
    condition: raw.car.condition ?? { engine: 95, gearbox: 95, tires: 95 },
    fuel: raw.car.fuel ?? 40,
    nosBottles: raw.car.nosBottles ?? (raw.car.parts.nos === 'none' ? 0 : 100),
  };
  return {
    id: raw.id,
    driverNickname: raw.driverNickname,
    avatar: (raw.avatar as AvatarArchetype) || 'lippalakki_takapiiska',
    avatarBg: raw.avatarBg || '#f59e0b',
    updatedAt: raw.updatedAt,
    car: fullCar,
    carName: model.name,
    bestEt: fullCar.bestEt,
    topSpeedKmh: topSpeed,
    totalDistanceKm: Number((fullCar.totalDistanceKm ?? fullCar.racesRun * 0.402).toFixed(2)),
    peakHp: computeCarSpecs(fullCar, WEATHER_DATA.sunny).hp,
    wins: fullCar.wins ?? 0,
    losses: fullCar.losses ?? 0,
  };
}

/** Build a sanitized public-only payload for a player's car (NEVER includes playerName!). */
export function buildPlayerLeaderboardEntry(
  car: OwnedCar,
  driverNickname: string,
  avatar: AvatarArchetype,
  avatarBg: string
): PublicLeaderboardEntry {
  const model = getCarModel(car.modelId);
  const topSpeed = Math.max(car.bestTrapKmh ?? 0, car.bestTopSpeedKmh ?? 0);
  const peakHp = computeCarSpecs(car, WEATHER_DATA.sunny).hp;
  return {
    id: `local_player_${car.instanceId}`,
    isPlayer: true,
    driverNickname: driverNickname.trim() || 'Kuski',
    avatar,
    avatarBg,
    updatedAt: new Date().toISOString(),
    car,
    carName: model.name,
    bestEt: car.bestEt,
    topSpeedKmh: topSpeed,
    totalDistanceKm: Number((car.totalDistanceKm ?? car.racesRun * 0.402).toFixed(2)),
    peakHp,
    wins: car.wins ?? 0,
    losses: car.losses ?? 0,
  };
}

/** Fetch shared leaderboard entries from the secure server API (/api/leaderboard) with status. */
export async function fetchSharedLeaderboardWithStatus(): Promise<{
  entries: PublicLeaderboardEntry[];
  online: boolean;
}> {
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return { entries: [], online: false };
    const data = (await res.json()) as {
      entries?: Array<{
        id: string;
        driverNickname: string;
        avatar: string;
        avatarBg: string;
        updatedAt: string;
        car: OwnedCar;
      }>;
    };
    if (!Array.isArray(data.entries)) return { entries: [], online: false };
    return { entries: data.entries.map(rawServerEntryToPublic), online: true };
  } catch {
    return { entries: [], online: false };
  }
}

/** Fetch shared leaderboard entries from the secure server file API (/api/leaderboard). */
export async function fetchSharedLeaderboard(): Promise<PublicLeaderboardEntry[]> {
  const res = await fetchSharedLeaderboardWithStatus();
  return res.entries;
}

/** Securely submit a single opted-in car to the shared leaderboard file via POST /api/leaderboard. */
export async function submitCarToSharedLeaderboard(
  car: OwnedCar,
  driverNickname: string,
  avatar: AvatarArchetype,
  avatarBg: string
): Promise<boolean> {
  const hasStats =
    car.bestEt !== null ||
    (car.bestTopSpeedKmh ?? 0) > 0 ||
    (car.bestTrapKmh ?? 0) > 0 ||
    (car.wins ?? 0) > 0;
  if (!hasStats) return false;

  const clientToken = getOrCreateLeaderboardClientToken();
  // Whitelisted public-only car snapshot — strictly NO playerName or private state!
  const payload = {
    clientToken,
    driverNickname: driverNickname.trim(),
    avatar,
    avatarBg,
    car: {
      instanceId: car.instanceId,
      modelId: car.modelId,
      color: car.color,
      parts: car.parts,
      machining: car.machining,
      swappedEngineId: car.swappedEngineId,
      fuelGrade: car.fuelGrade,
      windowTint: car.windowTint ?? 'none',
      headlightType: car.headlightType ?? 'halogen',
      liveryWrap: car.liveryWrap ?? 'none',
      customWheelStyle: car.customWheelStyle ?? 'stock',
      customWheelColor: car.customWheelColor,
      rustLevel: car.rustLevel ?? 0,
      bestEt: car.bestEt,
      bestTrapKmh: car.bestTrapKmh,
      bestTopSpeedKmh: car.bestTopSpeedKmh ?? null,
      totalDistanceKm: Number((car.totalDistanceKm ?? car.racesRun * 0.402).toFixed(2)),
      wins: car.wins ?? 0,
      losses: car.losses ?? 0,
      racesRun: car.racesRun,
    },
  };

  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Remove all of this player's entries from the shared leaderboard file on opt-out. */
export async function removeMyEntriesFromSharedLeaderboard(): Promise<boolean> {
  const clientToken = getOrCreateLeaderboardClientToken();
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientToken }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Combine shared file entries + seeded entries + current player's opted-in cars into Top 10. */
export function buildLeaderboardTop10(
  category: LeaderboardCategory,
  opts: {
    sharedEntries: PublicLeaderboardEntry[];
    playerCars: OwnedCar[];
    playerNickname: string;
    playerAvatar: AvatarArchetype;
    playerAvatarBg: string;
    leaderboardOptIn: boolean;
  }
): Array<PublicLeaderboardEntry & { rank: number }> {
  const myInstanceIds = new Set(opts.playerCars.map((c) => c.instanceId));

  // Filter out our own stale copies from sharedEntries so live local cars always reflect instant updates
  const othersFromServer = opts.sharedEntries.filter(
    (e) =>
      !(
        opts.leaderboardOptIn &&
        myInstanceIds.has(e.car.instanceId) &&
        e.driverNickname === opts.playerNickname.trim()
      )
  );

  const playerEntries: PublicLeaderboardEntry[] = opts.leaderboardOptIn
    ? opts.playerCars
        .filter(
          (c) =>
            c.bestEt !== null ||
            (c.bestTopSpeedKmh ?? 0) > 0 ||
            (c.bestTrapKmh ?? 0) > 0 ||
            (c.totalDistanceKm ?? 0) > 0 ||
            (c.wins ?? 0) > 0 ||
            category === 'highest_hp'
        )
        .map((c) =>
          buildPlayerLeaderboardEntry(
            c,
            opts.playerNickname,
            opts.playerAvatar,
            opts.playerAvatarBg
          )
        )
    : [];

  const combined = [...othersFromServer, ...playerEntries].map((e) => ({
    ...e,
    totalDistanceKm: e.totalDistanceKm ?? Number((e.car.totalDistanceKm ?? e.car.racesRun * 0.402).toFixed(2)),
    peakHp: e.peakHp ?? computeCarSpecs(e.car, WEATHER_DATA.sunny).hp,
  }));

  const eligible = combined.filter((e) => {
    if (category === 'quarter_mile') return e.bestEt !== null && e.bestEt > 0;
    if (category === 'top_speed') return e.topSpeedKmh > 0;
    if (category === 'longest_distance') return (e.totalDistanceKm ?? 0) > 0;
    if (category === 'highest_hp') return (e.peakHp ?? 0) > 0;
    return e.wins > 0;
  });

  eligible.sort((a, b) => {
    if (category === 'quarter_mile') {
      return (a.bestEt ?? 999) - (b.bestEt ?? 999);
    }
    if (category === 'top_speed') {
      return b.topSpeedKmh - a.topSpeedKmh;
    }
    if (category === 'longest_distance') {
      return (b.totalDistanceKm ?? 0) - (a.totalDistanceKm ?? 0);
    }
    if (category === 'highest_hp') {
      return (b.peakHp ?? 0) - (a.peakHp ?? 0);
    }
    return b.wins - a.wins || (a.bestEt ?? 999) - (b.bestEt ?? 999);
  });

  return eligible.slice(0, 10).map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

/**
 * Checks whether the player's active car just achieved a new Top 10 Leaderboard record
 * after a drag race or E75 top-speed pull!
 */
export function evaluateLeaderboardRecordAlerts(opts: {
  leaderboardOptIn: boolean;
  car: OwnedCar | null;
  playerNickname: string;
  playerAvatar: AvatarArchetype;
  playerAvatarBg: string;
  newEt?: number | null;
  newTopSpeedKmh?: number | null;
  wonRace?: boolean;
}): string[] {
  if (!opts.leaderboardOptIn || !opts.car) return [];
  const alerts: string[] = [];

  // Check Quarter Mile Top 10
  if (opts.newEt && opts.newEt > 0 && opts.car.bestEt !== null && opts.newEt <= opts.car.bestEt) {
    const top10Et = buildLeaderboardTop10('quarter_mile', {
      sharedEntries: [],
      playerCars: [opts.car],
      playerNickname: opts.playerNickname,
      playerAvatar: opts.playerAvatar,
      playerAvatarBg: opts.playerAvatarBg,
      leaderboardOptIn: true,
    });
    const hit = top10Et.find((e) => e.isPlayer && e.car.instanceId === opts.car?.instanceId);
    if (hit) {
      alerts.push(`⏱️ #${hit.rank} Nopein varttimaili (${opts.newEt.toFixed(3)} s)`);
    }
  }

  // Check Top Speed Top 10
  if (opts.newTopSpeedKmh && opts.newTopSpeedKmh > 0) {
    const carTop = Math.max(opts.car.bestTrapKmh ?? 0, opts.car.bestTopSpeedKmh ?? 0);
    if (opts.newTopSpeedKmh >= carTop) {
      const top10Speed = buildLeaderboardTop10('top_speed', {
        sharedEntries: [],
        playerCars: [opts.car],
        playerNickname: opts.playerNickname,
        playerAvatar: opts.playerAvatar,
        playerAvatarBg: opts.playerAvatarBg,
        leaderboardOptIn: true,
      });
      const hit = top10Speed.find((e) => e.isPlayer && e.car.instanceId === opts.car?.instanceId);
      if (hit) {
        alerts.push(`🚀 #${hit.rank} Huippunopeus (${Math.round(opts.newTopSpeedKmh)} km/h)`);
      }
    }
  }

  // Check Most Wins Top 10
  if (opts.wonRace && (opts.car.wins ?? 0) > 0) {
    const top10Wins = buildLeaderboardTop10('most_wins', {
      sharedEntries: [],
      playerCars: [opts.car],
      playerNickname: opts.playerNickname,
      playerAvatar: opts.playerAvatar,
      playerAvatarBg: opts.playerAvatarBg,
      leaderboardOptIn: true,
    });
    const hit = top10Wins.find((e) => e.isPlayer && e.car.instanceId === opts.car?.instanceId);
    if (hit) {
      alerts.push(`🏆 #${hit.rank} Eniten voittoja (${opts.car.wins} voittoa)`);
    }
  }

  return alerts;
}
