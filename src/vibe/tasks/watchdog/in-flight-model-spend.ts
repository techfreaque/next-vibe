/**
 * In-flight model spend of background-task turns in THIS process.
 *
 * A turn bills its model usage once, at the end, so the spend ledger only
 * sees a turn's requests after it settles. Each turn's dispatch check added
 * its own accrued credits to the ledger, but never the other turns of the
 * same task still running: prod 2026-12-18 09:32 task "forum-host" ran turns
 * on three threads at once, the ledger read 9.3 of a 15-credit cap and two
 * turns settled 8 + 3.2 credits a few ms apart (20.5 spent, -GBeo7qCDmltrree,
 * 8O6Al6IuM1Suh3bF). Every dispatch check now records its turn's accrual
 * here and counts the other unsettled turns of the task, its goal and the
 * day. A turn's entry goes once its model charge reaches the ledger or the
 * turn ends.
 *
 * Stored on globalThis: dev HMR re-evaluates modules and a module-level Map
 * would forget running turns.
 */

interface InFlightModelSpend {
  taskId: string;
  goal: string | null;
  threadId: string;
  credits: number;
}

declare global {
  var __vibeTaskInFlightModelSpend: Map<string, InFlightModelSpend> | undefined;
}

function entries(): Map<string, InFlightModelSpend> {
  globalThis.__vibeTaskInFlightModelSpend ??= new Map();
  return globalThis.__vibeTaskInFlightModelSpend;
}

function entryKey(taskId: string, threadId: string): string {
  return `${taskId}\u0000${threadId}`;
}

/** Record the unsettled model credits of one task turn. */
export function noteInFlightModelSpend(entry: InFlightModelSpend): void {
  entries().set(entryKey(entry.taskId, entry.threadId), entry);
}

/** The turn's credits reached the ledger, or the turn ended. */
export function clearInFlightModelSpend(
  taskId: string,
  threadId: string,
): void {
  entries().delete(entryKey(taskId, threadId));
}

/** Unsettled model credits of every OTHER running turn, per cap scope. */
export function otherInFlightModelSpend(params: {
  taskId: string;
  goal: string | null;
  threadId: string | null;
}): { task: number; goal: number; day: number; turns: number } {
  const own =
    params.threadId === null ? null : entryKey(params.taskId, params.threadId);
  const totals = { task: 0, goal: 0, day: 0, turns: 0 };
  for (const [key, entry] of entries()) {
    if (key === own) {
      continue;
    }
    totals.day += entry.credits;
    if (entry.taskId === params.taskId) {
      totals.task += entry.credits;
      totals.turns += 1;
    }
    if (params.goal !== null && entry.goal === params.goal) {
      totals.goal += entry.credits;
    }
  }
  return totals;
}
