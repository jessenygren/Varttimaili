import { useEffect, useRef, useState } from 'react';
import {
  RUPLA_LINE_COST,
  RUPLA_LINE_STAKES,
  RUPLA_MAX_WIN_EUR,
  RUPLA_PAYLINES,
  RUPLA_PAYTABLE,
  RUPLA_REEL_STRIP,
  RUPLA_SYMBOLS,
  RUPLA_THEORETICAL_RTP,
  RuplaSpinResult,
  RuplaSymbolId,
  spinRuplapotti,
} from '../../data/ruplapotti';
import { audioEngine } from '../../engine/audioEngine';
import { triggerUiFx } from '../../engine/uiFx';
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';

const COMBO_LABEL_EN: Record<string, string> = {
  '3x_star': '3× Star',
  '3x_melon': '3× Melon',
  '3x_grape': '3× Grape',
  '3x_pear': '3× Pear',
  '3x_orange': '3× Orange',
  '3x_lemon': '3× Lemon',
  '3x_cherry': '3× Cherry',
  '2x_star': '2× Star',
  '2x_cherry': '2× Cherry',
};

const SYMBOL_NAME_EN: Record<RuplaSymbolId, string> = {
  star: 'Star',
  melon: 'Melon',
  grape: 'Grape',
  pear: 'Pear',
  orange: 'Orange',
  lemon: 'Lemon',
  cherry: 'Cherry',
};

type Grid3x3 = [
  [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId],
  [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId],
  [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId],
];

const INITIAL_GRID: Grid3x3 = [
  ['cherry', 'star', 'lemon'],
  ['melon', 'star', 'pear'],
  ['orange', 'star', 'cherry'],
];

const LINE_BUTTON_STYLES: Array<{ lines: number; labelFi: string; labelEn: string; colorClass: string }> = [
  {
    lines: 1,
    labelFi: '1 LINJA',
    labelEn: '1 LINE',
    colorClass: 'from-sky-400 to-blue-600 border-blue-900 text-white shadow-blue-500/40',
  },
  {
    lines: 2,
    labelFi: '2 LINJAA',
    labelEn: '2 LINES',
    colorClass: 'from-emerald-400 to-green-600 border-green-900 text-white shadow-green-500/40',
  },
  {
    lines: 3,
    labelFi: '3 LINJAA',
    labelEn: '3 LINES',
    colorClass: 'from-orange-400 to-orange-600 border-orange-950 text-white shadow-orange-500/40',
  },
  {
    lines: 4,
    labelFi: '4 LINJAA',
    labelEn: '4 LINES',
    colorClass: 'from-yellow-300 to-amber-500 border-amber-900 text-slate-950 shadow-amber-400/40',
  },
  {
    lines: 5,
    labelFi: '5 LINJAA',
    labelEn: '5 LINES',
    colorClass: 'from-blue-400 to-indigo-600 border-indigo-950 text-white shadow-indigo-500/40',
  },
];

export function RuplapottiMachine() {
  const { tx, lang } = useI18n();
  const money = useGameStore((s) => s.money);

  const [activeLines, setActiveLines] = useState<number>(5);
  const [lineStake, setLineStake] = useState<number>(RUPLA_LINE_COST);
  const [grid, setGrid] = useState<Grid3x3>(INITIAL_GRID);
  const [spinningCols, setSpinningCols] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<RuplaSpinResult | null>(null);
  const [bankedWin, setBankedWin] = useState<number>(0);
  const [doubleMode, setDoubleMode] = useState(false);
  const [coinText, setCoinText] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const displayStatusMsg =
    statusMsg ??
    tx(
      'Valitse linjapanos (2–20 € / linja, päävoitto jopa 10 000 €) ja paina KÄYNNISTÄ!',
      'Choose your line stake (2–20 € / line, jackpot up to 10,000 €) and press SPIN!'
    );

  const pendingBankRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);
  const intervalRef = useRef<number | null>(null);

  const stakeScale = lineStake / RUPLA_LINE_COST;
  const totalBet = activeLines * lineStake;
  const currentMaxJackpot = Math.min(RUPLA_MAX_WIN_EUR, 1000 * stakeScale);
  const winningLineIds = new Set(lastResult?.lineWins.map((w) => w.lineId) ?? []);
  const winningComboKeys = new Set(lastResult?.lineWins.map((w) => w.comboKey) ?? []);

  // Credit any uncollected winnings safely on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
      if (pendingBankRef.current > 0) {
        const owed = pendingBankRef.current;
        pendingBankRef.current = 0;
        useGameStore.setState((st) => ({ money: st.money + owed }));
      }
    };
  }, []);

  const collectBankedWin = (silent = false) => {
    if (bankedWin <= 0) return;
    const payout = bankedWin;
    pendingBankRef.current = 0;
    setBankedWin(0);
    setDoubleMode(false);
    setCoinText(null);
    useGameStore.setState((st) => ({ money: st.money + payout }));
    if (!silent) {
      audioEngine.playCashRegisterSfx();
      setStatusMsg(
        tx(
          `💰 Voitonmaksu: +${payout.toLocaleString('fi-FI')} € maksettu lompakkoon!`,
          `💰 Payout: +${payout.toLocaleString('en-US')} € added to your wallet!`
        )
      );
    }
  };

  const handleSpin = () => {
    if (isSpinning) return;

    // Auto-collect any banked win before spinning again
    if (bankedWin > 0) {
      collectBankedWin(true);
    }

    const currentMoney = useGameStore.getState().money;
    if (currentMoney < totalBet) {
      setStatusMsg(
        tx(
          `Ei tarpeeksi rahaa (${totalBet} €). Vähennä linjoja tai hae lisää rahaa!`,
          `Not enough cash (${totalBet} €). Reduce lines or earn more money!`
        )
      );
      return;
    }

    audioEngine.unlock();
    audioEngine.playShiftClunk(false);
    useGameStore.setState((st) => ({ money: st.money - totalBet }));

    const result = spinRuplapotti(activeLines, lineStake);
    pendingBankRef.current = result.totalWinEur;

    setIsSpinning(true);
    setDoubleMode(false);
    setCoinText(null);
    setLastResult(null);
    setSpinningCols([true, true, true]);
    setStatusMsg(
      tx(
        `🎰 ${activeLines} linjaa pelissä (${totalBet} €)...`,
        `🎰 Spinning ${activeLines} ${activeLines === 1 ? 'line' : 'lines'} (${totalBet} €)...`
      )
    );

    const randSym = (): RuplaSymbolId =>
      RUPLA_REEL_STRIP[Math.floor(Math.random() * RUPLA_REEL_STRIP.length)];
    const randCol = (): [RuplaSymbolId, RuplaSymbolId, RuplaSymbolId] => [
      randSym(),
      randSym(),
      randSym(),
    ];

    let lock0 = false;
    let lock1 = false;
    let lock2 = false;

    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      setGrid((prev) => [
        lock0 ? prev[0] : randCol(),
        lock1 ? prev[1] : randCol(),
        lock2 ? prev[2] : randCol(),
      ]);
    }, 60);

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const t1 = window.setTimeout(() => {
      lock0 = true;
      setGrid((prev) => [result.grid[0], prev[1], prev[2]]);
      setSpinningCols([false, true, true]);
      audioEngine.playShiftClunk(false);
    }, 420);

    const t2 = window.setTimeout(() => {
      lock1 = true;
      setGrid((prev) => [result.grid[0], result.grid[1], prev[2]]);
      setSpinningCols([false, false, true]);
      audioEngine.playShiftClunk(false);
    }, 760);

    const t3 = window.setTimeout(() => {
      lock2 = true;
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setGrid(result.grid);
      setSpinningCols([false, false, false]);
      setIsSpinning(false);
      setLastResult(result);

      if (result.totalWinEur > 0) {
        setBankedWin(result.totalWinEur);
        pendingBankRef.current = result.totalWinEur;
        useGameStore
          .getState()
          .unlockAchievements(
            result.hasJackpot ? ['ruplapotti_win', 'ruplapotti_jackpot'] : ['ruplapotti_win']
          );
        if (result.hasJackpot) {
          triggerUiFx({
            kind: 'cash',
            title: `🌟 RUPLAPOTTI +${result.totalWinEur} €!`,
            subtitle: tx('3× TÄHTI PÄÄVOITTO!', '3× STAR JACKPOT!'),
          });
          setStatusMsg(
            tx(
              `🌟 PÄÄVOITTO ${result.totalWinEur.toLocaleString('fi-FI')} €! Paina VOITONMAKSU!`,
              `🌟 JACKPOT ${result.totalWinEur.toLocaleString('en-US')} €! Press COLLECT!`
            )
          );
        } else {
          audioEngine.playCashRegisterSfx();
          const labels = result.lineWins
            .map((w) => `L${w.lineId}: ${lang === 'en' ? (COMBO_LABEL_EN[w.comboKey] ?? w.label) : w.label}`)
            .join(' • ');
          setStatusMsg(
            tx(
              `🎉 VOITTO ${result.totalWinEur} € (${labels}) — Paina VOITONMAKSU tai TUPLAUS!`,
              `🎉 WIN ${result.totalWinEur} € (${labels}) — Press COLLECT or DOUBLE!`
            )
          );
        }
      } else {
        pendingBankRef.current = 0;
        setStatusMsg(
          tx(
            'Ei osumaa tällä kierroksella — paina KÄYNNISTÄ!',
            'No hit this spin — press SPIN to try again!'
          )
        );
      }
    }, 1100);

    timersRef.current = [t1, t2, t3];
  };

  const handleDoublePick = (choice: 'kruuna' | 'klaava') => {
    if (!doubleMode || bankedWin <= 0 || isSpinning) return;
    audioEngine.playShiftClunk(false);
    const flip: 'kruuna' | 'klaava' = Math.random() < 0.5 ? 'kruuna' : 'klaava';
    const won = flip === choice;
    const flipLabel =
      flip === 'kruuna' ? tx('👑 KRUUNA', '👑 HEADS') : tx('🍒 KLAAVA', '🍒 TAILS');

    if (won) {
      const doubled = Math.min(RUPLA_MAX_WIN_EUR, bankedWin * 2);
      setBankedWin(doubled);
      pendingBankRef.current = doubled;
      useGameStore.getState().unlockAchievements(['sokeripokeri_double']);
      setCoinText(tx(`${flipLabel} — TUPLAUS ONNISTUI!`, `${flipLabel} — DOUBLED!`));
      audioEngine.playCashRegisterSfx();
      if (doubled >= RUPLA_MAX_WIN_EUR) {
        setDoubleMode(false);
        setStatusMsg(
          tx(
            `🌟 MAKSIMITUPLAUS 10 000 €! Paina VOITONMAKSU!`,
            `🌟 MAX DOUBLE 10,000 €! Press COLLECT!`
          )
        );
      } else {
        setStatusMsg(
          tx(
            `🔥 TUPLATTU ${doubled.toLocaleString('fi-FI')} €! Voit tuplata uudelleen tai ottaa VOITONMAKSUN.`,
            `🔥 DOUBLED TO ${doubled.toLocaleString('en-US')} €! Double again or press COLLECT.`
          )
        );
      }
    } else {
      setBankedWin(0);
      pendingBankRef.current = 0;
      setDoubleMode(false);
      setCoinText(tx(`${flipLabel} — Huti!`, `${flipLabel} — Miss!`));
      setStatusMsg(
        tx(
          `Tuplaus meni huti (${flipLabel}). Paina KÄYNNISTÄ uuteen peliin!`,
          `Double missed (${flipLabel}). Press SPIN for a new game!`
        )
      );
    }
  };

  // Helper to get SVG coordinates (0..300 x 0..240) for payline overlay
  const rowY = (r: number) => (r === 0 ? 40 : r === 1 ? 120 : 200);

  return (
    <div className="mx-auto w-full max-w-3xl select-none">
      {/* Outer Black Sculpted Arcade Cabinet */}
      <div className="rounded-3xl border-4 border-slate-950 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black p-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.8)] sm:p-4">
        {/* Top Crimson & Gold Illuminated Paytable Glass */}
        <div className="rounded-2xl border-2 border-red-950 bg-gradient-to-b from-[#dc2626] via-[#b91c1c] to-[#991b1b] p-3 shadow-inner">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b-2 border-amber-300/50 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded-md border-2 border-slate-950 bg-amber-300 px-2 py-0.5 font-comic text-xl tracking-wider text-red-950 shadow-[2px_2px_0_#020617] sm:text-2xl">
                RUPLAPOTTI
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-200/90">
                {tx('Päijät-Pelit • 5 Linjaa', 'Päijät-Pelit • 5 Lines')}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-1 rounded border border-amber-300/40 bg-red-950/80 p-0.5">
                {RUPLA_LINE_STAKES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={isSpinning || doubleMode}
                    onClick={() => {
                      audioEngine.playShiftClunk(false);
                      setLineStake(st);
                    }}
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-black transition ${
                      lineStake === st
                        ? 'bg-amber-300 text-red-950'
                        : 'text-amber-200/80 hover:text-white'
                    }`}
                  >
                    {st}€/L
                  </button>
                ))}
              </div>
              <span className="rounded border border-amber-300/60 bg-red-950/80 px-2 py-0.5 font-mono text-[10px] font-black text-amber-300">
                {tx('PÄÄVOITTO', 'JACKPOT')} {currentMaxJackpot.toLocaleString('fi-FI')} €
              </span>
              <span className="rounded border border-emerald-400/50 bg-emerald-950/80 px-2 py-0.5 font-mono text-[10px] font-black text-emerald-300">
                RTP {RUPLA_THEORETICAL_RTP.toFixed(0)} %
              </span>
            </div>
          </div>

          {/* 3-Column Illuminated Paytable (modeled after classic red/gold Finnish fruit machine) */}
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {RUPLA_PAYTABLE.map((row) => {
              const isHit = !isSpinning && winningComboKeys.has(row.comboKey);
              return (
                <div
                  key={row.comboKey}
                  className={`flex items-center justify-between rounded-lg border px-2 py-1 transition ${
                    isHit
                      ? 'animate-pulse border-yellow-200 bg-yellow-400 text-red-950 shadow-[0_0_12px_#fde047]'
                      : row.highlight
                        ? 'border-amber-300/80 bg-red-950/75 text-amber-200'
                        : 'border-red-950/70 bg-red-950/50 text-white'
                  }`}
                >
                  <span className="tracking-tighter">{row.icons}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-black ${
                      isHit
                        ? 'bg-red-900 text-yellow-300'
                        : 'bg-amber-300 text-red-950'
                    }`}
                  >
                    {(row.eur * stakeScale).toLocaleString('fi-FI')} €
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Middle Curved Red Reel Bay */}
        <div className="mt-2.5 rounded-2xl border-2 border-red-950 bg-gradient-to-b from-[#ef4444] via-[#b91c1c] to-[#7f1d1d] p-3 shadow-inner">
          <div className="flex items-stretch gap-2 sm:gap-3">
            {/* Left Payline LED Indicators (Voittolinja 1..5) */}
            <div className="hidden flex-col justify-between py-1 sm:flex">
              {RUPLA_PAYLINES.map((line) => {
                const active = line.id <= activeLines;
                const won = !isSpinning && winningLineIds.has(line.id);
                return (
                  <div
                    key={line.id}
                    className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] font-black transition ${
                      won
                        ? 'animate-pulse border-yellow-200 bg-yellow-300 text-red-950 shadow-[0_0_10px_#fde047]'
                        : active
                          ? 'border-amber-300/70 bg-amber-400/20 text-amber-200'
                          : 'border-red-950/60 bg-red-950/50 text-red-300/40'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: active ? line.color : '#450a0a' }}
                    />
                    <span>L{line.id}</span>
                  </div>
                );
              })}
            </div>

            {/* 3×3 White Curved Fruit Reels + SVG Payline Lasers */}
            <div className="relative flex-1 overflow-hidden rounded-xl border-4 border-zinc-950 bg-zinc-950 p-2 shadow-[inset_0_8px_20px_rgba(0,0,0,0.85)]">
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((colIdx) => {
                  const isColSpinning = spinningCols[colIdx];
                  return (
                    <div
                      key={colIdx}
                      className="flex flex-col justify-between overflow-hidden rounded-lg border-2 border-zinc-800 bg-gradient-to-b from-slate-200 via-white to-slate-200 shadow-[inset_0_12px_16px_rgba(0,0,0,0.22),inset_0_-12px_16px_rgba(0,0,0,0.22)]"
                    >
                      {[0, 1, 2].map((rowIdx) => {
                        const sym = RUPLA_SYMBOLS[grid[colIdx][rowIdx]];
                        return (
                          <div
                            key={rowIdx}
                            className={`flex h-16 items-center justify-center border-b border-slate-300/70 last:border-b-0 sm:h-20 ${
                              isColSpinning ? 'blur-[1.5px]' : ''
                            }`}
                          >
                            <span
                              className={`text-4xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)] sm:text-5xl ${
                                isColSpinning ? 'animate-pulse' : ''
                              }`}
                              role="img"
                              aria-label={lang === 'en' ? SYMBOL_NAME_EN[sym.id] : sym.name}
                            >
                              {sym.emoji}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              {/* Active / Winning Payline SVG Overlay */}
              <svg
                viewBox="0 0 300 240"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)]"
                aria-hidden="true"
              >
                {RUPLA_PAYLINES.slice(0, activeLines).map((line) => {
                  const isWinning = !isSpinning && winningLineIds.has(line.id);
                  const pts = `16,${rowY(line.rows[0])} 150,${rowY(line.rows[1])} 284,${rowY(line.rows[2])}`;
                  return (
                    <polyline
                      key={line.id}
                      points={pts}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={isWinning ? 6 : 2}
                      strokeOpacity={isWinning ? 0.95 : 0.25}
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
            </div>

            {/* Right Tuplaus / Credit Indicator Panel */}
            <div className="flex w-24 flex-col justify-between rounded-xl border-2 border-red-950 bg-red-950/75 p-2 text-center sm:w-28">
              <div>
                <div className="text-[9px] font-black uppercase tracking-wider text-amber-300/80">
                  {tx('Panos', 'Bet')}
                </div>
                <div className="font-mono text-lg font-black text-white">{totalBet} €</div>
                <div className="text-[9px] font-bold text-red-200">
                  {activeLines} / 5 {tx('linjaa', 'lines')}
                </div>
              </div>

              <div className="my-1 rounded-lg border border-amber-400/50 bg-black/50 p-1.5">
                <div className="text-[9px] font-black uppercase text-amber-300">
                  {tx('Voitto', 'Win')}
                </div>
                <div
                  className={`font-mono text-lg font-black ${
                    bankedWin > 0 ? 'animate-pulse text-yellow-300' : 'text-slate-500'
                  }`}
                >
                  {bankedWin} €
                </div>
              </div>

              <div className="rounded-lg border border-amber-400/40 bg-amber-500/15 p-1 text-[9px] font-black text-amber-200">
                {doubleMode ? (
                  <span className="animate-pulse text-yellow-300">
                    {tx('TUPLAUS!', 'DOUBLE!')}
                    <br />
                    {tx('Valitse kolikko', 'Pick a side')}
                  </span>
                ) : coinText ? (
                  <span>{coinText}</span>
                ) : (
                  <span>
                    {tx('👑 KRUUNA', '👑 HEADS')}
                    <br />
                    {tx('🍒 KLAAVA', '🍒 TAILS')}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Digital LED Status Ticker Strip */}
          <div className="mt-2.5 rounded-lg border-2 border-zinc-950 bg-zinc-950 px-3 py-1.5 text-center font-mono text-xs font-black text-amber-300 shadow-inner">
            {displayStatusMsg}
          </div>
        </div>

        {/* Slanted Physical Arcade Button Deck (modeled on classic Finnish slot deck!) */}
        <div className="mt-2.5 rounded-2xl border-2 border-red-950 bg-gradient-to-b from-[#dc2626] to-[#991b1b] p-3 shadow-[inset_0_4px_10px_rgba(255,255,255,0.18)]">
          {/* Row 1: VOITONMAKSU + 5 Physical Line Buttons (2€, 4€, 6€, 8€, 10€) */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            <button
              type="button"
              disabled={isSpinning || bankedWin <= 0}
              onClick={() => collectBankedWin(false)}
              className={`rounded-lg border-b-4 border-red-950 bg-gradient-to-b from-red-500 to-red-700 px-2 py-2.5 text-center text-[10px] font-black uppercase tracking-tight text-white shadow-md transition active:translate-y-0.5 active:border-b-2 disabled:opacity-40 ${
                bankedWin > 0 && !isSpinning ? 'animate-pulse ring-2 ring-yellow-300' : ''
              }`}
            >
              <div>{tx('VOITON-', 'COLLECT')}</div>
              <div>{tx('MAKSU', 'WIN')}</div>
            </button>

            {LINE_BUTTON_STYLES.map((btn) => {
              const selected = activeLines === btn.lines;
              return (
                <button
                  key={btn.lines}
                  type="button"
                  disabled={isSpinning || doubleMode}
                  onClick={() => {
                    audioEngine.playShiftClunk(false);
                    setActiveLines(btn.lines);
                  }}
                  className={`rounded-lg border-b-4 bg-gradient-to-b px-1.5 py-2 text-center text-[10px] font-black uppercase leading-tight shadow-md transition active:translate-y-0.5 active:border-b-2 disabled:opacity-45 ${btn.colorClass} ${
                    selected ? 'ring-2 ring-white brightness-110' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <div>{lang === 'en' ? btn.labelEn : btn.labelFi}</div>
                  <div className="font-mono text-[11px]">{btn.lines * lineStake} €</div>
                </button>
              );
            })}
          </div>

          {/* Row 2: TUPLAUS, KRUUNA, KLAAVA, and BIG GREEN KÄYNNISTÄ */}
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
            <button
              type="button"
              disabled={isSpinning || bankedWin <= 0 || bankedWin >= RUPLA_MAX_WIN_EUR || doubleMode}
              onClick={() => {
                audioEngine.playShiftClunk(false);
                setDoubleMode(true);
                setCoinText(null);
                setStatusMsg(
                  tx(
                    `🪙 TUPLAUS (${bankedWin} € → ${Math.min(RUPLA_MAX_WIN_EUR, bankedWin * 2)} €): Paina KRUUNA tai KLAAVA!`,
                    `🪙 DOUBLE (${bankedWin} € → ${Math.min(RUPLA_MAX_WIN_EUR, bankedWin * 2)} €): Press HEADS or TAILS!`
                  )
                );
              }}
              className={`rounded-lg border-b-4 border-amber-900 bg-gradient-to-b from-yellow-300 to-amber-500 px-2 py-2.5 text-xs font-black uppercase text-slate-950 shadow-md transition active:translate-y-0.5 active:border-b-2 disabled:opacity-40 ${
                bankedWin > 0 && !doubleMode && bankedWin < RUPLA_MAX_WIN_EUR
                  ? 'ring-2 ring-yellow-100'
                  : ''
              }`}
            >
              {tx('TUPLAUS', 'DOUBLE')}
            </button>

            <button
              type="button"
              disabled={!doubleMode || isSpinning}
              onClick={() => handleDoublePick('kruuna')}
              className={`rounded-lg border-b-4 border-orange-950 bg-gradient-to-b from-orange-400 to-orange-600 px-2 py-2.5 text-xs font-black uppercase text-white shadow-md transition active:translate-y-0.5 active:border-b-2 disabled:opacity-35 ${
                doubleMode ? 'animate-pulse ring-2 ring-yellow-200' : ''
              }`}
            >
              {tx('👑 KRUUNA', '👑 HEADS')}
            </button>

            <button
              type="button"
              disabled={!doubleMode || isSpinning}
              onClick={() => handleDoublePick('klaava')}
              className={`rounded-lg border-b-4 border-orange-950 bg-gradient-to-b from-orange-400 to-orange-600 px-2 py-2.5 text-xs font-black uppercase text-white shadow-md transition active:translate-y-0.5 active:border-b-2 disabled:opacity-35 ${
                doubleMode ? 'animate-pulse ring-2 ring-yellow-200' : ''
              }`}
            >
              {tx('🍒 KLAAVA', '🍒 TAILS')}
            </button>

            <button
              type="button"
              disabled={isSpinning || money + bankedWin < totalBet}
              onClick={handleSpin}
              className="col-span-2 rounded-lg border-b-4 border-green-950 bg-gradient-to-b from-emerald-400 via-green-500 to-green-700 px-3 py-2.5 font-comic text-xl tracking-wider text-white shadow-[0_0_18px_rgba(34,197,94,0.5)] transition hover:brightness-110 active:translate-y-0.5 active:border-b-2 disabled:opacity-45 sm:col-span-2"
            >
              {isSpinning
                ? tx('PYÖRII...', 'SPINNING...')
                : tx(`KÄYNNISTÄ (${totalBet} €)`, `SPIN (${totalBet} €)`)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
