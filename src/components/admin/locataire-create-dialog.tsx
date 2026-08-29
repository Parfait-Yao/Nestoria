"use client";

import * as React from "react";
import { Building2, Calendar, Loader2, Mail, Phone, Plus, User, Wallet } from "lucide-react";
import { useFormStatus } from "react-dom";

import { createLocataireAction } from "@/app/admin/(app)/locataires/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export interface CreateDialogProperty {
  id: string;
  title: string;
  price: number;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Créer le locataire
    </Button>
  );
}

export function LocataireCreateDialog({ properties }: { properties: CreateDialogProperty[] }) {
  const [open, setOpen] = React.useState(false);
  const [propertyId, setPropertyId] = React.useState<string>("");
  const [rentAmount, setRentAmount] = React.useState<string>("");

  function handlePropertyChange(value: string) {
    setPropertyId(value);
    const property = properties.find((p) => p.id === value);
    if (property) setRentAmount(String(property.price));
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setPropertyId("");
      setRentAmount("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="rounded-full shadow-glow">
          <Plus className="h-4 w-4" /> Nouveau locataire
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nouveau locataire</DialogTitle>
        </DialogHeader>
        <form action={createLocataireAction} className="flex flex-col gap-5">
          <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <User className="h-3.5 w-3.5" /> Informations personnelles
            </p>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Nom complet</Label>
              <Input id="name" name="name" required minLength={2} placeholder="Ex. Awa Koffi" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone" className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> Téléphone
                </Label>
                <Input id="phone" name="phone" required placeholder="+225 07 00 00 00 00" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email" className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> Email
                </Label>
                <Input id="email" name="email" type="email" placeholder="Optionnel" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Building2 className="h-3.5 w-3.5" /> Logement (optionnel)
            </p>
            <div className="flex flex-col gap-1.5">
              <Label>Bien associé</Label>
              <Select name="propertyId" value={propertyId} onValueChange={handlePropertyChange}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder={properties.length === 0 ? "Aucun bien disponible" : "Sélectionner un bien"} />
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

            {propertyId ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="rentAmount" className="flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5" /> Loyer mensuel (FCFA)
                  </Label>
                  <Input
                    id="rentAmount"
                    name="rentAmount"
                    type="number"
                    min={0}
                    required
                    value={rentAmount}
                    onChange={(e) => setRentAmount(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="dueDay">Jour d&apos;échéance</Label>
                  <Input id="dueDay" name="dueDay" type="number" min={1} max={28} defaultValue={5} required />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="startDate" className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Depuis le
                  </Label>
                  <Input id="startDate" name="startDate" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="endDate">Jusqu&apos;au (optionnel)</Label>
                  <Input id="endDate" name="endDate" type="date" />
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                {properties.length === 0
                  ? "Aucun bien disponible pour l'instant. Vous pourrez en associer un plus tard."
                  : "Choisissez un bien pour renseigner le loyer et la date d'entrée."}
              </p>
            )}
          </div>

          <SubmitButton />
        </form>
      </DialogContent>
    </Dialog>
  );
}
