"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db";
import { requireActionSession } from "@/lib/session";
import { saveUploadedFile } from "@/lib/storage";
import { agencySettingsSchema, paymentMethodSchema } from "@/lib/admin/validation";

export async function updateAgencySettingsAction(formData: FormData) {
  const { session } = await requireActionSession("parametres:manage");
  const input = agencySettingsSchema.parse({
    name: formData.get("name"),
    phone: formData.get("phone") || undefined,
    city: formData.get("city") || undefined,
    address: formData.get("address") || undefined,
    lat: formData.get("lat") ? Number(formData.get("lat")) : undefined,
    lng: formData.get("lng") ? Number(formData.get("lng")) : undefined,
  });

  // Agency is the tenant itself, not a tenant-scoped child row — scoped
  // directly by the caller's own tenantId, via the raw client.
  await prisma.agency.update({
    where: { id: session.user.tenantId },
    data: {
      name: input.name,
      phone: input.phone || null,
      city: input.city || null,
      address: input.address || null,
      lat: input.lat ?? null,
      lng: input.lng ?? null,
    },
  });

  revalidatePath("/admin/parametres");
}

export async function uploadAgencyLogoAction(formData: FormData) {
  const { session } = await requireActionSession("parametres:manage");
  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) throw new Error("Fichier requis.");

  const url = await saveUploadedFile(file, `agencies/${session.user.tenantId}`);
  await prisma.agency.update({ where: { id: session.user.tenantId }, data: { logoUrl: url } });

  revalidatePath("/admin/parametres");
}

export async function addPaymentMethodAction(formData: FormData) {
  const { session, db } = await requireActionSession("parametres:manage");
  const input = paymentMethodSchema.parse({
    provider: formData.get("provider"),
    label: formData.get("label"),
    number: formData.get("number"),
  });

  await db.agencyPaymentMethod.create({
    data: { tenantId: session.user.tenantId, provider: input.provider, label: input.label, number: input.number },
  });

  revalidatePath("/admin/parametres");
}

export async function togglePaymentMethodAction(methodId: string, formData: FormData) {
  const { db } = await requireActionSession("parametres:manage");
  await db.agencyPaymentMethod.update({ where: { id: methodId }, data: { active: formData.get("active") === "true" } });
  revalidatePath("/admin/parametres");
}

export async function deletePaymentMethodAction(methodId: string) {
  const { db } = await requireActionSession("parametres:manage");
  await db.agencyPaymentMethod.delete({ where: { id: methodId } });
  revalidatePath("/admin/parametres");
}
