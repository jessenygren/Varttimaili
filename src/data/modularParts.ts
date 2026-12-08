import {
  CarFluids,
  DiffId,
  EngineSubMods,
  EvMods,
  OilGradeId,
  WeightSubMods,
} from '../types';

export interface DiffOption {
  id: DiffId;
  name: string;
  price: number;
  desc: string;
  gripBonus: number;
  maxTorqueNm: number;
  wearMult: number; // Higher = wears faster (Kemppi weld wears faster!)
  diyOnly?: boolean; // Kemppi-lukkoperä made by welding in own garage!
  diySlots?: number;
  diyFocusCost?: number;
}

export const DIFF_PARTS: DiffOption[] = [
  {
    id: 'open',
    name: 'Avoin perä (Vakio)',
    price: 0,
    desc: 'Vakiomallinen avoin tasauspyörästö — yhden pyörän sutiminen ja rajallinen väännönkesto.',
    gripBonus: 0,
    maxTorqueNm: 360,
    wearMult: 1.0,
  },
  {
    id: 'kemppi_weld',
    name: 'Kemppiliima-lukkoperä (Hitsilukko)',
    price: 85, // Welding wire & electrodes material cost
    desc: 'Itse omassa tallissa hitsattu 100 % lukkoperä! Kova lähtöpito pikkurahalla, mutta kuluu nopeammin eikä kestä äärettömiä tehoja (kesto 580 Nm).',
    gripBonus: 0.14,
    maxTorqueNm: 580,
    wearMult: 1.75,
    diyOnly: true,
    diySlots: 1,
    diyFocusCost: 22,
  },
  {
    id: 'lsd_clutch',
    name: 'Kitkalukko (2-Way Clutch LSD)',
    price: 1650,
    desc: 'Säädettävä levylukko katu- ja rata-ajoon — vahva lähtöpito ja hyvä kestävyys (kesto 950 Nm).',
    gripBonus: 0.16,
    maxTorqueNm: 950,
    wearMult: 0.9,
  },
  {
    id: 'torsen',
    name: 'Torsseni-lukkoperä (Helical LSD)',
    price: 3400,
    desc: 'Huoltovapaa rataslukko koville katu- ja kilpatehoille (kesto 1 550 Nm).',
    gripBonus: 0.21,
    maxTorqueNm: 1550,
    wearMult: 0.75,
  },
  {
    id: 'race_spool',
    name: 'Vahvistettu kisaperä / Voortti 9" Spool',
    price: 8200,
    desc: 'Täysiverinen kiihdytysperä kromimolybdeenivetoakseleilla — kestää jopa 3 800 Nm!',
    gripBonus: 0.28,
    maxTorqueNm: 3800,
    wearMult: 0.65,
  },
];

export interface SubModOption<T extends string = string> {
  id: T;
  name: string;
  price: number;
  desc: string;
  hpMult?: number;
  torqueMult?: number;
  weightDeltaKg?: number;
  reliabilityBonus?: number;
  redlineBonus?: number;
  evHeatDelta?: number; // Negative reduces EV thermal risk, positive increases it
}

export const ENGINE_SUB_MOD_CATALOG: {
  intake: SubModOption<NonNullable<EngineSubMods['intake']>>[];
  header: SubModOption<NonNullable<EngineSubMods['header']>>[];
  intercooler: SubModOption<NonNullable<EngineSubMods['intercooler']>>[];
  fuelSystem: SubModOption<NonNullable<EngineSubMods['fuelSystem']>>[];
  internals: SubModOption<NonNullable<EngineSubMods['internals']>>[];
} = {
  intake: [
    { id: 'stock', name: 'Vakio imusarja', price: 0, desc: 'Alkuperäinen imusarja.' },
    {
      id: 'sport_manifold',
      name: 'Sport-alumiini-imusarja',
      price: 540,
      desc: 'Parempi virtaus ja +6 % huipputehoa.',
      hpMult: 1.06,
      torqueMult: 1.04,
      weightDeltaKg: -4,
    },
    {
      id: 'carbon_plenum',
      name: 'Hiilikuitu-plenum & 90mm kaasuläppä',
      price: 1850,
      desc: 'Kevyt hiilikuitukotelo ja raju yläkierrosten hengitys (+11 % hv, +250 rpm).',
      hpMult: 1.11,
      torqueMult: 1.07,
      weightDeltaKg: -8,
      redlineBonus: 250,
    },
    {
      id: 'billet_race_intake',
      name: 'CNC Billet Pro-imusarja',
      price: 4900,
      desc: 'Kestää 3+ barin ahdot halkeamatta (+16 % hv, +10 luotettavuus).',
      hpMult: 1.16,
      torqueMult: 1.12,
      reliabilityBonus: 10,
      redlineBonus: 350,
    },
  ],
  header: [
    { id: 'stock', name: 'Vakio pakosarja', price: 0, desc: 'Valurautainen vakiopakosarja.' },
    {
      id: 'tubular_header',
      name: 'Rosteri-peltipakosarja (4-2-1)',
      price: 680,
      desc: 'Parempi pakokaasujen pulssivirtaus (+6 % hv, +5 % vääntö).',
      hpMult: 1.06,
      torqueMult: 1.05,
      weightDeltaKg: -5,
    },
    {
      id: 'equal_length_race',
      name: 'Equal-Length Käärmeenpesä-pakosarja',
      price: 2350,
      desc: 'Tasapituiset putket herättävät turbon salamana (+11 % hv, +9 % vääntö).',
      hpMult: 1.11,
      torqueMult: 1.09,
      weightDeltaKg: -7,
      reliabilityBonus: 4,
    },
    {
      id: 'inconel_header',
      name: 'Inconel F1/Pro Mod -pakosarja',
      price: 6400,
      desc: 'Kestää äärimmäiset pakolämmöt ja nitrometaanin (+15 % hv, +12 luotettavuus).',
      hpMult: 1.15,
      torqueMult: 1.12,
      weightDeltaKg: -10,
      reliabilityBonus: 12,
    },
  ],
  intercooler: [
    { id: 'stock', name: 'Vakio välijäähdytin / ei', price: 0, desc: 'Alkuperäinen jäähdytys.' },
    {
      id: 'fmic_street',
      name: 'Keulacooleri (FMIC Street)',
      price: 620,
      desc: 'Viileämpi ahtoilma: +5 % tehoa ja +8 luotettavuutta ahdetuille.',
      hpMult: 1.05,
      torqueMult: 1.05,
      reliabilityBonus: 8,
    },
    {
      id: 'fmic_pro',
      name: 'Barretti Bar-and-Plate Pro Cooleri',
      price: 1950,
      desc: 'Massiivinen virtaus ja kova jäähdytysteho (+9 % hv, +14 luotettavuus).',
      hpMult: 1.09,
      torqueMult: 1.08,
      reliabilityBonus: 14,
    },
    {
      id: 'water_to_air_ice',
      name: 'Vesi-ilma Jäälaatikko-cooleri (Ice Box)',
      price: 5200,
      desc: 'Jääkylmä imuilma kiihdytysvedolle (+14 % hv, +22 luotettavuus)!',
      hpMult: 1.14,
      torqueMult: 1.12,
      reliabilityBonus: 22,
    },
  ],
  fuelSystem: [
    { id: 'stock', name: 'Vakio polttoainejärjestelmä', price: 0, desc: 'Vakiopumppu ja suuttimet.' },
    {
      id: 'high_flow_pump',
      name: 'Valpro Tehopumppu & säädin',
      price: 490,
      desc: 'Riittävä bensansyöttö katuvirityksille (+5 % hv, +6 luotettavuus).',
      hpMult: 1.05,
      torqueMult: 1.04,
      reliabilityBonus: 6,
    },
    {
      id: 'big_injectors_ecu',
      name: '1300cc Suuttimet & FlexFuel-ohjain',
      price: 2150,
      desc: 'Tarkka E85/bensa-seos koville ahdoille (+10 % hv, +14 luotettavuus).',
      hpMult: 1.1,
      torqueMult: 1.09,
      reliabilityBonus: 14,
    },
    {
      id: 'dual_rail_methanol',
      name: 'Tuplakisko + Vesi/Metanoliruiskutus',
      price: 5800,
      desc: 'Estää nakutuksen äärimmäisillä ahdoilla (+15 % hv, +24 luotettavuus)!',
      hpMult: 1.15,
      torqueMult: 1.14,
      reliabilityBonus: 24,
    },
  ],
  internals: [
    { id: 'stock', name: 'Vakio alakerta', price: 0, desc: 'Valumännät ja vakioveivit.' },
    {
      id: 'forged_pistons',
      name: 'Viseko Takomännät & AaÄrPee-pultit',
      price: 2200,
      desc: 'Kestää kovat ahtopaineet (+5 % hv, +18 luotettavuus).',
      hpMult: 1.05,
      torqueMult: 1.06,
      reliabilityBonus: 18,
    },
    {
      id: 'forged_rods_studs',
      name: 'H-profiiliveivit, takomännät & kansipultit',
      price: 5400,
      desc: 'Raju katu- ja kisarakenteinen alakerta (+10 % hv, +30 luotettavuus, +300 rpm).',
      hpMult: 1.1,
      torqueMult: 1.11,
      reliabilityBonus: 30,
      redlineBonus: 300,
    },
    {
      id: 'full_billet_rotating',
      name: 'Täysi Billet-alakerta & titaaniventtiilit',
      price: 13500,
      desc: 'Kestää 2000+ hv ja huutaa korkealle (+15 % hv, +45 luotettavuus, +600 rpm)!',
      hpMult: 1.15,
      torqueMult: 1.15,
      reliabilityBonus: 45,
      redlineBonus: 600,
    },
  ],
};

export interface WeightSubModDef {
  key: keyof WeightSubMods;
  name: string;
  price: number;
  weightDeltaKg: number;
  desc: string;
}

export const WEIGHT_SUB_MOD_CATALOG: WeightSubModDef[] = [
  {
    key: 'rearSeatsRemoved',
    name: 'Takapenkkien & vararenkaan poisto',
    price: 60,
    weightDeltaKg: -34,
    desc: 'Helppo ja halpa kevennys — takapenkki ja tunkki varastoon (-34 kg).',
  },
  {
    key: 'soundDeadeningRemoved',
    name: 'Äänieristeiden & mattojen kaavinta',
    price: 140,
    weightDeltaKg: -28,
    desc: 'Kuumailmapuhallin käteen ja bitumimatot pois lattiasta (-28 kg).',
  },
  {
    key: 'racingBucketSeat',
    name: 'Kevyt hiilikuitukuppipenkki',
    price: 690,
    weightDeltaKg: -24,
    desc: 'Korvaa raskaan vakiopenkin kevyellä kisapenkillä (-24 kg).',
  },
  {
    key: 'lightweightHood',
    name: 'Lasikuitu-/Hiilikuitukonepelti',
    price: 1450,
    weightDeltaKg: -32,
    desc: 'Kevyt keula parantaa painojakaumaa ja kiihtyvyyttä (-32 kg).',
  },
  {
    key: 'lexanWindows',
    name: 'Polykarbonaatti-sivuikkunat',
    price: 1950,
    weightDeltaKg: -38,
    desc: 'Kevyet kisalasit raskaiden lasien tilalle (-38 kg).',
  },
  {
    key: 'tubeFrontEnd',
    name: 'Kromimolybdeeniputkikeula',
    price: 4800,
    weightDeltaKg: -68,
    desc: 'Pro-tason putkikeula rajuun painonpudotukseen (-68 kg)!',
  },
];

export const EV_MOD_CATALOG: {
  inverter: SubModOption<EvMods['inverter']>[];
  bms: SubModOption<EvMods['bms']>[];
  motor: SubModOption<EvMods['motor']>[];
  battery: SubModOption<EvMods['battery']>[];
} = {
  inverter: [
    { id: 'stock', name: 'Vakio invertteri', price: 0, desc: 'Alkuperäinen tehoelektroniikka.' },
    {
      id: 'power_inverter',
      name: 'Tehoinvertteri (800V Upgrade)',
      price: 4200,
      desc: 'Enemmän virtaa moottoreille ja parempi hyötysuhde (+22 % teho, -8 lämpöriski).',
      hpMult: 1.22,
      torqueMult: 1.18,
      evHeatDelta: -8,
    },
    {
      id: 'sic_race_inverter',
      name: 'SiC-kisainvertteri (Piikarbidi Pro)',
      price: 12800,
      desc: 'Formula E -tasoinen piikarbidi-invertteri (+42 % teho, -16 lämpöriski)!',
      hpMult: 1.42,
      torqueMult: 1.34,
      weightDeltaKg: -14,
      evHeatDelta: -16,
    },
  ],
  bms: [
    { id: 'stock', name: 'Vakio BMS-ohjelma', price: 0, desc: 'Tehtaan turvarajat.' },
    {
      id: 'stage1_map',
      name: 'Stage 1 EV-ohjelmointi',
      price: 1450,
      desc: 'Terävämpi kaasuvaste ja +14 % huipputehoa.',
      hpMult: 1.14,
      torqueMult: 1.12,
      evHeatDelta: 6,
    },
    {
      id: 'ludicrous_map',
      name: 'Ludicrous / Kisakartta (BMS Unlock)',
      price: 4900,
      desc: 'Avaa rajuimman kiihtyvyysprofiilin (+28 % teho, nostaa lämpökuormaa).',
      hpMult: 1.28,
      torqueMult: 1.24,
      evHeatDelta: 15,
    },
    {
      id: 'uncapped_discharge',
      name: 'Rajoittamaton purkuvirta (Lainsuojaton BMS)',
      price: 10500,
      desc: 'Kaikki virtarajat pois — järjetön potku (+45 % teho), vaatii hyvän jäähdytyksen!',
      hpMult: 1.45,
      torqueMult: 1.38,
      evHeatDelta: 26,
    },
  ],
  motor: [
    { id: 'stock', name: 'Vakio sähkömoottori', price: 0, desc: 'Alkuperäinen sähkömoottori.' },
    {
      id: 'rewound_stator',
      name: 'Vahvistettu kuparikäämitys',
      price: 3600,
      desc: 'Kestää suuremman virran ja kiertää korkeammalle (+18 % teho, -6 lämpöriski).',
      hpMult: 1.18,
      torqueMult: 1.16,
      redlineBonus: 1500,
      evHeatDelta: -6,
    },
    {
      id: 'carbon_rotor_hi_rpm',
      name: 'Hiilikuituroottori (22 000 rpm)',
      price: 9400,
      desc: 'Korkean kierrosluvun kisaroottori — ei hyydy kovissa nopeuksissa (+34 % teho)!',
      hpMult: 1.34,
      torqueMult: 1.26,
      weightDeltaKg: -18,
      redlineBonus: 3500,
      evHeatDelta: -10,
    },
    {
      id: 'multi_motor_conversion',
      name: 'Tupla-/Triplamoottorikonversio (Pro EV)',
      price: 22500,
      desc: 'Äärimmäinen monimoottorivoimalinja yli 1000 hv sähkötykille (+58 % teho)!',
      hpMult: 1.58,
      torqueMult: 1.52,
      weightDeltaKg: 28,
      redlineBonus: 4000,
      evHeatDelta: 10,
    },
  ],
  battery: [
    { id: 'stock', name: 'Vakio akusto', price: 0, desc: 'Alkuperäinen akkupaketti.' },
    {
      id: 'light_race_pack',
      name: 'Kevyt kisa-akku (-110 kg)',
      price: 5800,
      desc: 'Kevyempi kennotekniikka pudottaa massaa radikaalisti (-110 kg, +8 % purkuteho).',
      hpMult: 1.08,
      torqueMult: 1.06,
      weightDeltaKg: -110,
      evHeatDelta: 4,
    },
    {
      id: 'high_discharge_cells',
      name: 'Korkeapurkuinen kennoakku (120C)',
      price: 11500,
      desc: 'Syöttää hurjan virtapiikin ilman jännitteen kyykkäämistä (+20 % teho, -65 kg, -10 lämpöriski).',
      hpMult: 1.2,
      torqueMult: 1.18,
      weightDeltaKg: -65,
      evHeatDelta: -10,
    },
    {
      id: 'active_chiller',
      name: 'Tehostettu nestejäähdytys / Jäälaatikko (Chiller)',
      price: 7400,
      desc: 'Pitää akuston ja invertterin jääkylmänä kovimmallakin purkuvirralla (-28 lämpöriski)!',
      hpMult: 1.06,
      torqueMult: 1.05,
      evHeatDelta: -28,
    },
  ],
};

export interface OilGradeInfo {
  id: OilGradeId;
  name: string;
  priceEngine: number;
  priceGearbox: number;
  priceDiff: number;
  wearMult: number; // < 1 reduces wear, > 1 increases wear
  oilDecayPerRace: number; // How fast the oil itself ages (% per race)
  failureRiskMult: number; // Multiplier on random oil-related breakdown
  desc: string;
}

export const OIL_GRADES: Record<OilGradeId, OilGradeInfo> = {
  mineral: {
    id: 'mineral',
    name: 'Säästö-Mineraali 10W-40 / 80W-90',
    priceEngine: 35,
    priceGearbox: 30,
    priceDiff: 25,
    wearMult: 1.45,
    oilDecayPerRace: 16,
    failureRiskMult: 1.9,
    desc: 'Halpa markettiöljy — suojaa heikosti kovassa rasituksessa ja palaa nopeasti.',
  },
  synthetic: {
    id: 'synthetic',
    name: 'ProSynth 5W-40 / 75W-90',
    priceEngine: 95,
    priceGearbox: 80,
    priceDiff: 70,
    wearMult: 1.0,
    oilDecayPerRace: 9,
    failureRiskMult: 1.0,
    desc: 'Laadukas synteettinen katuöljy — tasapainoinen suoja ja hyvä kesto.',
  },
  ester_race: {
    id: 'ester_race',
    name: 'Esteri-Race 10W-60 / Heavy ShockProof',
    priceEngine: 240,
    priceGearbox: 195,
    priceDiff: 170,
    wearMult: 0.68,
    oilDecayPerRace: 5,
    failureRiskMult: 0.45,
    desc: 'Täyssynteettinen kilpaöljy — huippusuoja ylikuumenemista, kulumista ja laakerivaurioita vastaan!',
  },
};

export const CERAMIC_TREATMENT = {
  name: 'Kera-X1 / ÄrVeeÄs-Suoja Pro (Keraaminen käsittely)',
  priceEngine: 290,
  priceGearbox: 220,
  priceDiff: 180,
  durationRaces: 8,
  wearReductionMult: 0.65,
  failureRiskMult: 0.55,
  desc: 'Keraaminen kitkanvähennys- ja metallipintakäsittely. Suojaa kulumiselta ja laakerivaurioilta 8 kisan ajan!',
};

export function createDefaultFluids(): CarFluids {
  return {
    engineOil: { condition: 100, grade: 'synthetic', ceramicRacesLeft: 0 },
    gearboxOil: { condition: 100, grade: 'synthetic', ceramicRacesLeft: 0 },
    diffOil: { condition: 100, grade: 'synthetic', ceramicRacesLeft: 0 },
  };
}

export function createDefaultEvMods(): EvMods {
  return {
    inverter: 'stock',
    bms: 'stock',
    motor: 'stock',
    battery: 'stock',
  };
}

export function createDefaultEngineSubMods(): EngineSubMods {
  return {
    intake: 'stock',
    header: 'stock',
    intercooler: 'stock',
    fuelSystem: 'stock',
    internals: 'stock',
  };
}

export function createDefaultWeightSubMods(): WeightSubMods {
  return {
    rearSeatsRemoved: false,
    soundDeadeningRemoved: false,
    racingBucketSeat: false,
    lightweightHood: false,
    lexanWindows: false,
    tubeFrontEnd: false,
  };
}

export function getDiffPart(id?: DiffId): DiffOption {
  return DIFF_PARTS.find((d) => d.id === id) ?? DIFF_PARTS[0];
}
