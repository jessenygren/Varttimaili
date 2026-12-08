import { CarModel, EngineType } from '../types';

export interface EngineSwapOption {
  id: string;
  name: string;
  price: number;
  engineType: EngineType;
  isDiesel: boolean;
  baseHp: number;
  baseTorqueNm: number;
  redlineRpm: number;
  weightDeltaKg: number;
  baySize: 'compact' | 'medium' | 'large';
  desc: string;
}

export const ENGINE_SWAPS: EngineSwapOption[] = [
  {
    id: 'swap_tdi_pd',
    name: 'Volkkari 1.9 TDI PD150 Superturbo-Diesel',
    price: 3800,
    engineType: 'i4',
    isDiesel: true,
    baseHp: 215,
    baseTorqueNm: 455,
    redlineRpm: 5000,
    weightDeltaKg: 25,
    baySize: 'compact',
    desc: 'Pumppusuutin-TDI kestää järjettömiä vääntöjä ja puskee kunnon mustaa voimasavua!',
  },
  {
    id: 'swap_b230ft',
    name: 'Volle B230FT Punalohko Turbo',
    price: 4200,
    engineType: 'i4',
    isDiesel: false,
    baseHp: 245,
    baseTorqueNm: 350,
    redlineRpm: 6800,
    weightDeltaKg: 20,
    baySize: 'compact',
    desc: 'Ruotsalaista valurautaa — kestää melkein mitä vain ja mahtuu pieniinkin koreihin.',
  },
  {
    id: 'swap_k20a',
    name: 'Hontsa K20A Type-R V-Tekki',
    price: 6900,
    engineType: 'i4',
    isDiesel: false,
    baseHp: 245,
    baseTorqueNm: 225,
    redlineRpm: 8800,
    weightDeltaKg: -15,
    baySize: 'compact',
    desc: 'Kevyt alumiininen 8800 rpm kierroskone! Täydellinen kevyisiin koreihin.',
  },
  {
    id: 'swap_om606',
    name: 'Mersu OM606 3.0L Superturbo-Diesel',
    price: 8900,
    engineType: 'i6',
    isDiesel: true,
    baseHp: 340,
    baseTorqueNm: 590,
    redlineRpm: 5600,
    weightDeltaKg: 55,
    baySize: 'medium',
    desc: 'Suomen kuuluisin Superturbo-diesel! 7mm Mynä-pumpulla täysi mustan savun voimalaitos.',
  },
  {
    id: 'swap_m50b25t',
    name: 'Bemari M50B25 Suorakutonen Turbo',
    price: 9400,
    engineType: 'i6',
    isDiesel: false,
    baseHp: 380,
    baseTorqueNm: 495,
    redlineRpm: 7200,
    weightDeltaKg: 35,
    baySize: 'medium',
    desc: 'Lahden katuiltojen klassikko — valurautalohko ja upea kuusisylinterinen laulu.',
  },
  {
    id: 'swap_2jzgte',
    name: 'Tojota 2JZ-GTE Tuplaturbo I6',
    price: 16500,
    engineType: 'i6',
    isDiesel: false,
    baseHp: 440,
    baseTorqueNm: 540,
    redlineRpm: 7800,
    weightDeltaKg: 45,
    baySize: 'medium',
    desc: 'Legendaarinen 3.0L 2JZ-GTE — vakioalakerralla hurjat tehot ja jäätävä kestävyys!',
  },
  {
    id: 'swap_ls3',
    name: 'Letukka LS3 6.2L V8',
    price: 18500,
    engineType: 'v8',
    isDiesel: false,
    baseHp: 495,
    baseTorqueNm: 630,
    redlineRpm: 6800,
    weightDeltaKg: 40,
    baySize: 'medium',
    desc: 'Kompakti alumiini-V8 jättimäisellä alaväännöllä. Kaikkien swap-rakentajien unelma!',
  },
  {
    id: 'swap_cummins59',
    name: 'Kumminssi 5.9L 12V Turbodiesel',
    price: 22500,
    engineType: 'i6',
    isDiesel: true,
    baseHp: 540,
    baseTorqueNm: 1180,
    redlineRpm: 4200,
    weightDeltaKg: 140,
    baySize: 'large',
    desc: '1180 Nm kuorma-autodiesel! Peittää koko Vesivehmaan kiitotien paksulla mustalla voimasavulla!',
  },
  {
    id: 'swap_hellcat',
    name: 'Totke Helvetinkissa 6.2L Remmiahdettu V8',
    price: 34000,
    engineType: 'v8',
    isDiesel: false,
    baseHp: 717,
    baseTorqueNm: 881,
    redlineRpm: 6600,
    weightDeltaKg: 85,
    baySize: 'large',
    desc: '717 hv mekaanisesti ahdettu jenkkihirviö — vaatii tilavan konehuoneen.',
  },
  {
    id: 'swap_promod_hemi',
    name: 'Pro Mod 526 cid Billet Hemppa V8',
    price: 78000,
    engineType: 'v8',
    isDiesel: false,
    baseHp: 1250,
    baseTorqueNm: 1450,
    redlineRpm: 8400,
    weightDeltaKg: 95,
    baySize: 'large',
    desc: 'Täysiverinen billet-alumiininen kiihdytys-Hemppa! Vain isoihin takaveto- ja drag-koreihin.',
  },
];

export function getEngineSwap(engineId?: string): EngineSwapOption | undefined {
  if (!engineId) return undefined;
  return ENGINE_SWAPS.find((e) => e.id === engineId);
}

/** Realistic engine bay compatibility check */
export function getEngineSwapCompatibility(
  model: CarModel,
  engine: EngineSwapOption
): { ok: boolean; reason?: string } {
  if (model.engineType === 'electric') {
    return { ok: false, reason: 'Sähköautoon ei voi vaihtaa polttomoottoria!' };
  }
  if (model.bodyStyle === 'topfuel') {
    return { ok: false, reason: 'Top Fuel -dragsterissa on kiinteä nitrometaanirunko.' };
  }
  const isTinyBay =
    model.baseWeightKg < 940 ||
    model.id === 'mini_cooper_s' ||
    model.id === 'vw_beetle_68' ||
    model.id === 'datsun_100a' ||
    model.id === 'fiat_127' ||
    model.id === 'suzuki_swift_gti';

  if (isTinyBay && engine.baySize !== 'compact') {
    return {
      ok: false,
      reason: `Konehuone on liian ahdas (${model.name}) — vain kompaktit 4-sylinteriset mahtuvat!`,
    };
  }

  const isLargeBay =
    model.bodyStyle === 'muscle' ||
    model.bodyStyle === 'pickup' ||
    model.bodyStyle === 'van' ||
    model.bodyStyle === 'wagon' ||
    model.bodyStyle === 'promod' ||
    model.baseWeightKg >= 1320;

  if (engine.baySize === 'large' && !isLargeBay) {
    return {
      ok: false,
      reason: 'Liian iso ja painava lohko tähän koriin! Vaatii ison konehuoneen (esim. sedan, farmari, paku, pickup tai muskeliauto).',
    };
  }

  if (engine.id === 'swap_promod_hemi' && model.drivetrain === 'FWD') {
    return {
      ok: false,
      reason: '1250 hv Pro Mod Hemppaä ei voi asentaa etuvetoiseen autoon!',
    };
  }

  return { ok: true };
}
