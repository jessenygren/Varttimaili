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
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';
import { AvatarArchetype } from '../types';
import { RivalAvatar } from './art/RivalAvatar';

const RANDOM_NICKNAMES_FI = [
  'Turbo-Teppo',
  'Kaasari',
  'Sliksi-Sami',
  'Nitro-Noora',
  'Wankel-Ville',
  'Ahto-Arska',
  'Mynä-Make',
  'Hemppa-Henkka',
  'Kasi-Kake',
  'Vartti-Vesa',
  'Dala-Leksa',
  'Blower-Börje',
  'Rajoitin-Rami',
  'Burnout-Bea',
  'Pelti-Pena',
  'Kytkin-Kalle',
];

const RANDOM_NICKNAMES_EN = [
  'Turbo-Tom',
  'Carb-Carl',
  'Slick-Sam',
  'Nitro-Nora',
  'Rotary-Rick',
  'Boost-Ben',
  'Diesel-Dan',
  'Hemppa-Hank',
  'BigBlock-Bob',
  'Quarter-Quinn',
  'Dala-Leo',
  'Blower-Brad',
  'Redline-Ray',
  'Burnout-Bea',
  'Wrench-Walt',
  'Clutch-Caleb',
];

const AVATAR_OPTIONS: { id: AvatarArchetype; labelFi: string; labelEn: string }[] = [
  { id: 'lippalakki_takapiiska', labelFi: 'Lippalakki', labelEn: 'Cap & Mullet' },
  { id: 'amis_viikset', labelFi: 'Viikset', labelEn: 'Mustache' },
  { id: 'jenkkiauto_tottoro', labelFi: 'Töttörö', labelEn: 'Pompadour' },
  { id: 'koneistamo_pipo', labelFi: 'Pipo', labelEn: 'Beanie' },
  { id: 'naiskuski_ponnari', labelFi: 'Ponnari', labelEn: 'Ponytail' },
  { id: 'naiskuski_aurinkolasit', labelFi: 'Aurinkolasit', labelEn: 'Sunglasses' },
  { id: 'naiskuski_kypara', labelFi: 'Kypärä (N)', labelEn: 'Helmet (F)' },
  { id: 'kalastajahattu', labelFi: 'Kalastajahattu', labelEn: 'Bucket Hat' },
  { id: 'turbo_nortti', labelFi: 'Turbo-nörtti', labelEn: 'Turbo Nerd' },
  { id: 'irokeesi_huivi', labelFi: 'Irokeesi', labelEn: 'Mohawk' },
  { id: 'liekki_kypara', labelFi: 'Liekkikypärä', labelEn: 'Flame Helmet' },
  { id: 'hitsari_parta', labelFi: 'Hitsariparta', labelEn: 'Welder Beard' },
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
  const { lang, tx } = useI18n();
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

  const previewName = nameInput.trim() || tx('Kuski', 'Driver');
  const previewNick = nicknameInput.trim();
  const nicknamePool = lang === 'en' ? RANDOM_NICKNAMES_EN : RANDOM_NICKNAMES_FI;

  const handleToggleOptInCheckbox = (checked: boolean) => {
    if (!checked) {
      setOptIn(false);
      setConfirmOptInOpen(false);
      return;
    }
    if (!previewNick) {
      setNickError(
        tx(
          'Anna ensin pakollinen lempinimi ennen Leaderboardeille liittymistä!',
          'Enter a required nickname first before joining the Leaderboards!'
        )
      );
      return;
    }
    setNickError(null);
    setConfirmOptInOpen(true);
  };

  const handleRestoreOldSave = async () => {
    if (!isValidRecoveryKey(restoreKeyInput)) {
      setRestoreError(
        tx(
          'Syötä 16 merkin palautusavain muodossa XXXX-XXXX-XXXX-XXXX.',
          'Enter a 16-character recovery key in the format XXXX-XXXX-XXXX-XXXX.'
        )
      );
      return;
    }
    setRestoring(true);
    setRestoreError(null);
    const res = await restoreSaveFromCloud(restoreKeyInput);
    setRestoring(false);
    if (res.ok) {
      window.location.reload();
    } else {
      setRestoreError(
        res.error ??
          tx(
            'Tällä avaimella ei löytynyt pilvitallennusta.',
            'No cloud save was found for this recovery key.'
          )
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewNick) {
      setNickError(
        tx(
          'Lempinimi on pakollinen! Kirjoita tai arvo itsellesi lempinimi.',
          'Nickname is required! Type one or roll a random nickname.'
        )
      );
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
                {hasCreatedCharacter
                  ? tx('MUOKKAA KUSKIPROFIILIA', 'EDIT DRIVER PROFILE')
                  : tx('LUO OMA KUSKI!', 'CREATE YOUR DRIVER!')}
              </h1>
              <p className="text-xs font-bold text-slate-300">
                {tx(
                  'Lahden Kiihdytysajo — Virallinen kuljettajakortti',
                  'Lahti Drag Racing — Official Driver License'
                )}
              </p>
            </div>
          </div>

          {hasCreatedCharacter && (
            <button
              type="button"
              onClick={() => setProfileOpen(false)}
              aria-label={tx('Sulje kuskiprofiili', 'Close driver profile')}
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
                <span>
                  {tx(
                    'Onko sinulla jo pilvitallennusavain? Palauta vanha hahmo!',
                    'Already have a cloud save key? Restore your existing driver!'
                  )}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[11px]">
                {restoreOpen ? tx('Sulje ▲', 'Close ▲') : tx('Syötä avain ▼', 'Enter Key ▼')}
              </span>
            </button>

            {restoreOpen && (
              <div className="mt-2.5 space-y-2 border-t border-sky-500/25 pt-2.5">
                <p className="text-[11px] text-slate-300">
                  {lang === 'en' ? (
                    <>
                      Enter your previously saved <strong>XXXX-XXXX-XXXX-XXXX</strong> recovery key
                      to immediately restore your driver, cars, and cash!
                    </>
                  ) : (
                    <>
                      Syötä aiemmin kopioimasi <strong>XXXX-XXXX-XXXX-XXXX</strong> -palautusavain,
                      niin vanha kuskisi, autosi ja rahasi palautuvat heti!
                    </>
                  )}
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
                    {restoring ? tx('Haetaan...', 'Loading...') : tx('Palauta hahmo', 'Restore Driver')}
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
              {tx('Kotikaupunki: Lahti', 'Hometown: Lahti')} •{' '}
              {optIn ? (
                <span className="text-emerald-400">
                  {tx('🏆 Mukana Leaderboardeilla', '🏆 Joined Leaderboards')}
                </span>
              ) : (
                <span>{tx('Aloituskassa: 3 500 €', 'Starting Cash: €3,500')}</span>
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
              {tx('Kuskin nimi (yksityinen)', 'Driver Name (Private)')}
            </label>
            <div className="mt-1.5 flex gap-1.5">
              <input
                id="player-driver-name"
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={tx('Esim. Matti Meikäläinen', 'e.g. Alex Mercer')}
                autoFocus
                className="min-h-[42px] w-full flex-1 rounded-xl border-2 border-slate-950 bg-slate-900 px-3 py-2 text-xs font-bold text-white placeholder-slate-500 outline-none focus:border-amber-400 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setNameInput(generateRandomPlayerName())}
                className="comic-btn flex min-h-[42px] items-center justify-center rounded-xl bg-slate-800 px-2.5 text-amber-300 hover:bg-slate-700"
                title={tx('Arvo kuskinnimi', 'Roll random driver name')}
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
              {tx('Lempinimi', 'Nickname')}{' '}
              <span className="text-red-400">{tx('* (pakollinen)', '* (required)')}</span>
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
                placeholder={tx('Esim. Turbo-Teppo', 'e.g. Turbo-Tom')}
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
                    nicknamePool[Math.floor(Math.random() * nicknamePool.length)]
                  );
                  setNickError(null);
                }}
                className="comic-btn flex min-h-[42px] items-center justify-center rounded-xl bg-slate-800 px-2.5 text-amber-300 hover:bg-slate-700"
                title={tx('Arvo hauska lempinimi', 'Roll random nickname')}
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
                <span>
                  {tx(
                    'Liity Varttimaili Top 10 -Leaderboardeille (vapaaehtoinen)',
                    'Join Varttimaili Top 10 Leaderboards (optional)'
                  )}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                {lang === 'en' ? (
                  <>
                    Leaderboards display <strong>only your nickname</strong> (never your full name)
                    along with your best cars’ times, trap speeds, and wins.
                  </>
                ) : (
                  <>
                    Leaderboardeilla näytetään <strong>vain antamasi lempinimi</strong> (ei koko
                    nimeäsi) sekä parhaiden autojesi ajat, huippunopeudet ja voitot.
                  </>
                )}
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
                    {tx(
                      'Vahvista liittyminen Leaderboardeille',
                      'Confirm Joining the Leaderboards'
                    )}
                  </div>
                  <p className="mt-1 leading-snug">
                    {lang === 'en' ? (
                      <>
                        I understand that my nickname{' '}
                        <strong className="text-white">&ldquo;{previewNick}&rdquo;</strong> and my
                        best cars’ details, graphics, and results will be publicly visible on the
                        Leaderboards. My full name will not be shown. Do you want to join?
                      </>
                    ) : (
                      <>
                        Ymmärrän, että lempinimeni{' '}
                        <strong className="text-white">&ldquo;{previewNick}&rdquo;</strong> sekä
                        parhaiden autojeni tiedot, kuvat ja tulokset tulevat kaikille näkyviksi
                        Leaderboardeille. Koko nimeäni ei näytetä. Haluatko liittyä?
                      </>
                    )}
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
                  {tx('✅ Kyllä, liity!', '✅ Yes, Join!')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOptIn(false);
                    setConfirmOptInOpen(false);
                  }}
                  className="comic-btn flex-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-black text-slate-200 hover:bg-slate-700"
                >
                  {tx('❌ Ei', '❌ No')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Avatar Style Picker Grid */}
        <div className="mt-4">
          <div className="text-xs font-black uppercase tracking-wider text-amber-300">
            {tx('Valitse hahmon ulkonäkö', 'Choose Driver Appearance')}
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
                    {lang === 'en' ? opt.labelEn : opt.labelFi}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Background Color Swatches */}
        <div className="mt-4">
          <div className="text-xs font-black uppercase tracking-wider text-amber-300">
            {tx('Kortin taustaväri', 'Card Background Color')}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {BG_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setSelectedBg(hex)}
                aria-label={`${tx('Valitse väri', 'Select color')} ${hex}`}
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
          {hasCreatedCharacter
            ? tx('Tallenna kuskiprofiili', 'Save Driver Profile')
            : tx('Luo kuski & aloita ura!', 'Create Driver & Start Career!')}
        </button>
      </form>
    </dialog>
  );
}
