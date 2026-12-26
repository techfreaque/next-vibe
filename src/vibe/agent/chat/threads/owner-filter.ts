import "server-only";

import { eq, type SQL, sql } from "drizzle-orm";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { chatThreads } from "../db";

/**
 * Threads the caller owns. A thread of an account belongs to that account
 * only: its lead id names the browser it was started in and is no proof of
 * ownership, so a guest matches guest threads alone.
 */
export function ownedThreads(user: JwtPayloadType): SQL {
  return user.isPublic
    ? sql`(${chatThreads.userId} is null and ${chatThreads.leadId} = ${user.leadId})`
    : eq(chatThreads.userId, user.id);
}
