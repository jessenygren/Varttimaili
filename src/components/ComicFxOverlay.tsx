import { useEffect, useState } from 'react';
import { subscribeUiFx, UiFxEvent, UiFxKind } from '../engine/uiFx';

interface FxTheme {
  bg: string;
  text: string;
  ring: string;
  emoji: string;
  particles: string[];
  durationMs: number;
}

const FX_THEMES: Record<UiFxKind, FxTheme> = {
  sleep: {
    bg: '#fbbf24',
    text: '#020617',
    ring: '#fef08a',
    emoji: '🐓☀️',
    particles: ['☀️', '✨', '🌤️', '🐓', '✨', '☀️'],
    durationMs: 1850,
  },
  eat: {
    bg: '#f97316',
    text: '#020617',
    ring: '#fed7aa',
    emoji: '🍔',
    particles: ['🍟', '✨', '🔥', '🍔', '✨', '😋'],
    durationMs: 1250,
  },
  drink_beer: {
    bg: '#f59e0b',
    text: '#020617',
    ring: '#fef08a',
    emoji: '🍺',
    particles: ['🫧', '🍺', '✨', '🫧', '🍻', '🫧'],
    durationMs: 1300,
  },
  drink_coffee: {
    bg: '#d97706',
    text: '#ffffff',
    ring: '#fde68a',
    emoji: '☕',
    particles: ['♨️', '☕', '✨', '♨️', '⚡', '✨'],
    durationMs: 1200,
  },
  sauna: {
    bg: '#ef4444',
    text: '#ffffff',
    ring: '#fecaca',
    emoji: '🧖🔥',
    particles: ['💨', '☁️', '🔥', '💨', '☁️', '💧'],
    durationMs: 1500,
  },
  wrench: {
    bg: '#38bdf8',
    text: '#020617',
    ring: '#bae6fd',
    emoji: '🔧',
    particles: ['⚡', '⚙️', '✨', '🔩', '🔧', '⚡'],
    durationMs: 1200,
  },
  paint: {
    bg: '#a855f7',
    text: '#ffffff',
    ring: '#e9d5ff',
    emoji: '🎨',
    particles: ['💧', '✨', '🎨', '💥', '✨', '💧'],
    durationMs: 1300,
  },
  fuel: {
    bg: '#10b981',
    text: '#020617',
    ring: '#a7f3d0',
    emoji: '⛽',
    particles: ['⛽', '💧', '⚡', '✨', '💧', '🏁'],
    durationMs: 1250,
  },
  cash: {
    bg: '#22c55e',
    text: '#020617',
    ring: '#bbf7d0',
    emoji: '💶',
    particles: ['💶', '🪙', '✨', '💶', '🪙', '✨'],
    durationMs: 1300,
  },
  magazine: {
    bg: '#eab308',
    text: '#020617',
    ring: '#fef08a',
    emoji: '📰',
    particles: ['📰', '🎟️', '✨', '🔥', '✨', '🗞️'],
    durationMs: 1400,
  },
  cruising: {
    bg: '#ec4899',
    text: '#ffffff',
    ring: '#fbcfe8',
    emoji: '🚘✨',
    particles: ['✨', '📸', '🏁', '🚘', '✨', '🔥'],
    durationMs: 1400,
  },
};

export function ComicFxOverlay() {
  const [activeFx, setActiveFx] = useState<UiFxEvent | null>(null);

  useEffect(() => {
    let timeoutId: number | null = null;
    const unsubscribe = subscribeUiFx((evt) => {
      setActiveFx(evt);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      const duration = FX_THEMES[evt.kind]?.durationMs ?? 1300;
      timeoutId = window.setTimeout(() => {
        setActiveFx((curr) => (curr?.id === evt.id ? null : curr));
      }, duration);
    });
    return () => {
      unsubscribe();
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, []);

  if (!activeFx) return null;

  const theme = FX_THEMES[activeFx.kind];
  const badgeBg = activeFx.accentColor ?? theme.bg;
  const isSunrise = activeFx.kind === 'sleep';
  const isSauna = activeFx.kind === 'sauna';

  return (
    <div
      key={activeFx.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden"
    >
      {/* Fullscreen atmospheric flash for Morning Sunrise or Sauna Steam */}
      {isSunrise && (
        <div
          className="fx-sunrise-bg absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(254, 240, 138, 0.72) 0%, rgba(251, 146, 60, 0.36) 42%, rgba(15, 23, 42, 0.08) 80%)',
          }}
        />
      )}
      {isSauna && (
        <div
          className="fx-sunrise-bg absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 60%, rgba(248, 250, 252, 0.45) 0%, rgba(239, 68, 68, 0.18) 50%, transparent 80%)',
          }}
        />
      )}

      {/* Center Comic Starburst Pop */}
      <div className="fx-comic-pop relative flex flex-col items-center">
        {/* Spinning comic sunbeams behind Sunrise */}
        {isSunrise && (
          <svg
            viewBox="0 0 220 220"
            className="fx-spin-slow absolute -inset-16 h-[320px] w-[320px] opacity-80"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <polygon
                key={idx}
                points="110,110 98,6 122,6"
                fill="#fef08a"
                transform={`rotate(${idx * 30} 110 110)`}
              />
            ))}
          </svg>
        )}

        {/* Flying Comic Particles */}
        <div className="absolute inset-0 flex items-center justify-center">
          {theme.particles.map((symbol, idx) => {
            const angle = (idx / theme.particles.length) * Math.PI * 2 - Math.PI / 2;
            const dist = isSunrise ? 115 : 88;
            const tx = Math.round(Math.cos(angle) * dist);
            const ty = Math.round(Math.sin(angle) * dist) - (isSauna ? 30 : 0);
            return (
              <span
                key={idx}
                className="fx-particle absolute text-2xl sm:text-3xl"
                style={
                  {
                    '--tx': `${tx}px`,
                    '--ty': `${ty}px`,
                    animationDelay: `${idx * 35}ms`,
                  } as React.CSSProperties
                }
              >
                {symbol}
              </span>
            );
          })}
        </div>

        {/* Main Comic Starburst Card */}
        <div
          className="relative flex flex-col items-center rounded-3xl border-[4px] border-slate-950 px-7 py-4 text-center shadow-[7px_7px_0_#020617]"
          style={{
            backgroundColor: badgeBg,
            color: theme.text,
            transform: 'rotate(-2.5deg)',
          }}
        >
          <div className="text-4xl leading-none drop-shadow-[2px_2px_0_rgba(2,6,23,0.45)] sm:text-5xl">
            {theme.emoji}
          </div>
          <div
            className="font-comic mt-1 text-4xl tracking-wider sm:text-5xl"
            style={{
              textShadow:
                theme.text === '#ffffff'
                  ? '3px 3px 0 #020617'
                  : '2px 2px 0 rgba(255,255,255,0.55)',
            }}
          >
            {activeFx.title}
          </div>
          {activeFx.subtitle && (
            <div className="mt-1 rounded-lg border-2 border-slate-950 bg-slate-950 px-3 py-0.5 text-xs font-black tracking-wide text-amber-300 sm:text-sm">
              {activeFx.subtitle}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
