import "server-only";

import type { EndpointLogger, LoggerMetadata } from "../logger/types";
import { databaseFailureDiagnostics } from "./error-diagnostics";
import {
  connectRetryDelay,
  isConnectionLoss,
  isPassingFailure,
  isStatementTimeout,
  resolveConnectRetryOptions,
} from "./pool";
import { currentPgQueryContext } from "./query-context";

/** The caller is a run that goes on while the database is away. */
function outlasting(): boolean {
  return currentPgQueryContext()?.outlast?.aborted === false;
}

/** Timeouts in a row after which a statement counts as one that never lands. */
const MAX_STATEMENT_TIMEOUTS = 3;

/**
 * Run a read, or a write that is idempotent, again when the database failed in
 * a way that passes. A lost connection gets one more try. Inside
 * `runThroughPgOutages` the call also outlasts locks and a busy pool, with
 * growing pauses, until it lands or the run ends. A statement that keeps timing
 * out is given up: repeating it only loads a slow database.
 * Never for a charge or a counter: it could book twice.
 */
export async function repeatDatabaseCall<T>(
  what: string,
  operation: () => PromiseLike<T>,
  logger: EndpointLogger,
  metadata?: Record<string, LoggerMetadata>,
): Promise<T> {
  const pause = resolveConnectRetryOptions(undefined);
  let timeouts = 0;
  for (let attempt = 1; ; attempt++) {
    try {
      // oxlint-disable-next-line no-await-in-loop -- one attempt at a time
      return await operation();
    } catch (error) {
      const lost = error instanceof Error && isConnectionLoss(error);
      const timedOut = error instanceof Error && isStatementTimeout(error);
      timeouts = timedOut ? timeouts + 1 : 0;
      const again =
        error instanceof Error &&
        (outlasting()
          ? lost ||
            isPassingFailure(error) ||
            (timedOut && timeouts < MAX_STATEMENT_TIMEOUTS)
          : lost && attempt === 1);
      if (!again) {
        return Promise.reject(error);
      }
      // A long failure reports attempts 1, 2, 4, 8, ... instead of every one.
      if (Number.isInteger(Math.log2(attempt))) {
        logger.warn("[Database] Call failed, repeating it", {
          what,
          attempt,
          ...metadata,
          ...databaseFailureDiagnostics(error),
        });
      }
      // Connecting has its own pauses, so the first repeat starts at once.
      if (!lost || attempt > 1) {
        // oxlint-disable-next-line no-await-in-loop -- pause between attempts
        await pause.sleep(connectRetryDelay(attempt - 1, pause));
        if (!outlasting()) {
          return Promise.reject(error);
        }
      }
    }
  }
}
