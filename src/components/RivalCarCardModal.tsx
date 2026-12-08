import { Gauge, ShieldAlert, Wrench, X, Zap } from 'lucide-react';
import { getCarModel } from '../data/cars';
import { computeCarRating } from '../engine/carRating';
import { DATA_TRANSLATIONS_EN } from '../i18n/dataTranslationsEn';
import { useI18n } from '../i18n/translations';
import { CarClassBadge } from './CarClassBadge';
import { CarSideArt } from './art/CarSideArt';

const COUNTRY_NAME_EN: Record<string, string> = {
  Japani: 'Japan',
  Saksa: 'Germany',
  USA: 'USA',
  Ruotsi: 'Sweden',
  Italia: 'Italy',
  Ranska: 'France',
  'Iso-Britannia': 'UK',
  Neuvostoliitto: 'USSR',
  'Etelä-Korea': 'South Korea',
  Kiina: 'China',
};

export interface RivalCardData {
  driverName: string;
  tagline?: string;
  carModelId: string;
  carName: string;
  color: string;
  hp: number;
  targetEt: number;
  targetTrapKmh: number;
  tuningSummary?: string[];
}

export function RivalCarCardModal({
  rival,
  onClose,
}: {
  rival: RivalCardData | null;
  onClose: () => void;
}) {
  const { lang, tx } = useI18n();
  if (!rival) return null;
  const model = getCarModel(rival.carModelId);
  const countryLabel = lang === 'en' ? (COUNTRY_NAME_EN[model.country] ?? model.country) : model.country;
  const rating = computeCarRating({
    hp: rival.hp,
    weightKg: model.baseWeightKg,
    grip: model.baseGrip + 0.12,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-slate-700 bg-slate-900 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
              {tx('Haastajan autokortti', 'Rival Car Card')}
            </div>
            <h3 className="font-comic text-xl tracking-wide text-white">{rival.driverName}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
            aria-label={tx('Sulje', 'Close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4">
          <div className="relative flex flex-col items-center rounded-xl border border-slate-800 bg-gradient-to-b from-slate-800/70 to-slate-950 p-3">
            <div className="absolute right-2.5 top-2.5">
              <CarClassBadge carClass={rating.carClass} pi={rating.pi} size="sm" />
            </div>
            <CarSideArt
              modelId={model.id}
              color={rival.color}
              className="h-24 w-64"
            />
            <div className="mt-1 text-center font-black text-white">
              {rival.carName} ({model.year})
            </div>
            <div className="text-xs text-slate-400">
              {countryLabel} • {model.drivetrain} •{' '}
              {model.engineType === 'electric'
                ? tx('⚡ Sähkömoottori', '⚡ Electric Motor')
                : model.engineType.toUpperCase()}
            </div>
          </div>

          {rival.tagline && (
            <p className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs italic text-slate-300">
              "{rival.tagline}"
            </p>
          )}

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-amber-400">
                <Zap className="h-3 w-3" /> {tx('Teho', 'Power')}
              </div>
              <div className="mt-0.5 font-mono text-base font-black text-white">
                ~{rival.hp} {tx('hv', 'hp')}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-sky-400">
                <Gauge className="h-3 w-3" /> {tx('Arvio ET', 'Est. ET')}
              </div>
              <div className="mt-0.5 font-mono text-base font-black text-sky-300">
                {rival.targetEt.toFixed(2)} s
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase text-emerald-400">
                <ShieldAlert className="h-3 w-3" /> {tx('Loppu', 'Trap')}
              </div>
              <div className="mt-0.5 font-mono text-base font-black text-emerald-300">
                {rival.targetTrapKmh} km/h
              </div>
            </div>
          </div>

          {rival.tuningSummary && rival.tuningSummary.length > 0 && (
            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-300">
                <Wrench className="h-3.5 w-3.5 text-amber-400" />{' '}
                {tx('Asennetut viritykset', 'Installed Upgrades')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {rival.tuningSummary.map((item, idx) => (
                  <span
                    key={idx}
                    className="rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-200"
                  >
                    {lang === 'en' ? (DATA_TRANSLATIONS_EN[item] ?? item) : item}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full rounded-xl bg-amber-400 py-2.5 text-sm font-black uppercase tracking-wider text-slate-950 transition hover:bg-amber-300"
          >
            {tx('Sulje autokortti', 'Close Car Card')}
          </button>
        </div>
      </div>
    </div>
  );
}
