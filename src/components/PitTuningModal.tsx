import { Gauge, Sliders, X, Zap } from 'lucide-react';
import { WEATHER_DATA } from '../data/world';
import { computeCarSpecs } from '../engine/carSpecs';
import { computeGearShiftCurve, getBaseGearRatios } from '../engine/dragPhysics';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';
import { OwnedCar, WeatherType } from '../types';

const WEATHER_LABEL_EN: Record<WeatherType, string> = {
  sunny: 'Sunny (Dry)',
  cool_evening: 'Cool Evening',
  windy_damp: 'Windy & Damp',
};

export function GearShiftCurveChart({
  car,
}: {
  car: OwnedCar;
}) {
  const { tx } = useI18n();
  const weather = useGameStore((s) => s.weather);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const specs = computeCarSpecs(car, WEATHER_DATA[weather], timeOfDay);
  const isEv = specs.effectiveEngineType === 'electric';
  const fd = isEv ? (car.tuning.evReductionRatio ?? car.tuning.finalDrive) : car.tuning.finalDrive;
  const customRatios = !isEv && car.parts.gearbox !== 'stock' ? car.tuning.gearRatios : undefined;
  const { segments, maxSpeedKmh } = computeGearShiftCurve(specs, fd, customRatios);

  const w = 320;
  const h = 115;
  const padL = 32;
  const padB = 20;
  const padT = 10;
  const padR = 12;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const xFor = (kmh: number) => padL + (kmh / Math.max(120, maxSpeedKmh)) * plotW;
  const yFor = (rpm: number) => padT + plotH - (rpm / Math.max(1000, specs.redlineRpm)) * plotH;
  const colors = ['#f59e0b', '#38bdf8', '#10b981', '#a855f7', '#ec4899', '#ef4444'];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
      <div className="mb-1 flex items-center justify-between text-[10px] font-black uppercase text-slate-400">
        <span>{tx('Vaihtokäyrä (Nopeus vs. RPM)', 'Shift Curve (Speed vs. RPM)')}</span>
        <span className="font-mono text-amber-300">
          {tx('Huiput', 'Top')} ~{maxSpeedKmh} km/h
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-28 w-full">
        {/* Grid lines */}
        <line x1={padL} y1={padT} x2={padL} y2={h - padB} stroke="#334155" strokeWidth="1" />
        <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} stroke="#334155" strokeWidth="1" />
        {/* Redline dashed */}
        <line
          x1={padL}
          y1={yFor(specs.redlineRpm)}
          x2={w - padR}
          y2={yFor(specs.redlineRpm)}
          stroke="#ef4444"
          strokeDasharray="3 3"
          strokeWidth="1"
          opacity="0.6"
        />
        {segments.map((seg, i) => {
          const x1 = xFor(seg.startKmh);
          const y1 = yFor(seg.startRpm);
          const x2 = xFor(seg.endKmh);
          const y2 = yFor(seg.endRpm);
          return (
            <g key={seg.gear}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={colors[i % colors.length]}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <text
                x={x2 - 4}
                y={y2 + 11}
                fill={colors[i % colors.length]}
                fontSize="8"
                fontWeight="900"
                textAnchor="end"
              >
                {seg.gear}. ({seg.endKmh})
              </text>
            </g>
          );
        })}
        <text x={padL - 4} y={padT + 4} fill="#94a3b8" fontSize="7.5" textAnchor="end">
          {Math.round(specs.redlineRpm / 1000)}k
        </text>
        <text x={w - padR} y={h - 5} fill="#94a3b8" fontSize="7.5" textAnchor="end">
          {maxSpeedKmh} km/h
        </text>
      </svg>
    </div>
  );
}

export function RiskBar({
  label,
  risk,
  cond,
}: {
  label: string;
  risk: number;
  cond: number;
}) {
  const { tx } = useI18n();
  const barColor =
    risk >= 65 ? 'bg-red-500' : risk >= 38 ? 'bg-amber-400' : 'bg-emerald-400';
  const textColor =
    risk >= 65 ? 'text-red-400' : risk >= 38 ? 'text-amber-300' : 'text-emerald-300';
  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono">
          <span className="text-slate-400">
            {tx('Kunto', 'Cond.')} {Math.round(cond)}% •{' '}
          </span>
          <span className={textColor}>
            {tx('Riski', 'Risk')} {risk}%
          </span>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full ${barColor} transition-all`} style={{ width: `${risk}%` }} />
      </div>
    </div>
  );
}

export function PitTuningModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { lang, tx } = useI18n();
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const weather = useGameStore((s) => s.weather);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const updateTuning = useGameStore((s) => s.updateTuning);

  if (!open) return null;
  const car = cars.find((c) => c.instanceId === activeCarId);
  if (!car) return null;

  const weatherInfo = WEATHER_DATA[weather];
  const weatherLabel = lang === 'en' ? WEATHER_LABEL_EN[weather] : weatherInfo.label;
  const specs = computeCarSpecs(car, weatherInfo, timeOfDay);
  const isEv = specs.effectiveEngineType === 'electric';
  const isUpgradedGearbox = !isEv && car.parts.gearbox !== 'stock';
  const gearRatios = getBaseGearRatios(specs.gears, car.tuning.gearRatios);
  const [minBar, maxBar] = specs.idealTirePressureRange;
  const inIdealPressure =
    specs.tirePressureBar >= minBar && specs.tirePressureBar <= maxBar;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-amber-400/60 bg-slate-900 p-4 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-comic text-xl tracking-wide text-amber-300">
                {tx('VARIKKOSÄÄDÖT (PIKASÄÄTÖ)', 'PIT SETUP (QUICK TUNE)')}
              </h2>
              <div className="text-[11px] font-bold text-slate-400">
                {weatherLabel} • {specs.hp} {tx('hv', 'hp')} • {tx('Pito', 'Grip')} {specs.grip} •{' '}
                {tx('Arvio ET', 'Est. ET')} {specs.estimatedEt} s
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
            aria-label={tx('Sulje', 'Close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-3">
          {/* Tire Pressure (bar) + ideal range */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>
                {tx('Rengaspaine', 'Tire Pressure')} (
                {specs.tireCategory === 'full_slick'
                  ? tx('Sliksit', 'Slicks')
                  : specs.tireCategory === 'semislick'
                    ? tx('Semisliksit', 'Semi-Slicks')
                    : tx('Katurenkaat', 'Street Tires')}
                )
              </span>
              <span className={`font-mono font-black ${inIdealPressure ? 'text-emerald-400' : 'text-amber-300'}`}>
                {specs.tirePressureBar.toFixed(2)} bar
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={3.0}
              step={0.05}
              value={specs.tirePressureBar}
              onChange={(e) => {
                const bar = Number(e.target.value);
                updateTuning(car.instanceId, {
                  tirePressureBar: bar,
                  tirePressurePsi: Math.round(bar * 14.5038),
                });
              }}
              className="mt-1.5 w-full accent-amber-400"
            />
            <div className="mt-1 flex justify-between text-[10px] font-bold text-slate-400">
              <span>
                {tx('Ihannealue', 'Ideal range')}: {minBar.toFixed(1)}–{maxBar.toFixed(1)} bar
              </span>
              <span className={inIdealPressure ? 'text-emerald-400' : 'text-amber-300'}>
                {inIdealPressure
                  ? tx('✓ Optimaalinen paine', '✓ Optimal pressure')
                  : tx('⚠ Epäoptimaalinen paine', '⚠ Suboptimal pressure')}
              </span>
            </div>
          </div>

          {/* Boost / Launch OR EV Power / Reduction */}
          {isEv ? (
            <div className="space-y-2.5 rounded-xl border border-cyan-500/30 bg-slate-950/70 p-3">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="flex items-center gap-1 text-cyan-300">
                    <Zap className="h-3.5 w-3.5" /> {tx('Sähköteho (EV Power %)', 'EV Power (%)')}
                  </span>
                  <span className="font-mono font-black text-cyan-300">
                    {car.tuning.evPowerPct ?? 100} %
                  </span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={130}
                  step={5}
                  value={car.tuning.evPowerPct ?? 100}
                  onChange={(e) =>
                    updateTuning(car.instanceId, { evPowerPct: Number(e.target.value) })
                  }
                  className="mt-1 w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>{tx('Alennusvaihteen välitys', 'Reduction Gear Ratio')}</span>
                  <span className="font-mono font-black text-amber-300">
                    {(car.tuning.evReductionRatio ?? car.tuning.finalDrive).toFixed(2)} : 1
                  </span>
                </div>
                <input
                  type="range"
                  min={2.2}
                  max={4.8}
                  step={0.05}
                  value={car.tuning.evReductionRatio ?? car.tuning.finalDrive}
                  onChange={(e) =>
                    updateTuning(car.instanceId, {
                      evReductionRatio: Number(e.target.value),
                      finalDrive: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full accent-amber-400"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              {(specs.hasTurbo || specs.hasSupercharger) && (
                <div>
                  <div className="flex justify-between text-xs font-bold">
                    <span>{tx('Ahtopaine (Boost)', 'Boost Pressure')}</span>
                    <span className="font-mono font-black text-amber-300">
                      {car.tuning.boostBar.toFixed(2)} bar
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.6}
                    step={0.05}
                    value={car.tuning.boostBar}
                    onChange={(e) =>
                      updateTuning(car.instanceId, { boostBar: Number(e.target.value) })
                    }
                    className="mt-1 w-full accent-amber-400"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>{tx('Perävälitys (Final Drive)', 'Final Drive Ratio')}</span>
                  <span className="font-mono font-black text-amber-300">
                    {car.tuning.finalDrive.toFixed(2)} : 1
                  </span>
                </div>
                <input
                  type="range"
                  min={2.2}
                  max={4.8}
                  step={0.05}
                  value={car.tuning.finalDrive}
                  onChange={(e) =>
                    updateTuning(car.instanceId, { finalDrive: Number(e.target.value) })
                  }
                  className="mt-1 w-full accent-amber-400"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>{tx('2.20 (Pitkä / Huippunopeus)', '2.20 (Long / Top Speed)')}</span>
                  <span>{tx('4.80 (Lyhyt / Kiihtyvyys)', '4.80 (Short / Acceleration)')}</span>
                </div>
              </div>

              {isUpgradedGearbox && (
                <div className="space-y-1.5 border-t border-slate-800 pt-2">
                  <div className="text-[10px] font-black uppercase text-sky-300">
                    {tx(
                      'Vaihteiden yksilölliset välitykset (Viritysvaihdelaatikko)',
                      'Individual Gear Ratios (Performance Gearbox)'
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {gearRatios.map((r, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-[10px] font-bold">
                          <span>{tx(`${idx + 1}. vaihde`, `Gear ${idx + 1}`)}</span>
                          <span className="font-mono text-sky-300">{r.toFixed(2)}</span>
                        </div>
                        <input
                          type="range"
                          min={0.65}
                          max={4.2}
                          step={0.05}
                          value={r}
                          onChange={(e) => {
                            const next = [...gearRatios];
                            next[idx] = Number(e.target.value);
                            updateTuning(car.instanceId, { gearRatios: next });
                          }}
                          className="w-full accent-sky-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>{tx('Lähtökierrokset (Launch Control)', 'Launch RPM (Launch Control)')}</span>
                  <span className="font-mono font-black text-amber-300">
                    {car.tuning.launchRpm} RPM
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.max(1500, specs.idleRpm + 400)}
                  max={Math.round(specs.redlineRpm * 0.9)}
                  step={100}
                  value={car.tuning.launchRpm}
                  onChange={(e) =>
                    updateTuning(car.instanceId, { launchRpm: Number(e.target.value) })
                  }
                  className="mt-1 w-full accent-amber-400"
                />
              </div>
            </div>
          )}

          {/* Forza-style Visual Gear Shift Curve */}
          <GearShiftCurveChart car={car} />

          {/* Live Component Risk Meters */}
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase text-slate-300">
              <Gauge className="h-3.5 w-3.5 text-amber-400" />
              <span>
                {tx(
                  'Komponenttien kunto & rikkoutumisriski',
                  'Component Condition & Failure Risk'
                )}
              </span>
            </div>
            {isEv ? (
              <>
                <RiskBar
                  label={tx('Korkeajänniteakku', 'High-Voltage Battery')}
                  risk={specs.evBatteryRisk ?? 6}
                  cond={car.condition.evBattery ?? 100}
                />
                <RiskBar
                  label={tx('Invertteri', 'Inverter')}
                  risk={specs.evInverterRisk ?? 6}
                  cond={car.condition.evInverter ?? 100}
                />
                <RiskBar
                  label={tx('Sähkömoottori', 'Electric Motor')}
                  risk={specs.evMotorRisk ?? 6}
                  cond={car.condition.evMotor ?? 100}
                />
              </>
            ) : (
              <>
                <RiskBar
                  label={tx('Moottori', 'Engine')}
                  risk={specs.engineStressRisk}
                  cond={car.condition.engine}
                />
                <RiskBar
                  label={tx('Vaihdelaatikko', 'Gearbox')}
                  risk={specs.gearboxStressRisk}
                  cond={car.condition.gearbox}
                />
              </>
            )}
            <RiskBar
              label={tx('Perä (tasauspyörästö)', 'Differential')}
              risk={specs.diffStressRisk}
              cond={car.condition.diff ?? 100}
            />
            <RiskBar
              label={tx('Renkaat', 'Tires')}
              risk={specs.tireStressRisk}
              cond={car.condition.tires}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-amber-400 py-2.5 text-sm font-black uppercase tracking-wider text-slate-950 hover:bg-amber-300"
        >
          {tx('Tallenna & Palaa viivalle', 'Save & Return to the Line')}
        </button>
      </div>
    </div>
  );
}
