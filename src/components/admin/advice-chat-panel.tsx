"use client";

import * as React from "react";
import { Bot, FileText, Loader2, Send, Sparkles, Wallet, Wrench } from "lucide-react";

import { cn } from "@/lib/utils";
import { sendAdviceMessageAction } from "@/app/admin/(app)/agent-ia/actions";
import type { AdviceContext } from "@/lib/ai";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { FadeIn, StaggerGroup } from "@/components/motion/fade-in";

interface AdviceMessage {
  id: string;
  role: "user" | "assistant";
  body: string;
  createdAt: string;
}

const PROMPT_PRESETS = [
  "Comment relancer les loyers en retard ?",
  "Comment prioriser mes tickets en cours ?",
  "Des conseils pour mes baux qui arrivent à échéance ?",
];

export function AdviceChatPanel({
  conversationId,
  initialMessages,
  context,
}: {
  conversationId: string | null;
  initialMessages: AdviceMessage[];
  context: AdviceContext;
}) {
  const [convoId, setConvoId] = React.useState(conversationId);
  const [messages, setMessages] = React.useState(initialMessages);
  const [input, setInput] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [pending, startTransition] = React.useTransition();
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || pending) return;

    const optimistic: AdviceMessage = {
      id: `optimistic-${Date.now()}`,
      role: "user",
      body: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput("");
    setError(undefined);

    startTransition(async () => {
      try {
        const result = await sendAdviceMessageAction(convoId, trimmed);
        setConvoId(result.conversationId);
        setMessages((prev) => [
          ...prev,
          { id: `${result.conversationId}-${Date.now()}`, role: "assistant", body: result.reply, createdAt: new Date().toISOString() },
        ]);
      } catch {
        setError("Échec de l'envoi. Réessayez.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <StaggerGroup className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FadeIn>
          <Card className="flex items-center gap-3 rounded-2xl border-border/70 p-4 shadow-soft transition-transform hover:-translate-y-0.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-warning to-warning/70 text-warning-foreground shadow-[0_0_0_1px_hsl(var(--warning)/0.15),0_8px_24px_-4px_hsl(var(--warning)/0.45)]">
              <Wallet className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-lg font-bold leading-none">{context.latePaymentsCount}</p>
              <p className="truncate text-xs text-muted-foreground">paiement(s) en retard</p>
            </div>
          </Card>
        </FadeIn>
        <FadeIn delay={0.05}>
          <Card className="flex items-center gap-3 rounded-2xl border-border/70 p-4 shadow-soft transition-transform hover:-translate-y-0.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 text-secondary-foreground shadow-[0_0_0_1px_hsl(var(--secondary)/0.15),0_8px_24px_-4px_hsl(var(--secondary)/0.45)]">
              <Wrench className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-lg font-bold leading-none">{context.openTicketsCount}</p>
              <p className="truncate text-xs text-muted-foreground">ticket(s) ouvert(s)</p>
            </div>
          </Card>
        </FadeIn>
        <FadeIn delay={0.1}>
          <Card className="flex items-center gap-3 rounded-2xl border-border/70 p-4 shadow-soft transition-transform hover:-translate-y-0.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-info to-info/70 text-info-foreground shadow-[0_0_0_1px_hsl(var(--info)/0.15),0_8px_24px_-4px_hsl(var(--info)/0.45)]">
              <FileText className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-lg font-bold leading-none">{context.activeLeasesCount}</p>
              <p className="truncate text-xs text-muted-foreground">bail(aux) actif(s)</p>
            </div>
          </Card>
        </FadeIn>
      </StaggerGroup>

      <div className="flex flex-wrap gap-1.5">
        {PROMPT_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setInput(preset)}
            className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-2.5 py-1 text-xs text-primary transition-colors hover:bg-primary/10"
          >
            <Sparkles className="h-3 w-3" /> {preset}
          </button>
        ))}
      </div>

      <Card className="flex h-[30rem] flex-col overflow-hidden rounded-2xl border-border/70 shadow-soft">
        <div className="flex items-center gap-2.5 border-b border-border bg-gradient-to-r from-primary/5 to-secondary/5 px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-primary-foreground">
            <Bot className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-none">Assistant Nestoria</p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> En ligne
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
                <Bot className="h-6 w-6" />
              </span>
              <p className="max-w-xs text-sm">
                Posez une question sur vos loyers en retard, vos tickets ou vos baux pour obtenir un conseil.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={cn("flex items-end gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
                {m.role === "assistant" ? (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                ) : null}
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm",
                    m.role === "user" ? "bg-primary text-primary-foreground shadow-glow" : "bg-muted text-foreground"
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                </div>
              </div>
            ))
          )}
          {pending ? (
            <div className="flex items-end justify-start gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                <Bot className="h-3.5 w-3.5" />
              </span>
              <div className="flex items-center gap-1 rounded-2xl bg-muted px-3.5 py-2.5">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" />
              </div>
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        {error ? <p className="px-4 pb-1 text-xs text-destructive">{error}</p> : null}

        <div className="flex items-end gap-2 border-t border-border p-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder="Posez votre question…"
            className="min-h-9 flex-1 resize-none rounded-2xl"
          />
          <Button type="button" size="icon" disabled={pending || !input.trim()} onClick={() => send(input)} className="shrink-0 rounded-full shadow-glow" aria-label="Envoyer">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </Card>
    </div>
  );
}
