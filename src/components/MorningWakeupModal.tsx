import { useEffect, useRef } from 'react';
import { CloudRain, Moon, Sparkles, Sun } from 'lucide-react';
import { getCalendarDateInfo } from '../data/calendar';
import { WEATHER_DATA } from '../data/world';
import { useGameStore } from '../store/useGameStore';

export function MorningWakeupModal() {
  const popup = useGameStore((s) => s.morningPopup);
  const dismissMorningPopup = useGameStore((s) => s.dismissMorningPopup);
  const seasonEndDay = useGameStore((s) => s.seasonEndDay);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (popup && !dialog.open) {
      dialog.showModal();
    } else if (!popup && dialog.open) {
      dialog.close();
    }
  }, [popup]);

  if (!popup) return null;

  const dateInfo = getCalendarDateInfo(popup.day);
  const weatherInfo = WEATHER_DATA[popup.weather];
  const daysLeft = Math.max(0, (seasonEndDay || popup.day + 20) - popup.day);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="morning-wakeup-title"
      onCancel={(e) => {
        e.preventDefault();
        dismissMorningPopup();
      }}
      className="m-auto w-[min(92vw,420px)] overflow-hidden rounded-3xl border-[4px] border-slate-950 bg-[#181f2e] p-0 text-slate-100 shadow-[8px_8px_0_#020617]"
    >
      {/* Golden Sunrise Header with Illustrated Cartoon Rooster */}
      <div className="relative overflow-hidden border-b-[4px] border-slate-950 bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 px-5 pb-4 pt-5 text-center text-slate-950">
        {/* Subtle rotating sunbeams */}
        <svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="fx-spin-slow pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 opacity-30"
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <polygon
              key={i}
              points="120,120 108,0 132,0"
              fill="#ffffff"
              transform={`rotate(${i * 30} 120 120)`}
            />
          ))}
        </svg>

        {/* Illustrated Comic-Book Rooster (Kukko) Medallion matching game art style */}
        <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-full border-[3.5px] border-slate-950 bg-sky-200 shadow-[4px_4px_0_#020617]">
          <img
            src="/scenes/kukko_aamu.jpg"
            alt="Kukkokiekuu — Aamukukko"
            className="h-full w-full object-cover object-center"
          />
        </div>

        <div className="relative mt-2.5 inline-block rounded-lg border-2 border-slate-950 bg-slate-950 px-3 py-0.5 text-[11px] font-black uppercase tracking-widest text-amber-300">
          Kukkokiekuu! • Päivä {popup.day}
        </div>

        <h1
          id="morning-wakeup-title"
          className="relative mt-1.5 font-comic text-4xl leading-none tracking-wider text-slate-950 sm:text-5xl"
          style={{ textShadow: '2px 2px 0 rgba(255,255,255,0.65)' }}
        >
          HUOMENTA! {dateInfo.fullLabel}
        </h1>
      </div>

      {/* Morning Briefing Body */}
      <div className="space-y-3 p-4">
        {/* Weather + Season Countdown Row */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="comic-panel flex items-center gap-2 px-3 py-2">
            {popup.weather === 'sunny' && <Sun className="h-5 w-5 shrink-0 text-amber-400" />}
            {popup.weather === 'cool_evening' && <Moon className="h-5 w-5 shrink-0 text-sky-300" />}
            {popup.weather === 'windy_damp' && (
              <CloudRain className="h-5 w-5 shrink-0 text-slate-300" />
            )}
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-400">Päivän sää</div>
              <div className="font-black text-white">
                {weatherInfo.label} {weatherInfo.tempC}°C
              </div>
            </div>
          </div>

          <div className="comic-panel flex items-center gap-2 px-3 py-2">
            <Sparkles className="h-5 w-5 shrink-0 text-purple-400" aria-hidden="true" />
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-400">Kausiaikaa</div>
              <div
                className={`font-mono font-black ${
                  daysLeft <= 3 ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {daysLeft === 0 ? 'VIIM. PÄIVÄ!' : `${daysLeft} pv jäljellä`}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic morning news (arrived packages, sales, today's event, shift pay) */}
        {popup.summaryLines.length > 0 && (
          <div className="space-y-1.5 rounded-xl border-2 border-slate-800 bg-slate-900/90 p-3 text-xs font-bold text-slate-200">
            {popup.summaryLines.map((line, i) => (
              <div key={i} className="flex items-start gap-1.5">
                <span className="text-amber-400">★</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          autoFocus
          onClick={() => dismissMorningPopup()}
          className="comic-btn min-h-[48px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
        >
          Aloita uusi päivä! ☀️
        </button>
      </div>
    </dialog>
  );
}
