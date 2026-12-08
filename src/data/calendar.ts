import { CalendarEventDef, TimeOfDay } from '../types';

export const TIME_OF_DAY_ORDER: TimeOfDay[] = ['morning', 'afternoon', 'evening', 'night'];

export const TIME_OF_DAY_INFO: Record<
  TimeOfDay,
  {
    label: string;
    clock: string;
    shortDesc: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  morning: {
    label: 'AAMU',
    clock: '09:00',
    shortDesc: 'Raikas aamu Lahdessa. Kaupat ja kiitotie auki!',
    badgeBg: '#fde047',
    badgeText: '#020617',
  },
  afternoon: {
    label: 'PÄIVÄ',
    clock: '14:00',
    shortDesc: 'Vilkas iltapäivä — täydellinen aika kisoille ja kaupoille.',
    badgeBg: '#38bdf8',
    badgeText: '#020617',
  },
  evening: {
    label: 'ILTA',
    clock: '19:00',
    shortDesc: 'Kesäilta! Vesivehmaan iltavedot ja Kilpiäisten sauna kutsuvat.',
    badgeBg: '#fb923c',
    badgeText: '#020617',
  },
  night: {
    label: 'YÖ',
    clock: '23:30',
    shortDesc: 'Myöhäinen yö. Selaa nettiä Liipolassa tai nuku aamuun!',
    badgeBg: '#6366f1',
    badgeText: '#ffffff',
  },
};

const WEEKDAYS_FI = ['Ma', 'Ti', 'Ke', 'To', 'Pe', 'La', 'Su'];

/**
 * Converts career day (1-based) into a Finnish summer calendar date starting Ma 1.6.
 */
export function getCalendarDateInfo(day: number): {
  weekday: string;
  dateLabel: string;
  fullLabel: string;
  isWeekend: boolean;
} {
  const zeroIdx = Math.max(0, day - 1);
  const weekday = WEEKDAYS_FI[zeroIdx % 7];
  const isWeekend = zeroIdx % 7 >= 5;

  // June (30 days), July (31 days), August (31 days), then cycle back to June
  const dayInSummer = zeroIdx % 92;
  let dayOfMonth = 1;
  let month = 6;
  if (dayInSummer < 30) {
    dayOfMonth = dayInSummer + 1;
    month = 6;
  } else if (dayInSummer < 61) {
    dayOfMonth = dayInSummer - 30 + 1;
    month = 7;
  } else {
    dayOfMonth = dayInSummer - 61 + 1;
    month = 8;
  }

  const dateLabel = `${dayOfMonth}.${month}.`;
  return {
    weekday,
    dateLabel,
    fullLabel: `${weekday} ${dateLabel}`,
    isWeekend,
  };
}

export const CALENDAR_CYCLE_LENGTH = 14;

export const CALENDAR_EVENTS: CalendarEventDef[] = [
  {
    cycleDay: 3,
    type: 'kujala_sale',
    title: 'Kujalan Virityspäivä (-20 %)',
    shortTitle: 'Kujala -20%',
    locationLabel: 'Kujala Tuning Shop',
    description: 'Kaikki viritysosat ja koneistamotyöt -20 % alennuksessa koko päivän!',
    accentColor: '#a855f7',
  },
  {
    cycleDay: 5,
    type: 'laune_cruising',
    title: 'Launeen Perjantai-Cruising',
    shortTitle: 'Cruising +50%',
    locationLabel: 'Kilpiäinen & Vesivehmaa',
    description: 'Kaverihaasteista +50 % isommat rahapalkkiot ja grilli-illassa takuuvarma haaste!',
    accentColor: '#f97316',
  },
  {
    cycleDay: 7,
    type: 'vesivehmaa_gp',
    title: 'Vesivehmaan Sunnuntai-GP (2x €)',
    shortTitle: 'GP 2x €',
    locationLabel: 'Vesivehmaan lentokenttä',
    description: 'Tuplapalkintorahat (2x €) jokaisesta kausikisasta Vesivehmaalla!',
    accentColor: '#ef4444',
  },
  {
    cycleDay: 10,
    type: 'esso_cheap_fuel',
    title: 'Möysän PREsson Halpa Bensa (-35 %)',
    shortTitle: 'PREsso -35%',
    locationLabel: 'Möysän PREsso',
    description: 'Kaikki polttoaineet (myös E85 & Nitrometaani) ja NOS-täytöt -35 %!',
    accentColor: '#10b981',
  },
  {
    cycleDay: 12,
    type: 'kilpiainen_fest',
    title: 'Kilpiäisten Sauna & Grilli-ilta',
    shortTitle: 'Saunailta',
    locationLabel: 'Kilpiäisten terassi',
    description: 'Sauna & Grilli nostavat Fiiliksen täyteen ja avaavat ison kaverihaasteen!',
    accentColor: '#f59e0b',
  },
  {
    cycleDay: 14,
    type: 'paijat_championship',
    title: 'Päijät-Hämeen Kiihdytysjuhla (2x €)',
    shortTitle: 'Kiihdytysjuhla',
    locationLabel: 'Vesivehmaan lentokenttä',
    description: 'Suuri finaalipäivä: tuplapalkintorahat (2x €) + 50 % lisäbonus sponsoreilta!',
    accentColor: '#ec4899',
  },
];

export function getEventForDay(day: number): CalendarEventDef | null {
  const cycleDay = ((Math.max(1, day) - 1) % CALENDAR_CYCLE_LENGTH) + 1;
  return CALENDAR_EVENTS.find((e) => e.cycleDay === cycleDay) ?? null;
}

export function getNextUpcomingEvent(day: number): {
  event: CalendarEventDef;
  daysUntil: number;
  targetDay: number;
} {
  for (let offset = 0; offset <= CALENDAR_CYCLE_LENGTH; offset++) {
    const checkDay = day + offset;
    const ev = getEventForDay(checkDay);
    if (ev) {
      return { event: ev, daysUntil: offset, targetDay: checkDay };
    }
  }
  return { event: CALENDAR_EVENTS[0], daysUntil: 1, targetDay: day + 1 };
}
