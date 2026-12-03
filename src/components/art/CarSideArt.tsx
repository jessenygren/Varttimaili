import { getCarModel } from '../../data/cars';

interface CarSideArtProps {
  modelId: string;
  color: string;
  className?: string;
}

type WheelStyle = 'steel' | 'bbs' | 'alloy' | 'muscle' | 'ev_aero' | 'slick' | 'skinny';

function Wheel({
  cx,
  cy,
  r,
  style = 'steel',
  rimColor,
}: {
  cx: number;
  cy: number;
  r: number;
  style?: WheelStyle;
  rimColor?: string;
}) {
  const fillRim =
    rimColor ??
    (style === 'steel'
      ? '#cbd5e1'
      : style === 'ev_aero'
        ? '#334155'
        : style === 'bbs'
          ? '#e2e8f0'
          : '#d1d5db');

  return (
    <g>
      {/* Tire */}
      <circle cx={cx} cy={cy} r={r} fill="#111827" stroke="#020617" strokeWidth="2.4" />
      {/* White-letter muscle tire sidewall */}
      {style === 'muscle' && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.77}
          fill="none"
          stroke="#f8fafc"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          opacity="0.8"
        />
      )}
      {/* Yellow-letter Hoosier drag slick */}
      {style === 'slick' && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.73}
          fill="none"
          stroke="#facc15"
          strokeWidth="1.8"
          strokeDasharray="5 4"
        />
      )}
      {/* Rim */}
      <circle
        cx={cx}
        cy={cy}
        r={r * (style === 'slick' ? 0.44 : style === 'alloy' || style === 'bbs' || style === 'ev_aero' ? 0.66 : 0.54)}
        fill={fillRim}
        stroke="#020617"
        strokeWidth="1.8"
      />
      {/* Spokes detail */}
      {(style === 'alloy' || style === 'bbs') && (
        <g stroke="#1e293b" strokeWidth="1.3">
          <line x1={cx - r * 0.5} y1={cy} x2={cx + r * 0.5} y2={cy} />
          <line x1={cx} y1={cy - r * 0.5} x2={cx} y2={cy + r * 0.5} />
          {style === 'bbs' && (
            <>
              <line x1={cx - r * 0.36} y1={cy - r * 0.36} x2={cx + r * 0.36} y2={cy + r * 0.36} />
              <line x1={cx - r * 0.36} y1={cy + r * 0.36} x2={cx + r * 0.36} y2={cy - r * 0.36} />
            </>
          )}
        </g>
      )}
      {style === 'ev_aero' && (
        <g stroke="#94a3b8" strokeWidth="1.6">
          <line x1={cx - r * 0.5} y1={cy - 2} x2={cx + r * 0.5} y2={cy + 2} />
          <line x1={cx - 2} y1={cy - r * 0.5} x2={cx + 2} y2={cy + r * 0.5} />
        </g>
      )}
      {/* Center cap / lug hub */}
      <circle
        cx={cx}
        cy={cy}
        r={r * (style === 'steel' ? 0.28 : 0.18)}
        fill={style === 'steel' ? '#f8fafc' : '#0f172a'}
        stroke="#020617"
        strokeWidth="1"
      />
    </g>
  );
}

/** Shared comic gloss highlight & door handle helper */
function ComicShine({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.32" />;
}

export function CarSideArt({ modelId, color, className = 'h-20 w-44' }: CarSideArtProps) {
  const model = getCarModel(modelId);

  const renderCar = () => {
    // 1. VW KUPLA ('68) — Iconic arched Beetle roofline & round fenders
    if (modelId === 'vw_beetle_68') {
      return (
        <g>
          <path
            d="M 34 62 C 36 42 54 22 104 20 C 142 19 162 34 172 44 C 186 45 192 52 192 62 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
          />
          {/* Rounded protruding Beetle fenders + running board */}
          <path d="M 32 64 C 32 48 64 46 72 64 Z" fill={color} stroke="#020617" strokeWidth="2.5" />
          <path d="M 144 64 C 150 46 188 46 190 64 Z" fill={color} stroke="#020617" strokeWidth="2.5" />
          <rect x="70" y="61" width="76" height="4" fill="#1e293b" stroke="#020617" strokeWidth="1.5" />
          {/* Curved windows */}
          <path d="M 64 40 C 72 28 96 25 110 26 L 110 40 Z" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
          <path d="M 114 26 C 132 27 148 33 156 41 L 114 41 Z" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
          <circle cx="186" cy="50" r="4" fill="#fef08a" stroke="#020617" strokeWidth="1.6" />
          <rect x="27" y="57" width="9" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <rect x="188" y="57" width="9" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={54} cy={65} r={13.5} style="steel" />
          <Wheel cx={166} cy={65} r={13.5} style="steel" />
        </g>
      );
    }

    // 2. AUSTIN MINI COOPER S ('67) — Stubby upright Mini with white roof & tiny 10" wheels
    if (modelId === 'mini_cooper_s') {
      return (
        <g>
          <path
            d="M 46 65 L 48 44 L 58 26 L 126 26 L 140 44 L 172 47 L 174 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Iconic white Mini roof */}
          <path d="M 55 28 L 128 28 L 125 23 L 58 23 Z" fill="#f8fafc" stroke="#020617" strokeWidth="2" />
          <polygon points="61,30 94,30 94,43 53,43" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
          <polygon points="98,30 123,30 134,43 98,43" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
          <circle cx="170" cy="50" r="4" fill="#fef08a" stroke="#020617" strokeWidth="1.6" />
          <rect x="42" y="57" width="8" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <rect x="170" y="57" width="8" height="4" rx="1.5" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={66} cy={67} r={11.5} style="alloy" />
          <Wheel cx={154} cy={67} r={11.5} style="alloy" />
        </g>
      );
    }

    // 3. LADA 1200L / 2107 / MOSKVITCH / ZAZ — Classic boxy Soviet 3-box sedan with chrome overriders
    if (
      modelId === 'lada_1200l' ||
      modelId === 'lada_2107_1700i' ||
      modelId === 'moskvitch_elite' ||
      modelId === 'zaz_968'
    ) {
      return (
        <g>
          <path
            d="M 22 65 L 24 44 L 56 42 L 72 22 L 136 22 L 154 42 L 196 44 L 197 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 75 25 L 133 25 M 158 45 L 191 46" />
          {/* Classic chrome side trim & C-pillar vent */}
          <line x1="26" y1="51" x2="194" y2="51" stroke="#e2e8f0" strokeWidth="2.2" />
          <line x1="65" y1="33" x2="69" y2="33" stroke="#020617" strokeWidth="1.5" />
          <line x1="64" y1="36" x2="68" y2="36" stroke="#020617" strokeWidth="1.5" />
          {/* Windows + front quarter vent triangle */}
          <polygon points="75,26 105,26 105,41 60,41" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <polygon points="109,26 133,26 147,41 109,41" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <line x1="133" y1="26" x2="133" y2="41" stroke="#020617" strokeWidth="1.5" />
          {/* Chrome handles & door shutline */}
          <line x1="107" y1="41" x2="107" y2="62" stroke="#020617" strokeWidth="1.2" opacity="0.5" />
          <rect x="94" y="46" width="6" height="2" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="0.8" />
          <rect x="120" y="46" width="6" height="2" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="0.8" />
          {/* Chrome bumpers with overrider bumps */}
          <rect x="15" y="55" width="12" height="6" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="2" />
          <rect x="192" y="55" width="12" height="6" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="2" />
          <circle cx="194" cy="49" r="3.8" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="23" y="46" width="5" height="8" rx="1" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={58} cy={65} r={14} style="steel" />
          <Wheel cx={162} cy={65} r={14} style="steel" />
        </g>
      );
    }

    // 4. MERCEDES-BENZ 190E / 190E EVO II / W124 / 500E / C36 / E55 — Hood star + Sacco cladding!
    if (modelId.startsWith('mercedes_') || modelId === 'de_190e_evo2') {
      const isEvo2 = modelId === 'de_190e_evo2';
      return (
        <g>
          {/* Massive DTM Evo II wing */}
          {isEvo2 && (
            <g>
              <path d="M 22 43 L 22 25 L 40 25 L 38 43" fill="none" stroke={color} strokeWidth="4.5" />
              <rect x="18" y="23" width="26" height="5" rx="1.5" fill={color} stroke="#020617" strokeWidth="2" />
            </g>
          )}
          {/* Iconic Mercedes three-pointed star ornament on hood! */}
          <line x1="196" y1="44" x2="198" y2="38" stroke="#e2e8f0" strokeWidth="1.6" />
          <circle cx="198" cy="37" r="2.2" fill="none" stroke="#e2e8f0" strokeWidth="1.3" />

          <path
            d="M 18 65 L 20 43 L 58 41 L 74 23 L 138 23 L 156 41 L 200 44 L 200 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 77 26 L 135 26 M 160 44 L 194 46" />
          {/* Signature Mercedes Sacco lower body cladding */}
          <rect x="20" y="53" width="178" height="10" fill="#0f172a" fillOpacity="0.28" />
          <line x1="20" y1="53" x2="198" y2="53" stroke="#020617" strokeWidth="2" />
          {/* Windows */}
          <polygon points="77,27 108,27 108,40 63,40" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <polygon points="112,27 135,27 149,40 112,40" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          {/* Wide rectangular Mercedes headlight + ribbed taillight */}
          <rect x="192" y="45" width="8" height="7" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="19" y="45" width="7" height="8" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={14.5} style={isEvo2 ? 'bbs' : 'alloy'} />
          <Wheel cx={164} cy={65} r={14.5} style={isEvo2 ? 'bbs' : 'alloy'} />
        </g>
      );
    }

    // 5. BMW E30 / E36 / E46 / E34 / E39 — Shark nose, Hofmeister kink, BBS rims
    if (modelId.startsWith('bmw_') || modelId === 'de_m3_csl') {
      const isCoupe = model.bodyStyle === 'coupe';
      return (
        <g>
          {/* Trunk lip spoiler */}
          <path d="M 22 42 L 32 37 L 37 42 Z" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
          <path
            d="M 20 65 L 23 43 L 58 41 L 76 24 L 136 24 L 156 41 L 200 45 L 196 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 79 27 L 133 27 M 160 44 L 194 47" />
          {/* Signature Hofmeister Kink window profile */}
          <path
            d="M 65 40 L 78 27 L 108 27 L 108 40 Z"
            fill="#7dd3fc"
            stroke="#020617"
            strokeWidth="2"
          />
          <path
            d="M 112 27 L 134 27 L 149 40 L 112 40 Z"
            fill="#7dd3fc"
            stroke="#020617"
            strokeWidth="2"
          />
          {/* Black beltline trim + front splitter */}
          <line x1="23" y1="51" x2="197" y2="52" stroke="#0f172a" strokeWidth="2.6" />
          {isCoupe && <rect x="184" y="59" width="14" height="5" fill="#0f172a" />}
          {/* BMW quad headlight look */}
          <rect x="191" y="46" width="8" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="23" y="45" width="7" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={57} cy={65} r={14.5} style="bbs" />
          <Wheel cx={163} cy={65} r={14.5} style="bbs" />
        </g>
      );
    }

    // 6. HONDA CIVIC SEDAN '92 / EG6 / CRX / INTEGRA — Low-hood 90s Honda wedge + airy greenhouse
    if (modelId.startsWith('honda_') && modelId !== 'honda_nsx_na1' && modelId !== 'jdm_nsx_r_na2') {
      const isSedan = modelId === 'honda_civic_eg_sedan';
      return (
        <g>
          <path
            d={
              isSedan
                ? 'M 20 65 L 22 44 L 54 41 L 78 24 L 136 24 L 160 43 L 200 49 L 198 65 Z'
                : 'M 28 65 L 32 42 L 56 24 L 128 24 L 156 43 L 198 49 L 196 65 Z'
            }
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 80 27 L 132 27 M 164 46 L 194 50" />
          {isSedan ? (
            <>
              <polygon points="80,28 108,28 108,41 62,41" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
              <polygon points="112,28 134,28 152,42 112,42" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
            </>
          ) : (
            <>
              <polygon points="60,28 96,28 96,42 42,42" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
              <polygon points="100,28 126,28 148,42 100,42" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
            </>
          )}
          <line x1="25" y1="53" x2="195" y2="54" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="190" y="50" width="8" height="4.5" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="22" y="46" width="7" height="6" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={14} style="alloy" />
          <Wheel cx={164} cy={65} r={14} style="alloy" />
        </g>
      );
    }

    // 7. PLYMOUTH SUPERBIRD ('70) — Unmistakable droop nosecone + towering NASCAR wing!
    if (modelId === 'usa_superbird_70') {
      return (
        <g>
          {/* Towering iconic Superbird rear wing */}
          <path d="M 22 44 L 14 10 L 32 10 L 36 44" fill="none" stroke={color} strokeWidth="4.5" />
          <path d="M 22 44 L 14 10 L 32 10 L 36 44" fill="none" stroke="#020617" strokeWidth="1.8" />
          <rect x="10" y="8" width="26" height="5" rx="1.5" fill={color} stroke="#020617" strokeWidth="2" />
          {/* Long pointed aero nosecone body */}
          <path
            d="M 16 64 L 20 44 L 58 41 L 82 26 L 136 26 L 154 41 L 214 54 L 206 64 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="84,30 133,30 147,41 68,41" fill="#0f172a" stroke="#020617" strokeWidth="2" />
          <Wheel cx={54} cy={64} r={16} style="muscle" />
          <Wheel cx={166} cy={65} r={14.5} style="muscle" />
        </g>
      );
    }

    // 8. DODGE CHARGER R/T ('69), MUSTANG, CAMARO, CHALLENGER, FIREBIRD — Classic Muscle!
    if (model.bodyStyle === 'muscle') {
      const isFirebird = modelId === 'pontiac_firebird_77';
      const isDemon = modelId === 'usa_challenger_demon' || modelId === 'dodge_challenger_hellcat';
      return (
        <g>
          {/* Hood power bulge / shaker scoop */}
          <path
            d={isDemon ? 'M 154 41 L 182 35 L 188 42 Z' : 'M 156 41 L 178 37 L 184 42 Z'}
            fill="#1e293b"
            stroke="#020617"
            strokeWidth="2"
          />
          {/* Wide Coke-bottle muscle car body */}
          <path
            d="M 14 64 L 18 44 L 54 41 L 80 25 L 136 25 L 154 41 L 204 44 L 206 64 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 83 28 L 133 28 M 158 44 L 198 46" />
          {isFirebird ? (
            <line x1="28" y1="53" x2="196" y2="53" stroke="#facc15" strokeWidth="2.5" />
          ) : (
            <>
              {/* R/T / SS bumblebee rear stripe */}
              <rect x="34" y="43" width="8" height="20" fill="#0f172a" />
              <rect x="44" y="43" width="3" height="20" fill="#0f172a" />
            </>
          )}
          <polygon points="82,29 133,29 147,41 68,41" fill="#0f172a" stroke="#020617" strokeWidth="2" />
          <rect x="198" y="45" width="7" height="9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="15" y="46" width="5" height="7" fill="#ef4444" />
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

    // 9. ELECTRIC CARS (Tesla Model S / 3, BYD Seal / Han, Polestar 1 / 2, Xiaomi SU7, Taycan, Zeekr)
    if (model.engineType === 'electric') {
      const isHatchOrWagon = model.bodyStyle === 'hatchback' || model.bodyStyle === 'wagon';
      return (
        <g>
          <path
            d={
              isHatchOrWagon
                ? 'M 22 65 L 26 42 L 50 25 L 134 25 L 164 43 L 202 50 L 200 65 Z'
                : 'M 18 65 C 18 50 26 42 54 39 L 84 26 C 108 23 136 25 156 38 L 198 48 C 204 51 204 59 202 65 Z'
            }
            fill={color}
            stroke="#020617"
            strokeWidth="3"
          />
          <ComicShine d="M 88 28 L 136 29 M 162 44 L 196 51" />
          {/* Sleek panoramic glass roof & flush side window */}
          <path
            d={
              isHatchOrWagon
                ? 'M 54 29 L 131 29 L 154 42 L 42 42 Z'
                : 'M 64 40 L 86 29 C 108 27 132 28 148 38 L 156 41 Z'
            }
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="1.6"
          />
          {/* Modern razor-sharp LED headlight & taillight bar */}
          <path d="M 186 49 L 201 51 L 198 54 L 186 52 Z" fill="#e0f2fe" stroke="#020617" strokeWidth="1" />
          <rect x="20" y="47" width="12" height="3.5" rx="1" fill="#ef4444" />
          {/* Flush chrome EV door handles */}
          <line x1="92" y1="47" x2="99" y2="47" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="122" y1="47" x2="129" y2="47" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
          <Wheel cx={56} cy={65} r={15} style="ev_aero" />
          <Wheel cx={166} cy={65} r={15} style="ev_aero" />
        </g>
      );
    }

    // 10. TOYOTA SUPRA MK4 ('95) — Curvy long-hood JDM & iconic curved hoop wing
    if (modelId === 'toyota_supra_mk4') {
      return (
        <g>
          <path d="M 22 46 C 18 27 34 25 42 43" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <path d="M 22 46 C 18 27 34 25 42 43" fill="none" stroke="#020617" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M 20 65 C 18 52 24 44 48 42 L 76 28 C 96 24 128 24 146 32 L 166 43 C 186 45 204 49 205 63 L 200 66 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
          />
          <ComicShine d="M 88 28 L 134 29 M 168 46 L 196 50" />
          <path d="M 68 41 L 86 30 C 106 27 128 28 144 35 L 156 42 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="192" y="56" width="10" height="6" rx="1" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <ellipse cx="192" cy="49" rx="6" ry="3" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={15} style="alloy" />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" />
        </g>
      );
    }

    // 11. PORSCHE 911 / 964 / 997 / 959 — Sloping 911 roofline + whale tail + frog-eye headlight
    if (modelId.startsWith('porsche_') || modelId === 'de_porsche_959') {
      return (
        <g>
          <path d="M 24 44 L 38 34 L 55 42 Z" fill="#0f172a" stroke="#020617" strokeWidth="2" />
          <path
            d="M 22 64 C 20 50 28 42 52 38 L 84 26 C 106 23 132 25 152 40 L 188 45 C 200 47 204 54 202 64 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
          />
          <ComicShine d="M 88 27 L 130 29" />
          <path d="M 74 39 L 92 29 C 110 27 128 28 144 39 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="192" cy="48" r="4.5" fill="#fef08a" stroke="#020617" strokeWidth="1.8" />
          <Wheel cx={56} cy={65} r={15.5} style="bbs" />
          <Wheel cx={166} cy={65} r={14.5} style="bbs" />
        </g>
      );
    }

    // 12. SUBARU IMPREZA STI / 22B & MITSUBISHI EVO — Tall rally wing + hood scoop + gold rims
    if (model.bodyStyle === 'rally_sedan') {
      const isSubaru = modelId.includes('subaru') || modelId.includes('22b');
      return (
        <g>
          <path d="M 24 44 L 22 25 L 38 25 L 36 44" fill="none" stroke={color} strokeWidth="4" />
          <rect x="18" y="23" width="24" height="5" rx="1.5" fill={color} stroke="#020617" strokeWidth="2" />
          <path d="M 162 42 L 176 36 L 182 43 Z" fill={color} stroke="#020617" strokeWidth="2" />
          <path
            d="M 22 65 L 24 43 L 54 41 L 76 24 L 136 24 L 156 42 L 200 47 L 198 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 79 27 L 132 27" />
          <polygon points="78,28 106,28 106,41 62,41" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <polygon points="110,28 134,28 148,41 110,41" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="190" y="55" width="9" height="6" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <rect x="192" y="48" width="7" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={14.5} style="alloy" rimColor={isSubaru ? '#facc15' : '#e2e8f0'} />
          <Wheel cx={164} cy={65} r={14.5} style="alloy" rimColor={isSubaru ? '#facc15' : '#e2e8f0'} />
        </g>
      );
    }

    // 13. VOLVO 240 / 740 / 940 / 850 — Iconic Swedish Brick
    if (modelId.startsWith('volvo_')) {
      const isWagon = model.bodyStyle === 'wagon';
      return (
        <g>
          <path
            d={
              isWagon
                ? 'M 18 64 L 19 38 L 30 21 L 136 21 L 152 40 L 200 41 L 202 64 Z'
                : 'M 16 64 L 16 41 L 58 40 L 70 21 L 136 21 L 152 40 L 200 41 L 202 64 Z'
            }
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 72 24 L 133 24 M 156 44 L 196 44" />
          <line x1="20" y1="53" x2="198" y2="53" stroke="#0f172a" strokeWidth="3" />
          <rect x="9" y="53" width="16" height="9" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="2.2" />
          <rect x="194" y="53" width="16" height="9" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="2.2" />
          {isWagon ? (
            <>
              <polygon points="34,25 70,25 70,39 26,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
              <polygon points="74,25 104,25 104,39 74,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
              <polygon points="108,25 133,25 145,39 108,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
            </>
          ) : (
            <>
              <polygon points="74,25 104,25 104,39 62,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
              <polygon points="108,25 133,25 145,39 108,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
            </>
          )}
          <rect x="195" y="43" width="7" height="8" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="16" y="43" width="6" height="9" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={54} cy={65} r={14.5} style="alloy" />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" />
        </g>
      );
    }

    // 14. SAAB 900 / 99 / 9000 / 9-3 — Steep wraparound windshield & sloped tail
    if (modelId.startsWith('saab_')) {
      return (
        <g>
          <path d="M 22 46 L 34 41 L 42 46 Z" fill="#0f172a" />
          <path
            d="M 20 64 L 22 47 L 54 38 L 84 24 L 136 24 L 154 41 L 202 45 L 202 64 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 86 27 L 133 27 M 158 44 L 196 47" />
          <polygon points="62,40 86,28 134,28 148,41" fill="#7dd3fc" stroke="#020617" strokeWidth="2" />
          <rect x="16" y="54" width="14" height="7" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="2" />
          <rect x="193" y="54" width="14" height="7" rx="2" fill="#1e293b" stroke="#020617" strokeWidth="2" />
          <rect x="195" y="46" width="7" height="6" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={14} style="alloy" />
          <Wheel cx={162} cy={65} r={14} style="alloy" />
        </g>
      );
    }

    // 15. PRO MOD DRAGSTER & NITRO FUNNY CAR
    if (model.bodyStyle === 'promod') {
      return (
        <g>
          <line x1="20" y1="68" x2="6" y2="73" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="6" cy="74" r="3" fill="#facc15" stroke="#020617" strokeWidth="1.5" />
          <rect x="10" y="45" width="11" height="10" rx="2" fill="#ef4444" stroke="#020617" strokeWidth="2" />
          <rect x="150" y="25" width="20" height="18" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="2.2" />
          <path d="M 148 25 L 176 20 L 176 28 L 148 28 Z" fill="#cbd5e1" stroke="#020617" strokeWidth="2" />
          <rect x="174" y="21" width="4" height="6" fill="#ef4444" />
          <path
            d="M 20 66 L 20 42 L 66 39 L 88 26 L 136 27 L 154 41 L 206 49 L 208 66 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
          />
          <polygon points="88,30 132,31 146,41 78,41" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <Wheel cx={52} cy={63} r={19} style="slick" />
          <Wheel cx={176} cy={67} r={11.5} style="skinny" />
        </g>
      );
    }

    // 16. TOP FUEL DRAGSTER
    if (model.bodyStyle === 'topfuel') {
      return (
        <g>
          <line x1="20" y1="52" x2="14" y2="16" stroke="#cbd5e1" strokeWidth="3" />
          <rect x="6" y="12" width="24" height="9" rx="2" fill={color} stroke="#020617" strokeWidth="2.2" />
          <polygon
            points="22,64 26,46 78,42 206,56 206,64"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M 38 46 L 46 31 L 60 31 L 66 44" fill="none" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="52" cy="39" r="5" fill="#fef08a" stroke="#020617" strokeWidth="1.8" />
          <rect x="70" y="34" width="18" height="14" rx="2" fill="#cbd5e1" stroke="#020617" strokeWidth="2" />
          <line x1="78" y1="45" x2="66" y2="33" stroke="#f97316" strokeWidth="3" />
          <line x1="84" y1="45" x2="72" y2="33" stroke="#facc15" strokeWidth="3" />
          <rect x="196" y="51" width="16" height="4" rx="1" fill="#0f172a" />
          <Wheel cx={36} cy={61} r={20} style="slick" />
          <Wheel cx={194} cy={69} r={9.5} style="skinny" />
        </g>
      );
    }

    // 17. VANS (Toyota Hiace cab-over vs Chevy Van G20 / VW T3)
    if (model.bodyStyle === 'van') {
      const isChevyVan = modelId === 'chevy_van_g20';
      return (
        <g>
          <path
            d={
              isChevyVan
                ? 'M 20 65 L 20 22 L 152 22 L 170 40 L 198 44 L 198 65 Z'
                : 'M 22 65 L 22 20 L 166 20 L 194 38 L 196 65 Z'
            }
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 28 24 L 154 24" />
          <rect x="34" y="26" width="46" height="15" rx="2" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <rect x="86" y="26" width="44" height="15" rx="2" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <polygon points="136,26 160,26 180,40 136,40" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
          <rect x="190" y="46" width="7" height="7" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="20" y="46" width="5" height="10" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={14.5} style={isChevyVan ? 'muscle' : 'steel'} />
          <Wheel cx={164} cy={65} r={14.5} style={isChevyVan ? 'muscle' : 'steel'} />
        </g>
      );
    }

    // 18. PICKUPS (El Camino, C10, F-100, Syclone, SVT Lightning)
    if (model.bodyStyle === 'pickup') {
      return (
        <g>
          <line x1="22" y1="39" x2="88" y2="39" stroke="#e2e8f0" strokeWidth="2.5" />
          <path
            d="M 16 64 L 18 43 L 92 43 L 100 24 L 140 24 L 156 42 L 204 45 L 204 64 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 103 27 L 136 27 M 160 45 L 198 47" />
          <polygon points="103,28 136,28 149,41 99,41" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <rect x="11" y="55" width="10" height="6" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="2" />
          <rect x="199" y="55" width="11" height="6" rx="2" fill="#e2e8f0" stroke="#020617" strokeWidth="2" />
          <circle cx="200" cy="50" r="3.8" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={54} cy={65} r={16} style="muscle" />
          <Wheel cx={168} cy={65} r={14.5} style="muscle" />
        </g>
      );
    }

    // 19. SUPERCAR WEDGE (Ferrari F40, Countach, NSX, Viper, GT-R R35, Ford GT, Koenigsegg)
    if (model.bodyStyle === 'supercar') {
      const hasBigWing =
        modelId === 'ferrari_f40' ||
        modelId === 'lamborghini_countach' ||
        modelId === 'jdm_nsx_r_na2' ||
        modelId === 'dodge_viper_acr';
      return (
        <g>
          {hasBigWing && (
            <>
              <path d="M 20 46 L 16 32 L 34 32 L 32 46" fill="none" stroke={color} strokeWidth="4" />
              <rect x="12" y="30" width="26" height="4.5" rx="1.5" fill={color} stroke="#020617" strokeWidth="2" />
            </>
          )}
          <path
            d="M 16 65 L 22 46 L 64 38 L 96 27 L 144 29 L 174 44 L 208 53 L 204 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 98 30 L 140 31 M 176 47 L 202 54" />
          {/* Side air intake scoop */}
          <polygon points="82,48 112,46 112,56 88,56" fill="#0f172a" stroke="#020617" strokeWidth="1.5" />
          <polygon points="74,40 98,31 138,32 160,43" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <ellipse cx="196" cy="52" rx="6" ry="2.5" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={54} cy={65} r={15.5} style="alloy" />
          <Wheel cx={168} cy={65} r={14.5} style="alloy" />
        </g>
      );
    }

    // 20. JDM COUPE (Skyline R32/R33/R34/400R, 200SX S13/S14/S15, RX-7 FC/FD, 300ZX, 350Z)
    if (model.bodyStyle === 'jdm_coupe') {
      return (
        <g>
          <path d="M 22 44 L 18 31 L 35 31 L 33 44" fill="none" stroke="#0f172a" strokeWidth="3.2" />
          <rect x="14" y="29" width="25" height="4.5" rx="1.5" fill={color} stroke="#020617" strokeWidth="1.8" />
          <path
            d="M 20 65 L 24 45 L 62 41 L 90 26 L 138 26 L 162 43 L 204 50 L 202 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 92 29 L 135 29 M 166 46 L 198 51" />
          <polygon points="74,40 92,30 135,30 154,42" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
          <rect x="193" y="56" width="9" height="6" fill="#e2e8f0" stroke="#020617" strokeWidth="1.5" />
          <rect x="22" y="47" width="8" height="5" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={14.5} style="alloy" />
          <Wheel cx={166} cy={65} r={14.5} style="alloy" />
        </g>
      );
    }

    // 21. WAGON (Audi RS2, Subaru Forester/Legacy, Jeep SRT8)
    if (model.bodyStyle === 'wagon') {
      return (
        <g>
          <path
            d="M 20 65 L 22 39 L 36 22 L 136 22 L 154 41 L 198 44 L 198 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 40 25 L 133 25 M 158 44 L 192 46" />
          <polygon points="40,26 76,26 76,39 30,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <polygon points="80,26 108,26 108,39 80,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <polygon points="112,26 134,26 147,39 112,39" fill="#93c5fd" stroke="#020617" strokeWidth="2" />
          <rect x="191" y="46" width="7" height="6" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="20" y="44" width="5" height="9" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel cx={56} cy={65} r={14.5} style={model.tier >= 3 ? 'alloy' : 'steel'} />
          <Wheel cx={162} cy={65} r={14.5} style={model.tier >= 3 ? 'alloy' : 'steel'} />
        </g>
      );
    }

    // 22. HATCHBACK (Golf Mk1/Mk2, Datsun 100A, 205 GTI, Lancia Delta, Clio, Samara)
    if (model.bodyStyle === 'hatchback') {
      const isGti = modelId.includes('golf') || modelId.includes('205');
      const isWilliams = modelId === 'renault_clio_williams';
      return (
        <g>
          <path
            d="M 30 65 L 34 40 L 50 23 L 128 23 L 150 42 L 192 46 L 192 65 Z"
            fill={color}
            stroke="#020617"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ComicShine d="M 54 26 L 125 26 M 154 45 L 186 48" />
          {isGti && (
            <>
              <line x1="33" y1="52" x2="190" y2="52" stroke="#0f172a" strokeWidth="4" />
              <line x1="33" y1="52" x2="190" y2="52" stroke="#ef4444" strokeWidth="1.5" />
            </>
          )}
          <polygon points="54,27 95,27 95,41 43,41" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
          <polygon points="99,27 125,27 143,41 99,41" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
          <rect x="24" y="54" width="12" height="7" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="2" />
          <rect x="184" y="54" width="12" height="7" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="2" />
          <rect x="186" y="48" width="6" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
          <rect x="31" y="45" width="5" height="8" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
          <Wheel
            cx={60}
            cy={65}
            r={14}
            style={model.tier >= 2 || isGti ? 'alloy' : 'steel'}
            rimColor={isWilliams ? '#facc15' : undefined}
          />
          <Wheel
            cx={160}
            cy={65}
            r={14}
            style={model.tier >= 2 || isGti ? 'alloy' : 'steel'}
            rimColor={isWilliams ? '#facc15' : undefined}
          />
        </g>
      );
    }

    // 23. CLASSIC SEDAN / COUPE (Corolla DX, Ascona, Escort Mk1/Mk2, Audi Quattro, AE86, etc.)
    const hasSpoiler = modelId.includes('cosworth') || modelId.includes('quattro') || model.tier >= 3;
    return (
      <g>
        {hasSpoiler && (
          <path d="M 22 42 L 24 33 L 36 33 L 38 42 Z" fill={color} stroke="#020617" strokeWidth="2" />
        )}
        <path
          d="M 22 65 L 24 43 L 58 41 L 74 23 L 136 23 L 154 41 L 196 45 L 196 65 Z"
          fill={color}
          stroke="#020617"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <ComicShine d="M 77 26 L 133 26 M 158 44 L 190 47" />
        <rect x="28" y="52" width="160" height="3" fill="#0f172a" opacity="0.7" />
        <polygon points="77,27 106,27 106,40 64,40" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
        <polygon points="110,27 133,27 147,40 110,40" fill="#bae6fd" stroke="#020617" strokeWidth="2" />
        <rect x="16" y="54" width="11" height="6" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="2" />
        <rect x="191" y="54" width="11" height="6" rx="1.5" fill="#1e293b" stroke="#020617" strokeWidth="2" />
        <rect x="190" y="47" width="6" height="5" fill="#fef08a" stroke="#020617" strokeWidth="1.5" />
        <rect x="23" y="45" width="5" height="7" fill="#ef4444" stroke="#020617" strokeWidth="1.5" />
        <Wheel cx={58} cy={65} r={14} style={model.tier >= 2 ? 'alloy' : 'steel'} />
        <Wheel cx={162} cy={65} r={14} style={model.tier >= 2 ? 'alloy' : 'steel'} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 220 90" className={className} aria-hidden="true">
      <ellipse cx="110" cy="79" rx="92" ry="6" fill="#020617" opacity="0.55" />
      {renderCar()}
    </svg>
  );
}
