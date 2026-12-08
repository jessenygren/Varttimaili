import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeEuro,
  Car,
  Flame,
  Globe,
  Home,
  Lock,
  MapPin,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { getCarModel } from '../../data/cars';
import { ALADDIN_BABA_ITEMS, FOREIGN_IMPORT_CARS, FOREIGN_WEBSHOP_ITEMS } from '../../data/internet';
import { DIFF_PARTS } from '../../data/modularParts';
import {
  EXHAUST_PARTS,
  GEARBOX_PARTS,
  INDUCTION_PARTS,
  NOS_PARTS,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../../data/parts';
import { getGarageTier } from '../../data/world';
import { estimateCarMarketValue, useGameStore } from '../../store/useGameStore';
import { CarCountry, CarDecade, CarParts, EngineType } from '../../types';
import { CarSideArt } from '../art/CarSideArt';
import { getLocalizedCarDescription } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';

type NettiSite = 'home' | 'naamakirja' | 'roti' | 'webshops' | 'verkkoauto' | 'myy';
type ForeignShopId = 'jdm' | 'usa' | 'de' | 'aladdin';

interface BrowserHistoryEntry {
  site: NettiSite;
  shop?: ForeignShopId;
}

const SITE_URLS: Record<NettiSite, string> = {
  home: 'https://netti.lahti.fi/etusivu',
  naamakirja: 'https://naamakirja.fi/marketplace/lahti-autonosat',
  roti: 'https://www.roti.tori/paijat-hame/autotarvike',
  webshops: 'https://jdm-parts.jp/export',
  verkkoauto: 'https://www.verkkoauto.auto/vaihtoautot',
  myy: 'https://www.verkkoauto.auto/omat-ilmoitukset',
};

const FOREIGN_SHOP_URLS: Record<ForeignShopId, string> = {
  jdm: 'https://www.jdm-parts.jp/export-finland',
  usa: 'https://www.peakdragusa.com/international-drag',
  de: 'https://www.autobahntuning.de/motorsport-eu',
  aladdin: 'https://www.aladdinbaba.auto/flash-deals?currency=EUR',
};

const FOREIGN_SHOP_TITLES: Record<ForeignShopId, string> = {
  jdm: 'JDM-Parts.jp — Japani',
  usa: 'PeakDragUSA.com — USA',
  de: 'AutobahnTuning.de — Saksa',
  aladdin: 'AladdinBaba.auto — Flash Deals',
};

const SITE_TAB_LABELS: Record<NettiSite, string> = {
  home: 'LAHTI-NET // Etusivu',
  verkkoauto: 'verkkoauto.auto — Vaihtoautot',
  naamakirja: 'Naamakirja — Kirppis',
  roti: 'roti.tori — Rompetori',
  webshops: 'Ulkomaiset verkkokaupat',
  myy: 'Myy omat — Ilmoitukset',
};

const WEBSHOP_HEADERS: Record<'jdm' | 'usa' | 'de', { title: string; subtitle: string; cta: string; carCta: string }> = {
  jdm: {
    title: '🇯🇵 JDM-Parts.jp — 東京スポーツパーツ＆輸出車',
    subtitle: '日本国内限定チューニングパーツ＆希少JDM車両をフィンランドへ直送！（航空便5〜7日 / 船便8〜10日）',
    cta: '注文する (Tilaa)',
    carCta: '輸出注文 (Tilaa auto)',
  },
  usa: {
    title: '🇺🇸 PeakDragUSA.com — American Muscle & Drag Parts',
    subtitle: 'Direct from Ohio! Competition blowers, drag slicks & rare US collector cars shipped to Finland (5–9 days).',
    cta: 'Order Now',
    carCta: 'Import Car',
  },
  de: {
    title: '🇩🇪 AutobahnTuning.de — Motorsportteile & Raritäten',
    subtitle: 'Deutsche Qualitäts-Renngetriebe, Turbolader & seltene Sondermodelle direkt per Spedition nach Finnland (3–5 Tage).',
    cta: 'Jetzt bestellen',
    carCta: 'Fahrzeug importieren',
  },
};

function getPartMeta(cat: keyof CarParts, partId: string) {
  const map: Record<keyof CarParts, Array<{ id: string; name: string; price: number }>> = {
    induction: INDUCTION_PARTS,
    exhaust: EXHAUST_PARTS,
    gearbox: GEARBOX_PARTS,
    tires: TIRE_PARTS,
    weight: WEIGHT_PARTS,
    nos: NOS_PARTS,
    diff: DIFF_PARTS,
  };
  return map[cat].find((p) => p.id === partId) ?? null;
}

function getSaleChanceHint(asking: number, market: number): { label: string; color: string } {
  const ratio = asking / Math.max(50, market);
  if (ratio <= 0.85) return { label: '🔥 Halpa hinta — menee lähes heti (~90 % / pv)!', color: 'text-emerald-400' };
  if (ratio <= 1.05) return { label: '✅ Sopiva markkinahinta — myy n. 1–2 päivässä (~55 % / pv)', color: 'text-sky-400' };
  if (ratio <= 1.25) return { label: '⏳ Kova pyynti — voi kestää useamman päivän (~22 % / pv)', color: 'text-amber-400' };
  if (ratio <= 1.45) return { label: '😬 Todella kallis — vaatii onnekkaan keräilijän (~6 % / pv)', color: 'text-orange-400' };
  return { label: '🚫 Epärealistinen hinta — kukaan ei osta tätä (0 % / pv)!', color: 'text-red-400' };
}

export function NettiScreen() {
  const { tx, lang } = useI18n();
  const money = useGameStore((s) => s.money);
  const day = useGameStore((s) => s.day);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const garageTier = useGameStore((s) => s.garageTier);
  const marketplaceListings = useGameStore((s) => s.marketplaceListings);
  const rotiListings = useGameStore((s) => s.rotiListings);
  const verkkoautoListings = useGameStore((s) => s.verkkoautoListings);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);
  const playerListings = useGameStore((s) => s.playerListings);

  const buyUsedListing = useGameStore((s) => s.buyUsedListing);
  const orderForeignPart = useGameStore((s) => s.orderForeignPart);
  const orderForeignCar = useGameStore((s) => s.orderForeignCar);
  const buyVerkkoautoCar = useGameStore((s) => s.buyVerkkoautoCar);
  const sellCar = useGameStore((s) => s.sellCar);
  const sellPartDirect = useGameStore((s) => s.sellPartDirect);
  const listCarForSale = useGameStore((s) => s.listCarForSale);
  const listPartForSale = useGameStore((s) => s.listPartForSale);
  const cancelPlayerListing = useGameStore((s) => s.cancelPlayerListing);
  const setLocation = useGameStore((s) => s.setLocation);

  const [site, setSite] = useState<NettiSite>('home');
  const [webshopTab, setWebshopTab] = useState<ForeignShopId>('jdm');
  const [webshopView, setWebshopView] = useState<'cars' | 'parts'>('cars');
  const [aladdinCat, setAladdinCat] = useState<'all' | keyof CarParts>('all');
  const [history, setHistory] = useState<BrowserHistoryEntry[]>([{ site: 'home' }]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [reloading, setReloading] = useState(false);

  const navigateTo = (nextSite: NettiSite, nextShop?: ForeignShopId) => {
    setSite(nextSite);
    if (nextShop) setWebshopTab(nextShop);
    const nextEntry: BrowserHistoryEntry = { site: nextSite, shop: nextShop };
    const sliced = history.slice(0, historyIdx + 1);
    setHistory([...sliced, nextEntry]);
    setHistoryIdx(sliced.length);
  };

  const goBack = () => {
    if (historyIdx <= 0) return;
    const target = history[historyIdx - 1];
    setHistoryIdx(historyIdx - 1);
    setSite(target.site);
    if (target.shop) setWebshopTab(target.shop);
  };

  const goForward = () => {
    if (historyIdx >= history.length - 1) return;
    const target = history[historyIdx + 1];
    setHistoryIdx(historyIdx + 1);
    setSite(target.site);
    if (target.shop) setWebshopTab(target.shop);
  };

  const triggerReload = () => {
    setReloading(true);
    window.setTimeout(() => setReloading(false), 320);
  };

  const activeUrl =
    site === 'webshops' ? FOREIGN_SHOP_URLS[webshopTab] : SITE_URLS[site];
  const activeTabTitle =
    site === 'webshops' ? FOREIGN_SHOP_TITLES[webshopTab] : SITE_TAB_LABELS[site];

  // Verkkoauto.com filters
  const [vaCountry, setVaCountry] = useState<CarCountry | 'all'>('all');
  const [vaDecade, setVaDecade] = useState<CarDecade | 0>(0);
  const [vaEngine, setVaEngine] = useState<EngineType | 'all'>('all');

  // Player selling form states
  const [sellPrices, setSellPrices] = useState<Record<string, number>>({});
  const [sellPlatforms, setSellPlatforms] = useState<Record<string, 'verkkoauto' | 'naamakirja' | 'roti'>>({});

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const currentGarage = getGarageTier(garageTier);
  const incomingCarCount = pendingDeliveries.filter((d) => d.kind === 'car').length;
  const garageFullForImport = cars.length + incomingCarCount >= currentGarage.capacity;

  const filteredVerkkoauto = useMemo(() => {
    return verkkoautoListings.filter((item) => {
      const m = getCarModel(item.modelId);
      if (vaCountry !== 'all' && m.country !== vaCountry) return false;
      if (vaDecade !== 0 && m.decade !== vaDecade) return false;
      if (vaEngine !== 'all' && m.engineType !== vaEngine) return false;
      return true;
    });
  }, [verkkoautoListings, vaCountry, vaDecade, vaEngine]);

  const activeShopParts = useMemo(
    () => FOREIGN_WEBSHOP_ITEMS.filter((i) => i.shopId === webshopTab),
    [webshopTab]
  );
  const activeShopCars = useMemo(
    () => FOREIGN_IMPORT_CARS.filter((c) => c.shopId === webshopTab),
    [webshopTab]
  );

  // Equipped aftermarket parts on the active car that can be sold
  const sellableParts = useMemo(() => {
    if (!activeCar) return [];
    const cats: Array<keyof CarParts> = ['induction', 'exhaust', 'gearbox', 'tires', 'weight', 'nos'];
    return cats
      .map((cat) => {
        const meta = getPartMeta(cat, String(activeCar.parts[cat] ?? ''));
        if (!meta || meta.price <= 0) return null;
        return { category: cat, meta, marketValue: Math.round(meta.price * 0.72) };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [activeCar]);

  return (
    <div className="animate-view-enter mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 px-2.5 py-3 safe-bottom sm:px-3">
      {/* ================= CYBERPUNK / RETRO-MODERN OS WEB BROWSER WINDOW ================= */}
      <div className="overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-[#0d1322] shadow-[6px_6px_0_#020617]">
        {/* 1. OS Window Title Bar + Active Browser Tab */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-slate-950 bg-[#070b14] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Traffic-light OS window controls (red returns to map) */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLocation('map')}
                title="Sulje selain ja palaa kartalle"
                aria-label="Sulje selain"
                className="h-3.5 w-3.5 rounded-full border border-slate-950 bg-red-500 transition hover:brightness-125"
              />
              <span className="h-3.5 w-3.5 rounded-full border border-slate-950 bg-amber-400" />
              <span className="h-3.5 w-3.5 rounded-full border border-slate-950 bg-emerald-400" />
            </div>

            {/* Active Browser Tab */}
            <div className="flex min-w-0 items-center gap-2 rounded-t-xl border-x-2 border-t-2 border-cyan-500/40 bg-[#141d33] px-3 py-1 text-xs font-black text-cyan-200">
              <Globe className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
              <span className="max-w-[160px] truncate sm:max-w-[260px]">{activeTabTitle}</span>
              {site !== 'home' && (
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  title="Sulje välilehti (Etusivulle)"
                  aria-label="Etusivulle"
                  className="ml-1 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* New Tab / Home shortcut */}
            {site !== 'home' && (
              <button
                type="button"
                onClick={() => navigateTo('home')}
                title="Avaa selaimen aloitussivu"
                className="hidden h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-xs font-black text-slate-300 hover:bg-slate-800 hover:text-white sm:flex"
              >
                +
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLocation('map')}
            className="comic-btn flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            <span>Kartalle</span>
          </button>
        </div>

        {/* 2. Browser Navigation & HTTPS Address Bar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 bg-[#141d33] px-2.5 py-2 sm:flex-nowrap">
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={goBack}
              disabled={historyIdx <= 0}
              title="Edellinen sivu"
              aria-label="Edellinen sivu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition hover:bg-slate-800 disabled:opacity-35"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goForward}
              disabled={historyIdx >= history.length - 1}
              title="Seuraava sivu"
              aria-label="Seuraava sivu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition hover:bg-slate-800 disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={triggerReload}
              title="Päivitä sivu"
              aria-label="Päivitä sivu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition hover:bg-slate-800"
            >
              <RefreshCw
                className={`h-4 w-4 ${reloading ? 'animate-spin text-cyan-400' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              title="Selaimen aloitussivu"
              aria-label="Selaimen aloitussivu"
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                site === 'home'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Authentic HTTPS URL Bar */}
          <div className="flex min-h-[36px] min-w-0 flex-1 items-center gap-2 rounded-xl border-2 border-slate-950 bg-[#070b14] px-3 py-1.5 font-mono text-xs shadow-inner">
            <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span className="truncate text-cyan-300">{activeUrl}</span>
          </div>

          {/* Wallet readout in browser bar */}
          <div className="hidden shrink-0 items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-1.5 font-mono text-xs font-black text-emerald-300 sm:flex">
            <span>{money.toLocaleString('fi-FI')} €</span>
          </div>
        </div>

        {/* 3. Bookmarks Bar (1-click access to Start Page & every website) */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b-2 border-slate-950 bg-[#0f172a] px-2.5 py-1.5 text-[11px] font-bold [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 transition ${
              site === 'home'
                ? 'bg-cyan-400 font-black text-slate-950'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Home className="h-3 w-3" aria-hidden="true" />
            <span>Etusivu</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('verkkoauto')}
            className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 transition ${
              site === 'verkkoauto'
                ? 'bg-orange-500 font-black text-white'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Car className="h-3 w-3" aria-hidden="true" />
            <span>verkkoauto</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('naamakirja')}
            className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 transition ${
              site === 'naamakirja'
                ? 'bg-blue-500 font-black text-white'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-3 w-3" aria-hidden="true" />
            <span>Naamakirja</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('roti')}
            className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 transition ${
              site === 'roti'
                ? 'bg-red-500 font-black text-white'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Tag className="h-3 w-3" aria-hidden="true" />
            <span>roti.tori</span>
          </button>
          <span className="mx-0.5 text-slate-700">|</span>
          {(
            [
              { id: 'jdm', label: '🇯🇵 JDM-Parts.jp' },
              { id: 'usa', label: '🇺🇸 PeakDragUSA' },
              { id: 'de', label: '🇩🇪 AutobahnTuning' },
              { id: 'aladdin', label: '🪔 AladdinBaba' },
            ] as const
          ).map((shop) => (
            <button
              key={shop.id}
              type="button"
              onClick={() => navigateTo('webshops', shop.id)}
              className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                site === 'webshops' && webshopTab === shop.id
                  ? shop.id === 'aladdin'
                    ? 'bg-orange-500 font-black text-white'
                    : 'bg-purple-500 font-black text-white'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <span>{shop.label}</span>
            </button>
          ))}
          <span className="mx-0.5 text-slate-700">|</span>
          <button
            type="button"
            onClick={() => navigateTo('myy')}
            className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 transition ${
              site === 'myy'
                ? 'bg-amber-400 font-black text-slate-950'
                : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
            }`}
          >
            <BadgeEuro className="h-3 w-3" aria-hidden="true" />
            <span>Myy omat {playerListings.length > 0 ? `(${playerListings.length})` : ''}</span>
          </button>
        </div>
      </div>

      {/* ================= BROWSER VIEWPORT CONTENT ================= */}
      <div className={`flex flex-col gap-3 transition-opacity duration-150 ${reloading ? 'opacity-40' : 'opacity-100'}`}>

      {/* 0. CYBERPUNK-STYLE BROWSER START PAGE (PORTAL / SPEED DIAL) */}
      {site === 'home' && (
        <div className="space-y-4">
          {/* Neon Cyber-Portal Hero */}
          <div className="relative overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-gradient-to-br from-[#0b132b] via-[#111c3a] to-[#1a1033] p-5 shadow-[5px_5px_0_#020617]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/50 bg-cyan-500/15 px-3 py-0.5 font-mono text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>LAHTI-NET 2026 • ONLINE</span>
                </div>
                <h1 className="mt-2 font-comic text-3xl tracking-wider text-white sm:text-4xl">
                  VERKKOSELAIN &amp; KAUPPAPAIKAT
                </h1>
                <p className="mt-1 text-xs font-semibold text-slate-300 sm:text-sm">
                  Valitse sivusto alta — osta käytettyjä autoja, metsästä halpoja osia tai tilaa
                  harvinaisuuksia suoraan ulkomailta Suomeen.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-slate-950/80 px-3.5 py-2 font-mono text-xs text-slate-300">
                <Search className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <span>Päivä {day} • {pendingDeliveries.length} pakettia matkalla</span>
              </div>
            </div>
          </div>

          {/* Incoming Deliveries Tracker directly on Start Page */}
          {pendingDeliveries.length > 0 && (
            <div className="comic-card border-emerald-500/40 bg-emerald-950/40 p-3.5">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-300">
                <Truck className="h-4 w-4" aria-hidden="true" />
                <span>Matkalla Suomeen — Tulli &amp; Rahti ({pendingDeliveries.length})</span>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {pendingDeliveries.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="comic-panel flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="mr-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                        {pkg.kind === 'car' ? 'TUONTIAUTO' : 'OSA'}
                      </span>
                      <strong className="truncate text-white">{pkg.itemName}</strong>
                      <div className="text-[10px] text-slate-400">{pkg.shopName}</div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-black text-emerald-300">
                      {Math.max(1, pkg.arrivesOnDay - day)} pv
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 1: Kotimaan sivustot */}
          <div>
            <div className="mb-2 flex items-center gap-2 px-1 text-xs font-black uppercase tracking-widest text-cyan-300">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kotimaan kauppapaikat (Lahti &amp; Suomi)</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => navigateTo('verkkoauto')}
                className="comic-card group flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-orange-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-orange-400 to-red-600 text-white shadow-[3px_3px_0_#020617]">
                      <Car className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-orange-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-orange-300">
                      {verkkoautoListings.length} autoa
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-orange-300">
                    verkkoauto.auto
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">www.verkkoauto.auto</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Yksityisten käytetyt autot, projektit ja edulliset löydöt ympäri Suomen.
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-orange-400">Avaa sivusto →</div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('naamakirja')}
                className="comic-card group flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-blue-400 to-indigo-600 text-white shadow-[3px_3px_0_#020617]">
                      <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-blue-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-blue-300">
                      {marketplaceListings.length} osaa
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-blue-300">
                    Naamakirja Kirppis
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">naamakirja.fi/marketplace</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Lahden paikallinen autonosakirppis — käytetyt ahtimet, laatikot ja kumit.
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-blue-400">Avaa sivusto →</div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('roti')}
                className="comic-card group flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-red-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-red-500 to-rose-700 text-white shadow-[3px_3px_0_#020617]">
                      <Tag className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-red-300">
                      {rotiListings.length} ilmoitusta
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-red-300">
                    roti.tori
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">www.roti.tori</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Päijät-Hämeen rompetori — halpoja löytöjä ja välillä piilotettuja kisaosia!
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-red-400">Avaa sivusto →</div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('myy')}
                className="comic-card group flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-amber-300 to-yellow-500 text-slate-950 shadow-[3px_3px_0_#020617]">
                      <BadgeEuro className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-amber-300">
                      {playerListings.length} aktiivista
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-amber-300">
                    Myy omat
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">verkkoauto.auto/omat</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Laita omat autosi ja ylimääräiset viritysosat myyntiin parhaaseen hintaan.
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-amber-400">Avaa sivusto →</div>
              </button>
            </div>
          </div>

          {/* Section 2: Ulkomailta (Dedicated, crystal-clear cards for each foreign site!) */}
          <div>
            <div className="mb-2 flex items-center gap-2 px-1 text-xs font-black uppercase tracking-widest text-fuchsia-300">
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ulkomaiset verkkokaupat &amp; Tuontiautot</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => navigateTo('webshops', 'jdm')}
                className="comic-card group flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-fuchsia-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-rose-500 to-purple-700 text-2xl shadow-[3px_3px_0_#020617]">
                      🇯🇵
                    </div>
                    <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-fuchsia-300">
                      5–10 pv
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-fuchsia-300">
                    JDM-Parts.jp
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">jdm-parts.jp</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Harvinaiset japanilaiset tuontiautot (NISMO, 22B, Spirit R) &amp; JDM-osat.
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-fuchsia-400">Siirry kauppaan →</div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('webshops', 'usa')}
                className="comic-card group flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-sky-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-blue-600 to-red-600 text-2xl shadow-[3px_3px_0_#020617]">
                      🇺🇸
                    </div>
                    <span className="rounded-full bg-sky-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-sky-300">
                      5–9 pv
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-sky-300">
                    PeakDragUSA.com
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">peakdragusa.com</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Amerikkalaiset kiihdytysosat, drag-sliksit &amp; keräilymuskelit suoraan Ohiosta.
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-sky-400">Siirry kauppaan →</div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('webshops', 'de')}
                className="comic-card group flex flex-col justify-between p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-amber-500 to-slate-800 text-2xl shadow-[3px_3px_0_#020617]">
                      🇩🇪
                    </div>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-amber-300">
                      3–5 pv
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-amber-300">
                    AutobahnTuning.de
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">autobahntuning.de</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Saksalaiset kisavaihteistot, turbot &amp; Euro-erikoismallit pikarahdilla.
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-amber-400">Siirry kauppaan →</div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('webshops', 'aladdin')}
                className="comic-card group flex flex-col justify-between border-orange-500/40 p-4 text-left transition hover:-translate-y-0.5 hover:border-orange-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-br from-orange-500 to-red-600 text-2xl shadow-[3px_3px_0_#020617]">
                      🪔
                    </div>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-orange-300">
                      <Flame className="h-3 w-3" aria-hidden="true" />
                      -80%
                    </span>
                  </div>
                  <div className="mt-3 text-base font-black text-white group-hover:text-orange-300">
                    AladdinBaba.auto
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">aladdinbaba.auto</div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Epäilyttävän halvat kiinalaiset ”1000 hv” turbot ja osat — omalla vastuulla!
                  </p>
                </div>
                <div className="mt-3 text-xs font-black text-orange-400">Avaa tarjoukset →</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Car Info Strip */}
      <div className="comic-panel flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs">
        <span className="text-slate-300">
          {activeModel ? (
            <>
              Aktiivinen auto tallissa:{' '}
              <strong className="text-amber-300">{activeModel.name}</strong> ({cars.length}/
              {currentGarage.capacity} paikkaa)
            </>
          ) : (
            <strong className="text-amber-300">
              Sinulla ei ole vielä autoa — kurkkaa verkkoauto.auton löydöt tai tilaa tuontiauto!
            </strong>
          )}
        </span>
        <span className="font-mono text-[11px] text-slate-400">Päivä {day}</span>
      </div>

      {/* ================= SITE 1: NAAMAKIRJA — MARKETPLACE (Facebook Marketplace Parody) ================= */}
      {site === 'naamakirja' && (
        <section className="space-y-3">
          <div className="overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-[#18191a] shadow-[5px_5px_0_#020617]">
            {/* Classic Facebook Blue Top Navbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1877f2] px-4 py-2.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-sans text-2xl font-black leading-none text-[#1877f2] shadow">
                  n
                </div>
                <div>
                  <h1 className="text-lg font-black leading-none tracking-tight sm:text-xl">
                    naamakirja <span className="font-normal text-blue-100">Marketplace</span>
                  </h1>
                  <div className="mt-0.5 text-[10px] font-bold text-blue-100">
                    📍 Lahti • 20 km säteellä • Päijät-Hämeen autonosakirppis
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="hidden rounded-full bg-white/15 px-3 py-1 text-[11px] text-blue-50 sm:inline">
                  🔍 Hae: &quot;halpa turbo&quot;...
                </span>
                <span className="relative rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-black">
                  💬 4
                </span>
                <span className="relative rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-black">
                  🔔 9+
                </span>
              </div>
            </div>
            {/* Marketplace Tip Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#242526] px-4 py-2 text-[11px] text-slate-300">
              <span>
                💬 <strong className="text-blue-400">Kirppisvinkki:</strong> Halvempaa kuin Kujalassa — nopeat syövät hitaat! Kysy myyjältä &quot;Onko vielä vapaa?&quot;
              </span>
              <span className="font-mono text-[10px] font-black text-emerald-400">
                ● {marketplaceListings.filter((i) => !i.sold).length} kohdetta vapaana
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {marketplaceListings.map((item) => {
              const canAfford = money >= item.price;
              return (
                <div
                  key={item.id}
                  className={`comic-card flex flex-col justify-between p-4 ${
                    item.sold ? 'opacity-50' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md border-2 border-slate-950 bg-blue-500 px-2 py-0.5 text-[10px] font-black text-white">
                        {item.conditionNote.includes('Myyjä ei tiedä')
                          ? 'Käytetty'
                          : item.conditionNote}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {item.locationLabel}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-black text-white">{item.title}</h2>
                    <p className="mt-1 text-xs italic text-slate-300">
                      &ldquo;{item.description}&rdquo;
                    </p>
                    <div className="mt-2 text-[11px] font-bold text-blue-300">
                      Myyjä: {item.sellerName}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-slate-950 pt-3">
                    <span className="font-mono text-lg font-black text-emerald-400">
                      {item.price.toLocaleString('fi-FI')} €
                    </span>
                    <button
                      type="button"
                      disabled={item.sold || !canAfford}
                      onClick={() => buyUsedListing('naamakirja', item.id)}
                      className="comic-btn min-h-[42px] rounded-xl bg-blue-500 px-3.5 py-2 text-xs font-black text-white hover:bg-blue-400 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {item.sold ? 'MYYTY' : 'Osta varastoon'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= SITE 2: ROTI.TORI (Tori.fi Parody) ================= */}
      {site === 'roti' && (
        <section className="space-y-3">
          <div className="overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-white text-slate-950 shadow-[5px_5px_0_#020617]">
            {/* Classic Tori.fi Red & White Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#e60023] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-white px-2.5 py-1 font-sans text-xl font-black tracking-tighter text-[#e60023] shadow">
                  roti.tori
                </div>
                <div>
                  <h1 className="text-base font-black leading-tight sm:text-lg">
                    Päijät-Hämeen löydöt &amp; romppeet
                  </h1>
                  <p className="text-[11px] font-semibold text-red-100">
                    Osta, myy &amp; tingi — halpoja osia, E85-kanistereita ja piilotettuja kisaosia!
                  </p>
                </div>
              </div>
              <span className="rounded-lg border border-white/40 bg-black/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">
                🛡️ RotiDiili: Käteinen kouraan, ei takuuta!
              </span>
            </div>
            {/* Popular Tori Search Chips */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 bg-slate-100 px-4 py-2 text-[11px] font-bold text-slate-700">
              <span className="text-slate-500">Suosituimmat haut:</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-black text-slate-800 shadow-sm">
                #10mm-hylsy
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-black text-slate-800 shadow-sm">
                #kemppiperä
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-black text-slate-800 shadow-sm">
                #halpa-ahdin
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-black text-slate-800 shadow-sm">
                #karvanopat
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rotiListings.map((item) => {
              const canAfford = money >= item.price;
              const needsCar = item.kind !== 'fiilis_item' && item.kind !== 'part';
              return (
                <div
                  key={item.id}
                  className={`comic-card flex flex-col justify-between p-4 ${
                    item.sold ? 'opacity-50' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md border-2 border-slate-950 bg-red-500 px-2 py-0.5 text-[10px] font-black text-white">
                        {item.conditionNote.includes('Myyjä ei tiedä')
                          ? 'Käytetty'
                          : item.conditionNote}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">
                        {item.locationLabel}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-black text-white">{item.title}</h2>
                    <p className="mt-1 text-xs text-slate-300">{item.description}</p>
                    <div className="mt-2 text-[11px] font-bold text-rose-300">
                      Ilmoittaja: {item.sellerName}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-slate-950 pt-3">
                    <span className="font-mono text-lg font-black text-emerald-400">
                      {item.price.toLocaleString('fi-FI')} €
                    </span>
                    <button
                      type="button"
                      disabled={item.sold || !canAfford || (needsCar && !activeCar)}
                      onClick={() => buyUsedListing('roti', item.id)}
                      className="comic-btn min-h-[42px] rounded-xl bg-red-500 px-3.5 py-2 text-xs font-black text-white hover:bg-red-400 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {item.sold ? 'MYYTY' : 'Osta pois!'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= SITE 3: INDEPENDENT FOREIGN IMPORT WEBSHOPS ================= */}
      {site === 'webshops' && (
        <section className="space-y-3">
          {/* Bespoke Authentic Parody Header per Foreign Website (NO cross-site switcher!) */}
          {webshopTab === 'jdm' && (
            <div className="overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-[#111318] text-white shadow-[5px_5px_0_#020617]">
              {/* UpGarage / Yahoo Auctions Japan Yellow-Red-Black Racing Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-red-600 bg-gradient-to-r from-[#facc15] via-[#fde047] to-[#facc15] px-4 py-2.5 text-slate-950">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg border-2 border-slate-950 bg-red-600 px-2 py-0.5 font-mono text-xs font-black text-white shadow-[2px_2px_0_#020617]">
                    🇯🇵 TOKYO DIRECT
                  </span>
                  <h1 className="font-comic text-2xl tracking-wider text-slate-950 sm:text-3xl">
                    JDM-PARTS.JP — 東京スポーツパーツ
                  </h1>
                </div>
                <span className="rounded-lg border-2 border-slate-950 bg-slate-950 px-2.5 py-1 font-mono text-[10px] font-black text-amber-300">
                  ★ 100% AUTHENTIC JDM • HANKO PORT RORO
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-red-950/70 via-[#151822] to-[#111318] p-4">
                <div>
                  <p className="text-xs font-bold text-amber-200">
                    {WEBSHOP_HEADERS.jdm.subtitle}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setWebshopView('cars')}
                      className={`comic-btn min-h-[44px] rounded-xl px-4 py-1.5 text-xs font-black ${
                        webshopView === 'cars'
                          ? 'bg-amber-400 text-slate-950 ring-2 ring-red-500'
                          : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      🚗 Tuontiautot ({activeShopCars.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWebshopView('parts')}
                      className={`comic-btn min-h-[44px] rounded-xl px-4 py-1.5 text-xs font-black ${
                        webshopView === 'parts'
                          ? 'bg-amber-400 text-slate-950 ring-2 ring-red-500'
                          : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      ⚙️ Viritysosat ({activeShopParts.length})
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-amber-400/40 bg-slate-950/80 px-3 py-2 text-right font-mono text-[11px]">
                  <div className="font-black text-emerald-400">
                    Tallipaikat: {cars.length + incomingCarCount} / {currentGarage.capacity}
                  </div>
                  <div className="text-[10px] text-slate-400">EMS 5–7 pv • Laivarahti 8–10 pv</div>
                </div>
              </div>
            </div>
          )}

          {webshopTab === 'usa' && (
            <div className="overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-[#0d1629] text-white shadow-[5px_5px_0_#020617]">
              {/* Summit Racing / JEGS Red-White-Blue Speed Shop Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-white bg-gradient-to-r from-red-700 via-red-600 to-blue-800 px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg border-2 border-white bg-blue-950 px-2 py-0.5 font-mono text-xs font-black text-amber-300">
                    🇺🇸 OHIO SPEED SHOP
                  </span>
                  <h1 className="font-comic text-2xl tracking-wider text-white drop-shadow-[2px_2px_0_#020617] sm:text-3xl">
                    PEAKDRAGUSA.COM
                  </h1>
                </div>
                <span className="rounded-lg border border-amber-300 bg-amber-400 px-2.5 py-1 font-mono text-[10px] font-black text-slate-950">
                  ★ FREE STICKERS WITH EVERY ORDER • 1-800-BIG-BLOCK
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-blue-950/90 via-[#101c36] to-red-950/50 p-4">
                <div>
                  <p className="text-xs font-bold text-blue-100">
                    {WEBSHOP_HEADERS.usa.subtitle}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setWebshopView('cars')}
                      className={`comic-btn min-h-[44px] rounded-xl px-4 py-1.5 text-xs font-black ${
                        webshopView === 'cars'
                          ? 'bg-red-600 text-white ring-2 ring-amber-300'
                          : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      🚗 Tuontiautot ({activeShopCars.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWebshopView('parts')}
                      className={`comic-btn min-h-[44px] rounded-xl px-4 py-1.5 text-xs font-black ${
                        webshopView === 'parts'
                          ? 'bg-red-600 text-white ring-2 ring-amber-300'
                          : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      ⚙️ Viritysosat ({activeShopParts.length})
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-blue-400/40 bg-slate-950/80 px-3 py-2 text-right font-mono text-[11px]">
                  <div className="font-black text-emerald-400">
                    Tallipaikat: {cars.length + incomingCarCount} / {currentGarage.capacity}
                  </div>
                  <div className="text-[10px] text-amber-300">IN STOCK • SHIPS TO FINLAND 5–9 PV</div>
                </div>
              </div>
            </div>
          )}

          {webshopTab === 'de' && (
            <div className="overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-[#14171c] text-white shadow-[5px_5px_0_#020617]">
              {/* German Flag Tricolor Top Engineering Strip */}
              <div className="grid h-2 w-full grid-cols-3">
                <div className="bg-slate-950" />
                <div className="bg-red-600" />
                <div className="bg-amber-400" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 bg-[#1e232c] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md border border-amber-400/60 bg-slate-950 px-2 py-0.5 font-mono text-xs font-black text-amber-400">
                    🇩🇪 DEUTSCHE PRÄZISION
                  </span>
                  <h1 className="font-sans text-xl font-black tracking-tight text-white sm:text-2xl">
                    AutobahnTuning<span className="text-amber-400">.de</span>
                  </h1>
                </div>
                <span className="rounded-md border border-emerald-400/50 bg-emerald-950/70 px-2.5 py-1 font-mono text-[10px] font-black text-emerald-300">
                  ✓ TÜV-GEPRÜFT (MEISTENS) • DHL EXPRESS 3–5 PV
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-xs font-semibold text-slate-300">
                    {WEBSHOP_HEADERS.de.subtitle}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setWebshopView('cars')}
                      className={`comic-btn min-h-[44px] rounded-xl px-4 py-1.5 text-xs font-black ${
                        webshopView === 'cars'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      🚗 Tuontiautot ({activeShopCars.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWebshopView('parts')}
                      className={`comic-btn min-h-[44px] rounded-xl px-4 py-1.5 text-xs font-black ${
                        webshopView === 'parts'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      ⚙️ Viritysosat ({activeShopParts.length})
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-right font-mono text-[11px]">
                  <div className="font-black text-emerald-400">
                    Tallipaikat: {cars.length + incomingCarCount} / {currentGarage.capacity}
                  </div>
                  <div className="text-[10px] text-slate-400">Spedition München → Lahti</div>
                </div>
              </div>
            </div>
          )}

          {/* Incoming Packages & Import Cars Tracker */}
          {pendingDeliveries.length > 0 && (
            <div className="comic-card bg-emerald-950/50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-400">
                <Package className="h-4 w-4" aria-hidden="true" />
                Matkalla Suomeen ({pendingDeliveries.length})
              </div>
              <div className="mt-2 space-y-1.5">
                {pendingDeliveries.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="comic-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="mr-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                        {pkg.kind === 'car' ? 'TUONTIAUTO' : 'OSA'}
                      </span>
                      <strong className="text-white">{pkg.itemName}</strong>{' '}
                      <span className="text-slate-400">({pkg.shopName})</span>
                    </div>
                    <span className="font-mono font-black text-amber-400">
                      Saapuu Pv {pkg.arrivesOnDay} ({Math.max(1, pkg.arrivesOnDay - day)} pv)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exclusive Import Cars Grid */}
          {webshopTab !== 'aladdin' && webshopView === 'cars' && (
            <div className="grid gap-3 md:grid-cols-2">
              {activeShopCars.map((imp) => {
                const model = getCarModel(imp.modelId);
                const canAfford = money >= model.price;
                return (
                  <div key={imp.id} className="comic-card flex flex-col justify-between p-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                          {imp.countryFlag} IMPORT EXCLUSIVE
                        </span>
                        <span className="font-mono text-[11px] font-bold text-purple-300">
                          {imp.shippingNote}
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-lg font-black text-white">{imp.nativeTitle}</h2>
                      <div className="my-2 flex items-center justify-center rounded-xl border-2 border-slate-950 bg-gradient-to-b from-slate-800 to-slate-950 py-2">
                        <CarSideArt modelId={model.id} color={model.defaultColor} className="h-20 w-48" />
                      </div>
                      <p className="text-xs text-slate-300">{imp.nativeDesc}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                        <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-amber-400">
                          {model.baseHp} HP
                        </span>
                        <span className="rounded bg-slate-900 px-2 py-0.5 text-white">
                          {model.baseTorqueNm} Nm
                        </span>
                        <span className="rounded bg-slate-900 px-2 py-0.5 text-sky-300">
                          {model.drivetrain} • {model.engineType.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-slate-950 pt-3">
                      <span className="font-mono text-xl font-black text-emerald-400">
                        {model.price.toLocaleString('fi-FI')} €
                      </span>
                      <button
                        type="button"
                        disabled={!canAfford || garageFullForImport}
                        onClick={() =>
                          orderForeignCar(imp.shopName, imp.modelId, imp.nativeTitle, imp.shippingDays)
                        }
                        className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {garageFullForImport ? 'Talli täynnä' : WEBSHOP_HEADERS[webshopTab].carCta}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Native-Language Parts Grid */}
          {webshopTab !== 'aladdin' && webshopView === 'parts' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {activeShopParts.map((item) => {
                const canAfford = money >= item.price;
                return (
                  <div key={item.id} className="comic-card flex flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md border-2 border-slate-950 bg-slate-800 px-2 py-0.5 text-[10px] font-black text-amber-300">
                          {item.countryFlag} {item.specBadge}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-purple-300">
                          {item.shippingDays} pv toimitus
                        </span>
                      </div>
                      <h2 className="mt-2 text-base font-black text-white">{item.title}</h2>
                      <p className="mt-1 text-xs text-slate-300">{item.desc}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-slate-950 pt-3">
                      <div>
                        <div className="font-mono text-[11px] text-slate-500 line-through">
                          {item.originalPrice.toLocaleString('fi-FI')} €
                        </div>
                        <div className="font-mono text-lg font-black text-emerald-400">
                          {item.price.toLocaleString('fi-FI')} €
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() =>
                          orderForeignPart(
                            item.shopName,
                            item.title,
                            item.partCategory,
                            item.partId,
                            item.price,
                            item.shippingDays
                          )
                        }
                        className="comic-btn flex min-h-[42px] items-center gap-1.5 rounded-xl bg-purple-500 px-3.5 py-2 text-xs font-black text-white hover:bg-purple-400 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{WEBSHOP_HEADERS[webshopTab].cta}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* ALADDINBABA.AUTO (ENGLISH DISCOUNT MEGA-MALL UNDER ULKOMAILTA) */}
          {webshopTab === 'aladdin' && (
            <div className="space-y-3">
              {/* Over-the-top Orange/Red Flash Sale Header */}
              <div className="comic-card overflow-hidden bg-gradient-to-r from-orange-600 via-red-600 to-orange-500 p-4 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border-2 border-slate-950 bg-yellow-300 px-2.5 py-0.5 font-comic text-sm tracking-wider text-slate-950">
                    ⚡ SUPER FLASH SALE
                  </span>
                  <span className="rounded-lg border-2 border-slate-950 bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-black text-yellow-300">
                    UP TO -84% OFF TODAY!
                  </span>
                </div>
                <h1 className="mt-1.5 font-comic text-2xl tracking-wider text-white drop-shadow sm:text-3xl">
                  🪔 AladdinBaba.auto — Global Factory Direct Auto Parts
                </h1>
                <p className="mt-0.5 text-xs font-bold text-orange-100">
                  Shop like a billionaire! Wholesale unbranded racing turbos, slicks &amp; NOS shipped
                  straight from factory to your garage in 3–7 days!
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-black uppercase">
              <span className="rounded-md bg-slate-950/40 px-2 py-1 text-yellow-200">
                🎁 NEW BUYER VIP PRICE APPLIED
              </span>
              <span className="rounded-md bg-slate-950/40 px-2 py-1 text-emerald-200">
                🇪🇺 EU WAREHOUSE: 3–4 DAYS
              </span>
              <span className="rounded-md bg-slate-950/40 px-2 py-1 text-orange-100">
                🇨🇳 CHINA DIRECT: 5–7 DAYS
              </span>
              <span className="rounded-md bg-slate-950/40 px-2 py-1 text-white">
                ★ 4.9/5 TRUSTED BY 2M+ RACERS
              </span>
            </div>
          </div>

          {/* Category Filter Pills (English) */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: '🔥 All Super Deals' },
                { id: 'induction', label: '🌀 Turbo & Boost' },
                { id: 'exhaust', label: '💨 Exhaust' },
                { id: 'gearbox', label: '⚙️ Gearbox & Clutch' },
                { id: 'tires', label: '🛞 Racing Tires' },
                { id: 'weight', label: '🪶 Carbon & Weight' },
                { id: 'nos', label: '🚀 Nitrous Kits' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setAladdinCat(cat.id)}
                className={`comic-btn min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-black ${
                  aladdinCat === cat.id
                    ? 'bg-orange-500 text-white ring-2 ring-yellow-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* AladdinBaba Product Grid */}
          <div className="grid gap-3 md:grid-cols-2">
            {ALADDIN_BABA_ITEMS.filter(
              (item) => aladdinCat === 'all' || item.partCategory === aladdinCat
            ).map((item) => {
              const canAfford = money >= item.price;
              const isEu = item.warehouse === 'eu';
              return (
                <div
                  key={item.id}
                  className="comic-card flex flex-col justify-between border-orange-500/40 p-4"
                >
                  <div>
                    {/* Badges row */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border-2 border-slate-950 bg-red-600 px-2 py-0.5 text-[10px] font-black text-white">
                          -{item.discountPct}% OFF
                        </span>
                        <span className="rounded-md border-2 border-slate-950 bg-yellow-300 px-2 py-0.5 text-[10px] font-black text-slate-950">
                          {item.badge}
                        </span>
                      </div>
                      <span
                        className={`rounded-md border border-slate-950 px-2 py-0.5 font-mono text-[10px] font-black ${
                          isEu
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-orange-500/20 text-orange-300'
                        }`}
                      >
                        {isEu ? '🇪🇺' : '🇨🇳'} {item.shippingLabel} • {item.shippingDays}d
                      </span>
                    </div>

                    {/* Keyword-stuffed AliBaba Title */}
                    <h2 className="mt-2 text-sm font-black leading-snug text-white">
                      {item.title}
                    </h2>

                    {/* Fake 4.9★ ratings + sold count + seller */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-bold text-amber-400">
                        ★★★★★ {item.rating}{' '}
                        <span className="text-slate-400">
                          ({item.reviewCount.toLocaleString('en-US')})
                        </span>
                      </span>
                      <span className="font-mono text-orange-300">• {item.soldText}</span>
                    </div>
                    <div className="mt-0.5 text-[10px] font-semibold text-slate-400">
                      🏪 {item.sellerShop}
                    </div>

                    {/* Tempting spec highlight */}
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-orange-400/40 bg-orange-950/50 px-2.5 py-1 font-mono text-[11px] font-black text-amber-300">
                      <span>⚡</span>
                      <span>{item.specHighlight}</span>
                    </div>

                    {/* Broken-English enthusiastic description */}
                    <p className="mt-2 text-xs text-slate-300">{item.desc}</p>
                  </div>

                  {/* Price & Order CTA */}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-slate-950 pt-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-slate-500 line-through">
                          {item.originalPrice.toLocaleString('en-US')} €
                        </span>
                        <span className="rounded bg-red-600/25 px-1 text-[10px] font-black text-red-400">
                          SAVE {(item.originalPrice - item.price).toLocaleString('en-US')} €
                        </span>
                      </div>
                      <div className="font-mono text-xl font-black text-orange-400">
                        {item.price.toLocaleString('en-US')} €
                      </div>
                      <div className="text-[10px] font-bold text-emerald-400">
                        FREE Shipping • Est. {item.shippingDays} days
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() =>
                        orderForeignPart(
                          'AladdinBaba.auto',
                          item.shortTitle,
                          item.partCategory,
                          item.partId,
                          item.price,
                          item.shippingDays
                        )
                      }
                      className="comic-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-xs font-black text-white hover:from-orange-400 hover:to-red-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>BUY NOW!</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
            </div>
          )}
        </section>
      )}

      {/* ================= SITE 4: VERKKOAUTO.AUTO (Nettiauto.com Parody) ================= */}
      {site === 'verkkoauto' && (
        <section className="space-y-3">
          <div className="overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-[#1a1d24] text-white shadow-[5px_5px_0_#020617]">
            {/* Classic Nettiauto Orange Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#ff6600] via-[#f97316] to-[#ea580c] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-slate-950 px-3 py-1 font-sans text-xl font-black tracking-tight text-[#ff6600] shadow">
                  verkko<span className="text-white">auto</span>.auto
                </div>
                <div>
                  <h1 className="text-sm font-black leading-tight text-white sm:text-base">
                    Suomen suurin vaihtoautohaku
                  </h1>
                  <p className="text-[11px] font-bold text-orange-100">
                    Käytettyjä rasseja suoraan yksityisiltä — halvemmalla kuin autoliikkeistä!
                  </p>
                </div>
              </div>
              <span className="rounded-lg border border-white/40 bg-black/25 px-2.5 py-1 font-mono text-[10px] font-black text-white">
                ★ {filteredVerkkoauto.length} AUTOA HAUSSA
              </span>
            </div>
            {/* Nettiauto Parody Financing Promo Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#111318] px-4 py-2 text-[11px] text-slate-300">
              <span>
                💳 <strong className="text-orange-400">Rahoitus alk. 19 €/kk</strong> (todellinen vuosikorko 19,9 % • ei luottotietotarkistusta!)
              </span>
              <span className="text-[10px] font-bold text-amber-300">
                ⚠️ Tarkista ruosteet ja öljyt ennen kauppoja!
              </span>
            </div>
          </div>

          <div className="comic-card grid grid-cols-3 gap-2 p-3">
            <select
              value={vaCountry}
              onChange={(e) => setVaCountry(e.target.value as CarCountry | 'all')}
              aria-label="Suodata valmistusmaan mukaan"
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2.5 text-xs font-bold text-white"
            >
              <option value="all">Kaikki maat</option>
              <option value="Japani">🇯🇵 Japani</option>
              <option value="Saksa">🇩🇪 Saksa</option>
              <option value="USA">🇺🇸 USA</option>
              <option value="Ruotsi">🇸🇪 Ruotsi</option>
              <option value="Italia">🇮🇹 Italia</option>
              <option value="Ranska">🇫🇷 Ranska</option>
              <option value="Iso-Britannia">🇬🇧 Iso-Britannia</option>
              <option value="Neuvostoliitto">🚩 Neuvostoliitto</option>
              <option value="Etelä-Korea">🇰🇷 Etelä-Korea</option>
              <option value="Kiina">🇨🇳 Kiina</option>
            </select>

            <select
              value={vaDecade}
              onChange={(e) => setVaDecade(Number(e.target.value) as CarDecade | 0)}
              aria-label="Suodata vuosikymmenen mukaan"
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2.5 text-xs font-bold text-white"
            >
              <option value={0}>Kaikki vuosikymmenet</option>
              <option value={1950}>1950-luku</option>
              <option value={1960}>1960-luku</option>
              <option value={1970}>1970-luku</option>
              <option value={1980}>1980-luku</option>
              <option value={1990}>1990-luku</option>
              <option value={2000}>2000-luku</option>
              <option value={2010}>2010-luku</option>
              <option value={2020}>2020-luku</option>
            </select>

            <select
              value={vaEngine}
              onChange={(e) => setVaEngine(e.target.value as EngineType | 'all')}
              aria-label="Suodata moottorin mukaan"
              className="min-h-[42px] rounded-xl border-2 border-slate-950 bg-slate-900 px-2.5 text-xs font-bold text-white"
            >
              <option value="all">Kaikki moottorit</option>
              <option value="i4">I4</option>
              <option value="i5">I5</option>
              <option value="i6">I6</option>
              <option value="v6">V6</option>
              <option value="v8">V8</option>
              <option value="v10">V10</option>
              <option value="v12">V12</option>
              <option value="boxer">Bokseri</option>
              <option value="rotary">Wankel</option>
              <option value="electric">⚡ Sähkö (EV)</option>
            </select>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredVerkkoauto.map((item) => {
              const model = getCarModel(item.modelId);
              const canAfford = money >= item.price;
              const bonusLabels: string[] = [];
              if (item.bonusParts.exhaust) bonusLabels.push(tx('Viriputkisto', 'Sport Exhaust'));
              if (item.bonusParts.tires) bonusLabels.push(tx('Semisliksit', 'Semi-Slicks'));

              return (
                <div
                  key={item.id}
                  className={`comic-card flex flex-col justify-between p-4 ${
                    item.sold ? 'opacity-50' : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950">
                          🔑 {tx('KÄYTETTY', 'USED')}
                        </span>
                        <span className="rounded-md border-2 border-slate-950 bg-slate-800 px-2 py-0.5 text-[10px] font-black text-slate-200">
                          {item.mileageKm.toLocaleString('fi-FI')} km • {model.country}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400">
                        {item.city} ({item.sellerName})
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-comic text-2xl tracking-wide text-white">
                      {model.name}
                    </h2>

                    <div className="my-2 flex items-center justify-center rounded-xl border-2 border-slate-950 bg-gradient-to-b from-slate-800 to-slate-950 py-2">
                      <CarSideArt
                        modelId={model.id}
                        color={item.color}
                        rustLevel={item.rustLevel ?? 0}
                        className="h-20 w-48"
                      />
                    </div>

                    <p className="text-xs italic text-slate-300">
                      &ldquo;{lang === 'en' ? getLocalizedCarDescription(model, 'en') : item.description}&rdquo;
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">
                        {tx('Kone', 'Engine')} {item.condition.engine}%
                      </span>
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">
                        Laatikko {item.condition.gearbox}%
                      </span>
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">
                        Renkaat {item.condition.tires}%
                      </span>
                      {bonusLabels.map((b) => (
                        <span
                          key={b}
                          className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-300"
                        >
                          + {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-slate-950 pt-3">
                    <div>
                      <div className="font-mono text-[11px] text-slate-500 line-through">
                        Laune: {model.price.toLocaleString('fi-FI')} €
                      </div>
                      <div className="font-mono text-xl font-black text-emerald-400">
                        {item.price.toLocaleString('fi-FI')} €
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={item.sold || !canAfford}
                      onClick={() => {
                        if (buyVerkkoautoCar(item.id)) {
                          setLocation('sopenkorpi');
                        }
                      }}
                      className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {item.sold ? 'MYYTY' : 'Osta käytetty!'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= SITE 5: MYY OMAT AUTOT & OSAT ================= */}
      {site === 'myy' && (
        <section className="space-y-4">
          <div className="comic-card bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white">
            <h1 className="font-comic text-2xl tracking-wider sm:text-3xl">
              Myy omia autoja & viritysosia!
            </h1>
            <p className="text-xs font-semibold text-emerald-100">
              Myy heti pikamyynnillä (nopea raha) TAI listaa omalla pyyntihinnalla
              verkkoauto.autoon / Naamakirjaan / roti.toriin. Korkeammalla hinnalla voit tienata
              enempi, mutta epärealistiset hinnat eivät mene kaupaksi!
            </p>
          </div>

          {/* Active Player Sale Listings */}
          {playerListings.length > 0 && (
            <div className="comic-card p-4">
              <h2 className="font-comic text-xl tracking-wide text-amber-400">
                Aktiiviset myynti-ilmoituksesi ({playerListings.length})
              </h2>
              <div className="mt-3 space-y-2.5">
                {playerListings.map((l) => {
                  const hint = getSaleChanceHint(l.askingPrice, l.marketValue);
                  return (
                    <div
                      key={l.id}
                      className="comic-panel flex flex-wrap items-center justify-between gap-3 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-black uppercase text-sky-300">
                            {l.platform} • {l.daysListed} pv myynnissä
                          </span>
                          <strong className="text-sm text-white">{l.title}</strong>
                        </div>
                        <div className="mt-1 font-mono text-xs text-emerald-400">
                          Pyynti: <strong>{l.askingPrice.toLocaleString('fi-FI')} €</strong>{' '}
                          <span className="text-slate-400">
                            (Markkina-arvo ~{l.marketValue.toLocaleString('fi-FI')} €)
                          </span>
                        </div>
                        <div className={`mt-0.5 text-[11px] font-bold ${hint.color}`}>
                          {hint.label}
                        </div>
                        {l.lastBuyerComment && (
                          <p className="mt-1 text-xs italic text-slate-300">
                            💬 {l.lastBuyerComment}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => cancelPlayerListing(l.id)}
                        className="comic-btn flex min-h-[42px] items-center gap-1.5 rounded-xl bg-red-600/90 px-3 py-2 text-xs font-black text-white hover:bg-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Poista ilmoitus
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sell Owned Cars */}
          <div className="comic-card p-4">
            <h2 className="font-comic text-xl tracking-wide text-white">
              Myy omia autoja ({cars.length})
            </h2>
            {cars.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">Tallissa ei ole tällä hetkellä autoja.</p>
            ) : (
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {cars.map((car) => {
                  const model = getCarModel(car.modelId);
                  const marketVal = estimateCarMarketValue(car);
                  const quickVal = Math.round(model.price * 0.6);
                  const asking = sellPrices[car.instanceId] ?? Math.round(marketVal * 1.05);
                  const plat = sellPlatforms[car.instanceId] ?? 'verkkoauto';
                  const hint = getSaleChanceHint(asking, marketVal);

                  return (
                    <div key={car.instanceId} className="comic-panel flex flex-col justify-between p-3.5">
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="font-black text-white">{model.name}</h3>
                          <span className="font-mono text-xs text-slate-400">
                            Arvo ~{marketVal.toLocaleString('fi-FI')} €
                          </span>
                        </div>

                        <div className="mt-2.5 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-300">Oma pyyntihinta:</span>
                            <span className="font-mono text-base font-black text-amber-400">
                              {asking.toLocaleString('fi-FI')} €
                            </span>
                          </div>
                          <input
                            type="range"
                            min={Math.max(200, Math.round(marketVal * 0.5))}
                            max={Math.round(marketVal * 1.8)}
                            step={50}
                            value={asking}
                            onChange={(e) =>
                              setSellPrices((prev) => ({
                                ...prev,
                                [car.instanceId]: parseInt(e.target.value, 10),
                              }))
                            }
                            className="telemetry-slider"
                          />
                          <div className={`text-[11px] font-bold ${hint.color}`}>{hint.label}</div>

                          <div className="flex gap-1.5 pt-1">
                            {(['verkkoauto', 'naamakirja', 'roti'] as const).map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() =>
                                  setSellPlatforms((prev) => ({ ...prev, [car.instanceId]: p }))
                                }
                                className={`flex-1 rounded-lg border-2 border-slate-950 py-1 text-[10px] font-black uppercase ${
                                  plat === p
                                    ? 'bg-sky-400 text-slate-950'
                                    : 'bg-slate-900 text-slate-400'
                                }`}
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => sellCar(car.instanceId)}
                          className="comic-btn min-h-[42px] flex-1 rounded-xl bg-slate-700 px-2.5 py-2 text-xs font-black text-white hover:bg-slate-600"
                        >
                          Pikamyy ({quickVal.toLocaleString('fi-FI')} €)
                        </button>
                        <button
                          type="button"
                          onClick={() => listCarForSale(car.instanceId, plat, asking)}
                          className="comic-btn min-h-[42px] flex-1 rounded-xl bg-emerald-400 px-2.5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-300"
                        >
                          Listaa myyntiin!
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sell Equipped Aftermarket Parts from Active Car */}
          <div className="comic-card p-4">
            <h2 className="font-comic text-xl tracking-wide text-white">
              Myy viritysosia aktiivisesta autosta ({activeModel ? activeModel.name : 'Ei autoa'})
            </h2>
            {sellableParts.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                Aktiivisessa autossa ei ole irrotettavia viritysosia (vain vakio-osia).
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {sellableParts.map(({ category, meta, marketValue }) => {
                  const key = `${activeCar?.instanceId}_${category}`;
                  const quickVal = Math.max(50, Math.round(meta.price * 0.45));
                  const asking = sellPrices[key] ?? marketValue;
                  const hint = getSaleChanceHint(asking, marketValue);

                  return (
                    <div key={category} className="comic-panel flex flex-col justify-between p-3.5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-black text-white">{meta.name}</h3>
                          <span className="font-mono text-xs text-slate-400">
                            Arvo ~{marketValue} €
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-slate-300">Pyyntihinta:</span>
                          <span className="font-mono font-black text-amber-400">{asking} €</span>
                        </div>
                        <input
                          type="range"
                          min={Math.max(50, Math.round(marketValue * 0.5))}
                          max={Math.round(marketValue * 1.8)}
                          step={25}
                          value={asking}
                          onChange={(e) =>
                            setSellPrices((prev) => ({
                              ...prev,
                              [key]: parseInt(e.target.value, 10),
                            }))
                          }
                          className="telemetry-slider mt-1"
                        />
                        <div className={`mt-1 text-[11px] font-bold ${hint.color}`}>
                          {hint.label}
                        </div>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => activeCar && sellPartDirect(activeCar.instanceId, category)}
                          className="comic-btn min-h-[40px] flex-1 rounded-xl bg-slate-700 px-2.5 py-1.5 text-xs font-black text-white hover:bg-slate-600"
                        >
                          Suoraan ({quickVal} €)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            activeCar && listPartForSale(activeCar.instanceId, category, 'naamakirja', asking)
                          }
                          className="comic-btn min-h-[40px] flex-1 rounded-xl bg-blue-500 px-2.5 py-1.5 text-xs font-black text-white hover:bg-blue-400"
                        >
                          Naamakirjaan!
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
      </div>
    </div>
  );
}
