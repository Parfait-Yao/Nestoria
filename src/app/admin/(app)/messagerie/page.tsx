import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, MessageSquare, MessagesSquare, Phone } from "lucide-react";

import { scopedDb } from "@/lib/session";
import { can } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import { MessageThread } from "@/components/admin/message-thread";
import { ConversationCreateDialog } from "@/components/admin/conversation-create-dialog";
import { AiOutreachDialog } from "@/components/admin/ai-outreach-dialog";

export const metadata: Metadata = { title: "Messagerie — Admin Nestoria" };

export default async function MessageriePage(props: { searchParams: Promise<{ c?: string }> }) {
  const searchParams = await props.searchParams;
  const { session, db } = await scopedDb("messagerie:read");
  const canWrite = can(session.user.role, "messagerie:write");

  const [conversations, locataires] = await Promise.all([
    db.conversation.findMany({ orderBy: { lastMessageAt: "desc" } }),
    canWrite ? db.locataire.findMany({ select: { id: true, name: true, phone: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
  ]);
  const hasSelection = Boolean(searchParams.c);
  const activeId = searchParams.c ?? conversations[0]?.id;
  const active = activeId ? await db.conversation.findUnique({ where: { id: activeId }, include: { messages: { orderBy: { createdAt: "asc" } } } }) : null;

  return (
    <div className="flex h-[calc(100vh-8.5rem)] gap-4">
      <div className={cn("flex w-full shrink-0 flex-col gap-3 md:w-72", hasSelection && "hidden md:flex")}>
        <div className="flex items-center gap-2 px-1">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
            <MessagesSquare className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h1 className="text-sm font-bold leading-none">Messagerie</h1>
            <p className="text-xs text-muted-foreground">{conversations.length} conversation(s)</p>
          </div>
        </div>

        {canWrite ? <ConversationCreateDialog /> : null}
        {canWrite ? <AiOutreachDialog locataires={locataires} /> : null}
        <div className="flex-1 overflow-y-auto rounded-2xl border border-border/70 shadow-soft">
          {conversations.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
              <MessageSquare className="h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm">Aucune conversation.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {conversations.map((c) => {
                const isActive = c.id === activeId;
                return (
                  <li key={c.id} className="relative">
                    {isActive ? <span className="absolute inset-y-0 left-0 w-0.5 bg-primary" /> : null}
                    <Link
                      href={`/admin/messagerie?c=${c.id}`}
                      className={cn(
                        "flex items-center gap-2.5 px-3.5 py-3 text-sm transition-colors hover:bg-accent",
                        isActive && "bg-accent"
                      )}
                    >
                      <UserAvatar
                        userId={c.id}
                        name={c.participantName}
                        size="sm"
                        className={cn(isActive && "ring-2 ring-primary ring-offset-2 ring-offset-card")}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{c.participantName}</p>
                        <p className="text-xs text-muted-foreground">{c.lastMessageAt.toLocaleDateString("fr-FR")}</p>
                      </div>
                      <Badge variant={c.kind === "locataire" ? "info" : "secondary"} className="text-[10px]">
                        {c.kind === "locataire" ? "Locataire" : "Visiteur"}
                      </Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className={cn("flex-1 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft", !hasSelection && "hidden md:flex")}>
        {active ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 border-b border-border bg-gradient-to-r from-primary/5 to-secondary/5 px-4 py-3">
              <Link
                href="/admin/messagerie"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent md:hidden"
                aria-label="Retour aux conversations"
              >
                <ChevronLeft className="h-5 w-5" />
              </Link>
              <UserAvatar userId={active.id} name={active.participantName} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{active.participantName}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" /> {active.participantContact ?? "Aucun contact renseigné"}
                </p>
              </div>
              <Badge variant={active.kind === "locataire" ? "info" : "secondary"} className="text-[10px]">
                {active.kind === "locataire" ? "Locataire" : "Visiteur"}
              </Badge>
            </div>
            <div className="flex-1 overflow-hidden">
              <MessageThread
                conversationId={active.id}
                participantName={active.participantName}
                readOnly={!canWrite}
                initialMessages={active.messages.map((m) => ({
                  id: m.id,
                  senderType: m.senderType,
                  body: m.body,
                  createdAt: m.createdAt.toISOString(),
                }))}
              />
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-muted">
              <MessageSquare className="h-8 w-8" />
            </span>
            <p>Sélectionnez une conversation.</p>
          </div>
        )}
      </div>
    </div>
  );
}
