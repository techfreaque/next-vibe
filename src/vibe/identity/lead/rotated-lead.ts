import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { leads, userLeadLinks } from "./db";

/** `leads.metadata`: the id this lead had before it was given a new one. */
export const ROTATED_FROM_METADATA_KEY = "rotatedFromLeadId";

/**
 * The account's lead that took the place of `oldLeadId`, or null when nothing
 * says it was replaced. A session signed before the change names the old id
 * for as long as it lives.
 */
export async function findRotatedLead(
  userId: string,
  oldLeadId: string,
): Promise<string | null> {
  const [lead] = await db
    .select({ leadId: leads.id })
    .from(userLeadLinks)
    .innerJoin(leads, eq(leads.id, userLeadLinks.leadId))
    .where(
      and(
        eq(userLeadLinks.userId, userId),
        sql`${leads.metadata}->>${ROTATED_FROM_METADATA_KEY} = ${oldLeadId}`,
      ),
    )
    .limit(1);
  return lead?.leadId ?? null;
}
