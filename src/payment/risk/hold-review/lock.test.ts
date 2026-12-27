import { expect, it } from "bun:test";
import { sql } from "drizzle-orm";
import { db, isPglite } from "next-vibe/database";

import { withWhopHoldLock } from "./lock";

it.skipIf(isPglite)("excludes a second server's hold decision until the first transaction finishes", async () => {
  const key = `whop-hold:pay_${crypto.randomUUID()}`;
  const entered = Promise.withResolvers<void>();
  const finish = Promise.withResolvers<void>();
  let executions = 0;

  // Acquire on a separate PostgreSQL session, independently of the helper's
  // process-local guard, as the webhook would on another app server.
  const webhook = db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`,
    );
    executions += 1;
    entered.resolve();
    await finish.promise;
  });
  const recover = async (): Promise<number> => {
    executions += 1;
    return executions;
  };

  try {
    await Promise.race([entered.promise, webhook]);
    expect(await withWhopHoldLock(key, recover)).toBeUndefined();
    expect(executions).toBe(1);
  } finally {
    finish.resolve();
    await webhook;
  }

  expect(await withWhopHoldLock(key, recover)).toBe(2);
});
