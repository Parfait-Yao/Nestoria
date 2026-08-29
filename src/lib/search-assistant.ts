import type { Listing, ListingFilters, PropertyType, TransactionType } from "@/lib/types";
import { LISTINGS } from "@/lib/data/listings";
import { LOCATIONS } from "@/lib/data/locations";

export interface ParsedQuery {
  city?: string;
  neighborhood?: string;
  type?: PropertyType;
  transactionType?: TransactionType;
  rooms?: number;
  maxPrice?: number;
  furnished?: boolean;
  keywords: string[];
}

export interface MatchedListing {
  listing: Listing;
  score: number;
}

export interface AssistantResult {
  parsed: ParsedQuery;
  summary: string[];
  matches: MatchedListing[];
}

const TYPE_PATTERNS: { type: PropertyType; patterns: RegExp[] }[] = [
  { type: "appartement", patterns: [/appartement/i, /appart\b/i, /studio/i, /\bt\d\b/i] },
  { type: "maison", patterns: [/\bmaison/i, /\bvilla/i, /duplex/i] },
  { type: "terrain", patterns: [/terrain/i, /parcelle/i] },
  { type: "bureau", patterns: [/bureau/i, /local commercial/i, /coworking/i] },
];

const KEYWORD_PATTERNS: { key: string; patterns: RegExp[] }[] = [
  { key: "école", patterns: [/ecole/i, /école/i, /scolaire/i] },
  { key: "marché", patterns: [/march[ée]/i] },
  { key: "plage", patterns: [/plage/i, /bord de mer/i] },
  { key: "université", patterns: [/universit[ée]/i, /\bfac\b/i] },
  { key: "sécurité", patterns: [/s[ée]curis[ée]/i, /s[ée]curit[ée]/i, /gardien/i] },
  { key: "parking", patterns: [/parking/i, /garage/i] },
  { key: "piscine", patterns: [/piscine/i] },
  { key: "climatisation", patterns: [/climatis/i, /\bclim\b/i] },
  { key: "internet", patterns: [/internet/i, /fibre/i, /wifi/i] },
];

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function detectRooms(text: string): number | undefined {
  const tMatch = text.match(/\bt(\d)\b/i);
  if (tMatch) return Number(tMatch[1]);

  const roomsMatch = text.match(/(\d+)\s*(pi[eè]ces?|chambres?)/i);
  if (roomsMatch) return Number(roomsMatch[1]);

  if (/\bstudio\b/i.test(text)) return 1;

  return undefined;
}

function detectBudget(text: string): number | undefined {
  const millionMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:m\b|millions?)/i);
  if (millionMatch) return Math.round(parseFloat(millionMatch[1].replace(",", ".")) * 1_000_000);

  const kMatch = text.match(/(\d+(?:[.,]\d+)?)\s*k\b/i);
  if (kMatch) return Math.round(parseFloat(kMatch[1].replace(",", ".")) * 1_000);

  const explicitMatch = text.match(/(?:budget|maximum|max|jusqu'?[àa])[^\d]{0,10}(\d[\d\s]{2,})/i);
  if (explicitMatch) return Number(explicitMatch[1].replace(/\s/g, ""));

  const fcfaMatch = text.match(/(\d[\d\s]{2,})\s*(?:f\.?cfa|francs?)/i);
  if (fcfaMatch) return Number(fcfaMatch[1].replace(/\s/g, ""));

  return undefined;
}

function detectTransactionType(text: string): TransactionType | undefined {
  if (/\b(louer|location|locatif)\b/i.test(text)) return "location";
  if (/\b(acheter|achat|vente|vendre)\b/i.test(text)) return "vente";
  return undefined;
}

function detectFurnished(text: string): boolean | undefined {
  if (/non meubl|vide\b/i.test(text)) return false;
  if (/meubl[ée]/i.test(text)) return true;
  return undefined;
}

export function parseSearchQuery(rawText: string): ParsedQuery {
  const text = rawText.trim();
  const normalized = normalize(text);

  let city: string | undefined;
  let neighborhood: string | undefined;
  for (const location of LOCATIONS) {
    for (const n of location.neighborhoods) {
      if (normalized.includes(normalize(n))) {
        neighborhood = n;
        city = location.city;
        break;
      }
    }
    if (city) break;
    if (normalized.includes(normalize(location.city))) {
      city = location.city;
    }
  }

  let type: PropertyType | undefined;
  for (const entry of TYPE_PATTERNS) {
    if (entry.patterns.some((p) => p.test(text))) {
      type = entry.type;
      break;
    }
  }

  const keywords = KEYWORD_PATTERNS.filter((entry) => entry.patterns.some((p) => p.test(text))).map(
    (entry) => entry.key
  );

  return {
    city,
    neighborhood,
    type,
    transactionType: detectTransactionType(text),
    rooms: detectRooms(text),
    maxPrice: detectBudget(text),
    furnished: detectFurnished(text),
    keywords,
  };
}

export function parsedQueryToFilters(parsed: ParsedQuery): ListingFilters {
  return {
    city: parsed.city,
    neighborhood: parsed.neighborhood,
    type: parsed.type,
    transactionType: parsed.transactionType,
    maxPrice: parsed.maxPrice,
    rooms: parsed.rooms,
    furnished: parsed.furnished,
  };
}

export function describeParsedQuery(parsed: ParsedQuery): string[] {
  const chips: string[] = [];
  if (parsed.neighborhood) chips.push(`Quartier : ${parsed.neighborhood}`);
  else if (parsed.city) chips.push(`Ville : ${parsed.city}`);
  if (parsed.type) {
    const labels: Record<PropertyType, string> = {
      appartement: "Appartement",
      maison: "Maison / Villa",
      terrain: "Terrain",
      bureau: "Bureau",
    };
    chips.push(`Type : ${labels[parsed.type]}`);
  }
  if (parsed.transactionType) chips.push(parsed.transactionType === "location" ? "À louer" : "À vendre");
  if (parsed.rooms) chips.push(`${parsed.rooms} pièce(s) min.`);
  if (parsed.maxPrice) chips.push(`Budget ≤ ${new Intl.NumberFormat("fr-FR").format(parsed.maxPrice)} FCFA`);
  if (parsed.furnished === true) chips.push("Meublé");
  if (parsed.furnished === false) chips.push("Non meublé");
  parsed.keywords.forEach((k) => chips.push(`Proche de : ${k}`));
  return chips;
}

interface Criterion {
  weight: number;
  active: boolean;
  score: number;
}

function scoreListing(listing: Listing, parsed: ParsedQuery): number {
  const haystack = normalize(`${listing.title} ${listing.description} ${listing.amenities.join(" ")}`);
  const criteria: Criterion[] = [];

  if (parsed.neighborhood) {
    criteria.push({ weight: 30, active: true, score: listing.neighborhood === parsed.neighborhood ? 1 : 0 });
  } else if (parsed.city) {
    criteria.push({ weight: 25, active: true, score: listing.city === parsed.city ? 1 : 0 });
  }

  if (parsed.type) {
    criteria.push({ weight: 20, active: true, score: listing.type === parsed.type ? 1 : 0 });
  }

  if (parsed.transactionType) {
    criteria.push({ weight: 10, active: true, score: listing.transactionType === parsed.transactionType ? 1 : 0 });
  }

  if (parsed.rooms) {
    const diff = listing.rooms - parsed.rooms;
    let roomScore = 0;
    if (diff >= 0) roomScore = 1;
    else if (diff === -1) roomScore = 0.5;
    criteria.push({ weight: 15, active: true, score: roomScore });
  }

  if (parsed.maxPrice) {
    let priceScore = 0;
    if (listing.price <= parsed.maxPrice) priceScore = 1;
    else if (listing.price <= parsed.maxPrice * 1.15) priceScore = 0.4;
    criteria.push({ weight: 20, active: true, score: priceScore });
  }

  if (parsed.furnished !== undefined) {
    criteria.push({ weight: 10, active: true, score: listing.furnished === parsed.furnished ? 1 : 0 });
  }

  if (parsed.keywords.length > 0) {
    const matched = parsed.keywords.filter((k) => haystack.includes(normalize(k))).length;
    criteria.push({ weight: 20, active: true, score: matched / parsed.keywords.length });
  }

  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight === 0) return 50;

  const achieved = criteria.reduce((sum, c) => sum + c.weight * c.score, 0);
  return Math.round((achieved / totalWeight) * 100);
}

export function runAssistantSearch(rawText: string, limit = 8): AssistantResult {
  const parsed = parseSearchQuery(rawText);
  const matches = LISTINGS.map((listing) => ({ listing, score: scoreListing(listing, parsed) }))
    .filter((m) => m.score >= 25)
    .sort((a, b) => b.score - a.score || Number(b.listing.featured) - Number(a.listing.featured))
    .slice(0, limit);

  return {
    parsed,
    summary: describeParsedQuery(parsed),
    matches,
  };
}
