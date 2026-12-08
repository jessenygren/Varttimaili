import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import { getAchievementById } from '../data/achievements';
import { CAR_MODELS, getCarModel } from '../data/cars';
import { getEngineSwap, getEngineSwapCompatibility } from '../data/engines';
import { getEventForDay, TIME_OF_DAY_ORDER } from '../data/calendar';
import { E75Direction, getCityById } from '../data/e75Route';
import {
  KUKONKOIVU_SERIES,
  KukonkoivuBracketState,
  checkKukonkoivuEligibility,
  generateKukonkoivuBracket,
  isKukonkoivuTierUnlocked,
  resolveKukonkoivuRound,
} from '../data/kukonkoivu';
import {
  CERAMIC_TREATMENT,
  DIFF_PARTS,
  ENGINE_SUB_MOD_CATALOG,
  EV_MOD_CATALOG,
  OIL_GRADES,
  WEIGHT_SUB_MOD_CATALOG,
  createDefaultEngineSubMods,
  createDefaultEvMods,
  createDefaultFluids,
  createDefaultWeightSubMods,
} from '../data/modularParts';
import { computeCarSpecs, createOwnedCarFromModel } from '../engine/carSpecs';
import { checkDivisionEligibility } from '../engine/carRating';
import { WEATHER_DATA } from '../data/world';
import { DIVISIONS } from '../data/divisions';
import { generateRivalsForDivision, generateSingleRival } from '../data/rivalGenerator';
import {
  EXHAUST_PARTS,
  FUEL_GRADES,
  GEARBOX_PARTS,
  getPartCompatibility,
  INDUCTION_PARTS,
  MACHINING_OPTIONS,
  NOS_PARTS,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../data/parts';
import {
  generateMarketplaceListings,
  generateRotiListings,
  generateVerkkoautoListings,
} from '../data/internet';
import { GARAGE_TIERS, getGarageTier, KILPIAINEN_RUMORS, rollWeather, SPONSORS } from '../data/world';
import { audioEngine } from '../engine/audioEngine';
import { triggerUiFx } from '../engine/uiFx';
import { sanitizeParodyText } from '../utils/parodySanitizer';
import {
  ActiveSponsor,
  AiRival,
  AvatarArchetype,
  CarParts,
  CarTuning,
  DiffId,
  EngineSubMods,
  EvMods,
  FuelGrade,
  GarageTierId,
  LocationId,
  MachiningId,
  OilGradeId,
  OwnedCar,
  PendingDelivery,
  PlayerSaleListing,
  RaceSetupPayload,
  RaceTelemetryResult,
  SideBetChallenge,
  TimeOfDay,
  UsedCarListing,
  UsedPartListing,
  WeatherType,
  WeightSubMods,
} from '../types';

export const SEASON_LENGTH_DAYS = 21;

export type RepairableComponent =
  | 'engine'
  | 'gearbox'
  | 'diff'
  | 'tires'
  | 'evBattery'
  | 'evInverter'
  | 'evMotor';

export function getGarageTierRank(tier: GarageTierId): 1 | 2 | 3 {
  if (tier === 'jokimaa') return 3;
  if (tier === 'saksala' || tier === 'salpakangas') return 2;
  return 1;
}

export function getTotalGarageCapacity(tier: GarageTierId, bonusSlots = 0): number {
  return getGarageTier(tier).capacity + Math.max(0, bonusSlots);
}

export function getComponentRepairQuote(
  car: OwnedCar,
  component: RepairableComponent,
  isDiy = false
): { cost: number; days: number } {
  // Renkaita EI voi korjata missään — aina ostettava uudet!
  if (component === 'tires') return { cost: 0, days: 0 };

  const rawVal =
    component === 'engine'
      ? car.condition.engine
      : component === 'gearbox'
        ? car.condition.gearbox
        : component === 'diff'
          ? (car.condition.diff ?? 100)
          : component === 'evBattery'
            ? (car.condition.evBattery ?? 100)
            : component === 'evInverter'
              ? (car.condition.evInverter ?? 100)
              : (car.condition.evMotor ?? 100);

  const cond = Math.round(rawVal);
  const missing = Math.max(0, 100 - cond);
  if (missing <= 0) return { cost: 0, days: 0 };

  const model = getCarModel(car.modelId);
  const tierMult = 0.85 + model.tier * 0.65;

  let cost: number;
  let rawDays: number;
  if (component === 'engine' || component === 'evBattery') {
    cost = Math.max(180, Math.round(missing * 18 * tierMult + (missing >= 75 ? 550 * tierMult : 0)));
    rawDays = missing >= 85 ? 14 : missing >= 65 ? 9 : missing >= 40 ? 5 : missing >= 20 ? 2 : 1;
  } else if (component === 'gearbox' || component === 'evInverter' || component === 'evMotor') {
    cost = Math.max(150, Math.round(missing * 14 * tierMult + (missing >= 75 ? 350 * tierMult : 0)));
    rawDays = missing >= 85 ? 10 : missing >= 60 ? 6 : missing >= 35 ? 3 : 1;
  } else {
    // diff
    cost = Math.max(130, Math.round(missing * 11 * tierMult + (missing >= 75 ? 240 * tierMult : 0)));
    rawDays = missing >= 85 ? 8 : missing >= 60 ? 4 : missing >= 35 ? 2 : 1;
  }

  // v0.6 Beta: Kujalan korjaamoajat lyhennetty -50 %!
  const kujalaDays = Math.max(1, Math.round(rawDays * 0.5));
  if (isDiy) {
    // Omassa tallissa: -50 % hinta, +50 % korjausaika
    return {
      cost: Math.max(60, Math.round(cost * 0.5)),
      days: Math.max(1, Math.round(kujalaDays * 1.5)),
    };
  }
  return { cost, days: kujalaDays };
}

export function getCarBrokenReason(
  car: OwnedCar | null | undefined,
  currentDay?: number
): string | null {
  if (!car) return null;
  if (car.repairReadyDay && currentDay !== undefined && currentDay < car.repairReadyDay) {
    const left = car.repairReadyDay - currentDay;
    const where = car.repairSource === 'diy' ? 'omassa tallissa korjauksessa' : 'Kujalan korjaamolla';
    return `Auto on ${where}! Valmis ${left} pv kuluttua (Päivä ${car.repairReadyDay}).`;
  }
  const isEv = getCarModel(car.modelId).engineType === 'electric';
  if (isEv) {
    if ((car.condition.evBattery ?? 100) < 15) {
      return 'Korkeajänniteakku on vaurioitunut! Korjaa akusto Kujalassa tai tallissa ennen ajoa.';
    }
    if ((car.condition.evInverter ?? 100) < 15) {
      return 'Invertteri on kärähtänyt! Korjaa invertteri ennen ajoa.';
    }
    if ((car.condition.evMotor ?? 100) < 15) {
      return 'Sähkömoottori on palanut! Korjaa moottori ennen ajoa.';
    }
  } else {
    if (car.condition.engine < 15) {
      return 'Konerikko! Moottori on rikki — korjaa se Kujalassa tai omassa tallissa ennen ajoa.';
    }
    if (car.condition.gearbox < 15) {
      return 'Vaihdelaatikko on rikki! Korjaa laatikko Kujalassa tai omassa tallissa ennen ajoa.';
    }
  }
  if ((car.condition.diff ?? 100) < 15) {
    return 'Perä on rikki! Korjaa tasauspyörästö Kujalassa tai omassa tallissa ennen ajoa.';
  }
  if (car.condition.tires < 15) {
    return 'Renkaat ovat loppu / puhki! Renkaita ei voi korjata — osta ja asenna uudet renkaat!';
  }
  return null;
}

export interface OwnedPartItem {
  id: string;
  category: keyof CarParts;
  partId: string;
  boughtFrom?: string;
  /** Per-part condition 0..100% (anti-exploit: removing & reinstalling never repairs!) */
  conditionPct?: number;
}

export interface OwnedSubModItem {
  id: string;
  kind: 'engine' | 'ev' | 'weight';
  slot: string;
  modId: string;
  boughtFrom?: string;
}

export interface WorkbenchJob {
  id: string;
  ownedPartId: string;
  partName: string;
  category: keyof CarParts;
  partId: string;
  readyOnDay: number;
  costPaid: number;
}

export interface SmsAlert {
  sender: string;
  text: string;
  day: number;
}

export interface MorningPopupData {
  day: number;
  weather: WeatherType;
  summaryLines: string[];
}

export interface SeasonSummaryModal {
  seasonNumber: number;
  divisionName: string;
  finalRank: number;
  outcome: 'promoted' | 'stayed' | 'relegated' | 'champion';
  bonusMoney: number;
  newDivisionName: string;
  endedByDeadline?: boolean;
  missedRaces?: number;
}

interface GameState {
  // Core career state
  money: number;
  day: number;
  timeOfDay: TimeOfDay;
  mustSleep: boolean;
  season: number;
  seasonEndDay: number;
  divisionIndex: number; // 0..5
  raceInSeason: number; // 0..(racesPerSeason-1)
  playerPoints: number;
  playerSeasonWins: number;
  totalCareerWins: number;
  trophies: number;
  unlockedCalendarWeeks: number[]; // 1..24
  unlockedAchievements: string[];
  recentPaintColors: string[];
  magazinesRead: number;
  fiilis: number; // 0..100
  saunaBuffActive: boolean;
  drivingBanAlcohol: boolean; // "Ajo-esto (Otit olutta)"
  weather: WeatherType;
  lastMagazineWeek: number; // 0 = never read, 1 = week 1 (days 1-7), 2 = week 2 (days 8-14)...
  magazineCoupon: 'none' | 'kujala_25' | 'free_fuel';
  lastMagazineRewardText: string | null;

  // Player character profile
  playerName: string;
  playerNickname: string; // Mandatory nickname used publicly on Leaderboards (never full name!)
  leaderboardOptIn: boolean;
  playerAvatar: AvatarArchetype;
  playerAvatarBg: string;
  hasCreatedCharacter: boolean;
  titleScreenVisible: boolean;
  profileOpen: boolean;
  leaderboardOpen: boolean;

  // Navigation & UI
  currentLocation: LocationId;
  garageTab: 'parts' | 'specs' | 'tuning' | 'dyno' | 'real_estate';
  kujalaTab: 'parts' | 'machining' | 'swap' | 'repair';
  grillikahvilaStartTab: 'cafe' | 'ruplapotti' | 'sokeripokeri' | 'newspaper';
  liipolaFocusTodo: boolean;
  calendarOpen: boolean;
  guideOpen: boolean;
  hasSeenGuide: boolean;
  lastCruisingDay: number;
  lastCoffeeDay: number;
  lastCourierWeek: number;
  streetRaceDay: number; // equals day when tonight has an illegal street race (1/7 morning roll)
  streetRacesLeftToday: number; // 0..3 races allowed on a street race night
  pendingSmsAlert: SmsAlert | null;
  morningPopup: MorningPopupData | null;
  activeRace: RaceSetupPayload | null;
  lastRaceResult: RaceTelemetryResult | null;
  seasonSummary: SeasonSummaryModal | null;
  muted: boolean;
  language: 'fi' | 'en';
  sfxVolume: number; // 0..100
  screenShakeEnabled: boolean;
  settingsOpen: boolean;
  lastRumor: string | null;
  activeSideBet: SideBetChallenge | null;
  activeCourierCityId: string | null;
  toastMessage: string | null;

  // v0.6 Beta: Kukonkoivu, Prestige, WheelSpin, Bonus Slots & Workbench
  kukonkoivuUnlocked: boolean;
  kukonkoivuUnlockModalOpen: boolean;
  kukonkoivuCompletedSeries: string[];
  activeKukonkoivuBracket: KukonkoivuBracketState | null;
  prestigeLevel: number;
  hasBeatenGame: boolean;
  unseenNewPartsCount: number;
  ownedSubMods: OwnedSubModItem[];
  bonusGarageSlots: number;
  pendingWheelSpins: number;
  workbenchJobs: WorkbenchJob[];

  // Cars, Parts Inventory, Garage Tier & Sponsors
  cars: OwnedCar[];
  ownedParts: OwnedPartItem[];
  activeCarId: string | null;
  garageTier: GarageTierId;
  activeSponsor: ActiveSponsor | null;
  rivals: AiRival[];

  // Online Marketplaces, Deliveries & Player Sales (Netti)
  marketplaceListings: UsedPartListing[];
  rotiListings: UsedPartListing[];
  verkkoautoListings: UsedCarListing[];
  pendingDeliveries: PendingDelivery[];
  playerListings: PlayerSaleListing[];

  // Actions
  setPlayerProfile: (
    name: string,
    nickname: string,
    avatar: AvatarArchetype,
    avatarBg: string,
    leaderboardOptIn: boolean
  ) => void;
  setLeaderboardOptIn: (optIn: boolean, nickname?: string) => void;
  setLeaderboardOpen: (open: boolean) => void;
  dismissTitleScreen: () => void;
  setProfileOpen: (open: boolean) => void;
  setLocation: (loc: LocationId) => void;
  setGarageTab: (tab: 'parts' | 'specs' | 'tuning' | 'dyno' | 'real_estate') => void;
  setKujalaTab: (tab: 'parts' | 'machining' | 'swap' | 'repair') => void;
  openKujalaRepair: () => void;
  openGrillikahvilaActivity: (tab: 'cafe' | 'ruplapotti' | 'sokeripokeri' | 'newspaper') => void;
  clearGrillikahvilaStartTab: () => void;
  openTodoList: () => void;
  clearLiipolaFocusTodo: () => void;
  passTimePeriod: () => void;
  dismissKukonkoivuUnlockModal: () => void;
  setCalendarOpen: (open: boolean) => void;
  setGuideOpen: (open: boolean) => void;
  syncAchievements: () => void;
  toggleMute: () => void;
  setLanguage: (lang: 'fi' | 'en') => void;
  setSfxVolume: (vol: number) => void;
  setScreenShakeEnabled: (enabled: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;

  // Dealership & Garage
  buyCar: (modelId: string, color?: string) => boolean;
  sellCar: (instanceId: string) => boolean;
  selectCar: (instanceId: string) => void;
  paintCar: (instanceId: string, color: string) => boolean;
  applyCarCosmetic: (
    instanceId: string,
    patch: {
      windowTint?: OwnedCar['windowTint'];
      headlightType?: OwnedCar['headlightType'];
      liveryWrap?: OwnedCar['liveryWrap'];
      customWheelStyle?: OwnedCar['customWheelStyle'];
      customWheelColor?: OwnedCar['customWheelColor'];
    },
    cost: number,
    label: string
  ) => boolean;
  updateTuning: (instanceId: string, tuning: Partial<CarTuning>) => void;
  upgradeGarage: (tierId: GarageTierId) => boolean;

  // Parts, Machining & Repair (Kujala & Garage Workbench)
  buyPart: <K extends keyof CarParts>(category: K, partId: CarParts[K]) => boolean;
  installOwnedPart: <K extends keyof CarParts>(
    instanceId: string,
    category: K,
    partId: CarParts[K]
  ) => boolean;
  buyMachining: (machiningId: MachiningId) => boolean;
  buyEngineSwap: (engineId: string, diy?: boolean) => boolean;
  unlockAchievements: (ids: string[]) => void;
  repairComponent: (component: RepairableComponent, diy?: boolean) => boolean;

  // v0.6 Beta: Modular Tuning, Fluids, Ceramics, DIY Maintenance & Workbench
  buyModularPart: (kind: 'engine' | 'ev' | 'weight', slot: string, modId: string) => boolean;
  equipModularPart: (kind: 'engine' | 'ev' | 'weight', slot: string, modId: string) => boolean;
  buyEngineSubMod: (slot: keyof EngineSubMods, modId: string) => boolean;
  toggleWeightSubMod: (modId: keyof WeightSubMods) => boolean;
  buyEvMod: (slot: keyof EvMods, modId: string) => boolean;
  weldKemppiDiff: () => boolean;
  changeOil: (target: 'engine' | 'gearbox' | 'diff', grade: OilGradeId) => boolean;
  applyCeramicTreatment: (target: 'engine' | 'gearbox' | 'diff') => boolean;
  doPreventiveMaintenance: () => boolean;
  startWorkbenchRepair: (ownedPartId: string) => boolean;

  // v0.6 Beta: Kukonkoivu 32-driver bracket, Prestige NG+ & WheelSpin
  startKukonkoivuTournament: (seriesId: string) => boolean;
  startKukonkoivuMatch: () => boolean;
  abandonKukonkoivuTournament: () => void;
  startNewGamePlusPrestige: () => boolean;
  claimWheelSpinReward: (
    tier: 'part' | 'cash_mid' | 'basic_car' | 'jackpot' | 'ultra_rare'
  ) => string;

  // Möysän Esso
  refuelCar: (grade: FuelGrade, liters: number) => boolean;
  refillNos: () => boolean;
  signSponsor: (contractId: string) => boolean;
  doSideShiftWork: () => void; // Soft-lock protection +250 € & +1 day

  // Kilpiäisten terassi & Liipolan Kämppä
  useSauna: () => void;
  grillWithCrew: () => void;
  grabColdBeer: () => void;
  sleepNextDay: () => void;
  eatAtHome: (meal: 'coffee' | 'pizza' | 'steak') => void;
  readCarMagazine: () => void;

  // Racing at Vesivehmaa & Map Events
  startSeasonRace: () => boolean;
  startTestRun: () => boolean;
  startSideBetRace: () => boolean;
  startStreetRace: (stake: number) => boolean;
  claimHarborCruising: () => boolean;
  dismissSmsAlert: () => void;
  dismissMorningPopup: () => void;
  completeRace: (result: RaceTelemetryResult) => void;
  acceptCourierJob: (cityId: string) => void;
  cancelCourierJob: () => void;
  recordE75Run: (payload: {
    topSpeedKmh: number;
    distanceKm?: number;
    fuelLeft: number;
    nosRemainingPct: number;
    refuelSpent: number;
    deliveredCourierCityId: string | null;
    reachedEndOfRoad?: boolean;
    direction?: E75Direction;
  }) => void;
  dismissRaceResult: () => void;
  dismissSeasonSummary: () => void;

  // Netti: Naamakirja Marketplace, roti.fi, Foreign Webshops, Verkko Auto
  buyUsedListing: (source: 'naamakirja' | 'roti', listingId: string) => boolean;
  orderForeignPart: (
    shopName: string,
    itemName: string,
    partCategory: keyof CarParts,
    partId: string,
    price: number,
    shippingDays: number
  ) => boolean;
  orderForeignCar: (
    shopName: string,
    modelId: string,
    nativeTitle: string,
    shippingDays: number
  ) => boolean;
  buyVerkkoautoCar: (listingId: string) => boolean;
  sellPartDirect: (instanceId: string, partCategory: keyof CarParts) => boolean;
  listCarForSale: (
    instanceId: string,
    platform: 'verkkoauto' | 'naamakirja' | 'roti',
    askingPrice: number
  ) => boolean;
  listPartForSale: (
    instanceId: string,
    partCategory: keyof CarParts,
    platform: 'naamakirja' | 'roti',
    askingPrice: number
  ) => boolean;
  cancelPlayerListing: (listingId: string) => void;

  // Career reset
  resetCareer: () => void;
}

function getPartPriceAndName(category: keyof CarParts, partId: string): { price: number; name: string } {
  if (category === 'diff') {
    const d = DIFF_PARTS.find((p) => p.id === partId);
    return { price: d?.price ?? 0, name: d?.name ?? partId };
  }
  const catalogMap = {
    induction: INDUCTION_PARTS,
    exhaust: EXHAUST_PARTS,
    gearbox: GEARBOX_PARTS,
    tires: TIRE_PARTS,
    weight: WEIGHT_PARTS,
    nos: NOS_PARTS,
  };
  const found = catalogMap[category].find((p) => p.id === partId);
  return { price: found?.price ?? 0, name: found?.name ?? partId };
}

function getStockPartId(category: keyof CarParts): string {
  if (category === 'induction') return 'na';
  if (category === 'exhaust') return 'pipe_20';
  if (category === 'gearbox') return 'stock';
  if (category === 'tires') return 'street';
  if (category === 'weight') return 'stock';
  if (category === 'diff') return 'open';
  return 'none';
}

function processWorkbenchJobs(
  jobs: WorkbenchJob[],
  ownedParts: OwnedPartItem[],
  newDay: number
): { remainingJobs: WorkbenchJob[]; ownedParts: OwnedPartItem[]; finishedNames: string[] } {
  if (!jobs || jobs.length === 0) return { remainingJobs: [], ownedParts, finishedNames: [] };
  const remainingJobs: WorkbenchJob[] = [];
  const nextParts = [...ownedParts];
  const finishedNames: string[] = [];

  for (const job of jobs) {
    if (job.readyOnDay <= newDay) {
      finishedNames.push(job.partName);
      nextParts.push({
        id: job.ownedPartId,
        category: job.category,
        partId: job.partId,
        boughtFrom: 'Kunnostettu työpöydällä',
        conditionPct: 100,
      });
    } else {
      remainingJobs.push(job);
    }
  }
  return { remainingJobs, ownedParts: nextParts, finishedNames };
}

export function estimateCarMarketValue(car: OwnedCar): number {
  const model = getCarModel(car.modelId);
  let partsVal = 0;
  (Object.keys(car.parts) as Array<keyof CarParts>).forEach((cat) => {
    partsVal += getPartPriceAndName(cat, String(car.parts[cat] ?? '')).price * 0.55;
  });
  const condFactor =
    0.72 + ((car.condition.engine + car.condition.gearbox + car.condition.tires) / 300) * 0.28;
  return Math.round((model.price * 0.85 + partsVal) * condFactor);
}

function processPlayerSales(
  listings: PlayerSaleListing[]
): { remaining: PlayerSaleListing[]; earned: number; soldTitles: string[] } {
  if (listings.length === 0) return { remaining: [], earned: 0, soldTitles: [] };
  const remaining: PlayerSaleListing[] = [];
  let earned = 0;
  const soldTitles: string[] = [];

  const unrealComments = [
    'Pena kysyi: "Lähdetkö puoleen hintaan tänään käteisellä?"',
    'Ei yhtään yhteydenottoa — hintapyynti on aivan liian kova!',
    'Joku tarjosi vaihdossa rikkinäistä ruohonleikkuria ja 50 €...',
    'Ostaja nauroi hinnalle ja lähti Launeen Autokauppaan.',
  ];
  const waitingComments = [
    '3 katsojaa tallensi ilmoituksen suosikkeihin.',
    'Kysely: "Onko vielä vapaana?" (ei vastannut enää).',
    'Tosiostaja harkitsee — ehkä huomenna tärppää!',
  ];

  for (const item of listings) {
    const ratio = item.askingPrice / Math.max(50, item.marketValue);
    let chance = 0;
    if (ratio <= 0.85) chance = 0.9;
    else if (ratio <= 1.05) chance = 0.55;
    else if (ratio <= 1.25) chance = 0.22;
    else if (ratio <= 1.45) chance = 0.06;
    else chance = 0; // Unrealistic price NEVER sells!

    if (Math.random() < chance) {
      earned += item.askingPrice;
      soldTitles.push(`${item.title} (+${item.askingPrice.toLocaleString('fi-FI')} €)`);
    } else {
      const comment =
        ratio > 1.35
          ? unrealComments[Math.floor(Math.random() * unrealComments.length)]
          : waitingComments[Math.floor(Math.random() * waitingComments.length)];
      remaining.push({
        ...item,
        daysListed: item.daysListed + 1,
        lastBuyerComment: comment,
      });
    }
  }
  return { remaining, earned, soldTitles };
}

function applyArrivedDeliveries(
  cars: OwnedCar[],
  deliveries: PendingDelivery[],
  newDay: number,
  ownedParts: OwnedPartItem[] = []
): {
  cars: OwnedCar[];
  ownedParts: OwnedPartItem[];
  remaining: PendingDelivery[];
  arrivedNames: string[];
} {
  const arrived = deliveries.filter((d) => d.arrivesOnDay <= newDay);
  const remaining = deliveries.filter((d) => d.arrivesOnDay > newDay);
  if (arrived.length === 0) {
    return { cars, ownedParts, remaining, arrivedNames: [] };
  }
  const nextCars = [...cars];
  const nextOwnedParts = [...ownedParts];
  const arrivedNames: string[] = [];

  for (const pkg of arrived) {
    arrivedNames.push(pkg.itemName);
    if (pkg.kind === 'car' && pkg.carModelId) {
      const imported = createOwnedCarFromModel(pkg.carModelId, pkg.carColor);
      nextCars.push(imported);
    } else if (pkg.kind === 'part' && pkg.partCategory && pkg.partId) {
      nextOwnedParts.push({
        id: `part_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category: pkg.partCategory,
        partId: pkg.partId,
        boughtFrom: pkg.shopName,
      });
    }
  }
  return { cars: nextCars, ownedParts: nextOwnedParts, remaining, arrivedNames };
}

function initRivalsForDivision(divIndex: number): AiRival[] {
  return generateRivalsForDivision(divIndex);
}

function generateSideBet(divisionIndex: number): SideBetChallenge {
  const div = DIVISIONS[Math.max(0, Math.min(DIVISIONS.length - 1, divisionIndex))];
  const baseRival = generateSingleRival(divisionIndex, 2, 5, true, new Set());
  const stake = Math.round((div.winPrize * (0.65 + Math.random() * 0.5)) / 50) * 50;
  const taunts = [
    '"Väitätkö että toi vehje kulkee? Nähdään Vesivehmaan suoralla!"',
    '"Makkara maistuu paremmalta voittajan rahoilla — uskaltaako lähteä viivalle?"',
    '"Kuulin että Sopenkorvessa on ruuvattu. Katsotaan kestääkö laatikko!"',
  ];
  return {
    id: `bet_${Date.now()}`,
    rivalName: baseRival.name,
    avatar: baseRival.avatar,
    avatarBg: baseRival.avatarBg,
    carName: baseRival.carName,
    carModelId: baseRival.carModelId,
    color: baseRival.color,
    bodyStyle: baseRival.bodyStyle,
    engineType: baseRival.engineType,
    stake,
    targetEt: Number((baseRival.targetEt + (Math.random() * 0.4 - 0.15)).toFixed(2)),
    targetTrapKmh: baseRival.targetTrapKmh,
    taunt: taunts[Math.floor(Math.random() * taunts.length)],
  };
}

function rollMorningStreetRace(nextDay: number): {
  streetRaceDay: number;
  streetRacesLeftToday: number;
  pendingSmsAlert: SmsAlert | null;
} {
  // ~1/7 chance each morning for an underground night street race in Lahti Center
  if (Math.random() < 1 / 7) {
    const senders = ['Tuntematon numero', 'Keskustan Yöryhmä', 'Pena (SMS)', 'Aleksanterinkadun Piiri'];
    const texts = [
      'Moro! Tänään illalla ja yöllä ajetaan Lahden keskustassa! 3 lähtöä, omat panokset konepellille. Älä puhu kytille — nähdään illalla!',
      'Pssst! Yökatukisat tänään Aleksanterinkadun suoralla kun hämärtyy! Käteistä mukaan, saat ajaa max 3 vetoa. Tuu paikalle!',
      'Tänään palaa kumi keskustassa! Ilta- ja yöaikaan 3 laitonta 402 m lähtöä kovilla panoksilla. Kytät on muualla!',
    ];
    return {
      streetRaceDay: nextDay,
      streetRacesLeftToday: 3,
      pendingSmsAlert: {
        sender: senders[Math.floor(Math.random() * senders.length)],
        text: texts[Math.floor(Math.random() * texts.length)],
        day: nextDay,
      },
    };
  }
  return {
    streetRaceDay: 0,
    streetRacesLeftToday: 0,
    pendingSmsAlert: null,
  };
}

function advanceTimeSlot(
  day: number,
  current: TimeOfDay,
  steps = 1
): { day: number; timeOfDay: TimeOfDay; dayChanged: boolean; allNighter: boolean } {
  const idx = TIME_OF_DAY_ORDER.indexOf(current);
  const total = idx + steps;
  const dayDelta = Math.floor(total / TIME_OF_DAY_ORDER.length);
  const nextSlot = TIME_OF_DAY_ORDER[total % TIME_OF_DAY_ORDER.length];
  return {
    day: day + dayDelta,
    timeOfDay: nextSlot,
    dayChanged: dayDelta > 0,
    allNighter: dayDelta > 0,
  };
}

function buildAllNighterPopup(nextDay: number, nextWeather: WeatherType, extraLines: string[] = []): MorningPopupData {
  return {
    day: nextDay,
    weather: nextWeather,
    summaryLines: [
      '⚠️ Et nukkunut yöllä ja tunnet olosi väsyneeksi!',
      'Fokus tippui 0 %:iin — reaktioaika (+0,12 s) ja vaihtoajat (+45 %) kärsivät!',
      ...extraLines,
    ],
  };
}

function resolveSeasonDeadline(
  state: {
    season: number;
    seasonEndDay: number;
    divisionIndex: number;
    raceInSeason: number;
    playerPoints: number;
    playerSeasonWins: number;
    trophies: number;
    rivals: AiRival[];
  },
  nextDay: number
): {
  triggered: boolean;
  season: number;
  seasonEndDay: number;
  divisionIndex: number;
  raceInSeason: number;
  playerPoints: number;
  playerSeasonWins: number;
  trophies: number;
  rivals: AiRival[];
  bonusMoney: number;
  seasonSummary: SeasonSummaryModal | null;
} {
  const endDay = state.seasonEndDay || nextDay + SEASON_LENGTH_DAYS - 1;
  if (nextDay <= endDay) {
    return {
      triggered: false,
      season: state.season,
      seasonEndDay: endDay,
      divisionIndex: state.divisionIndex,
      raceInSeason: state.raceInSeason,
      playerPoints: state.playerPoints,
      playerSeasonWins: state.playerSeasonWins,
      trophies: state.trophies,
      rivals: state.rivals,
      bonusMoney: 0,
      seasonSummary: null,
    };
  }

  const div = DIVISIONS[state.divisionIndex] ?? DIVISIONS[0];
  const missedRaces = Math.max(0, div.racesPerSeason - state.raceInSeason);

  // Simulate AI rivals for any remaining unplayed rounds (player gets 0 pts for missed races)
  const finalRivals = state.rivals.map((r) => {
    let pts = r.points;
    let wins = r.wins;
    for (let i = 0; i < missedRaces; i++) {
      const wonHeat = Math.random() < 0.5;
      pts += wonHeat ? 10 : 3;
      wins += wonHeat ? 1 : 0;
    }
    return { ...r, points: pts, wins };
  });

  const standings = [
    { id: 'player', points: state.playerPoints, wins: state.playerSeasonWins },
    ...finalRivals.map((r) => ({ id: r.id, points: r.points, wins: r.wins })),
  ].sort((a, b) => b.points - a.points || b.wins - a.wins);
  const rank = standings.findIndex((s) => s.id === 'player') + 1;

  let outcome: SeasonSummaryModal['outcome'] = 'stayed';
  let nextDivisionIndex = state.divisionIndex;
  let nextTrophies = state.trophies;
  let bonusMoney = 0;

  if (rank <= 2) {
    if (state.divisionIndex === DIVISIONS.length - 1) {
      outcome = 'champion';
      nextTrophies += 1;
      bonusMoney = div.seasonBonus1st;
    } else {
      outcome = 'promoted';
      nextDivisionIndex = Math.min(DIVISIONS.length - 1, state.divisionIndex + 1);
      if (rank === 1) nextTrophies += 1;
      bonusMoney = rank === 1 ? div.seasonBonus1st : Math.round(div.seasonBonus1st * 0.5);
    }
  } else if (rank >= standings.length - 1 && state.divisionIndex > 0) {
    outcome = 'relegated';
    nextDivisionIndex = Math.max(0, state.divisionIndex - 1);
  }

  return {
    triggered: true,
    season: state.season + 1,
    seasonEndDay: nextDay + SEASON_LENGTH_DAYS - 1,
    divisionIndex: nextDivisionIndex,
    raceInSeason: 0,
    playerPoints: 0,
    playerSeasonWins: 0,
    trophies: nextTrophies,
    rivals: initRivalsForDivision(nextDivisionIndex),
    bonusMoney,
    seasonSummary: {
      seasonNumber: state.season,
      divisionName: div.name,
      finalRank: rank,
      outcome,
      bonusMoney,
      newDivisionName: DIVISIONS[nextDivisionIndex].name,
      endedByDeadline: true,
      missedRaces,
    },
  };
}

function unlockCalendarWeekForDay(existing: number[], day: number): number[] {
  const weekNum = ((Math.floor((Math.max(1, day) - 1) / 7)) % 24) + 1;
  if (existing.includes(weekNum)) return existing;
  return [...existing, weekNum].sort((a, b) => a - b);
}

function mergeAchievements(
  existing: string[],
  candidates: string[]
): { next: string[]; newlyUnlocked: string[] } {
  const set = new Set(existing);
  const newlyUnlocked: string[] = [];
  for (const id of candidates) {
    if (!set.has(id)) {
      set.add(id);
      newlyUnlocked.push(id);
    }
  }
  return { next: Array.from(set), newlyUnlocked };
}

function collectStateAchievements(params: {
  cars: OwnedCar[];
  garageTier: GarageTierId;
  divisionIndex: number;
  trophies: number;
  totalCareerWins: number;
  unlockedCalendarWeeks: number[];
}): string[] {
  const earned: string[] = [];
  if (params.cars.length >= 1) earned.push('first_car');
  if (params.cars.length >= 3) earned.push('garage_collector');
  if (params.garageTier !== 'sopenkorpi') earned.push('big_garage');
  if (params.divisionIndex >= 1) earned.push('div_promote');
  if (params.trophies >= 1) earned.push('champion');
  if (params.totalCareerWins >= 1) earned.push('first_win');
  if (params.totalCareerWins >= 5) earned.push('wins_5');
  if (params.totalCareerWins >= 20) earned.push('wins_20');
  if (params.unlockedCalendarWeeks.length >= 12) earned.push('calendar_12');

  for (const car of params.cars) {
    const model = getCarModel(car.modelId);
    if (model.engineType === 'electric') earned.push('ev_owner');
    if (model.dealership === 'ahtiala') earned.push('ahtiala_exotic');
    if (car.swappedEngineId) earned.push('engine_swap');
    const sp = computeCarSpecs(car);
    if (sp.hp >= 500) earned.push('hp_500');
    if (sp.hp >= 1000) earned.push('hp_1000');
    if (sp.pi >= 800) earned.push('class_s_or_x');
    if (sp.isDiesel && sp.voimasavuLevel >= 0.4) earned.push('diesel_voimasavu');
    if (car.bestEt !== null) {
      if (car.bestEt < 15) earned.push('et_sub_15');
      if (car.bestEt < 13) earned.push('et_sub_13');
      if (car.bestEt < 11) earned.push('et_sub_11');
      if (car.bestEt < 9) earned.push('et_sub_9');
      if (car.bestEt < 7) earned.push('et_sub_7');
    }
    if ((car.bestTopSpeedKmh ?? 0) >= 140) earned.push('speed_over_120');
    if ((car.bestTopSpeedKmh ?? 0) >= 200) earned.push('speed_200');
    if ((car.bestTopSpeedKmh ?? 0) >= 250) earned.push('speed_250');
    if ((car.bestTopSpeedKmh ?? 0) >= 300) earned.push('speed_300');
  }
  return earned;
}

function formatAchievementSuffix(newlyUnlocked: string[]): string {
  if (newlyUnlocked.length === 0) return '';
  const names = newlyUnlocked
    .slice(0, 2)
    .map((id) => getAchievementById(id)?.title ?? id)
    .join(', ');
  return ` 🏆 SAAVUTUS: ${names}!`;
}

function createInitialState() {
  return {
    money: 3500,
    day: 1,
    timeOfDay: 'morning' as TimeOfDay,
    mustSleep: false,
    season: 1,
    seasonEndDay: SEASON_LENGTH_DAYS,
    divisionIndex: 0,
    raceInSeason: 0,
    playerPoints: 0,
    playerSeasonWins: 0,
    totalCareerWins: 0,
    trophies: 0,
    unlockedCalendarWeeks: [1],
    unlockedAchievements: [] as string[],
    recentPaintColors: [] as string[],
    magazinesRead: 0,
    fiilis: 82,
    saunaBuffActive: false,
    drivingBanAlcohol: false,
    weather: 'sunny' as WeatherType,
    lastMagazineWeek: 0,
    magazineCoupon: 'none' as 'none' | 'kujala_25' | 'free_fuel',
    lastMagazineRewardText: null as string | null,
    playerName: 'Kuski',
    playerNickname: '',
    leaderboardOptIn: false,
    playerAvatar: 'lippalakki_takapiiska' as AvatarArchetype,
    playerAvatarBg: '#f59e0b',
    hasCreatedCharacter: false,
    titleScreenVisible: true,
    profileOpen: false,
    leaderboardOpen: false,
    currentLocation: 'map' as LocationId,
    garageTab: 'specs' as 'parts' | 'specs' | 'tuning' | 'dyno' | 'real_estate',
    kujalaTab: 'parts' as 'parts' | 'machining' | 'swap' | 'repair',
    grillikahvilaStartTab: 'cafe' as 'cafe' | 'ruplapotti' | 'sokeripokeri' | 'newspaper',
    liipolaFocusTodo: false,
    calendarOpen: false,
    guideOpen: true,
    hasSeenGuide: false,
    lastCruisingDay: 0,
    lastCoffeeDay: 0,
    lastCourierWeek: 0,
    streetRaceDay: 0,
    streetRacesLeftToday: 0,
    pendingSmsAlert: null as SmsAlert | null,
    morningPopup: null as MorningPopupData | null,
    activeRace: null as RaceSetupPayload | null,
    lastRaceResult: null as RaceTelemetryResult | null,
    seasonSummary: null as SeasonSummaryModal | null,
    muted: false,
    language: 'fi' as 'fi' | 'en',
    sfxVolume: 85,
    screenShakeEnabled: true,
    settingsOpen: false,
    lastRumor: null as string | null,
    activeSideBet: null as SideBetChallenge | null,
    activeCourierCityId: null as string | null,
    toastMessage: null as string | null,
    kukonkoivuUnlocked: false,
    kukonkoivuUnlockModalOpen: false,
    kukonkoivuCompletedSeries: [] as string[],
    activeKukonkoivuBracket: null as KukonkoivuBracketState | null,
    prestigeLevel: 0,
    hasBeatenGame: false,
    unseenNewPartsCount: 0,
    ownedSubMods: [] as OwnedSubModItem[],
    bonusGarageSlots: 0,
    pendingWheelSpins: 0,
    workbenchJobs: [] as WorkbenchJob[],
    cars: [] as OwnedCar[],
    ownedParts: [] as OwnedPartItem[],
    activeCarId: null as string | null,
    garageTier: 'sopenkorpi' as GarageTierId,
    activeSponsor: null as ActiveSponsor | null,
    rivals: initRivalsForDivision(0),
    marketplaceListings: generateMarketplaceListings(1),
    rotiListings: generateRotiListings(1),
    verkkoautoListings: generateVerkkoautoListings(1),
    pendingDeliveries: [] as PendingDelivery[],
    playerListings: [] as PlayerSaleListing[],
  };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      setPlayerProfile: (name, nickname, avatar, avatarBg, leaderboardOptIn) => {
        const cleanName = name.trim() || 'Kuski';
        const cleanNick = nickname.trim() || cleanName;
        triggerUiFx({
          kind: 'cruising',
          title: 'KUSKI VALMIS!',
          subtitle: `Tervetuloa Lahteen, ${cleanNick}!`,
        });
        set({
          playerName: cleanName,
          playerNickname: cleanNick,
          leaderboardOptIn,
          playerAvatar: avatar,
          playerAvatarBg: avatarBg,
          hasCreatedCharacter: true,
          profileOpen: false,
          toastMessage: leaderboardOptIn
            ? `Kuskiprofiili tallennettu! Mukana Leaderboardeilla nimellä "${cleanNick}".`
            : `Kuskiprofiili tallennettu: ${cleanName} (${cleanNick})!`,
        });
      },
      setLeaderboardOptIn: (optIn, nickname) =>
        set((s) => {
          const nextNick = nickname !== undefined ? nickname.trim() : s.playerNickname;
          return {
            leaderboardOptIn: optIn,
            playerNickname: nextNick || s.playerNickname || s.playerName,
            toastMessage: optIn
              ? `Liityit Leaderboardeille lempinimellä "${nextNick || s.playerNickname || s.playerName}"!`
              : 'Poistuit Leaderboardeilta. Autosi eivät enää näy listalla.',
          };
        }),
      setLeaderboardOpen: (open) => set({ leaderboardOpen: open }),
      dismissTitleScreen: () => set({ titleScreenVisible: false, profileOpen: true }),

      setProfileOpen: (open) => set({ profileOpen: open }),
      setLocation: (loc) =>
        set((s) => ({
          currentLocation: loc,
          unseenNewPartsCount: loc === 'sopenkorpi' ? 0 : s.unseenNewPartsCount,
        })),
      setGarageTab: (tab) => set({ garageTab: tab }),
      setKujalaTab: (tab) => set({ kujalaTab: tab }),
      openKujalaRepair: () => set({ currentLocation: 'kujala', kujalaTab: 'repair', lastRaceResult: null }),
      openGrillikahvilaActivity: (tab) =>
        set({ currentLocation: 'grillikahvila', grillikahvilaStartTab: tab }),
      clearGrillikahvilaStartTab: () => set({ grillikahvilaStartTab: 'cafe' }),
      openTodoList: () => set({ currentLocation: 'liipola', liipolaFocusTodo: true }),
      clearLiipolaFocusTodo: () => set({ liipolaFocusTodo: false }),
      passTimePeriod: () => {
        const s = get();
        if (s.timeOfDay === 'night') {
          s.sleepNextDay();
          return;
        }
        const adv = advanceTimeSlot(s.day, s.timeOfDay, 1);
        const isEn = s.language === 'en';
        set({
          day: adv.day,
          timeOfDay: adv.timeOfDay,
          toastMessage: isEn
            ? '☕ Took a quick coffee break and kicked some tires (+1 period)!'
            : '☕ Pidit pienen kahvitauon ja potkit renkaita — aika kului (+1 jakso)!',
        });
      },
      dismissKukonkoivuUnlockModal: () => set({ kukonkoivuUnlockModalOpen: false }),
      setCalendarOpen: (open) =>
        set((s) => {
          if (!open) return { calendarOpen: false };
          const weeks = unlockCalendarWeekForDay(s.unlockedCalendarWeeks, s.day);
          const ach = mergeAchievements(s.unlockedAchievements, weeks.length >= 12 ? ['calendar_12'] : []);
          return {
            calendarOpen: true,
            unlockedCalendarWeeks: weeks,
            unlockedAchievements: ach.next,
          };
        }),
      setGuideOpen: (open) =>
        set((s) => ({
          guideOpen: open,
          hasSeenGuide: open ? s.hasSeenGuide : true,
        })),

      syncAchievements: () =>
        set((s) => {
          const nextWeeks = unlockCalendarWeekForDay(s.unlockedCalendarWeeks, s.day);
          const stateAchs = collectStateAchievements({
            cars: s.cars,
            garageTier: s.garageTier,
            divisionIndex: s.divisionIndex,
            trophies: s.trophies,
            totalCareerWins: s.totalCareerWins,
            unlockedCalendarWeeks: nextWeeks,
          });
          const ach = mergeAchievements(s.unlockedAchievements, stateAchs);
          if (
            ach.newlyUnlocked.length === 0 &&
            nextWeeks.length === s.unlockedCalendarWeeks.length
          ) {
            return {};
          }
          return {
            unlockedCalendarWeeks: nextWeeks,
            unlockedAchievements: ach.next,
            toastMessage:
              ach.newlyUnlocked.length > 0
                ? formatAchievementSuffix(ach.newlyUnlocked).trim()
                : s.toastMessage,
          };
        }),

      toggleMute: () =>
        set((s) => {
          const next = !s.muted;
          audioEngine.setMuted(next);
          return { muted: next };
        }),
      setLanguage: (lang) => set({ language: lang }),
      setSfxVolume: (vol) => {
        const clamped = Math.max(0, Math.min(100, Math.round(vol)));
        audioEngine.setVolume(clamped / 100);
        set({ sfxVolume: clamped });
      },
      setScreenShakeEnabled: (enabled) => set({ screenShakeEnabled: enabled }),
      setSettingsOpen: (open) => set({ settingsOpen: open }),

      showToast: (msg) => set({ toastMessage: msg }),
      clearToast: () => set({ toastMessage: null }),

      buyCar: (modelId, color) => {
        const model = getCarModel(modelId);
        const state = get();
        const garage = getGarageTier(state.garageTier);
        if (state.cars.length >= garage.capacity) {
          set({
            toastMessage: `Tallisi (${garage.name}) on täynnä (${state.cars.length}/${garage.capacity})! Osta isompi talli (Saksala, Salpakangas, Jokimaa) tai myy auto.`,
          });
          return false;
        }
        if (state.money < model.price) {
          set({ toastMessage: 'Rahat eivät riitä tähän autoon!' });
          return false;
        }
        const baseCar = createOwnedCarFromModel(modelId, color);
        const condPct = model.isNew ? 100 : Math.max(48, model.usedConditionPct ?? 82);
        const newCar: OwnedCar = {
          ...baseCar,
          isUsed: !model.isNew,
          rustLevel: model.rustLevel ?? 0,
          odometerKm: model.usedMileageKm ?? 0,
          condition: model.isNew
            ? baseCar.condition
            : {
                engine: condPct,
                gearbox: Math.min(100, condPct + 5),
                tires: Math.max(45, condPct - 4),
              },
        };
        triggerUiFx({ kind: 'cash', title: 'KAUPAT TULI!', subtitle: model.name });
        set({
          money: state.money - model.price,
          cars: [...state.cars, newCar],
          activeCarId: newCar.instanceId,
          toastMessage: `Ostit auton: ${model.name}! Auto on nyt tallissasi (${garage.name}).`,
        });
        return true;
      },

      sellCar: (instanceId) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === instanceId);
        if (!car) return false;
        const model = getCarModel(car.modelId);
        const sellValue = Math.round(model.price * 0.6);
        const remaining = state.cars.filter((c) => c.instanceId !== instanceId);
        triggerUiFx({
          kind: 'cash',
          title: 'MYYTY!',
          subtitle: `+${sellValue.toLocaleString('fi-FI')} €`,
        });
        set({
          money: state.money + sellValue,
          cars: remaining,
          activeCarId:
            state.activeCarId === instanceId
              ? remaining[0]?.instanceId ?? null
              : state.activeCarId,
          toastMessage: `Myit auton (${model.name}) hintaan ${sellValue.toLocaleString('fi-FI')} €.`,
        });
        return true;
      },

      selectCar: (instanceId) => {
        set({ activeCarId: instanceId });
      },

      paintCar: (instanceId, color) => {
        const state = get();
        const cost = 250;
        if (state.money < cost) {
          set({ toastMessage: 'Maalaus maksaa 250 € — rahat eivät riitä.' });
          return false;
        }
        const targetCar = state.cars.find((c) => c.instanceId === instanceId);
        const hadRust = (targetCar?.rustLevel ?? 0) > 0.1;
        const rustAch = mergeAchievements(
          state.unlockedAchievements,
          hadRust ? ['rust_restored'] : []
        );
        const adv = advanceTimeSlot(state.day, state.timeOfDay, 1);
        const updatedCars = state.cars.map((c) =>
          c.instanceId === instanceId ? { ...c, color, rustLevel: 0 } : c
        );
        const delivery = adv.dayChanged
          ? applyArrivedDeliveries(updatedCars, state.pendingDeliveries, adv.day, state.ownedParts)
          : {
              cars: updatedCars,
              ownedParts: state.ownedParts,
              remaining: state.pendingDeliveries,
              arrivedNames: [],
            };
        const sales = adv.dayChanged
          ? processPlayerSales(state.playerListings)
          : { remaining: state.playerListings, earned: 0, soldTitles: [] };
        triggerUiFx({
          kind: 'paint',
          title: 'PSSSSHH!',
          subtitle: 'Uusi kiiltävä maalipinta!',
          accentColor: color,
        });
        set({
          money: state.money - cost + sales.earned,
          day: adv.day,
          timeOfDay: adv.timeOfDay,
          weather: adv.dayChanged ? rollWeather() : state.weather,
          drivingBanAlcohol: adv.dayChanged ? false : state.drivingBanAlcohol,
          cars: delivery.cars,
          ownedParts: delivery.ownedParts,
          pendingDeliveries: delivery.remaining,
          playerListings: sales.remaining,
          unlockedAchievements: rustAch.next,
          recentPaintColors: [
            color,
            ...(state.recentPaintColors ?? []).filter(
              (c) => c.toLowerCase() !== color.toLowerCase()
            ),
          ].slice(0, 10),
          marketplaceListings: adv.dayChanged
            ? generateMarketplaceListings(adv.day)
            : state.marketplaceListings,
          rotiListings: adv.dayChanged ? generateRotiListings(adv.day) : state.rotiListings,
          verkkoautoListings: adv.dayChanged
            ? generateVerkkoautoListings(adv.day)
            : state.verkkoautoListings,
          toastMessage: `Uusi maalipinta kiiltää! (⏱ Kello siirtyi eteenpäin)${formatAchievementSuffix(rustAch.newlyUnlocked)}`,
        });
        return true;
      },

      applyCarCosmetic: (instanceId, patch, cost, label) => {
        const state = get();
        if (state.money < cost) {
          set({ toastMessage: `${label} maksaa ${cost} € — rahat eivät riitä.` });
          return false;
        }
        const ach = mergeAchievements(state.unlockedAchievements, ['detail_putka_style']);
        triggerUiFx({
          kind: 'paint',
          title: 'DETAIL PUTKA!',
          subtitle: label,
        });
        set({
          money: state.money - cost,
          cars: state.cars.map((c) => (c.instanceId === instanceId ? { ...c, ...patch } : c)),
          unlockedAchievements: ach.next,
          toastMessage: `✨ ${label} asennettu! (-${cost} €)${formatAchievementSuffix(ach.newlyUnlocked)}`,
        });
        return true;
      },

      updateTuning: (instanceId, tuning) => {
        set((s) => ({
          cars: s.cars.map((c) =>
            c.instanceId === instanceId ? { ...c, tuning: { ...c.tuning, ...tuning } } : c
          ),
        }));
      },

      upgradeGarage: (tierId) => {
        const state = get();
        const current = getGarageTier(state.garageTier);
        const target = GARAGE_TIERS.find((g) => g.id === tierId);
        if (!target) return false;
        if (target.capacity <= current.capacity) {
          set({ toastMessage: 'Sinulla on jo vähintään yhtä iso talli!' });
          return false;
        }
        if (state.money < target.price) {
          set({
            toastMessage: `Rahat eivät riitä! ${target.name} maksaa ${target.price.toLocaleString('fi-FI')} €.`,
          });
          return false;
        }
        triggerUiFx({
          kind: 'cash',
          title: 'UUSI TALLI!',
          subtitle: `${target.name} (${target.capacity} autoa)`,
        });
        set({
          money: state.money - target.price,
          garageTier: target.id,
          toastMessage: `Onnea uuteen talliin! Muutit tiloihin: ${target.name} (${target.capacity} autopaikkaa)!`,
        });
        return true;
      },

      buyPart: (category, partId) => {
        const state = get();
        const catalogMap: Record<keyof CarParts, Array<{ id: string; name: string; price: number }>> = {
          induction: INDUCTION_PARTS,
          exhaust: EXHAUST_PARTS,
          gearbox: GEARBOX_PARTS,
          tires: TIRE_PARTS,
          weight: WEIGHT_PARTS,
          nos: NOS_PARTS,
          diff: DIFF_PARTS,
        };
        const part = catalogMap[category].find((p) => p.id === partId);
        if (!part) return false;
        if (part.price <= 0) {
          set({ toastMessage: 'Vakio-osat löytyvät aina valmiiksi omasta tallistasi!' });
          return false;
        }
        const ev = getEventForDay(state.day);
        const hasMagCoupon = state.magazineCoupon === 'kujala_25';
        const discountMult =
          (ev?.type === 'kujala_sale' ? 0.8 : 1.0) * (hasMagCoupon ? 0.75 : 1.0);
        const finalPrice = Math.round(part.price * discountMult);
        if (state.money < finalPrice) {
          set({ toastMessage: 'Rahat eivät riitä tähän osaan!' });
          return false;
        }

        const newItem: OwnedPartItem = {
          id: `part_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          category,
          partId: String(partId),
          boughtFrom: 'Kujala Tuning Shop',
          conditionPct: 100,
        };
        triggerUiFx({
          kind: 'cash',
          title: 'OSA VARASTOON!',
          subtitle: `${part.name} • Asenna omassa tallissa!`,
        });
        set({
          money: state.money - finalPrice,
          magazineCoupon: hasMagCoupon ? 'none' : state.magazineCoupon,
          ownedParts: [...state.ownedParts, newItem],
          unseenNewPartsCount: state.unseenNewPartsCount + 1,
          toastMessage: `Ostettu osavarastoon: ${part.name} (-${finalPrice} €)! Asenna osa omassa tallissa.${
            hasMagCoupon ? ' (Lehden -25 % kuponki käytetty!)' : ''
          }`,
        });
        return true;
      },

      installOwnedPart: (instanceId, category, partId) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === instanceId);
        if (!car) return false;

        const model = getCarModel(car.modelId);
        const stockId = getStockPartId(category);
        const isInstallingStock = partId === stockId;
        const prevPartId = car.parts[category] ?? stockId;
        const prevCond =
          category === 'tires'
            ? car.condition.tires
            : category === 'gearbox'
              ? car.condition.gearbox
              : category === 'diff'
                ? (car.condition.diff ?? 100)
                : (car.partConditions?.[category] ?? car.condition.engine);

        if (!isInstallingStock) {
          const compat = getPartCompatibility(model, car, category, String(partId));
          if (!compat.ok) {
            set({
              toastMessage: compat.reason ?? 'Tämä viritysosa ei sovi tähän autoon!',
            });
            return false;
          }
        }

        // Pick the HEALTHIEST matching part in inventory (fixes bug where worn returned tires blocked fresh 100% ones!)
        let invIdx = -1;
        if (!isInstallingStock) {
          let bestCond = -1;
          state.ownedParts.forEach((p, idx) => {
            if (p.category === category && p.partId === String(partId)) {
              const cPct = Math.round(p.conditionPct ?? 100);
              if (cPct > bestCond) {
                bestCond = cPct;
                invIdx = idx;
              }
            }
          });
        }

        if (!isInstallingStock && invIdx === -1) {
          set({
            toastMessage:
              state.language === 'en'
                ? 'You do not have this part in storage! Buy it first from Kujala or Netti.'
                : 'Tätä osaa ei ole osavarastossasi! Osta se ensin Kujalasta tai netistä.',
          });
          return false;
        }

        const incomingPart = !isInstallingStock && invIdx >= 0 ? state.ownedParts[invIdx] : null;
        const incomingCond = Math.round(incomingPart?.conditionPct ?? 100);

        // Allow replacing the SAME partId if the inventory item is healthier (fixes worn/blown tire swap bug!)
        if (prevPartId === partId) {
          if (isInstallingStock) {
            // Allow replacing worn stock street tires with fresh ones (0% -> 100% for 80 €)
            if (category === 'tires' && prevCond < 95) {
              const freshStreetCost = 80;
              if (state.money < freshStreetCost) {
                set({
                  toastMessage:
                    state.language === 'en'
                      ? 'Fresh stock street tires cost 80 €!'
                      : 'Uudet vakiokaturenkaat maksavat 80 €!',
                });
                return false;
              }
              set({
                money: state.money - freshStreetCost,
                cars: state.cars.map((c) =>
                  c.instanceId === car.instanceId
                    ? {
                        ...c,
                        condition: { ...c.condition, tires: 100 },
                        tuning: { ...c.tuning, tirePressureBar: 2.2, tirePressurePsi: 32 },
                      }
                    : c
                ),
                toastMessage:
                  state.language === 'en'
                    ? 'Fresh stock street tires installed (100 %, -80 €)!'
                    : 'Uudet vakiokaturenkaat asennettu (100 %, -80 €)!',
              });
              return true;
            }
            return false;
          }
          if (incomingCond <= Math.round(prevCond)) {
            set({
              toastMessage:
                state.language === 'en'
                  ? 'Same part is already installed in equal or better condition!'
                  : 'Sama osa on jo autossa vähintään yhtä hyvässä kunnossa!',
            });
            return false;
          }
        }

        // Anti-exploit: worn parts (< 20% condition) cannot be installed!
        if (!isInstallingStock && incomingCond < 20) {
          set({
            toastMessage:
              state.language === 'en'
                ? `Part is too worn to install (${incomingCond}% < 20%)! Repair on workbench or buy new tires.`
                : `Osa on liian kulunut asennettavaksi (${incomingCond} % < 20 %)! Kunnosta osa työpöydällä (tai osta uudet renkaat).`,
          });
          return false;
        }

        // Remove installed part from inventory and return previous aftermarket part WITH ITS CURRENT CONDITION
        // (Scrap completely dead tires < 20% automatically so they never clog inventory!)
        const nextOwnedParts = [...state.ownedParts];
        if (!isInstallingStock && invIdx >= 0) {
          nextOwnedParts.splice(invIdx, 1);
        }

        if (prevPartId !== stockId && !(category === 'tires' && prevCond < 20)) {
          nextOwnedParts.push({
            id: `part_ret_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            category,
            partId: String(prevPartId),
            boughtFrom: 'Purettu omasta autosta',
            conditionPct: Math.max(0, Math.min(100, Math.round(prevCond))),
          });
        }

        const updatedParts: CarParts = { ...car.parts, [category]: partId };
        const updatedTuning = { ...car.tuning };
        if (category === 'induction') {
          if (partId === 'na' || partId === 'cold_air_intake' || partId === 'itb_throttle') {
            updatedTuning.boostBar = 0;
          } else if (updatedTuning.boostBar < 0.6) {
            updatedTuning.boostBar = 0.85;
          }
        }
        if (category === 'tires') {
          const newBar =
            partId === 'street' ? 2.2 : partId === 'semislick' || partId === 'alibaba_semislick' ? 1.6 : 1.0;
          updatedTuning.tirePressureBar = newBar;
          updatedTuning.tirePressurePsi = Math.round(newBar * 14.5038);
        }
        const updatedNos = category === 'nos' && partId !== 'none' ? 100 : car.nosBottles;
        const nextPartConditions = {
          ...(car.partConditions ?? {}),
          [category]: isInstallingStock ? 100 : incomingCond,
        };
        const nextCarsBase = state.cars.map((c) =>
          c.instanceId === car.instanceId
            ? {
                ...c,
                parts: updatedParts,
                partConditions: nextPartConditions,
                tuning: updatedTuning,
                nosBottles: updatedNos,
                condition:
                  category === 'tires'
                    ? { ...c.condition, tires: isInstallingStock ? 100 : incomingCond }
                    : category === 'gearbox'
                      ? { ...c.condition, gearbox: isInstallingStock ? Math.min(100, c.condition.gearbox) : incomingCond }
                      : category === 'diff'
                        ? { ...c.condition, diff: isInstallingStock ? Math.min(100, c.condition.diff ?? 100) : incomingCond }
                        : c.condition,
              }
            : c
        );
        const partInfo = getPartPriceAndName(category, String(partId));

        triggerUiFx({
          kind: 'wrench',
          title: isInstallingStock ? 'PALAUTETTU VAKIOKSI!' : 'ZRRRT! ASENNETTU!',
          subtitle: partInfo.name,
        });
        set({
          cars: nextCarsBase,
          ownedParts: nextOwnedParts,
          toastMessage: `Asennettu tallissa: ${partInfo.name}!${
            prevPartId !== stockId ? ' Vanha osa palautettu osavarastoon.' : ''
          }`,
        });
        return true;
      },

      buyEngineSwap: (engineId, diy = false) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (diy && getGarageTierRank(state.garageTier) < 3) {
          set({
            toastMessage:
              'Moottorinvaihto omassa tallissa vaatii Jokimaan Motorsport-keskuksen (Taso 3)!',
          });
          return false;
        }
        const model = getCarModel(car.modelId);
        const eng = getEngineSwap(engineId);
        if (!eng) return false;
        const compat = getEngineSwapCompatibility(model, eng);
        if (!compat.ok) {
          set({ toastMessage: compat.reason ?? 'Moottori ei sovi tähän autoon!' });
          return false;
        }
        if (car.swappedEngineId === engineId) {
          set({ toastMessage: 'Tämä moottori on jo asennettu autoosi!' });
          return false;
        }
        const finalPrice = diy ? Math.round(eng.price * 0.65) : eng.price;
        if (state.money < finalPrice) {
          set({ toastMessage: 'Rahat eivät riitä moottorinvaihtoon!' });
          return false;
        }
        const adv = advanceTimeSlot(state.day, state.timeOfDay, 1);
        const updatedCars = state.cars.map((c) => {
          if (c.instanceId !== car.instanceId) return c;
          const nextParts = { ...c.parts };
          const tempCar: OwnedCar = { ...c, swappedEngineId: engineId };
          if (!getPartCompatibility(model, tempCar, 'induction', nextParts.induction).ok) {
            nextParts.induction = 'na';
          }
          if (!getPartCompatibility(model, tempCar, 'exhaust', nextParts.exhaust).ok) {
            nextParts.exhaust = 'pipe_20';
          }
          return {
            ...c,
            swappedEngineId: engineId,
            parts: nextParts,
            fuelGrade: eng.isDiesel ? ('DIESEL' as FuelGrade) : ('98E5' as FuelGrade),
            condition: { ...c.condition, engine: 100 },
          };
        });
        triggerUiFx({
          kind: 'wrench',
          title: 'MOOTTORI VAIHDETTU!',
          subtitle: eng.name,
        });
        const swapStateAchs = collectStateAchievements({
          cars: updatedCars,
          garageTier: state.garageTier,
          divisionIndex: state.divisionIndex,
          trophies: state.trophies,
          totalCareerWins: state.totalCareerWins,
          unlockedCalendarWeeks: state.unlockedCalendarWeeks,
        });
        const swapAch = mergeAchievements(state.unlockedAchievements, [
          ...swapStateAchs,
          'engine_swap',
        ]);
        set({
          money: state.money - finalPrice,
          day: adv.day,
          timeOfDay: adv.timeOfDay,
          weather: adv.dayChanged ? rollWeather() : state.weather,
          drivingBanAlcohol: adv.dayChanged ? false : state.drivingBanAlcohol,
          unlockedCalendarWeeks: unlockCalendarWeekForDay(state.unlockedCalendarWeeks, adv.day),
          cars: updatedCars,
          unlockedAchievements: swapAch.next,
          toastMessage:
            `${diy ? 'DIY-moottorinvaihto' : 'Moottorinvaihto'} valmis! ${eng.name} on nyt nokalla (-${finalPrice.toLocaleString('fi-FI')} €).` +
            formatAchievementSuffix(swapAch.newlyUnlocked),
        });
        return true;
      },

      unlockAchievements: (ids) => {
        if (!ids.length) return;
        set((s) => {
          const ach = mergeAchievements(s.unlockedAchievements, ids);
          if (ach.newlyUnlocked.length === 0) return {};
          const titles = ach.newlyUnlocked
            .map((id) => {
              const def = getAchievementById(id);
              return def ? `${def.icon} ${def.title}` : id;
            })
            .join(', ');
          return {
            unlockedAchievements: ach.next,
            toastMessage: `🏆 Saavutus avattu: ${titles}!`,
          };
        });
      },

      buyMachining: (machiningId) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (
          getCarModel(car.modelId).engineType === 'electric' &&
          machiningId !== 'ecu_standalone' &&
          machiningId !== 'diff_reinforce'
        ) {
          set({
            toastMessage:
              'Sähköautolle Kujalan koneistamosta sopivat ECU-ohjelmointi ja Perän vahvistus!',
          });
          return false;
        }
        if (car.machining.includes(machiningId)) return false;
        const opt = MACHINING_OPTIONS.find((m) => m.id === machiningId);
        if (!opt) return false;
        const ev = getEventForDay(state.day);
        const hasMagCoupon = state.magazineCoupon === 'kujala_25';
        const discountMult =
          (ev?.type === 'kujala_sale' ? 0.8 : 1.0) * (hasMagCoupon ? 0.75 : 1.0);
        const finalPrice = Math.round(opt.price * discountMult);
        if (state.money < finalPrice) {
          set({ toastMessage: 'Rahat eivät riitä koneistukseen!' });
          return false;
        }
        const adv = advanceTimeSlot(state.day, state.timeOfDay, 1);
        const nextCarsBase = state.cars.map((c) =>
          c.instanceId === car.instanceId
            ? {
                ...c,
                machining: [...c.machining, machiningId],
                condition: { ...c.condition, engine: Math.min(100, c.condition.engine + 15) },
              }
            : c
        );
        const delivery = adv.dayChanged
          ? applyArrivedDeliveries(nextCarsBase, state.pendingDeliveries, adv.day, state.ownedParts)
          : {
              cars: nextCarsBase,
              ownedParts: state.ownedParts,
              remaining: state.pendingDeliveries,
              arrivedNames: [],
            };
        const sales = adv.dayChanged
          ? processPlayerSales(state.playerListings)
          : { remaining: state.playerListings, earned: 0, soldTitles: [] };
        triggerUiFx({ kind: 'wrench', title: 'KONEISTETTU!', subtitle: opt.name });
        set({
          money: state.money - finalPrice + sales.earned,
          day: adv.day,
          timeOfDay: adv.timeOfDay,
          weather: adv.dayChanged ? rollWeather() : state.weather,
          drivingBanAlcohol: adv.dayChanged ? false : state.drivingBanAlcohol,
          magazineCoupon: hasMagCoupon ? 'none' : state.magazineCoupon,
          cars: delivery.cars,
          ownedParts: delivery.ownedParts,
          pendingDeliveries: delivery.remaining,
          playerListings: sales.remaining,
          marketplaceListings: adv.dayChanged
            ? generateMarketplaceListings(adv.day)
            : state.marketplaceListings,
          rotiListings: adv.dayChanged ? generateRotiListings(adv.day) : state.rotiListings,
          verkkoautoListings: adv.dayChanged
            ? generateVerkkoautoListings(adv.day)
            : state.verkkoautoListings,
          toastMessage: `Koneistamo valmis: ${opt.name} (-${finalPrice} €)! ⏱ Kello siirtyi eteenpäin.`,
        });
        return true;
      },

      repairComponent: (component, diy = false) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (component === 'tires') {
          set({
            toastMessage:
              'Renkaita ei voi korjata! Osta uudet renkaat Kujalasta tai netistä ja asenna ne tallissa.',
          });
          return false;
        }
        if (diy && getGarageTierRank(state.garageTier) < 2) {
          set({
            toastMessage:
              'Suuret DIY-korjaukset omassa tallissa vaativat vähintään Saksalan Pajan (Taso 2)!',
          });
          return false;
        }
        const current =
          component === 'engine'
            ? car.condition.engine
            : component === 'gearbox'
              ? car.condition.gearbox
              : component === 'diff'
                ? (car.condition.diff ?? 100)
                : component === 'evBattery'
                  ? (car.condition.evBattery ?? 100)
                  : component === 'evInverter'
                    ? (car.condition.evInverter ?? 100)
                    : (car.condition.evMotor ?? 100);
        if (current >= 100) return false;
        const quote = getComponentRepairQuote(car, component, diy);
        const { cost, days } = quote;
        if (state.money < cost) {
          set({ toastMessage: `Korjaus maksaa ${cost.toLocaleString('fi-FI')} € — rahat eivät riitä!` });
          return false;
        }
        const labels: Record<RepairableComponent, string> = {
          engine: 'Moottori',
          gearbox: 'Vaihdelaatikko',
          diff: 'Perä (tasauspyörästö)',
          tires: 'Renkaat',
          evBattery: 'Korkeajänniteakku',
          evInverter: 'Invertteri',
          evMotor: 'Sähkömoottori',
        };
        const baseStartDay = Math.max(car.repairReadyDay ?? state.day, state.day);
        const nextReadyDay = Math.min(state.day + 14, baseStartDay + days);
        const totalWaitDays = Math.max(1, nextReadyDay - state.day);
        const nextCarsBase = state.cars.map((c) =>
          c.instanceId === car.instanceId
            ? {
                ...c,
                condition: { ...c.condition, [component]: 100 },
                repairReadyDay: nextReadyDay,
                repairSource: (diy ? 'diy' : 'kujala') as 'diy' | 'kujala',
              }
            : c
        );
        triggerUiFx({
          kind: 'wrench',
          title: diy ? 'DIY-KORJAUS!' : 'KORJAAMOLLE!',
          subtitle: `${labels[component]} • ${totalWaitDays} pv`,
        });
        set({
          money: state.money - cost,
          cars: nextCarsBase,
          toastMessage: diy
            ? `🔧 ${labels[component]} otettu DIY-korjaukseen omassa tallissa (-${cost.toLocaleString('fi-FI')} €). Valmis ${totalWaitDays} pv kuluttua (Päivä ${nextReadyDay}).`
            : `🔧 ${labels[component]} viety Kujalan korjaamolle (-${cost.toLocaleString('fi-FI')} €). Valmis ${totalWaitDays} pv kuluttua (Päivä ${nextReadyDay}).`,
        });
        return true;
      },

      refuelCar: (grade, liters) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        const model = getCarModel(car.modelId);
        const isEv = model.engineType === 'electric';

        if (isEv) {
          const actualKwh = Math.min(model.fuelCapacity - car.fuel, liters);
          if (actualKwh <= 0.1) {
            set({ toastMessage: 'Akku on jo täynnä (100 %)!' });
            return false;
          }
          const ev = getEventForDay(state.day);
          const hasFreeFuel = state.magazineCoupon === 'free_fuel';
          const discount = ev?.type === 'esso_cheap_fuel' ? 0.65 : 1.0;
          const cost = hasFreeFuel ? 0 : Math.max(2, Math.round(actualKwh * 0.35 * discount));
          if (state.money < cost) {
            set({ toastMessage: 'Rahat eivät riitä pikalataukseen!' });
            return false;
          }
          const newCharge = Math.min(model.fuelCapacity, car.fuel + actualKwh);
          const adv = advanceTimeSlot(state.day, state.timeOfDay, 1);
          const nextCarsBase = state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? { ...c, fuel: Number(newCharge.toFixed(1)) }
              : c
          );
          const delivery = adv.dayChanged
            ? applyArrivedDeliveries(nextCarsBase, state.pendingDeliveries, adv.day, state.ownedParts)
            : {
                cars: nextCarsBase,
                ownedParts: state.ownedParts,
                remaining: state.pendingDeliveries,
                arrivedNames: [],
              };
          const sales = adv.dayChanged
            ? processPlayerSales(state.playerListings)
            : { remaining: state.playerListings, earned: 0, soldTitles: [] };
          const dl = adv.dayChanged
            ? resolveSeasonDeadline(state, adv.day)
            : {
                triggered: false,
                season: state.season,
                seasonEndDay: state.seasonEndDay,
                divisionIndex: state.divisionIndex,
                raceInSeason: state.raceInSeason,
                playerPoints: state.playerPoints,
                playerSeasonWins: state.playerSeasonWins,
                trophies: state.trophies,
                rivals: state.rivals,
                bonusMoney: 0,
                seasonSummary: null,
              };
          triggerUiFx({
            kind: 'fuel',
            title: '⚡ LADATTU!',
            subtitle: `+${Math.round(actualKwh)} kWh • ⏱ +1 jakso`,
          });
          set({
            money: state.money - cost + sales.earned + dl.bonusMoney,
            day: adv.day,
            timeOfDay: adv.timeOfDay,
            weather: adv.dayChanged ? rollWeather() : state.weather,
            drivingBanAlcohol: adv.dayChanged ? false : state.drivingBanAlcohol,
            magazineCoupon: hasFreeFuel ? 'none' : state.magazineCoupon,
            season: dl.season,
            seasonEndDay: dl.seasonEndDay,
            divisionIndex: dl.divisionIndex,
            raceInSeason: dl.raceInSeason,
            playerPoints: dl.playerPoints,
            playerSeasonWins: dl.playerSeasonWins,
            trophies: dl.trophies,
            rivals: dl.rivals,
            seasonSummary: dl.seasonSummary ?? state.seasonSummary,
            cars: delivery.cars,
            ownedParts: delivery.ownedParts,
            pendingDeliveries: delivery.remaining,
            playerListings: sales.remaining,
            marketplaceListings: adv.dayChanged
              ? generateMarketplaceListings(adv.day)
              : state.marketplaceListings,
            rotiListings: adv.dayChanged ? generateRotiListings(adv.day) : state.rotiListings,
            verkkoautoListings: adv.dayChanged
              ? generateVerkkoautoListings(adv.day)
              : state.verkkoautoListings,
            toastMessage: hasFreeFuel
              ? `Pikaladattu +${Math.round(actualKwh)} kWh ILMAISEKSI lehden kupongilla! (⏱ +1 jakso)`
              : `Pikaladattu +${Math.round(actualKwh)} kWh (akku ${Math.round((newCharge / model.fuelCapacity) * 100)} %) — ${cost} € (⏱ +1 jakso).`,
          });
          return true;
        }

        const switchingGrade = car.fuelGrade !== grade;
        const actualLiters = switchingGrade
          ? Math.min(model.fuelCapacity, liters)
          : Math.min(model.fuelCapacity - car.fuel, liters);
        if (actualLiters <= 0.1 && !switchingGrade) {
          set({ toastMessage: 'Tankki on jo täynnä!' });
          return false;
        }
        const ev = getEventForDay(state.day);
        const hasFreeFuel = state.magazineCoupon === 'free_fuel';
        const fuelDiscount = ev?.type === 'esso_cheap_fuel' ? 0.65 : 1.0;
        const cost = hasFreeFuel
          ? 0
          : Math.max(
              5,
              Math.round(actualLiters * FUEL_GRADES[grade].pricePerLiter * fuelDiscount)
            );
        if (state.money < cost) {
          set({ toastMessage: 'Rahat eivät riitä tankkaukseen!' });
          return false;
        }
        const newFuel = switchingGrade
          ? Math.min(model.fuelCapacity, actualLiters)
          : Math.min(model.fuelCapacity, car.fuel + actualLiters);
        triggerUiFx({
          kind: 'fuel',
          title: 'TANKATTU!',
          subtitle: `${Math.round(actualLiters)} L • ${FUEL_GRADES[grade].name}`,
        });
        set({
          money: state.money - cost,
          magazineCoupon: hasFreeFuel ? 'none' : state.magazineCoupon,
          cars: state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? { ...c, fuel: Number(newFuel.toFixed(1)), fuelGrade: grade }
              : c
          ),
          toastMessage: hasFreeFuel
            ? `Tankattu ${Math.round(actualLiters)} L (${FUEL_GRADES[grade].name}) ILMAISEKSI lehden kupongilla!`
            : `Tankattu ${Math.round(actualLiters)} L (${FUEL_GRADES[grade].name}) — ${cost} €.`,
        });
        return true;
      },

      refillNos: () => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (getCarModel(car.modelId).engineType === 'electric') {
          set({ toastMessage: 'Sähköautossa ei voi käyttää ilokaasua (NOS)!' });
          return false;
        }
        if (car.parts.nos === 'none') {
          set({ toastMessage: 'Autossa ei ole ilokaasujärjestelmää (osta Kujalasta).' });
          return false;
        }
        if (car.nosBottles >= 100) {
          set({ toastMessage: 'Ilokaasupullo on jo täysi!' });
          return false;
        }
        const ev = getEventForDay(state.day);
        const cost = ev?.type === 'esso_cheap_fuel' ? 115 : 180;
        if (state.money < cost) {
          set({ toastMessage: `NOS-täyttö maksaa ${cost} €!` });
          return false;
        }
        triggerUiFx({ kind: 'fuel', title: 'NOS TÄYNNÄ!', subtitle: '100 % ilokaasua!' });
        set({
          money: state.money - cost,
          cars: state.cars.map((c) =>
            c.instanceId === car.instanceId ? { ...c, nosBottles: 100 } : c
          ),
          toastMessage: `Ilokaasupullo täytetty 100 % (-${cost} €)!`,
        });
        return true;
      },

      signSponsor: (contractId) => {
        const state = get();
        const contract = SPONSORS.find((s) => s.id === contractId);
        if (!contract) return false;
        if (state.divisionIndex < contract.minDivisionIndex) {
          set({ toastMessage: 'Divisioonasi ei vielä riitä tälle sponsorille.' });
          return false;
        }
        set({
          activeSponsor: {
            contractId: contract.id,
            racesRemaining: contract.durationRaces,
          },
          toastMessage: `Sponsorisopimus allekirjoitettu: ${contract.name}!`,
        });
        return true;
      },

      doSideShiftWork: () => {
        audioEngine.playRoosterCrow();
        set((s) => {
          const nextDay = s.day + 1;
          const nextWeather = rollWeather();
          const delivery = applyArrivedDeliveries(s.cars, s.pendingDeliveries, nextDay, s.ownedParts);
          const wb = processWorkbenchJobs(s.workbenchJobs, delivery.ownedParts, nextDay);
          const sales = processPlayerSales(s.playerListings);
          const dl = resolveSeasonDeadline(s, nextDay);
          const streetRoll = rollMorningStreetRace(nextDay);
          const nextEv = getEventForDay(nextDay);
          const nextWeeks = unlockCalendarWeekForDay(s.unlockedCalendarWeeks, nextDay);
          const pkgMsg =
            delivery.arrivedNames.length > 0
              ? ` Tuonti saapui: ${delivery.arrivedNames.join(', ')}!`
              : '';
          const wbMsg =
            wb.finishedNames.length > 0
              ? ` Työpöytä valmis: ${wb.finishedNames.join(', ')}!`
              : '';
          const saleMsg =
            sales.soldTitles.length > 0 ? ` MYYTY: ${sales.soldTitles.join(', ')}!` : '';
          const daysLeft = dl.seasonEndDay - nextDay;
          const div = DIVISIONS[dl.divisionIndex] ?? DIVISIONS[0];
          const warnMsg =
            !dl.triggered && daysLeft <= 3 && dl.raceInSeason < div.racesPerSeason
              ? ` ⚠️ Kausi päättyy ${daysLeft === 0 ? 'TÄNÄÄN' : `${daysLeft} pv päästä`}!`
              : '';
          const summaryLines: string[] = [
            'Tuplavuoro Möysän PREssolla valmis: +300 € palkkaa! (Koko päivä, Fokus 0 %)',
          ];
          if (nextEv) summaryLines.push(`TÄNÄÄN TAPAHTUMA: ${nextEv.title}!`);
          if (delivery.arrivedNames.length > 0) {
            summaryLines.push(`Saapuneet paketit: ${delivery.arrivedNames.join(', ')}`);
          }
          if (wb.finishedNames.length > 0) {
            summaryLines.push(`Työpöydällä kunnostettu: ${wb.finishedNames.join(', ')}`);
          }
          if (sales.soldTitles.length > 0) {
            summaryLines.push(`Myydyt ilmoitukset: ${sales.soldTitles.join(', ')}`);
          }
          if (warnMsg) summaryLines.push(warnMsg.trim());
          return {
            money: s.money + 300 + sales.earned + dl.bonusMoney,
            day: nextDay,
            timeOfDay: 'morning',
            weather: nextWeather,
            drivingBanAlcohol: false,
            fiilis: 0,
            unlockedCalendarWeeks: nextWeeks,
            streetRaceDay: streetRoll.streetRaceDay,
            streetRacesLeftToday: streetRoll.streetRacesLeftToday,
            pendingSmsAlert: streetRoll.pendingSmsAlert,
            morningPopup: {
              day: nextDay,
              weather: nextWeather,
              summaryLines,
            },
            season: dl.season,
            seasonEndDay: dl.seasonEndDay,
            divisionIndex: dl.divisionIndex,
            raceInSeason: dl.raceInSeason,
            playerPoints: dl.playerPoints,
            playerSeasonWins: dl.playerSeasonWins,
            trophies: dl.trophies,
            rivals: dl.rivals,
            seasonSummary: dl.seasonSummary ?? s.seasonSummary,
            cars: delivery.cars,
            ownedParts: wb.ownedParts,
            workbenchJobs: wb.remainingJobs,
            unseenNewPartsCount:
              s.unseenNewPartsCount +
              (delivery.ownedParts.length - s.ownedParts.length) +
              wb.finishedNames.length,
            activeCarId: s.activeCarId ?? delivery.cars[0]?.instanceId ?? null,
            pendingDeliveries: delivery.remaining,
            playerListings: sales.remaining,
            marketplaceListings: generateMarketplaceListings(nextDay),
            rotiListings: generateRotiListings(nextDay),
            verkkoautoListings: generateVerkkoautoListings(nextDay),
            toastMessage: `Tuplavuoro PREssolla (+300 €, Fokus 0 %).${warnMsg}${saleMsg}${pkgMsg}${wbMsg}`,
          };
        });
      },

      useSauna: () => {
        triggerUiFx({
          kind: 'sauna',
          title: 'TSIHHH! LÖYLYÄ!',
          subtitle: 'Fokus palautettu 100 %!',
        });
        set((s) => {
          const t = advanceTimeSlot(s.day, s.timeOfDay, 1);
          const nextWeather = t.dayChanged ? rollWeather() : s.weather;
          const nextWeeks = unlockCalendarWeekForDay(s.unlockedCalendarWeeks, t.day);
          const ach = mergeAchievements(s.unlockedAchievements, [
            'sauna_lover',
            ...(nextWeeks.length >= 12 ? ['calendar_12'] : []),
          ]);
          return {
            day: t.day,
            timeOfDay: t.timeOfDay,
            weather: nextWeather,
            fiilis: t.allNighter ? 0 : 100,
            saunaBuffActive: false,
            unlockedCalendarWeeks: nextWeeks,
            unlockedAchievements: ach.next,
            morningPopup: t.allNighter ? buildAllNighterPopup(t.day, nextWeather) : s.morningPopup,
            toastMessage:
              (t.allNighter
                ? '⚠️ Saunoit läpi yön nukkumatta! Fokus tippui 0 %:iin!'
                : 'Kovat löylyt Kilpiäisten saunassa! Fokus 100 %.') +
              formatAchievementSuffix(ach.newlyUnlocked),
          };
        });
      },

      grillWithCrew: () => {
        const state = get();
        const ev = getEventForDay(state.day);
        const rumor = KILPIAINEN_RUMORS[Math.floor(Math.random() * KILPIAINEN_RUMORS.length)];
        const guaranteed = ev?.type === 'laune_cruising' || ev?.type === 'kilpiainen_fest';
        const unlockBet = !state.activeSideBet && (guaranteed || Math.random() < 0.55);
        const newBet = unlockBet ? generateSideBet(state.divisionIndex) : state.activeSideBet;
        const t = advanceTimeSlot(state.day, state.timeOfDay, 1);
        const nextWeather = t.dayChanged ? rollWeather() : state.weather;
        triggerUiFx({
          kind: 'eat',
          title: 'NOM NOM!',
          subtitle: unlockBet ? 'Makkaraa & kova haaste!' : 'Grilli kuumana (+14 % Fokus)',
        });
        set({
          day: t.day,
          timeOfDay: t.timeOfDay,
          weather: nextWeather,
          fiilis: t.allNighter
            ? 0
            : ev?.type === 'kilpiainen_fest'
              ? 100
              : Math.min(100, state.fiilis + 14),
          morningPopup: t.allNighter ? buildAllNighterPopup(t.day, nextWeather) : state.morningPopup,
          lastRumor: rumor,
          activeSideBet: newBet,
          toastMessage: t.allNighter
            ? '⚠️ Grillasit läpi yön nukkumatta! Fokus tippui 0 %:iin!'
            : unlockBet
              ? 'Makkara paistui ja kaveriporukasta heitettiin haaste Vesivehmaalle!'
              : 'Grilli kuumana ja hyvät jutut porukalla (+14 % Fokus).',
        });
      },

      grabColdBeer: () => {
        triggerUiFx({
          kind: 'drink_beer',
          title: 'KIPPIS!',
          subtitle: 'Kylmä huurteinen terassilla (+22 % Fokus)',
        });
        set((s) => {
          const t = advanceTimeSlot(s.day, s.timeOfDay, 1);
          const nextWeather = t.dayChanged ? rollWeather() : s.weather;
          return {
            day: t.day,
            timeOfDay: t.timeOfDay,
            weather: nextWeather,
            fiilis: t.allNighter ? 0 : Math.min(100, s.fiilis + 22),
            drivingBanAlcohol: true,
            morningPopup: t.allNighter ? buildAllNighterPopup(t.day, nextWeather) : s.morningPopup,
            toastMessage: t.allNighter
              ? '⚠️ Valvoit aamuun asti oluella! Fokus tippui 0 %:iin ja ajo-esto päällä!'
              : 'Kylmä huurteinen Kilpiäisten terassilla maistuu! Ajo-esto päällä — nuku yö yli Liipolassa tai Kilpiäisissä.',
          };
        });
      },

      sleepNextDay: () => {
        audioEngine.playRoosterCrow();
        set((s) => {
          const nextDay = s.day + 1;
          const nextWeather = rollWeather();
          const delivery = applyArrivedDeliveries(s.cars, s.pendingDeliveries, nextDay, s.ownedParts);
          const wb = processWorkbenchJobs(s.workbenchJobs, delivery.ownedParts, nextDay);
          const sales = processPlayerSales(s.playerListings);
          const dl = resolveSeasonDeadline(s, nextDay);
          const streetRoll = rollMorningStreetRace(nextDay);
          const pkgMsg =
            delivery.arrivedNames.length > 0
              ? ` Tuonti saapui: ${delivery.arrivedNames.join(', ')}!`
              : '';
          const saleMsg =
            sales.soldTitles.length > 0 ? ` MYYTY: ${sales.soldTitles.join(', ')}!` : '';
          const nextEv = getEventForDay(nextDay);
          const evMsg = nextEv ? ` TÄNÄÄN: ${nextEv.title}!` : '';
          const daysLeft = dl.seasonEndDay - nextDay;
          const div = DIVISIONS[dl.divisionIndex] ?? DIVISIONS[0];
          const warnMsg =
            !dl.triggered && daysLeft <= 3 && dl.raceInSeason < div.racesPerSeason
              ? ` ⚠️ Kausi päättyy ${daysLeft === 0 ? 'TÄNÄÄN' : `${daysLeft} pv päästä`}!`
              : '';
          const summaryLines: string[] = [];
          if (s.drivingBanAlcohol) {
            summaryLines.push('Hyvät unet takana — ajo-esto on nyt poissa!');
          }
          if (nextEv) summaryLines.push(`TÄNÄÄN TAPAHTUMA: ${nextEv.title}!`);
          if (delivery.arrivedNames.length > 0) {
            summaryLines.push(`Postipaketti saapui: ${delivery.arrivedNames.join(', ')}`);
          }
          if (wb.finishedNames.length > 0) {
            summaryLines.push(`Työpöydällä kunnostettu: ${wb.finishedNames.join(', ')}`);
          }
          if (sales.soldTitles.length > 0) {
            summaryLines.push(`Myydyt ilmoitukset: ${sales.soldTitles.join(', ')}`);
          }
          if (warnMsg) summaryLines.push(warnMsg.trim());
          if (summaryLines.length === 0) {
            summaryLines.push('Uusi päivä Lahdessa — kahvit tulille ja tallille!');
          }
          const nextFokus = s.fiilis >= 85 ? s.fiilis : Math.min(85, s.fiilis + 15);
          const nextWeeks = unlockCalendarWeekForDay(s.unlockedCalendarWeeks, nextDay);
          const stateAchs = collectStateAchievements({
            cars: delivery.cars,
            garageTier: s.garageTier,
            divisionIndex: dl.divisionIndex,
            trophies: dl.trophies,
            totalCareerWins: s.totalCareerWins,
            unlockedCalendarWeeks: nextWeeks,
          });
          const ach = mergeAchievements(s.unlockedAchievements, stateAchs);
          return {
            money: s.money + sales.earned + dl.bonusMoney,
            day: nextDay,
            timeOfDay: 'morning',
            mustSleep: false,
            weather: nextWeather,
            drivingBanAlcohol: false,
            fiilis: nextFokus,
            unlockedCalendarWeeks: nextWeeks,
            unlockedAchievements: ach.next,
            streetRaceDay: streetRoll.streetRaceDay,
            streetRacesLeftToday: streetRoll.streetRacesLeftToday,
            pendingSmsAlert: streetRoll.pendingSmsAlert,
            morningPopup: {
              day: nextDay,
              weather: nextWeather,
              summaryLines,
            },
            season: dl.season,
            seasonEndDay: dl.seasonEndDay,
            divisionIndex: dl.divisionIndex,
            raceInSeason: dl.raceInSeason,
            playerPoints: dl.playerPoints,
            playerSeasonWins: dl.playerSeasonWins,
            trophies: dl.trophies,
            rivals: dl.rivals,
            seasonSummary: dl.seasonSummary ?? s.seasonSummary,
            cars: delivery.cars,
            ownedParts: wb.ownedParts,
            workbenchJobs: wb.remainingJobs,
            unseenNewPartsCount:
              s.unseenNewPartsCount +
              (delivery.ownedParts.length - s.ownedParts.length) +
              wb.finishedNames.length,
            activeCarId: s.activeCarId ?? delivery.cars[0]?.instanceId ?? null,
            pendingDeliveries: delivery.remaining,
            playerListings: sales.remaining,
            marketplaceListings: generateMarketplaceListings(nextDay),
            rotiListings: generateRotiListings(nextDay),
            verkkoautoListings: generateVerkkoautoListings(nextDay),
            toastMessage: `Hyvää huomenta! Uusi aamu.${warnMsg}${evMsg}${saleMsg}${pkgMsg}`,
          };
        });
      },

      eatAtHome: (meal) => {
        const state = get();
        if (meal === 'coffee') {
          if (state.lastCoffeeDay >= state.day) {
            set({
              toastMessage: 'Olet jo juonut päivän Talli Mokkasi (1 kuppi / päivä)! Huomenna taas.',
            });
            return;
          }
          triggerUiFx({
            kind: 'drink_coffee',
            title: 'SLURP!',
            subtitle: 'Talli Mokkaa Liipolassa (+12 % Fokus • ⏱ +1 jakso)',
          });
          const t = advanceTimeSlot(state.day, state.timeOfDay, 1);
          const nextWeather = t.dayChanged ? rollWeather() : state.weather;
          set({
            day: t.day,
            timeOfDay: t.timeOfDay,
            weather: nextWeather,
            unlockedCalendarWeeks: unlockCalendarWeekForDay(state.unlockedCalendarWeeks, t.day),
            fiilis: t.allNighter ? 0 : Math.min(100, state.fiilis + 12),
            lastCoffeeDay: state.day,
            morningPopup: t.allNighter ? buildAllNighterPopup(t.day, nextWeather) : state.morningPopup,
            toastMessage: t.allNighter
              ? '⚠️ Valvoit aamuun asti kahvilla! Fokus tippui 0 %:iin!'
              : 'Kupillinen Talli Mokkaa Liipolan keittiössä (+12 % Fokus, ⏱ +1 jakso)!',
          });
          return;
        }
        if (meal === 'pizza') {
          if (state.money < 15) {
            set({ toastMessage: 'Mikropizza maksaa 15 €!' });
            return;
          }
          triggerUiFx({
            kind: 'eat',
            title: 'NOM NOM!',
            subtitle: 'Mikropizza & makaronilaatikko (+28 % Fokus)',
          });
          const t = advanceTimeSlot(state.day, state.timeOfDay, 1);
          const nextWeather = t.dayChanged ? rollWeather() : state.weather;
          set({
            money: state.money - 15,
            day: t.day,
            timeOfDay: t.timeOfDay,
            weather: nextWeather,
            fiilis: t.allNighter ? 0 : Math.min(100, state.fiilis + 28),
            morningPopup: t.allNighter ? buildAllNighterPopup(t.day, nextWeather) : state.morningPopup,
            toastMessage: t.allNighter
              ? '⚠️ Valvoit läpi yön! Fokus tippui 0 %:iin!'
              : 'Makaronilaatikko & mikropizza ääntä kohti (+28 % Fokus)!',
          });
          return;
        }
        // steak
        if (state.money < 35) {
          set({ toastMessage: 'Kunnon pihviateria maksaa 35 €!' });
          return;
        }
        triggerUiFx({
          kind: 'eat',
          title: 'HERKULLISTA!',
          subtitle: 'Kunnon pihviateria • Fokus 100 %!',
        });
        const t = advanceTimeSlot(state.day, state.timeOfDay, 1);
        const nextWeatherSteak = t.dayChanged ? rollWeather() : state.weather;
        set({
          money: state.money - 35,
          day: t.day,
          timeOfDay: t.timeOfDay,
          weather: nextWeatherSteak,
          fiilis: t.allNighter ? 0 : 100,
          saunaBuffActive: false,
          morningPopup: t.allNighter ? buildAllNighterPopup(t.day, nextWeatherSteak) : state.morningPopup,
          toastMessage: t.allNighter
            ? '⚠️ Valvoit läpi yön! Fokus tippui 0 %:iin!'
            : 'Kunnolla safkaa ja kylmä energiajuoma! Fokus palautettu 100 %!',
        });
      },

      readCarMagazine: () => {
        const state = get();
        const currentWeek = Math.floor((state.day - 1) / 7) + 1;
        if (state.lastMagazineWeek >= currentWeek) {
          set({
            toastMessage: 'Olet jo lukenut tämän viikon autolehden! Uusi numero ilmestyy ensi maanantaina.',
          });
          return;
        }
        const tip = KILPIAINEN_RUMORS[Math.floor(Math.random() * KILPIAINEN_RUMORS.length)];
        const adv = advanceTimeSlot(state.day, state.timeOfDay, state.timeOfDay === 'night' ? 0 : 1);

        // Roll a juicy weekly reward from V8- / GTi-Magazine!
        const roll = Math.random();
        let nextCoupon = state.magazineCoupon;
        let nextSideBet = state.activeSideBet;
        let nextFiilis = Math.min(100, state.fiilis + 18);
        let nextSaunaBuff = state.saunaBuffActive;
        let rewardText = '';

        if (roll < 0.34) {
          nextCoupon = 'kujala_25';
          rewardText = '🎟️ KUPONKI LÖYTYI: -25 % alennus seuraavasta osasta tai koneistuksesta Kujalassa!';
        } else if (roll < 0.64) {
          nextCoupon = 'free_fuel';
          rewardText = '⛽ KUPONKI LÖYTYI: Ilmainen tankkaus (myös E85 / Nitro!) Möysän PREssolla!';
        } else if (roll < 0.85) {
          const bigBet = generateSideBet(state.divisionIndex);
          bigBet.stake = Math.round((bigBet.stake * 1.5) / 50) * 50;
          bigBet.taunt = '"Lehden lukijakilpailu: Voita haastaja Vesivehmaalla ja nappaa korotettu potti!"';
          nextSideBet = bigBet;
          rewardText = `🏁 LEHDEN ERIKOISHAASTE: ${bigBet.rivalName} Vesivehmaalla (+${bigBet.stake} € potti)!`;
        } else {
          nextFiilis = 100;
          nextSaunaBuff = false;
          rewardText = '🔥 PRO-SÄÄTÖARTIKKELI: Fokus täyteen 100 % seuraavaan vetoon!';
        }

        triggerUiFx({
          kind: 'magazine',
          title: 'VIIKON LEHTI!',
          subtitle: 'BTi- & Kasi-Pörinä -vinkit ja etukuponki!',
        });
        set({
          lastMagazineWeek: currentWeek,
          magazinesRead: state.magazinesRead + 1,
          magazineCoupon: nextCoupon,
          lastMagazineRewardText: rewardText,
          activeSideBet: nextSideBet,
          fiilis: nextFiilis,
          saunaBuffActive: nextSaunaBuff,
          lastRumor: tip,
          timeOfDay: adv.timeOfDay,
          toastMessage: `Viikon autolehti luettu (⏱ +1 jakso)! ${rewardText}`,
        });
      },

      startSeasonRace: () => {
        const state = get();
        if (state.drivingBanAlcohol) {
          set({ toastMessage: 'Ajo-esto päällä (otit olutta)! Nuku yö yli Kilpiäisten terassilla.' });
          return false;
        }
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) {
          set({ toastMessage: 'Sinulla ei ole autoa! Käy ensin Launeen Autokaupassa.' });
          return false;
        }
        if (car.fuel < 4) {
          const isEv = getCarModel(car.modelId).engineType === 'electric';
          set({
            toastMessage: isEv
              ? 'Akku on lopussa! Käy pikalataamassa Möysän PREssolla.'
              : 'Bensa on lopussa! Käy tankkaamassa Möysän PREssolla.',
          });
          return false;
        }
        const brokenSeason = getCarBrokenReason(car, state.day);
        if (brokenSeason) {
          set({ toastMessage: brokenSeason });
          return false;
        }

        const div = DIVISIONS[state.divisionIndex];
        const specs = computeCarSpecs(car, WEATHER_DATA[state.weather]);
        const elig = checkDivisionEligibility(specs, div);
        if (!elig.allowed) {
          set({
            toastMessage: `${elig.reason} Säädä tehoja Sopenkorvessa, vaihda autoa tai aja vapaassa katukisassa!`,
          });
          return false;
        }
        const rival = state.rivals[state.raceInSeason % state.rivals.length];
        set({
          activeRace: {
            mode: 'season',
            rivalId: rival.id,
            rivalName: rival.name,
            rivalAvatar: rival.avatar ?? 'lippalakki_takapiiska',
            rivalAvatarBg: rival.avatarBg ?? '#f59e0b',
            rivalCarName: rival.carName,
            rivalCarModelId: rival.carModelId ?? 'lada_1200l',
            rivalColor: rival.color,
            rivalBodyStyle: rival.bodyStyle,
            rivalEngineType: rival.engineType,
            rivalTargetEt: rival.targetEt,
            rivalTargetTrapKmh: rival.targetTrapKmh,
            rivalReactionRange: rival.reactionRange,
            stakeOrPrize: div.winPrize,
          },
        });
        return true;
      },

      startTestRun: () => {
        const state = get();
        if (state.drivingBanAlcohol) {
          set({ toastMessage: 'Ajo-esto päällä (otit olutta)! Nuku yö yli Kilpiäisten terassilla.' });
          return false;
        }
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) {
          set({ toastMessage: 'Sinulla ei ole autoa! Käy ensin Launeen Autokaupassa.' });
          return false;
        }
        if (car.fuel < 3) {
          const isEv = getCarModel(car.modelId).engineType === 'electric';
          set({
            toastMessage: isEv
              ? 'Akku tyhjä! Pikalataa Möysän PREssolla.'
              : 'Tankki tyhjä! Tankkaa Möysän PREssolla.',
          });
          return false;
        }
        const brokenTest = getCarBrokenReason(car, state.day);
        if (brokenTest) {
          set({ toastMessage: brokenTest });
          return false;
        }
        const div = DIVISIONS[state.divisionIndex];
        const rival = state.rivals[0];
        set({
          activeRace: {
            mode: 'test',
            rivalName: 'Kello / Testiveto',
            rivalAvatar: rival.avatar ?? 'liekki_kypara',
            rivalAvatarBg: '#64748b',
            rivalCarName: rival.carName,
            rivalCarModelId: rival.carModelId ?? 'lada_1200l',
            rivalColor: '#64748b',
            rivalBodyStyle: rival.bodyStyle,
            rivalEngineType: rival.engineType,
            rivalTargetEt: Number(((div.etRange[0] + div.etRange[1]) / 2).toFixed(2)),
            rivalTargetTrapKmh: rival.targetTrapKmh,
            rivalReactionRange: [0.22, 0.35],
            stakeOrPrize: 120,
          },
        });
        return true;
      },

      startSideBetRace: () => {
        const state = get();
        if (!state.activeSideBet) return false;
        if (state.drivingBanAlcohol) {
          set({ toastMessage: 'Ajo-esto päällä (otit olutta)! Nuku yö yli ennen haasteajoa.' });
          return false;
        }
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) {
          set({ toastMessage: 'Osta ensin auto Launeelta!' });
          return false;
        }
        if (car.fuel < 4) {
          const isEv = getCarModel(car.modelId).engineType === 'electric';
          set({
            toastMessage: isEv
              ? 'Pikalataa ensin Möysän PREssolla!'
              : 'Tankkaa ensin Möysän PREssolla!',
          });
          return false;
        }
        const brokenSide = getCarBrokenReason(car, state.day);
        if (brokenSide) {
          set({ toastMessage: brokenSide });
          return false;
        }
        const bet = state.activeSideBet;
        set({
          activeRace: {
            mode: 'sidebet',
            rivalName: bet.rivalName,
            rivalAvatar: bet.avatar ?? 'lippalakki_takapiiska',
            rivalAvatarBg: bet.avatarBg ?? '#f59e0b',
            rivalCarName: bet.carName,
            rivalCarModelId: bet.carModelId ?? 'lada_1200l',
            rivalColor: bet.color,
            rivalBodyStyle: bet.bodyStyle,
            rivalEngineType: bet.engineType,
            rivalTargetEt: bet.targetEt,
            rivalTargetTrapKmh: bet.targetTrapKmh,
            rivalReactionRange: [0.16, 0.32],
            stakeOrPrize: bet.stake,
          },
        });
        return true;
      },

      dismissSmsAlert: () => set({ pendingSmsAlert: null }),
      dismissMorningPopup: () => set({ morningPopup: null }),

      startStreetRace: (stake) => {
        const state = get();
        if (state.streetRaceDay !== state.day || state.streetRacesLeftToday <= 0) {
          set({ toastMessage: 'Tänä yönä ei ole enää katukisalähtöjä jäljellä!' });
          return false;
        }
        if (state.drivingBanAlcohol) {
          set({ toastMessage: 'Ajo-esto päällä (otit olutta)! Et voi osallistua katukisoihin.' });
          return false;
        }
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) {
          set({ toastMessage: 'Tarvitset oman auton katukisoihin! Käy Launeella.' });
          return false;
        }
        if (car.fuel < 4) {
          const isEv = getCarModel(car.modelId).engineType === 'electric';
          set({
            toastMessage: isEv
              ? 'Pikalataa ensin Möysän PREssolla!'
              : 'Tankkaa ensin Möysän PREssolla!',
          });
          return false;
        }
        const brokenStreet = getCarBrokenReason(car, state.day);
        if (brokenStreet) {
          set({ toastMessage: brokenStreet });
          return false;
        }
        const cleanStake = Math.max(100, Math.round(stake));
        if (state.money < cleanStake) {
          set({ toastMessage: `Rahat eivät riitä ${cleanStake.toLocaleString('fi-FI')} € panokseen!` });
          return false;
        }
        const streetRival = generateSingleRival(state.divisionIndex, 3, 5, true, new Set());
        set({
          money: state.money - cleanStake,
          streetRacesLeftToday: state.streetRacesLeftToday - 1,
          activeRace: {
            mode: 'sidebet',
            venue: 'street',
            rivalName: `${streetRival.name} (Yökatukisa)`,
            rivalAvatar: streetRival.avatar,
            rivalAvatarBg: streetRival.avatarBg,
            rivalCarName: streetRival.carName,
            rivalCarModelId: streetRival.carModelId,
            rivalColor: streetRival.color,
            rivalBodyStyle: streetRival.bodyStyle,
            rivalEngineType: streetRival.engineType,
            rivalTargetEt: streetRival.targetEt,
            rivalTargetTrapKmh: streetRival.targetTrapKmh,
            rivalReactionRange: streetRival.reactionRange,
            stakeOrPrize: cleanStake * 2,
          },
        });
        return true;
      },

      claimHarborCruising: () => {
        const state = get();
        if (state.lastCruisingDay >= state.day) {
          set({ toastMessage: 'Kävit jo tänään Sataman Cruisingissa!' });
          return false;
        }
        if (state.cars.length === 0) {
          set({ toastMessage: 'Hanki ensin oma auto jota esitellä satamassa!' });
          return false;
        }
        const activeCar = state.cars.find((c) => c.instanceId === state.activeCarId) ?? state.cars[0];
        const brokenCruising = getCarBrokenReason(activeCar, state.day);
        if (brokenCruising) {
          set({ toastMessage: `Et pääse satamaan rikkoutuneella autolla! ${brokenCruising}` });
          return false;
        }
        // Scale Cruising bonus strongly by car Showiness (Näyttävyys 0..100)!
        const specs = computeCarSpecs(activeCar, WEATHER_DATA[state.weather], state.timeOfDay);
        const show = specs.showiness;
        // Rusty cheap car (~10-20): 120-200 € | Mid tuned (~50): 650 € | Rare show car (~85-100): 2500-4500 €!
        const payout = Math.round((110 + Math.pow(show / 10, 2.55) * 12) / 10) * 10;
        const adv = advanceTimeSlot(state.day, state.timeOfDay, 1);
        const nextWeather = adv.dayChanged ? rollWeather() : state.weather;
        triggerUiFx({
          kind: 'cruising',
          title: 'SHOWTIME!',
          subtitle: `Näyttävyys ${show}/100 • +${payout.toLocaleString('fi-FI')} €`,
        });
        const crowdNote =
          show >= 80
            ? 'Yleisö räjähti suosionosoituksiin! Harvinainen helmi keräsi jättiyleisön!'
            : show >= 50
              ? 'Komea kalusto kiinnosti harrastajia ja kuvia otettiin ahkerasti.'
              : 'Pientä ruostetta ja kulumaa, mutta aina satamassa pari fania löytyy.';
        set({
          money: state.money + payout,
          day: adv.day,
          timeOfDay: adv.timeOfDay,
          weather: nextWeather,
          unlockedCalendarWeeks: unlockCalendarWeekForDay(state.unlockedCalendarWeeks, adv.day),
          fiilis: adv.allNighter ? 0 : Math.max(10, state.fiilis - 6),
          morningPopup: adv.allNighter ? buildAllNighterPopup(adv.day, nextWeather) : state.morningPopup,
          lastCruisingDay: state.day,
          toastMessage: adv.allNighter
            ? `⚠️ Cruisailit aamuun asti nukkumatta! +${payout.toLocaleString('fi-FI')} €, mutta Fokus tippui 0 %:iin!`
            : `Sataman Cruising (Näyttävyys ${show}/100): +${payout.toLocaleString('fi-FI')} €! ${crowdNote}`,
        });
        return true;
      },

      completeRace: (result) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) {
          set({ activeRace: null });
          return;
        }

        const div = DIVISIONS[state.divisionIndex];
        const todayEvent = getEventForDay(state.day);
        const prizeMult =
          todayEvent?.type === 'vesivehmaa_gp' || todayEvent?.type === 'paijat_championship'
            ? 2.0
            : 1.0;
        const sponsorMult = todayEvent?.type === 'paijat_championship' ? 1.5 : 1.0;
        const sideBetMult = todayEvent?.type === 'laune_cruising' ? 1.5 : 1.0;

        let prizeMoney = 0;
        let sponsorMoney = 0;
        let nextSponsor = state.activeSponsor;

        if (result.mode === 'season') {
          prizeMoney = Math.round((result.playerWon ? div.winPrize : div.participationPrize) * prizeMult);
          if (state.activeSponsor) {
            const contract = SPONSORS.find((s) => s.id === state.activeSponsor?.contractId);
            if (contract) {
              sponsorMoney = Math.round(
                (contract.raceStipend + (result.playerWon ? contract.winBonus : 0)) * sponsorMult
              );
            }
            const left = state.activeSponsor.racesRemaining - 1;
            nextSponsor = left > 0 ? { ...state.activeSponsor, racesRemaining: left } : null;
          }
        } else if (result.mode === 'sidebet') {
          prizeMoney = result.playerWon
            ? Math.round((state.activeRace?.stakeOrPrize ?? 300) * sideBetMult)
            : 0;
        } else {
          prizeMoney = result.playerWon ? 120 : 50;
        }

        const isNewRecord =
          result.playerQuarterEt !== null &&
          (car.bestEt === null || result.playerQuarterEt < car.bestEt);

        const updatedCarsBase = state.cars.map((c) => {
          if (c.instanceId !== car.instanceId) return c;
          const isEv = getCarModel(c.modelId).engineType === 'electric';
          const curFluids = c.fluids ?? createDefaultFluids();
          const degradeFluid = (fl: typeof curFluids.engineOil) => ({
            ...fl,
            condition: Math.max(0, Math.round(fl.condition - (fl.grade === 'ester_race' ? 4 : fl.grade === 'synthetic' ? 6 : 9))),
            ceramicRacesLeft: Math.max(0, fl.ceramicRacesLeft - 1),
          });
          return {
            ...c,
            fuel: Math.max(0, Number((c.fuel - result.fuelUsed).toFixed(1))),
            nosBottles: Math.max(0, Math.round(c.nosBottles - result.nosUsed)),
            fluids: isEv
              ? {
                  ...curFluids,
                  diffOil: degradeFluid(curFluids.diffOil),
                }
              : {
                  engineOil: degradeFluid(curFluids.engineOil),
                  gearboxOil: degradeFluid(curFluids.gearboxOil),
                  diffOil: degradeFluid(curFluids.diffOil),
                },
            condition: {
              engine:
                result.mechanicalFailure === 'engine'
                  ? 0
                  : Math.max(0, Math.round(c.condition.engine - (isEv ? 0 : result.engineWear))),
              gearbox:
                result.mechanicalFailure === 'gearbox'
                  ? 0
                  : Math.max(0, Math.round(c.condition.gearbox - (isEv ? 0 : result.gearboxWear))),
              diff:
                result.mechanicalFailure === 'diff'
                  ? 0
                  : Math.max(0, Math.round((c.condition.diff ?? 100) - (result.diffWear ?? 2))),
              tires:
                result.mechanicalFailure === 'tires'
                  ? 0
                  : Math.max(0, Math.round(c.condition.tires - result.tireWear)),
              evBattery: isEv
                ? result.mechanicalFailure === 'ev_battery'
                  ? 0
                  : Math.max(0, Math.round((c.condition.evBattery ?? 100) - (result.engineWear || 2)))
                : c.condition.evBattery,
              evInverter: isEv
                ? result.mechanicalFailure === 'ev_inverter'
                  ? 0
                  : Math.max(0, Math.round((c.condition.evInverter ?? 100) - (result.gearboxWear || 2)))
                : c.condition.evInverter,
              evMotor: isEv
                ? result.mechanicalFailure === 'ev_motor'
                  ? 0
                  : Math.max(0, Math.round((c.condition.evMotor ?? 100) - (result.engineWear || 2)))
                : c.condition.evMotor,
            },
            bestEt: isNewRecord ? result.playerQuarterEt : c.bestEt,
            bestTrapKmh:
              result.playerTrapKmh > (c.bestTrapKmh ?? 0) ? result.playerTrapKmh : c.bestTrapKmh,
            totalDistanceKm: Number(((c.totalDistanceKm ?? 0) + 0.402).toFixed(3)),
            racesRun: c.racesRun + 1,
            wins: (c.wins ?? 0) + (result.mode !== 'test' && result.playerWon ? 1 : 0),
            losses: (c.losses ?? 0) + (result.mode !== 'test' && !result.playerWon ? 1 : 0),
          };
        });

        let updatedCars = updatedCarsBase;
        let nextBracket = state.activeKukonkoivuBracket;
        let nextKkCompleted = state.kukonkoivuCompletedSeries;
        let nextBonusSlots = state.bonusGarageSlots;
        let nextWheelSpins = state.pendingWheelSpins;
        let kkToastNote = '';

        if (result.mode === 'kukonkoivu' && state.activeKukonkoivuBracket) {
          const resolved = resolveKukonkoivuRound(state.activeKukonkoivuBracket, result.playerWon);
          nextBracket = resolved;
          if (resolved.wonTournament) {
            const ser = KUKONKOIVU_SERIES.find((s) => s.id === resolved.seriesId);
            if (ser) {
              prizeMoney = ser.prizeCash;
              if (!nextKkCompleted.includes(ser.id)) {
                nextKkCompleted = [...nextKkCompleted, ser.id];
                const secretCar = createOwnedCarFromModel(ser.secretCarModelId);
                updatedCars = [...updatedCars, secretCar];
                nextBonusSlots += 1;
                kkToastNote = `🏆 KUKONKOIVU VOITETTU! Salainen auto (${getCarModel(ser.secretCarModelId).name}) + 1 tallipaikka + Onnenpyörä!`;
              } else {
                kkToastNote = `🏆 KUKONKOIVU VOITETTU UUDELLEEN! +${ser.prizeCash.toLocaleString('fi-FI')} € + Onnenpyörä!`;
              }
              nextWheelSpins += 1;
            }
          } else if (result.playerWon) {
            prizeMoney = 350;
          }
        }

        let nextPlayerPoints = state.playerPoints;
        let nextPlayerWins = state.playerSeasonWins;
        let nextRaceInSeason = state.raceInSeason;
        let nextRivals = state.rivals;
        let nextDivisionIndex = state.divisionIndex;
        let nextSeason = state.season;
        let nextSeasonEndDay = state.seasonEndDay || state.day + SEASON_LENGTH_DAYS - 1;
        let nextTrophies = state.trophies;
        let seasonSummary: SeasonSummaryModal | null = null;
        let seasonBonus = 0;

        if (result.mode === 'season') {
          nextPlayerPoints += result.playerWon ? 10 : 3;
          if (result.playerWon) nextPlayerWins += 1;
          nextRaceInSeason += 1;

          // Simulate AI rival points for the round
          nextRivals = state.rivals.map((r) => {
            if (r.id === state.activeRace?.rivalId) {
              return {
                ...r,
                points: r.points + (result.playerWon ? 3 : 10),
                wins: r.wins + (result.playerWon ? 0 : 1),
              };
            }
            const wonOtherHeat = Math.random() < 0.5;
            return {
              ...r,
              points: r.points + (wonOtherHeat ? 10 : 3),
              wins: r.wins + (wonOtherHeat ? 1 : 0),
            };
          });

          // Check if season completed
          if (nextRaceInSeason >= div.racesPerSeason) {
            const standings = [
              { id: 'player', points: nextPlayerPoints },
              ...nextRivals.map((r) => ({ id: r.id, points: r.points })),
            ].sort((a, b) => b.points - a.points);
            const rank = standings.findIndex((s) => s.id === 'player') + 1;

            let outcome: SeasonSummaryModal['outcome'] = 'stayed';
            if (rank <= 2) {
              if (state.divisionIndex === DIVISIONS.length - 1) {
                outcome = 'champion';
                nextTrophies += 1;
                seasonBonus = div.seasonBonus1st;
              } else {
                outcome = 'promoted';
                nextDivisionIndex = Math.min(DIVISIONS.length - 1, state.divisionIndex + 1);
                if (rank === 1) nextTrophies += 1;
                seasonBonus = rank === 1 ? div.seasonBonus1st : Math.round(div.seasonBonus1st * 0.5);
              }
            } else if (rank >= standings.length - 1 && state.divisionIndex > 0) {
              outcome = 'relegated';
              nextDivisionIndex = Math.max(0, state.divisionIndex - 1);
            }

            seasonSummary = {
              seasonNumber: state.season,
              divisionName: div.name,
              finalRank: rank,
              outcome,
              bonusMoney: seasonBonus,
              newDivisionName: DIVISIONS[nextDivisionIndex].name,
            };

            nextSeason += 1;
            nextSeasonEndDay = state.day + SEASON_LENGTH_DAYS;
            nextRaceInSeason = 0;
            nextPlayerPoints = 0;
            nextPlayerWins = 0;
            nextRivals = generateRivalsForDivision(nextDivisionIndex, state.prestigeLevel);
            if (outcome === 'promoted' || outcome === 'champion') {
              nextWheelSpins += 1;
            }
          }
        }

        // All driving drains Fokus (win = -10%, loss = -14%, breakdown = -18%)
        const fiilisDelta =
          result.mechanicalFailure !== 'none' ? -18 : result.playerWon ? -10 : -14;
        // During an underground street race night with races still remaining, stay in the same night so all 3 heats can be run!
        const keepSameStreetNight =
          state.activeRace?.venue === 'street' && state.streetRacesLeftToday > 0;
        const adv = keepSameStreetNight
          ? { day: state.day, timeOfDay: 'night' as TimeOfDay, dayChanged: false, allNighter: false }
          : advanceTimeSlot(state.day, state.timeOfDay, 1);
        if (adv.dayChanged && !seasonSummary) {
          const dl = resolveSeasonDeadline(
            {
              season: nextSeason,
              seasonEndDay: nextSeasonEndDay,
              divisionIndex: nextDivisionIndex,
              raceInSeason: nextRaceInSeason,
              playerPoints: nextPlayerPoints,
              playerSeasonWins: nextPlayerWins,
              trophies: nextTrophies,
              rivals: nextRivals,
            },
            adv.day
          );
          if (dl.triggered) {
            nextSeason = dl.season;
            nextSeasonEndDay = dl.seasonEndDay;
            nextDivisionIndex = dl.divisionIndex;
            nextRaceInSeason = dl.raceInSeason;
            nextPlayerPoints = dl.playerPoints;
            nextPlayerWins = dl.playerSeasonWins;
            nextTrophies = dl.trophies;
            nextRivals = dl.rivals;
            seasonBonus += dl.bonusMoney;
            seasonSummary = dl.seasonSummary;
          }
        }
        const delivery = adv.dayChanged
          ? applyArrivedDeliveries(updatedCars, state.pendingDeliveries, adv.day, state.ownedParts)
          : {
              cars: updatedCars,
              ownedParts: state.ownedParts,
              remaining: state.pendingDeliveries,
              arrivedNames: [],
            };
        const sales = adv.dayChanged
          ? processPlayerSales(state.playerListings)
          : { remaining: state.playerListings, earned: 0, soldTitles: [] };

        const nextWeatherForRace = adv.dayChanged ? rollWeather() : state.weather;
        const allNighterRace = adv.allNighter;
        const nextFokusAfterRace = allNighterRace
          ? 0
          : Math.max(10, Math.min(100, state.fiilis + fiilisDelta));
        const nextTotalWins = state.totalCareerWins + (result.playerWon ? 1 : 0);
        const nextWeeksAfterRace = unlockCalendarWeekForDay(state.unlockedCalendarWeeks, adv.day);
        const raceEventAchs: string[] = [];
        if (result.playerWon) raceEventAchs.push('first_win');
        if (result.playerWon && result.mode === 'sidebet') raceEventAchs.push('sidebet_win');
        if (result.playerWon && state.activeRace?.venue === 'street') raceEventAchs.push('street_race_win');
        if (!result.falseStart && result.playerRt > 0 && result.playerRt < 0.08) {
          raceEventAchs.push('perfect_rt');
        }
        const stateAchsRace = collectStateAchievements({
          cars: delivery.cars,
          garageTier: state.garageTier,
          divisionIndex: nextDivisionIndex,
          trophies: nextTrophies,
          totalCareerWins: nextTotalWins,
          unlockedCalendarWeeks: nextWeeksAfterRace,
        });
        const raceAch = mergeAchievements(state.unlockedAchievements, [
          ...stateAchsRace,
          ...raceEventAchs,
          ...(result.mechanicalFailure !== 'none' ? ['breakdown_survivor'] : []),
          ...(state.cars.some((c) => c.instanceId === state.activeCarId && computeCarSpecs(c).wrongFuel)
            ? ['wrong_fuel_oops']
            : []),
        ]);

        const unlockedKukonkoivuNow = !state.kukonkoivuUnlocked && nextDivisionIndex >= 3;
        const nextKukonkoivuUnlocked = state.kukonkoivuUnlocked || nextDivisionIndex >= 3;
        if (result.mode === 'kukonkoivu' && nextBracket?.wonTournament) {
          nextTrophies += 1;
        }

        set({
          money: state.money + prizeMoney + sponsorMoney + seasonBonus + sales.earned,
          day: adv.day,
          timeOfDay: adv.timeOfDay,
          mustSleep: false,
          weather: nextWeatherForRace,
          cars: delivery.cars,
          ownedParts: delivery.ownedParts,
          pendingDeliveries: delivery.remaining,
          playerListings: sales.remaining,
          marketplaceListings: adv.dayChanged
            ? generateMarketplaceListings(adv.day)
            : state.marketplaceListings,
          rotiListings: adv.dayChanged ? generateRotiListings(adv.day) : state.rotiListings,
          verkkoautoListings: adv.dayChanged
            ? generateVerkkoautoListings(adv.day)
            : state.verkkoautoListings,
          activeSponsor: nextSponsor,
          activeSideBet: result.mode === 'sidebet' ? null : state.activeSideBet,
          saunaBuffActive: false,
          fiilis: nextFokusAfterRace,
          totalCareerWins: nextTotalWins,
          unlockedCalendarWeeks: nextWeeksAfterRace,
          unlockedAchievements: raceAch.next,
          kukonkoivuUnlocked: nextKukonkoivuUnlocked,
          kukonkoivuUnlockModalOpen: unlockedKukonkoivuNow ? true : state.kukonkoivuUnlockModalOpen,
          kukonkoivuCompletedSeries: nextKkCompleted,
          activeKukonkoivuBracket: nextBracket,
          bonusGarageSlots: nextBonusSlots,
          pendingWheelSpins: nextWheelSpins,
          hasBeatenGame:
            state.hasBeatenGame || seasonSummary?.outcome === 'champion',
          morningPopup: allNighterRace
            ? buildAllNighterPopup(adv.day, nextWeatherForRace)
            : state.morningPopup,
          playerPoints: nextPlayerPoints,
          playerSeasonWins: nextPlayerWins,
          raceInSeason: nextRaceInSeason,
          rivals: nextRivals,
          divisionIndex: nextDivisionIndex,
          season: nextSeason,
          seasonEndDay: nextSeasonEndDay,
          trophies: nextTrophies,
          seasonSummary,
          activeRace: null,
          toastMessage:
            kkToastNote ||
            (delivery.arrivedNames.length > 0
              ? `Postipaketti saapui & asennettiin: ${delivery.arrivedNames.join(', ')}!`
              : state.toastMessage),
          lastRaceResult: {
            ...result,
            prizeMoney,
            sponsorMoney,
            newRecord: isNewRecord,
          },
        });
      },

      dismissRaceResult: () => set({ lastRaceResult: null }),

      acceptCourierJob: (cityId) => {
        const state = get();
        const currentWeek = Math.floor((state.day - 1) / 7) + 1;
        if (state.lastCourierWeek >= currentWeek) {
          set({
            toastMessage:
              'Olet jo ajanut tämän viikon kuriirikeikan! Uudet 2 keikkaa avautuvat ensi maanantaina.',
          });
          return;
        }
        const city = getCityById(cityId);
        if (!city) return;
        if (state.divisionIndex < city.minDivisionIndex) {
          set({
            toastMessage: `🔒 ${city.name}-kuriirikeikka avautuu vasta ${5 - city.minDivisionIndex}. divisioonassa!`,
          });
          return;
        }
        set({
          activeCourierCityId: city.id,
          toastMessage: `📦 Kuriirikeikka otettu: ${city.name} (${city.distanceKm} km) — palkkio ${city.rewardEur.toLocaleString('fi-FI')} €!`,
        });
      },

      cancelCourierJob: () => {
        set({
          activeCourierCityId: null,
          toastMessage: 'Kuriirikeikka peruttu.',
        });
      },

      recordE75Run: ({
        topSpeedKmh,
        distanceKm,
        fuelLeft,
        nosRemainingPct,
        refuelSpent,
        deliveredCourierCityId,
        reachedEndOfRoad,
        direction,
      }) => {
        set((s) => {
          const car = s.cars.find((c) => c.instanceId === s.activeCarId);
          if (!car) return { currentLocation: 'map' };
          const prevBest = car.bestTopSpeedKmh ?? 0;
          const isNewBest = topSpeedKmh > prevBest;
          const deliveredCity = deliveredCourierCityId ? getCityById(deliveredCourierCityId) : undefined;
          const courierReward = deliveredCity ? deliveredCity.rewardEur : 0;
          const drivenKm = Math.max(0, distanceKm ?? 0);

          const updatedCars = s.cars.map((c) =>
            c.instanceId === car.instanceId
              ? {
                  ...c,
                  fuel: Math.max(0, Number(fuelLeft.toFixed(2))),
                  nosBottles: Math.max(0, Math.min(100, Math.round(nosRemainingPct))),
                  bestTopSpeedKmh: isNewBest ? topSpeedKmh : prevBest || null,
                  totalDistanceKm: Number(((c.totalDistanceKm ?? 0) + drivenKm).toFixed(2)),
                }
              : c
          );

          // Courier gigs always take a full day! Regular E75 pulls take 1 time slot.
          const adv = deliveredCity
            ? { day: s.day + 1, timeOfDay: 'morning' as TimeOfDay, dayChanged: true, allNighter: false }
            : advanceTimeSlot(s.day, s.timeOfDay, 1);
          const nextWeather = adv.dayChanged ? rollWeather() : s.weather;
          const delivery = adv.dayChanged
            ? applyArrivedDeliveries(updatedCars, s.pendingDeliveries, adv.day, s.ownedParts)
            : { cars: updatedCars, ownedParts: s.ownedParts, remaining: s.pendingDeliveries, arrivedNames: [] };
          const sales = adv.dayChanged
            ? processPlayerSales(s.playerListings)
            : { remaining: s.playerListings, earned: 0, soldTitles: [] };
          const nextMoney = Math.max(0, s.money - refuelSpent + courierReward + sales.earned);
          const allNighter = adv.allNighter;
          const nextWeeks = unlockCalendarWeekForDay(s.unlockedCalendarWeeks, adv.day);

          const e75Achs: string[] = [];
          if (topSpeedKmh >= 140) e75Achs.push('speed_over_120');
          if (topSpeedKmh >= 200) e75Achs.push('speed_200');
          if (topSpeedKmh >= 250) e75Achs.push('speed_250');
          if (topSpeedKmh >= 300) e75Achs.push('speed_300');
          if (deliveredCity) e75Achs.push('courier_done');
          if (reachedEndOfRoad && direction === 'south') e75Achs.push('e75_helsinki');
          if (reachedEndOfRoad && direction === 'north') e75Achs.push('e75_rovaniemi');
          const stateAchs = collectStateAchievements({
            cars: delivery.cars,
            garageTier: s.garageTier,
            divisionIndex: s.divisionIndex,
            trophies: s.trophies,
            totalCareerWins: s.totalCareerWins,
            unlockedCalendarWeeks: nextWeeks,
          });
          const ach = mergeAchievements(s.unlockedAchievements, [...stateAchs, ...e75Achs]);

          let toast = isNewBest
            ? `🚀 Uusi Motari-ennätys: ${topSpeedKmh} km/h! (-8 % Fokus • +1 jakso)`
            : `E75 ajo päättyi — huippunopeus ${topSpeedKmh} km/h (-8 % Fokus • +1 jakso).`;
          if (deliveredCity) {
            toast = `📦 Kuriirikeikka ${deliveredCity.name} toimitettu! +${courierReward.toLocaleString('fi-FI')} € (⏱ Koko päivä kului)!`;
          }
          if (allNighter) {
            toast = '⚠️ Et nukkunut yöllä! Päivä vaihtui ja Fokus tippui 0 %:iin!';
          }
          toast += formatAchievementSuffix(ach.newlyUnlocked);

          const currentWeek = Math.floor((s.day - 1) / 7) + 1;
          return {
            money: nextMoney,
            day: adv.day,
            timeOfDay: adv.timeOfDay,
            mustSleep: false,
            weather: nextWeather,
            cars: delivery.cars,
            ownedParts: delivery.ownedParts,
            pendingDeliveries: delivery.remaining,
            playerListings: sales.remaining,
            fiilis: allNighter ? 0 : Math.max(10, s.fiilis - 8),
            unlockedCalendarWeeks: nextWeeks,
            unlockedAchievements: ach.next,
            morningPopup: allNighter ? buildAllNighterPopup(adv.day, nextWeather) : s.morningPopup,
            activeCourierCityId: deliveredCity ? null : s.activeCourierCityId,
            lastCourierWeek: deliveredCity ? currentWeek : s.lastCourierWeek,
            currentLocation: 'map',
            toastMessage: toast,
          };
        });
      },
      dismissSeasonSummary: () => set({ seasonSummary: null }),

      buyUsedListing: (source, listingId) => {
        const state = get();
        const list = source === 'naamakirja' ? state.marketplaceListings : state.rotiListings;
        const item = list.find((l) => l.id === listingId);
        if (!item || item.sold) return false;
        if (state.money < item.price) {
          set({ toastMessage: 'Rahat eivät riitä tähän ilmoitukseen!' });
          return false;
        }

        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (item.kind !== 'fiilis_item' && item.kind !== 'part' && !car) {
          set({ toastMessage: 'Sinulla täytyy olla auto tallissa tälle tuotteelle!' });
          return false;
        }

        let nextCars = state.cars;
        let nextFiilis = state.fiilis;
        let msg = `Ostit: ${item.title}!`;

        if (item.kind === 'fiilis_item') {
          nextFiilis = Math.min(100, state.fiilis + 25);
          msg = `${item.title} haettu! Kuskin Fokus nousi (+25 %)!`;
        } else if (item.kind === 'fuel_canister' && car) {
          const model = getCarModel(car.modelId);
          nextCars = state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? {
                  ...c,
                  fuel: Math.min(model.fuelCapacity, Number((c.fuel + 25).toFixed(1))),
                  fuelGrade: 'E85' as FuelGrade,
                }
              : c
          );
          msg = 'Kaadoit 25 L E85-kisabensaa suoraan tankkiin!';
        } else if (item.kind === 'nos_bottle' && car) {
          if (car.parts.nos === 'none') {
            set({ toastMessage: 'Autossasi ei ole vielä NOS-järjestelmää!' });
            return false;
          }
          nextCars = state.cars.map((c) =>
            c.instanceId === car.instanceId ? { ...c, nosBottles: 100 } : c
          );
          msg = 'Vaihtopullo kiinni — NOS täynnä 100 %!';
        } else if (item.kind === 'part' && item.partCategory && item.partId) {
          const realPart = getPartPriceAndName(item.partCategory, item.partId);
          const isJackpot = Boolean(item.isMystery && realPart.price >= 3500);
          const newItem: OwnedPartItem = {
            id: `part_used_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            category: item.partCategory,
            partId: item.partId,
            boughtFrom: source === 'naamakirja' ? 'Naamakirja' : 'Roti',
          };
          triggerUiFx({
            kind: 'cash',
            title: isJackpot ? '🎰 JÄTTIPOTTI!' : item.isMystery ? '🔍 LÖYTÖ PALJASTUI!' : 'OSA VARASTOON!',
            subtitle: `${realPart.name} • Asenna tallissa!`,
          });
          set({
            money: state.money - item.price,
            ownedParts: [...state.ownedParts, newItem],
            marketplaceListings:
              source === 'naamakirja'
                ? state.marketplaceListings.map((l) =>
                    l.id === listingId ? { ...l, sold: true } : l
                  )
                : state.marketplaceListings,
            rotiListings:
              source === 'roti'
                ? state.rotiListings.map((l) => (l.id === listingId ? { ...l, sold: true } : l))
                : state.rotiListings,
            toastMessage:
              (isJackpot
                ? `🎰 JÄTTIPOTTI! "${item.title}" paljastui osaksi: ${realPart.name} (arvo ${realPart.price.toLocaleString('fi-FI')} €)!`
                : item.isMystery
                  ? `🔍 Löytö paljastui! "${item.title}" oli oikeasti: ${realPart.name} — meni osavarastoon!`
                  : `Ostettu osavarastoon: ${item.title}! Asenna osa omassa tallissa.`),
            unlockedAchievements: item.isMystery
              ? mergeAchievements(state.unlockedAchievements, ['mystery_jackpot']).next
              : state.unlockedAchievements,
          });
          return true;
        }

        const markSold = (arr: UsedPartListing[]) =>
          arr.map((l) => (l.id === listingId ? { ...l, sold: true } : l));

        set({
          money: state.money - item.price,
          cars: nextCars,
          fiilis: nextFiilis,
          marketplaceListings:
            source === 'naamakirja' ? markSold(state.marketplaceListings) : state.marketplaceListings,
          rotiListings: source === 'roti' ? markSold(state.rotiListings) : state.rotiListings,
          toastMessage: msg,
        });
        return true;
      },

      orderForeignPart: (shopName, itemName, partCategory, partId, price, shippingDays) => {
        const state = get();
        if (state.money < price) {
          set({ toastMessage: 'Kortilla ei ole katetta tähän ulkomaantilaukseen!' });
          return false;
        }
        const newPkg: PendingDelivery = {
          id: `pkg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          kind: 'part',
          shopName,
          itemName,
          partCategory,
          partId,
          arrivesOnDay: state.day + shippingDays,
        };
        triggerUiFx({
          kind: 'cash',
          title: 'TILATTU!',
          subtitle: `${itemName} (${shippingDays} pv toimitus)`,
        });
        set({
          money: state.money - price,
          pendingDeliveries: [...state.pendingDeliveries, newPkg],
          toastMessage: `Tilattu (${shopName}): ${itemName}! Saapuu tallin osavarastoon Pv ${newPkg.arrivesOnDay}.`,
        });
        return true;
      },

      orderForeignCar: (shopName, modelId, nativeTitle, shippingDays) => {
        const state = get();
        const model = getCarModel(modelId);
        const garage = getGarageTier(state.garageTier);
        const incomingCars = state.pendingDeliveries.filter((d) => d.kind === 'car').length;
        if (state.cars.length + incomingCars >= garage.capacity) {
          set({
            toastMessage: `Tallisi (${garage.name}) ei mahdu enempää tuontiautoja (${state.cars.length + incomingCars}/${garage.capacity})! Osta isompi talli ensin.`,
          });
          return false;
        }
        if (state.money < model.price) {
          set({ toastMessage: 'Rahat eivät riitä tähän ulkomaantuontiautoon!' });
          return false;
        }
        const newPkg: PendingDelivery = {
          id: `impcar_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          kind: 'car',
          shopName,
          itemName: nativeTitle,
          carModelId: model.id,
          carColor: model.defaultColor,
          arrivesOnDay: state.day + shippingDays,
        };
        set({
          money: state.money - model.price,
          pendingDeliveries: [...state.pendingDeliveries, newPkg],
          toastMessage: `Tuontiauto tilattu (${shopName}): ${model.name}! Saapuu ${shippingDays} päivän kuluttua.`,
        });
        return true;
      },

      sellPartDirect: (instanceId, partCategory) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === instanceId);
        if (!car) return false;
        const stockId = getStockPartId(partCategory);
        const equippedId = String(car.parts[partCategory] ?? stockId);
        if (equippedId === stockId) return false;
        const { price, name } = getPartPriceAndName(partCategory, equippedId);
        const payout = Math.max(50, Math.round(price * 0.45));
        set({
          money: state.money + payout,
          cars: state.cars.map((c) =>
            c.instanceId === instanceId
              ? {
                  ...c,
                  parts: { ...c.parts, [partCategory]: stockId } as CarParts,
                  tuning:
                    partCategory === 'induction' ? { ...c.tuning, boostBar: 0 } : c.tuning,
                }
              : c
          ),
          toastMessage: `Myit osan suoraan (${name}): +${payout.toLocaleString('fi-FI')} €!`,
        });
        return true;
      },

      listCarForSale: (instanceId, platform, askingPrice) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === instanceId);
        if (!car) return false;
        const model = getCarModel(car.modelId);
        const marketValue = estimateCarMarketValue(car);
        const cleanPrice = Math.max(100, Math.round(askingPrice));
        const remaining = state.cars.filter((c) => c.instanceId !== instanceId);

        const listing: PlayerSaleListing = {
          id: `psale_car_${Date.now()}`,
          kind: 'car',
          platform,
          title: model.name,
          askingPrice: cleanPrice,
          marketValue,
          listedOnDay: state.day,
          daysListed: 0,
          lastBuyerComment: 'Ilmoitus julkaistu! Odotellaan ostajien yhteydenottoja...',
          carSnapshot: car,
        };
        set({
          cars: remaining,
          activeCarId:
            state.activeCarId === instanceId
              ? remaining[0]?.instanceId ?? null
              : state.activeCarId,
          playerListings: [...state.playerListings, listing],
          toastMessage: `Auto listattu myyntiin (${cleanPrice.toLocaleString('fi-FI')} €)!`,
        });
        return true;
      },

      listPartForSale: (instanceId, partCategory, platform, askingPrice) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === instanceId);
        if (!car) return false;
        const stockId = getStockPartId(partCategory);
        const equippedId = String(car.parts[partCategory] ?? stockId);
        if (equippedId === stockId) return false;
        const { price, name } = getPartPriceAndName(partCategory, equippedId);
        const marketValue = Math.max(100, Math.round(price * 0.72));
        const cleanPrice = Math.max(50, Math.round(askingPrice));

        const listing: PlayerSaleListing = {
          id: `psale_part_${Date.now()}`,
          kind: 'part',
          platform,
          title: name,
          askingPrice: cleanPrice,
          marketValue,
          listedOnDay: state.day,
          daysListed: 0,
          lastBuyerComment: 'Ilmoitus julkaistu! Odotellaan ostajien viestejä...',
          partCategory,
          partId: equippedId,
        };

        set({
          cars: state.cars.map((c) =>
            c.instanceId === instanceId
              ? {
                  ...c,
                  parts: { ...c.parts, [partCategory]: stockId } as CarParts,
                  tuning:
                    partCategory === 'induction' ? { ...c.tuning, boostBar: 0 } : c.tuning,
                }
              : c
          ),
          playerListings: [...state.playerListings, listing],
          toastMessage: `Osa (${name}) irrotettu ja laitettu myyntiin hintaan ${cleanPrice.toLocaleString('fi-FI')} €!`,
        });
        return true;
      },

      cancelPlayerListing: (listingId) => {
        const state = get();
        const item = state.playerListings.find((l) => l.id === listingId);
        if (!item) return;

        if (item.kind === 'car' && item.carSnapshot) {
          const garage = getGarageTier(state.garageTier);
          if (state.cars.length >= garage.capacity) {
            set({
              toastMessage: `Tallisi on täynnä (${state.cars.length}/${garage.capacity}) — et voi palauttaa autoa talliin!`,
            });
            return;
          }
          set({
            cars: [...state.cars, item.carSnapshot],
            activeCarId: state.activeCarId ?? item.carSnapshot.instanceId,
            playerListings: state.playerListings.filter((l) => l.id !== listingId),
            toastMessage: `Ilmoitus peruttu — ${item.title} palautettu talliin.`,
          });
          return;
        }

        // Part cancelled -> quick scrap payout so player doesn't lose it
        const refund = Math.max(40, Math.round(item.marketValue * 0.5));
        set({
          money: state.money + refund,
          playerListings: state.playerListings.filter((l) => l.id !== listingId),
          toastMessage: `Ilmoitus peruttu — osa myyty romikselle (+${refund} €).`,
        });
      },

      buyVerkkoautoCar: (listingId) => {
        const state = get();
        const listing = state.verkkoautoListings.find((l) => l.id === listingId);
        if (!listing || listing.sold) return false;
        const garage = getGarageTier(state.garageTier);
        if (state.cars.length >= garage.capacity) {
          set({
            toastMessage: `Tallisi (${garage.name}) on täynnä (${state.cars.length}/${garage.capacity})! Osta isompi talli tai myy auto.`,
          });
          return false;
        }
        if (state.money < listing.price) {
          set({ toastMessage: 'Rahat eivät riitä tähän Verkkoauto-löytöön!' });
          return false;
        }
        const model = getCarModel(listing.modelId);
        const baseCar = createOwnedCarFromModel(listing.modelId, listing.color);
        const usedCar: OwnedCar = {
          ...baseCar,
          isUsed: true,
          rustLevel: listing.rustLevel ?? 0,
          odometerKm: listing.mileageKm,
          condition: { ...listing.condition },
          parts: { ...baseCar.parts, ...listing.bonusParts },
        };
        set({
          money: state.money - listing.price,
          cars: [...state.cars, usedCar],
          activeCarId: usedCar.instanceId,
          verkkoautoListings: state.verkkoautoListings.map((l) =>
            l.id === listingId ? { ...l, sold: true } : l
          ),
          toastMessage: `Verkkoauto-kaupat tehty: ${model.name}! Auto odottaa tallissasi (${garage.name}).`,
        });
        return true;
      },

      buyModularPart: (kind, slot, modId) => {
        const state = get();
        let name = '';
        let price = 0;

        if (kind === 'engine') {
          const list =
            ENGINE_SUB_MOD_CATALOG[slot as keyof EngineSubMods] as
              | Array<{ id: string; name: string; price: number }>
              | undefined;
          const found = list?.find((m) => m.id === modId);
          if (!found || found.price <= 0) return false;
          name = found.name;
          price = found.price;
        } else if (kind === 'ev') {
          const list =
            EV_MOD_CATALOG[slot as keyof EvMods] as
              | Array<{ id: string; name: string; price: number }>
              | undefined;
          const found = list?.find((m) => m.id === modId);
          if (!found || found.price <= 0) return false;
          name = found.name;
          price = found.price;
        } else {
          const found = WEIGHT_SUB_MOD_CATALOG.find((w) => w.key === modId);
          if (!found || found.price <= 0) return false;
          name = found.name;
          price = found.price;
        }

        const ev = getEventForDay(state.day);
        const hasMagCoupon = state.magazineCoupon === 'kujala_25';
        const discountMult =
          (ev?.type === 'kujala_sale' ? 0.8 : 1.0) * (hasMagCoupon ? 0.75 : 1.0);
        const finalPrice = Math.round(price * discountMult);
        if (state.money < finalPrice) {
          set({ toastMessage: `Rahat eivät riitä (${finalPrice.toLocaleString('fi-FI')} €)!` });
          return false;
        }

        const newItem: OwnedSubModItem = {
          id: `submod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          kind,
          slot,
          modId,
          boughtFrom: 'Kujala Tuning Shop',
        };
        triggerUiFx({
          kind: 'cash',
          title: 'OSA VARASTOON!',
          subtitle: `${name} • Asenna omassa tallissa!`,
        });
        set({
          money: state.money - finalPrice,
          magazineCoupon: hasMagCoupon ? 'none' : state.magazineCoupon,
          ownedSubMods: [...state.ownedSubMods, newItem],
          unseenNewPartsCount: state.unseenNewPartsCount + 1,
          toastMessage: `Ostettu osavarastoon: ${name} (-${finalPrice.toLocaleString('fi-FI')} €)! Asenna osa omassa tallissa.`,
        });
        return true;
      },

      equipModularPart: (kind, slot, modId) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        const isEv = getCarModel(car.modelId).engineType === 'electric';

        if (kind === 'engine') {
          if (isEv) {
            set({ toastMessage: 'Polttomoottorin viritysosat eivät sovi sähköautoon!' });
            return false;
          }
          const k = slot as keyof EngineSubMods;
          const prevId = car.engineSubMods?.[k] ?? 'stock';
          if (prevId === modId) return false;
          const nextInv = [...state.ownedSubMods];
          if (modId !== 'stock') {
            const idx = nextInv.findIndex(
              (p) => p.kind === 'engine' && p.slot === slot && p.modId === modId
            );
            if (idx === -1) {
              set({ toastMessage: 'Tätä osaa ei ole osavarastossasi — osta se Kujalasta!' });
              return false;
            }
            nextInv.splice(idx, 1);
          }
          if (prevId && prevId !== 'stock') {
            nextInv.push({
              id: `submod_ret_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              kind: 'engine',
              slot,
              modId: prevId,
              boughtFrom: 'Purettu omasta autosta',
            });
          }
          const def = (ENGINE_SUB_MOD_CATALOG[k] as Array<{ id: string; name: string }>).find(
            (m) => m.id === modId
          );
          triggerUiFx({
            kind: 'wrench',
            title: modId === 'stock' ? 'PALAUTETTU VAKIOKSI!' : 'ASENNETTU!',
            subtitle: def?.name ?? modId,
          });
          set({
            ownedSubMods: nextInv,
            cars: state.cars.map((c) =>
              c.instanceId === car.instanceId
                ? {
                    ...c,
                    engineSubMods: {
                      ...(c.engineSubMods ?? createDefaultEngineSubMods()),
                      [k]: modId,
                    },
                  }
                : c
            ),
            toastMessage:
              modId === 'stock'
                ? `Palautettu vakioksi — vanha osa siirretty osavarastoon.`
                : `Asennettu tallissa: ${def?.name ?? modId}!`,
          });
          return true;
        }

        if (kind === 'ev') {
          if (!isEv) {
            set({ toastMessage: 'EV-viritysosat sopivat vain sähköautoihin!' });
            return false;
          }
          const k = slot as keyof EvMods;
          const prevId = car.evMods?.[k] ?? 'stock';
          if (prevId === modId) return false;
          const def = (EV_MOD_CATALOG[k] as Array<{ id: string; name: string; price: number }>).find(
            (m) => m.id === modId
          );
          if (modId !== 'stock' && (def?.price ?? 0) >= 10000 && getGarageTierRank(state.garageTier) < 3) {
            set({
              toastMessage:
                'Äärimmäisten EV-kilpaosien asennus vaatii Jokimaan Motorsport-keskuksen (Taso 3)!',
            });
            return false;
          }
          const nextInv = [...state.ownedSubMods];
          if (modId !== 'stock') {
            const idx = nextInv.findIndex(
              (p) => p.kind === 'ev' && p.slot === slot && p.modId === modId
            );
            if (idx === -1) {
              set({ toastMessage: 'Tätä EV-osaa ei ole osavarastossasi — osta se Kujalasta!' });
              return false;
            }
            nextInv.splice(idx, 1);
          }
          if (prevId && prevId !== 'stock') {
            nextInv.push({
              id: `submod_ret_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              kind: 'ev',
              slot,
              modId: prevId,
              boughtFrom: 'Purettu omasta autosta',
            });
          }
          triggerUiFx({
            kind: 'wrench',
            title: modId === 'stock' ? 'PALAUTETTU VAKIOKSI!' : '⚡ EV-OSA ASENNETTU!',
            subtitle: def?.name ?? modId,
          });
          set({
            ownedSubMods: nextInv,
            cars: state.cars.map((c) =>
              c.instanceId === car.instanceId
                ? {
                    ...c,
                    evMods: {
                      ...(c.evMods ?? createDefaultEvMods()),
                      [k]: modId,
                    },
                  }
                : c
            ),
            toastMessage:
              modId === 'stock'
                ? 'Palautettu vakioksi — vanha EV-osa siirretty osavarastoon.'
                : `Asennettu tallissa: ${def?.name ?? modId}!`,
          });
          return true;
        }

        // kind === 'weight'
        const wKey = modId as keyof WeightSubMods;
        const wDef = WEIGHT_SUB_MOD_CATALOG.find((w) => w.key === wKey);
        if (!wDef) return false;
        const currentlyOn = Boolean(car.weightSubMods?.[wKey]);
        const isDiyStrip = wKey === 'rearSeatsRemoved' || wKey === 'soundDeadeningRemoved';

        if (currentlyOn) {
          const nextInv = [...state.ownedSubMods];
          if (!isDiyStrip) {
            nextInv.push({
              id: `submod_ret_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              kind: 'weight',
              slot: wKey,
              modId: wKey,
              boughtFrom: 'Purettu omasta autosta',
            });
          }
          set({
            ownedSubMods: nextInv,
            cars: state.cars.map((c) =>
              c.instanceId === car.instanceId
                ? {
                    ...c,
                    weightSubMods: {
                      ...(c.weightSubMods ?? createDefaultWeightSubMods()),
                      [wKey]: false,
                    },
                  }
                : c
            ),
            toastMessage: `Palautettu vakio-osa: ${wDef.name}.`,
          });
          return true;
        }

        const nextInv = [...state.ownedSubMods];
        if (!isDiyStrip) {
          const idx = nextInv.findIndex((p) => p.kind === 'weight' && p.modId === wKey);
          if (idx === -1) {
            set({
              toastMessage: `${wDef.name} puuttuu osavarastostasi — osta se ensin Kujalasta!`,
            });
            return false;
          }
          nextInv.splice(idx, 1);
        }
        triggerUiFx({
          kind: 'wrench',
          title: 'KEVENNETTY!',
          subtitle: `${wDef.name} (${wDef.weightDeltaKg} kg)`,
        });
        set({
          ownedSubMods: nextInv,
          cars: state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? {
                  ...c,
                  weightSubMods: {
                    ...(c.weightSubMods ?? createDefaultWeightSubMods()),
                    [wKey]: true,
                  },
                }
              : c
          ),
          toastMessage: `Asennettu: ${wDef.name} (${wDef.weightDeltaKg} kg)!`,
        });
        return true;
      },

      buyEngineSubMod: (slot, modId) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (getCarModel(car.modelId).engineType === 'electric') {
          set({ toastMessage: 'Polttomoottorin lisäviritykset eivät sovi sähköautoon!' });
          return false;
        }
        const list = ENGINE_SUB_MOD_CATALOG[slot] as Array<{ id: string; name: string; price: number }>;
        const def = list.find((m) => m.id === modId);
        if (!def) return false;
        if (car.engineSubMods?.[slot] === modId) {
          set({ toastMessage: `${def.name} on jo asennettuna!` });
          return false;
        }
        if (state.money < def.price) {
          set({ toastMessage: `Rahat eivät riitä (${def.price.toLocaleString('fi-FI')} €)!` });
          return false;
        }
        triggerUiFx({ kind: 'wrench', title: 'ASENNETTU!', subtitle: def.name });
        set({
          money: state.money - def.price,
          cars: state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? {
                  ...c,
                  engineSubMods: { ...(c.engineSubMods ?? createDefaultEngineSubMods()), [slot]: modId },
                }
              : c
          ),
          toastMessage: `Moottorin viritysosa asennettu: ${def.name} (-${def.price.toLocaleString('fi-FI')} €)!`,
        });
        return true;
      },

      toggleWeightSubMod: (modKey) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        const def = WEIGHT_SUB_MOD_CATALOG.find((m) => m.key === modKey);
        if (!def) return false;
        const currentlyOn = Boolean(car.weightSubMods?.[modKey]);
        if (currentlyOn) {
          set({
            cars: state.cars.map((c) =>
              c.instanceId === car.instanceId
                ? {
                    ...c,
                    weightSubMods: { ...(c.weightSubMods ?? createDefaultWeightSubMods()), [modKey]: false },
                  }
                : c
            ),
            toastMessage: `Palautettu vakio-osa: ${def.name}.`,
          });
          return true;
        }
        if (state.money < def.price) {
          set({ toastMessage: `Kevennys maksaa ${def.price.toLocaleString('fi-FI')} €!` });
          return false;
        }
        triggerUiFx({ kind: 'wrench', title: 'KEVENNETTY!', subtitle: `${def.name} (${def.weightDeltaKg} kg)` });
        set({
          money: state.money - def.price,
          cars: state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? {
                  ...c,
                  weightSubMods: { ...(c.weightSubMods ?? createDefaultWeightSubMods()), [modKey]: true },
                }
              : c
          ),
          toastMessage: `Kevennys asennettu: ${def.name} (${def.weightDeltaKg} kg)${def.price > 0 ? ` (-${def.price} €)` : ' (ilmainen DIY!)'}!`,
        });
        return true;
      },

      buyEvMod: (slot, modId) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (getCarModel(car.modelId).engineType !== 'electric') {
          set({ toastMessage: 'Sähköauton modit sopivat vain sähköautoihin (EV)!' });
          return false;
        }
        const list = EV_MOD_CATALOG[slot] as Array<{ id: string; name: string; price: number }>;
        const def = list.find((m) => m.id === modId);
        if (!def) return false;
        if (def.price >= 10000 && getGarageTierRank(state.garageTier) < 3) {
          set({
            toastMessage:
              'Äärimmäiset EV-kilpamodit vaativat Jokimaan Motorsport-keskuksen (Taso 3)!',
          });
          return false;
        }
        if (car.evMods?.[slot] === modId) {
          set({ toastMessage: `${def.name} on jo asennettuna!` });
          return false;
        }
        if (state.money < def.price) {
          set({ toastMessage: `Rahat eivät riitä (${def.price.toLocaleString('fi-FI')} €)!` });
          return false;
        }
        triggerUiFx({ kind: 'wrench', title: '⚡ EV-PÄIVITYS!', subtitle: def.name });
        set({
          money: state.money - def.price,
          cars: state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? {
                  ...c,
                  evMods: { ...(c.evMods ?? createDefaultEvMods()), [slot]: modId },
                }
              : c
          ),
          toastMessage: `Sähköauton päivitys asennettu: ${def.name} (-${def.price.toLocaleString('fi-FI')} €)!`,
        });
        return true;
      },

      weldKemppiDiff: () => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (car.parts.diff === 'kemppi_weld') {
          set({ toastMessage: 'Autossa on jo hitsattu Kemppiperä!' });
          return false;
        }
        const cost = 60;
        if (state.money < cost) {
          set({ toastMessage: 'Hitsauslanka & suojakaasu maksavat 60 €!' });
          return false;
        }
        triggerUiFx({ kind: 'wrench', title: 'BZZZT! KEMPPIPERÄ!', subtitle: '100 % hitsattu lukko!' });
        set({
          money: state.money - cost,
          cars: state.cars.map((c) =>
            c.instanceId === car.instanceId
              ? {
                  ...c,
                  parts: { ...c.parts, diff: 'kemppi_weld' as DiffId },
                  condition: { ...c.condition, diff: 100 },
                }
              : c
          ),
          toastMessage: '🔥 Perä hitsattu Kemppillä jumiin omassa tallissa (-60 €)! Nyt vetää molemmilla!',
        });
        get().unlockAchievements(['kemppi_welder']);
        return true;
      },

      changeOil: (target, grade) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        const oil = OIL_GRADES[grade];
        if (!oil) return false;
        const price =
          target === 'engine'
            ? oil.priceEngine
            : target === 'gearbox'
              ? oil.priceGearbox
              : oil.priceDiff;
        if (state.money < price) {
          set({ toastMessage: `${oil.name} maksaa ${price} €!` });
          return false;
        }
        const fluidKey =
          target === 'engine' ? 'engineOil' : target === 'gearbox' ? 'gearboxOil' : 'diffOil';
        const labels = { engine: 'Moottoriöljy', gearbox: 'Vaihteistoöljy', diff: 'Peräöljy' };
        triggerUiFx({ kind: 'fuel', title: 'ÖLJYT VAIHDETTU!', subtitle: `${labels[target]} • ${oil.name}` });
        set({
          money: state.money - price,
          cars: state.cars.map((c) => {
            if (c.instanceId !== car.instanceId) return c;
            const cur = c.fluids ?? createDefaultFluids();
            return {
              ...c,
              fluids: {
                ...cur,
                [fluidKey]: { ...cur[fluidKey], grade, condition: 100 },
              },
            };
          }),
          toastMessage: `🛢️ ${labels[target]} vaihdettu: ${oil.name} (-${price} €)!`,
        });
        return true;
      },

      applyCeramicTreatment: (target) => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        const price =
          target === 'engine'
            ? CERAMIC_TREATMENT.priceEngine
            : target === 'gearbox'
              ? CERAMIC_TREATMENT.priceGearbox
              : CERAMIC_TREATMENT.priceDiff;
        if (state.money < price) {
          set({ toastMessage: `${CERAMIC_TREATMENT.name} maksaa ${price} €!` });
          return false;
        }
        const fluidKey =
          target === 'engine' ? 'engineOil' : target === 'gearbox' ? 'gearboxOil' : 'diffOil';
        const labels = { engine: 'Moottori', gearbox: 'Vaihdelaatikko', diff: 'Perä' };
        triggerUiFx({
          kind: 'wrench',
          title: 'KERAAMINEN SUOJA!',
          subtitle: `${CERAMIC_TREATMENT.name} (${labels[target]})`,
        });
        set({
          money: state.money - price,
          cars: state.cars.map((c) => {
            if (c.instanceId !== car.instanceId) return c;
            const cur = c.fluids ?? createDefaultFluids();
            return {
              ...c,
              fluids: {
                ...cur,
                [fluidKey]: {
                  ...cur[fluidKey],
                  ceramicRacesLeft: CERAMIC_TREATMENT.durationRaces,
                },
              },
            };
          }),
          toastMessage: `✨ ${CERAMIC_TREATMENT.name} lisätty kohteeseen: ${labels[target]} (-${price} €, kesto ${CERAMIC_TREATMENT.durationRaces} kisaa)!`,
        });
        get().unlockAchievements(['ceramic_pro']);
        return true;
      },

      doPreventiveMaintenance: () => {
        const state = get();
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (getGarageTierRank(state.garageTier) < 2) {
          set({
            toastMessage:
              'Ennakoiva täyshuolto omassa tallissa vaatii vähintään Saksalan Pajan (Taso 2)!',
          });
          return false;
        }
        const model = getCarModel(car.modelId);
        const isEv = model.engineType === 'electric';
        // Cost scales realistically to car tier + installed tuning parts
        const modCount =
          Object.values(car.engineSubMods ?? {}).filter(Boolean).length +
          Object.values(car.evMods ?? {}).filter(Boolean).length +
          car.machining.length;
        const cost = Math.round((160 + model.tier * 95 + modCount * 35) / 10) * 10;
        if (state.money < cost) {
          set({ toastMessage: `Ennakoiva tallihuolto maksaa ${cost.toLocaleString('fi-FI')} €!` });
          return false;
        }

        const nextDay = state.day + 1;
        const nextWeather = rollWeather();
        const delivery = applyArrivedDeliveries(state.cars, state.pendingDeliveries, nextDay, state.ownedParts);
        const wb = processWorkbenchJobs(state.workbenchJobs, delivery.ownedParts, nextDay);
        const sales = processPlayerSales(state.playerListings);
        const dl = resolveSeasonDeadline(state, nextDay);
        const streetRoll = rollMorningStreetRace(nextDay);
        const nextWeeks = unlockCalendarWeekForDay(state.unlockedCalendarWeeks, nextDay);

        const maintainedCars = delivery.cars.map((c) => {
          if (c.instanceId !== car.instanceId) return c;
          return {
            ...c,
            // Tires are NEVER repaired by maintenance!
            condition: isEv
              ? {
                  ...c.condition,
                  diff: Math.min(100, (c.condition.diff ?? 100) + 25),
                  evBattery: Math.min(100, (c.condition.evBattery ?? 100) + 25),
                  evInverter: Math.min(100, (c.condition.evInverter ?? 100) + 25),
                  evMotor: Math.min(100, (c.condition.evMotor ?? 100) + 25),
                }
              : {
                  ...c.condition,
                  engine: Math.min(100, c.condition.engine + 25),
                  gearbox: Math.min(100, c.condition.gearbox + 25),
                  diff: Math.min(100, (c.condition.diff ?? 100) + 25),
                },
          };
        });

        triggerUiFx({ kind: 'wrench', title: 'HUOLTO VALMIS!', subtitle: 'Tekniikka +25 % • Koko päivä' });
        set({
          money: state.money - cost + sales.earned + dl.bonusMoney,
          day: nextDay,
          timeOfDay: 'morning',
          weather: nextWeather,
          drivingBanAlcohol: false,
          fiilis: 0, // Takes full day and drains Fokus to 0%!
          unlockedCalendarWeeks: nextWeeks,
          streetRaceDay: streetRoll.streetRaceDay,
          streetRacesLeftToday: streetRoll.streetRacesLeftToday,
          pendingSmsAlert: streetRoll.pendingSmsAlert,
          morningPopup: {
            day: nextDay,
            weather: nextWeather,
            summaryLines: [
              `🔧 Teit täyden tallihuollon autolle ${model.name} (-${cost.toLocaleString('fi-FI')} €).`,
              isEv
                ? 'Akku, invertteri, sähkömoottori & perä +25 % kuntoon (renkaita ei voi huoltaa). Fokus 0 %!'
                : 'Moottori, vaihdelaatikko & perä +25 % kuntoon (renkaita ei voi huoltaa). Fokus 0 %!',
            ],
          },
          season: dl.season,
          seasonEndDay: dl.seasonEndDay,
          divisionIndex: dl.divisionIndex,
          raceInSeason: dl.raceInSeason,
          playerPoints: dl.playerPoints,
          playerSeasonWins: dl.playerSeasonWins,
          trophies: dl.trophies,
          rivals: dl.rivals,
          seasonSummary: dl.seasonSummary ?? state.seasonSummary,
          cars: maintainedCars,
          ownedParts: wb.ownedParts,
          workbenchJobs: wb.remainingJobs,
          pendingDeliveries: delivery.remaining,
          playerListings: sales.remaining,
          marketplaceListings: generateMarketplaceListings(nextDay),
          rotiListings: generateRotiListings(nextDay),
          verkkoautoListings: generateVerkkoautoListings(nextDay),
          toastMessage: `🔧 Ennakoiva tallihuolto valmis (-${cost.toLocaleString('fi-FI')} €, koko päivä, Fokus 0 %)!`,
        });
        return true;
      },

      startWorkbenchRepair: (ownedPartId) => {
        const state = get();
        if (getGarageTierRank(state.garageTier) < 2) {
          set({
            toastMessage:
              'Irrallisten osien kunnostus työpöydällä vaatii vähintään Saksalan Pajan (Taso 2)!',
          });
          return false;
        }
        if (state.workbenchJobs.length >= 2) {
          set({ toastMessage: 'Työpöytä on täynnä (max 2 irrallista osaa kerrallaan)!' });
          return false;
        }
        const item = state.ownedParts.find((p) => p.id === ownedPartId);
        if (!item) return false;
        if (item.category === 'tires') {
          set({ toastMessage: 'Kuluneita renkaita ei voi kunnostaa työpöydällä — osta uudet!' });
          return false;
        }
        const cond = Math.round(item.conditionPct ?? 100);
        if (cond >= 95) {
          set({ toastMessage: 'Tämä osa on jo lähes uutta vastaavassa kunnossa!' });
          return false;
        }
        const info = getPartPriceAndName(item.category, item.partId);
        const cost = Math.max(40, Math.round(info.price * 0.18 * ((100 - cond) / 100)));
        if (state.money < cost) {
          set({ toastMessage: `Kunnostuksen varaosat maksavat ${cost} €!` });
          return false;
        }
        const days = cond < 40 ? 2 : 1;
        const job: WorkbenchJob = {
          id: `wb_${Date.now()}`,
          ownedPartId: item.id,
          partName: info.name,
          category: item.category,
          partId: item.partId,
          readyOnDay: state.day + days,
          costPaid: cost,
        };
        triggerUiFx({ kind: 'wrench', title: 'TYÖPÖYDÄLLÄ!', subtitle: `${info.name} • ${days} pv` });
        set({
          money: state.money - cost,
          ownedParts: state.ownedParts.filter((p) => p.id !== ownedPartId),
          workbenchJobs: [...state.workbenchJobs, job],
          toastMessage: `🔧 ${info.name} otettu työpöydälle kunnostukseen (-${cost} €, valmis Päivänä ${job.readyOnDay})!`,
        });
        return true;
      },

      startKukonkoivuTournament: (seriesId) => {
        const state = get();
        const series = KUKONKOIVU_SERIES.find((s) => s.id === seriesId);
        if (!series) return false;
        if (!isKukonkoivuTierUnlocked(series.tier, state.kukonkoivuCompletedSeries)) {
          set({ toastMessage: 'Läpäise ensin edellisen tason molemmat sarjat!' });
          return false;
        }
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) {
          set({ toastMessage: 'Valitse ensin aktiivinen auto tallista!' });
          return false;
        }
        const specs = computeCarSpecs(car, WEATHER_DATA[state.weather], state.timeOfDay);
        const elig = checkKukonkoivuEligibility(series, car, specs);
        if (!elig.eligible) {
          set({ toastMessage: elig.reason ?? 'Autosi ei täytä sarjan sääntöjä!' });
          return false;
        }
        const bracket = generateKukonkoivuBracket(series, state.playerName, car, specs);
        set({
          activeKukonkoivuBracket: bracket,
          toastMessage: `🏭 Ilmoittauduit sarjaan ${series.name}! 32 kuskia, 5 pudotuskierrosta!`,
        });
        return true;
      },

      startKukonkoivuMatch: () => {
        const state = get();
        const bracket = state.activeKukonkoivuBracket;
        if (!bracket || bracket.eliminated || bracket.wonTournament) return false;
        if (state.drivingBanAlcohol) {
          set({ toastMessage: 'Ajo-esto päällä! Nuku yö yli ennen Kukonkoivun lähtöä.' });
          return false;
        }
        const car = state.cars.find((c) => c.instanceId === state.activeCarId);
        if (!car) return false;
        if (car.fuel < 4) {
          set({ toastMessage: 'Tankki/akku lopussa! Käy ensin Möysän PREssolla.' });
          return false;
        }
        const broken = getCarBrokenReason(car, state.day);
        if (broken) {
          set({ toastMessage: broken });
          return false;
        }
        const series = KUKONKOIVU_SERIES.find((s) => s.id === bracket.seriesId);
        if (!series) return false;
        const specs = computeCarSpecs(car, WEATHER_DATA[state.weather], state.timeOfDay);
        const elig = checkKukonkoivuEligibility(series, car, specs);
        if (!elig.eligible) {
          set({ toastMessage: elig.reason ?? 'Autosi ei täytä enää sarjan sääntöjä!' });
          return false;
        }
        const roundMatches = bracket.rounds[bracket.currentRound] ?? [];
        const myMatch = roundMatches.find((m) => m.driverA.isPlayer || m.driverB.isPlayer);
        if (!myMatch) return false;
        const opponent = myMatch.driverA.isPlayer ? myMatch.driverB : myMatch.driverA;

        set({
          activeRace: {
            mode: 'kukonkoivu',
            venue: 'kukonkoivu',
            kukonkoivuSeriesId: series.id,
            rivalId: opponent.id,
            rivalName: opponent.name,
            rivalAvatar: 'liekki_kypara',
            rivalAvatarBg: series.accentColor,
            rivalCarName: opponent.carName,
            rivalCarModelId: opponent.carModelId,
            rivalColor: opponent.color,
            rivalBodyStyle: opponent.bodyStyle,
            rivalEngineType: opponent.engineType,
            rivalTargetEt: opponent.targetEt,
            rivalTargetTrapKmh: opponent.targetTrapKmh,
            rivalReactionRange: opponent.reactionRange,
            rivalHp: opponent.hp,
            rivalTuningSummary: opponent.tuningSummary,
            stakeOrPrize: bracket.currentRound === 4 ? series.prizeCash : 350,
          },
        });
        return true;
      },

      abandonKukonkoivuTournament: () => set({ activeKukonkoivuBracket: null }),

      startNewGamePlusPrestige: () => {
        const state = get();
        if (!state.hasBeatenGame) {
          set({
            toastMessage:
              'New Game+ (Prestige) avautuu vasta, kun olet ajanut ja voittanut kaikki divisioonat Top Fuel SM -mestaruuteen asti!',
          });
          return false;
        }
        const nextPrestige = state.prestigeLevel + 1;
        triggerUiFx({
          kind: 'cruising',
          title: `⭐ PRESTIGE ${nextPrestige}!`,
          subtitle: 'Kovemmat vastustajat, suuremmat palkinnot!',
        });
        set({
          prestigeLevel: nextPrestige,
          hasBeatenGame: false,
          divisionIndex: 0,
          raceInSeason: 0,
          playerPoints: 0,
          playerSeasonWins: 0,
          season: state.season + 1,
          seasonEndDay: state.day + SEASON_LENGTH_DAYS,
          rivals: generateRivalsForDivision(0, nextPrestige),
          pendingWheelSpins: state.pendingWheelSpins + 1,
          toastMessage: `⭐ NEW GAME+ PRESTIGE ${nextPrestige} ALOITETTU! Autosi, rahasi ja tallisi säilyivät — vastustajat ovat nyt entistä rajumpia!`,
        });
        get().unlockAchievements(['prestige_hero']);
        return true;
      },

      claimWheelSpinReward: (tier) => {
        const state = get();
        const nextSpins = Math.max(0, state.pendingWheelSpins - 1);

        if (tier === 'jackpot') {
          set({
            money: state.money + 15000,
            pendingWheelSpins: nextSpins,
          });
          return '💰 ISO JACKPOT! +15 000 € suoraan tilillesi!';
        }

        if (tier === 'cash_mid') {
          const amt = Math.random() < 0.5 ? 3500 : 5000;
          set({
            money: state.money + amt,
            pendingWheelSpins: nextSpins,
          });
          return `💵 Rahapalkinto! +${amt.toLocaleString('fi-FI')} € lompakkoon!`;
        }

        if (tier === 'part') {
          const qualityPool: Array<{ cat: keyof CarParts; id: string; name: string }> = [
            { cat: 'induction', id: 'twin_scroll_gtx', name: 'Barretti GTX Twin-Scroll Turbo' },
            { cat: 'gearbox', id: 'sequential_6', name: '6-v Sekventiaalilaatikko' },
            { cat: 'tires', id: 'dragslick', name: 'Huusieri Drag-sliksit' },
            { cat: 'diff', id: 'torsen', name: 'Torsseni-lukkoperä' },
            { cat: 'exhaust', id: 'pipe_35_diesel', name: '3.5" Rosteriputkisto' },
          ];
          const picked = qualityPool[Math.floor(Math.random() * qualityPool.length)];
          const newItem: OwnedPartItem = {
            id: `ws_part_${Date.now()}`,
            category: picked.cat,
            partId: picked.id,
            boughtFrom: 'Onnenpyörä-palkinto',
            conditionPct: 100,
          };
          set({
            ownedParts: [...state.ownedParts, newItem],
            unseenNewPartsCount: state.unseenNewPartsCount + 1,
            pendingWheelSpins: nextSpins,
          });
          return `🔧 Laatuosa varastoon: ${picked.name} (100 %)!`;
        }

        if (tier === 'basic_car') {
          const pool = CAR_MODELS.filter((m) => m.tier === 2 && !m.importOnly && !m.rewardOnly);
          const picked = pool[Math.floor(Math.random() * pool.length)] ?? CAR_MODELS[0];
          const wonCar = createOwnedCarFromModel(picked.id);
          set({
            cars: [...state.cars, wonCar],
            bonusGarageSlots: state.bonusGarageSlots + 1,
            pendingWheelSpins: nextSpins,
          });
          return `🚗 Voitit auton talliisi: ${picked.name} (+1 ylimääräinen tallipaikka)!`;
        }

        // ultra_rare
        const rarePool = CAR_MODELS.filter(
          (m) => (m.importOnly && m.price >= 250000) || (m.tier >= 4 && !m.rewardOnly)
        );
        const pickedRare = rarePool[Math.floor(Math.random() * rarePool.length)] ?? CAR_MODELS[0];
        const wonRare = createOwnedCarFromModel(pickedRare.id);
        set({
          cars: [...state.cars, wonRare],
          bonusGarageSlots: state.bonusGarageSlots + 1,
          pendingWheelSpins: nextSpins,
        });
        return `🌟 SUPERHARVINAINEN AUTO! ${pickedRare.name} lisätty talliisi (+1 pysyvä tallipaikka)!`;
      },

      resetCareer: () => {
        set({
          ...createInitialState(),
          toastMessage: 'Uusi ura aloitettu! Käy Launeen Autokaupassa tai Verkko Autossa.',
        });
      },
    }),
    {
      name: 'varttimaili-lahti-save-v3',
      storage: createJSONStorage((): StateStorage => ({
        getItem: (name) => {
          try {
            return window.localStorage.getItem(name);
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            window.localStorage.setItem(name, value);
          } catch {
            // Ignore QuotaExceededError / private-mode storage restrictions safely
          }
        },
        removeItem: (name) => {
          try {
            window.localStorage.removeItem(name);
          } catch {
            // Ignore safely
          }
        },
      })),
      partialize: (state) => ({
        money: state.money,
        day: state.day,
        timeOfDay: state.timeOfDay,
        mustSleep: state.mustSleep,
        season: state.season,
        seasonEndDay: state.seasonEndDay,
        divisionIndex: state.divisionIndex,
        raceInSeason: state.raceInSeason,
        playerPoints: state.playerPoints,
        playerSeasonWins: state.playerSeasonWins,
        totalCareerWins: state.totalCareerWins,
        trophies: state.trophies,
        unlockedCalendarWeeks: state.unlockedCalendarWeeks,
        unlockedAchievements: state.unlockedAchievements,
        recentPaintColors: state.recentPaintColors,
        magazinesRead: state.magazinesRead,
        fiilis: state.fiilis,
        saunaBuffActive: state.saunaBuffActive,
        drivingBanAlcohol: state.drivingBanAlcohol,
        weather: state.weather,
        lastMagazineWeek: state.lastMagazineWeek,
        magazineCoupon: state.magazineCoupon,
        lastMagazineRewardText: state.lastMagazineRewardText,
        lastCruisingDay: state.lastCruisingDay,
        lastCoffeeDay: state.lastCoffeeDay,
        lastCourierWeek: state.lastCourierWeek,
        streetRaceDay: state.streetRaceDay,
        streetRacesLeftToday: state.streetRacesLeftToday,
        muted: state.muted,
        language: state.language,
        sfxVolume: state.sfxVolume,
        screenShakeEnabled: state.screenShakeEnabled,
        hasSeenGuide: state.hasSeenGuide,
        playerName: state.playerName,
        playerNickname: state.playerNickname,
        leaderboardOptIn: state.leaderboardOptIn,
        playerAvatar: state.playerAvatar,
        playerAvatarBg: state.playerAvatarBg,
        hasCreatedCharacter: state.hasCreatedCharacter,
        cars: state.cars,
        ownedParts: state.ownedParts,
        activeCarId: state.activeCarId,
        garageTier: state.garageTier,
        activeSponsor: state.activeSponsor,
        rivals: state.rivals,
        activeSideBet: state.activeSideBet,
        activeCourierCityId: state.activeCourierCityId,
        marketplaceListings: state.marketplaceListings,
        rotiListings: state.rotiListings,
        verkkoautoListings: state.verkkoautoListings,
        pendingDeliveries: state.pendingDeliveries,
        playerListings: state.playerListings,
        kukonkoivuUnlocked: state.kukonkoivuUnlocked,
        kukonkoivuCompletedSeries: state.kukonkoivuCompletedSeries,
        activeKukonkoivuBracket: state.activeKukonkoivuBracket,
        prestigeLevel: state.prestigeLevel,
        hasBeatenGame: state.hasBeatenGame,
        unseenNewPartsCount: state.unseenNewPartsCount,
        ownedSubMods: state.ownedSubMods,
        bonusGarageSlots: state.bonusGarageSlots,
        pendingWheelSpins: state.pendingWheelSpins,
        workbenchJobs: state.workbenchJobs,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<GameState>;
        const mergedDay =
          typeof persisted.day === 'number' && Number.isFinite(persisted.day) && persisted.day >= 1
            ? persisted.day
            : currentState.day;
        const mergedEndDay =
          typeof persisted.seasonEndDay === 'number' && persisted.seasonEndDay >= mergedDay
            ? persisted.seasonEndDay
            : mergedDay + SEASON_LENGTH_DAYS - 1;
        const mergedCars = Array.isArray(persisted.cars) ? persisted.cars : currentState.cars;
        const mergedDiv =
          typeof persisted.divisionIndex === 'number'
            ? persisted.divisionIndex
            : currentState.divisionIndex;
        const mergedTrophies =
          typeof persisted.trophies === 'number' ? persisted.trophies : currentState.trophies;
        const mergedTotalWins =
          typeof persisted.totalCareerWins === 'number'
            ? persisted.totalCareerWins
            : typeof persisted.playerSeasonWins === 'number'
              ? persisted.playerSeasonWins
              : 0;
        const currentWeekCount = Math.min(24, Math.floor((mergedDay - 1) / 7) + 1);
        const defaultUnlockedWeeks = Array.from({ length: currentWeekCount }, (_, i) => i + 1);
        const mergedWeeks =
          Array.isArray(persisted.unlockedCalendarWeeks) && persisted.unlockedCalendarWeeks.length > 0
            ? unlockCalendarWeekForDay(persisted.unlockedCalendarWeeks, mergedDay)
            : defaultUnlockedWeeks;
        const retroAchs = collectStateAchievements({
          cars: mergedCars,
          garageTier: persisted.garageTier ?? currentState.garageTier,
          divisionIndex: mergedDiv,
          trophies: mergedTrophies,
          totalCareerWins: mergedTotalWins,
          unlockedCalendarWeeks: mergedWeeks,
        });
        const mergedAchievements = mergeAchievements(
          Array.isArray(persisted.unlockedAchievements) ? persisted.unlockedAchievements : [],
          retroAchs
        ).next;

        return {
          ...currentState,
          ...persisted,
          day: mergedDay,
          seasonEndDay: mergedEndDay,
          cars: mergedCars,
          totalCareerWins: mergedTotalWins,
          unlockedCalendarWeeks: mergedWeeks,
          unlockedAchievements: mergedAchievements,
          magazinesRead: typeof persisted.magazinesRead === 'number' ? persisted.magazinesRead : 0,
          ownedParts: Array.isArray(persisted.ownedParts) ? persisted.ownedParts : [],
          playerNickname:
            typeof persisted.playerNickname === 'string' ? persisted.playerNickname : '',
          leaderboardOptIn: Boolean(persisted.leaderboardOptIn),
          rivals:
            Array.isArray(persisted.rivals) && persisted.rivals.length > 0
              ? persisted.rivals.map((r) => ({
                  ...r,
                  carName: r.carModelId ? getCarModel(r.carModelId).name : sanitizeParodyText(r.carName),
                  tagline: sanitizeParodyText(r.tagline),
                }))
              : currentState.rivals,
          marketplaceListings: Array.isArray(persisted.marketplaceListings)
            ? persisted.marketplaceListings.map((l) => ({
                ...l,
                title: sanitizeParodyText(l.title),
                description: sanitizeParodyText(l.description),
              }))
            : currentState.marketplaceListings,
          rotiListings: Array.isArray(persisted.rotiListings)
            ? persisted.rotiListings.map((l) => ({
                ...l,
                title: sanitizeParodyText(l.title),
                description: sanitizeParodyText(l.description),
              }))
            : currentState.rotiListings,
          verkkoautoListings: Array.isArray(persisted.verkkoautoListings)
            ? persisted.verkkoautoListings.map((u) => ({
                ...u,
                description: sanitizeParodyText(u.description),
              }))
            : currentState.verkkoautoListings,
          activeSideBet: persisted.activeSideBet
            ? {
                ...persisted.activeSideBet,
                carName: sanitizeParodyText(persisted.activeSideBet.carName),
              }
            : null,
          pendingDeliveries: Array.isArray(persisted.pendingDeliveries)
            ? persisted.pendingDeliveries.map((d) => ({
                ...d,
                shopName: sanitizeParodyText(d.shopName),
                itemName: sanitizeParodyText(d.itemName),
              }))
            : [],
          playerListings: Array.isArray(persisted.playerListings)
            ? persisted.playerListings.map((p) => ({
                ...p,
                title: sanitizeParodyText(p.title),
              }))
            : [],
          lastCruisingDay:
            typeof persisted.lastCruisingDay === 'number' ? persisted.lastCruisingDay : 0,
          lastCoffeeDay:
            typeof persisted.lastCoffeeDay === 'number' ? persisted.lastCoffeeDay : 0,
          kukonkoivuUnlocked:
            typeof persisted.kukonkoivuUnlocked === 'boolean'
              ? persisted.kukonkoivuUnlocked
              : mergedDiv >= 3,
          kukonkoivuCompletedSeries: Array.isArray(persisted.kukonkoivuCompletedSeries)
            ? persisted.kukonkoivuCompletedSeries
            : [],
          activeKukonkoivuBracket: persisted.activeKukonkoivuBracket ?? null,
          prestigeLevel:
            typeof persisted.prestigeLevel === 'number' ? persisted.prestigeLevel : 0,
          hasBeatenGame: Boolean(persisted.hasBeatenGame),
          unseenNewPartsCount:
            typeof persisted.unseenNewPartsCount === 'number' ? persisted.unseenNewPartsCount : 0,
          ownedSubMods: Array.isArray(persisted.ownedSubMods) ? persisted.ownedSubMods : [],
          bonusGarageSlots:
            typeof persisted.bonusGarageSlots === 'number' ? persisted.bonusGarageSlots : 0,
          pendingWheelSpins:
            typeof persisted.pendingWheelSpins === 'number' ? persisted.pendingWheelSpins : 0,
          workbenchJobs: Array.isArray(persisted.workbenchJobs) ? persisted.workbenchJobs : [],
          muted: Boolean(persisted.muted),
          language: persisted.language === 'en' ? 'en' : 'fi',
          sfxVolume: typeof persisted.sfxVolume === 'number' ? persisted.sfxVolume : 85,
          screenShakeEnabled:
            typeof persisted.screenShakeEnabled === 'boolean' ? persisted.screenShakeEnabled : true,
          hasCreatedCharacter:
            typeof persisted.hasCreatedCharacter === 'boolean'
              ? persisted.hasCreatedCharacter
              : Boolean(persisted.hasSeenGuide),
          titleScreenVisible: !(
            typeof persisted.hasCreatedCharacter === 'boolean'
              ? persisted.hasCreatedCharacter
              : Boolean(persisted.hasSeenGuide)
          ),
        };
      },
    }
  )
);
