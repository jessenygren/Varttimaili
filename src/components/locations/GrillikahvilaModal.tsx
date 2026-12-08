import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Coffee,
  Coins,
  Dices,
  MessageCircle,
  Newspaper,
  Spade,
  Utensils,
} from 'lucide-react';
import { getNextUpcomingEvent, TIME_OF_DAY_ORDER } from '../../data/calendar';
import { DIVISIONS } from '../../data/divisions';
import {
  GRILLIKAHVILA_GOSSIP,
  GRILLIKAHVILA_GOSSIP_EN,
  getDailyNewspaper,
} from '../../data/grillikahvila';
import { audioEngine } from '../../engine/audioEngine';
import { triggerUiFx } from '../../engine/uiFx';
import { DATA_TRANSLATIONS_EN } from '../../i18n/dataTranslationsEn';
import { useI18n } from '../../i18n/translations';
import { useGameStore } from '../../store/useGameStore';
import { RuplapottiMachine } from '../minigames/RuplapottiMachine';
import { SokeriPokeriMachine } from '../minigames/SokeriPokeriMachine';
import { LocationShell } from './LocationShell';

const COFFEE_PRICE = 3;
const LIHIS_PRICE = 7;

function GrillikahvilaBody() {
  const { tx, lang } = useI18n();
  const money = useGameStore((s) => s.money);
  const fiilis = useGameStore((s) => s.fiilis);
  const day = useGameStore((s) => s.day);
  const weather = useGameStore((s) => s.weather);
  const playerName = useGameStore((s) => s.playerName);
  const playerNickname = useGameStore((s) => s.playerNickname);
  const leaderboardOptIn = useGameStore((s) => s.leaderboardOptIn);
  const grillikahvilaStartTab = useGameStore((s) => s.grillikahvilaStartTab);
  const clearGrillikahvilaStartTab = useGameStore((s) => s.clearGrillikahvilaStartTab);
  const cars = useGameStore((s) => s.cars);
  const language = useGameStore((s) => s.language);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const streetRaceDay = useGameStore((s) => s.streetRaceDay);

  const [activeTab, setActiveTab] = useState<'cafe' | 'ruplapotti' | 'sokeripokeri'>(() =>
    grillikahvilaStartTab === 'ruplapotti' || grillikahvilaStartTab === 'sokeripokeri'
      ? grillikahvilaStartTab
      : 'cafe'
  );
  const [gossipIdx, setGossipIdx] = useState<number>(() =>
    Math.floor(Math.random() * GRILLIKAHVILA_GOSSIP.length)
  );
  const [showGossip, setShowGossip] = useState(false);
  const [showNewspaper, setShowNewspaper] = useState(() => grillikahvilaStartTab === 'newspaper');
  const [cafeNote, setCafeNote] = useState<string | null>(null);

  useEffect(() => {
    if (grillikahvilaStartTab === 'ruplapotti' || grillikahvilaStartTab === 'sokeripokeri') {
      setActiveTab(grillikahvilaStartTab);
      setShowNewspaper(false);
      clearGrillikahvilaStartTab();
    } else if (grillikahvilaStartTab === 'newspaper') {
      setActiveTab('cafe');
      setShowNewspaper(true);
      clearGrillikahvilaStartTab();
    }
  }, [grillikahvilaStartTab, clearGrillikahvilaStartTab]);

  const rawDivisionName = DIVISIONS[divisionIndex]?.name ?? '5. Divisioona';
  const divisionName = lang === 'en' ? (DATA_TRANSLATIONS_EN[rawDivisionName] ?? rawDivisionName) : rawDivisionName;
  const nextEvent = getNextUpcomingEvent(day);
  const newspaper = getDailyNewspaper(day, weather, playerName || tx('Kuski', 'Driver'), divisionName, {
    hasStreetRaceTonight: streetRaceDay === day,
    nextEventTitle: nextEvent.event.title,
    nextEventDesc: nextEvent.event.description,
    nextEventDaysUntil: nextEvent.daysUntil,
    playerCars: cars,
    playerNickname: playerNickname || undefined,
    leaderboardOptIn,
    lang: language,
  });
  const gossipList = lang === 'en' ? GRILLIKAHVILA_GOSSIP_EN : GRILLIKAHVILA_GOSSIP;
  const currentGossip = gossipList[gossipIdx % gossipList.length];

  const handleDrinkCoffee = () => {
    if (money < COFFEE_PRICE) {
      setCafeNote(
        tx(
          'Taskunpohjalla ei riitä kolikot kahvikuppiin (3 €).',
          'Not enough cash for a cup of coffee (3 €).'
        )
      );
      return;
    }
    triggerUiFx({
      kind: 'drink_coffee',
      title: tx('KAHVI +10 % FOKUS', 'COFFEE +10% FOCUS'),
      subtitle: 'Nelostien Grillikahvila',
    });
    useGameStore.setState((st) => {
      const idx = TIME_OF_DAY_ORDER.indexOf(st.timeOfDay);
      const nextIdx = (idx + 1) % TIME_OF_DAY_ORDER.length;
      const dayInc = idx + 1 >= TIME_OF_DAY_ORDER.length ? 1 : 0;
      return {
        money: st.money - COFFEE_PRICE,
        day: st.day + dayInc,
        timeOfDay: TIME_OF_DAY_ORDER[nextIdx],
        fiilis: dayInc > 0 ? 0 : Math.min(100, st.fiilis + 10),
        toastMessage: tx(
          '☕ Kuuma suodatinkahvi nautittu Grillikahvilassa! (+10 % Fokus • ⏱ +1 jakso)',
          '☕ Hot filter coffee enjoyed at Grillikahvila! (+10% Focus • ⏱ +1 period)'
        ),
      };
    });
    setCafeNote(
      tx(
        'Höyryävä suodatinkahvi maistuu taivaalliselta ikkunapöydässä Nelostien liikennettä katsellessa. (+10 % Fokus)',
        'A steaming cup of filter coffee tastes great by the window watching Highway E75 traffic roll by. (+10% Focus)'
      )
    );
  };

  const handleEatLihapiirakka = () => {
    if (money < LIHIS_PRICE) {
      setCafeNote(
        tx(
          'Rahat eivät riitä lihapiirakkaan (7 €).',
          'Not enough cash for a meat pie (7 €).'
        )
      );
      return;
    }
    triggerUiFx({
      kind: 'eat',
      title: tx('LIHAPIIRAKKA +25 %', 'MEAT PIE +25% FOCUS'),
      subtitle: tx('Kahdella nakilla & sinapilla', 'With two sausages & mustard'),
    });
    useGameStore.setState((st) => {
      const idx = TIME_OF_DAY_ORDER.indexOf(st.timeOfDay);
      const nextIdx = (idx + 1) % TIME_OF_DAY_ORDER.length;
      const dayInc = idx + 1 >= TIME_OF_DAY_ORDER.length ? 1 : 0;
      return {
        money: st.money - LIHIS_PRICE,
        day: st.day + dayInc,
        timeOfDay: TIME_OF_DAY_ORDER[nextIdx],
        fiilis: dayInc > 0 ? 0 : Math.min(100, st.fiilis + 25),
        toastMessage: tx(
          '🌭 Lihapiirakka kahdella nakilla syöty! (+25 % Fokus • ⏱ +1 jakso)',
          '🌭 Meat pie with two sausages eaten! (+25% Focus • ⏱ +1 period)'
        ),
      };
    });
    useGameStore.getState().unlockAchievements(['grillikahvila_regular']);
    setCafeNote(
      tx(
        'Kunnon höyryävä lihapiirakka kahdella nakilla ja sinapilla! Nyt jaksaa taas paahtaa pohjoiseen. (+25 % Fokus)',
        'A piping hot meat pie loaded with two sausages and mustard! Ready to hit the highway again. (+25% Focus)'
      )
    );
  };

  const handleHearGossip = () => {
    audioEngine.playShiftClunk(false);
    setGossipIdx((prev) => (prev + 1) % GRILLIKAHVILA_GOSSIP.length);
    setShowGossip(true);
    setShowNewspaper(false);
    setCafeNote(null);
  };

  const handleReadNewspaper = () => {
    audioEngine.playPageFlipSfx();
    setShowNewspaper((prev) => {
      if (!prev) {
        useGameStore.getState().unlockAchievements(['newspaper_reader']);
      }
      return !prev;
    });
    setShowGossip(false);
    setCafeNote(null);
  };

  return (
    <div className="comic-card overflow-hidden bg-[#141c2c]">
      {/* Top 3-Tab Switcher: Kahvila | Ruplapotti | SokeriPokeri */}
      <div className="grid grid-cols-1 gap-2 border-b-2 border-slate-950 bg-slate-900/95 p-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab('cafe')}
          className={`comic-btn flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-black transition sm:text-sm ${
            activeTab === 'cafe'
              ? 'bg-amber-400 text-slate-950'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <Coffee className="h-4 w-4" aria-hidden="true" />
          <span>{tx('Kahvila, Juorut & Lehti', 'Café, Gossip & Newspaper')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ruplapotti')}
          className={`comic-btn flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-black transition sm:text-sm ${
            activeTab === 'ruplapotti'
              ? 'bg-red-500 text-white'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <Dices className="h-4 w-4" aria-hidden="true" />
          <span>{tx('🍒 Ruplapotti (5 linjaa)', '🍒 Ruplapotti (5 Lines)')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sokeripokeri')}
          className={`comic-btn flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-black transition sm:text-sm ${
            activeTab === 'sokeripokeri'
              ? 'bg-cyan-400 text-slate-950'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <Spade className="h-4 w-4" aria-hidden="true" />
          <span>🃏 SokeriPokeri</span>
        </button>
      </div>

      {/* TAB 1: CAFÉ COUNTER, GOSSIP & NEWSPAPER */}
      {activeTab === 'cafe' && (
        <div className="space-y-4 p-4 sm:p-5">
          {/* Quick Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2 text-xs">
            <span className="text-slate-300">
              {tx(
                'Lämmin sisätila Nelostien pohjoisväylän varressa — kahvia, lihapiirakkaa, juoruja, päivän lehti ja kaksi pelikonetta nurkassa!',
                'Cozy roadside diner along Highway E75 — fresh coffee, meat pies, local gossip, the daily newspaper, and two arcade machines in the corner!'
              )}
            </span>
            <span className="font-mono font-black text-amber-400">
              {tx('Fokus:', 'Focus:')} {fiilis} %
            </span>
          </div>

          {cafeNote && (
            <div className="rounded-xl border border-amber-400/50 bg-amber-950/40 px-4 py-2.5 text-xs font-bold text-amber-100 sm:text-sm">
              {cafeNote}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Coffee */}
            <div className="comic-panel flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Coffee className="h-5 w-5" aria-hidden="true" />
                    <h2 className="font-comic text-xl tracking-wide text-white">
                      {tx('Juo suodatinkahvi', 'Filter Coffee')}
                    </h2>
                  </div>
                  <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-xs font-black text-amber-300">
                    {COFFEE_PRICE} €
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  {tx(
                    'Tuoretta pannukahvia lämpimässä sisätilassa ikkunapöydässä. Virkistää kuskin reaktioita ennen seuraavia vetoja!',
                    'Fresh brewed coffee by the window table. Sharpens your reaction times before the next drag run!'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDrinkCoffee}
                className="comic-btn mt-4 min-h-[44px] w-full rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 sm:text-sm"
              >
                ☕ {tx(`Ota kuppi kahvia (${COFFEE_PRICE} € • +10 % Fokus)`, `Order Coffee (${COFFEE_PRICE} € • +10 % Focus)`)}
              </button>
            </div>

            {/* Lihapiirakka */}
            <div className="comic-panel flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-orange-400">
                    <Utensils className="h-5 w-5" aria-hidden="true" />
                    <h2 className="font-comic text-xl tracking-wide text-white">
                      {tx('Syö lihapiirakka', 'Meat Pie & Sausages')}
                    </h2>
                  </div>
                  <span className="rounded-md bg-orange-500/20 px-2 py-0.5 font-mono text-xs font-black text-orange-300">
                    {LIHIS_PRICE} €
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  {tx(
                    'Legendaarinen Nelostien lihapiirakka kahdella nakilla, sinapilla ja kurkkusalaatilla. Pitää nälän loitolla Rovaniemelle asti!',
                    'Legendary Highway E75 meat pie loaded with two sausages, mustard, and relish. Keeps you going all the way to Rovaniemi!'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleEatLihapiirakka}
                className="comic-btn mt-4 min-h-[44px] w-full rounded-xl bg-orange-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-orange-300 sm:text-sm"
              >
                🌭 {tx(`Tilaa lihapiirakka (${LIHIS_PRICE} € • +25 % Fokus)`, `Order Meat Pie (${LIHIS_PRICE} € • +25 % Focus)`)}
              </button>
            </div>

            {/* Hear Gossip */}
            <div className="comic-panel flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sky-400">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    <h2 className="font-comic text-xl tracking-wide text-white">
                      {tx('Kuule juorut', 'Local Gossip')}
                    </h2>
                  </div>
                  <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-black text-emerald-300">
                    {tx('ILMAINEN', 'FREE')}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  {tx(
                    'Istahda kanta-asiakkaiden ja rekkakuskien pöytään kuuntelemaan tuoreimmat Nelostien ja Lahden autopiirien juorut.',
                    'Sit down with the regulars and truckers to hear the latest rumors from Highway E75 and the Lahti car scene.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleHearGossip}
                className="comic-btn mt-4 min-h-[44px] w-full rounded-xl bg-sky-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-sky-300 sm:text-sm"
              >
                💬 {tx('Kuuntele kahvipöydän juorut', 'Listen to Coffee Table Gossip')}
              </button>
            </div>

            {/* Read Daily Newspaper */}
            <div className="comic-panel flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-200">
                    <Newspaper className="h-5 w-5" aria-hidden="true" />
                    <h2 className="font-comic text-xl tracking-wide text-white">
                      {tx('Lue päivän lehti', 'Daily Newspaper')}
                    </h2>
                  </div>
                  <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-black text-emerald-300">
                    {tx('ILMAINEN', 'FREE')}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  {tx(
                    'Pöydällä odottaa tuore Päijät-Hämeen Sanomat — päivän uutiset, säätiedot, varikkohuhut ja pikkuilmoitukset.',
                    'A fresh copy of Päijät-Hämeen Sanomat sits on the table — today’s headlines, weather, pit lane buzz, and classifieds.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReadNewspaper}
                className="comic-btn mt-4 min-h-[44px] w-full rounded-xl bg-slate-200 px-4 py-2 text-xs font-black text-slate-950 hover:bg-white sm:text-sm"
              >
                📰{' '}
                {showNewspaper
                  ? tx('Sulje päivän lehti', 'Close Newspaper')
                  : tx('Avaa Päijät-Hämeen Sanomat', 'Read Päijät-Hämeen Sanomat')}
              </button>
            </div>
          </div>

          {/* Gossip Speech Bubble */}
          {showGossip && (
            <div className="rounded-2xl border-2 border-sky-400/60 bg-sky-950/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-400 px-2 py-0.5 text-[11px] font-black text-slate-950">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {currentGossip.speaker}
                </span>
                <button
                  type="button"
                  onClick={handleHearGossip}
                  className="text-xs font-bold text-sky-300 underline hover:text-white"
                >
                  {tx('Kuuntele seuraava juoru →', 'Hear another rumor →')}
                </button>
              </div>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-sky-50">
                {currentGossip.text}
              </p>
            </div>
          )}

          {/* Daily Newspaper View — Authentic Vintage Finnish Broadsheet Layout */}
          {showNewspaper && (
            <article className="rounded-sm border-2 border-stone-900 bg-[#f2ead6] p-4 font-serif text-stone-950 shadow-2xl sm:p-6">
              {/* Broadsheet Masthead */}
              <header className="border-b-4 border-double border-stone-900 pb-2.5 text-center">
                <div className="flex flex-wrap items-center justify-between gap-1 border-y border-stone-800 py-1 font-sans text-[10px] font-bold uppercase tracking-widest text-stone-700">
                  <span>{tx('Perustettu 1954 • Lahti', 'Est. 1954 • Lahti')}</span>
                  <span>{newspaper.dateLabel}</span>
                  <span>{newspaper.edition}</span>
                </div>
                <h3 className="mt-2 font-serif text-3xl font-black tracking-tight text-stone-950 sm:text-4xl">
                  PÄIJÄT-HÄMEEN SANOMAT
                </h3>
                <p className="mt-0.5 text-[11px] italic tracking-wide text-stone-700">
                  {tx(
                    'Päijät-Hämeen riippumaton äänenkannattaja — Autoilu, paikallisuutiset ja kotiseutu',
                    'The Independent Voice of Päijät-Häme — Motoring, Local News & Community'
                  )}
                </p>
              </header>

              {/* Breaking Street Race Banner */}
              {newspaper.streetRaceAlert && (
                <div className="mt-3 border-y-2 border-stone-950 bg-stone-900 px-3 py-1.5 text-center font-sans text-xs font-black uppercase tracking-wider text-amber-300">
                  {newspaper.streetRaceAlert}
                </div>
              )}

              {/* Classic 3-Column Broadsheet Body */}
              <div className="mt-4 grid gap-5 lg:grid-cols-12">
                {/* Left 8 Columns: Lead Story + 2-Column Body + Local Briefs */}
                <div className="space-y-4 lg:col-span-8 lg:border-r lg:border-stone-800/40 lg:pr-5">
                  {/* Lead Article */}
                  <section>
                    <div className="font-sans text-[10px] font-black uppercase tracking-[0.2em] text-stone-600">
                      {tx('Pääuutinen • Kotimaa & Moottoriurheilu', 'Front Page • Local & Motorsport')}
                    </div>
                    <h4 className="mt-1 font-serif text-2xl font-black uppercase leading-tight tracking-tight text-stone-950 sm:text-3xl">
                      {newspaper.mainHeadline}
                    </h4>
                    <p className="mt-1.5 border-b border-stone-400 pb-2 text-sm font-bold italic leading-snug text-stone-800">
                      {newspaper.mainLead}
                    </p>

                    <div className="mt-3 text-justify text-xs leading-relaxed text-stone-900 sm:columns-2 sm:gap-5 sm:text-[13px]">
                      <p className="first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-4xl first-letter:font-black first-letter:leading-[0.85] first-letter:text-stone-950">
                        {newspaper.mainBody}
                      </p>
                      <p className="mt-2.5 sm:mt-2">{newspaper.pitRumor}</p>
                    </div>
                  </section>

                  {/* Dedicated Motorsports / Racing News Column */}
                  <section className="border-t-2 border-stone-900 pt-3">
                    <div className="mb-2.5 flex items-center justify-between border-b-2 border-stone-900 bg-stone-900 px-2.5 py-1 text-stone-100">
                      <span className="font-sans text-[10px] font-black uppercase tracking-[0.2em]">
                        🏁 {tx('MOOTTORIURHEILU & KISAUUTISET', 'MOTORSPORT & RACE NEWS')}
                      </span>
                      <span className="text-[10px] italic text-stone-300">Vesivehmaa &amp; Päijät-Häme</span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {newspaper.motorsportNews.map((item, idx) => (
                        <div
                          key={item.title}
                          className={
                            idx === 0
                              ? 'sm:border-r sm:border-stone-800/30 sm:pr-4'
                              : ''
                          }
                        >
                          <h5 className="font-serif text-sm font-black leading-snug text-stone-950">
                            <strong className="font-sans text-xs font-black uppercase tracking-wide text-stone-950">
                              {tx('MOOTTORIURHEILU - ', 'MOTORSPORT - ')}
                            </strong>
                            {item.title}
                          </h5>
                          <p className="mt-1 text-justify text-xs leading-relaxed text-stone-800">
                            {item.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Horizontal Rule + Local News Columns */}
                  <section className="border-t-2 border-stone-900 pt-3">
                    <div className="mb-2.5 flex items-center justify-between border-b border-stone-400 pb-1">
                      <span className="font-sans text-[10px] font-black uppercase tracking-[0.18em] text-stone-800">
                        {tx('Lyhyesti Päijät-Hämeestä', 'Päijät-Häme in Brief')}
                      </span>
                      <span className="text-[10px] italic text-stone-600">
                        {tx('Toimituksen poiminnat', 'Editors’ Picks')}
                      </span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {newspaper.randomNews.map((item, idx) => (
                        <div
                          key={item.title}
                          className={
                            idx === 0
                              ? 'sm:border-r sm:border-stone-800/30 sm:pr-4'
                              : ''
                          }
                        >
                          <h5 className="font-serif text-sm font-black leading-snug text-stone-950">
                            {item.title}
                          </h5>
                          <p className="mt-1 text-justify text-xs leading-relaxed text-stone-800">
                            {item.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Local Event + Weather Row */}
                  <section className="grid gap-4 border-t border-stone-400 pt-3 sm:grid-cols-2">
                    <div className="sm:border-r sm:border-stone-800/30 sm:pr-4">
                      <div className="font-sans text-[10px] font-black uppercase tracking-widest text-stone-700">
                        {tx('Alueen tapahtumat', 'Local Events')}
                      </div>
                      <div className="mt-1 text-xs font-black text-stone-950">
                        {newspaper.localEventTitle}
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-stone-800">
                        {newspaper.localEventText}
                      </p>
                    </div>
                    <div>
                      <div className="font-sans text-[10px] font-black uppercase tracking-widest text-stone-700">
                        {tx('Sää & Nelostien ajokeli', 'Weather & E75 Road Conditions')}
                      </div>
                      <p className="mt-1 text-xs leading-snug text-stone-800">
                        {newspaper.trafficNote}
                      </p>
                    </div>
                  </section>
                </div>

                {/* Right 4 Columns: NÄPPISPALSTA (Grumpy Readers' Column) */}
                <aside className="flex flex-col justify-between lg:col-span-4">
                  <div className="border-2 border-stone-900 bg-[#ebe1c9] p-3">
                    <div className="border-b-2 border-stone-900 pb-1.5 text-center">
                      <div className="font-serif text-base font-black uppercase tracking-wider text-stone-950">
                        {tx('NÄPPISPALSTA', 'READERS’ RANTS')}
                      </div>
                      <div className="font-sans text-[9px] font-bold uppercase tracking-widest text-stone-700">
                        {tx('Lukijoiden lyhyet napinat & murinat', 'Short complaints from local readers')}
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-3">
                      {newspaper.nappisEntries.map((entry, idx) => (
                        <div
                          key={idx}
                          className="border-b border-dotted border-stone-700/60 pb-2.5 last:border-b-0 last:pb-0"
                        >
                          <p className="text-justify text-xs leading-snug text-stone-900">
                            “{entry.text}”
                          </p>
                          <div className="mt-1 text-right text-[11px] font-bold italic text-stone-700">
                            — {entry.author}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Vintage Classified Ad Box */}
                  <div className="mt-4 border-2 border-dashed border-stone-800 bg-[#f7f1e1] p-2.5">
                    <div className="border-b border-stone-400 pb-0.5 text-center font-sans text-[10px] font-black uppercase tracking-[0.2em] text-stone-800">
                      {tx('Pikkuilmoitukset', 'Classified Ads')}
                    </div>
                    <p className="mt-1.5 text-center text-xs font-semibold leading-snug text-stone-900">
                      {newspaper.classifiedAd}
                    </p>
                  </div>
                </aside>
              </div>
            </article>
          )}
        </div>
      )}

      {/* TAB 2: RUPLAPOTTI 5-LINE ARCADE SLOT MACHINE */}
      {activeTab === 'ruplapotti' && (
        <div className="p-3 sm:p-5">
          <RuplapottiMachine />
        </div>
      )}

      {/* TAB 3: SOKERIPOKERI VIDEO POKER CABINET */}
      {activeTab === 'sokeripokeri' && (
        <div className="p-3 sm:p-5">
          <SokeriPokeriMachine />
        </div>
      )}
    </div>
  );
}

/**
 * Full-page LocationShell screen opened from the Grillikahvila map pin on LahtiMapHub.
 */
export function GrillikahvilaScreen() {
  const { tx } = useI18n();
  return (
    <LocationShell
      title="Nelostien Grillikahvila"
      subtitle={tx(
        'E75 Pohjoinen • Pysähdyspaikka — Lämmin sisätila, kahvia, lihapiirakkaa, Ruplapotti & SokeriPokeri',
        'Highway E75 North • Rest Stop — Cozy diner, coffee, meat pies, Ruplapotti & SokeriPokeri'
      )}
      accentColor="#f59e0b"
      sceneImage="/scenes/grillikahvila.jpg"
    >
      <GrillikahvilaBody />
    </LocationShell>
  );
}

interface GrillikahvilaModalProps {
  roadKm?: number | null;
  onClose: () => void;
}

/**
 * Mid-drive overlay opened when pulling into the Grillikahvila rest stop while driving E75 Northbound.
 */
export function GrillikahvilaModal({ roadKm = null, onClose }: GrillikahvilaModalProps) {
  const { tx } = useI18n();
  const money = useGameStore((s) => s.money);
  const fiilis = useGameStore((s) => s.fiilis);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0b0f17]/95 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Nelostien Grillikahvila"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="comic-btn inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            <span>
              {roadKm !== null
                ? tx(
                    `Jatka matkaa Nelostiellä (${roadKm.toFixed(1)} km)`,
                    `Continue on Highway E75 (${roadKm.toFixed(1)} km)`
                  )
                : tx('Takaisin kartalle', 'Back to Map')}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <div className="comic-panel flex items-center gap-1.5 px-3 py-1.5 text-xs font-black">
              <span className="text-slate-400">{tx('Fokus:', 'Focus:')}</span>
              <span className="font-mono text-amber-400">{fiilis} %</span>
            </div>
            <div className="comic-panel flex items-center gap-1.5 px-3 py-1.5 text-xs font-black">
              <Coins className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="font-mono text-emerald-400">
                {money.toLocaleString('fi-FI')} €
              </span>
            </div>
          </div>
        </div>

        <div className="comic-card relative h-44 w-full overflow-hidden border-2 border-slate-950 bg-slate-900 sm:h-56">
          <img
            src="/scenes/grillikahvila.jpg"
            alt="Nelostien Grillikahvila"
            className="h-full w-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/25 to-transparent" />
          <div className="absolute bottom-3 left-4">
            <h1 className="font-comic text-3xl tracking-wide text-white drop-shadow-[2px_2px_0_#020617]">
              NELOSTIEN GRILLIKAHVILA
            </h1>
            <p className="text-xs font-bold text-amber-200">
              {tx('E75 Pohjoinen • Pysähdyspaikka km 22', 'Highway E75 North • Rest Stop km 22')}
            </p>
          </div>
        </div>

        <GrillikahvilaBody />
      </div>
    </div>
  );
}
