import "server-only";

import {
  describePgStatement,
  pgDiagnosticQueryLogger,
} from "./pg-result-diagnostics";

/**
 * Recent statements handed to the driver, kept so an event-loop stall row can
 * name the query whose SQL the loop was compiling.
 *
 * Why: Drizzle's builders are thenables, so `await query` runs the SQL
 * compilation from a microtask and the app function that built the query is
 * not on the sampled stack (prod 2026-12-15 10:01, 147 ms stall, every sampled
 * frame inside drizzle-orm `escapeParam` / `buildQueryFromSourceParams`, no
 * app frame). The dispatch hook runs right after compilation, so a dispatch
 * stamped just after a stall's end is the statement that stall compiled.
 *
 * Only sizes and the statement label (operation and known relations) are
 * stored: never SQL text, bind values or identifiers outside the allow list.
 */

const RING_SIZE = 32;
/** A dispatch follows its compilation: look this long past the stall end. */
const AFTER_STALL_MS = 300;
/** Statement labels are computed only for statements big enough to matter. */
const LABEL_MIN_PARAMS = 16;
const LABEL_MIN_SQL_CHARS = 2048;

interface Dispatch {
  at: number;
  sqlChars: number;
  parameterCount: number;
  queryName: string | null;
}

declare global {
  var __vibeRecentPgDispatches: Dispatch[] | undefined;
}

function ring(): Dispatch[] {
  globalThis.__vibeRecentPgDispatches ??= [];
  return globalThis.__vibeRecentPgDispatches;
}

export function recordPgDispatch(
  sql: string,
  parameters?: { readonly length: number },
  now: number = Date.now(),
): void {
  const parameterCount = parameters?.length ?? 0;
  const entries = ring();
  entries.push({
    at: now,
    sqlChars: sql.length,
    parameterCount,
    queryName:
      parameterCount >= LABEL_MIN_PARAMS || sql.length >= LABEL_MIN_SQL_CHARS
        ? describePgStatement(sql)
        : null,
  });
  if (entries.length > RING_SIZE) {
    entries.shift();
  }
}

/** Drizzle query logger: the diagnostic logger plus the dispatch ring. */
export const pgDispatchLogger = {
  logQuery(sql: string, parameters?: { readonly length: number }): void {
    pgDiagnosticQueryLogger.logQuery(sql, parameters);
    recordPgDispatch(sql, parameters);
  },
};

/**
 * The statements dispatched from the stall's start to shortly after its end,
 * largest first (most parameters, then most SQL characters), at most four.
 */
export function pgDispatchesAroundStall(
  startedAt: number,
  endedAt: number,
): {
  atMsAfterStall: number;
  sqlChars: number;
  parameterCount: number;
  queryName: string | null;
}[] {
  return ring()
    .filter(({ at }) => at >= startedAt && at <= endedAt + AFTER_STALL_MS)
    .toSorted(
      (a, b) => b.parameterCount - a.parameterCount || b.sqlChars - a.sqlChars,
    )
    .slice(0, 4)
    .map(({ at, sqlChars, parameterCount, queryName }) => ({
      atMsAfterStall: at - endedAt,
      sqlChars,
      parameterCount,
      queryName,
    }));
}

/** Test hook. */
export function resetPgDispatchesForTests(): void {
  ring().length = 0;
}
