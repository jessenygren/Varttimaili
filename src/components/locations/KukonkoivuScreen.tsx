import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Flag,
  Lock,
  Sliders,
  Trophy,
  XCircle,
} from 'lucide-react';
import { getCarModel } from '../../data/cars';
import {
  KUKONKOIVU_ROUND_NAMES,
  KUKONKOIVU_SERIES,
  checkKukonkoivuEligibility,
  isKukonkoivuTierUnlocked,
} from '../../data/kukonkoivu';
import { WEATHER_DATA } from '../../data/world';
import { computeCarSpecs } from '../../engine/carSpecs';
import { useGameStore } from '../../store/useGameStore';
import { PitTuningModal } from '../PitTuningModal';
import { RivalCarCardModal, RivalCardData } from '../RivalCarCardModal';
import { LocationShell } from './LocationShell';

export function KukonkoivuScreen() {
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const weather = useGameStore((s) => s.weather);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const completedSeries = useGameStore((s) => s.kukonkoivuCompletedSeries);
  const activeBracket = useGameStore((s) => s.activeKukonkoivuBracket);
  const startTournament = useGameStore((s) => s.startKukonkoivuTournament);
  const startMatch = useGameStore((s) => s.startKukonkoivuMatch);
  const abandonTournament = useGameStore((s) => s.abandonKukonkoivuTournament);

  const [pitOpen, setPitOpen] = useState(false);
  const [inspectRival, setInspectRival] = useState<RivalCardData | null>(null);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeSpecs = activeCar
    ? computeCarSpecs(activeCar, WEATHER_DATA[weather], timeOfDay)
    : null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;

  const activeSeriesDef = activeBracket
    ? KUKONKOIVU_SERIES.find((s) => s.id === activeBracket.seriesId)
    : null;

  const currentRoundMatches = activeBracket
    ? activeBracket.rounds[activeBracket.currentRound] ?? []
    : [];
  const playerMatch = currentRoundMatches.find((m) => m.driverA.isPlayer || m.driverB.isPlayer);
  const nextOpponent = playerMatch
    ? playerMatch.driverA.isPlayer
      ? playerMatch.driverB
      : playerMatch.driverA
    : null;

  return (
    <LocationShell
      title="Kukonkoivun suora (Hollola)"
      subtitle="Teollisuusalueen 32 kuskin pudotushaasteet • Ei yleisöä, vain raaka vauhti!"
      accentColor="#f59e0b"
      sceneImage="/scenes/vesivehmaa.jpg"
    >
      {/* Top Action Bar: Active Car + Pit-Stop Tuning Button */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-3">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
            Aktiivinen ajoneuvo
          </div>
          {activeCar && activeModel && activeSpecs ? (
            <div className="text-sm font-black text-white">
              {activeModel.name} ({activeModel.year}) •{' '}
              <span className="font-mono text-amber-300">{activeSpecs.hp} hv</span> •{' '}
              <span className="text-slate-400">{activeModel.drivetrain}</span>
            </div>
          ) : (
            <div className="text-xs font-bold text-red-400">Ei aktiivista autoa!</div>
          )}
        </div>
        {activeCar && (
          <button
            type="button"
            onClick={() => setPitOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-black text-amber-300 hover:bg-amber-500/25"
          >
            <Sliders className="h-4 w-4" />
            Varikkosäädöt
          </button>
        )}
      </div>

      {/* ACTIVE 32-DRIVER TOURNAMENT BRACKET VIEW */}
      {activeBracket && activeSeriesDef ? (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-amber-500/50 bg-slate-900 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  Käynnissä oleva 32 kuskin turnaus
                </div>
                <h2 className="font-comic text-2xl text-white">{activeSeriesDef.name}</h2>
                <div className="text-xs font-bold text-slate-300">
                  {KUKONKOIVU_ROUND_NAMES[activeBracket.currentRound] ?? 'Turnaus'}
                </div>
              </div>
              <button
                type="button"
                onClick={abandonTournament}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                Keskeytä / Palaa listaan
              </button>
            </div>

            {activeBracket.wonTournament ? (
              <div className="mt-4 rounded-xl border-2 border-emerald-400 bg-emerald-950/60 p-4 text-center">
                <Trophy className="mx-auto h-10 w-10 text-amber-400" />
                <div className="mt-1 font-comic text-2xl text-emerald-300">
                  TURNAUSVOITTO! ({activeSeriesDef.name})
                </div>
                <p className="mt-1 text-xs font-bold text-emerald-100">
                  Palkintoraha, pokaali, Onnenpyörä sekä salainen erikoisajoneuvo toimitettu talliisi!
                </p>
                <button
                  type="button"
                  onClick={abandonTournament}
                  className="mt-3 rounded-xl bg-emerald-400 px-5 py-2 text-xs font-black uppercase text-slate-950 hover:bg-emerald-300"
                >
                  Palaa haastesarjoihin
                </button>
              </div>
            ) : activeBracket.eliminated ? (
              <div className="mt-4 rounded-xl border-2 border-red-500/60 bg-red-950/60 p-4 text-center">
                <XCircle className="mx-auto h-10 w-10 text-red-400" />
                <div className="mt-1 font-comic text-2xl text-red-300">PUTOSIT TURNAUKSESTA!</div>
                <p className="mt-1 text-xs font-bold text-red-100">
                  Kukonkoivulla yksikin tappio pudottaa ulos. Säädä autoa ja yritä uudelleen!
                </p>
                <button
                  type="button"
                  onClick={abandonTournament}
                  className="mt-3 rounded-xl bg-amber-400 px-5 py-2 text-xs font-black uppercase text-slate-950 hover:bg-amber-300"
                >
                  Palaa haastesarjoihin
                </button>
              </div>
            ) : nextOpponent ? (
              <div className="mt-4 rounded-xl border border-slate-700 bg-slate-950/80 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-black uppercase text-sky-400">
                      Seuraava vastustajasi
                    </div>
                    <div className="text-base font-black text-white">{nextOpponent.name}</div>
                    <div className="text-xs font-bold text-slate-300">
                      {nextOpponent.carName} • ~{nextOpponent.hp} hv • Arvio ET{' '}
                      {nextOpponent.targetEt.toFixed(2)} s
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setInspectRival({
                          driverName: nextOpponent.name,
                          carModelId: nextOpponent.carModelId,
                          carName: nextOpponent.carName,
                          color: nextOpponent.color,
                          hp: nextOpponent.hp,
                          targetEt: nextOpponent.targetEt,
                          targetTrapKmh: nextOpponent.targetTrapKmh,
                          tuningSummary: nextOpponent.tuningSummary,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-black text-sky-300 hover:bg-sky-500/25"
                    >
                      <Eye className="h-3.5 w-3.5" /> Autokortti
                    </button>
                    <button
                      type="button"
                      onClick={() => startMatch()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black uppercase text-slate-950 shadow-lg hover:bg-emerald-400"
                    >
                      <Flag className="h-4 w-4" /> Aja lähtö!
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Current Round Matchups Bracket Grid */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="mb-2 text-xs font-black uppercase tracking-wider text-slate-400">
              Kierroksen parit (klikkaa vastustajaa nähdäksesi autokortin)
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {currentRoundMatches.map((m) => (
                <div
                  key={m.matchId}
                  className={`rounded-xl border p-2 text-xs ${
                    m.driverA.isPlayer || m.driverB.isPlayer
                      ? 'border-amber-400/70 bg-amber-500/10'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  {[m.driverA, m.driverB].map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between py-0.5"
                    >
                      <span
                        className={`truncate font-bold ${
                          d.isPlayer ? 'text-amber-300' : 'text-slate-200'
                        }`}
                      >
                        {d.isPlayer ? `★ ${d.name}` : d.name}{' '}
                        <span className="text-[10px] text-slate-400">({d.hp} hv)</span>
                      </span>
                      {!d.isPlayer && (
                        <button
                          type="button"
                          onClick={() =>
                            setInspectRival({
                              driverName: d.name,
                              carModelId: d.carModelId,
                              carName: d.carName,
                              color: d.color,
                              hp: d.hp,
                              targetEt: d.targetEt,
                              targetTrapKmh: d.targetTrapKmh,
                              tuningSummary: d.tuningSummary,
                            })
                          }
                          className="ml-2 shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-sky-300 hover:bg-slate-700"
                        >
                          Kortti
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* 4-TIER SERIES SELECTOR (2 OPEN PER TIER) */
        <div className="space-y-4">
          {([1, 2, 3, 4] as const).map((tier) => {
            const unlocked = isKukonkoivuTierUnlocked(tier, completedSeries);
            const tierSeries = KUKONKOIVU_SERIES.filter((s) => s.tier === tier);
            return (
              <div
                key={tier}
                className={`rounded-2xl border p-3.5 ${
                  unlocked
                    ? 'border-slate-800 bg-slate-900/90'
                    : 'border-slate-800/50 bg-slate-950/50 opacity-65'
                }`}
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="font-comic text-lg tracking-wider text-amber-300">
                    TASO {tier} {unlocked ? '' : '🔒 (Läpäise edellisen tason molemmat sarjat)'}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {tierSeries.map((ser) => {
                    const done = completedSeries.includes(ser.id);
                    const elig =
                      activeCar && activeSpecs
                        ? checkKukonkoivuEligibility(ser, activeCar, activeSpecs)
                        : { eligible: false, reason: 'Valitse auto tallista.' };
                    return (
                      <div
                        key={ser.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-comic text-xl text-white">{ser.name}</h3>
                            {done ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" /> LÄPÄISTY
                              </span>
                            ) : !unlocked ? (
                              <Lock className="h-4 w-4 text-slate-500" />
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-400">{ser.subtitle}</p>
                          <div className="mt-2 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-bold text-amber-200">
                            📋 {ser.rulesText}
                          </div>
                          <div className="mt-2 text-[11px] font-bold text-emerald-300">
                            🏆 Palkinto: {ser.prizeCash.toLocaleString('fi-FI')} € +{' '}
                            {done
                              ? getCarModel(ser.secretCarModelId).name
                              : 'Salainen erikoisajoneuvo ??? (+1 tallipaikka)'}
                          </div>
                        </div>

                        <div className="mt-3">
                          {unlocked && !elig.eligible && (
                            <div className="mb-2 text-[11px] font-bold text-red-300">
                              ⚠ {elig.reason}
                            </div>
                          )}
                          <button
                            type="button"
                            disabled={!unlocked || !elig.eligible}
                            onClick={() => startTournament(ser.id)}
                            className="w-full rounded-xl bg-amber-400 py-2 text-xs font-black uppercase tracking-wider text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                          >
                            {!unlocked
                              ? 'Lukittu'
                              : done
                                ? 'Aja turnaus uudelleen (32 kuskia)'
                                : 'Ilmoittaudu turnaukseen (32 kuskia)'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PitTuningModal open={pitOpen} onClose={() => setPitOpen(false)} />
      <RivalCarCardModal rival={inspectRival} onClose={() => setInspectRival(null)} />
    </LocationShell>
  );
}
