import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bath, BedDouble, MapPin, Ruler } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { can } from "@/lib/rbac";
import { formatPrice } from "@/lib/format";
import { LABELS } from "@/lib/admin/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SpecChip } from "@/components/admin/spec-chip";
import { DeletePropertyButton, PropertyForm } from "@/components/admin/property-form";
import { deletePropertyAction, deletePropertyPhotoAction, updatePropertyAction } from "@/app/admin/(app)/biens/actions";

const STATUS_VARIANT = { actif: "success", inactif: "secondary", loue: "info" } as const;

export const metadata: Metadata = { title: "Modifier le bien — Admin Nestoria" };

export default async function BienDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, db } = await scopedDb("biens:read");
  const property = await db.property.findUnique({
    where: { id: params.id },
    include: { photos: { orderBy: { position: "asc" } } },
  });
  if (!property) notFound();

  const canWrite = can(session.user.role, "biens:write");
  if (!canWrite) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <h1 className="text-xl font-bold">{property.title}</h1>
        <p className="text-sm text-muted-foreground">Votre rôle ne permet pas de modifier ce bien.</p>
      </div>
    );
  }

  const updateAction = updatePropertyAction.bind(null, property.id);
  const deleteAction = deletePropertyAction.bind(null, property.id);
  const deletePhotoAction = deletePropertyPhotoAction.bind(null, property.id);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">{property.title}</h1>
            <Badge variant={STATUS_VARIANT[property.status]} className="rounded-full">
              {LABELS.propertyStatus[property.status]}
            </Badge>
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" /> {property.address}, {property.neighborhood}, {property.city}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <p className="text-xl font-bold text-primary">{formatPrice(property.price)}</p>
          <DeletePropertyButton action={deleteAction} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SpecChip icon={BedDouble} value={property.bedrooms} label="Chambres" />
        <SpecChip icon={Bath} value={property.bathrooms} label="Salles de bain" />
        <SpecChip icon={Ruler} value={`${property.surface} m²`} label="Surface" />
        <SpecChip icon={MapPin} value={LABELS.propertyType[property.type]} label={LABELS.transactionType[property.transactionType]} />
      </div>

      <Card className="rounded-2xl border-border/70 shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">Informations du bien</CardTitle>
        </CardHeader>
        <CardContent>
          <PropertyForm
            mode="edit"
            action={updateAction}
            onDeletePhoto={deletePhotoAction}
            values={{
              id: property.id,
              title: property.title,
              type: property.type,
              transactionType: property.transactionType,
              city: property.city,
              neighborhood: property.neighborhood,
              address: property.address,
              price: property.price,
              rooms: property.rooms,
              bedrooms: property.bedrooms,
              bathrooms: property.bathrooms,
              surface: property.surface,
              furnished: property.furnished,
              description: property.description,
              amenities: property.amenities,
              status: property.status,
              photos: property.photos,
              lat: property.lat,
              lng: property.lng,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
