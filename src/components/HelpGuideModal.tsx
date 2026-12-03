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
import { useGameStore } from '../store/useGameStore';

type GuideTab = 'start' | 'locations' | 'shops' | 'calendar';

export function HelpGuideModal() {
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
                  divisioonaan ja <strong>Bottom 2 putoaa</strong>.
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
                    <strong className="text-red-400">Varaslähtö (DQ)</strong>.
                  </li>
                  <li>
                    <strong>3. Vaihtaminen & NOS:</strong> Paina <strong>VAIHDE +</strong> kun
                    punainen vaihtovalo syttyy (tarkista optimikohta tallin Dyno-penkistä!).
                    Varo yliahtamista tai rajoittimen hakkaamista — kone tai laatikko voi räjähtää!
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
          )}

          {tab === 'locations' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="comic-panel p-3">
                <strong className="text-red-400">🏁 Vesivehmaan lentokenttä</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Kaikki 402 m kausikisat, testivedot ja rahapanoshaasteet. Sää vaihtuu päivittäin
                  ja vaikuttaa pitoon ja tehoon.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-sky-400">🔧 Oma Talli (Sopenkorpi → Jokimaa)</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Hallitse autoja, maalaa, säädä ahtoja/perävälitystä/rengaspaineita ja testaa
                  Dyno-penkissä. Aluksi mahtuu 2 autoa — osta isompi talli Saksalasta (4),
                  Salpakankaalta (8) tai Jokimaalta (12)!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-orange-400">🚗 Launeen Autokauppa</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Yli 200 autoa 10 maasta ja 8 vuosikymmeneltä (Ladoista ja muskeleista
                  sähköautoihin ja Top Fueliin). Suodata maan, vuosikymmenen ja moottorin mukaan!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-purple-400">⚙️ Kujala Tuning Shop & Koneistamo</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Osta turbot, ahtimet, 2"–4" putkistot (muuttaa myös moottoriääntä!), sliksit,
                  laatikot, NOS, koneistukset sekä korjaukset.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-emerald-400">⛽ Möysän Esso</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Tankkaa 98E5, E85 tai Nitrometaania, täytä NOS-pullo, allekirjoita
                  sponsorisopimuksia tai tee <strong>Iltavuoro (+250 €)</strong> jos rahat loppuvat!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-amber-400">🍺 Kilpiäisten terassi</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Sauno (Fiilis 100 % + fokusbuffi), grillaa makkaraa (huhut & rahahaasteet) tai
                  ota kylmä olut (asettaa ajo-eston aamuun asti!).
                </p>
              </div>
              <div className="comic-panel p-3 sm:col-span-2">
                <strong className="text-indigo-400">🏠 Kämppä – Liipola</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Oma koti! Selaa tietokoneella nettiä, keitä kahvit tai syö pizzaa/pihviä, lue
                  autolehtiä, tutki seinäkalenteria ja <strong>nuku aamuun</strong>.
                </p>
              </div>
            </div>
          )}

          {tab === 'shops' && (
            <div className="space-y-2.5">
              <div className="comic-panel p-3">
                <strong className="text-blue-400">Naamakirja — Marketplace</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Avaa yläpalkin <strong>Netti</strong>-napista tai Liipolan tietokoneelta!
                  Päivittäin vaihtuvia käytettyjä viritysosia paikallisilta myyjiltä reiluun
                  alennushintaan.
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-red-400">roti.tori (Kirppis)</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Halpoja käytettyjä osia, 25 L E85-kanistereita, NOS-vaihtopulloja ja hauskoja
                  Fiilis-löytöjä (mm. karvanopat & 10mm hylsyt).
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-purple-400">
                  Ulkomaiset verkkokaupat (🇯🇵 JDM-Parts.jp • 🇺🇸 PeakDragUSA • 🇩🇪 AutobahnTuning.de)
                </strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Kunkin maan omalla kielellä! Halvempia uusia osia sekä{' '}
                  <strong>12 harvinaista tuontiautoa</strong>, joita ei löydy Suomesta.
                  Realistiset toimitusajat (3–10 pv) — paketit saapuvat automaattisesti!
                </p>
              </div>
              <div className="comic-panel p-3">
                <strong className="text-amber-400">verkkoauto.auto & Myy omat</strong>
                <p className="mt-0.5 text-xs text-slate-300">
                  Osta käytettyjä autoja halvemmalla kuin Launeelta TAI myy omia autojasi ja
                  viritysosiasi heti pikamyynnillä tai listaa ne omalla pyyntihinnalla
                  markkinapaikalle!
                </p>
              </div>
            </div>
          )}

          {tab === 'calendar' && (
            <div className="space-y-2.5">
              <div className="comic-panel p-3.5">
                <h2 className="font-comic text-xl text-purple-300">
                  Vuorokausirytmi (Aamu → Päivä → Ilta → Yö)
                </h2>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Päivä jakautuu neljään vaiheeseen: <strong>AAMU</strong>, <strong>PÄIVÄ</strong>,{' '}
                  <strong>ILTA</strong> ja <strong>YÖ</strong>. Kisojen ajaminen, saunominen ja
                  syöminen siirtävät kelloa eteenpäin. Kun menet nukkumaan (<strong>Liipola</strong>{' '}
                  tai <strong>Kilpiäinen</strong>), heräät seuraavaan aamuun: sää arvotaan
                  uudelleen, netti-ilmoitukset päivittyvät, saapuneet ulkomaanpaketit toimitetaan
                  ja omat myynti-ilmoituksesi tarkistetaan!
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
                    <strong>Vesivehmaan GP & Kiihdytysjuhla (2x €):</strong> Tuplapalkintorahat
                    kausikisoista!
                  </li>
                  <li>
                    <strong>Möysän Esson Halpa Bensa (-35 %):</strong> Bensa, E85, Nitro ja NOS
                    halvalla!
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-slate-950 pt-3">
          <span className="text-[11px] font-bold text-slate-400">
            Pääset tähän oppaaseen milloin tahansa yläpalkin <strong>?</strong> -napista.
          </span>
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
