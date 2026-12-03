import { useEffect } from 'react';
import { CalendarModal } from './components/CalendarModal';
import { CharacterCreatorModal } from './components/CharacterCreatorModal';
import { CloudSaveReminderModal } from './components/CloudSaveModal';
import { ComicFxOverlay } from './components/ComicFxOverlay';
import { HelpGuideModal } from './components/HelpGuideModal';
import { LahtiMapHub } from './components/LahtiMapHub';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MorningWakeupModal } from './components/MorningWakeupModal';
import { SmsNotificationModal } from './components/SmsNotificationModal';
import { TitleSplashScreen } from './components/TitleSplashScreen';
import { TopStatusBar } from './components/TopStatusBar';
import { KilpiainenScreen } from './components/locations/KilpiainenScreen';
import { DetailPutkaScreen } from './components/locations/DetailPutkaScreen';
import { GrillikahvilaScreen } from './components/locations/GrillikahvilaModal';
import { KujalaShopScreen } from './components/locations/KujalaShopScreen';
import { LauneDealershipScreen } from './components/locations/LauneDealershipScreen';
import { LiipolaHomeScreen } from './components/locations/LiipolaHomeScreen';
import { MoysaEssoScreen } from './components/locations/MoysaEssoScreen';
import { NettiScreen } from './components/locations/NettiScreen';
import { SopenkorpiGarageScreen } from './components/locations/SopenkorpiGarageScreen';
import { VesivehmaaScreen } from './components/locations/VesivehmaaScreen';
import { DragRaceCanvas } from './components/race/DragRaceCanvas';
import { E75HighwayCanvas } from './components/race/E75HighwayCanvas';
import { SeasonSummaryModal } from './components/race/SeasonSummaryModal';
import { TimeSlipModal } from './components/race/TimeSlipModal';
import { audioEngine } from './engine/audioEngine';
import { getOrCreateRecoveryKey, uploadCurrentSaveToCloud } from './data/cloudSave';
import { useGameStore } from './store/useGameStore';

export default function App() {
  const currentLocation = useGameStore((s) => s.currentLocation);
  const activeRace = useGameStore((s) => s.activeRace);
  const titleScreenVisible = useGameStore((s) => s.titleScreenVisible);
  const hasCreatedCharacter = useGameStore((s) => s.hasCreatedCharacter);
  const dismissTitleScreen = useGameStore((s) => s.dismissTitleScreen);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const clearToast = useGameStore((s) => s.clearToast);
  const muted = useGameStore((s) => s.muted);
  const day = useGameStore((s) => s.day);
  const money = useGameStore((s) => s.money);
  const carsCount = useGameStore((s) => s.cars.length);
  const totalCareerWins = useGameStore((s) => s.totalCareerWins);
  const divisionIndex = useGameStore((s) => s.divisionIndex);
  const garageTier = useGameStore((s) => s.garageTier);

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
    const unlockOnce = () => {
      audioEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, [muted]);

  // Auto-dismiss toast messages
  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => clearToast(), 3800);
    return () => window.clearTimeout(t);
  }, [toastMessage, clearToast]);

  // Cinematic VARTTIMAILI Title Screen when starting a new game / career
  if (titleScreenVisible && !hasCreatedCharacter) {
    return <TitleSplashScreen onStart={dismissTitleScreen} />;
  }

  // Fullscreen Canvas drag race when activeRace is set
  if (activeRace) {
    return <DragRaceCanvas setup={activeRace} />;
  }

  // Fullscreen Canvas E75 Motorway top-speed test
  if (currentLocation === 'e75') {
    return <E75HighwayCanvas />;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b0f17] text-slate-100">
      <TopStatusBar />

      <main className="flex flex-1 flex-col">
        {currentLocation === 'map' && <LahtiMapHub />}
        {currentLocation === 'vesivehmaa' && <VesivehmaaScreen />}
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
