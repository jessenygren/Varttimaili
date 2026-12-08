import { ReactNode } from 'react';
import { ArrowLeft, Settings } from 'lucide-react';
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';

interface LocationShellProps {
  title: string;
  subtitle: string;
  accentColor: string;
  sceneImage: string;
  children: ReactNode;
}

export function LocationShell({
  title,
  subtitle,
  accentColor,
  sceneImage,
  children,
}: LocationShellProps) {
  const setLocation = useGameStore((s) => s.setLocation);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const { t } = useI18n();

  return (
    <div className="animate-view-enter mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-3 py-3 safe-bottom">
      {/* Unified Anime Cel-Shaded Location Header Banner */}
      <div className="comic-card relative overflow-hidden">
        <div className="relative h-36 w-full sm:h-48">
          <img
            src={sceneImage}
            alt={title}
            className="anime-scene-img h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/40 to-transparent" />
          {/* Subtle anime cel diagonal light sheen */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.28) 0%, transparent 28%, transparent 72%, rgba(56,189,248,0.2) 100%)',
            }}
          />

          {/* Top Floating Controls: Back to Map + Settings */}
          <button
            type="button"
            onClick={() => setLocation('map')}
            className="comic-btn absolute left-3 top-3 flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            <ArrowLeft className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            <span>{t('backToMap')}</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t('settings')}
            title={t('settings')}
            className="comic-btn absolute right-3 top-3 flex h-[44px] w-[44px] items-center justify-center rounded-xl bg-slate-900/90 text-amber-300 hover:bg-slate-800 hover:text-white"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Bottom Title Plaque */}
          <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-3.5 w-3.5 rounded-full border-2 border-slate-950"
                style={{ backgroundColor: accentColor }}
              />
              <h1
                className="font-comic text-2xl tracking-wider text-white sm:text-3xl"
                style={{ textShadow: '2px 2px 0 #020617' }}
              >
                {title}
              </h1>
            </div>
            <p className="mt-0.5 text-xs font-bold text-amber-200/95 sm:text-sm">{subtitle}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}
