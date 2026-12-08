import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUp, Trophy } from 'lucide-react';
import { DATA_TRANSLATIONS_EN } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';

export function SeasonSummaryModal() {
  const { lang, tx } = useI18n();
  const summary = useGameStore((s) => s.seasonSummary);
  const lastRaceResult = useGameStore((s) => s.lastRaceResult);
  const dismissSeasonSummary = useGameStore((s) => s.dismissSeasonSummary);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Show after Aikakortti is dismissed so modals don't stack
  const shouldOpen = summary !== null && lastRaceResult === null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (shouldOpen && !dialog.open) {
      dialog.showModal();
    } else if (!shouldOpen && dialog.open) {
      dialog.close();
    }
  }, [shouldOpen]);

  if (!summary) return null;

  const locDiv = (name: string) => (lang === 'en' ? (DATA_TRANSLATIONS_EN[name] ?? name) : name);

  const titleMap = {
    champion: tx('TOP FUEL SM -MESTARI!', 'TOP FUEL SM CHAMPION!'),
    promoted: tx('NOUSU YLEMPÄÄN DIVISIOONAAN!', 'PROMOTED TO HIGHER DIVISION!'),
    stayed: tx('KAUSI PÄÄTTYI — SARJAPAIKKA SÄILYI', 'SEASON COMPLETE — STAYED IN DIVISION'),
    relegated: tx('PUTOAMINEN ALEMPAAN DIVISIOONAAN', 'RELEGATED TO LOWER DIVISION'),
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="season-summary-title"
      onCancel={(e) => {
        e.preventDefault();
        dismissSeasonSummary();
      }}
      className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-slate-900 p-0 text-slate-100 shadow-2xl"
    >
      <div className="p-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
          {summary.outcome === 'relegated' ? (
            <ArrowDown className="h-7 w-7 text-red-400" aria-hidden="true" />
          ) : summary.outcome === 'promoted' ? (
            <ArrowUp className="h-7 w-7 text-emerald-400" aria-hidden="true" />
          ) : (
            <Trophy className="h-7 w-7 text-amber-400" aria-hidden="true" />
          )}
        </div>

        <div className="mt-3 text-xs font-bold uppercase tracking-widest text-slate-400">
          {tx('Kausi', 'Season')} {summary.seasonNumber} • {locDiv(summary.divisionName)}
        </div>
        <h1 id="season-summary-title" className="mt-1 text-xl font-black text-white">
          {titleMap[summary.outcome]}
        </h1>

        {summary.endedByDeadline && (
          <div className="mt-3 rounded-xl border-2 border-amber-500/50 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200">
            {tx('⏳ Kauden kalenteriaika täyttyi!', '⏳ Season calendar deadline reached!')}
            {(summary.missedRaces ?? 0) > 0
              ? tx(
                  ` Ajattamatta jäi ${summary.missedRaces} lähtöä (0 pistettä).`,
                  ` ${summary.missedRaces} ${summary.missedRaces === 1 ? 'race' : 'races'} left unrun (0 points).`
                )
              : ''}
          </div>
        )}

        <p className="mt-2 text-sm text-slate-300">
          {lang === 'en' ? (
            <>
              Your final standings rank:{' '}
              <strong className="text-amber-400">#{summary.finalRank}</strong>. Next season you will
              race in: <strong className="text-white">{locDiv(summary.newDivisionName)}</strong>.
            </>
          ) : (
            <>
              Sijoituksesi sarjataulukossa:{' '}
              <strong className="text-amber-400">#{summary.finalRank}</strong>. Seuraavalla kaudella
              ajat sarjassa: <strong className="text-white">{summary.newDivisionName}</strong>.
            </>
          )}
        </p>

        {summary.bonusMoney > 0 && (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-3">
            <div className="text-xs text-emerald-300">{tx('Kausibonus', 'Season Bonus')}</div>
            <div className="font-mono text-2xl font-black text-emerald-400">
              +{summary.bonusMoney.toLocaleString(lang === 'en' ? 'en-US' : 'fi-FI')} €
            </div>
          </div>
        )}

        <button
          type="button"
          autoFocus
          onClick={() => dismissSeasonSummary()}
          className="mt-5 min-h-[48px] w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-400"
        >
          {tx('Aloita uusi kausi!', 'Start New Season!')}
        </button>
      </div>
    </dialog>
  );
}
