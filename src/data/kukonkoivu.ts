import { ALL_200_CARS } from './carsCatalog';
import { PAINT_COLORS, getCarModel } from './cars';
import {
  FEMALE_FIRST_NAMES,
  MALE_FIRST_NAMES,
  NICKNAMES,
  SURNAMES,
} from './rivalGenerator';
import {
  CarModel,
  ComputedCarSpecs,
  EngineType,
  OwnedCar,
} from '../types';

export interface KukonkoivuSeriesDef {
  id: string;
  tier: 1 | 2 | 3 | 4;
  name: string;
  subtitle: string;
  rulesText: string;
  maxHp: number;
  baseEtAtCap: number;
  baseTrapAtCap: number;
  prizeCash: number;
  secretCarModelId: string;
  trophyName: string;
  accentColor: string;
  /** Filter for eligible AI pool cars */
  aiCarFilter: (c: (typeof ALL_200_CARS)[number]) => boolean;
}

export const KUKONKOIVU_SERIES: KukonkoivuSeriesDef[] = [
  // TIER 1
  {
    id: 'kk_kasari',
    tier: 1,
    name: 'Kasarilämäri',
    subtitle: '80-luvun ja vanhempien teräksinen teollisuussuora',
    rulesText: 'Vuosimalli ≤ 1989 • Max 400 hv • Ei dragstereita',
    maxHp: 400,
    baseEtAtCap: 11.4,
    baseTrapAtCap: 194,
    prizeCash: 3500,
    secretCarModelId: 'kk_kasari_starlet_grb',
    trophyName: 'Kasarilämäri-pokaali',
    accentColor: '#f59e0b',
    aiCarFilter: (c) => !c.rewardOnly && c.year <= 1989 && c.bodyStyle !== 'topfuel' && c.bodyStyle !== 'promod',
  },
  {
    id: 'kk_fwd',
    tier: 1,
    name: 'Etuveto-Fury',
    subtitle: 'Vain etuvetoiset — kuka saa pidon asfalttiin?',
    rulesText: 'Vain FWD (etuveto) • Max 420 hv',
    maxHp: 420,
    baseEtAtCap: 11.35,
    baseTrapAtCap: 198,
    prizeCash: 4000,
    secretCarModelId: 'kk_fwd_civic_spoon',
    trophyName: 'Etuveto-Fury-pokaali',
    accentColor: '#38bdf8',
    aiCarFilter: (c) => !c.rewardOnly && c.drivetrain === 'FWD',
  },
  // TIER 2
  {
    id: 'kk_autobahn',
    tier: 2,
    name: "Autobahn 90's",
    subtitle: 'Saksalaiset 90-luvun tykit Kukonkoivun suoralla',
    rulesText: 'Saksa • Vuosimalli 1990–1999 • Max 550 hv',
    maxHp: 550,
    baseEtAtCap: 10.45,
    baseTrapAtCap: 218,
    prizeCash: 7000,
    secretCarModelId: 'kk_autobahn_m5_touring',
    trophyName: "Autobahn 90's -pokaali",
    accentColor: '#a855f7',
    aiCarFilter: (c) => !c.rewardOnly && c.country === 'Saksa' && c.year >= 1990 && c.year <= 1999,
  },
  {
    id: 'kk_jdm',
    tier: 2,
    name: 'JDM Midnight',
    subtitle: 'Japanilaiset 90-luvun turbotähdet yövalaistuksessa',
    rulesText: 'Japani • Vuosimalli 1990–1999 • Max 600 hv',
    maxHp: 600,
    baseEtAtCap: 10.15,
    baseTrapAtCap: 226,
    prizeCash: 8000,
    secretCarModelId: 'kk_jdm_midnight_r32',
    trophyName: 'JDM Midnight -pokaali',
    accentColor: '#ec4899',
    aiCarFilter: (c) => !c.rewardOnly && c.country === 'Japani' && c.year >= 1990 && c.year <= 1999,
  },
  // TIER 3
  {
    id: 'kk_awd',
    tier: 3,
    name: 'Neliveto-Ralli',
    subtitle: 'Nelivetoisten brutaali lähtökiihdytys',
    rulesText: 'Vain AWD (neliveto) • Max 700 hv',
    maxHp: 700,
    baseEtAtCap: 9.55,
    baseTrapAtCap: 238,
    prizeCash: 12000,
    secretCarModelId: 'kk_awd_lancia_s4',
    trophyName: 'Neliveto-Ralli-pokaali',
    accentColor: '#10b981',
    aiCarFilter: (c) => !c.rewardOnly && c.drivetrain === 'AWD' && c.engineType !== 'electric',
  },
  {
    id: 'kk_usa',
    tier: 3,
    name: 'Amerikan Rauta',
    subtitle: 'Jenkkimuskelit ja isot V8-myllyt vastakkain',
    rulesText: 'USA • Max 750 hv • Ei dragstereita',
    maxHp: 750,
    baseEtAtCap: 9.4,
    baseTrapAtCap: 244,
    prizeCash: 14000,
    secretCarModelId: 'kk_usa_hemi_cuda_ss',
    trophyName: 'Amerikan Rauta -pokaali',
    accentColor: '#ef4444',
    aiCarFilter: (c) =>
      !c.rewardOnly && c.country === 'USA' && c.bodyStyle !== 'topfuel' && c.bodyStyle !== 'promod',
  },
  // TIER 4
  {
    id: 'kk_ev',
    tier: 4,
    name: 'Kukonkoivun Korkeajännite',
    subtitle: 'Äänettömät sähkötykit — välitön vääntö ratkaisee',
    rulesText: 'Vain sähköautot (EV) • Max 850 hv',
    maxHp: 850,
    baseEtAtCap: 9.05,
    baseTrapAtCap: 252,
    prizeCash: 20000,
    secretCarModelId: 'kk_ev_rimac_nevera',
    trophyName: 'Korkeajännite-pokaali',
    accentColor: '#06b6d4',
    aiCarFilter: (c) => !c.rewardOnly && c.engineType === 'electric',
  },
  {
    id: 'kk_outlaw',
    tier: 4,
    name: 'Teollisuusalueen Lainsuojaton',
    subtitle: 'Kukonkoivun kuningassarja — katuautojen armoton huippu',
    rulesText: 'Katuautot (ei Top Fuel / Pro Mod) • Max 1 100 hv',
    maxHp: 1100,
    baseEtAtCap: 8.35,
    baseTrapAtCap: 278,
    prizeCash: 30000,
    secretCarModelId: 'kk_outlaw_nova_tt',
    trophyName: 'Lainsuojaton-kuningaspokaali',
    accentColor: '#facc15',
    aiCarFilter: (c) =>
      !c.rewardOnly && c.tier >= 3 && c.bodyStyle !== 'topfuel' && c.bodyStyle !== 'promod',
  },
];

export function isKukonkoivuTierUnlocked(tier: 1 | 2 | 3 | 4, completedIds: string[]): boolean {
  if (tier === 1) return true;
  const prevTierSeries = KUKONKOIVU_SERIES.filter((s) => s.tier === tier - 1);
  return prevTierSeries.every((s) => completedIds.includes(s.id));
}

export function checkKukonkoivuEligibility(
  series: KukonkoivuSeriesDef,
  car: OwnedCar,
  specs: ComputedCarSpecs
): { eligible: boolean; reason?: string } {
  const model = getCarModel(car.modelId);
  const isDragster = model.bodyStyle === 'topfuel' || model.bodyStyle === 'promod';
  const isEv = specs.effectiveEngineType === 'electric';

  if (specs.hp > series.maxHp) {
    return {
      eligible: false,
      reason: `Autossasi on liikaa tehoa (${specs.hp} hv > max ${series.maxHp} hv). Laske ahtopainetta / tehoa varikkosäädöistä!`,
    };
  }

  switch (series.id) {
    case 'kk_kasari':
      if (isDragster || model.year > 1989) {
        return { eligible: false, reason: 'Vaatii vuosimallin ≤ 1989 katuauton!' };
      }
      break;
    case 'kk_fwd':
      if (model.drivetrain !== 'FWD') {
        return { eligible: false, reason: 'Vaatii etuvetoisen (FWD) auton!' };
      }
      break;
    case 'kk_autobahn':
      if (model.country !== 'Saksa' || model.year < 1990 || model.year > 1999) {
        return { eligible: false, reason: 'Vaatii saksalaisen 1990–1999 auton!' };
      }
      break;
    case 'kk_jdm':
      if (model.country !== 'Japani' || model.year < 1990 || model.year > 1999) {
        return { eligible: false, reason: 'Vaatii japanilaisen 1990–1999 auton!' };
      }
      break;
    case 'kk_awd':
      if (model.drivetrain !== 'AWD') {
        return { eligible: false, reason: 'Vaatii nelivetoisen (AWD) auton!' };
      }
      break;
    case 'kk_usa':
      if (model.country !== 'USA' || isDragster) {
        return { eligible: false, reason: 'Vaatii yhdysvaltalaisen (USA) katuauton!' };
      }
      break;
    case 'kk_ev':
      if (!isEv) {
        return { eligible: false, reason: 'Vaatii täyssähköauton (EV)!' };
      }
      break;
    case 'kk_outlaw':
      if (isDragster) {
        return { eligible: false, reason: 'Dragsterit (Top Fuel / Pro Mod) eivät ole sallittuja!' };
      }
      break;
  }

  return { eligible: true };
}

export interface KukonkoivuDriver {
  id: string;
  name: string;
  isPlayer: boolean;
  carModelId: string;
  carName: string;
  color: string;
  bodyStyle: CarModel['bodyStyle'];
  engineType: EngineType;
  hp: number;
  targetEt: number;
  targetTrapKmh: number;
  reactionRange: [number, number];
  tuningSummary: string[];
}

export interface KukonkoivuMatch {
  matchId: string;
  driverA: KukonkoivuDriver;
  driverB: KukonkoivuDriver;
  winnerId?: string;
}

export interface KukonkoivuBracketState {
  seriesId: string;
  currentRound: number; // 0=R32, 1=R16, 2=QF, 3=SF, 4=FINAL
  rounds: KukonkoivuMatch[][];
  eliminated: boolean;
  wonTournament: boolean;
}

export const KUKONKOIVU_ROUND_NAMES = [
  '1. kierros (32 kuskia)',
  'Neljännesvälierät (16 kuskia)',
  'Puolivälierät (8 kuskia)',
  'Välierät (4 kuskia)',
  'FINAALI (2 kuskia)',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildRoundDriver(
  series: KukonkoivuSeriesDef,
  seedPowerRatio: number,
  index: number,
  usedNames: Set<string>
): KukonkoivuDriver {
  const pool = ALL_200_CARS.filter(series.aiCarFilter);
  const car = pick(pool.length > 0 ? pool : ALL_200_CARS.filter((c) => !c.rewardOnly));
  const isFemale = Math.random() < 0.2;
  let fullName = '';
  for (let i = 0; i < 8; i++) {
    const f = isFemale ? pick(FEMALE_FIRST_NAMES) : pick(MALE_FIRST_NAMES);
    const l = pick(SURNAMES);
    fullName = Math.random() < 0.45 ? `${f} "${pick(NICKNAMES)}" ${l}` : `${f} ${l}`;
    if (!usedNames.has(fullName)) break;
  }
  usedNames.add(fullName);

  const hp = Math.round(series.maxHp * seedPowerRatio);
  // Higher powerRatio -> closer to series.baseEtAtCap
  const etPenalty = (1 - seedPowerRatio) * 3.8;
  const targetEt = Number((series.baseEtAtCap + etPenalty).toFixed(2));
  const targetTrapKmh = Math.round(series.baseTrapAtCap * (0.88 + seedPowerRatio * 0.12));

  const isEv = car.engineType === 'electric';
  const tuningSummary = isEv
    ? [
        seedPowerRatio > 0.92 ? 'SiC Kilpainvertteri' : 'Perfformanssi-invertteri',
        'Race BMS -ohjelmointi',
        seedPowerRatio > 0.9 ? 'Drag-sliksit' : 'Semisliksit',
        'Kevyt sisusta',
      ]
    : [
        seedPowerRatio > 0.92 ? 'Iso kisaturbo & E85' : 'Katuturbo & välijäähdytin',
        'Kujalan koneistettu kansi',
        seedPowerRatio > 0.9 ? 'Sekventiaalilaatikko & Spool' : 'Vahvistettu laatikko & LSD',
        seedPowerRatio > 0.92 ? 'Drag-sliksit' : 'Semisliksit',
      ];

  return {
    id: `kk_ai_${series.id}_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    name: fullName,
    isPlayer: false,
    carModelId: car.id,
    carName: car.name,
    color: pick(PAINT_COLORS).hex,
    bodyStyle: car.bodyStyle,
    engineType: car.engineType,
    hp,
    targetEt,
    targetTrapKmh,
    reactionRange: [
      Math.max(0.04, 0.2 - (seedPowerRatio - 0.8) * 0.65),
      Math.max(0.09, 0.36 - (seedPowerRatio - 0.8) * 0.95),
    ],
    tuningSummary,
  };
}

/**
 * Generates a full 32-driver single-elimination bracket for a Kukonkoivu series.
 * Scaling difficulty:
 *  - Player's R1 opponent: 80–84%
 *  - Player's R2 side: 85–89%
 *  - QF side: 90–93%
 *  - SF side: 94–97%
 *  - Finalist from opposite half: 97–100%!
 */
export function generateKukonkoivuBracket(
  series: KukonkoivuSeriesDef,
  playerName: string,
  car: OwnedCar,
  specs: ComputedCarSpecs
): KukonkoivuBracketState {
  const model = getCarModel(car.modelId);
  const usedNames = new Set<string>([playerName]);

  const playerDriver: KukonkoivuDriver = {
    id: 'player',
    name: playerName,
    isPlayer: true,
    carModelId: car.modelId,
    carName: model.name,
    color: car.color,
    bodyStyle: model.bodyStyle,
    engineType: specs.effectiveEngineType,
    hp: specs.hp,
    targetEt: specs.estimatedEt,
    targetTrapKmh: 200,
    reactionRange: [0.1, 0.2],
    tuningSummary: ['Pelaajan oma kilpuri'],
  };

  // Create 31 AI drivers seeded by bracket position so each subsequent round gets harder!
  const drivers: KukonkoivuDriver[] = [playerDriver];
  for (let i = 1; i < 32; i++) {
    let ratio: number;
    if (i === 1) {
      // Round 1 direct opponent: 80–84%
      ratio = 0.8 + Math.random() * 0.04;
    } else if (i < 4) {
      // Round 2 pool: 85–89%
      ratio = 0.85 + Math.random() * 0.04;
    } else if (i < 8) {
      // Quarterfinal pool: 90–93%
      ratio = 0.9 + Math.random() * 0.03;
    } else if (i < 16) {
      // Semifinal pool: 94–97%
      ratio = 0.94 + Math.random() * 0.03;
    } else {
      // Opposite half of bracket (Finalist pool): 95–100%
      ratio = 0.95 + Math.random() * 0.05;
    }
    drivers.push(buildRoundDriver(series, ratio, i, usedNames));
  }

  const round0: KukonkoivuMatch[] = [];
  for (let m = 0; m < 16; m++) {
    round0.push({
      matchId: `r0_m${m}`,
      driverA: drivers[m * 2],
      driverB: drivers[m * 2 + 1],
    });
  }

  return {
    seriesId: series.id,
    currentRound: 0,
    rounds: [round0],
    eliminated: false,
    wonTournament: false,
  };
}

/**
 * Advances all AI-vs-AI matches in the current round after the player finishes their match,
 * and constructs the next round's match pairings.
 */
export function resolveKukonkoivuRound(
  bracket: KukonkoivuBracketState,
  playerWon: boolean
): KukonkoivuBracketState {
  const rIdx = bracket.currentRound;
  const currentMatches = bracket.rounds[rIdx].map((m) => {
    if (m.driverA.isPlayer || m.driverB.isPlayer) {
      return {
        ...m,
        winnerId: playerWon ? 'player' : m.driverA.isPlayer ? m.driverB.id : m.driverA.id,
      };
    }
    // Simulate AI vs AI based on targetEt + small randomness
    const aTime = m.driverA.targetEt + (Math.random() * 0.25 - 0.125);
    const bTime = m.driverB.targetEt + (Math.random() * 0.25 - 0.125);
    return {
      ...m,
      winnerId: aTime <= bTime ? m.driverA.id : m.driverB.id,
    };
  });

  const nextRounds = [...bracket.rounds];
  nextRounds[rIdx] = currentMatches;

  if (!playerWon) {
    return {
      ...bracket,
      rounds: nextRounds,
      eliminated: true,
    };
  }

  // If this was the Final (round 4), tournament won!
  if (rIdx >= 4 || currentMatches.length === 1) {
    return {
      ...bracket,
      rounds: nextRounds,
      wonTournament: true,
    };
  }

  // Build next round from winners
  const winners: KukonkoivuDriver[] = currentMatches.map((m) =>
    m.winnerId === m.driverA.id ? m.driverA : m.driverB
  );
  const nextRoundMatches: KukonkoivuMatch[] = [];
  for (let i = 0; i < winners.length; i += 2) {
    nextRoundMatches.push({
      matchId: `r${rIdx + 1}_m${i / 2}`,
      driverA: winners[i],
      driverB: winners[i + 1],
    });
  }
  nextRounds.push(nextRoundMatches);

  return {
    ...bracket,
    currentRound: rIdx + 1,
    rounds: nextRounds,
  };
}
