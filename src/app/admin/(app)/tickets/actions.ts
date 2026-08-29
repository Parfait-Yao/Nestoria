"use server";

import { revalidatePath } from "next/cache";

import { requireActionSession } from "@/lib/session";
import { suggestTicketPriority } from "@/lib/ai";
import { ticketSchema, ticketUpdateSchema } from "@/lib/admin/validation";

export async function createTicketAction(formData: FormData) {
  const { session, db } = await requireActionSession("tickets:write");
  const input = ticketSchema.parse({
    propertyId: formData.get("propertyId"),
    locataireId: formData.get("locataireId") || "",
    category: formData.get("category"),
    title: formData.get("title"),
    description: formData.get("description"),
  });

  const suggested = await suggestTicketPriority({ category: input.category, title: input.title, description: input.description });

  await db.ticket.create({
    data: {
      tenantId: session.user.tenantId,
      propertyId: input.propertyId,
      locataireId: input.locataireId || null,
      category: input.category,
      title: input.title,
      description: input.description,
      priority: suggested,
      aiSuggestedPriority: suggested,
      status: "nouveau",
    },
  });

  revalidatePath("/admin/tickets");
}

export async function updateTicketAction(formData: FormData) {
  const { db } = await requireActionSession("tickets:write");
  const input = ticketUpdateSchema.parse({
    ticketId: formData.get("ticketId"),
    status: formData.get("status") || undefined,
    priority: formData.get("priority") || undefined,
  });

  await db.ticket.update({
    where: { id: input.ticketId },
    data: { ...(input.status ? { status: input.status } : {}), ...(input.priority ? { priority: input.priority } : {}) },
  });

  revalidatePath("/admin/tickets");
}
