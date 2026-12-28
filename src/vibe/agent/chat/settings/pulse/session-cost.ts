import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { cronTaskExecutions } from "next-vibe/tasks/cron/db";
import { taskSpendLedger } from "next-vibe/tasks/watchdog/db";

import type { PulseSessionCost } from "../definition";

/** Sessions the average is taken over. */
const RECENT_SESSIONS = 10;

/**
 * What the last sessions of a background task were charged, from the task's
 * ledger. Sessions that charged nothing are left out: they say nothing about
 * the price of one that works. null = none was charged yet.
 */
export async function pulseSessionCost(
  taskId: string | null,
): Promise<PulseSessionCost | null> {
  if (!taskId) {
    return null;
  }
  const { rows } = await db.execute<{ credits: number }>(sql`
    SELECT spent.credits
    FROM ${cronTaskExecutions} AS run
    CROSS JOIN LATERAL (
      SELECT coalesce(sum(spend.amount), 0)::float8 AS credits
      FROM ${taskSpendLedger} AS spend
      WHERE spend.task_id = run.task_id
        AND spend.created_at >= run.started_at
        AND spend.created_at <= run.completed_at + interval '1 minute'
    ) AS spent
    WHERE run.task_id = ${taskId}
      AND run.completed_at IS NOT NULL
      AND spent.credits > 0
    ORDER BY run.started_at DESC
    LIMIT ${RECENT_SESSIONS}
  `);
  const [last] = rows;
  if (!last) {
    return null;
  }
  return {
    last: last.credits,
    average: rows.reduce((sum, { credits }) => sum + credits, 0) / rows.length,
    sessions: rows.length,
  };
}
