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
  'Make Mukkulasta',
  'Rami Renkomäestä',
  'Jari Ahtialasta',
  'Timppa Hollolasta',
  'Sepi Liipolasta',
  'Vesa Vesivehmaalta',
  'Osku Orimattilasta',
  'Sami Salpakankaalta',
  'Pasi Kujalasta',
  'Henkka Heinolasta',
  'Tinde Launeelta',
  'Masa Möysästä',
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
  'Lahti, Ahtiala',
  'Lahti, Sopenkorpi',
  'Lahti, Laune',
  'Vääksy',
  'Kärkölä',
  'Salpakangas',
  'Villähde',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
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
  isUltraRare?: boolean;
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
    nativeTitle: 'マツダ Räksä7 スピリットR タイプA (FD3S)',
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
    nativeTitle: 'ホンダ Änässäks-R (NA2 チャンピオンシップホワイト)',
    nativeDesc: '鈴鹿サーキット仕込みの軽量カーボン仕様。国内ディーラー入手不可！',
    shippingDays: 9,
    shippingNote: '名古屋港より輸出 (9日)',
  },
  {
    id: 'imp_2000gt',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    modelId: 'jdm_toyota_2000gt',
    nativeTitle: '★ 超希少 トヨタ 2000GT (1967年 生産351台)',
    nativeDesc: '日本初の伝説的スーパーカー！ヤマハ製DOHC直列6気筒、美術館レベルの極上コレクターズカー。',
    shippingDays: 10,
    shippingNote: '特別コンテナ航空便 (10日)',
    isUltraRare: true,
  },
  {
    id: 'imp_ztune',
    shopId: 'jdm',
    shopName: 'JDM-Parts.jp',
    countryFlag: '🇯🇵',
    modelId: 'jdm_r34_ztune',
    nativeTitle: '★ 超希少 NISSMO R34 GT-R Z-Tune (世界限定19台)',
    nativeDesc: '大森ファクトリー手組みRB26DETT改Z2 2.8Lツインターボ500馬力！究極のJDM至宝。',
    shippingDays: 9,
    shippingNote: '特別チャーター便 (9日)',
    isUltraRare: true,
  },

  // 🇺🇸 PeakDragUSA.com — Authentic English (7–9 days transatlantic freight)
  {
    id: 'imp_superbird',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_superbird_70',
    nativeTitle: '1970 Plimuutti Superlintu 426 Hemppa',
    nativeDesc: 'Original NASCAR Aero Warrior with towering rear wing & 426 Street Hemppa. Ships via Ro-Ro vessel from Savannah, GA.',
    shippingDays: 9,
    shippingNote: 'Ocean Freight USA → Finland (9 days)',
  },
  {
    id: 'imp_boss429',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_boss_429',
    nativeTitle: '1969 Voortti Musti Pomo 429',
    nativeDesc: 'Ultra-rare Kar-Kraft hand-built 429 Semi-Hemppa monster. Ready to tear up Finnish asphalt!',
    shippingDays: 8,
    shippingNote: 'Container Shipping (8 days)',
  },
  {
    id: 'imp_copo',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_copo_camaro',
    nativeTitle: '1969 Letukka COPO Kamaaro 427',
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
    nativeTitle: '2018 Totke Haastaja SRT Tiimoni',
    nativeDesc: '840 HP factory drag-strip weapon with TransBrake & Tiimoni Crate. Air-freighted straight to Helsinki!',
    shippingDays: 7,
    shippingNote: 'Express Air Cargo (7 days)',
  },
  {
    id: 'imp_gt40',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_ford_gt40_mk2',
    nativeTitle: '★ ULTRA-RARE 1966 Voortti GeeTee40 Mk II 427 Le Maansi',
    nativeDesc: 'Museum-grade Le Maansi conquering mid-engine 7.0L V8 legend. Enclosed climate-controlled air freight!',
    shippingDays: 9,
    shippingNote: 'VIP Enclosed Air Cargo (9 days)',
    isUltraRare: true,
  },
  {
    id: 'imp_viper_gtsr',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    modelId: 'usa_viper_gtsr_98',
    nativeTitle: '★ ULTRA-RARE 1998 Totke Kyykäärme GTS-R GT2 (1 of 100)',
    nativeDesc: 'Factory championship edition 8.0L V10 homologation monster with full aero & blue racing stripes!',
    shippingDays: 8,
    shippingNote: 'VIP Air Freight (8 days)',
    isUltraRare: true,
  },

  // 🇩🇪 AutobahnTuning.de — Authentic German (4–5 days truck + ferry)
  {
    id: 'imp_evo2',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_190e_evo2',
    nativeTitle: 'Mersu Sataysi0 2.5-16 Evolution II',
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
    nativeTitle: 'Diudi Sport Kvattro S1 (Kurzer Radstand)',
    nativeDesc: 'Echte Gruppe-B-Straßenlegende mit 5-Zylinder 20V Turbo & Kvattro-Antrieb. Frisch aus Ingolstadt!',
    shippingDays: 5,
    shippingNote: 'Spezialtransporter (5 Tage)',
  },
  {
    id: 'imp_m3csl',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_m3_csl',
    nativeTitle: 'Bemari Äm3 CSL (E46 Leichtbau)',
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
    nativeTitle: 'Porsse Ysi 59 Biturbo (Allrad)',
    nativeDesc: 'Das High-Tech-Wunder der 80er Jahre direkt aus Stuttgart. Streng limitiertes Importfahrzeug!',
    shippingDays: 5,
    shippingNote: 'Geschlossener Transport (5 Tage)',
  },
  {
    id: 'imp_clk_gtr',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_clk_gtr_98',
    nativeTitle: '★ ULTRA-RARITÄT Mersu CeeÄlKoo GTR (1 von 25)',
    nativeDesc: '6.9L V12 GT1-Rennwagen mit Straßenzulassung direkt aus Affalterbach! Unbezahlbares Sammlerstück.',
    shippingDays: 5,
    shippingNote: 'VIP-Spezialtransporter (5 Tage)',
    isUltraRare: true,
  },
  {
    id: 'imp_carrera_gt',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    modelId: 'de_carrera_gt_04',
    nativeTitle: '★ ULTRA-RARITÄT Porsse Karrera GT 5.7 V10',
    nativeDesc: 'Carbon-Monocoque, freisaugender 612-PS-V10 und legendärer Klang! Geprüftes Sammlerfahrzeug.',
    shippingDays: 4,
    shippingNote: 'VIP-Spezialtransporter (4 Tage)',
    isUltraRare: true,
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
    price: 1520,
    originalPrice: 1950,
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
    price: 690,
    originalPrice: 890,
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
    price: 3050,
    originalPrice: 3900,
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
    price: 660,
    originalPrice: 850,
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
    price: 5300,
    originalPrice: 6800,
    shippingDays: 6,
    desc: 'Shipped direct from Tallmadge, Ohio! Instant off-the-line torque & unmistakable whine.',
  },
  {
    id: 'usa_dragslick',
    shopId: 'usa',
    shopName: 'PeakDragUSA.com',
    countryFlag: '🇺🇸',
    title: 'Huusieri Pro Drag Slicks (Rear Pair)',
    specBadge: 'Drag-sliksit',
    partCategory: 'tires',
    partId: 'dragslick',
    price: 4100,
    originalPrice: 5200,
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
    price: 3850,
    originalPrice: 4900,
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
    price: 29800,
    originalPrice: 38000,
    shippingDays: 6,
    desc: 'Full-race billet supercharger assembly with red butterfly bugcatcher scoop!',
  },

  // 🇩🇪 AutobahnTuning.de — Authentic German (3–4 days)
  {
    id: 'de_gearbox_reinf',
    shopId: 'de',
    shopName: 'AutobahnTuning.de',
    countryFlag: '🇩🇪',
    title: 'Saksi Perfformanssi Kupplung & Getriebekit',
    specBadge: 'Vahv. laatikko',
    partCategory: 'gearbox',
    partId: 'reinforced',
    price: 1520,
    originalPrice: 1950,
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
    price: 19200,
    originalPrice: 24500,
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
    price: 12900,
    originalPrice: 16500,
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
    price: 3850,
    originalPrice: 4900,
    shippingDays: 3,
    desc: 'Keine Straßenzulassung, keine Schalldämpfer — nur purer Durchfluss und Flammen!',
  },
];

export interface AladdinBabaItem {
  id: string;
  title: string;
  shortTitle: string;
  partCategory: keyof CarParts;
  partId: string;
  price: number;
  originalPrice: number;
  discountPct: number;
  warehouse: 'china' | 'eu';
  shippingLabel: string;
  shippingDays: number;
  soldText: string;
  rating: string;
  reviewCount: number;
  badge: string;
  specHighlight: string;
  sellerShop: string;
  desc: string;
}

export const ALADDIN_BABA_ITEMS: AladdinBabaItem[] = [
  {
    id: 'ab_turbo_t34',
    title: '2026 NEW HOT Universal T3/T4 Super Turbo Tsaartseri Kit 600HP JDM Drift Pro Racing High Boost + FREE Sticker',
    shortTitle: 'Universal Super Turbo Kit',
    partCategory: 'induction',
    partId: 'alibaba_turbo_t34',
    price: 590,
    originalPrice: 2890,
    discountPct: 80,
    warehouse: 'china',
    shippingLabel: 'Ships from China',
    shippingDays: 6,
    soldText: '14.2k+ sold',
    rating: '4.9',
    reviewCount: 2418,
    badge: '⚡ FLASH DEAL',
    specHighlight: '+38% HP • +40% Torque',
    sellerShop: 'Shenzhen SuperPower Auto Parts Co., Ltd.',
    desc: 'Factory direct wholesale price! Aerospace grade shiny billet aluminum wheel, fits 99% petrol & diesel cars! Super fast spool sound PSHHH! Please leave 5 star feedback dear friend!',
  },
  {
    id: 'ab_gt45_big',
    title: 'BIG MONSTER GT45 1000HP Billet Turbocharger Universal Drag Strip Pro Mod Racing Turbo Super Quality AAA+++',
    shortTitle: '1000HP Billet Monster Turbo',
    partCategory: 'induction',
    partId: 'alibaba_gt45_big',
    price: 1890,
    originalPrice: 9990,
    discountPct: 81,
    warehouse: 'china',
    shippingLabel: 'Ships from China',
    shippingDays: 7,
    soldText: '4.8k+ sold',
    rating: '4.9',
    reviewCount: 912,
    badge: '🔥 TOP RATED',
    specHighlight: '+94% HP • +88% Torque',
    sellerShop: 'Guangzhou MegaBoost Speed Factory Store',
    desc: 'HUGE 1000HP monster power!! Mirror polish compressor housing, high-speed balanced by laser machine! Best value turbo on internet — why pay 10,000€ for brand name??',
  },
  {
    id: 'ab_blower',
    title: 'SUPER BLOWER Universal Mechanical Supercharger Kit V8 JDM Muscle Street Racing Instant Torque Pro Edition',
    shortTitle: 'Super Pro Blower Kit Universal',
    partCategory: 'induction',
    partId: 'alibaba_electric_blower',
    price: 1290,
    originalPrice: 5890,
    discountPct: 78,
    warehouse: 'eu',
    shippingLabel: 'Ships from European Warehouse',
    shippingDays: 4,
    soldText: '3.1k+ sold',
    rating: '4.8',
    reviewCount: 645,
    badge: '🇪🇺 FAST EU STOCK',
    specHighlight: '+56% HP • +64% Torque',
    sellerShop: 'Ningbo DragonTorque Global Outlet',
    desc: 'In stock in EU warehouse for super fast dispatch! Instant throttle power from idle RPM with loud supercharger whine! Heavy duty chrome look pulley included in box.',
  },
  {
    id: 'ab_exhaust_35',
    title: '3.5 Inch Rainbow Burned Titanium-Look Sport Exhaust Muffler Pipe Universal Loud Flame JDM Drift Sound',
    shortTitle: '3.5" Rainbow Titanium-Look Exhaust',
    partCategory: 'exhaust',
    partId: 'alibaba_pipe_35',
    price: 390,
    originalPrice: 2450,
    discountPct: 84,
    warehouse: 'eu',
    shippingLabel: 'Ships from European Warehouse',
    shippingDays: 3,
    soldText: '28.5k+ sold',
    rating: '4.9',
    reviewCount: 5104,
    badge: '🏆 #1 BESTSELLER',
    specHighlight: '+18% HP • -10 kg',
    sellerShop: 'Yiwu GoldenPipe Exhaust Direct',
    desc: 'Ultra-lightweight rainbow flame tip! Deep sport racing sound & huge exhaust flow! Easy bolt-on clamp included. Ships fast from European warehouse!',
  },
  {
    id: 'ab_clutch_6puck',
    title: 'SUPER RACING 6-Puck Gold Ceramic Clutch & Heavy Duty Gear Kit 800Nm Drift Drag Pro Stage 4 Universal',
    shortTitle: '6-Puck Ceramic Clutch & Gear Kit',
    partCategory: 'gearbox',
    partId: 'alibaba_clutch_6puck',
    price: 690,
    originalPrice: 3190,
    discountPct: 78,
    warehouse: 'china',
    shippingLabel: 'Ships from China',
    shippingDays: 5,
    soldText: '6.9k+ sold',
    rating: '4.8',
    reviewCount: 1120,
    badge: '💎 CHOICE',
    specHighlight: 'Fast Shifts • +22 Durability',
    sellerShop: 'Hangzhou IronClutch Racing Official',
    desc: 'Stage 4 competition gold-painted pressure plate & 6-puck ceramic disc! Crisp fast shifts for high torque turbo builds at 1/4 of local shop price!',
  },
  {
    id: 'ab_seq_6',
    title: 'PRO 6-SPEED SEQUENTIAL GEARBOX KIT Racing Dog-Ring Fast Shift Universal Rally Drift Drag Motorsport',
    shortTitle: 'Pro 6-Speed Sequential Gearbox',
    partCategory: 'gearbox',
    partId: 'alibaba_seq_6',
    price: 2490,
    originalPrice: 11900,
    discountPct: 79,
    warehouse: 'china',
    shippingLabel: 'Ships from China',
    shippingDays: 7,
    soldText: '1.9k+ sold',
    rating: '4.9',
    reviewCount: 384,
    badge: '⚡ SUPER DEAL',
    specHighlight: '6-Speed Sequential • Ultra-Fast',
    sellerShop: 'Suzhou PrecisionGear Export Co.',
    desc: 'Real 6-speed sequential lever action! Salama fast upshifts like WRC rally car! Factory direct CNC machined billet shifter knob included free!',
  },
  {
    id: 'ab_semislick',
    title: 'NEW Dragon Grip Pro Semi-Slick Racing Tires 245/40R17 Set of 4 Soft Compound Track Street Drift Grip',
    shortTitle: 'Dragon Grip Semi-Slick Set',
    partCategory: 'tires',
    partId: 'alibaba_semislick',
    price: 340,
    originalPrice: 1390,
    discountPct: 76,
    warehouse: 'eu',
    shippingLabel: 'Ships from European Warehouse',
    shippingDays: 3,
    soldText: '19.4k+ sold',
    rating: '4.9',
    reviewCount: 3290,
    badge: '🇪🇺 FAST EU STOCK',
    specHighlight: '+0.28 G Grip • Soft Compound',
    sellerShop: 'Qingdao LuckyRubber Tire Mall',
    desc: 'Super soft treadwear 100 racing rubber! Hooks hard off the line after burnout! Fresh batch stocked in our EU warehouse — quick 3-day delivery!',
  },
  {
    id: 'ab_dragslick',
    title: 'SUPER STICKY Drag Slick Racing Tire Set 1/4 Mile Competition Pro Wrinkle Wall High Grip 4PCS',
    shortTitle: 'Super Sticky Drag Slicks',
    partCategory: 'tires',
    partId: 'alibaba_dragslick',
    price: 790,
    originalPrice: 3490,
    discountPct: 77,
    warehouse: 'china',
    shippingLabel: 'Ships from China',
    shippingDays: 6,
    soldText: '5.3k+ sold',
    rating: '4.9',
    reviewCount: 871,
    badge: '🔥 HOT SALE',
    specHighlight: '+0.60 G Grip • Drag Slick',
    sellerShop: 'Qingdao LuckyRubber Tire Mall',
    desc: 'Competition drag strip slicks for crazy 60ft launches! Pure smooth racing compound sticks like glue to asphalt! Unbelievable factory direct price!',
  },
  {
    id: 'ab_carbon_kit',
    title: 'REAL-LOOK 3K Glossy Carbon Fiber Hood Fender & Trunk Weight Reduction Kit Universal -180KG Super Light',
    shortTitle: 'Ultra-Light Carbon Body Kit (-180 kg)',
    partCategory: 'weight',
    partId: 'alibaba_carbon_kit',
    price: 890,
    originalPrice: 4990,
    discountPct: 82,
    warehouse: 'eu',
    shippingLabel: 'Ships from European Warehouse',
    shippingDays: 4,
    soldText: '8.7k+ sold',
    rating: '4.8',
    reviewCount: 1502,
    badge: '🇪🇺 FAST EU STOCK',
    specHighlight: '-180 kg Weight Reduction',
    sellerShop: 'Dongguan AeroCarbon Styling Store',
    desc: 'Insane -180kg weight loss for instant faster 1/4 mile ET! Glossy UV-coated 3K carbon weave finish. Ships from European warehouse in 4 days!',
  },
  {
    id: 'ab_nos_150',
    title: 'TURBO NITROUS OXIDE 150HP Power Boost Bottle Kit Blue Metallic Solenoid Switch Universal Street Drag',
    shortTitle: 'Turbo Nitrous 150HP Boost Kit',
    partCategory: 'nos',
    partId: 'alibaba_nos_150',
    price: 890,
    originalPrice: 4290,
    discountPct: 79,
    warehouse: 'china',
    shippingLabel: 'Ships from China',
    shippingDays: 5,
    soldText: '11.1k+ sold',
    rating: '4.9',
    reviewCount: 2044,
    badge: '⚡ FLASH DEAL',
    specHighlight: '+150 HP Instant NOS',
    sellerShop: 'Shenzhen FastFurious Tuning Global',
    desc: 'Press button for INSTANT +150HP rocket acceleration!! Includes shiny blue bottle, high-flow solenoid & red LED cockpit toggle switch! Refillable at PREsso.',
  },
];

const PART_POOL: Array<{
  category: keyof CarParts;
  id: string;
  name: string;
  basePrice: number;
}> = [
  ...INDUCTION_PARTS.filter((p) => p.price > 0 && !p.aladdinOnly).map((p) => ({
    category: 'induction' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...EXHAUST_PARTS.filter((p) => p.price > 0 && !p.aladdinOnly).map((p) => ({
    category: 'exhaust' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...GEARBOX_PARTS.filter((p) => p.price > 0 && !p.aladdinOnly).map((p) => ({
    category: 'gearbox' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...TIRE_PARTS.filter((p) => p.price > 0 && !p.aladdinOnly).map((p) => ({
    category: 'tires' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...WEIGHT_PARTS.filter((p) => p.price > 0 && !p.aladdinOnly).map((p) => ({
    category: 'weight' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
  ...NOS_PARTS.filter((p) => p.price > 0 && !p.aladdinOnly).map((p) => ({
    category: 'nos' as const,
    id: p.id,
    name: p.name,
    basePrice: p.price,
  })),
];

interface MysteryTemplate {
  title: string;
  desc: string;
  category: keyof CarParts;
  normalIds: string[];
  jackpotIds: string[];
  minPrice: number;
  maxPrice: number;
}

const MYSTERY_TEMPLATES: MysteryTemplate[] = [
  {
    title: 'Vanha pakoputki tallin nurkasta',
    desc: 'Joku putki jäi edelliseltä asukkaalta, kiiltää oudosti eikä paina juuri mitään. En tiedä merkkiä, hae pois!',
    category: 'exhaust',
    normalIds: ['pipe_25', 'pipe_30'],
    jackpotIds: ['pipe_titanium', 'pipe_hood_exit', 'pipe_40'],
    minPrice: 140,
    maxPrice: 290,
  },
  {
    title: 'Joku iso metallinen ahdin / turbiini ladosta',
    desc: 'Propelli pyörii sormella eikä tunnu klappia. En tiiä onko traktorista vai kisa-autosta, halvalla menee!',
    category: 'induction',
    normalIds: ['cold_air_intake', 'turbo_street'],
    jackpotIds: ['holset_hx40', 'twin_turbo', 'turbo_race', 'precision_88'],
    minPrice: 240,
    maxPrice: 440,
  },
  {
    title: 'Sileät vanhat kumit vanteilla (varmaan loppuun ajetut)',
    desc: 'Aika leveet ja ihan sileet, ei näillä talvella tee mitään. Joku jenkkiteksti kyljessä!',
    category: 'tires',
    normalIds: ['sport_radial', 'semislick'],
    jackpotIds: ['drag_radial', 'dragslick', 'pro_slick_big'],
    minPrice: 160,
    maxPrice: 320,
  },
  {
    title: 'Painava vaihdelaatikko / kytkinpaketti navetasta',
    desc: 'Painaa ku synti, jotain rallimerkintöjä kyljessä. Purettu jostain projektista vuosia sitten, en tiedä mikä on.',
    category: 'gearbox',
    normalIds: ['sport_clutch', 'reinforced'],
    jackpotIds: ['zf_gs6', 'sequential_6', 'race_dogbox', 'powerglide_pro'],
    minPrice: 280,
    maxPrice: 520,
  },
  {
    title: 'Sininen kaasupullo ja letkuja tallin perältä',
    desc: 'Löytyi vanhan kisa-auton kontista, näyttää sukelluspullolta mut liittimet on oudot. Nopein hakee!',
    category: 'nos',
    normalIds: ['dry_35', 'wet_50'],
    jackpotIds: ['pro_120', 'progressive_180', 'dual_stage_250'],
    minPrice: 180,
    maxPrice: 340,
  },
  {
    title: 'Kevyet irto-osat / luukut varastosta',
    desc: 'Mustaa kudottua muovia tai lasikuitua, ei paina juuri mitään! Jäi kaverin ralliprojektista yli.',
    category: 'weight',
    normalIds: ['bucket_seats', 'stripped'],
    jackpotIds: ['fiberglass', 'tube_front', 'carbon_body'],
    minPrice: 190,
    maxPrice: 380,
  },
];

function createMysteryListing(
  day: number,
  source: 'naamakirja' | 'roti',
  idx: number,
  tpl: MysteryTemplate
): UsedPartListing {
  // 24% chance of a massive high-end jackpot, 76% normal/mid street part!
  const isJackpot = Math.random() < 0.24;
  const partId = isJackpot ? pick(tpl.jackpotIds) : pick(tpl.normalIds);
  const price =
    Math.round((tpl.minPrice + Math.random() * (tpl.maxPrice - tpl.minPrice)) / 10) * 10;
  return {
    id: `mystery_${source}_${day}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
    source,
    title: tpl.title,
    sellerName: pick(LAHTI_SELLERS),
    locationLabel: pick(FINNISH_CITIES),
    description: tpl.desc,
    price,
    kind: 'part',
    partCategory: tpl.category,
    partId,
    conditionNote: pick(['Käytetty', 'Nouto / Posti', 'Tallin perältä', 'Purettu']),
    isMystery: true,
    sold: false,
  };
}

export function generateMarketplaceListings(day: number): UsedPartListing[] {
  const descriptions = shuffle([
    'Myydään kaverin puolesta! Ei tinkimistä, haku heti tänään.',
    'Ollut kiinni projektissa yhden kesän, toimii (ehkä).',
    'Jäi tallin nurkkaan kun emäntä käski siivota.',
    'Tästä halpa löytö! Vaihdossa käy vain käteinen.',
    'Ajettu vaan kirkolle sunnuntaisin, ei klappia.',
    'Nopein vie, en varaile kenellekään!',
    'Purettu toimivasta autosta ennen kun kori lahos alta pois.',
    'Laitoin uuden tilalle kun piti saada isompaa, tää jäi täysin ehjänä käteen.',
    'Pieni pintaruoste ei vauhtia haittaa! Nouto Sopenkorven hallilta iltaisin.',
    'Ei renkaanpotkijoille eikä "tarjoan 20 € ja haen tänään" -viesteille!',
    'Käytetty vaan yhdet Vesivehmaan kiihdytyspäivät, kuin pakasta vedetty.',
    'Kaveri sanoi et tää tuo ainakin 50 heppaa lisää, en tiiä mut hyvin pöhis.',
    'Tallivuokra erääntyy perjantaina niin pakko luopua parhaista palikoista!',
    'Myydään suoraan hyllystä, alkuperäinen pahvilaatikkokin taitaa olla jossain.',
    'Ostin vahingossa väärään autoon — mun tappio on sun voitto!',
    'Tosiostajalle kahvit kaupan päälle Möysän PREssolla.',
    'Ollut hyllyssä koristeena 3 vuotta, nyt kiertoon seuraavalle rakentajalle.',
    'Ei hitsattu, ei paikkailtu, kierteet ehjät. Lähtee heti matkaan!',
    'Kokeiltu kerran paikalleen, sitten loppui into ja rahat. Siisti osa!',
    'Jäi ylimääräiseksi kun vaihdoin suunnitelmaa kesken talven. Pyyhi pölyt ja kiinni!',
    'En jaksa postitella mihinkään, nouto Lahdesta tai toimitus PREsson pihaan.',
    'Kaikki pultit pitäisi olla tallella, ainakin suurin osa niistä.',
    'Veli osti tämän Saksasta mutta myi auton ennen asennusta. Täysin iskemätön!',
    'Jos ilmoitus näkyy, osa on vielä myynnissä! Älä kysy turhaan "vieläkö löytyy".',
    'Pieni naarmu kyljessä kun tippui työpöydältä, ei vaikuta menoon mitenkään.',
    'Tällä vedettiin viime kesänä kovia aikoja! Myydään isomman tieltä pois.',
    'Vaihto mahdollinen vain toimivaan moottorisahaan tai rahapinoon.',
    'Lämmitetyssä tallissa säilytetty, ei mikään pihalla mädäntynyt romu.',
    'Kysy ihmeessä jos mietityttää, mutta hinta on valmiiksi tingitty pohjaan.',
    'Ostin kaverilta velkojen kuittaukseksi, itellä ei oo tälle käyttöä.',
    'Kiiltää kun papin kalju! Sopii suoraan kun vähän näyttää rälläkkää.',
    'Joku naapuri valitti metelistä niin jouduin ruuvaamaan takaisin vakioksi.',
    'Kuitit tallessa (ehkä hanskalokerossa), ostettu uutena viime keväänä.',
    'Tästä seuraavalle harrastajalle varmaa tavaraa, ei mitään kiinanihmettä!',
    'Ollut kiinni harrasteautossa jolla ajettu max 500 km kesässä.',
    'Tarjoa rohkeasti mutta järki päässä! Haku vaikka yöllä jos kiire.',
    'Myyn pois kun pitää ostaa uudet kesärenkaat perheautoon.',
    'Täysin ehjä, ei vuoda, ei kolise, ei savuta. Testattu ennen irrotusta.',
    'Kaveriporukan tallityhjennys — kaikki lähtee sopuhintaan pois tieltä!',
    'Tämä oli se "vielä yks osa ja sit riittää" -hankinta. Nyt kiertoon!',
    'Suoraan projektista purettu kun tuli parempi tarjous toisesta tekniikasta.',
    'Hyvässä iskussa, ei tarvii kun ruuvata kiinni ja antaa hanaa!',
    'Vähän likainen käsittelyjäljistä, mutta sisuskalut 10/10.',
    'Jos et osta tätä nyt niin kadut Vesivehmaan viivalla viikonloppuna!',
  ]);
  const conditions = [
    'Hyvä käytetty',
    'Vähän ruosteinen mutta ehjä',
    'Melkein uusi!',
    'Kulumaa on, hinta sen mukaan',
    'Suoraan ajosta irrotettu',
    'Tallin perältä kaivettu',
    'Kerran kokeiltu paikalleen',
    'Siisti kunto, ei välystä',
  ];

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
      description: descriptions[i % descriptions.length],
      price,
      kind: 'part',
      partCategory: part.category,
      partId: part.id,
      conditionNote: pick(conditions),
      sold: false,
    });
  }
  // Add 2 vague mystery "seller doesn't know what it is" listings!
  const mysteryPicks = shuffle(MYSTERY_TEMPLATES).slice(0, 2);
  list.splice(1, 0, createMysteryListing(day, 'naamakirja', 0, mysteryPicks[0]));
  list.splice(4, 0, createMysteryListing(day, 'naamakirja', 1, mysteryPicks[1]));
  return list;
}

export function generateRotiListings(day: number): UsedPartListing[] {
  const rotiDescs = shuffle([
    'Annetaan tai myydään halvalla tallin tyhjennyksestä. Nouto Lahti.',
    'Meni auto paaliin niin tää jäi käteen, hae pois ennen kun vien romulavalle!',
    'Vähän öljyinen mutta täysin toimiva palikka. MobilePay tai käteinen.',
    'Löytyi isoisän ladosta vanhojen rengaspinojen takaa — täyttä rautaa!',
    'Ei kehtaa roskiinkaan heittää kun on vielä pelikunnossa.',
    'Halvalla lähtee kun tarvii tilaa uudelle projektille!',
    'Muutto edessä, kaikki ylimääräinen tallikama polkuhintaan pois.',
    'Testattu toimivaksi viime syksynä, nyt seissyt lämpimässä varastossa.',
    'Kuolinpesän autotallista löytyi laatikollinen osia — kaikki kiertoon!',
    'En jaksa enää kattella tätä eteisen nurkassa, nopein hakee!',
    'Aikaa nähnyt mutta lujaa vanhan liiton tekoa, ei hajoa käsiin.',
    'Jäi edellisen omistajan peruja liiteriin, en tee itse mitään.',
    'Puhdistettu jarrukliinerillä ja todettu ehjäksi. Tästä edullisesti!',
    'ToriDiili ei käy, raha kouraan ja osa kyytiin.',
    'Jäänyt nurkkiin 90-luvun jokkisaikojen peruja, vielä täyttä tavaraa.',
    'Ei takuuta eikä palautusoikeutta, mutta kyllä tää pelittää!',
    'Tarvitsen bensarahaa viikonlopuksi niin nyt lähtee pilkkahintaan!',
    'Tullut vaihdossa vanhan mopon mukana, mulle ihan turha.',
    'Varaston siivouspäivä! Kurkkaa myös muut ilmoitukseni.',
    'Kaivettu esiin pressun alta, yllättävän siisti kunto ikäisekseen.',
    'Pienellä fiksillä kuin uusi, tai laita suoraan kiinni vaan.',
    'Vaimo uhkasi viedä kirpparille jos ei mene tällä viikolla!',
    'Ollut varaosana hyllyssä vuodesta 2014, ei koskaan tarvittu.',
    'Hae pois ennen kun muutan mieleni ja ruuvaan omaan talviautoon!',
  ]);
  const rotiNotes = ['Tori-löytö', 'Tallityhjennys', 'Halpa aihio', 'Noutohinta', 'Nopealle'];
  const list: UsedPartListing[] = [];

  // 3 cheap used parts
  for (let i = 0; i < 3; i++) {
    const part = pick(PART_POOL.filter((p) => p.basePrice <= 4500));
    const price = Math.max(150, Math.round((part.basePrice * (0.48 + Math.random() * 0.25)) / 10) * 10);
    list.push({
      id: `roti_p_${day}_${i}`,
      source: 'roti',
      title: `${part.name} (Käytetty)`,
      sellerName: pick(LAHTI_SELLERS),
      locationLabel: pick(FINNISH_CITIES),
      description: rotiDescs[i % rotiDescs.length],
      price,
      kind: 'part',
      partCategory: part.category,
      partId: part.id,
      conditionNote: pick(rotiNotes),
      sold: false,
    });
  }

  // 1 mystery barn-find bargain on roti.tori!
  list.push(createMysteryListing(day, 'roti', 0, pick(MYSTERY_TEMPLATES)));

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
    description: 'Sininen pullo täynnä ilokaasua, halvempi kuin PREssolla! (Täyttää NOS 100 %)',
    price: 110,
    kind: 'nos_bottle',
    conditionNote: 'Paineet tallella',
    sold: false,
  });

  // Funny Fiilis booster item
  const funnyItems = [
    {
      title: 'Karvanopat + Hajukuusi (Vanilja)',
      desc: 'Dala-uskottavuus kattoon! Antaa heti +25 % Fiilistä kuskille.',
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
  const ads = shuffle([
    'Leimaa ensi kesään! Kova pelti, pientä pintaruostetta kaarissa. Ei vaihtoa mopoihin!',
    'Siisti harrastepeli suoraan ajosta. Kytkin ottaa vähän ylhäältä mutta kulkee!',
    'Myydään ajanpuutteen vuoksi. Kone käy nätisti, mukana kuitteja.',
    'Tästä kova aihio Vesivehmaalle! Ei kedon kaunein kukka mutta tekniikka rokkaa.',
    'Vanhan herran silmäterä, ollut samassa suvussa 20 vuotta. Tosiostajalle tinkivaraa.',
    'Nyt halvalla! Pieni öljyvuoto merkkaa reviirin mutta vedot tallella.',
    'Lähtee käyntiin ku palmun alta kovimmallakin pakkasella! Helmat hitsattu viime kesänä.',
    'Emäntä sanoi että joko auto lähtee tai minä — no, tästä hyvä peli seuraavalle!',
    'Ei kolise, ei kilise, ei vetele! Viime leimalta huomautuksitta läpi.',
    'Sisusta tuoksuu Wunderbaumilta ja 90-luvulta. Kaikki mittarit toimii (melkein).',
    'Ollut kesäautona lämpimässä hallissa. Ei ajettu suolassa, pohja kuin uusi!',
    'Pieni lommo takalokarissa kun naapurin mummo peruutti rollaattorilla. Muuten priima!',
    'Kulkee kun pieni eläin! Koeajot vain käteinen kourassa, ei huviajelijoille.',
    'Juuri vaihdettu öljyt, suodatin ja tulpat. Suoraan baanalle ilman rassailua!',
    'Tallin kakkosauto jäänyt vähälle ajolle. Mukaan tulee pari vanhaa varaosaa kontissa.',
    'Peltitöitä harrastavalle unelma-aihio — tekniikka pomminvarma ja vetoja riittää!',
    'Ajettu lähinnä Möysän PREssolle ja takas. Ei poltettu kumia (ainakaan paljoa).',
    'Harvoin tarjolla tässä kunnossa! Kääntää päät Launeen parkkiksella.',
    'Katsastusmies kehui pohjaa ja kysyi myynkö! Nyt olis tilaisuus napata talteen.',
    'Mukaan huonot talvirenkaat peltivanteilla joissa pari nastaa vielä tallella.',
    'Ei tupakoitu sisällä, koirankarvoja saattaa löytyä takakontista.',
    'Lämmitin puhaltaa kuumaa kuin sauna ja radio soittaa ainakin Iskelmää!',
    'Jakopää tehty 15 tkm sitten, merkintä löytyy huoltokirjasta (ja tussilla konepellin alta).',
    'Kuskin penkin reuna vähän rispaantunut, mutta muuten sisusta kuin museossa.',
    'Käsijarru pitää vaikka mäessä, ja tarvittaessa lähtee myös perä irti liukkaalla.',
    'Vero ja vakuutukset naurettavan halvat! Täydellinen käyttö- tai kisaprojekti.',
    'Ollut opettajalla uudesta asti vuoteen 2018, sen jälkeen minulla harrasteena.',
    'Kone ei syö öljyä eikä hävitä nesteitä — täysi luottopeli pidemmällekin reissulle!',
    'Myydään haikein mielin isomman perheauton tieltä. Älä tarjoa polkupyöriä vaihdossa!',
    'Maalipinta vähän haalistunut katosta, mutta kiillottamalla saa ihmeitä aikaan.',
    'Tästä klassikko jonka arvo vain nousee! Tule katsomaan ja totea itse.',
    'Sähkölasit toimii kun jaksaa vähän auttaa kädellä. Muuten kaikki pelaa!',
    'Mukaan alkuperäinen käyttöohjekirja ja kaksi avainta (toinen vähän vääntynyt).',
    'Ei mikään näyttelyvoittaja, mutta teknisesti täysi kymppi! Kovat vedot!',
    'Seissyt talvet kuivassa ladossa pressun alla. Akku uusittu keväällä.',
    'Pakoäänet kohdillaan — naapurit tietää aina milloin lähdet töihin.',
    'Vaihdelaatikko napakka, ei rutise eikä hypi pykälät pois päältä.',
    'Hinnassa ei ole ilmaa, turhat kyselijät älkööt vaivautuko. Käteiskauppa!',
    'Juuri vahattu ja imuroitu myyntiä varten. Hyppää rattiin ja nauti!',
    'Kontissa alkuperäinen tunkki ja vararengas vuodelta miekka ja kirves.',
    'Loistava aihio vaikka 5. divisioonan kiihdytyksiin tai sunnuntaiajeluun!',
    'Pohja massattu kunnolla, ei tarvitse hitsipilliä kaivaa esiin.',
    'Ollut samalla omistajalla 12 vuotta, myydään kun kortti lähti hyllylle.',
    'Kierrosherkkä kone ja napakka alusta — hymy nousee korviin joka kiihdytyksessä!',
  ]);
  const dieselAds = shuffle([
    'Syöttöä ruuvattu sopivasti — puskee kunnon mustaa voimasavua kun polkasee!',
    'Ikiliikkuja diesel! Juuri sisäänajettu, miljoona kilometriä vielä edessä.',
    'Lohkolämmitin pelaa ja turbo viheltää nätisti. Maantieajossa menee pelkällä hajulla!',
    'Aito Superturbo-aihio! Musta savuvana peittää tarvittaessa koko Nelostien.',
    'Hehkut vaihdettu syksyllä, tärähtää tulille -25 asteen pakkasessa ekalla!',
    'Vääntöä löytyy vaikka kyntäisi peltoa! Kone käy kuin sveitsiläinen traktori.',
    'Syöttöpumppu säädetty penkissä, vetää alhaalta asti niin että penkki natisee.',
    'Ei DPF:ää, ei AdBlueta, ei turhia vikavaloja — pelkkää rehellistä rautaa!',
    'Kulkee Nelostiellä 120 km/h pintakaasulla ja kulutus pysyy viidessä litrassa.',
    'Pakoputken pää vähän mustunut, mutta se kuuluu asiaan kun dieselissä on voimaa!',
    'Tällä vedät vaikka asuntovaunua tai kaverin hajonnutta bensa-autoa trailerilla.',
    'Koneessa vasta 480 tkm eli hädin tuskin sisäänajettu! Kova tekniikka!',
  ]);

  // Exclude Top Fuel, Reward-Only & Import-Only exclusives from regular used-car classifieds
  const eligible = CAR_MODELS.filter(
    (m) => m.id !== 'top_fuel_dragster' && !m.importOnly && !m.rewardOnly
  );
  const shuffled = [...eligible].sort(() => Math.random() - 0.5).slice(0, 8);

  return shuffled.map((model, idx) => {
    const isBeater = model.year < 2012 && Math.random() < 0.42;
    const condEng = Math.round((isBeater ? 42 : 66) + Math.random() * 28);
    const condGb = Math.round((isBeater ? 44 : 64) + Math.random() * 30);
    const condTire = Math.round((isBeater ? 38 : 55) + Math.random() * 36);
    const avgCond = (condEng + condGb + condTire) / 300;
    const rustLevel =
      model.year < 2015 && avgCond < 0.72
        ? Number(Math.min(0.92, (0.76 - avgCond) * 2.5).toFixed(2))
        : 0;

    // 18%–38% cheaper than dealership price depending on condition
    const price = Math.max(
      650,
      Math.round((model.price * (0.58 + avgCond * 0.26)) / 50) * 50
    );

    const bonusParts: Partial<CarParts> = {};
    if (Math.random() < 0.45 && model.engineType !== 'electric') {
      bonusParts.exhaust = model.isDiesel ? 'pipe_35_diesel' : Math.random() < 0.6 ? 'pipe_25' : 'pipe_30';
    }
    if (Math.random() < 0.35) {
      bonusParts.tires = 'semislick';
    }

    return {
      id: `va_${day}_${idx}_${model.id}`,
      modelId: model.id,
      color: pick(PAINT_COLORS).hex,
      year: model.year,
      mileageKm: Math.round(((isBeater ? 195000 : 85000) + Math.random() * 215000) / 1000) * 1000,
      sellerName: pick(LAHTI_SELLERS),
      city: pick(FINNISH_CITIES),
      description: model.isDiesel ? dieselAds[idx % dieselAds.length] : ads[idx % ads.length],
      price,
      condition: {
        engine: condEng,
        gearbox: condGb,
        tires: condTire,
      },
      bonusParts,
      rustLevel,
      sold: false,
    };
  });
}
