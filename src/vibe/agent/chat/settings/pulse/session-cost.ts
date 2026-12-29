import "server-only";

import { and, desc, eq, gt, isNotNull, max, sql, sum } from "drizzle-orm";
import { db } from "next-vibe/database";
import { cronTaskExecutions } from "next-vibe/tasks/cron/db";
import { taskSpendLedger } from "next-vibe/tasks/watchdog/db";

import { cortexDreamPieces } from "../../../cortex/dream/db";
import type { PulseSessionCost } from "../definition";

/** Sessions the average is taken over. */
const RECENT_SESSIONS = 10;

function mean(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

/** Newest first. */
function summary(costs: readonly number[]): PulseSessionCost | null {
  const [last] = costs;
  if (last === undefined) {
    return null;
  }
  const sorted = costs.toSorted((a, b) => a - b);
  const middle = sorted.slice(
    Math.floor((sorted.length - 1) / 2),
    Math.floor(sorted.length / 2) + 1,
  );
  return {
    last,
    average: mean(costs),
    usual: mean(middle),
    sessions: costs.length,
  };
}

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
  return summary(rows.map(({ credits }) => credits));
}

/**
 * What the last nights of the memory run took from this person, night by
 * night. Nights with nothing new are free and left out, and so are those from
 * before documents had requests of their own: they were priced differently.
 */
export async function dreamNightCost(
  taskId: string | null,
): Promise<PulseSessionCost | null> {
  if (!taskId) {
    return null;
  }
  const spent = sum(cortexDreamPieces.credits).mapWith(Number);
  const nights = await db
    .select({ credits: spent })
    .from(cortexDreamPieces)
    .where(
      and(
        eq(cortexDreamPieces.taskId, taskId),
        isNotNull(cortexDreamPieces.documents),
      ),
    )
    .groupBy(cortexDreamPieces.runId)
    .having(gt(spent, 0))
    .orderBy(desc(max(cortexDreamPieces.createdAt)))
    .limit(RECENT_SESSIONS);
  return summary(nights.map(({ credits }) => credits));
}
