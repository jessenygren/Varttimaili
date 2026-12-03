import { CAR_CLASS_META, CarClassLetter } from '../engine/carRating';

interface CarClassBadgeProps {
  carClass: CarClassLetter;
  pi: number;
  size?: 'xs' | 'sm' | 'md';
  showHpPerTon?: number;
}

/**
 * Forza-style split performance rating badge: [ B | 642 ]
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

  const piSize =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[10px]'
      : size === 'md'
        ? 'px-2.5 py-1 text-sm'
        : 'px-2 py-0.5 text-xs';

  return (
    <span
      title={`Luokka ${carClass} (${meta.label}) • PI ${pi}${showHpPerTon ? ` • ${showHpPerTon} hv/t` : ''}`}
      className="inline-flex items-stretch overflow-hidden rounded-md border-2 border-slate-950 font-mono font-black leading-none shadow-[2px_2px_0_#020617]"
    >
      <span
        className={`flex items-center justify-center ${letterSize}`}
        style={{ backgroundColor: meta.colorBg, color: meta.colorText }}
      >
        {carClass}
      </span>
      <span className={`flex items-center justify-center bg-slate-100 text-slate-950 ${piSize}`}>
        {pi}
      </span>
      {showHpPerTon !== undefined && (
        <span className="hidden items-center bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 sm:flex">
          {showHpPerTon} hv/t
        </span>
      )}
    </span>
  );
}
