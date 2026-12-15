import "server-only";

import {
  describePgStatement,
  pgDiagnosticQueryLogger,
} from "./pg-result-diagnostics";

/**
 * Drizzle query logger: the diagnostic logger plus mid-size dispatches.
 *
 * The event-loop lag row reports `largePgDispatches` from the diagnostics
 * state, but only for 128+ parameters or 16 KB of SQL. A 150 ms stall
 * compiling a 16-127 parameter statement never reached it (prod 2026-12-15
 * 10:01, every sampled frame inside drizzle-orm `escapeParam`, no app frame,
 * because Drizzle builders are thenables and `await query` compiles the SQL
 * from a microtask). The dispatch hook runs right after compilation, so a
 * mid-size dispatch stamped inside the stall names the statement it compiled.
 * Mirror those into the same array so the existing row carries them.
 *
 * Only sizes and the statement label (operation and known relations) are
 * stored: never SQL text, bind values or identifiers outside the allow list.
 */

const MIN_PARAMS = 16;
const MIN_SQL_CHARS = 2048;
const DIAGNOSTIC_LARGE_PARAMS = 128;
const DIAGNOSTIC_LARGE_SQL_CHARS = 16_384;
const DIAGNOSTIC_LIMIT = 48;

function mirrorMidSizeDispatch(
  sql: string,
  parameters?: { readonly length: number },
): void {
  const state = globalThis.__vibePgDecodeDiagnostics;
  const parameterCount = parameters?.length ?? 0;
  if (
    !state ||
    (parameterCount < MIN_PARAMS && sql.length < MIN_SQL_CHARS) ||
    parameterCount >= DIAGNOSTIC_LARGE_PARAMS ||
    sql.length >= DIAGNOSTIC_LARGE_SQL_CHARS
  ) {
    return;
  }
  const dispatches = (state.largeDispatches ??= []);
  dispatches.push({
    at: Date.now(),
    queryName: describePgStatement(sql),
    caller: null,
    sqlChars: sql.length,
    parameterCount,
  });
  if (dispatches.length > DIAGNOSTIC_LIMIT) {
    dispatches.shift();
  }
}

export const pgDispatchLogger = {
  logQuery(sql: string, parameters?: { readonly length: number }): void {
    pgDiagnosticQueryLogger.logQuery(sql, parameters);
    mirrorMidSizeDispatch(sql, parameters);
  },
};
