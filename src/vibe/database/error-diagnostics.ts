import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";

import { checkoutTimeoutEvidence } from "./checkout-evidence";
import { pgliteQueryFailureContext } from "./pglite-pool-client";
import { isConnectionLoss, isTransientConnectError } from "./pool";

/** Internal evidence carried across log and response wrappers, never supplied by a client. */
export const DATABASE_UNAVAILABLE = Symbol("database-unavailable");

export function databaseUnavailableEvidence(error: Error): {
  [DATABASE_UNAVAILABLE]?: true;
} {
  for (
    let cause: Error | undefined = error, depth = 0;
    cause && depth < 8;
    depth++
  ) {
    if (
      (cause instanceof DrizzleQueryError ||
        cause instanceof DatabaseError ||
        // parseError preserves the Drizzle message and its native cause.
        cause.message.startsWith("Failed query: ")) &&
      isConnectionLoss(cause)
    ) {
      return { [DATABASE_UNAVAILABLE]: true };
    }
    cause = cause.cause instanceof Error ? cause.cause : undefined;
  }
  return {};
}

/** The refused write, when this unique index or constraint refused it. */
export function uniqueViolation<TConstraint extends string>(
  error: Error,
  constraint: TConstraint,
): { databaseCode: "23505"; constraint: TConstraint } | undefined {
  let cause: Error | undefined = error;
  for (let depth = 0; cause && depth < 8; depth++) {
    if (
      "code" in cause &&
      cause.code === "23505" &&
      "constraint" in cause &&
      cause.constraint === constraint
    ) {
      return { databaseCode: "23505", constraint };
    }
    cause = cause.cause instanceof Error ? cause.cause : undefined;
  }
  return undefined;
}

export function leadEmailUniqueViolation(
  error: Error,
): { databaseCode: "23505"; constraint: "leads_email_unique" } | undefined {
  return uniqueViolation(error, "leads_email_unique");
}

/** Drizzle errors include bound values in their messages. Report only the
 * operation and driver diagnostics on paths that handle identity data. */
export function databaseFailureDiagnostics(error: Error): {
  [DATABASE_UNAVAILABLE]?: true;
  errorType: string;
  databaseCode?: string;
  constraint?: string;
  missingColumn?: string;
  driverFailure?: string;
  waitingForAdvisoryLock?: boolean;
  pglite?: ReturnType<typeof pgliteQueryFailureContext>;
  checkoutFailure?: ReturnType<typeof checkoutTimeoutEvidence>;
} {
  const driver = error.cause instanceof Error ? error.cause : error;
  const databaseCode =
    "code" in driver &&
    typeof driver.code === "string" &&
    /^(?:[0-9A-Z]{5}|E[A-Z_]{4,18})$/.test(driver.code)
      ? driver.code
      : undefined;
  const driverFailure = [
    "Guest lead database deadline exceeded",
    "canceling statement due to statement timeout",
    "canceling statement due to lock timeout",
    "Query read timeout",
    "timeout exceeded when trying to connect",
    "Connection terminated",
    "Connection terminated unexpectedly",
    "Connection terminated due to connection timeout",
    "Client was closed and is not queryable",
    // pg's next query after the server ended the session. The guest lead
    // transaction sets idle_in_transaction_session_timeout to its remaining
    // budget, so a late INSERT lands here (prod 2026-12-07 13:01 UTC: six
    // 25P03 kills on one node, the page returned 500 instead of rendering).
    "Client has encountered a connection error and is not queryable",
  ].find((message) => message === driver.message);
  const transient = isTransientConnectError(driver);
  const pglite = transient ? pgliteQueryFailureContext(driver) : undefined;
  const checkoutFailure = checkoutTimeoutEvidence(error);
  const missingColumn =
    databaseCode === "42703"
      ? /^column "([a-z_][a-z_0-9]{0,62})"(?: of relation "[a-z_][a-z_0-9]{0,62}")? does not exist$/.exec(
          driver.message,
        )?.[1]
      : undefined;
  return {
    ...(isConnectionLoss(error) ? { [DATABASE_UNAVAILABLE]: true } : {}),
    errorType: driver.name,
    databaseCode,
    constraint: driver instanceof DatabaseError ? driver.constraint : undefined,
    missingColumn,
    driverFailure:
      driverFailure ??
      (databaseCode &&
      (transient || /^(?:08[A-Z0-9]{3}|53300|55P03)$/.test(databaseCode))
        ? databaseCode
        : undefined),
    waitingForAdvisoryLock:
      error instanceof DrizzleQueryError
        ? /^\s*select\s+pg_advisory_xact_lock\s*\(/i.test(error.query)
        : undefined,
    ...(pglite && { pglite }),
    ...(checkoutFailure && { checkoutFailure }),
  };
}

/** The shortest name of a database failure, for a person and for a log. */
export function databaseFailureName(error: Error): string {
  const { driverFailure, databaseCode, errorType } =
    databaseFailureDiagnostics(error);
  return driverFailure ?? databaseCode ?? errorType;
}
