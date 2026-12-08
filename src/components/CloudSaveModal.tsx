import { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  CloudDownload,
  CloudUpload,
  Copy,
  KeyRound,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  formatRecoveryKeyInput,
  getLastCloudSyncIso,
  getOrCreateRecoveryKey,
  isValidRecoveryKey,
  restoreSaveFromCloud,
  uploadCurrentSaveToCloud,
} from '../data/cloudSave';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';

const REMINDER_SEEN_KEY = 'varttimaili_cloud_reminder_seen_v1';

interface CloudSaveModalProps {
  open: boolean;
  onClose: () => void;
}

export function CloudSaveModal({ open, onClose }: CloudSaveModalProps) {
  const { lang, tx } = useI18n();
  const [recoveryKey, setRecoveryKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const [showRestore, setShowRestore] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setRecoveryKey(getOrCreateRecoveryKey());
      setLastSync(getLastCloudSyncIso());
      setCopied(false);
      setSaveFeedback(null);
      setRestoreError(null);
      setShowRestore(false);
      setRestoreInput('');
    }
  }, [open]);

  if (!open) return null;

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(recoveryKey);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = recoveryKey;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSaveNow = async () => {
    setSaving(true);
    setSaveFeedback(null);
    const res = await uploadCurrentSaveToCloud();
    setSaving(false);
    if (res.ok) {
      setLastSync(res.savedAt ?? new Date().toISOString());
      setSaveFeedback({
        ok: true,
        text: tx(
          'Tallennus synkronoitu pilveen! Voit nyt jatkaa peliä millä tahansa laitteella tällä avaimella.',
          'Save synced to the cloud! You can now continue playing on any device with this key.'
        ),
      });
    } else {
      setSaveFeedback({
        ok: false,
        text: res.error ?? tx('Pilvitallennus epäonnistui.', 'Cloud save failed.'),
      });
    }
  };

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidRecoveryKey(restoreInput)) {
      setRestoreError(
        tx(
          'Syötä täysi 16 merkin avain muodossa XXXX-XXXX-XXXX-XXXX.',
          'Enter the full 16-character key in the format XXXX-XXXX-XXXX-XXXX.'
        )
      );
      return;
    }
    setRestoring(true);
    setRestoreError(null);
    const res = await restoreSaveFromCloud(restoreInput);
    setRestoring(false);
    if (res.ok) {
      window.location.reload();
    } else {
      setRestoreError(
        res.error ??
          tx(
            'Tallennusta ei löytynyt tällä avaimella.',
            'No save was found for this recovery key.'
          )
      );
    }
  };

  const formattedSync = lastSync
    ? new Date(lastSync).toLocaleString(lang === 'en' ? 'en-GB' : 'fi-FI', {
        day: 'numeric',
        month: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={tx('Pilvitallennus ja palautusavain', 'Cloud Save and Recovery Key')}
      onClick={onClose}
    >
      <div
        className="comic-card relative max-h-[92dvh] w-full max-w-lg overflow-y-auto bg-[#151c2b] p-4 sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-sky-400 text-slate-950 shadow-[2px_2px_0_#020617]">
              <Cloud className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-comic text-2xl tracking-wider text-sky-400 sm:text-3xl">
                {tx('☁️ PILVITALLENNUS & AVAIN', '☁️ CLOUD SAVE & KEY')}
              </h1>
              <p className="text-xs font-bold text-slate-300">
                {tx(
                  'Jatka samaa uraa puhelimella ja tietokoneella ilman tunnuksia!',
                  'Continue the same career on phone and desktop with no account required!'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={tx('Sulje pilvitallennus', 'Close cloud save')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 text-slate-200 hover:bg-red-500 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* How it works guide */}
        <div className="mt-3 rounded-xl border border-sky-500/35 bg-sky-950/35 p-3 text-xs leading-relaxed text-sky-100">
          <div className="flex items-center gap-1.5 font-black text-sky-300">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{tx('Näin pilvitallennus toimii', 'How Cloud Save Works')}</span>
          </div>
          {lang === 'en' ? (
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-slate-200">
              <li>
                The game generated a unique <strong>recovery key</strong> for you — no email or
                password required.
              </li>
              <li>
                Your career syncs to the cloud automatically in the background, and you can also
                click <strong>Save to Cloud Now</strong> at any time.
              </li>
              <li>
                If you switch devices or clear your browser, enter this key in the{' '}
                <strong>driver creator</strong> to restore your cars, cash, and progress!
              </li>
              <li className="text-amber-200">
                <strong>Keep your key safe!</strong> The server only stores a SHA-256 hash of your
                key, so a lost key cannot be recovered.
              </li>
            </ul>
          ) : (
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-slate-200">
              <li>
                Peli on luonut sinulle yksilöllisen <strong>palautusavaimen</strong> — et tarvitse
                sähköpostia tai salasanaa.
              </li>
              <li>
                Peli tallentaa urasi pilveen automaattisesti taustalla, ja voit myös painaa{' '}
                <strong>Tallenna pilveen nyt</strong> milloin tahansa.
              </li>
              <li>
                Jos vaihdat laitetta tai selain tyhjenee, syötä tämä avain{' '}
                <strong>hahmonluontivalikossa</strong> palauttaaksesi autosi, rahasi ja saavutuksesi!
              </li>
              <li className="text-amber-200">
                <strong>Pidä avain tallessa!</strong> Palvelin säilyttää avaimesta vain salatun
                SHA-256-tiivisteen, joten kadonnutta avainta ei voi palauttaa.
              </li>
            </ul>
          )}
        </div>

        {/* Recovery Key Box + Copy Button */}
        <div className="mt-4 rounded-xl border-2 border-slate-950 bg-slate-900 p-3.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider text-amber-300">
            <span className="flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Oma palautusavaimesi', 'Your Recovery Key')}
            </span>
            {formattedSync && (
              <span className="font-mono text-[10px] font-bold text-emerald-400">
                🟢 {tx('Pilvessä', 'Synced')} {formattedSync}
              </span>
            )}
          </div>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex-1 select-all rounded-xl border-2 border-amber-400/60 bg-slate-950 px-3 py-2.5 text-center font-mono text-base font-black tracking-[0.14em] text-amber-300 sm:text-lg">
              {recoveryKey}
            </div>
            <button
              type="button"
              onClick={() => void handleCopyKey()}
              className={`comic-btn flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black ${
                copied
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{tx('Kopioitu!', 'Copied!')}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>{tx('Kopioi avain', 'Copy Key')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Manual Sync Button */}
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSaveNow()}
          className="comic-btn mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
        >
          <CloudUpload className="h-4 w-4" aria-hidden="true" />
          <span>
            {saving
              ? tx('Tallennetaan pilveen...', 'Saving to cloud...')
              : tx('Tallenna pilveen nyt', 'Save to Cloud Now')}
          </span>
        </button>

        {saveFeedback && (
          <div
            className={`mt-2.5 rounded-xl border px-3 py-2 text-xs font-bold ${
              saveFeedback.ok
                ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                : 'border-red-500/50 bg-red-950/50 text-red-200'
            }`}
          >
            {saveFeedback.ok ? '✅ ' : '⚠️ '}
            {saveFeedback.text}
          </div>
        )}

        {/* Optional Restore Another Save Section */}
        <div className="mt-4 border-t border-slate-800 pt-3">
          <button
            type="button"
            onClick={() => setShowRestore((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-black text-slate-300 hover:text-white"
          >
            <span className="flex items-center gap-1.5">
              <CloudDownload className="h-4 w-4 text-sky-400" aria-hidden="true" />
              {tx('Palauta toinen tallennus avaimella', 'Restore Another Save with Key')}
            </span>
            <span className="text-[11px] text-sky-400">
              {showRestore ? tx('Piilota ▲', 'Hide ▲') : tx('Avaa ▼', 'Open ▼')}
            </span>
          </button>

          {showRestore && (
            <form onSubmit={handleRestore} className="mt-2.5 space-y-2">
              <p className="text-[11px] text-slate-400">
                {tx(
                  'Syötä aiemmin kopioimasi avain korvataksesi tämän laitteen paikallisen tallennuksen pilvestä ladatulla uralla.',
                  'Enter a previously copied key to replace this device’s local save with your cloud career.'
                )}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={restoreInput}
                  onChange={(e) => {
                    setRestoreInput(formatRecoveryKeyInput(e.target.value));
                    if (restoreError) setRestoreError(null);
                  }}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  maxLength={19}
                  className="min-h-[42px] flex-1 rounded-xl border-2 border-slate-950 bg-slate-950 px-3 py-2 font-mono text-sm font-black tracking-widest text-white placeholder-slate-600 outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  disabled={restoring}
                  className="comic-btn min-h-[42px] rounded-xl bg-sky-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-sky-300 disabled:opacity-60"
                >
                  {restoring ? tx('Haetaan...', 'Loading...') : tx('Palauta', 'Restore')}
                </button>
              </div>
              {restoreError && (
                <div className="rounded-lg border border-red-500/50 bg-red-950/50 px-2.5 py-1.5 text-xs font-bold text-red-200">
                  ⚠️ {restoreError}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * One-time friendly info popup triggered after the player completes 2+ drives,
 * reminding them about the Cloud Save recovery key so they don't lose progress!
 */
export function CloudSaveReminderModal() {
  const { lang, tx } = useI18n();
  const hasCreatedCharacter = useGameStore((s) => s.hasCreatedCharacter);
  const cars = useGameStore((s) => s.cars);
  const activeRace = useGameStore((s) => s.activeRace);
  const lastRaceResult = useGameStore((s) => s.lastRaceResult);
  const morningPopup = useGameStore((s) => s.morningPopup);
  const seasonSummary = useGameStore((s) => s.seasonSummary);
  const guideOpen = useGameStore((s) => s.guideOpen);
  const profileOpen = useGameStore((s) => s.profileOpen);

  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(REMINDER_SEEN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [openKeyModal, setOpenKeyModal] = useState(false);

  const totalRaces = cars.reduce((sum, c) => sum + (c.racesRun ?? 0), 0);
  const otherModalBlocking = Boolean(
    activeRace || lastRaceResult || morningPopup || seasonSummary || guideOpen || profileOpen
  );
  const shouldShowReminder =
    !dismissed && hasCreatedCharacter && totalRaces >= 2 && !otherModalBlocking;

  const markSeen = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(REMINDER_SEEN_KEY, '1');
    } catch {
      // Ignore
    }
  };

  if (openKeyModal) {
    return <CloudSaveModal open={true} onClose={() => setOpenKeyModal(false)} />;
  }

  if (!shouldShowReminder) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={tx('Vinkki pilvitallennuksesta', 'Cloud Save Tip')}
    >
      <div className="comic-card w-full max-w-md bg-[#151c2b] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-sky-400 text-slate-950 shadow-[2px_2px_0_#020617]">
              <Cloud className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black uppercase text-slate-950">
                {tx('Vinkki kuskille', 'Driver Tip')}
              </span>
              <h2 className="mt-0.5 font-comic text-2xl tracking-wider text-sky-400">
                {tx('OTA PALAUTUSAVAIN TALTEEN!', 'SAVE YOUR RECOVERY KEY!')}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={markSeen}
            aria-label={tx('Sulje', 'Close')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-slate-950 bg-slate-800 text-slate-300 hover:bg-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
          {lang === 'en' ? (
            <>
              Your career is off to a great start! The game automatically backs up your progress to
              the cloud using a unique <strong>recovery key</strong> — no account needed.
            </>
          ) : (
            <>
              Urasi on lähtenyt komeasti käyntiin! Peli tallentaa edistymisesi automaattisesti
              pilveen yksilöllisellä <strong>palautusavaimella</strong> ilman käyttäjätilejä.
            </>
          )}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          {lang === 'en' ? (
            <>
              Copy your key somewhere safe so you can restore your cars, cash, and stats if you
              switch devices or clear your browser. You can also find your key anytime at{' '}
              <strong>Home</strong> and in <strong>My Garage</strong>!
            </>
          ) : (
            <>
              Kopioi oma avaimesi talteen, jotta voit palauttaa autosi, rahasi ja tuloksesi jos
              vaihdat laitetta tai selain tyhjenee. Löydät avaimen aina myös{' '}
              <strong>Omasta kodista</strong> ja <strong>Omasta tallista</strong>!
            </>
          )}
        </p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              markSeen();
              setOpenKeyModal(true);
            }}
            className="comic-btn flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>{tx('Näytä & kopioi avain', 'Show & Copy Key')}</span>
          </button>
          <button
            type="button"
            onClick={markSeen}
            className="comic-btn min-h-[44px] rounded-xl bg-slate-800 px-4 py-2 text-xs font-black text-slate-200 hover:bg-slate-700"
          >
            {tx('Myöhemmin', 'Later')}
          </button>
        </div>
      </div>
    </div>
  );
}
