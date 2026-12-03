import { useEffect, useRef } from 'react';
import { MessageSquare, Smartphone } from 'lucide-react';
import { getCalendarDateInfo } from '../data/calendar';
import { audioEngine } from '../engine/audioEngine';
import { useGameStore } from '../store/useGameStore';

export function SmsNotificationModal() {
  const sms = useGameStore((s) => s.pendingSmsAlert);
  const dismissSmsAlert = useGameStore((s) => s.dismissSmsAlert);
  const morningPopup = useGameStore((s) => s.morningPopup);
  const lastRaceResult = useGameStore((s) => s.lastRaceResult);
  const seasonSummary = useGameStore((s) => s.seasonSummary);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Open cleanly AFTER MorningWakeupModal ("HUOMENTA!") is dismissed so modals never stack
  const shouldOpen =
    sms !== null &&
    morningPopup === null &&
    lastRaceResult === null &&
    seasonSummary === null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (shouldOpen && !dialog.open) {
      const timer = window.setTimeout(() => {
        if (!dialog.open) {
          audioEngine.playSmsBeep();
          dialog.showModal();
        }
      }, 220);
      return () => window.clearTimeout(timer);
    } else if (!shouldOpen && dialog.open) {
      dialog.close();
    }
  }, [shouldOpen]);

  if (!sms) return null;

  const dateLabel = getCalendarDateInfo(sms.day).fullLabel;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sms-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        dismissSmsAlert();
      }}
      className="m-auto w-[min(92vw,370px)] rounded-[2rem] border-[4px] border-slate-950 bg-[#1e293b] p-4 text-slate-100 shadow-[8px_8px_0_#020617]"
    >
      {/* Retro Nokia-style Phone Bezel */}
      <div className="flex items-center justify-between px-2 pb-3 text-[11px] font-black uppercase tracking-widest text-slate-400">
        <span className="flex items-center gap-1.5 text-amber-400">
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          LAHTI-GSM 3310
        </span>
        <span className="font-mono">📶 4/4</span>
      </div>

      {/* Classic Retro Monochrome Green LCD Screen */}
      <div className="rounded-xl border-[3px] border-slate-950 bg-[#8bac0f] p-3.5 font-mono text-[#0f380f] shadow-inner">
        <div className="flex items-center justify-between border-b-2 border-[#306230]/50 pb-1.5 text-[11px] font-black">
          <span className="flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            1 UUSI TEKSTIVIESTI
          </span>
          <span>{dateLabel}</span>
        </div>

        <h1 id="sms-modal-title" className="mt-2 text-xs font-black uppercase tracking-wide">
          Lähettäjä: {sms.sender}
        </h1>

        <p className="mt-2 text-sm font-bold leading-snug">{sms.text}</p>

        <div className="mt-3 border-t-2 border-[#306230]/40 pt-1.5 text-[11px] font-black">
          ▶ Ilmestyy kartalle tänään ILLALLA & YÖLLÄ (max 3 lähtöä)
        </div>
      </div>

      <button
        type="button"
        autoFocus
        onClick={() => dismissSmsAlert()}
        className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 hover:bg-amber-300"
      >
        OK — Selvä homma!
      </button>
    </dialog>
  );
}
