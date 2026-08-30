import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { fetchListingById, fetchSimilarListings } from "@/lib/api/listings";
import { getAgencyById } from "@/lib/data/agencies";
import { formatPrice, formatRelativeDate } from "@/lib/format";
import { propertyDetailIcons } from "@/lib/icons";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PropertyGallery } from "@/components/property/property-gallery";
import { PropertyMap } from "@/components/property/property-map";
import { PropertyCard } from "@/components/property/property-card";
import { FavoriteToggle } from "@/components/property/favorite-toggle";
import { ContactAgencyButton } from "@/components/property/contact-agency-button";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

const {
  chambres: BedIcon,
  salleDeBain: BathIcon,
  surface: SurfaceIcon,
  localisation: LocationIcon,
} = propertyDetailIcons;

export default async function ListingDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const listing = await fetchListingById(params.id);
  if (!listing) notFound();

  const agency = getAgencyById(listing.tenantId);
  const similar = await fetchSimilarListings(listing, 3);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Retour aux résultats
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <FadeIn>
            <PropertyGallery type={listing.type} seed={listing.imageSeed} />
          </FadeIn>

          <FadeIn delay={0.05}>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{listing.transactionType === "location" ? "À louer" : "À vendre"}</Badge>
              {listing.furnished ? <Badge variant="outline">Meublé</Badge> : null}
              <span className="text-xs text-muted-foreground">{formatRelativeDate(listing.createdAt)}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{listing.title}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
              <LocationIcon className="h-4 w-4" /> {listing.address}, {listing.neighborhood}, {listing.city}
            </p>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {listing.bedrooms > 0 ? (
                <Card className="flex flex-col items-center gap-1 p-4 text-center">
                  <BedIcon className="h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold">{listing.bedrooms}</p>
                  <p className="text-xs text-muted-foreground">Chambres</p>
                </Card>
              ) : null}
              {listing.bathrooms > 0 ? (
                <Card className="flex flex-col items-center gap-1 p-4 text-center">
                  <BathIcon className="h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold">{listing.bathrooms}</p>
                  <p className="text-xs text-muted-foreground">Salles de bain</p>
                </Card>
              ) : null}
              <Card className="flex flex-col items-center gap-1 p-4 text-center">
                <SurfaceIcon className="h-5 w-5 text-primary" />
                <p className="text-sm font-semibold">{listing.surface} m²</p>
                <p className="text-xs text-muted-foreground">Surface</p>
              </Card>
              <Card className="flex flex-col items-center gap-1 p-4 text-center">
                <p className="text-sm font-semibold">{listing.rooms}</p>
                <p className="text-xs text-muted-foreground">Pièces</p>
              </Card>
            </div>
          </FadeIn>

          <Separator />

          <FadeIn delay={0.15} className="space-y-3">
            <h2 className="text-lg font-semibold">Description</h2>
            <p className="leading-relaxed text-muted-foreground">{listing.description}</p>
          </FadeIn>

          <FadeIn delay={0.2} className="space-y-3">
            <h2 className="text-lg font-semibold">Caractéristiques</h2>
            <div className="flex flex-wrap gap-2">
              {listing.amenities.map((amenity) => (
                <Badge key={amenity} variant="outline">
                  {amenity}
                </Badge>
              ))}
            </div>
          </FadeIn>

          <Separator />

          <FadeIn delay={0.25} className="space-y-3">
            <h2 className="text-lg font-semibold">Localisation</h2>
            <PropertyMap listings={[listing]} className="h-72" />
          </FadeIn>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <p className="text-2xl font-bold">
              {formatPrice(listing.price)}
              {listing.transactionType === "location" ? (
                <span className="text-sm font-normal text-muted-foreground"> /mois</span>
              ) : null}
            </p>
            <div className="mt-4 space-y-2">
              {agency ? <ContactAgencyButton agency={agency} listingTitle={listing.title} /> : null}
              <FavoriteToggle listingId={listing.id} />
            </div>
          </Card>

          {agency ? (
            <Card className="space-y-2 p-5">
              <p className="text-sm font-semibold">{agency.name}</p>
              <p className="text-xs text-muted-foreground">{agency.responseTime}</p>
              <p className="text-xs text-muted-foreground">{agency.listingsCount} bien(s) publié(s) sur Nestoria</p>
              <p className="text-xs text-muted-foreground">{agency.phone}</p>
            </Card>
          ) : null}
        </aside>
      </div>

      {similar.length > 0 ? (
        <div className="mt-16">
          <h2 className="text-xl font-bold tracking-tight">Biens similaires</h2>
          <StaggerGroup className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((l) => (
              <FadeIn key={l.id}>
                <PropertyCard listing={l} />
              </FadeIn>
            ))}
          </StaggerGroup>
        </div>
      ) : null}
    </main>
  );
}
