import { useEffect, useId, useRef, useState } from 'react';
import {
  Beer,
  BookOpen,
  Calendar,
  Car,
  Clock,
  Cloud,
  Cog,
  Coffee,
  Dices,
  Flag,
  Flame,
  Fuel,
  Globe,
  Grid2x2,
  Home,
  ListChecks,
  Map,
  Moon,
  Newspaper,
  Palette,
  Settings,
  Spade,
  Sparkles,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { getNextUpcomingEvent } from '../data/calendar';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/translations';
import { getCarBrokenReason, useGameStore } from '../store/useGameStore';
import { LocationId } from '../types';

function triggerHaptic(ms = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore on unsupported browsers (iOS Safari)
  }
}

export function MobileGameNavDock() {
  const { tx } = useI18n();
  const [sheetOpen, setSheetOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetId = useId();

  const currentLocation = useGameStore((s) => s.currentLocation);
  const setLocation = useGameStore((s) => s.setLocation);
  const setGarageTab = useGameStore((s) => s.setGarageTab);
  const setCalendarOpen = useGameStore((s) => s.setCalendarOpen);
  const setLeaderboardOpen = useGameStore((s) => s.setLeaderboardOpen);
  const setGuideOpen = useGameStore((s) => s.setGuideOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const setProfileOpen = useGameStore((s) => s.setProfileOpen);
  const openGrillikahvilaActivity = useGameStore((s) => s.openGrillikahvilaActivity);
  const openTodoList = useGameStore((s) => s.openTodoList);
  const passTimePeriod = useGameStore((s) => s.passTimePeriod);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const muted = useGameStore((s) => s.muted);

  const day = useGameStore((s) => s.day);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const unseenNewPartsCount = useGameStore((s) => s.unseenNewPartsCount);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);
  const activeSideBet = useGameStore((s) => s.activeSideBet);
  const kukonkoivuUnlocked = useGameStore((s) => s.kukonkoivuUnlocked);
  const streetRaceDay = useGameStore((s) => s.streetRaceDay);
  const streetRacesLeftToday = useGameStore((s) => s.streetRacesLeftToday);
  const playerNickname = useGameStore((s) => s.playerNickname);
  const playerName = useGameStore((s) => s.playerName);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const brokenReason = getCarBrokenReason(activeCar, day);
  const lowFuel = activeCar !== null && activeCar.fuel < 10;
  const noCarYet = cars.length === 0;
  const mustSleep = timeOfDay === 'night' || drivingBanAlcohol;
  const hasLiveStreetRace =
    streetRaceDay === day &&
    streetRacesLeftToday > 0 &&
    (timeOfDay === 'evening' || timeOfDay === 'night');
  const nextEvent = getNextUpcomingEvent(day);

  // Sync native <dialog> top-layer modal state
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (sheetOpen && !dlg.open) {
      dlg.showModal();
    } else if (!sheetOpen && dlg.open) {
      dlg.close();
    }
  }, [sheetOpen]);

  const go = (loc: LocationId) => {
    triggerHaptic(10);
    audioEngine.playUiClick('pin');
    if (loc === 'sopenkorpi') {
      setGarageTab('specs');
    }
    setSheetOpen(false);
    setLocation(loc);
  };

  // Smart Center Hero Action (Brawl Stars / CSR2 style)
  const handleHeroRaceTap = () => {
    triggerHaptic(16);
    audioEngine.playUiClick('button');
    if (noCarYet) {
      setLocation('mukkula');
      return;
    }
    if (mustSleep) {
      sleepNextDay();
      return;
    }
    if (brokenReason) {
      setLocation('kujala');
      return;
    }
    if (lowFuel) {
      setLocation('moysa');
      return;
    }
    setLocation('vesivehmaa');
  };

  const heroConfig = noCarYet
    ? {
        label: tx('OSTA!', 'BUY!'),
        sub: tx('Auto', 'Car'),
        icon: Car,
        gradient: 'from-emerald-400 via-emerald-500 to-teal-600',
        active: currentLocation === 'mukkula' || currentLocation === 'laune',
      }
    : mustSleep
      ? {
          label: tx('NUKU', 'SLEEP'),
          sub: tx('Aamuun', 'Next Day'),
          icon: Moon,
          gradient: 'from-indigo-400 via-indigo-500 to-purple-600',
          active: false,
        }
      : brokenReason
        ? {
            label: tx('KORJAA', 'REPAIR'),
            sub: 'Kujala',
            icon: Wrench,
            gradient: 'from-rose-500 via-red-500 to-orange-600',
            active: currentLocation === 'kujala',
          }
        : lowFuel
          ? {
              label: tx('TANKKAA', 'FUEL'),
              sub: 'PREsso',
              icon: Fuel,
              gradient: 'from-emerald-400 via-green-500 to-emerald-600',
              active: currentLocation === 'moysa',
            }
          : {
              label: tx('KISAA!', 'RACE!'),
              sub: '402 m',
              icon: Flag,
              gradient: 'from-amber-300 via-amber-400 to-orange-500',
              active: currentLocation === 'vesivehmaa' || currentLocation === 'kukonkoivu',
            };

  const HeroIcon = heroConfig.icon;
  const mapBadge = hasLiveStreetRace || activeSideBet !== null;
  const garageBadgeCount = unseenNewPartsCount;
  const moreBadgeCount = pendingDeliveries.length + (nextEvent.daysUntil === 0 ? 1 : 0);

  return (
    <>
      {/* Persistent Mobile-First Bottom Navigation Dock */}
      <nav
        aria-label={tx('Päävalikko', 'Main Navigation')}
        className="game-dock-bar fixed inset-x-0 bottom-0 z-40"
      >
        <div className="mx-auto grid max-w-3xl grid-cols-5 items-end gap-1.5 px-2.5 pt-1.5 sm:gap-2.5 sm:px-4 sm:pt-2">
          {/* 1. Map */}
          <button
            type="button"
            onClick={() => go('map')}
            aria-current={currentLocation === 'map' ? 'page' : undefined}
            className={`game-dock-btn sm:min-h-[60px] ${currentLocation === 'map' ? 'is-active' : ''}`}
          >
            <span className="relative flex h-6 w-6 items-center justify-center sm:h-7 sm:w-7">
              <Map className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              {mapBadge && (
                <span className="absolute -right-1 -top-0.5 h-2.5 w-2.5 animate-ping rounded-full bg-pink-500" />
              )}
              {mapBadge && (
                <span className="absolute -right-1 -top-0.5 h-2.5 w-2.5 rounded-full border border-slate-950 bg-pink-500" />
              )}
            </span>
            <span className="truncate text-[10px] font-black tracking-wide sm:text-xs">
              {tx('Kartta', 'Map')}
            </span>
          </button>

          {/* 2. Garage */}
          <button
            type="button"
            onClick={() => go('sopenkorpi')}
            aria-current={currentLocation === 'sopenkorpi' ? 'page' : undefined}
            className={`game-dock-btn sm:min-h-[60px] ${currentLocation === 'sopenkorpi' ? 'is-active' : ''}`}
          >
            <span className="relative flex h-6 w-6 items-center justify-center sm:h-7 sm:w-7">
              <Wrench className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              {garageBadgeCount > 0 && (
                <span className="absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-slate-950 bg-emerald-400 px-1 text-[9px] font-black text-slate-950">
                  +{garageBadgeCount}
                </span>
              )}
            </span>
            <span className="truncate text-[10px] font-black tracking-wide sm:text-xs">
              {tx('Talli', 'Garage')}
            </span>
          </button>

          {/* 3. ELEVATED CENTER HERO CTA (RACE / REPAIR / SLEEP / BUY) */}
          <div className="relative flex justify-center">
            <button
              type="button"
              onClick={handleHeroRaceTap}
              aria-current={heroConfig.active ? 'page' : undefined}
              className={`game-hero-race-btn group -mt-5 flex h-[62px] w-full max-w-[96px] flex-col items-center justify-center rounded-2xl border-[3px] border-slate-950 bg-gradient-to-b ${heroConfig.gradient} px-2 text-slate-950 shadow-[0_5px_0_#020617,0_0_24px_rgba(251,191,36,0.38)] sm:-mt-6 sm:h-[72px] sm:max-w-[124px] ${
                heroConfig.active ? 'ring-2 ring-white' : ''
              }`}
            >
              <HeroIcon className="h-5 w-5 stroke-[2.75] drop-shadow-sm sm:h-6 sm:w-6" aria-hidden="true" />
              <span className="font-comic text-base leading-none tracking-wider sm:text-xl">
                {heroConfig.label}
              </span>
              <span className="text-[9px] font-black uppercase opacity-80 sm:text-[10px]">
                {heroConfig.sub}
              </span>
            </button>
          </div>

          {/* 4. Tuning Shop (Kujala) */}
          <button
            type="button"
            onClick={() => go('kujala')}
            aria-current={currentLocation === 'kujala' ? 'page' : undefined}
            className={`game-dock-btn sm:min-h-[60px] ${currentLocation === 'kujala' ? 'is-active' : ''}`}
          >
            <span className="relative flex h-6 w-6 items-center justify-center sm:h-7 sm:w-7">
              <Cog className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              {brokenReason && (
                <span className="absolute -right-1.5 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-slate-950 bg-red-500 text-[9px] font-black text-white">
                  !
                </span>
              )}
            </span>
            <span className="truncate text-[10px] font-black tracking-wide sm:text-xs">
              {tx('Viritys', 'Tuning')}
            </span>
          </button>

          {/* 5. City & Game Menu Sheet */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              audioEngine.playUiClick('pin');
              setSheetOpen(true);
            }}
            aria-expanded={sheetOpen}
            aria-controls={sheetId}
            className={`game-dock-btn sm:min-h-[60px] ${sheetOpen ? 'is-active' : ''}`}
          >
            <span className="relative flex h-6 w-6 items-center justify-center sm:h-7 sm:w-7">
              <Grid2x2 className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              {moreBadgeCount > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-slate-950 bg-cyan-400 px-1 text-[9px] font-black text-slate-950">
                  {moreBadgeCount}
                </span>
              )}
            </span>
            <span className="truncate text-[10px] font-black tracking-wide sm:text-xs">
              {tx('Valikko', 'Menu')}
            </span>
          </button>
        </div>
      </nav>

      {/* Native <dialog> Bottom Command Sheet — Full City Fast-Travel & Game Utilities */}
      <dialog
        ref={dialogRef}
        id={sheetId}
        aria-label={tx('Pelin pikavalikko ja kohteet', 'Game Quick Menu and Locations')}
        onCancel={(e) => {
          e.preventDefault();
          setSheetOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setSheetOpen(false);
          }
        }}
        className="game-sheet-dialog"
      >
        <div className="mx-auto flex max-h-[86svh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border-t-[3px] border-x-[3px] border-slate-950 bg-[#121826] text-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.75)]">
          {/* Grab Handle + Header */}
          <div className="flex flex-col items-center border-b-2 border-slate-800/90 bg-gradient-to-b from-[#1a2236] to-[#121826] px-4 pb-3 pt-2.5">
            <div className="mb-2 h-1.5 w-12 rounded-full bg-slate-600/80" aria-hidden="true" />
            <div className="flex w-full items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-amber-400 text-slate-950 shadow-[2px_2px_0_#020617]">
                  <Grid2x2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-comic text-xl leading-none tracking-wider text-amber-300">
                    {tx('PIKAVALIKKO', 'QUICK MENU')}
                  </h2>
                  <p className="text-[11px] font-bold text-slate-400">
                    {playerNickname || playerName} • {tx(`Päivä ${day}`, `Day ${day}`)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setSheetOpen(false)}
                aria-label={tx('Sulje valikko', 'Close menu')}
                className="comic-btn flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable Tile Sections */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-6 pt-3 safe-bottom">
            {/* Section 0: Activities (Newspaper, Ruplapotti, SokeriPokeri, To-Do) */}
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-fuchsia-400">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Aktiviteetit', 'Activities')}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <SheetTile
                  label={tx('Sanomalehti', 'Newspaper')}
                  sub="Päijät-Hämeen Sanomat"
                  icon={<Newspaper className="h-5 w-5" />}
                  accent="#e2e8f0"
                  active={false}
                  onClick={() => {
                    triggerHaptic(10);
                    audioEngine.playUiClick('pin');
                    setSheetOpen(false);
                    openGrillikahvilaActivity('newspaper');
                  }}
                />
                <SheetTile
                  label="Ruplapotti"
                  sub={tx('5 linjan hedelmäpeli', '5-Line Slot Machine')}
                  icon={<Dices className="h-5 w-5" />}
                  accent="#f59e0b"
                  active={false}
                  onClick={() => {
                    triggerHaptic(10);
                    audioEngine.playUiClick('pin');
                    setSheetOpen(false);
                    openGrillikahvilaActivity('ruplapotti');
                  }}
                />
                <SheetTile
                  label="SokeriPokeri"
                  sub={tx('Klassinen videopokeri', 'Classic Video Poker')}
                  icon={<Spade className="h-5 w-5" />}
                  accent="#38bdf8"
                  active={false}
                  onClick={() => {
                    triggerHaptic(10);
                    audioEngine.playUiClick('pin');
                    setSheetOpen(false);
                    openGrillikahvilaActivity('sokeripokeri');
                  }}
                />
                <SheetTile
                  label={tx('To-Do -lista', 'To-Do List')}
                  sub={tx('Saavutukset & haasteet', 'Achievements & Goals')}
                  icon={<ListChecks className="h-5 w-5" />}
                  accent="#34d399"
                  active={false}
                  onClick={() => {
                    triggerHaptic(10);
                    audioEngine.playUiClick('pin');
                    setSheetOpen(false);
                    openTodoList();
                  }}
                />
              </div>
            </section>

            {/* Section 1: Racing & Tracks */}
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-amber-400">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Kiihdytys & Ajaminen', 'Racing & Driving')}
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <SheetTile
                  label={tx('Vesivehmaa 402 m', 'Vesivehmaa 1/4 mi')}
                  sub={tx('Kausikisat & Testi', 'Season & Test')}
                  icon={<Flag className="h-5 w-5" />}
                  accent="#ef4444"
                  active={currentLocation === 'vesivehmaa'}
                  badge={activeSideBet ? tx('HAASTE', 'BET') : undefined}
                  onClick={() => go('vesivehmaa')}
                />
                {kukonkoivuUnlocked && (
                  <SheetTile
                    label="Kukonkoivu"
                    sub={tx('32 kuskin turnaus', '32-Driver Bracket')}
                    icon={<Trophy className="h-5 w-5" />}
                    accent="#f59e0b"
                    active={currentLocation === 'kukonkoivu'}
                    onClick={() => go('kukonkoivu')}
                  />
                )}
                <SheetTile
                  label={tx('Nelostie E75', 'Highway E75')}
                  sub={tx('Huippunopeus & Rahti', 'Top Speed & Cargo')}
                  icon={<Sparkles className="h-5 w-5" />}
                  accent="#10b981"
                  active={currentLocation === 'e75'}
                  onClick={() => go('e75')}
                />
                <SheetTile
                  label={tx('Grillikahvila', 'Roadside Diner')}
                  sub={tx('Lehti & Pelikoneet', 'Paper & Arcade')}
                  icon={<Coffee className="h-5 w-5" />}
                  accent="#f59e0b"
                  active={currentLocation === 'grillikahvila'}
                  onClick={() => go('grillikahvila')}
                />
              </div>
            </section>

            {/* Section 2: Cars, Tuning & Web */}
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-sky-400">
                <Car className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Autokaupat, Viritys & Netti', 'Dealerships, Tuning & Web')}
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <SheetTile
                  label={tx('LAHTI-NET Selain', 'LAHTI-NET Browser')}
                  sub={tx('Käytetyt & Tuonti', 'Used & Imports')}
                  icon={<Globe className="h-5 w-5" />}
                  accent="#06b6d4"
                  active={currentLocation === 'netti'}
                  badge={pendingDeliveries.length > 0 ? `${pendingDeliveries.length}` : undefined}
                  onClick={() => go('netti')}
                />
                <SheetTile
                  label="Detail Putka"
                  sub={tx('Maalaus & Vanteet', 'Paint & Wheels')}
                  icon={<Palette className="h-5 w-5" />}
                  accent="#ec4899"
                  active={currentLocation === 'detailputka'}
                  onClick={() => go('detailputka')}
                />
                <SheetTile
                  label={tx('Mukkulan Jobbari', 'Mukkula Used Cars')}
                  sub={tx('Klassikot & Projektit', 'Classics & Budget')}
                  icon={<Car className="h-5 w-5" />}
                  accent="#d97706"
                  active={currentLocation === 'mukkula'}
                  onClick={() => go('mukkula')}
                />
                <SheetTile
                  label={tx('Launeen Autokauppa', 'Laune Dealership')}
                  sub={tx('Uudet & Sähköautot', 'New & EVs')}
                  icon={<Car className="h-5 w-5" />}
                  accent="#f97316"
                  active={currentLocation === 'laune'}
                  onClick={() => go('laune')}
                />
                <SheetTile
                  label="Ahtiala High-End"
                  sub={tx('Superautot & Drag', 'Exotics & Dragsters')}
                  icon={<Flame className="h-5 w-5" />}
                  accent="#a855f7"
                  active={currentLocation === 'ahtiala'}
                  onClick={() => go('ahtiala')}
                />
              </div>
            </section>

            {/* Section 3: Fuel, Rest & Home */}
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-400">
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Huolto, Lepo & Koti', 'Service, Rest & Home')}
              </h3>
              <div className="grid grid-cols-3 gap-2">
                <SheetTile
                  label="Möysän PREsso"
                  sub={tx('Bensa, NOS & Työ', 'Fuel, NOS & Jobs')}
                  icon={<Fuel className="h-5 w-5" />}
                  accent="#10b981"
                  active={currentLocation === 'moysa'}
                  badge={lowFuel ? '!' : undefined}
                  onClick={() => go('moysa')}
                />
                <SheetTile
                  label="Kilpiäinen"
                  sub={tx('Sauna & Grilli', 'Sauna & Grill')}
                  icon={<Beer className="h-5 w-5" />}
                  accent="#f59e0b"
                  active={currentLocation === 'kilpiainen'}
                  onClick={() => go('kilpiainen')}
                />
                <SheetTile
                  label={tx('Liipola Kämppä', 'Home – Liipola')}
                  sub={tx('Pokaalit & To-Do', 'Trophies & To-Do')}
                  icon={<Home className="h-5 w-5" />}
                  accent="#6366f1"
                  active={currentLocation === 'liipola'}
                  onClick={() => go('liipola')}
                />
              </div>
            </section>

            {/* Section 4: Utilities & Profile */}
            <section className="border-t-2 border-slate-800/90 pt-3">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                <UtilityButton
                  icon={<Calendar className="h-4 w-4 text-amber-400" />}
                  label={tx('Kalenteri', 'Calendar')}
                  onClick={() => {
                    setSheetOpen(false);
                    setCalendarOpen(true);
                  }}
                />
                <UtilityButton
                  icon={<Trophy className="h-4 w-4 text-yellow-400" />}
                  label="Top 10"
                  onClick={() => {
                    setSheetOpen(false);
                    setLeaderboardOpen(true);
                  }}
                />
                <UtilityButton
                  icon={<User className="h-4 w-4 text-sky-400" />}
                  label={tx('Kuski', 'Driver')}
                  onClick={() => {
                    setSheetOpen(false);
                    setProfileOpen(true);
                  }}
                />
                <UtilityButton
                  icon={<BookOpen className="h-4 w-4 text-emerald-400" />}
                  label={tx('Ohjeet', 'Guide')}
                  onClick={() => {
                    setSheetOpen(false);
                    setGuideOpen(true);
                  }}
                />
                <UtilityButton
                  icon={
                    muted ? (
                      <VolumeX className="h-4 w-4 text-red-400" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-emerald-400" />
                    )
                  }
                  label={muted ? tx('Äänet OFF', 'Muted') : tx('Äänet ON', 'Sound')}
                  onClick={() => {
                    triggerHaptic(8);
                    toggleMute();
                  }}
                />
                <UtilityButton
                  icon={<Settings className="h-4 w-4 text-slate-200" />}
                  label={tx('Asetukset', 'Settings')}
                  onClick={() => {
                    setSheetOpen(false);
                    setSettingsOpen(true);
                  }}
                />
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    audioEngine.playUiClick('button');
                    setSheetOpen(false);
                    passTimePeriod();
                  }}
                  className="comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-black text-slate-950 hover:from-amber-400 hover:to-orange-400"
                >
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tx('Kahvitauko (+1 jakso)', 'Pass Time (+1 period)')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(14);
                    setSheetOpen(false);
                    sleepNextDay();
                  }}
                  className="comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-2 text-xs font-black text-white hover:from-indigo-500 hover:to-purple-500"
                >
                  <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tx('Nuku aamuun (+15 %)', 'Sleep (+15% Focus)')}</span>
                  <Cloud className="hidden h-3.5 w-3.5 opacity-70 sm:inline" aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>
        </div>
      </dialog>
    </>
  );
}

function SheetTile({
  label,
  sub,
  icon,
  accent,
  active,
  badge,
  onClick,
}: {
  label: string;
  sub: string;
  icon: React.ReactNode;
  accent: string;
  active: boolean;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`game-tile-card relative flex min-h-[62px] items-center gap-2.5 rounded-2xl border-2 border-slate-950 p-2.5 text-left transition ${
        active
          ? 'bg-amber-400/20 ring-2 ring-amber-400'
          : 'bg-[#1a2234] hover:bg-[#232d45]'
      }`}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 text-slate-950 shadow-[2px_2px_0_#020617]"
        style={{ backgroundColor: accent }}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-black text-white">{label}</span>
        <span className="block truncate text-[10px] font-semibold text-slate-400">{sub}</span>
      </span>
      {badge && (
        <span className="absolute -right-1 -top-1 rounded-full border-2 border-slate-950 bg-red-500 px-1.5 py-0.5 text-[9px] font-black text-white">
          {badge}
        </span>
      )}
    </button>
  );
}

function UtilityButton({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="comic-btn flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl bg-[#1a2234] px-2 py-1.5 text-[10px] font-black text-slate-200 hover:bg-[#24304a]"
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}
