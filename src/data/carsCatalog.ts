import {
  CarCountry,
  CarDecade,
  CarModel,
  Drivetrain,
  EngineType,
  ForcedInductionId,
} from '../types';

type RawCarTuple = [
  id: string,
  name: string,
  year: number,
  country: CarCountry,
  tier: 1 | 2 | 3 | 4,
  price: number,
  engineType: EngineType,
  drivetrain: Drivetrain,
  baseHp: number,
  baseTorqueNm: number,
  baseWeightKg: number,
  baseGrip: number,
  redlineRpm: number,
  gears: number,
  bodyStyle: CarModel['bodyStyle'],
  defaultColor: string,
  description: string,
  defaultInduction?: ForcedInductionId,
  requiresNitro?: boolean,
  importOnly?: boolean,
];

const RAW_200_CARS: RawCarTuple[] = [
  // ===================== JAPANI (50) =====================
  ['datsun_100a', "Tatsuni 100A ('74)", 1974, 'Japani', 1, 1250, 'i4', 'FWD', 53, 77, 690, 0.76, 6500, 4, 'hatchback', '#d97706', 'Höyhenenkevyt pikkupommi — virityksellä täysi ohjus!'],
  ['toyota_starlet_kp61', "Tojota Tähtönen KP61 ('81)", 1981, 'Japani', 1, 1900, 'i4', 'RWD', 65, 90, 730, 0.80, 6600, 4, 'hatchback', '#e2e8f0', 'Takavetoinen taskuraketti suoraan Lahden pikkuteiltä.'],
  ['corolla_dx', "Tojota Korolla DX ('82)", 1982, 'Japani', 1, 2450, 'i4', 'RWD', 78, 108, 905, 0.82, 6800, 5, 'boxy_sedan', '#dc2626', 'Kevyt takaveto-Deksu, Launeen parkkiksen ikoni.'],
  ['datsun_sunny_120y', "Tatsuni Sunnari 120Y ('77)", 1977, 'Japani', 1, 1750, 'i4', 'RWD', 69, 95, 810, 0.78, 6400, 4, 'coupe', '#d6c3a5', 'Luotettava 70-luvun takaveto-Tatsuni.'],
  ['honda_civic_ef', "Hontsa Sivikki 1.6i-16 ('89)", 1989, 'Japani', 1, 2850, 'i4', 'FWD', 130, 144, 925, 0.85, 7600, 5, 'hatchback', '#dc2626', 'Kevyt ja kierrosherkkä 80-luvun hot hatch.'],
  ['suzuki_swift_gti', "Susuki Swift GTi ('91)", 1991, 'Japani', 1, 2600, 'i4', 'FWD', 101, 113, 790, 0.84, 7800, 5, 'hatchback', '#2563eb', '790 kiloa ja 7800 rpm — kirkuu kuin moottoripyörä!'],
  ['mazda_323_gtx', "Matsa 323 GT-X Turbo ('88)", 1988, 'Japani', 2, 5200, 'i4', 'AWD', 150, 195, 1140, 1.06, 7000, 5, 'hatchback', '#e2e8f0', 'Harvinainen nelivetoinen 80-luvun rallisleeperi.', 'turbo_street'],
  ['toyota_ae86', "Tojota Korolla GT AE86 ('85)", 1985, 'Japani', 2, 7400, 'i4', 'RWD', 124, 145, 950, 0.90, 7800, 5, 'coupe', '#e2e8f0', '4A-GE huutaa 7800 rpm! Touge- ja katuajon legenda.'],
  ['nissan_bluebird_sss', "Tatsuni Bluebird 1800 SSS ('72)", 1972, 'Japani', 1, 2950, 'i4', 'RWD', 105, 142, 980, 0.82, 6500, 4, 'boxy_sedan', '#15803d', 'Klassinen 510-korinen ralliklassikko.'],
  ['toyota_carina_ta12', "Tojota Carina TA12 ('75)", 1975, 'Japani', 1, 2300, 'i4', 'RWD', 86, 122, 950, 0.80, 6200, 4, 'boxy_sedan', '#0d9488', '70-luvun perheauto, josta saa häijyn sleeperin.'],
  ['toyota_hiace_sleeper', "Tojota Hiasse 2.4D ('94)", 1994, 'Japani', 1, 2900, 'i4', 'RWD', 83, 165, 1620, 0.78, 4800, 5, 'van', '#e2e8f0', 'Suomen raksamiesten legenda — isolla turbolla shokeeraa kiitotiellä!'],
  ['honda_crx_vtec', "Hontsa CRX 1.6i-VT ('91)", 1991, 'Japani', 2, 5800, 'i4', 'FWD', 150, 144, 1010, 0.91, 8200, 5, 'coupe', '#dc2626', 'B16A1 V-Tekki potkaisee 5500 kierroksessa!'],
  ['honda_civic_eg6', "Hontsa Sivikki EG6 VTi ('93)", 1993, 'Japani', 2, 6400, 'i4', 'FWD', 160, 150, 1050, 0.92, 8400, 5, 'hatchback', '#1e293b', 'Kevyt V-Tekki-pommi, joka rakastaa kierroksia.'],
  ['honda_integra_dc2', "Hontsa Intekra Type R DC2 ('98)", 1998, 'Japani', 2, 11800, 'i4', 'FWD', 190, 178, 1125, 0.99, 8600, 5, 'jdm_coupe', '#e2e8f0', 'Yksi maailman parhaista etuvetokoneista — 8600 rpm!'],
  ['honda_s2000', "Hontsa S2000 AP1 ('00)", 2000, 'Japani', 3, 16900, 'i4', 'RWD', 240, 208, 1260, 1.04, 9000, 6, 'jdm_coupe', '#dc2626', 'F20C kiertää uskomattomat 9000 kierrosta!'],
  ['honda_nsx_na1', "Hontsa NSX ('92)", 1992, 'Japani', 3, 36500, 'v6', 'RWD', 274, 284, 1370, 1.14, 8000, 5, 'supercar', '#dc2626', 'Keskimoottorinen japanilainen superauto.'],
  ['mazda_mx5_na', "Matsa MX-5 Miatta ('91)", 1991, 'Japani', 1, 3400, 'i4', 'RWD', 116, 135, 955, 0.90, 7200, 5, 'coupe', '#dc2626', 'Kevyt avoauto luukkulampuilla — helppo turbottaa!'],
  ['mazda_rx3', "Matsa RX-3 Savanna ('74)", 1974, 'Japani', 2, 7900, 'rotary', 'RWD', 130, 162, 910, 0.88, 8000, 5, 'coupe', '#ea580c', 'Klassinen 70-luvun wankel-dragsterin aihio.'],
  ['mazda_rx7_fb', "Matsa RX-7 FB ('83)", 1983, 'Japani', 2, 5600, 'rotary', 'RWD', 135, 180, 1080, 0.90, 7800, 5, 'jdm_coupe', '#d97706', 'Ensimmäisen polven wankel-sportti.'],
  ['mazda_rx7_fc', "Matsa RX-7 Turbo II ('88)", 1988, 'Japani', 2, 8400, 'rotary', 'RWD', 205, 265, 1250, 0.95, 8200, 5, 'jdm_coupe', '#e2e8f0', '13B-wankel sylkee liekkejä kuin lohikäärme!', 'turbo_street'],
  ['mazda_rx7_fd', "Matsa RX-7 FD3S ('94)", 1994, 'Japani', 3, 24500, 'rotary', 'RWD', 255, 294, 1280, 1.07, 8400, 5, 'jdm_coupe', '#dc2626', 'Tuplaturbo-wankel ja upea muotoilu.', 'turbo_street'],
  ['mazda_rx8', "Matsa RX-8 ('04)", 2004, 'Japani', 2, 9600, 'rotary', 'RWD', 231, 211, 1360, 0.98, 9000, 6, 'jdm_coupe', '#2563eb', 'Renesis-wankel kiertää 9000 rpm!'],
  ['datsun_240z', "Tatsuni 240Z ('71)", 1971, 'Japani', 2, 9800, 'i6', 'RWD', 151, 198, 1045, 0.91, 7000, 5, 'coupe', '#ea580c', 'Ikoninen Fairlady Z — kevyt ja tyylikäs.'],
  ['nissan_200sx', "Nissani 200SX S13 ('93)", 1993, 'Japani', 2, 11200, 'i4', 'RWD', 215, 275, 1210, 0.97, 7400, 5, 'jdm_coupe', '#dc2626', 'S13-koppa ja kiukkuinen turbomoottori.', 'turbo_street'],
  ['nissan_s14_silvia', "Nissani 200SX S14a ('97)", 1997, 'Japani', 2, 13400, 'i4', 'RWD', 220, 275, 1275, 1.00, 7500, 5, 'jdm_coupe', '#15803d', 'SR20DET ja ärhäkkä Kouki-keula.', 'turbo_street'],
  ['nissan_s15_specr', "Nissani Silmu S15 Spec-R ('00)", 2000, 'Japani', 3, 18900, 'i4', 'RWD', 250, 275, 1240, 1.04, 7600, 6, 'jdm_coupe', '#2563eb', '6-vaihteinen JDM-unelma.', 'turbo_street'],
  ['nissan_300zx_tt', "Nissani 300ZX Twin Turbo ('93)", 1993, 'Japani', 3, 16500, 'v6', 'RWD', 300, 384, 1570, 1.03, 7200, 5, 'jdm_coupe', '#1e293b', 'VG30DETT-tuplaturbo V6!', 'turbo_street'],
  ['nissan_350z', "Nissani 350Z ('04)", 2004, 'Japani', 2, 14200, 'v6', 'RWD', 280, 363, 1525, 1.02, 7000, 6, 'jdm_coupe', '#ea580c', 'Vääntävä 3.5-litrainen V6-sportti.'],
  ['nissan_370z', "Nissani 370Z ('10)", 2010, 'Japani', 3, 19500, 'v6', 'RWD', 332, 366, 1495, 1.06, 7500, 6, 'jdm_coupe', '#e2e8f0', 'Terävä VQ37 ja lyhyt akseliväli.'],
  ['nissan_pulsar_gtir', "Nissani Sunnari GTI-R ('92)", 1992, 'Japani', 2, 10800, 'i4', 'AWD', 220, 267, 1220, 1.15, 7500, 5, 'hatchback', '#1e293b', 'Pikku-Godzilla! Konepellin skooppi ja nelivetolähtö.', 'turbo_street'],
  ['skyline_gtr_r32', "Nissani Taivaslinja GT-R R32 ('91)", 1991, 'Japani', 3, 27500, 'i6', 'AWD', 315, 390, 1430, 1.26, 8200, 5, 'jdm_coupe', '#1e293b', 'Godzilla! RB26DETT ja ATTESA-neliveto.', 'turbo_street'],
  ['skyline_gtr_r33', "Nissani Taivaslinja GT-R R33 ('96)", 1996, 'Japani', 3, 29500, 'i6', 'AWD', 325, 405, 1530, 1.27, 8200, 5, 'jdm_coupe', '#7c3aed', 'Midnight Purple -legenda suorille.', 'turbo_street'],
  ['skyline_gtr_r34', "Nissani Taivaslinja GT-R R34 ('99)", 1999, 'Japani', 3, 39500, 'i6', 'AWD', 340, 420, 1540, 1.30, 8200, 6, 'jdm_coupe', '#2563eb', 'Bayside Blue R34 — JDM-kuninkuutta!', 'turbo_street'],
  ['nissan_gtr_r35', "Nissani GT-R R35 ('10)", 2010, 'Japani', 4, 58000, 'v6', 'AWD', 485, 588, 1740, 1.38, 7200, 6, 'supercar', '#e2e8f0', 'VR38DETT tuplaturbo ja tappava nelivetolähtö.', 'turbo_race'],
  ['toyota_celica_gt4', "Tojota Selikka GT-Four ST205 ('95)", 1995, 'Japani', 2, 13800, 'i4', 'AWD', 242, 302, 1390, 1.18, 7200, 5, 'jdm_coupe', '#e2e8f0', '3S-GTE ralliklassikko nelivedolla.', 'turbo_street'],
  ['toyota_mr2_turbo', "Tojota MR2 Turbo SW20 ('93)", 1993, 'Japani', 2, 12600, 'i4', 'RWD', 225, 290, 1245, 1.06, 7200, 5, 'supercar', '#dc2626', 'Keskimoottori tuo mahtavan lähtöpidon!', 'turbo_street'],
  ['toyota_chaser_jzx100', "Tojota Tseiseri Tourer V ('98)", 1998, 'Japani', 3, 17900, 'i6', 'RWD', 280, 378, 1470, 1.04, 7400, 5, 'boxy_sedan', '#e2e8f0', '1JZ-GTE neliovisena sleeperinä!', 'turbo_street'],
  ['toyota_supra_mk3', "Tojota Suppa Mk3 Turbo ('89)", 1989, 'Japani', 2, 9200, 'i6', 'RWD', 238, 344, 1590, 0.96, 6800, 5, 'jdm_coupe', '#dc2626', '7M-GTE luukkulampuilla ja isolla potentiaalilla.', 'turbo_street'],
  ['toyota_supra_mk4', "Tojota Suppa Mk4 ('95)", 1995, 'Japani', 3, 31000, 'i6', 'RWD', 330, 440, 1490, 1.08, 7600, 6, 'jdm_coupe', '#e2e8f0', '2JZ-GTE — Vesivehmaan kiitotie käy lyhyeksi!', 'turbo_street'],
  ['toyota_soarer_tt', "Tojota Sooreri 2.5GT-T ('94)", 1994, 'Japani', 2, 11900, 'i6', 'RWD', 280, 363, 1560, 1.00, 7400, 5, 'coupe', '#15803d', 'Tyylikäs GT-koppa 1JZ-tuplaturbolla.', 'turbo_street'],
  ['lexus_is200', "Leksu IS200 ('00)", 2000, 'Japani', 2, 6200, 'i6', 'RWD', 155, 195, 1385, 0.94, 6800, 6, 'boxy_sedan', '#2563eb', '6-vaihteinen takaveto, kaipaa vain ahdinta!'],
  ['subaru_legacy_rs', "Subbe Lekasi 2.0 Turbo ('92)", 1992, 'Japani', 2, 8900, 'boxer', 'AWD', 200, 260, 1370, 1.15, 7000, 5, 'wagon', '#2563eb', 'Farmari-Subbe, joka jättää urheiluautot viivalle.', 'turbo_street'],
  ['subaru_impreza_sti', "Subbe Imppu WRX STI ('98)", 1998, 'Japani', 3, 19800, 'boxer', 'AWD', 280, 353, 1270, 1.22, 7900, 5, 'rally_sedan', '#2563eb', 'Bokserin murina, kultavanteet ja nelivetolähtö!', 'turbo_street'],
  ['subaru_sti_blobeye', "Subbe Imppu STI ('04)", 2004, 'Japani', 3, 22400, 'boxer', 'AWD', 265, 343, 1470, 1.24, 7800, 6, 'rally_sedan', '#2563eb', '6-vaihteinen DCCD-laatikko kestää rajut lähdöt.', 'turbo_street'],
  ['subaru_forester_xt', "Subbe Metsuri STI ('05)", 2005, 'Japani', 3, 18400, 'boxer', 'AWD', 265, 378, 1500, 1.20, 7200, 6, 'wagon', '#1e293b', 'Kulmikas perhemaasturi, joka syö sportteja aamupalaksi.', 'turbo_street'],
  ['mitsubishi_galant_vr4', "Mitsu Kalantti VR-4 ('91)", 1991, 'Japani', 2, 10500, 'i4', 'AWD', 240, 304, 1410, 1.16, 7200, 5, 'boxy_sedan', '#e2e8f0', 'Evon isoveli 4G63-turbolla ja nelivedolla.', 'turbo_street'],
  ['mitsubishi_evo3', "Mitsu Lansseri Evo III ('95)", 1995, 'Japani', 3, 17800, 'i4', 'AWD', 270, 309, 1260, 1.22, 7500, 5, 'rally_sedan', '#d97706', 'Kevyt ja raaka 90-luvun rallitykki.', 'turbo_street'],
  ['mitsubishi_evo6', "Mitsu Lansseri Evo VI ('99)", 1999, 'Japani', 3, 21500, 'i4', 'AWD', 280, 373, 1350, 1.24, 7600, 5, 'rally_sedan', '#e2e8f0', 'Tommi Mäkinen -henkinen 4G63-peto!', 'turbo_street'],
  ['mitsubishi_evo9', "Mitsu Lansseri Evo IX ('06)", 2006, 'Japani', 3, 26800, 'i4', 'AWD', 280, 355, 1465, 1.27, 7600, 6, 'rally_sedan', '#dc2626', 'MIVEC-4G63 — rakentajien ehdoton suosikki.', 'turbo_street'],
  ['mitsubishi_3000gt', "Mitsu 3000GT VR-4 ('94)", 1994, 'Japani', 3, 18200, 'v6', 'AWD', 320, 427, 1710, 1.22, 7200, 6, 'jdm_coupe', '#dc2626', 'Tuplaturbo V6 ja neliveto 90-luvun tekniikalla.', 'turbo_street'],

  // ===================== SAKSA (45) =====================
  ['vw_beetle_68', "Volkkari Kuplis 1300 ('68)", 1968, 'Saksa', 1, 1450, 'boxer', 'RWD', 44, 88, 820, 0.80, 5200, 4, 'hatchback', '#d6c3a5', 'Ilmajäähdytteinen klassikko — kevyt kuin höyhen!'],
  ['opel_kadett_c', "Ooppeli Kadetti C Coupé ('77)", 1977, 'Saksa', 1, 2400, 'i4', 'RWD', 75, 115, 845, 0.83, 6400, 4, 'coupe', '#d97706', 'C-Kadetti! Kevyt takaveto-Ooppeli.'],
  ['opel_ascona_b', "Ooppeli Askoona B 2.0S ('78)", 1978, 'Saksa', 1, 2750, 'i4', 'RWD', 100, 152, 980, 0.84, 6400, 4, 'boxy_sedan', '#ea580c', 'Klassinen takaveto-Ooppeli sorateiltä kiitotielle.'],
  ['opel_manta_b', "Ooppeli Mantta B GSi ('85)", 1985, 'Saksa', 1, 3450, 'i4', 'RWD', 110, 162, 1020, 0.86, 6500, 5, 'coupe', '#dc2626', '80-luvun amis-ikoni pitkällä konepellillä.'],
  ['opel_omega_3000', "Ooppeli Oomega 3000 24V ('91)", 1991, 'Saksa', 2, 6500, 'i6', 'RWD', 204, 270, 1450, 0.93, 6800, 5, 'boxy_sedan', '#1e293b', 'Suora kutonen ja takaveto isossa korissa.'],
  ['opel_lotus_omega', "Lootus Oomega ('92)", 1992, 'Saksa', 3, 28500, 'i6', 'RWD', 377, 568, 1655, 1.07, 6800, 6, 'boxy_sedan', '#15803d', '90-luvun pelätyin neliovinen tuplaturbo-sedan!', 'turbo_street'],
  ['opel_calibra_turbo', "Ooppeli Kalibra 4x4 Turbo ('94)", 1994, 'Saksa', 2, 8600, 'i4', 'AWD', 204, 280, 1380, 1.14, 7000, 6, 'coupe', '#2563eb', 'C20LET-turbo, 6 vaihdetta ja neliveto!', 'turbo_street'],
  ['vw_golf_mk1_gti', "Volkkari Rolf Mk1 GTI ('82)", 1982, 'Saksa', 1, 2900, 'i4', 'FWD', 112, 153, 840, 0.85, 6800, 5, 'hatchback', '#e2e8f0', 'Alkuperäinen GTI — vain 840 kiloa!'],
  ['vw_golf_mk2', "Volkkari Rolf Mk2 GTI 16V ('87)", 1987, 'Saksa', 1, 3100, 'i4', 'FWD', 139, 168, 960, 0.86, 7200, 5, 'hatchback', '#dc2626', 'Punainen raita maskissa ja 16V-kierroskone.'],
  ['vw_corrado_vr6', "Volkkari Koraado VR6 ('93)", 1993, 'Saksa', 2, 7400, 'v6', 'FWD', 190, 245, 1210, 0.94, 6800, 5, 'coupe', '#7c3aed', 'VR6:n upea soundi ja sähköinen takaspoileri!'],
  ['vw_golf_r32', "Volkkari Rolf IV R32 ('03)", 2003, 'Saksa', 3, 14800, 'v6', 'AWD', 241, 320, 1475, 1.18, 6800, 6, 'hatchback', '#2563eb', 'VR6 + 4Motion neliveto — mahtava turbotusaihio!'],
  ['vw_transporter_t3', "Volkkari Portteri T3 ('86)", 1986, 'Saksa', 1, 2100, 'boxer', 'RWD', 78, 140, 1480, 0.80, 5200, 4, 'van', '#0d9488', 'Takamoottorinen pakettiauto — kukaan ei odota tämän voittavan!'],
  ['ford_escort_mk1', "Voorti Eskortti Mk1 Mexico ('73)", 1973, 'Saksa', 1, 3400, 'i4', 'RWD', 86, 125, 830, 0.85, 6600, 4, 'coupe', '#d97706', 'Koiranluu-Eskortti suoraan 70-luvun rallipoluilta.'],
  ['ford_escort_mk2', "Voorti Eskortti Mk2 RS2000 ('77)", 1977, 'Saksa', 2, 4900, 'i4', 'RWD', 118, 165, 890, 0.89, 7000, 5, 'coupe', '#e2e8f0', 'Välikoppa-Esko! Kevyt ja legendaarinen aihio.'],
  ['ford_taunus_v6', "Voorti Taunari 2.3 V6 ('79)", 1979, 'Saksa', 1, 2650, 'v6', 'RWD', 114, 176, 1110, 0.83, 6000, 4, 'boxy_sedan', '#15803d', 'Cologne-V6 murisee pehmeästi Lahden illassa.'],
  ['ford_sierra_cosworth', "Voorti Sierain RS Cosworth ('87)", 1987, 'Saksa', 3, 17200, 'i4', 'RWD', 204, 277, 1220, 1.04, 7000, 5, 'coupe', '#e2e8f0', 'Jättimäinen valaanpyrstösiipi ja YB-turbo!', 'turbo_street'],
  ['ford_escort_cosworth', "Voorti Eskortti RS Cosworth ('93)", 1993, 'Saksa', 3, 23500, 'i4', 'AWD', 227, 304, 1275, 1.24, 7200, 5, 'hatchback', '#2563eb', 'Tuplasiipi ja nelivetoinen Cosworth-turbo!', 'turbo_street'],
  ['ford_capri_28i', "Voorti Kapri 2.8i ('83)", 1983, 'Saksa', 2, 6900, 'v6', 'RWD', 160, 216, 1190, 0.90, 6200, 5, 'coupe', '#dc2626', 'Euroopan Musti pitkällä nokalla.'],
  ['bmw_2002_turbo', "Bemari 2002 Turbo ('74)", 1974, 'Saksa', 2, 9500, 'i4', 'RWD', 170, 240, 1080, 0.92, 6800, 4, 'coupe', '#e2e8f0', 'Euroopan ensimmäinen sarjatuotantoturbo!', 'turbo_street'],
  ['bmw_e21_323i', "Bemari E21 323i ('81)", 1981, 'Saksa', 2, 5400, 'i6', 'RWD', 143, 190, 1135, 0.89, 6500, 5, 'coupe', '#0d9488', 'Tuplaputket ja kevyt hainkeula.'],
  ['bmw_e28_m5', "Bemari E28 M5 ('86)", 1986, 'Saksa', 3, 18800, 'i6', 'RWD', 286, 340, 1430, 1.02, 7000, 5, 'boxy_sedan', '#1e293b', 'Alkuperäinen super-sedan käsin kootulla M88-koneella.'],
  ['bmw_e30_325i', "Bemari E30 325i ('89)", 1989, 'Saksa', 2, 6800, 'i6', 'RWD', 170, 222, 1180, 0.94, 7000, 5, 'coupe', '#1e293b', 'Suora kutonen laulaa Sopenkorven yössä.'],
  ['bmw_e30_m3', "Bemari E30 M3 ('88)", 1988, 'Saksa', 3, 19500, 'i4', 'RWD', 200, 240, 1200, 1.05, 7600, 5, 'coupe', '#dc2626', 'Levitetyt lokasuojat ja DTM-legenda S14.'],
  ['bmw_e34_m5', "Bemari E34 M5 3.8 ('93)", 1993, 'Saksa', 3, 21200, 'i6', 'RWD', 340, 400, 1650, 1.04, 7400, 5, 'boxy_sedan', '#7c3aed', 'Viimeinen käsin koottu suora kutonen M5!'],
  ['bmw_e36_m3', "Bemari E36 M3 3.2 ('95)", 1995, 'Saksa', 3, 18500, 'i6', 'RWD', 321, 350, 1460, 1.05, 7600, 6, 'coupe', '#d97706', 'Korkealle kiertävä S50-suorakutonen.'],
  ['bmw_e39_m5', "Bemari E39 M5 ('00)", 2000, 'Saksa', 3, 24900, 'v8', 'RWD', 400, 500, 1795, 1.08, 7000, 6, 'boxy_sedan', '#2563eb', '400 hv vapaastihengittävä V8 pukupäällä!'],
  ['bmw_e46_m3', "Bemari E46 M3 ('03)", 2003, 'Saksa', 3, 25500, 'i6', 'RWD', 343, 365, 1545, 1.09, 8000, 6, 'coupe', '#e2e8f0', 'S54-koneen metallinen rääkäisy 8000 kierroksessa.'],
  ['bmw_e60_m5', "Bemari E60 M5 V10 ('06)", 2006, 'Saksa', 4, 41000, 'v10', 'RWD', 507, 520, 1830, 1.12, 8250, 6, 'boxy_sedan', '#1e293b', 'F1-henkinen 5.0-litrainen V10!'],
  ['bmw_m3_e92', "Bemari E92 M3 V8 ('09)", 2009, 'Saksa', 3, 33500, 'v8', 'RWD', 420, 400, 1655, 1.12, 8400, 6, 'coupe', '#e2e8f0', '8400 rpm kiertävä V8-coupe!'],
  ['mercedes_w123_300td', "Mersu W123 300D ('82)", 1982, 'Saksa', 1, 2800, 'i5', 'RWD', 125, 250, 1510, 0.82, 5000, 4, 'boxy_sedan', '#d6c3a5', 'OM617-superturboaihio — savuttaa ja kulkee!'],
  ['mercedes_190e', "Mersu 190E 2.5-16 ('90)", 1990, 'Saksa', 2, 10200, 'i4', 'RWD', 204, 240, 1300, 0.96, 7400, 5, 'boxy_sedan', '#1e293b', 'Cosworth-kantinen DTM-legenda!'],
  ['mercedes_500e', "Mersu 500E W124 ('92)", 1992, 'Saksa', 3, 22900, 'v8', 'RWD', 326, 480, 1710, 1.03, 6400, 4, 'boxy_sedan', '#1e293b', 'Porschen tehtaalla koottu V8-taksi!'],
  ['mercedes_c36_amg', "Mersu C36 Ämgee ('95)", 1995, 'Saksa', 3, 15400, 'i6', 'RWD', 280, 385, 1560, 1.01, 6800, 5, 'boxy_sedan', '#e2e8f0', 'Ensimmäinen virallinen Ämgee-Mersu.'],
  ['mercedes_e55_amg', "Mersu E55 Ämgee ('04)", 2004, 'Saksa', 4, 34500, 'v8', 'RWD', 476, 700, 1835, 1.12, 6500, 5, 'boxy_sedan', '#1e293b', 'Mekaanisesti ahdettu 700 Nm V8-ohjus!', 'supercharger'],
  ['mercedes_c63_amg', "Mersu C63 Ämgee ('09)", 2009, 'Saksa', 4, 42500, 'v8', 'RWD', 457, 600, 1730, 1.14, 7200, 6, 'boxy_sedan', '#e2e8f0', '6.2-litrainen vapaastihengittävä ukkosmyrsky!'],
  ['audi_ur_quattro', "Aatu Ur-Kvattro ('84)", 1984, 'Saksa', 3, 17500, 'i5', 'AWD', 200, 285, 1300, 1.18, 6800, 5, 'coupe', '#dc2626', 'B-ryhmän katuikoni viisisylinterisellä laululla!', 'turbo_street'],
  ['audi_s2_coupe', "Aatu S2 Coupé Kvattro ('92)", 1992, 'Saksa', 3, 15800, 'i5', 'AWD', 230, 350, 1420, 1.18, 7200, 6, 'coupe', '#2563eb', '20V-turbo ja Kvattro — lähtee kuin luoti!', 'turbo_street'],
  ['audi_rs2_avant', "Aatu RS2 Avant ('94)", 1994, 'Saksa', 3, 26500, 'i5', 'AWD', 315, 410, 1595, 1.24, 7400, 6, 'wagon', '#2563eb', 'Porschen virittämä sininen perhefarmari!', 'turbo_street'],
  ['audi_s4_b5', "Aatu S4 B5 Biturbo ('00)", 2000, 'Saksa', 3, 16900, 'v6', 'AWD', 265, 400, 1540, 1.22, 7000, 6, 'wagon', '#d97706', '2.7 Biturbo Kvattro — softalla ja isoilla ahtimilla raketti!', 'turbo_street'],
  ['audi_rs4_b7', "Aatu RS4 B7 V8 ('07)", 2007, 'Saksa', 3, 32000, 'v8', 'AWD', 420, 430, 1680, 1.26, 8250, 6, 'boxy_sedan', '#dc2626', '8250 rpm V8 ja neliveto.'],
  ['audi_r8_v10', "Aatu R8 V10 Kvattro ('10)", 2010, 'Saksa', 4, 62000, 'v10', 'AWD', 525, 530, 1620, 1.36, 8700, 6, 'supercar', '#e2e8f0', 'Keskimoottori-V10 ja Kvattro-pito.'],
  ['porsche_944_turbo', "Porsse 944 Turbo ('88)", 1988, 'Saksa', 2, 13200, 'i4', 'RWD', 250, 350, 1350, 1.03, 6600, 5, 'jdm_coupe', '#dc2626', 'Tasapainoinen etumoottori-Porsse turbolla.', 'turbo_street'],
  ['porsche_911_rs73', "Porsse 911 Karrera RS 2.7 ('73)", 1973, 'Saksa', 3, 27000, 'boxer', 'RWD', 210, 255, 975, 1.10, 7300, 5, 'supercar', '#e2e8f0', 'Ankanpyrstö ja alle tonnin paino!'],
  ['porsche_911_turbo', "Porsse 911 Turbo 964 ('91)", 1991, 'Saksa', 3, 38500, 'boxer', 'RWD', 360, 520, 1420, 1.20, 7000, 5, 'supercar', '#dc2626', 'Takamoottorinen leskentekijä jäätävällä lähdöllä!', 'turbo_street'],
  ['porsche_997_turbo', "Porsse 911 Turbo 997 ('08)", 2008, 'Saksa', 4, 59500, 'boxer', 'AWD', 480, 620, 1585, 1.38, 7000, 6, 'supercar', '#d97706', 'Nelivetoinen tuplaturbo-911 — 10 sekunnin vakioauto!', 'turbo_race'],

  // ===================== USA (45) =====================
  ['chevy_belair_55', "Letukka Bel Air 210 ('55)", 1955, 'USA', 2, 11500, 'v8', 'RWD', 180, 350, 1490, 0.86, 5600, 4, 'muscle', '#0d9488', '50-luvun Gasser-kiihdytysklassikko!'],
  ['chevy_belair_57', "Letukka Bel Air ('57)", 1957, 'USA', 2, 12800, 'v8', 'RWD', 245, 395, 1520, 0.88, 5800, 4, 'muscle', '#dc2626', 'Kromisiivet kiiltävät Vesivehmaan ilta-auringossa.'],
  ['ford_thunderbird_56', "Voorti Thunderbird ('56)", 1956, 'USA', 2, 10900, 'v8', 'RWD', 225, 410, 1460, 0.87, 5500, 4, 'coupe', '#e2e8f0', '50-luvun tyylikäs V8-cruiseri.'],
  ['chevy_impala_62', "Letukka Imppala SS 409 ('62)", 1962, 'USA', 2, 13400, 'v8', 'RWD', 380, 560, 1660, 0.92, 6000, 4, 'muscle', '#dc2626', 'She\'s real fine, my 409!'],
  ['pontiac_gto_65', "Pontso GTO ('65)", 1965, 'USA', 3, 16800, 'v8', 'RWD', 360, 575, 1590, 0.96, 5800, 4, 'muscle', '#2563eb', 'Muskeliautojen kantaäiti Tri-Power -kaasareilla.'],
  ['el_camino_65', "Letukka El Camino ('65)", 1965, 'USA', 2, 9400, 'v8', 'RWD', 255, 410, 1460, 0.90, 6000, 4, 'pickup', '#0d9488', 'Lavalta löytyy tilaa varaslikseille ja V8 murisee!'],
  ['shelby_cobra_427', "Selppi Kopra 427 ('66)", 1966, 'USA', 4, 48000, 'v8', 'RWD', 425, 650, 1068, 1.08, 6500, 4, 'supercar', '#2563eb', '1068 kiloa ja 7-litrainen V8 — pelkkää hulluutta!'],
  ['ford_mustang_67', "Voorti Musti Fastback ('67)", 1967, 'USA', 3, 17400, 'v8', 'RWD', 320, 520, 1410, 0.98, 6200, 4, 'muscle', '#15803d', 'Klassinen Fastback-muskeliauto.'],
  ['chevy_nova_ss_68', "Letukka Nova SS 396 ('68)", 1968, 'USA', 3, 18200, 'v8', 'RWD', 375, 562, 1440, 0.99, 6400, 4, 'muscle', '#d97706', 'Kevyt kori ja iso 396-lohko — kiihdytysratojen suosikki!'],
  ['plymouth_roadrunner_68', "Plimuutti Maantiekiitäjä 426 ('68)", 1968, 'USA', 3, 21800, 'v8', 'RWD', 425, 664, 1650, 1.00, 6200, 4, 'muscle', '#7c3aed', 'Beep-Beep! Hemppa-V8 ilman turhia ylellisyyksiä.'],
  ['dodge_charger_69', "Totke Tsaartseri R/T ('69)", 1969, 'USA', 3, 22500, 'v8', 'RWD', 425, 650, 1620, 1.02, 6200, 4, 'muscle', '#ea580c', 'Puhdasverinen amerikkalainen muskelijärkäle.'],
  ['chevy_camaro_69', "Letukka Kamaaro SS ('69)", 1969, 'USA', 3, 19600, 'v8', 'RWD', 375, 560, 1510, 1.00, 6400, 4, 'muscle', '#2563eb', '69-Kamaaro — kiihdytyskisojen ikuinen kuningas.'],
  ['chevy_chevelle_70', "Letukka Sevelle SS 454 ('70)", 1970, 'USA', 3, 24200, 'v8', 'RWD', 450, 678, 1690, 1.03, 6200, 4, 'muscle', '#dc2626', 'LS6 454 Big Block — 678 Nm vääntöä!'],
  ['camaro_z28_70', "Letukka Kamaaro Z28 ('70)", 1970, 'USA', 3, 20500, 'v8', 'RWD', 360, 540, 1520, 1.01, 6500, 4, 'muscle', '#dc2626', 'Split-bumper Z28!'],
  ['plymouth_cuda_70', "Plimuutti Hemppa 'Cuda ('70)", 1970, 'USA', 3, 26500, 'v8', 'RWD', 425, 664, 1620, 1.04, 6400, 4, 'muscle', '#7c3aed', '426 Hemppa shaker-skoopilla!'],
  ['dodge_challenger_70', "Totke Haastaja R/T ('70)", 1970, 'USA', 3, 23200, 'v8', 'RWD', 390, 650, 1640, 1.01, 6200, 4, 'muscle', '#ea580c', '440 Six Pack -kaasareilla.'],
  ['olds_442_70', "Vanhusmobiili 442 W-30 ('70)", 1970, 'USA', 3, 19800, 'v8', 'RWD', 370, 678, 1650, 1.00, 5800, 4, 'muscle', '#d97706', '455-kuutiotuumainen vääntöhirviö.'],
  ['buick_gsx_70', "Pjuikki GSX Stage 1 ('70)", 1970, 'USA', 3, 21400, 'v8', 'RWD', 360, 691, 1680, 1.01, 5600, 4, 'muscle', '#d97706', 'Lähes 700 Nm alavääntöä suoraan tehtaalta!'],
  ['amc_javelin_71', "Ämsee Javelin AMX ('71)", 1971, 'USA', 2, 13600, 'v8', 'RWD', 330, 580, 1480, 0.95, 6000, 4, 'muscle', '#2563eb', 'Harvinaisempi amerikkalainen muskeliklassikko.'],
  ['dodge_dart_72', "Totke Dart Swinger 340 ('72)", 1972, 'USA', 2, 11400, 'v8', 'RWD', 240, 405, 1390, 0.92, 6200, 4, 'boxy_sedan', '#15803d', 'Kevyt A-body Totke — loistava bracket-auto!'],
  ['pontiac_firebird_77', "Pontso Tulilintu Trans Am ('77)", 1977, 'USA', 2, 12400, 'v8', 'RWD', 275, 455, 1580, 0.94, 5800, 4, 'muscle', '#1e293b', 'Kultainen tulilintu ja 6.6L V8!'],
  ['chevy_c10_72', "Letukka C10 Pickup ('72)", 1972, 'USA', 2, 8800, 'v8', 'RWD', 240, 430, 1680, 0.86, 5600, 4, 'pickup', '#ea580c', 'Matala lava-auto pikkulohko-V8:lla.'],
  ['ford_f100_56', "Voorti F-100 Custom ('56)", 1956, 'USA', 2, 9200, 'v8', 'RWD', 210, 380, 1620, 0.85, 5500, 4, 'pickup', '#dc2626', 'Hot Rod -henkinen 50-luvun lava-Voorti.'],
  ['chevy_van_g20', "Letukka Van G20 5.7 ('88)", 1988, 'USA', 1, 3450, 'v8', 'RWD', 195, 395, 2150, 0.82, 5000, 4, 'van', '#1e293b', 'Plyysiverhoilu, sänky takana ja V8 keulalla!'],
  ['buick_gnx_87', "Pjuikki GNX ('87)", 1987, 'USA', 3, 21500, 'v6', 'RWD', 300, 569, 1608, 1.06, 6000, 4, 'boxy_sedan', '#1e293b', 'Darth Vaderin auto! Ahdettu V6 pesi 80-luvun Ferrarit!', 'turbo_street'],
  ['ford_mustang_fox', "Voorti Musti 5.0 Foxbody ('89)", 1989, 'USA', 2, 8900, 'v8', 'RWD', 225, 407, 1380, 0.95, 6000, 5, 'coupe', '#dc2626', 'Kiihdytysratojen budjettikunkku! Kevyt ja helppo virittää.'],
  ['chevy_camaro_iroc', "Letukka Kamaaro IROC-Z ('88)", 1988, 'USA', 2, 9400, 'v8', 'RWD', 230, 447, 1510, 0.95, 5800, 5, 'muscle', '#2563eb', '80-luvun kasarimuskelia parhaimmillaan.'],
  ['gmc_syclone_91', "GeeÄmCee Syclone ('91)", 1991, 'USA', 3, 20800, 'v6', 'AWD', 280, 475, 1630, 1.26, 5600, 4, 'pickup', '#1e293b', 'Nelivetoinen turbo-lava-auto! Jätti Ferrarit valoihin!', 'turbo_street'],
  ['chevy_corvette_c4', "Letukka Korvetti ZR-1 ('92)", 1992, 'USA', 3, 22400, 'v8', 'RWD', 375, 502, 1570, 1.09, 7000, 6, 'supercar', '#dc2626', 'Lootus-suunniteltu LT5 DOHC V8!'],
  ['dodge_viper_gts', "Totke Kyykäärme GTS ('97)", 1997, 'USA', 4, 44500, 'v10', 'RWD', 450, 664, 1530, 1.14, 6200, 6, 'supercar', '#2563eb', '8.0-litrainen V10 ilman luistonestoa — vaatii hermoja!'],
  ['ford_svt_lightning', "Voorti F-150 SVT Lightning ('01)", 2001, 'USA', 3, 19200, 'v8', 'RWD', 380, 610, 2110, 1.04, 5600, 4, 'pickup', '#dc2626', 'Mekaanisesti ahdettu kisalava-auto!', 'supercharger'],
  ['ford_mustang_cobra03', "Voorti Musti SVT Kopra ('03)", 2003, 'USA', 3, 24800, 'v8', 'RWD', 390, 529, 1660, 1.08, 6600, 6, 'muscle', '#d97706', 'Terminator Kopra! Takomännät ja remmiahdin vakiona.', 'supercharger'],
  ['chevy_corvette_z06', "Letukka Korvetti C6 Z06 ('07)", 2007, 'USA', 4, 46500, 'v8', 'RWD', 505, 637, 1420, 1.22, 7000, 6, 'supercar', '#d97706', '7.0-litrainen LS7 ja alumiinirunko!'],
  ['ford_gt_05', "Voorti GT ('05)", 2005, 'USA', 4, 64000, 'v8', 'RWD', 550, 678, 1520, 1.28, 6800, 6, 'supercar', '#dc2626', 'Mekaanisesti ahdettu keskimoottori-legenda!', 'supercharger'],
  ['dodge_charger_srt8', "Totke Tsaartseri SRT-8 ('07)", 2007, 'USA', 3, 23800, 'v8', 'RWD', 425, 569, 1880, 1.08, 6400, 5, 'boxy_sedan', '#1e293b', '6.1 Hemppa neliovisena katujyränä.'],
  ['dodge_challenger_hellcat', "Totke Haastaja Helvetinkissa ('15)", 2015, 'USA', 4, 54000, 'v8', 'RWD', 707, 881, 2018, 1.24, 6500, 6, 'muscle', '#ea580c', '707 hv remmiahdettu V8 — sulaa kumi heti!', 'supercharger'],
  ['chevy_camaro_zl1', "Letukka Kamaaro ZL1 ('13)", 2013, 'USA', 4, 49500, 'v8', 'RWD', 580, 754, 1869, 1.22, 6500, 6, 'muscle', '#dc2626', 'LSA-remmiahdettu katuhirviö.', 'supercharger'],
  ['cadillac_cts_v', "Kätilläkki CTS-V ('10)", 2010, 'USA', 4, 44000, 'v8', 'RWD', 556, 747, 1915, 1.18, 6500, 6, 'boxy_sedan', '#1e293b', '556 hv perhe-Kätilläkki remmiahtimella!', 'supercharger'],
  ['jeep_srt8_wk', "Jiippi Grand Cherokee SRT8 ('08)", 2008, 'USA', 3, 26500, 'v8', 'AWD', 420, 569, 2170, 1.26, 6200, 5, 'wagon', '#1e293b', '6.1 Hemppa + neliveto — yllättävän kova lähtijä!'],
  ['ford_gt500_13', "Voorti Selppi GT500 ('13)", 2013, 'USA', 4, 53000, 'v8', 'RWD', 662, 855, 1750, 1.22, 7000, 6, 'muscle', '#2563eb', '662 hv ja 320 km/h huippunopeus!'],
  ['dodge_viper_acr', "Totke Kyykäärme ACR ('10)", 2010, 'USA', 4, 61000, 'v10', 'RWD', 600, 760, 1545, 1.28, 6500, 6, 'supercar', '#dc2626', '8.4-litrainen V10 ratapeto.'],
  ['chevy_corvette_zr1', "Letukka Korvetti ZR1 ('10)", 2010, 'USA', 4, 63500, 'v8', 'RWD', 638, 819, 1519, 1.30, 6600, 6, 'supercar', '#2563eb', 'LS9-remmiahdettu Blue Devil!', 'supercharger'],
  ['funny_car_nitro', "Nitro Funny Car ('02)", 2002, 'USA', 4, 92000, 'topfuel', 'RWD', 2400, 2900, 1050, 1.65, 8400, 3, 'promod', '#dc2626', 'Lasikuitukorinen nitrometaanipommi!', 'blower_pro', true],
  ['promod_dragster', "Pro Mod Dragster ('04)", 2004, 'USA', 4, 68000, 'v8', 'RWD', 1150, 1380, 1120, 1.38, 8200, 5, 'promod', '#7c3aed', 'Putkirunkoinen kuitukori ja jätti-blower!', 'blower_pro'],
  ['top_fuel_dragster', "Top Fuel Dragster ('06)", 2006, 'USA', 4, 135000, 'topfuel', 'RWD', 3400, 3800, 980, 1.82, 8600, 3, 'topfuel', '#d97706', 'Kuninkuusluokan nitrometaanihirviö!', 'blower_pro', true],

  // ===================== RUOTSI (14) =====================
  ['volvo_amazon_66', "Volle Amatsoni 122S ('66)", 1966, 'Ruotsi', 1, 2500, 'i4', 'RWD', 90, 145, 1080, 0.82, 6000, 4, 'boxy_sedan', '#dc2626', 'Klassinen pyöreämuotoinen rauta-Volle.'],
  ['volvo_142_72', "Volle 142 GL ('72)", 1972, 'Ruotsi', 1, 2400, 'i4', 'RWD', 115, 165, 1190, 0.83, 6200, 4, 'boxy_sedan', '#d97706', 'Kaksiovinen ruotsalainen klassikko.'],
  ['volvo_240t', "Volle 240 Turbo ('84)", 1984, 'Ruotsi', 1, 3300, 'i4', 'RWD', 155, 240, 1320, 0.88, 6400, 5, 'boxy_sedan', '#2563eb', 'Ruotsalainen tiiliskivi punalohkolla!', 'turbo_street'],
  ['volvo_245_wagon', "Volle 245 Turbo Farmari ('85)", 1985, 'Ruotsi', 2, 4200, 'i4', 'RWD', 160, 245, 1385, 0.89, 6400, 5, 'wagon', '#d6c3a5', 'Koiraverkko paikallaan ja turbo viheltää!', 'turbo_street'],
  ['volvo_740_tic', "Volle 740 TIC ('88)", 1988, 'Ruotsi', 2, 5900, 'i4', 'RWD', 182, 265, 1350, 0.90, 6400, 5, 'boxy_sedan', '#dc2626', 'Kulmikas kartano-ohjus välijäähdyttimellä.', 'turbo_street'],
  ['volvo_940_turbo', "Volle 940 Turbo ('95)", 1995, 'Ruotsi', 2, 6400, 'i4', 'RWD', 165, 264, 1420, 0.92, 6400, 5, 'wagon', '#15803d', 'Viimeinen oikea takaveto-punalohko!', 'turbo_street'],
  ['volvo_850_t5r', "Volle 850 T-5R ('95)", 1995, 'Ruotsi', 2, 11200, 'i5', 'FWD', 240, 330, 1470, 0.96, 6800, 5, 'wagon', '#d97706', 'Kermanvärinen 5-sylinterinen BTCC-farmari!', 'turbo_street'],
  ['volvo_v70r_awd', "Volle V70 R AWD ('04)", 2004, 'Ruotsi', 3, 18500, 'i5', 'AWD', 300, 400, 1690, 1.20, 7000, 6, 'wagon', '#0d9488', '300 hv viitoskone ja neliveto!', 'turbo_street'],
  ['saab_96_v4', "Saapas 96 V4 ('74)", 1974, 'Ruotsi', 1, 1850, 'i4', 'FWD', 65, 115, 920, 0.81, 6000, 4, 'hatchback', '#d97706', 'Kajakkikaksikko suoraan 70-luvun Suomi-rallista!'],
  ['saab_99_turbo', "Saapas 99 Turbo ('79)", 1979, 'Ruotsi', 2, 4800, 'i4', 'FWD', 145, 235, 1210, 0.87, 6400, 4, 'coupe', '#1e293b', 'Alkuperäinen ruotsalainen turbopioneeri.', 'turbo_street'],
  ['saab_900_turbo', "Saapas 900 Turbo 16 ('86)", 1986, 'Ruotsi', 2, 5400, 'i4', 'FWD', 175, 273, 1260, 0.88, 6500, 5, 'coupe', '#1e293b', 'Trollhättanin suihkuhävittäjä!', 'turbo_street'],
  ['saab_9000_aero', "Saapas 9000 Aero ('95)", 1995, 'Ruotsi', 2, 8800, 'i4', 'FWD', 225, 342, 1460, 0.95, 6500, 5, 'hatchback', '#dc2626', 'Ohituskiihtyvyydessä nopeampi kuin Verrari Punapää!', 'turbo_street'],
  ['saab_93_viggen', "Saapas 9-3 Viggen ('00)", 2000, 'Ruotsi', 2, 10800, 'i4', 'FWD', 230, 350, 1410, 0.96, 6500, 5, 'coupe', '#2563eb', 'Vääntöohjaa niin että ratti meinaa lähteä käsistä!', 'turbo_street'],
  ['koenigsegg_ccx', "Köniksekki CCX ('07)", 2007, 'Ruotsi', 4, 88000, 'v8', 'RWD', 806, 920, 1280, 1.38, 7600, 6, 'supercar', '#ea580c', 'Ruotsalainen tuplakompressori-hyperauto!', 'supercharger'],

  // ===================== ITALIA (16) =====================
  ['fiat_127', "Viatti 127 Sport ('79)", 1979, 'Italia', 1, 1550, 'i4', 'FWD', 70, 83, 735, 0.80, 6800, 4, 'hatchback', '#ea580c', '735-kiloinen italialainen taskuraketti!'],
  ['fiat_131_abarth', "Viatti 131 Abarth ('78)", 1978, 'Italia', 2, 9600, 'i4', 'RWD', 140, 175, 980, 0.94, 7200, 5, 'boxy_sedan', '#d97706', 'Markku Alénin maailmanmestaruusauto!'],
  ['fiat_uno_turbo', "Viatti Uno Turbo i.e. ('88)", 1988, 'Italia', 1, 3250, 'i4', 'FWD', 105, 147, 845, 0.85, 6800, 5, 'hatchback', '#dc2626', '845 kiloa ja turbo — kuolemanloukku täydellä kaasulla!', 'turbo_street'],
  ['fiat_coupe_20vt', "Viatti Coupé 20V Turbo ('98)", 1998, 'Italia', 2, 10400, 'i5', 'FWD', 220, 310, 1310, 0.96, 7000, 5, 'coupe', '#d97706', 'Viisisylinterinen turbo-Viatti, jota kukaan ei odota!', 'turbo_street'],
  ['alfa_gtv6', "Alffa Roomeo GTV6 ('83)", 1983, 'Italia', 2, 7800, 'v6', 'RWD', 160, 213, 1210, 0.92, 6800, 5, 'coupe', '#dc2626', 'Busso-V6:n ääni on puhdasta oopperaa.'],
  ['alfa_75_turbo', "Alffa Roomeo 75 1.8 Turbo ('88)", 1988, 'Italia', 2, 7400, 'i4', 'RWD', 155, 226, 1160, 0.91, 6600, 5, 'boxy_sedan', '#dc2626', 'Takaveto-Alfa vaihdelaatikolla taka-akselilla.', 'turbo_street'],
  ['alfa_155_q4', "Alffa Roomeo 155 Q4 ('94)", 1994, 'Italia', 2, 11500, 'i4', 'AWD', 190, 297, 1390, 1.15, 7000, 5, 'boxy_sedan', '#dc2626', 'Lansia Delta Integralen tekniikka Alfan kuorissa!', 'turbo_street'],
  ['alfa_147_gta', "Alffa Roomeo 147 GTA ('03)", 2003, 'Italia', 3, 14200, 'v6', 'FWD', 250, 300, 1360, 0.99, 7200, 6, 'hatchback', '#dc2626', '3.2-litrainen Busso-V6 pikkuauton keulalla!'],
  ['lancia_delta_hf', "Lansia Delta HF Integrale ('92)", 1992, 'Italia', 3, 24500, 'i4', 'AWD', 210, 300, 1300, 1.24, 7000, 5, 'hatchback', '#dc2626', 'Kuusinkertainen rallin maailmanmestari!', 'turbo_street'],
  ['lancia_037', "Lansia 037 Stradale ('83)", 1983, 'Italia', 3, 29500, 'i4', 'RWD', 205, 226, 1170, 1.12, 7400, 5, 'supercar', '#dc2626', 'Keskimoottorinen B-ryhmän kompressori-ikoni.', 'supercharger'],
  ['maserati_biturbo', "Masseratti Biturbo ('85)", 1985, 'Italia', 2, 9200, 'v6', 'RWD', 180, 255, 1160, 0.92, 6600, 5, 'coupe', '#dc2626', 'Tuplaturbo-V6 80-luvun kulmikkaassa korissa.', 'turbo_street'],
  ['ferrari_308_gtb', "Verrari 308 GTB ('78)", 1978, 'Italia', 3, 34000, 'v8', 'RWD', 255, 295, 1280, 1.10, 7700, 5, 'supercar', '#dc2626', 'Klassinen Maranellon V8-kaunotar.'],
  ['ferrari_testarossa', "Verrari Punapää ('87)", 1987, 'Italia', 4, 49000, 'v12', 'RWD', 390, 490, 1506, 1.18, 7000, 5, 'supercar', '#dc2626', '80-luvun levein kylkirivastoinen 12-sylinterinen!'],
  ['ferrari_f40', "Verrari F40 ('89)", 1989, 'Italia', 4, 78000, 'v8', 'RWD', 478, 577, 1100, 1.32, 7800, 5, 'supercar', '#dc2626', 'Kevlaria, tuplaturbo-V8 eikä yhtään ajoavustinta!', 'turbo_race'],
  ['lamborghini_countach', "Lampo Kuntatsi LP5000 ('86)", 1986, 'Italia', 4, 58000, 'v12', 'RWD', 455, 500, 1490, 1.22, 7500, 5, 'supercar', '#e2e8f0', 'Saksiovet, jätti-V12 ja 80-luvun julistekuningas!'],
  ['lamborghini_gallardo', "Lampo Kallarto ('06)", 2006, 'Italia', 4, 62000, 'v10', 'AWD', 520, 510, 1430, 1.36, 8200, 6, 'supercar', '#d97706', 'V10 huutaa ja neliveto liimaa lähdön asfalttiin!'],

  // ===================== RANSKA (12) =====================
  ['peugeot_205_gti', "Pösö 205 GTI 1.9 ('89)", 1989, 'Ranska', 1, 3150, 'i4', 'FWD', 130, 161, 875, 0.87, 6800, 5, 'hatchback', '#dc2626', '875 kiloa ja ärhäkkä 1.9-litrainen — legendaarinen taskuraketti!'],
  ['peugeot_205_t16', "Pösö 205 T16 ('85)", 1985, 'Ranska', 3, 28500, 'i4', 'AWD', 200, 255, 1145, 1.24, 7200, 5, 'hatchback', '#64748b', 'Keskimoottorinen B-ryhmän nelivetohirviö!', 'turbo_street'],
  ['peugeot_405_mi16', "Pösö 405 Mi16 ('90)", 1990, 'Ranska', 2, 4800, 'i4', 'FWD', 160, 180, 1110, 0.90, 7200, 5, 'boxy_sedan', '#e2e8f0', '16-venttiilinen perhesedan, joka kiertää iloisesti.'],
  ['peugeot_106_rallye', "Pösö 106 Rallye ('96)", 1996, 'Ranska', 1, 2950, 'i4', 'FWD', 103, 132, 865, 0.87, 7400, 5, 'hatchback', '#e2e8f0', 'Valkoiset peltivanteet ja höyhenenkevyt kori.'],
  ['peugeot_306_gti6', "Pösö 306 GTI-6 ('98)", 1998, 'Ranska', 2, 5600, 'i4', 'FWD', 167, 193, 1215, 0.93, 7300, 6, 'hatchback', '#d97706', '6-vaihteinen tiheävälitteinen ranskatar.'],
  ['renault_5_turbo', "Rellu 5 Turbo ('82)", 1982, 'Ranska', 3, 21500, 'i4', 'RWD', 160, 221, 970, 1.05, 6800, 5, 'hatchback', '#dc2626', 'Takapenkin paikalla turbomoottori ja järjettömät lokasuojat!', 'turbo_street'],
  ['renault_5_gt_turbo', "Rellu 5 GT Turbo ('88)", 1988, 'Ranska', 1, 3350, 'i4', 'FWD', 120, 165, 830, 0.86, 6500, 5, 'hatchback', '#e2e8f0', '830 kiloa ja kaasutinturbo — karkaa käsistä!', 'turbo_street'],
  ['renault_clio_williams', "Rellu Clio Williams ('94)", 1994, 'Ranska', 2, 7900, 'i4', 'FWD', 150, 175, 990, 0.94, 7000, 5, 'hatchback', '#2563eb', 'Sininen kori ja kultaiset Speedline-vanteet!'],
  ['renault_clio_v6', "Rellu Clio V6 ('03)", 2003, 'Ranska', 3, 22800, 'v6', 'RWD', 255, 300, 1400, 1.09, 7200, 6, 'hatchback', '#2563eb', '3.0 V6 keskimoottorina pikkuautossa!'],
  ['citroen_bx_gti', "Sitikka BX 16V ('89)", 1989, 'Ranska', 2, 4600, 'i4', 'FWD', 160, 180, 1070, 0.90, 7200, 5, 'hatchback', '#1e293b', 'Kaasunestejousitus ja 160 hv — oudon nopea!'],
  ['citroen_saxo_vts', "Sitikka Saxo VTS ('00)", 2000, 'Ranska', 1, 3200, 'i4', 'FWD', 120, 145, 935, 0.88, 7400, 5, 'hatchback', '#d97706', 'Kevyt 16V-taskuraketti.'],
  ['alpine_a110', "Alppiini A110 1600S ('72)", 1972, 'Ranska', 2, 12900, 'i4', 'RWD', 138, 150, 710, 0.98, 7200, 5, 'supercar', '#2563eb', 'Vain 710 kiloa lasikuitua ja takamoottori!'],

  // ===================== ISO-BRITANNIA (10) =====================
  ['mini_cooper_s', "Austiini Mini Cooper S ('67)", 1967, 'Iso-Britannia', 1, 2600, 'i4', 'FWD', 76, 107, 650, 0.84, 6800, 4, 'hatchback', '#dc2626', 'Vain 650 kiloa! Maailman ketterin pikkuklassikko.'],
  ['ford_cortina_lotus', "Voorti Lootus Korttiina ('66)", 1966, 'Iso-Britannia', 2, 8400, 'i4', 'RWD', 105, 146, 910, 0.88, 6800, 4, 'boxy_sedan', '#e2e8f0', 'Valkoinen kori, vihreä raita ja Lootus Twin-Cam!'],
  ['vauxhall_chevette_hs', "Vokshalli Chevette HS ('79)", 1979, 'Iso-Britannia', 2, 6800, 'i4', 'RWD', 135, 182, 990, 0.89, 6800, 5, 'hatchback', '#e2e8f0', 'Harvinainen 2.3-litrainen 16V-ralliaihio.'],
  ['rover_sd1_vitesse', "Rooveri SD1 Vitesse V8 ('84)", 1984, 'Iso-Britannia', 2, 7200, 'v8', 'RWD', 190, 298, 1390, 0.91, 6000, 5, 'hatchback', '#dc2626', 'Brittiläinen 3.5-litrainen V8 viistoperä.'],
  ['lotus_esprit_v8', "Lootus Esprit V8 ('98)", 1998, 'Iso-Britannia', 4, 39000, 'v8', 'RWD', 350, 400, 1380, 1.18, 7200, 5, 'supercar', '#d97706', 'Keskimoottori tuplaturbo-V8 kiilamuotoilulla!', 'turbo_street'],
  ['lotus_elise_s1', "Lootus Elise S1 ('98)", 1998, 'Iso-Britannia', 2, 14500, 'i4', 'RWD', 120, 165, 725, 1.06, 7000, 5, 'supercar', '#15803d', '725 kiloa! Pelkkä pikkuturbo tekee tästä ohjuksen.'],
  ['jaguar_xjr_01', "Jaku XJR Supercharged ('01)", 2001, 'Iso-Britannia', 3, 19800, 'v8', 'RWD', 370, 525, 1775, 1.05, 6500, 5, 'boxy_sedan', '#15803d', 'Herrasmiehen remmiahdettu V8-sedan!', 'supercharger'],
  ['tvr_cerbera_45', "TeeVeeÄr Cerbera 4.5 ('99)", 1999, 'Iso-Britannia', 4, 37500, 'v8', 'RWD', 420, 515, 1100, 1.14, 7500, 5, 'supercar', '#7c3aed', '1100 kiloa ja 420 hv ilman mitään avustimia!'],
  ['tvr_sagaris', "TeeVeeÄr Sagaris ('05)", 2005, 'Iso-Britannia', 4, 43000, 'i6', 'RWD', 406, 473, 1078, 1.18, 7800, 5, 'supercar', '#ea580c', 'Sivuttain osoittavat pakoputket ja raaka suora kutonen.'],
  ['aston_vantage_v8', "Astone Martti V8 Vantage ('07)", 2007, 'Iso-Britannia', 4, 47500, 'v8', 'RWD', 385, 410, 1630, 1.16, 7500, 6, 'supercar', '#0d9488', 'Brittiläistä GT-tyyliä ja 4.3L V8-jyrinää.'],

  // ===================== NEUVOSTOLIITTO (6) =====================
  ['zaz_968', "ZÄZ 968M Jaltta ('82)", 1982, 'Neuvostoliitto', 1, 950, 'i4', 'RWD', 42, 76, 840, 0.74, 5200, 4, 'boxy_sedan', '#ea580c', 'Ilmajäähdytteinen takamoottori-Jaltta! Pelin halvin aihio.'],
  ['moskvitch_elite', "Mosse Elite 1500 ('78)", 1978, 'Neuvostoliitto', 1, 1350, 'i4', 'RWD', 75, 114, 1045, 0.76, 6000, 4, 'boxy_sedan', '#0d9488', 'Mosse! Pelti kestää ydinsodan.'],
  ['lada_1200l', "Laada 1200L ('80)", 1980, 'Neuvostoliitto', 1, 1650, 'i4', 'RWD', 64, 92, 955, 0.78, 6200, 4, 'boxy_sedan', '#d6c3a5', 'Päijät-Hämeen ikiliikkuja — tästä talli alkaa!'],
  ['lada_2107_1700i', "Laada 2107 1700i ('95)", 1995, 'Neuvostoliitto', 1, 2150, 'i4', 'RWD', 84, 135, 1030, 0.80, 6200, 5, 'boxy_sedan', '#dc2626', 'Ruiskukoneinen kanttilamppu-Laada!'],
  ['lada_samara', "Laada Samaara 1500i ('92)", 1992, 'Neuvostoliitto', 1, 1950, 'i4', 'FWD', 75, 112, 910, 0.80, 6400, 5, 'hatchback', '#e2e8f0', 'Porschen suunnittelema kansi ja 5-vaihteinen laatikko.'],
  ['volga_gaz24', "KAZ-24 Volkka ('79)", 1979, 'Neuvostoliitto', 1, 2350, 'i4', 'RWD', 95, 186, 1420, 0.79, 5200, 4, 'boxy_sedan', '#1e293b', 'Itäblokin edustuslaiva — tilaa konehuoneessa vaikka V8:lle!'],

  // ===================== ETELÄ-KOREA (3) =====================
  ['hyundai_coupe_v6', "Hynttäi Coupé 2.7 V6 ('03)", 2003, 'Etelä-Korea', 2, 5800, 'v6', 'FWD', 167, 245, 1365, 0.92, 6500, 6, 'coupe', '#dc2626', 'Edullinen 6-vaihteinen V6-coupe!'],
  ['hyundai_genesis_38', "Hynttäi Genesis Coupé 3.8 ('11)", 2011, 'Etelä-Korea', 3, 17200, 'v6', 'RWD', 306, 361, 1540, 1.04, 7000, 6, 'jdm_coupe', '#2563eb', '306 hv takavetoinen korealais-yllättäjä!'],
  ['hyundai_ioniq5_n', "Hynttäi Ioniq 5 N ('24)", 2024, 'Etelä-Korea', 4, 49500, 'electric', 'AWD', 650, 770, 2230, 1.32, 12000, 2, 'hatchback', '#38bdf8', '650 hv sähköinen ratapeto! Lähtee äänettömästi kuin tykin suusta.'],

  // ===================== LISÄKLASSIKOT & SÄHKÖAUTOT (KIINA, USA, RUOTSI, SAKSA, JAPANI) =====================
  ['honda_civic_eg_sedan', "Hontsa Sivikki Sedan 1.6 ESi ('92)", 1992, 'Japani', 1, 2950, 'i4', 'FWD', 125, 142, 1020, 0.87, 7400, 5, 'boxy_sedan', '#dc2626', 'Klassinen 1992 neliovinen Sivikki Sedan V-Tekki-kannella! Kevyt ja luotettava katuaihio.'],
  ['mercedes_w124_300e', "Mersu W124 300E ('89)", 1989, 'Saksa', 1, 3450, 'i6', 'RWD', 180, 255, 1410, 0.89, 6400, 5, 'boxy_sedan', '#1e293b', 'Ikuinen 124-Mersu! Suora kutonen, paksu pelti ja täydellinen aihio superturbolle.'],
  ['bmw_e36_325i_coupe', "Bemari E36 325i Coupé ('93)", 1993, 'Saksa', 2, 7600, 'i6', 'RWD', 192, 245, 1330, 0.96, 6800, 5, 'coupe', '#2563eb', 'Aito E36 Coupé M50-suorakutosella! Yksi Lahden suosituimmista viriaihioista.'],
  ['porsche_taycan_turbos', "Porsse Taikani Turbo S ('22)", 2022, 'Saksa', 4, 68500, 'electric', 'AWD', 761, 1050, 2295, 1.40, 12500, 2, 'supercar', '#e2e8f0', '2-vaihteinen saksalainen sähkötykki — 1050 Nm välitöntä vääntöä!'],
  ['tesla_model3_perf', "Tessukka Malli 3 Performance ('21)", 2021, 'USA', 3, 29500, 'electric', 'AWD', 513, 660, 1844, 1.32, 12000, 1, 'boxy_sedan', '#e2e8f0', 'Äänetön neliveto-ohjus, joka nolaa muskeliautot 60-jalkaisella!'],
  ['tesla_models_p100d', "Tessukka Malli S P100D ('18)", 2018, 'USA', 4, 42000, 'electric', 'AWD', 762, 1072, 2241, 1.38, 12500, 1, 'coupe', '#dc2626', 'Ludicrous-tila päälle ja niskat penkkiin kiinni!'],
  ['tesla_models_plaid', "Tessukka Malli S Plaid ('22)", 2022, 'USA', 4, 64500, 'electric', 'AWD', 1020, 1420, 2162, 1.44, 13500, 1, 'coupe', '#1e293b', 'Kolme sähkömoottoria ja 1020 hv — 9 sekunnin perheauto suoraan kaupasta!'],
  ['polestar_2_perf', "Napatähti 2 Performance ('22)", 2022, 'Ruotsi', 3, 28500, 'electric', 'AWD', 476, 680, 2113, 1.28, 12000, 1, 'boxy_sedan', '#d6c3a5', 'Ruotsalais-kiinalainen sähkötykki kultaisilla turvavöillä ja Öhlins-alustalla!'],
  ['polestar_1', "Napatähti 1 ('20)", 2020, 'Ruotsi', 4, 46500, 'electric', 'AWD', 609, 1000, 2345, 1.34, 12000, 2, 'coupe', '#1e293b', 'Hiilikuitukorinen 1000 Nm GT-peto!'],
  ['mg4_xpower', "ÄmGee-4 XPower AWD ('24)", 2024, 'Kiina', 3, 21500, 'electric', 'AWD', 435, 600, 1800, 1.28, 12000, 1, 'hatchback', '#15803d', 'Edullinen kiinalainen sähkö-hot hatch, joka kiihtyy 0-100 alle 4 sekunnissa!'],
  ['byd_han_ev', "Pydde Han EV AWD ('23)", 2023, 'Kiina', 3, 27500, 'electric', 'AWD', 517, 700, 2250, 1.30, 12000, 1, 'boxy_sedan', '#dc2626', 'Kiinalainen lippulaiva-sähkösedan nelivedolla ja 700 Nm väännöllä.'],
  ['byd_seal_awd', "Pydde Seal Excellence AWD ('24)", 2024, 'Kiina', 3, 29900, 'electric', 'AWD', 530, 670, 2185, 1.32, 12000, 1, 'coupe', '#0d9488', 'Virtaviivainen Pydde Seal — 530 hv ja nopea lähtö Vesivehmaalla!'],
  ['xiaomi_su7_max', "Siaomi SU7 Max ('24)", 2024, 'Kiina', 4, 44500, 'electric', 'AWD', 673, 838, 2205, 1.36, 12800, 1, 'supercar', '#38bdf8', 'Puhelinvalmistajan 673 hv sähkösuperauto!'],
  ['zeekr_001_fr', "Zekkeri 001 FR ('24)", 2024, 'Kiina', 4, 72000, 'electric', 'AWD', 1265, 1280, 2450, 1.46, 14000, 1, 'wagon', '#1e293b', 'Neljä sähkömoottoria ja 1265 hevosvoimaa — Kiinan kovin kiihdytysfarmari!'],
  ['hyundai_ioniq5_n', "Hynttäi Ioniq 5 N ('24)", 2024, 'Etelä-Korea', 3, 58500, 'electric', 'AWD', 650, 770, 2230, 1.36, 13000, 1, 'hatchback', '#38bdf8', '650 hv ratasähköauto simuloitavalla vaihteistolla ja rajuilla lähdöillä!'],
  ['porsche_taycan_turbo_gt', "Porsse Taikani Turbo GT ('25)", 2025, 'Saksa', 4, 185000, 'electric', 'AWD', 1034, 1340, 2220, 1.48, 14500, 2, 'supercar', '#7c3aed', 'Weissach-paketoitu 1034 hv sähkösuperauto — murskaa 1/4 mailin!'],
  ['lucid_air_sapphire', "Luusidi Air Sapphire ('24)", 2024, 'USA', 4, 215000, 'electric', 'AWD', 1234, 1940, 2420, 1.48, 14500, 1, 'coupe', '#2563eb', 'Kolmimoottorinen 1234 hv ja 1940 Nm sähköhirviö — 8.9 s suoraan tehtaalta!'],

  // ===================== ULKOMAANTUONNIN SUPERERIKOISUUDET (ULTRA-RARE IMPORT ONLY!) =====================
  ['jdm_toyota_2000gt', "Tojota 2000GT ('67)", 1967, 'Japani', 4, 780000, 'i6', 'RWD', 150, 177, 1120, 1.06, 7200, 5, 'coupe', '#e2e8f0', 'Vain 351 kpl valmistettu Japanin ensimmäinen superauto — äärimmäinen keräilyharvinaisuus!', 'na', false, true],
  ['jdm_r34_ztune', "NISSMO Taivaslinja R34 GT-R Z-Tune ('05)", 2005, 'Japani', 4, 920000, 'i6', 'AWD', 500, 540, 1600, 1.42, 8800, 6, 'jdm_coupe', '#94a3b8', 'Vain 19 kappaletta koko maailmassa! Käsin rakennettu 2.8L RB26DETT Z2 -tuplaturbo.', 'twin_turbo', false, true],
  ['usa_ford_gt40_mk2', "Voorti GT40 Mk II Le Mans ('66)", 1966, 'USA', 4, 1250000, 'v8', 'RWD', 485, 644, 1217, 1.34, 6800, 4, 'supercar', '#1e293b', 'Le Mansin 1966 voittajalegenda 7.0L 427 Big Block -keskimoottorilla!', 'na', false, true],
  ['usa_viper_gtsr_98', "Totke Kyykäärme GTS-R GT2 ('98)", 1998, 'USA', 4, 340000, 'v10', 'RWD', 460, 678, 1490, 1.32, 6400, 6, 'supercar', '#e2e8f0', 'Vain 100 kpl valmistettu Le Mans -homologaatio-Kyykäärme 8.0L V10-moottorilla!', 'na', false, true],
  ['de_clk_gtr_98', "Mersu CLK GTR Straßenversion ('98)", 1998, 'Saksa', 4, 1450000, 'v12', 'RWD', 612, 775, 1440, 1.46, 7800, 6, 'supercar', '#cbd5e1', 'Vain 25 kappaletta valmistettu 6.9L V12 GT1-katukilpuri suoraan Affalterbachista!', 'na', false, true],
  ['de_carrera_gt_04', "Porsse Karrera GT ('04)", 2004, 'Saksa', 4, 1150000, 'v10', 'RWD', 612, 590, 1380, 1.44, 8400, 6, 'supercar', '#eab308', '5.7L vapaastihengittävä V10-keskimoottori ja hiilikuitumonokokki — F1-laulua!', 'na', false, true],

  // ===================== KUKONKOIVUN SALAISET PALKINTOAUTOT (REWARD ONLY!) =====================
  ['kk_kasari_starlet_grb', "Tojota Tähtönen KP61 Group B ('84)", 1984, 'Japani', 3, 68000, 'i4', 'RWD', 295, 310, 710, 1.18, 8600, 5, 'hatchback', '#dc2626', 'Salainen Kukonkoivun palkintoauto! Höyhenenkevyt 710 kg B-ryhmän taskuraketti.', 'turbo_street', false, true],
  ['kk_fwd_civic_spoon', "Hontsa Sivikki EG6 Time Attack ('94)", 1994, 'Japani', 3, 74000, 'i4', 'FWD', 340, 315, 860, 1.24, 9200, 6, 'hatchback', '#facc15', 'Salainen Kukonkoivun palkintoauto! 9200 rpm kirkuva etuvetoinen aikahyökkäysohjus.', 'turbo_street', false, true],
  ['kk_autobahn_m5_touring', "Bemari M5 E34 Touring BiTurbo ('95)", 1995, 'Saksa', 4, 98000, 'i6', 'RWD', 485, 610, 1520, 1.26, 7800, 6, 'wagon', '#7c3aed', 'Salainen Kukonkoivun palkintoauto! Harvinainen Daytona Violet -tuplaturbofarmari.', 'twin_turbo', false, true],
  ['kk_jdm_midnight_r32', "Taivaslinja R32 GT-R Midnight Club ('93)", 1993, 'Japani', 4, 128000, 'i6', 'AWD', 540, 590, 1380, 1.38, 8800, 6, 'jdm_coupe', '#1e293b', 'Salainen Kukonkoivun palkintoauto! Wangan-moottoritielle rakennettu 300+ km/h legenda.', 'twin_turbo', false, true],
  ['kk_awd_lancia_s4', "Lansia Delta S4 Stradale ('86)", 1986, 'Italia', 4, 420000, 'i4', 'AWD', 490, 520, 960, 1.44, 8400, 5, 'rally_sedan', '#dc2626', 'Salainen Kukonkoivun palkintoauto! Keskimoottorinen tupla-ahdettu B-ryhmän hirviö.', 'turbo_race', false, true],
  ['kk_usa_hemi_cuda_ss', "Plimuutti Hemppa 'Cuda Super Stock ('71)", 1971, 'USA', 4, 295000, 'v8', 'RWD', 640, 860, 1380, 1.28, 7200, 4, 'muscle', '#ea580c', 'Salainen Kukonkoivun palkintoauto! 426 Race Hemppa tehtaan kiihdytysvarustelulla.', 'supercharger', false, true],
  ['kk_ev_rimac_nevera', "Rimmakki Nevera R Hyper-EV ('24)", 2024, 'Saksa', 4, 1650000, 'electric', 'AWD', 1420, 2100, 2150, 1.54, 15000, 1, 'supercar', '#0d9488', 'Salainen Kukonkoivun palkintoauto! Nelimoottorinen hyper-sähköauto älyttömällä lähdöllä.', 'na', false, true],
  ['kk_outlaw_nova_tt', "Letukka Nova '68 Outlaw TT ('68)", 1968, 'USA', 4, 380000, 'v8', 'RWD', 980, 1240, 1190, 1.46, 8000, 3, 'muscle', '#1e293b', 'Salainen Kukonkoivun finaalipalkinto! Putkirunkoinen tuplaturbo-Outlaw suoraan Kukonkoivusta!', 'twin_turbo', false, true],

  // ===================== ULKOMAANTUONNIN ERIKOISAUTOT (IMPORT ONLY!) =====================
  // Japani (JDM-Parts.jp)
  ['jdm_nismo_400r', "NISSMO 400R R33 GT-R ('97)", 1997, 'Japani', 4, 54000, 'i6', 'AWD', 400, 470, 1550, 1.32, 8400, 5, 'jdm_coupe', '#d97706', 'Harvinainen 99 kappaleen Japanin tuonti-NISSMO RB-X GT2 -koneella!', 'turbo_race', false, true],
  ['jdm_impreza_22b', "Subbe Imppu 22B-STi ('98)", 1998, 'Japani', 3, 44500, 'boxer', 'AWD', 320, 410, 1270, 1.30, 8000, 5, 'rally_sedan', '#2563eb', '400 kpl valmistettu leveäkorinen 2.2-litrainen JDM-ikoni!', 'turbo_street', false, true],
  ['jdm_rx7_spirit_r', "Matsa RX-7 Spirit R Type A ('02)", 2002, 'Japani', 3, 39500, 'rotary', 'RWD', 310, 340, 1270, 1.15, 8600, 5, 'jdm_coupe', '#dc2626', 'FD3S:n viimeinen ja keräillyin erikoismalli Japanista!', 'turbo_street', false, true],
  ['jdm_nsx_r_na2', "Hontsa NSX-R NA2 ('02)", 2002, 'Japani', 4, 52000, 'v6', 'RWD', 315, 310, 1270, 1.24, 8400, 6, 'supercar', '#e2e8f0', 'Championship White hiilikuitu-NSX suoraan Suzukan testiradalta!', 'na', false, true],
  // USA (SummitDragUSA.com)
  ['usa_superbird_70', "Plimuutti Superlintu 426 Hemppa ('70)", 1970, 'USA', 4, 49500, 'v8', 'RWD', 465, 680, 1690, 1.08, 6400, 4, 'muscle', '#38bdf8', 'NASCAR-aerodynamiikkaa, pitkä nokka ja jättisiipi — 426 Hemppa!', 'na', false, true],
  ['usa_boss_429', "Voorti Musti Boss 429 ('69)", 1969, 'USA', 4, 46500, 'v8', 'RWD', 440, 650, 1610, 1.06, 6500, 4, 'muscle', '#1e293b', 'Harvinainen 7.0L puolipallokantinen muskelilegenda!', 'na', false, true],
  ['usa_copo_camaro', "Letukka COPO Kamaaro 427 ('69)", 1969, 'USA', 4, 48000, 'v8', 'RWD', 485, 690, 1490, 1.10, 6800, 4, 'muscle', '#dc2626', 'Tehtaan salainen kiihdytysversio 427 alumiinilohkolla!', 'na', false, true],
  ['usa_challenger_demon', "Totke Haastaja SRT Demon ('18)", 2018, 'USA', 4, 68500, 'v8', 'RWD', 840, 1044, 1940, 1.34, 6500, 6, 'muscle', '#dc2626', '840 hv tehtaan kiihdytysauto — keulii viivalta!', 'supercharger', false, true],
  // Saksa (AutobahnTuning.de)
  ['de_190e_evo2', "Mersu 190E 2.5-16 Evo II ('90)", 1990, 'Saksa', 3, 36500, 'i4', 'RWD', 265, 275, 1340, 1.12, 7800, 5, 'boxy_sedan', '#1e293b', '502 kpl valmistettu DTM-homologaatio jätti-takasiivellä!', 'na', false, true],
  ['de_sport_quattro', "Aatu Sport Kvattro S1 ('85)", 1985, 'Saksa', 4, 56000, 'i5', 'AWD', 330, 390, 1290, 1.32, 7600, 5, 'coupe', '#dc2626', 'Lyhytakselivälinen B-ryhmän katu-Kvattro suoraan Ingolstadtista!', 'turbo_race', false, true],
  ['de_m3_csl', "Bemari M3 CSL E46 ('03)", 2003, 'Saksa', 3, 39000, 'i6', 'RWD', 375, 380, 1385, 1.18, 8200, 6, 'coupe', '#64748b', 'Hiilikuitukatto, imuilmakotelo ja 110 kg kevyempi kuin vakio M3!', 'na', false, true],
  ['de_porsche_959', "Porsse 959 Biturbo ('87)", 1987, 'Saksa', 4, 74000, 'boxer', 'AWD', 450, 500, 1450, 1.36, 7600, 6, 'supercar', '#e2e8f0', '80-luvun teknologian ihme — tuplaturbo-bokseri ja neliveto!', 'turbo_race', false, true],

  // ===================== AHTIALAN HIGH-END & RACING -ERIKOISMALLIT =====================
  ['bmw_e46_m3_gtr_race', "Bemari M3 GTR E46 Racing ('01)", 2001, 'Saksa', 4, 340000, 'v8', 'RWD', 460, 480, 1120, 1.36, 8400, 6, 'coupe', '#e2e8f0', 'Alkuperäinen ALMS-rataversio 4.0L V8-moottorilla ja hiilikuitukorilla!', 'na', false, false],
  ['porsche_911_gt3_cup', "Porsse 911 GT3 Cup Racing ('08)", 2008, 'Saksa', 4, 245000, 'boxer', 'RWD', 465, 445, 1150, 1.38, 8500, 6, 'supercar', '#f8fafc', 'Tehtaan kilpa-911 suorakytkentälaatikolla ja rata-aerodynamiikalla!', 'na', false, false],
  ['ferrari_f40_lm', "Verrari F40 LM Racing ('92)", 1992, 'Italia', 4, 4500000, 'v8', 'RWD', 720, 706, 1050, 1.46, 8200, 5, 'supercar', '#dc2626', 'Michelotton rakentama 720 hv Le Mans -kilpaversio legendaarisesta F40:stä!', 'turbo_race', false, false],
  ['nissan_r34_gt500', "Nissani Taivaslinja GT-R JGTC Racing ('00)", 2000, 'Japani', 4, 290000, 'i6', 'RWD', 510, 560, 1100, 1.40, 8600, 6, 'jdm_coupe', '#dc2626', 'Japanin GT500-sarjan hiilikuituinen kilpa-Taivaslinja!', 'turbo_race', false, false],
  ['chevy_camaro_prostock', "Letukka Kamaaro Pro Stock ('05)", 2005, 'USA', 4, 175000, 'v8', 'RWD', 1350, 1180, 1065, 1.44, 9600, 5, 'promod', '#2563eb', 'Vapaastihengittävä 500 cid NHRA Pro Stock -kiihdytysauto!', 'itb_throttle', false, false],
  ['ford_mustang_funny_car', "Voorti Musti Nitro Dragster ('04)", 2004, 'USA', 4, 340000, 'topfuel', 'RWD', 2650, 3050, 1040, 1.68, 8500, 3, 'promod', '#f59e0b', 'Nitrometaanilla huutava putkirunkoinen Musti-kiihdytyspeto!', 'blower_pro', true, false],

  // ===================== DIESEL-KLASSIKOT & SUPERTURBO-AIHIOT =====================
  ['mercedes_w124_300td', "Mersu W124 300TD Diesel ('94)", 1994, 'Saksa', 1, 4900, 'i6', 'RWD', 136, 210, 1540, 0.85, 5200, 5, 'wagon', '#1e293b', 'Legendaarinen OM606-diesel! Mynä-pumpulla ja Holsetilla hirveä voimasavu-ohjus!'],
  ['volvo_740_d24tic', "Volle 740 D24TIC Diesel ('89)", 1989, 'Ruotsi', 1, 3600, 'i6', 'RWD', 122, 235, 1390, 0.85, 4900, 5, 'boxy_sedan', '#0d9488', 'Kuusisylinterinen turbotiisseli-Volle — puskee kunnon mustaa voimasavua!', 'turbo_street'],
  ['vw_golf_mk4_tdi', "Volkkari Rolf Mk4 1.9 TDI PD150 ('02)", 2002, 'Saksa', 2, 5400, 'i4', 'FWD', 150, 320, 1295, 0.90, 4800, 6, 'hatchback', '#e2e8f0', 'Pumppusuutin-TDI! Ohjelmalla ja isommalla ahtimella häijy voimasavukone.', 'turbo_street'],
  ['bmw_e46_330d', "Bemari E46 330d M57 ('03)", 2003, 'Saksa', 2, 11800, 'i6', 'RWD', 204, 410, 1590, 0.96, 4900, 6, 'boxy_sedan', '#1e293b', 'M57-suorakutonen diesel — järjetön alavääntö ja kestää kovia tehoja!', 'turbo_street'],
  ['audi_a4_30tdi', "Aatu A4 B7 3.0 TDI Kvattro ('06)", 2006, 'Saksa', 2, 14900, 'v6', 'AWD', 233, 450, 1690, 1.16, 4800, 6, 'wagon', '#2563eb', 'Nelivetoinen V6-turbodiesel — lähtee viivalta mustan savupilven saattelemana!', 'turbo_street'],
  ['dodge_ram_cummins', "Totke Ram 2500 Kumminssi 5.9 TD ('98)", 1998, 'USA', 3, 28500, 'i6', 'RWD', 235, 625, 2480, 0.92, 3600, 5, 'pickup', '#dc2626', '12-venttiilinen Kumminssi-kuorma-autodiesel! Vääntää asfaltin rullalle ja savuttaa!', 'turbo_street'],

  // ===================== LAUNEEN AUTOKAUPAN UUDET & MELKO UUDET PERUS- JA PREMIUM-AUTOT (2018–2024) =====================
  ['skoda_octavia_tdi', "Skeida Oktaavi Combi 2.0 TDI ('19)", 2019, 'Saksa', 2, 19900, 'i4', 'FWD', 150, 340, 1420, 0.94, 4800, 6, 'wagon', '#e2e8f0', 'Suomen suosituin perhefarmari — luotettava ja taloudellinen 2.0 TDI.', 'turbo_street'],
  ['vw_passat_20tdi', "Volkkari Passatti Variant 2.0 TDI ('20)", 2020, 'Saksa', 2, 24900, 'i4', 'FWD', 190, 400, 1560, 0.96, 4800, 6, 'wagon', '#1e293b', 'Siisti ja tilava maantiekiitäjä — vakaa peli Nelostielle!', 'turbo_street'],
  ['volvo_v60_d4', "Volle V60 D4 Diesel ('19)", 2019, 'Ruotsi', 2, 25900, 'i4', 'FWD', 190, 400, 1680, 0.96, 4800, 6, 'wagon', '#2563eb', 'Moderni ruotsalainen perhefarmari hyvällä väännöllä.', 'turbo_street'],
  ['toyota_corolla_2022', "Tojota Korolla 2.0 Hybrid ('22)", 2022, 'Japani', 2, 26900, 'i4', 'FWD', 184, 202, 1390, 0.95, 6200, 6, 'hatchback', '#e2e8f0', 'Varma, siisti ja pirteä nykyaikainen Korolla-viistoperä!'],
  ['ford_focus_st_21', "Voorti Focus ST 2.3 EcoBoost ('21)", 2021, 'Saksa', 2, 34900, 'i4', 'FWD', 280, 420, 1508, 1.04, 6500, 6, 'hatchback', '#ea580c', 'Moderni sporttinen perhe-hatchback 2.3-litraisella turbolla!', 'turbo_street'],
  ['audi_a4_b9_tdi', "Aatu A4 Avant 40 TDI Kvattro ('21)", 2021, 'Saksa', 2, 36500, 'i4', 'AWD', 204, 400, 1650, 1.18, 4800, 6, 'wagon', '#1e293b', 'Nykyaikainen neliveto-Aatu tyylikkäällä farmarikorilla.', 'turbo_street'],
  ['skoda_octavia_rs', "Skeida Oktaavi RS 2.0 TSI ('22)", 2022, 'Saksa', 2, 36800, 'i4', 'FWD', 245, 370, 1520, 1.02, 6600, 6, 'wagon', '#15803d', 'Pirteä RS-Octavia — arkena tilava, viikonloppuna ripeä!', 'turbo_street'],
  ['vw_golf_mk8_gti', "Volkkari Rolf Mk8 GTI ('23)", 2023, 'Saksa', 2, 42500, 'i4', 'FWD', 245, 370, 1463, 1.04, 6600, 6, 'hatchback', '#dc2626', 'Uuden sukupolven Golf GTI suoraan Launeen esittelyhallista!', 'turbo_street'],
  ['bmw_g20_330d', "Bemari 330d G20 xDrive ('21)", 2021, 'Saksa', 3, 44900, 'i6', 'AWD', 286, 650, 1745, 1.24, 5000, 6, 'boxy_sedan', '#1e293b', '650 Nm vääntävä moderni neliveto-diesel Bemari — kova lähtijä!', 'turbo_street'],
  ['mercedes_w206_c220d', "Mersu C 220d ('22)", 2022, 'Saksa', 2, 45900, 'i4', 'RWD', 200, 440, 1755, 1.00, 4800, 6, 'boxy_sedan', '#e2e8f0', 'Uuden korimallin C-Mersu tyylikkäällä takavedolla.', 'turbo_street'],
  ['bmw_g20_330i', "Bemari 330i G20 M-Sport ('22)", 2022, 'Saksa', 3, 46500, 'i4', 'RWD', 258, 400, 1545, 1.06, 6800, 6, 'boxy_sedan', '#2563eb', 'Tuore M-Sport 3-sarjalainen — täydellinen saksalainen premium-sedan.', 'turbo_street'],
  ['toyota_yaris_gr', "Tojota GR Jaris ('23)", 2023, 'Japani', 3, 48900, 'i4', 'AWD', 261, 360, 1280, 1.26, 7000, 6, 'hatchback', '#dc2626', 'Kevyt ja nelivetoinen moderni taskuraketti suoraan liikkeestä!', 'turbo_street'],
  ['volvo_v60_t6', "Volle V60 T6 Recharge AWD ('23)", 2023, 'Ruotsi', 3, 52900, 'i4', 'AWD', 350, 659, 2060, 1.24, 6500, 6, 'wagon', '#1e293b', 'Ruotsalainen 350 hv neliveto-premiumfarmari!', 'turbo_street'],
  ['kia_ev6_gt', "Kiia EV6 GT AWD ('24)", 2024, 'Etelä-Korea', 3, 64900, 'electric', 'AWD', 585, 740, 2185, 1.32, 12000, 1, 'hatchback', '#1e293b', '585 hv uusi sähköinen perhesportti nelivedolla!'],
];

const DIESEL_CAR_IDS = new Set([
  'mercedes_w123_300td',
  'toyota_hiace_sleeper',
  'mercedes_w124_300td',
  'volvo_740_d24tic',
  'vw_golf_mk4_tdi',
  'bmw_e46_330d',
  'audi_a4_30tdi',
  'dodge_ram_cummins',
  'skoda_octavia_tdi',
  'vw_passat_20tdi',
  'volvo_v60_d4',
  'audi_a4_b9_tdi',
  'bmw_g20_330d',
  'mercedes_w206_c220d',
]);

/** Realistic real-world European/Finnish market price overrides (€) */
const REALISTIC_PRICE_OVERRIDES: Record<string, number> = {
  // Hypercars, Exotics & Collector Icons
  ferrari_f40_lm: 4500000,
  ferrari_f40: 1950000,
  de_porsche_959: 1450000,
  koenigsegg_ccx: 1350000,
  jdm_nismo_400r: 980000,
  shelby_cobra_427: 680000,
  lamborghini_countach: 620000,
  porsche_911_rs73: 495000,
  de_sport_quattro: 460000,
  top_fuel_dragster: 450000,
  lancia_037: 420000,
  ford_gt_05: 395000,
  ford_mustang_funny_car: 340000,
  bmw_e46_m3_gtr_race: 340000,
  funny_car_nitro: 320000,
  peugeot_205_t16: 310000,
  jdm_nsx_r_na2: 295000,
  nissan_r34_gt500: 290000,
  de_190e_evo2: 275000,
  usa_superbird_70: 265000,
  usa_boss_429: 260000,
  porsche_911_gt3_cup: 245000,
  jdm_impreza_22b: 245000,
  usa_copo_camaro: 235000,
  promod_dragster: 210000,
  ferrari_testarossa: 195000,
  porsche_taycan_turbos: 195000,
  porsche_911_turbo: 175000,
  chevy_camaro_prostock: 175000,
  dodge_viper_acr: 155000,
  usa_challenger_demon: 148000,
  skyline_gtr_r34: 145000,
  porsche_997_turbo: 138000,
  lamborghini_gallardo: 138000,
  chevy_corvette_zr1: 135000,
  audi_r8_v10: 128000,
  de_m3_csl: 125000,
  tesla_models_plaid: 119000,
  renault_5_turbo: 118000,
  zeekr_001_fr: 118000,
  polestar_1: 115000,
  ferrari_308_gtb: 105000,
  dodge_challenger_hellcat: 98000,
  nissan_gtr_r35: 98000,
  honda_nsx_na1: 95000,
  opel_lotus_omega: 95000,
  dodge_viper_gts: 92000,
  ford_gt500_13: 89000,
  chevy_corvette_z06: 88000,
  bmw_e30_m3: 85000,
  aston_vantage_v8: 84000,
  toyota_supra_mk4: 82000,
  chevy_camaro_zl1: 82000,
  jdm_rx7_spirit_r: 82000,
  lancia_delta_hf: 79000,
  tvr_sagaris: 78000,
  hyundai_ioniq5_n: 76000,
  lotus_esprit_v8: 75000,
  xiaomi_su7_max: 72000,
  tesla_models_p100d: 68000,
  audi_rs2_avant: 68000,
  mercedes_c63_amg: 66000,
  plymouth_cuda_70: 68000,
  dodge_charger_69: 65000,
  chevy_chevelle_70: 64000,
  skyline_gtr_r33: 62000,
  tvr_cerbera_45: 62000,
  bmw_m3_e92: 59000,
  mercedes_500e: 58000,
  byd_han_ev: 58000,
  polestar_2_perf: 57000,
  byd_seal_awd: 56000,
  tesla_model3_perf: 55000,
  bmw_e60_m5: 54000,
  audi_rs4_b7: 54000,
  skyline_gtr_r32: 52000,
  cadillac_cts_v: 52000,
  mercedes_e55_amg: 49000,
  bmw_e46_m3: 48000,
  audi_ur_quattro: 48000,
  ford_escort_cosworth: 48000,
  ford_sierra_cosworth: 46000,
  mazda_rx7_fd: 46000,
  mg4_xpower: 43000,
  bmw_e39_m5: 42000,
  renault_clio_v6: 42000,
  subaru_impreza_sti: 38000,
  mitsubishi_evo9: 39000,
  mitsubishi_evo6: 37000,
  bmw_e36_m3: 34000,
  honda_s2000: 32000,
  bmw_e34_m5: 34000,
  bmw_e28_m5: 36000,
  toyota_ae86: 29500,
};

const RACING_EDITION_IDS = new Set([
  'bmw_e46_m3_gtr_race',
  'porsche_911_gt3_cup',
  'ferrari_f40_lm',
  'nissan_r34_gt500',
  'chevy_camaro_prostock',
  'ford_mustang_funny_car',
  'top_fuel_dragster',
  'funny_car_nitro',
  'promod_dragster',
  'dodge_viper_acr',
  'de_190e_evo2',
  'de_m3_csl',
  'de_sport_quattro',
  'jdm_nsx_r_na2',
  'jdm_nismo_400r',
  'jdm_impreza_22b',
  'usa_challenger_demon',
  'usa_copo_camaro',
  'usa_superbird_70',
]);

function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function toDecade(year: number): CarDecade {
  const d = Math.floor(year / 10) * 10;
  if (d <= 1950) return 1950;
  if (d >= 2020) return 2020;
  return d as CarDecade;
}

const REWARD_ONLY_CAR_IDS = new Set([
  'kk_kasari_starlet_grb',
  'kk_fwd_civic_spoon',
  'kk_autobahn_m5_touring',
  'kk_jdm_midnight_r32',
  'kk_awd_lancia_s4',
  'kk_usa_hemi_cuda_ss',
  'kk_ev_rimac_nevera',
  'kk_outlaw_nova_tt',
]);

const MID_ENGINE_CAR_IDS = new Set([
  'honda_nsx_na1',
  'jdm_nsx_r_na2',
  'ferrari_f40_lm',
  'usa_ford_gt40_mk2',
  'de_clk_gtr_98',
  'de_carrera_gt_04',
  'kk_awd_lancia_s4',
  'kk_ev_rimac_nevera',
]);

export const ALL_200_CARS: CarModel[] = RAW_200_CARS.map(
  ([
    id,
    name,
    year,
    country,
    tier,
    rawPrice,
    engineType,
    drivetrain,
    baseHp,
    baseTorqueNm,
    baseWeightKg,
    baseGrip,
    redlineRpm,
    gears,
    bodyStyle,
    defaultColor,
    description,
    defaultInduction,
    requiresNitro,
    importOnly,
  ]) => {
    const price = REALISTIC_PRICE_OVERRIDES[id] ?? rawPrice;
    const isRacingEdition = RACING_EDITION_IDS.has(id);
    const isDragster = bodyStyle === 'topfuel' || bodyStyle === 'promod';

    // Strict Dealership Classification:
    // 1. Ahtiala High-End & Racing: Dragsters, Racing Editions, Supercars, Hypercars & High-End Collector Icons
    // 2. Launeen Autokauppa: ONLY new & fairly new everyday / brand-premium cars (year >= 2018, no classics or exotics!)
    // 3. Mukkulan Jobbari: All older used cars, classics, projects & enthusiast cars (year < 2018)
    const isHighEndSpecial =
      isDragster ||
      isRacingEdition ||
      bodyStyle === 'supercar' ||
      id === 'porsche_taycan_turbos' ||
      id === 'zeekr_001_fr' ||
      id === 'polestar_1' ||
      id === 'tesla_models_plaid' ||
      (tier === 4 && year < 2018) ||
      (year < 2018 && price >= 45000);

    let dealership: CarModel['dealership'] = 'mukkula';
    if (isHighEndSpecial) {
      dealership = 'ahtiala';
    } else if (year >= 2018) {
      dealership = 'laune';
    } else {
      dealership = 'mukkula';
    }

    // New vs Used classification:
    // - Launeen Autokauppa: 2022+ models are UUSI; 2018-2021 models are low-mileage KÄYTETTY (no rust)
    // - Ahtiala: Racing/Dragster builds & 2022+ models are UUSI; collector exotics are KÄYTETTY (mint showroom condition)
    // - Mukkulan Jobbari: ALWAYS KÄYTETTY (with realistic mileage, condition & visible rust on rougher older cars!)
    const isNew =
      dealership === 'mukkula'
        ? false
        : year >= 2022 || isDragster || isRacingEdition;

    const h = hashId(id);
    const usedConditionPct = isNew
      ? 100
      : dealership === 'mukkula'
        ? 46 + (h % 42) // 46%..87% backyard used condition
        : dealership === 'laune'
          ? 90 + (h % 9) // 90%..98% recent trade-in condition
          : 86 + (h % 13); // 86%..98% showroom inspected collector condition

    const usedMileageKm = isNew
      ? 0
      : dealership === 'mukkula'
        ? (135 + (h % 245)) * 1000 // 135 000 - 380 000 km
        : dealership === 'laune'
          ? (18 + (h % 58)) * 1000 // 18 000 - 76 000 km (fairly new!)
          : (15 + (h % 85)) * 1000; // 15 000 - 100 000 km

    // Visible rust on Mukkula used cars when condition < 74% (older / rougher cars show more rust!)
    const rustLevel =
      dealership === 'mukkula' && usedConditionPct < 74
        ? Number(Math.min(0.92, (76 - usedConditionPct) / 36).toFixed(2))
        : 0;

    return {
      id,
      name,
      year,
      decade: toDecade(year),
      country,
      tier,
      price,
      engineType,
      drivetrain,
      baseHp,
      baseTorqueNm,
      baseWeightKg,
      baseGrip,
      redlineRpm,
      idleRpm: engineType === 'topfuel' ? 1600 : engineType === 'v8' ? 750 : 900,
      gears,
      defaultColor,
      fuelCapacity: bodyStyle === 'van' || bodyStyle === 'pickup' ? 75 : tier >= 3 ? 68 : 48,
      bodyStyle,
      lengthPx: bodyStyle === 'topfuel' ? 118 : bodyStyle === 'promod' ? 98 : bodyStyle === 'muscle' || bodyStyle === 'pickup' ? 90 : 78,
      widthPx: bodyStyle === 'muscle' || bodyStyle === 'van' ? 37 : 34,
      description,
      defaultInduction,
      defaultDiff: tier >= 3 || isRacingEdition || bodyStyle === 'supercar' ? 'lsd_clutch' : 'open',
      isMidEngine: bodyStyle === 'supercar' || MID_ENGINE_CAR_IDS.has(id),
      rewardOnly: REWARD_ONLY_CAR_IDS.has(id),
      requiresNitro,
      isDiesel: DIESEL_CAR_IDS.has(id),
      importOnly,
      dealership,
      isNew,
      isRacingEdition,
      usedConditionPct,
      usedMileageKm,
      rustLevel,
    };
  }
);
