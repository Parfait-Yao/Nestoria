"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" className="shadow-glow" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Créer le bail
    </Button>
  );
}

export function LeaseForm({
  action,
  properties,
}: {
  action: (formData: FormData) => void | Promise<void>;
  properties: { id: string; title: string }[];
}) {
  return (
    <form action={action} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label>Bien</Label>
        <Select name="propertyId" required>
          <SelectTrigger>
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
        <Label htmlFor="rentAmount">Loyer mensuel (FCFA)</Label>
        <Input id="rentAmount" name="rentAmount" type="number" min={0} required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="dueDay">Jour d’échéance</Label>
        <Input id="dueDay" name="dueDay" type="number" min={1} max={28} defaultValue={5} required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="startDate">Date de début</Label>
        <Input id="startDate" name="startDate" type="date" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="endDate">Date de fin (optionnelle)</Label>
        <Input id="endDate" name="endDate" type="date" />
      </div>
      <div className="sm:col-span-2">
        <SubmitButton />
      </div>
    </form>
  );
}
