import "server-only";

/**
 * Window helpers for lead analytics: data floor for all-time windows and the
 * "which leads can matter for this window" pre-filter on the `l` alias.
 */
import { type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { AnalyticsWindow } from "next-vibe/unified-ui/analytics/window";
import { utcSql } from "next-vibe/unified-ui/analytics/window-sql";
import type { QueryResultRow } from "pg";

/** Earliest lead creation (bounds all-time windows). */
export async function leadDataFloor(): Promise<Date | null> {
  const { rows } = await db.execute<QueryResultRow & { floor: string | null }>(
    sql`SELECT min(created_at)::text AS floor FROM leads`,
  );
  const floor = rows[0]?.floor;
  return floor ? new Date(`${floor.replace(" ", "T")}Z`) : null;
}

/**
 * Leads that can contribute to [previousFrom ?? from, to): created in it, or
 * old leads with a later visit, signup, chat or payment. Keeps the per-lead
 * classification off the long tail of idle historical leads.
 */
export function relevantLeadsCondition(win: AnalyticsWindow): SQL {
  const start = utcSql(win.previousFrom ?? win.from);
  const end = utcSql(win.to);
  // Deduplicate activity before joining so PostgreSQL can scan leads and match their ids in one pass.
  return sql`l.created_at < ${end} AND l.id IN (
    SELECT candidate.id FROM leads candidate
    WHERE candidate.created_at < ${end}
      AND (candidate.created_at >= ${start} OR candidate.converted_user_id IS NOT NULL)
    UNION
    SELECT j.lead_id FROM growth_journeys j
    WHERE j.user_id IS NOT NULL OR j.first_chat_at >= ${start} OR j.first_paid_at >= ${start}
    UNION
    SELECT DISTINCT v.lead_id FROM growth_visits v WHERE v.visited_at >= ${start}
    UNION
    SELECT t.lead_id FROM chat_threads t WHERE t.created_at >= ${start}
  )`;
}
