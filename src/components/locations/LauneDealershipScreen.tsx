import { useMemo, useState } from 'react';
import { Building2, Car, Check, ChevronLeft, ChevronRight, Filter, RotateCcw, Search } from 'lucide-react';
import { CAR_MODELS, PAINT_COLORS } from '../../data/cars';
import { getGarageTier } from '../../data/world';
import { getStockModelRating } from '../../engine/carRating';
import { useGameStore } from '../../store/useGameStore';
import { CarCountry, CarDecade, DealershipId, Drivetrain, EngineType } from '../../types';
import { CarClassBadge } from '../CarClassBadge';
import { CarSideArt } from '../art/CarSideArt';
import { getLocalizedCarDescription } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';
import { LocationShell } from './LocationShell';

const COUNTRIES: Array<CarCountry | 'all'> = [
  'all',
  'Japani',
  'Saksa',
  'USA',
  'Ruotsi',
  'Italia',
  'Ranska',
  'Iso-Britannia',
  'Neuvostoliitto',
  'Etelä-Korea',
  'Kiina',
];

const DECADES: Array<CarDecade | 0> = [0, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];

const ENGINES: Array<{ id: EngineType | 'all'; label: string }> = [
  { id: 'all', label: 'Kaikki moottorit' },
  { id: 'i4', label: 'I4 (Rivinelonen)' },
  { id: 'i5', label: 'I5 (Viitonen)' },
  { id: 'i6', label: 'I6 (Suora kutonen)' },
  { id: 'v6', label: 'V6' },
  { id: 'v8', label: 'V8' },
  { id: 'v10', label: 'V10' },
  { id: 'v12', label: 'V12' },
  { id: 'boxer', label: 'Bokseri' },
  { id: 'rotary', label: 'Wankel (Rotary)' },
  { id: 'electric', label: '⚡ Sähkömoottori (EV)' },
  { id: 'topfuel', label: 'Top Fuel Nitro' },
];

const DRIVETRAINS: Array<Drivetrain | 'all'> = ['all', 'RWD', 'FWD', 'AWD'];

const COUNTRY_FLAGS: Record<CarCountry, string> = {
  Japani: '🇯🇵',
  Saksa: '🇩🇪',
  USA: '🇺🇸',
  Ruotsi: '🇸🇪',
  Italia: '🇮🇹',
  Ranska: '🇫🇷',
  'Iso-Britannia': '🇬🇧',
  Neuvostoliitto: '🚩',
  'Etelä-Korea': '🇰🇷',
  Kiina: '🇨🇳',
};

type SortMode = 'price_asc' | 'price_desc' | 'hp_desc' | 'year_asc' | 'year_desc';

const PAGE_SIZE = 24;

const DEALERSHIP_CONFIG: Record<
  DealershipId,
  {
    title: string;
    subtitle: string;
    accentColor: string;
    sceneImage: string;
    bannerNote: string;
  }
> = {
  mukkula: {
    title: 'Mukkulan Jobbari',
    subtitle: 'Käytettyjä autoja suoraan pihalta — projektit, klassikot ja edulliset aihiot!',
    accentColor: '#d97706',
    sceneImage: '/scenes/mukkula_jobbari.jpg',
    bannerNote:
      'Pihalla säilytettyjä käytettyjä autoja! Osassa näkyy ruostetta ja kulumaa — voit maalata ruosteet pois ja korjata tekniikan Sopenkorven tallissa.',
  },
  laune: {
    title: 'Launeen Autokauppa',
    subtitle: 'Uudet ja melko uudet (2018–2024) perusautot, sähköautot ja merkkien Premium-mallit.',
    accentColor: '#f97316',
    sceneImage: '/scenes/laune.jpg',
    bannerNote:
      'Vain uusia ja melko uusia (2018–2024) perus- ja premium-autoja! Vanhat klassikot ja projektiautot löytyvät Mukkulan Jobbarilta ja erikoisautot Ahtialasta.',
  },
  ahtiala: {
    title: 'Ahtialan High-End & Racing',
    subtitle: 'Superautot, hyperautot, tehtaan Racing-versiot sekä kilpa-dragsterit!',
    accentColor: '#a855f7',
    sceneImage: '/scenes/ahtiala_highend.jpg',
    bannerNote:
      'Lahden kovin erikoisliike: Koenigsegg, Ferrari F40, GT3/DTM Racing -versiot sekä Pro Mod & Top Fuel -dragsterit.',
  },
};

export function LauneDealershipScreen({ dealershipId = 'laune' }: { dealershipId?: DealershipId }) {
  const { tx, lang } = useI18n();
  const money = useGameStore((s) => s.money);
  const cars = useGameStore((s) => s.cars);
  const garageTier = useGameStore((s) => s.garageTier);
  const buyCar = useGameStore((s) => s.buyCar);
  const setLocation = useGameStore((s) => s.setLocation);

  const dealer = DEALERSHIP_CONFIG[dealershipId];
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [tierFilter, setTierFilter] = useState<number>(0);
  const [countryFilter, setCountryFilter] = useState<CarCountry | 'all'>('all');
  const [decadeFilter, setDecadeFilter] = useState<CarDecade | 0>(0);
  const [engineFilter, setEngineFilter] = useState<EngineType | 'all'>('all');
  const [drivetrainFilter, setDrivetrainFilter] = useState<Drivetrain | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('price_asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const currentGarage = getGarageTier(garageTier);
  const garageFull = cars.length >= currentGarage.capacity;

  const dealerCars = useMemo(
    () => CAR_MODELS.filter((c) => !c.importOnly && !c.rewardOnly && c.dealership === dealershipId),
    [dealershipId]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = dealerCars.filter((c) => {
      if (tierFilter !== 0 && c.tier !== tierFilter) return false;
      if (countryFilter !== 'all' && c.country !== countryFilter) return false;
      if (decadeFilter !== 0 && c.decade !== decadeFilter) return false;
      if (engineFilter !== 'all' && c.engineType !== engineFilter) return false;
      if (drivetrainFilter !== 'all' && c.drivetrain !== drivetrainFilter) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'price_asc') return a.price - b.price;
      if (sortMode === 'price_desc') return b.price - a.price;
      if (sortMode === 'hp_desc') return b.baseHp - a.baseHp;
      if (sortMode === 'year_asc') return a.year - b.year;
      return b.year - a.year;
    });
  }, [dealerCars, tierFilter, countryFilter, decadeFilter, engineFilter, drivetrainFilter, searchQuery, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageCars = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasActiveFilters =
    tierFilter !== 0 ||
    countryFilter !== 'all' ||
    decadeFilter !== 0 ||
    engineFilter !== 'all' ||
    drivetrainFilter !== 'all' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setTierFilter(0);
    setCountryFilter('all');
    setDecadeFilter(0);
    setEngineFilter('all');
    setDrivetrainFilter('all');
    setSearchQuery('');
    setPage(1);
  };

  return (
    <LocationShell
      title={dealer.title}
      subtitle={`${dealerCars.length} ajoneuvoa — ${dealer.subtitle}`}
      accentColor={dealer.accentColor}
      sceneImage={dealer.sceneImage}
    >
      {/* Dealership flavor banner */}
      <div className="comic-panel px-4 py-2.5 text-xs text-slate-200">{dealer.bannerNote}</div>

      {/* Garage Capacity Banner */}
      <div className="comic-panel flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>
            Tallitila (<strong>{currentGarage.name}</strong>):{' '}
            <strong className={garageFull ? 'text-red-400' : 'text-emerald-400'}>
              {cars.length} / {currentGarage.capacity} autoa
            </strong>
          </span>
        </div>
        {garageFull && (
          <button
            type="button"
            onClick={() => setLocation('sopenkorpi')}
            className="rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-1 font-black text-slate-950 hover:bg-amber-300"
          >
            Talli täynnä! Osta isompi talli →
          </button>
        )}
      </div>

      {/* Comprehensive Filter & Sort Bar */}
      <div className="comic-card space-y-3 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400">
            <Filter className="h-4 w-4" aria-hidden="true" />
            <span>
              Suodata autoja ({filtered.length} / {CAR_MODELS.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Hae mallia..."
                aria-label="Hae automallia"
                className="min-h-[38px] w-40 rounded-xl border-2 border-slate-950 bg-slate-900 pl-8 pr-2.5 text-xs font-bold text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none sm:w-48"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="comic-btn flex min-h-[38px] items-center gap-1 rounded-xl bg-slate-700 px-3 text-xs font-bold text-white hover:bg-slate-600"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Nollaa
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-400">
            Valmistusmaa
            <select
              value={countryFilter}
              onChange={(e) => {
                setCountryFilter(e.target.value as CarCountry | 'all');
                setPage(1);
              }}
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2 text-xs font-bold text-white"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'all' ? 'Kaikki maat (10)' : `${COUNTRY_FLAGS[c]} ${c}`}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-400">
            Vuosikymmen
            <select
              value={decadeFilter}
              onChange={(e) => {
                setDecadeFilter(Number(e.target.value) as CarDecade | 0);
                setPage(1);
              }}
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2 text-xs font-bold text-white"
            >
              {DECADES.map((d) => (
                <option key={d} value={d}>
                  {d === 0 ? 'Kaikki vuosik.' : `${d}-luku`}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-400">
            Moottori
            <select
              value={engineFilter}
              onChange={(e) => {
                setEngineFilter(e.target.value as EngineType | 'all');
                setPage(1);
              }}
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2 text-xs font-bold text-white"
            >
              {ENGINES.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-400">
            Vetotapa
            <select
              value={drivetrainFilter}
              onChange={(e) => {
                setDrivetrainFilter(e.target.value as Drivetrain | 'all');
                setPage(1);
              }}
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2 text-xs font-bold text-white"
            >
              {DRIVETRAINS.map((dt) => (
                <option key={dt} value={dt}>
                  {dt === 'all' ? 'Kaikki' : dt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-400">
            Luokka / Taso
            <select
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(Number(e.target.value));
                setPage(1);
              }}
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2 text-xs font-bold text-white"
            >
              <option value={0}>Kaikki tasot</option>
              <option value={1}>Taso 1: Aloitus</option>
              <option value={2}>Taso 2: Virikatu</option>
              <option value={3}>Taso 3: Legendat</option>
              <option value={4}>Taso 4: Super & Drag</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] font-bold text-slate-400">
            Järjestys
            <select
              value={sortMode}
              onChange={(e) => {
                setSortMode(e.target.value as SortMode);
                setPage(1);
              }}
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2 text-xs font-bold text-white"
            >
              <option value="price_asc">Halvin ensin</option>
              <option value="price_desc">Kallein ensin</option>
              <option value="hp_desc">Tehokkain ensin</option>
              <option value="year_asc">Vanhin ensin</option>
              <option value="year_desc">Uusin ensin</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-950 pt-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-300">Esikatseluväri:</span>
            {PAINT_COLORS.slice(0, 7).map((p) => (
              <button
                key={p.hex}
                type="button"
                onClick={() => setSelectedColor(selectedColor === p.hex ? '' : p.hex)}
                title={p.name}
                aria-label={`Valitse auton väri ${p.name}`}
                className={`h-7 w-7 rounded-full border-2 border-slate-950 shadow-[1px_1px_0_#020617] transition ${
                  selectedColor === p.hex ? 'ring-2 ring-amber-400 scale-110' : ''
                }`}
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setLocation('netti')}
            className="text-xs font-black text-sky-400 underline hover:text-sky-300"
          >
            Halvempia käytettyjä? Katso Verkkoauto.com →
          </button>
        </div>
      </div>

      {/* Car Cards Grid */}
      {pageCars.length === 0 ? (
        <div className="comic-card p-8 text-center">
          <p className="font-comic text-2xl text-amber-400">Ei hakua vastaavia autoja!</p>
          <p className="mt-1 text-xs text-slate-300">Kokeile väljentää suodattimia.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="comic-btn mt-4 min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
          >
            Näytä kaikki {CAR_MODELS.length} autoa
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {pageCars.map((model) => {
              const canAfford = money >= model.price;
              const previewColor = dealershipId === 'mukkula' ? model.defaultColor : selectedColor || model.defaultColor;
              const rating = getStockModelRating(model);
              return (
                <div key={model.id} className="comic-card flex flex-col justify-between p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CarClassBadge carClass={rating.carClass} pi={rating.pi} size="xs" />
                      {model.isNew ? (
                        <span
                          className={`inline-block rounded-md border-2 border-slate-950 px-2 py-0.5 text-[10px] font-black uppercase ${
                            model.isRacingEdition
                              ? 'bg-purple-400 text-slate-950'
                              : 'bg-emerald-400 text-slate-950'
                          }`}
                        >
                          {model.isRacingEdition ? '🏁 UUSI • RACING' : '✨ UUSI'}
                        </span>
                      ) : (
                        <span className="inline-block rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950">
                          🔑 KÄYTETTY
                        </span>
                      )}
                      <span className="inline-block rounded-md border-2 border-slate-950 bg-slate-800 px-2 py-0.5 text-[10px] font-black text-slate-200">
                        {COUNTRY_FLAGS[model.country]} {model.country} • {model.decade}-luku
                      </span>
                      <span className="inline-block rounded-md border-2 border-slate-950 bg-sky-500/20 px-2 py-0.5 text-[10px] font-black uppercase text-sky-300">
                        {model.drivetrain} • {model.engineType.toUpperCase()}
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-comic text-2xl tracking-wide text-white">
                      {model.name}
                    </h2>

                    <div className="my-2.5 flex items-center justify-center rounded-xl border-2 border-slate-950 bg-gradient-to-b from-slate-800/90 to-slate-950 py-2.5">
                      <CarSideArt
                        modelId={model.id}
                        color={previewColor}
                        rustLevel={model.rustLevel ?? 0}
                        className="h-20 w-48"
                      />
                    </div>

                    {!model.isNew && (
                      <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-300">
                        <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5">
                          Mittarissa: <strong>{(model.usedMileageKm ?? 150000).toLocaleString('fi-FI')} km</strong>
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-bold ${
                            (model.usedConditionPct ?? 85) < 65
                              ? 'border-orange-500/50 bg-orange-950/60 text-orange-300'
                              : 'border-slate-700 bg-slate-900 text-emerald-300'
                          }`}
                        >
                          Kunto: {model.usedConditionPct ?? 85} %
                        </span>
                      </div>
                    )}

                    <p className="text-xs text-slate-300">
                      {getLocalizedCarDescription(model, lang)}
                    </p>

                    <div className="mt-3 grid grid-cols-5 gap-1 text-center font-mono text-xs">
                      <div className="comic-panel py-1.5">
                        <div className="text-[10px] text-slate-400">{tx('Teho', 'Power')}</div>
                        <div className="font-black text-amber-400">{model.baseHp} hv</div>
                      </div>
                      <div className="comic-panel py-1.5">
                        <div className="text-[10px] text-slate-400">{tx('Vääntö', 'Torque')}</div>
                        <div className="font-black text-white">{model.baseTorqueNm} Nm</div>
                      </div>
                      <div className="comic-panel py-1.5">
                        <div className="text-[10px] text-slate-400">{tx('Paino', 'Weight')}</div>
                        <div className="font-black text-slate-200">{model.baseWeightKg} kg</div>
                      </div>
                      <div className="comic-panel py-1.5">
                        <div className="text-[10px] text-slate-400">{tx('Voima', 'Power')}</div>
                        <div className={`font-black ${model.engineType === 'electric' ? 'text-cyan-300' : 'text-sky-400'}`}>
                          {model.engineType === 'electric' ? '⚡ EV' : `${model.gears}-v`}
                        </div>
                      </div>
                      <div className="comic-panel py-1.5">
                        <div className="text-[10px] text-slate-400">{tx('Näyttävyys', 'Show')}</div>
                        <div className="font-black text-fuchsia-300">
                          ★ {Math.min(100, Math.round(25 + model.tier * 13 + (model.isNew ? 10 : 0) - (model.rustLevel ?? 0) * 20))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-slate-950 pt-3">
                    <div className="font-mono text-xl font-black text-emerald-400">
                      {model.price.toLocaleString('fi-FI')} €
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford || garageFull}
                      onClick={() => {
                        if (buyCar(model.id, previewColor)) {
                          setLocation('sopenkorpi');
                        }
                      }}
                      className="comic-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {garageFull ? (
                        <span>Talli täynnä</span>
                      ) : canAfford ? (
                        <>
                          <Car className="h-4 w-4" aria-hidden="true" />
                          <span>Osta auto!</span>
                        </>
                      ) : (
                        <span>Ei varaa</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="comic-card flex items-center justify-between p-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="comic-btn flex min-h-[44px] items-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Edellinen
              </button>
              <span className="font-mono text-xs font-black text-amber-300">
                Sivu {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="comic-btn flex min-h-[44px] items-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700 disabled:opacity-40"
              >
                Seuraava
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}

      <div className="comic-panel flex items-center gap-2 px-3.5 py-2.5 text-xs text-slate-300">
        <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
        <span>
          Kaikki ostetut autot toimitetaan suoraan talliisi ({currentGarage.name}) 75 % tankilla!
        </span>
      </div>
    </LocationShell>
  );
}
