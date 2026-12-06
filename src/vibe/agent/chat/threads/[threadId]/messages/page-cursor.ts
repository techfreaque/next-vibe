import { and, eq, type SQL, sql } from "drizzle-orm";

import { chatMessages } from "../../../db";

/** Compare the stored timestamps at database precision, with a stable tie breaker. */
export function messagePageBoundary(
  threadId: string,
  cursor: string | undefined,
  direction: "before" | "after",
): SQL | undefined {
  if (!cursor) {
    return undefined;
  }
  const boundary = sql`(
    SELECT created_at, id FROM chat_messages
    WHERE ${and(eq(chatMessages.threadId, threadId), eq(chatMessages.id, cursor))}
  )`;
  const position = sql`(${chatMessages.createdAt}, ${chatMessages.id})`;
  return direction === "before"
    ? sql`${position} < ${boundary}`
    : sql`${position} > ${boundary}`;
}
