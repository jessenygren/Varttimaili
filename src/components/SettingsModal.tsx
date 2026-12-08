import { Globe, Settings, Vibrate, Volume2, VolumeX, X } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';

export function SettingsModal() {
  const open = useGameStore((s) => s.settingsOpen);
  const setOpen = useGameStore((s) => s.setSettingsOpen);
  const language = useGameStore((s) => s.language);
  const setLanguage = useGameStore((s) => s.setLanguage);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const sfxVolume = useGameStore((s) => s.sfxVolume);
  const setSfxVolume = useGameStore((s) => s.setSfxVolume);
  const screenShakeEnabled = useGameStore((s) => s.screenShakeEnabled);
  const setScreenShakeEnabled = useGameStore((s) => s.setScreenShakeEnabled);

  const { t } = useI18n();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm animate-view-enter"
      onClick={() => setOpen(false)}
    >
      <div
        className="anime-modal w-full max-w-md overflow-hidden rounded-2xl border-[3px] border-slate-950 bg-[#151c2c] text-white shadow-[6px_6px_0_#020617]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hazard-strip h-1.5 w-full" />
        <div className="flex items-center justify-between border-b-2 border-slate-950 bg-slate-900/90 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 bg-amber-400 text-slate-950 shadow-[2px_2px_0_#020617]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-comic text-xl tracking-wider text-amber-300">
                {t('settingsTitle')}
              </h2>
              <p className="text-[11px] font-bold text-slate-400">{t('settingsSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t('close')}
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-red-500 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          {/* Language Selector: Suomi / English (Rallienglanti) */}
          <div className="rounded-xl border-2 border-slate-950 bg-slate-900/80 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-sky-300">
              <Globe className="h-4 w-4" />
              <span>{t('languageLabel')}</span>
            </div>
            <div className="grid grid-cols-2 gap-2" data-no-translate="true">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setLanguage('fi');
                }}
                className={`min-h-[46px] rounded-xl border-2 border-slate-950 px-3 py-2 text-xs font-black transition ${
                  language === 'fi'
                    ? 'bg-amber-400 text-slate-950 shadow-[2px_2px_0_#020617]'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t('langFi')}
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUiClick('button');
                  setLanguage('en');
                }}
                className={`min-h-[46px] rounded-xl border-2 border-slate-950 px-3 py-2 text-xs font-black transition ${
                  language === 'en'
                    ? 'bg-amber-400 text-slate-950 shadow-[2px_2px_0_#020617]'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t('langEn')}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">{t('langHint')}</p>
          </div>

          {/* Audio Controls */}
          <div className="space-y-3 rounded-xl border-2 border-slate-950 bg-slate-900/80 p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-300">
                {muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
                <span>{t('audioSection')}</span>
              </span>
              <button
                type="button"
                onClick={() => toggleMute()}
                className={`min-h-[38px] rounded-lg border-2 border-slate-950 px-3 py-1 text-xs font-black ${
                  muted ? 'bg-red-500 text-white' : 'bg-emerald-400 text-slate-950'
                }`}
              >
                {muted ? 'MUTED' : 'ON'}
              </button>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-bold text-slate-300">
                <span>{t('sfxVolume')}</span>
                <span className="font-mono font-black text-amber-300">{sfxVolume} %</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={muted}
                value={sfxVolume}
                onChange={(e) => setSfxVolume(Number(e.target.value))}
                className="telemetry-slider w-full disabled:opacity-40"
              />
            </div>
          </div>

          {/* Visual FX Controls */}
          <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-slate-950 bg-slate-900/80 p-3.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-fuchsia-300">
                <Vibrate className="h-4 w-4" />
                <span>{t('screenShake')}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">{t('screenShakeDesc')}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiClick('button');
                setScreenShakeEnabled(!screenShakeEnabled);
              }}
              className={`min-h-[40px] shrink-0 rounded-lg border-2 border-slate-950 px-3.5 py-1 text-xs font-black ${
                screenShakeEnabled ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {screenShakeEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="comic-btn min-h-[46px] w-full rounded-xl bg-amber-400 py-2.5 text-sm font-black uppercase tracking-wider text-slate-950 hover:bg-amber-300"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
