import type { ChatMessage } from "../../../db";

export const MESSAGE_PAGE_SIZE = 50;
export const MAX_MESSAGE_PAGE_SIZE = 100;

export interface MessagePageRequest {
  before?: string;
  after?: string;
  limit?: number;
}

export function messagePageSize(limit: number | undefined): number {
  return Math.max(
    1,
    Math.min(MAX_MESSAGE_PAGE_SIZE, limit ?? MESSAGE_PAGE_SIZE),
  );
}

/** The latest page can start part-way through a branch. Keep history reachable in chat. */
export function markOlderHistory(
  messages: ChatMessage[],
  hasOlder: boolean,
): ChatMessage[] {
  if (!hasOlder) {
    return messages;
  }
  const ids = new Set(messages.map(({ id }) => id));
  return messages.map((message) =>
    message.parentId && !ids.has(message.parentId)
      ? {
          ...message,
          metadata: { ...message.metadata, hasOlderHistory: true },
        }
      : message,
  );
}

export function pageLocalMessages<
  T extends Pick<ChatMessage, "createdAt" | "id">,
>(messages: T[], { before, after }: MessagePageRequest): T[] {
  const ordered = messages.toSorted((a, b) => {
    const time = a.createdAt.getTime() - b.createdAt.getTime();
    return time || (a.id < b.id ? -1 : Number(a.id > b.id));
  });
  const first = after ? ordered.findIndex(({ id }) => id === after) : -1;
  const last = before
    ? ordered.findIndex(({ id }) => id === before)
    : ordered.length;
  return (after && first < 0) || last < 0 ? [] : ordered.slice(first + 1, last);
}
