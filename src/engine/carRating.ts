import { CarModel, ComputedCarSpecs, DivisionDef } from '../types';

export type CarClassLetter = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface CarClassRating {
  carClass: CarClassLetter;
  pi: number; // Varttimaili Performance Tier within class (1 - 10)
  hpPerTon: number;
  label: string;
  colorBg: string;
  colorText: string;
  colorBorder: string;
}

export const CAR_CLASS_ORDER: CarClassLetter[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

export const CAR_CLASS_META: Record<
  CarClassLetter,
  {
    label: string;
    minPi: number;
    maxPi: number;
    colorBg: string;
    colorText: string;
    colorBorder: string;
  }
> = {
  F: {
    label: 'Perusluokka',
    minPi: 1,
    maxPi: 10,
    colorBg: '#cbd5e1', // Pastel Mist
    colorText: '#0f172a',
    colorBorder: '#94a3b8',
  },
  E: {
    label: 'Katuauto',
    minPi: 1,
    maxPi: 10,
    colorBg: '#a7f3d0', // Pastel Mint
    colorText: '#064e3b',
    colorBorder: '#6ee7b7',
  },
  D: {
    label: 'Virikatu',
    minPi: 1,
    maxPi: 10,
    colorBg: '#bae6fd', // Pastel Sky
    colorText: '#0c4a6e',
    colorBorder: '#7dd3fc',
  },
  C: {
    label: 'Urheiluauto',
    minPi: 1,
    maxPi: 10,
    colorBg: '#fef08a', // Pastel Butter Yellow
    colorText: '#422006',
    colorBorder: '#fde047',
  },
  B: {
    label: 'Street Race',
    minPi: 1,
    maxPi: 10,
    colorBg: '#fed7aa', // Pastel Peach
    colorText: '#431407',
    colorBorder: '#fdba74',
  },
  A: {
    label: 'Superauto',
    minPi: 1,
    maxPi: 10,
    colorBg: '#fbcfe8', // Pastel Rose Pink
    colorText: '#500724',
    colorBorder: '#f9a8d4',
  },
  S: {
    label: 'Hyper & Dragster',
    minPi: 1,
    maxPi: 10,
    colorBg: '#ddd6fe', // Pastel Lilac
    colorText: '#2e1065',
    colorBorder: '#c4b5fd',
  },
};

function lerpClamp(val: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = Math.max(0, Math.min(1, (val - inMin) / Math.max(0.0001, inMax - inMin)));
  return Math.round(outMin + t * (outMax - outMin));
}

/**
 * Computes Varttimaili Car Class (F..S) and 1..10 class tier rating
 * from power-to-weight ratio (hv/tonni), grip, and NOS boost.
 */
export function computeCarRating(params: {
  hp: number;
  weightKg: number;
  grip: number;
  nosHpBonus?: number;
}): CarClassRating {
  const effectiveHp = params.hp + (params.nosHpBonus ?? 0) * 0.42;
  const tons = Math.max(0.45, params.weightKg / 1000);
  const hpPerTon = Math.round(effectiveHp / tons);
  const gripFactor = 0.88 + Math.min(0.36, Math.max(-0.08, (params.grip - 0.8) * 0.34));
  const score = (effectiveHp / tons) * gripFactor;

  let pi: number;
  let carClass: CarClassLetter;

  if (score < 95) {
    carClass = 'F';
    pi = lerpClamp(score, 35, 95, 1, 10);
  } else if (score < 140) {
    carClass = 'E';
    pi = lerpClamp(score, 95, 140, 1, 10);
  } else if (score < 195) {
    carClass = 'D';
    pi = lerpClamp(score, 140, 195, 1, 10);
  } else if (score < 270) {
    carClass = 'C';
    pi = lerpClamp(score, 195, 270, 1, 10);
  } else if (score < 380) {
    carClass = 'B';
    pi = lerpClamp(score, 270, 380, 1, 10);
  } else if (score < 560) {
    carClass = 'A';
    pi = lerpClamp(score, 380, 560, 1, 10);
  } else {
    carClass = 'S';
    pi = lerpClamp(score, 560, 3600, 1, 10);
  }

  const meta = CAR_CLASS_META[carClass];
  return {
    carClass,
    pi,
    hpPerTon,
    label: meta.label,
    colorBg: meta.colorBg,
    colorText: meta.colorText,
    colorBorder: meta.colorBorder,
  };
}

export function getStockModelRating(model: CarModel): CarClassRating {
  return computeCarRating({
    hp: model.baseHp,
    weightKg: model.baseWeightKg,
    grip: model.baseGrip,
  });
}

export interface DivisionEligibility {
  allowed: boolean;
  reason: string | null;
  overHp: boolean;
  overClass: boolean;
}

/**
 * Checks whether a car meets the division's official class & horsepower limits.
 * Higher divisions (1. Div Pro Mod & Top Fuel SM) have no limits (open class).
 */
export function checkDivisionEligibility(
  specs: ComputedCarSpecs,
  division: DivisionDef
): DivisionEligibility {
  const maxHp = division.maxHp ?? null;
  const maxClass = division.maxClass ?? null;

  const overHp = maxHp !== null && specs.hp > maxHp;
  const overClass =
    maxClass !== null &&
    CAR_CLASS_ORDER.indexOf(specs.carClass) > CAR_CLASS_ORDER.indexOf(maxClass);

  if (!overHp && !overClass) {
    return { allowed: true, reason: null, overHp: false, overClass: false };
  }

  const parts: string[] = [];
  if (overClass && maxClass) {
    parts.push(`luokka ${specs.carClass} ${specs.pi}/10 ylittää rajan ${maxClass}`);
  }
  if (overHp && maxHp !== null) {
    parts.push(`teho ${specs.hp} hv ylittää rajan ${maxHp} hv`);
  }

  return {
    allowed: false,
    reason: `Auto ei läpäise ${division.shortName} katsastusta: ${parts.join(' ja ')}.`,
    overHp,
    overClass,
  };
}
