import { LISTINGS, getListingById as getListingByIdSync, getFeaturedListings as getFeaturedSync } from "@/lib/data/listings";
import type { Listing, ListingFilters } from "@/lib/types";
import { delay } from "@/lib/api/delay";

export function matchesFilters(listing: Listing, filters: ListingFilters): boolean {
  if (filters.query) {
    const q = filters.query.toLowerCase();
    const haystack = `${listing.title} ${listing.description} ${listing.city} ${listing.neighborhood}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  if (filters.city && listing.city !== filters.city) return false;
  if (filters.neighborhood && listing.neighborhood !== filters.neighborhood) return false;
  if (filters.type && listing.type !== filters.type) return false;
  if (filters.transactionType && listing.transactionType !== filters.transactionType) return false;
  if (filters.minPrice !== undefined && listing.price < filters.minPrice) return false;
  if (filters.maxPrice !== undefined && listing.price > filters.maxPrice) return false;
  if (filters.rooms !== undefined && listing.rooms < filters.rooms) return false;
  if (filters.furnished !== undefined && listing.furnished !== filters.furnished) return false;
  return true;
}

export async function fetchListings(filters: ListingFilters = {}): Promise<Listing[]> {
  const results = LISTINGS.filter((listing) => matchesFilters(listing, filters));
  return delay(results, 550);
}

export async function fetchListingById(id: string): Promise<Listing | undefined> {
  return delay(getListingByIdSync(id), 400);
}

export async function fetchListingsByIds(ids: string[]): Promise<Listing[]> {
  const results = LISTINGS.filter((listing) => ids.includes(listing.id));
  return delay(results, 450);
}

export async function fetchFeaturedListings(limit = 6): Promise<Listing[]> {
  return delay(getFeaturedSync(limit), 600);
}

export async function fetchSimilarListings(listing: Listing, limit = 3): Promise<Listing[]> {
  const similar = LISTINGS.filter(
    (l) => l.id !== listing.id && (l.neighborhood === listing.neighborhood || l.type === listing.type)
  ).slice(0, limit);
  return delay(similar, 450);
}
