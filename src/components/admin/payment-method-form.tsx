"use client";

import { Loader2, Plus } from "lucide-react";
import { useFormStatus } from "react-dom";

import { LABELS, MOBILE_MONEY_PROVIDERS } from "@/lib/admin/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
      Ajouter
    </Button>
  );
}

export function PaymentMethodForm({ action }: { action: (formData: FormData) => void | Promise<void> }) {
  return (
    <form action={action} className="grid grid-cols-1 gap-3 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-end">
      <div className="flex flex-col gap-1.5">
        <Label>Opérateur</Label>
        <Select name="provider" defaultValue="orange_money">
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MOBILE_MONEY_PROVIDERS.map((p) => (
              <SelectItem key={p} value={p}>
                {LABELS.mobileMoneyProvider[p]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="label">Libellé</Label>
        <Input id="label" name="label" required minLength={2} placeholder="Compte agence" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="number">Numéro</Label>
        <Input id="number" name="number" required placeholder="+225 07 00 00 00 00" />
      </div>
      <SubmitButton />
    </form>
  );
}
