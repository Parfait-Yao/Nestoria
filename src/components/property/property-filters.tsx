"use client";

import { SlidersHorizontal, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ListingFilters, PropertyType } from "@/lib/types";
import { ALL_CITIES, neighborhoodsForCity } from "@/lib/data/locations";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TYPE_OPTIONS: { value: PropertyType; label: string }[] = [
  { value: "appartement", label: "Appartement" },
  { value: "maison", label: "Maison / Villa" },
  { value: "terrain", label: "Terrain" },
  { value: "bureau", label: "Bureau" },
];

const ROOM_OPTIONS = [1, 2, 3, 4, 5];

export interface PropertyFiltersProps {
  filters: ListingFilters;
  onChange: (next: ListingFilters) => void;
  className?: string;
}

export function PropertyFilters({ filters, onChange, className }: PropertyFiltersProps) {
  function update<K extends keyof ListingFilters>(key: K, value: ListingFilters[K]) {
    onChange({ ...filters, [key]: value });
  }

  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined && v !== "");
  const neighborhoods = neighborhoodsForCity(filters.city);

  return (
    <div className={cn("space-y-5", className)}>
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="h-4 w-4" /> Filtres
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={() => onChange({})}
            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-3 w-3" /> Réinitialiser
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(["location", "vente"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => update("transactionType", filters.transactionType === t ? undefined : t)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
              filters.transactionType === t
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background hover:bg-accent"
            )}
          >
            {t === "location" ? "À louer" : "À vendre"}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label>Ville</Label>
        <Select
          value={filters.city ?? "all"}
          onValueChange={(v) => {
            update("city", v === "all" ? undefined : v);
            update("neighborhood", undefined);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Toutes les villes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les villes</SelectItem>
            {ALL_CITIES.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Quartier</Label>
        <Select
          value={filters.neighborhood ?? "all"}
          onValueChange={(v) => update("neighborhood", v === "all" ? undefined : v)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Tous les quartiers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les quartiers</SelectItem>
            {neighborhoods.map((n) => (
              <SelectItem key={n} value={n}>
                {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Type de bien</Label>
        <Select
          value={filters.type ?? "all"}
          onValueChange={(v) => update("type", v === "all" ? undefined : (v as PropertyType))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Tous les types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            {TYPE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="min-price">Prix min (FCFA)</Label>
          <Input
            id="min-price"
            type="number"
            min={0}
            placeholder="0"
            value={filters.minPrice ?? ""}
            onChange={(e) => update("minPrice", e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="max-price">Prix max (FCFA)</Label>
          <Input
            id="max-price"
            type="number"
            min={0}
            placeholder="Illimité"
            value={filters.maxPrice ?? ""}
            onChange={(e) => update("maxPrice", e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Nombre de pièces min.</Label>
        <div className="flex flex-wrap gap-2">
          {ROOM_OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => update("rooms", filters.rooms === n ? undefined : n)}
              className={cn(
                "h-9 min-w-9 rounded-md border px-3 text-sm font-medium transition-colors",
                filters.rooms === n
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background hover:bg-accent"
              )}
            >
              {n}
              {n === ROOM_OPTIONS[ROOM_OPTIONS.length - 1] ? "+" : ""}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border p-3">
        <Label htmlFor="furnished-switch" className="cursor-pointer">
          Meublé uniquement
        </Label>
        <Switch
          id="furnished-switch"
          checked={filters.furnished === true}
          onCheckedChange={(checked) => update("furnished", checked ? true : undefined)}
        />
      </div>
    </div>
  );
}
