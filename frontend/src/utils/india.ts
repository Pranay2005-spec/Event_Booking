export interface IndiaCity {
  name: string;
  lat: number;
  lng: number;
}

export interface IndiaState {
  name: string;
  code: string;
  lat: number;
  lng: number;
  cities: IndiaCity[];
}

export interface LocatedCity {
  state: IndiaState;
  city: IndiaCity;
}

export interface EventLocation {
  /** State / UT name, or `ALL_INDIA`. */
  state: string;
  /** City name, or `ALL_CITIES`. */
  city: string;
}

export const ALL_INDIA = 'All India';
export const ALL_CITIES = 'All cities';

export const INDIA_CENTER: [number, number] = [22.9734, 78.6569];

/**
 * All 28 states and 8 union territories with their capitals (or main hubs)
 * and a short list of the cities people actually book events in.
 */
export const INDIA_STATES: IndiaState[] = [
  {
    name: 'Andhra Pradesh',
    code: 'AP',
    lat: 16.5131,
    lng: 80.5165,
    cities: [
      { name: 'Amaravati', lat: 16.5131, lng: 80.5165 },
      { name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185 },
      { name: 'Vijayawada', lat: 16.5062, lng: 80.648 },
      { name: 'Tirupati', lat: 13.6288, lng: 79.4192 },
    ],
  },
  {
    name: 'Arunachal Pradesh',
    code: 'AR',
    lat: 27.0844,
    lng: 93.6053,
    cities: [
      { name: 'Itanagar', lat: 27.0844, lng: 93.6053 },
      { name: 'Naharlagun', lat: 27.1047, lng: 93.6951 },
      { name: 'Pasighat', lat: 28.0667, lng: 95.3333 },
    ],
  },
  {
    name: 'Assam',
    code: 'AS',
    lat: 26.1433,
    lng: 91.7898,
    cities: [
      { name: 'Guwahati', lat: 26.1445, lng: 91.7362 },
      { name: 'Dispur', lat: 26.1433, lng: 91.7898 },
      { name: 'Dibrugarh', lat: 27.4728, lng: 94.912 },
      { name: 'Silchar', lat: 24.8333, lng: 92.7789 },
    ],
  },
  {
    name: 'Bihar',
    code: 'BR',
    lat: 25.5941,
    lng: 85.1376,
    cities: [
      { name: 'Patna', lat: 25.5941, lng: 85.1376 },
      { name: 'Gaya', lat: 24.7955, lng: 85.0002 },
      { name: 'Bhagalpur', lat: 25.2425, lng: 86.9842 },
    ],
  },
  {
    name: 'Chhattisgarh',
    code: 'CG',
    lat: 21.2514,
    lng: 81.6296,
    cities: [
      { name: 'Raipur', lat: 21.2514, lng: 81.6296 },
      { name: 'Bhilai', lat: 21.1938, lng: 81.3509 },
      { name: 'Bilaspur', lat: 22.0797, lng: 82.1409 },
    ],
  },
  {
    name: 'Goa',
    code: 'GA',
    lat: 15.4909,
    lng: 73.8278,
    cities: [
      { name: 'Panaji', lat: 15.4909, lng: 73.8278 },
      { name: 'Margao', lat: 15.2832, lng: 73.9862 },
      { name: 'Calangute', lat: 15.5439, lng: 73.7553 },
    ],
  },
  {
    name: 'Gujarat',
    code: 'GJ',
    lat: 23.2156,
    lng: 72.6369,
    cities: [
      { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { name: 'Gandhinagar', lat: 23.2156, lng: 72.6369 },
      { name: 'Surat', lat: 21.1702, lng: 72.8311 },
      { name: 'Vadodara', lat: 22.3072, lng: 73.1812 },
      { name: 'Rajkot', lat: 22.3039, lng: 70.8022 },
    ],
  },
  {
    name: 'Haryana',
    code: 'HR',
    lat: 30.7333,
    lng: 76.7794,
    cities: [
      { name: 'Gurugram', lat: 28.4595, lng: 77.0266 },
      { name: 'Faridabad', lat: 28.4089, lng: 77.3178 },
      { name: 'Panipat', lat: 29.3909, lng: 76.9635 },
      { name: 'Ambala', lat: 30.3752, lng: 76.7821 },
    ],
  },
  {
    name: 'Himachal Pradesh',
    code: 'HP',
    lat: 31.1048,
    lng: 77.1734,
    cities: [
      { name: 'Shimla', lat: 31.1048, lng: 77.1734 },
      { name: 'Manali', lat: 32.2396, lng: 77.1887 },
      { name: 'Dharamshala', lat: 32.219, lng: 76.3234 },
    ],
  },
  {
    name: 'Jharkhand',
    code: 'JH',
    lat: 23.3441,
    lng: 85.3096,
    cities: [
      { name: 'Ranchi', lat: 23.3441, lng: 85.3096 },
      { name: 'Jamshedpur', lat: 22.8046, lng: 86.2029 },
      { name: 'Dhanbad', lat: 23.7957, lng: 86.4304 },
    ],
  },
  {
    name: 'Karnataka',
    code: 'KA',
    lat: 12.9716,
    lng: 77.5946,
    cities: [
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
      { name: 'Mysuru', lat: 12.2958, lng: 76.6394 },
      { name: 'Mangaluru', lat: 12.9141, lng: 74.856 },
      { name: 'Hubballi', lat: 15.3647, lng: 75.124 },
    ],
  },
  {
    name: 'Kerala',
    code: 'KL',
    lat: 8.5241,
    lng: 76.9366,
    cities: [
      { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366 },
      { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
      { name: 'Kozhikode', lat: 11.2588, lng: 75.7804 },
      { name: 'Thrissur', lat: 10.5276, lng: 76.2144 },
    ],
  },
  {
    name: 'Madhya Pradesh',
    code: 'MP',
    lat: 23.2599,
    lng: 77.4126,
    cities: [
      { name: 'Bhopal', lat: 23.2599, lng: 77.4126 },
      { name: 'Indore', lat: 22.7196, lng: 75.8577 },
      { name: 'Gwalior', lat: 26.2183, lng: 78.1828 },
      { name: 'Jabalpur', lat: 23.1815, lng: 79.9864 },
    ],
  },
  {
    name: 'Maharashtra',
    code: 'MH',
    lat: 19.076,
    lng: 72.8777,
    cities: [
      { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
      { name: 'Pune', lat: 18.5204, lng: 73.8567 },
      { name: 'Nagpur', lat: 21.1458, lng: 79.0882 },
      { name: 'Nashik', lat: 19.9975, lng: 73.7898 },
      { name: 'Aurangabad', lat: 19.8762, lng: 75.3433 },
    ],
  },
  {
    name: 'Manipur',
    code: 'MN',
    lat: 24.817,
    lng: 93.9368,
    cities: [
      { name: 'Imphal', lat: 24.817, lng: 93.9368 },
      { name: 'Thoubal', lat: 24.6333, lng: 94.0167 },
      { name: 'Churachandpur', lat: 24.3333, lng: 93.6833 },
    ],
  },
  {
    name: 'Meghalaya',
    code: 'ML',
    lat: 25.5788,
    lng: 91.8933,
    cities: [
      { name: 'Shillong', lat: 25.5788, lng: 91.8933 },
      { name: 'Tura', lat: 25.514, lng: 90.2027 },
      { name: 'Cherrapunji', lat: 25.3, lng: 91.7 },
    ],
  },
  {
    name: 'Mizoram',
    code: 'MZ',
    lat: 23.7271,
    lng: 92.7176,
    cities: [
      { name: 'Aizawl', lat: 23.7271, lng: 92.7176 },
      { name: 'Lunglei', lat: 22.8879, lng: 92.7327 },
    ],
  },
  {
    name: 'Nagaland',
    code: 'NL',
    lat: 25.6751,
    lng: 94.1086,
    cities: [
      { name: 'Kohima', lat: 25.6751, lng: 94.1086 },
      { name: 'Dimapur', lat: 25.9063, lng: 93.7276 },
      { name: 'Mokokchung', lat: 26.3223, lng: 94.519 },
    ],
  },
  {
    name: 'Odisha',
    code: 'OD',
    lat: 20.2961,
    lng: 85.8245,
    cities: [
      { name: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
      { name: 'Cuttack', lat: 20.4625, lng: 85.883 },
      { name: 'Puri', lat: 19.8135, lng: 85.8312 },
    ],
  },
  {
    name: 'Punjab',
    code: 'PB',
    lat: 30.7333,
    lng: 76.7794,
    cities: [
      { name: 'Ludhiana', lat: 30.901, lng: 75.8573 },
      { name: 'Amritsar', lat: 31.634, lng: 74.8723 },
      { name: 'Jalandhar', lat: 31.326, lng: 75.5762 },
    ],
  },
  {
    name: 'Rajasthan',
    code: 'RJ',
    lat: 26.9124,
    lng: 75.7873,
    cities: [
      { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
      { name: 'Jodhpur', lat: 26.2389, lng: 73.0243 },
      { name: 'Udaipur', lat: 24.5854, lng: 73.7125 },
      { name: 'Kota', lat: 25.2138, lng: 75.8648 },
    ],
  },
  {
    name: 'Sikkim',
    code: 'SK',
    lat: 27.3389,
    lng: 88.6065,
    cities: [
      { name: 'Gangtok', lat: 27.3389, lng: 88.6065 },
      { name: 'Namchi', lat: 27.1667, lng: 88.35 },
      { name: 'Pelling', lat: 27.3, lng: 88.2333 },
    ],
  },
  {
    name: 'Tamil Nadu',
    code: 'TN',
    lat: 13.0827,
    lng: 80.2707,
    cities: [
      { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
      { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
      { name: 'Madurai', lat: 9.9252, lng: 78.1198 },
      { name: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047 },
    ],
  },
  {
    name: 'Telangana',
    code: 'TS',
    lat: 17.385,
    lng: 78.4867,
    cities: [
      { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
      { name: 'Warangal', lat: 17.9689, lng: 79.5941 },
      { name: 'Nizamabad', lat: 18.6725, lng: 78.0941 },
    ],
  },
  {
    name: 'Tripura',
    code: 'TR',
    lat: 23.8315,
    lng: 91.2868,
    cities: [
      { name: 'Agartala', lat: 23.8315, lng: 91.2868 },
      { name: 'Dharmanagar', lat: 24.3667, lng: 92.1667 },
    ],
  },
  {
    name: 'Uttar Pradesh',
    code: 'UP',
    lat: 26.8467,
    lng: 80.9462,
    cities: [
      { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
      { name: 'Kanpur', lat: 26.4499, lng: 80.3319 },
      { name: 'Varanasi', lat: 25.3176, lng: 82.9739 },
      { name: 'Agra', lat: 27.1767, lng: 78.0081 },
      { name: 'Noida', lat: 28.5355, lng: 77.391 },
    ],
  },
  {
    name: 'Uttarakhand',
    code: 'UK',
    lat: 30.3165,
    lng: 78.0322,
    cities: [
      { name: 'Dehradun', lat: 30.3165, lng: 78.0322 },
      { name: 'Haridwar', lat: 29.9457, lng: 78.1642 },
      { name: 'Rishikesh', lat: 30.0869, lng: 78.2676 },
      { name: 'Nainital', lat: 29.3803, lng: 79.4636 },
    ],
  },
  {
    name: 'West Bengal',
    code: 'WB',
    lat: 22.5726,
    lng: 88.3639,
    cities: [
      { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
      { name: 'Siliguri', lat: 26.7271, lng: 88.3953 },
      { name: 'Darjeeling', lat: 27.041, lng: 88.2663 },
      { name: 'Durgapur', lat: 23.5204, lng: 87.3119 },
    ],
  },
  {
    name: 'Delhi',
    code: 'DL',
    lat: 28.6139,
    lng: 77.209,
    cities: [
      { name: 'New Delhi', lat: 28.6139, lng: 77.209 },
      { name: 'Delhi', lat: 28.7041, lng: 77.1025 },
      { name: 'Dwarka', lat: 28.5921, lng: 77.046 },
    ],
  },
  {
    name: 'Jammu and Kashmir',
    code: 'JK',
    lat: 34.0837,
    lng: 74.7973,
    cities: [
      { name: 'Srinagar', lat: 34.0837, lng: 74.7973 },
      { name: 'Jammu', lat: 32.7266, lng: 74.857 },
    ],
  },
  {
    name: 'Ladakh',
    code: 'LA',
    lat: 34.1526,
    lng: 77.5771,
    cities: [
      { name: 'Leh', lat: 34.1526, lng: 77.5771 },
      { name: 'Kargil', lat: 34.5538, lng: 76.1349 },
    ],
  },
  {
    name: 'Puducherry',
    code: 'PY',
    lat: 11.9416,
    lng: 79.8083,
    cities: [
      { name: 'Puducherry', lat: 11.9416, lng: 79.8083 },
      { name: 'Karaikal', lat: 10.9254, lng: 79.838 },
    ],
  },
  {
    name: 'Chandigarh',
    code: 'CH',
    lat: 30.7333,
    lng: 76.7794,
    cities: [{ name: 'Chandigarh', lat: 30.7333, lng: 76.7794 }],
  },
  {
    name: 'Andaman and Nicobar Islands',
    code: 'AN',
    lat: 11.6234,
    lng: 92.7265,
    cities: [{ name: 'Port Blair', lat: 11.6234, lng: 92.7265 }],
  },
  {
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    code: 'DN',
    lat: 20.3974,
    lng: 72.8328,
    cities: [
      { name: 'Daman', lat: 20.3974, lng: 72.8328 },
      { name: 'Silvassa', lat: 20.2738, lng: 73.0148 },
    ],
  },
  {
    name: 'Lakshadweep',
    code: 'LD',
    lat: 10.5669,
    lng: 72.642,
    cities: [{ name: 'Kavaratti', lat: 10.5669, lng: 72.642 }],
  },
];

/** Common alternate spellings people type or older datasets use. */
const CITY_ALIASES: Record<string, string> = {
  bangalore: 'bengaluru',
  bombay: 'mumbai',
  calcutta: 'kolkata',
  madras: 'chennai',
  gurgaon: 'gurugram',
  mysore: 'mysuru',
  trivandrum: 'thiruvananthapuram',
  cochin: 'kochi',
  pondicherry: 'puducherry',
  baroda: 'vadodara',
  poona: 'pune',
  mangalore: 'mangaluru',
  hubli: 'hubballi',
  trichy: 'tiruchirappalli',
  vizag: 'visakhapatnam',
};

const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, ' ');

export const cityKey = (value: string) => {
  const key = normalize(value);
  return CITY_ALIASES[key] ?? key;
};

const STATE_BY_KEY = new Map(
  INDIA_STATES.map((state) => [normalize(state.name), state]),
);

const CITY_INDEX = new Map<string, LocatedCity>();

for (const state of INDIA_STATES) {
  for (const city of state.cities) {
    const key = cityKey(city.name);
    if (!CITY_INDEX.has(key)) {
      CITY_INDEX.set(key, { state, city });
    }
  }
}

export const ALL_STATE_NAMES = INDIA_STATES.map((state) => state.name);

export const stateByName = (name: string): IndiaState | null =>
  STATE_BY_KEY.get(normalize(name)) ?? null;

export const stateForCity = (city: string): IndiaState | null =>
  CITY_INDEX.get(cityKey(city))?.state ?? null;

export const locatedCity = (city: string): LocatedCity | null =>
  CITY_INDEX.get(cityKey(city)) ?? null;

export const citiesForState = (stateName: string): IndiaCity[] => {
  const state = stateByName(stateName);
  if (state) return state.cities;
  return Array.from(new Set(INDIA_STATES.flatMap((item) => item.cities)));
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const distanceKm = (
  first: { lat: number; lng: number },
  second: { lat: number; lng: number },
) => {
  const earthRadius = 6371;
  const deltaLat = toRadians(second.lat - first.lat);
  const deltaLng = toRadians(second.lng - first.lng);
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(first.lat)) *
      Math.cos(toRadians(second.lat)) *
      Math.sin(deltaLng / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const nearestCity = (lat: number, lng: number): LocatedCity | null => {
  let closest: LocatedCity | null = null;
  let closestDistance = Infinity;

  for (const state of INDIA_STATES) {
    for (const city of state.cities) {
      const distance = distanceKm({ lat, lng }, city);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = { state, city };
      }
    }
  }

  return closest;
};

export const nearestState = (lat: number, lng: number): IndiaState | null => {
  let closest: IndiaState | null = null;
  let closestDistance = Infinity;

  for (const state of INDIA_STATES) {
    const distance = distanceKm({ lat, lng }, state);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = state;
    }
  }

  return closest;
};

export const ALL_INDIA_LOCATION: EventLocation = {
  state: ALL_INDIA,
  city: ALL_CITIES,
};

export const locationLabel = (location: EventLocation): string => {
  if (location.city !== ALL_CITIES) return location.city;
  if (location.state !== ALL_INDIA) return location.state;
  return ALL_INDIA;
};

export const locationForCity = (city: string): EventLocation => {
  const found = locatedCity(city);
  if (!found) return ALL_INDIA_LOCATION;
  return { state: found.state.name, city: found.city.name };
};

/** Coordinates for an event city, or `null` when we have never heard of it. */
export const coordinatesForEvent = (
  city: string,
): { lat: number; lng: number } | null => {
  const found = locatedCity(city);
  return found ? { lat: found.city.lat, lng: found.city.lng } : null;
};

const LOCATION_STORAGE_KEY = 'eventhub:location';
const LEGACY_CITY_KEY = 'eventhub:city';

export const readSavedLocation = (): EventLocation => {
  try {
    const raw = window.localStorage.getItem(LOCATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EventLocation>;
      if (
        typeof parsed.state === 'string' &&
        typeof parsed.city === 'string' &&
        (parsed.state === ALL_INDIA || stateByName(parsed.state))
      ) {
        return { state: parsed.state, city: parsed.city };
      }
    }
  } catch {
    /* fall through to the legacy key */
  }

  const legacyCity = window.localStorage.getItem(LEGACY_CITY_KEY);
  if (legacyCity && legacyCity !== ALL_CITIES) {
    const found = locatedCity(legacyCity);
    if (found) return { state: found.state.name, city: found.city.name };
  }

  return ALL_INDIA_LOCATION;
};

export const persistLocation = (location: EventLocation) => {
  try {
    window.localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
  } catch {
    /* storage can be unavailable in private mode — selection still works in-memory */
  }
};
