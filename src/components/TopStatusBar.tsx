import { useRef, useState } from 'react';
import {
  Beer,
  Calendar,
  Car,
  Fuel,
  Globe,
  HelpCircle,
  Moon,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getCalendarDateInfo, getEventForDay, TIME_OF_DAY_INFO } from '../data/calendar';
import { getCarModel } from '../data/cars';
import { DIVISIONS } from '../data/divisions';
import { audioEngine } from '../engine/audioEngine';
import { getCarBrokenReason, useGameStore } from '../store/useGameStore';
import { RivalAvatar } from './art/RivalAvatar';

export function TopStatusBar() {
  const money = useGameStore((s) => s.money);
  const playerName = useGameStore((s) => s.playerName);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const setProfileOpen = useGameStore((s) => s.setProfileOpen);
  const day = useGameStore((s) => s.day);
  const seasonEndDay = useGameStore((s) => s.seasonEndDay);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const raceInSeason = useGameStore((s) => s.raceInSeason);
  const fiilis = useGameStore((s) => s.fiilis);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const muted = useGameStore((s) => s.muted);
  const currentLocation = useGameStore((s) => s.currentLocation);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);
  const setLocation = useGameStore((s) => s.setLocation);
  const setGarageTab = useGameStore((s) => s.setGarageTab);
  const setCalendarOpen = useGameStore((s) => s.setCalendarOpen);
  const setGuideOpen = useGameStore((s) => s.setGuideOpen);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);
  const [focusInfoOpen, setFocusInfoOpen] = useState(false);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const resetCareer = useGameStore((s) => s.resetCareer);

  const dateInfo = getCalendarDateInfo(day);
  const todInfo = TIME_OF_DAY_INFO[timeOfDay];
  const todayEvent = getEventForDay(day);

  const resetDialogRef = useRef<HTMLDialogElement>(null);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const brokenReason = getCarBrokenReason(activeCar);
  const fuelPct =
    activeCar && activeModel
      ? Math.round((activeCar.fuel / activeModel.fuelCapacity) * 100)
      : 0;
  const division = DIVISIONS[divisionIndex] ?? DIVISIONS[0];
  const daysLeftInSeason = Math.max(0, (seasonEndDay || day + 20) - day);
  const deadlineEndDate = getCalendarDateInfo(seasonEndDay || day + 20).dateLabel;

  const handleToggleMute = () => {
    const next = !muted;
    toggleMute();
    audioEngine.setMuted(next);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b-[3px] border-slate-950 bg-[#1b2234] shadow-[0_4px_0_#020617] safe-top">
        <div className="hazard-strip h-1.5 w-full" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-3 py-2">
          {/* Playful Comic Brand + Driver Badge + Money Sticker */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border-2 border-slate-950 bg-amber-400 px-2.5 py-0.5 shadow-[2px_2px_0_#020617] -rotate-1">
              <span className="font-comic text-xl leading-none tracking-wider text-slate-950 sm:text-2xl">
                VARTTIMAILI
              </span>
            </div>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              title="Muokkaa omaa kuskia ja nimeä"
              className="comic-btn flex h-9 items-center gap-1.5 rounded-xl bg-slate-800 pl-1 pr-2.5 text-xs font-black text-white hover:bg-slate-700"
            >
              <RivalAvatar
                archetype={playerAvatar}
                bg={playerAvatarBg}
                seed={playerName}
                size={26}
              />
              <span className="max-w-[85px] truncate sm:max-w-[120px]">{playerName}</span>
            </button>
            <div className="flex items-center rounded-xl border-2 border-slate-950 bg-emerald-500 px-2.5 py-1 font-mono text-sm font-black text-slate-950 shadow-[2px_2px_0_#020617]">
              {money.toLocaleString('fi-FI')} €
            </div>
          </div>

          {/* Chunky Arcade Badges */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs sm:gap-2">
            {/* Active Car & Fuel/Battery — Clickable shortcut straight to Oma Talli -> Tiedot & Kunto */}
            <div className="flex items-center gap-1 rounded-xl border-2 border-slate-950 bg-slate-800 px-1.5 py-1 text-slate-100 shadow-[2px_2px_0_#020617]">
              <button
                type="button"
                onClick={() => {
                  setGarageTab('specs');
                  setLocation('sopenkorpi');
                }}
                title="Avaa auton tiedot & kunto omassa tallissa"
                className="flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-left transition hover:bg-slate-700"
              >
                <Car className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span className="max-w-[105px] truncate font-bold sm:max-w-[155px]">
                  {activeModel ? activeModel.name : 'Ei autoa'}
                </span>
                {activeCar && (
                  <span
                    className={`ml-1 flex items-center gap-0.5 font-mono text-[11px] font-black ${
                      fuelPct < 20
                        ? 'text-red-400'
                        : activeModel?.engineType === 'electric'
                          ? 'text-sky-300'
                          : 'text-emerald-300'
                    }`}
                    title={activeModel?.engineType === 'electric' ? 'Akun varaus' : 'Polttoaine'}
                  >
                    {activeModel?.engineType === 'electric' ? (
                      <Zap className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Fuel className="h-3 w-3" aria-hidden="true" />
                    )}
                    {fuelPct}%
                  </span>
                )}
              </button>
              {brokenReason && (
                <button
                  type="button"
                  onClick={() => setLocation('kujala')}
                  title={brokenReason}
                  className="ml-0.5 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white hover:bg-red-500"
                >
                  RIKKI!
                </button>
              )}
            </div>

            {/* Fokus (clickable info popover) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setFocusInfoOpen((v) => !v)}
                className={`flex items-center gap-1 rounded-xl border-2 border-slate-950 px-2 py-1 font-mono font-bold shadow-[2px_2px_0_#020617] transition hover:brightness-110 ${
                  fiilis >= 75
                    ? 'bg-emerald-950/90 text-emerald-300'
                    : fiilis >= 45
                      ? 'bg-slate-800 text-amber-300'
                      : 'bg-red-950/90 text-red-300'
                }`}
                title="Kuskin Fokus — klikkaa lisätietoja"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fiilis}%</span>
              </button>

              {focusInfoOpen && (
                <div className="comic-card absolute right-0 top-10 z-50 w-72 bg-[#161c2a] p-3 text-left text-xs text-slate-200 shadow-2xl sm:w-80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-comic text-base tracking-wide text-amber-300">
                      ⚡ KUSKIN FOKUS ({fiilis} %)
                    </span>
                    <button
                      type="button"
                      onClick={() => setFocusInfoOpen(false)}
                      className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-black text-slate-300 hover:bg-slate-700"
                    >
                      ✕
                    </button>
                  </div>

                  <ul className="mt-2 space-y-1.5 text-[11px] leading-snug text-slate-300">
                    <li>
                      <strong className="text-sky-300">Lähdön reaktioaika:</strong> Korkea Fokus
                      terävöittää reaktioaikaa vihreään valoon (jopa{' '}
                      <strong className="text-white">-0,045 s</strong>), väsyneenä reaktio hidastuu.
                    </li>
                    <li>
                      <strong className="text-emerald-300">Vaihtokohta:</strong> Korkea Fokus
                      leventää kierrosmittarin vihreää vaihtoaluetta ja tekee täydellisestä
                      vaihdosta terävämmän.
                    </li>
                    <li>
                      <strong className="text-red-300">Kulutus:</strong> Kaikki ajaminen (kisat,
                      testivedot, E75-motari ja cruising) kuluttaa Fokusta.
                    </li>
                    <li className="text-slate-400">
                      <strong className="text-amber-300">Palautus:</strong> Sauna, grilli, olut,
                      nukkuminen, kahvi, ruoka ja BTi-lehti.
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Alcohol ban indicator */}
            {drivingBanAlcohol && (
              <div
                className="flex items-center gap-1 rounded-xl border-2 border-slate-950 bg-red-500 px-2 py-1 font-black text-white shadow-[2px_2px_0_#020617]"
                title="Ajo-esto: Nuku yö yli Kilpiäisten terassilla"
              >
                <Beer className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Ajo-esto</span>
              </div>
            )}

            {/* Quick Sleep Button whenever it's night or alcohol ban is active */}
            {(timeOfDay === 'night' || drivingBanAlcohol) && (
              <button
                type="button"
                onClick={() => sleepNextDay()}
                title="Yöjakso — mene nukkumaan seuraavaan aamuun (+15 % Fokus). Valvominen pudottaa Fokuksen 0 %:iin!"
                className="comic-btn flex h-9 animate-pulse items-center gap-1 rounded-xl bg-indigo-500 px-2.5 text-xs font-black text-white ring-2 ring-amber-300 hover:bg-indigo-400"
              >
                <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Nuku!</span>
              </button>
            )}

            {/* Persona-style Date, Time-of-Day & Calendar trigger */}
            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              title="Avaa Lahden Kesäkalenteri & tulevat tapahtumat"
              className="comic-btn flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-black"
              style={{ backgroundColor: todInfo.badgeBg, color: todInfo.badgeText }}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono">
                {dateInfo.fullLabel} • {todInfo.label}
              </span>
              {todayEvent && (
                <span className="inline-block h-2 w-2 rounded-full bg-red-600 ring-2 ring-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCalendarOpen(true)}
              title={`Kausi päättyy ${deadlineEndDate} (${daysLeftInSeason} pv jäljellä) • ${raceInSeason}/${division.racesPerSeason} kisaa ajettu`}
              className={`comic-btn flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-black ${
                daysLeftInSeason <= 2
                  ? 'bg-red-600 text-white'
                  : daysLeftInSeason <= 5
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-purple-600 text-white hover:bg-purple-500'
              }`}
            >
              <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{division.shortName}</span>
              <span className="font-mono text-[11px]">
                • {daysLeftInSeason === 0 ? 'VIIM. PV!' : `${daysLeftInSeason} pv`} ({raceInSeason}/{division.racesPerSeason})
              </span>
            </button>

            {/* Netti / Puhelin shortcut button */}
            <button
              type="button"
              onClick={() => setLocation(currentLocation === 'netti' ? 'map' : 'netti')}
              className={`comic-btn flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-black ${
                currentLocation === 'netti'
                  ? 'bg-sky-400 text-slate-950'
                  : 'bg-blue-600 text-white hover:bg-blue-500'
              }`}
              title="Naamakirja, roti.tori, verkkoauto.auto & verkkokaupat"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>Netti</span>
              {pendingDeliveries.length > 0 && (
                <span className="rounded-full bg-amber-400 px-1.5 text-[10px] font-black text-slate-950">
                  {pendingDeliveries.length}
                </span>
              )}
            </button>

            {/* Help / Guide button */}
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              aria-label="Avaa peliohjeet"
              title="Peliohjeet"
              className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-amber-300 hover:bg-amber-400 hover:text-slate-950"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Audio Mute */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Poista mykistys' : 'Mykistä äänet'}
              className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-red-400" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              )}
            </button>

            {/* New Career Reset */}
            <button
              type="button"
              onClick={() => resetDialogRef.current?.showModal()}
              aria-label="Aloita uusi ura"
              title="Uusi ura"
              className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-red-600 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Native <dialog> for New Career confirmation */}
      <dialog
        ref={resetDialogRef}
        aria-labelledby="reset-career-title"
        className="w-full max-w-sm rounded-2xl border-[3px] border-slate-950 bg-[#1c2333] p-0 text-slate-100 shadow-[6px_6px_0_#020617]"
      >
        <div className="p-5">
          <h1 id="reset-career-title" className="font-comic text-2xl text-amber-400">
            Aloitetaanko uusi ura?
          </h1>
          <p className="mt-2 text-sm text-slate-200">
            Kaikki autot, rahat, osat ja kausitilastot nollataan. Aloitat uudelleen 3 500 €
            budjetilla päivästä 1.
          </p>
          <form method="dialog" className="mt-5 flex justify-end gap-2.5">
            <button
              value="cancel"
              autoFocus
              className="comic-btn min-h-[44px] rounded-xl bg-slate-700 px-4 py-2 text-sm font-bold text-white hover:bg-slate-600"
            >
              Peruuta
            </button>
            <button
              value="confirm"
              onClick={() => resetCareer()}
              className="comic-btn min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-black text-white hover:bg-red-500"
            >
              Uusi ura!
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
