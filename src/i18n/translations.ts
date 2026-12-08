import { useGameStore } from '../store/useGameStore';

export type GameLanguage = 'fi' | 'en';

export const TRANSLATIONS = {
  fi: {
    // Global & Nav
    backToMap: 'Takaisin kartalle',
    settings: 'Asetukset',
    map: 'Kartta',
    netti: 'Netti',
    guide: 'Ohje',
    calendar: 'Kalenteri',
    leaderboard: 'Top 10',
    close: 'Sulje',
    continue: 'Jatka',
    save: 'Tallenna',
    buy: 'Osta',
    install: 'Asenna',
    remove: 'Irrota',
    stock: 'Vakio',
    freeSlot: 'Vapaa / Vakio',
    installed: 'Asennettu',
    inStorage: 'Varastossa',
    noCar: 'Ei autoa',
    money: 'Raha',
    focus: 'Fokus',
    day: 'Päivä',

    // Settings Modal
    settingsTitle: 'PELIN ASETUKSET',
    settingsSubtitle: 'Kieli, äänet ja pelituntuma — tallentuu automaattisesti',
    languageLabel: 'Pelin kieli / Language',
    langFi: '🇫🇮 Suomi',
    langEn: '🇬🇧 English',
    langHint: 'Vaihtaa koko pelin kielen välittömästi ilman sivun latausta.',
    audioSection: 'Ääniasetukset',
    muteAudio: 'Mykistä kaikki äänet',
    sfxVolume: 'Äänenvoimakkuus (Moottori & SFX)',
    fxSection: 'Visuaaliset tehosteet',
    screenShake: 'Kameran tärinä (Screen Shake)',
    screenShakeDesc: 'Tärinä lähdössä, vaihteenvaihdoissa, NOS:lla ja rikkoutumisissa.',

    // Garage 4 Flat Tabs
    tabCars: 'Autot',
    tabTuningParts: 'Viritys & Osat',
    tabSetupDyno: 'Säädöt & Dyno',
    tabMaintenance: 'Huolto & Korjaus',
    replaceFreshTires: 'Vaihda ehjiin renkaisiin',
    buyPartsKujala: 'Osta osia Kujalasta →',
    pitTuning: 'Varikkosäädöt',
    rivalCard: 'Haastajan autokortti',

    // Shop filters
    filterAll: 'Kaikki',
    filterEngine: 'Moottori',
    filterEv: 'Sähkö (EV)',
    filterGearbox: 'Vaihteisto',
    filterDiff: 'Perä',
    filterTires: 'Renkaat',
    filterWeight: 'Kevennys',
    hideIncompatible: 'Piilota epäsopivat osat',

    // Locations
    locVesivehmaa: 'Vesivehmaan lentokenttä',
    locKukonkoivu: 'Kukonkoivu',
    locGarage: 'Oma Talli',
    locKujala: 'Kujala Tuning Shop',
    locMoysa: 'Möysän PREsso',
    locKilpiainen: 'Kilpiäisten terassi',
    locLiipola: 'Oma Kämppä — Liipola',
    locMotari: 'Motari (E75)',
  },
  en: {
    // Global & Nav (Clean, natural English)
    backToMap: 'Back to Map',
    settings: 'Settings',
    map: 'Map',
    netti: 'Browser',
    guide: 'Guide',
    calendar: 'Calendar',
    leaderboard: 'Top 10',
    close: 'Close',
    continue: 'Continue',
    save: 'Save',
    buy: 'Buy',
    install: 'Install',
    remove: 'Remove',
    stock: 'Stock',
    freeSlot: 'Empty / Stock',
    installed: 'Installed',
    inStorage: 'In Storage',
    noCar: 'No Car',
    money: 'Cash',
    focus: 'Fokke',
    day: 'Day',

    // Settings Modal
    settingsTitle: 'GAME SETTINGS',
    settingsSubtitle: 'Language, audio and gameplay feel — saved automatically',
    languageLabel: 'Game Language / Kieli',
    langFi: '🇫🇮 Suomi',
    langEn: '🇬🇧 English',
    langHint: 'Switches the game language immediately without reloading.',
    audioSection: 'Audio Settings',
    muteAudio: 'Mute all audio',
    sfxVolume: 'Volume (Engine & SFX)',
    fxSection: 'Visual Effects',
    screenShake: 'Camera Shake (Screen Shake)',
    screenShakeDesc: 'Camera vibration on launch, gear shifts, NOS boost, and breakdowns.',

    // Garage Tabs
    tabCars: 'Cars',
    tabTuningParts: 'Tuning & Parts',
    tabSetupDyno: 'Setup & Dyno',
    tabMaintenance: 'Service & Repair',
    replaceFreshTires: 'Fit Fresh Tires',
    buyPartsKujala: 'Buy Parts at Kujala →',
    pitTuning: 'Pit Setup',
    rivalCard: 'Rival Car Card',

    // Shop filters
    filterAll: 'All',
    filterEngine: 'Engine',
    filterEv: 'Electric (EV)',
    filterGearbox: 'Gearbox',
    filterDiff: 'Differential',
    filterTires: 'Tires',
    filterWeight: 'Weight',
    hideIncompatible: 'Hide incompatible parts',

    // Locations
    locVesivehmaa: 'Vesivehmaa Airfield',
    locKukonkoivu: 'Kukonkoivu',
    locGarage: 'My Garage',
    locKujala: 'Kujala Tuning Shop',
    locMoysa: 'Möysän PREsso',
    locKilpiainen: 'Kilpiäinen Terrace',
    locLiipola: 'Home — Liipola',
    locMotari: 'Highway E75',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.fi;

/** Hook for components to translate UI labels reactively */
export function useI18n() {
  const lang = useGameStore((s) => s.language);
  const t = (key: TranslationKey): string => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.fi[key];
  const tx = (fiText: string, enText: string): string => (lang === 'en' ? enText : fiText);
  return { lang, t, tx };
}

/** Rival speech bubbles shown during drag races (FI + natural EN) */
export interface SpeechBubblePool {
  preLaunch: string[];
  aiWheelspin: string[];
  aiLeading: string[];
  playerOvertake: string[];
  aiBreakdown: string[];
}

export const RIVAL_SPEECH_BUBBLES: Record<GameLanguage, SpeechBubblePool> = {
  fi: {
    preLaunch: [
      'Nyt nähdään pysyykö sun kottero viivalla!',
      'Älä polta kytkintä heti lähtöön!',
      'Tästä ei jää ku kuminkäry sulle!',
      'Kujalan osat ei pelasta sua tänään!',
      'Paina kaasua jos uskallat!',
    ],
    aiWheelspin: [
      'PERKELE! Ei pidä yhtään!',
      'Saatana, renkaat lyö tyhjää!',
      'Vittu tätä pitoa, liikaa ahtoja!',
      'Perä irtoaa! Pitoa, pitoa!',
    ],
    aiLeading: [
      'Kato takavaloja vaan!',
      'Tää kulkee ku juna!',
      'Nähdään maalissa, jos pääset sinne asti!',
      'Eihän sulla ole mitään jakoa!',
    ],
    playerOvertake: [
      'MITÄ?! Mistä tuo veto tuli?!',
      'Ei voi olla totta — ohi meni!',
      'PERKELE, mikä kone tuolla pellin alla on?!',
      'Nyt loppuu vaihteet kesken!',
    ],
    aiBreakdown: [
      'EI SAATANA! Jotain hajosi!',
      'PERKELE! Kiertokanki kurkkasi!',
      'Vittu, nyt meni laatikko sileäksi!',
      'Savua nousee — tää oli tässä!',
    ],
  },
  en: {
    preLaunch: [
      'Let’s see if your car can hook off the line!',
      'Don’t fry your clutch on the launch!',
      'All you’re going to see is tire smoke!',
      'No amount of tuning will save you today!',
      'Floor it if you’ve got the nerve!',
    ],
    aiWheelspin: [
      'Damn it! Zero traction!',
      'Spinning all the way through first!',
      'Too much boost, no grip!',
      'The rear end is breaking loose!',
    ],
    aiLeading: [
      'Enjoy the view of my taillights!',
      'This thing pulls like a freight train!',
      'See you at the finish line!',
      'You’ve got nothing for me!',
    ],
    playerOvertake: [
      'WHAT?! Where did that pull come from?!',
      'No way — right past me!',
      'What on earth is under that hood?!',
      'I’m out of gears already!',
    ],
    aiBreakdown: [
      'Oh no! Something just let go!',
      'That’s a blown engine!',
      'The transmission just gave up!',
      'Smoke everywhere — I’m done!',
    ],
  },
};

export function pickSpeechBubble(
  situation: keyof SpeechBubblePool,
  lang: GameLanguage
): string {
  const list = RIVAL_SPEECH_BUBBLES[lang]?.[situation] ?? RIVAL_SPEECH_BUBBLES.fi[situation];
  return list[Math.floor(Math.random() * list.length)];
}
