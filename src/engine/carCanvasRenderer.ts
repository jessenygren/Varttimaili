import { CarModel } from '../types';

export function drawTopDownCarModel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  modelId: string,
  fallbackBodyStyle: CarModel['bodyStyle'],
  flames: boolean,
  nosActive: boolean
) {
  ctx.save();
  ctx.translate(x, y);

  const isTopFuel = modelId === 'top_fuel_dragster' || fallbackBodyStyle === 'topfuel';
  const isProMod = modelId === 'promod_dragster' || fallbackBodyStyle === 'promod';
  const isPickup = modelId === 'el_camino_65' || fallbackBodyStyle === 'pickup';
  const isSupra = modelId === 'toyota_supra_mk4' || fallbackBodyStyle === 'supercar';
  const isCharger = modelId === 'dodge_charger_69' || fallbackBodyStyle === 'muscle';
  const isVolvo = modelId === 'volvo_240t' || modelId === 'volvo_740_tic';
  const isBmw = modelId === 'bmw_e30_325i' || modelId === 'bmw_e36_m3';
  const isNissan =
    modelId === 'nissan_200sx' ||
    modelId === 'skyline_gtr_r32' ||
    modelId === 'mazda_rx7_fc' ||
    fallbackBodyStyle === 'rally_sedan';
  const isLada = modelId === 'lada_1200l';

  const w = isTopFuel ? 26 : isProMod || isCharger ? 38 : isVolvo || isPickup ? 36 : 34;
  const h = isTopFuel ? 108 : isProMod ? 88 : isCharger || isPickup ? 84 : isVolvo ? 80 : 74;

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, -h / 2 + 5, w, h, 8);
  ctx.fill();

  // Exhaust flames at rear (bottom of car)
  if (flames || nosActive) {
    const flameLen = nosActive ? 38 : 22;
    const grad = ctx.createLinearGradient(0, h / 2, 0, h / 2 + flameLen);
    grad.addColorStop(0, nosActive ? '#38bdf8' : '#fef08a');
    grad.addColorStop(0.5, nosActive ? '#60a5fa' : '#f97316');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.3, h / 2 - 2);
    ctx.lineTo(-w * 0.16, h / 2 + flameLen);
    ctx.lineTo(-w * 0.04, h / 2 - 2);
    ctx.moveTo(w * 0.04, h / 2 - 2);
    ctx.lineTo(w * 0.16, h / 2 + flameLen);
    ctx.lineTo(w * 0.3, h / 2 - 2);
    ctx.fill();
  }

  if (isTopFuel) {
    // Huge rear slicks
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-w / 2 - 8, h / 2 - 28, 11, 24);
    ctx.fillRect(w / 2 - 3, h / 2 - 28, 11, 24);
    // Front skinny wheels + canards
    ctx.fillRect(-w / 2 - 2, -h / 2 + 8, 4, 10);
    ctx.fillRect(w / 2 - 2, -h / 2 + 8, 4, 10);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 - 5, -h / 2 + 4, w + 10, 4);

    // Needle nose fuselage
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-4, -h / 2);
    ctx.lineTo(4, -h / 2);
    ctx.lineTo(w / 2 - 1, h / 2 - 8);
    ctx.lineTo(-w / 2 + 1, h / 2 - 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Exposed blower block
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-6, -12, 12, 18);
    ctx.strokeRect(-6, -12, 12, 18);

    // Driver cockpit
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-6, h / 2 - 38, 12, 18, 4);
    ctx.fill();

    // Giant rear wing
    ctx.fillStyle = color;
    ctx.fillRect(-w / 2 - 9, h / 2 - 8, w + 18, 8);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2 - 9, h / 2 - 8, w + 18, 8);
    ctx.restore();
    return;
  }

  // Standard & ProMod wheels
  ctx.fillStyle = '#090d16';
  const rearTireW = isProMod || isCharger ? 8 : 6;
  ctx.fillRect(-w / 2 - 3, -h / 2 + 10, 5, 15);
  ctx.fillRect(w / 2 - 2, -h / 2 + 10, 5, 15);
  ctx.fillRect(-w / 2 - rearTireW + 2, h / 2 - 26, rearTireW, 18);
  ctx.fillRect(w / 2 - 2, h / 2 - 26, rearTireW, 18);

  // Main body with comic ink outline
  const cornerRadius = isLada || isVolvo ? 3 : isSupra || isNissan ? 11 : 7;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, cornerRadius);
  ctx.fill();
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Model-specific iconic details
  if (isVolvo) {
    // Huge protruding black safety bumpers front & rear
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 + 1, -h / 2 - 3, w - 2, 5);
    ctx.fillRect(-w / 2 + 1, h / 2 - 2, w - 2, 5);
  } else if (isLada) {
    // Chrome bumperettes + center hood crease
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-w / 2 + 2, -h / 2 - 2, w - 4, 3);
    ctx.fillRect(-w / 2 + 2, h / 2 - 1, w - 4, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, -h / 2 + 4);
    ctx.lineTo(0, -h / 2 + 20);
    ctx.stroke();
  } else if (isBmw) {
    // Twin kidney grille at nose + rear black lip spoiler
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, -h / 2 - 1, 4, 3);
    ctx.fillRect(1, -h / 2 - 1, 4, 3);
    ctx.fillRect(-w / 2 + 3, h / 2 - 5, w - 6, 3);
  } else if (isCharger) {
    // Dual black racing stripes + hood vents
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(-7, -h / 2 + 2, 5, h - 4);
    ctx.fillRect(2, -h / 2 + 2, 5, h - 4);
  } else if (isNissan) {
    // Pop-up headlight seams + rear GT wing
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-w / 2 + 3, -h / 2 + 4, 8, 6);
    ctx.strokeRect(w / 2 - 11, -h / 2 + 4, 8, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-w / 2 - 1, h / 2 - 7, w + 2, 4);
  } else if (isSupra) {
    // Wide curved Mk4 hoop rear wing
    ctx.fillStyle = color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 1, h / 2 - 9, w + 2, 6, 3);
    ctx.fill();
    ctx.stroke();
  } else if (isProMod) {
    // Giant chrome blower + red bugcatcher scoop + parachute pack
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-7, -h / 2 + 9, 14, 14);
    ctx.strokeRect(-7, -h / 2 + 9, 14, 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-5, -h / 2 + 7, 10, 4);
    // Parachute
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-5, h / 2 - 1, 10, 6);
  }

  // Cabin / Windshield / Pickup bed
  if (isPickup) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 22, w - 8, 22, 3);
    ctx.fill();
    // Open ribbed cargo bed
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 + 4, h / 2 - 34, w - 8, 29);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-w / 2 + 4, h / 2 - 34, w - 8, 29);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 19, w - 8, 35, 5);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 6, -h / 2 + 28, w - 12, 16, 3);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Headlights & Taillights
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-w / 2 + 3, -h / 2 + 1, 7, 3);
  ctx.fillRect(w / 2 - 10, -h / 2 + 1, 7, 3);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-w / 2 + 3, h / 2 - 4, 7, 3);
  ctx.fillRect(w / 2 - 10, h / 2 - 4, 7, 3);

  ctx.restore();
}
