import { useEffect, useRef } from 'react';
import { Calendar, Clock, Flag, Package, Sparkles, X } from 'lucide-react';
import { GTI_WEEKLY_PAGES } from '../data/btiCalendar';
import {
  getCalendarDateInfo,
  getEventForDay,
  getNextUpcomingEvent,
  TIME_OF_DAY_INFO,
  TIME_OF_DAY_ORDER,
} from '../data/calendar';
import { DIVISIONS } from '../data/divisions';
import { DATA_TRANSLATIONS_EN } from '../i18n/dataTranslationsEn';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';
import { CalendarEventDef, TimeOfDay } from '../types';

const WEEKDAY_EN: Record<string, string> = {
  Ma: 'Mon',
  Ti: 'Tue',
  Ke: 'Wed',
  To: 'Thu',
  Pe: 'Fri',
  La: 'Sat',
  Su: 'Sun',
};

const TOD_EN: Record<TimeOfDay, { label: string; shortDesc: string }> = {
  morning: {
    label: 'MORNING',
    shortDesc: 'Fresh morning in Lahti. Shops and the runway are open!',
  },
  afternoon: {
    label: 'AFTERNOON',
    shortDesc: 'Busy afternoon — perfect time for racing and shopping.',
  },
  evening: {
    label: 'EVENING',
    shortDesc: 'Summer evening! Vesivehmaa evening runs and Kilpiäinen sauna await.',
  },
  night: {
    label: 'NIGHT',
    shortDesc: 'Late night. Browse online at Liipola or sleep until morning!',
  },
};

const EVENT_EN: Record<
  CalendarEventDef['type'],
  { title: string; shortTitle: string; locationLabel: string; description: string }
> = {
  kujala_sale: {
    title: 'Kujala Tuning Day (-20%)',
    shortTitle: 'Kujala -20%',
    locationLabel: 'Kujala Tuning Shop',
    description: 'All tuning parts and machine shop work are 20% off all day!',
  },
  laune_cruising: {
    title: 'Laune Friday Cruising',
    shortTitle: 'Cruising +50%',
    locationLabel: 'Kilpiäinen & Vesivehmaa',
    description: '+50% bigger cash payouts on street challenges and a guaranteed challenge at the BBQ!',
  },
  vesivehmaa_gp: {
    title: 'Vesivehmaa Sunday GP (2x €)',
    shortTitle: 'GP 2x €',
    locationLabel: 'Vesivehmaa Airfield',
    description: 'Double prize money (2x €) for every season race at Vesivehmaa!',
  },
  esso_cheap_fuel: {
    title: 'Möysän PREsso Cheap Fuel (-35%)',
    shortTitle: 'PREsso -35%',
    locationLabel: 'Möysän PREsso',
    description: 'All fuel grades (including E85 & Nitromethane) and NOS refills are 35% off!',
  },
  kilpiainen_fest: {
    title: 'Kilpiäinen Sauna & BBQ Night',
    shortTitle: 'Sauna Night',
    locationLabel: 'Kilpiäinen Terrace',
    description: 'Sauna & BBQ restore Focus to full and unlock a high-stakes street challenge!',
  },
  paijat_championship: {
    title: 'Päijät-Häme Drag Festival (2x €)',
    shortTitle: 'Drag Festival',
    locationLabel: 'Vesivehmaa Airfield',
    description: 'Grand finale day: double prize money (2x €) + 50% extra bonus from sponsors!',
  },
};

const GTI_TAGLINES_EN: Record<number, string> = {
  1: '"Big V8 rumbling and chrome gleaming — anyone brave enough for the next lane?"',
  2: '"Boost maxed out and wrench in hand — no sleeping in the garage tonight!"',
  3: '"Hottest starter girl at Vesivehmaa — keep your eyes on the tree, not the hood!"',
  4: '"V-Tekki kicks in as the summer night warms up — see you at the harbor at sunset!"',
  5: '"Bayside Blue glowing under studio lights — who dares challenge Godzilla on the line?"',
  6: '"German iron and deep-dish rims — a gentleman’s rocket built for Vesivehmaa!"',
  7: '"AWD biting the tarmac and boxer rumbling — gold wheels shining bright!"',
  8: '"Rotary screaming past 9,000 RPM — yellow lightning ready for night runs!"',
  9: '"Redblock, big turbo, and boxy style — the true northern sleeper!"',
  10: '"Anti-lag armed and full throttle off the line — this AWD beast takes no prisoners!"',
  11: '"Intercooler peeking behind the grille — never underestimate a Liipola Laada!"',
  12: '"Whale tail and wide fenders — a classic that turns every head at the harbor!"',
  13: '"No noise, no clutch — just 1,020 horsepower of instant electric thrust!"',
  14: '"Chrome blower towering through the hood — American muscle at its finest!"',
  15: '"Slammed DX with polished lips — a timeless Lahti street favorite!"',
  16: '"Boxy fenders and gold PeePeeÄs wheels — a Bavarian legend in peak form!"',
  17: '"Quad-headlight grille and wide lips — the hottest ’80s hot hatch under the lights!"',
  18: '"Five-cylinder turbo singing and AWD clawing — a Group B icon in Lahti!"',
  19: '"Dark green muscle classic and chrome wheels — Bullitt spirit at Vesivehmaa!"',
  20: '"Pearl purple drift coupe on bronze wheels — ready for midnight runs!"',
  21: '"Orange American iron with black stripes — pure quarter-mile power!"',
  22: '"Tall rear wing and DTM arches — a star-badged legend nobody passes easily!"',
  23: '"Twin-turbo V8 and red supercar legend — the ultimate dream poster for the garage wall!"',
  24: '"Nitromethane, chrome, and 400 km/h — the premier class finale of Varttimaili!"',
};

export function CalendarModal() {
  const { lang, tx } = useI18n();
  const calendarOpen = useGameStore((s) => s.calendarOpen);
  const setCalendarOpen = useGameStore((s) => s.setCalendarOpen);
  const day = useGameStore((s) => s.day);
  const season = useGameStore((s) => s.season);
  const seasonEndDay = useGameStore((s) => s.seasonEndDay);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const raceInSeason = useGameStore((s) => s.raceInSeason);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);

  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (calendarOpen && !dialog.open) {
      dialog.showModal();
    } else if (!calendarOpen && dialog.open) {
      dialog.close();
    }
  }, [calendarOpen]);

  if (!calendarOpen) return null;

  const locWeekday = (wd: string) => (lang === 'en' ? (WEEKDAY_EN[wd] ?? wd) : wd);
  const locFullDate = (info: { weekday: string; dateLabel: string; fullLabel: string }) =>
    lang === 'en' ? `${locWeekday(info.weekday)} ${info.dateLabel}` : info.fullLabel;
  const locEvent = (ev: CalendarEventDef) =>
    lang === 'en' ? { ...ev, ...(EVENT_EN[ev.type] ?? {}) } : ev;
  const locTod = (slot: TimeOfDay) =>
    lang === 'en'
      ? { ...TIME_OF_DAY_INFO[slot], ...TOD_EN[slot] }
      : TIME_OF_DAY_INFO[slot];

  const todayInfo = getCalendarDateInfo(day);
  const todInfo = locTod(timeOfDay);
  const nextEvRaw = getNextUpcomingEvent(day);
  const nextEv = { ...nextEvRaw, event: locEvent(nextEvRaw.event) };
  const div = DIVISIONS[divisionIndex] ?? DIVISIONS[0];
  const divShortName = lang === 'en' ? (DATA_TRANSLATIONS_EN[div.shortName] ?? div.shortName) : div.shortName;
  const endDay = seasonEndDay || day + 20;
  const endDayInfo = getCalendarDateInfo(endDay);
  const daysLeft = Math.max(0, endDay - day);
  const racesLeft = Math.max(0, div.racesPerSeason - raceInSeason);
  const currentWeek = Math.floor((day - 1) / 7) + 1;
  const gtiPage = GTI_WEEKLY_PAGES[(currentWeek - 1) % GTI_WEEKLY_PAGES.length];
  const gtiTagline = lang === 'en' ? (GTI_TAGLINES_EN[gtiPage.week] ?? gtiPage.tagline) : gtiPage.tagline;

  // Build 14-day calendar window starting from today
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = day + i;
    const rawEv = getEventForDay(d);
    return {
      dayNum: d,
      isToday: i === 0,
      isSeasonEnd: d === endDay,
      dateInfo: getCalendarDateInfo(d),
      event: rawEv ? locEvent(rawEv) : null,
      deliveries: pendingDeliveries.filter((p) => p.arrivesOnDay === d),
    };
  });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="calendar-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        setCalendarOpen(false);
      }}
      className="w-full max-w-2xl rounded-2xl border-[3px] border-slate-950 bg-[#181f2e] p-0 text-slate-100 shadow-[6px_6px_0_#020617]"
    >
      <div className="hazard-strip h-2 w-full" />
      <div className="p-4 sm:p-5">
        {/* Persona-style Bold Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-950 bg-amber-400 px-3 py-1.5 text-slate-950 shadow-[3px_3px_0_#020617] -rotate-2">
              <span className="text-[10px] font-black uppercase leading-none">
                {locWeekday(todayInfo.weekday)}
              </span>
              <span className="font-comic text-2xl leading-none">{todayInfo.dateLabel}</span>
            </div>
            <div>
              <h1
                id="calendar-modal-title"
                className="font-comic text-2xl tracking-wider text-white sm:text-3xl"
              >
                {tx('LAHDEN KESÄKALENTERI', 'LAHTI SUMMER CALENDAR')}
              </h1>
              <div className="mt-0.5 flex items-center gap-2 text-xs font-bold text-slate-300">
                <Clock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>
                  {todInfo.label} ({todInfo.clock}) — {todInfo.shortDesc}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCalendarOpen(false)}
            aria-label={tx('Sulje kalenteri', 'Close calendar')}
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-red-500 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Spiral-Bound GTi-Magazine Weekly Garage Wall Calendar Poster */}
        <div className="relative mt-4 overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-slate-950 shadow-[4px_4px_0_#020617]">
          {/* Metallic spiral binding rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-around px-6"
          >
            {Array.from({ length: 9 }).map((_, idx) => (
              <span
                key={idx}
                className="h-3.5 w-2 rounded-b-full border-x-2 border-b-2 border-slate-950 bg-gradient-to-b from-slate-200 to-slate-500 shadow-sm"
              />
            ))}
          </div>

          <div className="relative aspect-[16/8.2] w-full overflow-hidden">
            <img
              src={gtiPage.image}
              alt={`${gtiPage.carTitle} & ${gtiPage.modelName} — ${tx('BTi-seinäkalenteri', 'BTi wall calendar')}`}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

            {/* Top Magazine Corner Sticker */}
            <div className="absolute left-3 top-4 flex flex-wrap items-center gap-1.5">
              <span className="rounded-md border-2 border-slate-950 bg-pink-500 px-2 py-0.5 font-comic text-xs tracking-wider text-white shadow-[2px_2px_0_#020617]">
                {gtiPage.badge}
              </span>
              <span className="rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950 shadow-[2px_2px_0_#020617]">
                {tx('Viikko', 'Week')} {currentWeek} • {tx('Kuva', 'Photo')}{' '}
                {((currentWeek - 1) % GTI_WEEKLY_PAGES.length) + 1} / {GTI_WEEKLY_PAGES.length}
              </span>
            </div>

            {/* Bottom Pin-up Caption */}
            <div className="absolute inset-x-3 bottom-2.5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="font-comic text-xl leading-none tracking-wide text-amber-300 drop-shadow-[2px_2px_0_#020617] sm:text-2xl">
                  {gtiPage.carTitle}
                </div>
                <div className="mt-0.5 text-xs font-bold italic text-slate-100 drop-shadow-[1px_1px_0_#020617]">
                  {gtiTagline}
                </div>
              </div>
              <span className="rounded-lg border-2 border-slate-950 bg-slate-950/85 px-2.5 py-1 text-[11px] font-black text-pink-300">
                ★ {gtiPage.modelName}
              </span>
            </div>
          </div>
        </div>

        {/* Daily Rhythm Strip (Aamu -> Päivä -> Ilta -> Yö) */}
        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {TIME_OF_DAY_ORDER.map((slot) => {
            const info = locTod(slot);
            const active = slot === timeOfDay;
            return (
              <div
                key={slot}
                className={`rounded-xl border-2 border-slate-950 px-2 py-1.5 text-center transition ${
                  active ? 'shadow-[2px_2px_0_#020617] scale-[1.02]' : 'bg-slate-900 opacity-55'
                }`}
                style={
                  active
                    ? { backgroundColor: info.badgeBg, color: info.badgeText }
                    : undefined
                }
              >
                <div className="text-xs font-black">{info.label}</div>
                <div className="font-mono text-[10px] font-bold">{info.clock}</div>
              </div>
            );
          })}
        </div>

        {/* Season Calendar Deadline Banner */}
        <div
          className={`mt-4 rounded-xl border-2 border-slate-950 p-3 shadow-[3px_3px_0_#020617] ${
            daysLeft <= 3
              ? 'bg-red-950/90 text-red-100'
              : daysLeft <= 6
                ? 'bg-amber-950/80 text-amber-100'
                : 'bg-slate-900/95 text-slate-100'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide">
              <Flag className="h-4 w-4 text-red-400" aria-hidden="true" />
              <span>
                {tx(
                  `Kausi ${season} (${divShortName}) päättyy: ${locFullDate(endDayInfo)}`,
                  `Season ${season} (${divShortName}) ends: ${locFullDate(endDayInfo)}`
                )}
              </span>
            </div>
            <span
              className={`rounded-md border-2 border-slate-950 px-2 py-0.5 font-mono text-[11px] font-black ${
                daysLeft <= 3
                  ? 'bg-red-500 text-white'
                  : 'bg-amber-400 text-slate-950'
              }`}
            >
              {daysLeft === 0
                ? tx('VIIMEINEN PÄIVÄ!', 'FINAL DAY!')
                : tx(`${daysLeft} pv jäljellä`, `${daysLeft} d left`)}{' '}
              • {raceInSeason}/{div.racesPerSeason} {tx('kisaa', 'races')}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-300">
            {lang === 'en' ? (
              <>
                Complete the remaining <strong>{racesLeft}</strong> season races at Vesivehmaa
                before the deadline — unrun races award 0 points when the season closes!
              </>
            ) : (
              <>
                Aja loput <strong>{racesLeft}</strong> kausikisaa Vesivehmaalla ennen määräpäivää —
                ajamattomista lähdöistä jää 0 pistettä kun kausi sulkeutuu!
              </>
            )}
          </p>
        </div>

        {/* Next / Active Event Spotlight */}
        <div
          className="mt-4 rounded-xl border-2 border-slate-950 p-3.5 shadow-[3px_3px_0_#020617]"
          style={{
            background: `linear-gradient(135deg, ${nextEv.event.accentColor}33, #0f172a)`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-md border-2 border-slate-950 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950"
              style={{ backgroundColor: nextEv.event.accentColor }}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {nextEv.daysUntil === 0
                ? tx('TÄNÄÄN KÄYNNISSÄ!', 'ACTIVE TODAY!')
                : tx(
                    `${nextEv.daysUntil} PÄIVÄÄ TAPAHTUMAAN`,
                    `${nextEv.daysUntil} ${nextEv.daysUntil === 1 ? 'DAY' : 'DAYS'} UNTIL EVENT`
                  )}
            </span>
            <span className="font-mono text-xs font-bold text-slate-300">
              {locFullDate(getCalendarDateInfo(nextEv.targetDay))} • {nextEv.event.locationLabel}
            </span>
          </div>
          <div className="mt-1.5 font-comic text-xl tracking-wide text-white">
            {nextEv.event.title}
          </div>
          <p className="mt-0.5 text-xs text-slate-200">{nextEv.event.description}</p>
        </div>

        {/* 14-Day Persona Calendar Grid */}
        <div className="mt-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-400">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{tx('Tulevat 14 päivää', 'Next 14 Days')}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
            {days.map((cell) => (
              <div
                key={cell.dayNum}
                className={`flex min-h-[78px] flex-col justify-between rounded-xl border-2 border-slate-950 p-2 ${
                  cell.isSeasonEnd
                    ? 'bg-red-600/25 ring-2 ring-red-500'
                    : cell.isToday
                      ? 'bg-amber-400/20 ring-2 ring-amber-400'
                      : cell.event
                        ? 'bg-slate-800/95'
                        : 'bg-slate-900/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-black uppercase ${
                      cell.dateInfo.isWeekend ? 'text-red-400' : 'text-slate-400'
                    }`}
                  >
                    {locWeekday(cell.dateInfo.weekday)}
                  </span>
                  <span className="font-mono text-xs font-black text-white">
                    {cell.dateInfo.dateLabel}
                  </span>
                </div>

                <div className="mt-1 space-y-1">
                  {cell.isSeasonEnd && (
                    <div className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black leading-tight text-white">
                      {tx('🏁 KAUSI PÄÄTTYY!', '🏁 SEASON ENDS!')}
                    </div>
                  )}
                  {cell.event && (
                    <div
                      className="rounded px-1.5 py-0.5 text-[10px] font-black leading-tight text-slate-950"
                      style={{ backgroundColor: cell.event.accentColor }}
                      title={`${cell.event.title}: ${cell.event.description}`}
                    >
                      {cell.event.shortTitle}
                    </div>
                  )}
                  {cell.deliveries.length > 0 && (
                    <div className="flex items-center gap-1 rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      <Package className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{tx('Paketti', 'Delivery')}</span>
                    </div>
                  )}
                  {cell.isToday && !cell.event && (
                    <div className="text-[10px] font-black text-amber-400">
                      {tx('TÄNÄÄN', 'TODAY')}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          autoFocus
          onClick={() => setCalendarOpen(false)}
          className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 hover:bg-amber-300"
        >
          {tx('Sulje kalenteri', 'Close Calendar')}
        </button>
      </div>
    </dialog>
  );
}
