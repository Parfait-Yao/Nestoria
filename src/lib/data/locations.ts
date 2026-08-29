export interface CityLocation {
  city: string;
  lat: number;
  lng: number;
  neighborhoods: string[];
}

export const LOCATIONS: CityLocation[] = [
  {
    city: "Abidjan",
    lat: 5.3600,
    lng: -4.0083,
    neighborhoods: [
      "Cocody",
      "Riviera",
      "II Plateaux",
      "Angré",
      "Plateau",
      "Marcory",
      "Zone 4",
      "Treichville",
      "Yopougon",
      "Bingerville",
    ],
  },
  {
    city: "Bouaké",
    lat: 7.6906,
    lng: -5.0304,
    neighborhoods: ["Air France", "Belleville", "Koko"],
  },
  {
    city: "Grand-Bassam",
    lat: 5.2000,
    lng: -3.7333,
    neighborhoods: ["Quartier France", "Impérial", "Ancien Bassam"],
  },
  {
    city: "Yamoussoukro",
    lat: 6.8276,
    lng: -5.2893,
    neighborhoods: ["Habitat", "Millionnaire", "Kokrenou"],
  },
  {
    city: "San-Pédro",
    lat: 4.7485,
    lng: -6.6363,
    neighborhoods: ["Centre-ville", "Bardo", "Séwéké", "Zone portuaire"],
  },
  {
    city: "Korhogo",
    lat: 9.4580,
    lng: -5.6296,
    neighborhoods: ["Centre-ville", "Soba", "Petit Paris"],
  },
  {
    city: "Daloa",
    lat: 6.8770,
    lng: -6.4502,
    neighborhoods: ["Centre-ville", "Tazibouo", "Lobia"],
  },
  {
    city: "Man",
    lat: 7.4125,
    lng: -7.5533,
    neighborhoods: ["Centre-ville", "Domoraud", "Libreville"],
  },
  {
    city: "Gagnoa",
    lat: 6.1319,
    lng: -5.9506,
    neighborhoods: ["Centre-ville", "Nouveau quartier"],
  },
  {
    city: "Divo",
    lat: 5.8372,
    lng: -5.3572,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Abengourou",
    lat: 6.7297,
    lng: -3.4964,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Agboville",
    lat: 5.9280,
    lng: -4.2144,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Anyama",
    lat: 5.4944,
    lng: -4.0511,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Dabou",
    lat: 5.3197,
    lng: -4.3775,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Adzopé",
    lat: 6.1058,
    lng: -3.8611,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Bondoukou",
    lat: 8.0402,
    lng: -2.8000,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Odienné",
    lat: 9.5089,
    lng: -7.5642,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Ferkessédougou",
    lat: 9.5975,
    lng: -5.1900,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Séguéla",
    lat: 7.9614,
    lng: -6.6742,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Soubré",
    lat: 5.7847,
    lng: -6.5931,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Toumodi",
    lat: 6.5528,
    lng: -5.0175,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
  {
    city: "Aboisso",
    lat: 5.4681,
    lng: -3.2072,
    neighborhoods: ["Centre-ville", "Zone résidentielle"],
  },
];

/** Bounding box for Côte d'Ivoire — used to avoid mis-assigning a city when the visitor is abroad. */
const CI_BOUNDS = { latMin: 4.0, latMax: 10.8, lngMin: -8.7, lngMax: -2.4 };

export function isWithinCotedIvoire(lat: number, lng: number): boolean {
  return lat >= CI_BOUNDS.latMin && lat <= CI_BOUNDS.latMax && lng >= CI_BOUNDS.lngMin && lng <= CI_BOUNDS.lngMax;
}

export const ALL_CITIES = LOCATIONS.map((l) => l.city);

export function neighborhoodsForCity(city?: string): string[] {
  if (!city) return LOCATIONS.flatMap((l) => l.neighborhoods);
  return LOCATIONS.find((l) => l.city === city)?.neighborhoods ?? [];
}

/** Haversine distance in km between two lat/lng points. */
function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

/** Closest known city to given coordinates. */
export function nearestCity(lat: number, lng: number): string {
  let closest = LOCATIONS[0];
  let closestDist = Infinity;
  for (const loc of LOCATIONS) {
    const dist = distanceKm(lat, lng, loc.lat, loc.lng);
    if (dist < closestDist) {
      closestDist = dist;
      closest = loc;
    }
  }
  return closest.city;
}
