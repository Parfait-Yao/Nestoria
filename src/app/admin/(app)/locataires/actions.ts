"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireActionSession } from "@/lib/session";
import { saveUploadedFile } from "@/lib/storage";
import { documentUploadSchema, leaseSchema, locataireSchema } from "@/lib/admin/validation";

export async function createLocataireAction(formData: FormData) {
  const { session, db } = await requireActionSession("locataires:write");
  const input = locataireSchema.parse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") || "",
  });

  const locataire = await db.locataire.create({
    data: { tenantId: session.user.tenantId, name: input.name, phone: input.phone, email: input.email || null },
  });

  const propertyId = formData.get("propertyId");
  if (propertyId) {
    const leaseInput = leaseSchema.parse({
      locataireId: locataire.id,
      propertyId,
      rentAmount: Number(formData.get("rentAmount")),
      dueDay: Number(formData.get("dueDay")),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate") || "",
    });

    await db.lease.create({
      data: {
        tenantId: session.user.tenantId,
        locataireId: leaseInput.locataireId,
        propertyId: leaseInput.propertyId,
        rentAmount: leaseInput.rentAmount,
        dueDay: leaseInput.dueDay,
        startDate: new Date(leaseInput.startDate),
        endDate: leaseInput.endDate ? new Date(leaseInput.endDate) : null,
      },
    });
    await db.property.update({ where: { id: leaseInput.propertyId }, data: { status: "loue" } });
  }

  revalidatePath("/admin/locataires");
  redirect(`/admin/locataires/${locataire.id}`);
}

export async function updateLocataireAction(locataireId: string, formData: FormData) {
  const { db } = await requireActionSession("locataires:write");
  const input = locataireSchema.parse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") || "",
  });

  await db.locataire.update({ where: { id: locataireId }, data: { name: input.name, phone: input.phone, email: input.email || null } });

  revalidatePath("/admin/locataires");
  revalidatePath(`/admin/locataires/${locataireId}`);
}

export async function deleteLocataireAction(locataireId: string) {
  const { db } = await requireActionSession("locataires:write");
  await db.locataire.delete({ where: { id: locataireId } });
  revalidatePath("/admin/locataires");
  redirect("/admin/locataires");
}

export async function createLeaseAction(locataireId: string, formData: FormData) {
  const { session, db } = await requireActionSession("locataires:write");
  const input = leaseSchema.parse({
    locataireId,
    propertyId: formData.get("propertyId"),
    rentAmount: Number(formData.get("rentAmount")),
    dueDay: Number(formData.get("dueDay")),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate") || "",
  });

  await db.lease.create({
    data: {
      tenantId: session.user.tenantId,
      locataireId: input.locataireId,
      propertyId: input.propertyId,
      rentAmount: input.rentAmount,
      dueDay: input.dueDay,
      startDate: new Date(input.startDate),
      endDate: input.endDate ? new Date(input.endDate) : null,
    },
  });
  await db.property.update({ where: { id: input.propertyId }, data: { status: "loue" } });

  revalidatePath(`/admin/locataires/${locataireId}`);
}

export async function endLeaseAction(locataireId: string, leaseId: string) {
  const { db } = await requireActionSession("locataires:write");
  const lease = await db.lease.update({ where: { id: leaseId }, data: { status: "termine", endDate: new Date() } });
  await db.property.update({ where: { id: lease.propertyId }, data: { status: "actif" } });
  revalidatePath(`/admin/locataires/${locataireId}`);
}

export async function uploadDocumentAction(locataireId: string, formData: FormData) {
  const { session, db } = await requireActionSession("locataires:write");
  const input = documentUploadSchema.parse({
    locataireId,
    name: formData.get("name"),
    type: formData.get("type"),
  });
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Fichier requis.");
  }

  const url = await saveUploadedFile(file, `documents/${session.user.tenantId}`);
  await db.document.create({
    data: { tenantId: session.user.tenantId, locataireId: input.locataireId, name: input.name, type: input.type, url },
  });

  revalidatePath(`/admin/locataires/${locataireId}`);
}

export async function deleteDocumentAction(locataireId: string, documentId: string) {
  const { db } = await requireActionSession("locataires:write");
  await db.document.delete({ where: { id: documentId } });
  revalidatePath(`/admin/locataires/${locataireId}`);
}
