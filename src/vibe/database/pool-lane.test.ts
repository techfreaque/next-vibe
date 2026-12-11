/**
 * Pool lanes and checkout attribution (real Postgres, never PGlite).
 *
 * prod 2026-12-08/09: heavy admin reads (business overview, then the media
 * history) held the 10-connection request pool for up to 30 s and guest lead
 * lookups and chat sends failed with 503. Heavy admin reads now run on the
 * long-running pool through a lane: this test fills the long-running pool
 * with slow "admin" queries and asserts request-pool queries still answer at
 * once, and that checkout diagnostics name the endpoint holding a connection.
 *
 * Needs the Hermes docker Postgres (docker-compose.preview.yml, port 5433) or
 * VIBE_TEST_PG_URL. Tests no-op when it is unreachable.
 */

import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Client, type Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createStandardPool, describePgPoolCheckouts } from "./pool";
import { runOnPgPoolLane, runWithPgCaller } from "./query-context";

const PG_URL =
  process.env["VIBE_TEST_PG_URL"] ??
  "postgres://postgres:postgres@localhost:5433/hermes";

async function isReachable(url: string): Promise<boolean> {
  const client = new Client({
    connectionString: url,
    connectionTimeoutMillis: 2_000,
  });
  try {
    await client.connect();
    await client.query("SELECT 1");
    return true;
  } catch {
    return false;
  } finally {
    await client.end().catch(() => undefined);
  }
}

const HEAVY_SECONDS = 2;

describe("pool lanes", () => {
  let reachable = false;
  let requestPool: Pool;
  let longPool: Pool;

  beforeAll(async () => {
    reachable = await isReachable(PG_URL);
    if (!reachable) {
      return;
    }
    requestPool = createStandardPool({
      connectionString: PG_URL,
      max: 2,
      statementTimeoutMs: 30_000,
      connectionTimeoutMs: 1_000,
    });
    longPool = createStandardPool({
      connectionString: PG_URL,
      max: 2,
      statementTimeoutMs: 60_000,
      connectionTimeoutMs: 10_000,
    });
  });

  afterAll(async () => {
    if (!reachable) {
      return;
    }
    await requestPool.end();
    await longPool.end();
  });

  it("a heavy admin load on the lane cannot exhaust the request pool", async () => {
    if (!reachable) {
      return;
    }
    const db = drizzle(requestPool);
    const lane = { from: requestPool, to: longPool };

    // Three heavy reads through the request-pool db (as repositories that
    // import `db` do), plus a transaction: more than either pool can hold.
    const heavy = runOnPgPoolLane(lane, () =>
      Promise.all([
        db.execute(sql`SELECT pg_sleep(${HEAVY_SECONDS})`),
        db.execute(sql`SELECT pg_sleep(${HEAVY_SECONDS})`),
        db.transaction((tx) =>
          tx.execute(sql`SELECT pg_sleep(${HEAVY_SECONDS})`),
        ),
      ]),
    );
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 200);
    });
    expect(longPool.totalCount).toBe(2);
    expect(longPool.waitingCount).toBe(1);
    expect(requestPool.totalCount).toBe(0);

    // User requests outside the lane answer at once, both slots free.
    const started = performance.now();
    const answers = await Promise.all([
      db.execute(sql`SELECT 1 AS ok`),
      db.execute(sql`SELECT 1 AS ok`),
    ]);
    const elapsedMs = performance.now() - started;
    expect(answers.map((answer) => answer.rows[0]?.["ok"])).toEqual([1, 1]);
    expect(elapsedMs).toBeLessThan(1_000);

    // The queued heavy read waited on its own pool and still completed.
    const results = await heavy;
    expect(results).toHaveLength(3);
    expect(longPool.waitingCount).toBe(0);
  }, 20_000);

  it("pool checkout diagnostics name the endpoint holding a connection", async () => {
    if (!reachable) {
      return;
    }
    const db = drizzle(requestPool);
    // Drizzle queries are lazy thenables: await them inside the context.
    const slow = runWithPgCaller(
      "vibe/agent/media-studio/history/GET",
      async () => await db.execute(sql`SELECT pg_sleep(1)`),
    );
    const anonymous = (async (): Promise<unknown> =>
      await db.execute(sql`SELECT pg_sleep(1)`))();
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 200);
    });
    const checkouts = describePgPoolCheckouts(requestPool) ?? [];
    expect(checkouts).toHaveLength(2);
    expect(checkouts.map((checkout) => checkout.caller ?? null)).toContain(
      "vibe/agent/media-studio/history/GET",
    );
    expect(checkouts.map((checkout) => checkout.caller ?? null)).toContain(
      null,
    );
    await Promise.all([slow, anonymous]);

    // A reused client forgets the previous holder.
    const reused = Promise.all([
      db.execute(sql`SELECT pg_sleep(0.5)`),
      db.execute(sql`SELECT pg_sleep(0.5)`),
    ]);
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 100);
    });
    expect(
      (describePgPoolCheckouts(requestPool) ?? []).every(
        (checkout) => checkout.caller === undefined,
      ),
    ).toBe(true);
    await reused;
  }, 20_000);
});
