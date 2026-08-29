"use client";

import * as React from "react";
import { Loader2, Mail, MessageCircle, Phone, Receipt } from "lucide-react";
import { useFormStatus } from "react-dom";

import { markPaymentPaidAction, sendReminderAction } from "@/app/admin/(app)/paiements/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending} className="shadow-glow">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </Button>
  );
}

export function MarkPaidDialog({ paymentId }: { paymentId: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Marquer payé
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Enregistrer le paiement</DialogTitle>
        </DialogHeader>
        <form action={markPaymentPaidAction} className="flex flex-col gap-3">
          <input type="hidden" name="paymentId" value={paymentId} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="method">Moyen de paiement</Label>
            <Input id="method" name="method" required placeholder="Orange Money, espèces..." />
          </div>
          <SubmitButton>Confirmer</SubmitButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const CHANNEL_ICON = { email: Mail, sms: Phone, whatsapp: MessageCircle } as const;

export function ReminderButtons({ paymentId }: { paymentId: string }) {
  return (
    <div className="flex items-center gap-1">
      {(Object.keys(CHANNEL_ICON) as (keyof typeof CHANNEL_ICON)[]).map((channel) => {
        const Icon = CHANNEL_ICON[channel];
        return (
          <form key={channel} action={sendReminderAction}>
            <input type="hidden" name="paymentId" value={paymentId} />
            <input type="hidden" name="channel" value={channel} />
            <Button type="submit" size="icon" variant="ghost" title={`Relancer par ${channel}`} aria-label={`Relancer par ${channel}`}>
              <Icon className="h-4 w-4" />
            </Button>
          </form>
        );
      })}
    </div>
  );
}

export function ReceiptLink({ paymentId }: { paymentId: string }) {
  return (
    <Button asChild size="sm" variant="ghost">
      <a href={`/admin/paiements/${paymentId}/quittance`} target="_blank" rel="noreferrer">
        <Receipt className="h-4 w-4" /> Quittance
      </a>
    </Button>
  );
}
