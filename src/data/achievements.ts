export type AchievementCategory = 'varttimaili' | 'motari' | 'talli' | 'elama';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
}

export const ACHIEVEMENT_CATEGORIES: Array<{ id: AchievementCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Kaikki' },
  { id: 'varttimaili', label: '🏁 Varttimaili' },
  { id: 'motari', label: '🛣️ Motari E75' },
  { id: 'talli', label: '🔧 Talli & Kalusto' },
  { id: 'elama', label: '🍺 Lahti-elämä' },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  // VARTTIMAILI (Drag Racing)
  {
    id: 'first_win',
    title: 'Ensimmäinen voitto!',
    description: 'Voita ensimmäinen 402 metrin kiihdytyslähtösi.',
    category: 'varttimaili',
    icon: '🏁',
  },
  {
    id: 'wins_5',
    title: 'Vesivehmaan vakionaama',
    description: 'Kerää yhteensä 5 kiihdytysvoittoa.',
    category: 'varttimaili',
    icon: '🔥',
  },
  {
    id: 'wins_20',
    title: 'Asfaltin hallitsija',
    description: 'Kerää yhteensä 20 kiihdytysvoittoa urallasi.',
    category: 'varttimaili',
    icon: '👑',
  },
  {
    id: 'et_sub_15',
    title: 'Alle 15 sekuntia!',
    description: 'Alita 15,00 sekunnin raja 402 metrin varttimaililla.',
    category: 'varttimaili',
    icon: '⏱️',
  },
  {
    id: 'et_sub_13',
    title: 'Alle 13 sekuntia!',
    description: 'Alita 13,00 sekunnin raja varttimaililla.',
    category: 'varttimaili',
    icon: '⚡',
  },
  {
    id: 'et_sub_11',
    title: 'Alle 11 sekuntia!',
    description: 'Alita 11,00 sekunnin raja varttimaililla.',
    category: 'varttimaili',
    icon: '🚀',
  },
  {
    id: 'et_sub_9',
    title: '9 sekunnin raketti!',
    description: 'Alita 9,00 sekunnin raja varttimaililla.',
    category: 'varttimaili',
    icon: '☄️',
  },
  {
    id: 'et_sub_7',
    title: 'Top Fuel -luokka!',
    description: 'Alita 7,00 sekunnin raja varttimaililla.',
    category: 'varttimaili',
    icon: '💥',
  },
  {
    id: 'perfect_rt',
    title: 'Haukkakatse viivalla',
    description: 'Aja alle 0,080 s reaktioaika vihreään valoon ilman varaslähtöä.',
    category: 'varttimaili',
    icon: '👀',
  },
  {
    id: 'sidebet_win',
    title: 'Kaverihaasteen kunkku',
    description: 'Voita kaveriporukan rahapanoshaaste Vesivehmaalla.',
    category: 'varttimaili',
    icon: '🤝',
  },
  {
    id: 'street_race_win',
    title: 'Yön katukisavoittaja',
    description: 'Voita laiton yön katukisa Lahden kaduilla.',
    category: 'varttimaili',
    icon: '🌃',
  },
  {
    id: 'div_promote',
    title: 'Nousujohteessa',
    description: 'Nouse 5. divisioonasta vähintään 4. divisioonaan.',
    category: 'varttimaili',
    icon: '📈',
  },
  {
    id: 'champion',
    title: 'Lahden Varttimailimestari',
    description: 'Voita 1. divisioonan mestaruuspokaali.',
    category: 'varttimaili',
    icon: '🏆',
  },

  // MOTARI E75 (Top Speed & Courier)
  {
    id: 'speed_over_120',
    title: 'Ylinopeutta Nelostiellä!',
    description: 'Ylitä 120 km/h rajoitus reippaasti Motarilla E75 (vähintään 140 km/h).',
    category: 'motari',
    icon: '🚨',
  },
  {
    id: 'speed_200',
    title: 'Kaksisataa rikki!',
    description: 'Saavuta vähintään 200 km/h huippunopeus Motarilla E75.',
    category: 'motari',
    icon: '💨',
  },
  {
    id: 'speed_250',
    title: 'Autobahn-tahti',
    description: 'Saavuta vähintään 250 km/h huippunopeus Motarilla E75.',
    category: 'motari',
    icon: '🏎️',
  },
  {
    id: 'speed_300',
    title: '300 km/h kerho!',
    description: 'Saavuta vähintään 300 km/h huippunopeus Motarilla E75.',
    category: 'motari',
    icon: '🛸',
  },
  {
    id: 'e75_helsinki',
    title: 'Etelän päätepiste',
    description: 'Aja Nelostie E75 etelään loppuun asti Helsinkiin (105 km).',
    category: 'motari',
    icon: '🏛️',
  },
  {
    id: 'e75_rovaniemi',
    title: 'Napapiirin valloittaja',
    description: 'Aja Nelostie E75 pohjoiseen loppuun asti Rovaniemelle (730 km).',
    category: 'motari',
    icon: '🦌',
  },
  {
    id: 'courier_done',
    title: 'PREsson pikakuriiri',
    description: 'Toimita kuriirikeikka perille Nelostien kaupunkiin.',
    category: 'motari',
    icon: '📦',
  },

  // TALLI & KALUSTO
  {
    id: 'first_car',
    title: 'Avaimet käteen',
    description: 'Osta ensimmäinen oma auto talliisi.',
    category: 'talli',
    icon: '🔑',
  },
  {
    id: 'hp_500',
    title: '500 hv kerho',
    description: 'Omista tai viritä vähintään 500 hevosvoiman auto.',
    category: 'talli',
    icon: '🐎',
  },
  {
    id: 'hp_1000',
    title: 'Tuhannen hevosvoiman hirviö',
    description: 'Omista tai viritä vähintään 1 000 hevosvoiman auto.',
    category: 'talli',
    icon: '🦖',
  },
  {
    id: 'ev_owner',
    title: 'Sähköshokki',
    description: 'Osta sähköauto talliisi.',
    category: 'talli',
    icon: '⚡',
  },
  {
    id: 'garage_collector',
    title: 'Autokeräilijä',
    description: 'Omista vähintään 3 autoa samanaikaisesti.',
    category: 'talli',
    icon: '🚗',
  },
  {
    id: 'big_garage',
    title: 'Isompi halli',
    description: 'Osta suurempi autotalli (Saksala, Salpakangas tai Jokimaa).',
    category: 'talli',
    icon: '🏭',
  },
  {
    id: 'engine_swap',
    title: 'Sydämenvaihto',
    description: 'Asenna vaihtomoottori (Engine Swap) Kujalan virityspajalla.',
    category: 'talli',
    icon: '🔩',
  },
  {
    id: 'diesel_voimasavu',
    title: 'Voimasavun kuningas',
    description: 'Omista tai viritä diesel-auto, joka puskee kunnon mustaa voimasavua.',
    category: 'talli',
    icon: '💨',
  },
  {
    id: 'rust_restored',
    title: 'Ruosteet piiloon',
    description: 'Maalaa ruosteinen käytetty auto uuteen kiiltoon Detail Putkassa.',
    category: 'talli',
    icon: '🎨',
  },
  {
    id: 'detail_putka_style',
    title: 'Detail Putkan tyylitaituri',
    description: 'Muokkaa auton ulkonäköä (teippaus, tummennus tai ajovalot) Detail Putkassa.',
    category: 'talli',
    icon: '✨',
  },
  {
    id: 'class_s_or_x',
    title: 'S-luokan ohjus',
    description: 'Omista tai viritä vähintään S- tai X-luokan (PI ≥ 800) tykki talliisi.',
    category: 'talli',
    icon: '🏎️',
  },
  {
    id: 'ahtiala_exotic',
    title: 'Ahtialan VIP-asiakas',
    description: 'Osta superauto, hyperauto tai kisakilpuri Ahtialan High-End -hallista.',
    category: 'talli',
    icon: '💎',
  },
  {
    id: 'mystery_jackpot',
    title: 'Rompetorin löytöhaukka',
    description: 'Osta epämääräisesti ilmoitettu mysteeriosa Netin rompetorilta.',
    category: 'talli',
    icon: '🎁',
  },
  {
    id: 'wrong_fuel_oops',
    title: 'Väärä pistooli!',
    description: 'Tankkaa dieseliä bensa-autoon tai bensaa dieseliin — oppirahat maksettu.',
    category: 'varttimaili',
    icon: '⛽',
  },
  {
    id: 'breakdown_survivor',
    title: 'Tien poskessa',
    description: 'Koe tekniikkamurhe kisassa tai Nelostiellä.',
    category: 'motari',
    icon: '🔧',
  },

  // LAHTI-ELÄMÄ
  {
    id: 'sauna_lover',
    title: 'Kovat löylyt',
    description: 'Käy saunassa Kilpiäisten terassilla.',
    category: 'elama',
    icon: '🧖',
  },
  {
    id: 'calendar_12',
    title: 'BTi-keräilijä',
    description: 'Avaa vähintään 12 BTi-tyttökalenterikuvaa kämpän hyllyyn.',
    category: 'elama',
    icon: '📅',
  },
  {
    id: 'grillikahvila_regular',
    title: 'Kahvi ja lihis!',
    description: 'Tilaa lihapiirakka kahdella nakilla Nelostien Grillikahvilassa.',
    category: 'elama',
    icon: '🌭',
  },
  {
    id: 'newspaper_reader',
    title: 'Näppispalstan lukija',
    description: 'Lue päivän Päijät-Hämeen Sanomat Nelostien Grillikahvilassa.',
    category: 'elama',
    icon: '📰',
  },
  {
    id: 'ruplapotti_win',
    title: 'Ruplapotin pyörittäjä',
    description: 'Voita rahaa 5 linjan Ruplapotti-hedelmäpelissä Grillikahvilassa.',
    category: 'elama',
    icon: '🍒',
  },
  {
    id: 'ruplapotti_jackpot',
    title: 'RUPLAPOTTI 1 000 €!',
    description: 'Nappaa 1 000 € päävoitto (3× Tähti) Ruplapotti-hedelmäpelissä.',
    category: 'elama',
    icon: '🌟',
  },
  {
    id: 'sokeripokeri_win',
    title: 'SokeriPokerin haka',
    description: 'Voita käsi SokeriPokeri-videopokerissa Grillikahvilassa.',
    category: 'elama',
    icon: '🃏',
  },
  // v0.6 BETA SAAVUTUKSET
  {
    id: 'kukonkoivu_winner',
    title: 'Kukonkoivun valtias',
    description: 'Voita 32 kuskin pudotusturnaus Hollolan Kukonkoivun suoralla.',
    category: 'varttimaili',
    icon: '🏭',
  },
  {
    id: 'kukonkoivu_all8',
    title: 'Teollisuusalueen legenda',
    description: 'Läpäise kaikki 8 Kukonkoivun haastesarjaa ja lunasta salaiset autot.',
    category: 'varttimaili',
    icon: '👑',
  },
  {
    id: 'kemppi_welder',
    title: 'Kemppiperä-artesaani',
    description: 'Hitsaa tasauspyörästö jumiin omassa tallissa Kemppillä.',
    category: 'talli',
    icon: '🔥',
  },
  {
    id: 'ceramic_pro',
    title: 'Keraaminen suoja',
    description: 'Lisää Kera-X1 / ÄrVeeÄs-Suoja Pro -käsittely moottoriin, laatikkoon tai perään.',
    category: 'talli',
    icon: '✨',
  },
  {
    id: 'workbench_mechanic',
    title: 'Tallissa ropaaja',
    description: 'Kunnosta kulunut irrallinen viritysosa omalla työpöydällä (Taso 2+ talli).',
    category: 'talli',
    icon: '🛠️',
  },
  {
    id: 'prestige_hero',
    title: 'New Game+ Prestige',
    description: 'Aloita uusi Prestige-kierros kovemmilla vastustajilla ja isommilla palkinnoilla.',
    category: 'varttimaili',
    icon: '⭐',
  },
  {
    id: 'wheelspin_lucky',
    title: 'Onnenpyörän pyörittäjä',
    description: 'Lunasta palkinto Onnenpyörästä kauden tai Kukonkoivun voiton jälkeen.',
    category: 'elama',
    icon: '🎡',
  },
  {
    id: 'showstopper_cruising',
    title: 'Sataman vetonaula',
    description: 'Kerää näyttävyydelläsi huippupalkinto Sataman Kesä-Cruisingissa.',
    category: 'elama',
    icon: '🌟',
  },
  {
    id: 'ultra_rare_collector',
    title: 'Keräilyharvinaisuus',
    description: 'Tilaa huippuharvinainen erikoisauto ulkomaiden verkkokaupasta.',
    category: 'talli',
    icon: '💎',
  },
  {
    id: 'sokeripokeri_double',
    title: 'Tuplauksen mestari',
    description: 'Onnistu tuplauksessa Ruplapotissa tai SokeriPokerissa.',
    category: 'elama',
    icon: '🎲',
  },
];

export function getAchievementById(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
