import "server-only";

import { count, eq, type SQL, sql } from "drizzle-orm";

import { db } from "../../database";
import type { AnalyticsWindow } from "../../unified-ui/analytics/window";
import {
  inPreviousWindowSql,
  inWindowSql,
} from "../../unified-ui/analytics/window-sql";
import { errorLogDaily, errorLogs } from "./db";

interface ErrorOccurrenceTotals {
  current: number;
  previous: number;
  activeCurrent: number;
  activePrevious: number;
}

export async function readErrorOccurrenceTotals(
  recordedRange: Pick<
    AnalyticsWindow,
    "from" | "to" | "previousFrom" | "previousTo"
  >,
  where: SQL | undefined,
): Promise<ErrorOccurrenceTotals> {
  const current = inWindowSql(errorLogDaily.day, recordedRange);
  const previous = inPreviousWindowSql(errorLogDaily.day, recordedRange);
  const [row] = await db
    .select({
      current: sql<string>`COALESCE(SUM(${errorLogDaily.occurrences}) FILTER (WHERE ${current}), 0)`,
      previous: sql<string>`COALESCE(SUM(${errorLogDaily.occurrences}) FILTER (WHERE ${previous}), 0)`,
      activeCurrent: sql<string>`COUNT(DISTINCT ${errorLogDaily.fingerprint}) FILTER (WHERE ${current})`,
      activePrevious: sql<string>`COUNT(DISTINCT ${errorLogDaily.fingerprint}) FILTER (WHERE ${previous})`,
    })
    .from(errorLogDaily)
    .innerJoin(errorLogs, eq(errorLogs.fingerprint, errorLogDaily.fingerprint))
    .where(where);
  return {
    current: Number(row?.current ?? 0),
    previous: Number(row?.previous ?? 0),
    activeCurrent: Number(row?.activeCurrent ?? 0),
    activePrevious: Number(row?.activePrevious ?? 0),
  };
}

/** The unresolved queue as it is now, including groups seen in the last hour. */
export async function readErrorActivityCounts(): Promise<{
  open: number;
  recent: number;
}> {
  const [row] = await db
    .select({
      open: count(),
      recent:
        sql<number>`count(*) filter (where ${errorLogs.lastSeen} > (now() at time zone 'UTC') - interval '1 hour')`.mapWith(
          Number,
        ),
    })
    .from(errorLogs)
    .where(eq(errorLogs.resolved, false));
  return row ?? { open: 0, recent: 0 };
}
