"use client";

import * as React from "react";
import Link from "next/link";
import { BedDouble, Home, Ruler, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { LABELS } from "@/lib/admin/constants";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SpecInline } from "@/components/admin/spec-chip";
import { PropertyBrowseMap } from "@/components/admin/property-browse-map";

const STATUS_VARIANT = { actif: "success", inactif: "secondary", loue: "info" } as const;

export interface BrowserProperty {
  id: string;
  title: string;
  type: keyof typeof LABELS.propertyType;
  transactionType: keyof typeof LABELS.transactionType;
  status: keyof typeof LABELS.propertyStatus;
  city: string;
  neighborhood: string;
  price: number;
  rooms: number;
  surface: number;
  lat: number | null;
  lng: number | null;
  photoUrl: string | null;
}

export function BiensBrowser({ properties }: { properties: BrowserProperty[] }) {
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");

  const filtered = properties.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return p.title.toLowerCase().includes(q) || p.neighborhood.toLowerCase().includes(q) || p.city.toLowerCase().includes(q);
  });

  const mapProperties = filtered.filter((p): p is BrowserProperty & { lat: number; lng: number } => p.lat != null && p.lng != null);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_1fr]">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un bien, un quartier..."
            className="rounded-full border-border/70 bg-card pl-10 shadow-soft"
          />
        </div>

        <div className="flex max-h-[calc(100vh-16rem)] flex-col gap-3 overflow-y-auto p-1">
          {filtered.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">Aucun résultat.</p>
          ) : (
            filtered.map((property) => (
              <Link
                key={property.id}
                href={`/admin/biens/${property.id}`}
                onMouseEnter={() => setActiveId(property.id)}
                onMouseLeave={() => setActiveId(null)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-2.5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-soft-lg",
                  activeId === property.id && "ring-2 ring-primary/60"
                )}
              >
                <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-muted">
                  {property.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={property.photoUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <Home className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold">{property.title}</p>
                    <Badge variant={STATUS_VARIANT[property.status]} className="shrink-0 rounded-full px-1.5 py-0 text-[10px]">
                      {LABELS.propertyStatus[property.status]}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{property.neighborhood}, {property.city}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <SpecInline icon={BedDouble}>{property.rooms}</SpecInline>
                      <SpecInline icon={Ruler}>{property.surface} m²</SpecInline>
                    </div>
                    <p className="text-sm font-bold text-primary">{formatPrice(property.price)}</p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      <PropertyBrowseMap
        properties={mapProperties.map((p) => ({
          id: p.id,
          title: p.title,
          price: p.price,
          neighborhood: p.neighborhood,
          city: p.city,
          lat: p.lat,
          lng: p.lng,
        }))}
        activeId={activeId ?? undefined}
        onMarkerHover={setActiveId}
        className="h-[420px] lg:h-[calc(100vh-16rem)]"
      />
    </div>
  );
}
