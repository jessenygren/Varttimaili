import { useState } from 'react';
import {
  Activity,
  Building2,
  Car,
  CheckCircle2,
  CircleDot,
  Cloud,
  Cog,
  Feather,
  Flame,
  Package,
  Share2,
  Sliders,
  Trash2,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { getCarModel } from '../../data/cars';
import { CarClassBadge } from '../CarClassBadge';
import { CloudSaveModal } from '../CloudSaveModal';
import {
  CERAMIC_TREATMENT,
  DIFF_PARTS,
  ENGINE_SUB_MOD_CATALOG,
  EV_MOD_CATALOG,
  OIL_GRADES,
  WEIGHT_SUB_MOD_CATALOG,
  createDefaultFluids,
} from '../../data/modularParts';
import {
  EXHAUST_PARTS,
  FUEL_GRADES,
  GEARBOX_PARTS,
  INDUCTION_PARTS,
  NOS_PARTS,
  PartOption,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../../data/parts';
import { GARAGE_TIERS, getGarageTier } from '../../data/world';
import { computeCarSpecs, generateDynoCurve } from '../../engine/carSpecs';
import { getBaseGearRatios } from '../../engine/dragPhysics';
import {
  RepairableComponent,
  getComponentRepairQuote,
  getGarageTierRank,
  useGameStore,
} from '../../store/useGameStore';
import { CarParts, OilGradeId, OwnedCar } from '../../types';
import { GearShiftCurveChart, RiskBar } from '../PitTuningModal';
import { CarSideArt } from '../art/CarSideArt';
import { CarSpecSheetModal } from '../CarSpecSheetModal';
import { DATA_TRANSLATIONS_EN } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';
import { LocationShell } from './LocationShell';

interface HotspotZone {
  category: keyof CarParts;
  label: string;
  labelEn: string;
  shortLabel: string;
  shortLabelEn: string;
  leftPct: number;
  topPct: number;
  stockId: string;
  catalog: PartOption<string>[];
}

const GARAGE_TIER_EN: Record<string, { name: string; desc: string }> = {
  sopenkorpi: {
    name: 'My Garage — Sopenkorpi',
    desc: 'Small, heated starter garage in the Sopenkorpi industrial area. Fits 2 cars.',
  },
  saksala: {
    name: 'Saksala Workshop',
    desc: 'Spacious two-lift garage in Saksala! Room for 4 cars, parts shelves, and DIY repairs.',
  },
  salpakangas: {
    name: 'Salpakangas Hall',
    desc: 'Large industrial hall in Salpakangas. Dedicated dyno corner and room for 8 cars!',
  },
  jokimaa: {
    name: 'Jokimaa Motorsport Center',
    desc: 'The finest drag racing facility in Päijät-Häme! 12 car bays for serious builders.',
  },
};

const WEIGHT_DIY_EN: Record<string, string> = {
  'Takapenkkien poisto': 'Rear Seat Delete',
  'Äänieristeiden ja mattojen poisto': 'Sound Deadening & Carpet Strip',
};

const CAR_HOTSPOTS: HotspotZone[] = [
  {
    category: 'induction',
    label: 'Moottori & Ahdin',
    labelEn: 'Engine & Forced Induction',
    shortLabel: 'Moottori',
    shortLabelEn: 'Engine',
    leftPct: 72,
    topPct: 43,
    stockId: 'na',
    catalog: INDUCTION_PARTS as PartOption<string>[],
  },
  {
    category: 'exhaust',
    label: 'Pakoputkisto',
    labelEn: 'Exhaust System',
    shortLabel: 'Putkisto',
    shortLabelEn: 'Exhaust',
    leftPct: 14,
    topPct: 68,
    stockId: 'stock',
    catalog: EXHAUST_PARTS as PartOption<string>[],
  },
  {
    category: 'gearbox',
    label: 'Vaihdelaatikko & Kytkin',
    labelEn: 'Gearbox & Clutch',
    shortLabel: 'Laatikko',
    shortLabelEn: 'Gearbox',
    leftPct: 53,
    topPct: 68,
    stockId: 'stock',
    catalog: GEARBOX_PARTS as PartOption<string>[],
  },
  {
    category: 'tires',
    label: 'Renkaat',
    labelEn: 'Tires',
    shortLabel: 'Renkaat',
    shortLabelEn: 'Tires',
    leftPct: 26,
    topPct: 77,
    stockId: 'street',
    catalog: TIRE_PARTS as PartOption<string>[],
  },
  {
    category: 'weight',
    label: 'Kevennys & Kori',
    labelEn: 'Weight & Body',
    shortLabel: 'Kevennys',
    shortLabelEn: 'Weight',
    leftPct: 47,
    topPct: 20,
    stockId: 'stock',
    catalog: WEIGHT_PARTS as PartOption<string>[],
  },
  {
    category: 'nos',
    label: 'Ilokaasu (NOS)',
    labelEn: 'Nitrous (NOS)',
    shortLabel: 'NOS',
    shortLabelEn: 'NOS',
    leftPct: 24,
    topPct: 37,
    stockId: 'none',
    catalog: NOS_PARTS as PartOption<string>[],
  },
  {
    category: 'diff',
    label: 'Perä & Tasauspyörästö',
    labelEn: 'Rear End & Differential',
    shortLabel: 'Perä',
    shortLabelEn: 'Diff',
    leftPct: 35,
    topPct: 72,
    stockId: 'open',
    catalog: DIFF_PARTS as unknown as PartOption<string>[],
  },
];

function getHotspotIcon(cat: keyof CarParts) {
  switch (cat) {
    case 'induction':
      return <Flame className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'exhaust':
      return <Wind className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'gearbox':
      return <Cog className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'diff':
      return <Cog className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'tires':
      return <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'weight':
      return <Feather className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'nos':
      return <Zap className="h-3.5 w-3.5" aria-hidden="true" />;
  }
}

export function SopenkorpiGarageScreen() {
  const { tx, lang } = useI18n();
  const trData = (s: string) =>
    lang === 'en' ? (DATA_TRANSLATIONS_EN[s] ?? WEIGHT_DIY_EN[s] ?? s) : s;
  const getGarageName = (id: string, fallback: string) =>
    lang === 'en' ? (GARAGE_TIER_EN[id]?.name ?? fallback) : fallback;
  const getGarageDesc = (id: string, fallback: string) =>
    lang === 'en' ? (GARAGE_TIER_EN[id]?.desc ?? fallback) : fallback;
  const money = useGameStore((s) => s.money);
  const cars = useGameStore((s) => s.cars);
  const ownedParts = useGameStore((s) => s.ownedParts);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const garageTier = useGameStore((s) => s.garageTier);
  const selectCar = useGameStore((s) => s.selectCar);
  const sellCar = useGameStore((s) => s.sellCar);
  const updateTuning = useGameStore((s) => s.updateTuning);
  const installOwnedPart = useGameStore((s) => s.installOwnedPart);
  const upgradeGarage = useGameStore((s) => s.upgradeGarage);
  const setLocation = useGameStore((s) => s.setLocation);
  const tab = useGameStore((s) => s.garageTab);
  const setTab = useGameStore((s) => s.setGarageTab);
  const day = useGameStore((s) => s.day);
  const workbenchJobs = useGameStore((s) => s.workbenchJobs);
  const ownedSubMods = useGameStore((s) => s.ownedSubMods);
  const equipModularPart = useGameStore((s) => s.equipModularPart);
  const weldKemppiDiff = useGameStore((s) => s.weldKemppiDiff);
  const changeOil = useGameStore((s) => s.changeOil);
  const applyCeramicTreatment = useGameStore((s) => s.applyCeramicTreatment);
  const doPreventiveMaintenance = useGameStore((s) => s.doPreventiveMaintenance);
  const startWorkbenchRepair = useGameStore((s) => s.startWorkbenchRepair);
  const repairComponent = useGameStore((s) => s.repairComponent);
  const garageRank = getGarageTierRank(garageTier);

  const [selectedZone, setSelectedZone] = useState<keyof CarParts>('induction');
  const [specSheetOpen, setSpecSheetOpen] = useState(false);
  const [cloudSaveOpen, setCloudSaveOpen] = useState(false);

  const currentGarage = getGarageTier(garageTier);
  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const specs = activeCar ? computeCarSpecs(activeCar) : null;
  const dynoPoints = activeCar ? generateDynoCurve(activeCar) : [];

  const simulateWithPart = (car: OwnedCar, category: keyof CarParts, partId: string) => {
    const nextTuning = { ...car.tuning };
    if (category === 'induction') {
      if (partId === 'na') nextTuning.boostBar = 0;
      else if (nextTuning.boostBar < 0.6) nextTuning.boostBar = 0.85;
    }
    const simulatedCar: OwnedCar = {
      ...car,
      parts: { ...car.parts, [category]: partId } as CarParts,
      tuning: nextTuning,
      nosBottles: category === 'nos' && partId !== 'none' ? 100 : car.nosBottles,
    };
    return computeCarSpecs(simulatedCar);
  };

  const renderConditionBar = (label: string, value: number, isRisk = false) => {
    const color = isRisk
      ? value >= 65
        ? 'bg-red-500'
        : value >= 40
          ? 'bg-amber-400'
          : 'bg-emerald-400'
      : value >= 70
        ? 'bg-emerald-400'
        : value >= 35
          ? 'bg-amber-400'
          : 'bg-red-500';
    return (
      <div>
        <div className="mb-1 flex justify-between text-xs font-bold">
          <span className="text-slate-300">{label}</span>
          <span className="font-mono text-white">{Math.round(value)} %</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full border-2 border-slate-950 bg-slate-900">
          <div className={`h-full transition-all ${color}`} style={{ width: `${value}%` }} />
        </div>
      </div>
    );
  };

  return (
    <LocationShell
      title={getGarageName(currentGarage.id, currentGarage.name)}
      subtitle={`${currentGarage.area} • ${tx('Autopaikat:', 'Car slots:')} ${cars.length} / ${currentGarage.capacity}`}
      accentColor="#38bdf8"
      sceneImage="/scenes/sopenkorpi.jpg"
    >
      {/* Top Capacity Strip + Real Estate Shortcut */}
      <div className="comic-panel flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span className="font-bold text-slate-200">
            {tx('Nykyinen talli:', 'Current garage:')}{' '}
            <strong className="text-amber-300">
              {getGarageName(currentGarage.id, currentGarage.name)}
            </strong>{' '}
            ({cars.length} / {currentGarage.capacity} {tx('autoa', 'cars')})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCloudSaveOpen(true)}
            className="comic-btn flex items-center gap-1.5 rounded-lg bg-sky-400 px-2.5 py-1 text-xs font-black text-slate-950 hover:bg-sky-300"
          >
            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tx('Pilvitallennus & Avain', 'Cloud Save & Key')}</span>
          </button>
          {cars.length >= currentGarage.capacity && currentGarage.capacity < 12 && (
            <button
              type="button"
              onClick={() => setTab('real_estate')}
              className="rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-1 font-black text-slate-950 hover:bg-amber-300"
            >
              {tx('Talli täynnä! Osta isompi →', 'Garage full! Buy a bigger one →')}
            </button>
          )}
        </div>
      </div>

      <CloudSaveModal open={cloudSaveOpen} onClose={() => setCloudSaveOpen(false)} />

      {/* Sub-Navigation Tabs (Always accessible so player can browse/buy bigger garages anytime) */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <button
          type="button"
          onClick={() => setTab('specs')}
          className={`comic-btn col-span-2 flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:col-span-1 sm:text-sm ${
            tab === 'specs'
              ? 'bg-sky-400 text-slate-950'
              : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Wrench className="h-4 w-4" aria-hidden="true" />
          {tx('Autot & Huolto', 'Cars & Service')}
        </button>
        <button
          type="button"
          onClick={() => setTab('parts')}
          className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
            tab === 'parts'
              ? 'bg-orange-400 text-slate-950'
              : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          <span>{tx('Viritys & Osat', 'Tuning & Parts')}</span>
          {ownedParts.length > 0 && (
            <span className="rounded-full border border-slate-950 bg-emerald-400 px-1.5 text-[10px] font-black text-slate-950">
              {ownedParts.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('tuning')}
          className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
            tab === 'tuning'
              ? 'bg-amber-400 text-slate-950'
              : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Sliders className="h-4 w-4" aria-hidden="true" />
          {tx('Säädöt', 'Setup')}
        </button>
        <button
          type="button"
          onClick={() => setTab('dyno')}
          className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
            tab === 'dyno'
              ? 'bg-emerald-400 text-slate-950'
              : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
          {tx('Dyno-penkki', 'Dyno')}
        </button>
        <button
          type="button"
          onClick={() => setTab('real_estate')}
          className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
            tab === 'real_estate'
              ? 'bg-purple-500 text-white'
              : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          {tx('Isompi talli', 'Bigger Garage')}
        </button>
      </div>

      {/* TAB 4: GARAGE UPGRADES (Sopenkorpi 2 -> Saksala 4 -> Salpakangas 8 -> Jokimaa 12) */}
      {tab === 'real_estate' && (
        <div className="space-y-3">
          <div className="comic-card bg-gradient-to-r from-purple-900/60 to-[#1c2333] p-4">
            <h2 className="font-comic text-2xl tracking-wide text-amber-400">
              {tx(
                'Lahden Tallikiinteistöt — Kasvata autokokoelmaasi!',
                'Lahti Garage Real Estate — Expand Your Collection!'
              )}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {tx(
                'Aloitustalliin Sopenkorvessa mahtuu vain 2 autoa. Kun talli käy ahtaaksi, muuta isompiin tiloihin Saksalaan, Salpakankaalle tai Jokimaalle!',
                'Your starter garage in Sopenkorpi only fits 2 cars. When space runs out, upgrade to larger workshops in Saksala, Salpakangas, or Jokimaa!'
              )}
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {GARAGE_TIERS.map((g) => {
              const isCurrent = g.id === garageTier;
              const isSmallerOrOwned = g.capacity <= currentGarage.capacity;
              const canAfford = money >= g.price;

              return (
                <div
                  key={g.id}
                  className={`comic-card flex flex-col justify-between p-4 ${
                    isCurrent ? 'ring-2 ring-emerald-400' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-md border-2 border-slate-950 bg-sky-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950">
                          {g.capacity} {tx('autopaikkaa', 'car slots')} • {g.area}
                        </span>
                        <h3 className="mt-1.5 font-comic text-2xl tracking-wide text-white">
                          {getGarageName(g.id, g.name)}
                        </h3>
                      </div>
                      {isCurrent && (
                        <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300">
                      {getGarageDesc(g.id, g.description)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-slate-950 pt-3">
                    <span className="font-mono text-lg font-black text-emerald-400">
                      {g.price === 0
                        ? tx('Aloitustalli', 'Starter Garage')
                        : `${g.price.toLocaleString('fi-FI')} €`}
                    </span>
                    <button
                      type="button"
                      disabled={isSmallerOrOwned || !canAfford}
                      onClick={() => upgradeGarage(g.id)}
                      className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {isCurrent
                        ? tx('Nykyinen talli', 'Current Garage')
                        : isSmallerOrOwned
                          ? tx('Ohitettu', 'Owned / Smaller')
                          : tx('Osta & Muuta!', 'Buy & Move In!')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CAR-DEPENDENT TABS */}
      {tab !== 'real_estate' &&
        (cars.length === 0 ? (
          <div className="comic-card p-6 text-center">
            <Car className="mx-auto h-10 w-10 text-amber-400" aria-hidden="true" />
            <h2 className="mt-3 font-comic text-2xl text-white">
              {tx('Talli on tyhjä!', 'Your Garage Is Empty!')}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {tx(
                'Hae ensimmäinen projektiauto Launeen Autokaupasta tai Verkkoauto.comista!',
                'Pick up your first project car from Laune Dealership or verkkoauto.auto!'
              )}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setLocation('laune')}
                className="comic-btn min-h-[46px] rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
              >
                {tx('Launeen Autokauppaan →', 'Laune Dealership →')}
              </button>
              <button
                type="button"
                onClick={() => setLocation('netti')}
                className="comic-btn min-h-[46px] rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300"
              >
                verkkoauto.auto →
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Owned Cars Selector Strip */}
            <div className="flex flex-wrap gap-2">
              {cars.map((car) => {
                const m = getCarModel(car.modelId);
                const carSpecs = computeCarSpecs(car);
                const isSelected = car.instanceId === activeCarId;
                return (
                  <button
                    key={car.instanceId}
                    type="button"
                    onClick={() => selectCar(car.instanceId)}
                    className={`comic-btn flex min-h-[48px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-left ${
                      isSelected
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-950"
                      style={{ backgroundColor: car.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-black">
                        <span>{m.name}</span>
                        <CarClassBadge carClass={carSpecs.carClass} pi={carSpecs.pi} size="xs" />
                      </div>
                      <div
                        className={`font-mono text-[10px] font-bold ${
                          isSelected ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {carSpecs.hp} {tx('hv', 'hp')} • {carSpecs.hpPerTon} {tx('hv/t', 'hp/t')} •{' '}
                        {car.bestEt ? `ET ${car.bestEt.toFixed(2)} s` : tx('Ei aikaa', 'No time')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeCar && activeModel && specs && (
              <>
                {/* TAB 0: FORZA-STYLE INTERACTIVE CAR PARTS WORKBENCH */}
                {tab === 'parts' && (() => {
                  const isEv = activeModel.engineType === 'electric';
                  const visibleHotspots = isEv
                    ? CAR_HOTSPOTS.filter((h) => h.category === 'tires' || h.category === 'weight')
                    : CAR_HOTSPOTS;
                  const zone =
                    visibleHotspots.find((z) => z.category === selectedZone) ?? visibleHotspots[0];
                  const equippedId = String(activeCar.parts[zone.category]);
                  const equippedMeta = zone.catalog.find((p) => p.id === equippedId);
                  const zoneInventory = ownedParts.filter((p) => p.category === zone.category);

                  const groupedCounts = new Map<string, number>();
                  for (const item of zoneInventory) {
                    groupedCounts.set(item.partId, (groupedCounts.get(item.partId) ?? 0) + 1);
                  }
                  const installableOptions = zone.catalog.filter(
                    (opt) => opt.id === zone.stockId || groupedCounts.has(opt.id)
                  );

                  const fmtDelta = (
                    diff: number,
                    unit: string,
                    invertGood = false,
                    decimals = 0
                  ) => {
                    if (Math.abs(diff) < (decimals > 0 ? 0.005 : 0.5)) return null;
                    const isGood = invertGood ? diff < 0 : diff > 0;
                    const sign = diff > 0 ? '+' : '';
                    return (
                      <span className={isGood ? 'text-emerald-400' : 'text-red-400'}>
                        ({sign}
                        {decimals > 0 ? diff.toFixed(decimals) : Math.round(diff)}
                        {unit})
                      </span>
                    );
                  };

                  return (
                    <div className="space-y-4">
                      {/* Forza-Style Interactive Car Blueprint & Clickable Part Hotspots */}
                      <div className="comic-card relative overflow-hidden bg-gradient-to-b from-[#131b2e] via-[#172138] to-[#0f1625] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="inline-block rounded-md border-2 border-slate-950 bg-orange-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950">
                              {tx('Interaktiivinen asennuspöytä', 'Interactive Parts Workbench')}
                            </span>
                            <h2 className="mt-1 font-comic text-2xl tracking-wide text-white">
                              {activeModel.name} — {tx('Valitse osa-alue autosta', 'Select a component zone')}
                            </h2>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-xs font-black">
                            <span className="rounded-lg border-2 border-slate-950 bg-slate-900 px-2.5 py-1 text-amber-400">
                              {specs.hp} {tx('hv', 'hp')}
                            </span>
                            <span className="rounded-lg border-2 border-slate-950 bg-slate-900 px-2.5 py-1 text-emerald-400">
                              {specs.estimatedEt} s
                            </span>
                          </div>
                        </div>

                        {/* Interactive Car Stage with Positioned Hotspots */}
                        <div
                          className="relative mx-auto mt-3 flex h-[225px] max-w-2xl items-center justify-center rounded-2xl border-2 border-slate-800/90 bg-[#0d1322] px-4 sm:h-[260px]"
                          style={{
                            backgroundImage:
                              'linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px)',
                            backgroundSize: '24px 24px',
                          }}
                        >
                          <CarSideArt
                            modelId={activeCar.modelId}
                            color={activeCar.color}
                            rustLevel={activeCar.rustLevel ?? 0}
                            windowTint={activeCar.windowTint ?? 'none'}
                            headlightType={activeCar.headlightType ?? 'halogen'}
                            liveryWrap={activeCar.liveryWrap ?? 'none'}
                            customWheelStyle={activeCar.customWheelStyle ?? 'stock'}
                            customWheelColor={activeCar.customWheelColor}
                            className="w-[82%] max-w-[440px] drop-shadow-[0_14px_12px_rgba(0,0,0,0.65)]"
                          />

                          {/* Interactive Part Hotspots on the Car (EVs only show Tires & Weight) */}
                          {visibleHotspots.map((hs) => {
                            const isSelected = hs.category === selectedZone;
                            const invCount = ownedParts.filter(
                              (p) => p.category === hs.category
                            ).length;
                            const isUpgraded = String(activeCar.parts[hs.category]) !== hs.stockId;

                            return (
                              <button
                                key={hs.category}
                                type="button"
                                onClick={() => setSelectedZone(hs.category)}
                                style={{ left: `${hs.leftPct}%`, top: `${hs.topPct}%` }}
                                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full border-2 border-slate-950 px-2.5 py-1 text-[11px] font-black shadow-[2px_2px_0_#020617] transition-transform hover:scale-110 ${
                                  isSelected
                                    ? 'z-20 scale-110 bg-amber-400 text-slate-950 ring-2 ring-white'
                                    : isUpgraded
                                      ? 'z-10 bg-sky-500 text-slate-950 hover:bg-sky-400'
                                      : 'z-10 bg-slate-900/95 text-slate-100 hover:bg-slate-800'
                                }`}
                              >
                                {getHotspotIcon(hs.category)}
                                <span className="hidden sm:inline">
                                  {activeModel.engineType === 'electric' && hs.category === 'gearbox'
                                    ? tx('Invertteri', 'Inverter')
                                    : activeModel.engineType === 'electric' &&
                                        hs.category === 'induction'
                                      ? tx('Sähkömoottori', 'Electric Motor')
                                      : lang === 'en'
                                        ? hs.shortLabelEn
                                        : hs.shortLabel}
                                </span>
                                {invCount > 0 && (
                                  <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-slate-950 bg-emerald-400 px-1 text-[9px] font-black text-slate-950">
                                    +{invCount}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {isEv && (
                          <div className="mt-2.5 rounded-xl border border-sky-500/40 bg-sky-950/50 px-3 py-2 text-center text-xs font-bold text-sky-200">
                            {tx(
                              '⚡ Sähköautossa ei ole turboa, pakoputkea, kytkintä eikä ilokaasua (NOS). Viritä sähköautoa renkailla, kevennyksellä ja Kujalan ECU-ohjelmoinnilla!',
                              '⚡ Electric cars don’t use turbos, exhausts, clutches, or NOS. Upgrade your EV with tires, weight reduction, and EV modular parts from Kujala!'
                            )}
                          </div>
                        )}

                        {/* Quick Mobile Zone Pills */}
                        <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:hidden">
                          {visibleHotspots.map((hs) => {
                            const isSelected = hs.category === selectedZone;
                            const invCount = ownedParts.filter(
                              (p) => p.category === hs.category
                            ).length;
                            return (
                              <button
                                key={hs.category}
                                type="button"
                                onClick={() => setSelectedZone(hs.category)}
                                className={`rounded-lg border-2 border-slate-950 px-2.5 py-1 text-[11px] font-black ${
                                  isSelected
                                    ? 'bg-amber-400 text-slate-950'
                                    : 'bg-slate-800 text-slate-200'
                                }`}
                              >
                                {lang === 'en' ? hs.shortLabelEn : hs.shortLabel}{' '}
                                {invCount > 0 ? `(+${invCount})` : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Selected Zone Parts Drawer with Live Before -> After Impact Comparison */}
                      <div className="comic-card p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-950 pb-3">
                          <div>
                            <div className="text-[11px] font-black uppercase tracking-wider text-orange-400">
                              {tx('Valittu osa-alue:', 'Selected zone:')}{' '}
                              {lang === 'en' ? zone.labelEn : zone.label}
                            </div>
                            <div className="mt-0.5 text-sm font-black text-white">
                              {tx('Kiinni nyt:', 'Currently fitted:')}{' '}
                              <span className="text-sky-300">
                                {equippedMeta ? trData(equippedMeta.name) : equippedId}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setLocation('kujala')}
                              className="comic-btn min-h-[38px] rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-black text-white hover:bg-purple-500"
                            >
                              {tx('Osta Kujalasta →', 'Buy at Kujala →')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setLocation('netti')}
                              className="comic-btn min-h-[38px] rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-black text-white hover:bg-blue-500"
                            >
                              {tx('Netti / Käytetyt →', 'Online / Used →')}
                            </button>
                          </div>
                        </div>

                        {zoneInventory.length === 0 && equippedId === zone.stockId ? (
                          <div className="mt-3 rounded-xl border-2 border-slate-800 bg-slate-900/70 p-4 text-center text-xs text-slate-300">
                            <p className="font-bold text-slate-200">
                              {tx(
                                `Osavarastossasi ei ole vielä ${zone.label.toLowerCase()} -viritysosia!`,
                                `You have no ${zone.labelEn.toLowerCase()} parts in storage yet!`
                              )}
                            </p>
                            <p className="mt-1 text-slate-400">
                              {tx(
                                'Osta osia Kujala Tuning Shopista, Naamakirjasta, roti.torista tai ulkomailta — ne tulevat tänne varastoon asennettavaksi.',
                                'Buy parts from Kujala Tuning Shop, Naamakirja, roti.tori, or overseas webshops — they will appear here ready to install.'
                              )}
                            </p>
                          </div>
                        ) : (
                          <div className="mt-3 grid gap-3 md:grid-cols-2">
                            {installableOptions.map((opt) => {
                              const isEquipped = opt.id === equippedId;
                              const qty = groupedCounts.get(opt.id) ?? 0;
                              const bestInvCond = zoneInventory
                                .filter((p) => p.partId === opt.id)
                                .reduce((max, p) => Math.max(max, p.conditionPct ?? 100), -1);
                              const currentPartCond =
                                zone.category === 'tires'
                                  ? activeCar.condition.tires
                                  : zone.category === 'gearbox'
                                    ? activeCar.condition.gearbox
                                    : activeCar.condition.engine;
                              const canRefreshFromInv =
                                isEquipped && qty > 0 && bestInvCond > currentPartCond + 1;
                              const canBuyFreshStockTires =
                                isEquipped &&
                                zone.category === 'tires' &&
                                opt.id === 'street' &&
                                activeCar.condition.tires < 95 &&
                                qty === 0;
                              const canInstallOrRefresh =
                                !isEquipped || canRefreshFromInv || canBuyFreshStockTires;

                              const preview = simulateWithPart(activeCar, zone.category, opt.id);

                              const hpDiff = preview.hp - specs.hp;
                              const tqDiff = preview.torqueNm - specs.torqueNm;
                              const wtDiff = preview.weightKg - specs.weightKg;
                              const gripDiff = preview.grip - specs.grip;
                              const etDiff = preview.estimatedEt - specs.estimatedEt;

                              return (
                                <div
                                  key={opt.id}
                                  className={`comic-panel flex flex-col justify-between p-3.5 ${
                                    isEquipped ? 'ring-2 ring-emerald-400' : ''
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <div className="text-sm font-black text-white">
                                          {trData(opt.name)}
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-slate-400">
                                          {trData(opt.desc)}
                                        </div>
                                        {isEquipped && zone.category === 'tires' && (
                                          <div
                                            className={`mt-1 text-[11px] font-black ${
                                              activeCar.condition.tires <= 15
                                                ? 'text-red-400'
                                                : activeCar.condition.tires < 60
                                                  ? 'text-amber-300'
                                                  : 'text-emerald-400'
                                            }`}
                                          >
                                            {tx('Renkaiden kunto:', 'Tire condition:')}{' '}
                                            {Math.round(activeCar.condition.tires)} %
                                            {activeCar.condition.tires <= 5
                                              ? tx(' (PUHJENNUT!)', ' (BLOWN!)')
                                              : ''}
                                          </div>
                                        )}
                                      </div>
                                      {isEquipped ? (
                                        <span className="shrink-0 rounded-md border border-slate-950 bg-emerald-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                                          {tx('ASENNETTU', 'FITTED')}
                                          {qty > 0 ? ` (+${qty})` : ''}
                                        </span>
                                      ) : opt.id === zone.stockId ? (
                                        <span className="shrink-0 rounded-md border border-slate-950 bg-slate-700 px-2 py-0.5 text-[10px] font-black text-slate-200">
                                          {tx('VAKIO', 'STOCK')}
                                        </span>
                                      ) : (
                                        <span className="shrink-0 rounded-md border border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                                          {tx('VARASTOSSA', 'IN STOCK')} ×{qty}
                                        </span>
                                      )}
                                    </div>

                                    {/* Live Before -> After Performance Impact Preview */}
                                    {!isEquipped && (
                                      <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/90 p-2 font-mono text-[11px] font-bold">
                                        <div className="flex justify-between gap-1">
                                          <span className="text-slate-400">{tx('Teho:', 'Power:')}</span>
                                          <span className="text-white">
                                            {preview.hp} {tx('hv', 'hp')} {fmtDelta(hpDiff, '')}
                                          </span>
                                        </div>
                                        <div className="flex justify-between gap-1">
                                          <span className="text-slate-400">{tx('Vääntö:', 'Torque:')}</span>
                                          <span className="text-white">
                                            {preview.torqueNm} Nm {fmtDelta(tqDiff, '')}
                                          </span>
                                        </div>
                                        <div className="flex justify-between gap-1">
                                          <span className="text-slate-400">{tx('Paino:', 'Weight:')}</span>
                                          <span className="text-white">
                                            {preview.weightKg} kg {fmtDelta(wtDiff, '', true)}
                                          </span>
                                        </div>
                                        <div className="flex justify-between gap-1">
                                          <span className="text-slate-400">{tx('Pito:', 'Grip:')}</span>
                                          <span className="text-white">
                                            {preview.grip.toFixed(2)}{' '}
                                            {fmtDelta(gripDiff, '', false, 2)}
                                          </span>
                                        </div>
                                        <div className="col-span-2 flex items-center justify-between border-t border-slate-800 pt-1">
                                          <span className="text-amber-300">{tx('Arvio 402 m ET:', 'Est. 402 m ET:')}</span>
                                          <span className="text-xs font-black text-white">
                                            {specs.estimatedEt} s → {preview.estimatedEt} s{' '}
                                            {fmtDelta(etDiff, ' s', true, 2)}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    disabled={!canInstallOrRefresh}
                                    onClick={() =>
                                      installOwnedPart(
                                        activeCar.instanceId,
                                        zone.category,
                                        opt.id as CarParts[typeof zone.category]
                                      )
                                    }
                                    className={`comic-btn mt-3 min-h-[44px] w-full rounded-xl px-3 py-2 text-xs font-black disabled:bg-slate-800 disabled:text-slate-500 ${
                                      canRefreshFromInv || canBuyFreshStockTires
                                        ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                                        : 'bg-orange-400 text-slate-950 hover:bg-orange-300'
                                    }`}
                                  >
                                    {canRefreshFromInv
                                      ? tx(
                                          `Vaihda ehjiin (${bestInvCond} %)`,
                                          `Swap fresh set (${bestInvCond} %)`
                                        )
                                      : canBuyFreshStockTires
                                        ? tx(
                                            'Vaihda uudet vakiorenkaat (80 €)',
                                            'Fit fresh stock tires (80 €)'
                                          )
                                        : isEquipped
                                          ? tx('Kiinni autossa', 'Fitted on car')
                                          : opt.id === zone.stockId
                                            ? tx('Palauta vakioksi', 'Revert to stock')
                                            : tx('Asenna autoon', 'Install on car')}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* v0.6 Beta: Category-Scoped Modular Slots (only shown for the currently selected category!) */}
                      {selectedZone === 'induction' && (
                        <div className="comic-card space-y-3 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h3 className="font-comic text-xl tracking-wide text-amber-400">
                                {activeModel.engineType === 'electric'
                                  ? tx('⚡ SÄHKÖAUTON VIRITYSPAIKAT (SLOTIT)', '⚡ EV UPGRADE SLOTS')
                                  : tx('🔧 MOOTTORIN LISÄVIRITYSPAIKAT (SLOTIT)', '🔧 ENGINE SUB-UPGRADE SLOTS')}
                              </h3>
                              <p className="text-[11px] text-slate-400">
                                {tx(
                                  'Asenna osavarastostasi löytyvät osat vapaisiin paikkoihin. Osta uusia osia Kujalasta!',
                                  'Install parts from your storage into open slots. Buy new upgrades at Kujala!'
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setLocation('kujala')}
                              className="rounded-xl border border-purple-400/60 bg-purple-500/20 px-3 py-1.5 text-xs font-black text-purple-200 hover:bg-purple-500/30"
                            >
                              {tx('Osta osia Kujalasta →', 'Buy parts at Kujala →')}
                            </button>
                          </div>

                          {activeModel.engineType === 'electric' ? (
                            <div className="grid gap-2.5 sm:grid-cols-2">
                              {(
                                [
                                  { slot: 'inverter', label: tx('Invertteri', 'Inverter') },
                                  { slot: 'bms', label: tx('BMS-ohjain', 'BMS Controller') },
                                  { slot: 'motor', label: tx('Sähkömoottori', 'Electric Motor') },
                                  { slot: 'battery', label: tx('Akusto & Jäähdytys', 'Battery & Cooling') },
                                ] as const
                              ).map(({ slot, label }) => {
                                const currentId = activeCar.evMods?.[slot] ?? 'stock';
                                const currentDef = EV_MOD_CATALOG[slot].find((m) => m.id === currentId);
                                const ownedForSlot = ownedSubMods.filter(
                                  (p) => p.kind === 'ev' && p.slot === slot
                                );
                                const uniqueOwnedIds = Array.from(
                                  new Set(ownedForSlot.map((p) => p.modId))
                                );
                                return (
                                  <div key={slot} className="comic-panel flex flex-col justify-between gap-2 p-3">
                                    <div>
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                                          {label}
                                        </span>
                                        <span
                                          className={`rounded px-1.5 py-0.5 text-[10px] font-black ${
                                            currentId === 'stock'
                                              ? 'bg-slate-800 text-slate-400'
                                              : 'bg-cyan-400 text-slate-950'
                                          }`}
                                        >
                                          {currentId === 'stock'
                                            ? tx('VAPAA / VAKIO', 'EMPTY / STOCK')
                                            : tx('ASENNETTU', 'INSTALLED')}
                                        </span>
                                      </div>
                                      <div className="mt-1 text-xs font-black text-white">
                                        {currentDef ? trData(currentDef.name) : tx('Vakio', 'Stock')}
                                      </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {uniqueOwnedIds.map((mId) => {
                                        const meta = EV_MOD_CATALOG[slot].find((m) => m.id === mId);
                                        return (
                                          <button
                                            key={mId}
                                            type="button"
                                            onClick={() => equipModularPart('ev', slot, mId)}
                                            className="rounded-lg bg-cyan-400 px-2.5 py-1 text-[11px] font-black text-slate-950 hover:bg-cyan-300"
                                          >
                                            {tx('Asenna:', 'Install:')} {meta ? trData(meta.name) : mId}
                                          </button>
                                        );
                                      })}
                                      {currentId !== 'stock' && (
                                        <button
                                          type="button"
                                          onClick={() => equipModularPart('ev', slot, 'stock')}
                                          className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-300 hover:text-white"
                                        >
                                          {tx('Irrota → varastoon', 'Remove → Storage')}
                                        </button>
                                      )}
                                      {uniqueOwnedIds.length === 0 && currentId === 'stock' && (
                                        <span className="text-[10px] italic text-slate-500">
                                          {tx('Ei osia varastossa tähän paikkaan', 'No parts in storage for this slot')}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                              {(
                                [
                                  { slot: 'intake', label: tx('Imusarja', 'Intake Manifold') },
                                  { slot: 'header', label: tx('Pakosarja', 'Exhaust Header') },
                                  { slot: 'intercooler', label: tx('Välijäähdytin', 'Intercooler') },
                                  { slot: 'fuelSystem', label: tx('Polttoainejärjestelmä', 'Fuel System') },
                                  { slot: 'internals', label: tx('Alakerta & Venttiilit', 'Internals & Valvetrain') },
                                ] as const
                              ).map(({ slot, label }) => {
                                const currentId = activeCar.engineSubMods?.[slot] ?? 'stock';
                                const currentDef = ENGINE_SUB_MOD_CATALOG[slot].find(
                                  (m) => m.id === currentId
                                );
                                const ownedForSlot = ownedSubMods.filter(
                                  (p) => p.kind === 'engine' && p.slot === slot
                                );
                                const uniqueOwnedIds = Array.from(
                                  new Set(ownedForSlot.map((p) => p.modId))
                                );
                                return (
                                  <div key={slot} className="comic-panel flex flex-col justify-between gap-2 p-3">
                                    <div>
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                                          {label}
                                        </span>
                                        <span
                                          className={`rounded px-1.5 py-0.5 text-[10px] font-black ${
                                            currentId === 'stock'
                                              ? 'bg-slate-800 text-slate-400'
                                              : 'bg-emerald-400 text-slate-950'
                                          }`}
                                        >
                                          {currentId === 'stock'
                                            ? tx('VAPAA / VAKIO', 'EMPTY / STOCK')
                                            : tx('ASENNETTU', 'INSTALLED')}
                                        </span>
                                      </div>
                                      <div className="mt-1 text-xs font-black text-white">
                                        {currentDef ? trData(currentDef.name) : tx('Vakio', 'Stock')}
                                      </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {uniqueOwnedIds.map((mId) => {
                                        const meta = ENGINE_SUB_MOD_CATALOG[slot].find(
                                          (m) => m.id === mId
                                        );
                                        return (
                                          <button
                                            key={mId}
                                            type="button"
                                            onClick={() => equipModularPart('engine', slot, mId)}
                                            className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-slate-950 hover:bg-amber-300"
                                          >
                                            {tx('Asenna:', 'Install:')} {meta ? trData(meta.name) : mId}
                                          </button>
                                        );
                                      })}
                                      {currentId !== 'stock' && (
                                        <button
                                          type="button"
                                          onClick={() => equipModularPart('engine', slot, 'stock')}
                                          className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-300 hover:text-white"
                                        >
                                          {tx('Irrota → varastoon', 'Remove → Storage')}
                                        </button>
                                      )}
                                      {uniqueOwnedIds.length === 0 && currentId === 'stock' && (
                                        <span className="text-[10px] italic text-slate-500">
                                          {tx('Ei osia varastossa tähän paikkaan', 'No parts in storage for this slot')}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {selectedZone === 'diff' && (
                        <div className="comic-card flex flex-wrap items-center justify-between gap-3 p-4">
                          <div>
                            <h3 className="font-comic text-xl tracking-wide text-orange-300">
                              {tx(
                                '🔥 DIY: KEMPPIPERÄN HITSAUS OMASSA TALLISSA',
                                '🔥 DIY: WELD YOUR DIFF IN THE GARAGE'
                              )}
                            </h3>
                            <p className="text-xs text-slate-300">
                              {tx(
                                'Hitsaa vakioperä 100 % jumiin omalla Kemppiliima-hitsauskoneella (60 € lanka & kaasu). Kova pito, kuluu nopeammin.',
                                'Weld your stock open diff 100% locked with your Kemppiliima welder (60 € wire & gas). Strong launch grip, faster wear.'
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={activeCar.parts.diff === 'kemppi_weld' || money < 60}
                            onClick={() => weldKemppiDiff()}
                            className="comic-btn rounded-xl bg-orange-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-orange-300 disabled:bg-slate-800 disabled:text-slate-500"
                          >
                            {activeCar.parts.diff === 'kemppi_weld'
                              ? tx('✓ Kemppiperä hitsattu', '✓ Welded Diff Installed')
                              : tx('🔥 Hitsaa Kemppiperä (60 € DIY)', '🔥 Weld Diff (60 € DIY)')}
                          </button>
                        </div>
                      )}

                      {selectedZone === 'weight' && (
                        <div className="comic-card space-y-3 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h3 className="font-comic text-xl tracking-wide text-sky-300">
                                {tx('🪶 KEVENNYSPAIKAT (SLOTIT)', '🪶 WEIGHT REDUCTION SLOTS')}
                              </h3>
                              <p className="text-[11px] text-slate-400">
                                {tx(
                                  'Takapenkin ja äänieristeiden poisto on ilmaista DIY-työtä tallissa — kevyet koriosat ostetaan Kujalasta!',
                                  'Stripping rear seats and sound deadening is free DIY work in your garage — buy lightweight body panels at Kujala!'
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setLocation('kujala')}
                              className="rounded-xl border border-purple-400/60 bg-purple-500/20 px-3 py-1.5 text-xs font-black text-purple-200 hover:bg-purple-500/30"
                            >
                              {tx('Osta kevyitä osia Kujalasta →', 'Buy lightweight parts at Kujala →')}
                            </button>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {WEIGHT_SUB_MOD_CATALOG.map((wMod) => {
                              const on = Boolean(activeCar.weightSubMods?.[wMod.key]);
                              const isDiyStrip =
                                wMod.key === 'rearSeatsRemoved' ||
                                wMod.key === 'soundDeadeningRemoved';
                              const hasInInv = ownedSubMods.some(
                                (p) => p.kind === 'weight' && p.modId === wMod.key
                              );
                              const canToggle = on || isDiyStrip || hasInInv;
                              return (
                                <button
                                  key={wMod.key}
                                  type="button"
                                  disabled={!canToggle}
                                  onClick={() => equipModularPart('weight', wMod.key, wMod.key)}
                                  className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                                    on
                                      ? 'border-emerald-400 bg-emerald-950/50 text-white'
                                      : canToggle
                                        ? 'border-sky-400/50 bg-slate-950/80 text-slate-100 hover:border-amber-400'
                                        : 'cursor-not-allowed border-slate-800 bg-slate-950/40 text-slate-500 opacity-65'
                                  }`}
                                >
                                  <div className="flex w-full items-center justify-between text-xs font-black">
                                    <span>{trData(wMod.name)}</span>
                                    <span className="font-mono text-emerald-300">
                                      {wMod.weightDeltaKg} kg
                                    </span>
                                  </div>
                                  <div className="mt-0.5 text-[10px]">
                                    {on
                                      ? tx('✓ Asennettu (klikkaa irrottaaksesi)', '✓ Installed (click to remove)')
                                      : isDiyStrip
                                        ? tx('🔧 Ilmainen DIY tallissa — klikkaa riisuaksesi', '🔧 Free DIY in garage — click to strip')
                                        : hasInInv
                                          ? tx('🟢 Löytyy varastosta — klikkaa asentaaksesi!', '🟢 In storage — click to install!')
                                          : tx('Tyhjä paikka — osta osa Kujalasta', 'Empty slot — buy part at Kujala')}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Full Inventory Quick-Jump Strip + Workbench Repair (Tallissa ropaaminen) */}
                      {ownedParts.length > 0 && (
                        <div className="comic-panel p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
                              {tx(
                                `Tallin koko osavarasto (${ownedParts.length} osaa hyllyssä)`,
                                `Full Garage Parts Storage (${ownedParts.length} ${ownedParts.length === 1 ? 'part' : 'parts'} on shelf)`
                              )}
                            </div>
                            <span className="text-[10px] font-bold text-slate-400">
                              {tx(
                                `Työpöytä (Taso 2+): ${workbenchJobs.length}/2 osaa kunnostuksessa`,
                                `Workbench (Tier 2+): ${workbenchJobs.length}/2 parts refurbishing`
                              )}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {ownedParts.map((item) => {
                              const z = CAR_HOTSPOTS.find((h) => h.category === item.category);
                              const meta = z?.catalog.find((p) => p.id === item.partId);
                              const cond = Math.round(item.conditionPct ?? 100);
                              return (
                                <div
                                  key={item.id}
                                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-slate-950 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-100"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setSelectedZone(item.category)}
                                    className="hover:text-amber-300"
                                  >
                                    {z ? (lang === 'en' ? z.shortLabelEn : z.shortLabel) : ''}:{' '}
                                    <strong>{meta ? trData(meta.name) : item.partId}</strong>{' '}
                                    <span className={cond < 40 ? 'text-red-400' : 'text-emerald-300'}>
                                      ({cond}%)
                                    </span>
                                  </button>
                                  {cond < 95 && item.category !== 'tires' && (
                                    <button
                                      type="button"
                                      onClick={() => startWorkbenchRepair(item.id)}
                                      className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950 hover:bg-amber-300"
                                    >
                                      {tx('Kunnosta', 'Refurbish')}
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          {workbenchJobs.length > 0 && (
                            <div className="mt-2 space-y-1 border-t border-slate-800 pt-2 text-[11px] text-amber-200">
                              {workbenchJobs.map((j) => (
                                <div key={j.id}>
                                  {lang === 'en' ? (
                                    <>
                                      🔧 On workbench: <strong>{trData(j.partName)}</strong> — ready on
                                      Day {j.readyOnDay} ({Math.max(1, j.readyOnDay - day)} d)
                                    </>
                                  ) : (
                                    <>
                                      🔧 Työpöydällä: <strong>{j.partName}</strong> — valmis Päivänä{' '}
                                      {j.readyOnDay} ({Math.max(1, j.readyOnDay - day)} pv)
                                    </>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* TAB 1: SPECS, CONDITION, PAINT & SELL */}
                {tab === 'specs' && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="comic-card p-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-comic text-2xl tracking-wide text-white">
                          {activeModel.name}
                        </h2>
                        <span className="rounded-lg border-2 border-slate-950 bg-sky-400 px-2 py-0.5 font-mono text-xs font-black text-slate-950">
                          {activeModel.engineType === 'electric'
                            ? `${activeModel.drivetrain} • ⚡ ${specs.gears > 1 ? `${specs.gears}${tx('-v Sähkö', '-spd EV')}` : tx('Suoraveto (ei kytkintä)', 'Direct Drive (No Clutch)')}`
                            : `${activeModel.drivetrain} • ${specs.gears}${tx('-v', '-spd')}`}
                        </span>
                      </div>

                      <div className="my-3 flex items-center justify-center rounded-xl border-2 border-slate-950 bg-gradient-to-b from-slate-800 to-slate-950 py-3">
                        <CarSideArt
                          modelId={activeCar.modelId}
                          color={activeCar.color}
                          rustLevel={activeCar.rustLevel ?? 0}
                          windowTint={activeCar.windowTint ?? 'none'}
                          headlightType={activeCar.headlightType ?? 'halogen'}
                          liveryWrap={activeCar.liveryWrap ?? 'none'}
                          customWheelStyle={activeCar.customWheelStyle ?? 'stock'}
                          customWheelColor={activeCar.customWheelColor}
                          className="h-24 w-56"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setSpecSheetOpen(true)}
                        className="comic-btn mb-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 sm:text-sm"
                      >
                        <Share2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {tx(
                            'Avaa Autokortti — Osat, tehot & jako someen',
                            'Open Car Spec Card — Parts, Power & Share'
                          )}
                        </span>
                      </button>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        <div className="comic-panel p-2.5">
                          <div className="text-[11px] text-slate-400">{tx('Teho', 'Power')}</div>
                          <div className="font-mono text-lg font-black text-amber-400">
                            {specs.hp} {tx('hv', 'hp')}
                          </div>
                        </div>
                        <div className="comic-panel p-2.5">
                          <div className="text-[11px] text-slate-400">{tx('Vääntö', 'Torque')}</div>
                          <div className="font-mono text-lg font-black text-white">
                            {specs.torqueNm} Nm
                          </div>
                        </div>
                        <div className="comic-panel p-2.5">
                          <div className="text-[11px] text-slate-400">
                            {tx('Näyttävyys (Cruising)', 'Showiness (Cruising)')}
                          </div>
                          <div className="font-mono text-lg font-black text-fuchsia-300">
                            ★ {specs.showiness}/100
                          </div>
                        </div>
                        <div className="comic-panel p-2.5">
                          <div className="text-[11px] text-slate-400">{tx('Paino', 'Weight')}</div>
                          <div className="font-mono text-lg font-black text-white">
                            {specs.weightKg} kg
                          </div>
                        </div>
                        <div className="comic-panel p-2.5">
                          <div className="text-[11px] text-slate-400">
                            {tx('Pitoindeksi', 'Grip Index')}
                          </div>
                          <div className="font-mono text-base font-black text-emerald-400">
                            {specs.grip.toFixed(2)} G
                          </div>
                        </div>
                        <div className="comic-panel p-2.5">
                          <div className="text-[11px] text-slate-400">
                            {activeModel.engineType === 'electric'
                              ? tx('Akku (kWh)', 'Battery (kWh)')
                              : tx('Polttoaine', 'Fuel')}
                          </div>
                          <div className="font-mono text-sm font-black text-sky-300">
                            {activeModel.engineType === 'electric'
                              ? `${activeCar.fuel.toFixed(1)} / ${activeModel.fuelCapacity} kWh`
                              : `${activeCar.fuel.toFixed(1)} L (${FUEL_GRADES[activeCar.fuelGrade].id})`}
                          </div>
                        </div>
                        <div className="comic-panel p-2.5">
                          <div className="text-[11px] text-slate-400">
                            {tx('Arvio 1/4 maili', 'Est. 1/4 Mile')}
                          </div>
                          <div className="font-mono text-base font-black text-amber-300">
                            ~{specs.estimatedEt} s
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        {renderConditionBar(
                          activeModel.engineType === 'electric'
                            ? tx('Sähkömoottorin & akun kunto', 'Motor & Battery Condition')
                            : tx('Moottorin kunto', 'Engine Condition'),
                          activeCar.condition.engine
                        )}
                        {renderConditionBar(
                          activeModel.engineType === 'electric'
                            ? tx('Invertterin & voimansiirron kunto', 'Inverter & Drivetrain Condition')
                            : tx('Vaihdelaatikon kunto', 'Gearbox Condition'),
                          activeCar.condition.gearbox
                        )}
                        {renderConditionBar(tx('Renkaiden kunto', 'Tire Condition'), activeCar.condition.tires)}
                      </div>
                    </div>

                    <div className="comic-card flex flex-col justify-between gap-4 p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="flex items-center gap-2 font-comic text-xl tracking-wide text-amber-400">
                            <Wrench className="h-5 w-5" aria-hidden="true" />
                            {tx('Asennetut osat & Tilastot', 'Installed Parts & Records')}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setLocation('detailputka')}
                            className="rounded-lg border-2 border-slate-950 bg-pink-400 px-2.5 py-1 text-[11px] font-black text-slate-950 hover:bg-pink-300"
                          >
                            🎨 Detail Putka →
                          </button>
                        </div>

                        {/* Installed Parts Summary */}
                        <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                          <div className="comic-panel px-2.5 py-1.5">
                            <div className="text-slate-400">{tx('Moottori', 'Engine')}</div>
                            <div className="truncate font-bold text-white">
                              {specs.swappedEngineName
                                ? trData(specs.swappedEngineName)
                                : `${activeModel.engineType.toUpperCase()} ${tx('Vakio', 'Stock')}`}
                            </div>
                          </div>
                          <div className="comic-panel px-2.5 py-1.5">
                            <div className="text-slate-400">{tx('Ahdin / Imu', 'Induction / Boost')}</div>
                            <div className="truncate font-bold text-amber-300">
                              {trData(
                                INDUCTION_PARTS.find((p) => p.id === activeCar.parts.induction)?.name ??
                                  tx('Vakio', 'Stock')
                              )}
                            </div>
                          </div>
                          <div className="comic-panel px-2.5 py-1.5">
                            <div className="text-slate-400">{tx('Pakoputkisto', 'Exhaust')}</div>
                            <div className="truncate font-bold text-slate-200">
                              {trData(
                                EXHAUST_PARTS.find((p) => p.id === activeCar.parts.exhaust)?.name ??
                                  tx('Vakio', 'Stock')
                              )}
                            </div>
                          </div>
                          <div className="comic-panel px-2.5 py-1.5">
                            <div className="text-slate-400">{tx('Vaihdelaatikko', 'Gearbox')}</div>
                            <div className="truncate font-bold text-sky-300">
                              {trData(
                                GEARBOX_PARTS.find((p) => p.id === activeCar.parts.gearbox)?.name ??
                                  tx('Vakio', 'Stock')
                              )}
                            </div>
                          </div>
                          <div className="comic-panel px-2.5 py-1.5">
                            <div className="text-slate-400">{tx('Renkaat', 'Tires')}</div>
                            <div className="truncate font-bold text-emerald-300">
                              {trData(
                                TIRE_PARTS.find((p) => p.id === activeCar.parts.tires)?.name ??
                                  tx('Katurenkaat', 'Street Tires')
                              )}
                            </div>
                          </div>
                          <div className="comic-panel px-2.5 py-1.5">
                            <div className="text-slate-400">{tx('Kevennys & NOS', 'Weight & NOS')}</div>
                            <div className="truncate font-bold text-purple-300">
                              {trData(
                                WEIGHT_PARTS.find((p) => p.id === activeCar.parts.weight)?.name ??
                                  tx('Vakio', 'Stock')
                              )}
                              {activeCar.parts.nos !== 'none' ? ' + NOS' : ''}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Race & Highway Telemetry Record */}
                      <div className="comic-panel space-y-1.5 p-3.5 text-xs">
                        <div className="flex items-center justify-between text-slate-300">
                          <span>{tx('Paras 1/4 maili:', 'Best 1/4 Mile:')}</span>
                          <strong className="font-mono text-amber-400">
                            {activeCar.bestEt ? `${activeCar.bestEt.toFixed(3)} s` : '—'}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span>{tx('Paras loppunopeus (402 m):', 'Best Trap Speed (402 m):')}</span>
                          <strong className="font-mono text-sky-400">
                            {activeCar.bestTrapKmh ? `${activeCar.bestTrapKmh} km/h` : '—'}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span>{tx('Huippunopeus (E75 Motari):', 'Top Speed (Highway E75):')}</span>
                          <strong className="font-mono text-emerald-400">
                            {activeCar.bestTopSpeedKmh ? `${activeCar.bestTopSpeedKmh} km/h` : '—'}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-800 pt-1.5 text-slate-300">
                          <span>{tx('Voitot / Häviöt:', 'Wins / Losses:')}</span>
                          <span className="font-mono font-black">
                            <strong className="text-emerald-400">
                              {activeCar.wins ?? 0} {tx('V', 'W')}
                            </strong>{' '}
                            /{' '}
                            <strong className="text-red-400">
                              {activeCar.losses ?? 0} {tx('H', 'L')}
                            </strong>
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-400">
                          <span>{tx('Ajetut lähdöt yhteensä:', 'Total Races Run:')}</span>
                          <span className="font-mono font-bold text-white">{activeCar.racesRun}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => sellCar(activeCar.instanceId)}
                        className="comic-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-red-600/90 px-4 py-2 text-xs font-black text-white hover:bg-red-500"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        {tx('Myy auto', 'Sell Car')} ({Math.round(activeModel.price * 0.6).toLocaleString('fi-FI')} €)
                      </button>
                    </div>

                    {/* v0.6 Beta: Oils, Ceramic Protection, DIY Repairs & Preventive Maintenance */}
                    <div className="comic-card space-y-4 p-4 md:col-span-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-comic text-xl tracking-wide text-emerald-400">
                            {tx(
                              `🛢️ ÖLJYT, KERAAMINEN SUOJA & TALLIHUOLTO (TASO ${garageRank})`,
                              `🛢️ OILS, CERAMIC PROTECTION & SERVICE (TIER ${garageRank})`
                            )}
                          </h3>
                          <p className="text-xs text-slate-300">
                            {tx(
                              'Taso 1: Öljyt & Kera-X1. Taso 2 (Saksala / Salpakangas): DIY-korjaukset (-50 % hinta, +50 % aika) & täyshuolto. Taso 3 (Jokimaa): DIY-moottorinvaihdot.',
                              'Tier 1: Oils & Kera-X1. Tier 2 (Saksala / Salpakangas): DIY repairs (-50% cost, +50% time) & preventive service. Tier 3 (Jokimaa): DIY engine swaps.'
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={garageRank < 2}
                          onClick={() => doPreventiveMaintenance()}
                          className="comic-btn rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          {garageRank < 2
                            ? tx('🔒 Ennakoiva huolto (Taso 2+)', '🔒 Preventive Service (Tier 2+)')
                            : tx(
                                '🔧 Ennakoiva tallihuolto (+25 % kunto • 1 pv • Fokus 0 %)',
                                '🔧 Preventive Garage Service (+25% cond. • 1 d • Focus 0%)'
                              )}
                        </button>
                      </div>

                      {/* Oils & Ceramics Grid */}
                      {(() => {
                        const fl = activeCar.fluids ?? createDefaultFluids();
                        const targets =
                          activeModel.engineType === 'electric'
                            ? ([
                                { key: 'diff' as const, fluidKey: 'diffOil' as const, label: tx('Peräöljy', 'Diff Oil'), ceramicPrice: CERAMIC_TREATMENT.priceDiff },
                              ])
                            : ([
                                { key: 'engine' as const, fluidKey: 'engineOil' as const, label: tx('Moottoriöljy', 'Engine Oil'), ceramicPrice: CERAMIC_TREATMENT.priceEngine },
                                { key: 'gearbox' as const, fluidKey: 'gearboxOil' as const, label: tx('Vaihteistoöljy', 'Gearbox Oil'), ceramicPrice: CERAMIC_TREATMENT.priceGearbox },
                                { key: 'diff' as const, fluidKey: 'diffOil' as const, label: tx('Peräöljy', 'Diff Oil'), ceramicPrice: CERAMIC_TREATMENT.priceDiff },
                              ]);
                        const getOilPrice = (g: OilGradeId, tgt: 'engine' | 'gearbox' | 'diff') =>
                          tgt === 'engine'
                            ? OIL_GRADES[g].priceEngine
                            : tgt === 'gearbox'
                              ? OIL_GRADES[g].priceGearbox
                              : OIL_GRADES[g].priceDiff;
                        return (
                          <div className="grid gap-3 md:grid-cols-3">
                            {targets.map((t) => {
                              const st = fl[t.fluidKey];
                              const oilMeta = OIL_GRADES[st.grade];
                              return (
                                <div key={t.key} className="comic-panel space-y-2 p-3">
                                  <div className="flex items-center justify-between text-xs font-black">
                                    <span className="text-white">{t.label}</span>
                                    <span
                                      className={`font-mono ${
                                        st.condition < 35 ? 'text-red-400' : 'text-emerald-300'
                                      }`}
                                    >
                                      {st.condition} %
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-400">
                                    {tx('Nykyinen:', 'Current:')}{' '}
                                    <strong className="text-slate-200">{trData(oilMeta.name)}</strong>
                                    {st.ceramicRacesLeft > 0 && (
                                      <span className="ml-1.5 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-black text-cyan-300">
                                        ✨ Kera-X1 ({st.ceramicRacesLeft} {tx('kisaa', 'races')})
                                      </span>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-3 gap-1">
                                    {(['mineral', 'synthetic', 'ester_race'] as OilGradeId[]).map(
                                      (g) => {
                                        const price = getOilPrice(g, t.key);
                                        return (
                                          <button
                                            key={g}
                                            type="button"
                                            disabled={money < price}
                                            onClick={() => changeOil(t.key, g)}
                                            className="rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-[10px] font-bold text-slate-200 hover:border-amber-400 disabled:opacity-40"
                                          >
                                            {g === 'mineral'
                                              ? 'Min.'
                                              : g === 'synthetic'
                                                ? tx('Synt.', 'Synth.')
                                                : tx('Esteri', 'Ester')}{' '}
                                            {price}€
                                          </button>
                                        );
                                      }
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    disabled={money < t.ceramicPrice}
                                    onClick={() => applyCeramicTreatment(t.key)}
                                    className="w-full rounded-lg border border-cyan-500/40 bg-cyan-500/15 py-1 text-[10px] font-black text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-40"
                                  >
                                    ✨ {trData(CERAMIC_TREATMENT.name)} ({t.ceramicPrice} €)
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}

                      {/* DIY Major Repairs (Tier 2+) */}
                      <div className="border-t border-slate-800 pt-3">
                        <div className="mb-2 text-xs font-black uppercase text-amber-300">
                          {tx(
                            '🛠️ DIY-korjaukset omassa tallissa (-50 % hinta, +50 % korjausaika)',
                            '🛠️ DIY Repairs in Your Garage (-50% cost, +50% repair time)'
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(activeModel.engineType === 'electric'
                            ? ([
                                { key: 'evBattery', label: tx('Akku', 'Battery'), val: activeCar.condition.evBattery ?? 100 },
                                { key: 'evInverter', label: tx('Invertteri', 'Inverter'), val: activeCar.condition.evInverter ?? 100 },
                                { key: 'evMotor', label: tx('Sähkömoottori', 'Electric Motor'), val: activeCar.condition.evMotor ?? 100 },
                                { key: 'diff', label: tx('Perä', 'Diff'), val: activeCar.condition.diff ?? 100 },
                              ] as Array<{ key: RepairableComponent; label: string; val: number }>)
                            : ([
                                { key: 'engine', label: tx('Moottori', 'Engine'), val: activeCar.condition.engine },
                                { key: 'gearbox', label: tx('Vaihdelaatikko', 'Gearbox'), val: activeCar.condition.gearbox },
                                { key: 'diff', label: tx('Perä', 'Diff'), val: activeCar.condition.diff ?? 100 },
                              ] as Array<{ key: RepairableComponent; label: string; val: number }>)
                          ).map((item) => {
                            const q = getComponentRepairQuote(activeCar, item.key, true);
                            return (
                              <button
                                key={item.key}
                                type="button"
                                disabled={garageRank < 2 || item.val >= 100 || money < q.cost}
                                onClick={() => repairComponent(item.key, true)}
                                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:border-amber-400 disabled:opacity-45"
                              >
                                {item.label} ({Math.round(item.val)}%):{' '}
                                {item.val >= 100
                                  ? 'OK ✓'
                                  : `DIY ${q.cost.toLocaleString('fi-FI')} € • ${q.days} ${tx('pv', 'd')}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: TUNING SLIDERS (v0.6: Bar Pressure, 2.20 Final Drive, Per-Gear Ratios, EV & Forza Curve!) */}
                {tab === 'tuning' && (() => {
                  const isEv = specs.effectiveEngineType === 'electric';
                  const isUpgradedGb = !isEv && activeCar.parts.gearbox !== 'stock';
                  const gearRatios = getBaseGearRatios(specs.gears, activeCar.tuning.gearRatios);
                  const [minBar, maxBar] = specs.idealTirePressureRange;
                  const inIdeal =
                    specs.tirePressureBar >= minBar && specs.tirePressureBar <= maxBar;
                  return (
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="comic-card space-y-4 p-4">
                        {isEv ? (
                          <>
                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <label className="text-sm font-black text-cyan-300">
                                  ⚡ {tx('Sähköteho (EV Power %)', 'Electric Power (EV %)')}
                                </label>
                                <span className="font-mono text-sm font-black text-cyan-300">
                                  {activeCar.tuning.evPowerPct ?? 100} %
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="-5%"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      evPowerPct: Math.max(60, (activeCar.tuning.evPowerPct ?? 100) - 5),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  −
                                </button>
                                <input
                                  type="range"
                                  min={60}
                                  max={130}
                                  step={5}
                                  value={activeCar.tuning.evPowerPct ?? 100}
                                  onChange={(e) =>
                                    updateTuning(activeCar.instanceId, {
                                      evPowerPct: Number(e.target.value),
                                    })
                                  }
                                  className="telemetry-slider flex-1"
                                />
                                <button
                                  type="button"
                                  aria-label="+5%"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      evPowerPct: Math.min(130, (activeCar.tuning.evPowerPct ?? 100) + 5),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <label className="text-sm font-black text-white">
                                  {tx('Alennusvaihteen välitys', 'EV Reduction Ratio')}
                                </label>
                                <span className="font-mono text-sm font-black text-sky-400">
                                  {(activeCar.tuning.evReductionRatio ?? activeCar.tuning.finalDrive).toFixed(2)} : 1
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="-0.05"
                                  onClick={() => {
                                    const next = Number(
                                      Math.max(
                                        2.2,
                                        (activeCar.tuning.evReductionRatio ?? activeCar.tuning.finalDrive) - 0.05
                                      ).toFixed(2)
                                    );
                                    updateTuning(activeCar.instanceId, {
                                      evReductionRatio: next,
                                      finalDrive: next,
                                    });
                                  }}
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  −
                                </button>
                                <input
                                  type="range"
                                  min={2.2}
                                  max={4.8}
                                  step={0.05}
                                  value={activeCar.tuning.evReductionRatio ?? activeCar.tuning.finalDrive}
                                  onChange={(e) =>
                                    updateTuning(activeCar.instanceId, {
                                      evReductionRatio: Number(e.target.value),
                                      finalDrive: Number(e.target.value),
                                    })
                                  }
                                  className="telemetry-slider flex-1"
                                />
                                <button
                                  type="button"
                                  aria-label="+0.05"
                                  onClick={() => {
                                    const next = Number(
                                      Math.min(
                                        4.8,
                                        (activeCar.tuning.evReductionRatio ?? activeCar.tuning.finalDrive) + 0.05
                                      ).toFixed(2)
                                    );
                                    updateTuning(activeCar.instanceId, {
                                      evReductionRatio: next,
                                      finalDrive: next,
                                    });
                                  }}
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <label htmlFor="boost-slider" className="text-sm font-black text-white">
                                  {tx('Ahtopaine (Boost)', 'Boost Pressure')}
                                </label>
                                <span className="font-mono text-sm font-black text-amber-400">
                                  {specs.hasTurbo || specs.hasSupercharger
                                    ? `${activeCar.tuning.boostBar.toFixed(2)} bar`
                                    : tx('Vapari (ei ahdinta)', 'Naturally aspirated')}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={!specs.hasTurbo && !specs.hasSupercharger}
                                  aria-label="-0.05 bar"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      boostBar: Number(Math.max(0.4, activeCar.tuning.boostBar - 0.05).toFixed(2)),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700 disabled:opacity-40"
                                >
                                  −
                                </button>
                                <input
                                  id="boost-slider"
                                  type="range"
                                  min={0.4}
                                  max={2.6}
                                  step={0.05}
                                  disabled={!specs.hasTurbo && !specs.hasSupercharger}
                                  value={activeCar.tuning.boostBar}
                                  onChange={(e) =>
                                    updateTuning(activeCar.instanceId, {
                                      boostBar: parseFloat(e.target.value),
                                    })
                                  }
                                  className="telemetry-slider flex-1 disabled:opacity-40"
                                />
                                <button
                                  type="button"
                                  disabled={!specs.hasTurbo && !specs.hasSupercharger}
                                  aria-label="+0.05 bar"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      boostBar: Number(Math.min(2.6, activeCar.tuning.boostBar + 0.05).toFixed(2)),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700 disabled:opacity-40"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <label htmlFor="finaldrive-slider" className="text-sm font-black text-white">
                                  {tx('Perävälitys (Final Drive)', 'Final Drive Ratio')}
                                </label>
                                <span className="font-mono text-sm font-black text-sky-400">
                                  {activeCar.tuning.finalDrive.toFixed(2)} : 1
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="-0.05"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      finalDrive: Number(Math.max(2.2, activeCar.tuning.finalDrive - 0.05).toFixed(2)),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  −
                                </button>
                                <input
                                  id="finaldrive-slider"
                                  type="range"
                                  min={2.2}
                                  max={4.8}
                                  step={0.05}
                                  value={activeCar.tuning.finalDrive}
                                  onChange={(e) =>
                                    updateTuning(activeCar.instanceId, {
                                      finalDrive: parseFloat(e.target.value),
                                    })
                                  }
                                  className="telemetry-slider flex-1"
                                />
                                <button
                                  type="button"
                                  aria-label="+0.05"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      finalDrive: Number(Math.min(4.8, activeCar.tuning.finalDrive + 0.05).toFixed(2)),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  +
                                </button>
                              </div>
                              <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                                <span>{tx('2.20 (Pitkä / Huippunopeus)', '2.20 (Tall / Top speed)')}</span>
                                <span>{tx('4.80 (Lyhyt / Kiihtyvyys)', '4.80 (Short / Launch)')}</span>
                              </div>
                            </div>

                            {isUpgradedGb && (
                              <div className="space-y-1.5 rounded-xl border border-sky-500/30 bg-slate-950/60 p-2.5">
                                <div className="text-[10px] font-black uppercase text-sky-300">
                                  {tx('Vaihteiden yksilölliset välitykset', 'Individual Gear Ratios')}
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  {gearRatios.map((r, idx) => (
                                    <div key={idx}>
                                      <div className="flex justify-between text-[10px] font-bold">
                                        <span>{idx + 1}. {tx('vaihde', 'gear')}</span>
                                        <span className="font-mono text-sky-300">{r.toFixed(2)}</span>
                                      </div>
                                      <input
                                        type="range"
                                        min={0.65}
                                        max={4.2}
                                        step={0.05}
                                        value={r}
                                        onChange={(e) => {
                                          const next = [...gearRatios];
                                          next[idx] = Number(e.target.value);
                                          updateTuning(activeCar.instanceId, { gearRatios: next });
                                        }}
                                        className="w-full accent-sky-400"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <label htmlFor="launchrpm-slider" className="text-sm font-black text-white">
                                  {tx('Lähtökierrokset (Launch Control)', 'Launch Control RPM')}
                                </label>
                                <span className="font-mono text-sm font-black text-purple-400">
                                  {activeCar.tuning.launchRpm} RPM
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="-100 RPM"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      launchRpm: Math.max(
                                        Math.max(1500, specs.idleRpm + 400),
                                        activeCar.tuning.launchRpm - 100
                                      ),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  −
                                </button>
                                <input
                                  id="launchrpm-slider"
                                  type="range"
                                  min={Math.max(1500, specs.idleRpm + 400)}
                                  max={Math.min(7600, Math.round(specs.redlineRpm * 0.9))}
                                  step={100}
                                  value={activeCar.tuning.launchRpm}
                                  onChange={(e) =>
                                    updateTuning(activeCar.instanceId, {
                                      launchRpm: parseInt(e.target.value, 10),
                                    })
                                  }
                                  className="telemetry-slider flex-1"
                                />
                                <button
                                  type="button"
                                  aria-label="+100 RPM"
                                  onClick={() =>
                                    updateTuning(activeCar.instanceId, {
                                      launchRpm: Math.min(
                                        Math.min(7600, Math.round(specs.redlineRpm * 0.9)),
                                        activeCar.tuning.launchRpm + 100
                                      ),
                                    })
                                  }
                                  className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </>
                        )}

                        <div>
                          <div className="mb-1 flex items-center justify-between">
                            <label htmlFor="tirebar-slider" className="text-sm font-black text-white">
                              {tx('Rengaspaine (bar)', 'Tire Pressure (bar)')}
                            </label>
                            <span
                              className={`font-mono text-sm font-black ${
                                inIdeal ? 'text-emerald-400' : 'text-amber-300'
                              }`}
                            >
                              {specs.tirePressureBar.toFixed(2)} bar
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="-0.05 bar"
                              onClick={() => {
                                const bar = Number(Math.max(0.6, specs.tirePressureBar - 0.05).toFixed(2));
                                updateTuning(activeCar.instanceId, {
                                  tirePressureBar: bar,
                                  tirePressurePsi: Math.round(bar * 14.5038),
                                });
                              }}
                              className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                            >
                              −
                            </button>
                            <input
                              id="tirebar-slider"
                              type="range"
                              min={0.6}
                              max={3.0}
                              step={0.05}
                              value={specs.tirePressureBar}
                              onChange={(e) => {
                                const bar = Number(e.target.value);
                                updateTuning(activeCar.instanceId, {
                                  tirePressureBar: bar,
                                  tirePressurePsi: Math.round(bar * 14.5038),
                                });
                              }}
                              className="telemetry-slider flex-1"
                            />
                            <button
                              type="button"
                              aria-label="+0.05 bar"
                              onClick={() => {
                                const bar = Number(Math.min(3.0, specs.tirePressureBar + 0.05).toFixed(2));
                                updateTuning(activeCar.instanceId, {
                                  tirePressureBar: bar,
                                  tirePressurePsi: Math.round(bar * 14.5038),
                                });
                              }}
                              className="comic-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg font-black text-white hover:bg-slate-700"
                            >
                              +
                            </button>
                          </div>
                          <div className="mt-1 flex justify-between text-[10px] font-bold text-slate-400">
                            <span>
                              {tx('Ihannealue:', 'Ideal window:')} {minBar.toFixed(1)}–{maxBar.toFixed(1)} bar
                            </span>
                            <span className={inIdeal ? 'text-emerald-400' : 'text-amber-300'}>
                              {inIdeal ? tx('✓ Optimaalinen', '✓ Optimal') : tx('⚠ Epäoptimaalinen', '⚠ Suboptimal')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="comic-card flex flex-col justify-between gap-3 p-4">
                        <div className="space-y-3">
                          <h3 className="font-comic text-xl tracking-wide text-amber-400">
                            {tx('Vaihtokäyrä & Kestävyysriskit', 'Shift Curve & Reliability Risks')}
                          </h3>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="comic-panel p-2.5">
                              <div className="text-[11px] text-slate-400">
                                {tx('Laskettu teho', 'Estimated Power')}
                              </div>
                              <div className="font-mono text-lg font-black text-amber-400">
                                {specs.hp} {tx('hv', 'hp')}
                              </div>
                            </div>
                            <div className="comic-panel p-2.5">
                              <div className="text-[11px] text-slate-400">
                                {tx('Arvioitu 1/4 maili', 'Est. 1/4 Mile')}
                              </div>
                              <div className="font-mono text-lg font-black text-emerald-400">
                                {specs.estimatedEt} s
                              </div>
                            </div>
                          </div>

                          <GearShiftCurveChart car={activeCar} />

                          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                            {isEv ? (
                              <>
                                <RiskBar label={tx('Korkeajänniteakku', 'HV Battery')} risk={specs.evBatteryRisk ?? 6} cond={activeCar.condition.evBattery ?? 100} />
                                <RiskBar label={tx('Invertteri', 'Inverter')} risk={specs.evInverterRisk ?? 6} cond={activeCar.condition.evInverter ?? 100} />
                                <RiskBar label={tx('Sähkömoottori', 'Electric Motor')} risk={specs.evMotorRisk ?? 6} cond={activeCar.condition.evMotor ?? 100} />
                              </>
                            ) : (
                              <>
                                <RiskBar label={tx('Moottori', 'Engine')} risk={specs.engineStressRisk} cond={activeCar.condition.engine} />
                                <RiskBar label={tx('Vaihdelaatikko', 'Gearbox')} risk={specs.gearboxStressRisk} cond={activeCar.condition.gearbox} />
                              </>
                            )}
                            <RiskBar label={tx('Perä (tasauspyörästö)', 'Rear End (Differential)')} risk={specs.diffStressRisk} cond={activeCar.condition.diff ?? 100} />
                            <RiskBar label={tx('Renkaat', 'Tires')} risk={specs.tireStressRisk} cond={activeCar.condition.tires} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* TAB 3: DYNO */}
                {tab === 'dyno' && (
                  <div className="comic-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-comic text-xl tracking-wide text-emerald-400">
                          {tx('Dyno-penkki — Tehokäyrä', 'Dyno — Power & Torque Curve')}
                        </h2>
                        <p className="text-xs text-slate-300">
                          {tx('Huippuvääntö:', 'Peak Torque:')}{' '}
                          <strong className="text-sky-400">
                            {specs.torqueNm} Nm @ {specs.peakTorqueRpm} RPM
                          </strong>{' '}
                          • {tx('Huipputeho:', 'Peak Power:')}{' '}
                          <strong className="text-amber-400">
                            {specs.hp} {tx('hv', 'hp')}
                          </strong>{' '}
                          @ {specs.peakHpRpm} RPM • {tx('Suositeltu vaihtokohta:', 'Recommended Shift:')}{' '}
                          <strong className="text-emerald-400">{specs.optimalShiftRpm} RPM</strong>
                        </p>
                        <div className="mt-1.5 inline-flex items-center rounded-md border border-amber-400/40 bg-amber-950/50 px-2.5 py-0.5 text-[11px] font-black text-amber-200">
                          {specs.powerbandLabel}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-bold">
                        <span className="flex items-center gap-1.5 text-amber-400">
                          <span className="h-3 w-3 rounded-full bg-amber-400" /> {tx('Teho (hv)', 'Power (hp)')}
                        </span>
                        <span className="flex items-center gap-1.5 text-sky-400">
                          <span className="h-3 w-3 rounded-full bg-sky-400" /> {tx('Vääntö (Nm)', 'Torque (Nm)')}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 overflow-hidden rounded-xl border-2 border-slate-950 bg-slate-950 p-3">
                      {(() => {
                        const maxVal = Math.max(
                          ...dynoPoints.map((p) => Math.max(p.hp, p.torqueNm)),
                          100
                        );
                        const minRpm = dynoPoints[0]?.rpm ?? 1000;
                        const maxRpm = dynoPoints[dynoPoints.length - 1]?.rpm ?? 7000;
                        const w = 600;
                        const h = 240;
                        const padL = 44;
                        const padR = 18;
                        const padT = 18;
                        const padB = 30;
                        const plotW = w - padL - padR;
                        const plotH = h - padT - padB;

                        const toX = (rpm: number) =>
                          padL + ((rpm - minRpm) / Math.max(1, maxRpm - minRpm)) * plotW;
                        const toY = (val: number) => padT + plotH - (val / (maxVal * 1.12)) * plotH;

                        const hpPath = dynoPoints
                          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.rpm).toFixed(1)} ${toY(p.hp).toFixed(1)}`)
                          .join(' ');
                        const tqPath = dynoPoints
                          .map(
                            (p, i) =>
                              `${i === 0 ? 'M' : 'L'} ${toX(p.rpm).toFixed(1)} ${toY(p.torqueNm).toFixed(1)}`
                          )
                          .join(' ');
                        const shiftX = toX(specs.optimalShiftRpm);

                        return (
                          <svg
                            viewBox={`0 0 ${w} ${h}`}
                            className="h-auto w-full"
                            role="img"
                            aria-label={tx('Dynopenkin teho- ja vääntökäyrä', 'Dyno power and torque curve')}
                          >
                            {[0.25, 0.5, 0.75, 1].map((frac) => {
                              const val = Math.round(maxVal * 1.12 * frac);
                              const y = toY(val);
                              return (
                                <g key={frac}>
                                  <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#1e293b" strokeWidth="1" />
                                  <text x={padL - 6} y={y + 4} textAnchor="end" fill="#64748b" fontSize="10">
                                    {val}
                                  </text>
                                </g>
                              );
                            })}
                            <line
                              x1={shiftX}
                              y1={padT}
                              x2={shiftX}
                              y2={h - padB}
                              stroke="#10b981"
                              strokeWidth="2"
                              strokeDasharray="4 4"
                            />
                            <text x={shiftX - 4} y={padT + 12} textAnchor="end" fill="#10b981" fontSize="10" fontWeight="800">
                              {tx('VAIHTO', 'SHIFT')} {specs.optimalShiftRpm}
                            </text>
                            <path d={tqPath} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                            <path d={hpPath} fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
                            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                              const rpm = Math.round(minRpm + f * (maxRpm - minRpm));
                              return (
                                <text key={f} x={toX(rpm)} y={h - 8} textAnchor="middle" fill="#94a3b8" fontSize="10">
                                  {(rpm / 1000).toFixed(1)}k
                                </text>
                              );
                            })}
                          </svg>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        ))}

      {specSheetOpen && activeCar && (
        <CarSpecSheetModal car={activeCar} onClose={() => setSpecSheetOpen(false)} />
      )}
    </LocationShell>
  );
}
