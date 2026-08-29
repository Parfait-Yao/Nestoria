"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireActionSession } from "@/lib/session";
import { saveUploadedFiles } from "@/lib/storage";
import { generatePropertyDescription } from "@/lib/ai";
import { propertyDescriptionRequestSchema, propertySchema } from "@/lib/admin/validation";

function parsePropertyFormData(formData: FormData) {
  const amenities = String(formData.get("amenities") ?? "")
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

  return propertySchema.parse({
    title: formData.get("title"),
    type: formData.get("type"),
    transactionType: formData.get("transactionType"),
    city: formData.get("city"),
    neighborhood: formData.get("neighborhood"),
    address: formData.get("address"),
    price: Number(formData.get("price")),
    rooms: Number(formData.get("rooms")),
    bedrooms: Number(formData.get("bedrooms")),
    bathrooms: Number(formData.get("bathrooms")),
    surface: Number(formData.get("surface")),
    furnished: formData.get("furnished") === "on",
    description: formData.get("description"),
    amenities,
    status: formData.get("status"),
    lat: formData.get("lat") ? Number(formData.get("lat")) : undefined,
    lng: formData.get("lng") ? Number(formData.get("lng")) : undefined,
  });
}

async function uploadNewPhotos(tenantId: string, propertyId: string, formData: FormData) {
  const { db } = await requireActionSession("biens:write");
  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return;

  const urls = await saveUploadedFiles(files, `properties/${tenantId}`);
  for (const url of urls) {
    await db.propertyPhoto.create({ data: { tenantId, propertyId, url } });
  }
}

export async function createPropertyAction(formData: FormData) {
  const { session, db } = await requireActionSession("biens:write");
  const input = parsePropertyFormData(formData);

  const property = await db.property.create({ data: { ...input, tenantId: session.user.tenantId } });
  await uploadNewPhotos(session.user.tenantId, property.id, formData);

  revalidatePath("/admin/biens");
  redirect(`/admin/biens/${property.id}`);
}

export async function updatePropertyAction(propertyId: string, formData: FormData) {
  const { session, db } = await requireActionSession("biens:write");
  const input = parsePropertyFormData(formData);

  await db.property.update({ where: { id: propertyId }, data: input });
  await uploadNewPhotos(session.user.tenantId, propertyId, formData);

  revalidatePath("/admin/biens");
  revalidatePath(`/admin/biens/${propertyId}`);
  redirect(`/admin/biens/${propertyId}`);
}

export async function deletePropertyAction(propertyId: string) {
  const { db } = await requireActionSession("biens:write");
  await db.property.delete({ where: { id: propertyId } });
  revalidatePath("/admin/biens");
  redirect("/admin/biens");
}

export async function deletePropertyPhotoAction(propertyId: string, photoId: string) {
  const { db } = await requireActionSession("biens:write");
  await db.propertyPhoto.delete({ where: { id: photoId } });
  revalidatePath(`/admin/biens/${propertyId}`);
}

export interface GenerateDescriptionState {
  description?: string;
  error?: string;
}

export async function generateDescriptionAction(
  _prev: GenerateDescriptionState,
  formData: FormData
): Promise<GenerateDescriptionState> {
  await requireActionSession("biens:write");

  const parsed = propertyDescriptionRequestSchema.safeParse({
    keywords: formData.get("keywords"),
    type: formData.get("type"),
    transactionType: formData.get("transactionType"),
    city: formData.get("city"),
    neighborhood: formData.get("neighborhood"),
    price: Number(formData.get("price") || 0),
    rooms: Number(formData.get("rooms") || 0),
    surface: Number(formData.get("surface") || 0),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Champs invalides." };
  }

  const description = await generatePropertyDescription(parsed.data);
  return { description };
}
