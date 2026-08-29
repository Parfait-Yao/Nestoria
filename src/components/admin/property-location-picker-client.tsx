"use client";

import * as React from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const ABIDJAN_CENTER: [number, number] = [5.34, -4.0];

const pinIcon = L.divIcon({
  className: "border-0 bg-transparent",
  html:
    '<div style="transform: translate(-50%, -100%);">' +
    '<svg width="30" height="38" viewBox="0 0 30 38" fill="none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M15 0C6.7 0 0 6.7 0 15c0 10.5 15 23 15 23s15-12.5 15-23C30 6.7 23.3 0 15 0z" style="fill:hsl(var(--primary))"/>' +
    '<circle cx="15" cy="15" r="6" fill="white"/>' +
    "</svg></div>",
  iconSize: [1, 1],
  iconAnchor: [0, 0],
});

function ClickToPlace({ onPlace }: { onPlace: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPlace(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export interface PropertyLocationPickerClientProps {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
  defaultCenter?: [number, number];
  className?: string;
}

export default function PropertyLocationPickerClient({ lat, lng, onChange, defaultCenter, className }: PropertyLocationPickerClientProps) {
  const position: [number, number] = lat != null && lng != null ? [lat, lng] : defaultCenter ?? ABIDJAN_CENTER;

  return (
    <MapContainer center={position} zoom={13} scrollWheelZoom className={className} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickToPlace onPlace={onChange} />
      <Marker
        position={position}
        icon={pinIcon}
        draggable
        eventHandlers={{
          dragend: (e) => {
            const marker = e.target as L.Marker;
            const pos = marker.getLatLng();
            onChange(pos.lat, pos.lng);
          },
        }}
      />
    </MapContainer>
  );
}
