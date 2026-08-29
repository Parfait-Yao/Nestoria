"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireActionSession } from "@/lib/session";
import { getAgency } from "@/lib/admin/agency";
import { publishMessage } from "@/lib/admin/message-bus";
import { generateOutreachMessage } from "@/lib/ai";
import { conversationSchema, messageSchema } from "@/lib/admin/validation";
import type { ScopedPrismaClient } from "@/lib/tenant-db";

async function sendToConversation(db: ScopedPrismaClient, tenantId: string, senderUserId: string, conversationId: string, body: string) {
  const message = await db.message.create({
    data: { tenantId, conversationId, senderType: "agent", senderUserId, body },
  });
  await db.conversation.update({ where: { id: conversationId }, data: { lastMessageAt: message.createdAt } });

  publishMessage(tenantId, {
    type: "message",
    conversationId,
    message: {
      id: message.id,
      conversationId: message.conversationId,
      senderType: message.senderType,
      senderUserId: message.senderUserId,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
    },
  });

  return message;
}

export async function createConversationAction(formData: FormData) {
  const { session, db } = await requireActionSession("messagerie:write");
  const input = conversationSchema.parse({
    participantName: formData.get("participantName"),
    participantContact: formData.get("participantContact") || undefined,
    kind: formData.get("kind"),
  });

  const conversation = await db.conversation.create({
    data: {
      tenantId: session.user.tenantId,
      participantName: input.participantName,
      participantContact: input.participantContact || null,
      kind: input.kind,
    },
  });

  revalidatePath("/admin/messagerie");
  redirect(`/admin/messagerie?c=${conversation.id}`);
}

export async function sendMessageAction(formData: FormData) {
  const { session, db } = await requireActionSession("messagerie:write");
  const input = messageSchema.parse({
    conversationId: formData.get("conversationId"),
    body: formData.get("body"),
  });

  await sendToConversation(db, session.user.tenantId, session.user.id, input.conversationId, input.body);
  revalidatePath("/admin/messagerie");
}

// ---- Agent IA — rédaction et envoi groupés aux locataires ------------------

export interface OutreachDraft {
  locataireId: string;
  name: string;
  message: string;
}

export interface OutreachDraftsState {
  drafts?: OutreachDraft[];
  error?: string;
}

export async function generateOutreachDraftsAction(instruction: string, locataireIds: string[]): Promise<OutreachDraftsState> {
  const { session, db } = await requireActionSession("messagerie:write");

  if (!instruction.trim()) return { error: "Décrivez ce que l'agent doit communiquer." };
  if (locataireIds.length === 0) return { error: "Sélectionnez au moins un destinataire." };

  const [agency, locataires] = await Promise.all([
    getAgency(session.user.tenantId),
    db.locataire.findMany({
      where: { id: { in: locataireIds } },
      include: { leases: { where: { status: "actif" }, include: { property: true }, take: 1 } },
    }),
  ]);

  const drafts = await Promise.all(
    locataires.map(async (locataire) => ({
      locataireId: locataire.id,
      name: locataire.name,
      message: await generateOutreachMessage({
        instruction,
        recipientName: locataire.name,
        propertyTitle: locataire.leases[0]?.property.title,
        agencyName: agency.name,
      }),
    }))
  );

  return { drafts };
}

export async function sendOutreachMessagesAction(drafts: { locataireId: string; message: string }[]): Promise<{ sent: number }> {
  const { session, db } = await requireActionSession("messagerie:write");

  const locataires = await db.locataire.findMany({ where: { id: { in: drafts.map((d) => d.locataireId) } } });
  const locataireById = new Map(locataires.map((l) => [l.id, l]));

  let sent = 0;
  for (const draft of drafts) {
    const locataire = locataireById.get(draft.locataireId);
    if (!locataire || !draft.message.trim()) continue;

    let conversation = await db.conversation.findFirst({ where: { kind: "locataire", participantContact: locataire.phone } });
    if (!conversation) {
      conversation = await db.conversation.create({
        data: {
          tenantId: session.user.tenantId,
          participantName: locataire.name,
          participantContact: locataire.phone,
          kind: "locataire",
        },
      });
    }

    await sendToConversation(db, session.user.tenantId, session.user.id, conversation.id, draft.message);
    sent++;
  }

  revalidatePath("/admin/messagerie");
  return { sent };
}
