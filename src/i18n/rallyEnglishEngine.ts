import { DATA_TRANSLATIONS_EN } from './dataTranslationsEn';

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
  'Aurinkoinen kesäpäivä': 'Sunnari summer day',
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
  'Möysän PREsso': 'Möysän PREsso',
  'Kilpiäisten terassi': 'Kilpiäinen Terrace',
  'Kämppä — Liipola': 'Home — Liipola',
  'Kämppä – Liipola': 'Home – Liipola',
  'Oma Kämppä — Liipola': 'Home — Liipola',
  'Oma Talli': 'My Garage',
  'KÄYTETTY': 'USED',
  '🔑 KÄYTETTY': '🔑 USED',
  'UUSI': 'NEW',
  '✨ UUSI': '✨ NEW',
  '🏁 UUSI • RACING': '🏁 NEW • RACING',
  'Mittarissa:': 'Odometer:',
  'Kunto:': 'Condition:',
  'Teho:': 'Power:',
  'Vääntö:': 'Torque:',
  'Paino:': 'Weight:',
  'Vaihteisto:': 'Gearbox:',
  'Valmistusmaa': 'Country',
  'Vuosikymmen': 'Decade',
  'Vetotapa': 'Drivetrain',
  'Luokka / Taso': 'Class / Tier',
  'Järjestys': 'Sort By',
  'Nollaa': 'Reset',
  'Aurinkoinen (Kuiva)': 'Sunnari (Dry)',
  'Viileä / Kostea': 'Cool / Damp',
  'Sateinen / Märkä': 'Rainy / Wet',
  'Jokimaan Motorsport-keskus': 'Jokimaa Motorsport Center',
  'Grillikahvila': 'Roadside Diner',
  'Nelostien Grillikahvila': 'Highway E75 Diner',
  'Motari': 'Highway E75',
  'Maalaamo': 'Paint Shop',
  'Käytetyt': 'Used Cars',
  '32 Kuskin Haaste': '32-Driver Challenge',
  'Viritysosat, tarkkuuskoneistukset ja korjaamo — Kujala, Lahti':
    'Perfformanssi parts, precision machining & repairs — Kujala, Lahti',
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
    'Relax, hit the sauna, grill food, and recharge Driver Fokke for races.',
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
  'Hitsaa Kemppiperä': 'Weld Kemppiliima Diff',
  'Kemppiperä hitsattu': 'Kemppiliima Diff Welded',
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
  'Harvinaiset japanilaiset tuontiautot (NISSMO, 22B, Spirit R) & JDM-osat.':
    'Rare Japanese import cars (NISSMO, 22B, Spirit R) & JDM tuning parts.',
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
  'Jenkki-Krakari + Valkotekstit': 'Krakari Chrome + White-Letter Tires',
  'Modernit Aero-vanteet': 'Modern Aero Wheels',
  'PeePeeÄs Mesh / Hunajakenno': 'PeePeeÄs Mesh / Honeycomb',
  'Klassiset Fukssi-vanteet': 'Classic Fukssi Wheels',
  'Huusieri Drag-sliksit': 'Huusieri Drag Slicks',

  // Vesivehmaa & Kukonkoivu
  'Kauden sarjakisat': 'Season Championship',
  'Vapaat testivedot': 'Free Test Runs',
  'Sivuvedot (Raha)': 'Side Bets (Cash)',
  'Laiton katukisa': 'Illegal Street Race',
  'Turnauskaavio (32 kuljettajaa)': 'Tournament Bracket (32 Drivers)',
  'Valitse turnaussarja': 'Select Tournament Series',
  'Palkintoauto': 'Prize Car',
  'Haastaja': 'Haastaja',
  'Oma auto': 'Your Car',
  'Sääolosuhteet': 'Weather Conditions',

  // Leaderboard & Modals
  'Varttimaili Top 10 -Leaderboard': 'Varttimaili Top 10 Leaderboard',
  'Varttimaili Leaderboard Top 10': 'Varttimaili Top 10 Leaderboard',
  'Nopein 1/4 maili': 'Fastest 1/4 Mile',
  'Huippunopeus (E75)': 'Top Speed (E75)',
  '🚀 Huippunopeus': '🚀 Top Speed',
  '❌ Häviöt': '❌ Losses',
  'Eniten voittoja': 'Most Wins',
  'Auton tämänhetkiset osat & tekniikka': 'Current Installed Parts & Specs',
  'Klikkaa autoa nähdäksesi sen ulkonäön, osat ja tilastot!': 'Click any car to view its look, parts, and stats!',
  'Liity Leaderboardeille (vapaaehtoinen)': 'Join the Leaderboard (Optional)',
  'Päivitä lista': 'Refresh List',
  'Pyöräytä Onnenpyörää!': 'Spin the Prize Wheel!',
  'ONNENPYÖRÄ!': 'PRIZE WHEEL!',
  'Palkinto voitettu!': 'Prize Won!',
  'Lunasta palkinto!': 'Claim Prize!',
  'Uusi ennätys!': 'New Personal Best!',
  '🏆 UUSI LEADERBOARD-ENNÄTYS!': '🏆 NEW LEADERBOARD RECORD!',
  'Jatka kartalle': 'Back to Map',
  'Palaa kartalle →': 'Back to Map →',
  'Aja uudelleen': 'Race Again',
  'Uusi veto': 'New Run',
  'Palaa talliin': 'Return to Garage',
  'Korjaa heti': 'Repair Now',
  'Korjaa Kujalassa →': 'Repair at Kujala →',
  'Mittaus': 'Timing',
  'Sinä': 'You',
  'Päivän sää': 'Today’s Weather',
  'Kausiaikaa': 'Season Time Left',
  'Loppu': 'Final',
  'Asennetut viritykset': 'Installed Upgrades',

  // Netti Browser & Parody Websites
  'Sulje selain ja palaa kartalle': 'Close browser and return to map',
  'Sulje selain': 'Close browser',
  'Sulje välilehti (Etusivulle)': 'Close tab (Home)',
  'Avaa selaimen aloitussivu': 'Open browser home page',
  'Edellinen sivu': 'Previous page',
  'Seuraava sivu': 'Next page',
  'Päivitä sivu': 'Reload page',
  'Selaimen aloitussivu': 'Browser home page',
  'Kirppisvinkki:': 'Marketplace Tip:',
  'Halvempaa kuin Kujalassa — nopeat syövät hitaat! Kysy myyjältä "Onko vielä vapaa?"':
    'Cheaper than Kujala — first come, first served! Always ask "Is this still available?"',
  '📍 Lahti • 20 km säteellä • Päijät-Hämeen autonosakirppis':
    '📍 Lahti • 20 km radius • Local Car Parts Marketplace',
  '🔍 Hae: "halpa turbo"...': '🔍 Search: "cheap turbo"...',
  'Päijät-Hämeen löydöt & romppeet': 'Päijät-Häme Bargains & Parts',
  'Osta, myy & tingi — halpoja osia, E85-kanistereita ja piilotettuja kisaosia!':
    'Buy, sell & haggle — cheap parts, E85 cans, and hidden race parts!',
  '🛡️ RotiDiili: Käteinen kouraan, ei takuuta!': '🛡️ RotiDeal: Cash in hand, no warranty!',
  'Suosituimmat haut:': 'Trending searches:',
  'Suomen suurin vaihtoautohaku': 'Finland’s #1 Used Car Search',
  'Käytettyjä rasseja suoraan yksityisiltä — halvemmalla kuin autoliikkeistä!':
    'Used cars direct from private sellers — cheaper than dealerships!',
  'Rahoitus alk. 19 €/kk': 'Financing from 19 €/mo',
  '(todellinen vuosikorko 19,9 % • ei luottotietotarkistusta!)':
    '(19.9% APR • no credit check required!)',
  '⚠️ Tarkista ruosteet ja öljyt ennen kauppoja!': '⚠️ Always check rust and oil before buying!',
  'Tallissa ei ole tällä hetkellä autoja.': 'There are currently no cars in your garage.',
  'Oma pyyntihinta:': 'Asking price:',
  'Pyyntihinta:': 'Asking price:',
  'Suodata valmistusmaan mukaan': 'Filter by country',
  'Suodata vuosikymmenen mukaan': 'Filter by decade',
  '🇯🇵 Japani': '🇯🇵 Japan',
  '🇩🇪 Saksa': '🇩🇪 Germany',
  '🇺🇸 USA': '🇺🇸 USA',
  '🇸🇪 Ruotsi': '🇸🇪 Sweden',
  '🇮🇹 Italia': '🇮🇹 Italy',
  '🇫🇷 Ranska': '🇫🇷 France',
  '🇬🇧 Iso-Britannia': '🇬🇧 United Kingdom',
  '🚩 Neuvostoliitto': '🚩 Soviet Union',
  '🇰🇷 Etelä-Korea': '🇰🇷 South Korea',
  '🇨🇳 Kiina': '🇨🇳 China',
  '⚡ Sähkö (EV)': '⚡ Electric (EV)',

  // Garage, Dealership, Kujala, Detail Putka
  'Talli on tyhjä!': 'Your garage is empty!',
  'Avaa Autokortti — Osat, tehot & jako someen': 'Open Car Card — Parts, Power & Share',
  'Näyttävyys (Cruising)': 'Showiness (Cruising)',
  'Kevennys & NOS': 'Weight & NOS',
  'Paras loppunopeus (402 m):': 'Best Trap Speed (402 m):',
  'Huippunopeus (E75 Motari):': 'Top Speed (Highway E75):',
  'Voitot / Häviöt:': 'Wins / Losses:',
  'Ajetut lähdöt yhteensä:': 'Total Runs Driven:',
  'Laskettu teho': 'Estimated Power',
  'Vääntö (Nm)': 'Torque (Nm)',
  'Dynopenkin teho- ja vääntökäyrä': 'Dyno Power & Torque Curve',
  'Kaikki tasot': 'All Tiers',
  'Tehokkain ensin': 'Most Powerful First',
  'Esikatseluväri:': 'Preview Color:',
  'Ei hakua vastaavia autoja!': 'No cars match your filters!',
  'Kokeile väljentää suodattimia.': 'Try broadening your filters.',
  'Hae mallia...': 'Search model...',
  'Hae automallia': 'Search car model',
  'Ei autoa työn alla!': 'No active car selected!',
  '⏱ Jokainen asennus / työ vie +1 jakson': '⏱ Each job takes +1 time period',
  'Maalin kylläisyys': 'Paint Saturation',
  'Maalin kirkkaus': 'Paint Brightness',
  'Asennetut osat & vaikutus tehoihin': 'Installed Parts & Power Impact',
  'Jaa virityskortti kavereille someen tai WhatsAppiin!': 'Share your build card with friends!',
  'Kopioi tekstinä': 'Copy as Text',
  'PNG ladattu!': 'PNG Downloaded!',
  'Lataa PNG-kuva': 'Download PNG',
  'Sulje autokortti': 'Close Car Card',

  // Vesivehmaa, Kukonkoivu, PitTuning, E75, DragRace
  'On yö!': 'It is nighttime!',
  'On yö! Mene nukkumaan — valvominen pudottaa Fokuksen 0 %:iin!':
    'It is nighttime! Go sleep — staying up drops your Fokke to 0%!',
  'AJOKELVOTON — AUTO ON RIKKI!': 'UNDRIVABLE — CAR IS BROKEN!',
  'Sinulla ei ole vielä autoa!': 'You do not own a car yet!',
  'Käy Launeen Autokaupassa hakemassa ensimmäinen rassi alle.':
    'Visit Laune Dealership or Mukkula Used Cars to buy your first car.',
  'Ei vaikuta sarjaan': 'Does not affect standings',
  'Virallinen 402 metrin kiihdytysrata — Asikkala / Lahti':
    'Official 402-meter drag strip — Asikkala / Lahti',
  'Divisioonan sarjataulukko': 'Division Standings',
  'Ei aktiivista autoa!': 'No active car!',
  'Aja lähtö!': 'Start Heat!',
  'LÄPÄISTY': 'COMPLETED',
  'Teollisuusalueen 32 kuskin pudotushaasteet • Ei yleisöä, vain raaka vauhti!':
    '32-driver industrial knockout brackets • No spectators, just raw speed!',
  'Vaihtokäyrä (Nopeus vs. RPM)': 'Gear Shift Curve (Speed vs. RPM)',
  '2.20 (Pitkä / Huippunopeus)': '2.20 (Tall / Top Speed)',
  '4.80 (Lyhyt / Kiihtyvyys)': '4.80 (Short / Launch)',
  'Komponenttien kunto & rikkoutumisriski': 'Component Condition & Failure Risk',
  'Valitse ensin toimiva auto tallista!': 'Select a working car from your garage first!',
  'POHJOISEEN': 'NORTHBOUND',
  'ETELÄÄN': 'SOUTHBOUND',
  'Poistu seuraavasta rampista': 'Exit at next ramp',
  'AJETTU': 'DRIVEN',
  'PIDÄ POHJASSA': 'HOLD DOWN',
  'Ajettu matka:': 'Distance driven:',
  'Nelostie E75 ajon statistiikka': 'Highway E75 Run Statistics',
  '✋ NOSTA KAASU!': '✋ LIFT THROTTLE!',
  'Keskeytä lähtö': 'Abort Run',
  'Täydellinen vaihtoalue': 'Perfect Shift Window',

  // Esso, Kilpiäinen, Liipola, Map, Calendar, CloudSave, CharacterCreator, Arcade
  'Möysän Pikalaturi (HPC 350 kW)': 'Möysä Fast Tsaartseri (HPC 350 kW)',
  'Tee Tuplavuoro (+300 € • Koko päivä • Fokus 0 %)': 'Work Double Shift (+300 € • Full Day • Fokke 0%)',
  'Voittobonus:': 'Win Bonus:',
  'Legendaarinen huoltamo — Tankkaus, NOS-täyttö, sponsorit & iltakeikat':
    'Legendary service station — Fuel, NOS refills, sponsors & work shifts',
  'Ajo-esto (Otit olutta)!': 'DUI Ban (You drank beer)!',
  'Ota kylmä olut': 'Have a Cold Beer',
  'Kilpiäinen • Luhtitalon pikkupihan terassi — Sauna, kaasugrilli ja kaverit':
    'Kilpiäinen • Backyard terrace — Sauna, gas grill & friends',
  'Liipolan kerrostaloyksiö — Tietokone, keittiö, seinäkalenteri & sänky':
    'Liipola studio apartment — PC, kitchen, wall calendar & bed',
  'Zoomattava sarjakuvamainen kartta Lahden seudusta': 'Interactive map of the Lahti region',
  'Zoomaa sisään': 'Zoom in',
  'Zoomaa ulos': 'Zoom out',
  'Palauta oletuszoom': 'Reset zoom',
  'Pikavalikko kohteisiin': 'Quick travel menu',
  'Tulevat 14 päivää': 'Next 14 Days',
  'Paketti': 'Package',
  'TÄNÄÄN': 'TODAY',
  'TÄNÄÄN:': 'TODAY:',
  'Näin pilvitallennus toimii': 'How Cloud Save Works',
  'Tallenna pilveen nyt': 'Save to Cloud Now',
  'Pidä avain tallessa!': 'Keep your key safe!',
  'Näytä & kopioi avain': 'Show & Copy Key',
  'Pilvitallennus ja palautusavain': 'Cloud Save & Recovery Key',
  'Sulje pilvitallennus': 'Close Cloud Save',
  'Vinkki pilvitallennuksesta': 'Cloud Save Tip',
  'Onko sinulla jo pilvitallennusavain? Palauta vanha hahmo!':
    'Already have a Cloud Save key? Restore your previous career!',
  '🏆 Mukana Leaderboardeilla': '🏆 Opted into Leaderboard',
  'Aloituskassa: 3 500 €': 'Starting Budget: 3,500 €',
  'Liity Varttimaili Top 10 -Leaderboardeille (vapaaehtoinen)':
    'Join the Varttimaili Top 10 Leaderboard (optional)',
  'Sulje kuskiprofiili': 'Close Driver Profile',
  'Esim. Matti Meikäläinen': 'e.g. Alex Driver',
  'Arvo kuskinnimi': 'Randomize driver name',
  'Esim. Turbo-Teppo': 'e.g. TurboAlex',
  'SokeriPokerin ohjeet:': 'SokeriPokeri Rules:',
  'Pienennä panosta': 'Decrease bet',
  'Voitto': 'Win',
  'Pysähdy Nelostien Grillikahvilaan (kahvi, lihapiirakka, lehti, juorut & hedelmäpeli)':
    'Stop at Highway E75 Diner (coffee, meat pie, newspaper, gossip & slots)',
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
  [/^(\d[\d\s,.]*)\s*hv$/i, '$1 hp'],
  [/^(\d+)\s*\/\s*(\d+)\s*autoa$/i, '$1 / $2 cars'],
  [/^(\d+)\s*autoa$/i, '$1 cars'],
  [/^(\d+)-v$/i, '$1-spd'],
  [/^(\d{4})-luku$/i, '$1s'],
  [/^Sivu\s+(\d+)\s*\/\s*(\d+)$/i, 'Page $1 / $2'],
  [/^(\d+)\s*pv\s*toimitus$/i, '$1d delivery'],
  [/^(\d+)\s*pv\s*→\s*(.+)$/i, '$1d → $2'],
  [/^(\d+)\s*osaa$/i, '$1 parts'],
  [/^(\d+)\s*ilmoitusta$/i, '$1 listings'],
  [/^(\d+)\s*aktiivista$/i, '$1 active'],
  [/^Päivä\s+(\d+)\s*•\s*(\d+)\s*pakettia matkalla$/i, 'Day $1 • $2 packages in transit'],
  [/^Matkalla Suomeen — Tulli & Rahti \((\d+)\)$/i, 'Shipping to Finland — Customs & Freight ($1)'],
  [/^Matkalla Suomeen \((\d+)\)$/i, 'In Transit ($1)'],
  [/^🚗 Tuontiautot \((\d+)\)$/i, '🚗 Import Cars ($1)'],
  [/^⚙️ Viritysosat \((\d+)\)$/i, '⚙️ Perfformanssi Parts ($1)'],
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
  [/^🎨 Maalaa auto tällä sävyllä \((#[0-9A-F]{6}) • 250 €\)$/i, '🎨 Paint car this color ($1 • 250 €)'],
  [/^Maalaa auto tällä sävyllä \((#[0-9A-F]{6}) • 250 €\)$/i, 'Paint car this color ($1 • 250 €)'],
  [/^● (\d+) kohdetta vapaana$/i, '● $1 items available'],
  [/^★ (\d+) AUTOA HAUSSA$/i, '★ $1 CARS FOUND'],
];

/** Complete English translations for all Finnish NPC rival nicknames (inside quotes) */
const NPC_NICKNAME_MAP: Record<string, string> = {
  // From rivalGenerator.ts & divisions.ts
  Ahdin: 'Supercharger',
  Kardaani: 'Driveshaft',
  Rajoitin: 'Rev Limiter',
  Sliksi: 'Slicks',
  Bensa: 'Petrol',
  Turbo: 'Turbo',
  Sora: 'Gravel',
  Nitro: 'Nitro',
  Blower: 'Blower',
  Kaasari: 'Carburetor',
  Paine: 'Boost',
  Liekit: 'Flames',
  Kytkin: 'Clutch',
  Mäntä: 'Piston',
  Nokka: 'Camshaft',
  Välitys: 'Gear Ratio',
  Suoraputki: 'Straight Pipe',
  Kumi: 'Rubber',
  Savu: 'Smoke',
  Jyrä: 'Steamroller',
  Salama: 'Salama',
  Kuitu: 'Carbon',
  Mylly: 'Powerplant',
  Hemi: 'Hemppa',
  Vauhti: 'Speed',
  Öljypohja: 'Oilpan',
  Kuningas: 'The King',
  Lento: 'Low Flight',
  Kansipahvi: 'Head Gasket',
  Nippuside: 'Ziptie',
  Rälläkkä: 'Angle Grinder',
  Sivuluisu: 'Sideways',
  Hitsauslanka: 'Welding Wire',
  Karvanoppa: 'Fuzzy Dice',
  Hajukuusi: 'Air Freshener',
  Jousisaha: 'Cut Springs',
  Katsastusmies: 'Inspector',
  Öljyvuoto: 'Oil Leak',
  Kytkinpommi: 'Clutch Kick',
  Sähköteippi: 'Electrical Tape',
  Jakohihna: 'Timing Belt',
  Syyläri: 'Radiator',
  Bensalenkkari: 'Gearhead',
  Käsijarru: 'Handbrake',
  Tuplakaasari: 'Twin Carb',
  Tunkki: 'Floor Jack',
  Hinausköysi: 'Tow Rope',
  Mopopoika: 'Moped Kid',
  Lohkolämmitin: 'Block Heater',
  Ruostesuoja: 'Undercoat',
  Peltiseppä: 'Bodyworker',
  Säätöpultti: 'Camber Bolt',
  Katalysaattori: 'Cat Delete',
  Ryyppy: 'Choke',
  Matalalento: 'Low Flyer',
  Kromi: 'Chrome',
  Ahtopaine: 'Boost Pressure',
  Sivuposki: 'Fender',
  Mutteri: 'Lug Nut',
  Pässinpää: 'Stubborn',
  Kierrekorkki: 'Screw Cap',
  Lattiamatto: 'Floor Mat',
  Kymppimilli: '10mm Socket',
  Vaihdekeppi: 'Shifter',
  Takaveto: 'RWD',
  'Taka-akseli': 'Rear Axle',
  Pulttipyssy: 'Impact Gun',
  Pajavasara: 'Sledgehammer',
  Pääsuutin: 'Main Jet',
  Kipinä: 'Spark',
  Kärjetön: 'Electronic Ignition',
  Kevytperä: 'Light Rear',
  Kuminkäry: 'Tire Smoke',
  Välijäähdytin: 'Intercooler',
  Tötterö: 'Cone Filter',
};

const translationCache = new Map<string, string>();

/**
 * Cleanly translate exact UI phrases, safe structured labels, and NPC quoted nicknames into natural English.
 * Never performs destructive word-by-word replacement!
 */
export function translateToRallyEnglish(raw: string): string {
  if (!raw) return raw;
  // Normalize multi-line JSX whitespace so wrapped paragraphs match exact phrases cleanly!
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed) return raw;
  if (/^[\d\s.,:;+\-–—/()%€$!?•★⚡🏆🔥🏁✓✕⚠×]+$/.test(trimmed)) return raw;

  const cached = translationCache.get(raw);
  if (cached !== undefined) return cached;

  const leadingWs = raw.match(/^\s*/)?.[0] ?? '';
  const trailingWs = raw.match(/\s*$/)?.[0] ?? '';

  // 0. Translate quoted NPC rival nicknames (e.g. Markku "Käsijarru" Kärkkäinen -> Markku "Handbrake" Kärkkäinen)
  if (trimmed.includes('"')) {
    let nicknameChanged = false;
    const withNick = trimmed.replace(/"([^"]+)"/g, (full, nick: string) => {
      const mapped = NPC_NICKNAME_MAP[nick];
      if (mapped && mapped !== nick) {
        nicknameChanged = true;
        return `"${mapped}"`;
      }
      return full;
    });
    if (nicknameChanged) {
      const out = leadingWs + withNick + trailingWs;
      translationCache.set(raw, out);
      return out;
    }
  }

  // 1. Exact phrase lookup (UI dictionary + complete Parts/Engines/Divisions/Paints data catalog)
  const exactMatch = EXACT_PHRASES[trimmed] ?? DATA_TRANSLATIONS_EN[trimmed];
  if (exactMatch) {
    const out = leadingWs + exactMatch + trailingWs;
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
