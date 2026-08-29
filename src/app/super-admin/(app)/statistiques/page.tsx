import type { Metadata } from "next";
import { Building2, MessageSquare, Users } from "lucide-react";

import { requireSuperAdminSession } from "@/lib/super-admin/session";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Statistiques — Super admin Nestoria" };

export default async function SuperAdminStatistiquesPage() {
  await requireSuperAdminSession();

  // Counts only — never findMany on message/document content. This is what
  // keeps "pas d'accès aux données métier détaillées" structural, not just
  // a convention to remember (see plan: super-admin plane).
  const [propertyCount, visitorConversationCount, tenantConversationCount, messageCount, agencyCount] = await Promise.all([
    prisma.property.count(),
    prisma.conversation.count({ where: { kind: "visiteur" } }),
    prisma.conversation.count({ where: { kind: "locataire" } }),
    prisma.message.count(),
    prisma.agency.count(),
  ]);

  const tiles = [
    { label: "Agences actives", value: agencyCount, icon: Building2 },
    { label: "Biens publiés (tous tenants)", value: propertyCount, icon: Building2 },
    { label: "Visiteurs en conversation", value: visitorConversationCount, icon: Users },
    { label: "Locataires en conversation", value: tenantConversationCount, icon: Users },
    { label: "Messages échangés", value: messageCount, icon: MessageSquare },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">Statistiques plateforme</h1>
        <p className="text-sm text-muted-foreground">
          Usage global, tous tenants confondus — à but analytique uniquement, sans accès au contenu des messages ou documents.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile) => (
          <Card key={tile.label} className="rounded-2xl border-border/70 shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{tile.label}</CardTitle>
              <tile.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{tile.value.toLocaleString("fr-FR")}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
