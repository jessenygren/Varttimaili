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
import { DATA_TRANSLATIONS_EN } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';
import { getCarBrokenReason, useGameStore } from '../../store/useGameStore';
import { WeatherType } from '../../types';
import { CarClassBadge } from '../CarClassBadge';
import { PitTuningModal } from '../PitTuningModal';
import { RivalCarCardModal, RivalCardData } from '../RivalCarCardModal';
import { CarSideArt } from '../art/CarSideArt';
import { RivalAvatar } from '../art/RivalAvatar';
import { LocationShell } from './LocationShell';

const WEATHER_EN: Record<WeatherType, { label: string; shortDesc: string }> = {
  sunny: {
    label: 'Sunnari (Dry)',
    shortDesc: 'Warm, dry tarmac with ideal traction for slicks.',
  },
  cool_evening: {
    label: 'Cool / Damp',
    shortDesc: 'Dense air (+3% power), but cool, tacky tarmac requires a careful burnout.',
  },
  windy_damp: {
    label: 'Rainy / Wet',
    shortDesc: 'Wet tarmac heavily penalizes slicks — street tires grip best right now!',
  },
};

const WEEKDAY_EN: Record<string, string> = {
  Ma: 'Mon',
  Ti: 'Tue',
  Ke: 'Wed',
  To: 'Thu',
  Pe: 'Fri',
  La: 'Sat',
  Su: 'Sun',
};

function translateBrokenReasonEn(reason: string): string {
  const repairMatch = reason.match(/^Auto on (.+)! Valmis (\d+) pv kuluttua \(Päivä (\d+)\)\.$/);
  if (repairMatch) {
    const where = repairMatch[1].includes('omassa tallissa') ? 'in your garage for repairs' : 'at Kujala repair shop';
    return `Car is ${where}! Ready in ${repairMatch[2]} d (Day ${repairMatch[3]}).`;
  }
  if (reason.startsWith('Korkeajänniteakku')) return 'High-voltage battery is damaged! Repair the battery pack at Kujala or in your garage before driving.';
  if (reason.startsWith('Invertteri')) return 'Inverter is fried! Repair the inverter before driving.';
  if (reason.startsWith('Sähkömoottori')) return 'Electric motor is burned out! Repair the motor before driving.';
  if (reason.startsWith('Konerikko')) return 'Engine failure! Repair the engine at Kujala or in your garage before driving.';
  if (reason.startsWith('Vaihdelaatikko')) return 'Gearbox is broken! Repair the gearbox at Kujala or in your garage before driving.';
  if (reason.startsWith('Perä')) return 'Differential is broken! Repair the differential at Kujala or in your garage before driving.';
  if (reason.startsWith('Renkaat')) return 'Tires are shredded / flat! Tires cannot be repaired — buy and fit a fresh set!';
  return reason;
}

export function VesivehmaaScreen() {
  const { tx, lang } = useI18n();
  const locale = lang === 'en' ? 'en-US' : 'fi-FI';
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

  const [pitOpen, setPitOpen] = useState(false);
  const [inspectRival, setInspectRival] = useState<RivalCardData | null>(null);

  const weatherInfo = WEATHER_DATA[weather];
  const weatherLabel = lang === 'en' ? WEATHER_EN[weather].label : weatherInfo.label;
  const weatherShortDesc = lang === 'en' ? WEATHER_EN[weather].shortDesc : weatherInfo.shortDesc;

  const div = DIVISIONS[divisionIndex] ?? DIVISIONS[0];
  const divName = lang === 'en' ? (DATA_TRANSLATIONS_EN[div.name] ?? div.name) : div.name;
  const divShortName = lang === 'en' ? (DATA_TRANSLATIONS_EN[div.shortName] ?? div.shortName) : div.shortName;
  const divDescription = lang === 'en' ? (DATA_TRANSLATIONS_EN[div.description] ?? div.description) : div.description;

  const endDay = seasonEndDay || day + 20;
  const daysLeft = Math.max(0, endDay - day);
  const endDateInfo = getCalendarDateInfo(endDay);
  const endDayLabel =
    lang === 'en'
      ? `${WEEKDAY_EN[endDateInfo.weekday] ?? endDateInfo.weekday} ${endDateInfo.dateLabel}`
      : endDateInfo.fullLabel;
  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const specs = activeCar ? computeCarSpecs(activeCar, weatherInfo) : null;
  const nextRival = rivals[raceInSeason % rivals.length];

  const standings = [
    {
      id: 'player',
      name: `${playerName} (${tx('Sinä', 'You')})`,
      avatar: playerAvatar,
      avatarBg: playerAvatarBg,
      carName: activeModel ? activeModel.name : tx('Ei autoa', 'No car'),
      points: playerPoints,
      wins: playerSeasonWins,
      isPlayer: true,
    },
    ...rivals.map((r) => ({
      id: r.id,
      name: r.name,
      avatar: r.avatar ?? ('lippalakki_takapiiska' as const),
      avatarBg: r.avatarBg ?? '#38bdf8',
      carName: r.carModelId ? getCarModel(r.carModelId).name : r.carName,
      points: r.points,
      wins: r.wins,
      isPlayer: false,
    })),
  ].sort((a, b) => b.points - a.points || b.wins - a.wins);

  const rawBrokenReason = getCarBrokenReason(activeCar, day);
  const brokenReason =
    rawBrokenReason && lang === 'en' ? translateBrokenReasonEn(rawBrokenReason) : rawBrokenReason;
  const eligibility = specs ? checkDivisionEligibility(specs, div) : null;
  const eligibilityReason = (() => {
    if (!eligibility || eligibility.allowed || !specs) return null;
    if (lang !== 'en') return eligibility.reason;
    const parts: string[] = [];
    if (eligibility.overClass && div.maxClass) {
      parts.push(`class ${specs.carClass} ${specs.pi}/10 exceeds limit ${div.maxClass}`);
    }
    if (eligibility.overHp && div.maxHp != null) {
      parts.push(`power ${specs.hp} hp exceeds limit ${div.maxHp} hp`);
    }
    return `Car fails ${divShortName} tech inspection: ${parts.join(' and ')}.`;
  })();
  const canRace =
    !drivingBanAlcohol &&
    activeCar !== null &&
    activeCar.fuel >= 4 &&
    rawBrokenReason === null;
  const canSeasonRace = canRace && (eligibility?.allowed ?? false);

  return (
    <LocationShell
      title={tx('Vesivehmaan lentokenttä', 'Vesivehmaa Airfield')}
      subtitle={tx(
        'Virallinen 402 metrin kiihdytysrata — Asikkala / Lahti',
        'Official 1/4-mile (402 m) drag strip — Asikkala / Lahti'
      )}
      accentColor="#ef4444"
      sceneImage="/scenes/vesivehmaa.jpg"
    >
      {timeOfDay === 'night' && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-indigo-950/90 p-4 text-sm text-indigo-100">
          <div className="flex items-center gap-2.5">
            <Moon className="h-6 w-6 shrink-0 text-indigo-300" aria-hidden="true" />
            <div>
              {lang === 'en' ? (
                <>
                  <strong>It’s nighttime!</strong> Recommendation: get some sleep. If you race at
                  night without sleeping, the day advances to morning and{' '}
                  <strong>Focus drops to 0%</strong> (reaction and shift times suffer)!
                </>
              ) : (
                <>
                  <strong>On yö!</strong> Suositus: mene nukkumaan. Jos ajat yöllä nukkumatta, päivä
                  vaihtuu aamuun ja <strong>Fokus tippuu 0 %:iin</strong> (reaktio- ja vaihtoajat
                  kärsivät)!
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => sleepNextDay()}
            className="comic-btn min-h-[44px] rounded-xl bg-indigo-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-indigo-300"
          >
            {tx('🌙 Nuku yö yli →', '🌙 Sleep Until Morning →')}
          </button>
        </div>
      )}
      {drivingBanAlcohol && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-red-950/90 p-4 text-sm text-red-100">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-400" aria-hidden="true" />
            <div>
              {lang === 'en' ? (
                <>
                  <strong>Driving Ban (You had a beer)!</strong> No racing on the strip today. Head
                  to Kilpiäinen Terrace to sleep it off.
                </>
              ) : (
                <>
                  <strong>Ajo-esto (Otit olutta)!</strong> Kiitotielle ei ole asiaa tänään. Käy
                  Kilpiäisten terassilla nukkumassa yö yli.
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLocation('kilpiainen')}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            {tx('Kilpiäisiin →', 'Go to Kilpiäinen →')}
          </button>
        </div>
      )}

      {brokenReason && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-red-950/90 p-4 text-sm text-red-100">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-6 w-6 shrink-0 text-red-400" aria-hidden="true" />
            <div>
              <strong>{tx('AJOKELVOTON — AUTO ON RIKKI!', 'NOT ROADWORTHY — CAR IS BROKEN!')}</strong>{' '}
              {brokenReason}
            </div>
          </div>
          <button
            type="button"
            onClick={() => openKujalaRepair()}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            {tx('Korjaa Kujalassa →', 'Repair at Kujala →')}
          </button>
        </div>
      )}

      {!activeCar && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-amber-950/80 p-4 text-sm text-amber-100">
          <div>
            {lang === 'en' ? (
              <>
                <strong>You don’t have a car yet!</strong> Visit Laune Car Dealership to pick up
                your first ride.
              </>
            ) : (
              <>
                <strong>Sinulla ei ole vielä autoa!</strong> Käy Launeen Autokaupassa hakemassa
                ensimmäinen rassi alle.
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setLocation('laune')}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            {tx('Launeen Autokauppaan →', 'Go to Laune Dealership →')}
          </button>
        </div>
      )}

      {/* Weather + Division Hero Grid */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="comic-card p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-md border-2 border-slate-950 bg-sky-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
              {tx('Sää & Radan kunto', 'Weather & Track Condition')}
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
              <h2 className="text-base font-black text-white">{weatherLabel}</h2>
              <p className="text-xs text-slate-300">{weatherShortDesc}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="comic-panel px-3 py-2">
              <div className="text-slate-400">{tx('Radan pito', 'Track Grip')}</div>
              <div
                className={`font-mono font-black ${
                  weatherInfo.gripMultiplier >= 1 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {Math.round(weatherInfo.gripMultiplier * 100)} %
              </div>
            </div>
            <div className="comic-panel px-3 py-2">
              <div className="text-slate-400">{tx('Ilman tiheys / Teho', 'Air Density / Power')}</div>
              <div
                className={`font-mono font-black ${
                  weatherInfo.powerMultiplier > 1 ? 'text-sky-400' : 'text-slate-200'
                }`}
              >
                {weatherInfo.powerMultiplier > 1
                  ? tx('+3 % Turbo/Teho', '+3% Turbo/Power')
                  : tx('Normaali', 'Normal')}
              </div>
            </div>
          </div>
        </div>

        <div className="comic-card p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
              {tx('Kausi', 'Season')} {season} • {divShortName}
            </span>
            <span className="flex items-center gap-1 rounded-lg border-2 border-slate-950 bg-purple-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
              <Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {trophies} {lang === 'en' ? (trophies === 1 ? 'trophy' : 'trophies') : 'pokaalia'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-300">{divDescription}</p>

          {/* Division Class & HP Regulation Strip */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-slate-950 bg-slate-950/80 px-3 py-1.5 text-xs">
            <span className="font-bold text-slate-300">
              {div.maxClass || div.maxHp ? (
                <>
                  {tx('Sarjarajoitus:', 'Series limit:')}{' '}
                  <strong className="text-amber-300">
                    {tx('Max luokka', 'Max class')} {div.maxClass ?? '—'} • Max {div.maxHp ?? '∞'}{' '}
                    {tx('hv', 'hp')}
                  </strong>
                </>
              ) : (
                <strong className="text-emerald-400">
                  {tx(
                    '🏁 AVOIN LUOKKA — Ei teho- tai luokkarajoitusta!',
                    '🏁 OPEN CLASS — No power or class limit!'
                  )}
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
              <span>
                {tx('Kausi päättyy:', 'Season ends:')} {endDayLabel}
              </span>
            </span>
            <span className="font-mono font-black">
              {daysLeft === 0
                ? tx('VIIMEINEN PÄIVÄ!', 'FINAL DAY!')
                : lang === 'en'
                  ? `${daysLeft} d left`
                  : `${daysLeft} pv aikaa`}
            </span>
          </div>

          {activeCar && activeModel && specs ? (
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div className="comic-panel px-2.5 py-2">
                <div className="text-slate-400">{tx('Teho', 'Power')}</div>
                <div className="font-mono font-black text-amber-400">
                  {specs.hp} {tx('hv', 'hp')}
                </div>
              </div>
              <div className="comic-panel px-2.5 py-2">
                <div className="text-slate-400">{tx('Arvio ET', 'Est. ET')}</div>
                <div className="font-mono font-black text-emerald-400">{specs.estimatedEt} s</div>
              </div>
              <div className="comic-panel px-2.5 py-2">
                <div className="text-slate-400">{tx('Kisa', 'Race')}</div>
                <div className="font-mono font-black text-sky-400">
                  {raceInSeason + 1} / {div.racesPerSeason}
                </div>
              </div>
            </div>
          ) : (
            <div className="comic-panel mt-3 p-3 text-xs text-slate-400">
              {tx('Osta auto päästäksesi viivalle.', 'Buy a car to line up at the strip.')}
            </div>
          )}

          {activeCar && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setPitOpen(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-black text-amber-300 hover:bg-amber-500/25"
              >
                <Sliders className="h-4 w-4" />
                {tx('Varikkosäädöt (Pikasäätö)', 'Pit Setup (Quick Tune)')}
              </button>
            </div>
          )}

          {saunaBuffActive && null}
        </div>
      </div>

      {eligibility && !eligibility.allowed && (
        <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-orange-950/90 p-4 text-sm text-orange-100">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" aria-hidden="true" />
            <div>
              <strong>
                {tx(`KATSASTUS HYLÄTTY (${divShortName})!`, `TECH INSPECTION FAILED (${divShortName})!`)}
              </strong>{' '}
              {eligibilityReason}{' '}
              <span className="text-xs text-orange-200/90">
                {tx(
                  'Laske ahtopainetta tai vaihda maltillisempi auto Sopenkorven tallissa. Testivedot, sivuvedot ja laittomat katukisat ovat täysin vapaita ilman tehorajoitusta!',
                  'Lower boost pressure or switch to a milder car in your Sopenkorpi garage. Test runs, side bets, and illegal street races have no power limits!'
                )}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLocation('sopenkorpi')}
            className="comic-btn min-h-[44px] rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
          >
            {tx('Säädä Sopenkorvessa →', 'Tune in Sopenkorpi →')}
          </button>
        </div>
      )}

      {/* Race Launch Actions */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* Official Season Race with Rival Avatar & Car Art — HIGHLIGHTED MAIN EVENT */}
        <div className="comic-card relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-amber-500/20 via-[#2a1724] to-[#1c2333] p-4 ring-2 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.22)]">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border-2 border-slate-950 bg-gradient-to-r from-amber-400 to-orange-500 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-950">
              <span>★ {tx('PÄÄTAPAHTUMA — SARJAN KISAKALENTERI', 'MAIN EVENT — CHAMPIONSHIP RACE')}</span>
              <span>{raceInSeason + 1} / {div.racesPerSeason}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-red-500 px-2 py-0.5 text-[11px] font-black uppercase text-white">
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Kausikisa', 'Season Race')} {raceInSeason + 1} / {div.racesPerSeason}
              </span>
              <span className="font-mono text-xs font-black text-emerald-400">
                {tx('Voitto:', 'Win:')} +{div.winPrize.toLocaleString(locale)} €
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
                        carName: nextRival.carModelId ? getCarModel(nextRival.carModelId).name : nextRival.carName,
                        color: nextRival.color,
                        hp: nextRival.rivalHp ?? getCarModel(nextRival.carModelId ?? 'lada_1200l').baseHp,
                        targetEt: nextRival.targetEt,
                        targetTrapKmh: nextRival.targetTrapKmh,
                        tuningSummary: nextRival.rivalTuningSummary,
                      })
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/15 px-2 py-1 text-[10px] font-black text-sky-300 hover:bg-sky-500/25"
                  >
                    <Eye className="h-3 w-3" /> {tx('Autokortti', 'Car Card')}
                  </button>
                </div>
                <div className="text-xs font-bold text-amber-300">
                  {nextRival.carModelId ? getCarModel(nextRival.carModelId).name : nextRival.carName} • ~{nextRival.targetEt.toFixed(2)} s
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
                ? tx(
                    `YLITTÄÄ ${divShortName.toUpperCase()} TEHORAJAN`,
                    `EXCEEDS ${divShortName.toUpperCase()} POWER LIMIT`
                  )
                : tx(
                    'AJA KAUSIKISA (402 M • ⏱ +1 JAKSO)!',
                    'START SEASON RACE (402 M • ⏱ +1 PERIOD)!'
                  )}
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
                  {tx('Testiveto / Vapaa harjoitus', 'Test Run / Free Practice')}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  {tx('Ei vaikuta sarjaan', 'No standings impact')}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                {tx(
                  'Testaa uusia säätöjä, kuminpolttoa ja vaihtokohtia kelloa vastaan. Pieni tsemppiraha onnistuneesta vedosta (+120 €).',
                  'Test new setups, burnouts, and shift points against the clock. Earns a small bonus for a clean pass (+120 €).'
                )}
              </p>
            </div>
            <button
              type="button"
              disabled={!canRace}
              onClick={() => startTestRun()}
              className="comic-btn mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              <span>{tx('Aloita testiveto', 'Start Test Run')}</span>
            </button>
          </div>

          {activeSideBet && (
            <div className="comic-card bg-amber-950/50 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-slate-950 bg-amber-400 px-2 py-0.5 text-[11px] font-black uppercase text-slate-950">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('Kilpiäisten kaverihaaste!', 'Kilpiäinen Side-Bet Challenge!')}
                </span>
                <span className="font-mono text-sm font-black text-emerald-400">
                  {tx('Panos:', 'Stake:')} +{activeSideBet.stake} €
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
                {tx('Ota haaste vastaan!', 'Accept Challenge!')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Standings with Humorous Rival Avatars */}
      <div className="comic-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-comic text-xl tracking-wide text-amber-400">
            {tx('Sarjataulukko', 'Standings')} — {divName}
          </h2>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />{' '}
              {tx('Top 2 nousee', 'Top 2 promoted')}
            </span>
            {divisionIndex > 0 && (
              <span className="flex items-center gap-1 text-red-400">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />{' '}
                {tx('Bottom 2 putoaa', 'Bottom 2 relegated')}
              </span>
            )}
          </div>
        </div>

        <div
          role="region"
          aria-label={tx('Divisioonan sarjataulukko', 'Division standings')}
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
                  {tx('Kuljettaja', 'Driver')}
                </th>
                <th scope="col" className="px-3 py-2.5">
                  {tx('Auto', 'Car')}
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  {tx('Voitot', 'Wins')}
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  {tx('Pisteet', 'Points')}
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
