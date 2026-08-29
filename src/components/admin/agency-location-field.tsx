"use client";

import * as React from "react";
import { LocateFixed, MapPin } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PropertyLocationPicker } from "@/components/admin/property-location-picker";

export function AgencyLocationField({ lat: initialLat, lng: initialLng }: { lat: number | null; lng: number | null }) {
  const [lat, setLat] = React.useState<number | null>(initialLat);
  const [lng, setLng] = React.useState<number | null>(initialLng);
  const [locating, setLocating] = React.useState(false);
  const [error, setError] = React.useState<string | undefined>();

  function locateMe() {
    if (!navigator.geolocation) {
      setError("Géolocalisation non disponible sur ce navigateur.");
      return;
    }
    setLocating(true);
    setError(undefined);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setLocating(false);
      },
      () => {
        setError("Position refusée ou indisponible.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <input type="hidden" name="lat" value={lat ?? ""} />
      <input type="hidden" name="lng" value={lng ?? ""} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" /> Position de l’agence
        </Label>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {lat != null && lng != null ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : "Non définie"}
          </span>
          <Button type="button" size="sm" variant="outline" disabled={locating} onClick={locateMe}>
            <LocateFixed className={cn("h-4 w-4", locating && "animate-pulse")} />
            {locating ? "Localisation…" : "Utiliser ma position actuelle"}
          </Button>
        </div>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <PropertyLocationPicker
        lat={lat}
        lng={lng}
        onChange={(nextLat, nextLng) => {
          setLat(nextLat);
          setLng(nextLng);
        }}
        className="h-56"
      />
      <p className="text-xs text-muted-foreground">
        Sert de point de départ par défaut pour localiser vos nouveaux biens.
      </p>
    </div>
  );
}
