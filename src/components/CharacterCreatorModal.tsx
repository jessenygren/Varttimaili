import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudDownload,
  Dices,
  KeyRound,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import {
  formatRecoveryKeyInput,
  isValidRecoveryKey,
  restoreSaveFromCloud,
} from '../data/cloudSave';
import { generateRandomPlayerName } from '../data/rivalGenerator';
import { useGameStore } from '../store/useGameStore';
import { AvatarArchetype } from '../types';
import { RivalAvatar } from './art/RivalAvatar';

const RANDOM_NICKNAMES = [
  'Turbo-Teppo',
  'Kaasari',
  'Sliksi-Sami',
  'Nitro-Noora',
  'Wankel-Ville',
  'Ahto-Arska',
  'Mynä-Make',
  'Hemi-Henkka',
  'Kasi-Kake',
  'Vartti-Vesa',
  'Lada-Leksa',
  'Blower-Börje',
  'Rajoitin-Rami',
  'Burnout-Bea',
  'Pelti-Pena',
  'Kytkin-Kalle',
];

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
  const playerNickname = useGameStore((s) => s.playerNickname);
  const leaderboardOptIn = useGameStore((s) => s.leaderboardOptIn);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const hasCreatedCharacter = useGameStore((s) => s.hasCreatedCharacter);
  const profileOpen = useGameStore((s) => s.profileOpen);
  const setPlayerProfile = useGameStore((s) => s.setPlayerProfile);
  const setProfileOpen = useGameStore((s) => s.setProfileOpen);

  const isVisible = !hasCreatedCharacter || profileOpen;

  const [nameInput, setNameInput] = useState(playerName === 'Kuski' ? '' : playerName);
  const [nicknameInput, setNicknameInput] = useState(playerNickname);
  const [optIn, setOptIn] = useState(leaderboardOptIn);
  const [confirmOptInOpen, setConfirmOptInOpen] = useState(false);
  const [nickError, setNickError] = useState<string | null>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreKeyInput, setRestoreKeyInput] = useState('');
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarArchetype>(playerAvatar);
  const [selectedBg, setSelectedBg] = useState(playerAvatarBg);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isVisible) {
      setNameInput(playerName === 'Kuski' && !hasCreatedCharacter ? '' : playerName);
      setNicknameInput(playerNickname || (hasCreatedCharacter ? playerName : ''));
      setOptIn(leaderboardOptIn);
      setConfirmOptInOpen(false);
      setNickError(null);
      setSelectedAvatar(playerAvatar);
      setSelectedBg(playerAvatarBg);
    }
  }, [
    isVisible,
    playerName,
    playerNickname,
    leaderboardOptIn,
    playerAvatar,
    playerAvatarBg,
    hasCreatedCharacter,
  ]);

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
  const previewNick = nicknameInput.trim();

  const handleToggleOptInCheckbox = (checked: boolean) => {
    if (!checked) {
      setOptIn(false);
      setConfirmOptInOpen(false);
      return;
    }
    if (!previewNick) {
      setNickError('Anna ensin pakollinen lempinimi ennen Leaderboardeille liittymistä!');
      return;
    }
    setNickError(null);
    setConfirmOptInOpen(true);
  };

  const handleRestoreOldSave = async () => {
    if (!isValidRecoveryKey(restoreKeyInput)) {
      setRestoreError('Syötä 16 merkin palautusavain muodossa XXXX-XXXX-XXXX-XXXX.');
      return;
    }
    setRestoring(true);
    setRestoreError(null);
    const res = await restoreSaveFromCloud(restoreKeyInput);
    setRestoring(false);
    if (res.ok) {
      window.location.reload();
    } else {
      setRestoreError(res.error ?? 'Tällä avaimella ei löytynyt pilvitallennusta.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewNick) {
      setNickError('Lempinimi on pakollinen! Kirjoita tai arvo itsellesi lempinimi.');
      return;
    }
    setPlayerProfile(previewName, previewNick, selectedAvatar, selectedBg, optIn);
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

        {/* Cloud Save Restore Box (when creating a new character) */}
        {!hasCreatedCharacter && (
          <div className="mt-3 rounded-xl border-2 border-sky-500/40 bg-sky-950/35 p-3">
            <button
              type="button"
              onClick={() => {
                setRestoreOpen((v) => !v);
                setRestoreError(null);
              }}
              className="flex w-full items-center justify-between gap-2 text-left text-xs font-black text-sky-300 hover:text-white"
            >
              <span className="flex items-center gap-1.5">
                <CloudDownload className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Onko sinulla jo pilvitallennusavain? Palauta vanha hahmo!</span>
              </span>
              <span className="shrink-0 font-mono text-[11px]">
                {restoreOpen ? 'Sulje ▲' : 'Syötä avain ▼'}
              </span>
            </button>

            {restoreOpen && (
              <div className="mt-2.5 space-y-2 border-t border-sky-500/25 pt-2.5">
                <p className="text-[11px] text-slate-300">
                  Syötä aiemmin kopioimasi <strong>XXXX-XXXX-XXXX-XXXX</strong> -palautusavain,
                  niin vanha kuskisi, autosi ja rahasi palautuvat heti!
                </p>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <KeyRound
                      className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={restoreKeyInput}
                      onChange={(e) => {
                        setRestoreKeyInput(formatRecoveryKeyInput(e.target.value));
                        if (restoreError) setRestoreError(null);
                      }}
                      placeholder="XXXX-XXXX-XXXX-XXXX"
                      maxLength={19}
                      className="min-h-[42px] w-full rounded-xl border-2 border-slate-950 bg-slate-950 pl-9 pr-3 py-2 font-mono text-xs font-black tracking-widest text-white placeholder-slate-600 outline-none focus:border-sky-400 sm:text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={restoring}
                    onClick={() => void handleRestoreOldSave()}
                    className="comic-btn min-h-[42px] shrink-0 rounded-xl bg-sky-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-sky-300 disabled:opacity-60"
                  >
                    {restoring ? 'Haetaan...' : 'Palauta hahmo'}
                  </button>
                </div>
                {restoreError && (
                  <div className="rounded-lg border border-red-500/60 bg-red-950/60 px-2.5 py-1.5 text-xs font-bold text-red-200">
                    ⚠️ {restoreError}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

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
              {previewName}{' '}
              {previewNick && (
                <span className="text-lg text-amber-300">&ldquo;{previewNick}&rdquo;</span>
              )}
            </div>
            <div className="text-xs font-bold text-slate-400">
              Kotikaupunki: Lahti •{' '}
              {optIn ? (
                <span className="text-emerald-400">🏆 Mukana Leaderboardeilla</span>
              ) : (
                <span>Aloituskassa: 3 500 €</span>
              )}
            </div>
          </div>
        </div>

        {/* Name Input + Randomizer */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="player-driver-name"
              className="block text-xs font-black uppercase tracking-wider text-amber-300"
            >
              Kuskin nimi (yksityinen)
            </label>
            <div className="mt-1.5 flex gap-1.5">
              <input
                id="player-driver-name"
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Esim. Matti Meikäläinen"
                autoFocus
                className="min-h-[42px] w-full flex-1 rounded-xl border-2 border-slate-950 bg-slate-900 px-3 py-2 text-xs font-bold text-white placeholder-slate-500 outline-none focus:border-amber-400 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setNameInput(generateRandomPlayerName())}
                className="comic-btn flex min-h-[42px] items-center justify-center rounded-xl bg-slate-800 px-2.5 text-amber-300 hover:bg-slate-700"
                title="Arvo kuskinnimi"
              >
                <Dices className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="player-driver-nickname"
              className="block text-xs font-black uppercase tracking-wider text-amber-300"
            >
              Lempinimi <span className="text-red-400">* (pakollinen)</span>
            </label>
            <div className="mt-1.5 flex gap-1.5">
              <input
                id="player-driver-nickname"
                type="text"
                required
                maxLength={20}
                value={nicknameInput}
                onChange={(e) => {
                  setNicknameInput(e.target.value);
                  if (nickError) setNickError(null);
                }}
                placeholder="Esim. Turbo-Teppo"
                className={`min-h-[42px] w-full flex-1 rounded-xl border-2 bg-slate-900 px-3 py-2 text-xs font-bold text-white placeholder-slate-500 outline-none sm:text-sm ${
                  nickError
                    ? 'border-red-500 focus:border-red-400'
                    : 'border-slate-950 focus:border-amber-400'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setNicknameInput(
                    RANDOM_NICKNAMES[Math.floor(Math.random() * RANDOM_NICKNAMES.length)]
                  );
                  setNickError(null);
                }}
                className="comic-btn flex min-h-[42px] items-center justify-center rounded-xl bg-slate-800 px-2.5 text-amber-300 hover:bg-slate-700"
                title="Arvo hauska lempinimi"
              >
                <Dices className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {nickError && (
          <div className="mt-2 rounded-lg border border-red-500/60 bg-red-950/50 px-3 py-1.5 text-xs font-bold text-red-200">
            ⚠️ {nickError}
          </div>
        )}

        {/* Optional Leaderboard Opt-In Checkbox + Explicit Kyllä / Ei Confirmation */}
        <div className="mt-3 rounded-xl border-2 border-slate-950 bg-slate-900/90 p-3">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={optIn}
              onChange={(e) => handleToggleOptInCheckbox(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-amber-400"
            />
            <div className="text-xs">
              <div className="flex items-center gap-1.5 font-black text-amber-300">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Liity Varttimaili Top 10 -Leaderboardeille (vapaaehtoinen)</span>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                Leaderboardeilla näytetään <strong>vain antamasi lempinimi</strong> (ei koko
                nimeäsi) sekä parhaiden autojesi ajat, huippunopeudet ja voitot.
              </p>
            </div>
          </label>

          {/* Explicit Kyllä / Ei Confirmation Prompt when user checks the box */}
          {confirmOptInOpen && (
            <div className="mt-3 rounded-xl border-2 border-amber-400 bg-amber-950/60 p-3">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                <div className="text-xs text-amber-100">
                  <div className="font-black text-amber-300">
                    Vahvista liittyminen Leaderboardeille
                  </div>
                  <p className="mt-1 leading-snug">
                    Ymmärrän, että lempinimeni{' '}
                    <strong className="text-white">&ldquo;{previewNick}&rdquo;</strong> sekä
                    parhaiden autojeni tiedot, kuvat ja tulokset tulevat kaikille näkyviksi
                    Leaderboardeille. Koko nimeäni ei näytetä. Haluatko liittyä?
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOptIn(true);
                    setConfirmOptInOpen(false);
                  }}
                  className="comic-btn flex-1 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-emerald-300"
                >
                  ✅ Kyllä, liity!
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOptIn(false);
                    setConfirmOptInOpen(false);
                  }}
                  className="comic-btn flex-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-black text-slate-200 hover:bg-slate-700"
                >
                  ❌ Ei
                </button>
              </div>
            </div>
          )}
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
