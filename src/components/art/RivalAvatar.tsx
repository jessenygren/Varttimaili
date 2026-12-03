import { AvatarArchetype } from '../../types';

interface RivalAvatarProps {
  archetype: AvatarArchetype;
  bg?: string;
  seed?: string;
  size?: number;
  className?: string;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const HAIR_PALETTE = ['#451a03', '#78350f', '#b45309', '#facc15', '#1e1b4b', '#9a3412', '#64748b'];
const JACKET_PALETTE = ['#1e293b', '#1d4ed8', '#dc2626', '#15803d', '#7c3aed', '#334155', '#b45309'];
const SKIN_PALETTE = ['#fed7aa', '#fde68a', '#fDBA74', '#f5d0b5'];

export function RivalAvatar({
  archetype,
  bg = '#f59e0b',
  seed = '',
  size = 48,
  className = '',
}: RivalAvatarProps) {
  const h = hashSeed(seed || archetype + bg);
  const hairColor = HAIR_PALETTE[h % HAIR_PALETTE.length];
  const jacketColor = JACKET_PALETTE[(h >> 3) % JACKET_PALETTE.length];
  const skinColor = SKIN_PALETTE[(h >> 6) % SKIN_PALETTE.length];
  const isFemale =
    archetype === 'naiskuski_ponnari' ||
    archetype === 'naiskuski_aurinkolasit' ||
    archetype === 'naiskuski_kypara';
  const isHelmet = archetype === 'liekki_kypara' || archetype === 'naiskuski_kypara';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 rounded-xl border-2 border-slate-950 shadow-[2px_2px_0px_#020617] ${className}`}
      aria-hidden="true"
    >
      {/* Comic halftone/radial background */}
      <rect width="64" height="64" fill={bg} />
      <circle cx="32" cy="32" r="28" fill="#ffffff" fillOpacity="0.16" />

      {/* Shoulders / Jacket */}
      <path
        d="M 8 64 C 10 49 20 45 32 45 C 44 45 54 49 56 64 Z"
        fill={jacketColor}
        stroke="#0f172a"
        strokeWidth="2.5"
      />
      {/* Jacket zipper / racing stripe */}
      <line x1="32" y1="47" x2="32" y2="64" stroke="#f8fafc" strokeWidth="2" opacity="0.6" />

      {/* Back hair for female ponytail / mullet */}
      {archetype === 'lippalakki_takapiiska' && (
        <path
          d="M 16 32 L 12 48 L 22 45 L 42 45 L 52 48 L 48 32 Z"
          fill={hairColor}
          stroke="#0f172a"
          strokeWidth="2"
        />
      )}
      {archetype === 'naiskuski_ponnari' && (
        <path
          d="M 46 22 C 58 20 60 36 53 45 C 49 41 47 34 45 28 Z"
          fill={hairColor}
          stroke="#0f172a"
          strokeWidth="2.2"
        />
      )}
      {archetype === 'naiskuski_aurinkolasit' && (
        <path
          d="M 14 26 C 10 38 14 50 20 52 L 44 52 C 50 50 54 38 50 26 Z"
          fill={hairColor}
          stroke="#0f172a"
          strokeWidth="2.2"
        />
      )}

      {/* Neck */}
      <rect x="27" y="40" width="10" height="9" fill={skinColor} stroke="#0f172a" strokeWidth="2" />

      {/* Head or Racing Helmet */}
      {isHelmet ? (
        <>
          <circle
            cx="32"
            cy="28"
            r="17"
            fill={archetype === 'naiskuski_kypara' ? '#ec4899' : '#f8fafc'}
            stroke="#0f172a"
            strokeWidth="2.5"
          />
          {/* Flame decals on helmet */}
          {archetype === 'liekki_kypara' && (
            <path
              d="M 16 24 Q 22 14 32 18 Q 42 14 48 24 L 46 17 Q 32 8 18 17 Z"
              fill="#f97316"
            />
          )}
          {archetype === 'naiskuski_kypara' && (
            <path
              d="M 46 28 C 56 26 59 38 52 46 C 48 41 46 35 46 28 Z"
              fill="#fde047"
              stroke="#0f172a"
              strokeWidth="2"
            />
          )}
          {/* Tinted Visor */}
          <rect
            x="18"
            y="22"
            width="28"
            height="11"
            rx="5"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <line x1="22" y1="26" x2="30" y2="25" stroke="#ffffff" strokeWidth="2" opacity="0.65" />
        </>
      ) : (
        <>
          {/* Face */}
          <ellipse
            cx="32"
            cy="29"
            rx="14"
            ry="15"
            fill="#fed7aa"
            stroke="#0f172a"
            strokeWidth="2.5"
          />

          {/* Oil smudge on cheek for Jorma / mechanic */}
          {(archetype === 'koneistamo_pipo' || archetype === 'hitsari_parta') && (
            <ellipse cx="39" cy="33" rx="3.5" ry="2" fill="#334155" opacity="0.7" />
          )}

          {/* Eyes / Sunglasses */}
          {archetype === 'jenkkiauto_tottoro' ||
          archetype === 'naiskuski_aurinkolasit' ||
          archetype === 'kalastajahattu' ? (
            <>
              <rect
                x="20"
                y="24"
                width="10"
                height="6"
                rx="2"
                fill="#0f172a"
                stroke="#f8fafc"
                strokeWidth="1"
              />
              <rect
                x="34"
                y="24"
                width="10"
                height="6"
                rx="2"
                fill="#0f172a"
                stroke="#f8fafc"
                strokeWidth="1"
              />
              <line x1="30" y1="26" x2="34" y2="26" stroke="#0f172a" strokeWidth="2" />
            </>
          ) : archetype === 'turbo_nortti' ? (
            <>
              <rect
                x="20"
                y="23"
                width="10"
                height="7"
                rx="1.5"
                fill="#e0f2fe"
                stroke="#0f172a"
                strokeWidth="2"
              />
              <rect
                x="34"
                y="23"
                width="10"
                height="7"
                rx="1.5"
                fill="#e0f2fe"
                stroke="#0f172a"
                strokeWidth="2"
              />
              <circle cx="25" cy="26.5" r="1.5" fill="#0f172a" />
              <circle cx="39" cy="26.5" r="1.5" fill="#0f172a" />
              <line x1="30" y1="26" x2="34" y2="26" stroke="#0f172a" strokeWidth="2" />
            </>
          ) : (
            <>
              <circle cx="26" cy="27" r="2.2" fill="#0f172a" />
              <circle cx="38" cy="27" r="2.2" fill="#0f172a" />
              {/* Eyebrows */}
              <path
                d={
                  archetype === 'koneistamo_pipo'
                    ? 'M 22 22 L 29 24 M 42 22 L 35 24'
                    : 'M 22 23 Q 26 21 29 23 M 35 23 Q 38 21 42 23'
                }
                stroke="#0f172a"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Mouth / Mustache / Beard */}
          {archetype === 'amis_viikset' && (
            <path
              d="M 23 35 Q 32 30 41 35 Q 32 38 23 35 Z"
              fill="#78350f"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          )}
          {archetype === 'hitsari_parta' && (
            <path
              d="M 19 33 C 19 44 26 47 32 47 C 38 47 45 44 45 33 L 39 36 L 25 36 Z"
              fill="#451a03"
              stroke="#0f172a"
              strokeWidth="2"
            />
          )}
          {archetype === 'koneistamo_pipo' ? (
            <path d="M 26 37 Q 32 34 38 37" stroke="#0f172a" strokeWidth="2.2" fill="none" />
          ) : (
            <path
              d={isFemale ? 'M 27 35 Q 32 40 37 35' : 'M 26 36 Q 32 41 38 36'}
              stroke={isFemale ? '#be123c' : '#0f172a'}
              strokeWidth="2.2"
              fill={archetype === 'irokeesi_huivi' ? '#ffffff' : 'none'}
              strokeLinecap="round"
            />
          )}

          {/* Headgear / Hairstyles */}
          {archetype === 'lippalakki_takapiiska' && (
            <>
              {/* Backward cap */}
              <path
                d="M 17 22 C 17 12 47 12 47 22 Z"
                fill="#ef4444"
                stroke="#0f172a"
                strokeWidth="2.2"
              />
              <rect x="44" y="18" width="11" height="4.5" rx="2" fill="#dc2626" stroke="#0f172a" strokeWidth="2" />
            </>
          )}

          {archetype === 'koneistamo_pipo' && (
            <>
              {/* Knit beanie */}
              <path
                d="M 17 22 C 17 9 47 9 47 22 Z"
                fill="#334155"
                stroke="#0f172a"
                strokeWidth="2.2"
              />
              <rect x="16" y="18" width="32" height="5" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="2" />
            </>
          )}

          {archetype === 'jenkkiauto_tottoro' && (
            /* Rockabilly Pompadour */
            <path
              d="M 17 24 C 14 10 38 6 48 16 C 50 20 47 24 44 22 C 36 18 24 19 17 24 Z"
              fill="#1e1b4b"
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          )}

          {archetype === 'irokeesi_huivi' && (
            <>
              {/* Wild spiky mohawk + bandana */}
              <polygon
                points="26,16 32,4 38,16 42,8 40,18 24,18 22,8"
                fill="#facc15"
                stroke="#0f172a"
                strokeWidth="2"
              />
              <rect x="17" y="17" width="30" height="5" rx="1" fill="#dc2626" stroke="#0f172a" strokeWidth="1.8" />
            </>
          )}

          {archetype === 'kalastajahattu' && (
            <>
              <path d="M 19 20 L 22 11 L 42 11 L 45 20 Z" fill="#65a30d" stroke="#0f172a" strokeWidth="2" />
              <ellipse cx="32" cy="20" rx="19" ry="4" fill="#84cc16" stroke="#0f172a" strokeWidth="2" />
            </>
          )}

          {archetype === 'naiskuski_ponnari' && (
            <path
              d="M 18 24 C 18 12 46 12 46 24 C 40 19 26 19 18 24 Z"
              fill="#facc15"
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          )}

          {archetype === 'naiskuski_aurinkolasit' && (
            <path
              d="M 17 24 C 18 11 46 11 47 24 C 39 18 25 18 17 24 Z"
              fill="#7c2d12"
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          )}

          {(archetype === 'amis_viikset' || archetype === 'turbo_nortti' || archetype === 'hitsari_parta') && (
            <path
              d="M 18 22 C 19 12 45 12 46 22 C 39 18 25 18 18 22 Z"
              fill={archetype === 'turbo_nortti' ? '#b45309' : '#451a03'}
              stroke="#0f172a"
              strokeWidth="2"
            />
          )}
        </>
      )}
    </svg>
  );
}
