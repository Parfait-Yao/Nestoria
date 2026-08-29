import type { Metadata } from "next";
import { Trash2, Upload } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { getAgency } from "@/lib/admin/agency";
import { LABELS } from "@/lib/admin/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PaymentMethodForm } from "@/components/admin/payment-method-form";
import { AgencyLocationField } from "@/components/admin/agency-location-field";
import {
  addPaymentMethodAction,
  deletePaymentMethodAction,
  togglePaymentMethodAction,
  updateAgencySettingsAction,
  uploadAgencyLogoAction,
} from "@/app/admin/(app)/parametres/actions";

export const metadata: Metadata = { title: "Paramètres — Admin Nestoria" };

export default async function ParametresPage() {
  const { session, db } = await scopedDb("parametres:manage");
  const [agency, paymentMethods] = await Promise.all([
    getAgency(session.user.tenantId),
    db.agencyPaymentMethod.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="text-xl font-bold">Paramètres</h1>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Logo de l’agence</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={uploadAgencyLogoAction} className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
              {agency.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={agency.logoUrl} alt={agency.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-muted-foreground">{agency.name[0]}</span>
              )}
            </div>
            <Input name="logo" type="file" accept="image/*" required className="max-w-xs" />
            <Button type="submit" size="sm" variant="outline">
              <Upload className="h-4 w-4" /> Mettre à jour
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Informations de l’agence</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateAgencySettingsAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="name">Nom de l’agence</Label>
              <Input id="name" name="name" defaultValue={agency.name} required minLength={2} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">Téléphone</Label>
              <Input id="phone" name="phone" defaultValue={agency.phone ?? ""} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="city">Ville</Label>
              <Input id="city" name="city" defaultValue={agency.city ?? ""} />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="address">Adresse</Label>
              <Input id="address" name="address" defaultValue={agency.address ?? ""} />
            </div>

            <AgencyLocationField lat={agency.lat} lng={agency.lng} />

            <div className="sm:col-span-2">
              <Button type="submit" className="rounded-full shadow-glow">
                Enregistrer
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Moyens de paiement Mobile Money</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {paymentMethods.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun moyen de paiement relié.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {paymentMethods.map((method) => (
                <li key={method.id} className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">
                      {LABELS.mobileMoneyProvider[method.provider]} — {method.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{method.number}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={method.active ? "success" : "secondary"}>{method.active ? "Actif" : "Inactif"}</Badge>
                    <form action={togglePaymentMethodAction.bind(null, method.id)}>
                      <input type="hidden" name="active" value={String(!method.active)} />
                      <Button type="submit" size="sm" variant="ghost">
                        {method.active ? "Désactiver" : "Activer"}
                      </Button>
                    </form>
                    <form action={deletePaymentMethodAction.bind(null, method.id)}>
                      <Button type="submit" size="icon" variant="ghost" aria-label="Supprimer">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <PaymentMethodForm action={addPaymentMethodAction} />
        </CardContent>
      </Card>
    </div>
  );
}
