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
    langFi: '🇫🇮 Suomi (Alkuperäinen)',
    langEn: '🇬🇧 English (Rallienglanti)',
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
    locMoysa: 'Möysän Esso',
    locKilpiainen: 'Kilpiäisten terassi',
    locLiipola: 'Oma Kämppä — Liipola',
    locMotari: 'Motari (E75)',
  },
  en: {
    // Global & Nav (Authentic Finnish Rally English / Finglish!)
    backToMap: 'Back to Lahti Map',
    settings: 'Settings',
    map: 'Map',
    netti: 'Netti',
    guide: 'Manual',
    calendar: 'Calendar',
    leaderboard: 'Top 10',
    close: 'Close',
    continue: 'Go Forward',
    save: 'Save Now',
    buy: 'Buy This',
    install: 'Bolt On',
    remove: 'Take Off',
    stock: 'Factory Stock',
    freeSlot: 'Empty / Stock',
    installed: 'Bolted On',
    inStorage: 'In Shelf',
    noCar: 'No Car Yet',
    money: 'Euros',
    focus: 'Focus',
    day: 'Day',

    // Settings Modal
    settingsTitle: 'GAME SETTINGS',
    settingsSubtitle: 'Language, engine sounds and shaking — saved automatically, no problem',
    languageLabel: 'Game Language / Kieli',
    langFi: '🇫🇮 Suomi (Original Finnish)',
    langEn: '🇬🇧 English (Rally English)',
    langHint: 'Changes the whole game language right away, no need to reload page.',
    audioSection: 'Sound Settings',
    muteAudio: 'Mute All Sounds',
    sfxVolume: 'Engine & Effect Volume',
    fxSection: 'Visual Effects',
    screenShake: 'Camera Shaking (Screen Shake)',
    screenShakeDesc: 'Shakes the camera at launch, gear shifts, NOS boost and when engine blows up.',

    // Garage 4 Flat Tabs
    tabCars: 'My Cars',
    tabTuningParts: 'Tuning & Parts',
    tabSetupDyno: 'Setup & Dyno',
    tabMaintenance: 'Service & Fix',
    replaceFreshTires: 'Put Fresh Tires On',
    buyPartsKujala: 'Buy Parts at Kujala →',
    pitTuning: 'Pit Setup',
    rivalCard: 'Rival Car Card',

    // Shop filters
    filterAll: 'All Stuff',
    filterEngine: 'Engine',
    filterEv: 'Electric (EV)',
    filterGearbox: 'Gearbox',
    filterDiff: 'Diff / Rear',
    filterTires: 'Tires',
    filterWeight: 'Weight Cut',
    hideIncompatible: 'Hide parts that do not fit',

    // Locations
    locVesivehmaa: 'Vesivehmaa Airfield',
    locKukonkoivu: 'Kukonkoivu',
    locGarage: 'Own Garage',
    locKujala: 'Kujala Tuning Shop',
    locMoysa: 'Möysän Esso',
    locKilpiainen: 'Kilpisten terassi',
    locLiipola: 'Own Flat — Liipola',
    locMotari: 'E75 Highway',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.fi;

/**
 * Suomi-core & Rally English rival speech bubbles during drag races!
 * Finnish profanities ("PERKELE", "saatana", "vittu") and place names stay untranslated in EN!
 */
export const RIVAL_SPEECH_BUBBLES = {
  preLaunch: {
    fi: [
      'Laitoitko varmasti ykkösen silmään?',
      'Kohta nähdään kumpi jää savuun!',
      'Ei taida tuolla lintalla keretä!',
      'Kytkin ylös ja kaasu pohjaan — jos uskallat!',
      'Toivottavasti sulla on hinuri tilattuna valmiiksi!',
      'Nyt palaa kumi niin että Lahti peittyy!',
    ],
    en: [
      'Did you remember to put first gear in, eh?',
      'Soon we see who stays in the smoke!',
      'I think that rusty machine is not very fast!',
      'Clutch up and full gas — if you dare!',
      'Hope you already called the tow truck, hehe!',
      'Now rubber burns so hard whole Lahti smells it!',
    ],
  },
  aiWheelspin: {
    fi: [
      'PERKELE! Ei pidä yhtään!',
      'Vittu mikä pito täällä!',
      'Suti saatana!',
      'Kytkin luistaa perkele!',
      'Mihin se pito katosi?!',
    ],
    en: [
      'PERKELE! No grip at all!',
      'Vittu what slippery tarmac!',
      'Wheels spinning saatana!',
      'Clutch is slipping perkele!',
      'Where did all the grip go?!',
    ],
  },
  aiLeading: {
    fi: [
      'Moro vaan!',
      'Kattele takavaloja!',
      'Nyt lähtee!',
      'Jäitkö jo lähtöviivalle?!',
      'Kujalan osat laulaa!',
    ],
    en: [
      'Bye bye now!',
      'Look at my taillights!',
      'Now she goes!',
      'Did you stay on the start line?!',
      'Kujala parts are singing!',
    ],
  },
  playerOvertake: {
    fi: [
      'Mitä helvettiä tuossa on pellin alla?!',
      'Ei voi olla totta!',
      'PERKELE sehän menee ohi!',
      'Oliko sulla ilokaasut auki saatana?!',
      'Mistä sä tuollaiset tehot kaivoit?!',
    ],
    en: [
      'What the helvetti is under that hood?!',
      'No way, cannot be true!',
      'PERKELE he is going past me!',
      'Did you press the NOS button saatana?!',
      'Where did you get that kind of power?!',
    ],
  },
  aiBreakdown: {
    fi: [
      'PERKELE, sinne meni kone!',
      'EI SAATANA! Jotain lensi pohjasta!',
      'Vittu, Kujalaan taas...',
      'Halvat netin osat petti perkele!',
    ],
    en: [
      'PERKELE, there went the engine!',
      'NO SAATANA! Something flew out from under!',
      'Vittu, back to Kujala workshop again...',
      'Cheap internet parts broke perkele!',
    ],
  },
} as const;

export function pickSpeechBubble(
  situation: keyof typeof RIVAL_SPEECH_BUBBLES,
  lang: GameLanguage
): string {
  const list = RIVAL_SPEECH_BUBBLES[situation][lang];
  return list[Math.floor(Math.random() * list.length)];
}

export function useI18n() {
  const lang = useGameStore((s) => s.language);
  const t = (key: TranslationKey): string => TRANSLATIONS[lang][key] ?? TRANSLATIONS.fi[key];
  const tx = (fi: string, en: string): string => (lang === 'en' ? en : fi);
  return { lang, t, tx };
}
