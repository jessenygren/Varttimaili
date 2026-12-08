import { CarModel } from '../types';

/**
 * Complete English translations for ALL game data catalogs:
 * - parts.ts (Induction, Exhaust, Gearbox, Tires, Weight, NOS, Machining, Fuel)
 * - modularParts.ts (Diffs, Engine Sub-Mods, Weight Sub-Mods, EV Mods, Oils, Ceramic)
 * - engines.ts (Engine Swaps)
 * - divisions.ts (Division names & descriptions)
 * - cars.ts & DetailPutkaScreen.tsx (Paint presets, headlights, tints, rim colors)
 * - internet.ts (Used-car / marketplace sales ads & condition notes)
 */
export const DATA_TRANSLATIONS_EN: Record<string, string> = {
  // ================= DETAIL PUTKA PAINT PRESETS, HEADLIGHTS, TINTS, RIMS =================
  'Kirsikanpunainen': 'Cherry Red',
  'Salpausselän sininen': 'Salpausselkä Blue',
  'Kujalan musta': 'Kujala Black',
  'Laadan beige': 'Laada Beige',
  'Vesijärven turkoosi': 'Vesijärvi Turquoise',
  'Kulta-okra': 'Gold Ochre',
  'Havu-vihreä': 'Pine Green',
  'Kromivalkoinen': 'Chrome White',
  'Neon-oranssi': 'Neon Orange',
  'Ametisti': 'Amethyst',
  'Hopea': 'Silver',
  'Kulta': 'Gold',
  'Pronssi': 'Bronze',
  'Kiiltomusta': 'Gloss Black',
  'Valkoinen': 'White',
  'Tummennus': 'Window Tint',
  'Vakio Halogeeni': 'Stock Halogen',
  'Xenon HID (6000K)': 'Xenon HID (6000K)',
  'LED Matrix Pro': 'LED Matrix Pro',
  'Keltaiset Kusivalot (JDM Yellow)': 'JDM Yellow Headlights',
  'Kirkkaat vakiolasit': 'Clear Stock Glass',
  'Kevyt tummennus (35 %)': 'Light Tint (35%)',
  'Tumma kalvo (15 %)': 'Dark Tint (15%)',
  'Limo Black (5 % jätesäkki)': 'Limo Black (5% Tint)',
  'Valmiit värisävyt (Presetit)': 'Paint Presets',
  'VALMIIT VÄRISÄVYT (PRESETIT)': 'PAINT PRESETS',
  'Klikkaa presettiä esikatsellaksesi ja hienosäädä halutessasi yllä olevilla liukusäätimillä.':
    'Click any preset to preview and fine-tune with the sliders above.',

  // ================= INDUCTION PARTS =================
  'Vapaastihengittävä (Vakio)': 'Naturally Aspirated (Stock)',
  'Luotettava vapari. Ei ahtopainetta, ei turbon viivettä.': 'Reliable stock NA setup. No boost, no turbo lag.',
  'Koo&Än Vapaavirtaussuodatin & Imusarja': 'Koo&Än Cold Air Intake & Manifold',
  'Kevyt vapariviritys ja terävämpi imuääni (+10 % hv).': 'Light NA upgrade with sharper induction sound (+10% hp).',
  'Jenvi Läppärungot (ITB)': 'Jenvi Individual Throttle Bodies (ITB)',
  'Kilpahenkinen vapari — huima kaasuvaste ja kireä laulu (+23 % hv). Vain bensakoneille!':
    'Race-spec NA setup — razor-sharp throttle response and high-rev scream (+23% hp). Petrol only!',
  'Mynä-Tiisseli 7mm Syöttöpumppu': 'Mynä-Tiisseli 7mm Injection Pump',
  'Suomalaista diesel-viritysperinnettä! Syöttö tappiin, +42 % vääntöä ja kunnon musta voimasavuvana!':
    'Finnish diesel-tuning heritage! Fuel maxed out, +42% torque, and thick black smoke!',
  'Katuturbo-sarja (Barretti T3)': 'Street Turbo Kit (Barretti T3)',
  'Reilu tehonlisäys keskikierroksille. Säädettävä ahtopaine tallissa.':
    'Solid mid-range power boost. Adjustable boost pressure in your garage.',
  'Holsetti Superi (Superturbo)': 'Holsetti Superi (Superturbo)',
  'Superturbo-dieseleiden ja isojen kutosien legenda! Hurja vääntö ja paksu voimasavu dieseleissä.':
    'Legend of Superturbo diesels and inline-sixes! Massive torque and thick diesel smoke.',
  'Mekaaninen ahdin (Iittoni Roots)': 'Iittoni Roots Supercharger',
  'Välitön alavääntö ja upea vinkuna heti tyhjäkäynniltä.':
    'Instant low-end torque and signature supercharger whine right off idle.',
  'Barretti TuplaSkrolli II': 'Barretti TuplaSkrolli II',
  'Huippunopeasti heräävä kuulalaakeriahdin nykyaikaisiin bensakoneisiin.':
    'Fast-spooling ball-bearing turbo for modern petrol builds.',
  'Twin-Turbo Kit (Barretti GT28RS ×2)': 'Twin-Turbo Kit (Barretti GT28RS ×2)',
  'Kaksi nopeasti heräävää kuulalaakeriturboa — leveä tehoalue!':
    'Dual fast-spooling ball-bearing turbos for a wide powerband!',
  'Iso Kisaturbo (Holsetti Superi / Billet)': 'Big Race Turbo (Holsetti Superi / Billet)',
  'Raaka yläkierrosten potku. Vaatii kestävän alakerran ja laatikon!':
    'Brutal top-end pull. Requires a strong bottom end and gearbox!',
  'Presisiooni PT8891 Pro Turbo': 'Presisiooni PT8891 Pro Turbo',
  'Jättimäinen kiihdytysturbo Outlaw- ja Pro Mod -tehoille!':
    'Massive drag racing turbo built for Outlaw & Pro Mod power!',
  'Pro Blower (Veijanti 8-71 Remmiahdin)': 'Pro Blower (Veijanti 8-71 Supercharger)',
  'Täysiverinen kiihdytysahdin suoraan konepellistä läpi.':
    'Full-blown drag supercharger towering right through the hood.',
  'Bränditön yleismallinen T3/T4-turbosarja. Paljon ahtoa edulliseen hintaan.':
    'Unbranded universal T3/T4 turbo kit. Lots of boost for a bargain price.',
  'Bränditön yleismallinen mekaaninen ahdinsarja reilulla alaväännöllä.':
    'Unbranded universal supercharger kit with heavy low-end torque.',
  'Jättimäinen bränditön GT45-kisaturbo huippukierrosten tehoille.':
    'Massive unbranded GT45 race turbo for top-end power.',

  // ================= EXHAUST PARTS =================
  '2" Vakioputkisto': '2" Stock Exhaust',
  'Hiljainen ja ahdas. Kuristaa isompia tehoja.': 'Quiet and restrictive. Chokes higher power builds.',
  '2.5" Simppa Sport-putkisto': '2.5" Simppa Sport Exhaust',
  'Hieman syvempi murina ja parempi virtaus.': 'Deeper exhaust note and improved flow.',
  '3" Marteli Rosteriputki': '3" Marteli Stainless Exhaust',
  'Tukeva katu-uskottava pauke. Ihanteellinen turboautoille.': 'Bold street bark. Ideal for turbocharged builds.',
  '3.5" Suora Voimasavuputki (Diesel)': '3.5" Straight-Pipe Diesel Exhaust',
  'Suora nokiputki ilman pönttöjä — maksimoi mustan voimasavun ja turbon vihellyksen!':
    'Straight pipe with zero mufflers — maximizes diesel smoke and turbo whistle!',
  '3.5" Kylkiputket (Side-Exit)': '3.5" Side-Exit Exhaust',
  'Lyhyet sivuputket suoraan takapyörien eteen (-10 kg). Vain takavetoisille!':
    'Short side-exit pipes ahead of the rear wheels (-10 kg). RWD only!',
  '3.5" Akrapovič Titaaniputkisto': '3.5" Akrapovič Titanium Exhaust',
  'Höyhenenkevyt titaaniputki (-14 kg) ja raju yläkierrosvirtaus.':
    'Featherweight titanium system (-14 kg) with fierce high-RPM flow.',
  '4" Suoraputki / Zoomies': '4" Straight Pipe / Zoomies',
  'Syvä, tärisyttävä jyrinä ja liekkejä vaihtokohdissa!': 'Earth-shaking rumble and shift-point flames!',
  '4.5" Konepeltiputki (Hood Exit)': '4.5" Hood-Exit Exhaust',
  'Ei mitään vastapainetta — lyhyt liekkiputki suoraan konepellistä (-20 kg)!':
    'Zero backpressure — short flame pipe straight out of the hood (-20 kg)!',
  'Kevyt sateenkaarisinistetty yleismallinen 3.5" sporttiputkisto (-10 kg).':
    'Lightweight rainbow-tipped universal 3.5" sport exhaust (-10 kg).',

  // ================= GEARBOX PARTS =================
  'Vakiolaatikko': 'Stock Gearbox',
  'Kestää vakiotehot (+25 % pelivara), mutta paukkuu helposti kovilla väännöillä.':
    'Handles stock power (+25% margin), but breaks easily under high torque.',
  'Saksi Race -kytkin & Short Shifter': 'Saksi Race Clutch & Short Shifter',
  'Napakampi kytkin ja lyhyemmät vaihtovälit perusvirityksiin (kesto n. 420 Nm).':
    'Firmer clutch and shorter throws for mild builds (rated ~420 Nm).',
  'Vahvistettu kytkin & rattaat (ZetaÄf)': 'Reinforced Clutch & Gears (ZetaÄf)',
  'Nopeammat vaihdot ja selvästi parempi kesto katuautoille (kesto n. 700 Nm).':
    'Faster shifts and much stronger durability for street builds (rated ~700 Nm).',
  'Bemari ZetaÄf GS6-53DZ 6-v Diesel-laatikko': 'Bemari ZetaÄf GS6-53DZ 6-Speed Diesel Gearbox',
  'Suomalaisten virittäjien suosikki! 6 vaihdetta — kestää 1 150 Nm diesel-väännön.':
    'Tuner favorite! 6 speeds — handles up to 1,150 Nm of torque.',
  'Samssoni 6-v Sekventiaalilaatikko': 'Samssoni 6-Speed Sequential Gearbox',
  'Käsittämättömän nopea 6-vaihteinen keppisekventiaali koville katu- ja rata-autoille (kesto 1 450 Nm).':
    'Lightning-fast 6-speed sequential for serious street & track cars (rated 1,450 Nm).',
  'Kilpa-Kaksoiskytkin 6-v (DCT Pro)': 'Pro 6-Speed Dual-Clutch (DCT Pro)',
  'Salamannopeat 6-vaihteiset vaihdot ilman ahtopaineen laskua (kesto 1 650 Nm)!':
    'Instant 6-speed shifts with zero boost drop (rated 1,650 Nm)!',
  'Lipetti 5-v Suorakytkentä-kisalaatikko': 'Lipetti 5-Speed Dog-Box Race Transmission',
  'Räjähtävä 5-vaihteinen kisalaatikko ja kestävyys aina 2 600 Nm vääntöön asti!':
    'Explosive 5-speed drag race gearbox rated up to 2,600 Nm!',
  'TH400 Transbrake 3-v Automaatti': 'TH400 Transbrake 3-Speed Auto',
  'Amerikkalainen 3-vaihteinen kiihdytysautomaatti transbrakella — kesto 2 100 Nm!':
    'American 3-speed drag automatic with transbrake — rated 2,100 Nm!',
  'Pro Voimaliuku 2-v Drag-laatikko': 'Pro Voimaliuku 2-Speed Drag Gearbox',
  'Lähes tuhoutumaton 2-vaihteinen kiihdytyslaatikko isoimpiin luokkiin (kesto 4 000 Nm)!':
    'Nearly indestructible 2-speed drag transmission for top classes (rated 4,000 Nm)!',
  'Bränditön 6-lapainen sintterikytkin ja vahvistettu ratassarja (luvattu 680 Nm).':
    'Unbranded 6-puck ceramic clutch & reinforced gear kit (claimed 680 Nm).',
  'Yleismallinen 6-vaihteinen sekventiaalilaatikko nopeisiin vaihtoihin (luvattu 1 350 Nm).':
    'Universal 6-speed sequential gearbox for quick shifts (claimed 1,350 Nm).',

  // ================= TIRE PARTS =================
  'Katurenkaat (195/65)': 'Street Tires (195/65)',
  'Edulliset ja kestävät, mutta sutii helposti lähdössä.': 'Affordable and durable, but spins easily on launch.',
  'Misse-Liini Pilotti 4S': 'Misse-Liini Pilotti 4S',
  'Laadukas sporttikumi — huomattavasti vähemmän sutimista kuin vakiolla.':
    'High-performance sport tire — far less wheelspin than stock.',
  'Semisliksit (Toijo Proksut R888R)': 'Semi-Slicks (Toijo Proksut R888R)',
  'Huomattavasti parempi pito kuminpolton jälkeen.': 'Significantly better grip after a proper burnout.',
  'Äm&Hoo Kisamestari Katusliksit': 'Äm&Hoo Kisamestari Street Slicks',
  'Pehmeäkylkinen katusliksi — suosittu valinta etu- ja takavetoisiin katuautoihin.':
    'Soft-sidewall street slick — popular choice for FWD and RWD street builds.',
  'Mikko Tompsoni ET Street R': 'Mikko Tompsoni ET Street R',
  'Katulaillinen drag-radiaali — kova pito jo 1/8-mailille asti!':
    'Street-legal drag radial — fierce traction all the way past the 1/8 mile!',
  'Huusieri Quick Time Pro (Bias-Ply)': 'Huusieri Quick Time Pro (Bias-Ply)',
  'Rypistyvä drag-kylki nielee kytkinpommit pehmeästi!': 'Wrinkle-wall bias-ply absorbs hard clutch dumps smoothly!',
  'Drag-sliksit (Huusieri Quick Time)': 'Drag Slicks (Huusieri Quick Time)',
  'Pehmeä kisakumi liimautuu Vesivehmaan asfalttiin.': 'Soft race compound glues itself to the tarmac.',
  'Huusieri 33×16 Pro Mod Big Slicks': 'Huusieri 33×16 Pro Mod Big Slicks',
  'Jättimäiset kiihdytyssliksit rajuimmille yli 1000 hv lähdöille!':
    'Massive drag slicks for brutal 1,000+ hp launches!',
  'Pehmeäseoksinen yleismallinen katusliksi-rengassarja.': 'Soft-compound universal semi-slick tire set.',
  'Erittäin pitävä bränditön kiihdytyssliksisarja radalle.': 'Sticky unbranded drag slick set for the strip.',

  // ================= WEIGHT, NOS, MACHINING, FUEL =================
  'Vakio sisusta & pellit': 'Stock Interior & Steel Body',
  'Takapenkit, äänieristeet ja vararengas paikoillaan.': 'Rear seats, sound deadening, and spare tire intact.',
  'Sparkko Kuppipenkit & takapenkki pois': 'Sparkko Bucket Seats & Rear Seat Delete',
  'Kevyt katukevennys — mukava vielä ajaa mutta 60 kg kevyempi.': 'Mild street diet — still drivable, 60 kg lighter.',
  'Täysi sisustan riisuminen': 'Full Interior Strip',
  'Penkit, matot, äänieristeet ja ylimääräinen rauta pois. -105 kg.': 'Seats, carpets, deadening, and excess metal removed. -105 kg.',
  'Polykarbonaatti-ikkunat & riisunta': 'Polycarbonate Windows & Gutted Cabin',
  'Kevyet kisalasit ja tyhjennetty ohjaamo. -145 kg.': 'Lightweight Lexan glass and stripped cabin. -145 kg.',
  'Lasikuituosat & polykarbonaatti': 'Fiberglass Panels & Polycarbonate',
  'Konepelti, lokasuojat ja lasit kevyiksi. -195 kg.': 'Lightweight hood, fenders, and windows. -195 kg.',
  'Putkikeula & irrotettava kuitunokka': 'Tube Front & Lift-Off Fiberglass Nose',
  'Keula korvataan kromimolybdeeniputkilla — vain tosirakentajille! -235 kg.': 'Chromoly tube front end — for serious builders only! -235 kg.',
  'Hiilikuitukori & titaanipultit': 'Carbon Fiber Body & Titanium Hardware',
  'Äärimmäinen pro-tason painonpudotus kiitotielle. -280 kg!': 'Ultimate pro-level weight reduction for the strip. -280 kg!',
  'Kevyt yleismallinen hiilikuitu-tyylinen kevennyssarja (-180 kg).': 'Lightweight universal carbon-style weight kit (-180 kg).',
  'Ei ilokaasua': 'No Nitrous',
  'Pelkkää mekaanista voimaa.': 'Pure mechanical power.',
  'Zeksi Dry-Shot (+35 hv)': 'Zeksi Dry-Shot (+35 hp)',
  'Turvallinen ja edullinen aloitus-ilokaasu pikkulohkoille.': 'Safe, budget-friendly starter nitrous for small blocks.',
  'NOS Wet-Kit (+65 hv)': 'NOS Wet-Kit (+65 hp)',
  'Napista lisäpotkua suoralle. Täytettävissä Möysän PREssolla.': 'Push-button boost down the straight. Refillable at Möysän PREsso.',
  'Nitro-Pika Pro Fogger (+160 hv)': 'Nitro-Pika Pro Fogger (+160 hp)',
  'Raju ilokaasuruiskutus! Varovasti vakiokoneella.': 'Hard-hitting nitrous fogger! Careful on stock internals.',
  'Progressiivinen 180 hv Nitro-ohjain': 'Progressive 180 hp Nitrous Controller',
  'Syöttää ilokaasua pehmeästi pidon mukaan (+180 hv).': 'Ramps nitrous smoothly with traction (+180 hp).',
  'Dual-Stage Direct Port NOS (+260 hv)': 'Dual-Stage Direct Port NOS (+260 hp)',
  'Kaksivaiheinen suoraruiskutus-NOS — vaatii takomännät ja kylmät hermot!': 'Two-stage direct port NOS — requires forged pistons and nerves of steel!',
  'Edullinen 150 hv yleismallinen ilokaasusarja. Täytettävissä PREssolla.': 'Budget 150 hp universal nitrous kit. Refillable at PREsso.',

  'Kannen porttaus & kanavien kiillotus': 'Cylinder Head Porting & Polishing',
  'Parempi hengitys yläkierroksilla (+9% hv).': 'Improved top-end airflow (+9% hp).',
  'Lohkon poraus & takomännät': 'Block Overbore & Forged Pistons',
  'Enemmän kuutiotilavuutta ja selvästi vahvempi alakerta (+12% hv, kestää ahtoja).':
    'More displacement and a much stronger bottom end (+12% hp, boost-ready).',
  'Nokka-akselin hionta (Jyrkkä profiili)': 'Performance Camshaft Grind',
  'Kireä tyhjäkäynti ja kova ylärekisterin veto (+11% hv, +450 rpm).': 'Lumpy idle and fierce high-RPM pull (+11% hp, +450 rpm).',
  'Vauhtipyörän kevennys & tasapainotus': 'Lightweight Balanced Flywheel',
  'Kone herää nopeammin ja kiertää puhtaammin (+5% hv, +300 rpm).': 'Faster revving and smoother response (+5% hp, +300 rpm).',
  'MaksiECU / Halttekki -ohjaus & penkkisäätö': 'MaksiECU / Halttekki Standalone & Dyno Tune',
  'Tarkka polttoaine- ja sytkäkartta (+14% hv, +350 rpm, +14 luotettavuus).':
    'Presisiooni fuel & ignition map (+14% hp, +350 rpm, +14 reliability).',
  'Takokampiakseli & H-profiiliveivit (Billet)': 'Forged Crankshaft & Billet H-Beam Rods',
  'Kilpatason alakerta kestää äärimmäiset ahdot ja kierrokset (+10% hv, +500 rpm)!':
    'Race-grade bottom end handles extreme boost and RPM (+10% hp, +500 rpm)!',
  'Vaihdelaatikon Shift-Kit': 'Gearbox Shift-Kit',
  'Napakampi venttiilikoneisto ja siirtäjät — parantaa vaihtonopeutta ja tehokkuutta +10 %!':
    'Crisper valve body and shift forks — +10% shift speed and efficiency!',
  'Vaihdelaatikon vahvistus (Koneistamo)': 'Gearbox Reinforcement (Machine Shop)',
  'Karkaistut rattaat ja laakeripukit — kasvattaa laatikon väännönkestoa ja kestävyyttä +15 %!':
    'Hardened gears and bearing caps — +15% gearbox torque capacity & durability!',
  'Perän vahvistus / Isommat hampaat': 'Differential Reinforcement / Heavy-Duty Ring & Pinion',
  'Paksut pinioni- ja lautaspyörät — kasvattaa perän väännönkestoa ja kestävyyttä +25 %!':
    'Heavy-duty ring & pinion — +25% differential torque capacity & durability!',

  '98E5 Bensiini': '98E5 Pump Petrol',
  'Peruslaadukas pumppubensa. Sopii bensa-autoille — ÄLÄ tankkaa dieseliin!': 'Quality pump petrol. For petrol engines — DO NOT put in diesel!',
  'E85 / Kisabensa': 'E85 / Race Fuel',
  'Korkea oktaaniluku bensa-autoille: +8% tehoa ja vähentää nakutusriskiä. Ei dieseleille!': 'High-octane petrol blend: +8% power and knock resistance. No diesels!',
  'Diesel (MyDiesel)': 'Diesel (MyDiesel)',
  'Vain Diesel-autoille! Jos tankkaat dieseliä bensa-autoon, moottori leikkaa kiinni!': 'Diesel engines only! Putting diesel in a petrol car will seize the engine!',
  'Nitrometaani': 'Nitromethane',
  'Raakaa kiihdytyspolttoainetta (+24% tehoa). Pakollinen Top Fuel -luokassa!': 'Pure drag racing fuel (+24% power). Mandatory for Top Fuel!',

  // ================= MODULAR PARTS, DIFFS, EV MODS, OILS =================
  'Avoin perä (Vakio)': 'Open Differential (Stock)',
  'Vakiomallinen avoin tasauspyörästö — yhden pyörän sutiminen ja rajallinen väännönkesto.':
    'Factory open diff — one-wheel peel and limited torque handling.',
  'Kemppiliima-lukkoperä (Hitsilukko)': 'Kemppiliima Welded Diff (100% Lock)',
  'Itse omassa tallissa hitsattu 100 % lukkoperä! Kova lähtöpito pikkurahalla, mutta kuluu nopeammin eikä kestä äärettömiä tehoja (kesto 580 Nm).':
    'DIY welded 100% locked diff! Great launch grip on a budget, wears faster (rated 580 Nm).',
  'Kitkalukko (2-Way Clutch LSD)': '2-Way Clutch-Type LSD',
  'Säädettävä levylukko katu- ja rata-ajoon — vahva lähtöpito ja hyvä kestävyys (kesto 950 Nm).':
    'Adjustable clutch LSD for street & track — strong launch grip and durability (rated 950 Nm).',
  'Torsseni-lukkoperä (Helical LSD)': 'Torsseni Helical LSD',
  'Huoltovapaa rataslukko koville katu- ja kilpatehoille (kesto 1 550 Nm).':
    'Maintenance-free helical LSD for serious street & race power (rated 1,550 Nm).',
  'Vahvistettu kisaperä / Voorti 9" Spool': 'Reinforced Race Rear End / Voorti 9" Spool',
  'Täysiverinen kiihdytysperä kromimolybdeenivetoakseleilla — kestää jopa 3 800 Nm!':
    'Full drag rear end with chromoly axles — rated up to 3,800 Nm!',
  'Vakio imusarja': 'Stock Intake Manifold',
  'Alkuperäinen imusarja.': 'Original factory intake manifold.',
  'Sport-alumiini-imusarja': 'Sport Aluminum Intake Manifold',
  'Parempi virtaus ja +6 % huipputehoa.': 'Better airflow and +6% peak power.',
  'Hiilikuitu-plenum & 90mm kaasuläppä': 'Carbon Plenum & 90mm Throttle Body',
  'Kevyt hiilikuitukotelo ja raju yläkierrosten hengitys (+11 % hv, +250 rpm).':
    'Lightweight carbon plenum with fierce top-end breathing (+11% hp, +250 rpm).',
  'CNC Billet Pro-imusarja': 'CNC Billet Pro Intake Manifold',
  'Kestää 3+ barin ahdot halkeamatta (+16 % hv, +10 luotettavuus).':
    'Handles 3+ bar of boost without cracking (+16% hp, +10 reliability).',
  'Vakio pakosarja': 'Stock Exhaust Manifold',
  'Valurautainen vakiopakosarja.': 'Factory cast-iron exhaust manifold.',
  'Rosteri-peltipakosarja (4-2-1)': 'Stainless Tubular Header (4-2-1)',
  'Parempi pakokaasujen pulssivirtaus (+6 % hv, +5 % vääntö).': 'Improved exhaust scavenging (+6% hp, +5% torque).',
  'Equal-Length Käärmeenpesä-pakosarja': 'Equal-Length Tubular Manifold',
  'Tasapituiset putket herättävät turbon salamana (+11 % hv, +9 % vääntö).':
    'Equal-length runners spool the turbo instantly (+11% hp, +9% torque).',
  'Inconel F1/Pro Mod -pakosarja': 'Inconel F1/Pro Mod Header',
  'Kestää äärimmäiset pakolämmöt ja nitrometaanin (+15 % hv, +12 luotettavuus).':
    'Withstands extreme exhaust temps and nitromethane (+15% hp, +12 reliability).',
  'Vakio välijäähdytin / ei': 'Stock Intercooler / None',
  'Alkuperäinen jäähdytys.': 'Original factory cooling.',
  'Keulacooleri (FMIC Street)': 'Front-Mount Intercooler (FMIC Street)',
  'Viileämpi ahtoilma: +5 % tehoa ja +8 luotettavuutta ahdetuille.':
    'Cooler charge air: +5% power and +8 reliability for boosted engines.',
  'Barretti Bar-and-Plate Pro Cooleri': 'Barretti Bar-and-Plate Pro Intercooler',
  'Massiivinen virtaus ja kova jäähdytysteho (+9 % hv, +14 luotettavuus).':
    'Massive flow and cooling efficiency (+9% hp, +14 reliability).',
  'Vesi-ilma Jäälaatikko-cooleri (Ice Box)': 'Water-to-Air Ice Box Intercooler',
  'Jääkylmä imuilma kiihdytysvedolle (+14 % hv, +22 luotettavuus)!':
    'Ice-cold intake charge for drag runs (+14% hp, +22 reliability)!',
  'Kevyt hiilikuitukuppipenkki': 'Lightweight Carbon Bucket Seat',
  'Korvaa raskaan vakiopenkin kevyellä kisapenkillä (-24 kg).': 'Replaces heavy stock seat with a race bucket (-24 kg).',
  'Lasikuitu-/Hiilikuitukonepelti': 'Fiberglass / Carbon Hood',
  'Kevyt keula parantaa painojakaumaa ja kiihtyvyyttä (-32 kg).': 'Lighter front end improves weight balance and launch (-32 kg).',
  'Polykarbonaatti-sivuikkunat': 'Polycarbonate Side Windows',
  'Kevyet kisalasit raskaiden lasien tilalle (-38 kg).': 'Lightweight race windows replacing heavy glass (-38 kg).',
  'Kromimolybdeeniputkikeula': 'Chromoly Tube Front End',
  'Pro-tason putkikeula rajuun painonpudotukseen (-68 kg)!': 'Pro-level tube front for serious weight savings (-68 kg)!',

  // ================= EV MODS & OILS =================
  'Vakio invertteri': 'Stock Inverter',
  'Alkuperäinen tehoelektroniikka.': 'Original factory power electronics.',
  'Tehoinvertteri (800V Upgrade)': 'High-Output Inverter (800V Upgrade)',
  'Enemmän virtaa moottoreille ja parempi hyötysuhde (+22 % teho, -8 lämpöriski).':
    'Higher motor current and efficiency (+22% power, -8 thermal risk).',
  'SiC-kisainvertteri (Piikarbidi Pro)': 'SiC Race Inverter (Silicon Carbide Pro)',
  'Formula E -tasoinen piikarbidi-invertteri (+42 % teho, -16 lämpöriski)!':
    'Formula E-grade silicon carbide inverter (+42% power, -16 thermal risk)!',
  'Vakio BMS-ohjelma': 'Stock BMS Software',
  'Tehtaan turvarajat.': 'Factory safety limits.',
  'Stage 1 EV-ohjelmointi': 'Stage 1 EV Tune',
  'Terävämpi kaasuvaste ja +14 % huipputehoa.': 'Sharper throttle response and +14% peak power.',
  'Ludicrous / Kisakartta (BMS Unlock)': 'Ludicrous / Race Map (BMS Unlock)',
  'Avaa rajuimman kiihtyvyysprofiilin (+28 % teho, nostaa lämpökuormaa).':
    'Unlocks maximum acceleration profile (+28% power, higher thermal load).',
  'Rajoittamaton purkuvirta (Outlaw BMS)': 'Unlimited Discharge (Outlaw BMS)',
  'Kaikki virtarajat pois — järjetön potku (+45 % teho), vaatii hyvän jäähdytyksen!':
    'All current limits removed — insane launch (+45% power), needs strong cooling!',
  'Vakio sähkömoottori': 'Stock Electric Motor',
  'Alkuperäinen sähkömoottori.': 'Original factory electric motor.',
  'Vahvistettu kuparikäämitys': 'Heavy-Duty Copper Windings',
  'Kestää suuremman virran ja kiertää korkeammalle (+18 % teho, -6 lämpöriski).':
    'Handles higher current and RPM (+18% power, -6 thermal risk).',
  'Hiilikuituroottori (22 000 rpm)': 'Carbon-Wrapped Rotor (22,000 rpm)',
  'Korkean kierrosluvun kisaroottori — ei hyydy kovissa nopeuksissa (+34 % teho)!':
    'High-RPM race rotor — keeps pulling at top speed (+34% power)!',
  'Tupla-/Triplamoottorikonversio (Pro EV)': 'Dual/Tri-Motor Conversion (Pro EV)',
  'Äärimmäinen monimoottorivoimalinja yli 1000 hv sähkötykille (+58 % teho)!':
    'Ultimate multi-motor powertrain for 1,000+ hp electric rockets (+58% power)!',
  'Vakio akusto': 'Stock Battery Pack',
  'Alkuperäinen akkupaketti.': 'Original factory battery pack.',
  'Kevyt kisa-akku (-110 kg)': 'Lightweight Race Battery (-110 kg)',
  'Kevyempi kennotekniikka pudottaa massaa radikaalisti (-110 kg, +8 % purkuteho).':
    'Lighter cell pack slashes mass dramatically (-110 kg, +8% discharge).',
  'Korkeapurkuinen kennoakku (120C)': 'High-Discharge Cell Pack (120C)',
  'Syöttää hurjan virtapiikin ilman jännitteen kyykkäämistä (+20 % teho, -65 kg, -10 lämpöriski).':
    'Delivers huge current spikes without voltage sag (+20% power, -65 kg, -10 thermal risk).',
  'Tehostettu nestejäähdytys / Jäälaatikko (Chiller)': 'Liquid Cooling Chiller Upgrade',
  'Pitää akuston ja invertterin jääkylmänä kovimmallakin purkuvirralla (-28 lämpöriski)!':
    'Keeps battery and inverter ice-cold under extreme load (-28 thermal risk)!',
  'Säästö-Mineraali 10W-40 / 80W-90': 'Budget Mineral Oil 10W-40 / 80W-90',
  'Halpa markettiöljy — suojaa heikosti kovassa rasituksessa ja palaa nopeasti.':
    'Cheap budget oil — weak protection under heavy load and degrades fast.',
  'ProSynth 5W-40 / 75W-90': 'ProSynth 5W-40 / 75W-90',
  'Laadukas synteettinen katuöljy — tasapainoinen suoja ja hyvä kesto.':
    'Quality synthetic street oil — balanced protection and good longevity.',
  'Esteri-Race 10W-60 / Heavy ShockProof': 'Ester-Race 10W-60 / Heavy ShockProof',
  'Täyssynteettinen kilpaöljy — huippusuoja ylikuumenemista, kulumista ja laakerivaurioita vastaan!':
    'Full-synthetic race oil — maximum protection against heat, wear, and bearing failure!',
  'Kera-X1 / ÄrVeeÄs-Suoja Pro (Keraaminen käsittely)': 'Kera-X1 / ÄrVeeÄs Pro (Ceramic Treatment)',
  'Keraaminen kitkanvähennys- ja metallipintakäsittely. Suojaa kulumiselta ja laakerivaurioilta 8 kisan ajan!':
    'Ceramic anti-friction metal treatment. Protects against wear and bearing damage for 8 races!',

  // ================= ENGINE SWAPS =================
  'Volkkari 1.9 TDI PD150 Superturbo-Diesel': 'Volkkari 1.9 TDI PD150 Superturbo Diesel',
  'Pumppusuutin-TDI kestää järjettömiä vääntöjä ja puskee kunnon mustaa voimasavua!':
    'Pumpe-Düse TDI handles absurd torque and rolls thick black diesel smoke!',
  'Volle B230FT Punalohko Turbo': 'Volle B230FT Redblock Turbo',
  'Ruotsalaista valurautaa — kestää melkein mitä vain ja mahtuu pieniinkin koreihin.':
    'Swedish cast iron — virtually indestructible and fits compact engine bays.',
  'Hontsa K20A Type-R V-Tekki': 'Hontsa K20A Type-R V-Tekki',
  'Kevyt alumiininen 8800 rpm kierroskone! Täydellinen kevyisiin koreihin.':
    'Lightweight aluminum 8,800 rpm screamer! Perfect for light chassis.',
  'Mersu OM606 3.0L Superturbo-Diesel': 'Mersu OM606 3.0L Superturbo Diesel',
  'Suomen kuuluisin Superturbo-diesel! 7mm Mynä-pumpulla täysi mustan savun voimalaitos.':
    'Finland’s most famous Superturbo diesel! Absolute torque monster with a 7mm pump.',
  'Bemari M50B25 Suorakutonen Turbo': 'Bemari M50B25 Inline-6 Turbo',
  'Lahden katuiltojen klassikko — valurautalohko ja upea kuusisylinterinen laulu.':
    'Street racing classic — iron block and glorious inline-six soundtrack.',
  'Tojota 2JZ-GTE Tuplaturbo I6': 'Tojota 2JZ-GTE Twin-Turbo I6',
  'Legendaarinen 3.0L 2JZ-GTE — vakioalakerralla hurjat tehot ja jäätävä kestävyys!':
    'Legendary 3.0L 2JZ-GTE — massive power and bulletproof durability even on stock internals!',
  'Letukka LS3 6.2L V8': 'Letukka LS3 6.2L V8',
  'Kompakti alumiini-V8 jättimäisellä alaväännöllä. Kaikkien swap-rakentajien unelma!':
    'Compact aluminum V8 with huge low-end torque. Every swap builder’s dream!',
  'Kumminssi 5.9L 12V Turbodiesel': 'Kumminssi 5.9L 12V Turbodiesel',
  '1180 Nm kuorma-autodiesel! Peittää koko Vesivehmaan kiitotien paksulla mustalla voimasavulla!':
    '1,180 Nm heavy-duty truck diesel! Blankets the entire strip in thick black smoke!',
  'Totke Helvetinkissa 6.2L Remmiahdettu V8': 'Totke Helvetinkissa 6.2L Supercharged V8',
  '717 hv mekaanisesti ahdettu jenkkihirviö — vaatii tilavan konehuoneen.':
    '717 hp supercharged American monster — requires a spacious engine bay.',
  'Pro Mod 526 cid Billet Hemppa V8': 'Pro Mod 526 cid Billet Hemppa V8',
  'Täysiverinen billet-alumiininen kiihdytys-Hemppa! Vain isoihin takaveto- ja drag-koreihin.':
    'Full billet-aluminum drag Hemppa! Large RWD and drag chassis only.',

  // ================= DIVISIONS =================
  '5. Divisioona — Katuautot': 'Division 5 — Street Cars',
  '5. Div': 'Div 5',
  'Lahden ilta-ajojen aloitusluokka. Ladoja, Deksuja ja ensimmäisiä virityksiä.':
    'Entry-level street class. Classic beaters, compact RWDs, and first-time builds.',
  '4. Divisioona — Virikatu': 'Division 4 — Tuned Street',
  '4. Div': 'Div 4',
  'Turbot viheltävät ja semisliksit savuavat Vesivehmaan pääsuoralla.':
    'Turbos spooling and semi-slicks smoking down the Vesivehmaa main straight.',
  '3. Divisioona — Street Race': 'Division 3 — Street Race',
  '3. Div': 'Div 3',
  'Päijät-Hämeen nopeimmat katuautot. Alle 12 sekunnin vedot alkavat olla arkipäivää.':
    'The fastest street cars in the region. Sub-12-second passes are the norm here.',
  '2. Divisioona — Outlaw Street': 'Division 2 — Outlaw Street',
  '2. Div': 'Div 2',
  'Lasikuitukorit, drag-sliksit ja isot ahtimet. Vakio-osat sulavat täällä.':
    'Fiberglass panels, drag slicks, and massive turbos. Stock parts melt here.',
  '1. Divisioona — Pro Mod': 'Division 1 — Pro Mod',
  '1. Div': 'Div 1',
  'Putkirunkohirviöiden taistelutanner. Kiitotie kapenee silmissä.':
    'Battleground of tube-chassis monsters. The runway narrows in the blink of an eye.',
  'Top Fuel SM — Kuninkuusluokka': 'Top Fuel Championship — Premier Class',
  'Suomen nopeimmat nitrometaanidragsterit Vesivehmaan finaaliviikonlopussa.':
    'Finland’s fastest nitromethane dragsters fighting for the ultimate crown.',
};

const COUNTRY_EN: Record<string, string> = {
  Japani: 'Japanese',
  Saksa: 'German',
  USA: 'American',
  Ruotsi: 'Swedish',
  Italia: 'Italian',
  Ranska: 'French',
  'Iso-Britannia': 'British',
  Neuvostoliitto: 'Soviet',
  'Etelä-Korea': 'Korean',
  Kiina: 'Chinese',
};

const ENGINE_EN: Record<string, string> = {
  i4: 'Inline-4',
  i5: 'Inline-5',
  i6: 'Inline-6',
  v6: 'V6',
  v8: 'V8',
  v10: 'V10',
  v12: 'V12',
  boxer: 'Boxer',
  rotary: 'Rotary',
  electric: 'Electric EV',
  topfuel: 'Top Fuel Nitro V8',
};

/** Generate clean, natural English car description for any of the 270 car models */
export function getLocalizedCarDescription(model: CarModel, lang: 'fi' | 'en'): string {
  if (lang !== 'en') return model.description;
  const country = COUNTRY_EN[model.country] ?? model.country;
  const eng = ENGINE_EN[model.engineType] ?? model.engineType.toUpperCase();
  const boost = model.defaultInduction && model.defaultInduction !== 'na' ? ' turbocharged' : '';
  const era =
    model.year < 1980
      ? 'classic'
      : model.year < 1995
        ? 'retro'
        : model.year < 2010
          ? 'modern classic'
          : 'modern';
  const tierFlavor =
    model.engineType === 'electric'
      ? 'Instant electric torque off the line.'
      : model.engineType === 'topfuel'
        ? 'Nitromethane dragster built for record-shattering 402 m runs.'
        : model.tier === 4
          ? 'Exotic high-performance machine engineered for the top divisions.'
          : model.tier === 3
            ? 'Serious performance platform with huge tuning potential.'
            : model.tier === 2
              ? 'Popular street-tuning favorite ready for boost and slicks.'
              : 'Lightweight budget build with plenty of room to upgrade.';
  return `${model.year} ${country} ${era} ${model.drivetrain} (${eng}${boost}, ${model.baseHp} hp, ${model.baseWeightKg} kg). ${tierFlavor}`;
}
