import "server-only";

import { sql } from "drizzle-orm";

import { db, isPglite } from "./index";

const active = new Set<string>();

/** Well below the time after which the database ends an idle transaction. */
const KEEP_ALIVE_MS = 20_000;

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
      const free = rows[0]?.locked;
      locked.resolve(free);
      if (free) {
        const ended = finished.promise.then(() => true);
        for (;;) {
          const pause = Promise.withResolvers<boolean>();
          const timer = setTimeout(() => pause.resolve(false), KEEP_ALIVE_MS);
          const over = await Promise.race([ended, pause.promise]);
          clearTimeout(timer);
          if (over) {
            break;
          }
          await tx.execute(sql`SELECT 1`);
        }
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
