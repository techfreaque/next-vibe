import type { ChatMessage } from "../../../../db";
import type messagesDefinition from "../definition";
import { closeOpenReasoning } from "../reasoning-content";

type CachedMessage =
  (typeof messagesDefinition.GET)["types"]["ResponseOutput"]["messages"][number];

/**
 * Normalized message per cached message object. A streaming delta replaces
 * one message object in the messages cache; mapping the whole list to fresh
 * copies on every delta made every memoized message row re-render (on a long
 * thread hundreds of milliseconds per WS frame on a phone). Unchanged cached
 * messages now map to the same normalized object.
 */
const normalized = new WeakMap<CachedMessage, ChatMessage>();

/** Cached message with Date timestamps; same input object, same output object. */
export function normalizeMessage(message: CachedMessage): ChatMessage {
  const previous = normalized.get(message);
  if (previous) {
    return previous;
  }
  const next: ChatMessage = {
    ...message,
    // Answers stopped before 2026-12-31 were stored with their reasoning open.
    content:
      message.content && message.metadata?.finishReason
        ? closeOpenReasoning(message.content)
        : message.content,
    createdAt:
      message.createdAt instanceof Date
        ? message.createdAt
        : new Date(message.createdAt),
    updatedAt:
      message.updatedAt instanceof Date
        ? message.updatedAt
        : new Date(message.updatedAt),
  };
  normalized.set(message, next);
  return next;
}
