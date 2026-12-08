import { ALL_200_CARS } from './carsCatalog';
import { PAINT_COLORS } from './cars';
import { DIVISIONS } from './divisions';
import { AiRival, AvatarArchetype } from '../types';

export const MALE_FIRST_NAMES = [
  'Aleksi', 'Antti', 'Arto', 'Eetu', 'Eero', 'Esa', 'Hannu', 'Harri', 'Heikki', 'Ilkka',
  'Jani', 'Janne', 'Jari', 'Jarkko', 'Jesse', 'Joni', 'Jouni', 'Juha', 'Juho', 'Jukka',
  'Jussi', 'Kalle', 'Kari', 'Keijo', 'Kimmo', 'Lasse', 'Lauri', 'Make', 'Markku', 'Marko',
  'Matti', 'Mika', 'Mikko', 'Niko', 'Olli', 'Oskari', 'Pasi', 'Pekka', 'Pena', 'Pertti',
  'Petri', 'Rami', 'Riku', 'Sami', 'Samuli', 'Santeri', 'Seppo', 'Tapio', 'Teemu', 'Tero',
  'Timo', 'Tomi', 'Tommi', 'Toni', 'Tuomas', 'Valtteri', 'Vesa', 'Ville', 'Väinö', 'Yrjö',
  'Risto', 'Reijo', 'Aki', 'Atte', 'Miro', 'Veeti', 'Leevi', 'Onni', 'Elias', 'Konsta',
  'Uuno', 'Taisto', 'Raimo', 'Kalevi', 'Pentti', 'Esko', 'Sepi', 'Pate', 'Rane', 'Kake',
  'Jone', 'Tepa', 'Kille', 'Pave', 'Jape', 'Maukka', 'Nipa', 'Börje', 'Rauno', 'Kauko',
  'Aulis', 'Unto', 'Veikko', 'Erkki', 'Martti', 'Olavi', 'Ensio', 'Simo', 'Kalervo', 'Reko',
];

export const FEMALE_FIRST_NAMES = [
  'Aino', 'Anni', 'Emmi', 'Essi', 'Hanna', 'Henna', 'Iida', 'Jenna', 'Johanna', 'Kaisa',
  'Katja', 'Laura', 'Lotta', 'Maija', 'Marika', 'Milla', 'Minna', 'Neea', 'Noora', 'Oona',
  'Pinja', 'Riikka', 'Roosa', 'Sanna', 'Sara', 'Sini', 'Tiia', 'Tuuli', 'Veera', 'Viivi',
  'Pirjo', 'Sirkka', 'Kerttu', 'Heli', 'Taru', 'Päivi', 'Sari', 'Jonna', 'Sanni', 'Venla',
  'Suvi', 'Kirsi', 'Tuija', 'Merja', 'Leena', 'Ritva', 'Siiri', 'Elsa', 'Ronja', 'Milja',
];

export const SURNAMES = [
  'Korhonen', 'Virtanen', 'Mäkinen', 'Nieminen', 'Mäkelä', 'Hämäläinen', 'Laine', 'Heikkinen',
  'Koskinen', 'Järvinen', 'Lehtonen', 'Lehtinen', 'Saarinen', 'Salminen', 'Heinonen', 'Niemi',
  'Heikkilä', 'Kinnunen', 'Salonen', 'Turunen', 'Salo', 'Laitinen', 'Tuominen', 'Rantanen',
  'Karjalainen', 'Jokinen', 'Mattila', 'Savolainen', 'Lahtinen', 'Ahonen', 'Ojala', 'Leppänen',
  'Väisänen', 'Kallio', 'Leinonen', 'Hiltunen', 'Miettinen', 'Pitkänen', 'Aaltonen', 'Manninen',
  'Koivisto', 'Anttila', 'Hakala', 'Laaksonen', 'Hirvonen', 'Räsänen', 'Kankaanpää', 'Peltola',
  'Peltonen', 'Oksanen', 'Toivonen', 'Nurmi', 'Lindholm', 'Kettunen', 'Partanen', 'Seppälä',
  'Pasanen', 'Niskanen', 'Kumpulainen', 'Kärkkäinen', 'Kauppinen', 'Huttunen', 'Koskela', 'Rinne',
  'Kivinen', 'Hakkarainen', 'Pulkkinen', 'Halonen', 'Nyman', 'Holopainen', 'Määttä', 'Karhunen',
  'Vainio', 'Korpela', 'Rissanen', 'Kemppainen', 'Aho', 'Kujala', 'Myllylä', 'Sillanpää',
];

export const NICKNAMES = [
  'Ahdin', 'Kardaani', 'Rajoitin', 'Sliksi', 'Bensa', 'Turbo', 'Sora', 'Nitro', 'Blower',
  'Kaasari', 'Paine', 'Liekit', 'Kytkin', 'Mäntä', 'Nokka', 'Välitys', 'Suoraputki',
  'Kumi', 'Savu', 'Jyrä', 'Salama', 'Kuitu', 'Mylly', 'Hemppa', 'Vauhti', 'Sopenkorpi',
  'Lahti', 'Hollola', 'Mukkula', 'Nastola', 'Renkomäki', 'Vesivehmaa',
  // Hilarious & stereotypical Finnish tuning-culture nicknames
  'Kansipahvi', 'Nippuside', 'Rälläkkä', 'Sivuluisu', 'Hitsauslanka', 'Karvanoppa',
  'Hajukuusi', 'Jousisaha', 'Katsastusmies', 'Öljyvuoto', 'Kytkinpommi', 'Sähköteippi',
  'Jakohihna', 'Syyläri', 'Bensalenkkari', 'Käsijarru', 'Tuplakaasari', 'Tunkki',
  'Hinausköysi', 'Mopopoika', 'Lohkolämmitin', 'Ruostesuoja', 'Peltiseppä', 'Säätöpultti',
  'Katalysaattori', 'Ryyppy', 'Matalalento', 'Kromi', 'Ahtopaine', 'Sivuposki',
  'Mutteri', 'Pässinpää', 'Kierrekorkki', 'Lattiamatto', 'Kymppimilli', 'Vaihdekeppi',
  'Takaveto', 'Taka-akseli', 'Pulttipyssy', 'Pajavasara', 'Pääsuutin', 'Kipinä',
  'Kärjetön', 'Kevytperä', 'Kuminkäry', 'Välijäähdytin', 'Tötterö', 'Liipola',
];

const TAGLINES = [
  'Hitsasi tasauspyörästön jumiin perjantai-iltana ja tuli suoraan viivalle.',
  'Läppäri apukuskin penkillä ja 17 mittaria kojetaulussa.',
  'Jos kierroslukumittari ei hakkaa punaiselle, ei edes vaihda.',
  'Sääti kaasarin korvakuulolta Möysän PREsson pihassa.',
  'Haisee viinabensalle ja palaneelle kumille ympäri vuoden.',
  'Rakensi pakosarjan itse yövuoron jälkeen ja ahtaa rajusti.',
  'Laskee jokaisen gramman — jopa avaimenperä jäi varikolle.',
  'Kytkin ottaa ylhäältä mutta lähtö on aina täysillä!',
  'Tuli suoraan Kujalan koneistamolta testaamaan uutta kantta.',
  'Ei pelkää nostaa ahtopainetta vaikka kone savuaisi.',
  'Ajanut Vesivehmaalla jo siitä asti kun asfaltti oli uutta.',
  'Reaktioajat millisekuntien tarkkuudella — älä nuku viivalla!',
  'Kaverit väittivät ettei tämä koppa kulje — todistetaan vääräksi.',
  'Viime yönä pultattiin uusi ahdin kiinni, toivottavasti kestää!',
  'Kuminpoltto näkyy Vesijärven toiselle puolelle asti.',
  'Kaasu on pelkkä on/off-kytkin — puolikaasua ei tunneta.',
  'Puskuri kiinni nippusiteillä ja peilissä roikkuu kuusi hajukuusta.',
  'Katsastusmies itki viime keväänä, mutta suoralla kulkee kuin raketti!',
  'Sahasi jouset poikki rälläkällä ja kutsuu sitä rata-alustaksi.',
  'Unohti 10 mm hylsyn moottoritilaan — antaa kuulemma lisäpitoa.',
  'Ainoa huoltokirja on Möysän PREsson kahvikuittipino hanskalokerossa.',
  'Subwoofer painaa 90 kiloa, mutta bassosta ei tingitä edes varttimaililla.',
  'Kansipahvi vaihdettu kolmesti tässä kuussa — nyt on kuparitiiviste!',
  'Veti pakoputken suoraan lokasuojan läpi että naapuritkin heräävät.',
  'Juonut neljä energiajuomaa ennen lähtöä — käsi tärisee jo vaihdekepillä.',
  'Laina-auto kaverilta, mutta kaveri ei tiedä että ollaan Vesivehmaalla.',
  'Lämmitti renkaat niin kovaa että Lahden torilla luultiin olevan tulipalo.',
  'Koko kylän nopein takaveto — tai ainakin kovaäänisin!',
  'Takaluukussa varakone, tunkki ja puoli metriä hitsauslankaa.',
  'Osti halvimmat kiinalaiset sliksit netistä ja toivoo parasta.',
  'Kuuntelee ysäri-eurodancea täysillä kypärän alla.',
  'Vakuuttaa että "ihan vakio kone, mitä nyt vähän kantta portattu".',
];

const MALE_ARCHETYPES: AvatarArchetype[] = [
  'lippalakki_takapiiska',
  'amis_viikset',
  'jenkkiauto_tottoro',
  'koneistamo_pipo',
  'liekki_kypara',
  'kalastajahattu',
  'irokeesi_huivi',
  'hitsari_parta',
  'turbo_nortti',
];

const FEMALE_ARCHETYPES: AvatarArchetype[] = [
  'naiskuski_ponnari',
  'naiskuski_aurinkolasit',
  'naiskuski_kypara',
];

const AVATAR_BGS = [
  '#f59e0b', '#38bdf8', '#10b981', '#ef4444', '#a855f7',
  '#ec4899', '#f97316', '#0d9488', '#6366f1', '#84cc16',
];

// Rare Easter Egg legendary locals — ONLY their exact requested first names, no surnames!
interface EasterEggDef {
  name: 'Miksu' | 'Jassu' | 'Leksa' | 'Ipa' | 'Kartsa' | 'Jorma';
  gender: 'm' | 'f';
  avatar: AvatarArchetype;
  avatarBg: string;
  tagline: string;
}

const EASTER_EGG_CHARACTERS: EasterEggDef[] = [
  {
    name: 'Miksu',
    gender: 'm',
    avatar: 'lippalakki_takapiiska',
    avatarBg: '#f59e0b',
    tagline: 'Lippis väärinpäin, energiajuoma telineessä ja kaasari säädetty korvakuulolta!',
  },
  {
    name: 'Jassu',
    gender: 'f',
    avatar: 'naiskuski_ponnari',
    avatarBg: '#ec4899',
    tagline: 'Launeen parkkiksen legenda — ei pelkää polttaa kumia eikä häviä helpolla!',
  },
  {
    name: 'Leksa',
    gender: 'm',
    avatar: 'amis_viikset',
    avatarBg: '#38bdf8',
    tagline: 'Kardaani kolisee ja viikset väpättää — tuttu mies jokaisessa Lahden tallissa.',
  },
  {
    name: 'Ipa',
    gender: 'm',
    avatar: 'irokeesi_huivi',
    avatarBg: '#ef4444',
    tagline: 'Rajoitin paukkuu ennen kuin vihreä valo edes sammuu!',
  },
  {
    name: 'Kartsa',
    gender: 'm',
    avatar: 'jenkkiauto_tottoro',
    avatarBg: '#0d9488',
    tagline: 'Töttörö tukka rasvattuna ja pelti kiiltää Möysän PREsson valoissa.',
  },
  {
    name: 'Jorma',
    gender: 'm',
    avatar: 'koneistamo_pipo',
    avatarBg: '#ea580c',
    tagline: 'Vanha kettu koneistamolta. Ei hymyile koskaan, mutta lähdöt ovat jäätäviä.',
  },
];

// Real Finnish Motorsport Pro Legends for higher divisions (2. Div, 1. Div Pro Mod & Top Fuel SM)
interface ProLegendDef {
  id: string;
  name: string;
  gender: 'm' | 'f';
  avatar: AvatarArchetype;
  avatarBg: string;
  minDivIndex: number;
  preferredCarIds?: string[];
  tagline: string;
}

const FINNISH_PRO_LEGENDS: ProLegendDef[] = [
  {
    id: 'pro_bottas',
    name: 'Valtteri Bottas',
    gender: 'm',
    avatar: 'amis_viikset',
    avatarBg: '#38bdf8',
    minDivIndex: 3,
    preferredCarIds: ['mercedes_amg_gt', 'promod_dragster', 'top_fuel_dragster'],
    tagline: '🏆 PRO: Nastolan oma poika kotikulmilla! Viikset trimmissä ja jäätävä reaktioaika.',
  },
  {
    id: 'pro_lappi',
    name: 'Esapekka Lappi',
    gender: 'm',
    avatar: 'liekki_kypara',
    avatarBg: '#ef4444',
    minDivIndex: 3,
    preferredCarIds: ['subaru_impreza_wrx', 'toyota_supra_mk4', 'promod_dragster'],
    tagline: '🏆 PRO: Pieksämäen lentäjä — ei nosta kaasua ennen maaliviivaa!',
  },
  {
    id: 'pro_kovalainen',
    name: 'Heikki Kovalainen',
    gender: 'm',
    avatar: 'liekki_kypara',
    avatarBg: '#10b981',
    minDivIndex: 3,
    preferredCarIds: ['nissan_gtr_r35', 'toyota_supra_mk4', 'promod_dragster'],
    tagline: '🏆 PRO: F1-voittaja ja Super GT -mestari — sekunnin tuhannesosat hallussa.',
  },
  {
    id: 'pro_kimilainen',
    name: 'Emma Kimiläinen',
    gender: 'f',
    avatar: 'naiskuski_kypara',
    avatarBg: '#ec4899',
    minDivIndex: 3,
    preferredCarIds: ['porsche_911_turbo_992', 'tesla_model_s_plaid', 'promod_dragster'],
    tagline: '🏆 PRO: Radan nopein formulakuski — virheetön lähtö ja tappava loppuveto!',
  },
  {
    id: 'pro_rovanpera',
    name: 'Kalle Rovanperä',
    gender: 'm',
    avatar: 'liekki_kypara',
    avatarBg: '#f59e0b',
    minDivIndex: 4,
    preferredCarIds: ['toyota_supra_mk4', 'promod_dragster', 'top_fuel_dragster'],
    tagline: '🏆 PRO: Kaksinkertainen rallin maailmanmestari! Vetää vaikka nelipyöräluisussa 402 m.',
  },
  {
    id: 'pro_gronholm',
    name: 'Marcus Grönholm',
    gender: 'm',
    avatar: 'koneistamo_pipo',
    avatarBg: '#0d9488',
    minDivIndex: 4,
    preferredCarIds: ['peugeot_205_t16', 'promod_dragster', 'top_fuel_dragster'],
    tagline: '🏆 PRO: "Bosse" ei turhia jarruttele — pelkkää täyskaasua alusta loppuun!',
  },
  {
    id: 'pro_kankkunen',
    name: 'Juha Kankkunen',
    gender: 'm',
    avatar: 'amis_viikset',
    avatarBg: '#f97316',
    minDivIndex: 4,
    preferredCarIds: ['lancia_delta_integrale', 'promod_dragster', 'top_fuel_dragster'],
    tagline: '🏆 PRO: Nelinkertainen maailmanmestari ja jääajon ME-mies — kova luu viivalla.',
  },
  {
    id: 'pro_makinen',
    name: 'Tommi Mäkinen',
    gender: 'm',
    avatar: 'liekki_kypara',
    avatarBg: '#dc2626',
    minDivIndex: 4,
    preferredCarIds: ['mitsubishi_evo_vi', 'promod_dragster', 'top_fuel_dragster'],
    tagline: '🏆 PRO: Puuppolan legenda. Vaihteet napsahtavat sisään millisekunnissa.',
  },
  {
    id: 'pro_vatanen',
    name: 'Ari Vatanen',
    gender: 'm',
    avatar: 'jenkkiauto_tottoro',
    avatarBg: '#eab308',
    minDivIndex: 4,
    preferredCarIds: ['ford_escort_rs1800', 'promod_dragster', 'top_fuel_dragster'],
    tagline: '🏆 PRO: Pikes Peakin kuningas — yhdellä kädellä ratti ja toisella suojaa auringolta!',
  },
  {
    id: 'pro_raikkonen',
    name: 'Kimi Räikkönen',
    gender: 'm',
    avatar: 'liekki_kypara',
    avatarBg: '#dc2626',
    minDivIndex: 5,
    preferredCarIds: ['top_fuel_dragster', 'funny_car_nitro'],
    tagline: '🏆 PRO: "Bwoah. Painetaan vaan kaasua, tiedän kyllä mitä teen." — Jäämies itse!',
  },
  {
    id: 'pro_hakkinen',
    name: 'Mika Häkkinen',
    gender: 'm',
    avatar: 'liekki_kypara',
    avatarBg: '#6366f1',
    minDivIndex: 5,
    preferredCarIds: ['top_fuel_dragster', 'funny_car_nitro'],
    tagline: '🏆 PRO: Lentävä suomalainen! Kun vihreä valo syttyy, muut jäävät taustapeiliin.',
  },
  {
    id: 'pro_lehto',
    name: 'JJ Lehto',
    gender: 'm',
    avatar: 'liekki_kypara',
    avatarBg: '#0ea5e9',
    minDivIndex: 5,
    preferredCarIds: ['top_fuel_dragster', 'funny_car_nitro'],
    tagline: '🏆 PRO: Le Mansin kaksinkertainen voittaja — huippunopeus ei päätä huimaa.',
  },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateRandomPlayerName(): string {
  const isFemale = Math.random() < 0.25;
  const first = isFemale ? pick(FEMALE_FIRST_NAMES) : pick(MALE_FIRST_NAMES);
  const nick = pick(NICKNAMES);
  return `${first} "${nick}"`;
}

function pickCarForDivision(divIndex: number) {
  let pool = ALL_200_CARS;
  if (divIndex === 0) {
    pool = ALL_200_CARS.filter((c) => c.tier === 1);
  } else if (divIndex === 1) {
    pool = ALL_200_CARS.filter((c) => c.tier === 1 || c.tier === 2);
  } else if (divIndex === 2) {
    pool = ALL_200_CARS.filter((c) => c.tier === 2 || c.tier === 3);
  } else if (divIndex === 3) {
    pool = ALL_200_CARS.filter((c) => c.tier === 3 || (c.tier === 4 && !c.requiresNitro));
  } else if (divIndex === 4) {
    pool = ALL_200_CARS.filter((c) => c.tier === 4 && c.id !== 'top_fuel_dragster');
  } else {
    pool = ALL_200_CARS.filter((c) => c.id === 'top_fuel_dragster' || c.id === 'funny_car_nitro');
  }
  return pick(pool.length > 0 ? pool : ALL_200_CARS);
}

function buildRivalTuning(divIndex: number, baseHp: number, isEv: boolean, prestigeLevel = 0): {
  rivalHp: number;
  rivalTuningSummary: string[];
} {
  const prestigeMult = 1 + prestigeLevel * 0.08;
  if (isEv) {
    const mults = [1.02, 1.08, 1.16, 1.28, 1.42, 1.6];
    const rivalHp = Math.round(baseHp * (mults[divIndex] ?? 1.1) * prestigeMult);
    const mods =
      divIndex >= 4
        ? ['SiC 1200A kilpainvertteri', 'Custom Race BMS', 'Tri-Motor käämitys', 'Drag-sliksit']
        : divIndex >= 2
          ? ['Perfformanssi-invertteri', 'Stage 2 BMS', 'Semisliksit', 'Sisustan kevennys']
          : ['BMS-optimointi', 'Katurenkaat'];
    return { rivalHp, rivalTuningSummary: mods };
  }

  const mults = [1.14, 1.32, 1.55, 1.85, 2.25, 2.6];
  const rivalHp = Math.round(baseHp * (mults[divIndex] ?? 1.2) * prestigeMult);
  const pools: Record<number, string[]> = {
    0: ['Vapaavirtaussuodatin', '2.5" pako-putkisto', 'Kevyt kevennys', 'Katurenkaat'],
    1: ['Katuturbo / Lastu', '3" suora putkisto', 'Sport-kytkin', 'Kemppiperä', 'Semisliksit'],
    2: ['Holsetti Superi / Twin-Scroll', 'Kujalan portattu kansi', 'Vahvistettu laatikko', 'Kitkalukko', 'Semisliksit'],
    3: ['Iso kisaturbo + E85', 'Takomännät & Kujala-työstö', 'Sekventiaalilaatikko', 'Drag-sliksit', 'Kevyt koripaketti'],
    4: ['Presisiooni 88 / Remmiahdin', 'Billet-lohko & Metanoli', 'Voimaliuku / Dogbox', 'Spool-perä', 'Pro Drag-sliksit'],
    5: ['Top Fuel Nitro-ahdin', 'Nitrometaani 90%', 'Kilpavoimansiirto', 'Pro Drag-sliksit'],
  };
  return { rivalHp, rivalTuningSummary: pools[divIndex] ?? pools[0] };
}

function buildProLegendRival(
  legend: ProLegendDef,
  divIndex: number,
  slotIndex: number,
  totalSlots: number,
  prestigeLevel = 0
): AiRival {
  const div = DIVISIONS[Math.max(0, Math.min(DIVISIONS.length - 1, divIndex))];
  const [fastEt, slowEt] = div.etRange;
  const t = totalSlots > 1 ? slotIndex / (totalSlots - 1) : 0.85;
  // Rivals tuned close to the top of the division cap, plus Prestige scaling!
  const prestigeEtBonus = prestigeLevel * 0.18;
  const targetEt = Number(
    Math.max(fastEt - prestigeEtBonus * 0.6, slowEt - (0.35 + t * 0.65) * (slowEt - fastEt) - 0.1 - prestigeEtBonus).toFixed(2)
  );
  const targetTrapKmh = Math.round(
    (divIndex === 5
      ? 395 + t * 90
      : divIndex === 4
        ? 285 + t * 55
        : 228 + t * 38) + prestigeLevel * 8
  );

  let car = pickCarForDivision(divIndex);
  if (legend.preferredCarIds && divIndex < 5) {
    const matched = ALL_200_CARS.find(
      (c) => legend.preferredCarIds?.includes(c.id) && (divIndex >= 4 ? c.tier >= 4 : c.tier >= 3)
    );
    if (matched) car = matched;
  }

  const tuning = buildRivalTuning(divIndex, car.baseHp, car.engineType === 'electric', prestigeLevel);

  return {
    id: `${legend.id}_${divIndex}_${Date.now()}_${slotIndex}`,
    name: legend.name,
    gender: legend.gender,
    avatar: legend.avatar,
    avatarBg: legend.avatarBg,
    tagline: legend.tagline,
    carName: car.name,
    carModelId: car.id,
    color: pick(PAINT_COLORS).hex,
    bodyStyle: car.bodyStyle,
    engineType: car.engineType,
    targetEt,
    targetTrapKmh,
    reactionRange: [
      Math.max(0.03, 0.15 - divIndex * 0.025 - prestigeLevel * 0.01),
      Math.max(0.08, 0.26 - divIndex * 0.038 - prestigeLevel * 0.015),
    ],
    points: 0,
    wins: 0,
    rivalHp: tuning.rivalHp,
    rivalTuningSummary: tuning.rivalTuningSummary,
  };
}

export function generateSingleRival(
  divIndex: number,
  slotIndex: number,
  totalSlots: number,
  allowEasterEgg: boolean,
  usedNames: Set<string>,
  prestigeLevel = 0
): AiRival {
  const div = DIVISIONS[Math.max(0, Math.min(DIVISIONS.length - 1, divIndex))];
  const [fastEt, slowEt] = div.etRange;
  // Rivals are tuned closer to each division's upper performance cap!
  const t = totalSlots > 1 ? slotIndex / (totalSlots - 1) : 0.5;
  const prestigeEtBonus = prestigeLevel * 0.18;
  const tunedBias = 0.25 + t * 0.75; // pushes slowest rival up into competitive range
  const targetEt = Number(
    Math.max(
      fastEt - prestigeEtBonus * 0.5,
      slowEt - tunedBias * (slowEt - fastEt) - prestigeEtBonus + (Math.random() * 0.18 - 0.09)
    ).toFixed(2)
  );
  const targetTrapKmh = Math.round(
    (divIndex === 5
      ? 370 + t * 105
      : divIndex === 4
        ? 270 + t * 65
        : divIndex === 3
          ? 220 + t * 42
          : divIndex === 2
            ? 185 + t * 35
            : divIndex === 1
              ? 154 + t * 30
              : 128 + t * 26) + prestigeLevel * 7
  );

  const car = pickCarForDivision(divIndex);
  const color = pick(PAINT_COLORS).hex;
  const tuning = buildRivalTuning(divIndex, car.baseHp, car.engineType === 'electric', prestigeLevel);

  // High-division Pro Legend cameo chance (for sidebets / street races in div 3+)
  if (divIndex >= 3 && Math.random() < 0.28) {
    const eligiblePros = FINNISH_PRO_LEGENDS.filter(
      (p) => p.minDivIndex <= divIndex && !usedNames.has(p.name)
    );
    if (eligiblePros.length > 0) {
      const pro = pick(eligiblePros);
      usedNames.add(pro.name);
      return buildProLegendRival(pro, divIndex, slotIndex, totalSlots, prestigeLevel);
    }
  }

  // Rare Easter Egg roll (~11% chance per slot if allowed)
  if (allowEasterEgg && Math.random() < 0.11) {
    const candidates = EASTER_EGG_CHARACTERS.filter((e) => !usedNames.has(e.name));
    if (candidates.length > 0) {
      const ee = pick(candidates);
      usedNames.add(ee.name);
      return {
        id: `ee_${ee.name.toLowerCase()}_${Date.now()}_${slotIndex}`,
        name: ee.name, // Strictly ONLY the requested name, no surname!
        gender: ee.gender,
        avatar: ee.avatar,
        avatarBg: ee.avatarBg,
        tagline: ee.tagline,
        carName: car.name,
        carModelId: car.id,
        color,
        bodyStyle: car.bodyStyle,
        engineType: car.engineType,
        targetEt,
        targetTrapKmh,
        reactionRange: [
          Math.max(0.05, 0.26 - divIndex * 0.042),
          Math.max(0.11, 0.44 - divIndex * 0.065),
        ],
        points: 0,
        wins: 0,
        rivalHp: tuning.rivalHp,
        rivalTuningSummary: tuning.rivalTuningSummary,
      };
    }
  }

  // Standard procedural character (~18% female, 82% male -> tens of thousands of unique combos!)
  const isFemale = Math.random() < 0.18;
  let fullName = '';
  for (let attempt = 0; attempt < 10; attempt++) {
    const first = isFemale ? pick(FEMALE_FIRST_NAMES) : pick(MALE_FIRST_NAMES);
    const last = pick(SURNAMES);
    const useNick = Math.random() < 0.48;
    fullName = useNick ? `${first} "${pick(NICKNAMES)}" ${last}` : `${first} ${last}`;
    if (!usedNames.has(fullName)) break;
  }
  usedNames.add(fullName);

  const avatar = isFemale
    ? divIndex >= 4
      ? 'naiskuski_kypara'
      : pick(FEMALE_ARCHETYPES)
    : divIndex >= 5 && Math.random() < 0.5
      ? 'liekki_kypara'
      : pick(MALE_ARCHETYPES);

  return {
    id: `rival_${divIndex}_${slotIndex}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: fullName,
    gender: isFemale ? 'f' : 'm',
    avatar,
    avatarBg: pick(AVATAR_BGS),
    tagline: pick(TAGLINES),
    carName: car.name,
    carModelId: car.id,
    color,
    bodyStyle: car.bodyStyle,
    engineType: car.engineType,
    targetEt,
    targetTrapKmh,
    reactionRange: [
      Math.max(0.04, 0.25 - divIndex * 0.042 - prestigeLevel * 0.01),
      Math.max(0.1, 0.44 - divIndex * 0.065 - prestigeLevel * 0.015),
    ],
    points: 0,
    wins: 0,
    rivalHp: tuning.rivalHp,
    rivalTuningSummary: tuning.rivalTuningSummary,
  };
}

export function generateRivalsForDivision(divIndex: number, prestigeLevel = 0): AiRival[] {
  const usedNames = new Set<string>();
  const count = 5;
  let easterEggSpawned = false;
  const rivals: AiRival[] = [];

  // Higher divisions guarantee real Finnish motorsport pro legends as top challengers!
  // Div 3 (2. Div): 1 Pro Legend | Div 4 (1. Div Pro Mod): 2 Pro Legends | Div 5 (Top Fuel SM): 3 Pro Legends
  const guaranteedProSlots =
    divIndex >= 5 ? [2, 3, 4] : divIndex === 4 ? [3, 4] : divIndex === 3 ? [4] : [];

  for (let i = 0; i < count; i++) {
    if (guaranteedProSlots.includes(i)) {
      const eligiblePros = FINNISH_PRO_LEGENDS.filter(
        (p) => p.minDivIndex <= divIndex && !usedNames.has(p.name)
      );
      if (eligiblePros.length > 0) {
        // Prefer tier-specific legends first (e.g. Kimi/Mika in Top Fuel, Kalle in Pro Mod)
        const tierExact = eligiblePros.filter((p) => p.minDivIndex === divIndex);
        const chosen = pick(tierExact.length > 0 ? tierExact : eligiblePros);
        usedNames.add(chosen.name);
        rivals.push(buildProLegendRival(chosen, divIndex, i, count, prestigeLevel));
        continue;
      }
    }

    // At most 1 Easter Egg character in a season division roster so they feel rare & special!
    const rival = generateSingleRival(divIndex, i, count, !easterEggSpawned, usedNames, prestigeLevel);
    if (EASTER_EGG_CHARACTERS.some((e) => e.name === rival.name)) {
      easterEggSpawned = true;
    }
    rivals.push(rival);
  }
  return rivals;
}
