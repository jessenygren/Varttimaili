export type LocationId =
  | 'map'
  | 'vesivehmaa'
  | 'kukonkoivu'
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
  | 'billet_crank'
  | 'shift_kit'
  | 'gearbox_reinforce'
  | 'diff_reinforce';

export type DiffId = 'open' | 'kemppi_weld' | 'lsd_clutch' | 'torsen' | 'race_spool';

export type OilGradeId = 'mineral' | 'synthetic' | 'ester_race';

export interface OilState {
  condition: number; // 0 - 100%
  grade: OilGradeId;
  ceramicRacesLeft: number; // > 0 when Kera-X1 / RVS-Suoja Pro ceramic treatment is active
}

export interface CarFluids {
  engineOil: OilState;
  gearboxOil: OilState;
  diffOil: OilState;
}

/** Stackable modular engine sub-upgrades (in addition to induction & exhaust) */
export interface EngineSubMods {
  intake?: 'stock' | 'sport_manifold' | 'carbon_plenum' | 'billet_race_intake';
  header?: 'stock' | 'tubular_header' | 'equal_length_race' | 'inconel_header';
  intercooler?: 'stock' | 'fmic_street' | 'fmic_pro' | 'water_to_air_ice';
  fuelSystem?: 'stock' | 'high_flow_pump' | 'big_injectors_ecu' | 'dual_rail_methanol';
  internals?: 'stock' | 'forged_pistons' | 'forged_rods_studs' | 'full_billet_rotating';
}

/** Stackable modular weight-reduction upgrades */
export interface WeightSubMods {
  rearSeatsRemoved?: boolean;
  soundDeadeningRemoved?: boolean;
  racingBucketSeat?: boolean;
  lightweightHood?: boolean;
  lexanWindows?: boolean;
  tubeFrontEnd?: boolean;
}

/** Dedicated EV modular upgrades */
export interface EvMods {
  inverter: 'stock' | 'power_inverter' | 'sic_race_inverter';
  bms: 'stock' | 'stage1_map' | 'ludicrous_map' | 'uncapped_discharge';
  motor: 'stock' | 'rewound_stator' | 'carbon_rotor_hi_rpm' | 'multi_motor_conversion';
  battery: 'stock' | 'light_race_pack' | 'high_discharge_cells' | 'active_chiller';
}

export type MechanicalFailureType =
  | 'none'
  | 'engine'
  | 'gearbox'
  | 'diff'
  | 'tires'
  | 'ev_battery'
  | 'ev_inverter'
  | 'ev_motor';

export interface CarParts {
  induction: ForcedInductionId;
  exhaust: ExhaustId;
  gearbox: GearboxId;
  tires: TireId;
  weight: WeightReductionId;
  nos: NosId;
  diff?: DiffId;
}

export interface CarTuning {
  boostBar: number; // 0.0 - 2.6 bar (only applies if forced induction != 'na')
  finalDrive: number; // 2.20 - 4.80 (lower = taller/higher top speed, higher = quicker acceleration)
  gearRatios?: number[]; // Optional per-gear custom ratios (available on upgraded gearboxes!)
  tirePressurePsi: number; // Legacy PSI (kept for backwards compatibility)
  tirePressureBar?: number; // Modern bar scale (0.70 - 2.80 bar)
  launchRpm: number; // 2000 - 7500 RPM
  ignitionTiming?: number; // -4 to +6 deg (ICE)
  evPowerPct?: number; // 60 - 130% EV discharge limit
  evReductionRatio?: number; // 5.0 - 12.0 EV single-speed reduction ratio
}

export interface CarCondition {
  engine: number; // 0 - 100
  gearbox: number; // 0 - 100
  tires: number; // 0 - 100
  diff?: number; // 0 - 100
  evBattery?: number; // 0 - 100 (EV)
  evInverter?: number; // 0 - 100 (EV)
  evMotor?: number; // 0 - 100 (EV)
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
  defaultDiff?: DiffId;
  isMidEngine?: boolean;
  rewardOnly?: boolean; // Kukonkoivu secret prize cars or WheelSpin ultra-rares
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
  engineSubMods?: EngineSubMods;
  weightSubMods?: WeightSubMods;
  evMods?: EvMods;
  fluids?: CarFluids;
  partConditions?: Partial<Record<keyof CarParts, number>>; // Per-part condition 0..100 (anti-exploit!)
  machining: MachiningId[];
  tuning: CarTuning;
  condition: CarCondition;
  fuel: number; // liters
  fuelGrade: FuelGrade;
  nosBottles: number; // 0 - 100%
  bestEt: number | null;
  bestTrapKmh: number | null;
  bestTopSpeedKmh?: number | null;
  totalDistanceKm?: number; // Player-driven distance tracked for Leaderboards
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
  repairReadyDay?: number; // If > current day, car is in Kujala or DIY repair bay
  repairSource?: 'kujala' | 'diy';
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
  diffStressRisk: number; // 0 - 100 (danger above 65)
  tireStressRisk: number; // 0 - 100 (wrong pressure / wear risk)
  evBatteryRisk: number; // 0 - 100 (EV)
  evInverterRisk: number; // 0 - 100 (EV)
  evMotorRisk: number; // 0 - 100 (EV)
  tireCategory: 'street' | 'semislick' | 'full_slick';
  idealTirePressureRange: [number, number]; // [minBar, maxBar]
  tirePressureBar: number;
  showiness: number; // 0 - 100 Näyttävyys (scales Cruising payouts!)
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
  rivalHp?: number;
  rivalTuningSummary?: string[];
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
  mode: 'season' | 'test' | 'sidebet' | 'kukonkoivu';
  opponentName: string;
  opponentCarName: string;
  playerWon: boolean;
  falseStart: boolean;
  opponentFalseStart?: boolean;
  opponentFailure?: MechanicalFailureType;
  mechanicalFailure: MechanicalFailureType;
  failureReasonText?: string;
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
  diffWear?: number;
  tireWear: number;
  newRecord: boolean;
}

export interface RaceSetupPayload {
  mode: 'season' | 'test' | 'sidebet' | 'kukonkoivu';
  venue?: 'airfield' | 'street' | 'kukonkoivu';
  kukonkoivuSeriesId?: string;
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
  rivalHp?: number;
  rivalTuningSummary?: string[];
  stakeOrPrize: number;
  rivalId?: string;
}

export interface WeatherInfo {
  type: WeatherType;
  label: string;
  shortDesc: string;
  tempC: number;
  moisture: 'dry' | 'damp' | 'wet';
  gripMultiplier: number;
  powerMultiplier: number;
  burnoutNeededBonus: number;
}
