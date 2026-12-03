import { useState } from 'react';
import { CheckCircle2, Cog, Hammer, Wrench } from 'lucide-react';
import { getCarModel } from '../../data/cars';
import {
  EXHAUST_PARTS,
  GEARBOX_PARTS,
  INDUCTION_PARTS,
  MACHINING_OPTIONS,
  NOS_PARTS,
  PartOption,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../../data/parts';
import { useGameStore } from '../../store/useGameStore';
import { CarParts } from '../../types';
import { LocationShell } from './LocationShell';

export function KujalaShopScreen() {
  const money = useGameStore((s) => s.money);
  const cars = useGameStore((s) => s.cars);
  const ownedParts = useGameStore((s) => s.ownedParts);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const magazineCoupon = useGameStore((s) => s.magazineCoupon);
  const buyPart = useGameStore((s) => s.buyPart);
  const buyMachining = useGameStore((s) => s.buyMachining);
  const repairComponent = useGameStore((s) => s.repairComponent);
  const setLocation = useGameStore((s) => s.setLocation);
  const setGarageTab = useGameStore((s) => s.setGarageTab);

  const [tab, setTab] = useState<'parts' | 'machining' | 'repair'>('parts');

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;

  const renderPartCategory = <K extends keyof CarParts>(
    title: string,
    category: K,
    options: PartOption<CarParts[K]>[]
  ) => {
    if (!activeCar) return null;
    const equippedId = activeCar.parts[category];

    return (
      <section key={category} className="comic-card p-4">
        <h3 className="font-comic text-xl tracking-wide text-purple-300">{title}</h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {options
            .filter((opt) => opt.price > 0)
            .map((opt) => {
              const isEquipped = equippedId === opt.id;
              const inStockCount = ownedParts.filter(
                (p) => p.category === category && p.partId === String(opt.id)
              ).length;
              const canAfford = money >= opt.price;
              return (
                <div
                  key={opt.id}
                  className={`comic-panel flex flex-col justify-between p-3 ${
                    inStockCount > 0
                      ? 'ring-2 ring-amber-400'
                      : isEquipped
                        ? 'ring-2 ring-emerald-400'
                        : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-black text-white">{opt.name}</div>
                      {inStockCount > 0 ? (
                        <span className="shrink-0 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                          Varastossa ×{inStockCount}
                        </span>
                      ) : isEquipped ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{opt.desc}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-black text-amber-400">
                      {opt.price.toLocaleString('fi-FI')} €
                    </span>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => buyPart(category, opt.id)}
                      className="comic-btn min-h-[40px] rounded-xl bg-purple-500 px-3 py-1.5 text-xs font-black text-white hover:bg-purple-400 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      Osta varastoon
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
      title="Kujala Tuning Shop & Koneistamo"
      subtitle="Viritysosat, tarkkuuskoneistukset ja korjaamo — Kujala, Lahti"
      accentColor="#a855f7"
      sceneImage="/scenes/kujala.jpg"
    >
      {!activeCar || !activeModel ? (
        <div className="comic-card p-6 text-center">
          <h2 className="font-comic text-2xl text-white">Ei autoa työn alla!</h2>
          <p className="mt-1 text-sm text-slate-300">
            Osta ensin auto Launeen Autokaupasta, niin Kujalan pajalla alkaa tapahtua.
          </p>
          <button
            type="button"
            onClick={() => setLocation('laune')}
            className="comic-btn mt-4 min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950"
          >
            Launeen Autokauppaan →
          </button>
        </div>
      ) : (
        <>
          <div className="comic-panel flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
            <span className="text-slate-300">
              Työn alla: <strong className="text-amber-300">{activeModel.name}</strong> •{' '}
              <span className="font-bold text-sky-300">⏱ Jokainen asennus / työ vie +1 jakson</span>
            </span>
            <span className="font-mono font-bold text-slate-300">
              Kone {Math.round(activeCar.condition.engine)}% • Laatikko{' '}
              {Math.round(activeCar.condition.gearbox)}% • Renkaat{' '}
              {Math.round(activeCar.condition.tires)}%
            </span>
          </div>

          {magazineCoupon === 'kujala_25' && (
            <div className="comic-card bg-emerald-950/60 px-4 py-2.5 text-xs font-black text-emerald-300">
              🎟️ AUTOLLEHDEN KUPONKI AKTIIVINEN: Saat -25 % alennuksen seuraavasta viritysosasta
              tai koneistuksesta!
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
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
              Viritysosat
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
              Koneistamo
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
              Korjaamo
            </button>
          </div>

          {tab === 'parts' && (
            <div className="space-y-4">
              {ownedParts.length > 0 && (
                <div className="comic-panel flex flex-wrap items-center justify-between gap-2 bg-emerald-950/60 px-4 py-2.5 text-xs">
                  <span className="font-bold text-emerald-200">
                    Ostetut osat menevät tallin osavarastoon ({ownedParts.length} osaa odottaa
                    asennusta)!
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGarageTab('parts');
                      setLocation('sopenkorpi');
                    }}
                    className="comic-btn min-h-[36px] rounded-xl bg-amber-400 px-3 py-1 font-black text-slate-950 hover:bg-amber-300"
                  >
                    Asenna tallissa →
                  </button>
                </div>
              )}
              {renderPartCategory('Moottori / Ahdin', 'induction', INDUCTION_PARTS)}
              {renderPartCategory('Pakoputkisto (Vaikuttaa myös ääneen!)', 'exhaust', EXHAUST_PARTS)}
              {renderPartCategory('Vaihdelaatikko & Kytkin', 'gearbox', GEARBOX_PARTS)}
              {renderPartCategory('Renkaat', 'tires', TIRE_PARTS)}
              {renderPartCategory('Kevennys', 'weight', WEIGHT_PARTS)}
              {renderPartCategory('Ilokaasu (NOS)', 'nos', NOS_PARTS)}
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
                        <h3 className="text-sm font-black text-white">{opt.name}</h3>
                        {done && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">{opt.desc}</p>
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
                        {done ? 'Tehty' : 'Tilaa koneistus'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'repair' && (
            <div className="grid gap-3 md:grid-cols-3">
              {(
                [
                  {
                    key: 'engine',
                    label:
                      activeModel.engineType === 'electric' ? 'Sähkömoottori & Akku' : 'Moottori',
                    baseRate: 7,
                  },
                  {
                    key: 'gearbox',
                    label:
                      activeModel.engineType === 'electric'
                        ? 'Invertteri & Voimansiirto'
                        : 'Vaihdelaatikko',
                    baseRate: 6,
                  },
                  { key: 'tires', label: 'Renkaat', baseRate: 4 },
                ] as const
              ).map((item) => {
                const cond = Math.round(activeCar.condition[item.key]);
                const missing = 100 - cond;
                const tierMult = 0.7 + activeModel.tier * 0.45;
                const cost =
                  missing <= 0 ? 0 : Math.max(80, Math.round(missing * item.baseRate * tierMult));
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
                          ? 'Kriittinen kunto! Korjaa ennen seuraavaa vetoa.'
                          : cond < 100
                            ? 'Kulunut kisakäytössä.'
                            : 'Täydessä iskussa!'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={cond >= 100 || money < cost}
                      onClick={() => repairComponent(item.key)}
                      className="comic-btn mt-4 min-h-[44px] w-full rounded-xl bg-emerald-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {cond >= 100 ? '100 % kunnossa' : `Korjaa (${cost} €)`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </LocationShell>
  );
}
