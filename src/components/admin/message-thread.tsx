"use client";

import * as React from "react";
import { Loader2, Send } from "lucide-react";
import { useFormStatus } from "react-dom";

import { cn } from "@/lib/utils";
import { sendMessageAction } from "@/app/admin/(app)/messagerie/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/ui/user-avatar";

export interface ThreadMessage {
  id: string;
  senderType: "agent" | "contact";
  body: string;
  createdAt: string;
}

interface StreamMessageEvent {
  type: "message";
  conversationId: string;
  message: ThreadMessage & { conversationId: string; senderUserId: string | null };
}

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending} className="shrink-0 shadow-glow" aria-label="Envoyer">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
    </Button>
  );
}

export function MessageThread({
  conversationId,
  participantName,
  initialMessages,
  readOnly = false,
}: {
  conversationId: string;
  participantName: string;
  initialMessages: ThreadMessage[];
  readOnly?: boolean;
}) {
  const [messages, setMessages] = React.useState(initialMessages);
  const formRef = React.useRef<HTMLFormElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const source = new EventSource("/api/admin/messagerie/stream");
    source.onmessage = (event) => {
      try {
        const parsed: StreamMessageEvent = JSON.parse(event.data);
        if (parsed.conversationId !== conversationId) return;
        setMessages((prev) => (prev.some((m) => m.id === parsed.message.id) ? prev : [...prev, parsed.message]));
      } catch {
        // ignore malformed events
      }
    };
    return () => source.close();
  }, [conversationId]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <div key={m.id} className={cn("flex items-end gap-2", m.senderType === "agent" ? "justify-end" : "justify-start")}>
            {m.senderType === "contact" ? <UserAvatar userId={conversationId} name={participantName} size="sm" className="h-6 w-6 text-[10px]" /> : null}
            <div
              className={cn(
                "max-w-[75%] rounded-2xl px-3.5 py-2 text-sm",
                m.senderType === "agent" ? "bg-primary text-primary-foreground shadow-glow" : "bg-muted text-foreground"
              )}
            >
              <p className="whitespace-pre-wrap">{m.body}</p>
              <p className={cn("mt-1 text-[10px] opacity-70", m.senderType === "agent" ? "text-right" : "text-left")}>
                {new Date(m.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {readOnly ? null : (
        <form
          ref={formRef}
          action={sendMessageAction}
          onSubmit={() => {
            setTimeout(() => formRef.current?.reset(), 0);
          }}
          className="flex items-end gap-2 border-t border-border p-3"
        >
          <input type="hidden" name="conversationId" value={conversationId} />
          <Textarea name="body" required rows={1} placeholder="Écrire un message..." className="min-h-9 flex-1 resize-none rounded-2xl" />
          <SendButton />
        </form>
      )}
    </div>
  );
}
