import { useEffect, useState } from 'react';
import {
  Car,
  Check,
  CircleDot,
  Clock,
  Eye,
  Lightbulb,
  Paintbrush,
  Sparkles,
  SunDim,
} from 'lucide-react';
import { getCarModel, PAINT_COLORS } from '../../data/cars';
import { DATA_TRANSLATIONS_EN } from '../../i18n/dataTranslationsEn';
import { useGameStore } from '../../store/useGameStore';
import { useI18n } from '../../i18n/translations';
import { CustomWheelStyleId, HeadlightTypeId, LiveryWrapId, WindowTintId } from '../../types';
import { CarSideArt } from '../art/CarSideArt';
import { LocationShell } from './LocationShell';

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { h: 0, s: 75, l: 50 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

const WHEEL_OPTIONS: Array<{
  id: CustomWheelStyleId;
  name: string;
  nameEn: string;
  desc: string;
  descEn: string;
  price: number;
}> = [
  { id: 'stock', name: 'Vakiovanteet', nameEn: 'Stock Wheels', desc: 'Alkuperäiset mallikohtaiset vanteet', descEn: 'Original factory model-specific wheels', price: 80 },
  { id: 'steel', name: 'Peltivanteet / Retro', nameEn: 'Retro Steelies', desc: 'Klassiset peltivanteet pölykapseleilla', descEn: 'Classic steel wheels with hubcaps', price: 180 },
  { id: 'alloy', name: '5-puolaiset Kevytmetallit', nameEn: '5-Spoke Alloys', desc: 'Urheilulliset 5-puolaiset aluvanteet', descEn: 'Sporty 5-spoke aluminum wheels', price: 380 },
  { id: 'inca', name: 'Retro 3-puolaiset Turbiinit', nameEn: 'Retro 3-Spoke Turbines', desc: 'Ikoninen 80-luvun kolmipuolainen tyyli', descEn: 'Iconic 80s 3-spoke turbine style', price: 490 },
  { id: 'muscle', name: 'Jenkki-Krakari + Valkotekstit', nameEn: 'Krakari Muscle + White Letters', desc: 'Kromivanteet valkotekstirenkailla', descEn: 'Chrome muscle rims with raised white-letter tires', price: 590 },
  { id: 'ev_aero', name: 'Modernit Aero-vanteet', nameEn: 'Modern Aero Wheels', desc: 'Uuden sukupolven aerodynaamiset vanteet', descEn: 'Next-gen aerodynamic EV wheels', price: 620 },
  { id: 'bbs', name: 'PeePeeÄs Mesh / Hunajakenno', nameEn: 'PeePeeÄs Mesh / Honeycomb', desc: 'Klassiset monipuolaiset kisavanteet', descEn: 'Classic multi-spoke mesh race wheels', price: 650 },
  { id: 'fuchs', name: 'Klassiset Fukssi-vanteet', nameEn: 'Classic Fukssi Wheels', desc: 'Legendaariset taotut terälehtivanteet', descEn: 'Legendary forged petal-spoke wheels', price: 720 },
  { id: 'slick', name: 'Huusieri Drag-sliksit', nameEn: 'Huusieri Drag Slicks', desc: 'Paksut kiihdytyssliksit keltaisella tekstillä', descEn: 'Meaty drag slicks with yellow sidewall lettering', price: 850 },
];

const RIM_COLOR_OPTIONS: Array<{ name: string; hex: string }> = [
  { name: 'Hopea', hex: '#e2e8f0' },
  { name: 'Kulta', hex: '#facc15' },
  { name: 'Pronssi', hex: '#b45309' },
  { name: 'Kiiltomusta', hex: '#1e293b' },
  { name: 'Gunmetal', hex: '#64748b' },
  { name: 'Valkoinen', hex: '#f8fafc' },
];

const WRAP_OPTIONS: Array<{
  id: LiveryWrapId;
  name: string;
  nameEn: string;
  desc: string;
  descEn: string;
  price: number;
  swatch: string;
}> = [
  { id: 'none', name: 'Ei teippausta (Poisto)', nameEn: 'No Wrap (Remove)', desc: 'Puhdas alkuperäinen maalipinta', descEn: 'Clean bare paint finish', price: 50, swatch: '#334155' },
  { id: 'racing_stripes', name: 'Kisaraidat', nameEn: 'Racing Stripes', desc: 'Klassinen valko-keltainen vauhtiraita kyljessä', descEn: 'Classic white-and-yellow side speed stripe', price: 350, swatch: '#facc15' },
  { id: 'rally_stripe', name: 'Ralliraidat (Tri-Color)', nameEn: 'Tri-Color Rally Stripes', desc: 'Sini-puna-taivaansiniset vinot ralliraidat', descEn: 'Angled blue, red & sky-blue motorsport stripes', price: 420, swatch: '#38bdf8' },
  { id: 'two_tone_black', name: 'Kaksivärinen musta helma', nameEn: 'Two-Tone Gloss Black Skirt', desc: 'Sporttinen kiiltomusta alaosa', descEn: 'Sporty gloss black lower body accent', price: 450, swatch: '#0f172a' },
  { id: 'side_flames', name: 'Liekkiteippaus', nameEn: 'Hot-Rod Side Flames', desc: 'Kuumat oranssinkeltaiset hot-rod-liekit!', descEn: 'Blazing orange-yellow hot-rod flames!', price: 480, swatch: '#f97316' },
  { id: 'carbon_hood', name: 'Hiilikuitukonepelti-teippi', nameEn: 'Carbon Fiber Hood Wrap', desc: 'Tumma kuituteippaus konepellille', descEn: 'Dark carbon-weave hood vinyl wrap', price: 550, swatch: '#1e293b' },
];

const TINT_OPTIONS: Array<{
  id: WindowTintId;
  name: string;
  nameEn: string;
  desc: string;
  descEn: string;
  price: number;
  swatch: string;
}> = [
  { id: 'none', name: 'Kirkkaat vakiolasit', nameEn: 'Clear Stock Glass', desc: 'Kalvojen poisto — alkuperäinen kirkkaus', descEn: 'Tint removal — original clear glass', price: 50, swatch: '#7dd3fc' },
  { id: 'light', name: 'Kevyt tummennus (35 %)', nameEn: 'Light Tint (35%)', desc: 'Tyylikäs mieto savukalvo', descEn: 'Subtle, clean smoked tint film', price: 180, swatch: '#334155' },
  { id: 'dark', name: 'Tumma tummennus (15 %)', nameEn: 'Dark Tint (15%)', desc: 'Kunnon yksityisyyslasit kadulle', descEn: 'Deep street privacy tint', price: 240, swatch: '#0f172a' },
  { id: 'limo', name: 'Jätesäkki / Limo (5 %)', nameEn: 'Limo Black (5%)', desc: 'Sysimustat lasit — ei näy sisälle!', descEn: 'Pitch-black windows — zero visibility inside!', price: 320, swatch: '#020617' },
];

const HEADLIGHT_OPTIONS: Array<{
  id: HeadlightTypeId;
  name: string;
  nameEn: string;
  desc: string;
  descEn: string;
  price: number;
  swatch: string;
}> = [
  { id: 'halogen', name: 'Vakio Halogeeni', nameEn: 'Stock Halogen', desc: 'Perinteinen lämmin hehkulamppuvalo', descEn: 'Traditional warm halogen beam', price: 80, swatch: '#fef08a' },
  { id: 'kusivalot', name: 'Kusivalot (3000K)', nameEn: 'JDM Yellow (3000K)', desc: 'Klassiset keltaiset ralli- & ranskalaisvalot!', descEn: 'Classic yellow rally & French-style headlights!', price: 140, swatch: '#eab308' },
  { id: 'xenon', name: 'Xenon (6000K)', nameEn: 'Xenon HID (6000K)', desc: 'Jäätävän sinertävä ja pitkälle kantava keila', descEn: 'Crisp ice-blue long-range beam', price: 220, swatch: '#38bdf8' },
  { id: 'led', name: 'Kirkas LED (8000K)', nameEn: 'Bright LED (8000K)', desc: 'Huippukirkas valkoinen päivänvalokeila', descEn: 'Ultra-bright white daylight beam', price: 290, swatch: '#ffffff' },
];

export function DetailPutkaScreen() {
  const { tx, lang } = useI18n();
  const trData = (s: string) => (lang === 'en' ? (DATA_TRANSLATIONS_EN[s] ?? s) : s);
  const money = useGameStore((s) => s.money);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const recentPaintColors = useGameStore((s) => s.recentPaintColors) ?? [];
  const paintCar = useGameStore((s) => s.paintCar);
  const applyCarCosmetic = useGameStore((s) => s.applyCarCosmetic);
  const setLocation = useGameStore((s) => s.setLocation);

  const [tab, setTab] = useState<'paint' | 'wheels' | 'wrap' | 'tint' | 'lights'>('paint');

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;

  // Live HSL slider state for custom paint mixing + explicit preview overrides for wheels/wraps/tints/lights
  const initialHsl = hexToHsl(activeCar?.color ?? '#dc2626');
  const [hue, setHue] = useState<number>(initialHsl.h);
  const [sat, setSat] = useState<number>(initialHsl.s);
  const [light, setLight] = useState<number>(Math.max(10, Math.min(92, initialHsl.l)));
  const [selectedRimColor, setSelectedRimColor] = useState<string>(
    activeCar?.customWheelColor ?? '#e2e8f0'
  );
  const [previewWheel, setPreviewWheel] = useState<CustomWheelStyleId | null>(null);
  const [previewWrap, setPreviewWrap] = useState<LiveryWrapId | null>(null);
  const [previewTint, setPreviewTint] = useState<WindowTintId | null>(null);
  const [previewLight, setPreviewLight] = useState<HeadlightTypeId | null>(null);

  useEffect(() => {
    if (!activeCar) return;
    const next = hexToHsl(activeCar.color);
    setHue(next.h);
    setSat(next.s);
    setLight(Math.max(10, Math.min(92, next.l)));
    setSelectedRimColor(activeCar.customWheelColor ?? '#e2e8f0');
    setPreviewWheel(null);
    setPreviewWrap(null);
    setPreviewTint(null);
    setPreviewLight(null);
  }, [activeCar?.instanceId, activeCar?.color, activeCar?.customWheelColor]);

  const customHex = hslToHex(hue, sat, light);
  const previewColor = tab === 'paint' ? customHex : activeCar?.color ?? '#dc2626';
  const hasAnyPreview =
    previewWheel !== null || previewWrap !== null || previewTint !== null || previewLight !== null;
  const clearPreviews = () => {
    setPreviewWheel(null);
    setPreviewWrap(null);
    setPreviewTint(null);
    setPreviewLight(null);
  };

  const loadHexIntoSliders = (hex: string) => {
    const hsl = hexToHsl(hex);
    setHue(hsl.h);
    setSat(hsl.s);
    setLight(Math.max(10, Math.min(92, hsl.l)));
  };

  return (
    <LocationShell
      title="Detail Putka"
      subtitle={tx(
        'Länsi-Lahti / Hollola — Automaalaamo, vanteet, teippaukset, tummennukset & ajovalot',
        'West Lahti / Hollola — Paint shop, custom wheels, vinyl wraps, window tints & headlights'
      )}
      accentColor="#ec4899"
      sceneImage="/scenes/detail_putka.jpg"
    >
      {!activeCar || !activeModel ? (
        <div className="comic-card p-6 text-center">
          <Car className="mx-auto h-10 w-10 text-pink-400" aria-hidden="true" />
          <h2 className="mt-2 font-comic text-2xl text-white">
            {tx('Ei autoa maalauskopissa!', 'No Car in the Paint Booth!')}
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            {tx(
              'Hae ensin auto autokaupasta tai Verkkoautosta, niin laitetaan pinta kuntoon.',
              'Buy a car from the dealership or verkkoauto.auto first, then bring it in for detailing.'
            )}
          </p>
          <button
            type="button"
            onClick={() => setLocation('laune')}
            className="comic-btn mt-4 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950"
          >
            {tx('Launeen Autokauppaan →', 'Go to Laune Dealership →')}
          </button>
        </div>
      ) : (
        <>
          {/* Live Paint Booth Preview Card (locked to currently active driving car!) */}
          <div className="comic-card overflow-hidden bg-gradient-to-b from-[#172033] via-[#111827] to-[#0b0f17] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-pink-400">
                  <span>
                    {tx(
                      'Maalauskopin live-esikatselu (Ajoon valittu auto)',
                      'Paint Booth Live Preview (Active Car)'
                    )}
                  </span>
                  {hasAnyPreview && (
                    <button
                      type="button"
                      onClick={clearPreviews}
                      className="rounded bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950 hover:bg-amber-300"
                    >
                      {tx('Nollaa esikatselu', 'Reset preview')}
                    </button>
                  )}
                </div>
                <h2 className="font-comic text-2xl tracking-wide text-white">{activeModel.name}</h2>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200">
                  {tx('Vanteet:', 'Wheels:')}{' '}
                  <strong className="text-pink-300">
                    {(() => {
                      const opt = WHEEL_OPTIONS.find((w) => w.id === (previewWheel ?? activeCar.customWheelStyle ?? 'stock'));
                      return opt ? (lang === 'en' ? opt.nameEn : opt.name) : '';
                    })()}
                  </strong>
                </span>
                <span className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200">
                  {tx('Teippi:', 'Wrap:')}{' '}
                  <strong className="text-amber-300">
                    {(() => {
                      const opt = WRAP_OPTIONS.find((w) => w.id === (previewWrap ?? activeCar.liveryWrap ?? 'none'));
                      return opt ? (lang === 'en' ? opt.nameEn : opt.name) : '';
                    })()}
                  </strong>
                </span>
                <span className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200">
                  {tx('Valot:', 'Lights:')}{' '}
                  <strong className="text-yellow-300">
                    {(() => {
                      const opt = HEADLIGHT_OPTIONS.find((h) => h.id === (previewLight ?? activeCar.headlightType ?? 'halogen'));
                      return opt ? (lang === 'en' ? opt.nameEn : opt.name) : '';
                    })()}
                  </strong>
                </span>
              </div>
            </div>

            <div className="my-3 flex items-center justify-center rounded-2xl border-2 border-slate-950 bg-gradient-to-b from-slate-800/80 via-slate-900 to-slate-950 py-5">
              <CarSideArt
                modelId={activeCar.modelId}
                color={previewColor}
                rustLevel={activeCar.rustLevel ?? 0}
                windowTint={previewTint ?? activeCar.windowTint ?? 'none'}
                headlightType={previewLight ?? activeCar.headlightType ?? 'halogen'}
                liveryWrap={previewWrap ?? activeCar.liveryWrap ?? 'none'}
                customWheelStyle={previewWheel ?? activeCar.customWheelStyle ?? 'stock'}
                customWheelColor={tab === 'wheels' || previewWheel ? selectedRimColor : activeCar.customWheelColor}
                className="h-28 w-64 sm:h-36 sm:w-80"
              />
            </div>

            {(activeCar.rustLevel ?? 0) > 0.12 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-950/50 px-3 py-2 text-xs font-bold text-amber-200">
                {tx(
                  '💡 Autossa näkyy ruostetta! Ylimaalaus (250 €) poistaa ruosteet kokonaan ja palauttaa kiillon.',
                  '💡 Rust spotted on the bodywork! A full respray (250 €) removes all rust and restores the shine.'
                )}
              </div>
            )}
          </div>

          {/* 5 Detailing Category Tabs */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <button
              type="button"
              onClick={() => setTab('paint')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'paint'
                  ? 'bg-pink-400 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Paintbrush className="h-4 w-4" aria-hidden="true" />
              <span>{tx('Maalaus', 'Paint')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('wheels')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'wheels'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <CircleDot className="h-4 w-4" aria-hidden="true" />
              <span>{tx('Vanteet', 'Wheels')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('wrap')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'wrap'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{tx('Teippaukset', 'Wraps')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('tint')}
              className={`comic-btn flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:text-sm ${
                tab === 'tint'
                  ? 'bg-sky-400 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <SunDim className="h-4 w-4" aria-hidden="true" />
              <span>{tx('Tummennus', 'Window Tint')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('lights')}
              className={`comic-btn col-span-2 flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl text-xs font-black sm:col-span-1 sm:text-sm ${
                tab === 'lights'
                  ? 'bg-yellow-300 text-slate-950'
                  : 'bg-[#1c2333] text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <span>{tx('Ajovalot', 'Headlights')}</span>
            </button>
          </div>

          {/* TAB 1: CUSTOM HSL PAINT SLIDERS + RECENT PAINTS + PRESETS */}
          {tab === 'paint' && (
            <div className="space-y-4">
              {/* Custom Color Mixer with HSL Sliders */}
              <div className="comic-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-comic text-xl tracking-wide text-pink-300">
                    {tx(
                      'Värisekoitin — Säädä oma sävy (250 € • ⏱ +1 jakso)',
                      'Color Mixer — Dial in Custom Paint (250 € • ⏱ +1 period)'
                    )}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-6 w-10 rounded-md border-2 border-slate-950 shadow"
                      style={{ backgroundColor: customHex }}
                    />
                    <span className="font-mono text-xs font-black uppercase text-slate-300">
                      {customHex}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-3">
                  {/* Hue Slider */}
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold text-slate-300">
                      <span>{tx('Sävy (Hue)', 'Hue')}</span>
                      <span className="font-mono text-pink-300">{hue}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={hue}
                      onChange={(e) => setHue(Number(e.target.value))}
                      aria-label={tx('Maalin sävy', 'Paint hue')}
                      className="h-3 w-full cursor-pointer appearance-none rounded-full border border-slate-950"
                      style={{
                        background:
                          'linear-gradient(to right, #ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)',
                      }}
                    />
                  </div>

                  {/* Saturation Slider */}
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold text-slate-300">
                      <span>{tx('Kylläisyys (Saturation)', 'Saturation')}</span>
                      <span className="font-mono text-pink-300">{sat} %</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sat}
                      onChange={(e) => setSat(Number(e.target.value))}
                      aria-label={tx('Maalin kylläisyys', 'Paint saturation')}
                      className="h-3 w-full cursor-pointer appearance-none rounded-full border border-slate-950"
                      style={{
                        background: `linear-gradient(to right, ${hslToHex(hue, 0, light)}, ${hslToHex(hue, 100, light)})`,
                      }}
                    />
                  </div>

                  {/* Lightness Slider */}
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold text-slate-300">
                      <span>{tx('Kirkkaus (Lightness)', 'Lightness')}</span>
                      <span className="font-mono text-pink-300">{light} %</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={92}
                      value={light}
                      onChange={(e) => setLight(Number(e.target.value))}
                      aria-label={tx('Maalin kirkkaus', 'Paint lightness')}
                      className="h-3 w-full cursor-pointer appearance-none rounded-full border border-slate-950"
                      style={{
                        background: `linear-gradient(to right, #0f172a, ${hslToHex(hue, sat, 50)}, #f8fafc)`,
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={money < 250}
                  onClick={() => paintCar(activeCar.instanceId, customHex)}
                  className="comic-btn mt-4 min-h-[48px] w-full rounded-xl bg-pink-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-pink-300 disabled:bg-slate-800 disabled:text-slate-500"
                >
                  {tx(
                    `🎨 Maalaa auto tällä sävyllä (${customHex.toUpperCase()} • 250 €)`,
                    `🎨 Paint Car This Color (${customHex.toUpperCase()} • 250 €)`
                  )}
                </button>
              </div>

              {/* Recently Used Paints */}
              {recentPaintColors.length > 0 && (
                <div className="comic-card p-4">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>{tx('Viimeksi käytetyt maalit', 'Recently Used Paints')}</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {recentPaintColors.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => loadHexIntoSliders(hex)}
                        title={tx(`Valitse viimeksi käytetty sävy ${hex}`, `Select recently used color ${hex}`)}
                        className={`comic-btn flex items-center gap-2 rounded-xl bg-slate-900 px-2.5 py-1.5 text-xs font-mono font-bold text-slate-200 hover:bg-slate-800 ${
                          customHex.toLowerCase() === hex.toLowerCase() ? 'ring-2 ring-pink-400' : ''
                        }`}
                      >
                        <span
                          className="h-5 w-5 rounded-md border-2 border-slate-950"
                          style={{ backgroundColor: hex }}
                        />
                        <span>{hex.toUpperCase()}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Classic Preset Colors */}
              <div className="comic-card p-4">
                <h3 className="font-comic text-lg tracking-wide text-slate-200">
                  {tx('Valmiit värisävyt (Presetit)', 'Paint Presets')}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {tx(
                    'Klikkaa presettiä esikatsellaksesi ja hienosäädä halutessasi yllä olevilla liukusäätimillä.',
                    'Click any preset to preview and fine-tune with the sliders above.'
                  )}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {PAINT_COLORS.map((p) => {
                    const isSelected = customHex.toLowerCase() === p.hex.toLowerCase();
                    return (
                      <button
                        key={p.hex}
                        type="button"
                        onClick={() => loadHexIntoSliders(p.hex)}
                        className={`comic-btn flex flex-col items-center gap-1.5 rounded-xl bg-slate-900 p-2 text-center transition hover:bg-slate-800 ${
                          isSelected ? 'ring-2 ring-pink-400' : ''
                        }`}
                      >
                        <span
                          className="flex h-9 w-full items-center justify-center rounded-lg border-2 border-slate-950 shadow-inner"
                          style={{ backgroundColor: p.hex }}
                        >
                          {isSelected && <Check className="h-4 w-4 text-white drop-shadow" />}
                        </span>
                        <span className="text-[11px] font-black text-slate-200">{trData(p.name)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOM WHEELS / RIMS */}
          {tab === 'wheels' && (
            <div className="space-y-4">
              {/* Rim Color Picker */}
              <div className="comic-card p-4">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                  {tx('Vanteiden väri (esikatselu yllä)', 'Rim Color (live preview above)')}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {RIM_COLOR_OPTIONS.map((rc) => (
                    <button
                      key={rc.hex}
                      type="button"
                      onClick={() => setSelectedRimColor(rc.hex)}
                      className={`comic-btn flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-black text-slate-200 hover:bg-slate-800 ${
                        selectedRimColor === rc.hex ? 'ring-2 ring-emerald-400' : ''
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border-2 border-slate-950"
                        style={{ backgroundColor: rc.hex }}
                      />
                      <span>{trData(rc.name)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Wheel Style Cards */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {WHEEL_OPTIONS.map((w) => {
                  const isCurrent =
                    (activeCar.customWheelStyle ?? 'stock') === w.id &&
                    (activeCar.customWheelColor ?? '#e2e8f0') === selectedRimColor;
                  const label = lang === 'en' ? w.nameEn : w.name;
                  return (
                    <div key={w.id} className="comic-card flex flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-comic text-lg tracking-wide text-white">{label}</h3>
                          <span className="font-mono text-sm font-black text-emerald-400">
                            {w.price} €
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-300">{lang === 'en' ? w.descEn : w.desc}</p>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewWheel(previewWheel === w.id ? null : w.id)}
                          className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-black ${
                            previewWheel === w.id
                              ? 'bg-pink-400 text-slate-950'
                              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{tx('Esikatsele', 'Preview')}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isCurrent || money < w.price}
                          onClick={() => {
                            const ok = applyCarCosmetic(
                              activeCar.instanceId,
                              {
                                customWheelStyle: w.id,
                                customWheelColor: w.id === 'stock' ? undefined : selectedRimColor,
                              },
                              w.price,
                              label
                            );
                            if (ok) setPreviewWheel(null);
                          }}
                          className="comic-btn min-h-[42px] flex-1 rounded-xl bg-emerald-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          {isCurrent ? tx('✓ Asennettu', '✓ Installed') : tx(`Osta (${w.price} €)`, `Buy (${w.price} €)`)}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: VINYL WRAPS */}
          {tab === 'wrap' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {WRAP_OPTIONS.map((opt) => {
                const isCurrent = (activeCar.liveryWrap ?? 'none') === opt.id;
                const label = lang === 'en' ? opt.nameEn : opt.name;
                return (
                  <div key={opt.id} className="comic-card flex flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-4 w-4 rounded-full border-2 border-slate-950"
                            style={{ backgroundColor: opt.swatch }}
                          />
                          <h3 className="font-comic text-lg tracking-wide text-white">
                            {label}
                          </h3>
                        </div>
                        <span className="font-mono text-sm font-black text-emerald-400">
                          {opt.price} €
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{lang === 'en' ? opt.descEn : opt.desc}</p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewWrap(previewWrap === opt.id ? null : opt.id)}
                        className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-black ${
                          previewWrap === opt.id
                            ? 'bg-pink-400 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tx('Esikatsele', 'Preview')}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isCurrent || money < opt.price}
                        onClick={() => {
                          const ok = applyCarCosmetic(
                            activeCar.instanceId,
                            { liveryWrap: opt.id },
                            opt.price,
                            label
                          );
                          if (ok) setPreviewWrap(null);
                        }}
                        className="comic-btn min-h-[42px] flex-1 rounded-xl bg-amber-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {isCurrent ? tx('✓ Asennettu', '✓ Installed') : tx(`Asenna (${opt.price} €)`, `Install (${opt.price} €)`)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: WINDOW TINT */}
          {tab === 'tint' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {TINT_OPTIONS.map((opt) => {
                const isCurrent = (activeCar.windowTint ?? 'none') === opt.id;
                const label = lang === 'en' ? opt.nameEn : opt.name;
                return (
                  <div key={opt.id} className="comic-card flex flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-4 w-4 rounded border-2 border-slate-600"
                            style={{ backgroundColor: opt.swatch }}
                          />
                          <h3 className="font-comic text-lg tracking-wide text-white">
                            {label}
                          </h3>
                        </div>
                        <span className="font-mono text-sm font-black text-emerald-400">
                          {opt.price} €
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{lang === 'en' ? opt.descEn : opt.desc}</p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewTint(previewTint === opt.id ? null : opt.id)}
                        className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-black ${
                          previewTint === opt.id
                            ? 'bg-pink-400 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tx('Esikatsele', 'Preview')}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isCurrent || money < opt.price}
                        onClick={() => {
                          const ok = applyCarCosmetic(
                            activeCar.instanceId,
                            { windowTint: opt.id },
                            opt.price,
                            label
                          );
                          if (ok) setPreviewTint(null);
                        }}
                        className="comic-btn min-h-[42px] flex-1 rounded-xl bg-sky-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {isCurrent
                          ? tx('✓ Asennettu', '✓ Installed')
                          : tx(`Asenna kalvot (${opt.price} €)`, `Install Tint (${opt.price} €)`)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 5: HEADLIGHTS */}
          {tab === 'lights' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {HEADLIGHT_OPTIONS.map((opt) => {
                const isCurrent = (activeCar.headlightType ?? 'halogen') === opt.id;
                const label = lang === 'en' ? opt.nameEn : opt.name;
                return (
                  <div key={opt.id} className="comic-card flex flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-4 w-4 rounded-full border-2 border-slate-950 shadow-[0_0_8px_rgba(255,255,255,0.5)]"
                            style={{ backgroundColor: opt.swatch }}
                          />
                          <h3 className="font-comic text-lg tracking-wide text-white">
                            {label}
                          </h3>
                        </div>
                        <span className="font-mono text-sm font-black text-emerald-400">
                          {opt.price} €
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{lang === 'en' ? opt.descEn : opt.desc}</p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewLight(previewLight === opt.id ? null : opt.id)}
                        className={`comic-btn flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-black ${
                          previewLight === opt.id
                            ? 'bg-pink-400 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tx('Esikatsele', 'Preview')}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isCurrent || money < opt.price}
                        onClick={() => {
                          const ok = applyCarCosmetic(
                            activeCar.instanceId,
                            { headlightType: opt.id },
                            opt.price,
                            label
                          );
                          if (ok) setPreviewLight(null);
                        }}
                        className="comic-btn min-h-[42px] flex-1 rounded-xl bg-yellow-300 px-3 py-2 text-xs font-black text-slate-950 hover:bg-yellow-200 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {isCurrent
                          ? tx('✓ Asennettu', '✓ Installed')
                          : tx(`Vaihda valot (${opt.price} €)`, `Install Lights (${opt.price} €)`)}
                      </button>
                    </div>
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
