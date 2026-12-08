import { CAR_CLASS_META, CarClassLetter } from '../engine/carRating';

interface CarClassBadgeProps {
  carClass: CarClassLetter;
  pi: number;
  size?: 'xs' | 'sm' | 'md';
  showHpPerTon?: number;
}

/**
 * Original Varttimaili pastel class pill badge: ( S • 9 )
 */
export function CarClassBadge({
  carClass,
  pi,
  size = 'sm',
  showHpPerTon,
}: CarClassBadgeProps) {
  const meta = CAR_CLASS_META[carClass];

  const letterSize =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[10px]'
      : size === 'md'
        ? 'px-2.5 py-1 text-sm'
        : 'px-2 py-0.5 text-xs';

  const ratingSize =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[10px]'
      : size === 'md'
        ? 'px-2 py-1 text-xs'
        : 'px-1.5 py-0.5 text-[11px]';

  return (
    <span
      title={`Luokka ${carClass} ${pi}/10 (${meta.label})${showHpPerTon ? ` • ${showHpPerTon} hv/t` : ''}`}
      className="inline-flex items-center overflow-hidden rounded-full border-2 border-slate-950 bg-slate-900 font-mono font-black leading-none shadow-[2px_2px_0_#020617]"
    >
      <span
        className={`flex items-center justify-center rounded-l-full ${letterSize}`}
        style={{ backgroundColor: meta.colorBg, color: meta.colorText }}
      >
        {carClass}
      </span>
      <span
        className={`flex items-center justify-center ${ratingSize}`}
        style={{ color: meta.colorBg }}
      >
        {pi}
      </span>
      {showHpPerTon !== undefined && (
        <span className="hidden items-center border-l border-slate-700 bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-slate-300 sm:flex">
          {showHpPerTon} hv/t
        </span>
      )}
    </span>
  );
}
