import { prisma } from "@/lib/db";

/**
 * Agency is the tenant row itself — looked up directly by the caller's own
 * tenantId (from their session), never by an id supplied through the UI.
 * Everything else goes through getScopedPrismaClient (src/lib/tenant-db.ts).
 */
export async function getAgency(tenantId: string) {
  return prisma.agency.findUniqueOrThrow({ where: { id: tenantId } });
}
