import "server-only";

import type { SQL } from "drizzle-orm";
import { sql } from "drizzle-orm";

import { chatMessages } from "../../chat/db";

/**
 * Newest messages first, for a listing that joins a user's chats and keeps only
 * few of their messages.
 *
 * With the bare column and a limit, the planner may walk the date index over
 * the messages of all users and test each one. That is fast when hits are
 * common and takes seconds when there are none. An expression has no index, so
 * the user's own chats are read first and only the hits are sorted.
 */
export function newestMessagesFirst(): SQL {
  return sql`${chatMessages.createdAt} + interval '0' DESC`;
}
