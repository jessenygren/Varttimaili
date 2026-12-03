export type CardSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs' | 'joker';

export interface PokerCard {
  id: string;
  rank: number; // 2..14 (11=J, 12=Q, 13=K, 14=A), 0 = Sokeri-Jokeri!
  suit: CardSuit;
  isJoker: boolean;
}

export const SUIT_SYMBOL: Record<CardSuit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  joker: '🍬',
};

export function getCardRankLabel(card: PokerCard): string {
  if (card.isJoker) return 'SOKERI';
  if (card.rank === 14) return 'A';
  if (card.rank === 13) return 'K';
  if (card.rank === 12) return 'Q';
  if (card.rank === 11) return 'J';
  return String(card.rank);
}

export function isRedSuit(suit: CardSuit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function createShuffledPokerDeck(): PokerCard[] {
  const suits: Array<Exclude<CardSuit, 'joker'>> = ['spades', 'hearts', 'diamonds', 'clubs'];
  const deck: PokerCard[] = [];
  for (const suit of suits) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ id: `${suit}_${rank}`, rank, suit, isJoker: false });
    }
  }
  // 53rd card: Sokeri-Jokeri (Wild)
  deck.push({ id: 'sokeri_joker', rank: 0, suit: 'joker', isJoker: true });

  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export type PokerHandId =
  | 'five_of_a_kind'
  | 'straight_flush'
  | 'four_of_a_kind'
  | 'full_house'
  | 'flush'
  | 'straight'
  | 'three_of_a_kind'
  | 'two_pair'
  | 'none';

export interface PokerPayRow {
  id: Exclude<PokerHandId, 'none'>;
  name: string;
  multiplier: number;
}

// Authentic Finnish JokeriPokeri paytable multipliers (matches classic 50x / 30x / 15x / 8x / 4x / 3x / 2x / 2x!)
export const SOKERI_POKER_PAYTABLE: PokerPayRow[] = [
  { id: 'five_of_a_kind', name: 'Viitoset', multiplier: 50 },
  { id: 'straight_flush', name: 'Värisuora', multiplier: 30 },
  { id: 'four_of_a_kind', name: 'Neloset', multiplier: 15 },
  { id: 'full_house', name: 'Täyskäsi', multiplier: 8 },
  { id: 'flush', name: 'Väri', multiplier: 4 },
  { id: 'straight', name: 'Suora', multiplier: 3 },
  { id: 'three_of_a_kind', name: 'Kolmoset', multiplier: 2 },
  { id: 'two_pair', name: 'Kaksi paria', multiplier: 2 },
];

export interface PokerEvaluation {
  handId: PokerHandId;
  handName: string;
  multiplier: number;
  payoutEur: number;
}

function isStraightWithWilds(ranks: number[], jokers: number): boolean {
  // All non-joker ranks must be distinct
  const unique = new Set(ranks);
  if (unique.size !== ranks.length) return false;

  // Test standard straight windows [2..6] up to [10..14] AND wheel [14,2,3,4,5]
  const windows: number[][] = [[14, 2, 3, 4, 5]];
  for (let start = 2; start <= 10; start++) {
    windows.push([start, start + 1, start + 2, start + 3, start + 4]);
  }
  for (const w of windows) {
    let missing = 0;
    let allInWindow = true;
    for (const r of ranks) {
      if (!w.includes(r)) {
        allInWindow = false;
        break;
      }
    }
    if (!allInWindow) continue;
    for (const target of w) {
      if (!unique.has(target)) missing++;
    }
    if (missing <= jokers) return true;
  }
  return false;
}

export function evaluateSokeriPokerHand(cards: PokerCard[], betEur: number): PokerEvaluation {
  const jokers = cards.filter((c) => c.isJoker).length;
  const normals = cards.filter((c) => !c.isJoker);
  const ranks = normals.map((c) => c.rank);

  const countsMap = new Map<number, number>();
  for (const r of ranks) {
    countsMap.set(r, (countsMap.get(r) ?? 0) + 1);
  }
  const counts = [...countsMap.values()].sort((a, b) => b - a);
  const maxCount = (counts[0] ?? 0) + jokers;
  const secondCount = counts[1] ?? 0;

  const uniqueSuits = new Set(normals.map((c) => c.suit));
  const isFlush = uniqueSuits.size <= 1;
  const isStraight = isStraightWithWilds(ranks, jokers);

  let handId: PokerHandId = 'none';

  if (maxCount >= 5) {
    handId = 'five_of_a_kind';
  } else if (isFlush && isStraight) {
    handId = 'straight_flush';
  } else if (maxCount === 4) {
    handId = 'four_of_a_kind';
  } else if (maxCount === 3 && secondCount === 2) {
    handId = 'full_house';
  } else if (isFlush) {
    handId = 'flush';
  } else if (isStraight) {
    handId = 'straight';
  } else if (maxCount === 3) {
    handId = 'three_of_a_kind';
  } else if ((counts[0] ?? 0) === 2 && (counts[1] ?? 0) === 2) {
    handId = 'two_pair';
  }

  if (handId === 'none') {
    return { handId: 'none', handName: 'Ei voittoa', multiplier: 0, payoutEur: 0 };
  }

  const row = SOKERI_POKER_PAYTABLE.find((r) => r.id === handId)!;
  return {
    handId,
    handName: row.name,
    multiplier: row.multiplier,
    payoutEur: row.multiplier * betEur,
  };
}

/**
 * Classic Finnish Video Poker Doubling ("Iso / Pieni"):
 *   - Sokeri-Jokeri = always wins!
 *   - 2..6 = Pieni (low)
 *   - 8..A = Iso (high)
 *   - 7 = loses (classic house card)
 */
export function evaluateDoubleCard(
  card: PokerCard,
  choice: 'low' | 'high'
): 'win' | 'lose' {
  if (card.isJoker) return 'win';
  if (card.rank === 7) return 'lose';
  if (choice === 'low') return card.rank >= 2 && card.rank <= 6 ? 'win' : 'lose';
  return card.rank >= 8 && card.rank <= 14 ? 'win' : 'lose';
}
