"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { Loader2, MapPin, Sparkles, Trash2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { LABELS, PROPERTY_STATUS, PROPERTY_TYPES, TRANSACTION_TYPES } from "@/lib/admin/constants";
import { generateDescriptionAction, type GenerateDescriptionState } from "@/app/admin/(app)/biens/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { PropertyLocationPicker } from "@/components/admin/property-location-picker";

export interface PropertyFormPhoto {
  id: string;
  url: string;
}

export interface PropertyFormValues {
  id?: string;
  title: string;
  type: (typeof PROPERTY_TYPES)[number];
  transactionType: (typeof TRANSACTION_TYPES)[number];
  city: string;
  neighborhood: string;
  address: string;
  price: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  surface: number;
  furnished: boolean;
  description: string;
  amenities: string[];
  status: (typeof PROPERTY_STATUS)[number];
  photos: PropertyFormPhoto[];
  lat?: number | null;
  lng?: number | null;
}

const EMPTY_VALUES: PropertyFormValues = {
  title: "",
  type: "appartement",
  transactionType: "location",
  city: "",
  neighborhood: "",
  address: "",
  price: 0,
  rooms: 1,
  bedrooms: 1,
  bathrooms: 1,
  surface: 0,
  furnished: false,
  description: "",
  amenities: [],
  status: "actif",
  photos: [],
  lat: null,
  lng: null,
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {label}
    </Button>
  );
}

function AiDescriptionButton({
  type,
  transactionType,
  city,
  neighborhood,
  price,
  rooms,
  surface,
  onGenerated,
}: {
  type: string;
  transactionType: string;
  city: string;
  neighborhood: string;
  price: number;
  rooms: number;
  surface: number;
  onGenerated: (text: string) => void;
}) {
  const [keywords, setKeywords] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [pending, startTransition] = React.useTransition();

  function handleGenerate() {
    const fd = new FormData();
    fd.set("keywords", keywords);
    fd.set("type", type);
    fd.set("transactionType", transactionType);
    fd.set("city", city);
    fd.set("neighborhood", neighborhood);
    fd.set("price", String(price));
    fd.set("rooms", String(rooms));
    fd.set("surface", String(surface));

    startTransition(async () => {
      const result: GenerateDescriptionState = await generateDescriptionAction({}, fd);
      if (result.description) {
        onGenerated(result.description);
        setError(undefined);
      } else {
        setError(result.error ?? "Échec de la génération.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border bg-muted/40 p-3">
      <p className="text-xs font-medium text-muted-foreground">Description assistée par IA</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="Mots-clés : lumineux, proche marché, sécurisé..."
          className="flex-1"
        />
        <Button type="button" variant="outline" disabled={pending || !keywords.trim()} onClick={handleGenerate}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Générer
        </Button>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export function PropertyForm({
  mode,
  action,
  values = EMPTY_VALUES,
  onDeletePhoto,
  agencyDefaultCenter,
}: {
  mode: "create" | "edit";
  action: (formData: FormData) => void | Promise<void>;
  values?: PropertyFormValues;
  onDeletePhoto?: (photoId: string) => void | Promise<void>;
  agencyDefaultCenter?: [number, number];
}) {
  const [description, setDescription] = React.useState(values.description);
  const [type, setType] = React.useState(values.type);
  const [transactionType, setTransactionType] = React.useState(values.transactionType);
  const [city, setCity] = React.useState(values.city);
  const [neighborhood, setNeighborhood] = React.useState(values.neighborhood);
  const [price, setPrice] = React.useState(values.price);
  const [rooms, setRooms] = React.useState(values.rooms);
  const [surface, setSurface] = React.useState(values.surface);
  const [lat, setLat] = React.useState<number | null>(values.lat ?? null);
  const [lng, setLng] = React.useState<number | null>(values.lng ?? null);

  return (
    <form action={action} className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-foreground">Informations générales</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <Label htmlFor="title">Titre</Label>
            <Input id="title" name="title" defaultValue={values.title} required minLength={3} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Type de bien</Label>
            <Select name="type" defaultValue={values.type} onValueChange={(v) => setType(v as typeof type)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROPERTY_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {LABELS.propertyType[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Transaction</Label>
            <Select name="transactionType" defaultValue={values.transactionType} onValueChange={(v) => setTransactionType(v as typeof transactionType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRANSACTION_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {LABELS.transactionType[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <div className="h-px bg-border" />

      <section className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-foreground">Localisation</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="city">Ville</Label>
            <Input id="city" name="city" defaultValue={values.city} required onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="neighborhood">Quartier</Label>
            <Input id="neighborhood" name="neighborhood" defaultValue={values.neighborhood} required onChange={(e) => setNeighborhood(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address">Adresse</Label>
            <Input id="address" name="address" defaultValue={values.address} required />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <input type="hidden" name="lat" value={lat ?? ""} />
          <input type="hidden" name="lng" value={lng ?? ""} />
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Position sur la carte
            </Label>
            <span className="text-xs text-muted-foreground">
              {lat != null && lng != null ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : "Cliquez sur la carte pour placer le bien"}
            </span>
          </div>
          <PropertyLocationPicker
            lat={lat}
            lng={lng}
            defaultCenter={agencyDefaultCenter}
            onChange={(nextLat, nextLng) => { setLat(nextLat); setLng(nextLng); }}
            className="h-64"
          />
        </div>
      </section>

      <div className="h-px bg-border" />

      <section className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-foreground">Caractéristiques</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="price">Prix (FCFA)</Label>
            <Input id="price" name="price" type="number" min={0} defaultValue={values.price} required onChange={(e) => setPrice(Number(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="surface">Surface (m²)</Label>
            <Input id="surface" name="surface" type="number" min={0} defaultValue={values.surface} required onChange={(e) => setSurface(Number(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="rooms">Pièces</Label>
            <Input id="rooms" name="rooms" type="number" min={0} defaultValue={values.rooms} required onChange={(e) => setRooms(Number(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bedrooms">Chambres</Label>
            <Input id="bedrooms" name="bedrooms" type="number" min={0} defaultValue={values.bedrooms} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bathrooms">Salles de bain</Label>
            <Input id="bathrooms" name="bathrooms" type="number" min={0} defaultValue={values.bathrooms} required />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
          <div className="flex flex-col gap-1.5">
            <Label>Statut</Label>
            <Select name="status" defaultValue={values.status}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROPERTY_STATUS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {LABELS.propertyStatus[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 pb-2.5">
            <Switch id="furnished" name="furnished" defaultChecked={values.furnished} />
            <Label htmlFor="furnished">Meublé</Label>
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-3">
            <Label htmlFor="amenities">Équipements (séparés par des virgules)</Label>
            <Input id="amenities" name="amenities" defaultValue={values.amenities.join(", ")} placeholder="Parking, Climatisation, Sécurité 24h/24" />
          </div>
        </div>
      </section>

      <div className="h-px bg-border" />

      <section className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-foreground">Description</h3>
        <div className="flex flex-col gap-2">
          <AiDescriptionButton
            type={type}
            transactionType={transactionType}
            city={city}
            neighborhood={neighborhood}
            price={price}
            rooms={rooms}
            surface={surface}
            onGenerated={setDescription}
          />
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={10}
            rows={5}
          />
        </div>
      </section>

      <div className="h-px bg-border" />

      <section className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-foreground">Photos</h3>

        {mode === "edit" && values.photos.length > 0 ? (
          <div className="grid grid-cols-[2fr_1fr] gap-2">
            <PhotoTile photo={values.photos[0]} onDelete={onDeletePhoto} className="aspect-[4/3]" badge={`${values.photos.length} photo${values.photos.length > 1 ? "s" : ""}`} />
            {values.photos.length > 1 ? (
              <div className="grid grid-rows-3 gap-2">
                {values.photos.slice(1, 4).map((photo, i) => {
                  const remaining = values.photos.length - 4;
                  const showOverlay = i === 2 && remaining > 0;
                  return (
                    <PhotoTile key={photo.id} photo={photo} onDelete={onDeletePhoto} overlay={showOverlay ? `+${remaining}` : undefined} />
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="photos">{mode === "create" ? "Photos" : "Ajouter des photos"}</Label>
          <FileDropzone id="photos" name="photos" accept="image/*" multiple maxSizeLabel="Images, 8 Mo max par fichier" />
        </div>
      </section>

      <div className="flex justify-end gap-2">
        <SubmitButton label={mode === "create" ? "Créer le bien" : "Enregistrer"} />
      </div>
    </form>
  );
}

function PhotoTile({
  photo,
  onDelete,
  className,
  badge,
  overlay,
}: {
  photo: PropertyFormPhoto;
  onDelete?: (photoId: string) => void | Promise<void>;
  className?: string;
  badge?: string;
  overlay?: string;
}) {
  return (
    <div className={cn("group relative overflow-hidden rounded-2xl border border-border bg-muted", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.url} alt="" className="h-full w-full object-cover" />
      {badge ? (
        <span className="absolute left-2.5 top-2.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">{badge}</span>
      ) : null}
      {overlay ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-semibold text-white">{overlay}</div>
      ) : null}
      {onDelete ? (
        <button
          type="button"
          onClick={() => onDelete(photo.id)}
          className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
          aria-label="Supprimer la photo"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export function DeletePropertyButton({ action }: { action: () => void | Promise<void> }) {
  return (
    <form action={action}>
      <Button type="submit" variant="destructive" size="sm">
        <Trash2 className="h-4 w-4" /> Supprimer
      </Button>
    </form>
  );
}
