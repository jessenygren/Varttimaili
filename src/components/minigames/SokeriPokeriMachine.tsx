import { useEffect, useRef, useState } from 'react';
import {
  PokerCard,
  PokerEvaluation,
  SOKERI_POKER_PAYTABLE,
  SUIT_SYMBOL,
  createShuffledPokerDeck,
  evaluateDoubleCard,
  evaluateSokeriPokerHand,
  getCardRankLabel,
  isRedSuit,
} from '../../data/sokeripokeri';
import { audioEngine } from '../../engine/audioEngine';
import { triggerUiFx } from '../../engine/uiFx';
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';

const POKER_HAND_EN: Record<string, string> = {
  five_of_a_kind: 'Five of a Kind',
  straight_flush: 'Straight Flush',
  four_of_a_kind: 'Four of a Kind',
  full_house: 'Full House',
  flush: 'Flush',
  straight: 'Straight',
  three_of_a_kind: 'Three of a Kind',
  two_pair: 'Two Pair',
};

type PokerPhase = 'idle' | 'hold' | 'result' | 'double';

const POKER_BETS = [1, 2, 5, 10, 50, 200];
const POKER_MAX_WIN_EUR = 10000;

/** Authentic playing-card pip coordinates [xPct, yPct, flipped] for ranks 2..10 */
const NUMBER_PIP_LAYOUTS: Record<number, Array<[number, number, boolean?]>> = {
  2: [
    [50, 18],
    [50, 82, true],
  ],
  3: [
    [50, 16],
    [50, 50],
    [50, 84, true],
  ],
  4: [
    [28, 18],
    [72, 18],
    [28, 82, true],
    [72, 82, true],
  ],
  5: [
    [28, 18],
    [72, 18],
    [50, 50],
    [28, 82, true],
    [72, 82, true],
  ],
  6: [
    [28, 16],
    [72, 16],
    [28, 50],
    [72, 50],
    [28, 84, true],
    [72, 84, true],
  ],
  7: [
    [28, 16],
    [72, 16],
    [50, 33],
    [28, 50],
    [72, 50],
    [28, 84, true],
    [72, 84, true],
  ],
  8: [
    [28, 16],
    [72, 16],
    [50, 33],
    [28, 50],
    [72, 50],
    [50, 67, true],
    [28, 84, true],
    [72, 84, true],
  ],
  9: [
    [28, 14],
    [72, 14],
    [28, 38],
    [72, 38],
    [50, 50],
    [28, 62, true],
    [72, 62, true],
    [28, 86, true],
    [72, 86, true],
  ],
  10: [
    [28, 14],
    [72, 14],
    [50, 26],
    [28, 38],
    [72, 38],
    [28, 62, true],
    [72, 62, true],
    [50, 74, true],
    [28, 86, true],
    [72, 86, true],
  ],
};

/** Shared playing card interior renderer with real pip layouts (2..10), oversized Ace, K/Q/J cars, and Dragster Joker */
function PokerCardContent({ card, compact = false }: { card: PokerCard; compact?: boolean }) {
  const { tx } = useI18n();
  const red = !card.isJoker && isRedSuit(card.suit);
  const colorClass = card.isJoker ? 'text-fuchsia-600' : red ? 'text-red-600' : 'text-slate-900';
  const rankLabel = getCardRankLabel(card);
  const suitChar = SUIT_SYMBOL[card.suit];
  const isAce = !card.isJoker && card.rank === 14;
  const isCourt = !card.isJoker && card.rank >= 11 && card.rank <= 13;
  const pipPositions = !card.isJoker ? NUMBER_PIP_LAYOUTS[card.rank] : undefined;

  return (
    <>
      {/* Top-Left Corner Rank + Suit */}
      <div
        className={`z-10 flex items-center gap-0.5 self-start rounded bg-white/85 px-0.5 font-mono font-black leading-none ${
          compact ? 'text-[11px]' : 'text-[11px] sm:text-sm'
        } ${colorClass}`}
      >
        <span>{card.isJoker ? '★' : rankLabel}</span>
        {!card.isJoker && <span className="text-[9px] sm:text-xs">{suitChar}</span>}
      </div>

      {/* Center Artwork: Court Illustration (K/Q/J), Dragster Joker, Oversized Ace Suit, or Authentic Number Pips (2..10) */}
      {isCourt ? (
        <div
          className={`my-0.5 w-full flex-1 overflow-hidden rounded-md border ${
            red ? 'border-red-300' : 'border-slate-300'
          }`}
        >
          {card.rank === 13 ? (
            <img
              src="/cards/card_king.jpg"
              alt={tx('Kuningas — Avojenkki', 'King — Classic Convertible')}
              className="h-full w-full object-cover object-center"
            />
          ) : card.rank === 12 ? (
            <img
              src="/cards/card_queen.jpg"
              alt={tx('Kuningatar — Avobemari', 'Queen — Bemari Convertible')}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <img
              src="/cards/card_jack.jpg"
              alt={tx('Jätkä — Matsa Mäksä5', 'Jack — Matsa Mäksä5')}
              className="h-full w-full object-cover object-center"
            />
          )}
        </div>
      ) : card.isJoker ? (
        <div className="my-0.5 w-full flex-1 overflow-hidden rounded-md border border-fuchsia-400">
          <img
            src="/cards/card_joker.jpg"
            alt={tx('Jokeri — Top Fuel Dragster', 'Joker — Top Fuel Dragster')}
            className="h-full w-full object-cover object-center"
          />
        </div>
      ) : isAce ? (
        <div className="relative flex flex-1 items-center justify-center">
          <span
            className={`leading-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)] ${
              compact ? 'text-5xl' : 'text-5xl sm:text-6xl'
            } ${colorClass}`}
          >
            {suitChar}
          </span>
        </div>
      ) : pipPositions ? (
        <div className={`relative my-0.5 w-full flex-1 ${colorClass}`}>
          {pipPositions.map(([xPct, yPct, flipped], i) => (
            <span
              key={i}
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
                transform: `translate(-50%, -50%)${flipped ? ' rotate(180deg)' : ''}`,
              }}
              className={`absolute leading-none select-none ${
                card.rank >= 8
                  ? compact
                    ? 'text-[11px]'
                    : 'text-[11px] sm:text-sm'
                  : compact
                    ? 'text-xs'
                    : 'text-xs sm:text-base'
              }`}
            >
              {suitChar}
            </span>
          ))}
        </div>
      ) : null}

      {/* Bottom-Right Corner Rank + Suit */}
      <div
        className={`z-10 flex items-center gap-0.5 self-end rounded bg-white/85 px-0.5 font-mono font-black leading-none ${
          compact ? 'text-[11px]' : 'text-[11px] sm:text-sm'
        } ${colorClass}`}
      >
        <span>{card.isJoker ? tx('JOKERI', 'JOKER') : rankLabel}</span>
        {!card.isJoker && <span className="text-[9px] sm:text-xs">{suitChar}</span>}
      </div>
    </>
  );
}

export function SokeriPokeriMachine() {
  const { tx, lang } = useI18n();
  const money = useGameStore((s) => s.money);

  const [betIndex, setBetIndex] = useState<number>(1); // default 2 €
  const [phase, setPhase] = useState<PokerPhase>('idle');
  const [deck, setDeck] = useState<PokerCard[]>([]);
  const [hand, setHand] = useState<PokerCard[]>([]);
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [evaluation, setEvaluation] = useState<PokerEvaluation | null>(null);
  const [bankedWin, setBankedWin] = useState<number>(0);
  const [doubleCard, setDoubleCard] = useState<PokerCard | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [promptText, setPromptText] = useState<string | null>(null);

  const displayPrompt =
    promptText ??
    tx(
      'Valitse panos (1–200 €, päävoitto jopa 10 000 €) ja paina vihreää JAKO-painiketta!',
      'Select your bet (1–200 €, jackpot up to 10,000 €) and press the green DEAL button!'
    );

  const pendingBankRef = useRef<number>(0);
  const bet = POKER_BETS[betIndex];

  // Safely credit any uncollected winnings on unmount
  useEffect(() => {
    return () => {
      if (pendingBankRef.current > 0) {
        const owed = pendingBankRef.current;
        pendingBankRef.current = 0;
        useGameStore.setState((st) => ({ money: st.money + owed }));
      }
    };
  }, []);

  const collectWin = (silent = false) => {
    if (bankedWin <= 0) return;
    const payout = bankedWin;
    pendingBankRef.current = 0;
    setBankedWin(0);
    setDoubleCard(null);
    setPhase('idle');
    useGameStore.setState((st) => ({ money: st.money + payout }));
    if (!silent) {
      audioEngine.playCashRegisterSfx();
      setPromptText(
        tx(
          `💰 Voitonmaksu: +${payout.toLocaleString('fi-FI')} € maksettu!`,
          `💰 Payout: +${payout.toLocaleString('en-US')} € collected!`
        )
      );
    }
  };

  const handleDealOrDraw = () => {
    audioEngine.unlock();

    if (phase === 'idle' || phase === 'result') {
      if (bankedWin > 0) {
        collectWin(true);
      }
      const currentMoney = useGameStore.getState().money;
      if (currentMoney < bet) {
        setPromptText(
          tx(
            `Ei tarpeeksi rahaa ${bet} € panokseen! Pienennä panosta.`,
            `Not enough cash for a ${bet} € bet! Lower your bet.`
          )
        );
        return;
      }

      audioEngine.playPageFlipSfx();
      useGameStore.setState((st) => ({ money: st.money - bet }));

      const freshDeck = createShuffledPokerDeck();
      const dealt = freshDeck.slice(0, 5);
      const remaining = freshDeck.slice(5);

      setDeck(remaining);
      setHand(dealt);
      setHeld([false, false, false, false, false]);
      setEvaluation(null);
      setDoubleCard(null);
      setPhase('hold');
      setPromptText(
        tx(
          'Valitse haluamasi kortit koskettamalla niitä tai LUKITSE-napeilla ja paina JAKO',
          'Tap the cards or HOLD buttons you want to keep, then press DRAW'
        )
      );
      return;
    }

    if (phase === 'hold') {
      audioEngine.playPageFlipSfx();
      let drawCursor = 0;
      const finalHand = hand.map((card, i) => {
        if (held[i]) return card;
        return deck[drawCursor++];
      });
      const restDeck = deck.slice(drawCursor);
      const res = evaluateSokeriPokerHand(finalHand, bet);

      setHand(finalHand);
      setDeck(restDeck);
      setEvaluation(res);
      setPhase('result');

      if (res.payoutEur > 0) {
        setBankedWin(res.payoutEur);
        pendingBankRef.current = res.payoutEur;
        useGameStore.getState().unlockAchievements(['sokeripokeri_win']);
        const localizedHandName =
          lang === 'en' ? (POKER_HAND_EN[res.handId] ?? res.handName) : res.handName;
        if (res.multiplier >= 15) {
          triggerUiFx({
            kind: 'cash',
            title: `🃏 ${localizedHandName.toUpperCase()} +${res.payoutEur} €!`,
            subtitle: tx('SokeriPokeri Iso Voitto!', 'SokeriPokeri Big Win!'),
          });
        } else {
          audioEngine.playCashRegisterSfx();
        }
        setPromptText(
          tx(
            `🎉 ${localizedHandName.toUpperCase()} — VOITIT ${res.payoutEur} €! Paina VOITONMAKSU tai TUPLAUS!`,
            `🎉 ${localizedHandName.toUpperCase()} — YOU WON ${res.payoutEur} €! Press COLLECT or DOUBLE!`
          )
        );
      } else {
        pendingBankRef.current = 0;
        setPromptText(
          tx('Ei voittoa — paina JAKO uuteen jakoon!', 'No win — press DEAL for a new hand!')
        );
      }
    }
  };

  const toggleHold = (idx: number) => {
    if (phase !== 'hold') return;
    audioEngine.playShiftClunk(false);
    setHeld((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const handleStartDouble = () => {
    if (bankedWin <= 0 || phase !== 'result') return;
    audioEngine.playShiftClunk(false);
    setDoubleCard(null);
    setPhase('double');
    setPromptText(
      tx(
        `TUPLAUS (${bankedWin} € → ${bankedWin * 2} €): Valitse PIENI (2–6) tai ISO (8–A)! Seiska häviää, Jokeri voittaa!`,
        `DOUBLE (${bankedWin} € → ${bankedWin * 2} €): Pick LOW (2–6) or HIGH (8–A)! Seven loses, Joker wins!`
      )
    );
  };

  const handleDoubleGuess = (choice: 'low' | 'high') => {
    if (phase !== 'double' || bankedWin <= 0) return;
    audioEngine.playPageFlipSfx();
    const freshDeck = createShuffledPokerDeck();
    const picked = freshDeck[0];
    setDoubleCard(picked);

    const outcome = evaluateDoubleCard(picked, choice);
    if (outcome === 'win') {
      const doubled = Math.min(POKER_MAX_WIN_EUR, bankedWin * 2);
      setBankedWin(doubled);
      pendingBankRef.current = doubled;
      useGameStore.getState().unlockAchievements(['sokeripokeri_double']);
      audioEngine.playCashRegisterSfx();
      if (doubled >= POKER_MAX_WIN_EUR) {
        setPhase('result');
        setPromptText(
          tx(
            `🌟 MAKSIMITUPLAUS 10 000 €! Paina VOITONMAKSU!`,
            `🌟 MAX DOUBLE 10,000 €! Press COLLECT!`
          )
        );
      } else {
        setPromptText(
          tx(
            `🔥 OIKEIN! Voitto tuplattu ${doubled.toLocaleString('fi-FI')} €! Arvaa uudelleen (PIENI / ISO) tai ota VOITONMAKSU.`,
            `🔥 CORRECT! Doubled to ${doubled.toLocaleString('en-US')} €! Guess again (LOW / HIGH) or press COLLECT.`
          )
        );
      }
    } else {
      setBankedWin(0);
      pendingBankRef.current = 0;
      setPhase('result');
      setPromptText(
        picked.rank === 7
          ? tx(
              '7 — Seiska vei tuplauksen! Paina JAKO uuteen peliin.',
              '7 — Seven busts the double! Press DEAL for a new game.'
            )
          : tx(
              'Väärä arvaus! Tuplaus hävitty — paina JAKO uuteen peliin.',
              'Wrong guess! Double lost — press DEAL for a new game.'
            )
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl select-none">
      {/* Outer Dark Arcade Bezel */}
      <div className="rounded-3xl border-4 border-slate-950 bg-slate-950 p-2 shadow-[0_14px_40px_rgba(0,0,0,0.8)] sm:p-3">
        {/* Classic Turquoise / Teal CRT Screen */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-cyan-300/40 bg-[radial-gradient(circle_at_35%_30%,#14b8a6_0%,#0891b2_45%,#0c4a6e_100%)] p-3 text-white shadow-inner sm:p-4">
          {/* Top Header: Parody SOKERIPOKERI Logo + Decorative Pot Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-200/30 pb-2">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-yellow-300 bg-gradient-to-br from-fuchsia-500 to-purple-800 text-xl shadow-md">
                🍬
              </div>
              <div>
                <div className="font-comic text-2xl leading-none tracking-wider text-yellow-300 drop-shadow-[2px_2px_0_#0f172a] sm:text-3xl">
                  SOKERIPOKERI
                </div>
                <div className="text-[10px] font-bold tracking-wider text-cyan-100/90">
                  {tx('53 korttia • Villinä Sokeri-Jokeri!', '53 cards • Wild Sugar Joker!')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-black">
              <span className="rounded border border-cyan-300/50 bg-slate-950/75 px-2 py-0.5 text-sky-300">
                {tx('Viitoset:', 'Five of a Kind:')} <strong className="text-yellow-300">{bet * 50} €</strong>
              </span>
              <span className="rounded border border-amber-300/50 bg-slate-950/75 px-2 py-0.5 text-amber-300">
                {tx('Saldo:', 'Balance:')} {money.toLocaleString('fi-FI')} €
              </span>
            </div>
          </div>

          {/* Middle Section: Left Stacked Card Deck + Right Classic Paytable */}
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* Left: Stacked Parody Card Deck (or Double Card reveal!) */}
            <div className="flex flex-col items-center justify-center sm:col-span-5">
              {phase === 'double' && doubleCard ? (
                <div className="flex flex-col items-center">
                  <div className="mb-1 text-[10px] font-black uppercase tracking-wider text-yellow-200">
                    {tx('Tuplauskortti', 'Double Card')}
                  </div>
                  <div className="flex h-40 w-28 flex-col items-center justify-between rounded-xl border-2 border-slate-900 bg-white p-1.5 shadow-2xl">
                    <PokerCardContent card={doubleCard} compact />
                  </div>
                </div>
              ) : (
                <div className="relative">
                  {/* Stacked deck illusion */}
                  <div className="absolute left-1.5 top-1.5 h-32 w-24 rounded-xl border-2 border-slate-900 bg-slate-200" />
                  <div className="absolute left-0.5 top-0.5 h-32 w-24 rounded-xl border-2 border-slate-900 bg-slate-100" />
                  <div className="relative flex h-32 w-24 flex-col items-center justify-center rounded-xl border-2 border-slate-900 bg-gradient-to-br from-sky-500 via-cyan-700 to-blue-900 p-2 shadow-xl">
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border-2 border-cyan-200/70 bg-cyan-950/30">
                      <span className="text-2xl">🍬</span>
                      <span className="mt-1 font-comic text-xs tracking-widest text-yellow-200">
                        SOKERI
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Classic Finnish Video Poker Paytable */}
            <div className="rounded-xl border border-cyan-200/30 bg-slate-950/35 px-3 py-2 sm:col-span-7">
              <div className="space-y-0.5 text-xs sm:text-sm">
                {SOKERI_POKER_PAYTABLE.map((row) => {
                  const isHit = evaluation?.handId === row.id && phase !== 'hold';
                  return (
                    <div
                      key={row.id}
                      className={`flex items-center justify-between rounded px-2 py-0.5 font-bold transition ${
                        isHit
                          ? 'animate-pulse bg-yellow-400 text-slate-950 shadow-[0_0_12px_#fde047]'
                          : 'text-white'
                      }`}
                    >
                      <span>{lang === 'en' ? (POKER_HAND_EN[row.id] ?? row.name) : row.name}</span>
                      <span
                        className={`font-mono font-black ${
                          isHit ? 'text-slate-950' : 'text-yellow-300'
                        }`}
                      >
                        {(row.multiplier * bet).toFixed(2).replace('.', lang === 'en' ? '.' : ',')} €
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5 Playing Cards Row */}
          <div className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {[0, 1, 2, 3, 4].map((idx) => {
              const card = hand[idx];
              const isHeld = held[idx];

              return (
                <div key={idx} className="flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    disabled={phase !== 'hold'}
                    onClick={() => toggleHold(idx)}
                    className={`relative flex h-32 w-full flex-col items-center justify-between rounded-xl border-2 p-1.5 transition sm:h-40 sm:p-2 ${
                      !card
                        ? 'border-cyan-200/40 bg-cyan-950/50 text-cyan-200/50'
                        : isHeld
                          ? '-translate-y-1.5 border-yellow-300 bg-white shadow-[0_0_18px_rgba(250,204,21,0.7)]'
                          : 'border-slate-900 bg-white shadow-lg hover:-translate-y-0.5'
                    }`}
                  >
                    {card ? (
                      <>
                        {isHeld && (
                          <span className="absolute -top-2.5 left-1/2 z-20 -translate-x-1/2 rounded bg-yellow-400 px-1.5 py-0.5 font-mono text-[9px] font-black uppercase text-slate-950 shadow">
                            {tx('LUKITTU', 'HELD')}
                          </span>
                        )}
                        <PokerCardContent card={card} />
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl opacity-50">
                        🍬
                      </div>
                    )}
                  </button>

                  {/* Physical Tactile Hold Button beneath each card */}
                  <button
                    type="button"
                    disabled={phase !== 'hold'}
                    onClick={() => toggleHold(idx)}
                    className={`w-full rounded-md border-b-4 px-1 py-1 font-mono text-[10px] font-black uppercase transition active:translate-y-0.5 active:border-b-2 disabled:opacity-35 ${
                      isHeld
                        ? 'border-amber-800 bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950'
                        : 'border-slate-900 bg-gradient-to-b from-slate-200 to-slate-400 text-slate-900'
                    }`}
                  >
                    {isHeld ? tx('LUKITTU', 'HELD') : tx(`LUKITSE ${idx + 1}`, `HOLD ${idx + 1}`)}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Center Instruction Prompt (matches classic italic Finnish prompt line) */}
          <div className="mt-3 text-center text-xs font-bold italic text-cyan-50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)] sm:text-sm">
            {displayPrompt}
          </div>

          {/* Optional Help Drawer */}
          {showHelp && (
            <div className="mt-2 rounded-xl border border-yellow-300/60 bg-slate-950/90 p-3 text-xs text-slate-200">
              {lang === 'en' ? (
                <>
                  <strong className="text-yellow-300">SokeriPokeri Rules:</strong> A 53-card deck
                  including one <strong>🍬 Sugar Joker</strong> that substitutes for any card! Pick
                  your bet (1–200 €), press <strong>DEAL</strong>, hold the cards you want to keep,
                  and press <strong>DRAW</strong>. After a win, press <strong>COLLECT</strong> or
                  try <strong>DOUBLE</strong> (Low 2–6 / High 8–A; 7 loses, Joker wins!).
                </>
              ) : (
                <>
                  <strong className="text-yellow-300">SokeriPokerin ohjeet:</strong> 53 kortin pakka
                  sisältää yhden <strong>🍬 Sokeri-Jokerin</strong>, joka korvaa minkä tahansa
                  kortin! Valitse panos (1–200 €), paina <strong>JAKO</strong>, lukitse haluamasi
                  kortit ja paina <strong>JAKO</strong> uudelleen. Voiton jälkeen voit ottaa{' '}
                  <strong>VOITONMAKSUN</strong> tai kokeilla <strong>TUPLAUSTA</strong> (Pieni 2–6 /
                  Iso 8–A; 7 häviää, Jokeri voittaa!).
                </>
              )}
            </div>
          )}

          {/* Curved Metallic Control Console with Glossy 3D Oval Arcade Buttons */}
          <div className="mt-3 rounded-t-3xl rounded-b-xl border-t-2 border-slate-200/70 bg-gradient-to-b from-slate-300 via-slate-400 to-slate-600 p-3 shadow-inner">
            {/* Win / Double Action Row (when player has bankedWin) */}
            {bankedWin > 0 && (
              <div className="mb-2.5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => collectWin(false)}
                  className="rounded-full border-b-4 border-red-950 bg-gradient-to-b from-red-500 to-red-700 px-5 py-2 text-xs font-black uppercase text-white shadow-lg transition hover:brightness-110 active:translate-y-0.5"
                >
                  💰 {tx('VOITONMAKSU', 'COLLECT')} ({bankedWin} €)
                </button>

                {phase === 'result' && bankedWin < POKER_MAX_WIN_EUR && (
                  <button
                    type="button"
                    onClick={handleStartDouble}
                    className="animate-pulse rounded-full border-b-4 border-amber-900 bg-gradient-to-b from-yellow-300 to-amber-500 px-5 py-2 text-xs font-black uppercase text-slate-950 shadow-lg transition hover:brightness-110 active:translate-y-0.5"
                  >
                    🎲 {tx('TUPLAUS', 'DOUBLE')} ({bankedWin} € → {Math.min(POKER_MAX_WIN_EUR, bankedWin * 2)} €)
                  </button>
                )}

                {phase === 'double' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleDoubleGuess('low')}
                      className="animate-pulse rounded-full border-b-4 border-sky-950 bg-gradient-to-b from-sky-400 to-blue-600 px-5 py-2 text-xs font-black uppercase text-white shadow-lg transition hover:brightness-110 active:translate-y-0.5"
                    >
                      ⬇️ {tx('PIENI (2–6)', 'LOW (2–6)')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDoubleGuess('high')}
                      className="animate-pulse rounded-full border-b-4 border-orange-950 bg-gradient-to-b from-orange-400 to-orange-600 px-5 py-2 text-xs font-black uppercase text-white shadow-lg transition hover:brightness-110 active:translate-y-0.5"
                    >
                      ⬆️ {tx('ISO (8–A)', 'HIGH (8–A)')}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Main Classic 3-Button Arcade Row: Yellow OHJEET | Blue PANOS | Green JAKO */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playShiftClunk(false);
                  setShowHelp((v) => !v);
                }}
                className="min-h-[48px] min-w-[100px] rounded-full border-b-4 border-amber-900 bg-gradient-to-b from-yellow-200 via-yellow-400 to-amber-500 px-5 py-2 font-comic text-lg tracking-wider text-slate-950 shadow-lg transition hover:brightness-110 active:translate-y-0.5"
              >
                {tx('OHJEET', 'HELP')}
              </button>

              <div className="flex items-center gap-2">
                {/* Glossy Blue Oval PANOS Button with - / + */}
                <div className="flex min-h-[48px] items-center gap-1 rounded-full border-b-4 border-sky-950 bg-gradient-to-b from-sky-300 via-sky-500 to-blue-700 px-2.5 py-1 shadow-lg">
                  <button
                    type="button"
                    disabled={phase === 'hold' || phase === 'double' || betIndex <= 0}
                    onClick={() => {
                      audioEngine.playShiftClunk(false);
                      setBetIndex((i) => Math.max(0, i - 1));
                    }}
                    aria-label={tx('Pienennä panosta', 'Decrease bet')}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/35 text-base font-black text-white hover:bg-slate-950/55 disabled:opacity-35"
                  >
                    −
                  </button>
                  <div className="min-w-[66px] text-center leading-tight">
                    <div className="font-mono text-sm font-black text-white">{bet} €</div>
                    <div className="text-[9px] font-black uppercase tracking-wider text-sky-100">
                      {tx('PANOS', 'BET')}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={
                      phase === 'hold' || phase === 'double' || betIndex >= POKER_BETS.length - 1
                    }
                    onClick={() => {
                      audioEngine.playShiftClunk(false);
                      setBetIndex((i) => Math.min(POKER_BETS.length - 1, i + 1));
                    }}
                    aria-label={tx('Kasvata panosta', 'Increase bet')}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/35 text-base font-black text-white hover:bg-slate-950/55 disabled:opacity-35"
                  >
                    +
                  </button>
                </div>

                {/* Big Glossy Green Oval JAKO Button */}
                <button
                  type="button"
                  disabled={
                    phase === 'double' ||
                    ((phase === 'idle' || phase === 'result') && money + bankedWin < bet)
                  }
                  onClick={handleDealOrDraw}
                  className="min-h-[48px] min-w-[116px] rounded-full border-b-4 border-green-950 bg-gradient-to-b from-emerald-300 via-green-500 to-green-800 px-6 py-2 font-comic text-2xl tracking-wider text-white shadow-[0_0_18px_rgba(34,197,94,0.55)] transition hover:brightness-110 active:translate-y-0.5 disabled:opacity-45"
                >
                  {phase === 'hold' ? tx('JAKO', 'DRAW') : tx('JAKO', 'DEAL')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
