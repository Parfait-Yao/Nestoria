import { prisma } from "@/lib/db";

/**
 * Every model below carries its own `tenantId` column. This is the ONLY
 * sanctioned way to read or write them: it wraps the shared PrismaClient in
 * an extension that injects `where: { tenantId }` (reads/updates/deletes) or
 * `data.tenantId` (creates) into every query, so a UI bug that forgets a
 * filter can never leak or mutate another agency's row.
 *
 * Convention: always write through this client, and avoid nested relation
 * writes (`{ data: { photos: { create: [...] } } }`) — Prisma extensions
 * only intercept top-level model calls, so a nested write's child rows
 * would bypass the tenantId injection. Do sequential scoped calls instead
 * (create the parent, then create each child), passing the parent's id
 * explicitly.
 */
const TENANT_SCOPED_MODELS = new Set([
  "User",
  "Property",
  "PropertyPhoto",
  "Locataire",
  "Lease",
  "Document",
  "Payment",
  "Reminder",
  "Ticket",
  "Conversation",
  "Message",
  "AgencyPaymentMethod",
  "AiConversation",
  "AiMessage",
  "ScheduledWhatsappMessage",
  "ScheduledWhatsappRecipient",
]);

const WHERE_ONLY_OPS = new Set([
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "findUnique",
  "findUniqueOrThrow",
  "count",
  "aggregate",
  "groupBy",
  "updateMany",
  "deleteMany",
  "update",
  "delete",
]);

export function getScopedPrismaClient(tenantId: string) {
  if (!tenantId) {
    throw new Error("getScopedPrismaClient: tenantId is required");
  }

  return prisma.$extends({
    name: `tenant-scope`,
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          if (!model || !TENANT_SCOPED_MODELS.has(model)) {
            return query(args);
          }

          const a = (args ?? {}) as Record<string, unknown>;

          if (operation === "create") {
            a.data = { ...(a.data as object), tenantId };
          } else if (operation === "createMany") {
            const data = a.data as unknown[];
            a.data = Array.isArray(data) ? data.map((d) => ({ ...(d as object), tenantId })) : data;
          } else if (operation === "upsert") {
            a.where = { ...(a.where as object), tenantId };
            a.create = { ...(a.create as object), tenantId };
          } else if (WHERE_ONLY_OPS.has(operation)) {
            a.where = { ...(a.where as object), tenantId };
          }

          return query(a);
        },
      },
    },
  });
}

export type ScopedPrismaClient = ReturnType<typeof getScopedPrismaClient>;
