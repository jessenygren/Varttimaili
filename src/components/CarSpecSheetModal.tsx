import { useMemo, useState } from 'react';
import { Check, Copy, Download, Share2, Sparkles, Wrench, X } from 'lucide-react';
import { getCarModel } from '../data/cars';
import {
  EXHAUST_PARTS,
  FUEL_GRADES,
  GEARBOX_PARTS,
  INDUCTION_PARTS,
  MACHINING_OPTIONS,
  NOS_PARTS,
  TIRE_PARTS,
  WEIGHT_PARTS,
} from '../data/parts';
import { computeCarSpecs } from '../engine/carSpecs';
import { DATA_TRANSLATIONS_EN } from '../i18n/dataTranslationsEn';
import { GameLanguage, useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';
import { CarParts, OwnedCar } from '../types';
import { CarSideArt } from './art/CarSideArt';
import { RivalAvatar } from './art/RivalAvatar';

const COUNTRY_NAME_EN: Record<string, string> = {
  Japani: 'Japan',
  Saksa: 'Germany',
  USA: 'USA',
  Ruotsi: 'Sweden',
  Italia: 'Italy',
  Ranska: 'France',
  'Iso-Britannia': 'UK',
  Neuvostoliitto: 'USSR',
  'Etelä-Korea': 'South Korea',
  Kiina: 'China',
};

interface InstalledPartImpact {
  categoryLabel: string;
  partName: string;
  isStock: boolean;
  hpDelta: number;
  torqueDelta: number;
  weightDelta: number;
  gripDelta: number;
  etDelta: number;
  extraNote?: string;
}

function makeStockCar(car: OwnedCar): OwnedCar {
  return {
    ...car,
    parts: {
      induction: INDUCTION_PARTS[0].id,
      exhaust: EXHAUST_PARTS[0].id,
      gearbox: GEARBOX_PARTS[0].id,
      tires: TIRE_PARTS[0].id,
      weight: WEIGHT_PARTS[0].id,
      nos: NOS_PARTS[0].id,
    },
    machining: [],
    fuelGrade: getCarModel(car.modelId).requiresNitro ? 'NITRO' : '98E5',
    tuning: {
      ...car.tuning,
      boostBar: 0.8,
      tirePressurePsi: 24,
    },
  };
}

function formatImpactChips(item: InstalledPartImpact, lang: GameLanguage): string[] {
  const hpUnit = lang === 'en' ? 'hp' : 'hv';
  const chips: string[] = [];
  if (item.hpDelta !== 0) chips.push(`${item.hpDelta > 0 ? '+' : ''}${item.hpDelta} ${hpUnit}`);
  if (item.torqueDelta !== 0) chips.push(`${item.torqueDelta > 0 ? '+' : ''}${item.torqueDelta} Nm`);
  if (item.weightDelta !== 0) chips.push(`${item.weightDelta > 0 ? '+' : ''}${item.weightDelta} kg`);
  if (Math.abs(item.gripDelta) >= 0.01) {
    chips.push(`${item.gripDelta > 0 ? '+' : ''}${item.gripDelta.toFixed(2)} G`);
  }
  if (item.extraNote) chips.push(item.extraNote);
  if (Math.abs(item.etDelta) >= 0.01) {
    chips.push(`${item.etDelta > 0 ? '+' : ''}${item.etDelta.toFixed(2)} s`);
  }
  return chips;
}

export function CarSpecSheetModal({
  car,
  onClose,
}: {
  car: OwnedCar;
  onClose: () => void;
}) {
  const { lang, tx } = useI18n();
  const hpUnit = lang === 'en' ? 'hp' : 'hv';
  const locPart = (name: string) => (lang === 'en' ? (DATA_TRANSLATIONS_EN[name] ?? name) : name);
  const playerName = useGameStore((s) => s.playerName);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const model = getCarModel(car.modelId);
  const countryLabel = lang === 'en' ? (COUNTRY_NAME_EN[model.country] ?? model.country) : model.country;
  const isEv = model.engineType === 'electric';
  const currentSpecs = useMemo(() => computeCarSpecs(car), [car]);
  const stockSpecs = useMemo(() => computeCarSpecs(makeStockCar(car)), [car]);

  // Compute exact marginal impact of every installed part and machining option
  const buildBreakdown = useMemo<InstalledPartImpact[]>(() => {
    const rows: InstalledPartImpact[] = [];

    const slotDefs: Array<{
      key: keyof CarParts;
      label: string;
      stockId: string;
      catalog: Array<{ id: string; name: string; nosHp?: number; reliabilityBonus?: number }>;
    }> = [
      {
        key: 'induction',
        label: isEv
          ? tx('Voimalinja', 'Powertrain')
          : tx('Moottori & Ahdin', 'Engine & Induction'),
        stockId: 'na',
        catalog: INDUCTION_PARTS,
      },
      {
        key: 'exhaust',
        label: tx('Pakoputkisto', 'Exhaust'),
        stockId: EXHAUST_PARTS[0].id,
        catalog: EXHAUST_PARTS,
      },
      {
        key: 'gearbox',
        label: isEv
          ? tx('Voimansiirto', 'Drivetrain')
          : tx('Vaihdelaatikko & Kytkin', 'Gearbox & Clutch'),
        stockId: 'stock',
        catalog: GEARBOX_PARTS,
      },
      {
        key: 'tires',
        label: tx('Renkaat', 'Tires'),
        stockId: 'street',
        catalog: TIRE_PARTS,
      },
      {
        key: 'weight',
        label: tx('Kevennys & Kori', 'Weight & Body'),
        stockId: 'stock',
        catalog: WEIGHT_PARTS,
      },
      {
        key: 'nos',
        label: tx('Ilokaasu (NOS)', 'Nitrous (NOS)'),
        stockId: 'none',
        catalog: NOS_PARTS,
      },
    ];

    for (const slot of slotDefs) {
      if (isEv && (slot.key === 'exhaust' || slot.key === 'nos')) continue;
      const equippedId = car.parts[slot.key];
      const partObj = slot.catalog.find((p) => p.id === equippedId) ?? slot.catalog[0];
      const isStock = equippedId === slot.stockId;

      if (isStock) {
        rows.push({
          categoryLabel: slot.label,
          partName: locPart(partObj.name),
          isStock: true,
          hpDelta: 0,
          torqueDelta: 0,
          weightDelta: 0,
          gripDelta: 0,
          etDelta: 0,
        });
      } else {
        const withoutPart: OwnedCar = {
          ...car,
          parts: { ...car.parts, [slot.key]: slot.stockId },
        };
        const base = computeCarSpecs(withoutPart);
        let extraNote: string | undefined;
        if (slot.key === 'nos' && partObj.nosHp) {
          extraNote = `NOS +${partObj.nosHp} ${hpUnit}`;
        } else if (slot.key === 'gearbox' && partObj.reliabilityBonus) {
          extraNote = `${tx('Kesto', 'Durability')} +${partObj.reliabilityBonus}%`;
        } else if (slot.key === 'induction' && (currentSpecs.hasTurbo || currentSpecs.hasSupercharger)) {
          extraNote = `${tx('Ahto', 'Boost')} ${car.tuning.boostBar.toFixed(1)} bar`;
        }

        rows.push({
          categoryLabel: slot.label,
          partName: locPart(partObj.name),
          isStock: false,
          hpDelta: currentSpecs.hp - base.hp,
          torqueDelta: currentSpecs.torqueNm - base.torqueNm,
          weightDelta: currentSpecs.weightKg - base.weightKg,
          gripDelta: Number((currentSpecs.grip - base.grip).toFixed(2)),
          etDelta: Number((currentSpecs.estimatedEt - base.estimatedEt).toFixed(2)),
          extraNote,
        });
      }
    }

    // Machining works
    for (const mId of car.machining) {
      const m = MACHINING_OPTIONS.find((opt) => opt.id === mId);
      if (!m) continue;
      const withoutM: OwnedCar = {
        ...car,
        machining: car.machining.filter((id) => id !== mId),
      };
      const base = computeCarSpecs(withoutM);
      rows.push({
        categoryLabel: tx('Koneistus', 'Machining'),
        partName: locPart(m.name),
        isStock: false,
        hpDelta: currentSpecs.hp - base.hp,
        torqueDelta: currentSpecs.torqueNm - base.torqueNm,
        weightDelta: 0,
        gripDelta: 0,
        etDelta: Number((currentSpecs.estimatedEt - base.estimatedEt).toFixed(2)),
        extraNote: m.redlineBonus > 0 ? `+${m.redlineBonus} RPM` : undefined,
      });
    }

    return rows;
  }, [car, currentSpecs, isEv, lang]);

  const installedUpgradeCount = buildBreakdown.filter((r) => !r.isStock).length;
  const totalHpGain = currentSpecs.hp - stockSpecs.hp;
  const totalTorqueGain = currentSpecs.torqueNm - stockSpecs.torqueNm;
  const totalWeightDelta = currentSpecs.weightKg - stockSpecs.weightKg;
  const totalGripGain = Number((currentSpecs.grip - stockSpecs.grip).toFixed(2));
  const totalEtGain = Number((currentSpecs.estimatedEt - stockSpecs.estimatedEt).toFixed(2));

  const handleCopyText = async () => {
    const lines = [
      tx('🏁 VARTTIMAILI — AUTOKORTTI', '🏁 VARTTIMAILI — CAR SPEC SHEET'),
      `🚗 ${model.name} (${model.year}) • ${tx('Kuski', 'Driver')}: ${playerName}`,
      `⚡ ${tx('Teho', 'Power')}: ${currentSpecs.hp} ${hpUnit} (${totalHpGain >= 0 ? '+' : ''}${totalHpGain} ${hpUnit} ${tx('vakiosta', 'over stock')})`,
      `🔩 ${tx('Vääntö', 'Torque')}: ${currentSpecs.torqueNm} Nm (${totalTorqueGain >= 0 ? '+' : ''}${totalTorqueGain} Nm)`,
      `⚖️ ${tx('Paino', 'Weight')}: ${currentSpecs.weightKg} kg (${totalWeightDelta >= 0 ? '+' : ''}${totalWeightDelta} kg) • ${tx('Pito', 'Grip')}: ${currentSpecs.grip.toFixed(2)} G`,
      `⏱️ ${tx('Arvio 402m', 'Est. 402m')}: ~${currentSpecs.estimatedEt} s${car.bestEt ? ` | 🏆 ${tx('Paras 402m', 'Best 402m')}: ${car.bestEt.toFixed(3)} s (${car.bestTrapKmh ?? 0} km/h)` : ''}`,
      ``,
      tx('🔧 ASENNETUT OSAT & VIRITYKSET:', '🔧 INSTALLED PARTS & UPGRADES:'),
      ...buildBreakdown
        .filter((r) => !r.isStock)
        .map(
          (r) =>
            `• ${r.categoryLabel}: ${r.partName} (${formatImpactChips(r, lang).join(', ') || tx('Asennettu', 'Installed')})`
        ),
      ...(installedUpgradeCount === 0 ? [tx('• Täysin vakio!', '• Completely stock!')] : []),
      ``,
      tx('📍 Lahti • VARTTIMAILI - Kiihdytysajopeli', '📍 Lahti • VARTTIMAILI — Drag Racing Game'),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored safely
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const W = 1080;
    const upgradedRows = buildBreakdown.filter((r) => !r.isStock);
    const displayRows = upgradedRows.length > 0 ? upgradedRows : buildBreakdown.slice(0, 5);
    const H = Math.max(1180, 760 + displayRows.length * 64);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background dark comic gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.5, '#172033');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle halftone-like diagonal stripes
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.045)';
    ctx.lineWidth = 18;
    for (let x = -H; x < W + H; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H * 0.4, H);
      ctx.stroke();
    }
    ctx.restore();

    // Outer comic border
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Header banner
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(46, 46, W - 92, 92);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 5;
    ctx.strokeRect(46, 46, W - 92, 92);

    ctx.fillStyle = '#020617';
    ctx.font = '900 44px "Bangers", Impact, sans-serif';
    ctx.fillText(tx('VARTTIMAILI • AUTOKORTTI', 'VARTTIMAILI • SPEC SHEET'), 74, 108);

    ctx.textAlign = 'right';
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.fillText(`${tx('KUSKI', 'DRIVER')}: ${playerName.toUpperCase()}`, W - 74, 102);
    ctx.textAlign = 'left';

    // Car title & drivetrain badge
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 48px system-ui, sans-serif';
    ctx.fillText(`${model.name}`, 60, 212);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 24px system-ui, sans-serif';
    const driveLabel = isEv
      ? `${model.year} • ${model.drivetrain} • ⚡ ${tx('Sähköauto', 'Electric EV')} • ${countryLabel}`
      : `${model.year} • ${model.drivetrain} • ${currentSpecs.gears}-${tx('v', 'spd')} • ${FUEL_GRADES[car.fuelGrade].id} • ${countryLabel}`;
    ctx.fillText(driveLabel, 60, 250);

    // Stylized car showcase box
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(60, 274, W - 120, 150);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 274, W - 120, 150);

    // Car color paint swatch + bold power headline inside showcase
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.roundRect(96, 314, 156, 70, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 62px ui-monospace, monospace';
    ctx.fillText(`${currentSpecs.hp} ${hpUnit}`, 290, 362);
    ctx.fillStyle = '#34d399';
    ctx.font = '800 26px ui-monospace, monospace';
    ctx.fillText(
      totalHpGain > 0
        ? `+${totalHpGain} ${hpUnit} ${tx('vakiosta', 'over stock')} (${stockSpecs.hp} ${hpUnit})`
        : `${tx('Vakio', 'Stock')} (${stockSpecs.hp} ${hpUnit})`,
      290,
      400
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 42px ui-monospace, monospace';
    ctx.fillText(
      car.bestEt ? `${car.bestEt.toFixed(3)} s` : `~${currentSpecs.estimatedEt} s`,
      W - 92,
      355
    );
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(
      car.bestEt
        ? `${tx('PARAS 402 M', 'BEST 402 M')} (${car.bestTrapKmh ?? 0} km/h)`
        : tx('ARVIOITU 402 M AIKA', 'ESTIMATED 402 M TIME'),
      W - 92,
      392
    );
    ctx.textAlign = 'left';

    // 4 Stat summary cards
    const statBoxes = [
      {
        label: tx('VÄÄNTÖ', 'TORQUE'),
        val: `${currentSpecs.torqueNm} Nm`,
        sub: `${totalTorqueGain >= 0 ? '+' : ''}${totalTorqueGain} Nm`,
        color: '#f8fafc',
      },
      {
        label: tx('PAINO', 'WEIGHT'),
        val: `${currentSpecs.weightKg} kg`,
        sub: `${totalWeightDelta >= 0 ? '+' : ''}${totalWeightDelta} kg`,
        color: '#f8fafc',
      },
      {
        label: tx('PITO', 'GRIP'),
        val: `${currentSpecs.grip.toFixed(2)} G`,
        sub: `${totalGripGain >= 0 ? '+' : ''}${totalGripGain.toFixed(2)} G`,
        color: '#34d399',
      },
      {
        label: tx('ARVIO 402M', 'EST. 402M'),
        val: `~${currentSpecs.estimatedEt} s`,
        sub: `${totalEtGain <= 0 ? '' : '+'}${totalEtGain.toFixed(2)} s`,
        color: '#fbbf24',
      },
    ];

    const boxW = (W - 120 - 3 * 18) / 4;
    statBoxes.forEach((b, i) => {
      const bx = 60 + i * (boxW + 18);
      ctx.fillStyle = '#111827';
      ctx.fillRect(bx, 448, boxW, 118);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, 448, boxW, 118);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.fillText(b.label, bx + 18, 480);

      ctx.fillStyle = b.color;
      ctx.font = '900 32px ui-monospace, monospace';
      ctx.fillText(b.val, bx + 18, 520);

      ctx.fillStyle = '#34d399';
      ctx.font = '700 18px ui-monospace, monospace';
      ctx.fillText(b.sub, bx + 18, 548);
    });

    // Installed parts & impact table
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText(
      tx(
        `ASENNETUT OSAT & VAIKUTUS TEHOIHIN (${installedUpgradeCount} viritystä)`,
        `INSTALLED PARTS & POWER IMPACT (${installedUpgradeCount} ${installedUpgradeCount === 1 ? 'upgrade' : 'upgrades'})`
      ),
      60,
      622
    );

    let y = 650;
    for (const row of displayRows) {
      ctx.fillStyle = row.isStock ? '#0f172a' : '#162033';
      ctx.fillRect(60, y, W - 120, 52);
      ctx.strokeStyle = row.isStock ? '#1e293b' : '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(60, y, W - 120, 52);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.fillText(row.categoryLabel.toUpperCase(), 80, y + 32);

      ctx.fillStyle = row.isStock ? '#64748b' : '#ffffff';
      ctx.font = '800 21px system-ui, sans-serif';
      ctx.fillText(row.partName, 310, y + 33);

      const chips = row.isStock ? [tx('Vakio', 'Stock')] : formatImpactChips(row, lang);
      ctx.textAlign = 'right';
      ctx.fillStyle = row.isStock ? '#64748b' : '#34d399';
      ctx.font = '800 20px ui-monospace, monospace';
      ctx.fillText(chips.join('  •  ') || tx('Asennettu', 'Installed'), W - 80, y + 33);
      ctx.textAlign = 'left';

      y += 62;
    }

    // Footer
    ctx.fillStyle = '#64748b';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(
      tx('VARTTIMAILI — Lahden Kiihdytysajopeli', 'VARTTIMAILI — Lahti Drag Racing Game'),
      60,
      H - 56
    );
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('402 M • VESIVEHMAA / LAHTI', W - 60, H - 56);
    ctx.textAlign = 'left';

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    const safeName = model.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.download = `varttimaili-${safeName}-${tx('autokortti', 'spec-sheet')}.png`;
    a.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${tx('Autokortti', 'Car Spec Sheet')}: ${model.name}`}
      onClick={onClose}
    >
      <div
        className="comic-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-[#131926] p-4 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <RivalAvatar
              archetype={playerAvatar}
              bg={playerAvatarBg}
              seed={playerName}
              size={44}
            />
            <div>
              <div className="inline-flex items-center gap-1 rounded-md border border-slate-950 bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {tx('Varttimaili • Autokortti', 'Varttimaili • Spec Sheet')}
              </div>
              <h2 className="mt-0.5 font-comic text-2xl tracking-wide text-white sm:text-3xl">
                {model.name} ({model.year})
              </h2>
              <div className="text-[11px] font-bold text-slate-400">
                {tx('Kuski', 'Driver')}: <span className="text-amber-300">{playerName}</span> •{' '}
                {model.drivetrain} •{' '}
                {isEv
                  ? `⚡ ${tx('Sähköauto', 'Electric EV')} (${currentSpecs.gears}-${tx('v', 'spd')})`
                  : `${currentSpecs.gears}-${tx('v', 'spd')} • ${FUEL_GRADES[car.fuelGrade].id}`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={tx('Sulje autokortti', 'Close spec sheet')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Visual Showcase + Vakio -> Nyt Summary */}
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-950 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 p-3">
            <CarSideArt modelId={car.modelId} color={car.color} className="h-24 w-56" />
            {car.bestEt ? (
              <div className="mt-2 rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 font-mono text-xs font-black text-amber-300">
                🏆 {tx('Paras 402m', 'Best 402m')}: {car.bestEt.toFixed(3)} s ({car.bestTrapKmh ?? 0}{' '}
                km/h)
              </div>
            ) : (
              <div className="mt-2 text-[11px] font-bold text-slate-400">
                {tx('Arvioitu 402m', 'Estimated 402m')}: ~{currentSpecs.estimatedEt} s
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="comic-panel p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                {tx('Teho', 'Power')}
              </div>
              <div className="font-mono text-xl font-black text-amber-400">
                {currentSpecs.hp} {hpUnit}
              </div>
              <div className="font-mono text-[11px] font-bold text-emerald-400">
                {totalHpGain >= 0 ? `+${totalHpGain}` : totalHpGain} {hpUnit} (
                {tx('vakio', 'stock')} {stockSpecs.hp})
              </div>
            </div>

            <div className="comic-panel p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                {tx('Vääntö', 'Torque')}
              </div>
              <div className="font-mono text-xl font-black text-white">
                {currentSpecs.torqueNm} Nm
              </div>
              <div className="font-mono text-[11px] font-bold text-emerald-400">
                {totalTorqueGain >= 0 ? `+${totalTorqueGain}` : totalTorqueGain} Nm (
                {tx('vakio', 'stock')} {stockSpecs.torqueNm})
              </div>
            </div>

            <div className="comic-panel p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                {tx('Paino', 'Weight')}
              </div>
              <div className="font-mono text-lg font-black text-white">
                {currentSpecs.weightKg} kg
              </div>
              <div
                className={`font-mono text-[11px] font-bold ${
                  totalWeightDelta <= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {totalWeightDelta > 0 ? `+${totalWeightDelta}` : totalWeightDelta} kg
              </div>
            </div>

            <div className="comic-panel p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                {tx('Pito & 402m', 'Grip & 402m')}
              </div>
              <div className="font-mono text-lg font-black text-emerald-400">
                {currentSpecs.grip.toFixed(2)} G
              </div>
              <div className="font-mono text-[11px] font-bold text-sky-300">
                ~{currentSpecs.estimatedEt} s ({totalEtGain <= 0 ? '' : '+'}
                {totalEtGain.toFixed(2)} s)
              </div>
            </div>
          </div>
        </div>

        {/* Complete Itemized Parts & Power Impact List */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tx('Asennetut osat & vaikutus tehoihin', 'Installed Parts & Power Impact')}</span>
            </div>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-300">
              {tx(
                `${installedUpgradeCount} viritystä asennettu`,
                `${installedUpgradeCount} ${installedUpgradeCount === 1 ? 'upgrade' : 'upgrades'} installed`
              )}
            </span>
          </div>

          <div className="space-y-1.5">
            {buildBreakdown.map((item, idx) => {
              const chips = formatImpactChips(item, lang);
              return (
                <div
                  key={`${item.categoryLabel}-${item.partName}-${idx}`}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs ${
                    item.isStock
                      ? 'border-slate-800/90 bg-slate-900/50 text-slate-400'
                      : 'border-slate-950 bg-slate-900 text-white shadow-[2px_2px_0_#020617]'
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {item.categoryLabel}
                    </span>
                    <div
                      className={`font-bold ${item.isStock ? 'text-slate-400' : 'text-white'}`}
                    >
                      {item.partName}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1.5 font-mono text-[11px] font-black">
                    {item.isStock ? (
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-500">
                        {tx('Vakio', 'Stock')}
                      </span>
                    ) : chips.length > 0 ? (
                      chips.map((c) => (
                        <span
                          key={c}
                          className={`rounded-md border border-slate-950 px-2 py-0.5 ${
                            c.includes('hv') || c.includes('hp') || c.includes('NOS')
                              ? 'bg-amber-400/20 text-amber-300'
                              : c.includes('Nm')
                                ? 'bg-sky-400/20 text-sky-300'
                                : c.includes('s')
                                  ? 'bg-purple-400/20 text-purple-200'
                                  : 'bg-emerald-400/20 text-emerald-300'
                          }`}
                        >
                          {c}
                        </span>
                      ))
                    ) : (
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                        {tx('Asennettu', 'Installed')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Share & Export Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-800 pt-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
            <Share2 className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>
              {tx(
                'Jaa virityskortti kavereille someen tai WhatsAppiin!',
                'Share your build sheet with friends on social media or messaging apps!'
              )}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="comic-btn flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>{tx('Kopioitu!', 'Copied!')}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span>{tx('Kopioi tekstinä', 'Copy as Text')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="comic-btn flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{tx('PNG ladattu!', 'PNG Downloaded!')}</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{tx('Lataa PNG-kuva', 'Download PNG')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
