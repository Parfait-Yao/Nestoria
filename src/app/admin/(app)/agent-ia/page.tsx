import type { Metadata } from "next";
import { Bot, CalendarClock, CheckCircle2, Clock, MessageCircleMore, Send, Sparkles, XCircle } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { dispatchDueScheduledMessages, getAdviceContext } from "@/lib/admin/agent-ia";
import { LABELS } from "@/lib/admin/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MeshGradient } from "@/components/ui/mesh-gradient";
import { AdviceChatPanel } from "@/components/admin/advice-chat-panel";
import { ScheduleWhatsappForm } from "@/components/admin/schedule-whatsapp-form";

export const metadata: Metadata = { title: "Agent IA — Admin Nestoria" };

const STATUS_BADGE_VARIANT = {
  en_attente: "warning",
  envoye: "success",
  echec: "destructive",
  annule: "secondary",
} as const;

const STATUS_ICON = {
  en_attente: Clock,
  envoye: CheckCircle2,
  echec: XCircle,
  annule: XCircle,
} as const;

const STATUS_BAR_CLASS = {
  en_attente: "border-l-warning",
  envoye: "border-l-success",
  echec: "border-l-destructive",
  annule: "border-l-muted-foreground/40",
} as const;

export default async function AgentIaPage() {
  const { session, db } = await scopedDb("agent-ia:read");

  // Déclenchement paresseux : voir le commentaire de dispatchDueScheduledMessages.
  // Doit être awaité seul, avant la lecture de la liste programmée ci-dessous.
  await dispatchDueScheduledMessages(db);

  const [conversation, locataires, scheduledMessages, context] = await Promise.all([
    db.aiConversation.findFirst({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    }),
    db.locataire.findMany({ select: { id: true, name: true, phone: true }, orderBy: { name: "asc" } }),
    db.scheduledWhatsappMessage.findMany({ orderBy: { scheduledFor: "desc" }, include: { recipients: true } }),
    getAdviceContext(db),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
        <MeshGradient className="opacity-70" />
        <div className="relative flex items-center gap-4">
          <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
            <Bot className="h-7 w-7" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-card bg-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success-foreground" />
            </span>
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">Agent IA</h1>
              <Badge variant="secondary" className="gap-1 py-0.5">
                <Sparkles className="h-3 w-3" /> Actif
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Conseils de gestion locative et envois WhatsApp programmés.</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="conseils">
        <TabsList>
          <TabsTrigger value="conseils" className="gap-1.5">
            <MessageCircleMore className="h-3.5 w-3.5" /> Conseils IA
          </TabsTrigger>
          <TabsTrigger value="whatsapp" className="gap-1.5">
            <CalendarClock className="h-3.5 w-3.5" /> WhatsApp programmés
          </TabsTrigger>
        </TabsList>

        <TabsContent value="conseils">
          <AdviceChatPanel
            conversationId={conversation?.id ?? null}
            initialMessages={(conversation?.messages ?? []).map((m) => ({
              id: m.id,
              role: m.role,
              body: m.body,
              createdAt: m.createdAt.toISOString(),
            }))}
            context={context}
          />
        </TabsContent>

        <TabsContent value="whatsapp" className="flex flex-col gap-6">
          <ScheduleWhatsappForm locataires={locataires} />

          <div className="flex flex-col gap-3">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
              <CalendarClock className="h-4 w-4" /> Messages programmés
            </h2>
            {scheduledMessages.length === 0 ? (
              <Card className="flex flex-col items-center gap-2 rounded-2xl border-dashed p-8 text-center text-sm text-muted-foreground shadow-none">
                <CalendarClock className="h-8 w-8 text-muted-foreground/50" />
                Aucun message programmé pour le moment.
              </Card>
            ) : (
              <div className="flex flex-col gap-3">
                {scheduledMessages.map((m) => {
                  const StatusIcon = STATUS_ICON[m.status];
                  return (
                    <Card
                      key={m.id}
                      className={cn(
                        "flex flex-col gap-2.5 overflow-hidden rounded-2xl border-l-4 p-4 shadow-soft transition-transform hover:-translate-y-0.5",
                        STATUS_BAR_CLASS[m.status]
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {m.scheduledFor.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
                        </p>
                        <Badge variant={STATUS_BADGE_VARIANT[m.status]} className="gap-1">
                          <StatusIcon className="h-3 w-3" /> {LABELS.scheduledMessageStatus[m.status]}
                        </Badge>
                      </div>
                      <p className="whitespace-pre-wrap text-sm">{m.message}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {m.recipients.map((r) => (
                          <span
                            key={r.id}
                            className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            <Send className="h-3 w-3" />
                            {r.name} — {LABELS.scheduledMessageStatus[r.status]}
                          </span>
                        ))}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
