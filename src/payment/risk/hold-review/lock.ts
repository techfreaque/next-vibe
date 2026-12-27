import "server-only";

import { sql } from "drizzle-orm";
import { db, isPglite } from "next-vibe/database";

const active = new Set<string>();

/**
 * PostgreSQL pins the lock to the transaction through PgBouncer. PGlite uses
 * one backend on the local dev instance, where nested pool queries cannot
 * run while another socket owns a transaction.
 */
export async function withWhopHoldLock<T>(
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
    return await db.transaction(async (tx) => {
      const { rows } = await tx.execute<{ locked: boolean }>(
        sql`SELECT pg_try_advisory_xact_lock(hashtextextended(${key}, 0)) AS locked`,
      );
      return rows[0]?.locked ? work() : undefined;
    });
  } finally {
    active.delete(key);
  }
}
