import { useEffect, useMemo, useRef } from 'react';
import { Award, Flame, Trophy, Wrench } from 'lucide-react';
import { getCarModel } from '../../data/cars';
import {
  evaluateLeaderboardRecordAlerts,
  submitCarToSharedLeaderboard,
} from '../../data/leaderboard';
import { useGameStore } from '../../store/useGameStore';

export function TimeSlipModal() {
  const result = useGameStore((s) => s.lastRaceResult);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const leaderboardOptIn = useGameStore((s) => s.leaderboardOptIn);
  const playerNickname = useGameStore((s) => s.playerNickname);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const dismissRaceResult = useGameStore((s) => s.dismissRaceResult);
  const openKujalaRepair = useGameStore((s) => s.openKujalaRepair);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const isEv = activeCar ? getCarModel(activeCar.modelId).engineType === 'electric' : false;

  const leaderboardAlerts = useMemo(() => {
    if (!result || !leaderboardOptIn || !activeCar) return [];
    return evaluateLeaderboardRecordAlerts({
      leaderboardOptIn,
      car: activeCar,
      playerNickname,
      playerAvatar,
      playerAvatarBg,
      newEt: result.newRecord ? result.playerQuarterEt : null,
      newTopSpeedKmh: result.playerTrapKmh > 0 ? result.playerTrapKmh : null,
      wonRace: result.playerWon,
    });
  }, [result, leaderboardOptIn, activeCar, playerNickname, playerAvatar, playerAvatarBg]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (result && !dialog.open) {
      dialog.showModal();
    } else if (!result && dialog.open) {
      dialog.close();
    }
  }, [result]);

  // Securely push updated car record to shared leaderboard file if opted in
  useEffect(() => {
    if (result && leaderboardOptIn && activeCar && playerNickname.trim()) {
      void submitCarToSharedLeaderboard(
        activeCar,
        playerNickname,
        playerAvatar,
        playerAvatarBg
      );
    }
  }, [result, leaderboardOptIn, activeCar, playerNickname, playerAvatar, playerAvatarBg]);

  if (!result) return null;

  const failureTitleMap: Record<string, string> = {
    engine: 'KONERIKKO!',
    gearbox: 'VAIHDELAATIKKO LEVISI!',
    diff: 'PERÄ HAJOSI!',
    tires: 'RENGASRIKKO!',
    ev_battery: 'AKKU VAURIOITUI!',
    ev_inverter: 'INVERTTERI KÄRÄHTI!',
    ev_motor: 'SÄHKÖMOOTTORI PALOI!',
  };

  const headline = result.falseStart
    ? 'VARASLÄHTÖ (DQ)'
    : result.mechanicalFailure !== 'none'
      ? (failureTitleMap[result.mechanicalFailure] ?? 'TEKNINEN VIKA!')
      : result.opponentFalseStart
        ? 'VOITTO — VASTUSTAJAN VARASLÄHTÖ!'
        : result.opponentFailure && result.opponentFailure !== 'none' && result.playerWon
          ? 'VOITTO — VASTUSTAJA HAJOSI!'
          : result.playerWon
            ? result.mode === 'kukonkoivu'
              ? 'VOITTO KUKONKOIVULLA!'
              : 'VOITTO VESIVEHMAALLA!'
            : 'TAPPIO VIIVALLA';

  const headerColor = result.playerWon
    ? 'text-emerald-400'
    : result.falseStart || result.mechanicalFailure !== 'none'
      ? 'text-red-400'
      : 'text-amber-400';

  const fmt = (val: number | null) => (val && val > 0 ? `${val.toFixed(3)} s` : '—');

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="timeslip-title"
      onCancel={(e) => {
        e.preventDefault();
        dismissRaceResult();
      }}
      className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Vesivehmaan lentokenttä • Aikakortti
            </div>
            <h1 id="timeslip-title" className={`mt-0.5 text-xl font-black ${headerColor}`}>
              {headline}
            </h1>
          </div>
          {result.newRecord && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-black text-amber-300">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              UUSI ENNÄTYS!
            </span>
          )}
        </div>

        {/* Leaderboard New Record Banner (shown when opted in & new Top 10 record achieved) */}
        {leaderboardAlerts.length > 0 && (
          <div className="mt-3 rounded-xl border-2 border-amber-400 bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-black uppercase tracking-wider text-amber-300">
              <Trophy className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>🏆 UUSI LEADERBOARD-ENNÄTYS!</span>
            </div>
            <ul className="mt-1 space-y-0.5 font-mono text-[11px] font-bold text-amber-100">
              {leaderboardAlerts.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Opponent breakdown / false start note */}
        {result.opponentFalseStart && (
          <div className="mt-3 rounded-xl border border-emerald-500/50 bg-emerald-950/60 px-3 py-2 text-xs font-bold text-emerald-200">
            🚦 Vastustaja ({result.opponentName}) otti varaslähdön (DQ)! Automaattinen voitto sinulle!
          </div>
        )}
        {!result.opponentFalseStart && result.opponentFailure && result.opponentFailure !== 'none' && (
          <div className="mt-3 rounded-xl border border-amber-500/50 bg-amber-950/60 px-3 py-2 text-xs font-bold text-amber-200">
            💥 Vastustajan ({result.opponentName}) tekniikka petti kesken kiihdytyksen!
          </div>
        )}

        {/* Breakdown notice */}
        {result.mechanicalFailure !== 'none' && (
          <div className="mt-3 rounded-xl border-2 border-red-500/60 bg-red-950/70 px-3 py-2.5 text-xs font-bold text-red-200">
            <div>
              🔧 {result.failureReasonText || `${failureTitleMap[result.mechanicalFailure] ?? 'Tekninen vika'} (0 %)!`}
            </div>
            {result.mechanicalFailure === 'tires' ? (
              <div className="mt-1 text-[11px] text-amber-200">
                Renkaita ei voi korjata — osta uudet renkaat Kujalasta ja asenna tallissa!
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openKujalaRepair()}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-[11px] font-black uppercase text-white hover:bg-red-400"
              >
                <Wrench className="h-3.5 w-3.5" /> Korjaa Kujalassa →
              </button>
            )}
          </div>
        )}

        {/* Comparison Table */}
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 font-mono text-xs">
          <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-900 px-3 py-2 text-[11px] font-bold uppercase text-slate-400">
            <span>Mittaus</span>
            <span className="text-right text-amber-400">Sinä</span>
            <span className="truncate text-right text-sky-400">{result.opponentName}</span>
          </div>
          <div className="divide-y divide-slate-800/70">
            <div className="grid grid-cols-3 px-3 py-2">
              <span className="text-slate-400">Reaktio (RT)</span>
              <span className="text-right font-bold text-white">
                {result.falseStart ? 'PUNAINEN' : fmt(result.playerRt)}
              </span>
              <span className="text-right text-slate-300">{fmt(result.opponentRt)}</span>
            </div>
            <div className="grid grid-cols-3 px-3 py-2">
              <span className="text-slate-400">60 ft (18 m)</span>
              <span className="text-right font-bold text-white">{fmt(result.player60ft)}</span>
              <span className="text-right text-slate-300">{fmt(result.opponent60ft)}</span>
            </div>
            <div className="grid grid-cols-3 px-3 py-2">
              <span className="text-slate-400">1/8 maili</span>
              <span className="text-right font-bold text-white">{fmt(result.playerEighthEt)}</span>
              <span className="text-right text-slate-300">{fmt(result.opponentEighthEt)}</span>
            </div>
            <div className="grid grid-cols-3 bg-slate-900/60 px-3 py-2.5 text-sm">
              <span className="font-bold text-slate-200">1/4 maili (ET)</span>
              <span className="text-right font-black text-amber-400">
                {result.playerQuarterEt !== null ? `${result.playerQuarterEt.toFixed(3)} s` : 'DNF'}
              </span>
              <span className="text-right font-bold text-sky-300">
                {result.opponentQuarterEt.toFixed(3)} s
              </span>
            </div>
            <div className="grid grid-cols-3 px-3 py-2">
              <span className="text-slate-400">Loppunopeus</span>
              <span className="text-right font-bold text-white">
                {result.playerTrapKmh > 0 ? `${result.playerTrapKmh} km/h` : '—'}
              </span>
              <span className="text-right text-slate-300">{result.opponentTrapKmh} km/h</span>
            </div>
          </div>
        </div>

        {/* Payouts & Wear */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
            <div className="flex items-center gap-1 text-emerald-300">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Palkintoraha
            </div>
            <div className="mt-0.5 font-mono text-base font-black text-emerald-400">
              +{result.prizeMoney.toLocaleString('fi-FI')} €
            </div>
            {result.sponsorMoney > 0 && (
              <div className="font-mono text-[11px] text-emerald-300">
                Sponsori: +{result.sponsorMoney.toLocaleString('fi-FI')} €
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
            <div className="flex items-center gap-1 text-slate-400">
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Kulutus & Kunto
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-300">
              {isEv
                ? `Kulutus: -${result.fuelUsed} kWh`
                : `Polttoaine: -${result.fuelUsed} L`}
              {!isEv && result.nosUsed > 0 ? ` • NOS -${result.nosUsed}%` : ''}
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              {isEv ? 'Sähkömoottori' : 'Kone'} -
              {result.mechanicalFailure === 'engine' ? 100 : result.engineWear}% •{' '}
              {isEv ? 'Invertteri' : 'Laatikko'} -
              {result.mechanicalFailure === 'gearbox' ? 100 : result.gearboxWear}%
            </div>
          </div>
        </div>

        {result.mechanicalFailure !== 'none' && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            <Flame className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>
              Vaurioitunut osa kannattaa käydä korjaamassa Kujalan korjaamolla ennen seuraavaa
              vetoa!
            </span>
          </div>
        )}

        <button
          type="button"
          autoFocus
          onClick={() => dismissRaceResult()}
          className="mt-5 min-h-[48px] w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-400 active:scale-[0.98]"
        >
          Jatka
        </button>
      </div>
    </dialog>
  );
}
