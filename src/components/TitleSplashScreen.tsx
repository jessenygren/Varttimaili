import { Car, Flag, Gauge, Play, Settings, Wrench } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';

export function TitleSplashScreen({ onStart }: { onStart: () => void }) {
  const { t, tx } = useI18n();
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);

  const handleStartClick = () => {
    audioEngine.unlock();
    audioEngine.playTreeBeep('green');
    onStart();
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-4 py-7 text-white select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #232834 0%, #11141c 48%, #05070b 100%)',
      }}
    >
      {/* Top Bar: Location Badge + Settings Button */}
      <div className="relative z-10 flex w-full max-w-4xl items-center justify-between gap-2">
        <div className="w-11 shrink-0" />
        <div className="flex items-center gap-2 rounded-full border-2 border-slate-950 bg-slate-950/85 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-amber-300 shadow-[3px_3px_0_#020617]">
          <Flag className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          <span>Lahti • Vesivehmaa 402 m • Nelostie E75</span>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.playUiClick('button');
            setSettingsOpen(true);
          }}
          aria-label={t('settings')}
          title={t('settings')}
          className="comic-btn flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-800/90 px-3 text-xs font-black text-amber-300 hover:bg-amber-400 hover:text-slate-950"
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t('settings')}</span>
        </button>
      </div>

      {/* Centerpiece VARTTIMAILI Logo & Static CTA */}
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
        <div className="mb-1.5 inline-flex items-center gap-2 rounded-lg border-2 border-slate-950 bg-red-600 px-3 py-0.5 text-xs font-black uppercase tracking-[0.25em] text-white shadow-[3px_3px_0_#020617]">
          {tx('Kiihdytysajopeli', 'Drag Racing Game')} • v0.7 Beta
        </div>

        <h1
          className="font-comic text-7xl leading-none tracking-wider text-transparent sm:text-8xl md:text-9xl"
          style={{
            backgroundImage:
              'linear-gradient(180deg, #fef08a 0%, #fbbf24 45%, #f97316 82%, #dc2626 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextStroke: '3px #020617',
            filter: 'drop-shadow(0 8px 0 #020617)',
          }}
        >
          VARTTIMAILI
        </h1>

        <p className="mt-4 max-w-lg rounded-2xl border-2 border-slate-950 bg-slate-950/80 px-5 py-3 text-xs font-bold leading-relaxed text-slate-100 shadow-[4px_4px_0_#020617] sm:text-sm">
          {tx(
            'Lahden katuautokulttuurista ammentava kiihdytysajopeli. Osta ja viritä autoja, elä katuautounelmaa ja raivaa tiesi voittajaksi varttimaililla.',
            'Drag racing game straight from Lahti street car culture. Buy and tune cars, live the grease-monkey dream and blast your way to the top of the quarter mile.'
          )}
        </p>

        <button
          type="button"
          onClick={handleStartClick}
          className="comic-btn mt-6 flex min-h-[60px] items-center gap-3 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 px-10 py-3.5 font-comic text-3xl tracking-widest text-slate-950 transition hover:scale-105 hover:brightness-110 active:scale-95"
        >
          <Play className="h-7 w-7 fill-slate-950" aria-hidden="true" />
          <span>{tx('ALOITA PELI', 'START GAME')}</span>
        </button>
      </div>

      {/* Bottom Feature Pills */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 text-[11px] font-black text-slate-100">
        <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-slate-950/85 px-3 py-1.5 shadow-[2px_2px_0_#020617]">
          <Car className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          {tx('Klassikkoautot & sähköautot', 'Classic beaters & electric rockets')}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-slate-950/85 px-3 py-1.5 shadow-[2px_2px_0_#020617]">
          <Wrench className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
          {tx('Viritys, koneistus & dyno', 'Tuning, machining & dyno')}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-slate-950/85 px-3 py-1.5 shadow-[2px_2px_0_#020617]">
          <Gauge className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          {tx('Vesivehmaa 402m & E75 Motari', 'Vesivehmaa 402m & E75 Highway')}
        </span>
      </div>
    </div>
  );
}
