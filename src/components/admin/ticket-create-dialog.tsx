"use client";

import * as React from "react";
import { BedDouble, Home, Loader2, Plus, Ruler, Sparkles } from "lucide-react";
import { useFormStatus } from "react-dom";

import { createTicketAction } from "@/app/admin/(app)/tickets/actions";
import { formatPrice } from "@/lib/format";
import { LABELS, TICKET_CATEGORIES } from "@/lib/admin/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SpecInline } from "@/components/admin/spec-chip";

export interface TicketDialogProperty {
  id: string;
  title: string;
}

export interface TicketDialogLocataire {
  id: string;
  name: string;
  property: {
    id: string;
    title: string;
    neighborhood: string;
    city: string;
    price: number;
    rooms: number;
    surface: number;
    photoUrl: string | null;
  } | null;
}

const DESCRIPTION_PLACEHOLDER: Record<(typeof TICKET_CATEGORIES)[number], string> = {
  plomberie: "Ex : fuite au niveau de l'évier de la cuisine, robinet qui goutte en continu...",
  electricite: "Ex : coupure de courant dans la chambre, prise qui grésille...",
  autre: "Décrivez précisément le problème rencontré...",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full rounded-full shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
      Créer le signalement
    </Button>
  );
}

export function TicketCreateDialog({
  properties,
  locataires,
}: {
  properties: TicketDialogProperty[];
  locataires: TicketDialogLocataire[];
}) {
  const [open, setOpen] = React.useState(false);
  const [locataireId, setLocataireId] = React.useState("");
  const [propertyId, setPropertyId] = React.useState("");
  const [category, setCategory] = React.useState<(typeof TICKET_CATEGORIES)[number]>("autre");

  const selectedLocataire = locataires.find((l) => l.id === locataireId);
  const linkedProperty = selectedLocataire?.property ?? null;

  function handleLocataireChange(value: string) {
    setLocataireId(value);
    const locataire = locataires.find((l) => l.id === value);
    if (locataire?.property) setPropertyId(locataire.property.id);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setLocataireId("");
          setPropertyId("");
          setCategory("autre");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="rounded-full shadow-glow">
          <Plus className="h-4 w-4" /> Nouveau signalement
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Signaler un problème</DialogTitle>
        </DialogHeader>
        <form action={createTicketAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Locataire (optionnel)</Label>
            <Select name="locataireId" value={locataireId} onValueChange={handleLocataireChange}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Aucun" />
              </SelectTrigger>
              <SelectContent>
                {locataires.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {linkedProperty ? (
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/40 p-2.5">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                {linkedProperty.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={linkedProperty.photoUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <Home className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{linkedProperty.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {linkedProperty.neighborhood}, {linkedProperty.city}
                </p>
                <div className="mt-0.5 flex items-center gap-2.5">
                  <SpecInline icon={BedDouble}>{linkedProperty.rooms}</SpecInline>
                  <SpecInline icon={Ruler}>{linkedProperty.surface} m²</SpecInline>
                  <span className="text-xs font-semibold text-primary">{formatPrice(linkedProperty.price)}</span>
                </div>
              </div>
            </div>
          ) : selectedLocataire ? (
            <p className="rounded-xl border border-dashed border-border/70 p-2.5 text-xs text-muted-foreground">
              Ce locataire n&apos;a pas de bien associé — sélectionnez-en un manuellement.
            </p>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label>Bien concerné</Label>
            <Select name="propertyId" value={propertyId} onValueChange={setPropertyId} required>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Sélectionner un bien" />
              </SelectTrigger>
              <SelectContent>
                {properties.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Catégorie</Label>
            <Select name="category" value={category} onValueChange={(v) => setCategory(v as typeof category)}>
              <SelectTrigger className="rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TICKET_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {LABELS.ticketCategory[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Titre</Label>
            <Input id="title" name="title" required minLength={3} className="rounded-xl" placeholder="Résumé en quelques mots" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">
              {category === "autre" ? "Décrivez le problème" : "Description"}
            </Label>
            <Textarea
              id="description"
              name="description"
              required
              minLength={10}
              rows={4}
              className="rounded-xl"
              placeholder={DESCRIPTION_PLACEHOLDER[category]}
            />
          </div>

          <SubmitButton />
        </form>
      </DialogContent>
    </Dialog>
  );
}
