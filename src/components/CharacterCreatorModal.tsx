import { useEffect, useRef, useState } from 'react';
import { Check, Dices, Sparkles, UserCheck, X } from 'lucide-react';
import { generateRandomPlayerName } from '../data/rivalGenerator';
import { useGameStore } from '../store/useGameStore';
import { AvatarArchetype } from '../types';
import { RivalAvatar } from './art/RivalAvatar';

const AVATAR_OPTIONS: { id: AvatarArchetype; label: string }[] = [
  { id: 'lippalakki_takapiiska', label: 'Lippalakki' },
  { id: 'amis_viikset', label: 'Viikset' },
  { id: 'jenkkiauto_tottoro', label: 'Töttörö' },
  { id: 'koneistamo_pipo', label: 'Pipo' },
  { id: 'naiskuski_ponnari', label: 'Ponnari' },
  { id: 'naiskuski_aurinkolasit', label: 'Aurinkolasit' },
  { id: 'naiskuski_kypara', label: 'Kypärä (N)' },
  { id: 'kalastajahattu', label: 'Kalastajahattu' },
  { id: 'turbo_nortti', label: 'Turbo-nörtti' },
  { id: 'irokeesi_huivi', label: 'Irokeesi' },
  { id: 'liekki_kypara', label: 'Liekkikypärä' },
  { id: 'hitsari_parta', label: 'Hitsariparta' },
];

const BG_SWATCHES = [
  '#f59e0b',
  '#38bdf8',
  '#10b981',
  '#ef4444',
  '#a855f7',
  '#ec4899',
  '#f97316',
  '#6366f1',
];

export function CharacterCreatorModal() {
  const playerName = useGameStore((s) => s.playerName);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const hasCreatedCharacter = useGameStore((s) => s.hasCreatedCharacter);
  const profileOpen = useGameStore((s) => s.profileOpen);
  const setPlayerProfile = useGameStore((s) => s.setPlayerProfile);
  const setProfileOpen = useGameStore((s) => s.setProfileOpen);

  const isVisible = !hasCreatedCharacter || profileOpen;

  const [nameInput, setNameInput] = useState(playerName === 'Kuski' ? '' : playerName);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarArchetype>(playerAvatar);
  const [selectedBg, setSelectedBg] = useState(playerAvatarBg);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isVisible) {
      setNameInput(playerName === 'Kuski' && !hasCreatedCharacter ? '' : playerName);
      setSelectedAvatar(playerAvatar);
      setSelectedBg(playerAvatarBg);
    }
  }, [isVisible, playerName, playerAvatar, playerAvatarBg, hasCreatedCharacter]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isVisible && !dialog.open) {
      dialog.showModal();
    } else if (!isVisible && dialog.open) {
      dialog.close();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  const previewName = nameInput.trim() || 'Kuski';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPlayerProfile(previewName, selectedAvatar, selectedBg);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="character-creator-title"
      onCancel={(e) => {
        e.preventDefault();
        if (hasCreatedCharacter) {
          setProfileOpen(false);
        }
      }}
      className="w-full max-w-xl rounded-2xl border-[3px] border-slate-950 bg-[#181f2e] p-0 text-slate-100 shadow-[6px_6px_0_#020617]"
    >
      <div className="hazard-strip h-2 w-full" />
      <form onSubmit={handleSubmit} className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-amber-400 text-slate-950 shadow-[2px_2px_0_#020617]">
              <UserCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1
                id="character-creator-title"
                className="font-comic text-2xl tracking-wider text-amber-400 sm:text-3xl"
              >
                {hasCreatedCharacter ? 'MUOKKAA KUSKIPROFIILIA' : 'LUO OMA KUSKI!'}
              </h1>
              <p className="text-xs font-bold text-slate-300">
                Lahden Kiihdytysajo — Virallinen kuljettajakortti
              </p>
            </div>
          </div>

          {hasCreatedCharacter && (
            <button
              type="button"
              onClick={() => setProfileOpen(false)}
              aria-label="Sulje kuskiprofiili"
              className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-red-500 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Live Driver License Preview Card */}
        <div className="comic-panel mt-4 flex items-center gap-4 bg-gradient-to-r from-[#212b42] to-[#141a26] p-3.5">
          <RivalAvatar
            archetype={selectedAvatar}
            bg={selectedBg}
            seed={previewName}
            size={72}
          />
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1 rounded bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Vesivehmaa Racing License
            </div>
            <div className="mt-1 truncate font-comic text-2xl tracking-wide text-white">
              {previewName}
            </div>
            <div className="text-xs font-bold text-slate-400">
              Kotikaupunki: Lahti • Aloituskassa: 3 500 €
            </div>
          </div>
        </div>

        {/* Name Input + Randomizer */}
        <div className="mt-4">
          <label
            htmlFor="player-driver-name"
            className="block text-xs font-black uppercase tracking-wider text-amber-300"
          >
            Kuskin nimi tai lempinimi
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="player-driver-name"
              type="text"
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder='Esim. Make "Kaasari" tai oma nimi...'
              autoFocus
              className="min-h-[44px] flex-1 rounded-xl border-2 border-slate-950 bg-slate-900 px-3 py-2 text-sm font-bold text-white placeholder-slate-500 outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={() => setNameInput(generateRandomPlayerName())}
              className="comic-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-black text-amber-300 hover:bg-slate-700"
              title="Arvo hauska kuskinnimi"
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              <span>Arvo</span>
            </button>
          </div>
        </div>

        {/* Avatar Style Picker Grid */}
        <div className="mt-4">
          <div className="text-xs font-black uppercase tracking-wider text-amber-300">
            Valitse hahmon ulkonäkö
          </div>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {AVATAR_OPTIONS.map((opt) => {
              const active = selectedAvatar === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedAvatar(opt.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition ${
                    active
                      ? 'border-amber-400 bg-amber-400/20 shadow-[2px_2px_0_#020617]'
                      : 'border-slate-950 bg-slate-900/90 hover:bg-slate-800'
                  }`}
                >
                  <RivalAvatar
                    archetype={opt.id}
                    bg={selectedBg}
                    seed={opt.id}
                    size={44}
                  />
                  <span className="w-full truncate text-center text-[10px] font-bold text-slate-200">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Background Color Swatches */}
        <div className="mt-4">
          <div className="text-xs font-black uppercase tracking-wider text-amber-300">
            Kortin taustaväri
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {BG_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setSelectedBg(hex)}
                aria-label={`Valitse väri ${hex}`}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-slate-950 shadow-[2px_2px_0_#020617] transition ${
                  selectedBg === hex ? 'scale-110 ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: hex }}
              >
                {selectedBg === hex && <Check className="h-4 w-4 text-slate-950" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="comic-btn mt-5 min-h-[48px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
        >
          {hasCreatedCharacter ? 'Tallenna kuskiprofiili' : 'Luo kuski & aloita ura!'}
        </button>
      </form>
    </dialog>
  );
}
