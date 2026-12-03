export type LocationId =
  | 'map'
  | 'vesivehmaa'
  | 'e75'
  | 'kilpiainen'
  | 'moysa'
  | 'sopenkorpi'
  | 'laune'
  | 'kujala'
  | 'liipola'
  | 'netti';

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
export type FuelGrade = '98E5' | 'E85' | 'NITRO';
export type WeatherType = 'sunny' | 'cool_evening' | 'windy_damp';

export type ForcedInductionId =
  | 'na'
  | 'cold_air_intake'
  | 'itb_throttle'
  | 'turbo_street'
  | 'supercharger'
  | 'twin_turbo'
  | 'turbo_race'
  | 'precision_88'
  | 'blower_pro';
export type ExhaustId =
  | 'pipe_20'
  | 'pipe_25'
  | 'pipe_30'
  | 'pipe_titanium'
  | 'pipe_40'
  | 'pipe_hood_exit';
export type GearboxId =
  | 'stock'
  | 'sport_clutch'
  | 'reinforced'
  | 'sequential_6'
  | 'race_dogbox'
  | 'powerglide_pro';
export type TireId =
  | 'street'
  | 'sport_radial'
  | 'semislick'
  | 'drag_radial'
  | 'dragslick'
  | 'pro_slick_big';
export type WeightReductionId =
  | 'stock'
  | 'bucket_seats'
  | 'stripped'
  | 'fiberglass'
  | 'carbon_body';
export type NosId = 'none' | 'dry_35' | 'wet_50' | 'pro_120' | 'dual_stage_250';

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
  importOnly?: boolean;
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
  optimalShiftRpm: number;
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
