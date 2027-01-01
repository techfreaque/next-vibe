import "server-only";

import { and, eq, notLike, sql } from "drizzle-orm";

import { db } from "../../../database";
import { DAILY_TASK_MISSED } from "../../fingerprint-evidence";
import { errorLogs } from "../db";

/** Missed tasks have a case of their own. */
export const openErrorRows = and(
  eq(errorLogs.resolved, false),
  notLike(errorLogs.message, `${DAILY_TASK_MISSED} (%`),
);

/** Open errors as the list counts them: one per message. */
export async function countOpenErrors(): Promise<number> {
  const [row] = await db
    .select({
      open: sql<number>`count(DISTINCT ${errorLogs.message})`.mapWith(Number),
    })
    .from(errorLogs)
    .where(openErrorRows);
  return row?.open ?? 0;
}

/** When this process started, for the question whether a release did it. */
export function processStartedAt(now: Date): string {
  return new Date(now.getTime() - process.uptime() * 1000).toISOString();
}
