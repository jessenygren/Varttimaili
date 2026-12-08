import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Gauge,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { getCarModel } from '../data/cars';
import { getEngineSwap } from '../data/engines';
import {
  buildLeaderboardTop10,
  fetchSharedLeaderboardWithStatus,
  LeaderboardCategory,
  PublicLeaderboardEntry,
  removeMyEntriesFromSharedLeaderboard,
  submitCarToSharedLeaderboard,
} from '../data/leaderboard';
import {
  EXHAUST_PARTS,
  FUEL_GRADES,
  GEARBOX_PARTS,
  INDUCTION_PARTS,
  MACHINING_OPTIONS,
  NOS_PARTS,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../data/parts';
import { computeCarSpecs } from '../engine/carSpecs';
import { DATA_TRANSLATIONS_EN } from '../i18n/dataTranslationsEn';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';
import { CarClassBadge } from './CarClassBadge';
import { CarSideArt } from './art/CarSideArt';
import { RivalAvatar } from './art/RivalAvatar';

function LeaderboardCarDetailCard({
  entry,
  onBack,
  onClose,
}: {
  entry: PublicLeaderboardEntry & { rank?: number };
  onBack: () => void;
  onClose: () => void;
}) {
  const { lang, tx } = useI18n();
  const locPart = (name: string) => (lang === 'en' ? (DATA_TRANSLATIONS_EN[name] ?? name) : name);
  const car = entry.car;
  const model = getCarModel(car.modelId);
  const specs = computeCarSpecs(car);
  const swap = getEngineSwap(car.swappedEngineId);
  const isEv = specs.effectiveEngineType === 'electric';

  const inductionName = locPart(
    INDUCTION_PARTS.find((p) => p.id === car.parts.induction)?.name ?? car.parts.induction
  );
  const exhaustName = locPart(
    EXHAUST_PARTS.find((p) => p.id === car.parts.exhaust)?.name ?? car.parts.exhaust
  );
  const gearboxName = locPart(
    GEARBOX_PARTS.find((p) => p.id === car.parts.gearbox)?.name ?? car.parts.gearbox
  );
  const tiresName = locPart(
    TIRE_PARTS.find((p) => p.id === car.parts.tires)?.name ?? car.parts.tires
  );
  const weightName = locPart(
    WEIGHT_PARTS.find((p) => p.id === car.parts.weight)?.name ?? car.parts.weight
  );
  const nosName = locPart(NOS_PARTS.find((p) => p.id === car.parts.nos)?.name ?? car.parts.nos);

  const partRows: Array<{ label: string; value: string; isStock: boolean }> = [
    ...(swap
      ? [{ label: tx('Moottoriswap', 'Engine Swap'), value: locPart(swap.name), isStock: false }]
      : []),
    { label: tx('Ahdin / Imu', 'Induction'), value: inductionName, isStock: car.parts.induction === 'na' },
    { label: tx('Putkisto', 'Exhaust'), value: exhaustName, isStock: car.parts.exhaust === 'pipe_20' },
    { label: tx('Vaihteisto', 'Gearbox'), value: gearboxName, isStock: car.parts.gearbox === 'stock' },
    { label: tx('Renkaat', 'Tires'), value: tiresName, isStock: car.parts.tires === 'street' },
    { label: tx('Kevennys', 'Weight'), value: weightName, isStock: car.parts.weight === 'stock' },
    { label: tx('Ilokaasu (NOS)', 'Nitrous (NOS)'), value: nosName, isStock: car.parts.nos === 'none' },
  ];

  const machiningNames = car.machining
    .map((mId) => MACHINING_OPTIONS.find((m) => m.id === mId)?.name)
    .filter((n): n is string => Boolean(n))
    .map(locPart);

  return (
    <div className="space-y-4">
      {/* Top Bar with Back + Close */}
      <div className="flex items-start justify-between gap-3 border-b-2 border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="comic-btn flex h-9 items-center gap-1 rounded-xl bg-slate-800 px-2.5 text-xs font-black text-amber-300 hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Top 10</span>
          </button>
          <RivalAvatar
            archetype={entry.avatar}
            bg={entry.avatarBg}
            seed={entry.driverNickname}
            size={42}
          />
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {tx('Leaderboard • Autokortti', 'Leaderboard • Car Card')}
              </span>
              <CarClassBadge carClass={specs.carClass} pi={specs.pi} size="xs" />
            </div>
            <h2 className="mt-0.5 font-comic text-2xl tracking-wide text-white">
              {model.name} ({model.year})
            </h2>
            <div className="text-[11px] font-bold text-slate-400">
              {tx('Kuljettaja', 'Driver')}:{' '}
              <span className="text-amber-300">{entry.driverNickname}</span> • {model.drivetrain} •{' '}
              {isEv
                ? `⚡ ${tx('Sähkö', 'EV')} (${specs.gears}-${tx('v', 'spd')})`
                : `${specs.gears}-${tx('v', 'spd')} • ${FUEL_GRADES[car.fuelGrade]?.id ?? car.fuelGrade}`}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={tx('Sulje', 'Close')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-slate-300 hover:bg-red-500 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Visual Car Showcase (with ALL cosmetics!) + Performance Record */}
      <div className="grid gap-3 sm:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-950 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 p-4">
          <CarSideArt
            modelId={car.modelId}
            color={car.color}
            rustLevel={car.rustLevel ?? 0}
            windowTint={car.windowTint ?? 'none'}
            headlightType={car.headlightType ?? 'halogen'}
            liveryWrap={car.liveryWrap ?? 'none'}
            customWheelStyle={car.customWheelStyle ?? 'stock'}
            customWheelColor={car.customWheelColor}
            className="h-28 w-64"
          />
          <div className="mt-2 flex flex-wrap justify-center gap-1.5 font-mono text-[11px] font-black">
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-amber-300">
              {specs.hp} {tx('hv', 'hp')}
            </span>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-sky-300">
              {specs.torqueNm} Nm
            </span>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-white">
              {specs.weightKg} kg
            </span>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-emerald-300">
              {specs.grip.toFixed(2)} G
            </span>
          </div>
        </div>

        {/* Recorded Performance Stats: Quarter Mile, Top Speed, Wins & Losses */}
        <div className="grid grid-cols-2 gap-2">
          <div className="comic-panel p-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              {tx('⏱️ Varttimaili (402 m)', '⏱️ Quarter Mile (402 m)')}
            </div>
            <div className="mt-0.5 font-mono text-xl font-black text-amber-400">
              {entry.bestEt ? `${entry.bestEt.toFixed(3)} s` : '—'}
            </div>
            <div className="font-mono text-[11px] font-bold text-slate-400">
              {tx('Loppunopeus', 'Trap Speed')}: {car.bestTrapKmh ? `${car.bestTrapKmh} km/h` : '—'}
            </div>
          </div>

          <div className="comic-panel p-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              {tx('🚀 Huippunopeus', '🚀 Top Speed')}
            </div>
            <div className="mt-0.5 font-mono text-xl font-black text-sky-400">
              {entry.topSpeedKmh > 0 ? `${entry.topSpeedKmh} km/h` : '—'}
            </div>
            <div className="font-mono text-[11px] font-bold text-slate-400">
              {tx('Mitattu huippu', 'Recorded Peak')}
            </div>
          </div>

          <div className="comic-panel p-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              {tx('🏆 Voitot', '🏆 Wins')}
            </div>
            <div className="mt-0.5 font-mono text-xl font-black text-emerald-400">
              {entry.wins}
            </div>
            <div className="font-mono text-[11px] font-bold text-slate-400">
              {tx('Voitettuja lähtöjä', 'Races Won')}
            </div>
          </div>

          <div className="comic-panel p-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              {tx('❌ Häviöt', '❌ Losses')}
            </div>
            <div className="mt-0.5 font-mono text-xl font-black text-rose-400">
              {entry.losses}
            </div>
            <div className="font-mono text-[11px] font-bold text-slate-400">
              {tx('Lähdöt yht', 'Total Runs')}: {Math.max(car.racesRun, entry.wins + entry.losses)}
            </div>
          </div>
        </div>
      </div>

      {/* Installed Parts & Machining */}
      <div>
        <div className="mb-2 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
          <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{tx('Auton tämänhetkiset osat & tekniikka', 'Current Parts & Setup')}</span>
        </div>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {partRows.map((row) => (
            <div
              key={row.label}
              className={`rounded-xl border-2 px-3 py-2 text-xs ${
                row.isStock
                  ? 'border-slate-800 bg-slate-900/50 text-slate-400'
                  : 'border-slate-950 bg-slate-900 text-white shadow-[2px_2px_0_#020617]'
              }`}
            >
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                {row.label}
              </div>
              <div className={`font-bold ${row.isStock ? 'text-slate-400' : 'text-emerald-300'}`}>
                {row.value}
              </div>
            </div>
          ))}
        </div>

        {machiningNames.length > 0 && (
          <div className="mt-2 rounded-xl border-2 border-slate-950 bg-purple-950/35 px-3 py-2 text-xs">
            <div className="text-[10px] font-black uppercase tracking-wider text-purple-300">
              {tx('Koneistukset & ECU', 'Machining & ECU')}
            </div>
            <div className="mt-0.5 font-bold text-purple-100">{machiningNames.join(' • ')}</div>
          </div>
        )}
      </div>
    </div>
  );
}

export function LeaderboardModal() {
  const { lang, tx } = useI18n();
  const leaderboardOpen = useGameStore((s) => s.leaderboardOpen);
  const setLeaderboardOpen = useGameStore((s) => s.setLeaderboardOpen);
  const leaderboardOptIn = useGameStore((s) => s.leaderboardOptIn);
  const setLeaderboardOptIn = useGameStore((s) => s.setLeaderboardOptIn);
  const playerNickname = useGameStore((s) => s.playerNickname);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const cars = useGameStore((s) => s.cars);

  const [category, setCategory] = useState<LeaderboardCategory>('quarter_mile');
  const [sharedEntries, setSharedEntries] = useState<PublicLeaderboardEntry[]>([]);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<(PublicLeaderboardEntry & { rank: number }) | null>(
    null
  );

  // Opt-in flow inside LeaderboardModal (when opened from Home by non-member)
  const [nickInput, setNickInput] = useState(playerNickname);
  const [confirmJoinOpen, setConfirmJoinOpen] = useState(false);
  const [nickError, setNickError] = useState<string | null>(null);

  const refreshBoard = async () => {
    setLoading(true);
    try {
      // If opted in, push latest cars securely before fetching
      if (leaderboardOptIn && playerNickname.trim()) {
        for (const c of cars) {
          await submitCarToSharedLeaderboard(c, playerNickname, playerAvatar, playerAvatarBg);
        }
      }
      const { entries, online } = await fetchSharedLeaderboardWithStatus();
      setSharedEntries(entries);
      setApiOnline(online);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (leaderboardOpen) {
      setSelectedEntry(null);
      setNickInput(playerNickname);
      setConfirmJoinOpen(false);
      setNickError(null);
      void refreshBoard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaderboardOpen, leaderboardOptIn]);

  const top10 = useMemo(
    () =>
      buildLeaderboardTop10(category, {
        sharedEntries,
        playerCars: cars,
        playerNickname,
        playerAvatar,
        playerAvatarBg,
        leaderboardOptIn,
      }),
    [category, sharedEntries, cars, playerNickname, playerAvatar, playerAvatarBg, leaderboardOptIn]
  );

  if (!leaderboardOpen) return null;

  const handleClose = () => {
    setSelectedEntry(null);
    setLeaderboardOpen(false);
  };

  const handleCheckJoin = (checked: boolean) => {
    if (!checked) {
      setConfirmJoinOpen(false);
      return;
    }
    if (!nickInput.trim() || nickInput.trim().length < 2) {
      setNickError(
        tx(
          'Anna vähintään 2 merkin lempinimi ennen liittymistä!',
          'Enter a nickname of at least 2 characters before joining!'
        )
      );
      return;
    }
    setNickError(null);
    setConfirmJoinOpen(true);
  };

  const handleConfirmJoin = async () => {
    const cleanNick = nickInput.trim();
    setLeaderboardOptIn(true, cleanNick);
    setConfirmJoinOpen(false);
    for (const c of cars) {
      await submitCarToSharedLeaderboard(c, cleanNick, playerAvatar, playerAvatarBg);
    }
    const { entries, online } = await fetchSharedLeaderboardWithStatus();
    setSharedEntries(entries);
    setApiOnline(online);
  };

  const handleLeaveLeaderboard = async () => {
    setLeaderboardOptIn(false);
    await removeMyEntriesFromSharedLeaderboard();
    const { entries, online } = await fetchSharedLeaderboardWithStatus();
    setSharedEntries(entries);
    setApiOnline(online);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Varttimaili Leaderboard Top 10"
      onClick={handleClose}
    >
      <div
        className="comic-card relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto bg-[#151c2b] p-4 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {selectedEntry ? (
          <LeaderboardCarDetailCard
            entry={selectedEntry}
            onBack={() => setSelectedEntry(null)}
            onClose={handleClose}
          />
        ) : (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b-2 border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-amber-400 text-slate-950 shadow-[2px_2px_0_#020617]">
                  <Trophy className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h1 className="font-comic text-2xl tracking-wider text-amber-400 sm:text-3xl">
                    🏆 VARTTIMAILI LEADERBOARD — TOP 10
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-300">
                    <span>
                      {tx(
                        'Klikkaa autoa nähdäksesi sen ulkonäön, osat ja tilastot!',
                        'Click any car to view its appearance, parts, and stats!'
                      )}
                    </span>
                    {apiOnline === true && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-black text-emerald-300">
                        🟢 LIVE
                      </span>
                    )}
                    {apiOnline === false && (
                      <span className="rounded bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] font-black text-red-300">
                        {tx('⚠️ Ei yhteyttä palvelimeen', '⚠️ Server offline')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void refreshBoard()}
                  disabled={loading}
                  title={tx('Päivitä lista', 'Refresh leaderboard')}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label={tx('Sulje Leaderboard', 'Close Leaderboard')}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-slate-200 hover:bg-red-500 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Opt-In Status / Join Banner */}
            {leaderboardOptIn ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-3 py-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-200">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    {lang === 'en' ? (
                      <>
                        You are on the Leaderboards as{' '}
                        <strong className="text-white">&ldquo;{playerNickname}&rdquo;</strong> (your
                        full name is never shown).
                      </>
                    ) : (
                      <>
                        Olet mukana Leaderboardeilla lempinimellä{' '}
                        <strong className="text-white">&ldquo;{playerNickname}&rdquo;</strong> (koko
                        nimeäsi ei näytetä).
                      </>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLeaveLeaderboard()}
                  className="rounded-lg border border-red-500/40 bg-red-950/60 px-2.5 py-1 text-[11px] font-black text-red-200 hover:bg-red-900"
                >
                  {tx('Poistu listalta', 'Leave Leaderboard')}
                </button>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border-2 border-amber-400/50 bg-amber-950/35 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 font-black text-amber-300">
                    <input
                      type="checkbox"
                      checked={confirmJoinOpen}
                      onChange={(e) => handleCheckJoin(e.target.checked)}
                      className="h-4 w-4 accent-amber-400"
                    />
                    <span>
                      {tx('Liity Leaderboardeille (vapaaehtoinen)', 'Join Leaderboards (optional)')}
                    </span>
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={nickInput}
                    onChange={(e) => {
                      setNickInput(e.target.value);
                      if (nickError) setNickError(null);
                    }}
                    placeholder={tx('Lempinimesi...', 'Your nickname...')}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-white outline-none focus:border-amber-400"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-300">
                  {tx(
                    'Leaderboardeilla näkyy vain antamasi lempinimi (ei koko nimeäsi) sekä autojesi ennätykset.',
                    'Only your nickname (never your full name) and your cars’ records are shown on the Leaderboards.'
                  )}
                </p>
                {nickError && <div className="mt-1 font-bold text-red-300">⚠️ {nickError}</div>}

                {confirmJoinOpen && (
                  <div className="mt-2.5 rounded-xl border-2 border-amber-400 bg-slate-950/90 p-3">
                    <div className="flex items-start gap-2 text-amber-100">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                      <div>
                        <div className="font-black text-amber-300">
                          {tx(
                            'Vahvista liittyminen Leaderboardeille',
                            'Confirm Joining the Leaderboards'
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px]">
                          {lang === 'en' ? (
                            <>
                              I understand that my nickname{' '}
                              <strong className="text-white">&ldquo;{nickInput.trim()}&rdquo;</strong>{' '}
                              and my cars’ details will be publicly visible. My full name will not
                              be shown. Do you want to join?
                            </>
                          ) : (
                            <>
                              Ymmärrän, että lempinimeni{' '}
                              <strong className="text-white">&ldquo;{nickInput.trim()}&rdquo;</strong>{' '}
                              ja autojeni tiedot tulevat kaikille näkyviksi. Koko nimeäni ei näytetä.
                              Haluatko liittyä?
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleConfirmJoin()}
                        className="comic-btn flex-1 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-emerald-300"
                      >
                        {tx('✅ Kyllä, liity!', '✅ Yes, Join!')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmJoinOpen(false)}
                        className="comic-btn flex-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-black text-slate-200 hover:bg-slate-700"
                      >
                        {tx('❌ Ei', '❌ No')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Category Tabs (5 categories including Distance & Highest HP) */}
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              <button
                type="button"
                onClick={() => setCategory('quarter_mile')}
                className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-black ${
                  category === 'quarter_mile'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Timer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tx('1/4 maili', '1/4 Mile')}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory('top_speed')}
                className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-black ${
                  category === 'top_speed'
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Gauge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tx('Huippunopeus', 'Top Speed')}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory('most_wins')}
                className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-black ${
                  category === 'most_wins'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tx('Voitot', 'Most Wins')}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory('longest_distance')}
                className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-black ${
                  category === 'longest_distance'
                    ? 'bg-purple-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <span aria-hidden="true">🛣️</span>
                <span className="truncate">{tx('Pisin matka', 'Distance')}</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory('highest_hp')}
                className={`comic-btn col-span-2 flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-black sm:col-span-1 ${
                  category === 'highest_hp'
                    ? 'bg-rose-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <span aria-hidden="true">⚡</span>
                <span className="truncate">{tx('Tehokkain', 'Most HP')}</span>
              </button>
            </div>

            {/* Top 10 List: n - <Auto> - <Kuljettajan lempinimi> */}
            <div className="mt-3 space-y-1.5">
              {top10.length === 0 ? (
                <div className="comic-panel flex flex-col items-center justify-center gap-2 py-8 text-center">
                  <Trophy className="h-8 w-8 text-slate-500" aria-hidden="true" />
                  <div className="font-comic text-xl tracking-wide text-slate-300">
                    {tx('Ei vielä tuloksia tässä kategoriassa', 'No results in this category yet')}
                  </div>
                  <p className="max-w-sm text-xs text-slate-400">
                    {leaderboardOptIn
                      ? tx(
                          'Aja ensimmäinen varttimaili Vesivehmaalla tai huippunopeusveto Nelostiellä — nimesi nousee heti #1-paikalle!',
                          'Run your first quarter-mile at Vesivehmaa or top-speed pull on Highway E75 — your name will jump straight to #1!'
                        )
                      : tx(
                          'Leaderboard on vielä tyhjä. Liity mukaan yllä olevasta valinnasta ja tee ensimmäinen virallinen ennätys!',
                          'The leaderboard is still empty. Opt in above and set the first official record!'
                        )}
                  </p>
                </div>
              ) : (
                top10.map((entry) => {
                const rankBadgeClass =
                  entry.rank === 1
                    ? 'bg-amber-400 text-slate-950'
                    : entry.rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : entry.rank === 3
                        ? 'bg-orange-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300';

                const metricLabel =
                  category === 'quarter_mile'
                    ? `${entry.bestEt?.toFixed(3)} s`
                    : category === 'top_speed'
                      ? `${entry.topSpeedKmh} km/h`
                      : category === 'longest_distance'
                        ? `${(entry.totalDistanceKm ?? 0).toFixed(1)} km`
                        : category === 'highest_hp'
                          ? `${entry.peakHp ?? 0} ${tx('hv', 'hp')}`
                          : tx(
                              `${entry.wins} voittoa`,
                              `${entry.wins} ${entry.wins === 1 ? 'win' : 'wins'}`
                            );

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedEntry(entry)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border-2 px-3 py-2.5 text-left transition hover:scale-[1.005] ${
                      entry.isPlayer
                        ? 'border-amber-400 bg-amber-950/45 shadow-[2px_2px_0_#020617]'
                        : 'border-slate-950 bg-slate-900/90 hover:border-slate-700 hover:bg-slate-800/90'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-950 font-mono text-xs font-black ${rankBadgeClass}`}
                      >
                        {entry.rank}
                      </span>
                      <div className="min-w-0 truncate text-xs sm:text-sm">
                        <span className="font-mono font-black text-slate-400">{entry.rank} - </span>
                        <span className="font-black text-white">{entry.carName}</span>
                        <span className="font-bold text-slate-400"> - </span>
                        <span className="font-black text-amber-300">{entry.driverNickname}</span>
                        {entry.isPlayer && (
                          <span className="ml-1.5 rounded bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                            {tx('SINÄ', 'YOU')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-xs font-black text-emerald-300 sm:text-sm">
                        {metricLabel}
                      </span>
                      <span className="hidden rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 sm:inline">
                        {tx('Tiedot →', 'Details →')}
                      </span>
                    </div>
                  </button>
                );
              })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
