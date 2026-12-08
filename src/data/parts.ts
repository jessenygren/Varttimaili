import {
  CarModel,
  CarParts,
  ExhaustId,
  ForcedInductionId,
  FuelGrade,
  GearboxId,
  MachiningId,
  NosId,
  OwnedCar,
  TireId,
  WeightReductionId,
} from '../types';
import { getEngineSwap } from './engines';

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
  maxTorqueNm?: number; // Realistic rated torque capacity (Nm) for gearboxes
  maxSafeBoost?: number;
  diameterInches?: number;
  nosHp?: number;
  gearsOverride?: number; // Overrides vehicle gear count when installed
  aladdinOnly?: boolean; // Exclusive unbranded knockoff from AladdinBaba.auto (hidden from Kujala)
  hiddenFailureRisk?: number; // Internal hidden breakdown multiplier/probability (never shown in UI!)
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
    name: 'Koo&Än Vapaavirtaussuodatin & Imusarja',
    price: 220,
    desc: 'Kevyt vapariviritys ja terävämpi imuääni (+10 % hv).',
    hpMult: 1.1,
    torqueMult: 1.08,
    maxSafeBoost: 0,
  },
  {
    id: 'itb_throttle',
    name: 'Jenvi Läppärungot (ITB)',
    price: 3400,
    desc: 'Kilpahenkinen vapari — huima kaasuvaste ja kireä laulu (+23 % hv). Vain bensakoneille!',
    hpMult: 1.23,
    torqueMult: 1.17,
    maxSafeBoost: 0,
  },
  {
    id: 'diesel_pump_7mm',
    name: 'Mynä-Tiisseli 7mm Syöttöpumppu',
    price: 1850,
    desc: 'Suomalaista diesel-viritysperinnettä! Syöttö tappiin, +42 % vääntöä ja kunnon musta voimasavuvana!',
    hpMult: 1.38,
    torqueMult: 1.48,
    maxSafeBoost: 1.65,
  },
  {
    id: 'turbo_street',
    name: 'Katuturbo-sarja (Barretti T3)',
    price: 1950,
    desc: 'Reilu tehonlisäys keskikierroksille. Säädettävä ahtopaine tallissa.',
    hpMult: 1.32,
    torqueMult: 1.36,
    maxSafeBoost: 1.25,
  },
  {
    id: 'holset_hx40',
    name: 'Holsetti Superi (Superturbo)',
    price: 4600,
    desc: 'Superturbo-dieseleiden ja isojen kutosien legenda! Hurja vääntö ja paksu voimasavu dieseleissä.',
    hpMult: 1.62,
    torqueMult: 1.72,
    maxSafeBoost: 1.95,
  },
  {
    id: 'supercharger',
    name: 'Mekaaninen ahdin (Iittoni Roots)',
    price: 6800,
    desc: 'Välitön alavääntö ja upea vinkuna heti tyhjäkäynniltä.',
    hpMult: 1.52,
    torqueMult: 1.62,
    maxSafeBoost: 1.55,
  },
  {
    id: 'twin_scroll_gtx',
    name: 'Barretti TuplaSkrolli II',
    price: 9800,
    desc: 'Huippunopeasti heräävä kuulalaakeriahdin nykyaikaisiin bensakoneisiin.',
    hpMult: 1.66,
    torqueMult: 1.64,
    maxSafeBoost: 1.85,
  },
  {
    id: 'twin_turbo',
    name: 'Twin-Turbo Kit (Barretti GT28RS ×2)',
    price: 12900,
    desc: 'Kaksi nopeasti heräävää kuulalaakeriturboa — leveä tehoalue!',
    hpMult: 1.68,
    torqueMult: 1.72,
    maxSafeBoost: 1.75,
  },
  {
    id: 'turbo_race',
    name: 'Iso Kisaturbo (Holsetti Superi / Billet)',
    price: 16500,
    desc: 'Raaka yläkierrosten potku. Vaatii kestävän alakerran ja laatikon!',
    hpMult: 1.85,
    torqueMult: 1.78,
    maxSafeBoost: 2.0,
  },
  {
    id: 'precision_88',
    name: 'Presisiooni PT8891 Pro Turbo',
    price: 26500,
    desc: 'Jättimäinen kiihdytysturbo Outlaw- ja Pro Mod -tehoille!',
    hpMult: 2.08,
    torqueMult: 2.02,
    maxSafeBoost: 2.25,
  },
  {
    id: 'blower_pro',
    name: 'Pro Blower (Veijanti 8-71 Remmiahdin)',
    price: 38000,
    desc: 'Täysiverinen kiihdytysahdin suoraan konepellistä läpi.',
    hpMult: 2.25,
    torqueMult: 2.3,
    maxSafeBoost: 2.4,
  },
  {
    id: 'alibaba_turbo_t34',
    name: 'Universal T3/T4 Super Turbo Kit (Unbranded)',
    price: 590,
    desc: 'Bränditön yleismallinen T3/T4-turbosarja. Paljon ahtoa edulliseen hintaan.',
    hpMult: 1.38,
    torqueMult: 1.4,
    maxSafeBoost: 1.35,
    aladdinOnly: true,
    hiddenFailureRisk: 0.24,
  },
  {
    id: 'alibaba_electric_blower',
    name: 'Super Pro Blower Kit Universal (Unbranded)',
    price: 1290,
    desc: 'Bränditön yleismallinen mekaaninen ahdinsarja reilulla alaväännöllä.',
    hpMult: 1.56,
    torqueMult: 1.64,
    maxSafeBoost: 1.6,
    aladdinOnly: true,
    hiddenFailureRisk: 0.28,
  },
  {
    id: 'alibaba_gt45_big',
    name: 'GT45 1000HP Billet Monster Turbo (Unbranded)',
    price: 1890,
    desc: 'Jättimäinen bränditön GT45-kisaturbo huippukierrosten tehoille.',
    hpMult: 1.94,
    torqueMult: 1.88,
    maxSafeBoost: 2.1,
    aladdinOnly: true,
    hiddenFailureRisk: 0.34,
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
    name: '2.5" Simppa Sport-putkisto',
    price: 320,
    desc: 'Hieman syvempi murina ja parempi virtaus.',
    hpMult: 1.06,
    diameterInches: 2.5,
  },
  {
    id: 'pipe_30',
    name: '3" Marteli Rosteriputki',
    price: 890,
    desc: 'Tukeva katu-uskottava pauke. Ihanteellinen turboautoille.',
    hpMult: 1.13,
    diameterInches: 3.0,
  },
  {
    id: 'pipe_35_diesel',
    name: '3.5" Suora Voimasavuputki (Diesel)',
    price: 1150,
    desc: 'Suora nokiputki ilman pönttöjä — maksimoi mustan voimasavun ja turbon vihellyksen!',
    hpMult: 1.17,
    diameterInches: 3.5,
  },
  {
    id: 'pipe_side_exit',
    name: '3.5" Kylkiputket (Side-Exit)',
    price: 2600,
    desc: 'Lyhyet sivuputket suoraan takapyörien eteen (-10 kg). Vain takavetoisille!',
    hpMult: 1.17,
    weightDeltaKg: -10,
    diameterInches: 3.5,
  },
  {
    id: 'pipe_titanium',
    name: '3.5" Akrapovič Titaaniputkisto',
    price: 7800,
    desc: 'Höyhenenkevyt titaaniputki (-14 kg) ja raju yläkierrosvirtaus.',
    hpMult: 1.18,
    weightDeltaKg: -14,
    diameterInches: 3.5,
  },
  {
    id: 'pipe_40',
    name: '4" Suoraputki / Zoomies',
    price: 4900,
    desc: 'Syvä, tärisyttävä jyrinä ja liekkejä vaihtokohdissa!',
    hpMult: 1.22,
    diameterInches: 4.0,
  },
  {
    id: 'pipe_hood_exit',
    name: '4.5" Konepeltiputki (Hood Exit)',
    price: 9400,
    desc: 'Ei mitään vastapainetta — lyhyt liekkiputki suoraan konepellistä (-20 kg)!',
    hpMult: 1.28,
    weightDeltaKg: -20,
    diameterInches: 4.5,
  },
  {
    id: 'alibaba_pipe_35',
    name: '3.5" Rainbow Titanium-Look Exhaust (Unbranded)',
    price: 390,
    desc: 'Kevyt sateenkaarisinistetty yleismallinen 3.5" sporttiputkisto (-10 kg).',
    hpMult: 1.18,
    weightDeltaKg: -10,
    diameterInches: 3.5,
    aladdinOnly: true,
    hiddenFailureRisk: 0.14,
  },
];

export const GEARBOX_PARTS: PartOption<GearboxId>[] = [
  {
    id: 'stock',
    name: 'Vakiolaatikko',
    price: 0,
    desc: 'Kestää vakiotehot (+25 % pelivara), mutta paukkuu helposti kovilla väännöillä.',
    reliabilityBonus: 0,
  },
  {
    id: 'sport_clutch',
    name: 'Saksi Race -kytkin & Short Shifter',
    price: 680,
    desc: 'Napakampi kytkin ja lyhyemmät vaihtovälit perusvirityksiin (kesto n. 420 Nm).',
    reliabilityBonus: 14,
    maxTorqueNm: 420,
  },
  {
    id: 'reinforced',
    name: 'Vahvistettu kytkin & rattaat (ZetaÄf)',
    price: 1950,
    desc: 'Nopeammat vaihdot ja selvästi parempi kesto katuautoille (kesto n. 700 Nm).',
    reliabilityBonus: 28,
    maxTorqueNm: 700,
  },
  {
    id: 'zf_gs6',
    name: 'Bemari ZetaÄf GS6-53DZ 6-v Diesel-laatikko',
    price: 4200,
    desc: 'Suomalaisten virittäjien suosikki! 6 vaihdetta — kestää 1 150 Nm diesel-väännön.',
    reliabilityBonus: 46,
    maxTorqueNm: 1150,
    gearsOverride: 6,
  },
  {
    id: 'sequential_6',
    name: 'Samssoni 6-v Sekventiaalilaatikko',
    price: 18500,
    desc: 'Käsittämättömän nopea 6-vaihteinen keppisekventiaali koville katu- ja rata-autoille (kesto 1 450 Nm).',
    reliabilityBonus: 44,
    maxTorqueNm: 1450,
    gearsOverride: 6,
  },
  {
    id: 'dct_race',
    name: 'Kilpa-Kaksoiskytkin 6-v (DCT Pro)',
    price: 21000,
    desc: 'Salamannopeat 6-vaihteiset vaihdot ilman ahtopaineen laskua (kesto 1 650 Nm)!',
    reliabilityBonus: 54,
    maxTorqueNm: 1650,
    gearsOverride: 6,
  },
  {
    id: 'race_dogbox',
    name: 'Lipetti 5-v Suorakytkentä-kisalaatikko',
    price: 24500,
    desc: 'Räjähtävä 5-vaihteinen kisalaatikko ja kestävyys aina 2 600 Nm vääntöön asti!',
    reliabilityBonus: 58,
    maxTorqueNm: 2600,
    gearsOverride: 5,
  },
  {
    id: 'th400_transbrake',
    name: 'TH400 Transbrake 3-v Automaatti',
    price: 11500,
    desc: 'Amerikkalainen 3-vaihteinen kiihdytysautomaatti transbrakella — kesto 2 100 Nm!',
    reliabilityBonus: 72,
    maxTorqueNm: 2100,
    gearsOverride: 3,
  },
  {
    id: 'powerglide_pro',
    name: 'Pro Voimaliuku 2-v Drag-laatikko',
    price: 29000,
    desc: 'Lähes tuhoutumaton 2-vaihteinen kiihdytyslaatikko isoimpiin luokkiin (kesto 4 000 Nm)!',
    reliabilityBonus: 80,
    maxTorqueNm: 4000,
    gearsOverride: 2,
  },
  {
    id: 'alibaba_clutch_6puck',
    name: '6-Puck Super Ceramic Clutch & Gear Kit (Unbranded)',
    price: 690,
    desc: 'Bränditön 6-lapainen sintterikytkin ja vahvistettu ratassarja (luvattu 680 Nm).',
    reliabilityBonus: 22,
    maxTorqueNm: 680,
    aladdinOnly: true,
    hiddenFailureRisk: 0.26,
  },
  {
    id: 'alibaba_seq_6',
    name: 'Pro 6-Speed Sequential Gearbox (Unbranded)',
    price: 2490,
    desc: 'Yleismallinen 6-vaihteinen sekventiaalilaatikko nopeisiin vaihtoihin (luvattu 1 350 Nm).',
    reliabilityBonus: 36,
    maxTorqueNm: 1350,
    gearsOverride: 6,
    aladdinOnly: true,
    hiddenFailureRisk: 0.32,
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
    name: 'Misse-Liini Pilotti 4S',
    price: 380,
    desc: 'Laadukas sporttikumi — huomattavasti vähemmän sutimista kuin vakiolla.',
    gripBonus: 0.12,
  },
  {
    id: 'semislick',
    name: 'Semisliksit (Toijo Proksut R888R)',
    price: 850,
    desc: 'Huomattavasti parempi pito kuminpolton jälkeen.',
    gripBonus: 0.24,
  },
  {
    id: 'mh_racemaster',
    name: 'Äm&Hoo Kisamestari Katusliksit',
    price: 1550,
    desc: 'Pehmeäkylkinen katusliksi — suosittu valinta etu- ja takavetoisiin katuautoihin.',
    gripBonus: 0.33,
  },
  {
    id: 'drag_radial',
    name: 'Mikko Tompsoni ET Street R',
    price: 2450,
    desc: 'Katulaillinen drag-radiaali — kova pito jo 1/8-mailille asti!',
    gripBonus: 0.4,
  },
  {
    id: 'hoosier_qtp',
    name: 'Huusieri Quick Time Pro (Bias-Ply)',
    price: 3600,
    desc: 'Rypistyvä drag-kylki nielee kytkinpommit pehmeästi!',
    gripBonus: 0.49,
  },
  {
    id: 'dragslick',
    name: 'Drag-sliksit (Huusieri Quick Time)',
    price: 5200,
    desc: 'Pehmeä kisakumi liimautuu Vesivehmaan asfalttiin.',
    gripBonus: 0.56,
  },
  {
    id: 'pro_slick_big',
    name: 'Huusieri 33×16 Pro Mod Big Slicks',
    price: 9800,
    desc: 'Jättimäiset kiihdytyssliksit rajuimmille yli 1000 hv lähdöille!',
    gripBonus: 0.78,
  },
  {
    id: 'alibaba_semislick',
    name: 'Dragon Grip Pro Semi-Slick 245/40R17 (Unbranded)',
    price: 340,
    desc: 'Pehmeäseoksinen yleismallinen katusliksi-rengassarja.',
    gripBonus: 0.28,
    aladdinOnly: true,
    hiddenFailureRisk: 0.18,
  },
  {
    id: 'alibaba_dragslick',
    name: 'Super Sticky Racing Drag Slicks (Unbranded)',
    price: 790,
    desc: 'Erittäin pitävä bränditön kiihdytyssliksisarja radalle.',
    gripBonus: 0.6,
    aladdinOnly: true,
    hiddenFailureRisk: 0.26,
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
    name: 'Sparkko Kuppipenkit & takapenkki pois',
    price: 320,
    desc: 'Kevyt katukevennys — mukava vielä ajaa mutta 60 kg kevyempi.',
    weightDeltaKg: -60,
  },
  {
    id: 'stripped',
    name: 'Täysi sisustan riisuminen',
    price: 620,
    desc: 'Penkit, matot, äänieristeet ja ylimääräinen rauta pois. -105 kg.',
    weightDeltaKg: -105,
  },
  {
    id: 'lexan_windows',
    name: 'Polykarbonaatti-ikkunat & riisunta',
    price: 1850,
    desc: 'Kevyet kisalasit ja tyhjennetty ohjaamo. -145 kg.',
    weightDeltaKg: -145,
  },
  {
    id: 'fiberglass',
    name: 'Lasikuituosat & polykarbonaatti',
    price: 3900,
    desc: 'Konepelti, lokasuojat ja lasit kevyiksi. -195 kg.',
    weightDeltaKg: -195,
  },
  {
    id: 'tube_front',
    name: 'Putkikeula & irrotettava kuitunokka',
    price: 7800,
    desc: 'Keula korvataan kromimolybdeeniputkilla — vain tosirakentajille! -235 kg.',
    weightDeltaKg: -235,
  },
  {
    id: 'carbon_body',
    name: 'Hiilikuitukori & titaanipultit',
    price: 16500,
    desc: 'Äärimmäinen pro-tason painonpudotus kiitotielle. -280 kg!',
    weightDeltaKg: -280,
  },
  {
    id: 'alibaba_carbon_kit',
    name: 'Ultra-Light Carbon Body & Hood Kit (Unbranded)',
    price: 890,
    desc: 'Kevyt yleismallinen hiilikuitu-tyylinen kevennyssarja (-180 kg).',
    weightDeltaKg: -180,
    aladdinOnly: true,
    hiddenFailureRisk: 0.12,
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
    name: 'Zeksi Dry-Shot (+35 hv)',
    price: 520,
    desc: 'Turvallinen ja edullinen aloitus-ilokaasu pikkulohkoille.',
    nosHp: 35,
  },
  {
    id: 'wet_50',
    name: 'NOS Wet-Kit (+65 hv)',
    price: 1250,
    desc: 'Napista lisäpotkua suoralle. Täytettävissä Möysän PREssolla.',
    nosHp: 65,
  },
  {
    id: 'pro_120',
    name: 'Nitro-Pika Pro Fogger (+160 hv)',
    price: 4900,
    desc: 'Raju ilokaasuruiskutus! Varovasti vakiokoneella.',
    nosHp: 160,
  },
  {
    id: 'progressive_180',
    name: 'Progressiivinen 180 hv Nitro-ohjain',
    price: 8400,
    desc: 'Syöttää ilokaasua pehmeästi pidon mukaan (+180 hv).',
    nosHp: 180,
  },
  {
    id: 'dual_stage_250',
    name: 'Dual-Stage Direct Port NOS (+260 hv)',
    price: 14500,
    desc: 'Kaksivaiheinen suoraruiskutus-NOS — vaatii takomännät ja kylmät hermot!',
    nosHp: 260,
  },
  {
    id: 'alibaba_nos_150',
    name: 'Super Turbo Nitrous 150HP Boost Kit (Unbranded)',
    price: 890,
    desc: 'Edullinen 150 hv yleismallinen ilokaasusarja. Täytettävissä PREssolla.',
    nosHp: 150,
    aladdinOnly: true,
    hiddenFailureRisk: 0.3,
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
    price: 950,
    desc: 'Parempi hengitys yläkierroksilla (+9% hv).',
    hpMult: 1.09,
    torqueMult: 1.05,
    redlineBonus: 250,
    reliabilityBonus: 4,
  },
  {
    id: 'bore_block',
    name: 'Lohkon poraus & takomännät',
    price: 4800,
    desc: 'Enemmän kuutiotilavuutta ja selvästi vahvempi alakerta (+12% hv, kestää ahtoja).',
    hpMult: 1.12,
    torqueMult: 1.14,
    redlineBonus: 200,
    reliabilityBonus: 24,
  },
  {
    id: 'cam_grind',
    name: 'Nokka-akselin hionta (Jyrkkä profiili)',
    price: 1450,
    desc: 'Kireä tyhjäkäynti ja kova ylärekisterin veto (+11% hv, +450 rpm).',
    hpMult: 1.11,
    torqueMult: 1.06,
    redlineBonus: 450,
    reliabilityBonus: -4,
  },
  {
    id: 'light_flywheel',
    name: 'Vauhtipyörän kevennys & tasapainotus',
    price: 650,
    desc: 'Kone herää nopeammin ja kiertää puhtaammin (+5% hv, +300 rpm).',
    hpMult: 1.05,
    torqueMult: 1.03,
    redlineBonus: 300,
    reliabilityBonus: 8,
  },
  {
    id: 'ecu_standalone',
    name: 'MaksiECU / Halttekki -ohjaus & penkkisäätö',
    price: 3600,
    desc: 'Tarkka polttoaine- ja sytkäkartta (+14% hv, +350 rpm, +14 luotettavuus).',
    hpMult: 1.14,
    torqueMult: 1.12,
    redlineBonus: 350,
    reliabilityBonus: 14,
  },
  {
    id: 'billet_crank',
    name: 'Takokampiakseli & H-profiiliveivit (Billet)',
    price: 11500,
    desc: 'Kilpatason alakerta kestää äärimmäiset ahdot ja kierrokset (+10% hv, +500 rpm)!',
    hpMult: 1.1,
    torqueMult: 1.12,
    redlineBonus: 500,
    reliabilityBonus: 35,
  },
  {
    id: 'shift_kit',
    name: 'Vaihdelaatikon Shift-Kit',
    price: 1650,
    desc: 'Napakampi venttiilikoneisto ja siirtäjät — parantaa vaihtonopeutta ja tehokkuutta +10 %!',
    hpMult: 1.0,
    torqueMult: 1.0,
    redlineBonus: 0,
    reliabilityBonus: 6,
  },
  {
    id: 'gearbox_reinforce',
    name: 'Vaihdelaatikon vahvistus (Koneistamo)',
    price: 3900,
    desc: 'Karkaistut rattaat ja laakeripukit — kasvattaa laatikon väännönkestoa ja kestävyyttä +15 %!',
    hpMult: 1.0,
    torqueMult: 1.0,
    redlineBonus: 0,
    reliabilityBonus: 10,
  },
  {
    id: 'diff_reinforce',
    name: 'Perän vahvistus / Isommat hampaat',
    price: 2850,
    desc: 'Paksut pinioni- ja lautaspyörät — kasvattaa perän väännönkestoa ja kestävyyttä +25 %!',
    hpMult: 1.0,
    torqueMult: 1.0,
    redlineBonus: 0,
    reliabilityBonus: 8,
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
    desc: 'Peruslaadukas pumppubensa. Sopii bensa-autoille — ÄLÄ tankkaa dieseliin!',
  },
  E85: {
    id: 'E85',
    name: 'E85 / Kisabensa',
    pricePerLiter: 4.5,
    powerMult: 1.08,
    knockResistance: 14,
    desc: 'Korkea oktaaniluku bensa-autoille: +8% tehoa ja vähentää nakutusriskiä. Ei dieseleille!',
  },
  DIESEL: {
    id: 'DIESEL',
    name: 'Diesel (MyDiesel)',
    pricePerLiter: 1.78,
    powerMult: 1.04,
    knockResistance: 10,
    desc: 'Vain Diesel-autoille! Jos tankkaat dieseliä bensa-autoon, moottori leikkaa kiinni!',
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

/**
 * Realistic part compatibility rules — not every tuning part fits every vehicle!
 */
export function getPartCompatibility(
  model: CarModel,
  car: OwnedCar,
  category: keyof CarParts,
  partId: string
): { ok: boolean; reason?: string } {
  const swap = getEngineSwap(car.swappedEngineId);
  const effectiveEngine = swap ? swap.engineType : model.engineType;
  const isDiesel = swap ? swap.isDiesel : Boolean(model.isDiesel);
  const isEv = effectiveEngine === 'electric';

  // Electric vehicles can only fit Tires and Weight Reduction
  if (isEv && category !== 'tires' && category !== 'weight') {
    return { ok: false, reason: 'Sähköautoon ei voi asentaa polttomoottorin viritysosia!' };
  }

  // Induction compatibility
  if (category === 'induction') {
    if (partId === 'diesel_pump_7mm' && !isDiesel) {
      return { ok: false, reason: '7mm syöttöpumppu sopii vain Diesel-moottoreihin!' };
    }
    if ((partId === 'itb_throttle' || partId === 'cold_air_intake') && isDiesel) {
      return { ok: false, reason: 'Bensakoneen vapari-imusarja ei käy Diesel-moottoriin!' };
    }
    if (partId === 'blower_pro') {
      const canFitBlower =
        effectiveEngine === 'v8' ||
        effectiveEngine === 'topfuel' ||
        model.bodyStyle === 'muscle' ||
        model.bodyStyle === 'pickup' ||
        model.bodyStyle === 'promod';
      if (!canFitBlower || isDiesel) {
        return {
          ok: false,
          reason: 'Veijanti 8-71 Pro Blower sopii vain V8-bensa-, muskeliauto-, pickup- ja drag-koreihin!',
        };
      }
    }
    if (partId === 'supercharger' && isDiesel) {
      return { ok: false, reason: 'Roots-remmiahdin ei käy tähän diesel-koneeseen — valitse Holsetti tai Mynä-pumppu!' };
    }
    if (partId === 'precision_88' && model.baseWeightKg < 950 && !swap) {
      return { ok: false, reason: 'Jättimäinen PT8891-ahdin ei mahdu näin pieneen konehuoneeseen!' };
    }
  }

  // Exhaust compatibility
  if (category === 'exhaust') {
    if (partId === 'pipe_35_diesel' && !isDiesel) {
      return { ok: false, reason: 'Voimasavu-nokiputki on tarkoitettu vain Diesel-autoille!' };
    }
    if (partId === 'pipe_side_exit' && model.drivetrain === 'FWD') {
      return { ok: false, reason: 'Kylkiputket (Side-Exit) sopivat vain takaveto- ja nelivetoautoihin!' };
    }
    if (partId === 'pipe_hood_exit' && car.parts.induction === 'na') {
      return { ok: false, reason: 'Konepeltiputki (Hood Exit) vaatii ahdetun moottorin!' };
    }
  }

  // Gearbox compatibility
  if (category === 'gearbox') {
    if ((partId === 'powerglide_pro' || partId === 'th400_transbrake') && model.drivetrain === 'FWD') {
      return { ok: false, reason: 'Amerikkalainen drag-automaatti (Voimaliuku/TH400) ei mahdu etuvetoiseen autoon!' };
    }
    if (partId === 'zf_gs6' && model.drivetrain === 'FWD') {
      return { ok: false, reason: 'Pitkittäinen Bemari ZetaÄf -laatikko sopii vain takaveto- ja nelivetoautoihin!' };
    }
  }

  // Tire compatibility
  if (category === 'tires') {
    if (partId === 'pro_slick_big' && model.drivetrain === 'FWD') {
      return { ok: false, reason: 'Jättimäiset 33×16 Pro Mod -sliksit eivät mahdu etuvetoisen lokasuojiin!' };
    }
  }

  // NOS compatibility
  if (category === 'nos') {
    if (partId === 'dual_stage_250' && isDiesel) {
      return { ok: false, reason: 'Kaksivaiheinen bensa-NOS ei sovi diesel-moottoriin!' };
    }
  }

  return { ok: true };
}
