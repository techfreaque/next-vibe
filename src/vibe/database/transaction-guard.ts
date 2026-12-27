/**
 * Work that must not run while a database transaction is open: stored-file
 * writes and deletes. They cannot be rolled back, and they update their owner
 * index on a second connection; PGlite has only one, so they wait for
 * themselves until the query times out.
 *
 * Only tests track transactions (the Bun preload installs it). Everywhere else
 * the assertion does nothing.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import {
  PgDatabase,
  type PgQueryResultHKT,
  type PgTransaction,
  type PgTransactionConfig,
} from "drizzle-orm/pg-core";

interface TransactionState {
  /** False once the transaction ended; work started in it may still run. */
  open: boolean;
}

declare global {
  // Shared by every bundled copy of this module in the process.
  var __vibeOpenTransaction: AsyncLocalStorage<TransactionState> | undefined;
}

/** Track every Drizzle transaction of this process, fixture databases too. */
export function installTransactionGuard(): void {
  if (globalThis.__vibeOpenTransaction) {
    return;
  }
  const storage = new AsyncLocalStorage<TransactionState>();
  globalThis.__vibeOpenTransaction = storage;
  const transaction: typeof PgDatabase.prototype.transaction = Reflect.get(
    PgDatabase.prototype,
    "transaction",
  );
  PgDatabase.prototype.transaction = async function <T>(
    this: PgDatabase<PgQueryResultHKT>,
    run: (tx: PgTransaction<PgQueryResultHKT>) => Promise<T>,
    config?: PgTransactionConfig,
  ): Promise<T> {
    const state: TransactionState = { open: true };
    try {
      const start = transaction.bind(this);
      return await start((tx) => storage.run(state, () => run(tx)), config);
    } finally {
      state.open = false;
    }
  };
}

/** Rejects when `operation` runs inside an open transaction. */
export async function assertOutsideTransaction(
  operation: string,
): Promise<void> {
  if (globalThis.__vibeOpenTransaction?.getStore()?.open) {
    await Promise.reject(
      new Error(
        `Storage ${operation} inside an open database transaction: commit first (storage-purge/file-deletion.ts)`,
      ),
    );
  }
}
