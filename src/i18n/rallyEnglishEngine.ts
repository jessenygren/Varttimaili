/**
 * Clean, exact-phrase & safe structured-pattern English localization engine.
 * NEVER does word-by-word substitution inside sentences — zero mixed-language gibberish!
 */

const EXACT_PHRASES: Record<string, string> = {
  // Brand & Top bar (VARTTIMAILI stays VARTTIMAILI!)
  'Takaisin kartalle': 'Back to Map',
  'Palaa Lahden kartalle': 'Back to Map',
  'Kartalle': 'To Map',
  'Kartta': 'Map',
  'Netti / Selain': 'Web Browser',
  'Netti': 'Browser',
  'Asetukset': 'Settings',
  'Ohjeet & Patch': 'Guide & Patch',
  'Peliohjeet': 'Game Guide',
  'Uusi ura': 'New Career',
  'Uusi ura!': 'New Career!',
  'Aloitetaanko uusi ura?': 'Start a new career?',
  'Kaikki autot, rahat, osat ja kausitilastot nollataan. Aloitat uudelleen 3 500 € budjetilla päivästä 1.':
    'All cars, cash, parts, and season stats will be reset. You will start over on Day 1 with 3,500 €.',
  'Peruuta': 'Cancel',
  'Sulje': 'Close',
  'Jatka': 'Continue',
  'Tallenna': 'Save',
  'Tallenna muutokset': 'Save changes',
  'Selvä — baanalle!': 'Got it — let’s race!',
  'Ei autoa': 'No car',
  'RIKKI!': 'BROKEN!',
  'RIKKI! Korjaa!': 'BROKEN! Repair!',
  'Nuku!': 'Sleep!',
  'Nuku aamuun': 'Sleep until morning',
  'Ajo-esto': 'DUI Ban',
  'Esto': 'Ban',
  'Avoin luokka': 'Open Class',
  '🏁 Avoin luokka': '🏁 Open Class',
  'Avoin': 'Open',
  'Avoin (ei rajaa)': 'Open (no limit)',
  'Avoin luokka →': 'Open class →',
  'Äänet pois': 'Audio off',
  'Äänet päällä': 'Audio on',
  'Mykistä äänet': 'Mute audio',
  'Poista mykistys': 'Unmute audio',
  'VIIM. PV!': 'LAST DAY!',

  // Time of day & Weather
  'Aamu': 'Morning',
  'Päivä': 'Day',
  'Ilta': 'Evening',
  'Yö': 'Night',
  'Aurinkoinen kesäpäivä': 'Sunny summer day',
  'Viileä ilta': 'Cool evening',
  'Tuulinen & kostea': 'Windy & damp',
  'Hellepäivä': 'Hot summer day',
  'Kuiva asfaltti': 'Dry asphalt',
  'Kostea asfaltti': 'Damp asphalt',
  'Märkä asfaltti': 'Wet asphalt',

  // Map Hub & Location Titles / Subtitles / Badges
  'Vesivehmaan lentokenttä': 'Vesivehmaa Airfield',
  'Kukonkoivu': 'Kukonkoivu',
  'Kukonkoivun suora (Hollola)': 'Kukonkoivu Straight (Hollola)',
  'Oma Talli — Sopenkorpi': 'My Garage — Sopenkorpi',
  'Saksalan Paja': 'Saksala Workshop',
  'Salpakankaan Halli': 'Salpakangas Hall',
  'Jokimaan Kisahalli': 'Jokimaa Race Hall',
  'Kujala Tuning Shop': 'Kujala Tuning Shop',
  'Kujala Tuning Shop & Koneistamo': 'Kujala Tuning Shop & Machine Shop',
  'Launeen Autokauppa': 'Laune Car Dealership',
  'Mukkulan Jobbari': 'Mukkula Used Cars',
  'Ahtiala High-End & Racing': 'Ahtiala High-End & Racing',
  'Ahtialan High-End & Racing': 'Ahtiala High-End & Racing',
  'Detail Putka': 'Detail Putka',
  'Möysän Esso': 'Möysän Esso',
  'Kilpiäisten terassi': 'Kilpiäinen Terrace',
  'Kämppä — Liipola': 'Home — Liipola',
  'Oma Kämppä — Liipola': 'Home — Liipola',
  'Grillikahvila': 'Roadside Diner',
  'Nelostien Grillikahvila': 'Highway E75 Diner',
  'Motari': 'Highway E75',
  'Maalaamo': 'Paint Shop',
  'Käytetyt': 'Used Cars',
  '32 Kuskin Haaste': '32-Driver Challenge',
  'Viritysosat, tarkkuuskoneistukset ja korjaamo — Kujala, Lahti':
    'Performance parts, precision machining & repairs — Kujala, Lahti',
  'Käytettyjä autoja suoraan pihalta — projektit, klassikot ja edulliset aihiot!':
    'Used cars straight from the lot — projects, classics, and budget builds!',
  'Uudet ja melko uudet (2018–2024) perusautot, sähköautot ja merkkien Premium-mallit.':
    'New and nearly new (2018–2024) daily drivers, EVs, and premium models.',
  'Superautot, hyperautot, tehtaan Racing-versiot sekä kilpa-dragsterit!':
    'Supercars, hypercars, factory racing editions, and full dragsters!',
  '402 metrin kiihdytysrata, kauden sarjakisat, sivuvedot ja vapaat testivedot.':
    '402-meter drag strip, season championship races, side bets, and free test runs.',
  '32 kuljettajan pudotusturnaukset teollisuusalueella — ei yleisöä, pelkkää ajamista!':
    '32-driver knockout brackets in the industrial zone — no spectators, pure racing!',
  'Tankkaus, kahvi, lihapiirakka, työvuorot ja kuriirikeikat Nelostielle.':
    'Fuel, coffee, meat pies, work shifts, and courier runs up Highway E75.',
  'Lomaile, sauno, grillaa ja kerää Kuskin Fokusta kisoihin.':
    'Relax, hit the sauna, grill food, and recharge Driver Focus for races.',
  'Lepo, BTi-lehtihylly, saavutukset, pokaalikaappi ja New Game+ Prestige.':
    'Rest, BTi magazine shelf, achievements, trophy cabinet, and New Game+ Prestige.',
  'Maalaus, teippaukset, vanteet, ikkunatummennukset ja ajovalot.':
    'Paint jobs, vinyl wraps, custom rims, window tints, and headlights.',
  'E75 Pohjoinen • Pysähdyspaikka — Lämmin sisätila, kahvia, lihapiirakkaa, Ruplapotti & SokeriPokeri':
    'E75 North • Roadside Stop — Warm café, coffee, meat pies, Ruplapotti & SokeriPokeri',

  // Garage Tabs & UI
  'Autot & Huolto': 'Cars & Service',
  'Tiedot & Kunto': 'Specs & Condition',
  'Viritys & Osat': 'Tuning & Parts',
  'Viritys': 'Tuning',
  'Säädöt': 'Setup',
  'Dyno-penkki': 'Dyno Bench',
  'Isompi talli': 'Bigger Garage',
  'Pilvitallennus & Avain': 'Cloud Save & Key',
  'Talli täynnä! Osta isompi →': 'Garage full! Buy bigger →',
  'Oma autokokoelma': 'Car Collection',
  'Aktiivinen auto': 'Active Car',
  'Valitse ajoon': 'Select Car',
  'Myy auto': 'Sell Car',
  'Autokortti': 'Car Card',
  'Auton kunto & huolto': 'Car Condition & Maintenance',
  'Moottori': 'Engine',
  'Vaihdelaatikko': 'Gearbox',
  'Renkaat': 'Tires',
  'Kori': 'Body',
  'Akku': 'Battery',
  'Invertteri': 'Inverter',
  'Sähkömoottori': 'Electric Motor',
  'Öljyt & nesteet': 'Oils & Fluids',
  'Vaihda öljyt': 'Change Oil',
  'Ennakoiva huolto': 'Preventive Service',
  'Työpöytä (Irralliset osat)': 'Workbench (Loose Parts)',
  'DIY-korjaus tallissa': 'DIY Repair in Garage',
  'Korjaa Kujalassa': 'Repair at Kujala',
  'Hitsaa Kemppiperä': 'Weld Kemppi Diff',
  'Kemppiperä hitsattu': 'Kemppi Diff Welded',
  'Asenna autoon': 'Install on Car',
  'Kiinni autossa': 'Installed',
  'Palauta vakioksi': 'Revert to Stock',
  'ASENNETTU': 'INSTALLED',
  'VAKIO': 'STOCK',
  'VARASTOSSA': 'IN STORAGE',
  'Osta osia Kujalasta →': 'Buy Parts at Kujala →',
  'Netti / Käytetyt →': 'Browser / Used →',
  'Ahtopaine (Boost)': 'Boost Pressure',
  'Perävälitys (Final Drive)': 'Final Drive Ratio',
  'Lähtökierrokset (Launch Control)': 'Launch Control RPM',
  'Rengaspaine (bar)': 'Tire Pressure (bar)',
  'Sähköteho (EV Power %)': 'Electric Power (EV %)',
  'Alennusvaihteen välitys': 'EV Reduction Ratio',
  'Vaihteiden yksilölliset välitykset': 'Individual Gear Ratios',
  '✓ Optimaalinen': '✓ Optimal',
  '⚠ Epäoptimaalinen': '⚠ Suboptimal',
  'Vapari (ei ahdinta)': 'Naturally aspirated',
  'Aja Dyno-veto': 'Run Dyno Pull',
  'Tehokäyrä & Vääntö': 'Power & Torque Curve',
  'Lahden Tallikiinteistöt — Kasvata autokokoelmaasi!':
    'Lahti Garage Real Estate — Expand your collection!',
  'Osta talli': 'Buy Garage',
  'Omistettu': 'Owned',
  'Käytössä': 'Active',

  // Kujala Shop & Dealerships
  'Viritysosat': 'Tuning Parts',
  'Moottorinvaihdot': 'Engine Swaps',
  'Koneistamo': 'Machine Shop',
  'Korjaamo': 'Repair Shop',
  'Osta varastoon': 'Buy to Storage',
  'Ei sovi': 'Incompatible',
  'Ei mahdu': 'Does not fit',
  'Asenna moottori!': 'Install Engine!',
  'Asennettu ✓': 'Installed ✓',
  'Asenna tallissa →': 'Install in Garage →',
  'MOOTTORINVAIHDOT (ENGINE SWAPS)': 'ENGINE SWAPS',
  'Kaikki': 'All',
  'Moottori & Ahdin': 'Engine & Boost',
  'Moottori / Ahdin': 'Engine / Boost',
  'Pakoputkisto': 'Exhaust',
  'Vaihdelaatikko & Kytkin': 'Gearbox & Clutch',
  'Perä & Tasauspyörästö (Diff)': 'Rear End & Diff',
  'Kevennys': 'Weight Reduction',
  'Kevennys & Kori': 'Weight & Body',
  'Ilokaasu (NOS)': 'Nitrous (NOS)',
  'Osta auto!': 'Buy Car!',
  'Talli täynnä': 'Garage Full',
  'Ei varaa': 'Insufficient Funds',
  'Edellinen': 'Previous',
  'Seuraava': 'Next',
  'Tyhjennä suodattimet': 'Reset Filters',
  'Kaikki maat': 'All Countries',
  'Kaikki vuosikymmenet': 'All Decades',
  'Kaikki moottorit': 'All Engines',
  'Kaikki vetotavat': 'All Drivetrains',
  'Halvin ensin': 'Price: Low to High',
  'Kallein ensin': 'Price: High to Low',
  'Eniten tehoa': 'Most Horsepower',
  'Vanhin ensin': 'Oldest First',
  'Uusin ensin': 'Newest First',
  'Teho': 'Power',
  'Vääntö': 'Torque',
  'Paino': 'Weight',
  'Pito': 'Grip',
  'Vaihteet': 'Gears',
  'Näyttävyys': 'Showiness',

  // Browser (NettiScreen)
  'LAHTI-NET // Etusivu': 'LAHTI-NET // Home',
  'VERKKOSELAIN & KAUPPAPAIKAT': 'WEB BROWSER & MARKETPLACES',
  'Valitse sivusto alta — osta käytettyjä autoja, metsästä halpoja osia tai tilaa harvinaisuuksia suoraan ulkomailta Suomeen.':
    'Choose a site below — buy used cars, hunt for cheap parts, or import rare vehicles and race parts from abroad.',
  'Kotimaan kauppapaikat (Lahti & Suomi)': 'Domestic Marketplaces (Finland)',
  'Ulkomaiset verkkokaupat & Tuontiautot': 'International Webshops & Imports',
  'Etusivu': 'Home',
  'Myy omat': 'Sell Yours',
  'Avaa sivusto →': 'Open Site →',
  'Siirry kauppaan →': 'Visit Store →',
  'Avaa tarjoukset →': 'View Deals →',
  'Yksityisten käytetyt autot, projektit ja edulliset löydöt ympäri Suomen.':
    'Private used cars, project builds, and budget finds across Finland.',
  'Lahden paikallinen autonosakirppis — käytetyt ahtimet, laatikot ja kumit.':
    'Local Lahti car parts marketplace — used turbos, gearboxes, and tires.',
  'Päijät-Hämeen rompetori — halpoja löytöjä ja välillä piilotettuja kisaosia!':
    'Local swap meet — cheap bargains and occasional hidden race parts!',
  'Laita omat autosi ja ylimääräiset viritysosat myyntiin parhaaseen hintaan.':
    'List your own cars and spare performance parts for sale.',
  'Harvinaiset japanilaiset tuontiautot (NISMO, 22B, Spirit R) & JDM-osat.':
    'Rare Japanese import cars (NISMO, 22B, Spirit R) & JDM tuning parts.',
  'Amerikkalaiset kiihdytysosat, drag-sliksit & keräilymuskelit suoraan Ohiosta.':
    'American drag racing parts, slicks & collector muscle shipped from Ohio.',
  'Saksalaiset kisavaihteistot, turbot & Euro-erikoismallit pikarahdilla.':
    'German racing gearboxes, turbos & rare European specials with express shipping.',
  'Epäilyttävän halvat kiinalaiset ”1000 hv” turbot ja osat — omalla vastuulla!':
    'Suspiciously cheap "1000 hp" turbos and parts — buy at your own risk!',
  'Naamakirja Kirppis': 'Naamakirja Marketplace',

  // Vesivehmaa, Kukonkoivu & Racing
  'Kausikisa': 'Season Race',
  'Testiveto': 'Test Run',
  'Sivuveto': 'Side Bet',
  'Varikkosäädöt': 'Pit Setup',
  'Haastajan autokortti': 'Rival Car Card',
  'Aloita kisa!': 'Start Race!',
  'Aja testiveto!': 'Run Test Pull!',
  'Aja karsinta / kierros!': 'Race Next Round!',
  'Kierros': 'Round',
  'Finaali': 'Final',
  'Välierä': 'Semifinal',
  'Puolivälierä': 'Quarterfinal',
  'LÄMMITÄ RENKAAT!': 'WARM UP TIRES!',
  'VALMISTAUDU!': 'GET READY!',
  'PAINA KAASUA!': 'FULL THROTTLE!',
  'VAIHDA!': 'SHIFT!',
  'TÄYDELLINEN VAIHTO!': 'PERFECT SHIFT!',
  'VARASLÄHTÖ!': 'FALSE START!',
  'VOITTO!': 'VICTORY!',
  'TAPPIO!': 'DEFEAT!',
  'KAASU': 'GAS',
  'VAIHDA +': 'SHIFT +',
  'VAIHDA -': 'SHIFT -',
  'OHITA BURNOUT': 'SKIP BURNOUT',
  'Keskeytä': 'Abort',
  'Aikakortti': 'Time Slip',
  'Reaktioaika': 'Reaction Time',
  'Loppunopeus': 'Trap Speed',
  'Huippunopeus': 'Top Speed',
  'Palkintoraha': 'Prize Money',
  'Pisteet': 'Points',
  'Sarjataulukko': 'Standings',

  // Modals & Help
  'TERVETULOA VARTTIMAILIIN!': 'WELCOME TO VARTTIMAILI!',
  'Varttimaili kiihdytysajopelin pikaopas': 'Quick Guide to Varttimaili Drag Racing',
  'Tavoite & Ajo': 'Goal & Driving',
  'Lokaatiot': 'Locations',
  'Kaupat & Netti': 'Shops & Web',
  'Kalenteri': 'Calendar',
  'SARJOJEN LUOKKARAJAT': 'DIVISION CLASS LIMITS',
  'KUSKIN FOKUS': 'DRIVER FOCUS',
  'Mitä pelissä pitää saavuttaa?': 'What is the goal of the game?',
  'Luo oma kuskisi': 'Create Your Driver',
  'Kuskin nimi': 'Driver Name',
  'Lempinimi': 'Nickname',
  'Ulkonäkö': 'Avatar',
  'Aloita ura!': 'Start Career!',
  'Muokkaa kuskia': 'Edit Driver',
  'Myöhemmin': 'Later',
  'Tutustu Kukonkoivuun →': 'Visit Kukonkoivu →',
  'UUSI RATA AVATTU: KUKONKOIVUN SUORA!': 'NEW TRACK UNLOCKED: KUKONKOIVU STRAIGHT!',

  // Möysän Esso
  'Tankkaus & Lataus': 'Fuel & Charging',
  'Tankkaa täyteen': 'Fill Tank',
  'Lataa akku täyteen': 'Charge Battery Full',
  'Päivävuoro': 'Day Shift',
  'Tuplavuoro': 'Double Shift',
  'Kuriirikeikat': 'Courier Jobs',
  'Kahvi & Lihapiirakka': 'Coffee & Meat Pie',
  'Ilokaasupullon täyttö (NOS)': 'Nitrous Bottle Refill (NOS)',
  'Täytä NOS-pullot': 'Refill NOS Bottles',
  'Ota vuoro': 'Work Shift',
  'Ota kuriirikeikka': 'Take Courier Job',
  'Työvuorot (Rahaa nopeasti)': 'Work Shifts (Quick Cash)',

  // Kilpiäisten terassi
  'Lämmitä sauna': 'Heat Up the Sauna',
  'Grillaa makkaraa': 'Grill Sausages',
  'Juo kylmä olut': 'Drink a Cold Beer',
  'Juo olut': 'Drink Beer',
  'Nuku seuraavaan aamuun': 'Sleep Until Morning',
  'Lepo & Rentoutuminen': 'Rest & Relaxation',
  'Sauna & Grilli': 'Sauna & Grill',
  'Terassi & Olut': 'Terrace & Beer',

  // Liipola Home
  'Nuku yö yli': 'Sleep Overnight',
  'Seinäkalenteri': 'Wall Calendar',
  'Avaa kesäkalenteri': 'Open Summer Calendar',
  'Pokaalikaappi': 'Trophy Cabinet',
  'Saavutukset & To-Do': 'Achievements & To-Do',
  'BTi-lehtihylly & Kalenteri': 'BTi Magazine Shelf & Calendar',
  'Lue BTi-lehti': 'Read BTi Magazine',
  'New Game+ Prestige': 'New Game+ Prestige',
  'Aloita New Game+ Prestige': 'Start New Game+ Prestige',

  // Detail Putka
  'Maalaus': 'Paint Shop',
  'Teippaukset': 'Vinyl Wraps',
  'Vanteet': 'Custom Wheels',
  'Ikkunatummennus': 'Window Tint',
  'Ajovalot': 'Headlights',
  'Maalaa auto': 'Paint Car',
  'Asenna teippaus': 'Apply Wrap',
  'Asenna vanteet': 'Fit Wheels',
  'Asenna tummennus': 'Apply Tint',
  'Asenna ajovalot': 'Install Headlights',
  'Ei teippausta (Poisto)': 'No Wrap (Remove)',
  'Kisaraidat': 'Racing Stripes',
  'Ralliraidat (Tri-Color)': 'Rally Stripes (Tri-Color)',
  'Kaksivärinen musta helma': 'Two-Tone Black Lower Body',
  'Kylkiliekit': 'Side Flames',
  'Hiilikuitukonepelti': 'Carbon Fiber Hood',
  'Vakiovanteet': 'Stock Wheels',
  'Peltivanteet / Retro': 'Steelies / Retro',
  '5-puolaiset Kevytmetallit': '5-Spoke Alloys',
  'Retro 3-puolaiset Turbiinit': 'Retro 3-Spoke Turbines',
  'Jenkki-Cragar + Valkotekstit': 'Cragar Chrome + White-Letter Tires',
  'Modernit Aero-vanteet': 'Modern Aero Wheels',
  'BBS Mesh / Hunajakenno': 'BBS Mesh / Honeycomb',
  'Klassiset Fuchs-vanteet': 'Classic Fuchs Wheels',
  'Hoosier Drag-sliksit': 'Hoosier Drag Slicks',

  // Vesivehmaa & Kukonkoivu
  'Kauden sarjakisat': 'Season Championship',
  'Vapaat testivedot': 'Free Test Runs',
  'Sivuvedot (Raha)': 'Side Bets (Cash)',
  'Laiton katukisa': 'Illegal Street Race',
  'Turnauskaavio (32 kuljettajaa)': 'Tournament Bracket (32 Drivers)',
  'Valitse turnaussarja': 'Select Tournament Series',
  'Palkintoauto': 'Prize Car',
  'Haastaja': 'Challenger',
  'Oma auto': 'Your Car',
  'Sääolosuhteet': 'Weather Conditions',

  // Leaderboard & Modals
  'Varttimaili Top 10 -Leaderboard': 'Varttimaili Top 10 Leaderboard',
  'Nopein 1/4 maili': 'Fastest 1/4 Mile',
  'Huippunopeus (E75)': 'Top Speed (E75)',
  'Eniten voittoja': 'Most Wins',
  'Pyöräytä Onnenpyörää!': 'Spin the Prize Wheel!',
  'Lunasta palkinto!': 'Claim Prize!',
  'Uusi ennätys!': 'New Personal Best!',
  'Jatka kartalle': 'Back to Map',
  'Aja uudelleen': 'Race Again',
  'Palaa talliin': 'Return to Garage',
  'Korjaa heti': 'Repair Now',
};

/**
 * STRICT, SAFE structured templates ONLY — never replaces standalone words like "on", "ja", "ei", etc.!
 */
const SAFE_TEMPLATE_RULES: Array<[RegExp, string]> = [
  [/^(\d+)\.\s*Divisioona\s*—\s*(.+)$/i, 'Division $1 — $2'],
  [/^(\d+)\.\s*Divisioona$/i, 'Division $1'],
  [/^Autopaikat:\s*(\d+)\s*\/\s*(\d+)$/i, 'Car spots: $1 / $2'],
  [/^Tallipaikat:\s*(\d+)\s*\/\s*(\d+)$/i, 'Garage spots: $1 / $2'],
  [/^(\d+)\s*pv\s*\((\d+\/\d+)\)$/i, '$1d ($2)'],
  [/^•\s*(\d+)\s*pv\s*\((\d+\/\d+)\)$/i, '• $1d ($2)'],
  [/^(\d+)\s*pv$/i, '$1d'],
  [/^(\d+)\s*autoa$/i, '$1 cars'],
  [/^(\d+)\s*osaa$/i, '$1 parts'],
  [/^(\d+)\s*ilmoitusta$/i, '$1 listings'],
  [/^(\d+)\s*aktiivista$/i, '$1 active'],
  [/^Päivä\s+(\d+)\s*•\s*(\d+)\s*pakettia matkalla$/i, 'Day $1 • $2 packages in transit'],
  [/^Matkalla Suomeen — Tulli & Rahti \((\d+)\)$/i, 'Shipping to Finland — Customs & Freight ($1)'],
  [/^Matkalla Suomeen \((\d+)\)$/i, 'In Transit ($1)'],
  [/^🚗 Tuontiautot \((\d+)\)$/i, '🚗 Import Cars ($1)'],
  [/^⚙️ Viritysosat \((\d+)\)$/i, '⚙️ Performance Parts ($1)'],
  [/^Myy omat \((\d+)\)$/i, 'Sell Yours ($1)'],
  [/^Kunto:\s*(\d+)\s*%$/i, 'Condition: $1 %'],
  [/^Varastossa\s*×(\d+)$/i, 'In storage ×$1'],
  [/^Max\s+([A-Z0-9+]+)\s*\/\s*(\d+)\s*hv$/i, 'Max $1 / $2 hp'],
  [/^Max\s+([A-Z0-9+]+)\s*•\s*(\d+)\s*hv$/i, 'Max $1 • $2 hp'],
  [/^(\d+)\s*hv$/i, '$1 hp'],
  [/^(\d+)-v$/i, '$1-spd'],
  [/^(\d+)\.\s*(\d+)\.\s*(Aamu|Päivä|Ilta|Yö)$/i, '$1.$2. $3'],
  [/^⚡ KUSKIN FOKUS \((\d+)\s*%\)$/i, '⚡ DRIVER FOCUS ($1 %)'],
  [/^Avattu:\s*(\d+)\s*\/\s*(\d+)$/i, 'Unlocked: $1 / $2'],
  [/^📅 Avattu:\s*(\d+)\s*\/\s*(\d+)$/i, '📅 Unlocked: $1 / $2'],
  [/^Saapuu Pv (\d+) \((\d+) pv\)$/i, 'Arrives Day $1 ($2d)'],
];

const translationCache = new Map<string, string>();

/**
 * Cleanly translate exact UI phrases & safe structured labels into natural English.
 * Never performs destructive word-by-word replacement!
 */
export function translateToRallyEnglish(raw: string): string {
  if (!raw) return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  if (/^[\d\s.,:;+\-–—/()%€$!?•★⚡🏆🔥🏁✓✕⚠×]+$/.test(trimmed)) return raw;

  const cached = translationCache.get(raw);
  if (cached !== undefined) return cached;

  const leadingWs = raw.match(/^\s*/)?.[0] ?? '';
  const trailingWs = raw.match(/\s*$/)?.[0] ?? '';

  // 1. Exact phrase lookup
  if (EXACT_PHRASES[trimmed]) {
    const out = leadingWs + EXACT_PHRASES[trimmed] + trailingWs;
    translationCache.set(raw, out);
    return out;
  }

  // 2. Date + time-of-day badge e.g. "2.6. Aamu" or "2.6. • Aamu"
  const dateTod = trimmed.match(/^(\d+\.\d+\.(?:\s*•)?)\s+(Aamu|Päivä|Ilta|Yö)$/);
  if (dateTod) {
    const todEn: Record<string, string> = {
      Aamu: 'Morning',
      Päivä: 'Day',
      Ilta: 'Evening',
      Yö: 'Night',
    };
    const out = `${leadingWs}${dateTod[1]} ${todEn[dateTod[2]]}${trailingWs}`;
    translationCache.set(raw, out);
    return out;
  }

  // 3. Safe full-string structured templates
  for (const [pattern, replacement] of SAFE_TEMPLATE_RULES) {
    if (pattern.test(trimmed)) {
      const replaced =
        typeof replacement === 'function'
          ? trimmed.replace(pattern, replacement as unknown as (s: string, ...args: string[]) => string)
          : trimmed.replace(pattern, replacement);
      const out = leadingWs + replaced + trailingWs;
      translationCache.set(raw, out);
      return out;
    }
  }

  // Leave unmatched strings untouched instead of mangling them into word-salad!
  translationCache.set(raw, raw);
  return raw;
}
