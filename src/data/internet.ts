import { CAR_MODELS, PAINT_COLORS } from './cars';
import {
  EXHAUST_PARTS,
  GEARBOX_PARTS,
  INDUCTION_PARTS,
  NOS_PARTS,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from './parts';
import { CarParts, UsedCarListing, UsedPartListing } from '../types';

const LAHTI_SELLERS = [
  'Pena H.',
  'Miksu M.',
  'Jassu J.',
  'Leksa L.',
  'Kartsa K.',
  'Jorma J.',
  'Ipa I.',
  'Tero V.',
  'Sanna N.',
  'Arska Nastolasta',
  'Kalle Sopenkorvesta',
  'Roosa L.',
];

const FINNISH_CITIES = [
  'Lahti, Renkomäki',
  'Hollola',
  'Nastola',
  'Lahti, Mukkula',
  'Orimattila',
  'Asikkala',
  'Heinola',
  'Lahti, Liipola',
  'Lahti, Kujala',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface ForeignWebshopItem {
  id: string;
  shopId: 'jdm' | 'usa' | 'de';
  shopName: string;
  countryFlag: string;
  title: string;
  specBadge: string;
  partCategory: keyof CarParts;
  partId: string;
  price: number; // discounted compared to Kujala local price!
  originalPrice: number;
  shippingDays: number;
  desc: string;
}

export interface ForeignImportCar {
  id: string;
  shopId: 'jdm' | 'usa' | 'de';
  shopName: string;
  countryFlag: string;
  modelId: string;
  nativeTitle: string;
  nativeDesc: string;
  shippingDays: number;
  shippingNote: string;
}

export const FOREIGN_IMPORT_CARS: ForeignImportCar[] = [
  // 🇯🇵 JDM-Parts.jp — Authentic Japanese (8–10 days sea/auction freight)
  {
    id: 'imp_400r',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    modelId: 'jdm_nismo_400r',
    nativeTitle: '日産 ニスモ 400R (BCNR33 限定車)',
    nativeDesc: 'RB-X GT2 2.8L ツインターボ搭載。横浜港よりコンテナ船でフィンランドへ直送！',
    shippingDays: 10,
    shippingNote: '横浜港 → フィンランド (10日)',
  },
  {
    id: 'imp_22b',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    modelId: 'jdm_impreza_22b',
    nativeTitle: 'スバル インプレッサ 22B-STi バージョン',
    nativeDesc: '世界限定400台のワイドボディ伝説モデル。EJ22Gエンジン極上コンディション。',
    shippingDays: 9,
    shippingNote: '東京オークション直送 (9日)',
  },
  {
    id: 'imp_spirit_r',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    modelId: 'jdm_rx7_spirit_r',
    nativeTitle: 'マツダ RX-7 スピリットR タイプA (FD3S)',
    nativeDesc: '最終限定モデル！13B-REW ツインターボ、ビルシュタイン足回り完備。',
    shippingDays: 8,
    shippingNote: '大阪港より船便発送 (8日)',
  },
  {
    id: 'imp_nsxr',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    modelId: 'jdm_nsx_r_na2',
    nativeTitle: 'ホンダ NSX-R (NA2 チャンピオンシップホワイト)',
    nativeDesc: '鈴鹿サーキット仕込みの軽量カーボン仕様。国内ディーラー入手不可！',
    shippingDays: 9,
    shippingNote: '名古屋港より輸出 (9日)',
  },

  // 🇺🇸 PeakDragUSA.com — Authentic English (7–9 days transatlantic freight)
  {
    id: 'imp_superbird',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_superbird_70',
    nativeTitle: '1970 Plymouth Superbird 426 Hemi',
    nativeDesc: 'Original NASCAR Aero Warrior with towering rear wing & 426 Street Hemi. Ships via Ro-Ro vessel from Savannah, GA.',
    shippingDays: 9,
    shippingNote: 'Ocean Freight USA → Finland (9 days)',
  },
  {
    id: 'imp_boss429',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_boss_429',
    nativeTitle: '1969 Ford Mustang Boss 429',
    nativeDesc: 'Ultra-rare Kar-Kraft hand-built 429 Semi-Hemi monster. Ready to tear up Finnish asphalt!',
    shippingDays: 8,
    shippingNote: 'Container Shipping (8 days)',
  },
  {
    id: 'imp_copo',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_copo_camaro',
    nativeTitle: '1969 Chevrolet COPO Camaro 427',
    nativeDesc: 'Factory backdoor drag racing special with L72 427 Big Block. Not sold at local dealerships!',
    shippingDays: 8,
    shippingNote: 'Transatlantic Freight (8 days)',
  },
  {
    id: 'imp_demon',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_challenger_demon',
    nativeTitle: '2018 Dodge Challenger SRT Demon',
    nativeDesc: '840 HP factory drag-strip weapon with TransBrake & Demon Crate. Air-freighted straight to Helsinki!',
    shippingDays: 7,
    shippingNote: 'Express Air Cargo (7 days)',
  },

  // 🇩🇪 AutobahnTuning.de — Authentic German (4–5 days truck + ferry)
  {
    id: 'imp_evo2',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_190e_evo2',
    nativeTitle: 'Mercedes-Benz 190E 2.5-16 Evolution II',
    nativeDesc: 'Legendäres DTM-Homologationsmodell (nur 502 Stück). Direkter LKW-Transport über Travemünde nach Finnland.',
    shippingDays: 4,
    shippingNote: 'Spedition DE → FI (4 Tage)',
  },
  {
    id: 'imp_sportq',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_sport_quattro',
    nativeTitle: 'Audi Sport Quattro S1 (Kurzer Radstand)',
    nativeDesc: 'Echte Gruppe-B-Straßenlegende mit 5-Zylinder 20V Turbo & Quattro-Antrieb. Frisch aus Ingolstadt!',
    shippingDays: 5,
    shippingNote: 'Spezialtransporter (5 Tage)',
  },
  {
    id: 'imp_m3csl',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_m3_csl',
    nativeTitle: 'BMW M3 CSL (E46 Leichtbau)',
    nativeDesc: 'Carbondach, Carbon-Airbox und brachialer Reihensechszylinder-Sound. Sammlerzustand aus München!',
    shippingDays: 4,
    shippingNote: 'Autotransporter DE → FI (4 Tage)',
  },
  {
    id: 'imp_959',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_porsche_959',
    nativeTitle: 'Porsche 959 Biturbo (Allrad)',
    nativeDesc: 'Das High-Tech-Wunder der 80er Jahre direkt aus Stuttgart. Streng limitiertes Importfahrzeug!',
    shippingDays: 5,
    shippingNote: 'Geschlossener Transport (5 Tage)',
  },
];

export const FOREIGN_WEBSHOP_ITEMS: ForeignWebshopItem[] = [
  // 🇯🇵 JDM-Parts.jp — Authentic Japanese (5–7 days)
  {
    id: 'jdm_turbo_street',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    title: 'ギャレット T3 ストリートターボキット',
    specBadge: 'Katuturbo',
    partCategory: 'induction',
    partId: 'turbo_street',
    price: 1420,
    originalPrice: 1850,
    shippingDays: 5,
    desc: '東京倉庫より国際EMS発送！中回転域から一気に吹け上がる定番ストリートターボ。',
  },
  {
    id: 'jdm_exhaust_30',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    title: '3インチ フルチタン N1 マフラー',
    specBadge: '3" Putkisto',
    partCategory: 'exhaust',
    partId: 'pipe_30',
    price: 1090,
    originalPrice: 1450,
    shippingDays: 5,
    desc: '超軽量・爆音ストレート構造！ターボ車の排気効率を最大化します。',
  },
  {
    id: 'jdm_fiberglass',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    title: 'ドライカーボン＆FRP 軽量化ボディキット',
    specBadge: '-195 kg',
    partCategory: 'weight',
    partId: 'fiberglass',
    price: 2050,
    originalPrice: 2650,
    shippingDays: 7,
    desc: 'ボンネット・フェンダー・アクリルガラス一式。脅威の195kg軽量化！',
  },
  {
    id: 'jdm_semislick',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    title: 'トーヨー プロクセス R888 セミスリック (4本)',
    specBadge: 'Semisliksit',
    partCategory: 'tires',
    partId: 'semislick',
    price: 890,
    originalPrice: 1150,
    shippingDays: 6,
    desc: '日本製ハイグリップコンパウンド。バーンアウト後の食いつきが別次元！',
  },

  // 🇺🇸 PeakDragUSA.com — Authentic English (5–6 days)
  {
    id: 'usa_supercharger',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    title: 'Roots 6-71 Street Supercharger Kit',
    specBadge: 'Mek. ahdin',
    partCategory: 'induction',
    partId: 'supercharger',
    price: 2850,
    originalPrice: 3600,
    shippingDays: 6,
    desc: 'Shipped direct from Tallmadge, Ohio! Instant off-the-line torque & unmistakable whine.',
  },
  {
    id: 'usa_dragslick',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    title: 'Hoosier Pro Drag Slicks (Rear Pair)',
    specBadge: 'Drag-sliksit',
    partCategory: 'tires',
    partId: 'dragslick',
    price: 2150,
    originalPrice: 2800,
    shippingDays: 5,
    desc: 'Wrinkle-wall soft compound drag slicks built to hook hard on 1/4-mile strips.',
  },
  {
    id: 'usa_nos_pro',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    title: 'Pro Fogger Wet Nitrous System (+160 HP)',
    specBadge: '+160 hv NOS',
    partCategory: 'nos',
    partId: 'pro_120',
    price: 3050,
    originalPrice: 3900,
    shippingDays: 5,
    desc: 'Complete direct-port nitrous kit with 10 lb blue bottle & purge valve.',
  },
  {
    id: 'usa_blower_pro',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    title: '8-71 Pro Mod Competition Blower',
    specBadge: 'Pro Blower',
    partCategory: 'induction',
    partId: 'blower_pro',
    price: 9800,
    originalPrice: 12500,
    shippingDays: 6,
    desc: 'Full-race billet supercharger assembly with red butterfly bugcatcher scoop!',
  },

  // 🇩🇪 AutobahnTuning.de — Authentic German (3–4 days)
  {
    id: 'de_gearbox_reinf',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    title: 'Sachs Performance Kupplung & Getriebekit',
    specBadge: 'Vahv. laatikko',
    partCategory: 'gearbox',
    partId: 'reinforced',
    price: 1480,
    originalPrice: 1900,
    shippingDays: 3,
    desc: 'Deutsche Präzision aus Schweinfurt! Schnellere Schaltzeiten und deutlich mehr Haltbarkeit.',
  },
  {
    id: 'de_dogbox',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    title: 'Geradeverzahntes Renngetriebe (Dogbox)',
    specBadge: 'Kisalaatikko',
    partCategory: 'gearbox',
    partId: 'race_dogbox',
    price: 4250,
    originalPrice: 5400,
    shippingDays: 4,
    desc: 'Motorsport-Getriebe für extreme Drehmomente — hält tausende PS ohne Probleme aus!',
  },
  {
    id: 'de_turbo_race',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    title: 'HX40 Billet Großer Rennturbolader',
    specBadge: 'Iso Kisaturbo',
    partCategory: 'induction',
    partId: 'turbo_race',
    price: 4900,
    originalPrice: 6200,
    shippingDays: 3,
    desc: 'Autobahn-erprobter Ladedruck für höchste Drehzahlen. Nur mit Schmiedekolben empfohlen!',
  },
  {
    id: 'de_exhaust_40',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    title: '4-Zoll Edelstahl-Geradeausanlage (Ohne TÜV)',
    specBadge: '4" Suoraputki',
    partCategory: 'exhaust',
    partId: 'pipe_40',
    price: 2290,
    originalPrice: 2900,
    shippingDays: 3,
    desc: 'Keine Straßenzulassung, keine Schalldämpfer — nur purer Durchfluss und Flammen!',
  },
];

const PART_POOL: Array<{
  category: keyof CarParts;
  id: string;
  name: string;
  basePrice: number;
}> = [
  ...INDUCTION_PARTS.filter((p) => p.price > 0).map((p) => ({
    category: 'induction' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...EXHAUST_PARTS.filter((p) => p.price > 0).map((p) => ({
    category: 'exhaust' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...GEARBOX_PARTS.filter((p) => p.price > 0).map((p) => ({
    category: 'gearbox' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...TIRE_PARTS.filter((p) => p.price > 0).map((p) => ({
    category: 'tires' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...WEIGHT_PARTS.filter((p) => p.price > 0).map((p) => ({
    category: 'weight' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...NOS_PARTS.filter((p) => p.price > 0).map((p) => ({
    category: 'nos' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
];

export function generateMarketplaceListings(day: number): UsedPartListing[] {
  const descriptions = [
    'Myydään kaverin puolesta! Ei tinkimistä, haku heti tänään.',
    'Ollut kiinni projektissa yhden kesän, toimii (ehkä).',
    'Jäi tallin nurkkaan kun emäntä käski siivota.',
    'Tästä halpa löytö! Vaihdossa käy vain käteinen.',
    'Ajettu vaan kirkolle sunnuntaisin, ei klappia.',
    'Nopein vie, en varaile kenellekään!',
  ];
  const conditions = ['Hyvä käytetty', 'Vähän ruosteinen mutta ehjä', 'Melkein uusi!', 'Kulumaa on, hinta sen mukaan'];

  const list: UsedPartListing[] = [];
  for (let i = 0; i < 6; i++) {
    const part = pick(PART_POOL);
    const discount = 0.52 + Math.random() * 0.24; // 52%..76% of Kujala price
    const price = Math.max(180, Math.round((part.basePrice * discount) / 10) * 10);
    list.push({
      id: `fb_${day}_${i}_${Math.random().toString(36).slice(2, 5)}`,
      source: 'naamakirja',
      title: `Käytetty: ${part.name}`,
      sellerName: pick(LAHTI_SELLERS),
      locationLabel: pick(FINNISH_CITIES),
      description: pick(descriptions),
      price,
      kind: 'part',
      partCategory: part.category,
      partId: part.id,
      conditionNote: pick(conditions),
      sold: false,
    });
  }
  return list;
}

export function generateRotiListings(day: number): UsedPartListing[] {
  const list: UsedPartListing[] = [];

  // 3 cheap used parts
  for (let i = 0; i < 3; i++) {
    const part = pick(PART_POOL.filter((p) => p.basePrice <= 4000));
    const price = Math.max(150, Math.round((part.basePrice * (0.48 + Math.random() * 0.25)) / 10) * 10);
    list.push({
      id: `roti_p_${day}_${i}`,
      source: 'roti',
      title: `${part.name} (Käytetty)`,
      sellerName: pick(LAHTI_SELLERS),
      locationLabel: pick(FINNISH_CITIES),
      description: 'Annetaan tai myydään halvalla tallin tyhjennyksestä. Nouto Lahti.',
      price,
      kind: 'part',
      partCategory: part.category,
      partId: part.id,
      conditionNote: 'Tori-löytö',
      sold: false,
    });
  }

  // Fuel canister bargain
  list.push({
    id: `roti_fuel_${day}`,
    source: 'roti',
    title: '25 L Kanisteri E85-kisabensaa',
    sellerName: pick(LAHTI_SELLERS),
    locationLabel: 'Lahti, Sopenkorpi',
    description: 'Jäi yli viime viikonlopun ratapäiviltä, täysi ja tiivis pänikkä! (+25 L E85 tankkiin)',
    price: 65,
    kind: 'fuel_canister',
    conditionNote: 'Avaa ja kaada',
    sold: false,
  });

  // Cheap NOS bottle
  list.push({
    id: `roti_nos_${day}`,
    source: 'roti',
    title: 'Täysi NOS-pullo (Vaihtopullo)',
    sellerName: pick(LAHTI_SELLERS),
    locationLabel: 'Hollola',
    description: 'Sininen pullo täynnä ilokaasua, halvempi kuin Essolla! (Täyttää NOS 100 %)',
    price: 110,
    kind: 'nos_bottle',
    conditionNote: 'Paineet tallella',
    sold: false,
  });

  // Funny Fiilis booster item
  const funnyItems = [
    {
      title: 'Karvanopat + Hajukuusi (Vanilja)',
      desc: 'Lada-uskottavuus kattoon! Antaa heti +25 % Fiilistä kuskille.',
      price: 35,
    },
    {
      title: 'Salpausselän mokkaratti (Retro)',
      desc: 'Hyvä ote vaikka kädet tärisee lähtöviivalla! (+25 % Fiilis)',
      price: 55,
    },
    {
      title: '10mm hylsyjen 5 kpl säästöpakkaus',
      desc: 'Katoavat kuitenkin tallin lattialle, mutta mielenrauha on taattu! (+25 % Fiilis)',
      price: 25,
    },
  ];
  const fiilisItem = pick(funnyItems);
  list.push({
    id: `roti_fun_${day}`,
    source: 'roti',
    title: fiilisItem.title,
    sellerName: pick(LAHTI_SELLERS),
    locationLabel: pick(FINNISH_CITIES),
    description: fiilisItem.desc,
    price: fiilisItem.price,
    kind: 'fiilis_item',
    conditionNote: 'Kulttikamaa',
    sold: false,
  });

  return list;
}

export function generateVerkkoautoListings(day: number): UsedCarListing[] {
  const ads = [
    'Leimaa ensi kesään! Kova pelti, pientä pintaruostetta kaarissa. Ei vaihtoa mopoihin!',
    'Siisti harrastepeli suoraan ajosta. Kytkin ottaa vähän ylhäältä mutta kulkee!',
    'Myydään ajanpuutteen vuoksi. Kone käy nätisti, mukana kuitteja.',
    'Tästä kova aihio Vesivehmaalle! Ei kedon kaunein kukka mutta tekniikka rokkaa.',
    'Vanhan herran silmäterä, ollut samassa suvussa 20 vuotta. Tosiostajalle tinkivaraa.',
    'Nyt halvalla! Pieni öljyvuoto merkkaa reviirin mutta vedot tallella.',
  ];

  // Exclude Top Fuel & Import-Only exclusives from regular used-car classifieds
  const eligible = CAR_MODELS.filter((m) => m.id !== 'top_fuel_dragster' && !m.importOnly);
  const shuffled = [...eligible].sort(() => Math.random() - 0.5).slice(0, 8);

  return shuffled.map((model, idx) => {
    const condEng = Math.round(58 + Math.random() * 34);
    const condGb = Math.round(55 + Math.random() * 38);
    const condTire = Math.round(45 + Math.random() * 45);
    const avgCond = (condEng + condGb + condTire) / 300;

    // 18%–35% cheaper than dealership price depending on condition
    const price = Math.max(
      750,
      Math.round((model.price * (0.64 + avgCond * 0.22)) / 50) * 50
    );

    const bonusParts: Partial<CarParts> = {};
    if (Math.random() < 0.45) {
      bonusParts.exhaust = Math.random() < 0.6 ? 'pipe_25' : 'pipe_30';
    }
    if (Math.random() < 0.35) {
      bonusParts.tires = 'semislick';
    }

    return {
      id: `va_${day}_${idx}_${model.id}`,
      modelId: model.id,
      color: pick(PAINT_COLORS).hex,
      year: model.year,
      mileageKm: Math.round((85000 + Math.random() * 265000) / 1000) * 1000,
      sellerName: pick(LAHTI_SELLERS),
      city: pick(FINNISH_CITIES),
      description: pick(ads),
      price,
      condition: {
        engine: condEng,
        gearbox: condGb,
        tires: condTire,
      },
      bonusParts,
      sold: false,
    };
  });
}
