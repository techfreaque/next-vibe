import "server-only";

import { sql } from "drizzle-orm";

import { db, isPglite } from "./index";

const active = new Set<string>();

/**
 * Run `work` while no other server runs work under the same key; undefined
 * when one does. PostgreSQL pins the lock to the transaction through
 * PgBouncer. PGlite uses one backend on the local dev instance, where nested
 * pool queries cannot run while another socket owns a transaction.
 */
export async function withRunLock<T>(
  key: string,
  work: () => Promise<T>,
): Promise<T | undefined> {
  if (active.has(key)) {
    return undefined;
  }
  active.add(key);
  try {
    if (isPglite) {
      return await work();
    }
    const locked = Promise.withResolvers<boolean>();
    const finished = Promise.withResolvers<void>();
    // The transaction only holds the lock, next to the work and not around it:
    // work that stores files must not run inside a transaction.
    const holder = db.transaction(async (tx) => {
      const { rows } = await tx.execute<{ locked: boolean }>(
        sql`SELECT pg_try_advisory_xact_lock(hashtextextended(${key}, 0)) AS locked`,
      );
      const free = rows[0]?.locked === true;
      locked.resolve(free);
      if (free) {
        await finished.promise;
      }
    });
    // A lost connection is reported below, once the work has ended.
    holder.catch(locked.reject);
    if (!(await locked.promise)) {
      await holder;
      return undefined;
    }
    try {
      return await work();
    } finally {
      finished.resolve();
      await holder;
    }
  } finally {
    active.delete(key);
  }
}
