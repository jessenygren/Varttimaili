import { useEffect, useState } from 'react';
import { CheckCircle2, Cog, Flame, Hammer, Wrench } from 'lucide-react';
import { getCarModel } from '../../data/cars';
import { ENGINE_SWAPS, getEngineSwapCompatibility } from '../../data/engines';
import {
  DIFF_PARTS,
  ENGINE_SUB_MOD_CATALOG,
  EV_MOD_CATALOG,
  WEIGHT_SUB_MOD_CATALOG,
} from '../../data/modularParts';
import {
  EXHAUST_PARTS,
  GEARBOX_PARTS,
  getPartCompatibility,
  INDUCTION_PARTS,
  MACHINING_OPTIONS,
  NOS_PARTS,
  PartOption,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../../data/parts';
import { computeCarSpecs } from '../../engine/carSpecs';
import {
  RepairableComponent,
  getComponentRepairQuote,
  useGameStore,
} from '../../store/useGameStore';
import { CarParts } from '../../types';
import { DATA_TRANSLATIONS_EN } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';
import { LocationShell } from './LocationShell';

export function KujalaShopScreen() {
  const { tx, lang } = useI18n();
  const trData = (s: string) => (lang === 'en' ? (DATA_TRANSLATIONS_EN[s] ?? s) : s);
  const money = useGameStore((s) => s.money);
  const day = useGameStore((s) => s.day);
  const cars = useGameStore((s) => s.cars);
  const ownedParts = useGameStore((s) => s.ownedParts);
  const ownedSubMods = useGameStore((s) => s.ownedSubMods);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const magazineCoupon = useGameStore((s) => s.magazineCoupon);
  const buyPart = useGameStore((s) => s.buyPart);
  const buyModularPart = useGameStore((s) => s.buyModularPart);
  const buyEngineSwap = useGameStore((s) => s.buyEngineSwap);
  const buyMachining = useGameStore((s) => s.buyMachining);
  const repairComponent = useGameStore((s) => s.repairComponent);
  const setLocation = useGameStore((s) => s.setLocation);
  const setGarageTab = useGameStore((s) => s.setGarageTab);
  const kujalaTab = useGameStore((s) => s.kujalaTab);

  const [tab, setTab] = useState<'parts' | 'engines' | 'machining' | 'repair'>(
    kujalaTab === 'repair'
      ? 'repair'
      : kujalaTab === 'machining'
        ? 'machining'
        : kujalaTab === 'swap'
          ? 'engines'
          : 'parts'
  );
  const [partFilter, setPartFilter] = useState<
    'all' | 'engine' | 'drivetrain' | 'tires' | 'weight'
  >('all');
  const [hideIncompatible, setHideIncompatible] = useState<boolean>(true);

  useEffect(() => {
    if (kujalaTab === 'repair') setTab('repair');
    else if (kujalaTab === 'machining') setTab('machining');
    else if (kujalaTab === 'swap') setTab('engines');
  }, [kujalaTab]);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const activeSpecs = activeCar ? computeCarSpecs(activeCar) : null;

  const renderPartCategory = <K extends keyof CarParts>(
    title: string,
    category: K,
    options: PartOption<NonNullable<CarParts[K]>>[]
  ) => {
    if (!activeCar || !activeModel) return null;
    const equippedId = activeCar.parts[category];
    const visibleOptions = options.filter((opt) => {
      if (opt.price <= 0 || opt.aladdinOnly) return false;
      if (hideIncompatible) {
        const compat = getPartCompatibility(activeModel, activeCar, category, String(opt.id));
        if (!compat.ok) return false;
      }
      return true;
    });
    if (visibleOptions.length === 0) return null;

    return (
      <section key={category} className="comic-card p-4">
        <h3 className="font-comic text-xl tracking-wide text-purple-300">{title}</h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleOptions.map((opt) => {
              const isEquipped = equippedId === opt.id;
              const inStockCount = ownedParts.filter(
                (p) => p.category === category && p.partId === String(opt.id)
              ).length;
              const compat = getPartCompatibility(activeModel, activeCar, category, String(opt.id));
              const canAfford = money >= opt.price;
              return (
                <div
                  key={opt.id}
                  className={`comic-panel flex flex-col justify-between p-3 ${
                    !compat.ok
                      ? 'opacity-55'
                      : inStockCount > 0
                        ? 'ring-2 ring-amber-400'
                        : isEquipped
                          ? 'ring-2 ring-emerald-400'
                          : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-black text-white">{trData(opt.name)}</div>
                      {inStockCount > 0 ? (
                        <span className="shrink-0 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                          {tx('Varastossa', 'In Stock')} ×{inStockCount}
                        </span>
                      ) : isEquipped ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{trData(opt.desc)}</p>
                    {!compat.ok && (
                      <p className="mt-1.5 rounded bg-red-950/70 px-2 py-1 text-[10px] font-bold text-red-300">
                        ❌ {compat.reason}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-black text-amber-400">
                      {opt.price.toLocaleString('fi-FI')} €
                    </span>
                    <button
                      type="button"
                      disabled={!canAfford || !compat.ok}
                      onClick={() => buyPart(category, opt.id)}
                      className="comic-btn min-h-[40px] rounded-xl bg-purple-500 px-3 py-1.5 text-xs font-black text-white hover:bg-purple-400 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {!compat.ok ? tx('Ei sovi', 'Incompatible') : tx('Osta varastoon', 'Buy to Storage')}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    );
  };

  return (
    <LocationShell
      title={tx('Kujala Tuning Shop & Koneistamo', 'Kujala Tuning & Machine Shop')}
      subtitle={tx(
        'Viritysosat, tarkkuuskoneistukset ja korjaamo — Kujala, Lahti',
        'Perfformanssi parts, precision machining & workshop — Kujala, Lahti'
      )}
      accentColor="#a855f7"
      sceneImage="/scenes/kujala.jpg"
    >
      {!activeCar || !activeModel ? (
        <div className="comic-card p-6 text-center">
          <h2 className="font-comic text-2xl text-white">
            {tx('Ei autoa työn alla!', 'No Active Car!')}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {tx(
              'Osta ensin auto Launeen Autokaupasta, niin Kujalan pajalla alkaa tapahtua.',
              'Buy a car from Laune Dealership first, then bring it to Kujala for upgrades.'
            )}
          </p>
          <button
            type="button"
            onClick={() => setLocation('laune')}
            className="comic-btn mt-4 min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950"
          >
            {tx('Launeen Autokauppaan →', 'Go to Laune Dealership →')}
          </button>
        </div>
      ) : (
        <>
          <div className="comic-panel flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
            <span className="text-slate-300">
              {tx('Työn alla:', 'Working on:')}{' '}
              <strong className="text-amber-300">{activeModel.name}</strong> •{' '}
              <span className="font-bold text-sky-300">
                {tx(
                  '⏱ Jokainen asennus / työ vie +1 jakson',
                  '⏱ Each installation / job takes +1 period'
                )}
              </span>
            </span>
            <span className="font-mono font-bold text-slate-300">
              {tx('Kone', 'Engine')} {Math.round(activeCar.condition.engine)}% •{' '}
              {tx('Laatikko', 'Gearbox')} {Math.round(activeCar.condition.gearbox)}% •{' '}
              {tx('Renkaat', 'Tires')} {Math.round(activeCar.condition.tires)}%
            </span>
          </div>

          {magazineCoupon === 'kujala_25' && (
            <div className="comic-card bg-emerald-950/60 px-4 py-2.5 text-xs font-black text-emerald-300">
              {tx(
                '🎟️ AUTOLLEHDEN KUPONKI AKTIIVINEN: Saat -25 % alennuksen seuraavasta viritysosasta tai koneistuksesta!',
                '🎟️ MAGAZINE COUPON ACTIVE: Get 25% off your next tuning part or machining job!'
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => setTab('parts')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'parts'
                  ? 'bg-purple-500 text-white'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Cog className="h-4 w-4" aria-hidden="true" />
              {tx('Viritysosat', 'Tuning Parts')}
            </button>
            <button
              type="button"
              onClick={() => setTab('engines')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'engines'
                  ? 'bg-orange-500 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              {tx('Moottorit (Swap)', 'Engine Swaps')}
            </button>
            <button
              type="button"
              onClick={() => setTab('machining')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'machining'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Hammer className="h-4 w-4" aria-hidden="true" />
              {tx('Koneistamo', 'Machine Shop')}
            </button>
            <button
              type="button"
              onClick={() => setTab('repair')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'repair'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Wrench className="h-4 w-4" aria-hidden="true" />
              {tx('Korjaamo', 'Repair Shop')}
            </button>
          </div>

          {tab === 'engines' && (
            <section className="comic-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-comic text-2xl tracking-wide text-orange-400">
                  {tx('MOOTTORINVAIHDOT (ENGINE SWAPS)', 'ENGINE SWAPS')}
                </h3>
                {activeSpecs?.swappedEngineName && (
                  <span className="rounded-md border border-slate-950 bg-emerald-400 px-2 py-0.5 text-xs font-black text-slate-950">
                    {tx('Nokalla:', 'Installed:')} {trData(activeSpecs.swappedEngineName)}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-300">
                {tx(
                  'Vaihda autoosi kokonaan uusi moottori — vaikka Superturbo-Diesel (OM606 / Kumminssi / TDI) mustalla voimasavulla tai 3.0L I6 / 6.2L V8 V8! Konehuoneen koko ja vetotapa määräävät mitkä moottorit mahtuvat.',
                  'Drop a completely new engine into your chassis — from a black-smoke Superturbo Diesel (OM606 / Kumminssi / TDI) to a 3.0L I6 or 6.2L V8 V8! Engine bay size and drivetrain determine fitment.'
                )}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {ENGINE_SWAPS.map((eng) => {
                  const isInstalled = activeCar.swappedEngineId === eng.id;
                  const compat = getEngineSwapCompatibility(activeModel, eng);
                  const canAfford = money >= eng.price;
                  return (
                    <div
                      key={eng.id}
                      className={`comic-panel flex flex-col justify-between p-3.5 ${
                        !compat.ok
                          ? 'opacity-55'
                          : isInstalled
                            ? 'ring-2 ring-emerald-400'
                            : ''
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-sm font-black text-white">{trData(eng.name)}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-black uppercase ${
                              eng.isDiesel
                                ? 'bg-slate-950 text-amber-300 border border-amber-500/40'
                                : 'bg-sky-500/20 text-sky-300'
                            }`}
                          >
                            {eng.isDiesel
                              ? tx('🛢️ DIESEL • VOIMASAVU', '🛢️ DIESEL • BLACK SMOKE')
                              : `⛽ ${eng.engineType.toUpperCase()}`}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-300">{trData(eng.desc)}</p>
                        <div className="mt-2 flex flex-wrap gap-2 font-mono text-[11px] font-bold">
                          <span className="text-amber-400">
                            {eng.baseHp} {tx('hv', 'hp')}
                          </span>
                          <span className="text-white">{eng.baseTorqueNm} Nm</span>
                          <span className="text-sky-300">{eng.redlineRpm} rpm</span>
                          <span className="text-slate-400">
                            {eng.weightDeltaKg >= 0 ? `+${eng.weightDeltaKg}` : eng.weightDeltaKg} kg
                          </span>
                        </div>
                        {!compat.ok && (
                          <p className="mt-2 rounded bg-red-950/70 px-2 py-1 text-[10px] font-bold text-red-300">
                            ❌ {compat.reason}
                          </p>
                        )}
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800 pt-2.5">
                        <span className="font-mono text-sm font-black text-emerald-400">
                          {eng.price.toLocaleString('fi-FI')} €
                        </span>
                        <button
                          type="button"
                          disabled={isInstalled || !canAfford || !compat.ok}
                          onClick={() => buyEngineSwap(eng.id)}
                          className="comic-btn min-h-[40px] rounded-xl bg-orange-500 px-3.5 py-1.5 text-xs font-black text-slate-950 hover:bg-orange-400 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          {isInstalled
                            ? tx('Asennettu ✓', 'Installed ✓')
                            : !compat.ok
                              ? tx('Ei mahdu', 'Won’t Fit')
                              : tx('Asenna moottori!', 'Install Engine!')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {tab === 'parts' && (
            <div className="space-y-4">
              {ownedParts.length > 0 && (
                <div className="comic-panel flex flex-wrap items-center justify-between gap-2 bg-emerald-950/60 px-4 py-2.5 text-xs">
                  <span className="font-bold text-emerald-200">
                    {tx(
                      `Ostetut osat menevät tallin osavarastoon (${ownedParts.length} osaa odottaa asennusta)!`,
                      `Purchased parts are stored in your garage inventory (${ownedParts.length} ${ownedParts.length === 1 ? 'part' : 'parts'} ready to install)!`
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGarageTab('parts');
                      setLocation('sopenkorpi');
                    }}
                    className="comic-btn min-h-[36px] rounded-xl bg-amber-400 px-3 py-1 font-black text-slate-950 hover:bg-amber-300"
                  >
                    {tx('Asenna tallissa →', 'Install in Garage →')}
                  </button>
                </div>
              )}
              {/* v0.7 Beta: Clean Category Filter Pills + Hide Incompatible Toggle */}
              <div className="comic-panel flex flex-wrap items-center justify-between gap-2 p-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', tx('Kaikki', 'All')],
                      [
                        'engine',
                        activeModel.engineType === 'electric'
                          ? tx('⚡ Sähkö / EV', '⚡ Electric / EV')
                          : tx('Moottori & Ahdin', 'Engine & Boost'),
                      ],
                      ['drivetrain', tx('Vaihteisto & Perä', 'Gearbox & Diff')],
                      ['tires', tx('Renkaat', 'Tires')],
                      ['weight', tx('Kevennys', 'Weight')],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPartFilter(id)}
                      className={`comic-btn min-h-[44px] rounded-xl px-3 py-1.5 text-xs font-black transition ${
                        partFilter === id
                          ? 'bg-purple-500 text-white'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHideIncompatible((v) => !v)}
                  className={`comic-btn min-h-[44px] rounded-xl px-3 py-1.5 text-xs font-black ${
                    hideIncompatible
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {hideIncompatible
                    ? tx('✓ Vain sopivat osat', '✓ Compatible only')
                    : tx('Näytä kaikki osat', 'Showing all parts')}
                </button>
              </div>

              {(partFilter === 'all' || partFilter === 'engine') &&
                renderPartCategory(tx('Moottori / Ahdin', 'Engine / Boost'), 'induction', INDUCTION_PARTS)}
              {(partFilter === 'all' || partFilter === 'engine') &&
                renderPartCategory(
                  tx('Pakoputkisto (Vaikuttaa myös ääneen!)', 'Exhaust (Changes sound too!)'),
                  'exhaust',
                  EXHAUST_PARTS
                )}
              {(partFilter === 'all' || partFilter === 'drivetrain') &&
                renderPartCategory(tx('Vaihdelaatikko & Kytkin', 'Gearbox & Clutch'), 'gearbox', GEARBOX_PARTS)}
              {(partFilter === 'all' || partFilter === 'drivetrain') &&
                renderPartCategory(
                  tx('Perä & Tasauspyörästö (Diff)', 'Rear End & Diff'),
                  'diff',
                  DIFF_PARTS as unknown as PartOption<NonNullable<CarParts['diff']>>[]
                )}
              {(partFilter === 'all' || partFilter === 'tires') &&
                renderPartCategory(tx('Renkaat', 'Tires'), 'tires', TIRE_PARTS)}
              {(partFilter === 'all' || partFilter === 'weight') &&
                renderPartCategory(tx('Kevennys', 'Weight Reduction'), 'weight', WEIGHT_PARTS)}
              {(partFilter === 'all' || partFilter === 'engine') &&
                renderPartCategory(tx('Ilokaasu (NOS)', 'Nitrous (NOS)'), 'nos', NOS_PARTS)}

              {/* Modulaariset lisäviritysosat (ostetaan varastoon, asennetaan tallin slotteihin!) */}
              {(partFilter === 'all' || partFilter === 'engine') &&
                (activeModel.engineType === 'electric' ? (
                <section className="comic-card p-4">
                  <h3 className="font-comic text-xl tracking-wide text-cyan-300">
                    {tx(
                      '⚡ Sähköauton (EV) modulaariset osat (Invertteri, BMS, Moottori, Akku)',
                      '⚡ Electric (EV) Modular Upgrades (Inverter, BMS, Motor, Battery)'
                    )}
                  </h3>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {(Object.keys(EV_MOD_CATALOG) as Array<keyof typeof EV_MOD_CATALOG>).flatMap(
                      (slot) =>
                        EV_MOD_CATALOG[slot]
                          .filter((m) => m.price > 0)
                          .map((mod) => {
                            const inStock = ownedSubMods.filter(
                              (p) => p.kind === 'ev' && p.slot === slot && p.modId === mod.id
                            ).length;
                            const equipped = activeCar.evMods?.[slot] === mod.id;
                            return (
                              <div
                                key={`${slot}_${mod.id}`}
                                className={`comic-panel flex flex-col justify-between p-3 ${
                                  inStock > 0
                                    ? 'ring-2 ring-amber-400'
                                    : equipped
                                      ? 'ring-2 ring-cyan-400'
                                      : ''
                                }`}
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="text-sm font-black text-white">{trData(mod.name)}</div>
                                    {inStock > 0 && (
                                      <span className="shrink-0 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                                        {tx('Varastossa', 'In Stock')} ×{inStock}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-1 text-xs text-slate-300">{trData(mod.desc)}</p>
                                </div>
                                <div className="mt-3 flex items-center justify-between gap-2">
                                  <span className="font-mono text-sm font-black text-cyan-300">
                                    {mod.price.toLocaleString('fi-FI')} €
                                  </span>
                                  <button
                                    type="button"
                                    disabled={money < mod.price}
                                    onClick={() => buyModularPart('ev', slot, mod.id)}
                                    className="comic-btn min-h-[38px] rounded-xl bg-cyan-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500"
                                  >
                                    {tx('Osta varastoon', 'Buy to Storage')}
                                  </button>
                                </div>
                              </div>
                            );
                          })
                    )}
                  </div>
                </section>
              ) : (
                <section className="comic-card p-4">
                  <h3 className="font-comic text-xl tracking-wide text-amber-300">
                    {tx(
                      '🔧 Moottorin lisäviritysosat (Imusarja, Pakosarja, Cooleri, Polttoaine, Alakerta)',
                      '🔧 Engine Sub-Upgrades (Intake, Header, Intercooler, Fuel System, Internals)'
                    )}
                  </h3>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {(
                      Object.keys(ENGINE_SUB_MOD_CATALOG) as Array<
                        keyof typeof ENGINE_SUB_MOD_CATALOG
                      >
                    ).flatMap((slot) =>
                      ENGINE_SUB_MOD_CATALOG[slot]
                        .filter((m) => m.price > 0)
                        .map((mod) => {
                          const inStock = ownedSubMods.filter(
                            (p) => p.kind === 'engine' && p.slot === slot && p.modId === mod.id
                          ).length;
                          const equipped = activeCar.engineSubMods?.[slot] === mod.id;
                          return (
                            <div
                              key={`${slot}_${mod.id}`}
                              className={`comic-panel flex flex-col justify-between p-3 ${
                                inStock > 0
                                  ? 'ring-2 ring-amber-400'
                                  : equipped
                                    ? 'ring-2 ring-emerald-400'
                                    : ''
                              }`}
                            >
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="text-sm font-black text-white">{trData(mod.name)}</div>
                                  {inStock > 0 && (
                                    <span className="shrink-0 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                                      {tx('Varastossa', 'In Stock')} ×{inStock}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-xs text-slate-300">{trData(mod.desc)}</p>
                              </div>
                              <div className="mt-3 flex items-center justify-between gap-2">
                                <span className="font-mono text-sm font-black text-amber-400">
                                  {mod.price.toLocaleString('fi-FI')} €
                                </span>
                                <button
                                  type="button"
                                  disabled={money < mod.price}
                                  onClick={() => buyModularPart('engine', slot, mod.id)}
                                  className="comic-btn min-h-[38px] rounded-xl bg-purple-500 px-3 py-1.5 text-xs font-black text-white hover:bg-purple-400 disabled:bg-slate-800 disabled:text-slate-500"
                                >
                                  {tx('Osta varastoon', 'Buy to Storage')}
                                </button>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </section>
              ))}

              {/* Ostettavat kevennysosat (Kuppipenkki, Konepelti, Lexan-lasit, Putkikeula) */}
              {(partFilter === 'all' || partFilter === 'weight') && (
              <section className="comic-card p-4">
                <h3 className="font-comic text-xl tracking-wide text-sky-300">
                  {tx('🪶 Kevyet koriosat & sisustan kilpaosat', '🪶 Lightweight Body & Race Interior Parts')}
                </h3>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {WEIGHT_SUB_MOD_CATALOG.filter(
                    (w) => w.key !== 'rearSeatsRemoved' && w.key !== 'soundDeadeningRemoved'
                  ).map((wMod) => {
                    const inStock = ownedSubMods.filter(
                      (p) => p.kind === 'weight' && p.modId === wMod.key
                    ).length;
                    const equipped = Boolean(activeCar.weightSubMods?.[wMod.key]);
                    return (
                      <div
                        key={wMod.key}
                        className={`comic-panel flex flex-col justify-between p-3 ${
                          inStock > 0
                            ? 'ring-2 ring-amber-400'
                            : equipped
                              ? 'ring-2 ring-emerald-400'
                              : ''
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-sm font-black text-white">{trData(wMod.name)}</div>
                            <span className="shrink-0 font-mono text-[11px] font-black text-emerald-300">
                              {wMod.weightDeltaKg} kg
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-300">{trData(wMod.desc)}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-black text-amber-400">
                            {wMod.price.toLocaleString('fi-FI')} €
                          </span>
                          <button
                            type="button"
                            disabled={money < wMod.price}
                            onClick={() => buyModularPart('weight', wMod.key, wMod.key)}
                            className="comic-btn min-h-[38px] rounded-xl bg-sky-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500"
                          >
                            {tx('Osta varastoon', 'Buy to Storage')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              )}
            </div>
          )}

          {tab === 'machining' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {MACHINING_OPTIONS.map((opt) => {
                const done = activeCar.machining.includes(opt.id);
                const canAfford = money >= opt.price;
                return (
                  <div
                    key={opt.id}
                    className={`comic-card flex flex-col justify-between p-4 ${
                      done ? 'ring-2 ring-emerald-400' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-black text-white">{trData(opt.name)}</h3>
                        {done && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">{trData(opt.desc)}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-mono text-base font-black text-amber-400">
                        {opt.price.toLocaleString('fi-FI')} €
                      </span>
                      <button
                        type="button"
                        disabled={done || !canAfford}
                        onClick={() => buyMachining(opt.id)}
                        className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {done ? tx('Tehty', 'Done') : tx('Tilaa koneistus', 'Order Machining')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'repair' && (
            <div className="space-y-3">
              {activeCar.repairReadyDay && day < activeCar.repairReadyDay && (
                <div className="comic-card flex items-center justify-between gap-3 bg-amber-950/70 p-4 text-xs font-bold text-amber-100">
                  <span>
                    {lang === 'en' ? (
                      <>
                        🔧 <strong>{activeModel.name}</strong> is currently in Kujala’s repair bay!
                        Ready in{' '}
                        <strong className="text-amber-300">
                          {activeCar.repairReadyDay - day}{' '}
                          {activeCar.repairReadyDay - day === 1 ? 'day' : 'days'} (Day{' '}
                          {activeCar.repairReadyDay})
                        </strong>
                        .
                      </>
                    ) : (
                      <>
                        🔧 <strong>{activeModel.name}</strong> on parhaillaan Kujalan korjaamolla!
                        Valmis{' '}
                        <strong className="text-amber-300">
                          {activeCar.repairReadyDay - day} päivän kuluttua (Päivä{' '}
                          {activeCar.repairReadyDay})
                        </strong>
                        .
                      </>
                    )}
                  </span>
                </div>
              )}
              <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 px-3.5 py-2 text-xs font-bold text-amber-200">
                {tx(
                  '⚡ Kujalan korjaamoajat ovat nyt -50 % nopeampia! Huom: Kuluneita renkaita ei voi korjata — osta uudet renkaat Viritysosat-välilehdeltä.',
                  '⚡ Kujala repair turnaround is now 50% faster! Note: Worn tires cannot be repaired — buy fresh tires from the Tuning Parts tab.'
                )}
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {(
                  activeModel.engineType === 'electric'
                    ? ([
                        { key: 'evBattery', label: tx('Korkeajänniteakku', 'HV Battery'), val: activeCar.condition.evBattery ?? 100 },
                        { key: 'evInverter', label: tx('Invertteri', 'Inverter'), val: activeCar.condition.evInverter ?? 100 },
                        { key: 'evMotor', label: tx('Sähkömoottori', 'Electric Motor'), val: activeCar.condition.evMotor ?? 100 },
                        { key: 'diff', label: tx('Perä (tasauspyörästö)', 'Rear End (Differential)'), val: activeCar.condition.diff ?? 100 },
                      ] as Array<{ key: RepairableComponent; label: string; val: number }>)
                    : ([
                        { key: 'engine', label: tx('Moottori', 'Engine'), val: activeCar.condition.engine },
                        { key: 'gearbox', label: tx('Vaihdelaatikko', 'Gearbox'), val: activeCar.condition.gearbox },
                        { key: 'diff', label: tx('Perä (tasauspyörästö)', 'Rear End (Differential)'), val: activeCar.condition.diff ?? 100 },
                      ] as Array<{ key: RepairableComponent; label: string; val: number }>)
                ).map((item) => {
                  const cond = Math.round(item.val);
                  const quote = getComponentRepairQuote(activeCar, item.key, false);
                  const barColor =
                    cond >= 70 ? 'bg-emerald-400' : cond >= 35 ? 'bg-amber-400' : 'bg-red-500';

                  return (
                    <div key={item.key} className="comic-card flex flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="font-comic text-xl tracking-wide text-white">
                            {item.label}
                          </h3>
                          <span className="font-mono text-sm font-black text-white">{cond} %</span>
                        </div>
                        <div className="mt-2 h-3 w-full overflow-hidden rounded-full border-2 border-slate-950 bg-slate-900">
                          <div className={`h-full ${barColor}`} style={{ width: `${cond}%` }} />
                        </div>
                        <p className="mt-2 text-xs text-slate-300">
                          {cond < 35
                            ? tx(
                                'Kriittinen vika! Vaatii ison korjauksen korjaamolla.',
                                'Critical damage! Requires a major shop overhaul.'
                              )
                            : cond < 100
                              ? tx('Kulunut kisakäytössä.', 'Worn from racing use.')
                              : tx('Täydessä iskussa!', 'In peak condition!')}
                        </p>
                        {cond < 100 && (
                          <div className="mt-2 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 font-mono text-[11px] font-bold text-amber-300">
                            {tx('⏱ Korjaamoaika:', '⏱ Repair time:')} {quote.days} {tx('pv', 'd')} •{' '}
                            {tx('Hinta:', 'Cost:')} {quote.cost.toLocaleString('fi-FI')} €
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={cond >= 100 || money < quote.cost}
                        onClick={() => repairComponent(item.key, false)}
                        className="comic-btn mt-4 min-h-[44px] w-full rounded-xl bg-emerald-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {cond >= 100
                          ? tx('100 % kunnossa', '100% Healthy')
                          : tx(
                              `Vie korjaukseen (${quote.cost.toLocaleString('fi-FI')} € • ${quote.days} pv)`,
                              `Repair (${quote.cost.toLocaleString('en-US')} € • ${quote.days} d)`
                            )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </LocationShell>
  );
}
