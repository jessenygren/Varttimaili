import { GarageTierDef, SponsorContract, WeatherInfo, WeatherType } from '../types';

export const GARAGE_TIERS: GarageTierDef[] = [
  {
    id: 'sopenkorpi',
    name: 'Oma Talli — Sopenkorpi',
    area: 'Sopenkorpi, Lahti',
    capacity: 2,
    price: 0,
    description: 'Pieni, lämmin aloitustalli Sopenkorven teollisuusalueella. Mahtuu 2 autoa.',
  },
  {
    id: 'saksala',
    name: 'Saksalan Paja',
    area: 'Saksala, Lahti',
    capacity: 4,
    price: 8500,
    description: 'Tilava kahden nosturin autotalli Saksalassa! Tilaa 4 autolle ja varaosahyllyille.',
  },
  {
    id: 'salpakangas',
    name: 'Salpakankaan Halli',
    area: 'Salpakangas, Hollola',
    capacity: 8,
    price: 26000,
    description: 'Iso teollisuushalli Salpakankaalla. Oma dynonurkkaus ja paikat 8 autolle!',
  },
  {
    id: 'jokimaa',
    name: 'Jokimaan Motorsport-keskus',
    area: 'Jokimaa, Lahti',
    capacity: 12,
    price: 65000,
    description: 'Päijät-Hämeen komein kiihdytystalli Jokimaalla! 12 autopaikkaa tosi-harrastajalle.',
  },
];

export function getGarageTier(id: string): GarageTierDef {
  return GARAGE_TIERS.find((g) => g.id === id) ?? GARAGE_TIERS[0];
}

export const WEATHER_DATA: Record<WeatherType, WeatherInfo> = {
  sunny: {
    type: 'sunny',
    label: 'Aurinkoinen (Kuiva)',
    shortDesc: 'Lämmin, kuiva asfaltti ja ihanteellinen pito slikseille.',
    tempC: 23,
    moisture: 'dry',
    gripMultiplier: 1.04,
    powerMultiplier: 1.0,
    burnoutNeededBonus: 0,
  },
  cool_evening: {
    type: 'cool_evening',
    label: 'Viileä / Kostea',
    shortDesc: 'Tiheä ilma (+3 % tehoa), mutta viileä ja nihkeä asfaltti vaatii tarkan lämmityksen.',
    tempC: 11,
    moisture: 'damp',
    gripMultiplier: 0.94,
    powerMultiplier: 1.03,
    burnoutNeededBonus: 0.16,
  },
  windy_damp: {
    type: 'windy_damp',
    label: 'Sateinen / Märkä',
    shortDesc: 'Märkä asfaltti rankaisee raskaasti sliksejä — katurenkaat pitävät nyt parhaiten!',
    tempC: 13,
    moisture: 'wet',
    gripMultiplier: 0.82,
    powerMultiplier: 0.99,
    burnoutNeededBonus: 0.1,
  },
};

export function rollWeather(): WeatherType {
  const r = Math.random();
  if (r < 0.45) return 'sunny';
  if (r < 0.80) return 'cool_evening';
  return 'windy_damp';
}

export const SPONSORS: SponsorContract[] = [
  {
    id: 'penas_romu',
    name: 'Nippuside & Jesari Oy',
    tagline: '"Jos se ei pysy kiinni nippusiteellä, et käyttänyt tarpeeksi nippusiteitä."',
    minDivisionIndex: 0,
    raceStipend: 70,
    winBonus: 90,
    durationRaces: 6,
    accentColor: '#f59e0b',
  },
  {
    id: 'lahden_konepaja',
    name: 'Kansipahvi-Klinikka Ky',
    tagline: '"Valkoinen savu putkesta tarkoittaa vain, että uusi tiiviste on tilauksessa."',
    minDivisionIndex: 0,
    raceStipend: 110,
    winBonus: 150,
    durationRaces: 6,
    accentColor: '#38bdf8',
  },
  {
    id: 'liipola_kebu_turbo',
    name: 'Liipolan Kebu & Turbo',
    tagline: '"Rullakebab tuplavalkosipulilla ja 1.8 barin ahdoilla — polttaa molemmista päistä!"',
    minDivisionIndex: 1,
    raceStipend: 260,
    winBonus: 380,
    durationRaces: 7,
    accentColor: '#ec4899',
  },
  {
    id: 'salpausselan_renkaat',
    name: 'Rälläkkä & Jousisaha Motorsport',
    tagline: '"Miksi ostaa kallis alustasarja, kun jousista voi leikata kaksi kierrosta?"',
    minDivisionIndex: 1,
    raceStipend: 320,
    winBonus: 460,
    durationRaces: 8,
    accentColor: '#10b981',
  },
  {
    id: 'moysan_grilli_motorsport',
    name: 'Karvanoppa & Hajukuusi Racing',
    tagline: '"Yksi vaniljakuusi tuo +5 hv, kymmenen kuusta peittää palaneen kytkimen hajun."',
    minDivisionIndex: 2,
    raceStipend: 850,
    winBonus: 1200,
    durationRaces: 8,
    accentColor: '#f97316',
  },
  {
    id: 'nordic_nitro',
    name: 'Katsastusmiehen Painajainen Oy',
    tagline: '"Ei mennyt läpi päästöistä, äänistä eikä jarruista — mutta suoralla kulkee!"',
    minDivisionIndex: 3,
    raceStipend: 2400,
    winBonus: 3600,
    durationRaces: 8,
    accentColor: '#a855f7',
  },
  {
    id: 'paijat_power',
    name: 'Kymppimilli Hukassa Engineering',
    tagline: '"Etsimme kadonnutta 10 mm hylsyä vuodesta 1998. Pro Mod -luokan ylpeä tukija."',
    minDivisionIndex: 4,
    raceStipend: 6000,
    winBonus: 9000,
    durationRaces: 8,
    accentColor: '#ef4444',
  },
  {
    id: 'kiertorata_corp',
    name: 'Öljypohja Kiertoradalla Corp.',
    tagline: '"Kun mäntä näkee ensimmäisen kerran päivänvalon, tiedät että ahdot oli kohdillaan."',
    minDivisionIndex: 5,
    raceStipend: 12000,
    winBonus: 18000,
    durationRaces: 8,
    accentColor: '#eab308',
  },
];

export const KILPIAINEN_RUMORS: string[] = [
  'Pena kertoi grillillä, että Kujalan koneistamon lohkon poraus ja takomännät kestävät yli 1.8 barin ahdot ilman konerikkoa.',
  'Sopenkorven pojat huomasivat, että lyhyempi perävälitys (isompi luku) parantaa 60-jalkaisen aikaa, mutta huippunopeus voi loppua kesken 402 metrillä!',
  'Viileinä iltoina Vesivehmaalla ilma on tiheää ja turbokoneet heräävät paremmin — muista silti lämmittää renkaat kuminpoltolla.',
  'Möysän PREsson E85-kisabensa tuo paitsi lisätehoa, myös suojaa konetta nakutukselta kovilla ahdoilla.',
  'Joku oli kuullut Launeen parkkiksella, että 4-tuuman suoraputki ei pelkästään pauku komeasti, vaan tuo isoilla koneilla reilusti ylätehoa.',
  'Muista laskea rengaspaineita tallin säädöistä (esim. 16–20 PSI) kun ajat slikseillä — lähtöpito paranee heti!',
  'Jos vaihdelaatikon kunto laskee alle 35 %, älä vedä täysillä ahdoilla tai rattaat lentävät kiitotielle.',
  'Saunominen Kilpiäisissä ennen kisaa rauhoittaa hermot ja helpottaa täydellisen vaihtokohdan ajoitusta.',
  'Varaslähtö (punainen valo) hylkää vedon heti. Odota kolmannen keltaisen jälkeen vihreää — tai ennakoi millisekunnit tarkasti!',
  'Top Fuel -dragsteri ei suostu edes täyteen vetoon ilman Nitrometaania Möysän PREssolta.',
];
