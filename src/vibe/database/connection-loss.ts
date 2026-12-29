import "server-only";

import type { EndpointLogger, LoggerMetadata } from "../logger/types";
import { databaseFailureDiagnostics } from "./error-diagnostics";
import { isConnectionLoss } from "./pool";
import { currentPgQueryContext } from "./query-context";

/**
 * Run a read, or a write that is idempotent, again when its connection broke
 * and nobody knows whether it ran. Once, or until it lands inside
 * `runThroughPgOutages`. Never for a charge or a counter: it could book twice.
 */
export async function repeatAfterConnectionLoss<T>(
  what: string,
  operation: () => PromiseLike<T>,
  logger: EndpointLogger,
  metadata?: Record<string, LoggerMetadata>,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      // oxlint-disable-next-line no-await-in-loop -- one attempt at a time
      return await operation();
    } catch (error) {
      const outlasting = currentPgQueryContext()?.outlast?.aborted === false;
      if (
        !(error instanceof Error) ||
        !isConnectionLoss(error) ||
        (attempt > 1 && !outlasting)
      ) {
        return Promise.reject(error);
      }
      logger.warn("[Database] Connection lost, repeating the statement", {
        what,
        attempt,
        ...metadata,
        ...databaseFailureDiagnostics(error),
      });
    }
  }
}
