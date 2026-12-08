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
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';
import { PitTuningModal } from '../PitTuningModal';
import { RivalCarCardModal, RivalCardData } from '../RivalCarCardModal';
import { LocationShell } from './LocationShell';

const KUKONKOIVU_ROUND_NAMES_EN = [
  'Round 1 (32 drivers)',
  'Round of 16 (16 drivers)',
  'Quarterfinals (8 drivers)',
  'Semifinals (4 drivers)',
  'FINAL (2 drivers)',
];

const KUKONKOIVU_SERIES_EN: Record<
  string,
  { name: string; subtitle: string; rulesText: string }
> = {
  kk_kasari: {
    name: '80s Steel Throwdown',
    subtitle: 'Industrial straight for 1980s and older steel classics',
    rulesText: 'Model year ≤ 1989 • Max 400 hp • No dragsters',
  },
  kk_fwd: {
    name: 'FWD Fury',
    subtitle: 'Front-wheel drive only — who can put the power down?',
    rulesText: 'FWD only • Max 420 hp',
  },
  kk_autobahn: {
    name: "Autobahn 90's",
    subtitle: '90s German machines battling down the Kukonkoivu straight',
    rulesText: 'Germany • Model year 1990–1999 • Max 550 hp',
  },
  kk_jdm: {
    name: 'JDM Midnight',
    subtitle: '90s Japanese turbo legends under the industrial lights',
    rulesText: 'Japan • Model year 1990–1999 • Max 600 hp',
  },
  kk_awd: {
    name: 'AWD Rally Launch',
    subtitle: 'Brutal all-wheel-drive launch acceleration',
    rulesText: 'AWD only • Max 700 hp',
  },
  kk_usa: {
    name: 'American Iron',
    subtitle: 'American muscle and big V8s going head-to-head',
    rulesText: 'USA • Max 750 hp • No dragsters',
  },
  kk_ev: {
    name: 'Kukonkoivu High Voltage',
    subtitle: 'Silent electric rockets — instant torque decides it',
    rulesText: 'Electric vehicles (EV) only • Max 850 hp',
  },
  kk_outlaw: {
    name: 'Industrial Outlaw',
    subtitle: 'The premier Kukonkoivu series — ruthless top-tier street cars',
    rulesText: 'Street cars (no Top Fuel / Pro Mod) • Max 1,100 hp',
  },
};

function translateEligibilityReasonEn(reason: string): string {
  const hpMatch = reason.match(/(\d+) hv > max (\d+) hv/);
  if (hpMatch) {
    return `Your car has too much power (${hpMatch[1]} hp > max ${hpMatch[2]} hp). Lower boost/power in Pit Setup!`;
  }
  if (reason.includes('1989')) return 'Requires a street car from model year ≤ 1989!';
  if (reason.includes('FWD')) return 'Requires a front-wheel-drive (FWD) car!';
  if (reason.includes('saksalaisen')) return 'Requires a German car from 1990–1999!';
  if (reason.includes('japanilaisen')) return 'Requires a Japanese car from 1990–1999!';
  if (reason.includes('AWD')) return 'Requires an all-wheel-drive (AWD) car!';
  if (reason.includes('USA')) return 'Requires an American (USA) street car!';
  if (reason.includes('(EV)')) return 'Requires a full electric vehicle (EV)!';
  if (reason.includes('Dragsterit')) return 'Dragsters (Top Fuel / Pro Mod) are not allowed!';
  return reason;
}

export function KukonkoivuScreen() {
  const { tx, lang } = useI18n();
  const locale = lang === 'en' ? 'en-US' : 'fi-FI';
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

  const activeSeriesName =
    activeSeriesDef && lang === 'en'
      ? (KUKONKOIVU_SERIES_EN[activeSeriesDef.id]?.name ?? activeSeriesDef.name)
      : activeSeriesDef?.name;

  return (
    <LocationShell
      title="Kukonkoivu"
      subtitle={tx(
        'Teollisuusalueen 32 kuskin pudotushaasteet • Ei yleisöä, vain raaka vauhti!',
        '32-driver industrial knockout brackets • No crowds, just raw speed!'
      )}
      accentColor="#f59e0b"
      sceneImage="/scenes/vesivehmaa.jpg"
    >
      {/* Top Action Bar: Active Car + Pit-Stop Tuning Button */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-3">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
            {tx('Aktiivinen ajoneuvo', 'Active Vehicle')}
          </div>
          {activeCar && activeModel && activeSpecs ? (
            <div className="text-sm font-black text-white">
              {activeModel.name} ({activeModel.year}) •{' '}
              <span className="font-mono text-amber-300">
                {activeSpecs.hp} {tx('hv', 'hp')}
              </span>{' '}
              • <span className="text-slate-400">{activeModel.drivetrain}</span>
            </div>
          ) : (
            <div className="text-xs font-bold text-red-400">
              {tx('Ei aktiivista autoa!', 'No active car!')}
            </div>
          )}
        </div>
        {activeCar && (
          <button
            type="button"
            onClick={() => setPitOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-black text-amber-300 hover:bg-amber-500/25"
          >
            <Sliders className="h-4 w-4" />
            {tx('Varikkosäädöt', 'Pit Setup')}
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
                  {tx('Käynnissä oleva 32 kuskin turnaus', 'Active 32-Driver Tournament')}
                </div>
                <h2 className="font-comic text-2xl text-white">{activeSeriesName}</h2>
                <div className="text-xs font-bold text-slate-300">
                  {lang === 'en'
                    ? (KUKONKOIVU_ROUND_NAMES_EN[activeBracket.currentRound] ?? 'Tournament')
                    : (KUKONKOIVU_ROUND_NAMES[activeBracket.currentRound] ?? 'Turnaus')}
                </div>
              </div>
              <button
                type="button"
                onClick={abandonTournament}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                {tx('Keskeytä / Palaa listaan', 'Abandon / Back to Series')}
              </button>
            </div>

            {activeBracket.wonTournament ? (
              <div className="mt-4 rounded-xl border-2 border-emerald-400 bg-emerald-950/60 p-4 text-center">
                <Trophy className="mx-auto h-10 w-10 text-amber-400" />
                <div className="mt-1 font-comic text-2xl text-emerald-300">
                  {tx('TURNAUSVOITTO!', 'TOURNAMENT VICTORY!')} ({activeSeriesName})
                </div>
                <p className="mt-1 text-xs font-bold text-emerald-100">
                  {tx(
                    'Palkintoraha, pokaali, Onnenpyörä sekä salainen erikoisajoneuvo toimitettu talliisi!',
                    'Prize cash, trophy, Prize Wheel spin, and a secret special vehicle have been delivered to your garage!'
                  )}
                </p>
                <button
                  type="button"
                  onClick={abandonTournament}
                  className="mt-3 rounded-xl bg-emerald-400 px-5 py-2 text-xs font-black uppercase text-slate-950 hover:bg-emerald-300"
                >
                  {tx('Palaa haastesarjoihin', 'Back to Challenge Series')}
                </button>
              </div>
            ) : activeBracket.eliminated ? (
              <div className="mt-4 rounded-xl border-2 border-red-500/60 bg-red-950/60 p-4 text-center">
                <XCircle className="mx-auto h-10 w-10 text-red-400" />
                <div className="mt-1 font-comic text-2xl text-red-300">
                  {tx('PUTOSIT TURNAUKSESTA!', 'ELIMINATED FROM TOURNAMENT!')}
                </div>
                <p className="mt-1 text-xs font-bold text-red-100">
                  {tx(
                    'Kukonkoivulla yksikin tappio pudottaa ulos. Säädä autoa ja yritä uudelleen!',
                    'At Kukonkoivu, a single loss knocks you out. Tune your car and try again!'
                  )}
                </p>
                <button
                  type="button"
                  onClick={abandonTournament}
                  className="mt-3 rounded-xl bg-amber-400 px-5 py-2 text-xs font-black uppercase text-slate-950 hover:bg-amber-300"
                >
                  {tx('Palaa haastesarjoihin', 'Back to Challenge Series')}
                </button>
              </div>
            ) : nextOpponent ? (
              <div className="mt-4 rounded-xl border border-slate-700 bg-slate-950/80 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-black uppercase text-sky-400">
                      {tx('Seuraava vastustajasi', 'Your Next Opponent')}
                    </div>
                    <div className="text-base font-black text-white">{nextOpponent.name}</div>
                    <div className="text-xs font-bold text-slate-300">
                      {getCarModel(nextOpponent.carModelId).name} • ~{nextOpponent.hp} {tx('hv', 'hp')} •{' '}
                      {tx('Arvio ET', 'Est. ET')} {nextOpponent.targetEt.toFixed(2)} s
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
                      <Eye className="h-3.5 w-3.5" /> {tx('Autokortti', 'Car Card')}
                    </button>
                    <button
                      type="button"
                      onClick={() => startMatch()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black uppercase text-slate-950 shadow-lg hover:bg-emerald-400"
                    >
                      <Flag className="h-4 w-4" /> {tx('Aja lähtö!', 'Race Now!')}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Current Round Matchups Bracket Grid */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="mb-2 text-xs font-black uppercase tracking-wider text-slate-400">
              {tx(
                'Kierroksen parit (klikkaa vastustajaa nähdäksesi autokortin)',
                'Round Matchups (click an opponent to view their car card)'
              )}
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
                        <span className="text-[10px] text-slate-400">
                          ({d.hp} {tx('hv', 'hp')})
                        </span>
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
                          {tx('Kortti', 'Card')}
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
                    {tx('TASO', 'TIER')} {tier}{' '}
                    {unlocked
                      ? ''
                      : tx(
                          '🔒 (Läpäise edellisen tason molemmat sarjat)',
                          '🔒 (Complete both series in the previous tier)'
                        )}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {tierSeries.map((ser) => {
                    const done = completedSeries.includes(ser.id);
                    const serEn = KUKONKOIVU_SERIES_EN[ser.id];
                    const serName = lang === 'en' && serEn ? serEn.name : ser.name;
                    const serSubtitle = lang === 'en' && serEn ? serEn.subtitle : ser.subtitle;
                    const serRules = lang === 'en' && serEn ? serEn.rulesText : ser.rulesText;
                    const rawElig =
                      activeCar && activeSpecs
                        ? checkKukonkoivuEligibility(ser, activeCar, activeSpecs)
                        : { eligible: false, reason: tx('Valitse auto tallista.', 'Select a car from your garage.') };
                    const eligReason =
                      rawElig.reason && lang === 'en'
                        ? translateEligibilityReasonEn(rawElig.reason)
                        : rawElig.reason;
                    return (
                      <div
                        key={ser.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-comic text-xl text-white">{serName}</h3>
                            {done ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" /> {tx('LÄPÄISTY', 'COMPLETED')}
                              </span>
                            ) : !unlocked ? (
                              <Lock className="h-4 w-4 text-slate-500" />
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-400">{serSubtitle}</p>
                          <div className="mt-2 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-bold text-amber-200">
                            📋 {serRules}
                          </div>
                          <div className="mt-2 text-[11px] font-bold text-emerald-300">
                            🏆 {tx('Palkinto:', 'Prize:')} {ser.prizeCash.toLocaleString(locale)} € +{' '}
                            {done
                              ? getCarModel(ser.secretCarModelId).name
                              : tx(
                                  'Salainen erikoisajoneuvo ??? (+1 tallipaikka)',
                                  'Secret special vehicle ??? (+1 garage slot)'
                                )}
                          </div>
                        </div>

                        <div className="mt-3">
                          {unlocked && !rawElig.eligible && (
                            <div className="mb-2 text-[11px] font-bold text-red-300">
                              ⚠ {eligReason}
                            </div>
                          )}
                          <button
                            type="button"
                            disabled={!unlocked || !rawElig.eligible}
                            onClick={() => startTournament(ser.id)}
                            className="w-full rounded-xl bg-amber-400 py-2 text-xs font-black uppercase tracking-wider text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                          >
                            {!unlocked
                              ? tx('Lukittu', 'Locked')
                              : done
                                ? tx('Aja turnaus uudelleen (32 kuskia)', 'Replay Tournament (32 drivers)')
                                : tx('Ilmoittaudu turnaukseen (32 kuskia)', 'Enter Tournament (32 drivers)')}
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
