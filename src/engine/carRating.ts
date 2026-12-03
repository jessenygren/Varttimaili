import { CarModel, ComputedCarSpecs, DivisionDef } from '../types';

export type CarClassLetter = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'X';

export interface CarClassRating {
  carClass: CarClassLetter;
  pi: number; // Forza-style Performance Index (100 - 999)
  hpPerTon: number;
  label: string;
  colorBg: string;
  colorText: string;
  colorBorder: string;
}

export const CAR_CLASS_ORDER: CarClassLetter[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'X'];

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
    minPi: 100,
    maxPi: 299,
    colorBg: '#64748b',
    colorText: '#ffffff',
    colorBorder: '#94a3b8',
  },
  E: {
    label: 'Katuauto',
    minPi: 300,
    maxPi: 399,
    colorBg: '#0ea5e9',
    colorText: '#ffffff',
    colorBorder: '#38bdf8',
  },
  D: {
    label: 'Virikatu',
    minPi: 400,
    maxPi: 499,
    colorBg: '#10b981',
    colorText: '#022c22',
    colorBorder: '#34d399',
  },
  C: {
    label: 'Urheiluauto',
    minPi: 500,
    maxPi: 599,
    colorBg: '#eab308',
    colorText: '#0f172a',
    colorBorder: '#fde047',
  },
  B: {
    label: 'Street Race',
    minPi: 600,
    maxPi: 699,
    colorBg: '#f97316',
    colorText: '#ffffff',
    colorBorder: '#fb923c',
  },
  A: {
    label: 'Superauto',
    minPi: 700,
    maxPi: 799,
    colorBg: '#ef4444',
    colorText: '#ffffff',
    colorBorder: '#f87171',
  },
  S: {
    label: 'Hyper / Pro Mod',
    minPi: 800,
    maxPi: 949,
    colorBg: '#9333ea',
    colorText: '#ffffff',
    colorBorder: '#c084fc',
  },
  X: {
    label: 'Top Fuel / X',
    minPi: 950,
    maxPi: 999,
    colorBg: '#db2777',
    colorText: '#ffffff',
    colorBorder: '#f472b6',
  },
};

function lerpClamp(val: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = Math.max(0, Math.min(1, (val - inMin) / Math.max(0.0001, inMax - inMin)));
  return Math.round(outMin + t * (outMax - outMin));
}

/**
 * Computes Forza-style Performance Index (100..999) and Class Letter (F..X)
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
    pi = lerpClamp(score, 35, 95, 110, 299);
  } else if (score < 140) {
    carClass = 'E';
    pi = lerpClamp(score, 95, 140, 300, 399);
  } else if (score < 195) {
    carClass = 'D';
    pi = lerpClamp(score, 140, 195, 400, 499);
  } else if (score < 270) {
    carClass = 'C';
    pi = lerpClamp(score, 195, 270, 500, 599);
  } else if (score < 380) {
    carClass = 'B';
    pi = lerpClamp(score, 270, 380, 600, 699);
  } else if (score < 550) {
    carClass = 'A';
    pi = lerpClamp(score, 380, 550, 700, 799);
  } else if (score < 1300) {
    carClass = 'S';
    pi = lerpClamp(score, 550, 1300, 800, 949);
  } else {
    carClass = 'X';
    pi = lerpClamp(score, 1300, 4500, 950, 999);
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
    parts.push(`luokka ${specs.carClass} (PI ${specs.pi}) ylittää rajan ${maxClass}`);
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
