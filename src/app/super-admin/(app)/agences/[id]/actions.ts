"use server";

import { revalidatePath } from "next/cache";

import { requireSuperAdminActionSession } from "@/lib/super-admin/session";
import { prisma } from "@/lib/db";
import { getScopedPrismaClient } from "@/lib/tenant-db";

async function writeAudit(params: {
  superAdminUserId: string;
  superAdminEmail: string;
  action: string;
  tenantId?: string;
  targetType?: string;
  targetId?: string;
  reason?: string;
}) {
  await prisma.superAdminAuditLog.create({ data: params });
}

export async function activateAgencyAction(formData: FormData) {
  const session = await requireSuperAdminActionSession();
  const tenantId = String(formData.get("tenantId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!tenantId) throw new Error("Agence introuvable.");

  await prisma.agencySubscription.update({
    where: { tenantId },
    data: {
      status: "actif",
      graceEndsAt: null,
      manualOverrideBy: session.user.email ?? session.user.id,
      manualOverrideAt: new Date(),
      manualOverrideReason: reason || null,
    },
  });

  await writeAudit({
    superAdminUserId: session.user.id,
    superAdminEmail: session.user.email ?? "",
    action: "activation_manuelle",
    tenantId,
    targetType: "AgencySubscription",
    targetId: tenantId,
    reason: reason || undefined,
  });

  revalidatePath(`/super-admin/agences/${tenantId}`);
  revalidatePath("/super-admin/agences");
}

export async function suspendAgencyAction(formData: FormData) {
  const session = await requireSuperAdminActionSession();
  const tenantId = String(formData.get("tenantId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!tenantId) throw new Error("Agence introuvable.");

  await prisma.agencySubscription.update({
    where: { tenantId },
    data: {
      status: "suspendu",
      manualOverrideBy: session.user.email ?? session.user.id,
      manualOverrideAt: new Date(),
      manualOverrideReason: reason || null,
    },
  });

  await writeAudit({
    superAdminUserId: session.user.id,
    superAdminEmail: session.user.email ?? "",
    action: "suspension_manuelle",
    tenantId,
    targetType: "AgencySubscription",
    targetId: tenantId,
    reason: reason || undefined,
  });

  revalidatePath(`/super-admin/agences/${tenantId}`);
  revalidatePath("/super-admin/agences");
}

export interface SupportAccessState {
  granted: boolean;
  conversations?: { id: string; participantName: string; kind: string; lastMessageAt: Date; messageCount: number }[];
  documents?: { id: string; name: string; type: string; url: string; locataireName: string; createdAt: Date }[];
  error?: string;
}

/**
 * The ONLY path to a tenant's private messages/documents from the
 * super-admin plane. Logs to SuperAdminAuditLog before reading anything —
 * so even a failed/aborted read still leaves a trace of the attempt — then
 * reuses getScopedPrismaClient as-is (no new access path into tenant data).
 */
export async function requestSupportAccessAction(
  _prevState: SupportAccessState,
  formData: FormData
): Promise<SupportAccessState> {
  const session = await requireSuperAdminActionSession();
  const tenantId = String(formData.get("tenantId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!tenantId) return { granted: false, error: "Agence introuvable." };
  if (reason.length < 5) return { granted: false, error: "Motif requis (5 caractères minimum)." };

  await writeAudit({
    superAdminUserId: session.user.id,
    superAdminEmail: session.user.email ?? "",
    action: "acces_support",
    tenantId,
    targetType: "Locataire",
    reason,
  });

  const db = getScopedPrismaClient(tenantId);
  const [conversations, documents] = await Promise.all([
    db.conversation.findMany({
      orderBy: { lastMessageAt: "desc" },
      take: 20,
      include: { _count: { select: { messages: true } } },
    }),
    db.document.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { locataire: { select: { name: true } } },
    }),
  ]);

  return {
    granted: true,
    conversations: conversations.map((c) => ({
      id: c.id,
      participantName: c.participantName,
      kind: c.kind,
      lastMessageAt: c.lastMessageAt,
      messageCount: c._count.messages,
    })),
    documents: documents.map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
      url: d.url,
      locataireName: d.locataire.name,
      createdAt: d.createdAt,
    })),
  };
}
