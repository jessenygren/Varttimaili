import { useRef, useState } from 'react';
import {
  Beer,
  Calendar,
  Car,
  Fuel,
  Globe,
  HelpCircle,
  ListChecks,
  Map,
  Moon,
  RotateCcw,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getCalendarDateInfo, getEventForDay, TIME_OF_DAY_INFO } from '../data/calendar';
import { getCarModel } from '../data/cars';
import { DIVISIONS } from '../data/divisions';
import { WEATHER_DATA } from '../data/world';
import { audioEngine } from '../engine/audioEngine';
import { checkDivisionEligibility } from '../engine/carRating';
import { computeCarSpecs } from '../engine/carSpecs';
import { useI18n } from '../i18n/translations';
import { getCarBrokenReason, useGameStore } from '../store/useGameStore';
import { CarClassBadge } from './CarClassBadge';
import { RivalAvatar } from './art/RivalAvatar';

export function TopStatusBar() {
  const money = useGameStore((s) => s.money);
  const playerName = useGameStore((s) => s.playerName);
  const leaderboardOptIn = useGameStore((s) => s.leaderboardOptIn);
  const setLeaderboardOpen = useGameStore((s) => s.setLeaderboardOpen);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const setProfileOpen = useGameStore((s) => s.setProfileOpen);
  const day = useGameStore((s) => s.day);
  const seasonEndDay = useGameStore((s) => s.seasonEndDay);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const prestigeLevel = useGameStore((s) => s.prestigeLevel);
  const raceInSeason = useGameStore((s) => s.raceInSeason);
  const fiilis = useGameStore((s) => s.fiilis);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const muted = useGameStore((s) => s.muted);
  const currentLocation = useGameStore((s) => s.currentLocation);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);
  const setLocation = useGameStore((s) => s.setLocation);
  const setGarageTab = useGameStore((s) => s.setGarageTab);
  const setCalendarOpen = useGameStore((s) => s.setCalendarOpen);
  const setGuideOpen = useGameStore((s) => s.setGuideOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const openTodoList = useGameStore((s) => s.openTodoList);
  const unlockedAchievementsCount = useGameStore((s) => s.unlockedAchievements.length);
  const { t, tx } = useI18n();
  const weather = useGameStore((s) => s.weather);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);
  const [focusInfoOpen, setFocusInfoOpen] = useState(false);
  const [classInfoOpen, setClassInfoOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const resetCareer = useGameStore((s) => s.resetCareer);

  const dateInfo = getCalendarDateInfo(day);
  const todInfo = TIME_OF_DAY_INFO[timeOfDay];
  const todLabel =
    timeOfDay === 'morning'
      ? tx('Aamu', 'Morning')
      : timeOfDay === 'afternoon'
        ? tx('Päivä', 'Day')
        : timeOfDay === 'evening'
          ? tx('Ilta', 'Evening')
          : tx('Yö', 'Night');
  const todayEvent = getEventForDay(day);

  const resetDialogRef = useRef<HTMLDialogElement>(null);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const activeSpecs = activeCar ? computeCarSpecs(activeCar, WEATHER_DATA[weather]) : null;
  const brokenReason = getCarBrokenReason(activeCar, day);
  const fuelPct =
    activeCar && activeModel
      ? Math.round((activeCar.fuel / activeModel.fuelCapacity) * 100)
      : 0;
  const division = DIVISIONS[divisionIndex] ?? DIVISIONS[0];
  const activeEligibility = activeSpecs ? checkDivisionEligibility(activeSpecs, division) : null;
  const daysLeftInSeason = Math.max(0, (seasonEndDay || day + 20) - day);
  const deadlineEndDate = getCalendarDateInfo(seasonEndDay || day + 20).dateLabel;

  const handleToggleMute = () => {
    const next = !muted;
    toggleMute();
    audioEngine.setMuted(next);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b-[3px] border-slate-950 bg-[#1b2234] shadow-[0_4px_0_#020617] safe-top">
        <div className="hazard-strip h-1 w-full lg:h-1.5" />

        {/* ================= MOBILE / TABLET GAME RESOURCE HUD (< lg) ================= */}
        <div className="lg:hidden">
          {/* Row 1: VARTTIMAILI Logo Top-Left + Avatar + Cash + Focus | Top 10 + Date + Browser + Settings */}
          <div className="flex items-center justify-between gap-1.5 px-2 py-1.5 sm:px-3.5 sm:py-2">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              {/* VARTTIMAILI Logo Plaque in Top-Left Corner */}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setLocation('map');
                }}
                title={tx('Palaa Lahden kartalle', 'Back to Lahti Map')}
                className="flex h-9 shrink-0 cursor-pointer items-center rounded-xl border-2 border-slate-950 bg-amber-400 px-2 shadow-[2px_2px_0_#020617] -rotate-1 transition hover:bg-amber-300 active:translate-y-0.5 sm:h-11 sm:px-3"
              >
                <span className="font-comic text-sm leading-none tracking-wider text-slate-950 sm:text-xl">
                  VARTTIMAILI
                </span>
              </button>

              {/* Driver Avatar Button */}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setProfileOpen(true);
                }}
                aria-label={tx('Avaa kuskiprofiili', 'Open driver profile')}
                className="relative hidden h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-slate-950 bg-slate-800 shadow-[2px_2px_0_#020617] active:scale-95 xs:flex sm:flex sm:h-11 sm:w-11"
              >
                <RivalAvatar
                  archetype={playerAvatar}
                  bg={playerAvatarBg}
                  seed={playerName}
                  size={38}
                />
                {prestigeLevel > 0 && (
                  <span className="absolute -bottom-0.5 -right-0.5 rounded bg-fuchsia-400 px-1 text-[8px] font-black leading-tight text-slate-950">
                    P{prestigeLevel}
                  </span>
                )}
              </button>

              {/* Cash Resource Pill */}
              <div className="flex h-9 shrink-0 items-center gap-1 rounded-xl border-2 border-slate-950 bg-gradient-to-b from-emerald-400 to-emerald-500 px-2 font-mono text-[11px] font-black text-slate-950 shadow-[2px_2px_0_#020617] sm:h-11 sm:px-3 sm:text-sm">
                <span>{money.toLocaleString('fi-FI')} €</span>
              </div>

              {/* Focus Energy Pill */}
              <button
                type="button"
                onClick={() => {
                  setClassInfoOpen(false);
                  setMobileMenuOpen(false);
                  setFocusInfoOpen((v) => !v);
                }}
                aria-label={tx('Kuskin Fokus — klikkaa lisätietoja', 'Driver Focus — tap for details')}
                className={`flex h-9 shrink-0 items-center gap-0.5 rounded-xl border-2 border-slate-950 px-1.5 font-mono text-[11px] font-black shadow-[2px_2px_0_#020617] active:scale-95 sm:h-11 sm:px-2.5 sm:text-xs ${
                  fiilis >= 75
                    ? 'bg-emerald-950 text-emerald-300'
                    : fiilis >= 45
                      ? 'bg-slate-800 text-amber-300'
                      : 'bg-red-950 text-red-300'
                }`}
              >
                <Zap className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>{fiilis}%</span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Prominent Golden Top 10 Leaderboard Button */}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setLeaderboardOpen(true);
                }}
                aria-label="Top 10 Leaderboard"
                className="flex h-9 shrink-0 items-center gap-1 rounded-xl border-2 border-slate-950 bg-gradient-to-b from-amber-300 to-amber-500 px-2 text-[11px] font-black text-slate-950 shadow-[2px_2px_0_#020617] active:scale-95 sm:h-11 sm:px-3 sm:text-xs"
              >
                <Trophy className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>Top 10</span>
              </button>

              {/* Prominent Web Browser Pill */}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('pin');
                  setMobileMenuOpen(false);
                  setLocation(currentLocation === 'netti' ? 'map' : 'netti');
                }}
                aria-label={tx('Avaa verkkoselain (Netti)', 'Open Web Browser')}
                className={`relative flex h-9 items-center gap-1 rounded-xl border-2 border-slate-950 px-2 text-[11px] font-black shadow-[2px_2px_0_#020617] active:scale-95 sm:h-11 sm:px-3 sm:text-xs ${
                  currentLocation === 'netti'
                    ? 'bg-cyan-300 text-slate-950 ring-2 ring-white'
                    : 'bg-gradient-to-b from-cyan-400 to-sky-500 text-slate-950'
                }`}
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{tx('Netti', 'Browser')}</span>
                {pendingDeliveries.length > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-slate-950 bg-amber-400 px-0.5 text-[9px] font-black text-slate-950">
                    {pendingDeliveries.length}
                  </span>
                )}
              </button>

              {/* Settings Gear */}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setMobileMenuOpen(false);
                  setSettingsOpen(true);
                }}
                aria-label={tx('Asetukset', 'Settings')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-amber-300 shadow-[2px_2px_0_#020617] active:scale-95 sm:h-11 sm:w-11"
              >
                <Settings className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Row 2: Compact Telemetry, Date, Season & Direct To-Do Strip */}
          <div className="flex items-center justify-between gap-1.5 overflow-x-auto border-t border-slate-800/80 bg-[#121826] px-2 py-1 text-[11px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-3.5 sm:py-1.5 sm:text-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('pin');
                  setGarageTab('specs');
                  setLocation('sopenkorpi');
                }}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-800/90 px-2 py-0.5 font-bold text-slate-100 active:scale-95"
              >
                <Car className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span className="max-w-[115px] truncate sm:max-w-[160px]">
                  {activeModel ? activeModel.name : tx('Ei autoa', 'No car')}
                </span>
                {activeSpecs && (
                  <CarClassBadge carClass={activeSpecs.carClass} pi={activeSpecs.pi} size="xs" />
                )}
                {activeCar && (
                  <span
                    className={`font-mono text-[10px] font-black ${
                      fuelPct < 20
                        ? 'text-red-400'
                        : activeModel?.engineType === 'electric'
                          ? 'text-sky-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    ⛽ {fuelPct}%
                  </span>
                )}
              </button>

              {brokenReason && (
                <button
                  type="button"
                  onClick={() => setLocation('kujala')}
                  className="shrink-0 rounded-lg bg-red-600 px-2 py-0.5 text-[10px] font-black text-white"
                >
                  {tx('RIKKI!', 'BROKEN!')}
                </button>
              )}

              {drivingBanAlcohol && (
                <span className="flex shrink-0 items-center gap-0.5 rounded-lg bg-red-600 px-2 py-0.5 text-[10px] font-black text-white">
                  <Beer className="h-3 w-3" aria-hidden="true" />
                  {tx('Ajo-esto', 'DUI Ban')}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {/* Date & Time-of-Day Pill */}
              <button
                type="button"
                onClick={() => setCalendarOpen(true)}
                className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-950 px-2 py-0.5 font-mono text-[10px] font-black active:scale-95"
                style={{ backgroundColor: todInfo.badgeBg, color: todInfo.badgeText }}
              >
                <span>
                  {dateInfo.dateLabel} {todLabel}
                </span>
                {todayEvent && (
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-600 ring-1 ring-white" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setCalendarOpen(true)}
                className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-[10px] font-black active:scale-95 ${
                  daysLeftInSeason <= 2
                    ? 'bg-red-600 text-white'
                    : daysLeftInSeason <= 5
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-purple-600 text-white'
                }`}
              >
                <Trophy className="h-3 w-3" aria-hidden="true" />
                <span>
                  {daysLeftInSeason}{tx('pv', 'd')} ({raceInSeason}/{division.racesPerSeason})
                </span>
              </button>

              {/* Direct To-Do Button */}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  openTodoList();
                }}
                aria-label={tx('Avaa To-Do -lista', 'Open To-Do List')}
                className="flex shrink-0 items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-emerald-300 active:scale-95"
              >
                <ListChecks className="h-3 w-3" aria-hidden="true" />
                <span>To-Do ({unlockedAchievementsCount})</span>
              </button>
            </div>
          </div>

          {/* Collapse-Down Mobile Drawer (Profile, Division Limits, Top 10, Help, Audio, Reset) */}
          {mobileMenuOpen && (
            <div className="border-t-2 border-slate-950 bg-[#161d2d] p-2.5 shadow-2xl">
              {/* Division class limit info inside collapse-down */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setClassInfoOpen(true);
                }}
                className={`mb-2 flex w-full items-center justify-between rounded-xl border-2 border-slate-950 px-3 py-1.5 text-xs font-black ${
                  activeEligibility && !activeEligibility.allowed
                    ? 'bg-orange-500 text-slate-950'
                    : 'bg-slate-900 text-amber-300'
                }`}
              >
                <span>🏁 {division.shortName} luokkaraja:</span>
                <span className="font-mono">
                  {division.maxClass || division.maxHp
                    ? `Max ${division.maxClass} / ${division.maxHp} hv →`
                    : 'Avoin luokka →'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setProfileOpen(true);
                  }}
                  className="comic-btn flex min-h-[38px] items-center gap-2 rounded-xl bg-slate-800 px-2.5 py-1.5 font-black text-white"
                >
                  <RivalAvatar
                    archetype={playerAvatar}
                    bg={playerAvatarBg}
                    seed={playerName}
                    size={22}
                  />
                  <span className="truncate">{playerName}</span>
                </button>

                {leaderboardOptIn && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setLeaderboardOpen(true);
                    }}
                    className="comic-btn flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-2.5 py-1.5 font-black text-slate-950"
                  >
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                    <span>Top 10</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="comic-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-2.5 py-1.5 font-black text-slate-950"
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  <span>{t('settings')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setGuideOpen(true);
                  }}
                  className="comic-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-2.5 py-1.5 font-black text-amber-300"
                >
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{tx('Ohjeet & Patch', 'Guide & Patch')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="comic-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-2.5 py-1.5 font-black text-slate-200"
                >
                  {muted ? (
                    <>
                      <VolumeX className="h-4 w-4 text-red-400" aria-hidden="true" />
                      <span>{tx('Äänet pois', 'Sound off')}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span>{tx('Äänet päällä', 'Sound on')}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    resetDialogRef.current?.showModal();
                  }}
                  className="comic-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-red-950/80 px-2.5 py-1.5 font-black text-red-300"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{tx('Uusi ura', 'New Career')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Mobile Popovers for Fokus & Division Class Limits */}
          {focusInfoOpen && (
            <div className="border-t-2 border-slate-950 bg-[#161c2a] p-3 text-left text-xs text-slate-200 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="font-comic text-base tracking-wide text-amber-300">
                  ⚡ KUSKIN FOKUS ({fiilis} %)
                </span>
                <button
                  type="button"
                  onClick={() => setFocusInfoOpen(false)}
                  className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-black text-slate-300"
                >
                  ✕
                </button>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-slate-300">
                Korkea Fokus terävöittää reaktioaikaa (jopa <strong>-0,045 s</strong>) ja leventää
                vihreää vaihtoaluetta. Palautus: sauna, kahvi, ruoka, nukkuminen ja BTi-lehti.
              </p>
            </div>
          )}

          {classInfoOpen && (
            <div className="border-t-2 border-slate-950 bg-[#161c2a] p-3 text-left text-xs text-slate-200 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="font-comic text-base tracking-wide text-amber-300">
                  🏁 SARJOJEN LUOKKARAJAT
                </span>
                <button
                  type="button"
                  onClick={() => setClassInfoOpen(false)}
                  className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-black text-slate-300"
                >
                  ✕
                </button>
              </div>
              {activeSpecs && activeEligibility && !activeEligibility.allowed && (
                <div className="mt-1.5 rounded-lg border border-orange-500/60 bg-orange-950/70 p-2 text-[11px] font-bold text-orange-200">
                  ⚠️ {activeEligibility.reason}
                </div>
              )}
              <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]">
                {DIVISIONS.map((d) => (
                  <div
                    key={d.index}
                    className={`flex items-center justify-between rounded-lg px-2 py-1 ${
                      d.index === divisionIndex
                        ? 'border border-amber-400/70 bg-amber-500/20 font-black text-amber-200'
                        : 'bg-slate-900/80 text-slate-300'
                    }`}
                  >
                    <span>{d.shortName}</span>
                    <span className="font-mono">
                      {d.maxClass || d.maxHp ? `${d.maxClass}/${d.maxHp}hv` : 'Avoin'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ================= DESKTOP HEADER (lg and up) ================= */}
        <div className="mx-auto hidden max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-3 py-2 lg:flex">
          {/* Playful Comic Brand + Driver Badge + Money Sticker */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiClick('button');
                setLocation('map');
              }}
              title="Palaa Lahden kartalle"
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-0.5 shadow-[2px_2px_0_#020617] -rotate-1 transition hover:bg-amber-300 active:translate-y-0.5"
            >
              <span className="font-comic text-xl leading-none tracking-wider text-slate-950 sm:text-2xl">
                VARTTIMAILI
              </span>
            </button>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              title="Muokkaa omaa kuskia ja nimeä"
              className="comic-btn flex h-9 items-center gap-1.5 rounded-xl bg-slate-800 pl-1 pr-2.5 text-xs font-black text-white hover:bg-slate-700"
            >
              <RivalAvatar
                archetype={playerAvatar}
                bg={playerAvatarBg}
                seed={playerName}
                size={26}
              />
              <span className="max-w-[85px] truncate sm:max-w-[120px]">{playerName}</span>
            </button>
            <div className="flex items-center rounded-xl border-2 border-slate-950 bg-emerald-500 px-2.5 py-1 font-mono text-sm font-black text-slate-950 shadow-[2px_2px_0_#020617]">
              {money.toLocaleString('fi-FI')} €
            </div>
          </div>

          {/* Chunky Arcade Badges */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs sm:gap-2">
            {/* Active Car & Fuel/Battery — Clickable shortcut straight to Oma Talli -> Tiedot & Kunto */}
            <div className="flex items-center gap-1 rounded-xl border-2 border-slate-950 bg-slate-800 px-1.5 py-1 text-slate-100 shadow-[2px_2px_0_#020617]">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('pin');
                  setGarageTab('specs');
                  setLocation('sopenkorpi');
                }}
                title="Avaa auton tiedot & kunto omassa tallissa"
                className="flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-left transition hover:bg-slate-700"
              >
                <Car className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span className="max-w-[95px] truncate font-bold sm:max-w-[140px]">
                  {activeModel ? activeModel.name : 'Ei autoa'}
                </span>
                {activeSpecs && (
                  <CarClassBadge
                    carClass={activeSpecs.carClass}
                    pi={activeSpecs.pi}
                    size="xs"
                  />
                )}
                {activeCar && (
                  <span
                    className={`ml-1 flex items-center gap-0.5 font-mono text-[11px] font-black ${
                      fuelPct < 20
                        ? 'text-red-400'
                        : activeModel?.engineType === 'electric'
                          ? 'text-sky-300'
                          : 'text-emerald-300'
                    }`}
                    title={activeModel?.engineType === 'electric' ? 'Akun varaus' : 'Polttoaine'}
                  >
                    {activeModel?.engineType === 'electric' ? (
                      <Zap className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Fuel className="h-3 w-3" aria-hidden="true" />
                    )}
                    {fuelPct}%
                  </span>
                )}
              </button>
              {brokenReason && (
                <button
                  type="button"
                  onClick={() => setLocation('kujala')}
                  title={brokenReason}
                  className="ml-0.5 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white hover:bg-red-500"
                >
                  RIKKI!
                </button>
              )}
            </div>

            {/* Fokus (clickable info popover) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setFocusInfoOpen((v) => !v)}
                className={`flex items-center gap-1 rounded-xl border-2 border-slate-950 px-2 py-1 font-mono font-bold shadow-[2px_2px_0_#020617] transition hover:brightness-110 ${
                  fiilis >= 75
                    ? 'bg-emerald-950/90 text-emerald-300'
                    : fiilis >= 45
                      ? 'bg-slate-800 text-amber-300'
                      : 'bg-red-950/90 text-red-300'
                }`}
                title="Kuskin Fokus — klikkaa lisätietoja"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fiilis}%</span>
              </button>

              {focusInfoOpen && (
                <div className="comic-card absolute right-0 top-10 z-50 w-72 bg-[#161c2a] p-3 text-left text-xs text-slate-200 shadow-2xl sm:w-80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-comic text-base tracking-wide text-amber-300">
                      ⚡ KUSKIN FOKUS ({fiilis} %)
                    </span>
                    <button
                      type="button"
                      onClick={() => setFocusInfoOpen(false)}
                      className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-black text-slate-300 hover:bg-slate-700"
                    >
                      ✕
                    </button>
                  </div>

                  <ul className="mt-2 space-y-1.5 text-[11px] leading-snug text-slate-300">
                    <li>
                      <strong className="text-sky-300">
                        {tx('Lähdön reaktioaika:', 'Launch reaction time:')}
                      </strong>{' '}
                      {tx(
                        'Korkea Fokus terävöittää reaktioaikaa vihreään valoon (jopa',
                        'High Focus sharpens your green-light reaction time (up to'
                      )}{' '}
                      <strong className="text-white">{tx('-0,045 s', '-0.045 s')}</strong>
                      {tx('), väsyneenä reaktio hidastuu.', '), while fatigue slows you down.')}
                    </li>
                    <li>
                      <strong className="text-emerald-300">
                        {tx('Vaihtokohta:', 'Shift window:')}
                      </strong>{' '}
                      {tx(
                        'Korkea Fokus leventää kierrosmittarin vihreää vaihtoaluetta ja tekee täydellisestä vaihdosta terävämmän.',
                        'High Focus widens the tachometer green shift window and makes perfect shifts crisper.'
                      )}
                    </li>
                    <li>
                      <strong className="text-red-300">{tx('Kulutus:', 'Drain:')}</strong>{' '}
                      {tx(
                        'Kaikki ajaminen (kisat, testivedot, E75-motari ja cruising) kuluttaa Fokusta.',
                        'All driving (races, test runs, Highway E75, and cruising) drains Focus.'
                      )}
                    </li>
                    <li className="text-slate-400">
                      <strong className="text-amber-300">{tx('Palautus:', 'Recovery:')}</strong>{' '}
                      {tx(
                        'Sauna, grilli, olut, nukkuminen, kahvi, ruoka ja BTi-lehti.',
                        'Sauna, grill, beer, sleep, coffee, food, and BTi magazine.'
                      )}
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Alcohol ban indicator */}
            {drivingBanAlcohol && (
              <div
                className="flex items-center gap-1 rounded-xl border-2 border-slate-950 bg-red-500 px-2 py-1 font-black text-white shadow-[2px_2px_0_#020617]"
                title="Ajo-esto: Nuku yö yli Kilpiäisten terassilla"
              >
                <Beer className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Ajo-esto</span>
              </div>
            )}

            {/* Quick Sleep Button whenever it's night or alcohol ban is active */}
            {(timeOfDay === 'night' || drivingBanAlcohol) && (
              <button
                type="button"
                onClick={() => sleepNextDay()}
                title="Yöjakso — mene nukkumaan seuraavaan aamuun (+15 % Fokus). Valvominen pudottaa Fokuksen 0 %:iin!"
                className="comic-btn flex h-9 animate-pulse items-center gap-1 rounded-xl bg-indigo-500 px-2.5 text-xs font-black text-white ring-2 ring-amber-300 hover:bg-indigo-400"
              >
                <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Nuku!</span>
              </button>
            )}

            {/* Leaderboard Top 10 Button — visible ONLY when player has opted in! */}
            {leaderboardOptIn && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setLeaderboardOpen(true);
                }}
                title="Avaa Varttimaili Top 10 -Leaderboard"
                className="comic-btn flex h-9 items-center gap-1.5 rounded-xl bg-amber-400 px-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
              >
                <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Top 10</span>
              </button>
            )}

            {/* Persona-style Date, Time-of-Day & Calendar trigger */}
            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              title="Avaa Lahden Kesäkalenteri & tulevat tapahtumat"
              className="comic-btn flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-black"
              style={{ backgroundColor: todInfo.badgeBg, color: todInfo.badgeText }}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono">
                {dateInfo.fullLabel} • {todLabel}
              </span>
              {todayEvent && (
                <span className="inline-block h-2 w-2 rounded-full bg-red-600 ring-2 ring-white" />
              )}
            </button>

            {/* Division Class & HP Limit Pill (always visible, clickable for full division rules) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setClassInfoOpen((v) => !v);
                }}
                title={
                  division.maxClass || division.maxHp
                    ? `${division.shortName} luokkarajoitus: Max luokka ${division.maxClass} / ${division.maxHp} hv. Klikkaa nähdäksesi kaikki sarjarajat.`
                    : `${division.shortName}: Avoin luokka — ei teho- tai luokkarajoitusta!`
                }
                className={`comic-btn flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-black transition ${
                  activeEligibility && !activeEligibility.allowed
                    ? 'animate-pulse bg-orange-500 text-slate-950 ring-2 ring-red-400 hover:bg-orange-400'
                    : division.maxClass || division.maxHp
                      ? 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                      : 'bg-emerald-950 text-emerald-300 hover:bg-emerald-900'
                }`}
              >
                <span className="font-mono text-[11px] font-black">
                  {division.maxClass || division.maxHp ? (
                    <>
                      {activeEligibility && !activeEligibility.allowed ? '⚠️ ' : ''}
                      Max {division.maxClass} / {division.maxHp} hv
                    </>
                  ) : (
                    '🏁 Avoin luokka'
                  )}
                </span>
              </button>

              {classInfoOpen && (
                <div className="comic-card absolute right-0 top-10 z-50 w-72 bg-[#161c2a] p-3 text-left text-xs text-slate-200 shadow-2xl sm:w-80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-comic text-base tracking-wide text-amber-300">
                      🏁 SARJOJEN LUOKKARAJAT
                    </span>
                    <button
                      type="button"
                      onClick={() => setClassInfoOpen(false)}
                      className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-black text-slate-300 hover:bg-slate-700"
                    >
                      ✕
                    </button>
                  </div>

                  {activeSpecs && activeEligibility && !activeEligibility.allowed && (
                    <div className="mt-2 rounded-lg border border-orange-500/60 bg-orange-950/70 p-2 text-[11px] font-bold text-orange-200">
                      ⚠️ {activeEligibility.reason}
                    </div>
                  )}

                  <div className="mt-2 space-y-1 text-[11px]">
                    {DIVISIONS.map((d) => {
                      const isCurrent = d.index === divisionIndex;
                      return (
                        <div
                          key={d.index}
                          className={`flex items-center justify-between rounded-lg px-2 py-1 ${
                            isCurrent
                              ? 'border border-amber-400/70 bg-amber-500/20 font-black text-amber-200'
                              : 'bg-slate-900/80 text-slate-300'
                          }`}
                        >
                          <span>{d.shortName}</span>
                          <span className="font-mono">
                            {d.maxClass || d.maxHp
                              ? `Max ${d.maxClass} • ${d.maxHp} hv`
                              : 'Avoin (ei rajaa)'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-2 text-[10px] text-slate-400">
                    Laittomissa katukisoissa, testivedoissa, sivuvedoissa ja E75-motarilla saa
                    ajaa millaisella autolla tahansa!
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              title={`Kausi päättyy ${deadlineEndDate} (${daysLeftInSeason} pv jäljellä) • ${raceInSeason}/${division.racesPerSeason} kisaa ajettu`}
              className={`comic-btn flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-black ${
                daysLeftInSeason <= 2
                  ? 'bg-red-600 text-white'
                  : daysLeftInSeason <= 5
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-purple-600 text-white hover:bg-purple-500'
              }`}
            >
              <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{division.shortName}</span>
              <span className="font-mono text-[11px]">
                • {daysLeftInSeason === 0 ? tx('VIIM. PV!', 'LAST DAY!') : `${daysLeftInSeason}${tx(' pv', 'd')}`} ({raceInSeason}/{division.racesPerSeason})
              </span>
            </button>

            {/* Map / Kartta shortcut button on right side */}
            <button
              type="button"
              onClick={() => setLocation('map')}
              className={`comic-btn flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-black ${
                currentLocation === 'map'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
              title={t('backToMap')}
            >
              <Map className="h-4 w-4" aria-hidden="true" />
              <span>{t('map')}</span>
            </button>

            {/* Prominent Netti / Web Browser shortcut button */}
            <button
              type="button"
              onClick={() => setLocation(currentLocation === 'netti' ? 'map' : 'netti')}
              className={`comic-btn flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-black transition ${
                currentLocation === 'netti'
                  ? 'bg-cyan-300 text-slate-950 ring-2 ring-white'
                  : 'bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 text-slate-950 ring-2 ring-cyan-300/60 hover:brightness-110'
              }`}
              title="Avaa verkkoselain — Naamakirja, roti.tori, verkkoauto & ulkomaiset verkkokaupat"
            >
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Netti / Selain</span>
              {pendingDeliveries.length > 0 && (
                <span className="rounded-full border border-slate-950 bg-amber-400 px-1.5 text-[10px] font-black text-slate-950">
                  {pendingDeliveries.length}
                </span>
              )}
            </button>

            {/* Settings button */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiClick('button');
                setSettingsOpen(true);
              }}
              aria-label={t('settings')}
              title={t('settings')}
              className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-amber-300 hover:bg-amber-400 hover:text-slate-950"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Help / Guide button */}
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              aria-label={t('guide')}
              title={t('guide')}
              className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-amber-300 hover:bg-amber-400 hover:text-slate-950"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Audio Mute */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Poista mykistys' : 'Mykistä äänet'}
              className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-red-400" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              )}
            </button>

            {/* New Career Reset */}
            <button
              type="button"
              onClick={() => resetDialogRef.current?.showModal()}
              aria-label="Aloita uusi ura"
              title="Uusi ura"
              className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-red-600 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Native <dialog> for New Career confirmation */}
      <dialog
        ref={resetDialogRef}
        aria-labelledby="reset-career-title"
        className="w-full max-w-sm rounded-2xl border-[3px] border-slate-950 bg-[#1c2333] p-0 text-slate-100 shadow-[6px_6px_0_#020617]"
      >
        <div className="p-5">
          <h1 id="reset-career-title" className="font-comic text-2xl text-amber-400">
            Aloitetaanko uusi ura?
          </h1>
          <p className="mt-2 text-sm text-slate-200">
            Kaikki autot, rahat, osat ja kausitilastot nollataan. Aloitat uudelleen 3 500 €
            budjetilla päivästä 1.
          </p>
          <form method="dialog" className="mt-5 flex justify-end gap-2.5">
            <button
              value="cancel"
              autoFocus
              className="comic-btn min-h-[44px] rounded-xl bg-slate-700 px-4 py-2 text-sm font-bold text-white hover:bg-slate-600"
            >
              Peruuta
            </button>
            <button
              value="confirm"
              onClick={() => resetCareer()}
              className="comic-btn min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-black text-white hover:bg-red-500"
            >
              Uusi ura!
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
