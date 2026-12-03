import {
  ExhaustId,
  ForcedInductionId,
  FuelGrade,
  GearboxId,
  MachiningId,
  NosId,
  TireId,
  WeightReductionId,
} from '../types';

export interface PartOption<T extends string> {
  id: T;
  name: string;
  price: number;
  desc: string;
  hpMult?: number;
  hpFlat?: number;
  torqueMult?: number;
  weightDeltaKg?: number;
  gripBonus?: number;
  reliabilityBonus?: number; // reduces failure stress
  maxSafeBoost?: number;
  diameterInches?: number;
  nosHp?: number;
}

export const INDUCTION_PARTS: PartOption<ForcedInductionId>[] = [
  {
    id: 'na',
    name: 'Vapaastihengittävä (Vakio)',
    price: 0,
    desc: 'Luotettava vapari. Ei ahtopainetta, ei turbon viivettä.',
    hpMult: 1.0,
    torqueMult: 1.0,
    maxSafeBoost: 0,
  },
  {
    id: 'cold_air_intake',
    name: 'K&N Vapaavirtaussuodatin & Imusarja',
    price: 680,
    desc: 'Kevyt vapariviritys ja terävämpi imuääni (+10 % hv).',
    hpMult: 1.1,
    torqueMult: 1.08,
    maxSafeBoost: 0,
  },
  {
    id: 'itb_throttle',
    name: 'Jenvey Läppärungot (ITB)',
    price: 2150,
    desc: 'Kilpahenkinen vapari — huima kaasuvaste ja kireä laulu (+23 % hv).',
    hpMult: 1.23,
    torqueMult: 1.17,
    maxSafeBoost: 0,
  },
  {
    id: 'turbo_street',
    name: 'Katuturbo-sarja (Garrett T3)',
    price: 1850,
    desc: 'Reilu tehonlisäys keskikierroksille. Säädettävä ahtopaine tallissa.',
    hpMult: 1.32,
    torqueMult: 1.36,
    maxSafeBoost: 1.25,
  },
  {
    id: 'supercharger',
    name: 'Mekaaninen ahdin (Eaton Roots)',
    price: 3600,
    desc: 'Välitön alavääntö ja upea vinkuna heti tyhjäkäynniltä.',
    hpMult: 1.52,
    torqueMult: 1.62,
    maxSafeBoost: 1.55,
  },
  {
    id: 'twin_turbo',
    name: 'Twin-Turbo Kit (Garrett GT28RS ×2)',
    price: 4950,
    desc: 'Kaksi nopeasti heräävää kuulalaakeriturboa — leveä tehoalue!',
    hpMult: 1.68,
    torqueMult: 1.72,
    maxSafeBoost: 1.75,
  },
  {
    id: 'turbo_race',
    name: 'Iso Kisaturbo (Holset HX40 / Billet)',
    price: 6200,
    desc: 'Raaka yläkierrosten potku. Vaatii kestävän alakerran ja laatikon!',
    hpMult: 1.85,
    torqueMult: 1.78,
    maxSafeBoost: 2.0,
  },
  {
    id: 'precision_88',
    name: 'Precision PT8891 Pro Turbo',
    price: 9400,
    desc: 'Jättimäinen kiihdytysturbo Outlaw- ja Pro Mod -tehoille!',
    hpMult: 2.08,
    torqueMult: 2.02,
    maxSafeBoost: 2.25,
  },
  {
    id: 'blower_pro',
    name: 'Pro Blower (Weiand 8-71 Remmiahdin)',
    price: 12500,
    desc: 'Täysiverinen kiihdytysahdin suoraan konepellistä läpi.',
    hpMult: 2.25,
    torqueMult: 2.3,
    maxSafeBoost: 2.4,
  },
];

export const EXHAUST_PARTS: PartOption<ExhaustId>[] = [
  {
    id: 'pipe_20',
    name: '2" Vakioputkisto',
    price: 0,
    desc: 'Hiljainen ja ahdas. Kuristaa isompia tehoja.',
    hpMult: 1.0,
    diameterInches: 2.0,
  },
  {
    id: 'pipe_25',
    name: '2.5" Simons Sport-putkisto',
    price: 650,
    desc: 'Hieman syvempi murina ja parempi virtaus.',
    hpMult: 1.06,
    diameterInches: 2.5,
  },
  {
    id: 'pipe_30',
    name: '3" Martelius Rosteriputki',
    price: 1450,
    desc: 'Tukeva katu-uskottava pauke. Ihanteellinen turboautoille.',
    hpMult: 1.13,
    diameterInches: 3.0,
  },
  {
    id: 'pipe_titanium',
    name: '3.5" Akrapovič Titaaniputkisto',
    price: 2350,
    desc: 'Höyhenenkevyt titaaniputki (-14 kg) ja raju yläkierrosvirtaus.',
    hpMult: 1.18,
    weightDeltaKg: -14,
    diameterInches: 3.5,
  },
  {
    id: 'pipe_40',
    name: '4" Suoraputki / Zoomies',
    price: 2900,
    desc: 'Syvä, tärisyttävä jyrinä ja liekkejä vaihtokohdissa!',
    hpMult: 1.22,
    diameterInches: 4.0,
  },
  {
    id: 'pipe_hood_exit',
    name: '4.5" Konepeltiputki (Hood Exit)',
    price: 4400,
    desc: 'Ei mitään vastapainetta — lyhyt liekkiputki suoraan konepellistä (-20 kg)!',
    hpMult: 1.28,
    weightDeltaKg: -20,
    diameterInches: 4.5,
  },
];

export const GEARBOX_PARTS: PartOption<GearboxId>[] = [
  {
    id: 'stock',
    name: 'Vakiolaatikko',
    price: 0,
    desc: 'Kestää vakiotehot, mutta paukkuu helposti kovilla väännöillä.',
    reliabilityBonus: 0,
  },
  {
    id: 'sport_clutch',
    name: 'Sachs Race -kytkin & Short Shifter',
    price: 980,
    desc: 'Napakampi kytkin ja lyhyemmät vaihtovälit perusvirityksiin.',
    reliabilityBonus: 14,
  },
  {
    id: 'reinforced',
    name: 'Vahvistettu kytkin & rattaat (ZF)',
    price: 1900,
    desc: 'Nopeammat vaihdot ja selvästi parempi kesto katuautoille.',
    reliabilityBonus: 28,
  },
  {
    id: 'sequential_6',
    name: 'Samsonas 6-v Sekventiaalilaatikko',
    price: 3900,
    desc: 'Käsittämättömän nopea keppisekventiaali koville katu- ja rata-autoille.',
    reliabilityBonus: 44,
  },
  {
    id: 'race_dogbox',
    name: 'Liberty Suorakytkentä-kisalaatikko',
    price: 5400,
    desc: 'Räjähtävä vaihtoaika ja kestävyys tuhansille hevosvoimille.',
    reliabilityBonus: 58,
  },
  {
    id: 'powerglide_pro',
    name: 'Pro Powerglide 2-v Drag-laatikko',
    price: 8200,
    desc: 'Lähes tuhoutumaton kiihdytyslaatikko isoimpiin luokkiin!',
    reliabilityBonus: 80,
  },
];

export const TIRE_PARTS: PartOption<TireId>[] = [
  {
    id: 'street',
    name: 'Katurenkaat (195/65)',
    price: 0,
    desc: 'Edulliset ja kestävät, mutta sutii helposti lähdössä.',
    gripBonus: 0,
  },
  {
    id: 'sport_radial',
    name: 'Michelin Pilot Sport 4S',
    price: 580,
    desc: 'Laadukas sporttikumi — huomattavasti vähemmän sutimista kuin vakiolla.',
    gripBonus: 0.12,
  },
  {
    id: 'semislick',
    name: 'Semisliksit (Toyo Proxes R888R)',
    price: 1150,
    desc: 'Huomattavasti parempi pito kuminpolton jälkeen.',
    gripBonus: 0.24,
  },
  {
    id: 'drag_radial',
    name: 'Mickey Thompson ET Street R',
    price: 2050,
    desc: 'Katulaillinen drag-radiaali — kova pito jo 1/8-mailille asti!',
    gripBonus: 0.4,
  },
  {
    id: 'dragslick',
    name: 'Drag-sliksit (Hoosier Quick Time)',
    price: 2800,
    desc: 'Pehmeä kisakumi liimautuu Vesivehmaan asfalttiin.',
    gripBonus: 0.56,
  },
  {
    id: 'pro_slick_big',
    name: 'Hoosier 33×16 Pro Mod Big Slicks',
    price: 4600,
    desc: 'Jättimäiset kiihdytyssliksit rajuimmille yli 1000 hv lähdöille!',
    gripBonus: 0.78,
  },
];

export const WEIGHT_PARTS: PartOption<WeightReductionId>[] = [
  {
    id: 'stock',
    name: 'Vakio sisusta & pellit',
    price: 0,
    desc: 'Takapenkit, äänieristeet ja vararengas paikoillaan.',
    weightDeltaKg: 0,
  },
  {
    id: 'bucket_seats',
    name: 'Sparco Kuppipenkit & takapenkki pois',
    price: 480,
    desc: 'Kevyt katukevennys — mukava vielä ajaa mutta 60 kg kevyempi.',
    weightDeltaKg: -60,
  },
  {
    id: 'stripped',
    name: 'Täysi sisustan riisuminen',
    price: 950,
    desc: 'Penkit, matot, äänieristeet ja ylimääräinen rauta pois. -105 kg.',
    weightDeltaKg: -105,
  },
  {
    id: 'fiberglass',
    name: 'Lasikuituosat & polykarbonaatti',
    price: 2650,
    desc: 'Konepelti, lokasuojat ja lasit kevyiksi. -195 kg.',
    weightDeltaKg: -195,
  },
  {
    id: 'carbon_body',
    name: 'Hiilikuitukori & titaanipultit',
    price: 5900,
    desc: 'Äärimmäinen pro-tason painonpudotus kiitotielle. -280 kg!',
    weightDeltaKg: -280,
  },
];

export const NOS_PARTS: PartOption<NosId>[] = [
  {
    id: 'none',
    name: 'Ei ilokaasua',
    price: 0,
    desc: 'Pelkkää mekaanista voimaa.',
    nosHp: 0,
  },
  {
    id: 'dry_35',
    name: 'ZEX Dry-Shot (+35 hv)',
    price: 850,
    desc: 'Turvallinen ja edullinen aloitus-ilokaasu pikkulohkoille.',
    nosHp: 35,
  },
  {
    id: 'wet_50',
    name: 'NOS Wet-Kit (+65 hv)',
    price: 1600,
    desc: 'Napista lisäpotkua suoralle. Täytettävissä Möysän Essolla.',
    nosHp: 65,
  },
  {
    id: 'pro_120',
    name: 'Nitrous Express Pro Fogger (+160 hv)',
    price: 3900,
    desc: 'Raju ilokaasuruiskutus! Varovasti vakiokoneella.',
    nosHp: 160,
  },
  {
    id: 'dual_stage_250',
    name: 'Dual-Stage Direct Port NOS (+260 hv)',
    price: 6800,
    desc: 'Kaksivaiheinen suoraruiskutus-NOS — vaatii takomännät ja kylmät hermot!',
    nosHp: 260,
  },
];

export interface MachiningOption {
  id: MachiningId;
  name: string;
  price: number;
  desc: string;
  hpMult: number;
  torqueMult: number;
  redlineBonus: number;
  reliabilityBonus: number;
}

export const MACHINING_OPTIONS: MachiningOption[] = [
  {
    id: 'port_head',
    name: 'Kannen porttaus & kanavien kiillotus',
    price: 1200,
    desc: 'Parempi hengitys yläkierroksilla (+9% hv).',
    hpMult: 1.09,
    torqueMult: 1.05,
    redlineBonus: 250,
    reliabilityBonus: 4,
  },
  {
    id: 'bore_block',
    name: 'Lohkon poraus & takomännät',
    price: 2400,
    desc: 'Enemmän kuutiotilavuutta ja selvästi vahvempi alakerta (+12% hv, kestää ahtoja).',
    hpMult: 1.12,
    torqueMult: 1.14,
    redlineBonus: 200,
    reliabilityBonus: 24,
  },
  {
    id: 'cam_grind',
    name: 'Nokka-akselin hionta (Jyrkkä profiili)',
    price: 1550,
    desc: 'Kireä tyhjäkäynti ja kova ylärekisterin veto (+11% hv, +450 rpm).',
    hpMult: 1.11,
    torqueMult: 1.06,
    redlineBonus: 450,
    reliabilityBonus: -4,
  },
  {
    id: 'light_flywheel',
    name: 'Vauhtipyörän kevennys & tasapainotus',
    price: 950,
    desc: 'Kone herää nopeammin ja kiertää puhtaammin (+5% hv, +300 rpm).',
    hpMult: 1.05,
    torqueMult: 1.03,
    redlineBonus: 300,
    reliabilityBonus: 8,
  },
  {
    id: 'ecu_standalone',
    name: 'MaxxECU / Haltech -ohjaus & penkkisäätö',
    price: 2100,
    desc: 'Tarkka polttoaine- ja sytkäkartta (+14% hv, +350 rpm, +14 luotettavuus).',
    hpMult: 1.14,
    torqueMult: 1.12,
    redlineBonus: 350,
    reliabilityBonus: 14,
  },
  {
    id: 'billet_crank',
    name: 'Takokampiakseli & H-profiiliveivit (Billet)',
    price: 4200,
    desc: 'Kilpatason alakerta kestää äärimmäiset ahdot ja kierrokset (+10% hv, +500 rpm)!',
    hpMult: 1.1,
    torqueMult: 1.12,
    redlineBonus: 500,
    reliabilityBonus: 35,
  },
];

export interface FuelGradeInfo {
  id: FuelGrade;
  name: string;
  pricePerLiter: number;
  powerMult: number;
  knockResistance: number; // reduces engine stress
  desc: string;
}

export const FUEL_GRADES: Record<FuelGrade, FuelGradeInfo> = {
  '98E5': {
    id: '98E5',
    name: '98E5 Bensiini',
    pricePerLiter: 2.1,
    powerMult: 1.0,
    knockResistance: 0,
    desc: 'Peruslaadukas pumppubensa. Sopii kaikille katuautoille.',
  },
  E85: {
    id: 'E85',
    name: 'E85 / Kisabensa',
    pricePerLiter: 4.5,
    powerMult: 1.08,
    knockResistance: 14,
    desc: 'Korkea oktaaniluku: +8% tehoa ja vähentää nakutusriskiä ahdoilla.',
  },
  NITRO: {
    id: 'NITRO',
    name: 'Nitrometaani',
    pricePerLiter: 18.0,
    powerMult: 1.24,
    knockResistance: -10,
    desc: 'Raakaa kiihdytyspolttoainetta (+24% tehoa). Pakollinen Top Fuel -luokassa!',
  },
};
