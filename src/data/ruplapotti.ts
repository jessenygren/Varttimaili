export type RuplaSymbolId =
  | 'star'
  | 'melon'
  | 'grape'
  | 'pear'
  | 'orange'
  | 'lemon'
  | 'cherry';

export interface RuplaSymbolInfo {
  id: RuplaSymbolId;
  emoji: string;
  name: string;
  color: string;
}

export const RUPLA_SYMBOLS: Record<RuplaSymbolId, RuplaSymbolInfo> = {
  star: { id: 'star', emoji: '⭐', name: 'Tähti', color: '#facc15' },
  melon: { id: 'melon', emoji: '🍉', name: 'Meloni', color: '#22c55e' },
  grape: { id: 'grape', emoji: '🍇', name: 'Rypäle', color: '#a855f7' },
  pear: { id: 'pear', emoji: '🍐', name: 'Päärynä', color: '#84cc16' },
  orange: { id: 'orange', emoji: '🍊', name: 'Appelsiini', color: '#f97316' },
  lemon: { id: 'lemon', emoji: '🍋', name: 'Sitruuna', color: '#fde047' },
  cherry: { id: 'cherry', emoji: '🍒', name: 'Kirsikka', color: '#ef4444' },
};

export const RUPLA_LINE_COST = 2; // default 2 € per active line (5 lines = 10 €)
export const RUPLA_LINE_STAKES = [2, 10, 20] as const; // up to 20 € / line -> 500x = 10 000 € PÄÄVOITTO!
export const RUPLA_MAX_WIN_EUR = 10000;
export const RUPLA_MAX_LINES = 5;
export const RUPLA_THEORETICAL_RTP = 96.0;

/**
 * 25-stop reel strip (25^3 = 15,625 equally likely outcomes per payline).
 * Counts: star=2, melon=4, grape=2, pear=4, orange=3, lemon=5, cherry=5.
 * Multipliers per 2 € line:
 *   3x star   = 500x (1 000 €!) -> 8 * 500 = 4,000
 *   3x melon  =  40x (   80 €)  -> 64 * 40 = 2,560
 *   3x grape  =  25x (   50 €)  -> 8 * 25  = 200
 *   3x pear   =  15x (   30 €)  -> 64 * 15 = 960
 *   3x orange =  10x (   20 €)  -> 27 * 10 = 270
 *   3x lemon  =   6x (   12 €)  -> 125 * 6 = 750
 *   3x cherry =   4x (    8 €)  -> 125 * 4 = 500
 *   2x star   =  10x (   20 €)  -> 276 * 10 = 2,760
 *   2x cherry =   2x (    4 €)  -> 1,500 * 2 = 3,000
 * Total sum = 15,000 / 15,625 = EXACTLY 96.000000% RTP on every active line!
 */
export const RUPLA_REEL_STRIP: RuplaSymbolId[] = [
  'cherry',
  'lemon',
  'melon',
  'pear',
  'star',
  'orange',
  'cherry',
  'lemon',
  'grape',
  'melon',
  'pear',
  'lemon',
  'cherry',
  'orange',
  'melon',
  'pear',
  'star',
  'lemon',
  'cherry',
  'grape',
  'melon',
  'pear',
  'orange',
  'lemon',
  'cherry',
];

export interface PaylineDef {
  id: number; // 1..5
  name: string;
  color: string;
  /** Row index (0=top, 1=mid, 2=bot) for each of the 3 reels [col0, col1, col2] */
  rows: [number, number, number];
}

export const RUPLA_PAYLINES: PaylineDef[] = [
  { id: 1, name: 'Voittolinja 1', color: '#facc15', rows: [1, 1, 1] }, // center horizontal
  { id: 2, name: 'Voittolinja 2', color: '#38bdf8', rows: [0, 0, 0] }, // top horizontal
  { id: 3, name: 'Voittolinja 3', color: '#4ade80', rows: [2, 2, 2] }, // bottom horizontal
  { id: 4, name: 'Voittolinja 4', color: '#fb923c', rows: [0, 1, 2] }, // diagonal \
  { id: 5, name: 'Voittolinja 5', color: '#f472b6', rows: [2, 1, 0] }, // diagonal /
];

export interface RuplaLineWin {
  lineId: number;
  comboKey: string;
  label: string;
  payoutEur: number;
  isJackpot: boolean;
}

export interface RuplaSpinResult {
  /** 3 columns, each column has [top, middle, bottom] symbols */
  grid: [
    [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId],
    [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId],
    [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId],
  ];
  lineWins: RuplaLineWin[];
  totalWinEur: number;
  hasJackpot: boolean;
}

function evalThree(
  a: RuplaSymbolId,
  b: RuplaSymbolId,
  c: RuplaSymbolId
): { comboKey: string; label: string; mult: number; isJackpot: boolean } | null {
  if (a === b && b === c) {
    const map: Record<RuplaSymbolId, { label: string; mult: number }> = {
      star: { label: '3× TÄHTI PÄÄVOITTO!', mult: 500 },
      melon: { label: '3× MELONI', mult: 40 },
      grape: { label: '3× RYPÄLE', mult: 25 },
      pear: { label: '3× PÄÄRYNÄ', mult: 15 },
      orange: { label: '3× APPELSIINI', mult: 10 },
      lemon: { label: '3× SITRUUNA', mult: 6 },
      cherry: { label: '3× KIRSIKKA', mult: 4 },
    };
    return {
      comboKey: `3_${a}`,
      label: map[a].label,
      mult: map[a].mult,
      isJackpot: a === 'star',
    };
  }
  const stars = (a === 'star' ? 1 : 0) + (b === 'star' ? 1 : 0) + (c === 'star' ? 1 : 0);
  if (stars === 2) {
    return { comboKey: '2_star', label: '2× TÄHTI', mult: 10, isJackpot: false };
  }
  const cherries = (a === 'cherry' ? 1 : 0) + (b === 'cherry' ? 1 : 0) + (c === 'cherry' ? 1 : 0);
  if (cherries === 2) {
    return { comboKey: '2_cherry', label: '2× KIRSIKKA', mult: 2, isJackpot: false };
  }
  return null;
}

export function spinRuplapotti(
  activeLines: number,
  lineCost: number = RUPLA_LINE_COST
): RuplaSpinResult {
  const n = RUPLA_REEL_STRIP.length;
  const pickCol = (): [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId] => {
    const mid = Math.floor(Math.random() * n);
    const top = (mid - 1 + n) % n;
    const bot = (mid + 1) % n;
    return [RUPLA_REEL_STRIP[top], RUPLA_REEL_STRIP[mid], RUPLA_REEL_STRIP[bot]];
  };

  const grid: RuplaSpinResult['grid'] = [pickCol(), pickCol(), pickCol()];
  const lineWins: RuplaLineWin[] = [];
  let totalWinEur = 0;
  let hasJackpot = false;

  for (let i = 0; i < Math.min(RUPLA_MAX_LINES, Math.max(1, activeLines)); i++) {
    const line = RUPLA_PAYLINES[i];
    const s0 = grid[0][line.rows[0]];
    const s1 = grid[1][line.rows[1]];
    const s2 = grid[2][line.rows[2]];
    const hit = evalThree(s0, s1, s2);
    if (hit) {
      const payoutEur = hit.mult * lineCost;
      totalWinEur += payoutEur;
      if (hit.isJackpot) hasJackpot = true;
      lineWins.push({
        lineId: line.id,
        comboKey: hit.comboKey,
        label: hit.label,
        payoutEur,
        isJackpot: hit.isJackpot,
      });
    }
  }

  return {
    grid,
    lineWins,
    totalWinEur: Math.min(RUPLA_MAX_WIN_EUR, totalWinEur),
    hasJackpot,
  };
}

export interface RuplaPaytableEntry {
  comboKey: string;
  icons: string;
  eur: number;
  highlight?: boolean;
}

export const RUPLA_PAYTABLE: RuplaPaytableEntry[] = [
  { comboKey: '3_star', icons: '⭐ ⭐ ⭐', eur: 1000, highlight: true },
  { comboKey: '3_melon', icons: '🍉 🍉 🍉', eur: 80 },
  { comboKey: '3_grape', icons: '🍇 🍇 🍇', eur: 50 },
  { comboKey: '3_pear', icons: '🍐 🍐 🍐', eur: 30 },
  { comboKey: '3_orange', icons: '🍊 🍊 🍊', eur: 20 },
  { comboKey: '2_star', icons: '⭐ ⭐ —', eur: 20 },
  { comboKey: '3_lemon', icons: '🍋 🍋 🍋', eur: 12 },
  { comboKey: '3_cherry', icons: '🍒 🍒 🍒', eur: 8 },
  { comboKey: '2_cherry', icons: '🍒 🍒 —', eur: 4 },
];
