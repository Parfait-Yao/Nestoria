"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { List, Map as MapIcon, SlidersHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Listing, ListingFilters, PropertyType, TransactionType } from "@/lib/types";
import { fetchListings } from "@/lib/api/listings";
import { PropertyFilters } from "@/components/property/property-filters";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyCardSkeleton } from "@/components/property/property-card-skeleton";
import { PropertyMap } from "@/components/property/property-map";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface SearchParamsLike {
  get(key: string): string | null;
}

function filtersFromSearchParams(params: SearchParamsLike): ListingFilters {
  const filters: ListingFilters = {};
  const city = params.get("city");
  if (city) filters.city = city;
  const neighborhood = params.get("neighborhood");
  if (neighborhood) filters.neighborhood = neighborhood;
  const type = params.get("type");
  if (type) filters.type = type as PropertyType;
  const transactionType = params.get("transactionType");
  if (transactionType) filters.transactionType = transactionType as TransactionType;
  const minPrice = params.get("minPrice");
  if (minPrice) filters.minPrice = Number(minPrice);
  const maxPrice = params.get("maxPrice");
  if (maxPrice) filters.maxPrice = Number(maxPrice);
  const rooms = params.get("rooms");
  if (rooms) filters.rooms = Number(rooms);
  const furnished = params.get("furnished");
  if (furnished) filters.furnished = furnished === "true";
  const query = params.get("q");
  if (query) filters.query = query;
  return filters;
}

export function ListingsView() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = React.useState<ListingFilters>(() => filtersFromSearchParams(searchParams));
  const [listings, setListings] = React.useState<Listing[] | null>(null);
  const [mobileView, setMobileView] = React.useState<"list" | "map">("list");
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setListings(null);
    let active = true;
    fetchListings(filters).then((data) => {
      if (active) setListings(data);
    });
    return () => {
      active = false;
    };
  }, [filters]);

  const count = listings?.length ?? null;

  return (
    <main className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6">
      <FadeIn className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tous les biens</h1>
          <p className="text-sm text-muted-foreground">
            {count === null ? "Recherche en cours…" : `${count} bien(s) trouvé(s)`} · toutes agences confondues
          </p>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <Button variant="outline" size="sm" onClick={() => setMobileFiltersOpen(true)}>
            <SlidersHorizontal className="h-4 w-4" /> Filtres
          </Button>
          <div className="flex overflow-hidden rounded-md border">
            <button
              type="button"
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 text-sm font-medium",
                mobileView === "list" ? "bg-primary text-primary-foreground" : "bg-background"
              )}
              onClick={() => setMobileView("list")}
            >
              <List className="h-3.5 w-3.5" /> Liste
            </button>
            <button
              type="button"
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 text-sm font-medium",
                mobileView === "map" ? "bg-primary text-primary-foreground" : "bg-background"
              )}
              onClick={() => setMobileView("map")}
            >
              <MapIcon className="h-3.5 w-3.5" /> Carte
            </button>
          </div>
        </div>
      </FadeIn>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr_420px]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border bg-card p-5">
            <PropertyFilters filters={filters} onChange={setFilters} />
          </div>
        </aside>

        <section className={cn(mobileView === "map" && "hidden lg:block")}>
          {listings === null ? (
            <StaggerGroup className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </StaggerGroup>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed p-16 text-center">
              <p className="font-medium">Aucun bien ne correspond à ces critères</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Essayez d&apos;élargir votre recherche ou d&apos;ajuster vos filtres.
              </p>
              <Button className="mt-4" variant="outline" onClick={() => setFilters({})}>
                Réinitialiser les filtres
              </Button>
            </div>
          ) : (
            <StaggerGroup className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {listings.map((listing, i) => (
                <FadeIn
                  key={listing.id}
                  delay={Math.min(i, 6) * 0.05}
                  onMouseEnter={() => setHoveredId(listing.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <PropertyCard listing={listing} />
                </FadeIn>
              ))}
            </StaggerGroup>
          )}
        </section>

        <aside
          className={cn(
            "h-[420px] lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)]",
            mobileView === "list" && "hidden lg:block"
          )}
        >
          <PropertyMap
            listings={listings ?? []}
            activeId={hoveredId ?? undefined}
            onMarkerHover={setHoveredId}
            className="h-full"
          />
        </aside>
      </div>

      <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Filtres</DialogTitle>
          </DialogHeader>
          <PropertyFilters filters={filters} onChange={setFilters} />
        </DialogContent>
      </Dialog>
    </main>
  );
}
