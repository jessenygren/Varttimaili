import { OwnedCar, WeatherType } from '../types';
import { buildLeaderboardTop10 } from './leaderboard';
import { WEATHER_DATA } from './world';

export type SlotSymbolId =
  | 'star'
  | 'bell'
  | 'melon'
  | 'grape'
  | 'orange'
  | 'lemon'
  | 'cherry';

export interface SlotSymbolInfo {
  id: SlotSymbolId;
  emoji: string;
  name: string;
  accent: string;
  bg: string;
}

export const SLOT_SYMBOLS: Record<SlotSymbolId, SlotSymbolInfo> = {
  star: {
    id: 'star',
    emoji: '⭐',
    name: 'Tähti',
    accent: '#facc15',
    bg: 'from-amber-500/30 to-yellow-600/20',
  },
  bell: {
    id: 'bell',
    emoji: '🔔',
    name: 'Kello',
    accent: '#fbbf24',
    bg: 'from-yellow-500/25 to-orange-500/15',
  },
  melon: {
    id: 'melon',
    emoji: '🍉',
    name: 'Vesimeloni',
    accent: '#4ade80',
    bg: 'from-emerald-500/25 to-green-600/15',
  },
  grape: {
    id: 'grape',
    emoji: '🍇',
    name: 'Rypäle',
    accent: '#c084fc',
    bg: 'from-purple-500/25 to-fuchsia-600/15',
  },
  orange: {
    id: 'orange',
    emoji: '🍊',
    name: 'Appelsiini',
    accent: '#fb923c',
    bg: 'from-orange-500/25 to-amber-600/15',
  },
  lemon: {
    id: 'lemon',
    emoji: '🍋',
    name: 'Sitruuna',
    accent: '#fde047',
    bg: 'from-yellow-400/25 to-lime-500/15',
  },
  cherry: {
    id: 'cherry',
    emoji: '🍒',
    name: 'Kirsikka',
    accent: '#f87171',
    bg: 'from-rose-500/25 to-red-600/15',
  },
};

/**
 * Exact 20-stop reel strip (20^3 = 8,000 equally likely 3-reel outcomes).
 * Symbol counts per reel:
 *   star:   2  (3x = 100x -> 8*100 = 800, 2x = 10x -> 216*10 = 2,160)
 *   bell:   2  (3x =  30x -> 8*30  = 240)
 *   melon:  2  (3x =  15x -> 8*15  = 120)
 *   grape:  3  (3x =  10x -> 27*10 = 270)
 *   orange: 3  (3x =   6x -> 27*6  = 162)
 *   lemon:  2  (3x =   5x -> 8*5   =  40)
 *   cherry: 6  (3x =   4x -> 216*4 = 864, 2x = 2x -> 1,512*2 = 3,024)
 *
 * Notice 2x star and 2x cherry are strictly mutually exclusive on a 3-reel machine.
 * Total payout across all 8,000 outcomes = 7,680.
 * Exact theoretical RTP = 7,680 / 8,000 = 0.960000 (96.00%).
 * Overall hit frequency = 2,030 / 8,000 = 25.375%.
 */
export const SLOT_REEL_STRIP: SlotSymbolId[] = [
  'cherry',
  'orange',
  'star',
  'cherry',
  'grape',
  'lemon',
  'cherry',
  'bell',
  'orange',
  'melon',
  'cherry',
  'grape',
  'star',
  'cherry',
  'lemon',
  'bell',
  'orange',
  'cherry',
  'melon',
  'grape',
];

export const SLOT_THEORETICAL_RTP = 96.0;

export interface SlotSpinOutcome {
  reels: [SlotSymbolId, SlotSymbolId, SlotSymbolId];
  multiplier: number;
  payout: number;
  label: string;
  isWin: boolean;
  isBigWin: boolean;
  isJackpot: boolean;
}

export function evaluateSlotSpin(
  r1: SlotSymbolId,
  r2: SlotSymbolId,
  r3: SlotSymbolId,
  bet: number
): SlotSpinOutcome {
  const reels: [SlotSymbolId, SlotSymbolId, SlotSymbolId] = [r1, r2, r3];

  if (r1 === r2 && r2 === r3) {
    const table: Record<SlotSymbolId, { mult: number; label: string }> = {
      star: { mult: 100, label: '🌟 PÄÄVOITTO! 3× TÄHTI (100×)' },
      bell: { mult: 30, label: '🔔 ISO VOITTO! 3× KELLO (30×)' },
      melon: { mult: 15, label: '🍉 3× VESIMELONI (15×)' },
      grape: { mult: 10, label: '🍇 3× RYPÄLE (10×)' },
      orange: { mult: 6, label: '🍊 3× APPELSIINI (6×)' },
      lemon: { mult: 5, label: '🍋 3× SITRUUNA (5×)' },
      cherry: { mult: 4, label: '🍒 3× KIRSIKKA (4×)' },
    };
    const hit = table[r1];
    return {
      reels,
      multiplier: hit.mult,
      payout: bet * hit.mult,
      label: hit.label,
      isWin: true,
      isBigWin: hit.mult >= 15,
      isJackpot: r1 === 'star',
    };
  }

  const starCount = reels.filter((s) => s === 'star').length;
  if (starCount === 2) {
    return {
      reels,
      multiplier: 10,
      payout: bet * 10,
      label: '⭐ 2× TÄHTI (10×)',
      isWin: true,
      isBigWin: false,
      isJackpot: false,
    };
  }

  const cherryCount = reels.filter((s) => s === 'cherry').length;
  if (cherryCount === 2) {
    return {
      reels,
      multiplier: 2,
      payout: bet * 2,
      label: '🍒 2× KIRSIKKA (2×)',
      isWin: true,
      isBigWin: false,
      isJackpot: false,
    };
  }

  return {
    reels,
    multiplier: 0,
    payout: 0,
    label: 'Ei voittoa — kokeile uudelleen!',
    isWin: false,
    isBigWin: false,
    isJackpot: false,
  };
}

export function spinSlotReels(bet: number): SlotSpinOutcome {
  const pick = (): SlotSymbolId =>
    SLOT_REEL_STRIP[Math.floor(Math.random() * SLOT_REEL_STRIP.length)];
  return evaluateSlotSpin(pick(), pick(), pick(), bet);
}

export interface SlotPaytableRow {
  combo: string;
  name: string;
  multiplier: number;
  highlight?: boolean;
}

export const SLOT_PAYTABLE_ROWS: SlotPaytableRow[] = [
  { combo: '⭐ ⭐ ⭐', name: 'PÄÄVOITTO', multiplier: 100, highlight: true },
  { combo: '🔔 🔔 🔔', name: '3× Kello', multiplier: 30 },
  { combo: '🍉 🍉 🍉', name: '3× Meloni', multiplier: 15 },
  { combo: '🍇 🍇 🍇', name: '3× Rypäle', multiplier: 10 },
  { combo: '⭐ ⭐ —', name: '2× Tähti', multiplier: 10 },
  { combo: '🍊 🍊 🍊', name: '3× Appelsiini', multiplier: 6 },
  { combo: '🍋 🍋 🍋', name: '3× Sitruuna', multiplier: 5 },
  { combo: '🍒 🍒 🍒', name: '3× Kirsikka', multiplier: 4 },
  { combo: '🍒 🍒 —', name: '2× Kirsikka', multiplier: 2 },
];

export const GRILLIKAHVILA_GOSSIP: Array<{ speaker: string; text: string }> = [
  {
    speaker: 'Rekkakuski Pena',
    text: '”Kuulin äsken LA-puhelimesta että Heinolan jälkeen on tie ihan kuiva ja tyhjä. Jos sulla on ahdin kunnossa, nyt kulkee!”',
  },
  {
    speaker: 'Kahvilan myyjä Sirpa',
    text: '”Täällä kävi aamulla yks Kujalan asentaja. Sanoi että Verkkoauton romuissa on välillä ihan ruostepommeja, mutta Detail Putkassa ne saa maalattua uudenveroisiksi.”',
  },
  {
    speaker: 'Mersu-Jari (W124)',
    text: '”Jos laitat dieseliin Mynän 7mm pumpun ja Holsetin, niin koko Nelostie peittyy mustaan voimasavuun! Muista vaan ettet tankkaa bensaa väärään tankkiin...”',
  },
  {
    speaker: 'Paikallinen pappa',
    text: '”Kato tarkkaan Netin rompetoria! Jotkut ukot myy siellä ’vanhaa pakoputkea’ tai ’laatikon osaa’ satasella, vaikka se on oikeasti tonnin kisaosa.”',
  },
  {
    speaker: 'Vesivehmaan lipunmyyjä',
    text: '”Lauantain kisoissa kannattaa pitää Kuskin Fokus korkealla — kunnon lihapiirakka ja kahvi ennen vetoja tekee ihmeitä reaktioajalle.”',
  },
  {
    speaker: 'Saappi-kerhon Make',
    text: '”Ahtialan High-End -halliin tuotiin kuulemma F40 LM ja Pro Stock -Kamaaro. Hinta on miljoonia, mutta onpahan tavoitetta!”',
  },
  {
    speaker: 'Pelikone-Tepi',
    text: '”Tää meidän nurkan hedelmäpeli on reilu laite — palautusprosentti on tasan 96 % ja kolmella tähdellä tippuu 100× panos suoraan käteen!”',
  },
  {
    speaker: 'Kuriirikuski Hessu',
    text: '”Möysän PREsson ilmoitustaululta saa hyviä kuriirikeikkoja pohjoiseen. Rovaniemen VIP-keikasta maksetaan 5 000 euroa, mutta varaa koko päivä ja tankkaa matkalla!”',
  },
  {
    speaker: 'Sopenkorven hitsari',
    text: '”Kujalan moottoriswappihyllylle tuli 3.0L Suorakutonen ja 6.2L V8 V8. Jos vanhan auton kori on kevyt, niin swappi tekee siitä ihan järjettömän ohjuksen.”',
  },
  {
    speaker: 'Heinolan huoltamomies',
    text: '”Älä aja loppuun kuluneella koneella täyskaasulla motarilla — kansipahvi tai vetoakseli voi pamahtaa kesken ohituksen!”',
  },
  {
    speaker: 'Detail Putkan maalari',
    text: '”Nyt saa vanteet, lasien tummennukset, kusivalot ja kisaraidat samalla käynnillä! Tummalla maalillakin ääriviivat piirtyy terävästi.”',
  },
  {
    speaker: 'Kukonkoivun yövahti',
    text: '”Teollisuusalueen suora on taas kuumana iltaisin! 32 kuskia, ei yleisöä, pelkkää kuminkäryä ja paukkuvia hukkaportteja.”',
  },
  {
    speaker: 'Sähkö-Seppo (Model S)',
    text: '”Bensamiehet nauraa äänettömälle autolle niin kauan kunnes näkevät takavalot 60 jalan kohdalla. Muista vaan katsoa invertterin lämpöjä!”',
  },
  {
    speaker: 'Kemppiliima-Kake',
    text: '”Hitsasin taas yhen lukkoperän Sopenkorvessa. Kääntyminen parkkipaikalla kirskuu ku mikäkin, mutta viivalta lähtee molemmat pyörät tasan!”',
  },
  {
    speaker: 'Rengas-Rane',
    text: '”Älä koskaan lähde tyhjillä tai 0 % sliksirämillä viivalle! Jos rengas pamahtaa 200 km/h vauhdissa, niin siinä ei auta edes kädet ristissä.”',
  },
  {
    speaker: 'Kujalan sorvari',
    text: '”Kevyt vauhtipyörä ja billet-alakerta maksaa hunajaa, mutta kun kone kiertää 9 000 rpm ilman että kiertokanki kurkkaa lohkosta, se on sen arvoista.”',
  },
  {
    speaker: 'Möysän PREsson vakioasiakas',
    text: '”Päijät-Hämeen Sanomat julkaisee nykyään suoraan Top 10 -Leaderboardin ennätykset! Koko Lahti tietää heti kuka ajoi kovimman ajan.”',
  },
  {
    speaker: 'Sopenkorven Pena',
    text: '”Yks kaveri tilas netin halpakaupasta 590 eurolla ’1000 hepan’ turbon... Vetoja kyllä lähti, mutta kolmannella vedolla lensi siivet pakoputkesta pihalle!”',
  },
  {
    speaker: 'Launeen katsastusmies',
    text: '”Kujalan korjaamolla on nyt ruuhkaa — jos ajat koneen täysin loppuun, auto saattaa joutua olemaan nosturilla jopa pari viikkoa!”',
  },
  {
    speaker: 'SokeriPokeri-Pirkko',
    text: '”SokeriPokerissa kannattaa lukita jo yksikin Jokeri — viitosilla pamahtaa 50-kertainen voitto ja sitten vielä tuplaus päälle!”',
  },
  {
    speaker: 'Vesivehmaan ajanottaja',
    text: '”Muista katsoa yläpalkista oman divisioonan luokkarajoitus! Jos auto karkaa liian kovaan luokkaan, voit aina riisua osia tallissa ilmaiseksi.”',
  },
];

export interface NappisEntry {
  text: string;
  author: string;
}

export interface MotorsportNewsItem {
  title: string;
  body: string;
}

export interface DailyNewspaper {
  dateLabel: string;
  edition: string;
  mainHeadline: string;
  mainLead: string;
  mainBody: string;
  photoUrl: string;
  photoCaption: string;
  streetRaceAlert: string | null;
  localEventTitle: string;
  localEventText: string;
  motorsportNews: MotorsportNewsItem[];
  randomNews: Array<{ title: string; body: string }>;
  nappisEntries: NappisEntry[];
  trafficNote: string;
  pitRumor: string;
  classifiedAd: string;
}

const NEWSPAPER_STORIES: Array<{
  headline: string;
  lead: string;
  body: string;
  photoUrl: string;
  photoCaption: string;
}> = [
  {
    headline: 'VESIVEHMAAN KIITORADALLA ENNÄTYSMÄÄRÄ KATSOJIA',
    lead: 'Päijät-Hämeen kiihdytysajokausi käy kuumana — paikalliset autotallit kilpavarustelevat.',
    body: 'Vesivehmaan lentokentän 402 metrin kiihdytyssuora keräsi jälleen satoja vauhtihulluja. Varikolla huhutaan useista uusista ahdinasennuksista ja moottoriswapeista, joita on rakennettu öisin Sopenkorven halleissa.',
    photoUrl: '/scenes/vesivehmaa.jpg',
    photoCaption: 'Vesivehmaan lähtöviivalla kumi paloi koko viikonlopun. Kuva: PHS arkisto.',
  },
  {
    headline: 'ALEKSANTERINKADUN YÖKATUKISAT HERÄTTIVÄT KESKUSTAN ASUKKAAT',
    lead: 'Asukkaat raportoivat kovasta pakoputken paukkeesta ja turbon vihellyksestä puolenyön jälkeen.',
    body: 'Lahden keskustan yöllisissä laittomissa kiihdytyskisoissa nähtiin tällä viikolla ennätystehokasta kalustoa. Järjestäjien mukaan katukisoissa ei tunneta divisioonien tehorajoituksia — viivalle ajetaan sillä mikä tallista löytyy.',
    photoUrl: '/scenes/motari_e75.jpg',
    photoCaption: 'Yöllisten katukisojen osallistujia nähtiin poistumassa Nelostien suuntaan.',
  },
  {
    headline: 'MUKKULAN JOBBARISSA VANHOJEN KLASSIKOIDEN KYSYNTÄ RÄJÄHTI',
    lead: '80- ja 90-luvun takavetoiset taskuraketit sekä diesel-Mersut viedään käsistä.',
    body: 'Autokauppiaat kertovat, että erityisesti siistikuntoiset Starletit, Ladat, Saappi Ysi9 Turbot ja W124-dieselit kiinnostavat nyt nuoria virittäjiä. Halvimmissa yksilöissä on kuitenkin varauduttava ruostekorjauksiin.',
    photoUrl: '/scenes/mukkula_jobbari.jpg',
    photoCaption: 'Mukkulan häkkikaupassa piha täyttyi jälleen harvinaisista klassikoista.',
  },
  {
    headline: 'KUJALAN VIRITYSPAJA LAAJENTAA MOOTTORISWAP-VALIKOIMAA',
    lead: 'Uusia vaihtomoottoreita ja kisavaihteistoja saapunut suoraan varastoon.',
    body: 'Kujalan pajalta muistutetaan, että viritysosien yhteensopivuus ja auton perushuolto ovat avainasemassa: väärän polttoaineen tankkaaminen tai huoltamaton laatikko katkaisee matkan nopeasti.',
    photoUrl: '/scenes/kujala.jpg',
    photoCaption: 'Kujalan varastohyllyillä riittää ahtimia ja kisalaatikoita joka budjettiin.',
  },
  {
    headline: 'LAUNEEN AUTOKAUPASSA UUSIEN PERUSAUTOJEN SESONKIKAMPANJA',
    lead: 'Modernit farmarit, GTI-Golf ja täyssähköinen Kiia EeVee6 GT vetävät yleisöä halliin.',
    body: 'Uudet ja lähes uudet käyttöautot kiinnostavat myös harrastajia, jotka hakevat luotettavaa ja nopeaa arkiautoa moottoritien kuriirikeikoille.',
    photoUrl: '/scenes/laune.jpg',
    photoCaption: 'Launeen esittelyhallissa kiiltävät uudet ja lähes uudet perusautot.',
  },
  {
    headline: 'NELOSTIEN GRILLIKAHVILA VALITTIIN PÄIJÄT-HÄMEEN PARHAAKSI PYSÄHDYSPAIKAKSI',
    lead: 'Tuore suodatinkahvi, höyryävä lihapiirakka sekä Ruplapotti ja SokeriPokeri houkuttelevat kuskeja.',
    body: 'Vuosikymmeniä Nelostien varressa palvellut Grillikahvila tarjoaa lämpimän sisätilan kaikille pohjoiseen suuntaaville kuskeille. Myyjän mukaan lihapiirakka kahdella nakilla on edelleen ylivoimainen ykkönen.',
    photoUrl: '/scenes/grillikahvila.jpg',
    photoCaption: 'Nelostien Grillikahvilan pihassa viihtyvät niin rekkakuskit kuin klassikkoautotkin.',
  },
  {
    headline: 'AHTIALAN HIGH-END -HALLIIN HARVINAISIA KISA-AUTOJA',
    lead: 'Miljoonaluokan superautot ja kiihdytysdragsterit ihastuttavat Lahdessa.',
    body: 'Ahtialan erikoisliikkeen näyteikkunaan on rullattu muun muassa ratakäyttöön rakennettuja GT-autoja ja aitoja kiihdytyskilpureita. Liikkeen mukaan vakavasti otettavat ostajat löytyvät 1. divisioonan ja Top Fuel SM:n kärjestä.',
    photoUrl: '/scenes/ahtiala_highend.jpg',
    photoCaption: 'Ahtialan erikoisliikkeessä nähdään kalustoa, joka ei mahdu alempien divarien tehorajoihin.',
  },
  {
    headline: 'MÖYSÄN ESSON ILMOITUSTAULULLA ENNÄTYSMÄÄRÄ KURIIRIKEIKKOJA',
    lead: 'Nopeille kuskeille tarjolla pikatoimituksia Helsinkiin ja pohjoiseen aina Rovaniemelle asti.',
    body: 'Möysän PREsson kahviossa käy kova kuhina aamusta iltaan. Kuriirikeikat Nelostietä pitkin vaativat koko ajopäivän, mutta hyvin pidetyllä autolla ja ripeällä kaasujalalla niistä kertyy mukava kassa auton virittämiseen.',
    photoUrl: '/scenes/moysa.jpg',
    photoCaption: 'Möysän PREssolla tankataan 98E5:tä, Dieseliä ja Kisabensaa kiihtyvällä tahdilla.',
  },
  {
    headline: 'DETAIL PUTKA AVASI OVET LAHDEN LÄNSIPUOLELLE',
    lead: 'Uusi maalauskoppi tarjoaa teippaukset, lasien tummennukset, tuning-vanteet ja ajovalopäivitykset.',
    body: 'Autoharrastajien pitkään kaipaama erikoismaalaamo on vihdoin auki! Detail Putkassa autoa voi maalata sävysäätimillä juuri omaan makuun ja alle saa esimerkiksi klassiset PeePeeÄs Mesh- tai Fukssi-vanteet.',
    photoUrl: '/scenes/detail_putka.jpg',
    photoCaption: 'Detail Putkan maalauskopissa ei säästellä lakkaa eikä teippiä.',
  },
  {
    headline: 'HALPAOSAT NETISTÄ JAKAVAT MIELIPITEITÄ VARIKOLLA',
    lead: 'Uusi verkkokauppa AladdinBaba.auto houkuttelee hurjilla alennuksilla — asentajat varoittelevat.',
    body: 'Päijät-Hämeen autotalleihin virtaa nyt kiihtyvällä tahdilla halpoja brändittömiä turboja ja kisalaatikoita suoraan ulkomailta. Osa kuskeista vannoo hinnan nimeen, kun taas Kujalan korjaamolla on nähty yllättävän paljon räjähtäneitä ahtimia.',
    photoUrl: '/scenes/kujala.jpg',
    photoCaption: 'Ulkomailta tilatut paketit täyttävät Lahden postin hyllyt.',
  },
  {
    headline: 'KILPIÄISTEN TERASSILLA KÄYTIIN KIIVAS VÄITTELY V8 VS. TURBO',
    lead: 'Makkaranpaiston lomassa miteltiin siitä, korvaako ahtopaine koskaan kuutiotuumia.',
    body: 'Perjantai-illan saunaillassa Kilpiäisten rannassa saatiin aikaan perinteinen kiista jenkkikasien ja japanilaisten turbokoneiden paremmuudesta. Ratkaisu luvattiin hakea tuttuun tapaan Vesivehmaan varttimaililta.',
    photoUrl: '/scenes/kilpiainen.jpg',
    photoCaption: 'Kilpiäisten saunan lauteilla syntyvät kovimmat haasteet.',
  },
  {
    headline: 'NELOSTIEN KAMERATOLPAT VÄLÄHTELIVÄT ENNÄTYSTAHTIA',
    lead: 'Poliisi muistuttaa nopeusrajoituksista Heinolan ja Jyväskylän välisellä tieosuudella.',
    body: 'Liikkuvan poliisin mukaan erityisesti ilta-aikaan moottoritiellä on havaittu poikkeuksellisen rivakoita ohituksia. Viranomaiset kehottavat siirtämään huippunopeuskokeilut suljetulle lentokentälle.',
    photoUrl: '/scenes/motari_e75.jpg',
    photoCaption: 'Nelostiellä mitattiin jälleen kovia nopeuksia selkeässä kesäillassa.',
  },
  {
    headline: 'SALPAUSSELÄN SYYS-CRUISING KUTSUU KAIKKI HARRASTEAJONEUVOT',
    lead: 'Tapahtumaan odotetaan yli 400 ajoneuvoa aina neuvostoklassikoista moderneihin sähkötykkeihin.',
    body: 'Lahden satamasta starttaava letka-ajo kerää yhteen koko maakunnan autokulttuurin. Järjestäjien mukaan tapahtuma on perheystävällinen, eikä keskustan liikenneympyröissä saa polttaa kumia.',
    photoUrl: '/scenes/laune.jpg',
    photoCaption: 'Satamassa nähdään harvinaisia entisöityjä klassikoita.',
  },
  {
    headline: 'VANHOJEN DIESELEIDEN VOIMASAVUBUUMI NÄKYY KATUKUVASSA',
    lead: 'Mekaaniset syöttöpumput ja isot ahtimet tekevät paluun Päijät-Hämeen teille.',
    body: 'Harrastajien mukaan vanha kestävä esikammiodiesel tarjoaa edullisen tavan päästä käsiksi valtavaan alavääntöön. Katsastuskonttoreilla tosin toivotaan maltillista syötön ruuvaamista ennen päästömittausta.',
    photoUrl: '/scenes/mukkula_jobbari.jpg',
    photoCaption: 'Musta savupilvi on monen diesel-rakentajan tavaramerkki.',
  },
];

const MOTORSPORT_NEWS: MotorsportNewsItem[] = [
  {
    title: 'Vesivehmaan 5. divisioonassa tiukka pistetaistelu',
    body: 'Alempien luokkien E-luokan tehorajoitus (max 180 hv) on tehnyt lähdöistä äärimmäisen tasaisia. Ratkaisevat sadasosat haetaan nyt reaktioajasta ja renkaiden lämmittelystä.',
  },
  {
    title: 'Pro Mod -luokan uusi rataennätys häämöttää',
    body: 'Vesivehmaan kiitoradan pito on parantunut kesän aikana huomattavasti, ja 1. divisioonan kärkikuskit tavoittelevat jo alle 7 sekunnin alituksia.',
  },
  {
    title: 'Top Fuel SM -sarjan nitrometaanitykit saapuvat Päijät-Hämeeseen',
    body: 'Yli 400 km/h loppunopeuksiin yltävät dragsterit täristävät ikkunoita kilometrien päähän. Varikolla suositellaan kuulosuojaimia kaikille katsojille.',
  },
  {
    title: 'Yökatukisoissa rikottiin jälleen epävirallinen katuautoennätys',
    body: 'Aleksanterinkadun pimeällä suoralla nähtiin hurja nelivetoturbo, joka katosi horisonttiin pelkät liekit putkesta lyöden.',
  },
  {
    title: 'Sopenkorven tallien moottoriswappibuumi näkyy tuloslistoilla',
    body: 'Kevyeen 80-luvun koriin istutettu 3.0L I6- tai 6.2L V8-tekniikka on osoittautunut myrkylliseksi yhdistelmäksi 3. ja 2. divisioonan lähdöissä.',
  },
  {
    title: 'Wankel-moottoreiden ulvonta valloitti Vesivehmaan yleisön',
    body: 'Korkealle kiertävät kiertomäntäkoneet vaativat kuskilta tarkkaa vaihtamista aivan punarajalla, mutta äänimaailma kerää raikuvat aplodit katsomosta.',
  },
  {
    title: 'Sliksien rengaspaineet ratkaisivat viikonlopun finaalilähdön',
    body: 'Oikea 15–17 PSI:n rengaspaine ja kunnollinen burnout ennen lähtövaloja pudottivat 60 jalan ajasta lähes kaksi kymmenystä.',
  },
  {
    title: 'Kujalan korjaamolla kiireinen kisaviikonlopun jälkeinen maanantai',
    body: 'Useampi kovaan ahtopaineeseen luottanut kuski toi autonsa trailerilla pajaan. Isommat konerikot voivat vaatia jopa kahden viikon remontin.',
  },
  {
    title: 'Sähköautot haastavat polttomoottorit lyhyellä matkalla',
    body: 'Välitön maksimivääntö heti nollakierroksilta tekee sähköautoista vaarallisia vastustajia erityisesti ensimmäisen 200 metrin osuudella.',
  },
  {
    title: 'Ilokaasun käyttö yleistynyt 4. ja 3. divisioonassa',
    body: 'Möysän PREsson NOS-täyttöasemalla raportoidaan vilkkaasta kysynnästä. Oikein ajoitettu nappi 2. ja 3. vaihteella voi kääntää tiukan lähdön voitoksi.',
  },
  {
    title: 'Amerikkalaiset V8-muskelit hallitsevat alaväännöllään',
    body: 'Remmiahdetut kasit eivät kaipaa korkeita kierroksia — kumi puree asfalttiin heti vihreän valon syttyessä.',
  },
  {
    title: 'Vesivehmaan yleisökatsomo laajenee suuren suosion vuoksi',
    body: 'Lähtöalueen kannustus on noussut uudelle tasolle, ja järjestäjät lupaavat entistä suuremmat palkintopotit ylempien divisioonien finaaleihin.',
  },
  {
    title: 'Päijät-Hämeen mestaruussarjassa jaossa himoitut pokaalit',
    body: 'Kauden päättyessä kärkikolmikko palkitaan bonuksin, ja sarjavoittaja nousee suoraan kovempaan divisioonaan haastamaan maan nopeimpia.',
  },
  {
    title: 'Sivuvakaus ja perävälitys ratkaisevat loppunopeuden',
    body: 'Liian tiheä perävälitys saa koneen hakkaamaan rajoittajaan ennen maaliviivaa, kun taas oikea välitys maksimoi maaliloppunopeuden.',
  },
  {
    title: 'Sivupanokset kuumentavat tunteita Vesivehmaan varikolla',
    body: 'Virallisten sarjalähtöjen ohella varikolla lyödään vetoa suorasta rahasta. Haastajilla ei ole tehorajoja, joten vastustajan kalusto kannattaa arvioida tarkkaan.',
  },
  {
    title: 'Kansallinen kiihdytysliitto kiittelee Lahden kisakulttuuria',
    body: 'Vesivehmaan lentokentän tapahtumat ovat nousseet Suomen aktiivisimpien varttimailikisojen joukkoon ennätyksellisellä osallistujamäärällä.',
  },
];

const RANDOM_LOCAL_NEWS: Array<{ title: string; body: string }> = [
  {
    title: 'Röyhkeä lokki vei lihapiirakan Lahden torilla',
    body: 'Keskustan torikahvilassa asioinut mies menetti puolet lihapiirakastaan suoraan kädestä. Torikauppiaat suosittelevat pitämään sinappituubin valmiina.',
  },
  {
    title: 'Hollolassa järjestetään perinteinen rompetori ja traktoriparaati',
    body: 'Viikonlopun tapahtumaan odotetaan satoja vanhojen koneiden ystäviä. Kahvipannu porisee aamuseitsemästä alkaen.',
  },
  {
    title: 'Vesijärvestä nousi 11,4 kilon jättihauki',
    body: 'Enonsaaren kupeesta uistellut kalastaja kertoo kalan taistelleen vastaan ”melkein yhtä kovaa kuin vanha lukkoperä-Relvo liukkaalla”.',
  },
  {
    title: 'Salpausselän mäkimontussa kaikuivat taas testiajot',
    body: 'Kaupungin mukaan alueen äänitasot pysyivät sallituissa rajoissa, vaikka muutama paikallinen arveli ukkosen jyrisevän kirkkaalta taivaalta.',
  },
  {
    title: 'Sopenkorven teollisuusalueella ennätysmäärä hitsauskipinöitä',
    body: 'Sähköyhtiö ihmetteli perjantai-illan kulutuspiikkiä, kunnes selvisi, että lähes joka tallissa hitsattiin pakoputkia viikonlopun kisoja varten.',
  },
  {
    title: 'Lahden Sataman kesä-cruising kerää kiitosta turisteilta',
    body: 'Kiiltävät kromipuskurit ja 80-luvun klassikot täyttävät satama-alueen aina aurinkoisina iltapäivinä.',
  },
  {
    title: 'Nastolassa katosi postilaatikko — löytyi 200 metrin päästä ojasta',
    body: 'Paikallinen poliisi tutkii tapausta. Silminnäkijän mukaan ”joku luisutteli illalla soratiellä ja perä lähti vähän liikaa irti”.',
  },
  {
    title: 'Möysän uimarannalla mitattiin kesän lämpimin pintavesi',
    body: 'Uimavalvojat muistuttavat, että moottoriöljyn hajuisia uimareita pyydetään käymään suihkussa ennen järveen pulahtamista.',
  },
  {
    title: 'Liipolan lähikaupassa loppui sinappi kesken perjantain',
    body: 'Kauppias kertoo makkarakaupan käyneen niin kuumana, että uusi lava sinappia jouduttiin tilaamaan pikana Hollolasta.',
  },
  {
    title: 'Orimattilassa järjestettiin vuoden hiljaisin puutarhakilpailu',
    body: 'Kilpailun voitti 74-vuotias eläkeläinen, jonka pihassa kasvoi harvinainen jättikurpitsa — ja nurkassa kiiltävä vuoden 1978 Saappi Ysi9.',
  },
  {
    title: 'Lahden rautatieasemalla junat kulkivat poikkeuksellisen täsmällisesti',
    body: 'Matkustajat hieraisivat silmiään aamulla, kun Helsinkiin lähtevä lähijuna lähti raiteelta sekunnilleen aikataulussa.',
  },
  {
    title: 'Asikkalan kanavalla ennätysmäärä veneilijöitä',
    body: 'Vääksyn kanavan kahvilassa myytiin viikonlopun aikana yli 1 400 korvapuustia ja satoja litroja pannukahvia.',
  },
  {
    title: 'Ahtialan kirjastoon toivotaan lisää autokirjallisuutta',
    body: 'Lainatuimpien teosten kärjessä keikkuvat edelleen 1980-luvun korjausoppaat ja kotimaiset virityskäsikirjat.',
  },
  {
    title: 'Kärkölässä nähtiin hirvi ihmettelemässä kiiltävää urheiluautoa',
    body: 'Autoilija pysähtyi ajoissa ja otti tilanteesta kuvan. ”Se katsoi konepeltiä hetken ja käveli rauhallisesti takaisin metsään.”',
  },
  {
    title: 'Heinolan Tähtihovissa testattiin uusi megamunkki',
    body: 'Nelostien matkaajille suunnattu jättimunkki painaa lähes puoli kiloa ja vaatii kylkeensä vähintään kaksi mukillista kahvia.',
  },
  {
    title: 'Launeen perhepuistossa järjestettiin lasten polkuautokisat',
    body: 'Nuoret kuljettajat näyttivät mallia reilusta kilpailuhengestä — tosin pari isää nähtiin rasvaamassa polkuautojen laakereita varikolla.',
  },
  {
    title: 'Mukkulan kartanon puistossa kuvattiin retrohenkistä musiikkivideota',
    body: 'Kuvausryhmä etsi taustalle aitoja 80-luvun autoja, ja paikalle saapui hetkessä parikymmentä paikallista harrastajaa.',
  },
  {
    title: 'Renkomäen huoltoasemalla katosi 10mm hylsyjen koko hylly',
    body: 'Myymäläpäällikkö epäilee, että paikalliset kotimekaanikot ovat täydentäneet kevään aikana kadonneita työkaluvarastojaan.',
  },
  {
    title: 'Salpakankaan teollisuusalueella avattiin uusi itsepalvelupesula',
    body: 'Kuumavesipesurit käyvät kuumina erityisesti perjantai-iltaisin ennen keskustan cruising-kierrosta.',
  },
  {
    title: 'Päijät-Hämeen sääennuste lupaa vaihtelevaa kesäsäätä',
    body: 'Meteorologien mukaan viileät illat tarjoavat parhaan hapenoton sekä lenkkeilijöille että ahdetuille moottoreille.',
  },
  {
    title: 'Lahden toriparkissa löydettiin harvinainen 1990-luvun pysäköintikiekko',
    body: 'Sininen pahvikiekko palautettiin omistajalleen, joka kertoi sen olleen mukana jo kolmessa eri autossa.',
  },
  {
    title: 'Villähteellä juhlittiin kyläyhdistyksen 50-vuotispäiviä',
    body: 'Tarjolla oli hernekeittoa, lettuja ja paikallisen orkesterin tanssimusiikkia iltamyöhään asti.',
  },
];

const NAPPISPALSTA_COMPLAINTS: NappisEntry[] = [
  {
    text: 'Kyllä ennen nuorisolla oli edes hiljaiset pakoputket! Nykyään ei kuule edes Emmerdalea kun joku pörisee ikkunan alta.',
    author: 'Kiukkuinen mummo Liipolasta',
  },
  {
    text: 'Miksi Lahden torilla munkki ja kahvi maksaa jo melkein viisi euroa?! Ennen sai markalla koko pussin! Hävetkää!',
    author: 'Eläkeläisvaari Saksalasta',
  },
  {
    text: 'Kuka kaahasi taas yöllä Aleksanterinkadulla?! En saanut nukuttua ennen kuin tarkistin kelloa 03:14 ja laitoin verhot kiinni!',
    author: 'Valvova naapuri keskustasta',
  },
  {
    text: 'Koirankakat pois Mukkulan lenkkipolulta HETI! Ja pyöräilijät voisivat soittaa kelloa ennen kuin suhahtavat ohi!',
    author: 'Kyllästynyt kävelijä',
  },
  {
    text: 'Kyllä on nykyajan autot rumia ja kaikki samanvärisiä harmaita! Miksei enää tehdä kunnon sinappinkeltaisia Ladoja?',
    author: 'Pertti 78 v, Hollola',
  },
  {
    text: 'Kaupan parkkipaikalla taas joku pysäköi kahden ruudun päälle! Kyllä minun nuoruudessani osattiin ajaa suoraan viivojen väliin!',
    author: 'Tarkka silmä Launeelta',
  },
  {
    text: 'Miksi ilmatieteenlaitos lupasi aurinkoa ja nyt tuli kolme pisaraa vettä?! Pitääkö tässä aina kantaa sateenvarjoa mukana?!',
    author: 'Sääprofeetta Ahtialasta',
  },
  {
    text: 'Nelostien Grillikahvilan hedelmäpeli vei minulta 2 euroa! Onneksi sentään lihapiirakka oli lämmin ja sinappia riitti.',
    author: 'Pelikone-Reino, Heinola',
  },
  {
    text: 'Naapurin poika rasvaa taas autoaan pihalla sunnuntai-aamuna kello kymmenen! Eikö pyhäpäivää enää kunnioiteta?!',
    author: 'Rauhaa rakastava rouva',
  },
  {
    text: 'Bensan hinta on taas noussut kahdella sentillä! Kohta pitää myydä vanha Korolla ja ostaa potkukelkka!',
    author: 'Säästäväinen vaari Nastolasta',
  },
  {
    text: 'Miksi kaupan maitohylly on taas siirretty toiseen päätyyn?! Juuri kun opin sen paikan kymmenessä vuodessa!',
    author: 'Eksynyt asiakas Paavolasta',
  },
  {
    text: 'Kuka jättää ostoskärryt keskelle parkkiruutua?! Ei ole iso vaiva työntää sitä 15 metriä katokseen!',
    author: 'Järjestyksen ystävä',
  },
  {
    text: 'Taas kuului Vesivehmaalta päin kauhea jyrinä lauantaina! Kahvikuppi tärisi keittiön pöydällä kahden kilometrin päässä!',
    author: 'Hiljaisuutta kaipaava, Asikkala',
  },
  {
    text: 'Miksei bussikuski enää moikkaa kun nousee kyytiin? Ennen tunnettiin kaikki nimeltä ja juteltiin säästä!',
    author: 'Vanha linja-automatkustaja',
  },
  {
    text: 'Naapurin nurmikko on ainakin 12 senttiä pitkä! Kohta sieltä hyppää karhu tai vähintään kyykäärme minun mansikkamaalleni!',
    author: 'Viivottimella mittaava, Kärpänen',
  },
  {
    text: 'Joku ajoi mustalla dieselillä ohi ja koko pyykkinarullinen valkoisia lakanoita muuttui harmaiksi! Maksakaa pesuaineet!',
    author: 'Pyykkäri Möysästä',
  },
  {
    text: 'Miksi televisiossa tulee pelkkiä uusintoja ja mainoksia?! Ennen näytettiin kunnon uutiset ja sen jälkeen iltasatu!',
    author: 'Kaukosäädin kuumana, Jalkaranta',
  },
  {
    text: 'Posti tuli tänään vasta kello 14.10! Ennen lehti kolahti luukusta ennen kukonlaulua!',
    author: 'Aamuvirkku 81 v',
  },
  {
    text: 'Kuka ajelee keltaisilla ”kusivaloilla” keskellä kirkasta päivää?! Luulin jo että sumu laskeutui keskelle heinäkuuta!',
    author: 'Ihmettelevä autoilija',
  },
  {
    text: 'Torin kalakojulla oli ahvenet loppu jo yhdentoista jälkeen! Eikö nykyään kukaan herää aikaisin kalalle?!',
    author: 'Kalakeiton ystävä',
  },
  {
    text: 'Nuoriso istuu vaan puhelimet kädessä bussipysäkillä eikä huomaa kun bussi ajaa ohi! Minun aikanani heilutettiin kättä!',
    author: 'Kokenut kulkija Renkomäestä',
  },
  {
    text: 'Miksei Lahden keskustassa saa enää pysäköidä ilmaiseksi oven eteen?! Kohta en lähde ollenkaan kaupungille!',
    author: 'Autoileva eläkeläinen',
  },
  {
    text: 'Kilpiäisten rannassa soi basso niin kovaa että sorsatkin muuttivat toiselle puolelle järveä!',
    author: 'Lintuharrastaja',
  },
  {
    text: 'Kuka ostaa netistä kiinalaisia halpaosia ja sitten ihmettelee kun savu nousee konepellin alta Nelostiellä?! Köyhällä ei ole varaa ostaa halpaa!',
    author: 'Vanhan liiton asentaja, Orimattila',
  },
  {
    text: 'Miksi kahvilassa kysytään aina ”otatko kauramaidolla”? Musta suodatinkahvi ja sokeripala, ei siitä tarvitse tehdä tiedettä!',
    author: 'Perinteinen kahvinjuoja',
  },
  {
    text: 'Taloyhtiön pyykkituvassa joku oli jättänyt nukkasihdin puhdistamatta! Laitoin asiasta jo kolme keltaista lappua oveen!',
    author: 'Tarkka isännöitsijän apulainen',
  },
  {
    text: 'Kyllä ne nykyajan sähköautot on vaarallisia kun ne hiipii selän taakse äänettömästi! Laittakaa niihin edes räpätin pinnoihin!',
    author: 'Säikähtänyt jalankulkija',
  },
  {
    text: 'Sopenkorven hallilta kuului rälläkän ääni vielä kello 21.05! Minulla on herätys kello viisi bingoon!',
    author: 'Unirytmi pilalla',
  },
  {
    text: 'Hollolan Kukonkoivussa paukkuu pakoputket myöhään illalla niin että perunatkin tärisee kellarissa! Eikö niillä ole omia töitä?!',
    author: 'Hollolan hiljainen kansalainen',
  },
  {
    text: 'Joku teki rengasburnoutin suoraan minun postilaatikon kohdalla! Nyt koko kirje haisee palaneelta kumilta!',
    author: 'Postin odottaja, Ahtiala',
  },
  {
    text: 'Miksi nuo nuoret laittaa autoihin niin isot takasiivet että siinä voisi syödä pyhäpäivällisen?! Minun Dala kulki ilman siipiäkin!',
    author: 'Aerodynamiikan vastustaja',
  },
  {
    text: 'Kuulin että joku ajoi Nelostiellä yli kolmeasataa! Minun Korolla alkaa täristä jo kahdeksassakympissä!',
    author: 'Tarkka nopeusvahti',
  },
  {
    text: 'Taas oli Kujalan pihalla jonoa kuin leipäjonossa 90-luvulla! Kaikki kuulemma jonottaa ”Kemppiliima-lukkoa” — mikä ihmeen hitsauskone se on?!',
    author: 'Ihmettelevä veronmaksaja',
  },
];

const CLASSIFIED_ADS = [
  'MYYDÄÄN: Vanha peltipakosarja ladon perältä, en tiedä mihin käy. Hae pois Hollolasta!',
  'OSTETAAN: Ehjä 5-vaihteinen laatikko takaveto-Toyotaan. Maksu käteisellä Möysän PREssolla.',
  'VAIHDETAAN: Kaksi sarjaa käytettyjä kesäkumeja hyvään lihapiirakkaan ja kahviin.',
  'PALVELUT: Detail Putka maalaa, teippaa, tummentaa lasit ja vaihtaa vanteet samana päivänä!',
  'ETSITÄÄN: Nopeaa kuriiria Nelostien pohjoisreitille. Kysy lisätietoja Möysän PREsson ilmoitustaululta.',
  'MYYDÄÄN: Kotitekoinen ahtopainemittari, näyttää aina vähintään 1,5 bar. Hinta 15 €.',
  'OSTETAAN: Kaikki kadonneet 10 mm hylsyt Päijät-Hämeen alueelta. Maksan hyvän hinnan!',
  'MYYDÄÄN: Lähes uusi Wunderbaum (Mänty), tuoksuu vielä ainakin juhannukseen. 2 €.',
  'ANNETAAN: Kolme vanhaa peltivannetta ja puoli purkkia ruosteenestoainetta. Nouto Mukkulasta.',
  'PALVELUT: Kujalan Virityspaja — moottoriswapit, koneistukset ja kolarikorjaukset ammattitaidolla.',
  'OSTETAAN: Leimallinen talvipulkka max 800 €. Takaveto plussaa, ei haittaa jos vähän pörisee!',
  'MYYDÄÄN: Iso kasa 90-luvun BTi-autolehtiä vuosilta 1994–1999. Keräilijälle!',
  'MYYDÄÄN: Käytetyt drag-sliksit, pintaa ”vielä yhteen lähtöön”. Ei palautusoikeutta!',
  'PALVELUT: Hitsaan perän lukkoon vartissa Sopenkorvessa. Ota oma kalja mukaan!',
  'OSTETAAN: Rikkoutunut turboahdin koristeeksi olohuoneen kirjahyllyyn. Vaimo ei vielä tiedä.',
  'VAIHDETAAN: Melkein täysi ilokaasupullo kahteen laatikkoon Karjalaa tai hyvään hitsausmaskiin.',
];

export const GRILLIKAHVILA_GOSSIP_EN: Array<{ speaker: string; text: string }> = [
  {
    speaker: 'Trucker Pena',
    text: '“Just heard on the CB radio that past Heinola the highway is bone-dry and empty. If your turbo is healthy, now’s the time to open it up!”',
  },
  {
    speaker: 'Diner Clerk Sirpa',
    text: '“A Kujala mechanic stopped by this morning. Said some Verkkoauto cars are total rust buckets, but Detail Putka can paint them up like brand new.”',
  },
  {
    speaker: 'Merc-Jari (W124)',
    text: '“Bolt a 7mm diesel pump and a Holsetti onto a diesel and the whole Highway E75 disappears in black smoke! Just don’t put petrol in the wrong tank…”',
  },
  {
    speaker: 'Local Old-Timer',
    text: '“Keep an eye on roti.tori! Some guys list an ‘old exhaust’ or ‘gearbox part’ for a hundred euros when it’s actually a thousand-euro race part.”',
  },
  {
    speaker: 'Vesivehmaa Ticket Clerk',
    text: '“Before Saturday’s races, keep your Driver Fokke high — a proper meat pie and coffee before your runs works wonders for your reaction time.”',
  },
  {
    speaker: 'Saappi Club Make',
    text: '“Word is Ahtiala High-End just got an F40 LM and a Pro Stock Kamaaro. Costs millions, but it gives you something to aim for!”',
  },
  {
    speaker: 'Kukonkoivu Night Watchman',
    text: '“The industrial straight is heating up every evening! 32 drivers, no spectators, just burning rubber and screaming wastegates.”',
  },
  {
    speaker: 'Electric-Seppo (Model S)',
    text: '“Petrolheads laugh at a silent car until they see your taillights at the 60-foot mark. Just keep an eye on inverter temps!”',
  },
  {
    speaker: 'Kemppiliima-Kake',
    text: '“Welded another differential in Sopenkorpi today. Parking lots sound awful, but both rear tires hook dead even off the line!”',
  },
  {
    speaker: 'Tire-Rane',
    text: '“Never stage with bald or 0% slicks! If a tire lets go at 200 km/h, praying won’t keep you in your lane.”',
  },
];

const NEWSPAPER_STORIES_EN = [
  {
    headline: 'MIDNIGHT STREET RACES ON ALEKSANTERINKATU WAKE UP DOWNTOWN LAHTI',
    lead: 'Residents reported loud exhaust backfires and turbo whistle well past midnight.',
    body: 'Lahti’s underground night races saw record-breaking horsepower this week. According to organizers, division power caps don’t exist on the street — you run whatever is sitting in your garage.',
  },
  {
    headline: 'RECORD CROWDS AT VESIVEHMAA AIRFIELD SEASON OPENER',
    lead: 'The smell of race fuel and burnt drag slicks drifted all the way to Asikkala.',
    body: 'Over two thousand spectators packed the Vesivehmaa strip as local builders debuted their latest twin-turbo and supercharged machines. Track officials praised the crisp surface prep and fierce rivalries.',
  },
  {
    headline: 'KUKONKOIVU INDUSTRIAL STRAIGHT BECOMES SECRET 32-DRIVER BATTLEGROUND',
    lead: 'No grandstands, no ticket booths — just pure heads-up elimination racing.',
    body: 'Every evening after the warehouses close, 32 hand-picked drivers line up in Hollola’s Kukonkoivu industrial park. Rumor has it the winners walk away with rare collector cars straight from private collections.',
  },
  {
    headline: 'KUJALA MACHINE SHOP FACES MASSIVE BACKLOG OF ENGINE BUILDS',
    lead: 'Local tuners are lining up for forged internals, ported heads, and custom gearboxes.',
    body: 'With competition heating up across all divisions, Kujala’s machinists have been working overtime. “Half the town wants 1,000 horsepower by Friday,” laughed the head machinist.',
  },
];

const MOTORSPORT_NEWS_EN: MotorsportNewsItem[] = [
  {
    title: 'Nitrous oxide use surging in Divisions 3 and 4',
    body: 'Möysän PREsso’s NOS refill station reports record demand. A well-timed shot in 2nd and 3rd gear can turn a close race into a decisive victory.',
  },
  {
    title: 'Electric drag cars shock veterans on the 60-foot clock',
    body: 'Instant torque off the line has forced traditional V8 builders to rethink their tire pressures and launch control RPM.',
  },
  {
    title: 'Correct tire pressure worth up to 0.4 seconds on the quarter mile',
    body: 'Track veterans remind rookies that street tires, semi-slicks, and full drag slicks each have their own ideal bar window.',
  },
  {
    title: 'DIY differential welding booms in Sopenkorpi garages',
    body: 'More budget racers are opting for welded Kemppiliima diffs to get both rear tires hooking on a shoestring budget.',
  },
];

const RANDOM_LOCAL_NEWS_EN: MotorsportNewsItem[] = [
  {
    title: 'Record number of welding sparks reported in Sopenkorpi industrial zone',
    body: 'The local power company wondered about Friday night’s electricity spike until it turned out almost every garage was welding exhausts for the weekend races.',
  },
  {
    title: 'Record boaters and coffee sales at Asikkala Canal',
    body: 'The Vääksy canal café sold over 1,400 cinnamon buns and hundreds of liters of filter coffee over the sunny weekend.',
  },
  {
    title: 'Lahti Harbor evening car meet draws 300 classic rides',
    body: 'From pristine 1960s American muscle to gleaming Japanese coupes, enthusiasts packed the Vesijärvi waterfront until sunset.',
  },
  {
    title: 'Möysän PREsso meat pies voted best roadside fuel in Päijät-Häme',
    body: 'Truckers and drag racers alike agreed: nothing beats a hot meat pie with two sausages and mustard before a long drive north.',
  },
];

const NAPPISPALSTA_COMPLAINTS_EN: NappisEntry[] = [
  {
    text: 'Why did the weather forecast promise sunshine and now three drops of rain fell?! Do I have to carry an umbrella everywhere?!',
    author: 'Weather Prophet, Ahtiala',
  },
  {
    text: 'Who leaves shopping carts in the middle of a parking spot?! Is it really that hard to push it 15 meters back to the rack?!',
    author: 'Friend of Order',
  },
  {
    text: 'The mail didn’t arrive until 2:10 PM today! Back in my day the paper dropped through the slot before sunrise!',
    author: 'Early Bird, 81',
  },
  {
    text: 'Heard a deafening roar from Vesivehmaa again on Saturday! My coffee cup rattled on the kitchen table two kilometers away!',
    author: 'Peace & Quiet Seeker, Asikkala',
  },
  {
    text: 'Someone drove by in a tuned diesel and my whole clothesline of white sheets turned grey! Pay for my detergent!',
    author: 'Laundry Owner, Möysä',
  },
  {
    text: 'Why do young people bolt rear wings so huge onto their cars you could serve Sunday dinner on them?! My Dala ran fine without wings!',
    author: 'Anti-Aerodynamics',
  },
  {
    text: 'Those modern electric cars are dangerous, sneaking up silently behind you! At least put a playing card in the spokes!',
    author: 'Startled Pedestrian',
  },
  {
    text: 'Angle grinder noise from Sopenkorpi garages at 9:05 PM! I have to wake up at 5 AM for bingo!',
    author: 'Ruined Sleep Schedule',
  },
];

const CLASSIFIED_ADS_EN = [
  'FOR SALE: Old tubular exhaust header from the back of a barn, no idea what it fits. Pick up in Hollola!',
  'WANTED: Intact 5-speed gearbox for a RWD Tojota. Cash payment at Möysän PREsso.',
  'TRADE: Two sets of used summer tires for a good meat pie and a cup of coffee.',
  'SERVICES: Detail Putka — paint jobs, vinyl wraps, window tints, and custom rims all in one day!',
  'WANTED: Fast courier driver for the Highway E75 northern route. Check the Möysän PREsso noticeboard.',
  'FOR SALE: Homemade boost gauge, always reads at least 1.5 bar. Price 15 €.',
  'WANTED: All lost 10 mm sockets in the Päijät-Häme area. Paying top euro!',
  'FOR SALE: Used drag slicks, tread left for “at least one more launch”. No refunds!',
];

export function getDailyNewspaper(
  day: number,
  weather: WeatherType,
  playerName: string,
  divisionName: string,
  options?: {
    hasStreetRaceTonight?: boolean;
    nextEventTitle?: string;
    nextEventDesc?: string;
    nextEventDaysUntil?: number;
    playerCars?: OwnedCar[];
    playerNickname?: string;
    leaderboardOptIn?: boolean;
    lang?: 'fi' | 'en';
  }
): DailyNewspaper {
  const isEn = options?.lang === 'en';
  const storyFi = NEWSPAPER_STORIES[(day - 1) % NEWSPAPER_STORIES.length];
  const storyEn = NEWSPAPER_STORIES_EN[(day - 1) % NEWSPAPER_STORIES_EN.length];
  const ad = isEn
    ? CLASSIFIED_ADS_EN[(day - 1) % CLASSIFIED_ADS_EN.length]
    : CLASSIFIED_ADS[(day - 1) % CLASSIFIED_ADS.length];
  const weatherInfo = WEATHER_DATA[weather];
  const rumor = isEn
    ? GRILLIKAHVILA_GOSSIP_EN[(day * 3) % GRILLIKAHVILA_GOSSIP_EN.length]
    : GRILLIKAHVILA_GOSSIP[(day * 3) % GRILLIKAHVILA_GOSSIP.length];

  // Live Leaderboard News injected into Päijät-Hämeen Sanomat (PUBLIC NICKNAME ONLY — NEVER real playerName!)
  const publicNick = options?.playerNickname?.trim() || (isEn ? 'Mystery Driver' : 'Anonyymi Kuski');
  const lbOpts = {
    sharedEntries: [],
    playerCars: options?.playerCars ?? [],
    playerNickname: publicNick,
    playerAvatar: 'lippalakki_takapiiska' as const,
    playerAvatarBg: '#1e293b',
    leaderboardOptIn: Boolean(options?.leaderboardOptIn && options?.playerNickname?.trim()),
  };
  const topEt = buildLeaderboardTop10('quarter_mile', lbOpts)[0];
  const topSpeed = buildLeaderboardTop10('top_speed', lbOpts)[0];
  const topWins = buildLeaderboardTop10('most_wins', lbOpts)[0];

  const lbStories: MotorsportNewsItem[] = [];
  if (topEt && topEt.bestEt !== null) {
    lbStories.push(
      isEn
        ? {
            title: `LEADERBOARD #1: ${topEt.driverNickname} clocks ${topEt.bestEt.toFixed(3)} s on the 402 m strip!`,
            body: `The Vesivehmaa timing booth is still buzzing! ${topEt.driverNickname} holds the fastest quarter mile in Päijät-Häme with a ${topEt.carName} (${topEt.bestEt.toFixed(3)} s). Rivals are already turning up the boost at Kujala.`,
          }
        : {
            title: `LEADERBOARD #1: ${topEt.driverNickname} tykitti ${topEt.bestEt.toFixed(3)} s varttimaililla!`,
            body: `Vesivehmaan ajanottokoppi savuaa vieläkin! ${topEt.driverNickname} pitää hallussaan Päijät-Hämeen kovinta 402 metrin kärkiaikaa autollaan ${topEt.carName} (${topEt.bestEt.toFixed(3)} s). Haastajat kuulemma ruuvaavat jo ahtoja lisää Kujalassa.`,
          }
    );
  }
  if (topSpeed) {
    lbStories.push(
      isEn
        ? {
            title: `E75 SPEED RECORD: ${topSpeed.driverNickname} hits ${Math.round(topSpeed.topSpeedKmh)} km/h!`,
            body: `Speed displays on Highway E75 nearly maxed out when ${topSpeed.driverNickname} blasted past in a ${topSpeed.carName} at ${Math.round(topSpeed.topSpeedKmh)} km/h.`,
          }
        : {
            title: `E75 TUTKAENNÄTYS: ${topSpeed.driverNickname} kellotti ${Math.round(topSpeed.topSpeedKmh)} km/h!`,
            body: `Nelostien nopeusnäyttötaulu meni jumiin kun ${topSpeed.driverNickname} pyyhkäisi ohi autolla ${topSpeed.carName} hurjaa ${Math.round(topSpeed.topSpeedKmh)} km/h vauhtia. Huippunopeuslistan ykköspaikka on kovassa kurssissa!`,
          }
    );
  }
  if (topWins) {
    lbStories.push(
      isEn
        ? {
            title: `WIN LEADER: ${topWins.driverNickname} dominates with ${topWins.wins} victories!`,
            body: `From Vesivehmaa to Kukonkoivu, ${topWins.driverNickname} (${topWins.carName}) leads the shared Leaderboard with ${topWins.wins} drag race wins. Local bettors refuse to bet against them anymore.`,
          }
        : {
            title: `VOITTOTILASTON KUNINGAS: ${topWins.driverNickname} jo ${topWins.wins} voittoa!`,
            body: `${topWins.driverNickname} ja ${topWins.carName} dominoivat Päijät-Hämeen voittotilastoa uskomattomalla ${topWins.wins} voiton putkella. Möysän PREsson kahvipöydissä ei enää uskalleta lyödä vetoa vastaan.`,
          }
    );
  }

  const lbHeadlineItem = lbStories.length > 0 ? lbStories[day % lbStories.length] : null;

  // Pick 2 distinct motorsport racing news items for the day (1st is live Leaderboard news!)
  const mPool = isEn ? MOTORSPORT_NEWS_EN : MOTORSPORT_NEWS;
  const m1 = lbHeadlineItem ?? mPool[(day * 2) % mPool.length];
  const m2 = mPool[(day * 2 + 1) % mPool.length];

  // Pick 2 distinct random local news items for the day
  const nPool = isEn ? RANDOM_LOCAL_NEWS_EN : RANDOM_LOCAL_NEWS;
  const n1 = nPool[(day * 2) % nPool.length];
  const n2 = nPool[(day * 2 + 1) % nPool.length];

  // Pick 4 distinct Näppispalsta complaints for the day
  const cPool = isEn ? NAPPISPALSTA_COMPLAINTS_EN : NAPPISPALSTA_COMPLAINTS;
  const nappisEntries: NappisEntry[] = [
    cPool[(day * 3) % cPool.length],
    cPool[(day * 3 + 1) % cPool.length],
    cPool[(day * 3 + 2) % cPool.length],
    cPool[(day * 3 + 3) % cPool.length],
  ];

  const daysUntil = options?.nextEventDaysUntil ?? 0;
  const eventTiming = isEn
    ? daysUntil === 0
      ? 'TODAY!'
      : daysUntil === 1
        ? 'Tomorrow'
        : `In ${daysUntil} days`
    : daysUntil === 0
      ? 'TÄNÄÄN!'
      : daysUntil === 1
        ? 'Huomenna'
        : `${daysUntil} päivän päästä`;

  const weatherLabelEn: Record<string, string> = {
    sunny_dry: 'Sunnari & Warm — Dry high-grip asphalt',
    sunny: 'Sunnari & Warm — Dry high-grip asphalt',
    cool_evening: 'Cool Evening — Dense air (+3% power), cooler tarmac',
    windy_damp: 'Windy & Damp — Slippery surface, reduced traction',
    heatwave: 'Summer Heatwave — Sticky hot tarmac, higher engine heat',
  };

  return {
    dateLabel: isEn ? `Day ${day} • Päijät-Häme` : `Päivä ${day} • Päijät-Häme`,
    edition: isEn
      ? `No. ${100 + day} • Free copy for Diner guests`
      : `N:o ${100 + day} • Irtonumero ilmainen kahvilan asiakkaille`,
    mainHeadline: isEn ? storyEn.headline : storyFi.headline,
    mainLead: isEn ? storyEn.lead : storyFi.lead,
    mainBody: isEn ? storyEn.body : storyFi.body,
    photoUrl: storyFi.photoUrl,
    photoCaption: storyFi.photoCaption,
    streetRaceAlert: options?.hasStreetRaceTonight
      ? isEn
        ? '⚡ BREAKING NEWS: Illegal street races rumored in downtown Lahti tonight! All cars and power classes allowed.'
        : '⚡ PIKAUUTINEN: Keskustassa huhutaan tänä yönä laittomista katukisoista! Kaikki autot ja teholuokat sallittu.'
      : null,
    localEventTitle: isEn
      ? `Upcoming Local Event (${eventTiming})`
      : options?.nextEventTitle
        ? `${options.nextEventTitle} (${eventTiming})`
        : 'Lahden seudun harrastekokoontuminen',
    localEventText: isEn
      ? 'Check the Summer Calendar for upcoming discounts, car meets, and special race days around Lahti.'
      : (options?.nextEventDesc ??
        'Paikalliset autoharrastajat kokoontuvat iltaisin Vesijärven satamaan ja Möysän PREssolle.'),
    motorsportNews: [m1, m2],
    randomNews: [n1, n2],
    nappisEntries,
    trafficNote: isEn
      ? `Highway E75 Forecast (${weatherInfo.tempC} °C): ${weatherLabelEn[weather]}`
      : `Sää Nelostiellä: ${weatherInfo.label} (${weatherInfo.tempC} °C). ${weatherInfo.shortDesc}`,
    pitRumor: isEn
      ? `Pit lane buzz (${divisionName}): ${playerName} has been spotted wrenching around Lahti — ${rumor.text}`
      : `Varikkopoiminta (${divisionName}): ${playerName} on nähty ahkerasti Lahden alueella — ${rumor.text}`,
    classifiedAd: ad,
  };
}
