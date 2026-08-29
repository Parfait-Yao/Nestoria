"use server";

import { revalidatePath } from "next/cache";

import { requireActionSession } from "@/lib/session";
import { getAgency } from "@/lib/admin/agency";
import { getAdviceContext } from "@/lib/admin/agent-ia";
import { getAdvice, generateOutreachMessage, type AdviceChatMessage } from "@/lib/ai";
import { adviceMessageSchema, scheduledDraftRequestSchema, scheduledWhatsappSchema } from "@/lib/admin/validation";

export interface AdviceReply {
  conversationId: string;
  reply: string;
}

export async function sendAdviceMessageAction(conversationId: string | null, message: string): Promise<AdviceReply> {
  const { session, db } = await requireActionSession("agent-ia:write");
  const input = adviceMessageSchema.parse({ conversationId: conversationId ?? "", message });

  let convoId = input.conversationId || undefined;
  if (!convoId) {
    const conversation = await db.aiConversation.create({
      data: { tenantId: session.user.tenantId, userId: session.user.id, title: input.message.slice(0, 60) },
    });
    convoId = conversation.id;
  }

  await db.aiMessage.create({ data: { tenantId: session.user.tenantId, conversationId: convoId, role: "user", body: input.message } });

  const history = await db.aiMessage.findMany({ where: { conversationId: convoId }, orderBy: { createdAt: "asc" } });
  const chatHistory: AdviceChatMessage[] = history.map((m) => ({ role: m.role, content: m.body }));

  const context = await getAdviceContext(db);
  const reply = await getAdvice(chatHistory, context);

  await db.aiMessage.create({ data: { tenantId: session.user.tenantId, conversationId: convoId, role: "assistant", body: reply } });
  await db.aiConversation.update({ where: { id: convoId }, data: { updatedAt: new Date() } });

  revalidatePath("/admin/agent-ia");
  return { conversationId: convoId, reply };
}

export interface DraftResult {
  message?: string;
  error?: string;
}

export async function generateScheduledMessageDraftAction(instruction: string, recipientNameHint?: string): Promise<DraftResult> {
  const { session } = await requireActionSession("agent-ia:write");
  const input = scheduledDraftRequestSchema.parse({ instruction, recipientNameHint });

  const agency = await getAgency(session.user.tenantId);
  const message = await generateOutreachMessage({
    instruction: input.instruction,
    recipientName: input.recipientNameHint || "cher locataire",
    agencyName: agency.name,
  });

  return { message };
}

export interface ScheduleRecipientInput {
  locataireId?: string;
  name: string;
  phone: string;
}

export async function scheduleWhatsappMessageAction(input: {
  message: string;
  scheduledFor: string;
  recipients: ScheduleRecipientInput[];
}): Promise<{ id: string }> {
  const { session, db } = await requireActionSession("agent-ia:write");
  const parsed = scheduledWhatsappSchema.parse(input);

  const created = await db.scheduledWhatsappMessage.create({
    data: {
      tenantId: session.user.tenantId,
      createdByUserId: session.user.id,
      message: parsed.message,
      scheduledFor: new Date(parsed.scheduledFor),
      status: "en_attente",
    },
  });

  for (const recipient of parsed.recipients) {
    await db.scheduledWhatsappRecipient.create({
      data: {
        tenantId: session.user.tenantId,
        scheduledMessageId: created.id,
        locataireId: recipient.locataireId || null,
        name: recipient.name,
        phone: recipient.phone,
        status: "en_attente",
      },
    });
  }

  revalidatePath("/admin/agent-ia");
  return { id: created.id };
}
