import "server-only";

import { pgDiagnosticQueryLogger } from "./pg-result-diagnostics";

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
 * The receipt uses the same statement ID and source location as pool and
 * result diagnostics. SQL text and bind values stay out of the receipt.
 */
export const pgDispatchLogger = {
  logQuery(sql: string, parameters?: { readonly length: number }): void {
    pgDiagnosticQueryLogger.logQuery(sql, parameters, true);
  },
};
