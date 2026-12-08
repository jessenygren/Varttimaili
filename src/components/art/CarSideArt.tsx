import { useId } from 'react';
import { getCarModel } from '../../data/cars';
import { CustomWheelStyleId, HeadlightTypeId, LiveryWrapId, WindowTintId } from '../../types';

interface CarSideArtProps {
  modelId: string;
  color: string;
  className?: string;
  rustLevel?: number; // 0..1 visible corrosion on worn used cars
  windowTint?: WindowTintId;
  headlightType?: HeadlightTypeId;
  liveryWrap?: LiveryWrapId;
  customWheelStyle?: CustomWheelStyleId;
  customWheelColor?: string;
}

type WheelStyle = 'steel' | 'bbs' | 'alloy' | 'muscle' | 'ev_aero' | 'slick' | 'skinny' | 'fuchs' | 'inca';

/** Lighten (+amount) or darken (-amount) a hex paint color for studio 3D metallic gradients */
function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/** Determine if a hex color is very dark so we can add crisp studio rim highlights */
function isDarkColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return r * 0.299 + g * 0.587 + b * 0.114 < 65;
}

function BaseWheel({
  cx,
  cy,
  r,
  style = 'steel',
  rimColor,
  caliperColor = '#ef4444',
}: {
  cx: number;
  cy: number;
  r: number;
  style?: WheelStyle;
  rimColor?: string;
  caliperColor?: string;
}) {
  const fillRim =
    rimColor ??
    (style === 'steel'
      ? '#cbd5e1'
      : style === 'ev_aero'
        ? '#475569'
        : style === 'bbs'
          ? '#f1f5f9'
          : style === 'fuchs'
            ? '#e2e8f0'
            : '#e2e8f0');
  const rimR =
    r *
    (style === 'slick'
      ? 0.44
      : style === 'alloy' || style === 'bbs' || style === 'ev_aero' || style === 'fuchs' || style === 'inca'
        ? 0.67
        : 0.56);

  return (
    <g>
      {/* Recessed dark wheel-arch cutout behind tire */}
      <circle cx={cx} cy={cy - 1.2} r={r + 2.4} fill="#04070f" />
      {/* Tire rubber */}
      <circle cx={cx} cy={cy} r={r} fill="#141923" stroke="#020617" strokeWidth="2.1" />
      {/* Subtle tire sidewall sheen */}
      <circle cx={cx} cy={cy} r={r * 0.85} fill="none" stroke="#334155" strokeWidth="1.1" opacity="0.65" />

      {/* White-letter muscle tire sidewall */}
      {style === 'muscle' && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.78}
          fill="none"
          stroke="#f8fafc"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          opacity="0.88"
        />
      )}
      {/* Yellow-letter Hoosier drag slick */}
      {style === 'slick' && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.74}
          fill="none"
          stroke="#facc15"
          strokeWidth="1.9"
          strokeDasharray="5 4"
        />
      )}

      {/* Outer polished rim lip */}
      <circle
        cx={cx}
        cy={cy}
        r={rimR}
        fill="#0b1120"
        stroke={style === 'bbs' || style === 'fuchs' || style === 'muscle' ? '#f1f5f9' : fillRim}
        strokeWidth={style === 'bbs' || style === 'fuchs' ? '2.4' : '2.1'}
      />

      {/* Metallic brake disc rotor + colored caliper inside open sporty rims */}
      {(style === 'alloy' || style === 'ev_aero') && (
        <g>
          <circle cx={cx} cy={cy} r={rimR * 0.76} fill="#475569" opacity="0.65" />
          <path
            d={`M ${cx + rimR * 0.35} ${cy - rimR * 0.52} A ${rimR * 0.65} ${rimR * 0.65} 0 0 1 ${cx + rimR * 0.65} ${cy + rimR * 0.14}`}
            fill="none"
            stroke={caliperColor}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Classic stamped steelie wheel with vent holes & chrome hubcap */}
      {style === 'steel' && (
        <g>
          <circle cx={cx} cy={cy} r={rimR * 0.86} fill={fillRim} stroke="#020617" strokeWidth="1.2" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={cx + Math.cos(rad) * (rimR * 0.58)}
                cy={cy + Math.sin(rad) * (rimR * 0.58)}
                r={rimR * 0.12}
                fill="#1e293b"
              />
            );
          })}
        </g>
      )}

      {/* Cragar S/S Muscle Deep-Dish 5-Spoke Chrome Star */}
      {style === 'muscle' && (
        <g>
          <circle cx={cx} cy={cy} r={rimR * 0.84} fill="#090d16" />
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const perp = rad + Math.PI / 2;
            const tx = cx + Math.cos(rad) * (rimR * 0.88);
            const ty = cy + Math.sin(rad) * (rimR * 0.88);
            const w1 = rimR * 0.24;
            const w2 = rimR * 0.11;
            const pts = `${cx + Math.cos(perp) * w1},${cy + Math.sin(perp) * w1} ${tx + Math.cos(perp) * w2},${ty + Math.sin(perp) * w2} ${tx - Math.cos(perp) * w2},${ty - Math.sin(perp) * w2} ${cx - Math.cos(perp) * w1},${cy - Math.sin(perp) * w1}`;
            return (
              <polygon
                key={deg}
                points={pts}
                fill={fillRim}
                stroke="#020617"
                strokeWidth="0.7"
              />
            );
          })}
        </g>
      )}

      {/* Hoosier Drag Slick / Skinny Drag-Lite Dish */}
      {(style === 'slick' || style === 'skinny') && (
        <g>
          <circle cx={cx} cy={cy} r={rimR * 0.85} fill={fillRim} stroke="#020617" strokeWidth="1.2" />
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={cx + Math.cos(rad) * (rimR * 0.52)}
                cy={cy + Math.sin(rad) * (rimR * 0.52)}
                r={rimR * 0.14}
                fill="#0f172a"
              />
            );
          })}
        </g>
      )}

      {/* 5-Spoke Sport Alloy */}
      {style === 'alloy' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const perp = rad + Math.PI / 2;
            const tx = cx + Math.cos(rad) * (rimR - 1);
            const ty = cy + Math.sin(rad) * (rimR - 1);
            const w1 = rimR * 0.16;
            const w2 = rimR * 0.08;
            const pts = `${cx + Math.cos(perp) * w1},${cy + Math.sin(perp) * w1} ${tx + Math.cos(perp) * w2},${ty + Math.sin(perp) * w2} ${tx - Math.cos(perp) * w2},${ty - Math.sin(perp) * w2} ${cx - Math.cos(perp) * w1},${cy - Math.sin(perp) * w1}`;
            return <polygon key={deg} points={pts} fill={fillRim} stroke="#020617" strokeWidth="0.55" />;
          })}
        </g>
      )}

      {/* Iconic Porsche Fuchs 5-Petal Cloverleaf Forged Wheel */}
      {style === 'fuchs' && (
        <g>
          <circle cx={cx} cy={cy} r={rimR * 0.86} fill="#090d16" />
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const perp = rad + Math.PI / 2;
            const px = cx + Math.cos(rad) * (rimR * 0.78);
            const py = cy + Math.sin(rad) * (rimR * 0.78);
            const bw = rimR * 0.15;
            const tw = rimR * 0.25;
            const pts = `${cx + Math.cos(perp) * bw},${cy + Math.sin(perp) * bw} ${px + Math.cos(perp) * tw},${py + Math.sin(perp) * tw} ${px - Math.cos(perp) * tw},${py - Math.sin(perp) * tw} ${cx - Math.cos(perp) * bw},${cy - Math.sin(perp) * bw}`;
            return (
              <polygon
                key={deg}
                points={pts}
                fill={fillRim}
                stroke="#020617"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      )}

      {/* Iconic Saab 3-Spoke Inca Turbine Wheel */}
      {style === 'inca' && (
        <g>
          <circle cx={cx} cy={cy} r={rimR * 0.86} fill="#0f172a" />
          {[20, 140, 260].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const perp = rad + Math.PI / 2;
            const tx = cx + Math.cos(rad) * (rimR * 0.88);
            const ty = cy + Math.sin(rad) * (rimR * 0.88);
            const w1 = rimR * 0.28;
            const w2 = rimR * 0.22;
            const pts = `${cx + Math.cos(perp) * w1},${cy + Math.sin(perp) * w1} ${tx + Math.cos(perp) * w2},${ty + Math.sin(perp) * w2} ${tx - Math.cos(perp) * w2},${ty - Math.sin(perp) * w2} ${cx - Math.cos(perp) * w1},${cy - Math.sin(perp) * w1}`;
            return <polygon key={deg} points={pts} fill={fillRim} stroke="#020617" strokeWidth="0.8" />;
          })}
        </g>
      )}

      {/* Authentic BBS RS / Honeycomb Cross-Mesh Multi-Spoke Rim */}
      {style === 'bbs' && (
        <g>
          {/* Deep dark recessed barrel behind mesh */}
          <circle cx={cx} cy={cy} r={rimR * 0.86} fill="#090d16" />
          {/* Inner step-lip bolt ring */}
          <circle
            cx={cx}
            cy={cy}
            r={rimR * 0.82}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="0.9"
            strokeDasharray="1.1 1.4"
          />
          {/* Crisscrossing Y-Spoke BBS Honeycomb Mesh (10 pairs = 20 angled spokes!) */}
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => {
            const rA = ((deg - 12) * Math.PI) / 180;
            const rB = ((deg + 12) * Math.PI) / 180;
            const rM = (deg * Math.PI) / 180;
            const innerR = rimR * 0.34;
            const outerR = rimR * 0.82;
            const mx = cx + Math.cos(rM) * innerR;
            const my = cy + Math.sin(rM) * innerR;
            return (
              <g key={deg} stroke={fillRim} strokeWidth="0.85" strokeLinecap="round">
                <line x1={mx} y1={my} x2={cx + Math.cos(rA) * outerR} y2={cy + Math.sin(rA) * outerR} />
                <line x1={mx} y1={my} x2={cx + Math.cos(rB) * outerR} y2={cy + Math.sin(rB) * outerR} />
              </g>
            );
          })}
          {/* Iconic BBS Center-Lock Hex Cap */}
          <circle cx={cx} cy={cy} r={rimR * 0.35} fill={fillRim} stroke="#020617" strokeWidth="0.9" />
          <circle cx={cx} cy={cy} r={rimR * 0.19} fill="#1e293b" stroke="#facc15" strokeWidth="0.7" />
        </g>
      )}

      {/* Modern EV Aero Directional Turbine Blades */}
      {style === 'ev_aero' && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const radTip = ((deg + 16) * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={cx + Math.cos(rad) * (rimR * 0.25)}
                y1={cy + Math.sin(rad) * (rimR * 0.25)}
                x2={cx + Math.cos(radTip) * (rimR * 0.88)}
                y2={cy + Math.sin(radTip) * (rimR * 0.88)}
                stroke={fillRim}
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            );
          })}
        </g>
      )}

      {/* Center cap / hub */}
      {style !== 'bbs' && (
        <>
          <circle
            cx={cx}
            cy={cy}
            r={r * (style === 'steel' ? 0.3 : 0.2)}
            fill={style === 'steel' || style === 'muscle' ? '#f8fafc' : '#1e293b'}
            stroke="#020617"
            strokeWidth="1.1"
          />
          <circle cx={cx} cy={cy} r={r * 0.08} fill="#e2e8f0" />
        </>
      )}
    </g>
  );
}

/** Shared studio gloss highlight line */
function StudioShine({ d, opacity = 0.45 }: { d: string; opacity?: number }) {
  return <path d={d} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity={opacity} />;
}

/** Shared side mirror + door handle + panel shutline helper */
function DoorDetails({
  doorX1,
  doorX2,
  handleX,
  handleY = 47,
  mirrorX,
  mirrorY = 40,
  paintFill,
  chromeHandle = false,
}: {
  doorX1: number;
  doorX2: number;
  handleX: number;
  handleY?: number;
  mirrorX: number;
  mirrorY?: number;
  paintFill: string;
  chromeHandle?: boolean;
}) {
  return (
    <g>
      {/* Subtle panel shutlines */}
      <line x1={doorX1} y1={43} x2={doorX1} y2={62} stroke="#020617" strokeWidth="1.1" opacity="0.42" />
      <line x1={doorX2} y1={43} x2={doorX2} y2={62} stroke="#020617" strokeWidth="1.1" opacity="0.42" />
      {/* Door handle */}
      <rect
        x={handleX}
        y={handleY}
        width="7.5"
        height="2.4"
        rx="1"
        fill={chromeHandle ? '#e2e8f0' : '#0f172a'}
        stroke="#020617"
        strokeWidth="0.8"
      />
      {/* Side mirror */}
      <ellipse cx={mirrorX} cy={mirrorY} rx="4.2" ry="2.5" fill={paintFill} stroke="#020617" strokeWidth="1.4" />
    </g>
  );
}

export function CarSideArt({
  modelId,
  color,
  className = 'h-20 w-44',
  rustLevel = 0,
  windowTint = 'none',
  headlightType = 'halogen',
  liveryWrap = 'none',
  customWheelStyle = 'stock',
  customWheelColor,
}: CarSideArtProps) {
  const Wheel = (props: Parameters<typeof BaseWheel>[0]) => (
    <BaseWheel
      {...props}
      style={customWheelStyle && customWheelStyle !== 'stock' ? customWheelStyle : props.style}
      rimColor={customWheelColor || props.rimColor}
    />
  );
  const uid = useId().replace(/:/g, '');
  const model = getCarModel(modelId);
  const paintFill = `url(#${uid}-paint)`;
  const glassFill = `url(#${uid}-glass)`;
  const darkCar = isDarkColor(color);
  // Dark cars get a higher studio highlight lift so black/dark-grey cars pop off the dark card UI!
  const paintLight = shadeHex(color, darkCar ? 66 : 44);
  const paintMid = darkCar ? shadeHex(color, 18) : color;
  const paintDark = shadeHex(color, darkCar ? -22 : -46);
  // Always pure crisp black outline regardless of paint shade!
  const outlineStroke = '#020617';

  const renderCar = () => {
    // =========================================================================
    // 0A. OPEN-TOP ROADSTERS — Mazda MX-5 Miata ('91), Honda S2000 ('00), Shelby Cobra 427 ('66)
    // =========================================================================
    if (modelId === 'mazda_mx5_na' || modelId === 'honda_s2000' || modelId === 'shelby_cobra_427') {
      const isMiata = modelId === 'mazda_mx5_na';
      const isCobra = modelId === 'shelby_cobra_427';
      return (
        <g>
          {/* Open convertible cockpit: sculpted seats, headrests & steering wheel */}
          <path d="M 78 46 L 83 32 C 85 29 91 29 92 33 L 91 46 Z" fill="#1e293b" stroke="#020617" strokeWidth="1.9" />
          <path d="M 90 46 L 94 34 C 96 31 101 31 102 35 L 101 46 Z" fill="#334155" stroke="#020617" strokeWidth="1.6" />
          {/* Chrome roll hoops / Cobra single racing rollbar */}
          <path
            d={
              isCobra
                ? 'M 73 44 L 77 26 C 79 22 86 22 88 26 L 90 44'
                : isMiata
                  ? 'M 68 44 C 70 33 81 33 83 44'
                  : 'M 68 44 C 70 32 79 32 81 44 M 80 44 C 82 32 91 32 93 44'
            }
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="2.5"
          />
          {/* Steering wheel inside cabin */}
          <line x1="115" y1="36" x2="122" y2="45" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          {/* Folded soft-top tonneau (Miata & S2000) */}
          {!isCobra && <path d="M 48 45 C 53 39 68 38 75 45 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.8" />}
          {/* Properly raked backward-leaning windshield */}
          <polygon
            points={isCobra ? '133,44 120,30 116,31 126,44' : '137,45 117,27 112,28 128,45'}
            fill={glassFill}
            stroke="#020617"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line
            x1={isCobra ? 132 : 136}
            y1={isCobra ? 44 : 45}
            x2={isCobra ? 119 : 116}
            y2={isCobra ? 30 : 27}
            stroke={isCobra ? '#e2e8f0' : paintLight}
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Sculpted Roadster Body Shell */}
          <path
            d={
              isCobra
                ? 'M 27 60 C 26 47 36 41 56 42 C 74 43 116 44 136 42 C 160 39 184 44 194 54 C 198 58 196 64 188 65 L 34 65 Z'
                : isMiata
                  ? 'M 25 60 C 23 50 28 43 44 43 L 136 44 C 158 44 182 46 194 53 C 199 56 198 63 190 65 L 33 65 C 27 65 25 63 25 60 Z'
                  : 'M 23 61 L 26 44 L 68 42 L 138 43 L 191 48 C 199 50 201 57 196 65 L 28 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Lower rocker panel shadow */}
          <path d="M 73 62 L 146 62 L 145 65 L 74 65 Z" fill="#0f172a" opacity="0.65" />
          <StudioShine d={isMiata ? 'M 36 47 C 76 46 142 46 184 52' : 'M 34 46 L 184 50'} />

          {/* Cobra iconic white racing roundel + chrome side-exit exhaust + hood scoop */}
          {isCobra ? (
            <>
              <path d="M 152 42 L 172 38 L 175 43 Z" fill={paintFill} stroke="#020617" strokeWidth="1.6" />
              <circle cx="105" cy="54" r="7.5" fill="#f8fafc" stroke="#020617" strokeWidth="1.2" />
              <text x="105" y="57" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="900" fontFamily="monospace">
                427
              </text>
              {/* Iconic chrome side-exit exhaust pipe */}
              <path d="M 142 54 L 134 62 L 74 62" fill="none" stroke="#e2e8f0" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M 142 54 L 134 62 L 74 62" fill="none" stroke="#020617" strokeWidth="1.1" strokeLinecap="round" />
              <circle cx="188" cy="52" r="4" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
            </>
          ) : (
            <>
              <DoorDetails
                doorX1={80}
                doorX2={130}
                handleX={89}
                handleY={49}
                mirrorX={127}
                mirrorY={42}
                paintFill={paintFill}
                chromeHandle={isMiata}
              />
              {isMiata ? (
                <>
                  {/* Miata pop-up headlight lid + amber bumper light + chrome fuel cap */}
                  <path d="M 167 47 L 184 50" stroke="#020617" strokeWidth="1.6" strokeLinecap="round" />
                  <ellipse cx="187" cy="57" rx="4.5" ry="2.2" fill="#facc15" stroke="#020617" strokeWidth="1.2" />
                  <circle cx="46" cy="48" r="2.3" fill="#e2e8f0" stroke="#020617" strokeWidth="0.9" />
                </>
              ) : (
                <>
                  {/* S2000 sharp headlamp + chrome S2000 fender badge */}
                  <polygon points="180,49 196,52 194,57 177,54" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
                  <rect x="135" y="51" width="9" height="2.2" rx="0.8" fill="#e2e8f0" stroke="#020617" strokeWidth="0.6" />
                </>
              )}
              <rect x="19" y="61" width="9" height="3.2" rx="1" fill="#cbd5e1" stroke="#020617" strokeWidth="1.2" />
            </>
          )}
          <rect x="24" y="47" width="7" height="5" rx="2" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={58} cy={65} r={14} style={isCobra ? 'muscle' : 'alloy'} />
          <Wheel cx={162} cy={65} r={14} style={isCobra ? 'muscle' : 'alloy'} />
        </g>
      );
    }

    // =========================================================================
    // 0B. HONDA NSX ('92) & NSX-R NA2 ('02) — Fighter-jet canopy & integrated wing
    // =========================================================================
    if (modelId === 'honda_nsx_na1' || modelId === 'jdm_nsx_r_na2') {
      const isNsxR = modelId === 'jdm_nsx_r_na2';
      return (
        <g>
          {/* Integrated NSX rear wing flush with long rear tail */}
          <path d="M 18 45 L 22 36 L 46 37 L 42 45 Z" fill={isNsxR ? '#1e293b' : paintFill} stroke={outlineStroke} strokeWidth="2.2" />
          {/* Ultra-low wedge mid-engine body */}
          <path
            d="M 16 64 L 18 45 L 68 41 L 96 26 L 138 26 L 166 43 L 204 52 C 207 55 206 62 200 65 L 20 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Iconic black fighter-jet canopy roof & tinted glass */}
          <path d="M 70 41 L 96 26 L 138 26 L 164 42 Z" fill="#0f172a" stroke="#020617" strokeWidth="2.2" />
          <polygon points="82,40 100,29 135,29 156,41" fill={glassFill} stroke="#020617" strokeWidth="1.5" />
          {/* Deep mid-engine side air intake scoop behind door */}
          <path d="M 72 46 L 94 45 L 91 58 L 70 57 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.6" />
          <line x1="72" y1="51" x2="92" y2="51" stroke="#64748b" strokeWidth="1.5" />
          {/* Red Honda Type-R emblem on nose/fender for NSX-R */}
          {isNsxR && <rect x="195" y="49" width="4" height="3.5" rx="0.6" fill="#dc2626" stroke="#f8fafc" strokeWidth="0.6" />}
          <DoorDetails doorX1={95} doorX2={140} handleX={97} handleY={46} mirrorX={138} mirrorY={40} paintFill={paintFill} />
          <StudioShine d="M 98 28 L 136 28 M 168 46 L 198 53" />
          <rect x="17" y="47" width="8" height="5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <rect x="192" y="54" width="10" height="4" rx="1" fill="#fef08a" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={66} r={14} style="alloy" rimColor={isNsxR ? '#f8fafc' : undefined} />
          <Wheel cx={166} cy={66} r={14} style="alloy" rimColor={isNsxR ? '#f8fafc' : undefined} />
        </g>
      );
    }

    // =========================================================================
    // 0C. FERRARI F40 ('89), F40 LM RACING ('92), TESTAROSSA ('87), 308 GTB ('78)
    // =========================================================================
    if (
      modelId === 'ferrari_f40' ||
      modelId === 'ferrari_f40_lm' ||
      modelId === 'ferrari_testarossa' ||
      modelId === 'ferrari_308_gtb'
    ) {
      const isF40 = modelId === 'ferrari_f40' || modelId === 'ferrari_f40_lm';
      const isTesta = modelId === 'ferrari_testarossa';
      return (
        <g>
          {/* F40 iconic full-height integrated rear wing */}
          {isF40 && (
            <path d="M 16 46 L 20 26 L 38 26 L 44 43 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.6" strokeLinejoin="round" />
          )}
          <path
            d={
              isF40
                ? 'M 16 65 L 18 44 L 64 41 L 96 27 L 136 27 L 166 43 L 206 53 L 204 65 Z'
                : 'M 18 65 L 22 43 L 70 40 L 98 27 L 138 27 L 164 43 L 204 52 L 202 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 99 30 L 134 30 M 168 46 L 199 53" />
          <polygon points="88,41 101,30 135,30 156,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          {/* F40 slatted engine deck showing red twin-turbo V8 plenum + NACA ducts */}
          {isF40 && (
            <g>
              <polygon points="36,42 82,40 88,30 50,36" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
              <line x1="48" y1="39" x2="76" y2="37" stroke="#ef4444" strokeWidth="2.4" />
              <polygon points="72,49 92,46 92,55 72,53" fill="#0f172a" stroke="#020617" strokeWidth="1.3" />
              <polygon points="130,52 148,50 148,56 130,55" fill="#0f172a" stroke="#020617" strokeWidth="1.3" />
            </g>
          )}
          {/* Testarossa iconic horizontal side strakes ("cheese-grater") */}
          {isTesta && (
            <g stroke="#020617" strokeWidth="1.6">
              <rect x="68" y="45" width="76" height="15" rx="2" fill="#0f172a" />
              <line x1="70" y1="48.5" x2="142" y2="48.5" stroke={paintMid} strokeWidth="1.8" />
              <line x1="70" y1="52.5" x2="142" y2="52.5" stroke={paintMid} strokeWidth="1.8" />
              <line x1="70" y1="56.5" x2="142" y2="56.5" stroke={paintMid} strokeWidth="1.8" />
            </g>
          )}
          {!isF40 && !isTesta && (
            <polygon points="74,47 104,45 96,57 74,56" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
          )}
          {/* Iconic yellow Scuderia Ferrari fender shield */}
          <polygon points="147,45 152,45 151,50 149.5,51.5 148,50" fill="#facc15" stroke="#020617" strokeWidth="0.8" />
          <ellipse cx="141" cy="40" rx="4" ry="2.2" fill={paintFill} stroke="#020617" strokeWidth="1.3" />
          <circle cx="21" cy="49" r="3.5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <rect x="193" y="55" width="9" height="4" rx="1" fill="#fef08a" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={66} r={14.5} style="alloy" rimColor="#e2e8f0" caliperColor="#facc15" />
          <Wheel cx={166} cy={66} r={14.5} style="alloy" rimColor="#e2e8f0" caliperColor="#facc15" />
        </g>
      );
    }

    // =========================================================================
    // 0D-1. LOTUS ELISE S1 ('98) — Tiny Curvy Open-Targa British Lightweight Roadster!
    // =========================================================================
    if (modelId === 'lotus_elise_s1') {
      return (
        <g>
          {/* Open-top targa roll-hoop arch & sculpted seat headrest */}
          <path d="M 74 44 L 84 28 C 90 25 99 26 102 32 L 100 44 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.2" />
          <path d="M 94 44 L 97 34 C 99 31 104 31 105 35 L 104 44 Z" fill="#1e293b" stroke="#020617" strokeWidth="1.6" />
          {/* Raked backward-leaning Elise windshield */}
          <polygon points="136,44 119,27 114,28 128,44" fill={glassFill} stroke="#020617" strokeWidth="2" />
          {/* Ultra-curvy compact Elise clamshell body */}
          <path
            d="M 32 62 C 30 50 38 42 58 41 L 136 42 C 156 42 178 44 188 53 C 193 57 191 63 184 65 L 38 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 44 45 C 84 44 140 44 178 51" />
          {/* Iconic Elise curved side air intake behind door */}
          <path d="M 72 47 C 78 46 86 47 84 57 L 70 56 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.4" />
          <ellipse cx="126" cy="40" rx="4" ry="2.2" fill={paintFill} stroke="#020617" strokeWidth="1.3" />
          {/* Bubbly round Elise S1 headlamp + round taillight */}
          <ellipse cx="182" cy="51" rx="5.5" ry="3.2" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <circle cx="35" cy="49" r="3.4" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={62} cy={65} r={13.5} style="alloy" rimColor="#f1f5f9" />
          <Wheel cx={158} cy={65} r={13} style="alloy" rimColor="#f1f5f9" />
        </g>
      );
    }

    // =========================================================================
    // 0D-2. TOYOTA MR2 TURBO SW20 ('93) — Compact 90s Flying-Buttress Mid-Engine Coupe!
    // =========================================================================
    if (modelId === 'toyota_mr2_turbo') {
      return (
        <g>
          {/* Low flush SW20 trunk wing */}
          <path d="M 24 46 L 28 40 L 44 41 L 42 46 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="1.9" />
          {/* Rounded 90s SW20 coupe silhouette with iconic flying-buttress C-pillar */}
          <path
            d="M 22 64 C 22 52 25 45 38 44 L 66 42 L 88 26 L 130 26 L 154 43 L 196 49 C 201 52 200 61 194 65 L 26 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 90 29 L 128 29 M 158 46 L 190 50" />
          {/* Side window ending sharply at the vertical flying-buttress pillar */}
          <polygon points="88,41 92,29 128,29 148,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          {/* SW20 sculpted side air intake vent behind door */}
          <polygon points="68,47 86,46 84,58 66,57" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
          <line x1="25" y1="54" x2="195" y2="55" stroke="#0f172a" strokeWidth="2" />
          {/* Pop-up headlamp lid seam + front amber turn light */}
          <line x1="175" y1="47" x2="192" y2="49.5" stroke="#020617" strokeWidth="1.6" />
          <rect x="187" y="53" width="8" height="3.5" rx="1" fill="#facc15" stroke="#020617" strokeWidth="1.2" />
          <DoorDetails doorX1={86} doorX2={136} handleX={94} handleY={46} mirrorX={138} mirrorY={40} paintFill={paintFill} />
          <rect x="24" y="48" width="7" height="5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={58} cy={65} r={14} style="alloy" />
          <Wheel cx={162} cy={65} r={13.5} style="alloy" />
        </g>
      );
    }

    // =========================================================================
    // 0D-3. AUDI R8 V10 ('10) — Curved Modern German Supercar + Iconic Vertical Sideblade!
    // =========================================================================
    if (modelId === 'audi_r8_v10') {
      return (
        <g>
          {/* Smooth arched modern R8 dome roofline */}
          <path
            d="M 18 64 C 18 49 28 42 54 38 C 76 26 106 23 136 27 C 154 31 168 41 198 48 C 205 51 205 60 200 65 L 22 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 86 27 C 110 25 132 27 152 36 M 168 45 L 196 51" />
          {/* Signature Audi R8 vertical carbon/titanium sideblade */}
          <path d="M 72 39 L 94 37 L 91 64 L 70 64 Z" fill="#334155" stroke="#020617" strokeWidth="1.8" />
          <path d="M 92 40 C 106 29 128 29 148 39 L 154 42 L 92 42 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <ellipse cx="142" cy="40" rx="4" ry="2.2" fill={paintFill} stroke="#020617" strokeWidth="1.3" />
          <polygon points="186,49 201,51 199,55 184,53" fill="#e0f2fe" stroke="#020617" strokeWidth="1.3" />
          <rect x="20" y="48" width="9" height="4.5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15} style="alloy" rimColor="#cbd5e1" />
          <Wheel cx={166} cy={65} r={15} style="alloy" rimColor="#cbd5e1" />
        </g>
      );
    }

    // =========================================================================
    // 0D-4. FORD GT ('05) — Curvy Le Mans Heritage Icon + White Rocker Stripe!
    // =========================================================================
    if (modelId === 'ford_gt_05') {
      return (
        <g>
          {/* Ultra-low curvy GT40/Ford GT body with ducktail kick */}
          <path
            d="M 16 64 L 20 43 C 38 44 58 41 78 28 C 98 25 128 25 148 36 L 166 43 C 186 44 204 49 206 58 C 206 63 202 65 196 65 L 20 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 86 28 L 136 29 M 168 46 L 198 52" />
          {/* Iconic white FORD GT lower rocker stripe */}
          <rect x="68" y="57" width="84" height="4.5" fill="#f8fafc" />
          <line x1="68" y1="55.5" x2="152" y2="55.5" stroke="#f8fafc" strokeWidth="1" />
          {/* Upper + lower side cooling intakes */}
          <polygon points="68,42 86,41 84,48 66,48" fill="#0f172a" />
          <polygon points="72,49 88,48 86,56 70,55" fill="#0f172a" />
          <path d="M 88 41 L 98 29 C 118 27 136 29 154 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <ellipse cx="192" cy="51" rx="7" ry="3" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <circle cx="21" cy="50" r="3.6" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15} style="bbs" rimColor="#f8fafc" />
          <Wheel cx={166} cy={65} r={14.5} style="bbs" rimColor="#f8fafc" />
        </g>
      );
    }

    // =========================================================================
    // 0D-5. KOENIGSEGG CCX ('07) — Wrap-Around Fighter-Jet Canopy Swedish Hypercar!
    // =========================================================================
    if (modelId === 'koenigsegg_ccx') {
      return (
        <g>
          {/* Low carbon rear wing */}
          <path d="M 18 45 L 22 35 L 38 35 L 36 45 Z" fill="#1e293b" stroke={outlineStroke} strokeWidth="2.1" />
          {/* Curvy Swedish hypercar body */}
          <path
            d="M 16 64 C 16 50 26 42 54 40 L 82 27 C 106 23 134 25 156 39 L 202 51 C 208 54 207 62 200 65 L 20 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 88 27 C 112 25 134 28 152 38" />
          {/* Iconic Koenigsegg wrap-around fighter-jet bubble canopy */}
          <path d="M 78 41 C 86 28 112 25 144 33 L 164 43 Z" fill={glassFill} stroke="#020617" strokeWidth="2" />
          {/* Deep sculpted venturi side scoop */}
          <path d="M 68 47 C 80 44 96 45 94 58 L 66 57 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
          <ellipse cx="195" cy="53" rx="6" ry="2.6" fill="#e0f2fe" stroke="#020617" strokeWidth="1.3" />
          <circle cx="22" cy="49" r="3.4" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15} style="alloy" rimColor="#cbd5e1" />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" rimColor="#cbd5e1" />
        </g>
      );
    }

    // =========================================================================
    // 0D-6. EXTREME ANGULAR WEDGES — Lamborghini Countach / Gallardo, Lotus Esprit V8, Lancia 037
    // =========================================================================
    if (
      modelId === 'lamborghini_countach' ||
      modelId === 'lamborghini_gallardo' ||
      modelId === 'lancia_037' ||
      modelId === 'lotus_esprit_v8'
    ) {
      const isCountach = modelId === 'lamborghini_countach';
      const is037 = modelId === 'lancia_037';
      const hasBigWing = isCountach || is037 || modelId === 'lotus_esprit_v8';
      return (
        <g>
          {hasBigWing && (
            <path
              d={isCountach ? 'M 14 44 L 18 25 L 36 25 L 34 44 Z' : 'M 18 45 L 22 33 L 38 33 L 36 45 Z'}
              fill={paintFill}
              stroke={outlineStroke}
              strokeWidth="2.3"
            />
          )}
          <path
            d="M 16 65 L 20 42 L 66 39 L 102 26 L 144 27 L 208 54 L 204 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 104 29 L 142 30 M 156 38 L 200 54" />
          {/* Lancia 037 Martini-inspired rally stripe */}
          {is037 && (
            <g>
              <line x1="22" y1="52" x2="198" y2="56" stroke="#1d4ed8" strokeWidth="3" />
              <line x1="22" y1="55" x2="198" y2="59" stroke="#38bdf8" strokeWidth="1.6" />
              <line x1="22" y1="57" x2="198" y2="61" stroke="#dc2626" strokeWidth="1.6" />
            </g>
          )}
          <polygon points="88,40 105,29 142,30 168,42" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <polygon points="68,45 96,43 92,57 66,56" fill="#0f172a" stroke="#020617" strokeWidth="1.6" />
          <ellipse cx="144" cy="40" rx="4" ry="2.2" fill={paintFill} stroke="#020617" strokeWidth="1.3" />
          <rect x="19" y="45" width="7" height="5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <rect x="194" y="55" width="10" height="4" fill="#fef08a" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={66} r={14.5} style="alloy" rimColor={isCountach ? '#facc15' : undefined} />
          <Wheel cx={166} cy={66} r={14.5} style="alloy" rimColor={isCountach ? '#facc15' : undefined} />
        </g>
      );
    }

    // =========================================================================
    // 1. VW KUPLA 1300 ('68) — True Iconic Arched Beetle with Distinct Fenders & Chrome Trim!
    // =========================================================================
    if (modelId === 'vw_beetle_68') {
      return (
        <g>
          {/* Classic high-domed Beetle main body shell */}
          <path
            d="M 38 62 C 38 45 48 34 62 28 C 76 19 100 17 120 19 C 140 21 152 33 160 41 C 174 42 186 48 188 62 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.7"
          />
          <StudioShine d="M 76 22 C 98 19 122 20 138 26" />
          {/* Rear engine cooling louver vents */}
          <g stroke="#020617" strokeWidth="1.2" opacity="0.65">
            <line x1="48" y1="36" x2="56" y2="33" />
            <line x1="46" y1="39" x2="55" y2="36" />
            <line x1="45" y1="42" x2="54" y2="39" />
          </g>
          {/* Iconic arched side windows + vent triangle */}
          <path d="M 67 41 C 74 28 91 23 105 24 L 105 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <path d="M 109 24 C 125 24 140 30 148 41 L 109 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <line x1="136" y1="29" x2="136" y2="41" stroke="#020617" strokeWidth="1.3" />
          {/* Chrome waist beltline strip + door handle */}
          <path d="M 48 46 L 176 47" stroke="#f1f5f9" strokeWidth="1.8" />
          <line x1="99" y1="41" x2="99" y2="61" stroke="#020617" strokeWidth="1.2" opacity="0.5" />
          <rect x="103" y="48" width="6.5" height="2.2" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="0.8" />
          {/* Protruding sculpted front & rear Beetle fenders! */}
          <path d="M 32 63 C 31 46 66 44 74 63 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.4" />
          <path d="M 142 63 C 148 44 190 45 191 63 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.4" />
          {/* Classic black rubber running board with chrome trim between fenders */}
          <rect x="72" y="60" width="72" height="5" rx="1" fill="#1e293b" stroke="#020617" strokeWidth="1.5" />
          <line x1="73" y1="62" x2="143" y2="62" stroke="#cbd5e1" strokeWidth="1.1" />
          {/* Upright chrome-ringed Beetle headlamp & rear taillight */}
          <ellipse cx="184" cy="49" rx="3.8" ry="4.6" fill="#fef08a" stroke="#e2e8f0" strokeWidth="1.8" />
          <ellipse cx="35" cy="51" rx="2.8" ry="4" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          {/* Chrome bumpers with classic overrider bars */}
          <rect x="25" y="57" width="11" height="4.5" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <rect x="29" y="53" width="3" height="8" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="1.1" />
          <rect x="186" y="57" width="11" height="4.5" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <rect x="190" y="53" width="3" height="8" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="1.1" />
          {/* Chrome side mirror */}
          <circle cx="136" cy="40" r="2.6" fill="#e2e8f0" stroke="#020617" strokeWidth="1.1" />
          <Wheel cx={54} cy={65} r={13.5} style="steel" />
          <Wheel cx={166} cy={65} r={13.5} style="steel" />
        </g>
      );
    }

    // =========================================================================
    // 2. AUSTIN MINI COOPER S ('67) — White roof, racing number roundel, tiny 10" Minilite wheels
    // =========================================================================
    if (modelId === 'mini_cooper_s') {
      return (
        <g>
          <path
            d="M 46 65 L 48 44 L 58 26 L 126 26 L 140 44 L 172 47 L 174 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Iconic white Mini roof */}
          <path d="M 55 28 L 128 28 L 125 22.5 L 58 22.5 Z" fill="#f8fafc" stroke="#020617" strokeWidth="1.8" />
          <polygon points="61,30 94,30 94,43 53,43" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon points="98,30 123,30 134,43 98,43" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          {/* Monte Carlo Rally #37 door roundel */}
          <circle cx="109" cy="54" r="7.5" fill="#f8fafc" stroke="#020617" strokeWidth="1.2" />
          <text x="109" y="57" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="900" fontFamily="monospace">
            37
          </text>
          <circle cx="170" cy="50" r="4" fill="#fef08a" stroke="#e2e8f0" strokeWidth="1.5" />
          <rect x="46" y="47" width="4" height="7" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.2" />
          <rect x="41" y="58" width="9" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.4" />
          <rect x="170" y="58" width="9" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={66} cy={67} r={11.5} style="alloy" rimColor="#f1f5f9" />
          <Wheel cx={154} cy={67} r={11.5} style="alloy" rimColor="#f1f5f9" />
        </g>
      );
    }

    // =========================================================================
    // 3. LADA 1200L / 2107 / MOSKVITCH / ZAZ / VOLGA — Classic Soviet 3-box sedan
    // =========================================================================
    if (
      modelId === 'lada_1200l' ||
      modelId === 'lada_2107_1700i' ||
      modelId === 'moskvitch_elite' ||
      modelId === 'zaz_968' ||
      modelId === 'volga_gaz24'
    ) {
      const is2107 = modelId === 'lada_2107_1700i';
      return (
        <g>
          <path
            d="M 22 65 L 24 44 L 56 42 L 72 22 L 136 22 L 154 42 L 196 44 L 197 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 75 25 L 133 25 M 158 45 L 191 46" />
          <line x1="26" y1="51" x2="194" y2="51" stroke={is2107 ? '#0f172a' : '#e2e8f0'} strokeWidth="2.2" />
          {/* C-pillar vent */}
          <line x1="65" y1="33" x2="69" y2="33" stroke="#020617" strokeWidth="1.4" />
          <line x1="64" y1="36" x2="68" y2="36" stroke="#020617" strokeWidth="1.4" />
          <polygon points="75,26 105,26 105,41 60,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon points="109,26 133,26 147,41 109,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <line x1="133" y1="26" x2="133" y2="41" stroke="#020617" strokeWidth="1.4" />
          <DoorDetails doorX1={74} doorX2={107} handleX={118} handleY={46} mirrorX={138} mirrorY={40} paintFill="#e2e8f0" chromeHandle />
          <rect x="92" y="46" width="6" height="2" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="0.8" />
          <rect x="15" y="55" width="12" height="6" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="1.8" />
          <rect x="192" y="55" width="12" height="6" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="1.8" />
          {is2107 ? (
            <rect x="191" y="46" width="7" height="7" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          ) : (
            <circle cx="194" cy="49" r="3.8" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          )}
          <rect x="23" y="46" width="5" height="8" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={58} cy={65} r={14} style="steel" />
          <Wheel cx={162} cy={65} r={14} style="steel" />
        </g>
      );
    }

    // =========================================================================
    // 4. MERCEDES-BENZ (Modern 2004-2022 C220d/C63/E55 vs Classic 80s/90s 190E/Evo II/W123/W124/500E)
    // =========================================================================
    if (modelId.startsWith('mercedes_') || modelId === 'de_190e_evo2') {
      const isModernMerc = model.year >= 2004;
      const isEvo2 = modelId === 'de_190e_evo2';
      const isAmg = modelId.includes('amg') || modelId === 'mercedes_500e';
      if (isModernMerc) {
        return (
          <g>
            {/* Sleek modern curved Mercedes-Benz sedan silhouette (W206 / W204 / W211) */}
            <path
              d="M 18 64 C 18 52 24 44 46 41 L 76 26 C 98 22 128 23 148 34 L 166 43 C 186 45 202 49 204 59 L 201 65 L 22 65 Z"
              fill={paintFill}
              stroke={outlineStroke}
              strokeWidth="2.6"
            />
            <StudioShine d="M 84 26 C 108 24 128 26 144 34 M 168 46 L 196 51" />
            {/* Sleek curved flush glasshouse */}
            <path d="M 60 40 C 74 30 96 26 112 27 L 112 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
            <path d="M 116 27 C 132 27 146 32 158 41 L 116 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
            <rect x="68" y="61" width="84" height="3.5" fill="#0f172a" opacity="0.7" />
            <DoorDetails doorX1={76} doorX2={114} handleX={120} handleY={46} mirrorX={148} mirrorY={40} paintFill={paintFill} />
            <rect x="92" y="46" width="6.5" height="2" rx="1" fill="#e2e8f0" />
            {/* Slim swept modern LED headlamp & wraparound LED taillight */}
            <polygon points="186,49 202,51 200,55 184,53" fill="#e0f2fe" stroke="#020617" strokeWidth="1.3" />
            <rect x="20" y="47" width="11" height="4.5" rx="1.5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
            <Wheel cx={56} cy={65} r={15} style="alloy" rimColor={isAmg ? '#f1f5f9' : '#cbd5e1'} />
            <Wheel cx={166} cy={65} r={15} style="alloy" rimColor={isAmg ? '#f1f5f9' : '#cbd5e1'} />
          </g>
        );
      }
      return (
        <g>
          {/* Massive DTM Evo II wing with solid color-matched struts */}
          {isEvo2 && (
            <g>
              <path d="M 21 43 L 21 25 L 40 25 L 38 43 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.2" />
              <rect x="25" y="29" width="10" height="11" fill="#090d16" />
              <rect x="17" y="22.5" width="27" height="4.8" rx="1.5" fill={paintFill} stroke={outlineStroke} strokeWidth="2" />
            </g>
          )}
          {/* Iconic Mercedes three-pointed star ornament on hood! */}
          <line x1="196" y1="44" x2="198" y2="38" stroke="#e2e8f0" strokeWidth="1.6" />
          <circle cx="198" cy="36.8" r="2.3" fill="none" stroke="#e2e8f0" strokeWidth="1.3" />

          <path
            d="M 18 65 L 20 43 L 58 41 L 74 23 L 138 23 L 156 41 L 200 44 L 200 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 77 26 L 135 26 M 160 44 L 194 46" />
          {/* Signature Mercedes Sacco lower body cladding */}
          <rect x="20" y="53" width="178" height="10" fill="#0f172a" fillOpacity="0.32" />
          <line x1="20" y1="53" x2="198" y2="53" stroke="#94a3b8" strokeWidth="1.3" opacity="0.65" />
          <polygon points="77,27 108,27 108,40 63,40" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon points="112,27 135,27 149,40 112,40" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <DoorDetails doorX1={72} doorX2={110} handleX={116} handleY={46} mirrorX={145} mirrorY={39} paintFill={paintFill} chromeHandle />
          <rect x="92" y="46" width="6.5" height="2.2" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="0.8" />
          {/* Wide rectangular Mercedes headlight + amber corner blinker + ribbed taillight */}
          <rect x="191" y="45" width="9" height="7" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="187" y="45" width="4.5" height="7" fill="#f97316" stroke="#020617" strokeWidth="1.2" />
          <rect x="19" y="45" width="7" height="8" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={56} cy={65} r={14.5} style={isEvo2 ? 'bbs' : 'alloy'} rimColor={isAmg ? '#f1f5f9' : undefined} />
          <Wheel cx={164} cy={65} r={14.5} style={isEvo2 ? 'bbs' : 'alloy'} rimColor={isAmg ? '#f1f5f9' : undefined} />
        </g>
      );
    }

    // =========================================================================
    // 5. BMW (Modern 2006-2022 G20/E92/E60 vs Classic 70s-00s 2002/E21/E28/E30/E34/E36/E39/E46)
    // =========================================================================
    if (modelId.startsWith('bmw_') || modelId === 'de_m3_csl') {
      const isModernBmw = model.year >= 2006;
      const is2002 = modelId === 'bmw_2002_turbo';
      const isClassicShark = is2002 || modelId === 'bmw_e21_323i' || modelId === 'bmw_e28_m5' || modelId.startsWith('bmw_e30');
      const isM = modelId.includes('_m3') || modelId.includes('_m5') || modelId === 'de_m3_csl' || is2002;
      const isModernCoupe = modelId.startsWith('bmw_e36') || modelId.startsWith('bmw_e46') || modelId === 'bmw_m3_e92' || modelId === 'de_m3_csl';
      if (isModernBmw) {
        return (
          <g>
            {/* Sleek modern BMW G20 / E92 / E60 aerodynamic sedan/coupe */}
            <path
              d="M 18 64 C 19 52 24 44 48 41 L 78 26 C 100 23 130 24 148 34 L 166 43 C 186 45 203 49 204 59 L 201 65 L 22 65 Z"
              fill={paintFill}
              stroke={outlineStroke}
              strokeWidth="2.6"
            />
            <StudioShine d="M 84 27 L 134 28 M 168 46 L 196 51" />
            {/* Modern flush glasshouse with subtle Hofmeister kink */}
            <path d="M 62 40 L 80 28 L 112 28 L 112 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
            <path d="M 116 28 L 138 28 L 156 41 L 116 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
            {isM && (
              <g>
                <rect x="136" y="48" width="3" height="4.5" fill="#38bdf8" />
                <rect x="139" y="48" width="3" height="4.5" fill="#1d4ed8" />
                <rect x="142" y="48" width="3" height="4.5" fill="#dc2626" />
              </g>
            )}
            <rect x="68" y="61" width="86" height="3.5" fill="#0f172a" opacity="0.72" />
            <DoorDetails doorX1={78} doorX2={114} handleX={120} handleY={46} mirrorX={148} mirrorY={40} paintFill={paintFill} />
            {/* Slim modern BMW LED laser headlights & L-shaped LED taillights */}
            <polygon points="187,49 202,51 200,54.5 186,53" fill="#e0f2fe" stroke="#020617" strokeWidth="1.3" />
            <rect x="20" y="46" width="10" height="5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
            <Wheel cx={56} cy={65} r={15} style="bbs" rimColor="#e2e8f0" />
            <Wheel cx={166} cy={65} r={15} style="bbs" rimColor="#e2e8f0" />
          </g>
        );
      }
      return (
        <g>
          {/* E30 M3 DTM wing or sleek lip spoiler */}
          {modelId === 'bmw_e30_m3' ? (
            <path d="M 21 43 L 24 33 L 40 33 L 38 43 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.2" />
          ) : (
            <path d="M 22 43 L 31 38.5 L 38 43 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="1.6" />
          )}
          {/* Sharknose classic BMW vs sleeker 90s/00s BMW coupe body */}
          <path
            d={
              isClassicShark
                ? 'M 20 65 L 22 43 L 58 41 L 75 23 L 136 23 L 154 41 L 201 44 L 195 65 Z'
                : 'M 19 65 L 23 43 L 56 41 L 78 25 L 136 25 L 159 42 L 202 48 L 199 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isClassicShark ? 'M 78 26 L 133 26 M 158 44 L 194 46' : 'M 81 28 L 133 28 M 163 45 L 196 49'} />

          {/* Iconic BMW 2002 Turbo full-length M-Motorsport tri-color stripe! */}
          {is2002 && (
            <g>
              <line x1="22" y1="50" x2="196" y2="51" stroke="#38bdf8" strokeWidth="2.2" />
              <line x1="22" y1="52.2" x2="196" y2="53.2" stroke="#1d4ed8" strokeWidth="2.2" />
              <line x1="22" y1="54.4" x2="196" y2="55.4" stroke="#dc2626" strokeWidth="2.2" />
            </g>
          )}

          {/* M3 / M5 subtle Motorsport tri-color side-gill badge */}
          {isM && !is2002 && (
            <g>
              <rect x="136" y="48" width="3" height="4.5" fill="#38bdf8" />
              <rect x="139" y="48" width="3" height="4.5" fill="#1d4ed8" />
              <rect x="142" y="48" width="3" height="4.5" fill="#dc2626" />
              <rect x="135.5" y="47.5" width="10" height="5.5" fill="none" stroke="#020617" strokeWidth="0.9" />
            </g>
          )}

          {/* Signature BMW Hofmeister Kink tinted studio glasshouse */}
          <path
            d={isClassicShark ? 'M 64 40 L 78 26 L 108 26 L 108 40 Z' : 'M 66 40 L 81 28 L 109 28 L 109 40 Z'}
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          <path
            d={isClassicShark ? 'M 112 26 L 134 26 L 148 40 L 112 40 Z' : 'M 113 28 L 134 28 L 152 41 L 113 41 Z'}
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />

          {/* Black/chrome side molding + door details + side mirror */}
          {!is2002 && <line x1="23" y1="53" x2="196" y2="54" stroke="#0f172a" strokeWidth="2.2" />}
          <DoorDetails
            doorX1={isModernCoupe ? 82 : 76}
            doorX2={136}
            handleX={98}
            handleY={47}
            mirrorX={143}
            mirrorY={40}
            paintFill={paintFill}
            chromeHandle={isClassicShark}
          />
          {/* Front chin spoiler on sport/coupe BMWs */}
          {(isModernCoupe || isM) && <rect x="184" y="60" width="14" height="4.5" rx="1" fill="#0f172a" />}
          {/* BMW quad headlamp + amber turn signal + taillight */}
          <rect x="191" y="46" width="8" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="187" y="46" width="4" height="5" fill="#f97316" stroke="#020617" strokeWidth="1.1" />
          <rect x="22" y="45" width="7" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          {/* Twin chrome exhaust tips (E21 323i / M cars) */}
          <rect x="15" y="60" width="7" height="3.2" rx="1" fill="#cbd5e1" stroke="#020617" strokeWidth="1.1" />
          <Wheel cx={57} cy={65} r={14.5} style="bbs" rimColor={isM ? '#f8fafc' : '#e2e8f0'} />
          <Wheel cx={163} cy={65} r={14.5} style="bbs" rimColor={isM ? '#f8fafc' : '#e2e8f0'} />
        </g>
      );
    }

    // =========================================================================
    // 6. HONDA CIVIC EF / EG6 / CRX / INTEGRA TYPE R — Reference-Accurate Silhouettes
    // =========================================================================
    if (modelId.startsWith('honda_') && modelId !== 'honda_nsx_na1' && modelId !== 'jdm_nsx_r_na2') {
      const isSedan = modelId === 'honda_civic_eg_sedan';
      const isIntegra = modelId === 'honda_integra_dc2';
      const isCrx = modelId === 'honda_crx_vtec';
      const isEg6 = modelId === 'honda_civic_eg6';
      return (
        <g>
          {isIntegra && (
            <path d="M 22 44 L 25 35 L 40 35 L 38 44 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2" />
          )}
          <path
            d={
              isCrx
                ? // Honda CR-X ED/EF: Radical low-slung Kammback wedge with abrupt vertical chopped tail
                  'M 25 65 L 26 42 L 58 26 L 118 25 L 154 43 L 200 49 L 198 65 Z'
                : isEg6
                  ? // Honda Civic EG6: Fluid bio-organic teardrop curve, low cowl, swept rounded C-pillar
                    'M 27 65 C 26 50 32 39 58 25 C 86 22 114 23 130 26 L 158 43 L 199 49 C 201 54 200 61 196 65 Z'
                  : isSedan || isIntegra
                    ? 'M 20 65 L 22 44 L 54 41 L 78 24 L 136 24 L 160 43 L 200 49 L 198 65 Z'
                    : // Honda Civic EF: Crisp 80s boxy Kammback with upright rear hatch & flat roof
                      'M 28 65 L 30 41 L 46 24 L 126 24 L 156 43 L 198 49 L 196 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isCrx ? 'M 62 28 L 116 28 M 162 46 L 195 50' : 'M 72 27 L 126 27 M 164 46 L 194 50'} />
          {isCrx ? (
            <>
              {/* CR-X signature long wrap-around side glass + vertical lower Kammback tail glass + mid lip */}
              <polygon points="58,29 116,28 148,43 44,43" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <line x1="94" y1="28.5" x2="94" y2="43" stroke="#020617" strokeWidth="1.7" />
              <rect x="24" y="40" width="12" height="3.2" rx="0.8" fill="#0f172a" stroke="#020617" strokeWidth="1.2" />
              <rect x="25" y="43.5" width="7" height="6" fill={glassFill} stroke="#020617" strokeWidth="1.2" />
              {/* CR-X lower grey/black aero cladding */}
              <path d="M 25 57 L 197 57 L 196 65 L 25 65 Z" fill="#1e293b" opacity="0.85" />
            </>
          ) : isSedan || isIntegra ? (
            <>
              <polygon points="80,28 108,28 108,41 62,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <polygon points="112,28 134,28 152,42 112,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
            </>
          ) : isEg6 ? (
            <>
              {/* EG6 panoramic curved glasshouse & split-tailgate horizontal seam */}
              <path d="M 58 28 Q 84 26 98 27 L 98 42 L 42 42 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <polygon points="102,27 126,28 150,42 102,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <line x1="28" y1="45" x2="40" y2="45" stroke="#020617" strokeWidth="1.4" />
            </>
          ) : (
            <>
              {/* EF boxy panoramic greenhouse */}
              <polygon points="49,28 92,28 92,42 36,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <polygon points="96,28 124,28 148,42 96,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
            </>
          )}
          {/* Type R red fender decal */}
          {isIntegra && <rect x="74" y="54" width="16" height="3" rx="0.8" fill="#dc2626" />}
          {!isCrx && <line x1="27" y1="53" x2="195" y2="54" stroke="#0f172a" strokeWidth="2.1" />}
          <DoorDetails doorX1={76} doorX2={136} handleX={94} handleY={46} mirrorX={144} mirrorY={41} paintFill={paintFill} />
          <rect x="190" y="50" width="8" height="4.5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="24" y={isCrx ? 49 : 46} width="7" height="5.5" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={56} cy={65} r={14} style="alloy" rimColor={isIntegra ? '#f8fafc' : undefined} />
          <Wheel cx={164} cy={65} r={14} style="alloy" rimColor={isIntegra ? '#f8fafc' : undefined} />
        </g>
      );
    }

    // =========================================================================
    // 7. PLYMOUTH SUPERBIRD ('70) — Droop aero nosecone + towering NASCAR wing!
    // =========================================================================
    if (modelId === 'usa_superbird_70') {
      return (
        <g>
          <path d="M 22 44 L 14 10 L 32 10 L 36 44" fill="none" stroke={paintMid} strokeWidth="4.5" />
          <path d="M 22 44 L 14 10 L 32 10 L 36 44" fill="none" stroke="#020617" strokeWidth="1.6" />
          <rect x="10" y="8" width="26" height="5" rx="1.5" fill={paintFill} stroke={outlineStroke} strokeWidth="2" />
          <path
            d="M 16 64 L 20 44 L 58 41 L 82 26 L 136 26 L 154 41 L 214 54 L 206 64 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 85 29 L 133 29 M 162 45 L 205 55" />
          <polygon points="84,30 133,30 147,41 68,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <DoorDetails doorX1={78} doorX2={138} handleX={94} handleY={46} mirrorX={142} mirrorY={40} paintFill={paintFill} chromeHandle />
          <Wheel cx={54} cy={64} r={16} style="muscle" />
          <Wheel cx={166} cy={65} r={14.5} style="muscle" />
        </g>
      );
    }

    // =========================================================================
    // 8. AMERICAN MUSCLE (Modern 2003-2018 Hellcat/Demon/ZL1/GT500 vs Classic 50s-80s Charger/Camaro/Mustang/Firebird/Bel Air)
    // =========================================================================
    if (model.bodyStyle === 'muscle') {
      const isModernMuscle = model.year >= 2003;
      const isFirebird = modelId === 'pontiac_firebird_77';
      const isDemon = modelId === 'usa_challenger_demon' || modelId === 'dodge_challenger_hellcat';
      const isBelAir = modelId === 'chevy_belair_55' || modelId === 'chevy_belair_57';
      if (isModernMuscle) {
        return (
          <g>
            {/* Modern Hellcat/Demon/ZL1/GT500 aggressive low-slung sculpted muscle coupe */}
            {isDemon && <path d="M 154 42 L 182 37 L 188 43 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.6" />}
            <path d="M 19 45 L 28 40 L 38 44 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.4" />
            <path
              d="M 16 64 L 20 44 L 54 41 L 84 26 C 106 24 128 25 144 33 L 160 42 L 204 47 C 207 52 206 60 202 65 L 20 65 Z"
              fill={paintFill}
              stroke={outlineStroke}
              strokeWidth="2.6"
            />
            <StudioShine d="M 88 28 L 136 29 M 164 45 L 198 49" />
            <path d="M 68 41 L 86 29 L 136 29 L 154 42 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
            <line x1="110" y1="29" x2="110" y2="41" stroke="#020617" strokeWidth="1.8" />
            <rect x="68" y="61" width="88" height="3.5" fill="#0f172a" opacity="0.8" />
            <DoorDetails doorX1={78} doorX2={136} handleX={94} handleY={46} mirrorX={144} mirrorY={40} paintFill={paintFill} />
            <polygon points="189,48 203,50 201,54 188,52" fill="#e0f2fe" stroke="#020617" strokeWidth="1.3" />
            <rect x="18" y="46" width="9" height="5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
            <Wheel cx={55} cy={65} r={15.5} style={isDemon ? 'slick' : 'alloy'} rimColor="#475569" />
            <Wheel cx={167} cy={65} r={15} style="alloy" rimColor="#475569" />
          </g>
        );
      }
      return (
        <g>
          {/* Hood power bulge / shaker scoop */}
          {!isBelAir && (
            <path
              d={isDemon ? 'M 154 41 L 182 35 L 188 42 Z' : 'M 156 41 L 178 37 L 184 42 Z'}
              fill="#1e293b"
              stroke="#020617"
              strokeWidth="1.8"
            />
          )}
          <path
            d={
              isBelAir
                ? 'M 14 64 L 16 40 L 58 42 L 78 24 L 136 24 L 154 41 L 202 44 L 204 64 Z'
                : 'M 14 64 L 18 44 L 54 41 L 80 25 L 136 25 L 154 41 L 204 44 L 206 64 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 83 28 L 133 28 M 158 44 L 198 46" />
          {/* Iconic Muscle Liveries */}
          {isFirebird ? (
            <g>
              {/* Bandit gold Trans Am pinstriping & fender vent */}
              <line x1="22" y1="53" x2="196" y2="53" stroke="#facc15" strokeWidth="2.4" />
              <line x1="22" y1="45" x2="196" y2="46" stroke="#facc15" strokeWidth="1" opacity="0.8" />
              <polygon points="142,48 152,48 150,56 140,56" fill="#0f172a" stroke="#facc15" strokeWidth="1" />
            </g>
          ) : isBelAir ? (
            /* 50s Bel Air iconic white two-tone chrome spear */
            <path d="M 20 50 L 148 48 L 146 58 L 20 60 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
          ) : (
            /* R/T / SS bumblebee rear stripe */
            <>
              <rect x="34" y="43" width="8" height="20" fill="#0f172a" />
              <rect x="44" y="43" width="3" height="20" fill="#0f172a" />
            </>
          )}
          <polygon points="82,29 133,29 147,41 68,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <line x1="108" y1="29" x2="108" y2="41" stroke="#020617" strokeWidth="1.6" />
          <DoorDetails doorX1={78} doorX2={136} handleX={94} handleY={46} mirrorX={142} mirrorY={40} paintFill={paintFill} chromeHandle />
          <rect x="198" y="45" width="7" height="9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.4" />
          <rect x="15" y="46" width="5" height="7" fill="#ef4444" stroke="#020617" strokeWidth="1.2" />
          <rect x="12" y="60" width="9" height="3.2" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="1.1" />
          <Wheel
            cx={54}
            cy={64}
            r={16.5}
            style={isDemon ? 'slick' : 'muscle'}
            rimColor={isFirebird ? '#facc15' : undefined}
          />
          <Wheel
            cx={168}
            cy={65}
            r={14.5}
            style="muscle"
            rimColor={isFirebird ? '#facc15' : undefined}
          />
        </g>
      );
    }

    // =========================================================================
    // 9. ELECTRIC CARS (Tesla, Taycan, Polestar, BYD, Xiaomi SU7, Ioniq 5 N, Zeekr 001 FR)
    // =========================================================================
    if (model.engineType === 'electric') {
      const isHatchOrWagon = model.bodyStyle === 'hatchback' || model.bodyStyle === 'wagon';
      const isPolestar = modelId.startsWith('polestar_');
      const isIoniq5N = modelId === 'hyundai_ioniq5_n';
      return (
        <g>
          <path
            d={
              isHatchOrWagon
                ? 'M 22 65 L 26 42 L 50 25 L 134 25 L 164 43 L 202 50 L 200 65 Z'
                : 'M 18 65 C 18 50 26 42 54 39 L 84 26 C 108 23 136 25 156 38 L 198 48 C 204 51 204 59 202 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 88 28 L 136 29 M 162 44 L 196 51" />
          {/* Sleek tinted studio glasshouse (NO cyan stroke!) */}
          <path
            d={
              isHatchOrWagon
                ? 'M 54 29 L 131 29 L 154 42 L 42 42 Z'
                : 'M 64 40 L 86 29 C 108 27 132 28 148 38 L 156 41 Z'
            }
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          <line x1="108" y1="28" x2="108" y2="41" stroke="#020617" strokeWidth="1.8" />
          {/* Hyundai Ioniq 5 N luminous orange lower trim */}
          {isIoniq5N && <line x1="26" y1="62" x2="196" y2="62" stroke="#f97316" strokeWidth="3" />}
          {/* Aerodynamic lower rocker */}
          {!isIoniq5N && <rect x="70" y="61" width="80" height="3.5" fill="#0f172a" opacity="0.7" />}
          {/* Razor-sharp LED headlamp & taillight bar */}
          <path d="M 186 49 L 201 51 L 198 54 L 186 52 Z" fill="#e0f2fe" stroke="#020617" strokeWidth="1" />
          <rect x="20" y="47" width="12" height="3.5" rx="1" fill="#ef4444" />
          {/* Flush chrome EV door handles + side mirror */}
          <line x1="92" y1="47" x2="99" y2="47" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="122" y1="47" x2="129" y2="47" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="144" cy="40" rx="4" ry="2.2" fill={paintFill} stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15} style="ev_aero" caliperColor={isPolestar ? '#eab308' : '#ef4444'} />
          <Wheel cx={166} cy={65} r={15} style="ev_aero" caliperColor={isPolestar ? '#eab308' : '#ef4444'} />
        </g>
      );
    }

    // =========================================================================
    // 10. TOYOTA SUPRA MK4 ('95) — Curvy long-hood JDM & solidly attached curved hoop wing
    // =========================================================================
    if (modelId === 'toyota_supra_mk4') {
      return (
        <g>
          {/* Iconic Supra Mk4 curved hoop wing — solidly attached to rear deck */}
          <path d="M 22 46 C 18 28 34 26 42 43" fill="none" stroke={outlineStroke} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M 22 46 C 18 28 34 26 42 43" fill="none" stroke={paintMid} strokeWidth="4.2" strokeLinecap="round" />
          <path
            d="M 20 65 C 18 52 24 44 48 42 L 76 28 C 96 24 128 24 146 32 L 166 43 C 186 45 204 49 205 63 L 200 66 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 88 28 L 134 29 M 168 46 L 196 50" />
          <path d="M 68 41 L 86 30 C 106 27 128 28 144 35 L 156 42 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <DoorDetails doorX1={84} doorX2={140} handleX={96} handleY={47} mirrorX={145} mirrorY={41} paintFill={paintFill} />
          {/* Side air duct + front intercooler */}
          <polygon points="72,54 83,52 83,59 72,58" fill="#0f172a" />
          <rect x="192" y="56" width="10" height="6" rx="1" fill="#cbd5e1" stroke="#020617" strokeWidth="1.4" />
          <ellipse cx="192" cy="49" rx="6" ry="3" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="21" y="48" width="7" height="5" rx="1.5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15} style="alloy" />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" />
        </g>
      );
    }

    // =========================================================================
    // 11. PORSCHE 911 RS 2.7 / 964 TURBO / 997 TURBO / 959 — Ducktail/Whale-tail + Carrera stripe + Fuchs!
    // =========================================================================
    if (modelId.startsWith('porsche_') || modelId === 'de_porsche_959') {
      const isRs73 = modelId === 'porsche_911_rs73';
      return (
        <g>
          {/* Ducktail on RS 2.7 vs Turbo Whale-tail */}
          {isRs73 ? (
            <path d="M 24 44 L 30 34 L 46 41 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.2" />
          ) : (
            <path d="M 22 44 L 36 33 L 55 41 Z" fill="#1e293b" stroke={outlineStroke} strokeWidth="2.2" />
          )}
          <path
            d="M 22 64 C 20 50 28 42 52 38 L 84 26 C 106 23 132 25 152 40 L 188 45 C 200 47 204 54 202 64 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 88 27 L 130 29 M 158 44 L 188 47" />
          {/* Iconic 1973 Carrera RS 2.7 red side stripe! */}
          {isRs73 && (
            <g>
              <line x1="72" y1="57" x2="148" y2="57" stroke="#dc2626" strokeWidth="4" />
              <line x1="72" y1="53.5" x2="148" y2="53.5" stroke="#dc2626" strokeWidth="1" />
              <line x1="72" y1="60.5" x2="148" y2="60.5" stroke="#dc2626" strokeWidth="1" />
            </g>
          )}
          <path d="M 74 39 L 92 29 C 110 27 128 28 144 39 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <line x1="108" y1="28" x2="108" y2="39" stroke="#020617" strokeWidth="1.5" />
          <DoorDetails doorX1={84} doorX2={138} handleX={94} handleY={46} mirrorX={142} mirrorY={39} paintFill={paintFill} />
          <circle cx="192" cy="48" r="4.5" fill="#fef08a" stroke="#020617" strokeWidth="1.6" />
          <rect x="22" y="48" width="7" height="5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15.5} style={isRs73 ? 'fuchs' : 'bbs'} rimColor={isRs73 ? '#dc2626' : undefined} />
          <Wheel cx={166} cy={65} r={14.5} style={isRs73 ? 'fuchs' : 'bbs'} rimColor={isRs73 ? '#dc2626' : undefined} />
        </g>
      );
    }

    // =========================================================================
    // 12. RALLY SEDANS — Subaru GC8 vs GD Blobeye (TMIC Scoop + Stadium Wing) & Mitsubishi Evo III/VI/IX (Hood Extractors + Vortex Generators + Carbon Wing)
    // =========================================================================
    if (model.bodyStyle === 'rally_sedan') {
      const isSubaru = modelId.includes('subaru') || modelId.includes('22b');
      const isGdBlob = modelId === 'subaru_sti_blobeye' || modelId === 'subaru_wrx_sti';
      const isEvo6 = modelId === 'mitsubishi_evo6';
      const isEvo9 = modelId === 'mitsubishi_evo9' || modelId === 'mitsubishi_evo10';
      return (
        <g>
          {/* Rear Wing: GD Blobeye towering stadium plank vs GC8 WRC vs Evo carbon-blade wing */}
          {isSubaru ? (
            <>
              <path
                d={isGdBlob ? 'M 21 43 L 20 21 L 38 21 L 37 43 Z' : 'M 22 44 L 22 26 L 39 26 L 37 44 Z'}
                fill={paintFill}
                stroke={outlineStroke}
                strokeWidth="2.2"
              />
              <rect x="25" y={isGdBlob ? 25 : 30} width="9" height={isGdBlob ? 14 : 10} fill="#090d16" />
              <rect
                x="16"
                y={isGdBlob ? 19 : 24}
                width="26"
                height="4.6"
                rx="1.5"
                fill={paintFill}
                stroke={outlineStroke}
                strokeWidth="2"
              />
            </>
          ) : (
            <>
              {/* Evo upright pedestals + black carbon wing blade */}
              <path d="M 22 43 L 24 23 L 30 23 L 30 43 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2" />
              <rect x="17" y="22" width="24" height="4.2" rx="1" fill="#0f172a" stroke="#020617" strokeWidth="1.8" />
            </>
          )}

          {/* Hood Aerodynamics: Subaru Top-Mount Intercooler Scoop vs Evo Flush Hot-Air Extractor Vents! */}
          {isSubaru ? (
            <path
              d={isGdBlob ? 'M 157 42 L 176 32.5 L 185 43.5 Z' : 'M 162 42 L 175 36.5 L 182 43 Z'}
              fill={paintFill}
              stroke={outlineStroke}
              strokeWidth="1.9"
            />
          ) : (
            /* Evo IX roof-edge vortex generators */
            isEvo9 && (
              <path
                d="M 74 23 L 78 20.5 L 82 23 L 86 20.5 L 90 23"
                fill="none"
                stroke="#0f172a"
                strokeWidth="2"
              />
            )
          )}

          {/* Body shell: GD taller arched roof vs GC8 classic 3-box vs Evo angular chiseled wedge */}
          <path
            d={
              isGdBlob
                ? 'M 21 65 L 23 42 L 54 39 L 76 22 C 98 20 120 20 138 24 L 160 42 L 201 48 L 199 65 Z'
                : !isSubaru
                  ? 'M 20 65 L 22 41 L 56 39 L 78 23 L 136 23 L 158 42 L 202 48 L 200 65 Z'
                  : 'M 22 65 L 24 43 L 54 41 L 76 24 L 136 24 L 156 42 L 200 47 L 198 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 79 27 L 132 27 M 160 45 L 194 49" />

          {/* Evo hood extractor vent louvers + wide factory fender arch flare */}
          {!isSubaru && (
            <>
              <line x1="164" y1="44" x2="177" y2="45.5" stroke="#020617" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 40 60 Q 56 46 72 60" fill="none" stroke="#020617" strokeWidth="1.4" opacity="0.55" />
            </>
          )}

          {/* Iconic Rally Liveries */}
          {isSubaru && (
            <path d="M 30 56 C 72 52 128 50 176 54" fill="none" stroke="#facc15" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
          )}
          {isEvo6 && (
            <g>
              <polygon points="74,47 132,45 124,59 68,59" fill="#dc2626" opacity="0.9" />
              <line x1="70" y1="53" x2="128" y2="51" stroke="#f8fafc" strokeWidth="2" />
            </g>
          )}
          <polygon points="78,28 106,28 106,41 62,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon points="110,28 134,28 148,41 110,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <DoorDetails doorX1={74} doorX2={108} handleX={116} handleY={46} mirrorX={144} mirrorY={40} paintFill={paintFill} />
          {/* Large FMIC opening on Evo vs foglight cover on Subaru */}
          <rect x="190" y="55" width={isSubaru ? 8 : 11} height="6" fill="#cbd5e1" stroke="#020617" strokeWidth="1.4" />
          <rect x="192" y="48" width="7" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="23" y="45" width="6" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={14.5} style="alloy" rimColor={isSubaru ? '#facc15' : '#f8fafc'} />
          <Wheel cx={164} cy={65} r={14.5} style="alloy" rimColor={isSubaru ? '#facc15' : '#f8fafc'} />
        </g>
      );
    }

    // =========================================================================
    // 13. VOLVO (Amazon '66 curvy classic vs 142/240/245/740/940/850 Bricks vs Modern V60)
    // =========================================================================
    if (modelId.startsWith('volvo_')) {
      if (modelId === 'volvo_amazon_66') {
        return (
          <g>
            {/* Curvy 1960s Volvo Amazon pontoon silhouette */}
            <path
              d="M 20 64 C 20 50 26 42 54 41 L 72 24 C 94 21 124 21 142 26 L 158 41 C 180 42 198 46 200 58 L 198 64 Z"
              fill={paintFill}
              stroke={outlineStroke}
              strokeWidth="2.6"
            />
            <StudioShine d="M 78 26 C 100 23 122 24 138 28 M 162 45 L 192 48" />
            <path d="M 62 40 L 76 27 L 106 27 L 106 40 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
            <path d="M 110 27 L 136 27 L 150 40 L 110 40 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
            <line x1="24" y1="50" x2="195" y2="50" stroke="#e2e8f0" strokeWidth="2.2" />
            <rect x="14" y="55" width="12" height="5" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
            <rect x="193" y="55" width="12" height="5" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
            <circle cx="194" cy="48" r="4" fill="#fef08a" stroke="#e2e8f0" strokeWidth="1.4" />
            <rect x="21" y="46" width="5" height="7" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
            <Wheel cx={56} cy={65} r={14} style="steel" />
            <Wheel cx={164} cy={65} r={14} style="steel" />
          </g>
        );
      }
      const isWagon = model.bodyStyle === 'wagon';
      const isModernVolvo = modelId.startsWith('volvo_v60');
      const isT5R = modelId === 'volvo_850_t5r' || modelId === 'volvo_v70r_awd';
      return (
        <g>
          {isWagon && <line x1="34" y1="19" x2="132" y2="19" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />}
          <path
            d={
              isModernVolvo
                ? 'M 19 64 L 24 40 L 46 24 L 136 24 L 158 41 L 202 48 L 201 64 Z'
                : isWagon
                  ? 'M 18 64 L 19 38 L 30 21 L 136 21 L 152 40 L 200 41 L 202 64 Z'
                  : 'M 16 64 L 16 41 L 58 40 L 70 21 L 136 21 L 152 40 L 200 41 L 202 64 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isModernVolvo ? 'M 50 27 L 132 27 M 162 45 L 196 50' : 'M 72 24 L 133 24 M 156 44 L 196 44'} />
          {!isModernVolvo && <line x1="20" y1="53" x2="198" y2="53" stroke="#0f172a" strokeWidth="2.8" />}
          {isT5R && <rect x="142" y="47" width="8" height="3.5" rx="0.8" fill="#dc2626" stroke="#f8fafc" strokeWidth="0.6" />}
          {!isModernVolvo && (
            <>
              <rect x="9" y="53" width="16" height="9" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="2" />
              <rect x="194" y="53" width="16" height="9" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="2" />
            </>
          )}
          {isWagon ? (
            <>
              <polygon points={isModernVolvo ? '48,28 78,28 78,40 34,40' : '34,25 70,25 70,39 26,39'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <polygon points={isModernVolvo ? '82,28 110,28 110,40 82,40' : '74,25 104,25 104,39 74,39'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <polygon points={isModernVolvo ? '114,28 134,28 150,40 114,40' : '108,25 133,25 145,39 108,39'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
            </>
          ) : (
            <>
              <polygon points="74,25 104,25 104,39 62,39" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
              <polygon points="108,25 133,25 145,39 108,39" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
            </>
          )}
          <DoorDetails doorX1={72} doorX2={106} handleX={116} handleY={45} mirrorX={142} mirrorY={38} paintFill={paintFill} />
          <rect x="195" y={isModernVolvo ? 48 : 43} width="7" height={isModernVolvo ? 5 : 8} fill={isModernVolvo ? '#e0f2fe' : '#fef08a'} stroke="#020617" strokeWidth="1.4" />
          <rect x="16" y="43" width="6" height="9" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={54} cy={65} r={14.5} style="alloy" rimColor={isT5R ? '#64748b' : undefined} />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" rimColor={isT5R ? '#64748b' : undefined} />
        </g>
      );
    }

    // =========================================================================
    // 14. SAAB (96 V4, 99 Turbo, 900 Turbo, 9000 Aero, 9-3 Viggen)
    //     Iconic Hockey-Stick C-pillar, Studio Glass, Turbo Side Stripe, 3-Spoke Aero/Inca Wheels!
    // =========================================================================
    if (modelId.startsWith('saab_')) {
      const is96 = modelId === 'saab_96_v4';
      const isTurbo = modelId !== 'saab_96_v4';
      return (
        <g>
          {/* Saab rubber whale-tail lip spoiler */}
          {isTurbo && <path d="M 22 46 L 34 40.5 L 44 45 Z" fill="#334155" stroke="#020617" strokeWidth="1.5" />}
          <path
            d={
              is96
                ? 'M 24 64 C 24 48 40 34 68 24 C 90 19 124 21 142 36 L 194 46 C 200 49 200 60 196 64 Z'
                : 'M 20 64 L 22 47 L 54 38 L 84 24 L 136 24 L 154 41 L 202 45 L 202 64 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 86 27 L 133 27 M 158 44 L 196 47" opacity={darkCar ? 0.65 : 0.45} />
          {/* Iconic Saab hockey-stick rear window + studio tinted glass */}
          <path
            d="M 60 40 C 66 34 74 28 86 27 L 134 27 L 148 41 L 66 41 Z"
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          <line x1="106" y1="27" x2="106" y2="41" stroke="#020617" strokeWidth="2.2" />
          {/* Saab Turbo iconic gold/silver side pinstripe & TURBO badge */}
          {isTurbo && (
            <g>
              <line x1="26" y1="51" x2="195" y2="51" stroke={darkCar ? '#facc15' : '#e2e8f0'} strokeWidth="1.8" opacity="0.85" />
              <rect x="148" y="45.5" width="12" height="3" rx="0.8" fill="#ef4444" stroke="#020617" strokeWidth="0.6" />
            </g>
          )}
          <DoorDetails doorX1={76} doorX2={136} handleX={94} handleY={46} mirrorX={142} mirrorY={40} paintFill={paintFill} chromeHandle />
          <rect x="15" y="54" width="14" height="7" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <rect x="193" y="54" width="14" height="7" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <rect x="195" y="46" width="7" height="6" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="21" y="47" width="6" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={14.5} style={is96 ? 'steel' : 'inca'} />
          <Wheel cx={162} cy={65} r={14.5} style={is96 ? 'steel' : 'inca'} />
        </g>
      );
    }

    // =========================================================================
    // 15. PRO MOD DRAGSTER & NITRO FUNNY CAR — Flames, Blower, Wheelie Bar, Chute!
    // =========================================================================
    if (model.bodyStyle === 'promod') {
      return (
        <g>
          <line x1="20" y1="68" x2="6" y2="73" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="6" cy="74" r="3" fill="#facc15" stroke="#020617" strokeWidth="1.4" />
          <rect x="10" y="45" width="11" height="10" rx="2" fill="#ef4444" stroke="#020617" strokeWidth="1.8" />
          {/* Supercharger blower & injector hat */}
          <rect x="150" y="25" width="20" height="18" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="2" />
          <path d="M 148 25 L 176 20 L 176 28 L 148 28 Z" fill="#cbd5e1" stroke="#020617" strokeWidth="1.8" />
          <rect x="174" y="21" width="4" height="6" fill="#ef4444" />
          <path
            d="M 20 66 L 20 42 L 66 39 L 88 26 L 136 27 L 154 41 L 206 49 L 208 66 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          {/* Hot-rod flame graphics on front fender */}
          <path d="M 202 52 L 146 48 L 166 54 L 130 55 L 156 60 L 202 62 Z" fill="#facc15" opacity="0.88" />
          <path d="M 202 55 L 164 53 L 176 57 L 152 59 L 202 62 Z" fill="#f97316" opacity="0.9" />
          <polygon points="88,30 132,31 146,41 78,41" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <Wheel cx={52} cy={63} r={19} style="slick" />
          <Wheel cx={176} cy={67} r={11.5} style="skinny" />
        </g>
      );
    }

    // =========================================================================
    // 16. TOP FUEL DRAGSTER
    // =========================================================================
    if (model.bodyStyle === 'topfuel') {
      return (
        <g>
          <line x1="20" y1="52" x2="14" y2="16" stroke="#cbd5e1" strokeWidth="3" />
          <rect x="6" y="12" width="24" height="9" rx="2" fill={paintFill} stroke={outlineStroke} strokeWidth="2" />
          <polygon
            points="22,64 26,46 78,42 206,56 206,64"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Racing checker stripe along nose */}
          <line x1="88" y1="52" x2="196" y2="60" stroke="#f8fafc" strokeWidth="3" strokeDasharray="6 6" />
          <path d="M 38 46 L 46 31 L 60 31 L 66 44" fill="none" stroke="#e2e8f0" strokeWidth="2.4" />
          <circle cx="52" cy="39" r="5" fill="#fef08a" stroke="#020617" strokeWidth="1.6" />
          <rect x="70" y="34" width="18" height="14" rx="2" fill="#cbd5e1" stroke="#020617" strokeWidth="1.8" />
          <line x1="78" y1="45" x2="66" y2="33" stroke="#f97316" strokeWidth="3" />
          <line x1="84" y1="45" x2="72" y2="33" stroke="#facc15" strokeWidth="3" />
          <rect x="196" y="51" width="16" height="4" rx="1" fill="#334155" stroke="#020617" strokeWidth="1" />
          <Wheel cx={36} cy={61} r={20} style="slick" />
          <Wheel cx={194} cy={69} r={9.5} style="skinny" />
        </g>
      );
    }

    // =========================================================================
    // 17. VANS (Toyota Hiace Flat-Face Cab-Over, VW T3 Rear-Engine with Side Intake Louvers, Chevy Van G20)
    // =========================================================================
    if (model.bodyStyle === 'van') {
      const isChevyVan = modelId === 'chevy_van_g20';
      const isVwT3 = modelId === 'vw_transporter_t3';
      return (
        <g>
          <path
            d={
              isChevyVan
                ? 'M 20 65 L 20 22 L 152 22 L 170 40 L 198 44 L 198 65 Z'
                : isVwT3
                  ? // VW T3 Vanagon: Distinct semi-cab-over slanted nose + squared architectural body
                    'M 20 65 L 20 21 L 166 21 L 185 37 L 196 43 L 196 65 Z'
                  : // Toyota Hiace: Pure flat-face cab-over-engine vertical nose
                    'M 22 65 L 22 20 L 176 20 L 194 37 L 196 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 28 24 L 160 24" />
          {/* 80s Chevy Van retro sunset racing stripes! */}
          {isChevyVan && (
            <g>
              <line x1="22" y1="47" x2="194" y2="47" stroke="#facc15" strokeWidth="2.5" />
              <line x1="22" y1="50" x2="194" y2="50" stroke="#f97316" strokeWidth="2.5" />
              <line x1="22" y1="53" x2="194" y2="53" stroke="#dc2626" strokeWidth="2.5" />
            </g>
          )}
          {/* VW T3 iconic wrap-around horizontal body swage line + rear-engine side cooling vents */}
          {isVwT3 && (
            <g>
              <line x1="21" y1="44" x2="194" y2="44" stroke="#020617" strokeWidth="1.5" opacity="0.6" />
              <rect x="23" y="27" width="7" height="14" rx="1" fill="#0f172a" stroke="#020617" strokeWidth="1.2" />
              <line x1="24" y1="30" x2="29" y2="30" stroke="#475569" strokeWidth="1" />
              <line x1="24" y1="34" x2="29" y2="34" stroke="#475569" strokeWidth="1" />
              <line x1="24" y1="38" x2="29" y2="38" stroke="#475569" strokeWidth="1" />
              {/* Sliding door runner track */}
              <line x1="48" y1="47" x2="112" y2="47" stroke="#020617" strokeWidth="1.6" />
            </g>
          )}
          {/* Toyota Hiace sliding door rail & lower black bumper */}
          {!isChevyVan && !isVwT3 && (
            <>
              <line x1="44" y1="45" x2="122" y2="45" stroke="#020617" strokeWidth="1.8" />
              <rect x="188" y="57" width="10" height="7" rx="1" fill="#1e293b" stroke="#020617" strokeWidth="1.3" />
            </>
          )}
          <rect x="34" y="26" width="46" height="15" rx="2" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <rect x="86" y="26" width="44" height="15" rx="2" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon
            points={isChevyVan ? '136,26 156,26 172,40 136,40' : '136,26 164,26 184,40 136,40'}
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          <rect x="190" y="46" width="7" height="7" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="20" y="46" width="5" height="10" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={56} cy={65} r={14.5} style={isChevyVan ? 'muscle' : 'steel'} />
          <Wheel cx={isChevyVan ? 164 : 172} cy={65} r={14.5} style={isChevyVan ? 'muscle' : 'steel'} />
        </g>
      );
    }

    // =========================================================================
    // 18. PICKUPS (El Camino low muscle-ute vs 50s Hot Rod F-100 vs Heavy-Duty Dodge Ram Cummins vs C10/Syclone/Lightning)
    // =========================================================================
    if (model.bodyStyle === 'pickup') {
      const isElCamino = modelId === 'el_camino_65';
      const isRam = modelId === 'dodge_ram_cummins';
      const isF100 = modelId === 'ford_f100_56';
      const isSyclone = modelId === 'gmc_syclone_91';
      return (
        <g>
          {!isElCamino && <line x1="22" y1={isRam ? 36 : 39} x2="88" y2={isRam ? 36 : 39} stroke="#e2e8f0" strokeWidth="2.4" />}
          <path
            d={
              isElCamino
                ? 'M 14 64 L 16 46 L 88 46 L 98 28 L 136 28 L 152 44 L 206 46 L 206 64 Z'
                : isRam
                  ? 'M 14 62 L 16 38 L 90 38 L 98 18 L 144 18 L 160 37 L 206 40 L 206 62 Z'
                  : isF100
                    ? 'M 18 64 L 20 43 L 94 43 L 98 22 C 112 18 134 19 144 26 L 154 42 C 174 41 196 44 202 52 L 202 64 Z'
                    : 'M 16 64 L 18 43 L 92 43 L 100 24 L 140 24 L 156 42 L 204 45 L 204 64 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isRam ? 'M 102 21 L 140 21 M 164 40 L 200 42' : 'M 103 27 L 136 27 M 160 45 L 198 47'} />
          <polygon
            points={
              isElCamino
                ? '101,31 133,31 146,43 96,43'
                : isRam
                  ? '102,22 140,22 154,36 96,36'
                  : '103,28 136,28 149,41 99,41'
            }
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          {isSyclone && <rect x="108" y="54" width="22" height="3" rx="0.8" fill="#dc2626" />}
          {isRam && <rect x="200" y="42" width="7" height="12" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="1.4" />}
          <DoorDetails doorX1={100} doorX2={146} handleX={108} handleY={isRam ? 42 : 46} mirrorX={146} mirrorY={isRam ? 34 : 39} paintFill={paintFill} chromeHandle={!isSyclone} />
          <rect x="11" y="55" width="10" height="6" rx="2" fill={isSyclone ? '#1e293b' : '#e2e8f0'} stroke="#020617" strokeWidth="1.8" />
          <rect x="199" y="55" width="11" height="6" rx="2" fill={isSyclone ? '#1e293b' : '#e2e8f0'} stroke="#020617" strokeWidth="1.8" />
          <circle cx="200" cy={isRam ? 46 : 50} r="3.8" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={54} cy={65} r={isRam ? 17.5 : 16} style={isSyclone ? 'alloy' : 'muscle'} />
          <Wheel cx={168} cy={65} r={isRam ? 17.5 : 14.5} style={isSyclone ? 'alloy' : 'muscle'} />
        </g>
      );
    }

    // =========================================================================
    // 19A. ALPINE A110 1600S ('72) — Curvy French Teardrop Rear-Engine Rally Coupe!
    // =========================================================================
    if (modelId === 'alpine_a110') {
      return (
        <g>
          {/* Low curvy teardrop French fiberglass body */}
          <path
            d="M 28 63 C 26 52 34 45 50 43 C 62 34 78 27 104 26 C 126 26 144 34 156 43 C 174 44 194 48 198 56 C 200 61 196 65 188 65 L 34 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 80 30 C 102 27 124 28 142 36 M 160 47 L 188 51" />
          {/* Iconic Alpine curved side chrome spear */}
          <path d="M 44 53 C 88 50 144 50 184 54" fill="none" stroke="#e2e8f0" strokeWidth="1.8" />
          {/* Sweeping fastback glasshouse */}
          <path d="M 60 42 C 74 32 94 29 112 29 L 112 42 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <path d="M 116 29 C 130 30 142 35 150 43 L 116 43 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          {/* Rear-engine cooling louvers on rear quarter */}
          <g stroke="#020617" strokeWidth="1.3" opacity="0.7">
            <line x1="40" y1="47" x2="48" y2="47" />
            <line x1="39" y1="50" x2="47" y2="50" />
            <line x1="38" y1="53" x2="46" y2="53" />
          </g>
          {/* Classic chrome bumpers & iconic rounded rally headlamps */}
          <rect x="23" y="57" width="10" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.3" />
          <rect x="190" y="57" width="11" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.3" />
          <circle cx="192" cy="51" r="4" fill="#fef08a" stroke="#e2e8f0" strokeWidth="1.4" />
          <rect x="28" y="49" width="6" height="5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.2" />
          <DoorDetails doorX1={84} doorX2={132} handleX={92} handleY={46} mirrorX={138} mirrorY={41} paintFill="#e2e8f0" chromeHandle />
          <Wheel cx={58} cy={65} r={13} style="alloy" rimColor="#f1f5f9" />
          <Wheel cx={162} cy={65} r={13} style="alloy" rimColor="#f1f5f9" />
        </g>
      );
    }

    // =========================================================================
    // 19B. CHEVROLET CORVETTE (C4 ZR-1 '92, C6 Z06 '07, C6 ZR1 '10) — Ultra-Long Low Hood, Rearward Cockpit!
    // =========================================================================
    if (modelId.startsWith('chevy_corvette')) {
      const isC4 = modelId === 'chevy_corvette_c4';
      return (
        <g>
          {/* Classic Front-Engine Long-Hood Corvette silhouette: cabin sits far back! */}
          <path
            d={
              isC4
                ? 'M 18 64 L 22 44 L 46 42 L 74 28 L 114 28 L 138 42 L 204 49 L 208 59 L 202 65 L 22 65 Z'
                : 'M 18 64 L 22 45 L 48 42 L 76 27 L 116 27 L 142 42 L 204 49 C 209 52 208 61 202 65 L 22 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 78 30 L 112 30 M 146 45 L 198 51" />
          {/* C4 wrap-around black rub strip OR C6 sculpted rocker */}
          {isC4 ? (
            <line x1="21" y1="53" x2="204" y2="55" stroke="#0f172a" strokeWidth="2.8" />
          ) : (
            <path d="M 74 62 L 146 62 L 145 65 L 75 65 Z" fill="#0f172a" opacity="0.7" />
          )}
          {/* Wrap-around Corvette glass hatch + cab-rearward side window */}
          <polygon points="48,41 75,30 112,30 132,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <line x1="78" y1="30" x2="74" y2="41" stroke="#020617" strokeWidth="2" />
          {/* Iconic Front-Fender Corvette Side Gill Vent behind front wheel! */}
          {isC4 ? (
            <g stroke="#020617" strokeWidth="1.5">
              <rect x="134" y="46" width="16" height="12" rx="1.5" fill="#0f172a" />
              <line x1="136" y1="50" x2="148" y2="50" stroke={paintMid} strokeWidth="1.3" />
              <line x1="136" y1="54" x2="148" y2="54" stroke={paintMid} strokeWidth="1.3" />
            </g>
          ) : (
            <polygon points="136,46 146,45 142,58 134,57" fill="#0f172a" stroke="#020617" strokeWidth="1.4" />
          )}
          <DoorDetails doorX1={76} doorX2={132} handleX={84} handleY={46} mirrorX={124} mirrorY={40} paintFill={paintFill} />
          {/* C4 pop-up lid seam OR C6 clear headlamp */}
          {isC4 ? (
            <line x1="184" y1="47" x2="201" y2="49.5" stroke="#020617" strokeWidth="1.6" />
          ) : (
            <ellipse cx="195" cy="51" rx="7" ry="2.8" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          )}
          {/* Iconic round Corvette taillight + quad exhaust tip */}
          <circle cx="22" cy="49" r="3.4" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <rect x="15" y="60" width="8" height="3.2" rx="1" fill="#cbd5e1" stroke="#020617" strokeWidth="1.1" />
          <Wheel cx={52} cy={65} r={15} style="alloy" caliperColor="#ef4444" />
          <Wheel cx={170} cy={65} r={14.5} style="alloy" caliperColor="#ef4444" />
        </g>
      );
    }

    // =========================================================================
    // 19C. NISSAN GT-R R35 ('10) — Tall Muscular Godzilla Fastback + Floating C-Pillar!
    // =========================================================================
    if (modelId === 'nissan_gtr_r35') {
      return (
        <g>
          {/* Solid integrated R35 rear wing */}
          <path d="M 19 45 L 22 36 L 38 36 L 36 45 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.1" />
          {/* Muscular upright GT-R R35 body */}
          <path
            d="M 18 65 L 20 44 L 54 40 L 84 24 L 136 25 L 160 41 L 204 47 L 204 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 86 27 L 134 28 M 164 44 L 198 49" />
          {/* Signature R35 floating C-pillar glasshouse */}
          <polygon points="68,40 86,28 134,28 154,41" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <line x1="108" y1="28" x2="108" y2="41" stroke="#020617" strokeWidth="2" />
          {/* Signature R35 vertical front-fender vent & GT-R badge */}
          <polygon points="142,46 150,45 147,58 140,58" fill="#0f172a" stroke="#020617" strokeWidth="1.3" />
          <rect x="142" y="48" width="5" height="3" rx="0.5" fill="#dc2626" />
          <DoorDetails doorX1={78} doorX2={138} handleX={94} handleY={46} mirrorX={145} mirrorY={40} paintFill={paintFill} />
          <rect x="192" y="55" width="11" height="7" rx="1" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
          <polygon points="188,47 202,49 200,53 186,51" fill="#e0f2fe" stroke="#020617" strokeWidth="1.3" />
          <circle cx="22" cy="49" r="3.4" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15.5} style="alloy" rimColor="#64748b" caliperColor="#f59e0b" />
          <Wheel cx={166} cy={65} r={15.5} style="alloy" rimColor="#64748b" caliperColor="#f59e0b" />
        </g>
      );
    }

    // =========================================================================
    // 19D. ASTON MARTIN V8 VANTAGE ('07) & TVR CERBERA / SAGARIS — Long-Hood British GT Coupes!
    // =========================================================================
    if (modelId === 'aston_vantage_v8' || modelId.startsWith('tvr_')) {
      const isAston = modelId === 'aston_vantage_v8';
      return (
        <g>
          {/* Flowing long-hood British GT silhouette */}
          <path
            d="M 22 64 C 20 51 27 43 46 41 L 78 26 C 98 24 122 26 142 40 L 198 47 C 206 50 206 59 200 65 L 26 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 82 28 C 102 27 120 29 136 39 M 148 44 L 194 49" />
          <path d="M 60 40 L 82 29 C 102 27 120 29 136 40 Z" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          {/* Aston Martin signature chrome fender side strake OR TVR Sagaris fender louvers */}
          {isAston ? (
            <line x1="134" y1="48" x2="152" y2="48" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
          ) : (
            <g stroke="#020617" strokeWidth="1.8">
              <line x1="142" y1="45" x2="146" y2="54" />
              <line x1="148" y1="45" x2="152" y2="54" />
              <line x1="154" y1="46" x2="158" y2="54" />
            </g>
          )}
          <DoorDetails doorX1={78} doorX2={132} handleX={88} handleY={46} mirrorX={126} mirrorY={40} paintFill={paintFill} chromeHandle={isAston} />
          <ellipse cx="195" cy="51" rx="6.5" ry="2.6" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="23" y="48" width="7" height="4.5" rx="1.5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={15} style="alloy" rimColor="#f1f5f9" />
          <Wheel cx={166} cy={65} r={15} style="alloy" rimColor="#f1f5f9" />
        </g>
      );
    }

    // =========================================================================
    // 19E. DODGE VIPER GTS ('97) & VIPER ACR ('10) — Massive Long Hood, Side Exhaust Sill!
    // =========================================================================
    if (model.bodyStyle === 'supercar') {
      const isAcr = modelId === 'dodge_viper_acr';
      return (
        <g>
          {isAcr && (
            <path d="M 16 45 L 18 28 L 36 28 L 34 45 Z" fill="#1e293b" stroke={outlineStroke} strokeWidth="2.2" />
          )}
          <path
            d="M 18 65 L 22 44 L 54 41 L 78 26 L 122 27 L 146 42 L 208 52 L 204 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 80 29 L 120 30 M 150 45 L 200 53" />
          {/* Viper deep front-fender gill + chrome side-exit exhaust sill */}
          <polygon points="134,47 148,47 144,57 132,57" fill="#0f172a" />
          <rect x="74" y="61" width="70" height="4" rx="1.5" fill="#cbd5e1" stroke="#020617" strokeWidth="1" />
          <polygon points="66,40 82,30 120,30 138,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <ellipse cx="128" cy="40" rx="4" ry="2.2" fill={paintFill} stroke="#020617" strokeWidth="1.3" />
          <ellipse cx="196" cy="52" rx="6" ry="2.5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="20" y="47" width="7" height="5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={54} cy={65} r={15.5} style="alloy" />
          <Wheel cx={168} cy={65} r={14.5} style="alloy" />
        </g>
      );
    }

    // =========================================================================
    // 20A. NISSAN SKYLINE GT-R (Distinct R32 Lean 80s vs R33 vs R34 Muscular Box-Haunch & Tall Wing)
    // =========================================================================
    if (modelId.startsWith('skyline_gtr_') || modelId === 'jdm_nismo_400r' || modelId === 'nissan_r34_gt500') {
      const isR32 = modelId === 'skyline_gtr_r32';
      const isR34 = modelId === 'skyline_gtr_r34' || modelId === 'nissan_r34_gt500';
      const is400R = modelId === 'jdm_nismo_400r' || modelId === 'nissan_r34_gt500';
      return (
        <g>
          {/* Rear Wing: R32 sleek low flush pedestal vs R34 tall aggressive dual-plane wing */}
          {isR32 ? (
            <path d="M 20 44 L 23 36 L 41 36 L 39 44 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.1" />
          ) : (
            <>
              <path d="M 19 43 L 21 28 L 39 28 L 37 43 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.2" />
              <rect x="24" y="31" width="10" height="9" fill="#090d16" />
              <rect x="15" y="26.5" width="28" height="4.2" rx="1.2" fill={paintFill} stroke={outlineStroke} strokeWidth="1.9" />
            </>
          )}
          {/* Body shell: R32 low airy beltline vs R34 high muscular beltline & chiseled jawline bumper */}
          <path
            d={
              isR32
                ? 'M 19 65 L 21 44 L 58 43 L 77 24 L 136 24 L 156 43 L 200 47 L 199 65 Z'
                : 'M 18 65 L 20 42 L 56 40 L 79 24 L 138 24 L 159 41 L 203 46 L 201 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 81 27 L 135 27 M 162 44 L 196 48" />
          {/* R34 pronounced boxy fender haunch creases + hood NACA duct hint */}
          {isR34 && (
            <g stroke="#020617" strokeWidth="1.4" opacity="0.55" fill="none">
              <path d="M 38 56 Q 56 45 73 56" />
              <path d="M 149 56 Q 166 45 184 56" />
              <line x1="168" y1="42.5" x2="180" y2="44" strokeWidth="2" />
            </g>
          )}
          {/* NISMO 400R iconic black/red side stripe */}
          {is400R && (
            <g>
              <line x1="22" y1="53" x2="196" y2="53" stroke="#0f172a" strokeWidth="3.5" />
              <line x1="22" y1="56" x2="196" y2="56" stroke="#dc2626" strokeWidth="1.8" />
            </g>
          )}
          {/* Greenhouse: R32 taller airy glass vs R34 shallower thick C-pillar */}
          <polygon
            points={isR32 ? '66,42 80,27 110,27 110,42' : '70,39.5 82,27.5 110,27.5 110,39.5'}
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          <polygon
            points={isR32 ? '114,27 134,27 151,42 114,42' : '114,27.5 135,27.5 152,39.5 114,39.5'}
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          {/* Red GT-R fender emblem + front intercooler */}
          <rect x="142" y="47" width="6" height="3.2" rx="0.6" fill="#dc2626" stroke="#f8fafc" strokeWidth="0.6" />
          <DoorDetails doorX1={78} doorX2={138} handleX={94} handleY={46} mirrorX={145} mirrorY={40} paintFill={paintFill} />
          <rect x="190" y="56" width="11" height="6" fill="#cbd5e1" stroke="#020617" strokeWidth="1.4" />
          <rect x="192" y="47" width="9" height={isR34 ? 4.2 : 5} fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          {/* Iconic Skyline Round Taillights */}
          <circle cx="22" cy="48.5" r="3" fill="#ef4444" stroke="#020617" strokeWidth="1.2" />
          <circle cx="28" cy="48.5" r="2.2" fill="#ef4444" stroke="#020617" strokeWidth="1" />
          <Wheel cx={56} cy={65} r={15} style="alloy" rimColor={is400R || isR34 ? '#facc15' : '#e2e8f0'} />
          <Wheel cx={166} cy={65} r={15} style="alloy" rimColor={is400R || isR34 ? '#facc15' : '#e2e8f0'} />
        </g>
      );
    }

    // =========================================================================
    // 20B. JDM COUPES (RX-7 FB/FC/FD/Spirit R, Supra MK3, 200SX S13/S14/S15, 300ZX, 350Z, 370Z, Celica GT4, 3000GT, Porsche 944)
    //      FIXED: Zero floating wing bars! Clean studio glass! Distinct FB/FC/Supra MK3 pop-up wedge vs curvy FD/350Z!
    // =========================================================================
    if (model.bodyStyle === 'jdm_coupe') {
      const isPopUpWedge =
        modelId === 'mazda_rx7_fb' ||
        modelId === 'mazda_rx7_fc' ||
        modelId === 'toyota_supra_mk3' ||
        modelId === 'nissan_200sx' ||
        modelId === 'porsche_944_turbo';
      const isFcTurbo = modelId === 'mazda_rx7_fc';
      const isZ32 = modelId === 'nissan_300zx_tt';
      const isRx7Fd = modelId === 'mazda_rx7_fd' || modelId === 'jdm_rx7_spirit_r';
      const isCurvyJdm = isRx7Fd || isZ32 || modelId === 'nissan_350z' || modelId === 'nissan_370z';
      const hasAttachedWing =
        modelId === 'toyota_celica_gt4' ||
        modelId === 'mitsubishi_3000gt' ||
        modelId === 'nissan_s15_specr' ||
        isRx7Fd;

      return (
        <g>
          {/* Solidly attached rear wing ONLY on cars that actually have one (never floating!) */}
          {hasAttachedWing ? (
            <path d="M 22 45 L 25 36 L 42 36 L 40 45 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.1" />
          ) : (
            /* Clean flush ducktail / lip spoiler for RX-7 FB/FC, Supra MK3, S13, 300ZX */
            <path d="M 22 45 L 30 41 L 39 45 Z" fill="#1e293b" stroke="#020617" strokeWidth="1.4" />
          )}

          {/* RX-7 FC Turbo II iconic hood scoop */}
          {isFcTurbo && <path d="M 158 43 L 172 39 L 176 44 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="1.6" />}

          {/* Body shell: Z32 low teardrop Kamm-tail vs RX-7 FD organic curves vs sharp 80s wedge */}
          <path
            d={
              isZ32
                ? 'M 21 65 L 22 45 L 54 41 C 74 29 94 24 128 26 L 156 42 L 204 51 L 202 65 Z'
                : isCurvyJdm
                  ? 'M 20 65 C 18 52 25 44 50 42 L 80 27 C 102 23 130 24 148 33 L 166 43 C 186 45 204 50 204 63 L 200 65 Z'
                  : 'M 20 65 L 23 45 L 60 41 L 88 26 L 136 26 L 160 43 L 204 49 L 202 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isCurvyJdm ? 'M 86 28 L 134 29 M 168 46 L 196 51' : 'M 91 29 L 133 29 M 164 46 L 198 51'} />

          {/* RX-7 FD signature side fender extractor vent behind front wheel */}
          {isRx7Fd && (
            <path d="M 140 53 L 147 51 L 145 58 L 139 58 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.1" />
          )}

          {/* 300ZX Z32 signature smoked rear taillight bar & slanted flush headlights */}
          {isZ32 && (
            <>
              <rect x="21" y="45" width="12" height="5.5" rx="1" fill="#0f172a" stroke="#020617" strokeWidth="1.2" />
              <rect x="22" y="46.5" width="9" height="2.5" fill="#ef4444" />
            </>
          )}

          {/* 80s black rub-strip & pop-up headlamp lid seam on FB, FC, Supra MK3, S13, 944 */}
          {isPopUpWedge && (
            <>
              <line x1="23" y1="53" x2="201" y2="54" stroke="#0f172a" strokeWidth="2.4" />
              <line x1="178" y1="46" x2="196" y2="48.5" stroke="#020617" strokeWidth="1.5" />
            </>
          )}

          {/* Studio tinted glasshouse (NO ugly cyan stroke!) */}
          <polygon
            points={isCurvyJdm ? '70,41 88,29 134,29 154,42' : '68,41 90,29 134,29 154,42'}
            fill={glassFill}
            stroke="#020617"
            strokeWidth="1.9"
          />
          <line x1="108" y1="29" x2="108" y2="41" stroke="#020617" strokeWidth="1.6" />

          <DoorDetails doorX1={82} doorX2={138} handleX={95} handleY={47} mirrorX={144} mirrorY={41} paintFill={paintFill} />

          {/* Front bumper intake / intercooler + turn signal + taillight */}
          <rect x="192" y="56" width="10" height="5.5" rx="1" fill="#cbd5e1" stroke="#020617" strokeWidth="1.3" />
          <rect x="193" y="50" width="8" height="3.8" rx="0.8" fill={isPopUpWedge ? '#facc15' : '#fef08a'} stroke="#020617" strokeWidth="1.3" />
          <rect x="22" y="47" width="8" height="5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <rect x="15" y="60" width="7" height="3" rx="1" fill="#cbd5e1" stroke="#020617" strokeWidth="1.1" />
          <Wheel cx={56} cy={65} r={14.5} style="alloy" rimColor={modelId === 'jdm_rx7_spirit_r' ? '#cbd5e1' : undefined} />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" rimColor={modelId === 'jdm_rx7_spirit_r' ? '#cbd5e1' : undefined} />
        </g>
      );
    }

    // =========================================================================
    // 21. SUVs & WAGONS (Jeep SRT8 & Forester SUVs vs Modern 2019-2023 Wagons vs Classic RS2/S4/Legacy)
    // =========================================================================
    if (model.bodyStyle === 'wagon') {
      const isSuv = modelId === 'jeep_srt8_wk' || modelId === 'subaru_forester_xt';
      const isModernWagon = model.year >= 2018;
      const isRs2 = modelId === 'audi_rs2_avant';
      return (
        <g>
          <line x1={isModernWagon ? 46 : 40} y1={isSuv ? 15 : 20} x2="132" y2={isSuv ? 15 : 20} stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <path
            d={
              isSuv
                ? 'M 20 62 L 22 35 L 36 17 L 138 17 L 156 37 L 200 41 L 200 62 Z'
                : isModernWagon
                  ? 'M 19 64 L 24 40 L 46 24 L 136 24 L 158 41 L 202 48 L 201 64 Z'
                  : 'M 20 65 L 22 39 L 36 22 L 136 22 L 154 41 L 198 44 L 198 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isSuv ? 'M 40 20 L 134 20 M 160 40 L 194 43' : 'M 46 26 L 133 26 M 160 44 L 194 47'} />
          <polygon points={isSuv ? '40,21 76,21 76,36 30,36' : isModernWagon ? '48,28 78,28 78,40 34,40' : '40,26 76,26 76,39 30,39'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon points={isSuv ? '80,21 108,21 108,36 80,36' : isModernWagon ? '82,28 110,28 110,40 82,40' : '80,26 108,26 108,39 80,39'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon points={isSuv ? '112,21 135,21 149,36 112,36' : isModernWagon ? '114,28 134,28 150,40 114,40' : '112,26 134,26 147,39 112,39'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <DoorDetails doorX1={78} doorX2={110} handleX={118} handleY={isSuv ? 42 : 45} mirrorX={144} mirrorY={isSuv ? 35 : 39} paintFill={paintFill} />
          <rect x="92" y={isSuv ? 42 : 45} width="6.5" height="2.2" rx="1" fill="#0f172a" />
          <rect x="191" y={isSuv ? 43 : isModernWagon ? 48 : 46} width="8" height="5.5" fill={isModernWagon ? '#e0f2fe' : '#fef08a'} stroke="#020617" strokeWidth="1.4" />
          <rect x="20" y={isSuv ? 40 : 44} width="6" height="8" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={56} cy={65} r={isSuv ? 16.5 : 14.5} style={isRs2 || model.tier >= 2 ? 'alloy' : 'steel'} caliperColor={isRs2 ? '#dc2626' : '#ef4444'} />
          <Wheel cx={162} cy={65} r={isSuv ? 16.5 : 14.5} style={isRs2 || model.tier >= 2 ? 'alloy' : 'steel'} caliperColor={isRs2 ? '#dc2626' : '#ef4444'} />
        </g>
      );
    }

    // =========================================================================
    // 22A. MODERN HATCHBACKS (2002-2024: VW Golf Mk8 GTI '23, Golf R32/Mk4, Toyota Corolla '22, Focus ST '21, GR Yaris '23, Alfa 147 GTA)
    // =========================================================================
    if (model.bodyStyle === 'hatchback' && model.year >= 2002 && modelId !== 'renault_clio_v6') {
      const isGolfGti8 = modelId === 'vw_golf_mk8_gti';
      const isGrYaris = modelId === 'toyota_yaris_gr';
      return (
        <g>
          {/* Integrated modern black roof spoiler */}
          <path d="M 38 26 L 49 22 L 60 25 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
          {/* Smooth modern sculpted 2020s hatchback body — curved nose, sloped hatch, body-colored bumpers! */}
          <path
            d={
              isGrYaris
                ? 'M 32 64 C 30 50 36 40 48 33 L 64 25 C 86 22 114 23 132 29 L 156 42 C 174 44 190 48 192 58 L 190 65 L 36 65 Z'
                : 'M 28 64 C 26 51 32 41 44 35 L 58 25 C 82 22 114 22 136 27 L 159 42 C 178 44 195 48 197 58 L 195 65 L 32 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 64 26 C 88 24 114 24 132 29 M 162 45 L 190 50" />
          {/* Curved modern flush tinted windows with thick signature C-pillar */}
          <path d="M 52 40 C 58 31 68 27 98 27 L 98 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <path d="M 102 27 C 120 27 134 30 149 41 L 102 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          {/* Black lower aero side skirt (NO 1980s rubber rub-strip!) */}
          <rect x="70" y="61" width="76" height="3.5" rx="1" fill="#0f172a" opacity="0.8" />
          {/* Golf Mk8 GTI red badge & front red LED accent */}
          {isGolfGti8 && (
            <>
              <rect x="140" y="47" width="8" height="2.6" rx="0.6" fill="#dc2626" stroke="#f8fafc" strokeWidth="0.5" />
              <line x1="184" y1="48" x2="195" y2="50" stroke="#ef4444" strokeWidth="1.8" />
            </>
          )}
          <DoorDetails doorX1={98} doorX2={140} handleX={106} handleY={46} mirrorX={144} mirrorY={40} paintFill={paintFill} />
          {/* Slim swept modern LED headlamp & wraparound LED taillight */}
          <polygon points="181,49 195,51 193,54.5 180,53" fill="#e0f2fe" stroke="#020617" strokeWidth="1.3" />
          <rect x="29" y="45" width="9" height="4.5" rx="1.5" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={59} cy={65} r={14.5} style="alloy" rimColor={isGrYaris ? '#334155' : '#e2e8f0'} />
          <Wheel cx={161} cy={65} r={14.5} style="alloy" rimColor={isGrYaris ? '#334155' : '#e2e8f0'} />
        </g>
      );
    }

    // =========================================================================
    // 22B. DISTINCT CLASSIC HATCHBACKS (Samara, Starlet KP61, Datsun 100A, Fiat 127, Uno Turbo, Pulsar GTI-R, Swift/323, French Hatches, Golf Mk1/Mk2)
    // =========================================================================
    if (modelId === 'lada_samara') {
      return (
        <g>
          {/* Lada Samara 1500i ('92) — Long sloping wedge nose, angled liftback hatch, thick wraparound black bumpers! */}
          <path
            d="M 24 64 L 28 45 L 58 25 L 128 25 L 154 42 L 198 48 L 198 64 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 62 28 L 124 28 M 158 45 L 192 50" />
          {/* Iconic Samara sharp horizontal beltline crease & recessed black side molding */}
          <line x1="28" y1="50" x2="196" y2="52" stroke="#0f172a" strokeWidth="2.2" />
          {/* 3-pane Samara wedge greenhouse */}
          <polygon points="44,41 61,28 96,28 96,41" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <polygon points="100,28 125,28 147,41 100,41" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <DoorDetails doorX1={98} doorX2={140} handleX={104} handleY={46} mirrorX={142} mirrorY={40} paintFill="#1e293b" />
          {/* Thick wrap-around black Soviet plastic bumpers */}
          <rect x="19" y="54" width="18" height="8" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="1.8" />
          <rect x="182" y="54" width="19" height="8" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="1.8" />
          <rect x="190" y="48" width="8" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="26" y="46" width="7" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={58} cy={65} r={13.5} style="steel" />
          <Wheel cx={162} cy={65} r={13.5} style="steel" />
        </g>
      );
    }

    if (modelId === 'toyota_starlet_kp61') {
      return (
        <g>
          {/* Toyota Starlet KP61 ('81) — Stubby upright Japanese RWD boxy 3-door hatch with C-pillar air vent! */}
          <path
            d="M 38 64 L 40 39 L 52 22 L 122 22 L 144 41 L 184 44 L 184 64 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 56 25 L 118 25 M 148 44 L 178 46" />
          {/* Classic KP61 80s lower pinstripe & black C-pillar air-vent louvre */}
          <line x1="40" y1="54" x2="182" y2="54" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="44" y="30" width="5" height="8" rx="1" fill="#0f172a" />
          <polygon points="56,26 92,26 92,40 49,40" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <polygon points="96,26 119,26 137,40 96,40" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <DoorDetails doorX1={94} doorX2={134} handleX={100} handleY={45} mirrorX={152} mirrorY={40} paintFill="#0f172a" chromeHandle />
          {/* Thin early-80s chrome/black bumpers & round/square KP61 headlamp */}
          <rect x="33" y="56" width="10" height="5" rx="1.5" fill="#cbd5e1" stroke="#020617" strokeWidth="1.5" />
          <rect x="179" y="56" width="10" height="5" rx="1.5" fill="#cbd5e1" stroke="#020617" strokeWidth="1.5" />
          <circle cx="180" cy="49" r="3.6" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="38" y="45" width="5" height="8" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={66} cy={65} r={13} style="alloy" rimColor="#cbd5e1" />
          <Wheel cx={154} cy={65} r={13} style="alloy" rimColor="#cbd5e1" />
        </g>
      );
    }

    if (modelId === 'datsun_100a') {
      return (
        <g>
          {/* Datsun 100A ('74) — Tiny curvy 70s fastback teardrop bubble hatch with upturned rear hip! */}
          <path
            d="M 40 64 C 38 50 44 40 58 31 C 72 23 102 21 122 25 L 146 42 C 166 42 180 46 184 54 L 184 64 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 74 26 C 94 23 112 24 126 30" />
          {/* Iconic Datsun 100A curved teardrop rear window */}
          <path d="M 55 41 C 62 32 76 26 94 26 L 94 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <path d="M 98 26 L 119 27 L 138 41 L 98 41 Z" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <line x1="46" y1="49" x2="178" y2="49" stroke="#e2e8f0" strokeWidth="1.6" />
          <rect x="34" y="56" width="10" height="4.5" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.4" />
          <rect x="178" y="56" width="10" height="4.5" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.4" />
          <circle cx="179" cy="49" r="3.8" fill="#fef08a" stroke="#e2e8f0" strokeWidth="1.4" />
          <rect x="40" y="46" width="5" height="6" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={66} cy={65} r={12.5} style="steel" />
          <Wheel cx={154} cy={65} r={12.5} style="steel" />
        </g>
      );
    }

    if (modelId === 'fiat_127' || modelId === 'fiat_uno_turbo') {
      const isUno = modelId === 'fiat_uno_turbo';
      return (
        <g>
          {/* Fiat 127 ('79) sloped Italian fastback vs Fiat Uno Turbo ('88) tall sharp Giugiaro box! */}
          <path
            d={
              isUno
                ? 'M 34 64 L 36 37 L 48 19 L 126 19 L 148 40 L 188 44 L 188 64 Z'
                : 'M 36 64 L 38 46 L 60 25 L 124 25 L 146 42 L 186 46 L 186 64 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isUno ? 'M 52 22 L 122 22 M 152 43 L 182 46' : 'M 64 28 L 120 28 M 150 45 L 180 48'} />
          {isUno && (
            <>
              <line x1="36" y1="53" x2="186" y2="53" stroke="#0f172a" strokeWidth="3.5" />
              <line x1="36" y1="53" x2="186" y2="53" stroke="#ef4444" strokeWidth="1.6" />
            </>
          )}
          <polygon points={isUno ? '52,23 92,23 92,38 43,38' : '62,28 94,28 94,41 47,41'} fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <polygon points={isUno ? '96,23 122,23 141,38 96,38' : '98,28 121,28 139,41 98,41'} fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <DoorDetails doorX1={94} doorX2={136} handleX={100} handleY={45} mirrorX={138} mirrorY={39} paintFill={paintFill} chromeHandle={!isUno} />
          <rect x="30" y="56" width="10" height="4.5" rx="1.5" fill={isUno ? '#1e293b' : '#e2e8f0'} stroke="#020617" strokeWidth="1.5" />
          <rect x="180" y="56" width="11" height="4.5" rx="1.5" fill={isUno ? '#1e293b' : '#e2e8f0'} stroke="#020617" strokeWidth="1.5" />
          <rect x="180" y="47" width="6" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="36" y="46" width="5" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={64} cy={65} r={13} style={isUno ? 'alloy' : 'steel'} />
          <Wheel cx={156} cy={65} r={13} style={isUno ? 'alloy' : 'steel'} />
        </g>
      );
    }

    if (modelId === 'nissan_pulsar_gtir' || modelId === 'mazda_323_gtx' || modelId === 'suzuki_swift_gti') {
      const isPulsar = modelId === 'nissan_pulsar_gtir';
      const isSwift = modelId === 'suzuki_swift_gti';
      return (
        <g>
          {/* Pulsar GTI-R Baby Godzilla massive hood intercooler scoop + rear roof wing! */}
          {isPulsar && (
            <>
              <path d="M 34 25 L 44 17 L 56 23 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="1.9" />
              <path d="M 156 42 L 172 35 L 180 43 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="1.9" />
            </>
          )}
          <path
            d={
              isSwift
                ? 'M 38 64 C 36 50 42 39 56 26 L 122 25 L 146 42 C 166 44 182 48 184 58 L 182 64 Z'
                : 'M 28 65 L 33 41 L 52 24 L 130 24 L 154 42 L 194 47 L 193 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 56 27 L 124 27 M 156 45 L 188 49" />
          <polygon points="56,28 96,28 96,41 44,41" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <polygon points="100,28 126,28 145,41 100,41" fill={glassFill} stroke="#020617" strokeWidth="1.8" />
          <DoorDetails doorX1={98} doorX2={138} handleX={104} handleY={46} mirrorX={140} mirrorY={40} paintFill={paintFill} />
          <rect x="184" y="48" width="8" height="4.5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x={isSwift ? 38 : 30} y="45" width="6" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel cx={62} cy={65} r={isSwift ? 13 : 14} style="alloy" rimColor={isPulsar ? '#f8fafc' : undefined} />
          <Wheel cx={158} cy={65} r={isSwift ? 13 : 14} style="alloy" rimColor={isPulsar ? '#f8fafc' : undefined} />
        </g>
      );
    }

    if (model.bodyStyle === 'hatchback') {
      const isLiftback = modelId === 'rover_sd1_vitesse' || modelId === 'citroen_bx_gti';
      const isGti = modelId.includes('golf') || modelId.includes('205');
      const is106Rallye = modelId === 'peugeot_106_rallye';
      const isWilliams = modelId === 'renault_clio_williams';
      const isDelta = modelId === 'lancia_delta_hf';
      const isEscortCos = modelId === 'ford_escort_cosworth';
      const isR5Turbo = modelId === 'renault_5_turbo' || modelId === 'peugeot_205_t16' || modelId === 'renault_clio_v6';
      return (
        <g>
          {isEscortCos && (
            <path d="M 28 40 L 22 18 L 42 18 L 44 39 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="2.2" />
          )}
          {isDelta && (
            <path d="M 38 25 L 48 20 L 58 24 Z" fill={paintFill} stroke={outlineStroke} strokeWidth="1.7" />
          )}
          <path
            d={
              isLiftback
                ? 'M 18 65 L 22 44 L 64 25 L 134 25 L 158 42 L 202 47 L 200 65 Z'
                : 'M 30 65 L 34 40 L 50 23 L 128 23 L 150 42 L 192 46 L 192 65 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d={isLiftback ? 'M 68 28 L 130 28 M 162 45 L 194 49' : 'M 56 26 L 126 26 M 156 45 L 188 49'} />
          {isGti && (
            <>
              <line x1="33" y1="52" x2="190" y2="52" stroke="#0f172a" strokeWidth="4" />
              <line x1="33" y1="52" x2="190" y2="52" stroke="#ef4444" strokeWidth="1.6" />
            </>
          )}
          {is106Rallye && (
            <g>
              <line x1="36" y1="50" x2="188" y2="50" stroke="#2563eb" strokeWidth="2" />
              <line x1="36" y1="52.5" x2="188" y2="52.5" stroke="#facc15" strokeWidth="2" />
              <line x1="36" y1="55" x2="188" y2="55" stroke="#dc2626" strokeWidth="2" />
            </g>
          )}
          {isDelta && (
            <g>
              <line x1="33" y1="50" x2="190" y2="51" stroke="#1d4ed8" strokeWidth="3.2" />
              <line x1="33" y1="53" x2="190" y2="54" stroke="#38bdf8" strokeWidth="1.6" />
              <line x1="33" y1="55" x2="190" y2="56" stroke="#dc2626" strokeWidth="1.6" />
            </g>
          )}
          {isWilliams && <line x1="34" y1="53" x2="188" y2="53" stroke="#facc15" strokeWidth="2" />}
          {isR5Turbo && <polygon points="66,46 84,45 82,58 64,57" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />}
          <polygon points={isLiftback ? '66,28 100,28 100,41 42,41' : '54,27 95,27 95,41 43,41'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <polygon points={isLiftback ? '104,28 131,28 150,41 104,41' : '99,27 125,27 143,41 99,41'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <DoorDetails doorX1={96} doorX2={140} handleX={102} handleY={46} mirrorX={138} mirrorY={40} paintFill={paintFill} />
          <rect x="24" y="54" width="12" height="7" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="1.8" />
          <rect x="184" y="54" width="12" height="7" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="1.8" />
          <rect x="186" y="48" width="7" height="4.8" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x={isLiftback ? 20 : 31} y="45" width="6" height="7" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
          <Wheel
            cx={60}
            cy={65}
            r={14}
            style={is106Rallye ? 'steel' : model.tier >= 2 || isGti ? 'alloy' : 'steel'}
            rimColor={isWilliams ? '#facc15' : is106Rallye ? '#f8fafc' : undefined}
          />
          <Wheel
            cx={160}
            cy={65}
            r={14}
            style={is106Rallye ? 'steel' : model.tier >= 2 || isGti ? 'alloy' : 'steel'}
            rimColor={isWilliams ? '#facc15' : is106Rallye ? '#f8fafc' : undefined}
          />
        </g>
      );
    }

    // =========================================================================
    // 23A. LONG-HOOD 70s/80s FASTBACK GT COUPES (Datsun 240Z, Ford Capri 2.8i, Ford Thunderbird '56, Opel Manta B)
    // =========================================================================
    if (
      modelId === 'datsun_240z' ||
      modelId === 'ford_capri_28i' ||
      modelId === 'ford_thunderbird_56' ||
      modelId === 'opel_manta_b'
    ) {
      const isTbird = modelId === 'ford_thunderbird_56';
      return (
        <g>
          <path
            d={
              isTbird
                ? 'M 18 64 L 22 44 L 68 44 L 82 26 L 122 26 L 138 43 L 202 45 L 200 64 Z'
                : 'M 20 64 L 24 45 L 54 40 L 82 26 L 124 26 L 146 42 L 202 49 L 198 64 Z'
            }
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <StudioShine d="M 84 29 L 122 29 M 150 45 L 194 50" />
          <polygon points={isTbird ? '84,29 120,29 132,42 74,42' : '58,40 84,29 122,29 140,42'} fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          {isTbird && <circle cx="78" cy="35" r="3.5" fill={glassFill} stroke="#e2e8f0" strokeWidth="1.4" />}
          <line x1="24" y1="53" x2="196" y2="54" stroke="#e2e8f0" strokeWidth="1.8" />
          <DoorDetails doorX1={78} doorX2={132} handleX={88} handleY={46} mirrorX={136} mirrorY={40} paintFill={paintFill} chromeHandle />
          <rect x="14" y="55" width="11" height="5" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <rect x="193" y="55" width="11" height="5" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <circle cx="194" cy="49" r="3.8" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="22" y="46" width="6" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={14} style={isTbird ? 'steel' : 'alloy'} />
          <Wheel cx={166} cy={65} r={14} style={isTbird ? 'steel' : 'alloy'} />
        </g>
      );
    }

    // =========================================================================
    // 23B. SLEEK 90s/00s AERO COUPES (Opel Calibra, Toyota Soarer, Fiat Coupé 20VT, VW Corrado, Hyundai Coupé, Jaguar XJR)
    // =========================================================================
    if (
      modelId === 'opel_calibra_turbo' ||
      modelId === 'toyota_soarer_tt' ||
      modelId === 'fiat_coupe_20vt' ||
      modelId === 'vw_corrado_vr6' ||
      modelId === 'hyundai_coupe_v6' ||
      modelId === 'jaguar_xjr_01'
    ) {
      const isFiatCoupe = modelId === 'fiat_coupe_20vt';
      return (
        <g>
          <path
            d="M 18 65 C 18 52 24 44 50 41 L 80 26 C 102 24 128 24 146 34 L 164 43 L 202 49 C 204 54 203 61 198 65 Z"
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.6"
          />
          <StudioShine d="M 84 28 L 134 29 M 166 46 L 196 51" />
          {/* Fiat Coupé Pininfarina/Bangle signature diagonal wheel-arch slash creases! */}
          {isFiatCoupe && (
            <g stroke="#020617" strokeWidth="1.7" opacity="0.65">
              <line x1="38" y1="53" x2="72" y2="45" />
              <line x1="146" y1="53" x2="180" y2="46" />
            </g>
          )}
          <polygon points="66,40 84,29 134,29 156,42" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
          <line x1="108" y1="29" x2="108" y2="41" stroke="#020617" strokeWidth="1.6" />
          <DoorDetails doorX1={78} doorX2={136} handleX={94} handleY={46} mirrorX={144} mirrorY={40} paintFill={paintFill} />
          <rect x="190" y="50" width="9" height="4.5" rx="1" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
          <rect x="20" y="47" width="7" height="5" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.3" />
          <Wheel cx={56} cy={65} r={14.5} style="alloy" />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" />
        </g>
      );
    }

    // =========================================================================
    // 23C. CLASSIC & MODERN SEDANS / COUPES (Corolla AE86 Panda, Sierra Cosworth, Escort Mk1/Mk2, Audi Quattro, Lotus Cortina, Fiat 131 Abarth, Modern Sport Sedans)
    // =========================================================================
    const isAe86 = modelId === 'toyota_ae86';
    const isSierraCos = modelId === 'ford_sierra_cosworth';
    const isQuattro = modelId === 'audi_ur_quattro' || modelId === 'de_sport_quattro';
    const isCortina = modelId === 'ford_cortina_lotus';
    const is131 = modelId === 'fiat_131_abarth';
    const isMexico = modelId === 'ford_escort_mk1' || modelId === 'ford_escort_mk2';
    const isModernSedan = model.year >= 1998;
    const hasSpoiler = isSierraCos || isQuattro || model.tier >= 3;

    return (
      <g>
        {hasSpoiler && (
          <path
            d={isSierraCos ? 'M 20 43 L 22 28 L 40 28 L 42 43 Z' : 'M 22 42 L 25 34 L 38 34 L 39 42 Z'}
            fill={paintFill}
            stroke={outlineStroke}
            strokeWidth="2.1"
          />
        )}
        <path
          d={
            isModernSedan
              ? 'M 19 65 L 22 43 L 54 40 L 78 24 L 136 24 L 160 42 L 202 48 L 200 65 Z'
              : 'M 22 65 L 24 43 L 58 41 L 74 23 L 136 23 L 154 41 L 196 45 L 196 65 Z'
          }
          fill={paintFill}
          stroke={outlineStroke}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <StudioShine d={isModernSedan ? 'M 81 27 L 133 27 M 164 45 L 196 50' : 'M 77 26 L 133 26 M 158 44 L 190 47'} />

        {/* Iconic Model Liveries! */}
        {isAe86 && (
          /* AE86 Iconic Panda Two-Tone lower black body! */
          <path d="M 22 55 L 196 55 L 196 65 L 22 65 Z" fill="#0f172a" />
        )}
        {isCortina && (
          /* Lotus Cortina iconic green side flash! */
          <path d="M 24 49 L 194 49 L 194 54 L 24 54 Z" fill="#15803d" />
        )}
        {is131 && (
          /* Fiat 131 Abarth Alitalia-inspired racing stripes */
          <g>
            <line x1="24" y1="51" x2="194" y2="52" stroke="#15803d" strokeWidth="3.2" />
            <line x1="24" y1="54.5" x2="194" y2="55.5" stroke="#dc2626" strokeWidth="2.2" />
          </g>
        )}
        {isMexico && (
          /* Escort Mexico / RS2000 classic black side hockey stripe */
          <path d="M 24 50 L 184 50 L 192 55 L 24 55 Z" fill="#0f172a" opacity="0.82" />
        )}
        {isQuattro && (
          /* Audi Ur-Quattro classic side decal */
          <line x1="28" y1="54" x2="190" y2="54" stroke="#f8fafc" strokeWidth="2.2" strokeDasharray="10 4" />
        )}
        {!isAe86 && !isCortina && !is131 && !isMexico && !isQuattro && (
          <rect x="28" y="52" width="160" height="2.8" fill="#0f172a" opacity="0.65" />
        )}

        <polygon points="77,27 106,27 106,40 64,40" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
        <polygon points="110,27 133,27 147,40 110,40" fill={glassFill} stroke="#020617" strokeWidth="1.9" />
        <DoorDetails doorX1={74} doorX2={108} handleX={116} handleY={46} mirrorX={142} mirrorY={40} paintFill={paintFill} chromeHandle={model.tier === 1} />
        <rect x="16" y="54" width="11" height="6" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="1.8" />
        <rect x="191" y="54" width="11" height="6" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="1.8" />
        <rect x="190" y="47" width="6" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.4" />
        <rect x="23" y="45" width="5" height="7" fill="#ef4444" stroke="#020617" strokeWidth="1.4" />
        <Wheel cx={58} cy={65} r={14} style={model.tier >= 2 ? 'alloy' : 'steel'} />
        <Wheel cx={162} cy={65} r={14} style={model.tier >= 2 ? 'alloy' : 'steel'} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 220 90" className={className} aria-hidden="true">
      <defs>
        {/* Studio 3D Metallic Automotive Paint Gradient */}
        <linearGradient id={`${uid}-paint`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={paintLight} />
          <stop offset="30%" stopColor={paintMid} />
          <stop offset="72%" stopColor={paintMid} />
          <stop offset="100%" stopColor={paintDark} />
        </linearGradient>
        {/* Glossy Reflective Tinted Automotive Glass Gradient (responds live to Detail Putka windowTint!) */}
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          {windowTint === 'limo' ? (
            <>
              <stop offset="0%" stopColor="#02040a" />
              <stop offset="45%" stopColor="#090d16" />
              <stop offset="56%" stopColor="#1e293b" />
              <stop offset="75%" stopColor="#02040a" />
              <stop offset="100%" stopColor="#000000" />
            </>
          ) : windowTint === 'dark' ? (
            <>
              <stop offset="0%" stopColor="#050914" />
              <stop offset="38%" stopColor="#0f172a" />
              <stop offset="54%" stopColor="#334155" />
              <stop offset="74%" stopColor="#090d16" />
              <stop offset="100%" stopColor="#020617" />
            </>
          ) : windowTint === 'light' ? (
            <>
              <stop offset="0%" stopColor="#0a1120" />
              <stop offset="36%" stopColor="#162844" />
              <stop offset="54%" stopColor="#4c7a9e" />
              <stop offset="74%" stopColor="#131c2e" />
              <stop offset="100%" stopColor="#060a12" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="36%" stopColor="#1e3a5f" />
              <stop offset="54%" stopColor="#7dd3fc" />
              <stop offset="74%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090d16" />
            </>
          )}
        </linearGradient>
        {/* Headlight beam gradient for Xenon / LED / Kusivalot */}
        <linearGradient id={`${uid}-beam`} x1="0" y1="0.5" x2="1" y2="0.5">
          <stop
            offset="0%"
            stopColor={
              headlightType === 'kusivalot'
                ? '#facc15'
                : headlightType === 'xenon'
                  ? '#7dd3fc'
                  : headlightType === 'led'
                    ? '#ffffff'
                    : '#fef08a'
            }
            stopOpacity={headlightType === 'halogen' ? 0 : 0.72}
          />
          <stop
            offset="100%"
            stopColor={
              headlightType === 'kusivalot'
                ? '#facc15'
                : headlightType === 'xenon'
                  ? '#38bdf8'
                  : '#ffffff'
            }
            stopOpacity="0"
          />
        </linearGradient>
        {/* Wheel-well exclusion mask so vinyl wraps NEVER overlap tires or wheel arches on any car */}
        <mask id={`${uid}-wrap-mask`}>
          <rect x="0" y="0" width="220" height="90" fill="white" />
          {/* Exclude rear & front wheel arch zones across both short-wheelbase hatchbacks and long sedans */}
          <circle cx="52" cy="65" r="20" fill="black" />
          <circle cx="62" cy="65" r="18" fill="black" />
          <circle cx="154" cy="65" r="18" fill="black" />
          <circle cx="164" cy="65" r="20" fill="black" />
        </mask>
        {/* Soft studio floor contact shadow */}
        <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#020617" stopOpacity="0.82" />
          <stop offset="70%" stopColor="#020617" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        {/* Woven Carbon-Fiber SVG Pattern for Detail Putka Carbon Hood */}
        <pattern id={`${uid}-carbon`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#0f172a" />
          <rect x="0" y="0" width="2" height="2" fill="#1e293b" />
          <rect x="2" y="2" width="2" height="2" fill="#334155" />
        </pattern>
        {/* Multi-Tone Hot-Rod Flame Gradient for Detail Putka Side Flames */}
        <linearGradient id={`${uid}-flame`} x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#f97316" />
          <stop offset="85%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="79" rx="96" ry="7.5" fill={`url(#${uid}-shadow)`} />
      {renderCar()}

      {/* Detail Putka Cosmetic Vinyl Wraps / Liveries (per-silhouette anchored & wheel-well masked!) */}
      {(() => {
        const bs = model.bodyStyle;
        const isShortHatch =
          modelId === 'fiat_127' ||
          modelId === 'mini_cooper_s' ||
          modelId === 'datsun_100a' ||
          modelId === 'toyota_starlet_kp61' ||
          modelId === 'vw_beetle_68';
        const hlX =
          modelId === 'mini_cooper_s'
            ? 178
            : modelId === 'vw_beetle_68'
              ? 183
              : isShortHatch
                ? 185
                : bs === 'supercar'
                  ? 199
                  : bs === 'hatchback'
                    ? 190
                    : bs === 'boxy_sedan' || bs === 'wagon' || bs === 'pickup' || bs === 'van'
                      ? 195
                      : 196;
        const hlY =
          bs === 'supercar'
            ? 53
            : bs === 'van'
              ? 52
              : isShortHatch
                ? 50
                : bs === 'boxy_sedan' || bs === 'wagon' || bs === 'pickup'
                  ? 48.5
                  : 50;
        const doorX1 = isShortHatch ? 74 : 76;
        const doorX2 = isShortHatch ? 132 : 142;
        const doorW = doorX2 - doorX1;
        const doorMidY = bs === 'supercar' ? 54 : 52;
        const hoodX1 = isShortHatch ? 134 : 142;
        const hoodX2 = hlX - 4;
        const hoodY = bs === 'supercar' ? 49 : bs === 'boxy_sedan' || bs === 'wagon' ? 44.5 : 46;

        return (
          <>
            {liveryWrap !== 'none' && (
              <g pointerEvents="none" mask={`url(#${uid}-wrap-mask)`}>
                {liveryWrap === 'racing_stripes' && (
                  <g>
                    {/* Crisp twin motorsport side stripes with tapered speed-tail */}
                    <polygon
                      points={`${doorX1 - 12},${doorMidY - 2} ${doorX2 + 12},${doorMidY - 2} ${doorX2 + 8},${doorMidY + 1.2} ${doorX1 - 15},${doorMidY + 1.2}`}
                      fill="#ffffff"
                      stroke="#020617"
                      strokeWidth="0.7"
                      opacity="0.95"
                    />
                    <polygon
                      points={`${doorX1 - 16},${doorMidY + 2.2} ${doorX2 + 10},${doorMidY + 2.2} ${doorX2 + 7},${doorMidY + 4.4} ${doorX1 - 18},${doorMidY + 4.4}`}
                      fill="#facc15"
                      stroke="#020617"
                      strokeWidth="0.6"
                      opacity="0.96"
                    />
                  </g>
                )}
                {liveryWrap === 'side_flames' && (
                  <g>
                    {/* Multi-layered hot-rod flames licking back from front wheel arch */}
                    <path
                      d={`M ${doorX2 + 8} ${doorMidY - 2} C ${doorX2 - 8} ${doorMidY - 7} ${doorX2 - 22} ${doorMidY - 3} ${doorX2 - 34} ${doorMidY + 0.5} C ${doorX2 - 24} ${doorMidY - 4} ${doorX2 - 36} ${doorMidY - 8} ${doorX1 + 8} ${doorMidY - 1.5} C ${doorX1 + 20} ${doorMidY + 0.5} ${doorX1 + 14} ${doorMidY + 4.5} ${doorX1 - 6} ${doorMidY + 6} C ${doorX1 + 16} ${doorMidY + 8.5} ${doorX2 - 18} ${doorMidY + 8.5} ${doorX2 - 4} ${doorMidY + 6} C ${doorX2 + 2} ${doorMidY + 6.5} ${doorX2 + 8} ${doorMidY + 3.5} ${doorX2 + 8} ${doorMidY - 2} Z`}
                      fill={`url(#${uid}-flame)`}
                      stroke="#7f1d1d"
                      strokeWidth="1"
                      opacity="0.96"
                    />
                    <path
                      d={`M ${doorX2 + 5} ${doorMidY} C ${doorX2 - 6} ${doorMidY - 3.5} ${doorX2 - 18} ${doorMidY - 0.5} ${doorX2 - 26} ${doorMidY + 1.5} C ${doorX2 - 14} ${doorMidY + 2} ${doorX2 - 20} ${doorMidY + 4.5} ${doorX1 + 22} ${doorMidY + 4.5} C ${doorX1 + 32} ${doorMidY + 5.5} ${doorX2 - 6} ${doorMidY + 5.5} ${doorX2 + 5} ${doorMidY} Z`}
                      fill="#fef08a"
                      opacity="0.88"
                    />
                  </g>
                )}
                {liveryWrap === 'rally_stripe' && (
                  <g stroke="#020617" strokeWidth="0.6">
                    {/* M-Sport / Martini-inspired sweeping diagonal tri-color livery */}
                    <polygon
                      points={`${doorX1 + 6},${doorMidY + 9} ${doorX1 + 22},${doorMidY - 7} ${doorX1 + 31},${doorMidY - 7} ${doorX1 + 15},${doorMidY + 9}`}
                      fill="#38bdf8"
                      opacity="0.94"
                    />
                    <polygon
                      points={`${doorX1 + 17},${doorMidY + 9} ${doorX1 + 33},${doorMidY - 7} ${doorX1 + 41},${doorMidY - 7} ${doorX1 + 25},${doorMidY + 9}`}
                      fill="#1d4ed8"
                      opacity="0.94"
                    />
                    <polygon
                      points={`${doorX1 + 27},${doorMidY + 9} ${doorX1 + 43},${doorMidY - 7} ${doorX1 + 51},${doorMidY - 7} ${doorX1 + 35},${doorMidY + 9}`}
                      fill="#ef4444"
                      opacity="0.94"
                    />
                  </g>
                )}
                {liveryWrap === 'two_tone_black' && (
                  <g>
                    {/* Authentic JDM Panda / Euro Two-Tone lower body cladding + silver beltline pinstripe */}
                    <rect
                      x={doorX1 - 24}
                      y={doorMidY + 3.2}
                      width={doorW + 48}
                      height="8"
                      rx="1"
                      fill="#090d16"
                      opacity="0.94"
                    />
                    <line
                      x1={doorX1 - 24}
                      y1={doorMidY + 2.8}
                      x2={doorX2 + 24}
                      y2={doorMidY + 2.8}
                      stroke="#e2e8f0"
                      strokeWidth="1.2"
                      opacity="0.9"
                    />
                  </g>
                )}
                {liveryWrap === 'carbon_hood' && (
                  <g>
                    {/* True Woven Carbon-Fiber Hood + Clearcoat Gloss + Hood Pin */}
                    <path
                      d={`M ${hoodX1} ${hoodY - 1.5} L ${hoodX2} ${hoodY + 0.8} L ${hoodX2} ${hoodY + 4.8} L ${hoodX1} ${hoodY + 2.8} Z`}
                      fill={`url(#${uid}-carbon)`}
                      stroke="#020617"
                      strokeWidth="1"
                    />
                    <line
                      x1={hoodX1 + 3}
                      y1={hoodY}
                      x2={hoodX2 - 4}
                      y2={hoodY + 1.8}
                      stroke="#ffffff"
                      strokeWidth="0.9"
                      opacity="0.35"
                    />
                    <circle cx={hoodX2 - 6} cy={hoodY + 2.2} r="1.1" fill="#e2e8f0" stroke="#020617" strokeWidth="0.5" />
                  </g>
                )}
              </g>
            )}

            {/* Detail Putka Custom Headlight Glow & Beam — anchored dead-center on the car's front lamp! */}
            {headlightType !== 'halogen' && bs !== 'topfuel' && (
              <g pointerEvents="none">
                <polygon
                  points={`${hlX},${hlY - 3.5} 220,${hlY - 12} 220,${hlY + 12} ${hlX},${hlY + 3.5}`}
                  fill={`url(#${uid}-beam)`}
                />
                <circle
                  cx={hlX}
                  cy={hlY}
                  r="3.8"
                  fill={
                    headlightType === 'kusivalot'
                      ? '#facc15'
                      : headlightType === 'xenon'
                        ? '#bae6fd'
                        : '#ffffff'
                  }
                  opacity="0.95"
                />
              </g>
            )}
          </>
        );
      })()}
      {/* Visible comic-style rust patches on rough-condition used cars (Mukkulan Jobbari) */}
      {rustLevel > 0.12 && (
        <g opacity={Math.min(0.95, 0.45 + rustLevel * 0.55)} pointerEvents="none">
          {/* Lower rocker panel corrosion & bubbling */}
          <path
            d="M 76 62 C 82 58 92 60 98 63 C 106 59 118 61 124 64 L 75 64 Z"
            fill="#9a3412"
            stroke="#431407"
            strokeWidth="0.9"
          />
          <ellipse cx="89" cy="61.5" rx="5.5" ry="2.2" fill="#c2410c" />
          {/* Rear wheel-arch rust lip */}
          <path
            d="M 41 55 C 44 50 51 49 56 50 C 51 52 46 54 44 59 Z"
            fill="#7c2d12"
            stroke="#431407"
            strokeWidth="0.8"
          />
          {/* Door bottom blister */}
          <ellipse cx="115" cy="59" rx="6" ry="2.5" fill="#7c2d12" />
          <ellipse cx="114" cy="59" rx="3.2" ry="1.3" fill="#ea580c" opacity="0.8" />
          {/* Heavy rust (condition < 62%): front fender arch, rear quarter & hood edge */}
          {rustLevel > 0.4 && (
            <>
              <path
                d="M 149 56 C 154 50 163 49 170 51 C 164 53 156 54 152 59 Z"
                fill="#9a3412"
                stroke="#431407"
                strokeWidth="0.8"
              />
              <ellipse cx="34" cy="58" rx="5.5" ry="2.6" fill="#7c2d12" />
              <ellipse cx="33" cy="57.5" rx="2.8" ry="1.3" fill="#c2410c" />
              <ellipse cx="136" cy="62" rx="7" ry="2.2" fill="#7c2d12" />
            </>
          )}
          {rustLevel > 0.65 && (
            <>
              <ellipse cx="182" cy="55" rx="4.5" ry="2" fill="#9a3412" />
              <path d="M 78 52 L 86 51 L 84 55 L 77 54 Z" fill="#9a3412" opacity="0.85" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
