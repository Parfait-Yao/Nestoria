"use client";

import * as React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { formatPrice } from "@/lib/format";

export interface MapProperty {
  id: string;
  title: string;
  price: number;
  neighborhood: string;
  city: string;
  lat: number;
  lng: number;
}

function formatShortPrice(value: number): string {
  if (value >= 1_000_000) return `${Math.round(value / 100_000) / 10}M`;
  if (value >= 1_000) return `${Math.round(value / 1000)}k`;
  return `${value}`;
}

function createPriceIcon(property: MapProperty, active: boolean) {
  const pillClass = active
    ? "rounded-full border border-primary bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-glow"
    : "rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-card-foreground shadow-soft";
  return L.divIcon({
    className: "border-0 bg-transparent",
    html: `<div style="transform: translate(-50%, -100%); white-space: nowrap;" class="${pillClass}">${formatShortPrice(
      property.price
    )} FCFA</div>`,
    iconSize: [1, 1],
    iconAnchor: [0, 0],
  });
}

function FitBounds({ properties }: { properties: MapProperty[] }) {
  const map = useMap();
  React.useEffect(() => {
    if (properties.length === 0) return;
    const bounds = L.latLngBounds(properties.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
  }, [properties, map]);
  return null;
}

export interface PropertyBrowseMapClientProps {
  properties: MapProperty[];
  activeId?: string;
  onMarkerHover?: (id: string | null) => void;
  className?: string;
}

export default function PropertyBrowseMapClient({ properties, activeId, onMarkerHover, className }: PropertyBrowseMapClientProps) {
  const center: [number, number] = properties.length ? [properties[0].lat, properties[0].lng] : [5.34, -4.0];

  return (
    <MapContainer center={center} zoom={12} scrollWheelZoom className={className} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds properties={properties} />
      {properties.map((property) => (
        <Marker
          key={property.id}
          position={[property.lat, property.lng]}
          icon={createPriceIcon(property, property.id === activeId)}
          eventHandlers={{
            mouseover: () => onMarkerHover?.(property.id),
            mouseout: () => onMarkerHover?.(null),
          }}
        >
          <Popup>
            <div className="w-44 space-y-1">
              <p className="text-sm font-semibold leading-tight">{property.title}</p>
              <p className="text-xs text-muted-foreground">
                {property.neighborhood}, {property.city}
              </p>
              <p className="text-sm font-semibold text-primary">{formatPrice(property.price)}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
