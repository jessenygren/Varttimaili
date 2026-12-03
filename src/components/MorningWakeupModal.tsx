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

        {/* Custom Comic Cartoon Rooster (Kukko) SVG */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border-[3.5px] border-slate-950 bg-sky-200 shadow-[4px_4px_0_#020617]">
          <svg viewBox="0 0 100 100" className="h-20 w-20" aria-hidden="true">
            {/* Rising sun behind rooster */}
            <circle cx="76" cy="24" r="14" fill="#fde047" stroke="#020617" strokeWidth="2.5" />
            {/* Tail feathers */}
            <path
              d="M 28 62 C 12 52 10 34 22 28 C 20 40 26 46 34 52 Z"
              fill="#0f766e"
              stroke="#020617"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M 26 68 C 12 64 8 50 18 44 C 20 52 24 58 32 62 Z"
              fill="#15803d"
              stroke="#020617"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Body */}
            <ellipse cx="47" cy="64" rx="22" ry="18" fill="#f8fafc" stroke="#020617" strokeWidth="3" />
            {/* Wing */}
            <path
              d="M 38 58 Q 52 54 58 68 Q 44 74 36 66 Z"
              fill="#f59e0b"
              stroke="#020617"
              strokeWidth="2.4"
            />
            {/* Neck & Head */}
            <path
              d="M 54 56 Q 58 34 68 32 Q 78 32 76 46 Q 74 58 62 62 Z"
              fill="#f8fafc"
              stroke="#020617"
              strokeWidth="3"
            />
            {/* Red Comb (Heltta) */}
            <path
              d="M 56 32 C 54 21 63 19 65 26 C 68 18 76 20 74 29 C 78 24 83 28 77 34 Z"
              fill="#ef4444"
              stroke="#020617"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Beak open crowing! */}
            <polygon points="75,38 92,35 76,43" fill="#f59e0b" stroke="#020617" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="75,43 89,48 74,47" fill="#d97706" stroke="#020617" strokeWidth="2.2" strokeLinejoin="round" />
            {/* Red Wattle */}
            <ellipse cx="73" cy="51" rx="4.2" ry="5.5" fill="#dc2626" stroke="#020617" strokeWidth="2.2" />
            {/* Eye */}
            <circle cx="67" cy="39" r="2.8" fill="#020617" />
            <circle cx="68" cy="38" r="0.9" fill="#ffffff" />
            {/* Legs */}
            <line x1="44" y1="81" x2="44" y2="91" stroke="#d97706" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="54" y1="81" x2="54" y2="91" stroke="#d97706" strokeWidth="3.2" strokeLinecap="round" />
            {/* Musical note */}
            <text x="82" y="25" fontSize="14" fontWeight="900" fill="#020617">
              ♪
            </text>
          </svg>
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
