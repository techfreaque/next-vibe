import "server-only";

import { type SQL, sql } from "drizzle-orm";

import { db } from "../../database";
import { leadLeadLinks, userLeadLinks } from "./db";

/** Steps from visitor to visitor: one browser can pass through several accounts. */
const MAX_VISITOR_STEPS = 6;

/**
 * Other accounts that signed up or in with the same browser, also after
 * signing out of the first one (sign-out.ts). A shared address is no proof and
 * never counts, and neither is a visitor matched by its email ("manual").
 * People who share a computer are one visitor here: a caller may share or
 * refuse something, but never take it for proof of who somebody is.
 * `observedAt` leaves out links made later. Without it every link counts.
 */
export async function sameVisitorAccountIds(
  userId: string,
  {
    observedAt,
    reader = db,
  }: { observedAt?: Date; reader?: Pick<typeof db, "execute"> } = {},
): Promise<string[]> {
  const known = (link: SQL): SQL =>
    observedAt
      ? sql`${link}.linked_at <= ${sql.param(observedAt, userLeadLinks.linkedAt)}`
      : sql`true`;
  const byBrowser = (link: SQL): SQL =>
    sql`${link}.link_reason IN ('signup', 'login') AND ${known(link)}`;
  const result = await reader.execute<{ user_id: string }>(sql`
    WITH RECURSIVE visitor(lead_id, step) AS (
      SELECT own.lead_id, 0 FROM ${userLeadLinks} own
      WHERE own.user_id = ${userId}::uuid AND ${byBrowser(sql`own`)}
      UNION
      SELECT near.lead_id, visitor.step + 1
      FROM visitor
      CROSS JOIN LATERAL (
        SELECT ll.lead_id_2 AS lead_id FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_1 = visitor.lead_id AND ll.link_reason = 'track_page'
          AND ${known(sql`ll`)}
        UNION ALL
        SELECT ll.lead_id_1 FROM ${leadLeadLinks} ll
        WHERE ll.lead_id_2 = visitor.lead_id AND ll.link_reason = 'track_page'
          AND ${known(sql`ll`)}
        UNION ALL
        SELECT other.lead_id FROM ${userLeadLinks} holder
        JOIN ${userLeadLinks} other ON other.user_id = holder.user_id
          AND other.lead_id <> holder.lead_id AND ${byBrowser(sql`other`)}
        WHERE holder.lead_id = visitor.lead_id AND ${byBrowser(sql`holder`)}
      ) near
      WHERE visitor.step < ${MAX_VISITOR_STEPS}
    )
    SELECT DISTINCT peer.user_id
    FROM visitor
    JOIN ${userLeadLinks} peer ON peer.lead_id = visitor.lead_id
    WHERE peer.user_id <> ${userId}::uuid AND ${byBrowser(sql`peer`)}
  `);
  return result.rows.map((row) => row.user_id);
}
