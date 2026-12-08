import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { LocationId } from '../types';

const LOCATION_META: Record<
  LocationId,
  {
    titleFi: string;
    titleEn: string;
    descFi: string;
    descEn: string;
  }
> = {
  map: {
    titleFi: 'VARTTIMAILI – Kiihdytysajopeli | Ilmainen Drag Racing -selainpeli (402 m)',
    titleEn: 'VARTTIMAILI – Quarter Mile Drag Racing | Free Car Tuning Browser Game (402 m)',
    descFi:
      'Pelaa VARTTIMAILI-kiihdytysajopeliä ilmaiseksi selaimessa! Osta ja viritä yli 270 autoa, testaa dynossa, kilpaile 402 m varttimaililla Vesivehmaalla ja Kukonkoivun 32 kuskin drag racing -turnauksessa.',
    descEn:
      'Play VARTTIMAILI quarter mile (402 m) drag racing free in your browser! Buy and tune 270+ cars, run the dyno, compete in 5 drag racing divisions, and enter 32-driver knockout brackets.',
  },
  vesivehmaa: {
    titleFi: 'Vesivehmaan lentokenttä (402 m) – VARTTIMAILI Kiihdytysajopeli',
    titleEn: 'Vesivehmaa Airfield (1/4 Mile Strip) – VARTTIMAILI Drag Racing',
    descFi:
      'Aja 402 metrin kiihdytyskilpailuja Vesivehmaan lentokentällä! Burnout-lämmitys, joulukuusen lähtövalot, 5 divisioonaa, testivedot ja aikakortit (Time Slip).',
    descEn:
      'Race the 402 m (1/4 mile) drag strip at Vesivehmaa Airfield! Heat your slicks in the burnout box, cut a clean light on the Christmas tree, and climb 5 divisions.',
  },
  kukonkoivu: {
    titleFi: 'Kukonkoivun 32 kuskin drag racing -turnaus – VARTTIMAILI',
    titleEn: 'Kukonkoivu 32-Driver Drag Racing Bracket – VARTTIMAILI',
    descFi:
      'Kukonkoivun 32 kuljettajan pudotusturnaukset Hollolassa! Voita 8 erikoissarjaa ja lunasta salaiset keräilyautot talliisi.',
    descEn:
      'Compete in 32-driver knockout drag racing brackets at Kukonkoivu! Win 8 specialty series to unlock rare collector prize cars.',
  },
  sopenkorpi: {
    titleFi: 'Oma Talli & Dynopenkki – VARTTIMAILI Kiihdytysajopeli',
    titleEn: 'My Garage & Dyno Tuning Bench – VARTTIMAILI Drag Racing',
    descFi:
      'Viritä autoja, säädä ahtopaineet, vaihdevälitykset ja rengaspaineet sekä testaa tehot dynopenkissä Sopenkorven tallissa.',
    descEn:
      'Tune boost pressure, gear ratios, tire pressures, install performance parts, and dyno-test your builds in your garage.',
  },
  kujala: {
    titleFi: 'Kujala Tuning Shop & Koneistamo – VARTTIMAILI Kiihdytysajopeli',
    titleEn: 'Kujala Tuning Shop & Machine Shop – VARTTIMAILI Drag Racing',
    descFi:
      'Osta turbot, mekaaniset ahtimet, ilokaasu (NOS), moottoriswapit, drag-sliksit ja tarkkuuskoneistukset Kujala Tuning Shopista.',
    descEn:
      'Upgrade your ride with turbos, superchargers, nitrous (NOS), engine swaps, drag slicks, and precision machining at Kujala Tuning Shop.',
  },
  laune: {
    titleFi: 'Launeen Autokauppa – VARTTIMAILI Kiihdytysajopeli',
    titleEn: 'Laune Car Dealership – VARTTIMAILI Drag Racing',
    descFi:
      'Uudet ja lähes uudet katuautot, sporttifarmarit, sähköautot (EV) ja premium-mallit Launeen Autokaupasta.',
    descEn:
      'Browse new and nearly-new street cars, EVs, and premium drag racing platforms at Laune Car Dealership.',
  },
  mukkula: {
    titleFi: 'Mukkulan Jobbari – Klassikot & projektiautot | VARTTIMAILI',
    titleEn: 'Mukkula Used Cars – Classics & Project Builds | VARTTIMAILI',
    descFi:
      'Osta käytettyjä 1950–2000-luvun klassikoita, takavetopommeja ja edullisia projektiautoja Mukkulan Jobbarilta.',
    descEn:
      'Hunt for budget 1950s–2000s classics, RWD sleepers, and used project cars at Mukkula Used Cars.',
  },
  ahtiala: {
    titleFi: 'Ahtiala High-End & Racing – Superautot & Top Fuel | VARTTIMAILI',
    titleEn: 'Ahtiala High-End & Racing – Supercars & Top Fuel | VARTTIMAILI',
    descFi:
      'Superautot, hyperautot, tehtaan Racing-mallit sekä Pro Mod- ja Top Fuel -dragsterit Ahtialan erikoisliikkeestä.',
    descEn:
      'Acquire supercars, hypercars, factory racing editions, Pro Mod, and Top Fuel dragsters at Ahtiala High-End & Racing.',
  },
  detailputka: {
    titleFi: 'Detail Putka – Maalaamo, vanteet & teippaukset | VARTTIMAILI',
    titleEn: 'Detail Putka – Paint Shop, Custom Wheels & Wraps | VARTTIMAILI',
    descFi:
      'Maalaa autosi HSL-värisekoittimella, asenna kisaraidat, liekit, hiilikuitupelti, custom-vanteet ja ajovalot Detail Putkassa.',
    descEn:
      'Customize your drag car with custom HSL paint, racing stripes, flames, carbon hoods, custom wheels, window tints, and headlights.',
  },
  e75: {
    titleFi: 'Nelostie E75 – Huippunopeustesti & Kuriirikeikat | VARTTIMAILI',
    titleEn: 'Highway E75 – Top Speed Run & Courier Jobs | VARTTIMAILI',
    descFi:
      'Testaa autosi huippunopeus Nelostiellä (E75) pohjoiseen tai etelään ja aja rahakkaita kuriirikeikkoja!',
    descEn:
      'Test your car’s top speed on Highway E75 and complete high-paying courier runs across Finland.',
  },
  grillikahvila: {
    titleFi: 'Nelostien Grillikahvila – Päijät-Hämeen Sanomat & Pelikoneet | VARTTIMAILI',
    titleEn: 'Highway E75 Diner – Newspaper, Coffee & Arcade | VARTTIMAILI',
    descFi:
      'Pysähdy Nelostien Grillikahvilaan: lue Päijät-Hämeen Sanomat, juo kahvia ja pelaa Ruplapotti- sekä SokeriPokeri-pelikoneita.',
    descEn:
      'Stop by the Highway E75 Diner for coffee, meat pies, local drag racing news, and classic slot & video poker machines.',
  },
  moysa: {
    titleFi: 'Möysän PREsso – Polttoaineet, E85, Nitrometaani & NOS | VARTTIMAILI',
    titleEn: 'Möysän PREsso – Race Fuel, E85, Nitromethane & NOS | VARTTIMAILI',
    descFi:
      'Tankkaa 98E5, E85, Diesel tai Nitrometaani, lataa sähköauto, täytä NOS-pullo ja tee sponsorisopimukset Möysän PREssolla.',
    descEn:
      'Fill up with 98E5, E85, Diesel, or Nitromethane, fast-charge EVs, refill NOS bottles, and sign race sponsors at Möysän PREsso.',
  },
  kilpiainen: {
    titleFi: 'Kilpiäisten terassi – Sauna, Grilli & Kaverihaasteet | VARTTIMAILI',
    titleEn: 'Kilpiäinen Terrace – Sauna, Grill & Street Challenges | VARTTIMAILI',
    descFi:
      'Palauta Kuskin Fokus saunassa ja grillillä sekä nappaa kovia rahapanoshaasteita Kilpiäisten terassilla.',
    descEn:
      'Recharge Driver Focus in the sauna, grill with friends, and pick up high-stakes street racing side bets.',
  },
  liipola: {
    titleFi: 'Kämppä – Liipola | Kalenteri, Pokaalit & Saavutukset | VARTTIMAILI',
    titleEn: 'Home – Liipola | Calendar, Trophies & Achievements | VARTTIMAILI',
    descFi:
      'Tarkista seinäkalenteri, BTi-autolehdet, pokaalikaappi, 52 saavutusta ja New Game+ Prestige Liipolan kämpillä.',
    descEn:
      'Check your wall calendar, BTi magazines, trophy cabinet, 52 achievements, and New Game+ Prestige at home in Liipola.',
  },
  netti: {
    titleFi: 'LAHTI-NET Selain – Käytetyt autot & Ulkomaan viritysosat | VARTTIMAILI',
    titleEn: 'LAHTI-NET Browser – Used Cars & Import Tuning Parts | VARTTIMAILI',
    descFi:
      'Selaa verkkoauto.autoa, Naamakirja-kirppistä, roti.toria sekä JDM-Parts.jp, PeakDragUSA ja AutobahnTuning.de -verkkokauppoja.',
    descEn:
      'Browse online used car listings, local parts marketplaces, and overseas tuning stores (JDM-Parts.jp, PeakDragUSA, AutobahnTuning.de).',
  },
};

function upsertMeta(selector: string, attrName: 'name' | 'property', attrVal: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SeoManager() {
  const language = useGameStore((s) => s.language);
  const setLanguage = useGameStore((s) => s.setLanguage);
  const currentLocation = useGameStore((s) => s.currentLocation);
  const titleScreenVisible = useGameStore((s) => s.titleScreenVisible);
  const hasCreatedCharacter = useGameStore((s) => s.hasCreatedCharacter);

  // Respect ?lang=en or ?lang=fi query parameter on initial load for search engine crawlers & shared links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    if (qLang === 'en' || qLang === 'fi') {
      if (useGameStore.getState().language !== qLang) {
        setLanguage(qLang);
      }
    }
  }, [setLanguage]);

  // Dynamically sync <html lang>, <title>, meta description, OG/Twitter tags, and canonical/hreflang URLs
  useEffect(() => {
    const isEn = language === 'en';
    const isSplash = titleScreenVisible && !hasCreatedCharacter;
    const metaKey: LocationId = isSplash ? 'map' : currentLocation;
    const meta = LOCATION_META[metaKey] ?? LOCATION_META.map;
    const title = isEn ? meta.titleEn : meta.titleFi;
    const desc = isEn ? meta.descEn : meta.descFi;

    document.documentElement.lang = isEn ? 'en' : 'fi';
    document.title = title;

    const origin = window.location.origin;
    const canonicalUrl = isEn ? `${origin}/?lang=en` : `${origin}/`;
    const ogImageUrl = `${origin}/scenes/vesivehmaa.jpg`;

    upsertMeta('meta[name="description"]', 'name', 'description', desc);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', isEn ? 'en_US' : 'fi_FI');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);

    upsertLink('canonical', canonicalUrl);
    upsertLink('alternate', `${origin}/?lang=fi`, 'fi');
    upsertLink('alternate', `${origin}/?lang=en`, 'en');
    upsertLink('alternate', `${origin}/`, 'x-default');
  }, [language, currentLocation, titleScreenVisible, hasCreatedCharacter]);

  return null;
}
