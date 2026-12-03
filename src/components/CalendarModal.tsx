import { useEffect, useRef } from 'react';
import { Calendar, Clock, Flag, Package, Sparkles, X } from 'lucide-react';
import {
  getCalendarDateInfo,
  getEventForDay,
  getNextUpcomingEvent,
  TIME_OF_DAY_INFO,
  TIME_OF_DAY_ORDER,
} from '../data/calendar';
import { DIVISIONS } from '../data/divisions';
import { useGameStore } from '../store/useGameStore';

interface GtiPinupPage {
  image: string;
  modelName: string;
  carTitle: string;
  tagline: string;
  badge: string;
}

const GTI_WEEKLY_PAGES: GtiPinupPage[] = [
  {
    image: '/calendar/gti_week1.jpg',
    modelName: 'Sini, 23 • Lahti',
    carTitle: "Dodge Charger R/T ('69)",
    tagline: '"Iso kasi murisee ja pelti kiiltää — uskaltaako kukaan viereiselle kaistalle?"',
    badge: 'BTi TUNING • MUSCLE SPECIAL',
  },
  {
    image: '/calendar/gti_week2.jpg',
    modelName: 'Mira, 24 • Vesijärvi',
    carTitle: "Toyota Supra Mk4 ('95)",
    tagline: '"Ahdot tapissa ja jakoavain kädessä — tänään ei jäädä talliin nukkumaan!"',
    badge: 'BTi TUNING • JDM NIGHTS',
  },
  {
    image: '/calendar/gti_week3.jpg',
    modelName: 'Roosa, 22 • Asikkala',
    carTitle: "BMW E36 325i Coupe ('94)",
    tagline: '"Vesivehmaan kuumin lähtötyttö — pidä katse lähtövaloissa äläkä konepellissä!"',
    badge: 'BTi TUNING • EURO DRAG',
  },
  {
    image: '/calendar/gti_week4.jpg',
    modelName: 'Jenna, 25 • Hollola',
    carTitle: "Honda Civic Sedan ('92)",
    tagline: '"VTEC potkaisee ja kesäilta lämpiää — satamassa nähdään auringonlaskun aikaan!"',
    badge: 'BTi TUNING • SUMMER CRUISING',
  },
  {
    image: '/calendar/gti_week5.jpg',
    modelName: 'Veera, 24 • Lahti',
    carTitle: "Nissan Skyline GT-R R34 ('99)",
    tagline: '"Bayside Blue hohtaa studiovalossa — kuka uskaltaa haastaa Godzillan viivalla?"',
    badge: 'BTi TUNING • JDM LEGEND',
  },
  {
    image: '/calendar/gti_week6.jpg',
    modelName: 'Emilia, 26 • Mukkula',
    carTitle: "Mercedes-Benz W124 500E ('92)",
    tagline: '"Saksalaista rautaa ja leveät huulivanteet — herrasmiesraketti Vesivehmaalle!"',
    badge: 'BTi TUNING • EURO CLASSIC',
  },
  {
    image: '/calendar/gti_week7.jpg',
    modelName: 'Noora, 23 • Nastola',
    carTitle: "Subaru Impreza WRX STI ('04)",
    tagline: '"Neliveto puree asfalttiin ja bokseri murisee — kultavanteet kiiltävät!"',
    badge: 'BTi TUNING • RALLY ICON',
  },
  {
    image: '/calendar/gti_week8.jpg',
    modelName: 'Iida, 22 • Laune',
    carTitle: "Mazda RX-7 FD ('95)",
    tagline: '"Wankel kiertää yli 9 000 rpm — keltainen salama valmiina ilta-ajoihin!"',
    badge: 'BTi TUNING • ROTARY SPECIAL',
  },
  {
    image: '/calendar/gti_week9.jpg',
    modelName: 'Oona, 24 • Sopenkorpi',
    carTitle: "Volvo 240 Turbo ('84)",
    tagline: '"Punalohko, iso ahdin ja kulmikas tyyli — pohjoisen todellinen sleeper!"',
    badge: 'BTi TUNING • SWEDISH BRICK',
  },
  {
    image: '/calendar/gti_week10.jpg',
    modelName: 'Henna, 25 • Renkomäki',
    carTitle: "Mitsubishi Lancer Evo VI ('99)",
    tagline: '"Paukku päälle ja täyskaasulla viivalta — tämä nelikko ei jää katselemaan!"',
    badge: 'BTi TUNING • TURBO AWD',
  },
  {
    image: '/calendar/gti_week11.jpg',
    modelName: 'Saara, 23 • Liipola',
    carTitle: "Lada 1200L Turbo ('80)",
    tagline: '"Välijäähdytin vilkkuu maskin takaa — älä koskaan aliarvioi Liipolan Ladaa!"',
    badge: 'BTi TUNING • SLEEPER KING',
  },
  {
    image: '/calendar/gti_week12.jpg',
    modelName: 'Lotta, 26 • Kariniemi',
    carTitle: "Porsche 911 Turbo ('88)",
    tagline: '"Valaanpyrstö ja leveät lokasuojat — klassikko, joka kääntää päät satamassa!"',
    badge: 'BTi TUNING • STUTTGART PRO',
  },
  {
    image: '/calendar/gti_week13.jpg',
    modelName: 'Kiia, 25 • Keskusta',
    carTitle: "Tesla Model S Plaid ('23)",
    tagline: '"Ei ääntä, ei kytkintä — vain 1 020 hevosvoimaa välitöntä sähköpotkua!"',
    badge: 'BTi TUNING • ELECTRIC FURY',
  },
  {
    image: '/calendar/gti_week14.jpg',
    modelName: 'Viivi, 24 • Möysä',
    carTitle: "Chevrolet El Camino Blower ('65)",
    tagline: '"Kromattu remmiahdin konepellistä läpi — jenkkirautaa parhaimmillaan!"',
    badge: 'BTi TUNING • BLOWER V8',
  },
  {
    image: '/calendar/gti_week15.jpg',
    modelName: 'Pinja, 22 • Ahtiala',
    carTitle: "Toyota Corolla DX ('82)",
    tagline: '"Deksu tontissa ja huulivanteet kiiltää — Lahden kylien ikuinen suosikki!"',
    badge: 'BTi TUNING • RETRO RWD',
  },
  {
    image: '/calendar/gti_week16.jpg',
    modelName: 'Anni, 24 • Jalkaranta',
    carTitle: "BMW E30 M3 ('89)",
    tagline: '"Leveät lokasuojat ja kultaiset BBS:t — baijerilainen legenda parhaassa iskussa!"',
    badge: 'BTi TUNING • DTM ICON',
  },
  {
    image: '/calendar/gti_week17.jpg',
    modelName: 'Minttu, 23 • Kerinkallio',
    carTitle: "Volkswagen Golf Mk2 GTI ('89)",
    tagline: '"Nelivalomaski ja leveät huulet — 80-luvun kuumin katuauto studiovalossa!"',
    badge: 'BTi TUNING • EURO HOT HATCH',
  },
  {
    image: '/calendar/gti_week18.jpg',
    modelName: 'Neea, 25 • Tonttila',
    carTitle: "Audi Sport Quattro ('84)",
    tagline: '"Viisipyttyinen turbo laulaa ja neliveto raapii — B-ryhmän ikoni Lahdessa!"',
    badge: 'BTi TUNING • GROUP B LEGEND',
  },
  {
    image: '/calendar/gti_week19.jpg',
    modelName: 'Ella, 24 • Paavola',
    carTitle: "Ford Mustang Fastback ('68)",
    tagline: '"Tummanvihreä muskeliklassikko ja kromivanteet — Bullitt-henkeä Vesivehmaalle!"',
    badge: 'BTi TUNING • V8 FASTBACK',
  },
  {
    image: '/calendar/gti_week20.jpg',
    modelName: 'Linnea, 22 • Kiveriö',
    carTitle: "Nissan 200SX S13 ('91)",
    tagline: '"Helmiäisvioletti drift-coupe ja pronssivanteet — yöajoihin valmis!"',
    badge: 'BTi TUNING • DRIFT & DRAG',
  },
  {
    image: '/calendar/gti_week21.jpg',
    modelName: 'Sanni, 26 • Myllypohja',
    carTitle: "Chevrolet Camaro SS ('69)",
    tagline: '"Oranssi jenkkirauta mustilla raidoilla — puhdasta voimaa varttimailille!"',
    badge: 'BTi TUNING • CLASSIC MUSCLE',
  },
  {
    image: '/calendar/gti_week22.jpg',
    modelName: 'Tiia, 25 • Kartano',
    carTitle: "Mercedes-Benz 190E Evo II ('90)",
    tagline: '"Korkea takasiipi ja DTM-levikkeet — tähtikeula, jota ei ohiteta helpolla!"',
    badge: 'BTi TUNING • DTM SPECIAL',
  },
  {
    image: '/calendar/gti_week23.jpg',
    modelName: 'Aino, 24 • Ankkuri',
    carTitle: "Ferrari F40 ('89)",
    tagline: '"Tuplaturbo-V8 ja punainen superautolegenda — unelmien juliste tallin seinälle!"',
    badge: 'BTi TUNING • SUPERCAR ICON',
  },
  {
    image: '/calendar/gti_week24.jpg',
    modelName: 'Venla, 25 • Vesivehmaa',
    carTitle: "Top Fuel Dragster ('24)",
    tagline: '"Nitrometaania, kromia ja 400 km/h — Varttimailin kuningasluokan finaali!"',
    badge: 'BTi TUNING • TOP FUEL FINALE',
  },
];

export function CalendarModal() {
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

  const todayInfo = getCalendarDateInfo(day);
  const todInfo = TIME_OF_DAY_INFO[timeOfDay];
  const nextEv = getNextUpcomingEvent(day);
  const div = DIVISIONS[divisionIndex] ?? DIVISIONS[0];
  const endDay = seasonEndDay || day + 20;
  const endDayInfo = getCalendarDateInfo(endDay);
  const daysLeft = Math.max(0, endDay - day);
  const racesLeft = Math.max(0, div.racesPerSeason - raceInSeason);
  const currentWeek = Math.floor((day - 1) / 7) + 1;
  const gtiPage = GTI_WEEKLY_PAGES[(currentWeek - 1) % GTI_WEEKLY_PAGES.length];

  // Build 14-day calendar window starting from today
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = day + i;
    return {
      dayNum: d,
      isToday: i === 0,
      isSeasonEnd: d === endDay,
      dateInfo: getCalendarDateInfo(d),
      event: getEventForDay(d),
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
                {todayInfo.weekday}
              </span>
              <span className="font-comic text-2xl leading-none">{todayInfo.dateLabel}</span>
            </div>
            <div>
              <h1
                id="calendar-modal-title"
                className="font-comic text-2xl tracking-wider text-white sm:text-3xl"
              >
                LAHDEN KESÄKALENTERI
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
            aria-label="Sulje kalenteri"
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
              alt={`${gtiPage.carTitle} & ${gtiPage.modelName} — BTi-seinäkalenteri`}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

            {/* Top Magazine Corner Sticker */}
            <div className="absolute left-3 top-4 flex flex-wrap items-center gap-1.5">
              <span className="rounded-md border-2 border-slate-950 bg-pink-500 px-2 py-0.5 font-comic text-xs tracking-wider text-white shadow-[2px_2px_0_#020617]">
                {gtiPage.badge}
              </span>
              <span className="rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950 shadow-[2px_2px_0_#020617]">
                Viikko {currentWeek} • Kuva {((currentWeek - 1) % GTI_WEEKLY_PAGES.length) + 1} /{' '}
                {GTI_WEEKLY_PAGES.length}
              </span>
            </div>

            {/* Bottom Pin-up Caption */}
            <div className="absolute inset-x-3 bottom-2.5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="font-comic text-xl leading-none tracking-wide text-amber-300 drop-shadow-[2px_2px_0_#020617] sm:text-2xl">
                  {gtiPage.carTitle}
                </div>
                <div className="mt-0.5 text-xs font-bold italic text-slate-100 drop-shadow-[1px_1px_0_#020617]">
                  {gtiPage.tagline}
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
            const info = TIME_OF_DAY_INFO[slot];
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
                Kausi {season} ({div.shortName}) päättyy: {endDayInfo.fullLabel}
              </span>
            </div>
            <span
              className={`rounded-md border-2 border-slate-950 px-2 py-0.5 font-mono text-[11px] font-black ${
                daysLeft <= 3
                  ? 'bg-red-500 text-white'
                  : 'bg-amber-400 text-slate-950'
              }`}
            >
              {daysLeft === 0 ? 'VIIMEINEN PÄIVÄ!' : `${daysLeft} pv jäljellä`} • {raceInSeason}/
              {div.racesPerSeason} kisaa
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-300">
            Aja loput <strong>{racesLeft}</strong> kausikisaa Vesivehmaalla ennen määräpäivää —
            ajamattomista lähdöistä jää 0 pistettä kun kausi sulkeutuu!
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
                ? 'TÄNÄÄN KÄYNNISSÄ!'
                : `${nextEv.daysUntil} PÄIVÄÄ TAPAHTUMAAN`}
            </span>
            <span className="font-mono text-xs font-bold text-slate-300">
              {getCalendarDateInfo(nextEv.targetDay).fullLabel} • {nextEv.event.locationLabel}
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
            <span>Tulevat 14 päivää</span>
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
                    {cell.dateInfo.weekday}
                  </span>
                  <span className="font-mono text-xs font-black text-white">
                    {cell.dateInfo.dateLabel}
                  </span>
                </div>

                <div className="mt-1 space-y-1">
                  {cell.isSeasonEnd && (
                    <div className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black leading-tight text-white">
                      🏁 KAUSI PÄÄTTYY!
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
                      <span>Paketti</span>
                    </div>
                  )}
                  {cell.isToday && !cell.event && (
                    <div className="text-[10px] font-black text-amber-400">TÄNÄÄN</div>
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
          Sulje kalenteri
        </button>
      </div>
    </dialog>
  );
}
