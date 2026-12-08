import { useEffect } from 'react';
import { CalendarModal } from './components/CalendarModal';
import { CharacterCreatorModal } from './components/CharacterCreatorModal';
import { CloudSaveReminderModal } from './components/CloudSaveModal';
import { ComicFxOverlay } from './components/ComicFxOverlay';
import { HelpGuideModal } from './components/HelpGuideModal';
import { LahtiMapHub } from './components/LahtiMapHub';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MobileGameNavDock } from './components/MobileGameNavDock';
import { MorningWakeupModal } from './components/MorningWakeupModal';
import { SeoManager } from './components/SeoManager';
import { SettingsModal } from './components/SettingsModal';
import { SmsNotificationModal } from './components/SmsNotificationModal';
import { TitleSplashScreen } from './components/TitleSplashScreen';
import { TopStatusBar } from './components/TopStatusBar';
import { KilpiainenScreen } from './components/locations/KilpiainenScreen';
import { DetailPutkaScreen } from './components/locations/DetailPutkaScreen';
import { GrillikahvilaScreen } from './components/locations/GrillikahvilaModal';
import { KujalaShopScreen } from './components/locations/KujalaShopScreen';
import { KukonkoivuScreen } from './components/locations/KukonkoivuScreen';
import { LauneDealershipScreen } from './components/locations/LauneDealershipScreen';
import { LiipolaHomeScreen } from './components/locations/LiipolaHomeScreen';
import { MoysaEssoScreen } from './components/locations/MoysaEssoScreen';
import { NettiScreen } from './components/locations/NettiScreen';
import { SopenkorpiGarageScreen } from './components/locations/SopenkorpiGarageScreen';
import { VesivehmaaScreen } from './components/locations/VesivehmaaScreen';
import { WheelSpinModal } from './components/WheelSpinModal';
import { DragRaceCanvas } from './components/race/DragRaceCanvas';
import { E75HighwayCanvas } from './components/race/E75HighwayCanvas';
import { SeasonSummaryModal } from './components/race/SeasonSummaryModal';
import { TimeSlipModal } from './components/race/TimeSlipModal';
import { audioEngine } from './engine/audioEngine';
import { getOrCreateRecoveryKey, uploadCurrentSaveToCloud } from './data/cloudSave';
import { DomTranslator } from './i18n/DomTranslator';
import { useI18n } from './i18n/translations';
import { useGameStore } from './store/useGameStore';

export default function App() {
  const { tx } = useI18n();
  const currentLocation = useGameStore((s) => s.currentLocation);
  const activeRace = useGameStore((s) => s.activeRace);
  const titleScreenVisible = useGameStore((s) => s.titleScreenVisible);
  const hasCreatedCharacter = useGameStore((s) => s.hasCreatedCharacter);
  const dismissTitleScreen = useGameStore((s) => s.dismissTitleScreen);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const clearToast = useGameStore((s) => s.clearToast);
  const muted = useGameStore((s) => s.muted);
  const sfxVolume = useGameStore((s) => s.sfxVolume);
  const day = useGameStore((s) => s.day);
  const money = useGameStore((s) => s.money);
  const carsCount = useGameStore((s) => s.cars.length);
  const totalCareerWins = useGameStore((s) => s.totalCareerWins);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const garageTier = useGameStore((s) => s.garageTier);
  const kukonkoivuUnlockModalOpen = useGameStore((s) => s.kukonkoivuUnlockModalOpen);
  const dismissKukonkoivuUnlockModal = useGameStore((s) => s.dismissKukonkoivuUnlockModal);
  const setLocation = useGameStore((s) => s.setLocation);

  // Ensure a cryptographically random recovery key exists in localStorage on launch
  useEffect(() => {
    getOrCreateRecoveryKey();
  }, []);

  // Automatic debounced background cloud save whenever player progress changes
  useEffect(() => {
    if (!hasCreatedCharacter) return;
    const timer = window.setTimeout(() => {
      void uploadCurrentSaveToCloud();
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [hasCreatedCharacter, day, money, carsCount, totalCareerWins, divisionIndex, garageTier]);

  // Mobile Audio Requirement: Unlock & resume AudioContext on first user touch/click
  useEffect(() => {
    audioEngine.setMuted(muted);
    audioEngine.setVolume(sfxVolume / 100);
    const unlockOnce = () => {
      audioEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, [muted, sfxVolume]);

  // Auto-dismiss toast messages
  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => clearToast(), 6200);
    return () => window.clearTimeout(t);
  }, [toastMessage, clearToast]);

  // Cinematic VARTTIMAILI Title Screen when starting a new game / career
  if (titleScreenVisible && !hasCreatedCharacter) {
    return (
      <>
        <SeoManager />
        <DomTranslator />
        <TitleSplashScreen onStart={dismissTitleScreen} />
        <SettingsModal />
      </>
    );
  }

  // Fullscreen Canvas drag race when activeRace is set
  if (activeRace) {
    return (
      <>
        <SeoManager />
        <DomTranslator />
        <DragRaceCanvas setup={activeRace} />
      </>
    );
  }

  // Fullscreen Canvas E75 Motorway top-speed test
  if (currentLocation === 'e75') {
    return (
      <>
        <SeoManager />
        <DomTranslator />
        <E75HighwayCanvas />
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b0f17] text-slate-100">
      <SeoManager />
      <DomTranslator />
      <TopStatusBar />

      <main className="flex flex-1 flex-col pb-[86px] sm:pb-[98px]">
        {currentLocation === 'map' && <LahtiMapHub />}
        {currentLocation === 'vesivehmaa' && <VesivehmaaScreen />}
        {currentLocation === 'kukonkoivu' && <KukonkoivuScreen />}
        {currentLocation === 'grillikahvila' && <GrillikahvilaScreen />}
        {currentLocation === 'kilpiainen' && <KilpiainenScreen />}
        {currentLocation === 'moysa' && <MoysaEssoScreen />}
        {currentLocation === 'sopenkorpi' && <SopenkorpiGarageScreen />}
        {currentLocation === 'laune' && <LauneDealershipScreen dealershipId="laune" />}
        {currentLocation === 'mukkula' && <LauneDealershipScreen dealershipId="mukkula" />}
        {currentLocation === 'ahtiala' && <LauneDealershipScreen dealershipId="ahtiala" />}
        {currentLocation === 'kujala' && <KujalaShopScreen />}
        {currentLocation === 'detailputka' && <DetailPutkaScreen />}
        {currentLocation === 'liipola' && <LiipolaHomeScreen />}
        {currentLocation === 'netti' && <NettiScreen />}
      </main>

      {/* Persistent Mobile-First Bottom Game Navigation Dock & Command Sheet */}
      <MobileGameNavDock />

      {/* Modals (Native <dialog>) */}
      <CharacterCreatorModal />
      <CloudSaveReminderModal />
      <LeaderboardModal />
      <HelpGuideModal />
      <CalendarModal />
      <MorningWakeupModal />
      <SmsNotificationModal />
      <TimeSlipModal />
      <SeasonSummaryModal />
      <WheelSpinModal />
      <SettingsModal />

      {/* Kukonkoivu Track Unlock Modal (at 2. Div) */}
      {kukonkoivuUnlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border-2 border-amber-400 bg-slate-900 p-5 text-center text-white shadow-2xl">
            <div className="text-3xl">🏭🏁</div>
            <h2 className="mt-1 font-comic text-2xl tracking-wider text-amber-300">
              {tx('UUSI RATA AVATTU: KUKONKOIVUN SUORA!', 'NEW TRACK UNLOCKED: KUKONKOIVU STRAIGHT!')}
            </h2>
            <p className="mt-2 text-xs font-bold leading-relaxed text-slate-300">
              {tx(
                'Pääsit 2. divisioonaan ja Hollolan Kukonkoivun teollisuusalueen 32 kuskin haasteturnaukset ovat nyt auki kartan länsilaidalla! Voita 8 erikoissarjaa ja lunasta salaiset keräilyautot talliisi!',
                'You reached Division 2 and the 32-driver knockout brackets at Kukonkoivu Industrial Park (Hollola) are now open on the west side of the map! Win all 8 special series to claim secret collector cars for your garage!'
              )}
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => dismissKukonkoivuUnlockModal()}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-black text-slate-200 hover:bg-slate-700"
              >
                {tx('Myöhemmin', 'Later')}
              </button>
              <button
                type="button"
                onClick={() => {
                  dismissKukonkoivuUnlockModal();
                  setLocation('kukonkoivu');
                }}
                className="flex-1 rounded-xl bg-amber-400 py-2.5 text-xs font-black uppercase text-slate-950 hover:bg-amber-300"
              >
                {tx('Tutustu Kukonkoivuun →', 'Explore Kukonkoivu →')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Comic Visual FX & Audio Juice Overlay */}
      <ComicFxOverlay />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-3 bottom-4 z-50 mx-auto max-w-md safe-bottom"
        >
          <div
            onClick={() => clearToast()}
            className="cursor-pointer rounded-xl border border-amber-500/50 bg-slate-900/95 px-4 py-3 text-center text-xs font-semibold text-amber-100 shadow-2xl backdrop-blur-md sm:text-sm"
          >
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
