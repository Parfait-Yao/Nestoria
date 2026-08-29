import { EventEmitter } from "events";

/**
 * In-process pub/sub for the messagerie SSE stream — fine for a single Next
 * server (local dev / one-instance deploy). Scaling to multiple instances
 * would need a shared bus (Redis pub/sub) instead; noted as a non-goal here
 * since nothing in this environment provides that infra.
 *
 * Always stash the instance on globalThis, in dev *and* production: the SSE
 * route handler and the server actions that publish to it are compiled into
 * separate module bundles, each with its own require() cache — without a
 * shared global, each gets its own EventEmitter and publish/subscribe never
 * meet. (This differs from the usual Next.js singleton convention — e.g.
 * src/lib/db.ts — which only needs the dev-mode guard because Prisma has a
 * single shared bundle in production.)
 */
const globalBus = globalThis as unknown as { __messageBus?: EventEmitter };
export const messageBus = globalBus.__messageBus ?? new EventEmitter();
messageBus.setMaxListeners(0);
globalBus.__messageBus = messageBus;

export interface MessageEvent {
  type: "message";
  conversationId: string;
  message: {
    id: string;
    conversationId: string;
    senderType: "agent" | "contact";
    senderUserId: string | null;
    body: string;
    createdAt: string;
  };
}

function eventName(tenantId: string) {
  return `tenant:${tenantId}`;
}

export function publishMessage(tenantId: string, event: MessageEvent) {
  messageBus.emit(eventName(tenantId), event);
}

export function subscribeMessages(tenantId: string, listener: (event: MessageEvent) => void) {
  const name = eventName(tenantId);
  messageBus.on(name, listener);
  return () => messageBus.off(name, listener);
}
