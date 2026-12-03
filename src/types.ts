export type LocationId =
  | 'map'
  | 'vesivehmaa'
  | 'e75'
  | 'grillikahvila'
  | 'kilpiainen'
  | 'moysa'
  | 'sopenkorpi'
  | 'laune'
  | 'mukkula'
  | 'ahtiala'
  | 'kujala'
  | 'detailputka'
  | 'liipola'
  | 'netti';

export type WindowTintId = 'none' | 'light' | 'dark' | 'limo';
export type HeadlightTypeId = 'halogen' | 'xenon' | 'led' | 'kusivalot';
export type LiveryWrapId =
  | 'none'
  | 'racing_stripes'
  | 'side_flames'
  | 'rally_stripe'
  | 'two_tone_black'
  | 'carbon_hood';
export type CustomWheelStyleId =
  | 'stock'
  | 'steel'
  | 'alloy'
  | 'bbs'
  | 'fuchs'
  | 'muscle'
  | 'inca'
  | 'ev_aero'
  | 'slick';

export type DealershipId = 'mukkula' | 'laune' | 'ahtiala';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export type CalendarEventType =
  | 'kujala_sale'
  | 'laune_cruising'
  | 'vesivehmaa_gp'
  | 'esso_cheap_fuel'
  | 'kilpiainen_fest'
  | 'paijat_championship';

export interface CalendarEventDef {
  cycleDay: number; // 1..14 recurring cycle
  type: CalendarEventType;
  title: string;
  shortTitle: string;
  locationLabel: string;
  description: string;
  accentColor: string;
}

export type EngineType =
  | 'i4'
  | 'i5'
  | 'i6'
  | 'v6'
  | 'v8'
  | 'v10'
  | 'v12'
  | 'boxer'
  | 'rotary'
  | 'electric'
  | 'topfuel';
export type CarCountry =
  | 'Japani'
  | 'Saksa'
  | 'USA'
  | 'Ruotsi'
  | 'Italia'
  | 'Ranska'
  | 'Iso-Britannia'
  | 'Neuvostoliitto'
  | 'Etelä-Korea'
  | 'Kiina';
export type CarDecade = 1950 | 1960 | 1970 | 1980 | 1990 | 2000 | 2010 | 2020;
export type Drivetrain = 'FWD' | 'RWD' | 'AWD';

export type GarageTierId = 'sopenkorpi' | 'saksala' | 'salpakangas' | 'jokimaa';

export interface GarageTierDef {
  id: GarageTierId;
  name: string;
  area: string;
  capacity: number;
  price: number;
  description: string;
}
export type FuelGrade = '98E5' | 'E85' | 'DIESEL' | 'NITRO';
export type WeatherType = 'sunny' | 'cool_evening' | 'windy_damp';

export type ForcedInductionId =
  | 'na'
  | 'cold_air_intake'
  | 'itb_throttle'
  | 'diesel_pump_7mm'
  | 'turbo_street'
  | 'holset_hx40'
  | 'supercharger'
  | 'twin_scroll_gtx'
  | 'twin_turbo'
  | 'turbo_race'
  | 'precision_88'
  | 'blower_pro'
  | 'alibaba_turbo_t34'
  | 'alibaba_electric_blower'
  | 'alibaba_gt45_big';
export type ExhaustId =
  | 'pipe_20'
  | 'pipe_25'
  | 'pipe_30'
  | 'pipe_35_diesel'
  | 'pipe_side_exit'
  | 'pipe_titanium'
  | 'pipe_40'
  | 'pipe_hood_exit'
  | 'alibaba_pipe_35';
export type GearboxId =
  | 'stock'
  | 'sport_clutch'
  | 'reinforced'
  | 'zf_gs6'
  | 'sequential_6'
  | 'dct_race'
  | 'race_dogbox'
  | 'th400_transbrake'
  | 'powerglide_pro'
  | 'alibaba_clutch_6puck'
  | 'alibaba_seq_6';
export type TireId =
  | 'street'
  | 'sport_radial'
  | 'semislick'
  | 'mh_racemaster'
  | 'drag_radial'
  | 'hoosier_qtp'
  | 'dragslick'
  | 'pro_slick_big'
  | 'alibaba_semislick'
  | 'alibaba_dragslick';
export type WeightReductionId =
  | 'stock'
  | 'bucket_seats'
  | 'stripped'
  | 'lexan_windows'
  | 'fiberglass'
  | 'tube_front'
  | 'carbon_body'
  | 'alibaba_carbon_kit';
export type NosId =
  | 'none'
  | 'dry_35'
  | 'wet_50'
  | 'pro_120'
  | 'progressive_180'
  | 'dual_stage_250'
  | 'alibaba_nos_150';

export type MachiningId =
  | 'port_head'
  | 'bore_block'
  | 'cam_grind'
  | 'light_flywheel'
  | 'ecu_standalone'
  | 'billet_crank';

export interface CarParts {
  induction: ForcedInductionId;
  exhaust: ExhaustId;
  gearbox: GearboxId;
  tires: TireId;
  weight: WeightReductionId;
  nos: NosId;
}

export interface CarTuning {
  boostBar: number; // 0.0 - 2.6 bar (only applies if forced induction != 'na')
  finalDrive: number; // 2.80 - 4.80 (higher = quicker acceleration, lower top speed)
  tirePressurePsi: number; // 12 - 36 PSI (lower = more drag grip, slightly more rolling resistance)
  launchRpm: number; // 2000 - 7500 RPM
}

export interface CarCondition {
  engine: number; // 0 - 100
  gearbox: number; // 0 - 100
  tires: number; // 0 - 100
}

export interface CarModel {
  id: string;
  name: string;
  year: number;
  decade: CarDecade;
  country: CarCountry;
  tier: 1 | 2 | 3 | 4;
  price: number;
  engineType: EngineType;
  drivetrain: Drivetrain;
  baseHp: number;
  baseTorqueNm: number;
  baseWeightKg: number;
  baseGrip: number; // 0.65 - 1.6
  redlineRpm: number;
  idleRpm: number;
  gears: number;
  defaultColor: string;
  fuelCapacity: number; // liters
  bodyStyle:
    | 'boxy_sedan'
    | 'coupe'
    | 'hatchback'
    | 'wagon'
    | 'van'
    | 'muscle'
    | 'pickup'
    | 'jdm_coupe'
    | 'rally_sedan'
    | 'supercar'
    | 'promod'
    | 'topfuel';
  lengthPx: number;
  widthPx: number;
  description: string;
  defaultInduction?: ForcedInductionId;
  requiresNitro?: boolean;
  isDiesel?: boolean;
  importOnly?: boolean;
  dealership: DealershipId;
  isNew: boolean;
  isRacingEdition?: boolean;
  usedConditionPct?: number; // 45-95 for used cars
  usedMileageKm?: number;
  rustLevel?: number; // 0-1 visible rust on worn used cars
}

export interface UsedPartListing {
  id: string;
  source: 'naamakirja' | 'roti';
  title: string;
  sellerName: string;
  locationLabel: string;
  description: string;
  price: number;
  kind: 'part' | 'fuel_canister' | 'nos_bottle' | 'fiilis_item';
  partCategory?: keyof CarParts;
  partId?: string;
  conditionNote: string;
  isMystery?: boolean;
  sold: boolean;
}

export interface UsedCarListing {
  id: string;
  modelId: string;
  color: string;
  year: number;
  mileageKm: number;
  sellerName: string;
  city: string;
  description: string;
  price: number;
  condition: CarCondition;
  bonusParts: Partial<CarParts>;
  rustLevel?: number;
  sold: boolean;
}

export interface PendingDelivery {
  id: string;
  kind: 'part' | 'car';
  shopName: string;
  itemName: string;
  targetCarId?: string;
  partCategory?: keyof CarParts;
  partId?: string;
  carModelId?: string;
  carColor?: string;
  arrivesOnDay: number;
}

export interface PlayerSaleListing {
  id: string;
  kind: 'car' | 'part';
  platform: 'verkkoauto' | 'naamakirja' | 'roti';
  title: string;
  askingPrice: number;
  marketValue: number;
  listedOnDay: number;
  daysListed: number;
  lastBuyerComment: string | null;
  // For car sales: snapshot of the car being sold (removed from garage while listed, returned if cancelled)
  carSnapshot?: OwnedCar;
  // For part sales:
  partCategory?: keyof CarParts;
  partId?: string;
}

export interface OwnedCar {
  instanceId: string;
  modelId: string;
  nickname?: string;
  color: string;
  parts: CarParts;
  machining: MachiningId[];
  tuning: CarTuning;
  condition: CarCondition;
  fuel: number; // liters
  fuelGrade: FuelGrade;
  nosBottles: number; // 0 - 100%
  bestEt: number | null;
  bestTrapKmh: number | null;
  bestTopSpeedKmh?: number | null;
  racesRun: number;
  wins?: number;
  losses?: number;
  isUsed?: boolean;
  rustLevel?: number; // 0..1 (cleared to 0 on repaint)
  odometerKm?: number;
  swappedEngineId?: string; // Optional engine swap installed
  windowTint?: WindowTintId;
  headlightType?: HeadlightTypeId;
  liveryWrap?: LiveryWrapId;
  customWheelStyle?: CustomWheelStyleId;
  customWheelColor?: string;
  repairReadyDay?: number; // If > current day, car is in Kujala repair bay
}

export interface ComputedCarSpecs {
  hp: number;
  torqueNm: number;
  weightKg: number;
  grip: number;
  redlineRpm: number;
  idleRpm: number;
  gears: number;
  exhaustDiameterInches: number;
  hasTurbo: boolean;
  hasSupercharger: boolean;
  hasNos: boolean;
  nosHpBonus: number;
  engineStressRisk: number; // 0 - 100 (danger above 65)
  gearboxStressRisk: number; // 0 - 100 (danger above 65)
  estimatedEt: number;
  peakHpRpm: number;
  peakTorqueRpm: number;
  optimalShiftRpm: number;
  powerband: 'electric' | 'diesel' | 'low_end' | 'balanced' | 'high_rev' | 'big_turbo';
  powerbandLabel: string;
  isDiesel: boolean;
  voimasavuLevel: number; // 0..1 black diesel smoke intensity
  wrongFuel: boolean; // true if petrol in diesel or diesel in petrol
  effectiveEngineType: EngineType;
  swappedEngineName?: string;
  carClass: 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'X';
  pi: number; // Forza-style Performance Index (100 - 999)
  hpPerTon: number;
}

export interface SponsorContract {
  id: string;
  name: string;
  tagline: string;
  minDivisionIndex: number; // 0 = 5. Div, 5 = Top Fuel SM
  raceStipend: number; // € per race
  winBonus: number; // € extra on win
  durationRaces: number;
  accentColor: string;
}

export interface ActiveSponsor {
  contractId: string;
  racesRemaining: number;
}

export type AvatarArchetype =
  | 'lippalakki_takapiiska'
  | 'amis_viikset'
  | 'jenkkiauto_tottoro'
  | 'koneistamo_pipo'
  | 'naiskuski_ponnari'
  | 'naiskuski_aurinkolasit'
  | 'naiskuski_kypara'
  | 'liekki_kypara'
  | 'kalastajahattu'
  | 'irokeesi_huivi'
  | 'hitsari_parta'
  | 'turbo_nortti';

export interface AiRival {
  id: string;
  name: string;
  gender: 'm' | 'f';
  avatar: AvatarArchetype;
  avatarBg: string;
  tagline: string;
  carName: string;
  carModelId: string;
  color: string;
  bodyStyle: CarModel['bodyStyle'];
  engineType: EngineType;
  targetEt: number; // seconds for 1/4 mile
  targetTrapKmh: number;
  reactionRange: [number, number];
  points: number;
  wins: number;
}

export interface DivisionDef {
  index: number;
  name: string;
  shortName: string;
  description: string;
  racesPerSeason: number;
  winPrize: number;
  participationPrize: number;
  seasonBonus1st: number;
  etRange: [number, number]; // [fastest, slowest] AI ET
  maxClass?: 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'X' | null; // null/undefined = open class
  maxHp?: number | null; // null/undefined = no HP cap
  rivals: Omit<AiRival, 'points' | 'wins'>[];
}

export interface SideBetChallenge {
  id: string;
  rivalName: string;
  avatar: AvatarArchetype;
  avatarBg: string;
  carName: string;
  carModelId: string;
  color: string;
  bodyStyle: CarModel['bodyStyle'];
  engineType: EngineType;
  stake: number;
  targetEt: number;
  targetTrapKmh: number;
  taunt: string;
}

export interface RaceTelemetryResult {
  mode: 'season' | 'test' | 'sidebet';
  opponentName: string;
  opponentCarName: string;
  playerWon: boolean;
  falseStart: boolean;
  mechanicalFailure: 'none' | 'engine' | 'gearbox';
  playerRt: number; // seconds
  player60ft: number; // seconds
  playerEighthEt: number; // seconds
  playerQuarterEt: number | null; // null if DNF/DQ
  playerTrapKmh: number;
  opponentRt: number;
  opponent60ft: number;
  opponentEighthEt: number;
  opponentQuarterEt: number;
  opponentTrapKmh: number;
  prizeMoney: number;
  sponsorMoney: number;
  fuelUsed: number;
  nosUsed: number;
  engineWear: number;
  gearboxWear: number;
  tireWear: number;
  newRecord: boolean;
}

export interface RaceSetupPayload {
  mode: 'season' | 'test' | 'sidebet';
  venue?: 'airfield' | 'street';
  rivalName: string;
  rivalAvatar: AvatarArchetype;
  rivalAvatarBg: string;
  rivalCarName: string;
  rivalCarModelId: string;
  rivalColor: string;
  rivalBodyStyle: CarModel['bodyStyle'];
  rivalEngineType: EngineType;
  rivalTargetEt: number;
  rivalTargetTrapKmh: number;
  rivalReactionRange: [number, number];
  stakeOrPrize: number;
  rivalId?: string;
}

export interface WeatherInfo {
  type: WeatherType;
  label: string;
  shortDesc: string;
  tempC: number;
  gripMultiplier: number;
  powerMultiplier: number;
  burnoutNeededBonus: number;
}
