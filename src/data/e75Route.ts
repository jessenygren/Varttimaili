export type E75Direction = 'north' | 'south';

export interface E75City {
  id: string;
  name: string;
  direction: E75Direction;
  distanceKm: number; // Real road distance from Lahti along Valtatie 4 / E75
  rewardEur: number; // Courier payout from Esson ilmoitustaulu
  minDivisionIndex: number; // 0 = 5. Div, 1 = 4. Div, 2 = 3. Div, 3 = 2. Div, 4 = 1. Div
  cargoTitle: string;
  isEndOfRoad?: boolean;
}

// Official cities (kaupungit — no small villages/municipalities) along Valtatie 4 / E75 from Lahti
export const E75_CITIES_SOUTH: E75City[] = [
  {
    id: 'jarvenpaa',
    name: 'Järvenpää',
    direction: 'south',
    distanceKm: 65,
    rewardEur: 700,
    minDivisionIndex: 0,
    cargoTitle: 'Tiivistesarja & sytytystulpat',
  },
  {
    id: 'kerava',
    name: 'Kerava',
    direction: 'south',
    distanceKm: 76,
    rewardEur: 800,
    minDivisionIndex: 0,
    cargoTitle: 'Kytkinpaketti kiiretoimituksena',
  },
  {
    id: 'vantaa',
    name: 'Vantaa',
    direction: 'south',
    distanceKm: 88,
    rewardEur: 900,
    minDivisionIndex: 0,
    cargoTitle: 'Lentorahdin viritysosapaketti',
  },
  {
    id: 'helsinki',
    name: 'Helsinki',
    direction: 'south',
    distanceKm: 105,
    rewardEur: 1000,
    minDivisionIndex: 0,
    cargoTitle: 'Erikoiskuriiri Sataman varikolle',
    isEndOfRoad: true,
  },
];

export const E75_CITIES_NORTH: E75City[] = [
  {
    id: 'heinola',
    name: 'Heinola',
    direction: 'north',
    distanceKm: 35,
    rewardEur: 450,
    minDivisionIndex: 0,
    cargoTitle: 'Pikatoimitus Tähtihovin rampille',
  },
  {
    id: 'jyvaskyla',
    name: 'Jyväskylä',
    direction: 'north',
    distanceKm: 170,
    rewardEur: 2800,
    minDivisionIndex: 1,
    cargoTitle: 'Rallitallin varaosa-arkku',
  },
  {
    id: 'aanekoski',
    name: 'Äänekoski',
    direction: 'north',
    distanceKm: 215,
    rewardEur: 4500,
    minDivisionIndex: 1,
    cargoTitle: 'Koneistamon kiireellinen sylinterikansi',
  },
  {
    id: 'viitasaari',
    name: 'Viitasaari',
    direction: 'north',
    distanceKm: 270,
    rewardEur: 7500,
    minDivisionIndex: 2,
    cargoTitle: 'Kisapolttoaineen lisäainelaatikko',
  },
  {
    id: 'oulu',
    name: 'Oulu',
    direction: 'north',
    distanceKm: 510,
    rewardEur: 28000,
    minDivisionIndex: 3,
    cargoTitle: 'Pohjoisen kiihdytystiimin ahdinsarja',
  },
  {
    id: 'kemi',
    name: 'Kemi',
    direction: 'north',
    distanceKm: 615,
    rewardEur: 55000,
    minDivisionIndex: 3,
    cargoTitle: 'Meri-Lapin erikoisvoimansiirto',
  },
  {
    id: 'rovaniemi',
    name: 'Rovaniemi',
    direction: 'north',
    distanceKm: 730,
    rewardEur: 100000,
    minDivisionIndex: 4,
    cargoTitle: 'Napapiirin VIP-pikakuriiri (Nelostien päätepiste)',
    isEndOfRoad: true,
  },
];

export const ALL_E75_CITIES: E75City[] = [...E75_CITIES_SOUTH, ...E75_CITIES_NORTH];

export function getCitiesForDirection(dir: E75Direction): E75City[] {
  return dir === 'north' ? E75_CITIES_NORTH : E75_CITIES_SOUTH;
}

export function getCityById(id: string): E75City | undefined {
  return ALL_E75_CITIES.find((c) => c.id === id);
}

export function getEndDistanceKm(dir: E75Direction): number {
  const list = getCitiesForDirection(dir);
  return list[list.length - 1].distanceKm;
}

/**
 * Returns exactly 2 distinct unlocked courier gigs for the given week & division.
 * Deterministic per week so the board stays stable all week and refreshes every Monday.
 */
export function getWeeklyCourierOffers(week: number, divisionIndex: number): E75City[] {
  const unlocked = ALL_E75_CITIES.filter((c) => c.minDivisionIndex <= divisionIndex);
  if (unlocked.length <= 2) return unlocked;

  // Prefer featuring one from the highest unlocked tier + one varied unlocked city
  const topTier = unlocked.filter((c) => c.minDivisionIndex === divisionIndex);
  const first =
    topTier.length > 0
      ? topTier[(week - 1) % topTier.length]
      : unlocked[(week - 1) % unlocked.length];

  const remaining = unlocked.filter((c) => c.id !== first.id);
  const second = remaining[(week * 3 + divisionIndex) % remaining.length];

  return [first, second].sort((a, b) => a.distanceKm - b.distanceKm);
}

// Road-trip odometer compression factor so real Finnish distances (35 km .. 730 km)
// feel exciting and achievable in a single high-speed motorway session!
export const E75_DISTANCE_SCALE = 15;
