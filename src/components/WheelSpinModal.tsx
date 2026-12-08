import { useState } from 'react';
import { Gift, Sparkles, Trophy, X } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';

export interface WheelSegment {
  id: string;
  label: string;
  shortLabel: string;
  shortLabelEn: string;
  tier: 'part' | 'cash_mid' | 'basic_car' | 'jackpot' | 'ultra_rare';
  color: string;
  weight: number;
}

export const WHEEL_SEGMENTS: WheelSegment[] = [
  {
    id: 'part_1',
    label: 'Laatuosa varastoon!',
    shortLabel: '🔧 LAATUOSA',
    shortLabelEn: '🔧 QUALITY PART',
    tier: 'part',
    color: '#0284c7',
    weight: 30,
  },
  {
    id: 'cash_mid_1',
    label: 'Keskikokoinen rahapotti (3 500 €)',
    shortLabel: '💵 3 500 €',
    shortLabelEn: '💵 €3,500',
    tier: 'cash_mid',
    color: '#059669',
    weight: 22,
  },
  {
    id: 'part_2',
    label: 'Kilpaosa varastoon!',
    shortLabel: '⚙️ KILPAOSA',
    shortLabelEn: '⚙️ RACE PART',
    tier: 'part',
    color: '#2563eb',
    weight: 20,
  },
  {
    id: 'basic_car',
    label: 'Perusauto talliin (+1 tallipaikka!)',
    shortLabel: '🚗 PERUSAUTO',
    shortLabelEn: '🚗 BASE CAR',
    tier: 'basic_car',
    color: '#7c3aed',
    weight: 14,
  },
  {
    id: 'cash_mid_2',
    label: 'Rahapotti (5 000 €)',
    shortLabel: '💶 5 000 €',
    shortLabelEn: '💶 €5,000',
    tier: 'cash_mid',
    color: '#16a34a',
    weight: 8,
  },
  {
    id: 'jackpot',
    label: 'ISO JACKPOT (15 000 €)!',
    shortLabel: '💰 15 000 €',
    shortLabelEn: '💰 €15,000',
    tier: 'jackpot',
    color: '#d97706',
    weight: 4.5,
  },
  {
    id: 'ultra_rare',
    label: 'SUPERHARVINAINEN AUTO (+1 tallipaikka!)',
    shortLabel: '🌟 SUPERAUTO',
    shortLabelEn: '🌟 SUPERCAR',
    tier: 'ultra_rare',
    color: '#dc2626',
    weight: 1.5,
  },
];

function pickWeightedSegmentIndex(): number {
  const total = WHEEL_SEGMENTS.reduce((sum, s) => sum + s.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < WHEEL_SEGMENTS.length; i++) {
    r -= WHEEL_SEGMENTS[i].weight;
    if (r <= 0) return i;
  }
  return 0;
}

export function WheelSpinModal() {
  const { lang, tx } = useI18n();
  const pendingWheelSpins = useGameStore((s) => s.pendingWheelSpins);
  const claimWheelSpinReward = useGameStore((s) => s.claimWheelSpinReward);

  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonText, setWonText] = useState<string | null>(null);

  if (pendingWheelSpins <= 0 && !wonText) return null;

  const segCount = WHEEL_SEGMENTS.length;
  const segAngle = 360 / segCount;

  const handleSpin = () => {
    if (spinning || pendingWheelSpins <= 0) return;
    audioEngine.unlock();
    setSpinning(true);
    setWonText(null);

    const winnerIdx = pickWeightedSegmentIndex();
    const winnerSeg = WHEEL_SEGMENTS[winnerIdx];
    // Pointer is at top (0 deg). Center of winnerIdx is winnerIdx * segAngle + segAngle / 2.
    const targetOffset = 360 - (winnerIdx * segAngle + segAngle / 2);
    const extraSpins = 5 * 360;
    const nextRot = rotation - (rotation % 360) + extraSpins + targetOffset;
    setRotation(nextRot);

    // Audible ticks during deceleration
    const tickTimes = [100, 220, 360, 520, 720, 960, 1250, 1600, 2000, 2500, 3100, 3800];
    tickTimes.forEach((ms) => {
      window.setTimeout(() => audioEngine.playShiftClunk(false), ms);
    });

    window.setTimeout(() => {
      const rewardMsg = claimWheelSpinReward(winnerSeg.tier);
      audioEngine.playCashRegisterSfx();
      setWonText(rewardMsg);
      setSpinning(false);
    }, 4300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border-2 border-amber-400/70 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 p-5 text-white shadow-[0_0_50px_rgba(250,204,21,0.25)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-400" />
            <div>
              <h2 className="font-comic text-2xl tracking-wider text-amber-300">
                {tx('ONNENPYÖRÄ!', 'WHEEL OF FORTUNE!')}
              </h2>
              <div className="text-[11px] font-bold text-slate-400">
                {tx('Pyöräytyksiä jäljellä', 'Spins left')}:{' '}
                <span className="text-amber-300">{pendingWheelSpins}</span>
              </div>
            </div>
          </div>
          {!spinning && (
            <button
              type="button"
              onClick={() => setWonText(null)}
              className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
              aria-label={tx('Sulje', 'Close')}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Wheel Container */}
        <div className="relative mx-auto my-5 flex h-64 w-64 items-center justify-center">
          {/* Top Pointer */}
          <div className="absolute -top-3 left-1/2 z-20 -translate-x-1/2">
            <div className="h-0 w-0 border-l-[12px] border-r-[12px] border-t-[22px] border-l-transparent border-r-transparent border-t-yellow-300 drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)]" />
          </div>

          <div
            className="h-64 w-64 rounded-full border-4 border-amber-300 shadow-[0_0_30px_rgba(250,204,21,0.35)]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 4.2s cubic-bezier(0.15, 0.85, 0.2, 1)' : 'none',
            }}
          >
            <svg viewBox="0 0 200 200" className="h-full w-full">
              {WHEEL_SEGMENTS.map((seg, i) => {
                const startRad = ((i * segAngle - 90) * Math.PI) / 180;
                const endRad = (((i + 1) * segAngle - 90) * Math.PI) / 180;
                const x1 = 100 + 98 * Math.cos(startRad);
                const y1 = 100 + 98 * Math.sin(startRad);
                const x2 = 100 + 98 * Math.cos(endRad);
                const y2 = 100 + 98 * Math.sin(endRad);
                const midAngle = i * segAngle + segAngle / 2;
                return (
                  <g key={seg.id}>
                    <path
                      d={`M100,100 L${x1},${y1} A98,98 0 0,1 ${x2},${y2} Z`}
                      fill={seg.color}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <text
                      x="100"
                      y="32"
                      fill="#ffffff"
                      fontSize="8.5"
                      fontWeight="900"
                      textAnchor="middle"
                      transform={`rotate(${midAngle}, 100, 100)`}
                    >
                      {lang === 'en' ? seg.shortLabelEn : seg.shortLabel}
                    </text>
                  </g>
                );
              })}
              <circle cx="100" cy="100" r="18" fill="#0f172a" stroke="#facc15" strokeWidth="3" />
              <text x="100" y="104" fill="#facc15" fontSize="11" fontWeight="900" textAnchor="middle">
                ★
              </text>
            </svg>
          </div>
        </div>

        {wonText && (
          <div className="mb-3 rounded-xl border border-emerald-400/50 bg-emerald-950/60 p-3 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-black uppercase text-emerald-300">
              <Sparkles className="h-4 w-4" /> {tx('Palkinto voitettu!', 'Prize Won!')}
            </div>
            <div className="mt-1 text-sm font-bold text-white">{wonText}</div>
          </div>
        )}

        {pendingWheelSpins > 0 ? (
          <button
            type="button"
            disabled={spinning}
            onClick={handleSpin}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 py-3 font-comic text-xl tracking-wider text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
          >
            <Gift className="h-5 w-5" />
            {spinning
              ? tx('PYÖRII...', 'SPINNING...')
              : tx('PYÖRÄYTÄ ONNENPYÖRÄÄ!', 'SPIN THE WHEEL!')}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setWonText(null)}
            className="w-full rounded-2xl bg-emerald-500 py-3 text-sm font-black uppercase tracking-wider text-slate-950 hover:bg-emerald-400"
          >
            {tx('Hienoa! Jatka peliä', 'Awesome! Continue')}
          </button>
        )}
      </div>
    </div>
  );
}
