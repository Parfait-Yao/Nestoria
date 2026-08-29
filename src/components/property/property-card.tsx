"use client";

import Link from "next/link";

import type { Listing } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatPrice, formatSurface } from "@/lib/format";
import { propertyDetailIcons } from "@/lib/icons";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/ui/favorite-button";
import { PropertyImage } from "@/components/property/property-image";
import { AgencyBadge } from "@/components/property/agency-badge";

const { localisation: LocationIcon, chambres: BedIcon, surface: SurfaceIcon } = propertyDetailIcons;

export interface PropertyCardProps {
  listing: Listing;
  relevanceSlot?: React.ReactNode;
  className?: string;
}

function isNewListing(createdAt: string): boolean {
  const days = Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24));
  return days <= 3;
}

export function PropertyCard({ listing, relevanceSlot, className }: PropertyCardProps) {
  const { isFavorite, toggle } = useFavorites();
  const statusBadge = listing.featured
    ? { label: "Coup de cœur", className: "bg-terracotta-600 text-white hover:bg-terracotta-600" }
    : isNewListing(listing.createdAt)
      ? { label: "Nouveau", className: "bg-teal-600 text-white hover:bg-teal-600" }
      : null;

  return (
    <Card className={cn("group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft-lg", className)}>
      <Link href={`/listings/${listing.id}`} className="block">
        <div className="relative h-44 overflow-hidden">
          <PropertyImage
            type={listing.type}
            seed={listing.imageSeed}
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-110"
          />
          <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
            {statusBadge ? <Badge className={statusBadge.className}>{statusBadge.label}</Badge> : null}
            <Badge variant="secondary">{listing.transactionType === "location" ? "À louer" : "À vendre"}</Badge>
            {listing.furnished ? (
              <Badge variant="outline" className="border-white/40 bg-background/80">
                Meublé
              </Badge>
            ) : null}
          </div>
          <FavoriteButton
            className="absolute right-2 top-2"
            active={isFavorite(listing.id)}
            onChange={() => toggle(listing.id)}
            aria-label={isFavorite(listing.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
          />
          {relevanceSlot ? <div className="absolute bottom-2 left-2">{relevanceSlot}</div> : null}
        </div>
      </Link>

      <CardHeader className="space-y-1 p-4 pb-2">
        <Link href={`/listings/${listing.id}`}>
          <h3 className="line-clamp-1 font-semibold leading-tight tracking-tight transition-colors group-hover:text-primary">
            {listing.title}
          </h3>
        </Link>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <LocationIcon className="h-3.5 w-3.5" />
          {listing.neighborhood}, {listing.city}
        </p>
      </CardHeader>

      <CardContent className="flex items-center gap-3 p-4 py-1 text-xs text-muted-foreground">
        {listing.bedrooms > 0 ? (
          <span className="flex items-center gap-1">
            <BedIcon className="h-3.5 w-3.5" />
            {listing.bedrooms} ch.
          </span>
        ) : null}
        <span className="flex items-center gap-1">
          <SurfaceIcon className="h-3.5 w-3.5" />
          {formatSurface(listing.surface)}
        </span>
      </CardContent>

      <CardFooter className="mt-auto flex items-center justify-between gap-2 p-4 pt-2">
        <div>
          <p className="font-semibold text-foreground">
            {formatPrice(listing.price)}
            {listing.transactionType === "location" ? (
              <span className="text-xs font-normal text-muted-foreground"> /mois</span>
            ) : null}
          </p>
          <AgencyBadge tenantId={listing.tenantId} className="mt-0.5" />
        </div>
      </CardFooter>
    </Card>
  );
}
