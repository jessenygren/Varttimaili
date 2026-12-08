import { useEffect, useState } from 'react';
import {
  Bed,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Cloud,
  Coffee,
  Flame,
  Globe,
  ListTodo,
  Package,
  Pizza,
  Sparkles,
  Trophy,
  Utensils,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENTS,
  AchievementCategory,
} from '../../data/achievements';
import { GTI_WEEKLY_PAGES, GtiPinupPage } from '../../data/btiCalendar';
import {
  getCalendarDateInfo,
  getNextUpcomingEvent,
  TIME_OF_DAY_INFO,
} from '../../data/calendar';
import { DIVISIONS } from '../../data/divisions';
import { useGameStore } from '../../store/useGameStore';
import { CloudSaveModal } from '../CloudSaveModal';
import { LocationShell } from './LocationShell';

export function LiipolaHomeScreen() {
  const day = useGameStore((s) => s.day);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const fiilis = useGameStore((s) => s.fiilis);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);
  const lastRumor = useGameStore((s) => s.lastRumor);
  const lastMagazineWeek = useGameStore((s) => s.lastMagazineWeek);
  const lastMagazineRewardText = useGameStore((s) => s.lastMagazineRewardText);
  const lastCoffeeDay = useGameStore((s) => s.lastCoffeeDay);
  const trophies = useGameStore((s) => s.trophies);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const prestigeLevel = useGameStore((s) => s.prestigeLevel);
  const hasBeatenGame = useGameStore((s) => s.hasBeatenGame);
  const startNewGamePlusPrestige = useGameStore((s) => s.startNewGamePlusPrestige);
  const totalCareerWins = useGameStore((s) => s.totalCareerWins);
  const magazinesRead = useGameStore((s) => s.magazinesRead);
  const cars = useGameStore((s) => s.cars);
  const unlockedCalendarWeeks = useGameStore((s) => s.unlockedCalendarWeeks);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const setLocation = useGameStore((s) => s.setLocation);
  const setCalendarOpen = useGameStore((s) => s.setCalendarOpen);
  const setLeaderboardOpen = useGameStore((s) => s.setLeaderboardOpen);
  const leaderboardOptIn = useGameStore((s) => s.leaderboardOptIn);
  const playerNickname = useGameStore((s) => s.playerNickname);
  const eatAtHome = useGameStore((s) => s.eatAtHome);
  const readCarMagazine = useGameStore((s) => s.readCarMagazine);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);
  const syncAchievements = useGameStore((s) => s.syncAchievements);

  const [selectedCalendarPage, setSelectedCalendarPage] = useState<GtiPinupPage | null>(null);
  const [achCategory, setAchCategory] = useState<AchievementCategory | 'all'>('all');
  const [cloudSaveOpen, setCloudSaveOpen] = useState(false);

  useEffect(() => {
    syncAchievements();
  }, [syncAchievements]);

  const dateInfo = getCalendarDateInfo(day);
  const todInfo = TIME_OF_DAY_INFO[timeOfDay];
  const nextEv = getNextUpcomingEvent(day);

  const currentWeek = Math.floor((day - 1) / 7) + 1;
  const magazineAlreadyRead = lastMagazineWeek >= currentWeek;
  const coffeeAlreadyDrunk = lastCoffeeDay >= day;
  const nextMondayDay = currentWeek * 7 + 1;
  const daysUntilNextMag = Math.max(1, nextMondayDay - day);
  const nextMagDate = getCalendarDateInfo(nextMondayDay);

  const bestEt = cars.reduce<number | null>((best, c) => {
    if (c.bestEt === null) return best;
    return best === null || c.bestEt < best ? c.bestEt : best;
  }, null);
  const bestTopSpeed = cars.reduce<number>(
    (best, c) => Math.max(best, c.bestTopSpeedKmh ?? 0),
    0
  );

  const filteredAchievements =
    achCategory === 'all'
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter((a) => a.category === achCategory);

  return (
    <LocationShell
      title="Oma Kämppä — Liipola"
      subtitle="Liipolan kerrostaloyksiö — Tietokone, keittiö, seinäkalenteri & sänky"
      accentColor="#6366f1"
      sceneImage="/scenes/liipola.jpg"
    >
      {/* Top Status & Time of Day Strip */}
      <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-indigo-950/70 via-[#1c2333] to-slate-900 p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-md border-2 border-slate-950 px-2.5 py-0.5 text-xs font-black"
              style={{ backgroundColor: todInfo.badgeBg, color: todInfo.badgeText }}
            >
              {dateInfo.fullLabel} • {todInfo.label} ({todInfo.clock})
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border-2 border-slate-950 bg-slate-800 px-2 py-0.5 text-xs font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              Fokus {fiilis} %
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
            Oma rauha Liipolan mäellä. Selaa netistä osia ja käytettyjä autoja, syö kunnolla,
            kurkkaa kalenterista tulevat kisatapahtumat tai käy nukkumaan!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCloudSaveOpen(true)}
            className="comic-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300"
          >
            <Cloud className="h-4 w-4" aria-hidden="true" />
            <span>Pilvitallennus &amp; Avain</span>
          </button>
          <button
            type="button"
            onClick={() => sleepNextDay()}
            className="comic-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-black text-white hover:bg-indigo-400"
          >
            <Bed className="h-5 w-5" aria-hidden="true" />
            <span>{drivingBanAlcohol ? 'Nuku krapula pois → Aamu' : 'Nuku aamuun'}</span>
          </button>
        </div>
      </div>

      <CloudSaveModal open={cloudSaveOpen} onClose={() => setCloudSaveOpen(false)} />

      {/* Apartment Activity Cards */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* 1. Computer Desk -> Netti */}
        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-sky-400">
                <Globe className="h-5 w-5" aria-hidden="true" />
                Tietokonepöytä (Netti)
              </h2>
              {pendingDeliveries.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border-2 border-slate-950 bg-emerald-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                  <Package className="h-3 w-3" aria-hidden="true" />
                  {pendingDeliveries.length} pakettia tulossa
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Avaa <strong>LAHTI-NETTI 2000</strong>: selaa <em>Naamakirja — Marketplace</em>,{' '}
              <em>roti.tori</em>, ulkomaiset virityskaupat (<em>JDM-Parts.jp</em>,{' '}
              <em>PeakDragUSA</em>, <em>AutobahnTuning.de</em>) sekä <em>verkkoauto.auto</em>!
            </p>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setLocation('netti')}
              className="comic-btn min-h-[46px] w-full rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300"
            >
              Avaa tietokone &amp; Netti →
            </button>
            <button
              type="button"
              onClick={() => setLeaderboardOpen(true)}
              className="comic-btn flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
            >
              <span>🏆 Leaderboard Top 10</span>
              {leaderboardOptIn && playerNickname && (
                <span className="rounded bg-slate-950/20 px-1.5 py-0.5 text-[10px]">
                  {playerNickname}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 2. Wall Calendar -> Persona Events */}
        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-amber-400">
              <Calendar className="h-5 w-5" aria-hidden="true" />
              Seinäkalenteri & Tulevat Eventit
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {nextEv.daysUntil === 0 ? (
                <>
                  <strong className="text-emerald-400">TÄNÄÄN:</strong> {nextEv.event.title} —{' '}
                  {nextEv.event.description}
                </>
              ) : (
                <>
                  Seuraava tapahtuma{' '}
                  <strong className="text-amber-300">{nextEv.daysUntil} pv päästä</strong>:{' '}
                  <strong>{nextEv.event.title}</strong> ({nextEv.event.locationLabel}).
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            Avaa Lahden Kesäkalenteri
          </button>
        </div>

        {/* 3. Kitchen -> Eat & Coffee */}
        <div className="comic-card p-4">
          <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-orange-400">
            <Utensils className="h-5 w-5" aria-hidden="true" />
            Keittiö — Syö & Keitä kahvit
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Tyhjällä mahalla ei voi vaihtaa tarkasti. Pidä kuskin Fokus korkealla!
          </p>
          <div className="mt-3 space-y-2">
            <button
              type="button"
              disabled={coffeeAlreadyDrunk}
              onClick={() => eatAtHome('coffee')}
              className="comic-btn flex min-h-[44px] w-full items-center justify-between rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700 disabled:opacity-50"
            >
              <span className="flex items-center gap-2">
                <Coffee className="h-4 w-4 text-amber-400" aria-hidden="true" />
                {coffeeAlreadyDrunk
                  ? 'Talli Mokka juotu tänään (1 / päivä)'
                  : 'Talli Mokka (+12 % Fokus • 1 / päivä)'}
              </span>
              <span
                className={`font-mono ${
                  coffeeAlreadyDrunk ? 'text-slate-400' : 'text-emerald-400'
                }`}
              >
                {coffeeAlreadyDrunk ? 'Huomenna' : 'Ilmainen'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => eatAtHome('pizza')}
              className="comic-btn flex min-h-[44px] w-full items-center justify-between rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700"
            >
              <span className="flex items-center gap-2">
                <Pizza className="h-4 w-4 text-orange-400" aria-hidden="true" />
                Mikropizza (+28 % Fokus • ⏱ +1 jakso)
              </span>
              <span className="font-mono text-amber-400">15 €</span>
            </button>

            <button
              type="button"
              onClick={() => eatAtHome('steak')}
              className="comic-btn flex min-h-[44px] w-full items-center justify-between rounded-xl bg-orange-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-orange-300"
            >
              <span className="flex items-center gap-2">
                <Utensils className="h-4 w-4" aria-hidden="true" />
                Kunnon pihvi (Fokus 100 % • ⏱ +1 jakso)
              </span>
              <span className="font-mono">35 €</span>
            </button>
          </div>
        </div>

        {/* 4. Couch -> Weekly Car Magazine (Once per week!) */}
        <div
          className={`comic-card flex flex-col justify-between p-4 transition ${
            magazineAlreadyRead ? 'opacity-65 grayscale-[40%]' : ''
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-emerald-400">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                Viikon Autolehti (BTi / Kasi-Pörinä)
              </h2>
              <span
                className={`rounded-md border-2 border-slate-950 px-2 py-0.5 text-[10px] font-black uppercase ${
                  magazineAlreadyRead
                    ? 'bg-slate-700 text-slate-300'
                    : 'bg-emerald-400 text-slate-950'
                }`}
              >
                {magazineAlreadyRead ? 'Luettu' : `Viikko ${currentWeek} UUSI!`}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Ilmestyy <strong>kerran viikossa maanantaisin</strong>! Sisältää aina arvokkaan
              edun (esim. Kujalan -25 % kuponki, ilmainen täystankkaus Essolla, erikoishaaste tai
              Pro-fokus).
            </p>
            {lastMagazineRewardText && (
              <div className="comic-panel mt-2.5 p-2.5 text-xs font-bold text-emerald-300">
                {lastMagazineRewardText}
              </div>
            )}
            {lastRumor && (
              <div className="comic-panel mt-2 p-2.5 text-xs italic text-amber-200">
                &ldquo;{lastRumor}&rdquo;
              </div>
            )}
          </div>

          <div className="mt-4">
            {magazineAlreadyRead && (
              <div className="mb-2 text-center font-mono text-[11px] font-bold text-slate-400">
                Seuraava numero ilmestyy: {nextMagDate.fullLabel} ({daysUntilNextMag} pv päästä)
              </div>
            )}
            <button
              type="button"
              disabled={magazineAlreadyRead}
              onClick={() => readCarMagazine()}
              className="comic-btn min-h-[46px] w-full rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-400"
            >
              {magazineAlreadyRead
                ? `Luettu tällä viikolla (Aukeaa ${nextMagDate.fullLabel})`
                : 'Lue viikon numero (⏱ +1 jakso • Lahja!)'}
            </button>
          </div>
        </div>
      </div>

      {/* 5. Palkintohylly (Trophy Shelf) */}
      <section className="comic-card bg-gradient-to-b from-[#231b15] via-[#1b1f2d] to-[#141925] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-amber-400">
              <Trophy className="h-5 w-5" aria-hidden="true" />
              Palkintohylly
            </h2>
            <p className="text-xs text-slate-300">
              Voitetut mestaruuspokaalit, divisioonamerkit ja urasi huippuajat.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-black">
            <span className="rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-1 text-slate-950">
              🏆 Pokaalit: {trophies}
            </span>
            <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-emerald-400">
              Voitot: {totalCareerWins}
            </span>
            {bestEt !== null && (
              <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-sky-300">
                402m: {bestEt.toFixed(3)} s
              </span>
            )}
            {bestTopSpeed > 0 && (
              <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-amber-300">
                Motari: {bestTopSpeed} km/h
              </span>
            )}
          </div>
        </div>

        {/* Visual wooden shelf with division plaques & championship cups */}
        <div className="mt-3 rounded-xl border-2 border-slate-950 bg-slate-950/70 p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {DIVISIONS.map((div, idx) => {
              const reached = divisionIndex >= idx;
              const isChamp = idx === DIVISIONS.length - 1 && trophies > 0;
              return (
                <div
                  key={div.name}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 p-2.5 text-center ${
                    isChamp
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : reached
                        ? 'border-emerald-500/50 bg-emerald-950/35 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-500 opacity-60'
                  }`}
                >
                  <span className="text-2xl">
                    {isChamp ? '🏆' : reached ? '🏅' : '🔒'}
                  </span>
                  <div className="mt-1 text-[11px] font-black">{5 - idx}. Divisioona</div>
                  <div className="text-[10px] font-bold opacity-80">
                    {isChamp
                      ? `Mestari ×${trophies}`
                      : reached
                        ? 'Saavutettu'
                        : 'Lukittu'}
                  </div>
                </div>
              );
            })}
          </div>
          {/* Wooden shelf plank ledge */}
          <div className="mt-3 h-3 w-full rounded-md border-2 border-slate-950 bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 shadow-inner" />

          {/* New Game+ Prestige (ONLY unlocked when ALL divisions & Top Fuel SM championship are beaten!) */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-fuchsia-500/40 bg-fuchsia-950/30 p-3.5">
            <div>
              <div className="flex items-center gap-1.5 font-comic text-lg tracking-wide text-fuchsia-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  New Game+ Prestige {prestigeLevel > 0 ? `(Nykyinen: ★P${prestigeLevel})` : ''}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                {hasBeatenGame
                  ? 'Kaikki divisioonat ja Top Fuel SM -pokaali voitettu! Voit nyt aloittaa uuden Prestige-kierroksen kovemmilla vastustajilla säilyttäen autosi, rahasi ja tallisi.'
                  : 'Lukittu: Aja kaikki 6 divisioonaa loppuun ja voita Top Fuel SM -mestaruuspokaali avataksesi New Game+ Prestige -tilan.'}
              </p>
            </div>
            <button
              type="button"
              disabled={!hasBeatenGame}
              onClick={() => startNewGamePlusPrestige()}
              className="comic-btn min-h-[42px] shrink-0 rounded-xl bg-fuchsia-400 px-4 py-2 text-xs font-black uppercase text-slate-950 hover:bg-fuchsia-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              {hasBeatenGame
                ? `⭐ Aloita Prestige ${prestigeLevel + 1}`
                : '🔒 Kaikki pokaalit vaaditaan'}
            </button>
          </div>
        </div>
      </section>

      {/* 6. Lehti- & BTi-kalenterihylly (All 24 BTi Calendar Images — Locked = Grayscale + X) */}
      <section className="comic-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-pink-400">
              <Calendar className="h-5 w-5" aria-hidden="true" />
              Lehti- & BTi-kalenterihylly
            </h2>
            <p className="text-xs text-slate-300">
              Kaikki 24 BTi-tyttökalenterikuvaa. Klikkaa avattua kuvaa katsoaksesi sen isona —
              avaamattomat viikot näkyvät harmaana raksin kanssa!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-black">
            <span className="rounded-lg border-2 border-slate-950 bg-pink-400 px-2.5 py-1 text-slate-950">
              📅 Avattu: {unlockedCalendarWeeks.length} / 24
            </span>
            <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-emerald-300">
              📖 Lehdet: {magazinesRead}
            </span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {GTI_WEEKLY_PAGES.map((page) => {
            const isUnlocked = unlockedCalendarWeeks.includes(page.week);
            return (
              <button
                key={page.week}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && setSelectedCalendarPage(page)}
                className={`group relative overflow-hidden rounded-xl border-2 border-slate-950 bg-slate-900 text-left transition ${
                  isUnlocked
                    ? 'cursor-pointer shadow-[2px_2px_0_#020617] hover:scale-[1.03] hover:ring-2 hover:ring-amber-400'
                    : 'cursor-not-allowed'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                  <img
                    src={page.image}
                    alt={isUnlocked ? page.carTitle : `Lukittu kalenterikuva viikko ${page.week}`}
                    loading="lazy"
                    className={`h-full w-full object-cover ${
                      isUnlocked ? 'anime-scene-img' : 'scale-105 opacity-30 grayscale blur-[1px]'
                    }`}
                  />
                  {!isUnlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55">
                      <X
                        className="h-9 w-9 text-red-500/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                        strokeWidth={3.5}
                        aria-hidden="true"
                      />
                    </div>
                  )}
                  <span
                    className={`absolute left-1 top-1 rounded border border-slate-950 px-1.5 py-0.5 font-mono text-[9px] font-black ${
                      isUnlocked
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Vko {page.week}
                  </span>
                </div>
                <div className="truncate px-1.5 py-1 text-[10px] font-bold text-slate-200">
                  {isUnlocked ? page.carTitle : 'Ei vielä avattu'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7. Kämpän To-Do -lista (Achievement-järjestelmä + Varttimaili keltamusta progress bar) */}
      <section className="comic-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-amber-400">
              <ListTodo className="h-5 w-5" aria-hidden="true" />
              To-Do -lista — Saavutukset
            </h2>
            <p className="text-xs text-slate-300">
              Tarkasta suoritetut tavoitteet ja katso, mitä Lahden katuauto-uralta vielä puuttuu!
            </p>
          </div>
          <span className="rounded-lg border-2 border-slate-950 bg-amber-400 px-3 py-1 font-mono text-xs font-black text-slate-950 shadow-[2px_2px_0_#020617]">
            ✅ {unlockedAchievements.length} / {ACHIEVEMENTS.length} (
            {Math.round((unlockedAchievements.length / Math.max(1, ACHIEVEMENTS.length)) * 100)} %)
          </span>
        </div>

        {/* Varttimaili Yellow & Black Logo-Style Progress Bar right above the To-Do List */}
        {(() => {
          const pct = Math.min(
            100,
            Math.round((unlockedAchievements.length / Math.max(1, ACHIEVEMENTS.length)) * 100)
          );
          return (
            <div className="mt-3 rounded-xl border-[3px] border-slate-950 bg-slate-950 p-1.5 shadow-[3px_3px_0_#020617]">
              <div className="relative h-6 w-full overflow-hidden rounded-lg bg-slate-900">
                <div
                  className="h-full transition-[width] duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundImage:
                      'repeating-linear-gradient(-45deg, #fbbf24 0px, #fbbf24 12px, #020617 12px, #020617 18px)',
                  }}
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="rounded bg-slate-950/85 px-2.5 py-0.5 font-mono text-[11px] font-black tracking-wider text-amber-300">
                    EDISTYMINEN: {pct} % ({unlockedAchievements.length} / {ACHIEVEMENTS.length})
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Category filter buttons */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ACHIEVEMENT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setAchCategory(cat.id)}
              className={`rounded-lg border-2 border-slate-950 px-2.5 py-1 text-xs font-black transition ${
                achCategory === cat.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {filteredAchievements.map((ach) => {
            const done = unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`flex items-start gap-2.5 rounded-xl border-2 p-2.5 text-xs ${
                  done
                    ? 'border-emerald-500/60 bg-emerald-950/35 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-600" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 font-black">
                    <span>{ach.icon}</span>
                    <span className={done ? 'text-emerald-200 line-through decoration-emerald-400/60' : 'text-slate-200'}>
                      {ach.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                    {ach.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lightbox Modal for viewing an unlocked BTi Calendar Image full-size */}
      {selectedCalendarPage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`BTi Kalenteri Viikko ${selectedCalendarPage.week}`}
          onClick={() => setSelectedCalendarPage(null)}
        >
          <div
            className="comic-card relative w-full max-w-2xl overflow-hidden bg-[#131926] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5">
              <div>
                <span className="rounded bg-amber-400 px-2 py-0.5 font-mono text-[10px] font-black text-slate-950">
                  {selectedCalendarPage.badge} • VIIKKO {selectedCalendarPage.week} / 24
                </span>
                <h3 className="mt-1 font-comic text-2xl tracking-wide text-white">
                  {selectedCalendarPage.carTitle} — {selectedCalendarPage.modelName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCalendarPage(null)}
                aria-label="Sulje kuva"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border-2 border-slate-950 bg-black">
              <img
                src={selectedCalendarPage.image}
                alt={selectedCalendarPage.carTitle}
                className="anime-scene-img max-h-[62vh] w-full object-contain"
              />
            </div>
            <p className="mt-2.5 text-center text-xs italic text-amber-200">
              {selectedCalendarPage.tagline}
            </p>
          </div>
        </div>
      )}
    </LocationShell>
  );
}
