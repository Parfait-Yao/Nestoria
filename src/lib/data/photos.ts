import type { PropertyType } from "@/lib/types";

/**
 * Curated Unsplash photo IDs (verified reachable), grouped by subject.
 * No API key needed — images.unsplash.com CDN URLs are stable per-photo.
 */
function unsplash(id: string, width: number, height?: number) {
  const h = height ? `&h=${height}` : "";
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}${h}&q=80`;
}

const HOUSE_EXTERIOR_IDS = [
  "1600596542815-ffad4c1539a9",
  "1600607687939-ce8a6c25118c",
  "1613977257363-707ba9348227",
  "1560448204-e02f11c3d0e2",
  "1502672260266-1c1ef2d93688",
  "1570129477492-45c003edd2be",
  "1600566753086-00f18fb6b3ea",
  "1512917774080-9991f1c4c750",
];

const INTERIOR_LIVING_IDS = [
  "1600585154340-be6161a56a0c",
  "1523217582562-09d0def993a6",
  "1580587771525-78b9dba3b914",
  "1493809842364-78817add7ffb",
  "1484154218962-a197022b5858",
  "1554995207-c18c203602cb",
  "1560185127-6ed189bf02f4",
  "1556911220-e15b29be8c8f",
  "1502005229762-cf1b2da7c5d6",
];

const APARTMENT_BUILDING_IDS = [
  "1571508601891-ca5e7a713859",
  "1545324418-cc1a3fa10c00",
  "1568605114967-8130f3a36994",
];

const OFFICE_IDS = [
  "1519974719765-e6559eac2575",
  "1497366216548-37526070297c",
  "1524758631624-e2822e304c36",
  "1497215728101-856f4ea42174",
  "1543269865-cbf427effbad",
];

const LAND_IDS = [
  "1493397212122-2b85dda8106b",
  "1500382017468-9049fed747ef",
  "1444858291040-58f756a3bdd6",
];

const PORTRAIT_IDS = [
  "1580489944761-15a19d654956",
  "1507003211169-0a1dd7228f2d",
  "1531123897727-8f129e1688ce",
  "1500648767791-00dcc994a43e",
  "1517841905240-472988babdf9",
];

/** One distinct cover photo per agency (offices + apartment buildings read well as agency "storefronts"). */
const AGENCY_COVER_IDS = [...OFFICE_IDS, ...APARTMENT_BUILDING_IDS];

const POOLS_BY_TYPE: Record<PropertyType, string[]> = {
  maison: [...HOUSE_EXTERIOR_IDS, ...INTERIOR_LIVING_IDS],
  appartement: [...APARTMENT_BUILDING_IDS, ...INTERIOR_LIVING_IDS],
  bureau: OFFICE_IDS,
  terrain: LAND_IDS,
};

/** Deterministic list of `count` photo URLs for a given listing (type + seed). */
export function getPropertyPhotos(type: PropertyType, seed: number, count = 5): string[] {
  const pool = POOLS_BY_TYPE[type];
  return Array.from({ length: count }, (_, i) => unsplash(pool[(seed + i) % pool.length], 1200, 900));
}

/** Single deterministic photo for a listing (used on cards). */
export function getPropertyThumb(type: PropertyType, seed: number, variant = 0): string {
  const pool = POOLS_BY_TYPE[type];
  return unsplash(pool[(seed + variant) % pool.length], 800, 600);
}

export const HERO_PHOTO = unsplash("1512917774080-9991f1c4c750", 1920, 1080);
export const MORE_THAN_PROPERTY_PHOTO = unsplash("1493809842364-78817add7ffb", 1000, 1200);
export const FINAL_CTA_PHOTO = unsplash("1613977257363-707ba9348227", 1920, 1080);
export const AUTH_PHOTO = unsplash("1600596542815-ffad4c1539a9", 1200, 1600);

export function getTestimonialPhoto(index: number): string {
  return unsplash(PORTRAIT_IDS[index % PORTRAIT_IDS.length], 160, 160);
}

/** Deterministic cover photo for an agency card, one per index (see AGENCY_COVER_IDS). */
export function getAgencyPhoto(seed: number): string {
  return unsplash(AGENCY_COVER_IDS[seed % AGENCY_COVER_IDS.length], 640, 820);
}
