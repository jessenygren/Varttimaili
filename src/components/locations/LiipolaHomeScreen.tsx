import {
  Bed,
  BookOpen,
  Calendar,
  Coffee,
  Flame,
  Globe,
  Package,
  Pizza,
  Utensils,
} from 'lucide-react';
import {
  getCalendarDateInfo,
  getNextUpcomingEvent,
  TIME_OF_DAY_INFO,
} from '../../data/calendar';
import { useGameStore } from '../../store/useGameStore';
import { LocationShell } from './LocationShell';

export function LiipolaHomeScreen() {
  const day = useGameStore((s) => s.day);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const fiilis = useGameStore((s) => s.fiilis);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const pendingDeliveries = useGameStore((s) => s.pendingDeliveries);
  const lastRumor = useGameStore((s) => s.lastRumor);
  const lastMagazineWeek = useGameStore((s) => s.lastMagazineWeek);
  const lastMagazineRewardText = useGameStore((s) => s.lastMagazineRewardText);
  const lastCoffeeDay = useGameStore((s) => s.lastCoffeeDay);
  const setLocation = useGameStore((s) => s.setLocation);
  const setCalendarOpen = useGameStore((s) => s.setCalendarOpen);
  const eatAtHome = useGameStore((s) => s.eatAtHome);
  const readCarMagazine = useGameStore((s) => s.readCarMagazine);
  const sleepNextDay = useGameStore((s) => s.sleepNextDay);

  const dateInfo = getCalendarDateInfo(day);
  const todInfo = TIME_OF_DAY_INFO[timeOfDay];
  const nextEv = getNextUpcomingEvent(day);

  const currentWeek = Math.floor((day - 1) / 7) + 1;
  const magazineAlreadyRead = lastMagazineWeek >= currentWeek;
  const coffeeAlreadyDrunk = lastCoffeeDay >= day;
  const nextMondayDay = currentWeek * 7 + 1;
  const daysUntilNextMag = Math.max(1, nextMondayDay - day);
  const nextMagDate = getCalendarDateInfo(nextMondayDay);

  return (
    <LocationShell
      title="Oma Kämppä — Liipola"
      subtitle="Liipolan kerrostaloyksiö — Tietokone, keittiö, seinäkalenteri & sänky"
      accentColor="#6366f1"
      sceneImage="/scenes/liipola.jpg"
    >
      {/* Top Status & Time of Day Strip */}
      <div className="comic-card flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-indigo-950/70 via-[#1c2333] to-slate-900 p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-md border-2 border-slate-950 px-2.5 py-0.5 text-xs font-black"
              style={{ backgroundColor: todInfo.badgeBg, color: todInfo.badgeText }}
            >
              {dateInfo.fullLabel} • {todInfo.label} ({todInfo.clock})
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border-2 border-slate-950 bg-slate-800 px-2 py-0.5 text-xs font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              Fokus {fiilis} %
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
            Oma rauha Liipolan mäellä. Selaa netistä osia ja käytettyjä autoja, syö kunnolla,
            kurkkaa kalenterista tulevat kisatapahtumat tai käy nukkumaan!
          </p>
        </div>

        <button
          type="button"
          onClick={() => sleepNextDay()}
          className="comic-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-black text-white hover:bg-indigo-400"
        >
          <Bed className="h-5 w-5" aria-hidden="true" />
          <span>{drivingBanAlcohol ? 'Nuku krapula pois → Aamu' : 'Nuku aamuun'}</span>
        </button>
      </div>

      {/* Apartment Activity Cards */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* 1. Computer Desk -> Netti */}
        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-sky-400">
                <Globe className="h-5 w-5" aria-hidden="true" />
                Tietokonepöytä (Netti)
              </h2>
              {pendingDeliveries.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border-2 border-slate-950 bg-emerald-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                  <Package className="h-3 w-3" aria-hidden="true" />
                  {pendingDeliveries.length} pakettia tulossa
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Avaa <strong>LAHTI-NETTI 2000</strong>: selaa <em>Naamakirja — Marketplace</em>,{' '}
              <em>roti.tori</em>, ulkomaiset virityskaupat (<em>JDM-Parts.jp</em>,{' '}
              <em>PeakDragUSA</em>, <em>AutobahnTuning.de</em>) sekä <em>verkkoauto.auto</em>!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLocation('netti')}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300"
          >
            Avaa tietokone & Netti →
          </button>
        </div>

        {/* 2. Wall Calendar -> Persona Events */}
        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-amber-400">
              <Calendar className="h-5 w-5" aria-hidden="true" />
              Seinäkalenteri & Tulevat Eventit
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {nextEv.daysUntil === 0 ? (
                <>
                  <strong className="text-emerald-400">TÄNÄÄN:</strong> {nextEv.event.title} —{' '}
                  {nextEv.event.description}
                </>
              ) : (
                <>
                  Seuraava tapahtuma{' '}
                  <strong className="text-amber-300">{nextEv.daysUntil} pv päästä</strong>:{' '}
                  <strong>{nextEv.event.title}</strong> ({nextEv.event.locationLabel}).
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            Avaa Lahden Kesäkalenteri
          </button>
        </div>

        {/* 3. Kitchen -> Eat & Coffee */}
        <div className="comic-card p-4">
          <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-orange-400">
            <Utensils className="h-5 w-5" aria-hidden="true" />
            Keittiö — Syö & Keitä kahvit
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Tyhjällä mahalla ei voi vaihtaa tarkasti. Pidä kuskin Fokus korkealla!
          </p>
          <div className="mt-3 space-y-2">
            <button
              type="button"
              disabled={coffeeAlreadyDrunk}
              onClick={() => eatAtHome('coffee')}
              className="comic-btn flex min-h-[44px] w-full items-center justify-between rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700 disabled:opacity-50"
            >
              <span className="flex items-center gap-2">
                <Coffee className="h-4 w-4 text-amber-400" aria-hidden="true" />
                {coffeeAlreadyDrunk
                  ? 'Talli Mokka juotu tänään (1 / päivä)'
                  : 'Talli Mokka (+12 % Fokus • 1 / päivä)'}
              </span>
              <span
                className={`font-mono ${
                  coffeeAlreadyDrunk ? 'text-slate-400' : 'text-emerald-400'
                }`}
              >
                {coffeeAlreadyDrunk ? 'Huomenna' : 'Ilmainen'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => eatAtHome('pizza')}
              className="comic-btn flex min-h-[44px] w-full items-center justify-between rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-700"
            >
              <span className="flex items-center gap-2">
                <Pizza className="h-4 w-4 text-orange-400" aria-hidden="true" />
                Mikropizza (+28 % Fokus • ⏱ +1 jakso)
              </span>
              <span className="font-mono text-amber-400">15 €</span>
            </button>

            <button
              type="button"
              onClick={() => eatAtHome('steak')}
              className="comic-btn flex min-h-[44px] w-full items-center justify-between rounded-xl bg-orange-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-orange-300"
            >
              <span className="flex items-center gap-2">
                <Utensils className="h-4 w-4" aria-hidden="true" />
                Kunnon pihvi (Fokus 100 % • ⏱ +1 jakso)
              </span>
              <span className="font-mono">35 €</span>
            </button>
          </div>
        </div>

        {/* 4. Couch -> Weekly Car Magazine (Once per week!) */}
        <div
          className={`comic-card flex flex-col justify-between p-4 transition ${
            magazineAlreadyRead ? 'opacity-65 grayscale-[40%]' : ''
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-comic text-2xl tracking-wide text-emerald-400">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                Viikon Autolehti (BTi / Kasi-Pörinä)
              </h2>
              <span
                className={`rounded-md border-2 border-slate-950 px-2 py-0.5 text-[10px] font-black uppercase ${
                  magazineAlreadyRead
                    ? 'bg-slate-700 text-slate-300'
                    : 'bg-emerald-400 text-slate-950'
                }`}
              >
                {magazineAlreadyRead ? 'Luettu' : `Viikko ${currentWeek} UUSI!`}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Ilmestyy <strong>kerran viikossa maanantaisin</strong>! Sisältää aina arvokkaan
              edun (esim. Kujalan -25 % kuponki, ilmainen täystankkaus Essolla, erikoishaaste tai
              Pro-fokus).
            </p>
            {lastMagazineRewardText && (
              <div className="comic-panel mt-2.5 p-2.5 text-xs font-bold text-emerald-300">
                {lastMagazineRewardText}
              </div>
            )}
            {lastRumor && (
              <div className="comic-panel mt-2 p-2.5 text-xs italic text-amber-200">
                &ldquo;{lastRumor}&rdquo;
              </div>
            )}
          </div>

          <div className="mt-4">
            {magazineAlreadyRead && (
              <div className="mb-2 text-center font-mono text-[11px] font-bold text-slate-400">
                Seuraava numero ilmestyy: {nextMagDate.fullLabel} ({daysUntilNextMag} pv päästä)
              </div>
            )}
            <button
              type="button"
              disabled={magazineAlreadyRead}
              onClick={() => readCarMagazine()}
              className="comic-btn min-h-[46px] w-full rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-400"
            >
              {magazineAlreadyRead
                ? `Luettu tällä viikolla (Aukeaa ${nextMagDate.fullLabel})`
                : 'Lue viikon numero (⏱ +1 jakso • Lahja!)'}
            </button>
          </div>
        </div>
      </div>
    </LocationShell>
  );
}
