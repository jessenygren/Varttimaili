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
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';
import { TimeOfDay } from '../../types';
import { CloudSaveModal } from '../CloudSaveModal';
import { LocationShell } from './LocationShell';

const WEEKDAY_EN: Record<string, string> = {
  Ma: 'Mon',
  Ti: 'Tue',
  Ke: 'Wed',
  To: 'Thu',
  Pe: 'Fri',
  La: 'Sat',
  Su: 'Sun',
};

const TOD_LABEL_EN: Record<TimeOfDay, string> = {
  morning: 'MORNING',
  afternoon: 'AFTERNOON',
  evening: 'EVENING',
  night: 'NIGHT',
};

const CALENDAR_EVENT_EN: Record<string, { title: string; locationLabel: string; description: string }> = {
  kujala_sale: {
    title: 'Kujala Tuning Day (-20%)',
    locationLabel: 'Kujala Tuning Shop',
    description: 'All tuning parts and machine-shop work 20% off all day!',
  },
  laune_cruising: {
    title: 'Laune Friday Cruising',
    locationLabel: 'Kilpiäinen & Vesivehmaa',
    description: '+50% larger cash payouts on side-bet challenges, plus a guaranteed challenge at the grill!',
  },
  vesivehmaa_gp: {
    title: 'Vesivehmaa Sunday GP (2x €)',
    locationLabel: 'Vesivehmaa Airfield',
    description: 'Double prize money (2x €) for every season race at Vesivehmaa!',
  },
  esso_cheap_fuel: {
    title: 'Möysän PREsso Cheap Fuel (-35%)',
    locationLabel: 'Möysän PREsso',
    description: 'All fuels (including E85 & Nitromethane) and NOS refills 35% off!',
  },
  kilpiainen_fest: {
    title: 'Kilpiäinen Sauna & Grill Night',
    locationLabel: 'Kilpiäinen Terrace',
    description: 'Sauna & Grill max out Focus and unlock a high-stakes side-bet challenge!',
  },
  paijat_championship: {
    title: 'Päijät-Häme Drag Festival (2x €)',
    locationLabel: 'Vesivehmaa Airfield',
    description: 'Big finals day: double prize money (2x €) + 50% extra sponsor bonus!',
  },
};

const ACHIEVEMENT_CATEGORIES_EN: Record<string, string> = {
  all: 'All',
  varttimaili: '🏁 Quarter Mile',
  motari: '🛣️ Highway E75',
  talli: '🔧 Garage & Fleet',
  elama: '🍺 Lahti Life',
};

const ACHIEVEMENTS_EN: Record<string, { title: string; description: string }> = {
  first_win: { title: 'First Victory!', description: 'Win your first 402-meter drag race.' },
  wins_5: { title: 'Vesivehmaa Regular', description: 'Collect a total of 5 drag race wins.' },
  wins_20: { title: 'King of the Tarmac', description: 'Collect a total of 20 drag race wins in your career.' },
  et_sub_15: { title: 'Sub-15 Seconds!', description: 'Break the 15.00-second barrier on the 402 m quarter mile.' },
  et_sub_13: { title: 'Sub-13 Seconds!', description: 'Break the 13.00-second barrier on the quarter mile.' },
  et_sub_11: { title: 'Sub-11 Seconds!', description: 'Break the 11.00-second barrier on the quarter mile.' },
  et_sub_9: { title: '9-Second Rocket!', description: 'Break the 9.00-second barrier on the quarter mile.' },
  et_sub_7: { title: 'Top Fuel Territory!', description: 'Break the 7.00-second barrier on the quarter mile.' },
  perfect_rt: { title: 'Hawk Eyes at the Tree', description: 'Post a sub-0.080 s reaction time on green without red-lighting.' },
  sidebet_win: { title: 'Side-Bet Champion', description: 'Win a cash side-bet challenge at Vesivehmaa.' },
  street_race_win: { title: 'Midnight Street Winner', description: 'Win an illegal midnight street race in Lahti.' },
  div_promote: { title: 'Moving Up', description: 'Earn promotion from Division 5 to at least Division 4.' },
  champion: { title: 'Lahti Quarter-Mile Champion', description: 'Win the Division 1 championship trophy.' },
  speed_over_120: { title: 'Speeding on Highway E75!', description: 'Blast well past the 120 km/h limit on Highway E75 (at least 140 km/h).' },
  speed_200: { title: 'Breaking 200!', description: 'Reach a top speed of at least 200 km/h on Highway E75.' },
  speed_250: { title: 'Autobahn Pace', description: 'Reach a top speed of at least 250 km/h on Highway E75.' },
  speed_300: { title: '300 km/h Club!', description: 'Reach a top speed of at least 300 km/h on Highway E75.' },
  e75_helsinki: { title: 'Southern Terminus', description: 'Drive Highway E75 southbound all the way to Helsinki (105 km).' },
  e75_rovaniemi: { title: 'Arctic Circle Conqueror', description: 'Drive Highway E75 northbound all the way to Rovaniemi (730 km).' },
  courier_done: { title: 'PREsso Express Courier', description: 'Complete a courier delivery to a city along Highway E75.' },
  first_car: { title: 'Keys in Hand', description: 'Buy your first car for your garage.' },
  hp_500: { title: '500 hp Club', description: 'Own or tune a car with at least 500 horsepower.' },
  hp_1000: { title: '1,000-Horsepower Monster', description: 'Own or tune a car with at least 1,000 horsepower.' },
  ev_owner: { title: 'Electric Shock', description: 'Buy an electric car for your garage.' },
  garage_collector: { title: 'Car Collector', description: 'Own at least 3 cars at the same time.' },
  big_garage: { title: 'Bigger Shop', description: 'Upgrade to a larger garage (Saksala, Salpakangas, or Jokimaa).' },
  engine_swap: { title: 'Heart Transplant', description: 'Install an engine swap at Kujala Tuning Shop.' },
  diesel_voimasavu: { title: 'King of Rolling Coal', description: 'Own or tune a diesel car that rolls thick black smoke.' },
  rust_restored: { title: 'Rust Gone', description: 'Repaint a rusty used car to fresh shine at Detail Putka.' },
  detail_putka_style: { title: 'Detail Putka Stylist', description: 'Customize your car’s looks (wrap, tint, or headlights) at Detail Putka.' },
  class_s_or_x: { title: 'S-Class Missile', description: 'Own or tune an S- or X-class (PI ≥ 800) machine in your garage.' },
  ahtiala_exotic: { title: 'Ahtiala VIP Client', description: 'Buy a supercar, hypercar, or race car from Ahtiala High-End.' },
  mystery_jackpot: { title: 'Flea-Market Bargain Hunter', description: 'Buy a vaguely listed mystery part from the online flea market.' },
  wrong_fuel_oops: { title: 'Wrong Nozzle!', description: 'Put diesel in a petrol car or petrol in a diesel — lesson learned.' },
  breakdown_survivor: { title: 'Stranded on the Shoulder', description: 'Suffer a mechanical breakdown in a race or on Highway E75.' },
  sauna_lover: { title: 'Proper Sauna Heat', description: 'Take a sauna at Kilpiäinen Terrace.' },
  calendar_12: { title: 'BTi Collector', description: 'Unlock at least 12 BTi calendar photos on your apartment shelf.' },
  grillikahvila_regular: { title: 'Coffee & Meat Pie!', description: 'Order a meat pie with two sausages at the Highway Grill Café.' },
  newspaper_reader: { title: 'Local Paper Reader', description: 'Read the daily Päijät-Hämeen Sanomat at the Highway Grill Café.' },
  ruplapotti_win: { title: 'Ruplapotti Spinner', description: 'Win cash on the 5-line Ruplapotti slot machine at the Grill Café.' },
  ruplapotti_jackpot: { title: 'RUPLAPOTTI 1,000 €!', description: 'Hit the 1,000 € jackpot (3× Star) on the Ruplapotti slot machine.' },
  sokeripokeri_win: { title: 'SokeriPokeri Shark', description: 'Win a hand in SokeriPokeri video poker at the Grill Café.' },
  kukonkoivu_winner: { title: 'Kukonkoivu Ruler', description: 'Win a 32-driver knockout tournament on the Kukonkoivu straight.' },
  kukonkoivu_all8: { title: 'Industrial Park Legend', description: 'Complete all 8 Kukonkoivu challenge series and claim the secret cars.' },
  kemppi_welder: { title: 'Welded-Diff Artisan', description: 'Weld a differential locked in your own garage with a Kemppiliima welder.' },
  ceramic_pro: { title: 'Ceramic Shield', description: 'Apply Kera-X1 / ÄrVeeÄs Pro treatment to an engine, gearbox, or diff.' },
  workbench_mechanic: { title: 'Garage Tinkerer', description: 'Refurbish a worn loose tuning part on your own workbench (Tier 2+ garage).' },
  prestige_hero: { title: 'New Game+ Prestige', description: 'Start a new Prestige run with tougher rivals and bigger rewards.' },
  wheelspin_lucky: { title: 'Prize Wheel Spinner', description: 'Claim a reward from the Prize Wheel after a season or Kukonkoivu victory.' },
  showstopper_cruising: { title: 'Harbour Showstopper', description: 'Win a top prize for car style at the Harbour Summer Cruising.' },
  ultra_rare_collector: { title: 'Collector’s Rarity', description: 'Order an ultra-rare special car from an overseas online dealer.' },
  sokeripokeri_double: { title: 'Double-or-Nothing Master', description: 'Win a double-up gamble in Ruplapotti or SokeriPokeri.' },
};

export function LiipolaHomeScreen() {
  const { tx, lang } = useI18n();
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
  const liipolaFocusTodo = useGameStore((s) => s.liipolaFocusTodo);
  const clearLiipolaFocusTodo = useGameStore((s) => s.clearLiipolaFocusTodo);

  useEffect(() => {
    if (!liipolaFocusTodo) return;
    const el = document.getElementById('liipola-todo-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    clearLiipolaFocusTodo();
  }, [liipolaFocusTodo, clearLiipolaFocusTodo]);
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
  const dateFullLabel =
    lang === 'en'
      ? `${WEEKDAY_EN[dateInfo.weekday] ?? dateInfo.weekday} ${dateInfo.dateLabel}`
      : dateInfo.fullLabel;
  const todInfo = TIME_OF_DAY_INFO[timeOfDay];
  const todLabel = lang === 'en' ? TOD_LABEL_EN[timeOfDay] : todInfo.label;
  const nextEv = getNextUpcomingEvent(day);
  const nextEvEn = CALENDAR_EVENT_EN[nextEv.event.type];
  const nextEvTitle = lang === 'en' && nextEvEn ? nextEvEn.title : nextEv.event.title;
  const nextEvLocation =
    lang === 'en' && nextEvEn ? nextEvEn.locationLabel : nextEv.event.locationLabel;
  const nextEvDesc = lang === 'en' && nextEvEn ? nextEvEn.description : nextEv.event.description;

  const currentWeek = Math.floor((day - 1) / 7) + 1;
  const magazineAlreadyRead = lastMagazineWeek >= currentWeek;
  const coffeeAlreadyDrunk = lastCoffeeDay >= day;
  const nextMondayDay = currentWeek * 7 + 1;
  const daysUntilNextMag = Math.max(1, nextMondayDay - day);
  const nextMagDate = getCalendarDateInfo(nextMondayDay);
  const nextMagFullLabel =
    lang === 'en'
      ? `${WEEKDAY_EN[nextMagDate.weekday] ?? nextMagDate.weekday} ${nextMagDate.dateLabel}`
      : nextMagDate.fullLabel;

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
      title={tx('Oma Kämppä — Liipola', 'Home — Liipola')}
      subtitle={tx(
        'Liipolan kerrostaloyksiö — Tietokone, keittiö, seinäkalenteri & sänky',
        'Liipola studio apartment — PC, kitchen, wall calendar & bed'
      )}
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
              {dateFullLabel} • {todLabel} ({todInfo.clock})
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border-2 border-slate-950 bg-slate-800 px-2 py-0.5 text-xs font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Fokus', 'Focus')} {fiilis} %
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
            {tx(
              'Oma rauha Liipolan mäellä. Selaa netistä osia ja käytettyjä autoja, syö kunnolla, kurkkaa kalenterista tulevat kisatapahtumat tai käy nukkumaan!',
              'Peace and quiet on Liipola hill. Browse parts and used cars online, grab a proper meal, check upcoming race events on the calendar, or turn in for the night!'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCloudSaveOpen(true)}
            className="comic-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300"
          >
            <Cloud className="h-4 w-4" aria-hidden="true" />
            <span>{tx('Pilvitallennus & Avain', 'Cloud Save & Key')}</span>
          </button>
          <button
            type="button"
            onClick={() => sleepNextDay()}
            className="comic-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-black text-white hover:bg-indigo-400"
          >
            <Bed className="h-5 w-5" aria-hidden="true" />
            <span>
              {drivingBanAlcohol
                ? tx('Nuku krapula pois → Aamu', 'Sleep Off Hangover → Morning')
                : tx('Nuku aamuun', 'Sleep Until Morning')}
            </span>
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
                {tx('Tietokonepöytä (Netti)', 'Computer Desk (Browser)')}
              </h2>
              {pendingDeliveries.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border-2 border-slate-950 bg-emerald-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                  <Package className="h-3 w-3" aria-hidden="true" />
                  {tx(
                    `${pendingDeliveries.length} pakettia tulossa`,
                    `${pendingDeliveries.length} ${pendingDeliveries.length === 1 ? 'parcel' : 'parcels'} incoming`
                  )}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {lang === 'en' ? (
                <>
                  Open <strong>LAHTI-NETTI 2000</strong>: browse <em>Naamakirja — Marketplace</em>,{' '}
                  <em>roti.tori</em>, overseas tuning shops (<em>JDM-Parts.jp</em>,{' '}
                  <em>PeakDragUSA</em>, <em>AutobahnTuning.de</em>), and <em>verkkoauto.auto</em>!
                </>
              ) : (
                <>
                  Avaa <strong>LAHTI-NETTI 2000</strong>: selaa <em>Naamakirja — Marketplace</em>,{' '}
                  <em>roti.tori</em>, ulkomaiset virityskaupat (<em>JDM-Parts.jp</em>,{' '}
                  <em>PeakDragUSA</em>, <em>AutobahnTuning.de</em>) sekä <em>verkkoauto.auto</em>!
                </>
              )}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setLocation('netti')}
              className="comic-btn flex min-h-[46px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-sky-400 px-3.5 py-2.5 text-xs font-black text-slate-950 hover:bg-sky-300 sm:text-sm"
            >
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tx('Avaa selain →', 'Open Browser →')}</span>
            </button>
            <button
              type="button"
              onClick={() => setLeaderboardOpen(true)}
              className="comic-btn flex min-h-[46px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-3.5 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 sm:text-sm"
            >
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Top 10</span>
              {leaderboardOptIn && playerNickname && (
                <span className="max-w-[90px] truncate rounded bg-slate-950/20 px-1.5 py-0.5 text-[10px]">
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
              {tx('Seinäkalenteri & Tulevat Eventit', 'Wall Calendar & Upcoming Events')}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {nextEv.daysUntil === 0 ? (
                <>
                  <strong className="text-emerald-400">{tx('TÄNÄÄN:', 'TODAY:')}</strong>{' '}
                  {nextEvTitle} — {nextEvDesc}
                </>
              ) : (
                <>
                  {tx('Seuraava tapahtuma', 'Next event in')}{' '}
                  <strong className="text-amber-300">
                    {lang === 'en' ? `${nextEv.daysUntil} d` : `${nextEv.daysUntil} pv päästä`}
                  </strong>
                  : <strong>{nextEvTitle}</strong> ({nextEvLocation}).
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            {tx('Avaa Lahden Kesäkalenteri', 'Open Lahti Summer Calendar')}
          </button>
        </div>

        {/* 3. Kitchen -> Eat & Coffee */}
        <div className="comic-card p-4">
          <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-orange-400">
            <Utensils className="h-5 w-5" aria-hidden="true" />
            {tx('Keittiö — Syö & Keitä kahvit', 'Kitchen — Eat & Brew Coffee')}
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            {tx(
              'Tyhjällä mahalla ei voi vaihtaa tarkasti. Pidä kuskin Fokus korkealla!',
              'You can’t hit crisp shifts on an empty stomach. Keep Driver Focus high!'
            )}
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
                  ? tx('Talli Mokka juotu tänään (1 / päivä)', 'Garage Mocha brewed today (1 / day)')
                  : tx('Talli Mokka (+12 % Fokus • 1 / päivä)', 'Garage Mocha (+12% Focus • 1 / day)')}
              </span>
              <span
                className={`font-mono ${
                  coffeeAlreadyDrunk ? 'text-slate-400' : 'text-emerald-400'
                }`}
              >
                {coffeeAlreadyDrunk ? tx('Huomenna', 'Tomorrow') : tx('Ilmainen', 'Free')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => eatAtHome('pizza')}
              className="comic-btn flex min-h-[44px] w-full items-center justify-between rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700"
            >
              <span className="flex items-center gap-2">
                <Pizza className="h-4 w-4 text-orange-400" aria-hidden="true" />
                {tx('Mikropizza (+28 % Fokus • ⏱ +1 jakso)', 'Microwave Pizza (+28% Focus • ⏱ +1 period)')}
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
                {tx('Kunnon pihvi (Fokus 100 % • ⏱ +1 jakso)', 'Proper Steak (100% Focus • ⏱ +1 period)')}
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
                {tx('Viikon Autolehti (BTi / Kasi-Pörinä)', 'Weekly Car Magazine (BTi / V8 Rumble)')}
              </h2>
              <span
                className={`rounded-md border-2 border-slate-950 px-2 py-0.5 text-[10px] font-black uppercase ${
                  magazineAlreadyRead
                    ? 'bg-slate-700 text-slate-300'
                    : 'bg-emerald-400 text-slate-950'
                }`}
              >
                {magazineAlreadyRead
                  ? tx('Luettu', 'Read')
                  : tx(`Viikko ${currentWeek} UUSI!`, `Week ${currentWeek} NEW!`)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {lang === 'en' ? (
                <>
                  Published <strong>once a week on Mondays</strong>! Always includes a valuable perk
                  (such as a -25% Kujala coupon, free full tank at Esso, a special challenge, or
                  Pro Focus).
                </>
              ) : (
                <>
                  Ilmestyy <strong>kerran viikossa maanantaisin</strong>! Sisältää aina arvokkaan
                  edun (esim. Kujalan -25 % kuponki, ilmainen täystankkaus Essolla, erikoishaaste tai
                  Pro-fokus).
                </>
              )}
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
                {tx(
                  `Seuraava numero ilmestyy: ${nextMagFullLabel} (${daysUntilNextMag} pv päästä)`,
                  `Next issue arrives: ${nextMagFullLabel} (in ${daysUntilNextMag} d)`
                )}
              </div>
            )}
            <button
              type="button"
              disabled={magazineAlreadyRead}
              onClick={() => readCarMagazine()}
              className="comic-btn min-h-[46px] w-full rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-400"
            >
              {magazineAlreadyRead
                ? tx(
                    `Luettu tällä viikolla (Aukeaa ${nextMagFullLabel})`,
                    `Read this week (Unlocks ${nextMagFullLabel})`
                  )
                : tx(
                    'Lue viikon numero (⏱ +1 jakso • Lahja!)',
                    'Read Weekly Issue (⏱ +1 period • Perk!)'
                  )}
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
              {tx('Palkintohylly', 'Trophy Shelf')}
            </h2>
            <p className="text-xs text-slate-300">
              {tx(
                'Voitetut mestaruuspokaalit, divisioonamerkit ja urasi huippuajat.',
                'Championship trophies, division plaques, and your career best times.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-black">
            <span className="rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-1 text-slate-950">
              🏆 {tx('Pokaalit:', 'Trophies:')} {trophies}
            </span>
            <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-emerald-400">
              {tx('Voitot:', 'Wins:')} {totalCareerWins}
            </span>
            {bestEt !== null && (
              <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-sky-300">
                402m: {bestEt.toFixed(3)} s
              </span>
            )}
            {bestTopSpeed > 0 && (
              <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-amber-300">
                {tx('Motari:', 'E75:')} {bestTopSpeed} km/h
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
              const plaqueLabel =
                idx === DIVISIONS.length - 1
                  ? tx('Top Fuel SM', 'Top Fuel')
                  : tx(`${5 - idx}. Divisioona`, `Division ${5 - idx}`);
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
                  <div className="mt-1 text-[11px] font-black">{plaqueLabel}</div>
                  <div className="text-[10px] font-bold opacity-80">
                    {isChamp
                      ? `${tx('Mestari', 'Champion')} ×${trophies}`
                      : reached
                        ? tx('Saavutettu', 'Reached')
                        : tx('Lukittu', 'Locked')}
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
                  New Game+ Prestige{' '}
                  {prestigeLevel > 0
                    ? `(${tx('Nykyinen:', 'Current:')} ★P${prestigeLevel})`
                    : ''}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                {hasBeatenGame
                  ? tx(
                      'Kaikki divisioonat ja Top Fuel SM -pokaali voitettu! Voit nyt aloittaa uuden Prestige-kierroksen kovemmilla vastustajilla säilyttäen autosi, rahasi ja tallisi.',
                      'All divisions and the Top Fuel Championship trophy conquered! You can now start a new Prestige run with tougher rivals while keeping your cars, cash, and garage.'
                    )
                  : tx(
                      'Lukittu: Aja kaikki 6 divisioonaa loppuun ja voita Top Fuel SM -mestaruuspokaali avataksesi New Game+ Prestige -tilan.',
                      'Locked: Complete all 6 divisions and win the Top Fuel Championship trophy to unlock New Game+ Prestige mode.'
                    )}
              </p>
            </div>
            <button
              type="button"
              disabled={!hasBeatenGame}
              onClick={() => startNewGamePlusPrestige()}
              className="comic-btn min-h-[42px] shrink-0 rounded-xl bg-fuchsia-400 px-4 py-2 text-xs font-black uppercase text-slate-950 hover:bg-fuchsia-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              {hasBeatenGame
                ? tx(`⭐ Aloita Prestige ${prestigeLevel + 1}`, `⭐ Start Prestige ${prestigeLevel + 1}`)
                : tx('🔒 Kaikki pokaalit vaaditaan', '🔒 All Trophies Required')}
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
              {tx('Lehti- & BTi-kalenterihylly', 'Magazine & BTi Calendar Shelf')}
            </h2>
            <p className="text-xs text-slate-300">
              {tx(
                'Kaikki 24 BTi-tyttökalenterikuvaa. Klikkaa avattua kuvaa katsoaksesi sen isona — avaamattomat viikot näkyvät harmaana raksin kanssa!',
                'All 24 BTi calendar photos. Click any unlocked photo to view it full-size — locked weeks appear grayed out with an X!'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-black">
            <span className="rounded-lg border-2 border-slate-950 bg-pink-400 px-2.5 py-1 text-slate-950">
              📅 {tx('Avattu:', 'Unlocked:')} {unlockedCalendarWeeks.length} / 24
            </span>
            <span className="rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-emerald-300">
              📖 {tx('Lehdet:', 'Issues:')} {magazinesRead}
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
                    alt={
                      isUnlocked
                        ? page.carTitle
                        : tx(`Lukittu kalenterikuva viikko ${page.week}`, `Locked calendar photo week ${page.week}`)
                    }
                    loading="lazy"
                    className={`h-full w-full object-cover ${
                      isUnlocked ? '' : 'scale-105 opacity-30 grayscale blur-[1px]'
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
                    {tx('Vko', 'Wk')} {page.week}
                  </span>
                </div>
                <div className="truncate px-1.5 py-1 text-[10px] font-bold text-slate-200">
                  {isUnlocked ? page.carTitle : tx('Ei vielä avattu', 'Not unlocked yet')}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7. Kämpän To-Do -lista (Achievement-järjestelmä + Varttimaili keltamusta progress bar) */}
      <section id="liipola-todo-section" className="comic-card scroll-mt-24 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-amber-400">
              <ListTodo className="h-5 w-5" aria-hidden="true" />
              {tx('To-Do -lista — Saavutukset', 'To-Do List — Achievements')}
            </h2>
            <p className="text-xs text-slate-300">
              {tx(
                'Tarkasta suoritetut tavoitteet ja katso, mitä Lahden katuauto-uralta vielä puuttuu!',
                'Review your completed milestones and see what’s still left in your Lahti street-racing career!'
              )}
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
                    {tx('EDISTYMINEN:', 'PROGRESS:')} {pct} % ({unlockedAchievements.length} / {ACHIEVEMENTS.length})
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
              {lang === 'en' ? (ACHIEVEMENT_CATEGORIES_EN[cat.id] ?? cat.label) : cat.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {filteredAchievements.map((ach) => {
            const done = unlockedAchievements.includes(ach.id);
            const achEn = ACHIEVEMENTS_EN[ach.id];
            const achTitle = lang === 'en' && achEn ? achEn.title : ach.title;
            const achDesc = lang === 'en' && achEn ? achEn.description : ach.description;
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
                      {achTitle}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                    {achDesc}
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
          aria-label={tx(
            `BTi Kalenteri Viikko ${selectedCalendarPage.week}`,
            `BTi Calendar Week ${selectedCalendarPage.week}`
          )}
          onClick={() => setSelectedCalendarPage(null)}
        >
          <div
            className="comic-card relative w-full max-w-2xl overflow-hidden bg-[#131926] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5">
              <div>
                <span className="rounded bg-amber-400 px-2 py-0.5 font-mono text-[10px] font-black text-slate-950">
                  {selectedCalendarPage.badge} • {tx('VIIKKO', 'WEEK')}{' '}
                  {selectedCalendarPage.week} / 24
                </span>
                <h3 className="mt-1 font-comic text-2xl tracking-wide text-white">
                  {selectedCalendarPage.carTitle} — {selectedCalendarPage.modelName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCalendarPage(null)}
                aria-label={tx('Sulje kuva', 'Close image')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border-2 border-slate-950 bg-black">
              <img
                src={selectedCalendarPage.image}
                alt={selectedCalendarPage.carTitle}
                className="max-h-[62vh] w-full object-contain"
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
