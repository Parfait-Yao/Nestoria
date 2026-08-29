"use client";

import * as React from "react";
import Link from "next/link";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import type { Listing } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { getAgencyById } from "@/lib/data/agencies";

function formatShortPrice(value: number): string {
  if (value >= 1_000_000) return `${Math.round(value / 100_000) / 10}M`;
  if (value >= 1_000) return `${Math.round(value / 1000)}k`;
  return `${value}`;
}

function createPriceIcon(listing: Listing, active: boolean) {
  const pillClass = active
    ? "rounded-full border border-primary bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-glow"
    : "rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-card-foreground shadow-soft";
  return L.divIcon({
    className: "border-0 bg-transparent",
    html: `<div style="transform: translate(-50%, -100%); white-space: nowrap;" class="${pillClass}">${formatShortPrice(
      listing.price
    )} FCFA</div>`,
    iconSize: [1, 1],
    iconAnchor: [0, 0],
  });
}

function FitBounds({ listings }: { listings: Listing[] }) {
  const map = useMap();
  React.useEffect(() => {
    if (listings.length === 0) return;
    const bounds = L.latLngBounds(listings.map((l) => [l.lat, l.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
  }, [listings, map]);
  return null;
}

export interface PropertyMapClientProps {
  listings: Listing[];
  activeId?: string;
  onMarkerHover?: (id: string | null) => void;
  className?: string;
}

export default function PropertyMapClient({ listings, activeId, onMarkerHover, className }: PropertyMapClientProps) {
  const center: [number, number] = listings.length ? [listings[0].lat, listings[0].lng] : [5.34, -4.0];

  return (
    <MapContainer
      center={center}
      zoom={12}
      scrollWheelZoom
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds listings={listings} />
      {listings.map((listing) => {
        const agency = getAgencyById(listing.tenantId);
        return (
          <Marker
            key={listing.id}
            position={[listing.lat, listing.lng]}
            icon={createPriceIcon(listing, listing.id === activeId)}
            eventHandlers={{
              mouseover: () => onMarkerHover?.(listing.id),
              mouseout: () => onMarkerHover?.(null),
            }}
          >
            <Popup>
              <div className="w-48 space-y-1">
                <p className="text-sm font-semibold leading-tight">{listing.title}</p>
                <p className="text-xs text-muted-foreground">
                  {listing.neighborhood}, {listing.city}
                </p>
                <p className="text-sm font-semibold text-primary">{formatPrice(listing.price)}</p>
                {agency ? <p className="text-xs text-muted-foreground">{agency.name}</p> : null}
                <Link
                  href={`/listings/${listing.id}`}
                  className="inline-block text-xs font-medium text-primary underline-offset-2 hover:underline"
                >
                  Voir le bien →
                </Link>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
