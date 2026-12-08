import { CarModel, HeadlightTypeId, LiveryWrapId, WindowTintId } from '../types';

export interface TopDownCosmetics {
  windowTint?: WindowTintId;
  headlightType?: HeadlightTypeId;
  liveryWrap?: LiveryWrapId;
  hasDragSlicks?: boolean;
  hasSpoiler?: boolean;
  hasBlowerScoop?: boolean;
  rustLevel?: number;
}

function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function drawTopDownCarModel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  modelId: string,
  fallbackBodyStyle: CarModel['bodyStyle'],
  flames: boolean,
  nosActive: boolean,
  cosmetics?: TopDownCosmetics
) {
  ctx.save();
  ctx.translate(x, y);

  const isTopFuel = modelId === 'top_fuel_dragster' || fallbackBodyStyle === 'topfuel';
  const isProMod = modelId === 'promod_dragster' || fallbackBodyStyle === 'promod';
  const isRoadster =
    modelId === 'mazda_mx5_na' ||
    modelId === 'honda_s2000' ||
    modelId === 'shelby_cobra_427' ||
    modelId === 'lotus_elise_s1';
  const isFerrari =
    modelId === 'ferrari_f40' ||
    modelId === 'ferrari_testarossa' ||
    modelId === 'ferrari_308_gtb';
  const isNsx = modelId === 'honda_nsx_na1' || modelId === 'jdm_nsx_r_na2';
  const isLambo = modelId === 'lamborghini_countach' || modelId === 'lamborghini_gallardo';
  const isMidEngine =
    isFerrari ||
    isNsx ||
    isLambo ||
    modelId === 'koenigsegg_ccx' ||
    modelId === 'toyota_mr2_turbo' ||
    modelId === 'lancia_037' ||
    modelId === 'ford_gt_05' ||
    modelId === 'audi_r8_v10' ||
    modelId === 'lotus_esprit_v8' ||
    modelId === 'lotus_elise_s1';
  const isPorsche = modelId.includes('porsche') && !modelId.includes('taycan');
  const isEvFastback =
    modelId.startsWith('tesla_') ||
    modelId === 'porsche_taycan_turbos' ||
    modelId === 'hyundai_ioniq5_n';
  const isBeetle = modelId === 'vw_beetle_68';
  const isMini = modelId === 'mini_cooper_s';
  const isVan =
    modelId === 'toyota_hiace_sleeper' ||
    modelId === 'vw_transporter_t3' ||
    fallbackBodyStyle === 'van';
  const isWagon =
    modelId === 'volvo_245_wagon' ||
    modelId === 'volvo_v70r_awd' ||
    fallbackBodyStyle === 'wagon';
  const isPickup = modelId === 'el_camino_65' || fallbackBodyStyle === 'pickup';
  const isSupra = modelId === 'toyota_supra_mk4' || modelId === 'toyota_supra_mk3';
  const isMuscle =
    modelId === 'dodge_charger_69' ||
    modelId === 'usa_boss_429' ||
    modelId === 'usa_copo_camaro' ||
    modelId === 'usa_challenger_demon' ||
    modelId === 'dodge_viper_acr' ||
    modelId === 'chevy_corvette_zr1' ||
    fallbackBodyStyle === 'muscle';
  const isVolvo = modelId.startsWith('volvo_');
  const isBmw = modelId.startsWith('bmw_') || modelId === 'de_m3_csl';
  const isJdmCoupe =
    modelId === 'nissan_200sx' ||
    modelId.startsWith('skyline_gtr') ||
    modelId.startsWith('mazda_rx7') ||
    modelId === 'jdm_rx7_spirit_r' ||
    modelId === 'nissan_r34_gt500' ||
    fallbackBodyStyle === 'rally_sedan';
  const isLada = modelId.startsWith('lada_');
  const isHatchback =
    fallbackBodyStyle === 'hatchback' && !isBeetle && !isMini && !isEvFastback;
  const isLongHoodSports =
    modelId.startsWith('chevy_corvette') ||
    modelId.startsWith('dodge_viper') ||
    modelId === 'aston_vantage_v8' ||
    modelId.startsWith('tvr_') ||
    modelId === 'datsun_240z' ||
    modelId === 'nissan_350z' ||
    modelId === 'nissan_370z' ||
    modelId === 'nissan_300zx_tt' ||
    modelId === 'alpine_a110' ||
    isSupra;

  const w = isTopFuel
    ? 26
    : isMidEngine || isProMod || isMuscle || isLongHoodSports
      ? 38
      : isVan || isVolvo || isPickup || isEvFastback
        ? 36
        : isMini
          ? 28
          : isHatchback
            ? 30
            : isRoadster || isBeetle
              ? 32
              : 34;

  const h = isTopFuel
    ? 108
    : isProMod
      ? 88
      : isVan || isMuscle || isPickup || isWagon
        ? 84
        : isMidEngine || isVolvo || isEvFastback || isLongHoodSports
          ? 80
          : isMini
            ? 56
            : isHatchback
              ? 62
              : isRoadster || isBeetle
                ? 68
                : 74;

  // v0.7 Beta: Crisp Anime 3-Band Cel-Shading Paint Gradient (Initial D / Wangan Midnight)
  const makeBodyGrad = (halfW: number) => {
    const g = ctx.createLinearGradient(-halfW, 0, halfW, 0);
    g.addColorStop(0, shadeHex(color, -52));
    g.addColorStop(0.22, shadeHex(color, -48));
    g.addColorStop(0.24, color);
    g.addColorStop(0.44, color);
    g.addColorStop(0.46, shadeHex(color, 44));
    g.addColorStop(0.58, shadeHex(color, 42));
    g.addColorStop(0.60, color);
    g.addColorStop(0.80, color);
    g.addColorStop(0.82, shadeHex(color, -46));
    g.addColorStop(1, shadeHex(color, -56));
    return g;
  };
  const bodyGrad = makeBodyGrad(w / 2);

  // Glossy automotive glass reflection gradient (responds to Detail Putka windowTint!)
  const tint = cosmetics?.windowTint ?? 'none';
  const glassGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  if (tint === 'limo') {
    glassGrad.addColorStop(0, '#000000');
    glassGrad.addColorStop(0.5, '#090d16');
    glassGrad.addColorStop(1, '#000000');
  } else if (tint === 'dark') {
    glassGrad.addColorStop(0, '#020617');
    glassGrad.addColorStop(0.5, '#1e293b');
    glassGrad.addColorStop(1, '#020617');
  } else if (tint === 'light') {
    glassGrad.addColorStop(0, '#090d16');
    glassGrad.addColorStop(0.45, '#162844');
    glassGrad.addColorStop(0.55, '#4c7a9e');
    glassGrad.addColorStop(1, '#050811');
  } else {
    glassGrad.addColorStop(0, '#090d16');
    glassGrad.addColorStop(0.42, '#1e3a5f');
    glassGrad.addColorStop(0.55, '#7dd3fc');
    glassGrad.addColorStop(0.75, '#0f172a');
    glassGrad.addColorStop(1, '#050811');
  }

  // Headlight glow beams projecting forward (reflects Halogeeni / Xenon / LED / Kusivalot!)
  if (!isTopFuel && !isProMod) {
    const hl = cosmetics?.headlightType ?? 'halogen';
    const beamLen = hl === 'led' ? 76 : hl === 'xenon' ? 68 : hl === 'kusivalot' ? 62 : 54;
    const beamRgb =
      hl === 'kusivalot'
        ? '250, 204, 21'
        : hl === 'xenon'
          ? '125, 211, 252'
          : hl === 'led'
            ? '248, 250, 252'
            : '254, 249, 195';
    const beamAlpha = hl === 'halogen' ? 0.28 : hl === 'led' ? 0.48 : 0.45;
    const beamGrad = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 - beamLen);
    beamGrad.addColorStop(0, `rgba(${beamRgb}, ${beamAlpha})`);
    beamGrad.addColorStop(1, `rgba(${beamRgb}, 0)`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, -h / 2);
    ctx.lineTo(-w * 0.68, -h / 2 - beamLen);
    ctx.lineTo(w * 0.68, -h / 2 - beamLen);
    ctx.lineTo(w * 0.34, -h / 2);
    ctx.closePath();
    ctx.fill();
  }

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, -h / 2 + 5, w, h, isBeetle || isRoadster ? 14 : 8);
  ctx.fill();

  // Exhaust flames at rear (bottom of car) — v0.7 Anime cel-shaded flames & glowing blue NOS
  if ((flames || nosActive) && !isEvFastback) {
    const flameLen = nosActive ? 46 : 26;
    const grad = ctx.createLinearGradient(0, h / 2, 0, h / 2 + flameLen);
    if (nosActive) {
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.35, '#38bdf8');
      grad.addColorStop(0.75, '#2563eb');
      grad.addColorStop(1, 'rgba(37, 99, 235, 0)');
    } else {
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.4, '#facc15');
      grad.addColorStop(0.78, '#f97316');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    }
    ctx.save();
    ctx.shadowColor = nosActive ? '#38bdf8' : '#fb923c';
    ctx.shadowBlur = nosActive ? 14 : 8;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.31, h / 2 - 2);
    ctx.lineTo(-w * 0.17, h / 2 + flameLen);
    ctx.lineTo(-w * 0.04, h / 2 - 2);
    ctx.moveTo(w * 0.04, h / 2 - 2);
    ctx.lineTo(w * 0.17, h / 2 + flameLen);
    ctx.lineTo(w * 0.31, h / 2 - 2);
    ctx.fill();
    // Bright anime inner core
    ctx.fillStyle = nosActive ? '#f0f9ff' : '#fefce8';
    ctx.beginPath();
    ctx.moveTo(-w * 0.24, h / 2 - 1);
    ctx.lineTo(-w * 0.17, h / 2 + flameLen * 0.55);
    ctx.lineTo(-w * 0.1, h / 2 - 1);
    ctx.moveTo(w * 0.1, h / 2 - 1);
    ctx.lineTo(w * 0.17, h / 2 + flameLen * 0.55);
    ctx.lineTo(w * 0.24, h / 2 - 1);
    ctx.fill();
    ctx.restore();
  }

  // 1. TOP FUEL DRAGSTER
  if (isTopFuel) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-w / 2 - 8, h / 2 - 28, 11, 24);
    ctx.fillRect(w / 2 - 3, h / 2 - 28, 11, 24);
    ctx.fillRect(-w / 2 - 2, -h / 2 + 8, 4, 10);
    ctx.fillRect(w / 2 - 2, -h / 2 + 8, 4, 10);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 - 5, -h / 2 + 4, w + 10, 4);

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

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-6, -12, 12, 18);
    ctx.strokeRect(-6, -12, 12, 18);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-6, h / 2 - 38, 12, 18, 4);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.fillRect(-w / 2 - 9, h / 2 - 8, w + 18, 8);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2 - 9, h / 2 - 8, w + 18, 8);
    ctx.restore();
    return;
  }

  // Wheels (wider rear tires on mid-engine exotics, Porsche, ProMod & muscle!)
  ctx.fillStyle = '#090d16';
  const rearTireW = isProMod || isMidEngine || isMuscle || isPorsche ? 8 : 6;
  ctx.fillRect(-w / 2 - 3, -h / 2 + 10, 5, 14);
  ctx.fillRect(w / 2 - 2, -h / 2 + 10, 5, 14);
  ctx.fillRect(-w / 2 - rearTireW + 2, h / 2 - 24, rearTireW, 17);
  ctx.fillRect(w / 2 - 2, h / 2 - 24, rearTireW, 17);

  // Side mirrors (on street cars)
  if (!isProMod) {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    const mirrorY = isMidEngine ? -h / 2 + 22 : isVan ? -h / 2 + 12 : -h / 2 + 26;
    ctx.fillRect(-w / 2 - 4, mirrorY, 4, 5);
    ctx.strokeRect(-w / 2 - 4, mirrorY, 4, 5);
    ctx.fillRect(w / 2, mirrorY, 4, 5);
    ctx.strokeRect(w / 2, mirrorY, 4, 5);
  }

  // 2. OPEN-TOP ROADSTERS (Mazda MX-5 Miata & Honda S2000)
  if (isRoadster) {
    const isMiata = modelId === 'mazda_mx5_na';
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    // Curvy tapered roadster silhouette
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, isMiata ? 13 : 9);
    ctx.fill();
    ctx.stroke();

    // Hood contour creases
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.24, -h / 2 + 6);
    ctx.lineTo(-w * 0.28, -h / 2 + 22);
    ctx.moveTo(w * 0.24, -h / 2 + 6);
    ctx.lineTo(w * 0.28, -h / 2 + 22);
    ctx.stroke();

    // Pop-up headlight doors on MX-5
    if (isMiata) {
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-w / 2 + 4, -h / 2 + 5, 8, 6);
      ctx.strokeRect(w / 2 - 12, -h / 2 + 5, 8, 6);
    }

    // Open-top convertible cockpit tub (dark interior visible from above!)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 22, w - 8, 28, 6);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Raked curved glass windshield frame
    ctx.fillStyle = glassGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 4, -h / 2 + 25);
    ctx.quadraticCurveTo(0, -h / 2 + 19, w / 2 - 4, -h / 2 + 25);
    ctx.lineTo(w / 2 - 5, -h / 2 + 30);
    ctx.quadraticCurveTo(0, -h / 2 + 25, -w / 2 + 5, -h / 2 + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin bucket seats + driver helmet in left seat!
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 6, -h / 2 + 34, 8, 11, 2);
    ctx.roundRect(w / 2 - 14, -h / 2 + 34, 8, 11, 2);
    ctx.fill();

    // Driver helmet (left seat)
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-w / 2 + 10, -h / 2 + 38, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Chrome roll hoops behind seats
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, -h / 2 + 47);
    ctx.lineTo(-2, -h / 2 + 47);
    ctx.moveTo(2, -h / 2 + 47);
    ctx.lineTo(w / 2 - 6, -h / 2 + 47);
    ctx.stroke();

    // Folded black soft-top tonneau behind cockpit
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 50, w - 8, 6);

    // Headlights & Taillights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 1, 7, 3);
    ctx.fillRect(w / 2 - 11, -h / 2 + 1, 7, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-w / 2 + 4, h / 2 - 4, 7, 3);
    ctx.fillRect(w / 2 - 11, h / 2 - 4, 7, 3);
    ctx.restore();
    return;
  }

  // 3. MID-ENGINE EXOTIC SUPERCARS (NSX, Ferrari F40/Testarossa/308, Lambo Countach/Gallardo, Koenigsegg, MR2)
  if (isMidEngine) {
    // Tapered front nose, wider sculpted rear haunches!
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -h / 2);
    ctx.lineTo(w * 0.42, -h / 2);
    ctx.lineTo(w * 0.48, -h * 0.12);
    ctx.lineTo(w * 0.52, h * 0.38);
    ctx.lineTo(w * 0.48, h / 2);
    ctx.lineTo(-w * 0.48, h / 2);
    ctx.lineTo(-w * 0.52, h * 0.38);
    ctx.lineTo(-w * 0.48, -h * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Testarossa / F40 / NSX side air intake channels visible along the flanks
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-w * 0.51, -2, 4, 22);
    ctx.fillRect(w * 0.51 - 4, -2, 4, 22);

    // Cab-forward glossy glasshouse (shifted toward the front nose!)
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 5, -h / 2 + 15, w - 10, 26, 7);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Roof panel (black fighter-jet canopy on NSX, 3D shaded body color on Ferrari/Lambo)
    ctx.fillStyle = isNsx ? '#1e293b' : bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 8, -h / 2 + 24, w - 16, 12, 3);
    ctx.fill();

    // Transparent slatted REAR MID-ENGINE BAY cover!
    ctx.fillStyle = '#0b1120';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 7, 4, w - 14, h / 2 - 14, 3);
    ctx.fill();
    ctx.stroke();

    // Visible V8 / V12 / V6 intake plenum rails inside the mid-engine bay!
    ctx.fillStyle = isFerrari ? '#ef4444' : '#cbd5e1';
    ctx.fillRect(-6, 8, 4, h / 2 - 22);
    ctx.fillRect(2, 8, 4, h / 2 - 22);
    // Louver slats across glass
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.lineWidth = 1.4;
    for (let ly = 11; ly < h / 2 - 12; ly += 5) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 8, ly);
      ctx.lineTo(w / 2 - 8, ly);
      ctx.stroke();
    }

    // Iconic rear wing (F40, Countach, NSX, Koenigsegg, Lancia 037)
    if (
      modelId === 'ferrari_f40' ||
      modelId === 'lamborghini_countach' ||
      isNsx ||
      modelId === 'koenigsegg_ccx' ||
      modelId === 'lancia_037'
    ) {
      ctx.fillStyle = modelId === 'jdm_nsx_r_na2' ? '#0f172a' : color;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-w / 2 - 1, h / 2 - 8, w + 2, 6);
      ctx.strokeRect(-w / 2 - 1, h / 2 - 8, w + 2, 6);
    }

    // Headlights & round Ferrari/exotic taillights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-w * 0.36, -h / 2 + 1, 7, 3);
    ctx.fillRect(w * 0.36 - 7, -h / 2 + 1, 7, 3);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-w * 0.28, h / 2 - 3, 2.8, 0, Math.PI * 2);
    ctx.arc(w * 0.28, h / 2 - 3, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // 4. STANDARD / HATCHBACK / LONG-HOOD SPORTS / CLASSIC / MUSCLE / EV / VAN / WAGON / BEETLE / PORSCHE BODIES
  const cornerRadius = isBeetle
    ? 15
    : isLada || isVolvo || isVan || isHatchback || isMini
      ? 4
      : isSupra || isJdmCoupe || isEvFastback || isPorsche || isLongHoodSports
        ? 11
        : 7;

  // VW Beetle protruding 4-corner fenders & running boards visible from directly above!
  if (isBeetle) {
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    // 4 sculpted rounded Beetle fenders
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 2.5, -h / 2 + 5, 8, 19, 4);
    ctx.roundRect(w / 2 - 5.5, -h / 2 + 5, 8, 19, 4);
    ctx.roundRect(-w / 2 - 2.5, h / 2 - 24, 8, 19, 4);
    ctx.roundRect(w / 2 - 5.5, h / 2 - 24, 8, 19, 4);
    ctx.fill();
    ctx.stroke();
    // Black running boards between fenders
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 - 1.5, -h / 2 + 23, 3.5, h - 46);
    ctx.fillRect(w / 2 - 2, -h / 2 + 23, 3.5, h - 46);
  }

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  if (isPorsche) {
    // True Porsche 911 pear/coke-bottle planform: narrow tapered nose, pinched waist, massive rear haunches!
    ctx.moveTo(-w * 0.36, -h / 2 + 2);
    ctx.quadraticCurveTo(0, -h / 2 - 2, w * 0.36, -h / 2 + 2);
    ctx.quadraticCurveTo(w * 0.47, -h * 0.25, w * 0.43, 0);
    ctx.quadraticCurveTo(w * 0.54, h * 0.25, w * 0.48, h / 2 - 3);
    ctx.quadraticCurveTo(0, h / 2 + 1, -w * 0.48, h / 2 - 3);
    ctx.quadraticCurveTo(-w * 0.54, h * 0.25, -w * 0.43, 0);
    ctx.quadraticCurveTo(-w * 0.47, -h * 0.25, -w * 0.36, -h / 2 + 2);
    ctx.closePath();
  } else if (modelId === 'skyline_gtr_r34' || modelId === 'jdm_nismo_400r' || modelId === 'nissan_r34_gt500') {
    // True R34 Coke-bottle planform: flared front fenders, pinched cabin, muscular squared rear haunches!
    ctx.moveTo(-w * 0.44, -h / 2);
    ctx.lineTo(w * 0.44, -h / 2);
    ctx.lineTo(w * 0.52, -h * 0.24);
    ctx.lineTo(w * 0.46, 0);
    ctx.lineTo(w * 0.54, h * 0.32);
    ctx.lineTo(w * 0.47, h / 2);
    ctx.lineTo(-w * 0.47, h / 2);
    ctx.lineTo(-w * 0.54, h * 0.32);
    ctx.lineTo(-w * 0.46, 0);
    ctx.lineTo(-w * 0.52, -h * 0.24);
    ctx.closePath();
  } else if (isLongHoodSports) {
    // Tapered aerodynamic nose + sculpted wider rear haunches for Corvette / Viper / Aston / Supra / Z!
    ctx.moveTo(-w * 0.43, -h / 2);
    ctx.lineTo(w * 0.43, -h / 2);
    ctx.lineTo(w * 0.49, -h * 0.16);
    ctx.lineTo(w * 0.5, h * 0.36);
    ctx.lineTo(w * 0.45, h / 2);
    ctx.lineTo(-w * 0.45, h / 2);
    ctx.lineTo(-w * 0.5, h * 0.36);
    ctx.lineTo(-w * 0.49, -h * 0.16);
    ctx.closePath();
  } else {
    ctx.roundRect(-w / 2, -h / 2, w, h, cornerRadius);
  }
  ctx.fill();
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // v0.7 Beta: Detail Putka Custom Vinyl Wraps / Liveries rendered crisply in Top-Down View!
  const wrap = cosmetics?.liveryWrap ?? 'none';
  if (wrap !== 'none') {
    ctx.save();
    if (wrap === 'racing_stripes') {
      // Twin precision Le Mans white + gold pinstripe racing stripes nose-to-tail
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-6.5, -h / 2 + 1.5, 4.5, h - 3);
      ctx.fillRect(2, -h / 2 + 1.5, 4.5, h - 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-7.8, -h / 2 + 1.5, 1.1, h - 3);
      ctx.fillRect(6.7, -h / 2 + 1.5, 1.1, h - 3);
    } else if (wrap === 'rally_stripe') {
      // Iconic Tri-Color diagonal motorsport stripes across hood & roof
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 2, -h / 2 + 12);
      ctx.lineTo(w / 2 - 2, -h / 2 + 2);
      ctx.lineTo(w / 2 - 2, -h / 2 + 8);
      ctx.lineTo(-w / 2 + 2, -h / 2 + 18);
      ctx.closePath();
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 2, -h / 2 + 18);
      ctx.lineTo(w / 2 - 2, -h / 2 + 8);
      ctx.lineTo(w / 2 - 2, -h / 2 + 13);
      ctx.lineTo(-w / 2 + 2, -h / 2 + 23);
      ctx.closePath();
      ctx.fillStyle = '#1d4ed8';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 2, -h / 2 + 23);
      ctx.lineTo(w / 2 - 2, -h / 2 + 13);
      ctx.lineTo(w / 2 - 2, -h / 2 + 17.5);
      ctx.lineTo(-w / 2 + 2, -h / 2 + 27.5);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    } else if (wrap === 'side_flames') {
      // Multi-tone hot-rod hood flames licking back from nose
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, -h / 2 + 1);
      ctx.lineTo(w * 0.42, -h / 2 + 1);
      ctx.lineTo(w * 0.36, -h / 2 + 24);
      ctx.lineTo(w * 0.16, -h / 2 + 15);
      ctx.lineTo(0, -h / 2 + 27);
      ctx.lineTo(-w * 0.16, -h / 2 + 15);
      ctx.lineTo(-w * 0.36, -h / 2 + 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-w * 0.32, -h / 2 + 2);
      ctx.lineTo(w * 0.32, -h / 2 + 2);
      ctx.lineTo(w * 0.24, -h / 2 + 16);
      ctx.lineTo(0, -h / 2 + 19);
      ctx.lineTo(-w * 0.24, -h / 2 + 16);
      ctx.closePath();
      ctx.fill();
    } else if (wrap === 'two_tone_black') {
      // Gloss-black motorsport roof & lower skirt accent with silver pinstripe
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-w / 2 + 2, -h / 2 + 2, 3, h - 4);
      ctx.fillRect(w / 2 - 5, -h / 2 + 2, 3, h - 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-w / 2 + 5, -h / 2 + 2, 1, h - 4);
      ctx.fillRect(w / 2 - 6, -h / 2 + 2, 1, h - 4);
    } else if (wrap === 'carbon_hood') {
      // Realistic crosshatch woven carbon-fiber hood + metallic hood pins!
      const hoodH = Math.min(23, h * 0.3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-w / 2 + 3.5, -h / 2 + 2, w - 7, hoodH);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 0.8;
      for (let cy = -h / 2 + 4; cy < -h / 2 + hoodH; cy += 3.5) {
        ctx.beginPath();
        ctx.moveTo(-w / 2 + 4, cy);
        ctx.lineTo(w / 2 - 4, cy);
        ctx.stroke();
      }
      // Chrome hood pins
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(-w * 0.28, -h / 2 + 6, 1.3, 0, Math.PI * 2);
      ctx.arc(w * 0.28, -h / 2 + 6, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle hood character creases on standard/muscle/JDM cars
  if (!isVan && !isBeetle) {
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.25, -h / 2 + 5);
    ctx.lineTo(-w * 0.28, -h / 2 + 20);
    ctx.moveTo(w * 0.25, -h / 2 + 5);
    ctx.lineTo(w * 0.28, -h / 2 + 20);
    ctx.stroke();
  }

  // Model-specific iconic details & racing liveries
  if (isVolvo) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 + 1, -h / 2 - 3, w - 2, 5);
    ctx.fillRect(-w / 2 + 1, h / 2 - 2, w - 2, 5);
  } else if (isLada) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-w / 2 + 2, -h / 2 - 2, w - 4, 3);
    ctx.fillRect(-w / 2 + 2, h / 2 - 1, w - 4, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.moveTo(0, -h / 2 + 4);
    ctx.lineTo(0, -h / 2 + 20);
    ctx.stroke();
  } else if (isBmw) {
    // Classic BMW kidney grilles + M-Motorsport tri-color hood corner stripe on M models
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, -h / 2 - 1, 4, 3);
    ctx.fillRect(1, -h / 2 - 1, 4, 3);
    ctx.fillRect(-w / 2 + 3, h / 2 - 5, w - 6, 3);
    if (modelId.includes('_m3') || modelId.includes('_m5') || modelId === 'bmw_2002_turbo' || modelId === 'de_m3_csl') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-w / 2 + 3, -h / 2 + 2, 3, h - 4);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-w / 2 + 6, -h / 2 + 2, 3, h - 4);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-w / 2 + 9, -h / 2 + 2, 2.5, h - 4);
    }
  } else if (modelId === 'pontiac_firebird_77') {
    // Iconic Bandit Golden Screaming Chicken hood emblem!
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -h / 2 + 4);
    ctx.lineTo(-10, -h / 2 + 14);
    ctx.lineTo(-4, -h / 2 + 19);
    ctx.lineTo(0, -h / 2 + 14);
    ctx.lineTo(4, -h / 2 + 19);
    ctx.lineTo(10, -h / 2 + 14);
    ctx.closePath();
    ctx.fill();
  } else if (modelId === 'dodge_viper_gts' || modelId === 'dodge_viper_acr') {
    // Iconic Viper twin white racing stripes (plus ACR red driver accent)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-7, -h / 2 + 1, 5, h - 2);
    ctx.fillRect(2, -h / 2 + 1, 5, h - 2);
    if (modelId === 'dodge_viper_acr') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-9, -h / 2 + 1, 2.5, h - 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-w / 2 - 2, h / 2 - 7, w + 4, 4);
    }
  } else if (modelId === 'lancia_delta_hf') {
    // Iconic Martini racing stripes across hood & roof
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-6, -h / 2 + 2, 4, h - 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-2, -h / 2 + 2, 4, h - 4);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(2, -h / 2 + 2, 4, h - 4);
  } else if (modelId === 'toyota_ae86') {
    // Initial D Panda AE86 carbon/black hood!
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-w / 2 + 3, -h / 2 + 2, w - 6, 20);
  } else if (isMini) {
    // Mini twin white bonnet stripes
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-7, -h / 2 + 2, 3.5, 16);
    ctx.fillRect(3.5, -h / 2 + 2, 3.5, 16);
  } else if (isMuscle) {
    // Dual racing stripes + hood scoop
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(-7, -h / 2 + 2, 5, h - 4);
    ctx.fillRect(2, -h / 2 + 2, 5, h - 4);
  } else if (isPorsche) {
    // Iconic Porsche whale-tail rear spoiler & rear louvers
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 2, h / 2 - 14, w - 4, 11, 4);
    ctx.fill();
    ctx.stroke();
  } else if (modelId.startsWith('subaru_') || modelId === 'jdm_22b_sti') {
    // Subaru Impreza WRX STI: Iconic central TMIC hood scoop + rally wing
    ctx.fillStyle = shadeHex(color, -24);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-6.5, -h / 2 + 8, 13, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, -h / 2 + 8, 10, 2.5);
    // Stadium rally wing
    ctx.fillStyle = color;
    ctx.fillRect(-w / 2 - 1, h / 2 - 7.5, w + 2, 4.5);
    ctx.strokeRect(-w / 2 - 1, h / 2 - 7.5, w + 2, 4.5);
  } else if (modelId.startsWith('mitsubishi_evo')) {
    // Mitsubishi Lancer Evo: Hot-air hood extractor vents + roof vortex generators + carbon wing!
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5.5, -h / 2 + 9, 11, 6);
    ctx.fillRect(-11, -h / 2 + 12, 3.5, 5);
    ctx.fillRect(7.5, -h / 2 + 12, 3.5, 5);
    // Roof vortex generators along rear glass top
    for (let vx = -9; vx <= 9; vx += 4.5) {
      ctx.fillRect(vx - 0.8, h * 0.08, 1.6, 3);
    }
    // Carbon rear wing
    ctx.fillRect(-w / 2 - 1, h / 2 - 7, w + 2, 4.5);
  } else if (modelId.startsWith('skyline_gtr_') || modelId === 'jdm_nismo_400r' || modelId === 'nissan_r34_gt500') {
    // Nissan Skyline GT-R: Asymmetric hood NACA duct + tall rear wing + iconic 4 round taillights!
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(3, -h / 2 + 9);
    ctx.lineTo(8, -h / 2 + 9);
    ctx.lineTo(9.5, -h / 2 + 16);
    ctx.lineTo(1.5, -h / 2 + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-w / 2 - 1, h / 2 - 7.5, w + 2, 4.5);
    ctx.strokeRect(-w / 2 - 1, h / 2 - 7.5, w + 2, 4.5);
  } else if (isJdmCoupe) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-w / 2 + 3, -h / 2 + 4, 8, 6);
    ctx.strokeRect(w / 2 - 11, -h / 2 + 4, 8, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-w / 2 - 1, h / 2 - 7, w + 2, 4);
  } else if (isSupra) {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 1, h / 2 - 9, w + 2, 6, 3);
    ctx.fill();
    ctx.stroke();
  } else if (isProMod) {
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-7, -h / 2 + 9, 14, 14);
    ctx.strokeRect(-7, -h / 2 + 9, 14, 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-5, -h / 2 + 7, 10, 4);
    ctx.fillRect(-5, h / 2 - 1, 10, 6);
  }

  // Cabin / Roofline / Pickup bed / Van roof / Panoramic EV glass
  if (isPickup) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 22, w - 8, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-w / 2 + 4, h / 2 - 34, w - 8, 29);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-w / 2 + 4, h / 2 - 34, w - 8, 29);
  } else if (isVan) {
    // Cab-forward windshield right at the front + long ribbed van roof
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 5, w - 8, 12, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.25)';
    ctx.lineWidth = 1.5;
    for (let ry = -h / 2 + 24; ry < h / 2 - 10; ry += 10) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 5, ry);
      ctx.lineTo(w / 2 - 5, ry);
      ctx.stroke();
    }
  } else if (isEvFastback) {
    // Full-length panoramic dark glass roof (Tesla / Taycan)
    ctx.fillStyle = '#0b1120';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 5, -h / 2 + 16, w - 10, h - 28, 7);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (isWagon) {
    // Full-length wagon cabin & roof rails extending right to the tailgate
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 19, w - 8, h - 24, 4);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 6, -h / 2 + 28, w - 12, h - 38, 3);
    ctx.fill();
    // Roof rails
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 7, -h / 2 + 30);
    ctx.lineTo(-w / 2 + 7, h / 2 - 12);
    ctx.moveTo(w / 2 - 7, -h / 2 + 30);
    ctx.lineTo(w / 2 - 7, h / 2 - 12);
    ctx.stroke();
  } else if (isHatchback || isMini) {
    // TRUE HATCHBACK PROPORTIONS (Fiat 127, Golf, 205 GTI, Civic EG, Mini, Lancia Delta):
    // Short front hood + greenhouse & roof extending ALL THE WAY to the chopped rear hatch (NO sedan trunk!)
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 3.5, -h / 2 + 14, w - 7, h - 18, 3.5);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Wide flat hatchback roof leaving only the sloped rear hatch window at the very back!
    ctx.fillStyle = isMini ? '#f8fafc' : bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 5.5, -h / 2 + 22, w - 11, h - 34, 2.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Rear hatch wiper blade on the rear glass + classic protruding rear bumper
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, h / 2 - 5);
    ctx.lineTo(5, h / 2 - 9);
    ctx.stroke();
    ctx.fillStyle = isMini || modelId === 'fiat_127' || modelId === 'datsun_100a' ? '#e2e8f0' : '#1e293b';
    ctx.fillRect(-w / 2 + 2, h / 2 - 1, w - 4, 2.8);
  } else if (isLongHoodSports) {
    // TRUE LONG-HOOD FRONT-ENGINE SPORTS CAR (Corvette, Viper, Aston, TVR, Supra, 240Z/350Z):
    // Extra-long hood with vents + compact cab-rearward cockpit & wrap-around glass hatch!
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 5, -h / 2 + 28, w - 10, h - 37, 6);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 7.5, -h / 2 + 37, w - 15, 16, 3.5);
    ctx.fill();
    // Hood heat-extraction louver vents
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-7, -h / 2 + 12, 4, 8);
    ctx.fillRect(3, -h / 2 + 12, 4, 8);
  } else {
    // Classic 3-Box Sedan / Coupe / Muscle
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -h / 2 + 20, w - 8, Math.min(34, h - 32), 5);
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 6, -h / 2 + 28, w - 12, Math.min(18, h - 46), 3);
    ctx.fill();
  }

  // v0.7 Beta: Anime Side Mirrors, Diagonal Windshield Shine & Visual Tuning/Wear Cues
  // Side mirrors
  ctx.fillStyle = shadeHex(color, -18);
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 3.5, -h * 0.18, 4, 5.5, 1.5);
  ctx.roundRect(w / 2 - 0.5, -h * 0.18, 4, 5.5, 1.5);
  ctx.fill();
  ctx.stroke();

  // Classic anime diagonal windshield shine streaks
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.24, -h * 0.12);
  ctx.lineTo(-w * 0.06, -h * 0.24);
  ctx.moveTo(-w * 0.12, -h * 0.10);
  ctx.lineTo(w * 0.04, -h * 0.21);
  ctx.stroke();
  ctx.restore();

  // Wide rear drag slicks protruding slightly from rear arches
  if (cosmetics?.hasDragSlicks) {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-w / 2 - 3.5, h / 2 - 22, 4.5, 15);
    ctx.strokeRect(-w / 2 - 3.5, h / 2 - 22, 4.5, 15);
    ctx.fillRect(w / 2 - 1, h / 2 - 22, 4.5, 15);
    ctx.strokeRect(w / 2 - 1, h / 2 - 22, 4.5, 15);
  }

  // Hood blower / supercharger scoop on high-boost builds
  if (cosmetics?.hasBlowerScoop && !isEvFastback && !isMidEngine) {
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-5.5, -h / 2 + 8, 11, 13, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-4, -h / 2 + 7, 8, 2.5);
  }

  // Rear racing wing / drag spoiler
  if (cosmetics?.hasSpoiler) {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 2, h / 2 - 7.5, w + 4, 5, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillRect(-w / 2 - 2, h / 2 - 8, 2.5, 6);
    ctx.fillRect(w / 2 - 0.5, h / 2 - 8, 2.5, 6);
  }

  // Rust / wear patches on rough condition cars
  if ((cosmetics?.rustLevel ?? 0) > 0.25) {
    ctx.fillStyle = `rgba(146, 64, 14, ${Math.min(0.65, (cosmetics?.rustLevel ?? 0) * 0.7)})`;
    ctx.beginPath();
    ctx.ellipse(-w * 0.22, -h * 0.3, 4.5, 3, 0.3, 0, Math.PI * 2);
    ctx.ellipse(w * 0.25, h * 0.26, 5, 3.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Headlights & Glowing Taillights
  ctx.fillStyle = isEvFastback ? '#e0f2fe' : '#fef08a';
  ctx.fillRect(-w / 2 + 3, -h / 2 + 1, 7, 3);
  ctx.fillRect(w / 2 - 10, -h / 2 + 1, 7, 3);

  ctx.save();
  ctx.shadowColor = '#ef4444';
  ctx.shadowBlur = 7;
  ctx.fillStyle = '#ef4444';
  if (isEvFastback) {
    // Sleek full-width rear LED lightbar
    ctx.fillRect(-w / 2 + 4, h / 2 - 4, w - 8, 2.5);
  } else if (modelId.startsWith('skyline_gtr_') || modelId === 'jdm_nismo_400r' || modelId === 'nissan_r34_gt500') {
    // Iconic 4 round Skyline GT-R "afterburner" quad taillights!
    for (const tx of [-w / 2 + 5.5, -w / 2 + 11, w / 2 - 11, w / 2 - 5.5]) {
      ctx.beginPath();
      ctx.arc(tx, h / 2 - 2.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillRect(-w / 2 + 3, h / 2 - 4, 7, 3);
    ctx.fillRect(w / 2 - 10, h / 2 - 4, 7, 3);
  }
  ctx.restore();

  ctx.restore();
}
