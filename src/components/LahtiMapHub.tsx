import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CloudRain,
  Flag,
  Flame,
  Globe,
  Maximize2,
  Moon,
  Palette,
  Sparkles,
  Sun,
  Trophy,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getNextUpcomingEvent } from '../data/calendar';
import { getCarModel } from '../data/cars';
import { DIVISIONS } from '../data/divisions';
import { GARAGE_TIERS, getGarageTier, WEATHER_DATA } from '../data/world';
import { audioEngine } from '../engine/audioEngine';
import { computeCarSpecs } from '../engine/carSpecs';
import { DATA_TRANSLATIONS_EN } from '../i18n/dataTranslationsEn';
import { useI18n } from '../i18n/translations';
import { getCarBrokenReason, useGameStore } from '../store/useGameStore';
import { GarageTierId, LocationId, WeatherType } from '../types';
import { CarClassBadge } from './CarClassBadge';
import { CarSideArt } from './art/CarSideArt';

interface MapPinConfig {
  id: Exclude<LocationId, 'map' | 'netti'>;
  name: string;
  shortName: string;
  x: number;
  y: number;
  accent: string;
  badgeText?: string;
}

interface PurchasableGaragePin {
  id: Exclude<GarageTierId, 'sopenkorpi'>;
  shortLabel: string;
  x: number;
  y: number;
}

interface ActiveMapEvent {
  id: 'street_race' | 'harbor_cruising';
  title: string;
  shortLabel: string;
  area: string;
  description: string;
  rewardText: string;
  actionLabel: string;
  x: number;
  y: number;
  accent: string;
}

const PURCHASABLE_GARAGE_PINS: PurchasableGaragePin[] = [
  { id: 'saksala', shortLabel: 'Saksalan Paja', x: 492, y: 422 },
  { id: 'salpakangas', shortLabel: 'Salpakangas', x: 112, y: 418 },
  { id: 'jokimaa', shortLabel: 'Jokimaa', x: 192, y: 505 },
];

const MAP_W = 860;
const MAP_H = 680;
const MIN_ZOOM = 1;
const MAX_ZOOM = 2.8;

export function LahtiMapHub() {
  const { tx, lang } = useI18n();
  const setLocation = useGameStore((s) => s.setLocation);
  const setGarageTab = useGameStore((s) => s.setGarageTab);
  const setCalendarOpen = useGameStore((s) => s.setCalendarOpen);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);
  const startStreetRace = useGameStore((s) => s.startStreetRace);
  const claimHarborCruising = useGameStore((s) => s.claimHarborCruising);
  const day = useGameStore((s) => s.day);
  const seasonEndDay = useGameStore((s) => s.seasonEndDay);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const raceInSeason = useGameStore((s) => s.raceInSeason);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);
  const money = useGameStore((s) => s.money);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const weather = useGameStore((s) => s.weather);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const garageTier = useGameStore((s) => s.garageTier);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const activeSideBet = useGameStore((s) => s.activeSideBet);
  const lastCruisingDay = useGameStore((s) => s.lastCruisingDay);
  const streetRaceDay = useGameStore((s) => s.streetRaceDay);
  const streetRacesLeftToday = useGameStore((s) => s.streetRacesLeftToday);

  // Selected clickable map event modal & street race stake
  const [selectedEvent, setSelectedEvent] = useState<ActiveMapEvent | null>(null);
  const [streetStake, setStreetStake] = useState(500);
  const eventDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = eventDialogRef.current;
    if (!dlg) return;
    if (selectedEvent && !dlg.open) {
      dlg.showModal();
    } else if (!selectedEvent && dlg.open) {
      dlg.close();
    }
  }, [selectedEvent]);

  // Interactive Zoom, Pan & Two-Finger Pinch-to-Zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    startPanX: number;
    startPanY: number;
    startMidX: number;
    startMidY: number;
  }>({ active: false, startDist: 0, startZoom: 1, startPanX: 0, startPanY: 0, startMidX: 0, startMidY: 0 });
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const clampPan = (nx: number, ny: number, z: number) => {
    const maxPanX = (MAP_W * (z - 1)) / (2 * z);
    const maxPanY = (MAP_H * (z - 1)) / (2 * z);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, nx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, ny)),
    };
  };

  const applyZoom = (nextZoom: number) => {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    setPan((prev) => clampPan(prev.x, prev.y, clamped));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Compute SVG viewBox from zoom & pan (centered nicely over the expanded Lahti region)
  const vbW = MAP_W / zoom;
  const vbH = MAP_H / zoom;
  const vbX = (800 - vbW) / 2 - pan.x;
  const vbY = (600 - vbH) / 2 + 10 - pan.y;

  // LOD (Level of Detail) thresholds
  const showMediumDetail = zoom >= 1.35;
  const showCloseDetail = zoom >= 1.75;
  const pinScale = 1 / Math.pow(zoom, 0.45);

  const weatherInfo = WEATHER_DATA[weather];
  const currentGarage = getGarageTier(garageTier);
  const nextEvent = getNextUpcomingEvent(day);
  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const unseenNewPartsCount = useGameStore((s) => s.unseenNewPartsCount);
  const kukonkoivuUnlocked = useGameStore((s) => s.kukonkoivuUnlocked);
  const bonusGarageSlots = useGameStore((s) => s.bonusGarageSlots);
  const totalGarageCap = currentGarage.capacity + bonusGarageSlots;
  const activeSpecsForMap = activeCar
    ? computeCarSpecs(activeCar, weatherInfo, timeOfDay)
    : null;
  const cruisingPreviewEur = activeSpecsForMap
    ? Math.round((110 + Math.pow(activeSpecsForMap.showiness / 10, 2.55) * 12) / 10) * 10
    : 220;
  const noCarYet = cars.length === 0;
  const lowFuel = activeCar !== null && activeCar.fuel < 8;
  const brokenReason = getCarBrokenReason(activeCar, day);
  const needsRepair =
    activeCar !== null &&
    (activeCar.condition.engine < 40 ||
      activeCar.condition.gearbox < 40 ||
      activeCar.condition.tires < 35);

  const weatherLabelMap: Record<WeatherType, string> = {
    sunny: tx('Aurinkoinen (Kuiva)', 'Sunnari (Dry)'),
    cool_evening: tx('Viileä / Kostea', 'Cool / Damp'),
    windy_damp: tx('Sateinen / Märkä', 'Rainy / Wet'),
  };

  // Dynamic clickable Map Events (SMS-announced 1/7 chance Street Races in Lahti Center, Sunny Harbor Cruising)
  const hasStreetRaceTonight = streetRaceDay === day && streetRacesLeftToday > 0;
  const activeMapEvents: ActiveMapEvent[] = [];

  if (hasStreetRaceTonight && (timeOfDay === 'evening' || timeOfDay === 'night')) {
    activeMapEvents.push({
      id: 'street_race',
      title: tx('Lahden Yökatukisat', 'Lahti Night Street Races'),
      shortLabel: tx(`YÖKATUKISAT (${streetRacesLeftToday}/3)`, `STREET RACE (${streetRacesLeftToday}/3)`),
      area: tx('Lahden Keskusta / Aleksanterinkatu', 'Lahti Downtown / Aleksanterinkatu'),
      description: tx(
        'Aamun tekstiviestissä sovitut laittomat 402 m katukisat keskustan suoralla! Aseta oma panoksesi — voittaja vie koko potin (2× panos).',
        'Illegal 402 m street races on the downtown strip arranged via morning SMS! Set your stake — winner takes the whole pot (2× stake).'
      ),
      rewardText: tx(
        `Lähtöjä jäljellä tänä yönä: ${streetRacesLeftToday} / 3`,
        `Races remaining tonight: ${streetRacesLeftToday} / 3`
      ),
      actionLabel: tx('Aja yökatukisa (402 m)', 'Run Night Street Race (402 m)'),
      x: 418,
      y: 282,
      accent: '#ec4899',
    });
  }

  if (
    weather === 'sunny' &&
    (timeOfDay === 'afternoon' || timeOfDay === 'evening') &&
    lastCruisingDay < day
  ) {
    activeMapEvents.push({
      id: 'harbor_cruising',
      title: tx('Sataman Kesä-Cruising', 'Harbor Summer Cruising'),
      shortLabel: 'CRUISING!',
      area: tx('Vesijärven Matkustajasatama', 'Lake Vesijärvi Passenger Harbor'),
      description: tx(
        'Aurinkoinen keli on kerännyt kymmeniä harrasteautoja ja yleisöä satamaan. Aja oma kalustosi riviin näytille!',
        'Sunnari weather has brought dozens of enthusiast cars and spectators to the harbor. Roll your ride into the lineup!'
      ),
      rewardText: activeSpecsForMap
        ? tx(
            `Näyttävyys ${activeSpecsForMap.showiness}/100 → +${cruisingPreviewEur.toLocaleString('fi-FI')} € • -6 % Fokus • ⏱ +1 jakso`,
            `Showiness ${activeSpecsForMap.showiness}/100 → +${cruisingPreviewEur.toLocaleString('en-US')} € • -6% Focus • ⏱ +1 period`
          )
        : tx(
            '+220 € yleisöpalkinto • -6 % Fokus • ⏱ +1 jakso',
            '+220 € crowd prize • -6% Focus • ⏱ +1 period'
          ),
      actionLabel: tx('Esittele auto satamassa', 'Show Off Car at Harbor'),
      x: 286,
      y: 274,
      accent: '#eab308',
    });
  }

  const handleOpenLocation = (id: Exclude<LocationId, 'map' | 'netti'>) => {
    audioEngine.playUiClick('pin');
    if (id === 'sopenkorpi') {
      setGarageTab('specs');
    }
    if (id === 'e75') {
      if (!activeCar) {
        useGameStore.setState({
          toastMessage: tx(
            'Osta ensin auto Launeen Autokaupasta tai Netistä ennen E75-testiä!',
            'Buy a car at Laune Dealership or online before testing on Highway E75!'
          ),
        });
        return;
      }
      if (drivingBanAlcohol) {
        useGameStore.setState({
          toastMessage: tx(
            'Ajo-esto päällä (otit olutta)! Nuku yö yli ennen moottoritielle lähtöä.',
            'Driving ban active (you had beer)! Sleep until morning before heading onto the highway.'
          ),
        });
        return;
      }
      if (brokenReason) {
        useGameStore.setState({
          toastMessage: tx(
            `Auto on rikki (${brokenReason})! Korjaa se ensin Kujala Tuning Shopissa.`,
            `Car is broken (${brokenReason})! Repair it at Kujala Tuning Shop first.`
          ),
        });
        return;
      }
      if (activeCar.fuel < 2) {
        useGameStore.setState({
          toastMessage: tx(
            'Tankki / akku on tyhjä! Käy ensin Möysän PREssolla tankkaamassa tai lataamassa.',
            'Tank / battery is empty! Visit Möysän PREsso to refuel or recharge first.'
          ),
        });
        return;
      }
    }
    setLocation(id);
  };

  const handleTriggerMapEvent = (evt: ActiveMapEvent) => {
    if (evt.id === 'street_race') {
      const ok = startStreetRace(streetStake);
      if (ok) setSelectedEvent(null);
    } else if (evt.id === 'harbor_cruising') {
      setSelectedEvent(null);
      claimHarborCruising();
    }
  };

  const pins: MapPinConfig[] = [
    {
      id: 'vesivehmaa',
      name: tx('Vesivehmaan lentokenttä', 'Vesivehmaa Airfield'),
      shortName: 'Vesivehmaa',
      x: 425,
      y: 92,
      accent: '#ef4444',
      badgeText: activeSideBet ? tx('HAASTE!', 'CHALLENGE!') : undefined,
    },
    {
      id: 'e75',
      name: tx('Motari', 'Highway E75'),
      shortName: tx('Motari', 'Highway E75'),
      x: 625,
      y: 196,
      accent: '#10b981',
      badgeText: activeCar?.bestTopSpeedKmh ? `${activeCar.bestTopSpeedKmh} km/h` : 'E75',
    },
    {
      id: 'grillikahvila',
      name: tx('Grillikahvila', 'Roadside Diner'),
      shortName: tx('Grillikahvila', 'Roadside Diner'),
      x: 696,
      y: 44,
      accent: '#f59e0b',
      badgeText: 'E75 P',
    },
    {
      id: 'kilpiainen',
      name: tx('Kilpiäisten terassi', 'Kilpiäinen Terrace'),
      shortName: 'Kilpiäinen',
      x: 245,
      y: 230,
      accent: '#f59e0b',
      badgeText: drivingBanAlcohol ? tx('Nuku yö!', 'Sleep!') : undefined,
    },
    {
      id: 'sopenkorpi',
      name: tx('Oma Talli — Sopenkorpi', 'My Garage — Sopenkorpi'),
      shortName: tx('Oma Talli', 'My Garage'),
      x: 265,
      y: 385,
      accent: '#38bdf8',
      badgeText:
        unseenNewPartsCount > 0
          ? `${cars.length}/${totalGarageCap} • 🟢 +${unseenNewPartsCount} ${tx('uutta', 'new')}`
          : `${cars.length}/${totalGarageCap}`,
    },
    ...(kukonkoivuUnlocked
      ? [
          {
            id: 'kukonkoivu' as const,
            name: 'Kukonkoivu',
            shortName: 'Kukonkoivu',
            x: 42,
            y: 372,
            accent: '#f59e0b',
            badgeText: tx('32 Kuskin Haaste', '32-Driver Bracket'),
          },
        ]
      : []),
    {
      id: 'detailputka',
      name: 'Detail Putka',
      shortName: 'Detail Putka',
      x: 130,
      y: 315,
      accent: '#ec4899',
      badgeText: tx('Maalaamo', 'Paint Shop'),
    },
    {
      id: 'moysa',
      name: 'Möysän PREsso',
      shortName: 'Möysän PREsso',
      x: 545,
      y: 340,
      accent: '#10b981',
      badgeText: lowFuel ? tx('Tankkaa!', 'Refuel!') : undefined,
    },
    {
      id: 'kujala',
      name: 'Kujala Tuning Shop',
      shortName: 'Kujala',
      x: 575,
      y: 482,
      accent: '#a855f7',
      badgeText: brokenReason
        ? tx('RIKKI! Korjaa!', 'BROKEN! Fix!')
        : needsRepair
          ? tx('Korjaa!', 'Repair!')
          : undefined,
    },
    {
      id: 'mukkula',
      name: tx('Mukkulan Jobbari', 'Mukkula Used Cars'),
      shortName: 'Mukkula',
      x: 295,
      y: 148,
      accent: '#d97706',
      badgeText: noCarYet ? tx('Osta auto!', 'Buy Car!') : tx('Käytetyt', 'Used Cars'),
    },
    {
      id: 'ahtiala',
      name: 'Ahtiala High-End & Racing',
      shortName: 'Ahtiala',
      x: 654,
      y: 274,
      accent: '#a855f7',
      badgeText: 'Racing',
    },
    {
      id: 'laune',
      name: tx('Launeen Autokauppa', 'Laune Car Dealership'),
      shortName: 'Laune',
      x: 310,
      y: 515,
      accent: '#f97316',
      badgeText: 'Premium',
    },
    {
      id: 'liipola',
      name: tx('Kämppä – Liipola', 'Home – Liipola'),
      shortName: 'Liipola',
      x: 455,
      y: 545,
      accent: '#6366f1',
      badgeText: timeOfDay === 'night' || drivingBanAlcohol ? tx('Nuku!', 'Sleep!') : undefined,
    },
  ];

  // Sparse outer forest trees (calm at 1x)
  const outerTrees = [
    [345, 70], [525, 78], [690, 125], [725, 195],
    [105, 455], [85, 520], [705, 465], [670, 540],
  ];

  // Extra detail trees only visible when zoomed in (LOD)
  const detailTrees = [
    [365, 155], [500, 175], [665, 165], [740, 250],
    [140, 495], [165, 545], [645, 420], [720, 520],
  ];

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = {
        active: true,
        startDist: Math.max(10, dist),
        startZoom: zoom,
        startPanX: pan.x,
        startPanY: pan.y,
        startMidX: (pts[0].x + pts[1].x) / 2,
        startMidY: (pts[0].y + pts[1].y) / 2,
      };
      dragRef.current.active = false;
      dragRef.current.moved = true;
      return;
    }

    if (zoom <= 1) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Native two-finger pinch-to-zoom + midpoint pan
    if (pinchRef.current.active && activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const ratio = dist / pinchRef.current.startDist;
      const nextZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, Number((pinchRef.current.startZoom * ratio).toFixed(2)))
      );
      const rect = e.currentTarget.getBoundingClientRect();
      const nextVbW = MAP_W / nextZoom;
      const nextVbH = MAP_H / nextZoom;
      const scaleX = nextVbW / Math.max(1, rect.width);
      const scaleY = nextVbH / Math.max(1, rect.height);
      const dx = (midX - pinchRef.current.startMidX) * scaleX;
      const dy = (midY - pinchRef.current.startMidY) * scaleY;
      setZoom(nextZoom);
      setPan(
        clampPan(
          pinchRef.current.startPanX + dx,
          pinchRef.current.startPanY + dy,
          nextZoom
        )
      );
      dragRef.current.moved = true;
      return;
    }

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = vbW / Math.max(1, rect.width);
    const scaleY = vbH / Math.max(1, rect.height);
    setPan(
      clampPan(
        dragRef.current.origPanX + dx * scaleX,
        dragRef.current.origPanY + dy * scaleY,
        zoom
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchRef.current.active = false;
    }
    if (activePointersRef.current.size === 0) {
      dragRef.current.active = false;
    }
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom(zoom + delta);
  };

  const activeModelForMap = activeCar ? getCarModel(activeCar.modelId) : null;
  const currentDivision = DIVISIONS[divisionIndex] ?? DIVISIONS[0];
  const localizedDivisionName =
    lang === 'en'
      ? DATA_TRANSLATIONS_EN[currentDivision.name] ?? currentDivision.name
      : currentDivision.name;
  const daysLeftInSeason = Math.max(0, seasonEndDay - day);
  const seasonProgressPct = Math.min(
    100,
    Math.round((raceInSeason / Math.max(1, currentDivision.racesPerSeason)) * 100)
  );
  const activeFuelPct =
    activeCar && activeModelForMap
      ? Math.round((activeCar.fuel / Math.max(1, activeModelForMap.fuelCapacity)) * 100)
      : 0;
  const activeCondPct = activeCar
    ? Math.round(
        (activeCar.condition.engine + activeCar.condition.gearbox + activeCar.condition.tires) / 3
      )
    : 100;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2.5 px-3 py-2.5 safe-bottom">
      {/* Clean, Uncluttered Compact Info Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-300">
          {noCarYet ? (
            <span className="rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-1 font-black text-slate-950 shadow-[2px_2px_0_#020617]">
              {tx(
                'Aloita: Osta ensimmäinen auto Launeelta tai verkkoauto.autosta!',
                'Get started: Buy your first car at Laune, Mukkula, or verkkoauto.auto!'
              )}
            </span>
          ) : drivingBanAlcohol ? (
            <button
              type="button"
              onClick={() => sleepNextDay()}
              className="comic-btn rounded-lg bg-red-500 px-2.5 py-1 font-black text-white hover:bg-red-400"
            >
              {tx(
                '🍺 Ajo-esto päällä — Paina tästä nukkuaksesi aamuun!',
                '🍺 Driving ban active — Click here to sleep until morning!'
              )}
            </button>
          ) : timeOfDay === 'night' ? (
            <button
              type="button"
              onClick={() => sleepNextDay()}
              className="comic-btn flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-1 font-black text-white hover:bg-indigo-400"
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {tx(
                  'On yö! Mene nukkumaan — valvominen pudottaa Fokuksen 0 %:iin!',
                  "It's night! Go to sleep — staying up drops Focus to 0%!"
                )}
              </span>
            </button>
          ) : brokenReason ? (
            <button
              type="button"
              onClick={() => setLocation('kujala')}
              className="comic-btn rounded-lg bg-red-600 px-2.5 py-1 font-black text-white hover:bg-red-500"
            >
              {tx('🔧 Auto on rikki! Korjaa Kujalassa →', '🔧 Car is broken! Repair at Kujala →')}
            </button>
          ) : activeMapEvents.length > 0 ? (
            activeMapEvents.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => setSelectedEvent(evt)}
                className="comic-btn flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-black text-slate-950"
                style={{ backgroundColor: evt.accent }}
              >
                {evt.id === 'street_race' ? (
                  <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {tx('NYT KARTALLA:', 'LIVE ON MAP:')} {evt.title}!
                </span>
              </button>
            ))
          ) : hasStreetRaceTonight && (timeOfDay === 'morning' || timeOfDay === 'afternoon') ? (
            <span className="rounded-lg border-2 border-slate-950 bg-pink-500 px-2.5 py-1 font-black text-slate-950 shadow-[2px_2px_0_#020617]">
              {tx(
                '📱 SMS: Yökatukisat tänään illalla keskustassa (3 lähtöä)!',
                '📱 SMS: Night street races tonight downtown (3 runs)!'
              )}
            </span>
          ) : (
            <span className="hidden text-xs font-semibold text-slate-400 sm:inline">
              {tx(
                'Zoomaa karttaa tai klikkaa lukittuja talleja laajentaaksesi.',
                'Zoom the map or click locked garages to expand.'
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Compact Event Countdown Pill */}
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="comic-btn flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1c2333] px-3 py-1 text-xs font-black text-white hover:bg-slate-800"
          >
            <Sparkles
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: nextEvent.event.accentColor }}
              aria-hidden="true"
            />
            <span>
              {nextEvent.daysUntil === 0
                ? `${tx('TÄNÄÄN:', 'TODAY:')} ${nextEvent.event.shortTitle}`
                : `${nextEvent.daysUntil} ${tx('pv', 'd')} → ${nextEvent.event.shortTitle}`}
            </span>
            <Calendar className="ml-0.5 h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          </button>

          {/* Compact Weather Pill */}
          <div className="flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-[#1c2333] px-2.5 py-1 text-xs font-black text-white shadow-[2px_2px_0_#020617]">
            {weather === 'sunny' && <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />}
            {weather === 'cool_evening' && (
              <Moon className="h-4 w-4 text-sky-300" aria-hidden="true" />
            )}
            {weather === 'windy_damp' && (
              <CloudRain className="h-4 w-4 text-slate-300" aria-hidden="true" />
            )}
            <span>
              {weatherLabelMap[weather]} {weatherInfo.tempC}°C
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Zoomable & Pannable Cartoon SVG Map of Lahti (fills available screen height cleanly) */}
      <div className="comic-card relative min-h-[340px] w-full flex-1 overflow-hidden bg-[#2b6b3f] sm:min-h-[500px]">
        <svg
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          preserveAspectRatio="xMidYMid slice"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`absolute inset-0 block h-full w-full select-none touch-none ${
            zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
          role="img"
          aria-label="Zoomattava sarjakuvamainen kartta Lahden seudusta"
        >
          <defs>
            <linearGradient id="cartoonLand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3c8d4d" />
              <stop offset="55%" stopColor="#2f7a44" />
              <stop offset="100%" stopColor="#266338" />
            </linearGradient>
            <linearGradient id="cartoonLake" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="60%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
            <filter id="comicShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="2.5" dy="2.5" stdDeviation="0" floodColor="#020617" floodOpacity="0.85" />
            </filter>
          </defs>

          {/* Lush Green Terrain (extended bounds for wider Lahti panorama & tall screens) */}
          <rect x="-240" y="-200" width="1280" height="1060" fill="url(#cartoonLand)" />

          {/* Subtle Salpausselkä Ridge */}
          <path
            d="M -220 385 Q 170 330 390 385 T 1020 360 L 1020 455 Q 580 420 390 465 T -220 445 Z"
            fill="#4ca35b"
            opacity="0.4"
          />

          {/* Lake Vesijärvi (Extended north & west for panoramic view) */}
          <path
            d="M -220 -200 L 352 -200 L 340 -5 C 332 55 308 100 286 136 C 262 175 292 218 265 258 C 242 292 208 318 164 326 C 122 332 82 302 44 322 L -220 342 Z"
            fill="url(#cartoonLake)"
            stroke="#020617"
            strokeWidth="3.5"
          />
          <path
            d="M 332 2 C 325 56 302 98 281 134 C 258 173 286 216 260 255 C 238 288 206 312 163 320"
            fill="none"
            stroke="#fde68a"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.65"
          />
          <g fill="none" stroke="#bae6fd" strokeWidth="2.4" strokeLinecap="round" opacity="0.78">
            <path d="M 48 78 Q 60 72 72 78 T 96 78" />
            <path d="M 155 112 Q 168 105 180 112 T 205 112" />
            <path d="M 70 220 Q 82 214 94 220 T 118 220" />
            {/* v0.7 Anime Water Cel-Shimmer Highlights */}
            <path d="M 210 52 L 246 52" stroke="#e0f2fe" strokeWidth="3" opacity="0.55" />
            <path d="M 32 142 L 76 142" stroke="#e0f2fe" strokeWidth="2.6" opacity="0.5" />
            <path d="M 162 246 L 204 246" stroke="#e0f2fe" strokeWidth="2.6" opacity="0.5" />
          </g>
          <text
            x="92"
            y="182"
            fill="#ffffff"
            fontSize="18"
            fontWeight="900"
            letterSpacing="3"
            opacity="0.9"
            style={{ paintOrder: 'stroke', stroke: '#0369a1', strokeWidth: 4.5 }}
          >
            VESIJÄRVI
          </text>

          {/* ================= LOD LAYER 1 (zoom >= 1.35): Smaller Lakes, Secondary Roads & Runway ================= */}
          {showMediumDetail && (
            <g>
              {/* Joutjärvi (near Möysä) */}
              <ellipse
                cx="592"
                cy="302"
                rx="24"
                ry="14"
                fill="url(#cartoonLake)"
                stroke="#020617"
                strokeWidth="2"
              />
              {/* Merrasjärvi (north-east) */}
              <ellipse
                cx="565"
                cy="185"
                rx="18"
                ry="11"
                fill="url(#cartoonLake)"
                stroke="#020617"
                strokeWidth="2"
              />
              {/* Alasenjärvi (far east) */}
              <path
                d="M 695 290 Q 735 275 765 305 Q 755 345 715 340 Q 685 325 695 290 Z"
                fill="url(#cartoonLake)"
                stroke="#020617"
                strokeWidth="2"
              />

              {/* Subtle Vesivehmaa runway outline when zoomed in */}
              <g transform="translate(362, 54) rotate(-17)">
                <rect
                  x="0"
                  y="0"
                  width="135"
                  height="16"
                  rx="3"
                  fill="#1e293b"
                  stroke="#020617"
                  strokeWidth="2"
                />
                <line
                  x1="12"
                  y1="8"
                  x2="123"
                  y2="8"
                  stroke="#f8fafc"
                  strokeWidth="1.6"
                  strokeDasharray="7 6"
                />
              </g>

              {/* Secondary city grid streets */}
              <g fill="none" stroke="#334155" strokeWidth="3.5" opacity="0.7" strokeLinecap="round">
                <path d="M 355 270 L 485 270" />
                <path d="M 360 328 L 480 328" />
                <path d="M 380 250 L 380 345" />
                <path d="M 460 255 L 460 345" />
                <path d="M 275 495 L 485 552" />
              </g>

              {/* Extra detail pine trees */}
              {detailTrees.map(([tx, ty], i) => (
                <g key={`dt_${i}`} transform={`translate(${tx}, ${ty}) scale(0.8)`}>
                  <polygon
                    points="0,-16 -10,4 10,4"
                    fill="#166534"
                    stroke="#020617"
                    strokeWidth="1.8"
                  />
                </g>
              ))}
            </g>
          )}

          {/* ================= LOD LAYER 2 (zoom >= 1.75): Local Houses, Kauppatori & Lake Labels ================= */}
          {showCloseDetail && (
            <g>
              {/* Small lake labels */}
              <text x="592" y="305" textAnchor="middle" fill="#e0f2fe" fontSize="6.5" fontWeight="800">
                Joutjärvi
              </text>
              <text x="728" y="316" textAnchor="middle" fill="#e0f2fe" fontSize="7" fontWeight="800">
                Alasenjärvi
              </text>

              {/* Kauppatori plaza */}
              <rect
                x="398"
                y="278"
                width="36"
                height="24"
                rx="4"
                fill="#cbd5e1"
                stroke="#334155"
                strokeWidth="1.5"
              />

              {/* Cute miniature neighborhood houses (only shown on deep zoom!) */}
              {[
                { x: 365, y: 254, w: 14, h: 12, c: '#f59e0b' },
                { x: 386, y: 252, w: 14, h: 12, c: '#e2e8f0' },
                { x: 446, y: 254, w: 16, h: 12, c: '#fb7185' },
                { x: 468, y: 274, w: 14, h: 14, c: '#93c5fd' },
                { x: 364, y: 298, w: 15, h: 14, c: '#cbd5e1' },
                { x: 448, y: 296, w: 15, h: 12, c: '#fde68a' },
                { x: 422, y: 526, w: 14, h: 16, c: '#e2e8f0' },
                { x: 478, y: 530, w: 14, h: 16, c: '#cbd5e1' },
                { x: 280, y: 494, w: 16, h: 11, c: '#fb923c' },
                { x: 522, y: 318, w: 12, h: 10, c: '#fca5a5' },
              ].map((b, idx) => (
                <g key={`h_${idx}`} transform={`translate(${b.x}, ${b.y})`}>
                  <rect x="0" y="3" width={b.w} height={b.h} rx="1.5" fill={b.c} stroke="#020617" strokeWidth="1.4" />
                  <polygon
                    points={`-1,3 ${b.w / 2},-2 ${b.w + 1},3`}
                    fill="#334155"
                    stroke="#020617"
                    strokeWidth="1.2"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Sparse Outer Pine Trees */}
          {outerTrees.map(([tx, ty], i) => (
            <g key={i} transform={`translate(${tx}, ${ty}) scale(0.9)`}>
              <rect x="-2" y="6" width="4" height="7" fill="#78350f" stroke="#020617" strokeWidth="1.4" />
              <polygon
                points="0,-14 -11,4 11,4"
                fill="#166534"
                stroke="#020617"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <polygon
                points="0,-21 -8,-5 8,-5"
                fill="#15803d"
                stroke="#020617"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </g>
          ))}

          {/* Main Cartoon Roads */}
          {/* Nelostie E75 (extends seamlessly across entire panoramic canvas) */}
          <path
            d="M 686 -240 C 668 -90 652 20 634 150 C 618 245 604 300 595 340 C 575 430 550 515 510 610 C 475 700 440 785 405 880"
            fill="none"
            stroke="#020617"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M 686 -240 C 668 -90 652 20 634 150 C 618 245 604 300 595 340 C 575 430 550 515 510 610 C 475 700 440 785 405 880"
            fill="none"
            stroke="#334155"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 686 -240 C 668 -90 652 20 634 150 C 618 245 604 300 595 340 C 575 430 550 515 510 610 C 475 700 440 785 405 880"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="10 10"
          />

          {/* Main regional connectors */}
          <g fill="none" stroke="#020617" strokeWidth="11" strokeLinecap="round">
            <path d="M 425 92 C 440 168 408 232 418 302 C 425 345 462 352 545 340" />
            <path d="M 418 302 Q 335 282 245 230" />
            <path d="M 418 302 Q 340 350 265 385" />
            <path d="M 418 302 Q 370 415 310 515" />
            <path d="M 545 340 Q 565 412 575 482" />
            <path d="M 310 515 Q 440 545 575 482" />
          </g>
          <g fill="none" stroke="#475569" strokeWidth="6.5" strokeLinecap="round">
            <path d="M 425 92 C 440 168 408 232 418 302 C 425 345 462 352 545 340" />
            <path d="M 418 302 Q 335 282 245 230" />
            <path d="M 418 302 Q 340 350 265 385" />
            <path d="M 418 302 Q 370 415 310 515" />
            <path d="M 545 340 Q 565 412 575 482" />
            <path d="M 310 515 Q 440 545 575 482" />
          </g>

          {/* ================= 4 SMALL, CLEAN, TEXT-FREE LAHTI LANDMARKS ================= */}
          {/* 1. Hyppyrimäet (scaled down, no text) */}
          <g transform="translate(152, 342) scale(0.72)" opacity="0.92" pointerEvents="none">
            <path d="M 8 46 L 16 4 L 24 4 L 30 46 Z" fill="#e2e8f0" stroke="#020617" strokeWidth="2.5" />
            <path d="M 20 8 Q 36 34 56 46" fill="none" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
            <path d="M 38 46 L 44 16 L 50 16 L 54 46 Z" fill="#cbd5e1" stroke="#020617" strokeWidth="2.2" />
            <path d="M 47 19 Q 59 35 72 46" fill="none" stroke="#f8fafc" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 62 46 L 66 26 L 71 26 L 74 46 Z" fill="#94a3b8" stroke="#020617" strokeWidth="2" />
          </g>

          {/* 2. Sibeliustalo (scaled down, no text) */}
          <g transform="translate(248, 294) scale(0.72)" opacity="0.92" pointerEvents="none">
            <rect x="58" y="-2" width="4.5" height="24" fill="#64748b" stroke="#020617" strokeWidth="1.5" />
            <path d="M 4 30 L 4 14 Q 11 8 18 14 L 18 30 Z" fill="#b45309" stroke="#020617" strokeWidth="2" />
            <rect x="18" y="14" width="16" height="16" fill="#fde68a" stroke="#020617" strokeWidth="2" />
            <rect x="34" y="6" width="34" height="24" rx="1" fill="#fbbf24" stroke="#020617" strokeWidth="2.2" />
            <g stroke="#b45309" strokeWidth="1" opacity="0.75">
              <line x1="42" y1="6" x2="42" y2="30" />
              <line x1="51" y1="6" x2="51" y2="30" />
              <line x1="60" y1="6" x2="60" y2="30" />
            </g>
          </g>

          {/* 3. Radiomastot (scaled down, no text) */}
          <g transform="translate(435, 368) scale(0.72)" opacity="0.92" pointerEvents="none">
            <g transform="translate(8, 0)">
              <polygon points="8,4 4,52 12,52" fill="#f8fafc" stroke="#020617" strokeWidth="2" />
              <line x1="6.8" y1="16" x2="9.2" y2="16" stroke="#dc2626" strokeWidth="3" />
              <line x1="5.8" y1="28" x2="10.2" y2="28" stroke="#dc2626" strokeWidth="3" />
              <line x1="4.8" y1="40" x2="11.2" y2="40" stroke="#dc2626" strokeWidth="3" />
              <circle cx="8" cy="3" r="2.5" fill="#ef4444" />
            </g>
            <g transform="translate(34, -8)">
              <polygon points="9,2 4,60 14,60" fill="#f8fafc" stroke="#020617" strokeWidth="2" />
              <line x1="7.5" y1="16" x2="10.5" y2="16" stroke="#dc2626" strokeWidth="3" />
              <line x1="6.4" y1="28" x2="11.6" y2="28" stroke="#dc2626" strokeWidth="3" />
              <line x1="5.5" y1="40" x2="12.5" y2="40" stroke="#dc2626" strokeWidth="3" />
              <circle cx="9" cy="1" r="2.8" fill="#ef4444" />
            </g>
          </g>

          {/* 4. Mustankallion Vesitorni (scaled down, no text) */}
          <g transform="translate(508, 224) scale(0.72)" opacity="0.92" pointerEvents="none">
            <line x1="22" y1="0" x2="22" y2="8" stroke="#020617" strokeWidth="1.8" />
            <line x1="30" y1="2" x2="30" y2="8" stroke="#020617" strokeWidth="1.5" />
            <rect x="13" y="8" width="28" height="6" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="2" />
            <polygon points="7,14 47,14 34,42 20,42" fill="#4b7c79" stroke="#020617" strokeWidth="2.4" />
            <polygon points="14,14 23,42 27,42 17,14" fill="#f1f5f9" />
            <polygon points="37,14 27,42 31,42 40,14" fill="#f1f5f9" />
            <rect x="20" y="42" width="14" height="17" fill="#e2e8f0" stroke="#020617" strokeWidth="2.2" />
          </g>

          {/* Subtle LAHTI city name watermark */}
          <text
            x="418"
            y="305"
            textAnchor="middle"
            fill="#ffffff"
            fillOpacity="0.45"
            fontSize="12"
            fontWeight="900"
            letterSpacing="4"
            pointerEvents="none"
          >
            LAHTI
          </text>

          {/* ================= 7 INTERACTIVE CLICKABLE LOCATION PINS ================= */}
          {pins.map((pin) => {
            const isPulsing =
              (noCarYet && (pin.id === 'mukkula' || pin.id === 'laune')) ||
              (!noCarYet && !drivingBanAlcohol && pin.id === 'vesivehmaa') ||
              (drivingBanAlcohol && pin.id === 'liipola');

            const labelAlignRight = pin.x > 490;
            const labelX = labelAlignRight ? -24 : 24;
            const textAnchor = labelAlignRight ? 'end' : 'start';

            return (
              <g
                key={pin.id}
                transform={`translate(${pin.x}, ${pin.y}) scale(${pinScale.toFixed(3)})`}
                onClick={() => {
                  if (!dragRef.current.moved) {
                    handleOpenLocation(pin.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={pin.name}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenLocation(pin.id);
                  }
                }}
                className="cursor-pointer outline-none group"
              >
                <circle r="36" fill="transparent" />

                {isPulsing && (
                  <circle
                    r="20"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="4"
                    className="map-beacon"
                  />
                )}

                <g filter="url(#comicShadow)" className="transition-transform duration-150 group-hover:scale-110">
                  <circle r="20" fill={pin.accent} stroke="#020617" strokeWidth="3.2" />
                  <circle r="14.5" fill="#0f172a" fillOpacity="0.2" />

                  {(pin.id === 'vesivehmaa' || pin.id === 'kukonkoivu') && (
                    <g>
                      <rect x="-10" y="-9" width="20" height="14" rx="2" fill="#ffffff" stroke="#020617" strokeWidth="2" />
                      <rect x="-10" y="-9" width="6.5" height="7" fill="#020617" />
                      <rect x="3.5" y="-9" width="6.5" height="7" fill="#020617" />
                      <rect x="-3.5" y="-2" width="7" height="7" fill="#020617" />
                      <line x1="-10" y1="-9" x2="-10" y2="12" stroke="#020617" strokeWidth="2.5" />
                    </g>
                  )}

                  {pin.id === 'kilpiainen' && (
                    /* Frothy golden beer mug (Oluttuoppi) */
                    <g>
                      <path
                        d="M 5 -3 L 10 -3 Q 12 -3 12 1 L 12 4 Q 12 8 10 8 L 5 8"
                        fill="none"
                        stroke="#020617"
                        strokeWidth="3.2"
                      />
                      <path
                        d="M 5 -3 L 9.5 -3 Q 11 -3 11 1 L 11 4 Q 11 7 9.5 7 L 5 7"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="1.5"
                      />
                      <rect x="-9" y="-5" width="15" height="16" rx="2" fill="#f59e0b" stroke="#020617" strokeWidth="2" />
                      <line x1="-5" y1="-1" x2="-5" y2="8" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
                      <line x1="-1" y1="-1" x2="-1" y2="8" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
                      <circle cx="-6" cy="-7" r="4" fill="#ffffff" stroke="#020617" strokeWidth="1.6" />
                      <circle cx="-1" cy="-9" r="4.5" fill="#ffffff" stroke="#020617" strokeWidth="1.6" />
                      <circle cx="4" cy="-7" r="3.8" fill="#ffffff" stroke="#020617" strokeWidth="1.6" />
                      <rect x="-8" y="-8" width="13" height="4" fill="#ffffff" />
                    </g>
                  )}

                  {pin.id === 'e75' && (
                    /* Classic Finnish 120 km/h speed limit road sign */
                    <g>
                      <circle
                        cx="0"
                        cy="0"
                        r="14.5"
                        fill="#facc15"
                        stroke="#dc2626"
                        strokeWidth="4"
                      />
                      <text
                        x="0"
                        y="4.2"
                        textAnchor="middle"
                        fontFamily="sans-serif"
                        fontSize="11"
                        fontWeight="900"
                        fill="#020617"
                        letterSpacing="-0.5"
                      >
                        120
                      </text>
                    </g>
                  )}

                  {pin.id === 'moysa' && (
                    <g>
                      <rect x="-8" y="-10" width="14" height="20" rx="2" fill="#ef4444" stroke="#020617" strokeWidth="2" />
                      <rect x="-5" y="-7" width="8" height="6" fill="#bae6fd" stroke="#020617" strokeWidth="1.5" />
                      <path d="M 6 -4 L 10 -4 L 10 6 L 6 6" fill="none" stroke="#020617" strokeWidth="2" />
                    </g>
                  )}

                  {pin.id === 'sopenkorpi' && (
                    <g>
                      <polygon points="-11,-3 0,-12 11,-3" fill="#f59e0b" stroke="#020617" strokeWidth="2" />
                      <rect x="-9" y="-3" width="18" height="13" fill="#e2e8f0" stroke="#020617" strokeWidth="2" />
                      <line x1="-6" y1="2" x2="6" y2="2" stroke="#334155" strokeWidth="2" />
                      <line x1="-6" y1="6" x2="6" y2="6" stroke="#334155" strokeWidth="2" />
                    </g>
                  )}

                  {(pin.id === 'laune' || pin.id === 'mukkula' || pin.id === 'ahtiala') && (
                    <g>
                      <rect
                        x="-11"
                        y="-3"
                        width="22"
                        height="11"
                        rx="3"
                        fill={
                          pin.id === 'mukkula'
                            ? '#fdba74'
                            : pin.id === 'ahtiala'
                              ? '#e879f9'
                              : '#fef08a'
                        }
                        stroke="#020617"
                        strokeWidth="2"
                      />
                      <path d="M -8 -3 L -5 -10 L 5 -10 L 8 -3 Z" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
                      <circle cx="-6" cy="3" r="2.5" fill="#ffffff" stroke="#020617" strokeWidth="1.2" />
                      <circle cx="6" cy="3" r="2.5" fill="#ffffff" stroke="#020617" strokeWidth="1.2" />
                    </g>
                  )}

                  {pin.id === 'kujala' && (
                    /* Car engine block (Moottori) */
                    <g>
                      <rect x="-7" y="-11" width="14" height="4" rx="1.5" fill="#ef4444" stroke="#020617" strokeWidth="1.8" />
                      <rect x="-3" y="-7" width="6" height="3" fill="#cbd5e1" stroke="#020617" strokeWidth="1.5" />
                      <path
                        d="M -9 -4 L 7 -4 L 10 -1 L 10 8 L 6 10 L -6 10 L -9 7 Z"
                        fill="#e2e8f0"
                        stroke="#020617"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <line x1="-12" y1="-2" x2="-12" y2="7" stroke="#020617" strokeWidth="2.4" strokeLinecap="round" />
                      <line x1="-12" y1="2.5" x2="-9" y2="2.5" stroke="#020617" strokeWidth="2" />
                      <rect x="10" y="0" width="3.5" height="5" rx="1" fill="#f59e0b" stroke="#020617" strokeWidth="1.4" />
                      <rect x="-5" y="-1" width="3" height="6" rx="0.8" fill="#475569" />
                      <rect x="0" y="-1" width="3" height="6" rx="0.8" fill="#475569" />
                      <rect x="5" y="-1" width="2.5" height="6" rx="0.8" fill="#475569" />
                    </g>
                  )}

                  {pin.id === 'grillikahvila' && (
                    /* Steaming Coffee Cup inside the Grillikahvila map pin */
                    <g>
                      <path
                        d="M -7 -3 L 5 -3 L 4 8 Q 4 10 1 10 L -3 10 Q -6 10 -6 8 Z"
                        fill="#ffffff"
                        stroke="#020617"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M 5 -1 Q 10 -1 10 3 Q 10 7 4.5 7"
                        fill="none"
                        stroke="#020617"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path d="M -3 -6 Q -4 -9 -2 -11" fill="none" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
                      <path d="M 1 -6 Q 0 -9 2 -11" fill="none" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
                    </g>
                  )}

                  {pin.id === 'detailputka' && (
                    /* Spray Paint Can icon for Detail Putka */
                    <g>
                      <rect x="-5.5" y="-3" width="11" height="14" rx="2" fill="#f472b6" stroke="#020617" strokeWidth="2" />
                      <rect x="-5.5" y="1" width="11" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.2" />
                      <path d="M -4 -3 L -2.5 -7 L 2.5 -7 L 4 -3 Z" fill="#e2e8f0" stroke="#020617" strokeWidth="1.6" />
                      <rect x="-1.8" y="-10" width="3.6" height="3.2" rx="0.8" fill="#ffffff" stroke="#020617" strokeWidth="1.4" />
                      <circle cx="5.5" cy="-9.5" r="1.4" fill="#38bdf8" />
                      <circle cx="8.5" cy="-11" r="1.1" fill="#fef08a" />
                      <circle cx="8.2" cy="-7.5" r="1.1" fill="#f472b6" />
                    </g>
                  )}

                  {pin.id === 'liipola' && (
                    <g>
                      <rect x="-8" y="-11" width="16" height="22" rx="2" fill="#cbd5e1" stroke="#020617" strokeWidth="2" />
                      <rect x="-5" y="-8" width="4" height="4" fill="#fef08a" stroke="#020617" strokeWidth="1" />
                      <rect x="1" y="-8" width="4" height="4" fill="#334155" />
                      <rect x="-5" y="-2" width="4" height="4" fill="#334155" />
                      <rect x="1" y="-2" width="4" height="4" fill="#fef08a" stroke="#020617" strokeWidth="1" />
                      <rect x="-2" y="5" width="4" height="6" fill="#0f172a" />
                    </g>
                  )}
                </g>

                {/* Clean Single-Line Comic Pin Label */}
                <g transform={`translate(${labelX}, 3)`}>
                  <text
                    x="0"
                    y="0"
                    textAnchor={textAnchor}
                    fill="#ffffff"
                    fontSize="13.5"
                    fontWeight="900"
                    style={{ paintOrder: 'stroke', stroke: '#020617', strokeWidth: 4.5 }}
                  >
                    {pin.name}
                  </text>
                  {pin.badgeText && (
                    <text
                      x="0"
                      y="14"
                      textAnchor={textAnchor}
                      fill="#fef08a"
                      fontSize="10"
                      fontWeight="900"
                      style={{ paintOrder: 'stroke', stroke: '#020617', strokeWidth: 3.5 }}
                    >
                      ★ {pin.badgeText}
                    </text>
                  )}
                </g>
              </g>
            );
          })}

          {/* ================= 3 PURCHASABLE GARAGES (LOCKED BEFORE PURCHASE) ================= */}
          {PURCHASABLE_GARAGE_PINS.map((gPin) => {
            const tierDef = GARAGE_TIERS.find((t) => t.id === gPin.id);
            if (!tierDef) return null;
            const isOwned = tierDef.capacity <= currentGarage.capacity;
            const isActive = garageTier === gPin.id;

            const handleGaragePinClick = () => {
              if (dragRef.current.moved) return;
              audioEngine.playUiClick('pin');
              setGarageTab(isOwned ? 'specs' : 'real_estate');
              setLocation('sopenkorpi');
            };

            return (
              <g
                key={gPin.id}
                transform={`translate(${gPin.x}, ${gPin.y}) scale(${pinScale.toFixed(3)})`}
                onClick={handleGaragePinClick}
                role="button"
                tabIndex={0}
                aria-label={
                  isOwned
                    ? `${tierDef.name} (Avattu, ${tierDef.capacity} autoa)`
                    : `${tierDef.name} (Lukittu, hinta ${tierDef.price} €)`
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleGaragePinClick();
                  }
                }}
                className="cursor-pointer outline-none group"
              >
                <circle r="30" fill="transparent" />

                <g filter="url(#comicShadow)" className="transition-transform duration-150 group-hover:scale-110">
                  {/* Outer circle */}
                  <circle
                    r="15"
                    fill={isOwned ? '#38bdf8' : '#1e293b'}
                    stroke={isOwned ? '#020617' : '#94a3b8'}
                    strokeWidth="2.8"
                    strokeDasharray={isOwned ? undefined : '4 2.5'}
                  />
                  {isOwned ? (
                    /* Unlocked Garage Icon */
                    <g>
                      <polygon points="-8,-2 0,-9 8,-2" fill="#f59e0b" stroke="#020617" strokeWidth="1.6" />
                      <rect x="-6.5" y="-2" width="13" height="9.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.6" />
                      <line x1="-4" y1="2" x2="4" y2="2" stroke="#334155" strokeWidth="1.5" />
                      <line x1="-4" y1="5" x2="4" y2="5" stroke="#334155" strokeWidth="1.5" />
                    </g>
                  ) : (
                    /* Locked Padlock Icon */
                    <g>
                      <path
                        d="M -4.5 -2 L -4.5 -6 A 4.5 4.5 0 0 1 4.5 -6 L 4.5 -2"
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <rect
                        x="-7"
                        y="-2"
                        width="14"
                        height="10.5"
                        rx="2"
                        fill="#f59e0b"
                        stroke="#020617"
                        strokeWidth="1.8"
                      />
                      <circle cx="0" cy="2.5" r="1.7" fill="#020617" />
                      <line x1="0" y1="3.5" x2="0" y2="6.2" stroke="#020617" strokeWidth="1.8" strokeLinecap="round" />
                    </g>
                  )}
                </g>

                {/* Compact Label Below Pin */}
                <g transform="translate(0, 26)">
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill={isOwned ? '#bae6fd' : '#cbd5e1'}
                    fontSize="10.5"
                    fontWeight="900"
                    style={{ paintOrder: 'stroke', stroke: '#020617', strokeWidth: 3.6 }}
                  >
                    {gPin.shortLabel}
                  </text>
                  <text
                    x="0"
                    y="11"
                    textAnchor="middle"
                    fill={isOwned ? '#34d399' : '#fbbf24'}
                    fontSize="9"
                    fontWeight="900"
                    style={{ paintOrder: 'stroke', stroke: '#020617', strokeWidth: 3.2 }}
                  >
                    {isActive
                      ? `★ ${tx('KÄYTÖSSÄ', 'ACTIVE')} (${tierDef.capacity})`
                      : isOwned
                        ? `✓ ${tx('AVATTU', 'OWNED')} (${tierDef.capacity})`
                        : `🔒 ${tierDef.price.toLocaleString('fi-FI')} €`}
                  </text>
                </g>
              </g>
            );
          })}

          {/* ================= LIVE CLICKABLE DYNAMIC MAP EVENTS ================= */}
          {activeMapEvents.map((evt) => (
            <g
              key={evt.id}
              transform={`translate(${evt.x}, ${evt.y}) scale(${pinScale.toFixed(3)})`}
              onClick={() => {
                if (!dragRef.current.moved) {
                  setSelectedEvent(evt);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Tapahtuma: ${evt.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedEvent(evt);
                }
              }}
              className="cursor-pointer outline-none group"
            >
              <circle r="36" fill="transparent" />

              {/* Pulsing Event Beacon */}
              <circle
                r="22"
                fill="none"
                stroke={evt.accent}
                strokeWidth="4.5"
                className="map-beacon"
              />

              <g filter="url(#comicShadow)" className="transition-transform duration-150 group-hover:scale-115">
                <circle r="19" fill={evt.accent} stroke="#020617" strokeWidth="3.2" />
                <circle r="13.5" fill="#0f172a" fillOpacity="0.22" />

                {evt.id === 'street_race' ? (
                  /* Street Race Flame Icon */
                  <g>
                    <path
                      d="M 0 -11 C 5 -6 9 -1 8 5 C 7 10 3 12 0 12 C -4 12 -8 9 -8 4 C -8 0 -5 -3 -4 -6 C -3 -3 -1 -4 0 -11 Z"
                      fill="#fef08a"
                      stroke="#020617"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 0 -2 C 3 1 4 4 3 7 C 2 9 1 10 0 10 C -2 10 -3 8 -3 6 C -3 4 -2 1 0 -2 Z"
                      fill="#ef4444"
                    />
                  </g>
                ) : (
                  /* Harbor Cruising Star Icon */
                  <polygon
                    points="0,-11 3.2,-3.5 11,-3.5 4.8,1.5 7,9.5 0,4.8 -7,9.5 -4.8,1.5 -11,-3.5 -3.2,-3.5"
                    fill="#ffffff"
                    stroke="#020617"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                )}
              </g>

              {/* High-visibility Event Banner */}
              <g transform="translate(0, -27)">
                <rect
                  x="-54"
                  y="-12"
                  width="108"
                  height="18"
                  rx="6"
                  fill={evt.accent}
                  stroke="#020617"
                  strokeWidth="2.4"
                />
                <text
                  x="0"
                  y="1"
                  textAnchor="middle"
                  fill="#020617"
                  fontSize="10"
                  fontWeight="900"
                >
                  ★ {evt.shortLabel}
                </text>
              </g>
            </g>
          ))}

          {/* Locked Kukonkoivu Track Pin (visible on west map before Division 2 unlock) */}
          {!kukonkoivuUnlocked && (
            <g
              transform={`translate(42, 372) scale(${pinScale.toFixed(3)})`}
              onClick={() => {
                if (!dragRef.current.moved) {
                  audioEngine.playUiClick('pin');
                  useGameStore.setState({
                    toastMessage: tx(
                      '🔒 Kukonkoivun 32 kuskin haasteturnaukset avautuvat, kun nouset 2. divisioonaan!',
                      '🔒 Kukonkoivu 32-Driver Brackets unlock when you reach Division 2!'
                    ),
                  });
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={tx('Kukonkoivu — Lukittu (2. Divisioona)', 'Kukonkoivu — Locked (Division 2)')}
              className="cursor-pointer outline-none group"
            >
              <circle r="28" fill="transparent" />
              <g filter="url(#comicShadow)" className="transition-transform duration-150 group-hover:scale-110">
                <circle r="15" fill="#1e293b" stroke="#020617" strokeWidth="3" />
                <circle r="11" fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="3 2" opacity="0.8" />
                {/* Padlock icon */}
                <rect x="-5.5" y="-1" width="11" height="8" rx="2" fill="#f59e0b" stroke="#020617" strokeWidth="1.5" />
                <path d="M -3.5 -1 V -4.5 A 3.5 3.5 0 0 1 3.5 -4.5 V -1" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
              </g>
              <g transform="translate(0, 26)">
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="10"
                  fontWeight="900"
                  style={{ paintOrder: 'stroke', stroke: '#020617', strokeWidth: 3.4 }}
                >
                  Kukonkoivu
                </text>
                <text
                  x="0"
                  y="11"
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="8.5"
                  fontWeight="900"
                  style={{ paintOrder: 'stroke', stroke: '#020617', strokeWidth: 3 }}
                >
                  🔒 {tx('2. Divisioona', 'Division 2')}
                </text>
              </g>
            </g>
          )}

          {/* Dynamic Anime Time-of-Day Lighting Tint (covers full extended panoramic canvas) */}
          {timeOfDay === 'morning' && (
            <rect x="-240" y="-200" width="1280" height="1060" fill="#fef08a" fillOpacity="0.07" pointerEvents="none" />
          )}
          {timeOfDay === 'evening' && (
            <rect x="-240" y="-200" width="1280" height="1060" fill="#f97316" fillOpacity="0.16" pointerEvents="none" />
          )}
          {timeOfDay === 'night' && (
            <rect x="-240" y="-200" width="1280" height="1060" fill="#0f172a" fillOpacity="0.46" pointerEvents="none" />
          )}
        </svg>

        {/* Floating Zoom Controls (+ / - / Reset) */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => applyZoom(zoom + 0.4)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoomaa sisään"
            title="Zoomaa sisään"
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/95 text-white hover:bg-amber-400 hover:text-slate-950 disabled:opacity-40"
          >
            <ZoomIn className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => applyZoom(zoom - 0.4)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoomaa ulos"
            title="Zoomaa ulos"
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/95 text-white hover:bg-amber-400 hover:text-slate-950 disabled:opacity-40"
          >
            <ZoomOut className="h-5 w-5" aria-hidden="true" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={resetView}
              aria-label="Palauta oletuszoom"
              title="Keskitys (1x)"
              className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <div className="rounded-lg border-2 border-slate-950 bg-slate-950/90 px-1.5 py-0.5 text-center font-mono text-[10px] font-black text-amber-300">
            {zoom.toFixed(1)}x
          </div>
        </div>
      </div>

      {/* Mobile-Game Lobby Dashboard below the Map (Active Ride Showcase + Season Goal) */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {/* Card 1: Active Ride Showcase */}
        <div className="comic-card flex flex-col justify-between gap-2.5 p-3">
          {activeCar && activeModelForMap && activeSpecsForMap ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <CarClassBadge
                      carClass={activeSpecsForMap.carClass}
                      pi={activeSpecsForMap.pi}
                      size="xs"
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {tx('Aktiivinen auto', 'Active Ride')}
                    </span>
                  </div>
                  <h2 className="mt-0.5 truncate font-comic text-xl tracking-wide text-white">
                    {activeModelForMap.name}
                  </h2>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenLocation('sopenkorpi')}
                    className="comic-btn flex h-9 items-center gap-1 rounded-xl bg-sky-500 px-2.5 text-[11px] font-black text-slate-950 hover:bg-sky-400"
                  >
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tx('Talli', 'Garage')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenLocation('detailputka')}
                    aria-label="Detail Putka"
                    className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500 text-slate-950 hover:bg-pink-400"
                  >
                    <Palette className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                onClick={() => handleOpenLocation('sopenkorpi')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenLocation('sopenkorpi');
                  }
                }}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-slate-950 bg-gradient-to-b from-slate-800/90 to-slate-950 px-3 py-2 transition hover:border-amber-400/60"
              >
                <CarSideArt
                  modelId={activeCar.modelId}
                  color={activeCar.color}
                  rustLevel={activeCar.rustLevel ?? 0}
                  customWheelStyle={activeCar.customWheelStyle}
                  customWheelColor={activeCar.customWheelColor}
                  liveryWrap={activeCar.liveryWrap}
                  windowTint={activeCar.windowTint}
                  headlightType={activeCar.headlightType}
                  className="h-12 w-28 shrink-0 sm:h-16 sm:w-40"
                />
                <div className="grid flex-1 grid-cols-2 gap-1.5 text-center font-mono text-[11px]">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/90 py-1">
                    <div className="text-[9px] font-bold uppercase text-slate-400">
                      {tx('Teho', 'Power')}
                    </div>
                    <div className="font-black text-amber-400">
                      {activeSpecsForMap.hp} {tx('hv', 'hp')}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/90 py-1">
                    <div className="text-[9px] font-bold uppercase text-slate-400">
                      {tx('Arvio 1/4m', 'Est. 1/4m')}
                    </div>
                    <div className="font-black text-sky-300">
                      {activeSpecsForMap.estimatedEt.toFixed(2)}s
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/90 py-1">
                    <div className="text-[9px] font-bold uppercase text-slate-400">
                      {activeModelForMap.engineType === 'electric'
                        ? tx('Akku', 'Battery')
                        : tx('Tankki', 'Fuel')}
                    </div>
                    <div
                      className={`font-black ${
                        activeFuelPct < 20 ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {activeFuelPct}%
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/90 py-1">
                    <div className="text-[9px] font-bold uppercase text-slate-400">
                      {tx('Kunto', 'Cond.')}
                    </div>
                    <div
                      className={`font-black ${
                        activeCondPct < 50 ? 'text-orange-400' : 'text-emerald-300'
                      }`}
                    >
                      {activeCondPct}%
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-4 text-center">
              <p className="font-comic text-xl text-amber-400">
                {tx('Hanki ensimmäinen autosi!', 'Get Your First Ride!')}
              </p>
              <button
                type="button"
                onClick={() => handleOpenLocation('mukkula')}
                className="comic-btn min-h-[42px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
              >
                {tx('Mukkulan Jobbari →', 'Visit Mukkula Used Cars →')}
              </button>
            </div>
          )}
        </div>

        {/* Card 2: Season Progress & Quick Goals */}
        <div className="comic-card flex flex-col justify-between gap-2.5 p-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                  {localizedDivisionName}
                </span>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-black ${
                  daysLeftInSeason <= 3
                    ? 'bg-red-600 text-white'
                    : 'bg-purple-600/80 text-white'
                }`}
              >
                {daysLeftInSeason} {tx('pv jäljellä', 'd left')}
              </span>
            </div>

            <div className="mt-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span>{tx('Kauden lähdöt', 'Season Races')}</span>
                <span className="font-mono font-black text-white">
                  {raceInSeason} / {currentDivision.racesPerSeason}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-slate-950 bg-slate-900">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                  style={{ width: `${seasonProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleOpenLocation('vesivehmaa')}
              className="comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 px-3 py-2 text-xs font-black text-slate-950"
            >
              <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {activeSideBet ? tx('Aja Haaste!', 'Race Side Bet!') : tx('Vesivehmaa 402 m', 'Vesivehmaa Strip')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playUiClick('pin');
                setLocation('netti');
              }}
              className="comic-btn relative flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-cyan-400 to-sky-500 px-3 py-2 text-xs font-black text-slate-950"
            >
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {pendingDeliveries.length > 0
                  ? tx(`Toimitukset (${pendingDeliveries.length})`, `Deliveries (${pendingDeliveries.length})`)
                  : tx('LAHTI-NET Selain', 'LAHTI-NET Web')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Native <dialog> Modal for Clickable Map Events */}
      <dialog
        ref={eventDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setSelectedEvent(null);
        }}
        className="m-auto w-[min(92vw,420px)] rounded-2xl border-[3px] border-slate-950 bg-[#141a26] p-0 text-slate-100 shadow-[6px_6px_0_#020617]"
      >
        {selectedEvent && (
          <div>
            <div
              className="flex items-center justify-between border-b-[3px] border-slate-950 px-4 py-3 text-slate-950"
              style={{ backgroundColor: selectedEvent.accent }}
            >
              <div className="flex items-center gap-2">
                {selectedEvent.id === 'street_race' ? (
                  <Flame className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                )}
                <h2 className="font-comic text-xl tracking-wide">{selectedEvent.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Sulje tapahtuma"
                className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-slate-950 bg-slate-950/15 text-slate-950 hover:bg-slate-950/25"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-3 p-4">
              <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                📍 {selectedEvent.area}
              </div>
              <p className="text-sm leading-relaxed text-slate-200">{selectedEvent.description}</p>
              <div className="rounded-xl border-2 border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-black text-emerald-300">
                {selectedEvent.rewardText}
              </div>

              {/* Custom Stake Picker for Night Street Races */}
              {selectedEvent.id === 'street_race' && (
                <div className="space-y-2 rounded-xl border-2 border-pink-500/40 bg-slate-900/95 p-3">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="text-pink-300">{tx('VALITSE PANOS:', 'CHOOSE STAKE:')}</span>
                    <span className="font-mono text-amber-300">
                      {tx('Käteinen:', 'Cash:')} {money.toLocaleString('fi-FI')} €
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                    {[200, 500, 1000, 2500, 5000].map((amt) => {
                      const canAfford = money >= amt;
                      const active = streetStake === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => setStreetStake(amt)}
                          className={`rounded-lg border-2 border-slate-950 px-2 py-1.5 font-mono text-xs font-black transition ${
                            active
                              ? 'bg-pink-500 text-slate-950 ring-2 ring-white'
                              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-35'
                          }`}
                        >
                          {amt >= 1000 ? `${amt / 1000}k` : amt}€
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <label htmlFor="street-stake-input" className="text-[11px] font-bold text-slate-400">
                      {tx('Oma panos (€):', 'Custom stake (€):')}
                    </label>
                    <input
                      id="street-stake-input"
                      type="number"
                      min={100}
                      max={Math.max(100, money)}
                      step={50}
                      value={streetStake}
                      onChange={(e) => setStreetStake(Math.max(100, Number(e.target.value) || 100))}
                      className="w-28 rounded-lg border-2 border-slate-950 bg-slate-950 px-2 py-1 font-mono text-xs font-black text-amber-300 outline-none focus:border-pink-400"
                    />
                  </div>
                  <div className="text-[11px] font-bold text-slate-300">
                    {tx('Voitolla saat', 'Win pays')}{' '}
                    <strong className="text-emerald-400">
                      +{(streetStake * 2).toLocaleString('fi-FI')} €
                    </strong>{' '}
                    ({tx('voitto', 'profit')} +{streetStake.toLocaleString('fi-FI')} €) •{' '}
                    {tx('Tappiolla menetät panoksen!', 'Lose and forfeit your stake!')}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="comic-btn min-h-[44px] flex-1 rounded-xl bg-slate-800 px-3 py-2 text-xs font-black text-slate-200 hover:bg-slate-700"
                >
                  {tx('Peruuta', 'Cancel')}
                </button>
                <button
                  type="button"
                  disabled={selectedEvent.id === 'street_race' && money < streetStake}
                  onClick={() => handleTriggerMapEvent(selectedEvent)}
                  className="comic-btn min-h-[44px] flex-[2] rounded-xl px-4 py-2 text-xs font-black text-slate-950 disabled:opacity-40"
                  style={{ backgroundColor: selectedEvent.accent }}
                >
                  {selectedEvent.id === 'street_race'
                    ? tx(
                        `Panosta ${streetStake.toLocaleString('fi-FI')} € & Aja!`,
                        `Bet ${streetStake.toLocaleString('fi-FI')} € & Race!`
                      )
                    : selectedEvent.actionLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
