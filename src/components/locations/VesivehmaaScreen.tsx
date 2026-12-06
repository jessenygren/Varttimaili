import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CloudRain,
  Eye,
  Flag,
  Gauge,
  Moon,
  Sliders,
  Sparkles,
  Sun,
  Trophy,
  Zap,
} from 'lucide-react';
import { getCalendarDateInfo } from '../../data/calendar';
import { getCarModel } from '../../data/cars';
import { DIVISIONS } from '../../data/divisions';
import { WEATHER_DATA } from '../../data/world';
import { computeCarSpecs } from '../../engine/carSpecs';
import { checkDivisionEligibility } from '../../engine/carRating';
import { getCarBrokenReason, useGameStore } from '../../store/useGameStore';
import { CarClassBadge } from '../CarClassBadge';
import { PitTuningModal } from '../PitTuningModal';
import { RivalCarCardModal, RivalCardData } from '../RivalCarCardModal';
import { CarSideArt } from '../art/CarSideArt';
import { RivalAvatar } from '../art/RivalAvatar';
import { LocationShell } from './LocationShell';

export function VesivehmaaScreen() {
  const weather = useGameStore((s) => s.weather);
  const playerName = useGameStore((s) => s.playerName);
  const playerAvatar = useGameStore((s) => s.playerAvatar);
  const playerAvatarBg = useGameStore((s) => s.playerAvatarBg);
  const day = useGameStore((s) => s.day);
  const season = useGameStore((s) => s.season);
  const seasonEndDay = useGameStore((s) => s.seasonEndDay);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const raceInSeason = useGameStore((s) => s.raceInSeason);
  const playerPoints = useGameStore((s) => s.playerPoints);
  const playerSeasonWins = useGameStore((s) => s.playerSeasonWins);
  const trophies = useGameStore((s) => s.trophies);
  const rivals = useGameStore((s) => s.rivals);
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);
  const activeSideBet = useGameStore((s) => s.activeSideBet);
  const saunaBuffActive = useGameStore((s) => s.saunaBuffActive);
  const startSeasonRace = useGameStore((s) => s.startSeasonRace);
  const startTestRun = useGameStore((s) => s.startTestRun);
  const startSideBetRace = useGameStore((s) => s.startSideBetRace);
  const setLocation = useGameStore((s) => s.setLocation);
  const openKujalaRepair = useGameStore((s) => s.openKujalaRepair);
  const prestigeLevel = useGameStore((s) => s.prestigeLevel);
  const startNewGamePlusPrestige = useGameStore((s) => s.startNewGamePlusPrestige);

  const [pitOpen, setPitOpen] = useState(false);
  const [inspectRival, setInspectRival] = useState<RivalCardData | null>(null);

  const weatherInfo = WEATHER_DATA[weather];
  const div = DIVISIONS[divisionIndex] ?? DIVISIONS[0];
  const endDay = seasonEndDay || day + 20;
  const daysLeft = Math.max(0, endDay - day);
  const endDayLabel = getCalendarDateInfo(endDay).fullLabel;
  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const specs = activeCar ? computeCarSpecs(activeCar, weatherInfo) : null;
  const nextRival = rivals[raceInSeason % rivals.length];

  const standings = [
    {
      id: 'player',
      name: `${playerName} (Sinä)`,
      avatar: playerAvatar,
      avatarBg: playerAvatarBg,
      carName: activeModel ? activeModel.name : 'Ei autoa',
      points: playerPoints,
      wins: playerSeasonWins,
      isPlayer: true,
    },
    ...rivals.map((r) => ({
      id: r.id,
      name: r.name,
      avatar: r.avatar ?? ('lippalakki_takapiiska' as const),
      avatarBg: r.avatarBg ?? '#38bdf8',
      carName: r.carName,
      points: r.points,
      wins: r.wins,
      isPlayer: false,
    })),
  ].sort((a, b) => b.points - a.points || b.wins - a.wins);

  const brokenReason = getCarBrokenReason(activeCar, day);
  const eligibility = specs ? checkDivisionEligibility(specs, div) : null;
  const canRace =
    !drivingBanAlcohol &&
    activeCar !== null &&
    activeCar.fuel >= 4 &&
    brokenReason === null;
  const canSeasonRace = canRace && (eligibility?.allowed ?? false);

  return (
    <LocationShell
      title="Vesivehmaan lentokenttä"
      subtitle="Virallinen 402 metrin kiihdytysrata — Asikkala / Lahti"
      accentColor="#ef4444"
      sceneImage="/scenes/vesivehmaa.jpg"
    >
      {timeOfDay === 'night' && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-indigo-950/90 p-4 text-sm text-indigo-100">
          <div className="flex items-center gap-2.5">
            <Moon className="h-6 w-6 shrink-0 text-indigo-300" aria-hidden="true" />
            <div>
              <strong>On yö!</strong> Suositus: mene nukkumaan. Jos ajat yöllä nukkumatta, päivä
              vaihtuu aamuun ja <strong>Fokus tippuu 0 %:iin</strong> (reaktio- ja vaihtoajat
              kärsivät)!
            </div>
          </div>
          <button
            type="button"
            onClick={() => sleepNextDay()}
            className="comic-btn min-h-[44px] rounded-xl bg-indigo-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-indigo-300"
          >
            🌙 Nuku yö yli →
          </button>
        </div>
      )}
      {drivingBanAlcohol && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-red-950/90 p-4 text-sm text-red-100">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-400" aria-hidden="true" />
            <div>
              <strong>Ajo-esto (Otit olutta)!</strong> Kiitotielle ei ole asiaa tänään. Käy
              Kilpiäisten terassilla nukkumassa yö yli.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLocation('kilpiainen')}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            Kilpiäisiin →
          </button>
        </div>
      )}

      {brokenReason && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-red-950/90 p-4 text-sm text-red-100">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-6 w-6 shrink-0 text-red-400" aria-hidden="true" />
            <div>
              <strong>AJOKELVOTON — AUTO ON RIKKI!</strong> {brokenReason}
            </div>
          </div>
          <button
            type="button"
            onClick={() => openKujalaRepair()}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            Korjaa Kujalassa →
          </button>
        </div>
      )}

      {!activeCar && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-amber-950/80 p-4 text-sm text-amber-100">
          <div>
            <strong>Sinulla ei ole vielä autoa!</strong> Käy Launeen Autokaupassa hakemassa
            ensimmäinen rassi alle.
          </div>
          <button
            type="button"
            onClick={() => setLocation('laune')}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            Launeen Autokauppaan →
          </button>
        </div>
      )}

      {/* Weather + Division Hero Grid */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="comic-card p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-md border-2 border-slate-950 bg-sky-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
              Sää & Radan kunto
            </span>
            <span className="rounded-lg border-2 border-slate-950 bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
              {weatherInfo.tempC} °C
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-slate-950 bg-slate-800 shadow-[2px_2px_0_#020617]">
              {weather === 'sunny' && <Sun className="h-6 w-6 text-amber-400" />}
              {weather === 'cool_evening' && <Moon className="h-6 w-6 text-sky-400" />}
              {weather === 'windy_damp' && <CloudRain className="h-6 w-6 text-slate-300" />}
            </div>
            <div>
              <h2 className="text-base font-black text-white">{weatherInfo.label}</h2>
              <p className="text-xs text-slate-300">{weatherInfo.shortDesc}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="comic-panel px-3 py-2">
              <div className="text-slate-400">Radan pito</div>
              <div
                className={`font-mono font-black ${
                  weatherInfo.gripMultiplier >= 1 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {Math.round(weatherInfo.gripMultiplier * 100)} %
              </div>
            </div>
            <div className="comic-panel px-3 py-2">
              <div className="text-slate-400">Ilman tiheys / Teho</div>
              <div
                className={`font-mono font-black ${
                  weatherInfo.powerMultiplier > 1 ? 'text-sky-400' : 'text-slate-200'
                }`}
              >
                {weatherInfo.powerMultiplier > 1 ? '+3 % Turbo/Teho' : 'Normaali'}
              </div>
            </div>
          </div>
        </div>

        <div className="comic-card p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
              Kausi {season} • {div.shortName}
            </span>
            <span className="flex items-center gap-1 rounded-lg border-2 border-slate-950 bg-purple-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
              <Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {trophies} pokaalia
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-300">{div.description}</p>

          {/* Division Class & HP Regulation Strip */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-slate-950 bg-slate-950/80 px-3 py-1.5 text-xs">
            <span className="font-bold text-slate-300">
              {div.maxClass || div.maxHp ? (
                <>
                  Sarjarajoitus:{' '}
                  <strong className="text-amber-300">
                    Max luokka {div.maxClass ?? '—'} • Max {div.maxHp ?? '∞'} hv
                  </strong>
                </>
              ) : (
                <strong className="text-emerald-400">
                  🏁 AVOIN LUOKKA — Ei teho- tai luokkarajoitusta!
                </strong>
              )}
            </span>
            {specs && (
              <CarClassBadge
                carClass={specs.carClass}
                pi={specs.pi}
                size="xs"
                showHpPerTon={specs.hpPerTon}
              />
            )}
          </div>

          {/* Season Calendar Deadline Strip */}
          <div
            className={`mt-2.5 flex flex-wrap items-center justify-between gap-1.5 rounded-xl border-2 border-slate-950 px-3 py-1.5 text-xs font-bold ${
              daysLeft <= 3
                ? 'bg-red-600/90 text-white'
                : daysLeft <= 6
                  ? 'bg-amber-400/20 text-amber-200'
                  : 'bg-slate-900/90 text-slate-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
              <span>Kausi päättyy: {endDayLabel}</span>
            </span>
            <span className="font-mono font-black">
              {daysLeft === 0 ? 'VIIMEINEN PÄIVÄ!' : `${daysLeft} pv aikaa`}
            </span>
          </div>

          {activeCar && activeModel && specs ? (
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div className="comic-panel px-2.5 py-2">
                <div className="text-slate-400">Teho</div>
                <div className="font-mono font-black text-amber-400">{specs.hp} hv</div>
              </div>
              <div className="comic-panel px-2.5 py-2">
                <div className="text-slate-400">Arvio ET</div>
                <div className="font-mono font-black text-emerald-400">{specs.estimatedEt} s</div>
              </div>
              <div className="comic-panel px-2.5 py-2">
                <div className="text-slate-400">Kisa</div>
                <div className="font-mono font-black text-sky-400">
                  {raceInSeason + 1} / {div.racesPerSeason}
                </div>
              </div>
            </div>
          ) : (
            <div className="comic-panel mt-3 p-3 text-xs text-slate-400">
              Osta auto päästäksesi viivalle.
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {activeCar && (
              <button
                type="button"
                onClick={() => setPitOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-black text-amber-300 hover:bg-amber-500/25"
              >
                <Sliders className="h-4 w-4" />
                Varikkosäädöt (Pikasäätö)
              </button>
            )}
            {(divisionIndex >= DIVISIONS.length - 1 || trophies >= 1) && (
              <button
                type="button"
                onClick={() => startNewGamePlusPrestige()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-fuchsia-400/60 bg-fuchsia-500/20 px-3 py-2 text-xs font-black text-fuchsia-200 hover:bg-fuchsia-500/30"
              >
                <Sparkles className="h-4 w-4" />
                New Game+ Prestige {prestigeLevel + 1}
              </button>
            )}
          </div>

          {saunaBuffActive && null}
        </div>
      </div>

      {eligibility && !eligibility.allowed && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-orange-950/90 p-4 text-sm text-orange-100">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" aria-hidden="true" />
            <div>
              <strong>KATSASTUS HYLÄTTY ({div.shortName})!</strong> {eligibility.reason}{' '}
              <span className="text-xs text-orange-200/90">
                Laske ahtopainetta tai vaihda maltillisempi auto Sopenkorven tallissa. Testivedot,
                sivuvedot ja laittomat katukisat ovat täysin vapaita ilman tehorajoitusta!
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLocation('sopenkorpi')}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            Säädä Sopenkorvessa →
          </button>
        </div>
      )}

      {/* Race Launch Actions */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* Official Season Race with Rival Avatar & Car Art */}
        <div className="comic-card flex flex-col justify-between bg-gradient-to-br from-[#2a1724] via-[#1c2333] to-[#1c2333] p-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-red-500 px-2 py-0.5 text-[11px] font-black uppercase text-white">
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                Kausikisa {raceInSeason + 1} / {div.racesPerSeason}
              </span>
              <span className="font-mono text-xs font-black text-emerald-400">
                Voitto: +{div.winPrize.toLocaleString('fi-FI')} €
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <RivalAvatar
                archetype={nextRival.avatar ?? 'lippalakki_takapiiska'}
                bg={nextRival.avatarBg ?? '#f59e0b'}
                seed={nextRival.name}
                size={60}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-black text-white">{nextRival.name}</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setInspectRival({
                        driverName: nextRival.name,
                        tagline: nextRival.tagline,
                        carModelId: nextRival.carModelId ?? 'lada_1200l',
                        carName: nextRival.carName,
                        color: nextRival.color,
                        hp: nextRival.rivalHp ?? getCarModel(nextRival.carModelId ?? 'lada_1200l').baseHp,
                        targetEt: nextRival.targetEt,
                        targetTrapKmh: nextRival.targetTrapKmh,
                        tuningSummary: nextRival.rivalTuningSummary,
                      })
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2 py-1 text-[10px] font-black text-sky-300 hover:bg-sky-500/25"
                  >
                    <Eye className="h-3 w-3" /> Autokortti
                  </button>
                </div>
                <div className="text-xs font-bold text-amber-300">
                  {nextRival.carName} • ~{nextRival.targetEt.toFixed(2)} s
                </div>
                <p className="mt-0.5 text-[11px] italic text-slate-300">
                  &ldquo;{nextRival.tagline}&rdquo;
                </p>
              </div>
            </div>

            <div className="mt-2 flex justify-center rounded-xl border-2 border-slate-950 bg-slate-900/80 py-1">
              <CarSideArt
                modelId={nextRival.carModelId ?? 'lada_1200l'}
                color={nextRival.color}
                className="h-16 w-36"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!canSeasonRace}
            onClick={() => startSeasonRace()}
            className="comic-btn mt-4 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 font-comic text-xl tracking-wider text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            <Flag className="h-5 w-5" aria-hidden="true" />
            <span>
              {eligibility && !eligibility.allowed
                ? `YLITTÄÄ ${div.shortName.toUpperCase()} TEHORAJAN`
                : 'AJA KAUSIKISA (402 M • ⏱ +1 JAKSO)!'}
            </span>
          </button>
        </div>

        {/* Test Run & Optional Side-Bet */}
        <div className="flex flex-col gap-3">
          <div className="comic-card flex flex-1 flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-sky-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
                  <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                  Testiveto / Vapaa harjoitus
                </span>
                <span className="font-mono text-xs text-slate-400">Ei vaikuta sarjaan</span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                Testaa uusia säätöjä, kuminpolttoa ja vaihtokohtia kelloa vastaan. Pieni
                tsemppiraha onnistuneesta vedosta (+120 €).
              </p>
            </div>
            <button
              type="button"
              disabled={!canRace}
              onClick={() => startTestRun()}
              className="comic-btn mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              <span>Aloita testiveto</span>
            </button>
          </div>

          {activeSideBet && (
            <div className="comic-card bg-amber-950/50 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  Kilpiäisten kaverihaaste!
                </span>
                <span className="font-mono text-sm font-black text-emerald-400">
                  Panos: +{activeSideBet.stake} €
                </span>
              </div>
              <div className="mt-2.5 flex items-center gap-3">
                <RivalAvatar
                  archetype={activeSideBet.avatar ?? 'lippalakki_takapiiska'}
                  bg={activeSideBet.avatarBg ?? '#f59e0b'}
                  seed={activeSideBet.rivalName}
                  size={48}
                />
                <div>
                  <div className="text-sm font-black text-white">
                    {activeSideBet.rivalName} ({activeSideBet.carName})
                  </div>
                  <p className="text-xs italic text-amber-200/90">{activeSideBet.taunt}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={!canRace}
                onClick={() => startSideBetRace()}
                className="comic-btn mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
              >
                Ota haaste vastaan!
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sarjataulukko with Humorous Rival Avatars */}
      <div className="comic-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-comic text-xl tracking-wide text-amber-400">
            Sarjataulukko — {div.name}
          </h2>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Top 2 nousee
            </span>
            {divisionIndex > 0 && (
              <span className="flex items-center gap-1 text-red-400">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" /> Bottom 2 putoaa
              </span>
            )}
          </div>
        </div>

        <div
          role="region"
          aria-label="Divisioonan sarjataulukko"
          tabIndex={0}
          className="overflow-x-auto rounded-xl border-2 border-slate-950"
        >
          <table className="w-full min-w-[440px] border-collapse text-left text-sm">
            <thead className="bg-slate-950 text-xs uppercase text-slate-400">
              <tr>
                <th scope="col" className="px-3 py-2.5">
                  #
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Kuljettaja
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Auto
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Voitot
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Pisteet
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-950">
              {standings.map((row, idx) => {
                const rank = idx + 1;
                const isPromote = rank <= 2;
                const isRelegate = divisionIndex > 0 && rank >= standings.length - 1;
                return (
                  <tr
                    key={row.id}
                    className={
                      row.isPlayer
                        ? 'bg-amber-400/15 font-black text-amber-100'
                        : 'bg-[#181f2e] text-slate-100'
                    }
                  >
                    <td className="px-3 py-2 font-mono">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-slate-950 text-xs font-black ${
                          isPromote
                            ? 'bg-emerald-500 text-slate-950'
                            : isRelegate
                              ? 'bg-red-500 text-white'
                              : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {rank}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <RivalAvatar archetype={row.avatar} bg={row.avatarBg} seed={row.name} size={36} />
                        <span className="font-bold">{row.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs font-semibold text-slate-300">{row.carName}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold">{row.wins}</td>
                    <td className="px-3 py-2 text-right font-mono font-black text-amber-300">
                      {row.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <PitTuningModal open={pitOpen} onClose={() => setPitOpen(false)} />
      <RivalCarCardModal rival={inspectRival} onClose={() => setInspectRival(null)} />
    </LocationShell>
  );
}
