"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import type { Agency } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function ContactAgencyButton({ agency, listingTitle }: { agency: Agency; listingTitle: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [message, setMessage] = React.useState(
    `Bonjour, je suis intéressé(e) par « ${listingTitle} ». Est-il toujours disponible ?`
  );
  const [sending, setSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  function handleOpen() {
    if (!user) {
      router.push(`/connexion?next=${encodeURIComponent(pathname ?? "/")}`);
      return;
    }
    setOpen(true);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSending(false);
    setSent(true);
  }

  return (
    <>
      <Button size="lg" className="w-full shadow-glow" onClick={handleOpen}>
        <MessageCircle className="h-4 w-4" /> Contacter {agency.name}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setSent(false);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contacter {agency.name}</DialogTitle>
            <DialogDescription>{agency.responseTime}</DialogDescription>
          </DialogHeader>
          {sent ? (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <CheckCircle2 className="h-10 w-10 text-success" />
              <p className="font-medium">Message envoyé !</p>
              <p className="text-sm text-muted-foreground">
                {agency.name} vous répondra directement par message ou téléphone.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="contact-message">Votre message</Label>
                <Textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={sending}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Envoyer le message
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
