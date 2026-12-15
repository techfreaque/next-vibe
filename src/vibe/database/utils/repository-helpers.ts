import "server-only";

import { TransactionRollbackError } from "drizzle-orm";
import { DatabaseError } from "pg";

import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";
import { db } from "..";
import { leadEmailUniqueViolation } from "../error-diagnostics";

export type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Execute a function within a transaction
 *
 * @param fn - The function to execute within the transaction
 * @param onRollback - Return a result for a deliberate rollback
 * @param parent - Use a savepoint in an existing transaction
 * @returns The result of the function
 */
export async function withTransaction<T>(
  logger: EndpointLogger,
  fn: (tx: DbTransaction) => Promise<T>,
  onRollback?: () => T,
  parent?: DbTransaction,
): Promise<T> {
  try {
    return await (parent ?? db).transaction(fn);
  } catch (error) {
    if (error instanceof TransactionRollbackError && onRollback) {
      return onRollback();
    }
    const leadEmailConflict =
      error instanceof Error ? leadEmailUniqueViolation(error) : undefined;
    logger.error(
      "Transaction error",
      leadEmailConflict
        ? { ...leadEmailConflict, transactionCommitted: false }
        : parseError(error),
    );
    // Re-throw the error to maintain compatibility with Drizzle's transaction API
    // This is a low-level utility that must preserve the original error handling behavior
    // eslint-disable-next-line restricted/restricted-syntax -- Database transaction wrapper needs to propagate errors
    throw error;
  }
}

/** Postgres SQLSTATE for foreign_key_violation. */
const PG_FOREIGN_KEY_VIOLATION = "23503";

/**
 * The violated constraint when `error` (or the pg error drizzle wraps in
 * `cause`) is a foreign-key violation, else null. Pass `parseError(caught)`.
 */
export function getForeignKeyViolation(
  error: Error,
): { constraint: string; detail: string | null } | null {
  for (let current: Error | undefined = error; current;) {
    if (
      current instanceof DatabaseError &&
      current.code === PG_FOREIGN_KEY_VIOLATION
    ) {
      return {
        constraint: current.constraint ?? "unknown",
        detail: current.detail ?? null,
      };
    }
    current = current.cause instanceof Error ? current.cause : undefined;
  }
  return null;
}
