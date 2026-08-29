import type { Metadata } from "next";

import { requireCapability } from "@/lib/session";
import { getAgency } from "@/lib/admin/agency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PropertyForm } from "@/components/admin/property-form";
import { createPropertyAction } from "@/app/admin/(app)/biens/actions";

export const metadata: Metadata = { title: "Nouveau bien — Admin Nestoria" };

export default async function NouveauBienPage() {
  const session = await requireCapability("biens:write");
  const agency = await getAgency(session.user.tenantId);
  const agencyDefaultCenter: [number, number] | undefined =
    agency.lat != null && agency.lng != null ? [agency.lat, agency.lng] : undefined;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <h1 className="text-xl font-bold">Nouveau bien</h1>
      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Informations du bien</CardTitle>
        </CardHeader>
        <CardContent>
          <PropertyForm mode="create" action={createPropertyAction} agencyDefaultCenter={agencyDefaultCenter} />
        </CardContent>
      </Card>
    </div>
  );
}
