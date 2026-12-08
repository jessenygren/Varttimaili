import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Flame,
  Fuel,
  Handshake,
  Package,
  Wrench,
  Zap,
} from 'lucide-react';
import { getCarModel } from '../../data/cars';
import { getCityById, getWeeklyCourierOffers } from '../../data/e75Route';
import { FUEL_GRADES } from '../../data/parts';
import { SPONSORS } from '../../data/world';
import { computeCarSpecs } from '../../engine/carSpecs';
import { DATA_TRANSLATIONS_EN } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';
import { getCarBrokenReason, useGameStore } from '../../store/useGameStore';
import { FuelGrade } from '../../types';
import { LocationShell } from './LocationShell';

const CARGO_TITLES_EN: Record<string, string> = {
  jarvenpaa: 'Gasket kit & spark plugs',
  kerava: 'Rush-delivery clutch kit',
  vantaa: 'Air-freight tuning parts parcel',
  helsinki: 'Express courier to Harbour paddock',
  heinola: 'Express drop-off at Tähtihovi ramp',
  jyvaskyla: 'Rally team spare parts crate',
  aanekoski: 'Urgent machine-shop cylinder head',
  viitasaari: 'Race fuel additive crate',
  oulu: 'Northern drag team turbo kit',
  kemi: 'Sea Lapland custom drivetrain',
  rovaniemi: 'Arctic Circle VIP express courier (E75 terminus)',
};

const SPONSORS_EN: Record<string, { name: string; tagline: string }> = {
  penas_romu: {
    name: 'Zip-Tie & Duct Tape Ltd.',
    tagline: '"If a zip-tie won’t hold it, you didn’t use enough zip-ties."',
  },
  lahden_konepaja: {
    name: 'Head Gasket Clinic',
    tagline: '"White smoke from the exhaust just means a fresh gasket is on order."',
  },
  liipola_kebu_turbo: {
    name: 'Liipola Kebab & Turbo',
    tagline: '"Garlic kebab roll and 1.8 bar of boost — burns at both ends!"',
  },
  salpausselan_renkaat: {
    name: 'Angle Grinder & Cut-Spring Motorsport',
    tagline: '"Why buy expensive coilovers when you can chop two coils off the springs?"',
  },
  moysan_grilli_motorsport: {
    name: 'Fuzzy Dice & Air Freshener Racing',
    tagline: '"One vanilla tree adds +5 hp; ten trees cover the smell of a burnt clutch."',
  },
  nordic_nitro: {
    name: 'Inspector’s Nightmare Ltd.',
    tagline: '"Failed emissions, noise, and brakes — but flies down the straight!"',
  },
  paijat_power: {
    name: 'Missing 10mm Socket Engineering',
    tagline: '"Still searching for our lost 10mm socket since 1998. Proud Pro Mod supporter."',
  },
  kiertorata_corp: {
    name: 'Oil Pan in Orbit Corp.',
    tagline: '"When a piston sees daylight for the first time, you know the boost was right."',
  },
};

function translateBrokenReasonEn(reason: string): string {
  const repairMatch = reason.match(/^Auto on (.+)! Valmis (\d+) pv kuluttua \(Päivä (\d+)\)\.$/);
  if (repairMatch) {
    const where = repairMatch[1].includes('omassa tallissa') ? 'in your garage for repairs' : 'at Kujala repair shop';
    return `Car is ${where}! Ready in ${repairMatch[2]} d (Day ${repairMatch[3]}).`;
  }
  if (reason.startsWith('Korkeajänniteakku')) return 'High-voltage battery is damaged';
  if (reason.startsWith('Invertteri')) return 'Inverter is fried';
  if (reason.startsWith('Sähkömoottori')) return 'Electric motor is burned out';
  if (reason.startsWith('Konerikko')) return 'Engine is blown';
  if (reason.startsWith('Vaihdelaatikko')) return 'Gearbox is broken';
  if (reason.startsWith('Perä')) return 'Differential is broken';
  if (reason.startsWith('Renkaat')) return 'Tires are shredded / flat';
  return reason;
}

export function MoysaEssoScreen() {
  const { tx, lang } = useI18n();
  const locale = lang === 'en' ? 'en-US' : 'fi-FI';
  const cars = useGameStore((s) => s.cars);
  const activeCarId = useGameStore((s) => s.activeCarId);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const day = useGameStore((s) => s.day);
  const lastCourierWeek = useGameStore((s) => s.lastCourierWeek);
  const activeSponsor = useGameStore((s) => s.activeSponsor);
  const activeCourierCityId = useGameStore((s) => s.activeCourierCityId);
  const drivingBanAlcohol = useGameStore((s) => s.drivingBanAlcohol);
  const magazineCoupon = useGameStore((s) => s.magazineCoupon);
  const refuelCar = useGameStore((s) => s.refuelCar);
  const refillNos = useGameStore((s) => s.refillNos);
  const signSponsor = useGameStore((s) => s.signSponsor);
  const doSideShiftWork = useGameStore((s) => s.doSideShiftWork);
  const acceptCourierJob = useGameStore((s) => s.acceptCourierJob);
  const cancelCourierJob = useGameStore((s) => s.cancelCourierJob);
  const setLocation = useGameStore((s) => s.setLocation);

  const activeCar = cars.find((c) => c.instanceId === activeCarId) ?? null;
  const activeModel = activeCar ? getCarModel(activeCar.modelId) : null;
  const activeCourierCity = activeCourierCityId ? getCityById(activeCourierCityId) : null;
  const currentWeek = Math.floor((day - 1) / 7) + 1;
  const courierDoneThisWeek = lastCourierWeek >= currentWeek;
  const weeklyOffers = getWeeklyCourierOffers(currentWeek, divisionIndex);
  const rawBrokenReason = getCarBrokenReason(activeCar);
  const brokenReason =
    rawBrokenReason && lang === 'en' ? translateBrokenReasonEn(rawBrokenReason) : rawBrokenReason;

  const handleLaunchCourier = (cityId: string) => {
    if (courierDoneThisWeek) {
      acceptCourierJob(cityId);
      return;
    }
    const city = getCityById(cityId);
    if (!city || divisionIndex < city.minDivisionIndex) {
      acceptCourierJob(cityId);
      return;
    }
    acceptCourierJob(cityId);
    if (!activeCar) {
      useGameStore.setState({
        toastMessage: tx(
          'Keikka otettu! Osta ensin auto ennen kuin lähdet Motarille.',
          'Job accepted! Buy a car first before heading onto Highway E75.'
        ),
      });
      return;
    }
    if (drivingBanAlcohol) {
      useGameStore.setState({
        toastMessage: tx(
          'Keikka otettu! Nuku ensin ajo-esto pois ennen Motarille lähtöä.',
          'Job accepted! Sleep off your driving ban before heading onto Highway E75.'
        ),
      });
      return;
    }
    if (brokenReason) {
      useGameStore.setState({
        toastMessage: tx(
          `Keikka otettu! Korjaa auto (${brokenReason}) ennen Motarille lähtöä.`,
          `Job accepted! Repair your car (${brokenReason}) before heading onto Highway E75.`
        ),
      });
      return;
    }
    setLocation('e75');
  };

  const fuelGrades: FuelGrade[] = ['98E5', 'E85', 'DIESEL', 'NITRO'];
  const activeSpecs = activeCar ? computeCarSpecs(activeCar) : null;
  const localizeFuel = (text: string) =>
    lang === 'en' ? (DATA_TRANSLATIONS_EN[text] ?? text) : text;

  return (
    <LocationShell
      title="Möysän PREsso"
      subtitle={tx(
        'Legendaarinen huoltamo — Tankkaus, NOS-täyttö, sponsorit & iltakeikat',
        'Legendary service station — Fuel, NOS refills, sponsors & side jobs'
      )}
      accentColor="#10b981"
      sceneImage="/scenes/moysa.jpg"
    >
      {/* Fueling Section */}
      {magazineCoupon === 'free_fuel' && (
        <div className="comic-card bg-emerald-950/60 px-4 py-2.5 text-xs font-black text-emerald-300">
          {tx(
            '⛽ AUTOLEHDEN KUPONKI AKTIIVINEN: Seuraava tankkaus (myös E85 & Nitrometaani) on ILMAINEN (0 €)!',
            '⛽ MAGAZINE COUPON ACTIVE: Your next fill-up (including E85 & Nitromethane) is FREE (0 €)!'
          )}
        </div>
      )}

      <section className="comic-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-comic text-xl tracking-wide text-emerald-400">
            {activeModel?.engineType === 'electric' ? (
              <>
                <Zap className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <span className="text-sky-400">
                  {tx('Möysän Pikalaturi (HPC 350 kW)', 'Möysä Fast Tsaartseri (HPC 350 kW)')}
                </span>
              </>
            ) : (
              <>
                <Fuel className="h-5 w-5" aria-hidden="true" />
                {tx('Tankkauspistooli', 'Fuel Pump')}
              </>
            )}
          </h2>
          {activeCar && activeModel && (
            <div className="font-mono text-xs font-bold text-slate-200">
              {activeModel.engineType === 'electric' ? (
                <>
                  {tx('Akku:', 'Battery:')}{' '}
                  <strong className="text-sky-400">
                    {activeCar.fuel.toFixed(1)} / {activeModel.fuelCapacity} kWh (
                    {Math.round((activeCar.fuel / activeModel.fuelCapacity) * 100)} %)
                  </strong>
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border border-slate-950 px-2 py-0.5 text-[10px] font-black uppercase ${
                      activeSpecs?.isDiesel
                        ? 'bg-slate-950 text-amber-300'
                        : 'bg-emerald-500 text-slate-950'
                    }`}
                  >
                    {activeSpecs?.isDiesel
                      ? tx('🛢️ DIESEL-AUTO', '🛢️ DIESEL CAR')
                      : tx('⛽ BENSA-AUTO', '⛽ PETROL CAR')}
                  </span>
                  <span>
                    {tx('Tankissa:', 'In tank:')}{' '}
                    <strong className={activeSpecs?.wrongFuel ? 'text-red-400' : 'text-emerald-400'}>
                      {activeCar.fuel.toFixed(1)} / {activeModel.fuelCapacity} L
                    </strong>{' '}
                    ({localizeFuel(FUEL_GRADES[activeCar.fuelGrade]?.name ?? activeCar.fuelGrade)})
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {!activeCar || !activeModel ? (
          <p className="mt-3 text-sm text-slate-300">
            {tx(
              'Sinulla ei ole aktiivista autoa tankattavana tai ladattavana. Käy ensin Launeen Autokaupassa.',
              'You don’t have an active car to refuel or charge. Visit Laune Car Dealership first.'
            )}
          </p>
        ) : activeModel.engineType === 'electric' ? (
          <div className="mt-3 space-y-3">
            <div className="comic-panel flex flex-col justify-between gap-3 bg-gradient-to-r from-sky-950/70 to-slate-900 p-4 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-slate-950 bg-sky-400 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950">
                    {tx('⚡ 350 kW DC Pikalataus', '⚡ 350 kW DC Fast Charge')}
                  </span>
                  <span className="font-mono text-xs font-black text-amber-300">0.35 €/kWh</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-200">
                  {lang === 'en' ? (
                    <>
                      Electric cars have no fuel tank or clutch — charging is cheap, but plugging in
                      always takes <strong>one time period (⏱ +1 period)</strong>!
                    </>
                  ) : (
                    <>
                      Sähköautossa ei ole polttoainetankkia eikä kytkintä — lataus on edullista, mutta
                      lataaminen vie aina <strong>yhden vuorokaudenajan (⏱ +1 jakso)</strong>!
                    </>
                  )}
                </p>
                <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full border-2 border-slate-950 bg-slate-950">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                    style={{
                      width: `${Math.min(100, Math.round((activeCar.fuel / activeModel.fuelCapacity) * 100))}%`,
                    }}
                  />
                </div>
              </div>
              <div className="flex shrink-0 gap-2 sm:flex-col">
                {(() => {
                  const missingKwh = Math.max(0, activeModel.fuelCapacity - activeCar.fuel);
                  const charge20 = Math.min(20, missingKwh);
                  const cost20 =
                    magazineCoupon === 'free_fuel' ? 0 : Math.max(2, Math.round(charge20 * 0.35));
                  const fullCost =
                    magazineCoupon === 'free_fuel' ? 0 : Math.max(2, Math.round(missingKwh * 0.35));
                  return (
                    <>
                      <button
                        type="button"
                        disabled={missingKwh < 0.5}
                        onClick={() => refuelCar('98E5', 20)}
                        className="comic-btn min-h-[44px] flex-1 rounded-xl bg-slate-700 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-600 disabled:opacity-40"
                      >
                        +20 kWh ({cost20} € • ⏱ +1 {tx('jakso', 'period')})
                      </button>
                      <button
                        type="button"
                        disabled={missingKwh < 0.5}
                        onClick={() => refuelCar('98E5', activeModel.fuelCapacity)}
                        className="comic-btn min-h-[44px] flex-1 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {tx('Lataa 100 %', 'Charge to 100%')} ({fullCost} € • ⏱ +1{' '}
                        {tx('jakso', 'period')})
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {fuelGrades.map((grade) => {
              const info = FUEL_GRADES[grade];
              const isCurrent = activeCar.fuelGrade === grade;
              const missingLiters = isCurrent
                ? Math.max(0, activeModel.fuelCapacity - activeCar.fuel)
                : activeModel.fuelCapacity;
              const fullCost = Math.max(5, Math.round(missingLiters * info.pricePerLiter));
              const cost15 = Math.max(
                5,
                Math.round(Math.min(15, activeModel.fuelCapacity) * info.pricePerLiter)
              );

              return (
                <div
                  key={grade}
                  className={`comic-panel flex flex-col justify-between p-3.5 ${
                    isCurrent ? 'ring-2 ring-emerald-400' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-black text-white">{localizeFuel(info.name)}</span>
                      <span className="font-mono text-xs font-black text-amber-400">
                        {info.pricePerLiter.toFixed(2)} €/L
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{localizeFuel(info.desc)}</p>
                    {!isCurrent && (
                      <p className="mt-1 text-[11px] text-slate-400">
                        {tx(
                          'Laadun vaihto tyhjentää vanhan polttoaineen tankista.',
                          'Switching fuel grade drains the old fuel from your tank.'
                        )}
                      </p>
                    )}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => refuelCar(grade, 15)}
                      className="comic-btn min-h-[44px] flex-1 rounded-xl bg-slate-700 px-2.5 py-2 text-xs font-black text-white hover:bg-slate-600"
                    >
                      +15 L ({cost15} €)
                    </button>
                    <button
                      type="button"
                      disabled={isCurrent && missingLiters < 0.5}
                      onClick={() => refuelCar(grade, activeModel.fuelCapacity)}
                      className="comic-btn min-h-[44px] flex-1 rounded-xl bg-emerald-400 px-2.5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {tx('Täyteen', 'Fill Up')} ({fullCost} €)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* NOS Refill + Soft-Lock Protection Side Shift */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="comic-card flex flex-col justify-between p-4">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-xl tracking-wide text-sky-400">
              <Flame className="h-5 w-5" aria-hidden="true" />
              {tx('Ilokaasun täyttö (NOS)', 'Nitrous Refill (NOS)')}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {activeModel?.engineType === 'electric'
                ? tx(
                    'Sähköautossa ei ole polttomoottoria eikä ilokaasujärjestelmää (NOS).',
                    'Electric cars have no combustion engine or nitrous oxide (NOS) system.'
                  )
                : activeCar && activeCar.parts.nos !== 'none'
                  ? tx(
                      `Pullon paine nyt: ${activeCar.nosBottles} %. Täysi pullo antaa lisäpotkua suoralle.`,
                      `Current bottle pressure: ${activeCar.nosBottles}%. A full bottle gives extra kick down the straight.`
                    )
                  : tx(
                      'Aktiivisessa autossa ei ole vielä ilokaasujärjestelmää (asennettavissa Kujala Tuning Shopissa).',
                      'Your active car does not have a nitrous system yet (available at Kujala Tuning Shop).'
                    )}
            </p>
          </div>
          <button
            type="button"
            disabled={!activeCar || activeCar.parts.nos === 'none' || activeCar.nosBottles >= 100}
            onClick={() => refillNos()}
            className="comic-btn mt-4 min-h-[46px] w-full rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500"
          >
            {tx('Täytä NOS-pullo (180 €)', 'Refill NOS Bottle (180 €)')}
          </button>
        </div>

        <div className="comic-card flex flex-col justify-between bg-amber-950/35 p-4">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-xl tracking-wide text-amber-400">
              <Wrench className="h-5 w-5" aria-hidden="true" />
              {tx('PREsson iltavuoro / Renkaanvaihtokeikka', 'PREsso Evening Shift / Tire-Change Gig')}
            </h2>
            <p className="mt-1 text-xs text-slate-200">
              {lang === 'en' ? (
                <>
                  Out of cash or blew an engine? Pull a shift in the PREsso service bay — earn instant
                  pay (uses 1 day). You’ll never get soft-locked!
                </>
              ) : (
                <>
                  Kassa tyhjä tai kone pamahti? Auta PREsson huoltohallissa iltavuoro — tienaat heti{' '}
                  <strong className="text-emerald-400">+100 €</strong> (kuluttaa 1 päivän). Et jää
                  koskaan jumiin!
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => doSideShiftWork()}
            className="comic-btn mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <span>
              {tx(
                'Tee Tuplavuoro (+300 € • Koko päivä • Fokus 0 %)',
                'Work Double Shift (+300 € • Full Day • Focus 0%)'
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Esson ilmoitustaulu — Viikon 2 avointa E75-kuriirikeikkaa (1×/viikko) */}
      <section className="comic-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-xl tracking-wide text-emerald-400">
              <Package className="h-5 w-5" aria-hidden="true" />
              {tx(
                'PREsson ilmoitustaulu — Viikon kuriirikeikat (1 / viikko)',
                'PREsso Notice Board — Weekly Courier Jobs (1 / week)'
              )}
            </h2>
            <p className="text-xs text-slate-300">
              {lang === 'en' ? (
                <>
                  Every week 2 express deliveries are posted for Highway E75. You can run{' '}
                  <strong className="text-white">one courier job per week</strong> — the board
                  refreshes every Monday!
                </>
              ) : (
                <>
                  Joka viikko tarjolla on 2 avointa pikakuljetusta Nelostielle (E75). Voit ajaa{' '}
                  <strong className="text-white">yhden keikan viikossa</strong> — lista päivittyy
                  maanantaisin!
                </>
              )}
            </p>
          </div>
          {activeCourierCity && !courierDoneThisWeek && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border-2 border-slate-950 bg-emerald-400 px-2.5 py-1 text-xs font-black text-slate-950">
                {tx('Aktiivinen:', 'Active:')} {activeCourierCity.name} (
                {activeCourierCity.rewardEur.toLocaleString(locale)} €)
              </span>
              <button
                type="button"
                onClick={() => handleLaunchCourier(activeCourierCity.id)}
                className="comic-btn rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-black text-slate-950 hover:bg-amber-300"
              >
                {tx('Motarille →', 'Hit Highway E75 →')}
              </button>
              <button
                type="button"
                onClick={() => cancelCourierJob()}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-bold text-slate-300 hover:bg-slate-700"
              >
                {tx('Peru', 'Cancel')}
              </button>
            </div>
          )}
        </div>

        {courierDoneThisWeek ? (
          <div className="comic-panel mt-3 flex items-center justify-between gap-3 bg-emerald-950/40 p-3.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                {tx(
                  `Viikon ${currentWeek} kuriirikeikka on jo ajettu! Uudet 2 keikkaa ilmestyvät ilmoitustaululle ensi maanantaina (Viikko ${currentWeek + 1}).`,
                  `Week ${currentWeek} courier job already completed! 2 fresh deliveries will appear on the board next Monday (Week ${currentWeek + 1}).`
                )}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {weeklyOffers.map((city) => {
              const isSelected = activeCourierCityId === city.id;
              const isNorth = city.direction === 'north';
              return (
                <div
                  key={city.id}
                  className={`comic-panel flex flex-col justify-between gap-3 p-3.5 ${
                    isSelected ? 'ring-2 ring-emerald-400' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border border-slate-950 px-2 py-0.5 text-[10px] font-black uppercase text-slate-950 ${
                          isNorth ? 'bg-amber-400' : 'bg-sky-400'
                        }`}
                      >
                        {isNorth ? (
                          <ArrowUp className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="h-3 w-3" aria-hidden="true" />
                        )}
                        {isNorth ? tx('Pohjoiseen', 'Northbound') : tx('Etelään', 'Southbound')}
                      </span>
                      <span className="font-mono text-xs font-black text-slate-300">
                        {city.distanceKm} km
                      </span>
                    </div>

                    <h3 className="mt-2 font-comic text-2xl tracking-wide text-white">
                      {city.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {lang === 'en' ? (CARGO_TITLES_EN[city.id] ?? city.cargoTitle) : city.cargoTitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchCourier(city.id)}
                    className={`comic-btn min-h-[44px] w-full rounded-xl px-3 py-2 font-mono text-xs font-black text-slate-950 ${
                      isNorth
                        ? 'bg-emerald-400 hover:bg-emerald-300'
                        : 'bg-sky-400 hover:bg-sky-300'
                    }`}
                  >
                    {tx('Ota keikka:', 'Take Job:')} {city.rewardEur.toLocaleString(locale)} € →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Esson baari & Ilmoitustaulu (Sponsors) */}
      <section className="comic-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-comic text-xl tracking-wide text-amber-400">
              <Handshake className="h-5 w-5" aria-hidden="true" />
              {tx('PREsson baari & Ilmoitustaulu — Sponsorit', 'PREsso Diner & Notice Board — Sponsors')}
            </h2>
            <p className="text-xs text-slate-300">
              {tx(
                'Sponsori maksaa osallistumisrahaa ja voittobonusta jokaisesta kausikisasta!',
                'Sponsors pay an appearance stipend and a win bonus for every season race!'
              )}
            </p>
          </div>
          {activeSponsor && (
            <span className="rounded-lg border-2 border-slate-950 bg-emerald-400 px-3 py-1 text-xs font-black text-slate-950">
              {tx(
                `Voimassa: ${activeSponsor.racesRemaining} kisaa jäljellä`,
                `Active: ${activeSponsor.racesRemaining} ${activeSponsor.racesRemaining === 1 ? 'race' : 'races'} left`
              )}
            </span>
          )}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SPONSORS.map((sp) => {
            const isActive = activeSponsor?.contractId === sp.id;
            const locked = divisionIndex < sp.minDivisionIndex;
            const spEn = SPONSORS_EN[sp.id];
            const spName = lang === 'en' && spEn ? spEn.name : sp.name;
            const spTagline = lang === 'en' && spEn ? spEn.tagline : sp.tagline;
            return (
              <div
                key={sp.id}
                className={`comic-panel flex flex-col justify-between p-3.5 ${
                  isActive ? 'ring-2 ring-emerald-400' : locked ? 'opacity-55' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-white">{spName}</h3>
                    {isActive && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-1 text-xs italic text-slate-400">{spTagline}</p>
                  <div className="mt-2.5 space-y-1 font-mono text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>{tx('Kisatuki / kisa:', 'Race stipend / race:')}</span>
                      <span className="font-black text-emerald-400">+{sp.raceStipend} €</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>{tx('Voittobonus:', 'Win bonus:')}</span>
                      <span className="font-black text-amber-400">+{sp.winBonus} €</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>{tx('Kesto:', 'Duration:')}</span>
                      <span>
                        {sp.durationRaces} {tx('kausikisaa', 'season races')}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={locked || isActive}
                  onClick={() => signSponsor(sp.id)}
                  className="comic-btn mt-3 min-h-[44px] w-full rounded-xl bg-amber-400 px-3 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                >
                  {isActive
                    ? tx('Aktiivinen sopimus', 'Active Contract')
                    : locked
                      ? tx(
                          `Vaatii ${5 - sp.minDivisionIndex}. Div`,
                          `Requires Div ${5 - sp.minDivisionIndex}`
                        )
                      : tx('Allekirjoita sopimus', 'Sign Contract')}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </LocationShell>
  );
}
