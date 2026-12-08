import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Flag,
  Globe,
  HelpCircle,
  MapPin,
  Trophy,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/translations';
import { useGameStore } from '../store/useGameStore';

type GuideTab = 'start' | 'locations' | 'shops' | 'calendar' | 'changelog';

export function HelpGuideModal() {
  const { tx, lang } = useI18n();
  const guideOpen = useGameStore((s) => s.guideOpen);
  const hasSeenGuide = useGameStore((s) => s.hasSeenGuide);
  const hasCreatedCharacter = useGameStore((s) => s.hasCreatedCharacter);
  const setGuideOpen = useGameStore((s) => s.setGuideOpen);

  const [tab, setTab] = useState<GuideTab>('start');
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Auto-open on first ever launch AFTER character creation so modals never stack
  const isVisible = hasCreatedCharacter && (guideOpen || !hasSeenGuide);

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

  const closeGuide = () => {
    setGuideOpen(false);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="help-guide-title"
      onCancel={(e) => {
        e.preventDefault();
        closeGuide();
      }}
      className="w-full max-w-2xl rounded-2xl border-[3px] border-slate-950 bg-[#181f2e] p-0 text-slate-100 shadow-[6px_6px_0_#020617]"
    >
      <div className="hazard-strip h-2 w-full" />
      <div className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-amber-400 text-slate-950 shadow-[2px_2px_0_#020617]">
              <HelpCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1
                id="help-guide-title"
                className="font-comic text-2xl tracking-wider text-amber-400 sm:text-3xl"
              >
                TERVETULOA VARTTIMAILIIN!
              </h1>
              <p className="text-xs font-bold text-slate-300">
                Varttimaili kiihdytysajopelin pikaopas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeGuide}
            aria-label="Sulje peliohjeet"
            className="comic-btn flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-red-500 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Guide Category Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setTab('start')}
            className={`comic-btn flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black ${
              tab === 'start' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            Tavoite & Ajo
          </button>
          <button
            type="button"
            onClick={() => setTab('locations')}
            className={`comic-btn flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black ${
              tab === 'locations' ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Lokaatiot
          </button>
          <button
            type="button"
            onClick={() => setTab('shops')}
            className={`comic-btn flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black ${
              tab === 'shops' ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            Kaupat & Netti
          </button>
          <button
            type="button"
            onClick={() => setTab('calendar')}
            className={`comic-btn flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black ${
              tab === 'calendar' ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Kalenteri
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-4 max-h-[52dvh] space-y-3 overflow-y-auto pr-1 text-xs text-slate-200 sm:text-sm">
          {tab === 'start' && (
            lang === 'en' ? (
              <>
                <div className="comic-panel p-3.5">
                  <h2 className="flex items-center gap-1.5 font-comic text-xl text-amber-400">
                    <Trophy className="h-5 w-5" aria-hidden="true" />
                    What is the goal of the game?
                  </h2>
                  <p className="mt-1">
                    You start with a <strong>3,500 €</strong> budget in <strong>Division 5</strong>.
                    Buy your first car, tune and dial it in, win season races at Vesivehmaa Airfield,
                    and climb all the way to the <strong>Top Fuel SM</strong> championship! Each
                    season has 8 races: <strong>Top 2 promote</strong> to the next division and{' '}
                    <strong>Bottom 2 relegate</strong>. Track your progress on the home{' '}
                    <strong>To-Do Achievement list</strong>!
                  </p>
                  <p className="mt-2 rounded-lg border border-amber-400/35 bg-amber-950/35 px-2.5 py-1.5 text-xs text-amber-100">
                    <strong>Car Classes (F–X) &amp; Division Limits:</strong> Every car has a class
                    and PI rating. Lower divisions (Div 5–2) have class and horsepower caps shown in
                    the <strong>top bar</strong>. Div 1 Pro Mod, Top Fuel SM, street races, test
                    runs, and side bets are completely open!
                  </p>
                </div>

                <div className="comic-panel p-3.5">
                  <h2 className="flex items-center gap-1.5 font-comic text-xl text-red-400">
                    <Flag className="h-5 w-5" aria-hidden="true" />
                    How 402-meter drag racing works
                  </h2>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4">
                    <li>
                      <strong>1. Burnout (3 s):</strong> Hold <strong>GAS</strong> to warm your
                      tires into the green grip zone (or skip it).
                    </li>
                    <li>
                      <strong>2. Christmas Tree:</strong> Wait for the 3 amber lights, then floor it
                      on <strong>GREEN</strong>! Launching early ={' '}
                      <strong className="text-red-400">False Start (DQ)</strong>. High{' '}
                      <strong>Driver Focus</strong> improves reaction times and shift windows!
                    </li>
                    <li>
                      <strong>3. Shifting &amp; Engine Character:</strong> Low-end V8s and diesels
                      shift earlier; high-revvers and rotaries pull to redline (check your optimal
                      shift point on the garage <strong>Dyno Bench</strong>!). Hit{' '}
                      <strong>SHIFT +</strong> when the shift light flashes and avoid over-boosting
                      or bouncing off the rev limiter — your engine or gearbox can blow!
                    </li>
                    <li>
                      <strong>4. Correct Fuel:</strong> Use 98E5/E85 for petrol,{' '}
                      <strong>Diesel</strong> for diesel swaps, and <strong>Nitromethane</strong>{' '}
                      for Top Fuel. Wrong fuel will seize your engine!
                    </li>
                    <li>
                      <strong>Controls:</strong> Mobile multi-touch (right thumb GAS, left thumb
                      SHIFT+/NOS). Desktop:{' '}
                      <kbd className="rounded bg-slate-800 px-1">Space / W / ↑</kbd> throttle,{' '}
                      <kbd className="rounded bg-slate-800 px-1">Shift / D / →</kbd> shift up,{' '}
                      <kbd className="rounded bg-slate-800 px-1">N</kbd> NOS.
                    </li>
                  </ul>
                </div>
              </>
            ) : (
            <>
              <div className="comic-panel p-3.5">
                <h2 className="flex items-center gap-1.5 font-comic text-xl text-amber-400">
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                  Mitä pelissä pitää saavuttaa?
                </h2>
                <p className="mt-1">
                  Aloitat <strong>3 500 €</strong> budjetilla <strong>5. Divisioonasta</strong>.
                  Osta ensimmäinen auto, viritä ja säädä se huippuiskuun, voita kausikisoja
                  Vesivehmaan lentokentällä ja nouse aina <strong>Top Fuel SM -kuninkuusluokkaan</strong>{' '}
                  asti! Jokaisella kaudella ajetaan 8 kisaa: <strong>Top 2 nousee</strong> ylempään
                  divisioonaan ja <strong>Bottom 2 putoaa</strong>. Seuraa edistymistäsi kämpän{' '}
                  <strong>To-Do -saavutuslistan</strong> edistymispalkista!
                </p>
                <p className="mt-2 rounded-lg border border-amber-400/35 bg-amber-950/35 px-2.5 py-1.5 text-xs text-amber-100">
                  <strong>Autoluokat (F–X) &amp; sarjarajoitukset:</strong> Jokaisella autolla on
                  luokka ja PI-indeksi. Alemmissa divisioonissa (5.–2. Div) on luokka- ja
                  tehorajoitukset, jotka näkyvät suoraan <strong>yläpalkissa</strong>. 1. Div Pro
                  Mod, Top Fuel SM, katukisat, testivedot ja rahahaasteet ovat täysin vapaita!
                </p>
              </div>

              <div className="comic-panel p-3.5">
                <h2 className="flex items-center gap-1.5 font-comic text-xl text-red-400">
                  <Flag className="h-5 w-5" aria-hidden="true" />
                  Näin 402 metrin kiihdytysajo toimii
                </h2>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>
                    <strong>1. Kuminpoltto (3 s):</strong> Pidä <strong>KAASU</strong> pohjassa
                    lämmittääksesi renkaat vihreälle pitoalueelle (voit myös ohittaa).
                  </li>
                  <li>
                    <strong>2. Lähtövalot:</strong> Odota 3 keltaisen valon jälkeen{' '}
                    <strong>vihreää valoa</strong> ja iske kaasu pohjaan! Liian aikainen lähtö ={' '}
                    <strong className="text-red-400">Varaslähtö (DQ)</strong>. Korkea{' '}
                    <strong>Kuskin Fokus</strong> parantaa reaktioaikaa ja vaihtoja!
                  </li>
                  <li>
                    <strong>3. Vaihtaminen &amp; Moottoriluonne:</strong> Alavääntöiset V8:t ja
                    dieselit kannattaa vaihtaa aikaisemmin, kierroskoneet ja Wankel lähellä
                    punarajaa (tarkista optimikohta tallin <strong>Dyno-penkistä</strong>!). Paina{' '}
                    <strong>VAIHDE +</strong> vaihtovalon syttyessä ja varo yliahtamista tai
                    rajoittimen hakkaamista — kone tai laatikko voi hajota!
                  </li>
                  <li>
                    <strong>4. Oikea polttoaine:</strong> Bensa-autoon 98E5/E85, diesel-autoon{' '}
                    <strong>Diesel</strong> ja Top Fueliin <strong>Nitrometaani</strong>. Väärä
                    polttoaine leikkaa moottorin kiinni!
                  </li>
                  <li>
                    <strong>Ohjaimet:</strong> Mobiilissa monikosketus (oikea peukalo KAASU, vasen
                    VAIHDE+/NOS). Tietokoneella <kbd className="rounded bg-slate-800 px-1">Space / W / ↑</kbd>{' '}
                    kaasu, <kbd className="rounded bg-slate-800 px-1">Shift / D / →</kbd> vaihde +,{' '}
                    <kbd className="rounded bg-slate-800 px-1">N</kbd> NOS.
                  </li>
                </ul>
              </div>
            </>
            )
          )}

          {tab === 'locations' && (
            lang === 'en' ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="comic-panel p-3">
                  <strong className="text-red-400">🏁 Vesivehmaa Airfield</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    402 m season championship races (with division limits), free test runs, cash
                    side bets, and midnight illegal street races. Daily weather affects grip and
                    power.
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-blue-400">🛣️ Highway E75 (Motorway)</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Drive north or south! Test your top speed, complete high-paying courier jobs
                    (takes a full day), and stop by the Highway E75 Diner along the way.
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-amber-300">☕ Highway E75 Diner</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Coffee (+10% Focus), meat pie (+25% Focus), coffee table gossip, daily{' '}
                    <em>Päijät-Hämeen Sanomat</em> newspaper, plus <strong>Ruplapotti</strong> and{' '}
                    <strong>SokeriPokeri</strong> arcade machines!
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-sky-400">🔧 My Garage (Sopenkorpi → Jokimaa)</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Install stored parts (instant, 0 time cost!), inspect stats, tune boost/gears/
                    tire pressure, and run Dyno pulls. Expand up to the 12-car Jokimaa Race Hall!
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-pink-400">🎨 Detail Putka</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Custom paint &amp; styling shop on the west side of the map! Full HSL paint
                    mixer, 9 custom wheel styles, vinyl wraps, window tints, and custom headlights
                    with live preview.
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-purple-400">⚙️ Kujala Tuning &amp; Machine Shop</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Performance parts, 2&quot;–4.5&quot; exhausts, <strong>engine swaps</strong>{' '}
                    (2JZ, LS3, Rotary, Diesel), precision machining, and full repairs (1–14 days
                    depending on damage).
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-orange-400">🚗 Laune Car Dealership</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    New and nearly new daily drivers, sport wagons, and EVs for reliable driving and
                    modern tuning builds.
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-yellow-400">🏚️ Mukkula Used Cars</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Used 1950s–1990s classics, cheap RWD beaters, and diesel sleepers. Always check
                    condition and mileage before buying!
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-rose-400">🏎️ Ahtiala High-End &amp; Racing</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Rare supercars, factory race cars, Pro Mod builds, and{' '}
                    <strong>Top Fuel dragsters</strong> for the highest divisions!
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-emerald-400">⛽ Möysän Esso</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Fill up 98E5, E85, Diesel or Nitromethane, refill NOS bottles, pick up courier
                    jobs and sponsors, or work a <strong>Shift</strong> for quick cash!
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-amber-400">🍺 Kilpiäinen Terrace</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Hit the sauna (100% Focus), grill sausages (rumors &amp; side bets), have a cold
                    beer (sets DUI ban until morning), or sleep overnight.
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-indigo-400">🏠 Home — Liipola</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Your home base! Browse the web on your PC, grab coffee, read BTi magazines,
                    track your <strong>To-Do Achievements</strong>, and <strong>sleep until morning</strong>.
                  </p>
                </div>
              </div>
            ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="comic-panel p-3">
                <strong className="text-red-400">🏁 Vesivehmaan lentokenttä</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  402 m kausikisat (sarjarajoituksineen), testivedot, rahapanoshaasteet ja
                  erikoisöiden laittomat katukisat. Sää vaihtuu päivittäin ja vaikuttaa pitoon ja
                  tehoon.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-blue-400">🛣️ Nelostie E75 (Motari)</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Aja pohjoiseen tai etelään! Testaa huippunopeus, aja rahakkaita kuriirikeikkoja
                  (kestävät koko päivän) ja poikkea matkalla Nelostien Grillikahvilaan.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-amber-300">☕ Nelostien Grillikahvila</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Kahvi (+10 % Fokus), lihapiirakka (+25 % Fokus), kahvipöydän juorut, päivän{' '}
                  <em>Päijät-Hämeen Sanomat</em> (Moottoriurheilu- &amp; Näppispalsta) sekä{' '}
                  <strong>Ruplapotti</strong>- ja <strong>SokeriPokeri</strong>-pelikoneet!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-sky-400">🔧 Oma Talli (Sopenkorpi → Jokimaa)</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Asenna varaston osat (ei kuluta aikaa!), tutki auton osia &amp; tilastoja, säädä
                  ahtoja/välityksiä/paineita ja testaa Dyno-penkissä. Laajenna tallia aina 12
                  auton Jokimaan halliin!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-pink-400">🎨 Detail Putka</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Automaalaamo ja ulkonäköpaja kartan vasemmassa laidassa! HSL-maalaus, 9
                  tuning-vannetta (BBS Mesh, Fuchs, Cragar ym.), teippaukset, lasien tummennukset
                  ja ajovalot (Xenon, LED, Kusivalot) live-esikatselulla.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-purple-400">⚙️ Kujala Tuning Shop &amp; Koneistamo</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Viritysosat, 2"–4.5" putkistot, <strong>moottoriswapit</strong> (mm. 2JZ, LS3,
                  Wankel), koneistukset sekä korjaamo (korjaushinta ja 1–14 pv korjausaika vian
                  suuruuden mukaan).
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-orange-400">🚗 Launeen Autokauppa</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Uudet ja lähes uudet perusautot, sporttifarmarit ja sähköautot luotettavaan
                  ajoon ja moderniksi virityspohjaksi.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-yellow-400">🏚️ Mukkulan Jobbari</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Käytetyt 50–90-luvun klassikot, halvat takavetopommit ja diesel-aihiot. Tarkista
                  auton kunto ja kilometrit ennen ostopäätöstä!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-rose-400">🏎️ Ahtialan High-End</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Harvinaiset superautot, rata-autot, Pro Mod -kilpurit ja{' '}
                  <strong>Top Fuel -dragsterit</strong> sarjan korkeimpiin divisiooniin!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-emerald-400">⛽ Möysän Esso</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Tankkaa 98E5, E85, Diesel tai Nitrometaani, täytä NOS-pullo, nappaa
                  kuriirikeikat ja sponsorisopimukset tai tee <strong>Iltavuoro (+100 €)</strong>!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-amber-400">🍺 Kilpiäisten terassi</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Sauno (Fokus 100 %), grillaa makkaraa (huhut &amp; rahahaasteet), ota kylmä olut
                  (asettaa ajo-eston aamuun asti) tai jää yöksi.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-indigo-400">🏠 Kämppä – Liipola</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Oma koti! Selaa tietokoneella nettiä, syö/juo kahvia, lue BTi-autolehtiä, seuraa{' '}
                  <strong>To-Do -saavutuslistaa</strong> ja <strong>nuku aamuun</strong>.
                </p>
              </div>
            </div>
            )
          )}

          {tab === 'shops' && (
            lang === 'en' ? (
              <div className="space-y-2.5">
                <div className="comic-panel p-3">
                  <strong className="text-amber-400">verkkoauto.auto &amp; Sell Yours</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Buy used cars from private sellers cheaper than dealerships, OR list your own
                    cars and spare tuning parts for instant sale or custom asking price!
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-blue-400">Naamakirja — Marketplace</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Open via the top bar <strong>Browser</strong> button or your home PC! Daily
                    rotating used performance parts and surprise garage finds from local sellers.
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-red-400">roti.tori (Swap Meet)</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Cheap garage-cleanout parts, 25 L E85 cans, spare NOS bottles, and quirky Focus
                    finds (like fuzzy dice &amp; 10 mm sockets).
                  </p>
                </div>
                <div className="comic-panel p-3">
                  <strong className="text-purple-400">
                    International Stores (🇯🇵 JDM-Parts.jp • 🇺🇸 PeakDragUSA • 🇩🇪 AutobahnTuning.de)
                  </strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Premium brand performance parts and <strong>rare exclusive import cars</strong>{' '}
                    not sold in Finland. Shipping takes 3–10 days straight to your garage!
                  </p>
                </div>
                <div className="comic-panel border-orange-500/40 p-3">
                  <strong className="text-orange-400">🪔 AladdinBaba.auto</strong>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Budget discount webshop packed with unbranded turbos, slicks, gearboxes, and
                    nitrous kits at wild discounts! 3–4 days from EU warehouse or 5–7 days from
                    China.
                  </p>
                </div>
              </div>
            ) : (
            <div className="space-y-2.5">
              <div className="comic-panel p-3">
                <strong className="text-amber-400">verkkoauto.auto &amp; Myy omat</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Osta käytettyjä autoja yksityisiltä edullisemmin kuin liikkeistä TAI myy omia
                  autojasi ja viritysosiasi pikamyynnillä tai omalla pyyntihinnalla markkinapaikalle!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-blue-400">Naamakirja — Marketplace</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Avaa yläpalkin <strong>Netti</strong>-napista tai Liipolan tietokoneelta!
                  Päivittäin vaihtuvia käytettyjä viritysosia ja yllättäviä tallilöytöjä
                  paikallisilta myyjiltä.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-red-400">roti.tori (Kirppis)</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Halpoja tallityhjennysosia, 25 L E85-kanistereita, NOS-vaihtopulloja ja hauskoja
                  Fokus-löytöjä (mm. karvanopat &amp; 10mm hylsyt).
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-purple-400">
                  Ulkomaiset merkkikaupat (🇯🇵 JDM-Parts.jp • 🇺🇸 PeakDragUSA • 🇩🇪 AutobahnTuning.de)
                </strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Kunkin maan omalla kielellä! Laatumerkkien viritysosia sekä{' '}
                  <strong>12 harvinaista tuontiautoa</strong>, joita ei löydy Suomesta.
                  Toimitusaika 3–10 pv — paketit ja autot saapuvat suoraan talliisi!
                </p>
              </div>
              <div className="comic-panel border-orange-500/40 p-3">
                <strong className="text-orange-400">🪔 AladdinBaba.auto (EN)</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Englanninkielinen halpakauppa täynnä brändittömiä turboja, sliksejä, laatikoita
                  ja ilokaasusarjoja hurjilla alennuksilla! Toimitusaika 3–4 pv EU-varastosta tai
                  5–7 pv suoraan Kiinasta.
                </p>
              </div>
            </div>
            )
          )}

          {tab === 'calendar' && (
            lang === 'en' ? (
              <div className="space-y-2.5">
                <div className="comic-panel p-3.5">
                  <h2 className="font-comic text-xl text-purple-300">
                    Daily Cycle (Morning → Day → Evening → Night)
                  </h2>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Each day has four periods: <strong>MORNING</strong>, <strong>DAY</strong>,{' '}
                    <strong>EVENING</strong>, and <strong>NIGHT</strong>. Racing, sauna, and dining
                    advance the clock, while installing parts in your own garage is{' '}
                    <strong>instant (0 periods)</strong>. E75 courier runs take a{' '}
                    <strong>full day</strong>, and Kujala repairs take <strong>1–14 days</strong>{' '}
                    depending on damage. Sleeping advances to the next morning, refreshing weather,
                    online listings, deliveries, and repairs!
                  </p>
                </div>
                <div className="comic-panel p-3.5">
                  <h2 className="font-comic text-xl text-amber-400">
                    Lahti Summer Calendar Events
                  </h2>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Click the date badge in the top bar to open the 14-day calendar. Special event
                    days include:
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
                    <li>
                      <strong>Kujala Tuning Day (-20%):</strong> Discounts on all parts &amp;
                      machining!
                    </li>
                    <li>
                      <strong>Laune Cruising (+50%):</strong> Bigger payouts from cruising &amp;
                      friendly challenges!
                    </li>
                    <li>
                      <strong>Vesivehmaa GP &amp; Drag Festival (2x €):</strong> Double prize money
                      in season races!
                    </li>
                    <li>
                      <strong>Möysän Esso Cheap Fuel (-35%):</strong> Discounted petrol, E85,
                      Diesel, Nitro &amp; NOS!
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
            <div className="space-y-2.5">
              <div className="comic-panel p-3.5">
                <h2 className="font-comic text-xl text-purple-300">
                  Vuorokausirytmi (Aamu → Päivä → Ilta → Yö)
                </h2>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Päivä jakautuu neljään vaiheeseen: <strong>AAMU</strong>, <strong>PÄIVÄ</strong>,{' '}
                  <strong>ILTA</strong> ja <strong>YÖ</strong>. Kisat, saunominen ja syöminen
                  siirtävät kelloa, kun taas osien asentaminen omassa tallissa on{' '}
                  <strong>välitöntä (0 jaksoa)</strong>. E75-kuriirikeikat vievät aina{' '}
                  <strong>koko päivän</strong>, ja Kujalan korjaamolla auto voi viipyä{' '}
                  <strong>1–14 päivää</strong> vian suuruudesta riippuen. Nukkuminen vie seuraavaan
                  aamuun, jolloin sää, netti-ilmoitukset, saapuvat paketit ja korjaukset päivittyvät!
                </p>
              </div>
              <div className="comic-panel p-3.5">
                <h2 className="font-comic text-xl text-amber-400">
                  Lahden Kesäkalenterin Eventit
                </h2>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Klikkaa yläpalkin päivämäärää (esim. <code>Ma 1.6. • AAMU</code>) avataksesi
                  14 päivän kalenterin. Merkittyinä päivinä on erikoistapahtumia:
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  <li>
                    <strong>Kujalan Virityspäivä (-20 %):</strong> Osat ja koneistukset alennuksessa!
                  </li>
                  <li>
                    <strong>Launeen Cruising (+50 %):</strong> Kaverihaasteista isommat rahat!
                  </li>
                  <li>
                    <strong>Vesivehmaan GP &amp; Kiihdytysjuhla (2x €):</strong> Tuplapalkintorahat
                    kausikisoista!
                  </li>
                  <li>
                    <strong>Möysän Esson Halpa Bensa (-35 %):</strong> Bensa, E85, Diesel, Nitro ja
                    NOS halvalla!
                  </li>
                </ul>
              </div>
            </div>
            )
          )}

          {tab === 'changelog' && (
            <div className="space-y-3">
              <div className="comic-panel border-amber-400/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <h2 className="font-comic text-2xl tracking-wide text-amber-400">
                    📋 {tx('PÄIVITYSLISTA — v0.7 Beta', 'CHANGELOG — v0.7 Beta')}
                  </h2>
                  <span className="rounded-md border border-emerald-400/60 bg-emerald-950/70 px-2 py-0.5 font-mono text-[11px] font-black text-emerald-300">
                    {tx('UUSIN VERSIO', 'LATEST VERSION')}
                  </span>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  <li>
                    <strong>✨ {tx('Käytettävyys edellä — UI/UX-uudistus:', 'Usability-First UI/UX Overhaul:')}</strong>{' '}
                    {tx(
                      'Sulavat näkymäsiirtymät, yhtenäinen yläpalkki Asetukset-ikonilla joka lokaatiossa, +/- hienosäätönapit kaikissa virityssäätimissä, Kujalan osakaupan kategoriapainikkeet + epäsopivien osien piilotus, Näyttävyys- ja EV-vertailut autokaupoissa sekä 44px mobiiliergonomia.',
                      'Smooth view transitions, unified top bar with Settings gear in every location, +/- fine-tuning buttons next to all sliders, Kujala part category filter pills + auto-hide incompatible parts, Showiness & EV comparison cards in dealerships, and 44px mobile touch ergonomics.'
                    )}
                  </li>
                  <li>
                    <strong>🎨 {tx('Anime-estetiikan suuruudistus:', 'Full Anime Visual Overhaul:')}</strong>{' '}
                    {tx(
                      'Cel-shaded anime-väritys ja terävät kiillot automalleihin (ylä- ja sivumallit, diagonaaliset ikkunakiillot, sliksit, takasiivet, ahtimet, ruoste), anime-taustat (mm. uusi Sopenkorven talli ja Kukonkoivun iltasuora), pelikortit, BTi-kalenteri sekä Vesijärven heijastukset ja vuorokaudenajan valaistus kartalla.',
                      'Initial D / Wangan Midnight cel-shaded car rendering (diagonal windshield shine, wide slicks, rear wings, hood scoops, rust), anime location scenes (including new Sopenkorpi garage & Kukonkoivu twilight straight), anime-framed playing cards & calendar, plus Vesijärvi shimmer and time-of-day map lighting.'
                    )}
                  </li>
                  <li>
                    <strong>🔥 {tx('VFX, Sää & Suomi-core puhekuplat:', 'Anime VFX, Weather & Suomi-core Speech Bubbles:')}</strong>{' '}
                    {tx(
                      'Anime-vauhtiviivat (speed lines) kovassa vauhdissa ja NOSilla, terävämmät siniset NOS- ja pakoputkiliekit, märän kelin lätäköt ja viistot anime-sadepisarat, säädettävä kameran tärinä sekä vastustajien Suomi-core manga-puhekuplat kisojen aikana!',
                      'Anime speed lines at high speed & NOS, crisp blue NOS & backfire flames, wet puddles & slanted anime rain streaks, toggleable screen shake, and Suomi-core manga rival speech bubbles during drag races!'
                    )}
                  </li>
                  <li>
                    <strong>📰 {tx('Leaderboard-uutiset & tekstivariaatiot:', 'Leaderboard News & Rich Text Variations:')}</strong>{' '}
                    {tx(
                      'Päijät-Hämeen Sanomat uutisoi nyt suoraan Top 10 -Leaderboardin kärkiajoista, E75-tutkaennätyksistä ja voittokuninkaista! Lisäksi runsaasti uusia juoruja, Näppispalsta-valituksia ja pikkuilmoituksia.',
                      'Päijät-Hämeen Sanomat now prints live Top 10 Leaderboard stories (fastest 402 m, E75 top speed radar records, most wins)! Plus tons of new gossip, Näppispalsta complaints, and classified ads.'
                    )}
                  </li>
                  <li>
                    <strong>⚙️ {tx('Asetukset-valikko & Englanninkielinen lokalisointi:', 'Settings Menu & English Localization:')}</strong>{' '}
                    {tx(
                      'Uusi Asetukset-valikko (kieli: Suomi / English, äänenvoimakkuus 0–100 %, mykistys ja kameran tärinä) tallentuu automaattisesti ja vaihtaa kielen lennosta.',
                      'New Settings menu (Language: Finnish / English, SFX volume 0–100%, mute, and screen shake toggle) saved automatically with instant live switching.'
                    )}
                  </li>
                  <li>
                    <strong>🛞 {tx('Rengasvaihtobugin korjaus:', 'Tire Replacement Bugfix:')}</strong>{' '}
                    {tx(
                      'Kuluneet tai puhjenneet renkaat (0 %) voi nyt vaihtaa yhdellä klikkauksella uusiin ehjiin renkaisiin (100 %) vaikka uusi rengas olisi samaa tyyppiä, ja vanhat loppuunkuluneet kumit poistuvat automaattisesti.',
                      'Worn or blown tires (0%) can now be swapped in 1 click to fresh 100% tires even of the exact same tire type, and dead tires are scrapped automatically.'
                    )}
                  </li>
                </ul>
              </div>

              <div className="comic-panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <h2 className="font-comic text-2xl tracking-wide text-amber-400">
                    📋 PÄIVITYSLISTA — v0.6 Beta
                  </h2>
                  <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-black text-slate-400">
                    {tx('Aiempi julkaisu', 'Previous release')}
                  </span>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  <li>
                    <strong>💥 Vikakohtaiset animaatiot, äänet &amp; E75-rikkoutumisilmoitus:</strong>{' '}
                    Rengasrikon pamaus ja auton heittelehtiminen, moottoririkon valkoinen savu
                    tarkalleen konepellin tai keskimoottorin kohdalta, vaihdelaatikon ja perän
                    kipinät sekä sähköauton (EV) akku-, invertteri- ja moottoriviat — myös
                    vastustajille! Motarin liikenne käyttää nyt pelin omia renderöityjä automalleja
                    ja rikkoutuessa avautuu selkeä korjausmodaali.
                  </li>
                  <li>
                    <strong>🏭 Uusi rata: Kukonkoivun suora (Hollola):</strong> Avautuu 2.
                    divisioonassa kartan länsilaidalle! Teollisuusalueen 32 kuskin 5-kierroksiset
                    pudotusturnaukset (8 sarjaa 4 tasossa), klikattavat haastajien autokortit ja
                    salaiset palkintoautot (+1 tallipaikka).
                  </li>
                  <li>
                    <strong>🛞 Rengasfysiikka (bar), keli, lämpötila &amp; Varikkosäädöt:</strong>{' '}
                    Katurenkailla (2.0–2.4 bar), semislikseillä (1.4–1.8 bar) ja slikseillä
                    (0.8–1.2 bar) on omat ihannepaineensa ja kelivaikutuksensa. Kuluneita renkaita
                    ei voi korjata! Varikkosäädöt-modaali suoraan kisapaikoilla.
                  </li>
                  <li>
                    <strong>⚙️ Vaihdelaatikkouudistus &amp; Forza-vaihtokäyrä:</strong> Perävälitys
                    säädettävissä nyt 2.20 : 1 asti (korjaa Powerglide-huippunopeusbugin!),
                    virityslaatikoissa yksilölliset vaihdevälitykset + visuaalinen vaihtokäyrä sekä
                    Kujalan Shift Kit, laatikon ja perän vahvistuskoneistukset.
                  </li>
                  <li>
                    <strong>🔧 Modulaariset viritykset, Perät, Öljyt &amp; EV-viritys:</strong>{' '}
                    Useita rinnakkaisia moottori- ja kevennysmodeja, perät + DIY Kemppiperän hitsaus
                    tallissa, moottori-/vaihteisto-/peräöljyt (3 laatua), Kera-X1 keraaminen suoja,
                    dynaaminen 1–10 % kisakuluma sekä oma EV-viritysjärjestelmä (invertteri, BMS,
                    moottori, akku, teho-%).
                  </li>
                  <li>
                    <strong>🏠 Tallitasot, DIY-huolto, Työpöytä &amp; Kujala -50 % ajat:</strong>{' '}
                    Kujalan korjaamoajat puolitettiin (-50 %). Taso 2+ talleissa DIY-korjaukset
                    (-50 % hinta, +50 % aika), ennakoiva tallihuolto ja työpöytä (max 2 irrallista
                    osaa). Vihreä ilmoitusmerkki Oma Talli -pinnin vieressä asentamattomista osista.
                  </li>
                  <li>
                    <strong>⭐ New Game+ Prestige &amp; 🎡 Onnenpyörä (WheelSpin):</strong>{' '}
                    Jatka uraa Prestige-tasoilla kovempia vastustajia vastaan säilyttäen autosi ja
                    rahasi. Kausien ja Kukonkoivun voitoista pyöräytät palkintopyörää!
                  </li>
                  <li>
                    <strong>💎 Talous, Näyttävyys &amp; 6 Superharvinaisuutta:</strong> Cruisingin
                    palkkiot skaalautuvat auton Näyttävyys-mittarin (0–100) mukaan, ulkomaille
                    lisättiin 6 huippuharvinaista keräilyautoa, pelikoneiden maksimivoitto nousi
                    10 000 €:oon, Esson Tuplavuoro maksaa 300 € (Fokus 0 %), kaikki syöminen/juominen
                    vie 1 aikajakson ja BTi-kalenteri avautuu automaattisesti viikoittain.
                  </li>
                </ul>
              </div>

              <div className="comic-panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <h2 className="font-comic text-2xl tracking-wide text-amber-400">
                    📋 PÄIVITYSLISTA — v0.5 Beta
                  </h2>
                  <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-black text-slate-400">
                    Aiempi julkaisu
                  </span>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  <li>
                    <strong>🏆 Varttimaili Leaderboard (Top 10):</strong> Vapaaehtoinen liittyminen
                    lempinimellä (Kyllä/Ei -vahvistus, ei koko nimeä), 3 kategoriaa (Nopein 1/4
                    maili, Huippunopeus, Eniten voittoja), klikattavat autokortit ulkonäköineen ja
                    osineen sekä ennätysilmoitukset kisan ja motariajon jälkeen.
                  </li>
                  <li>
                    <strong>🪔 AladdinBaba.auto (Ulkomailta-välilehdellä):</strong> Englanninkielinen
                    halpaverkkokauppa täynnä brändittömiä viritysosia hurjilla alennuksilla sekä
                    EU-varaston (3–4 pv) ja Kiinan (5–7 pv) toimituksilla.
                  </li>
                  <li>
                    <strong>Detail Putka (Uusi kauppa kartalla):</strong> Oma automaalaamo ja
                    ulkonäköpaja (uusi R32 Skyline -maalauskoppikuva) — HSL-väriliukusäätimet,
                    viimeksi käytetyt maalit, 9 vannemallia (mm. BBS Mesh, Fuchs, Cragar),
                    teippaukset, lasien tummennukset ja ajovalot (Xenon, LED, Kusivalot)
                    esikatseluineen.
                  </li>
                  <li>
                    <strong>Nelostien Grillikahvila (E75 Pohjoinen):</strong> Lämmin sisätila,
                    kahvi, lihapiirakka, juorut, <em>Päijät-Hämeen Sanomat</em> (uusi{' '}
                    <strong>MOOTTORIURHEILU -</strong> kisapalsta, reilusti lisää uutisia &amp;
                    Näppispalsta-juttuja) sekä kaksi pelikonetta: <strong>Ruplapotti</strong> (5
                    linjaa, 96 % RTP, 1 000 € päävoitto) ja <strong>SokeriPokeri</strong>{' '}
                    sarjakuvatyylisillä kuvakorteilla (K, Q, J &amp; Dragster-Jokeri)!
                  </li>
                  <li>
                    <strong>Forza-tyylinen autoluokitus (F–X &amp; PI) &amp; sarjarajat:</strong>{' '}
                    Divisioonakohtaiset teho- ja luokkarajat näkyvät nyt suoraan yläpalkissa;
                    korkeimmat sarjat ja katukisat ovat täysin vapaita.
                  </li>
                  <li>
                    <strong>Täysi äänimoottorin overhaul:</strong> Realistisemmat V8-murinat,
                    kirkuva Wankel, turbon vihellys &amp; BOV-flutteri, renkaiden sutiminen,
                    lähtöviivan yleisön kannustus etäisyysvaimennuksella sekä kartan klikkausäänet.
                  </li>
                  <li>
                    <strong>Moottoriluonteet, Swapit &amp; Diesel-voimasavu:</strong> Alavääntöiset
                    moottorit vs. kierroskoneet, Kujalan moottoriswapit, diesel-autot ja musta
                    voimasavu sekä väärän polttoaineen konerikko.
                  </li>
                  <li>
                    <strong>Talouden, osien &amp; korjaamon täystasapainotus:</strong> Katutason
                    osat edullisempia ja oikeat kisaosat arvokkaampia, alkupelin palkinnot ja
                    sponsorit maltillisempia ja loppupelin suuremmat, Esson iltavuoro 100 €,
                    kuriirikeikat max 5 000 € (koko päivä), korjaamoajat 1–14 pv vian mukaan, osien
                    asennus tallissa ilmaista ajallisesti.
                  </li>
                  <li>
                    <strong>Uutta grafiikkaa, ilmoituksia &amp; saavutuksia:</strong> Päivitetty
                    Mukkulan Jobbarin kuva, kymmeniä uusia myynti-ilmoitustekstejä, 15 uutta
                    saavutusta sekä keltamusta edistymispalkki kämpän To-Do -listalle.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-950 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab(tab === 'changelog' ? 'start' : 'changelog')}
              className={`comic-btn rounded-xl px-3 py-2 text-xs font-black ${
                tab === 'changelog'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
              }`}
            >
              📋 {tx('Päivityslista (v0.7 Beta)', 'Changelog (v0.7 Beta)')}
            </button>
          </div>
          <button
            type="button"
            autoFocus
            onClick={closeGuide}
            className="comic-btn min-h-[46px] rounded-xl bg-amber-400 px-6 py-2 text-sm font-black text-slate-950 hover:bg-amber-300"
          >
            Selvä — baanalle!
          </button>
        </div>
      </div>
    </dialog>
  );
}
