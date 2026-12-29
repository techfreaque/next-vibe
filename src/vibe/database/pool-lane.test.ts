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

import {
  createStandardPool,
  describePgPoolCheckouts,
  REPORT_PARALLEL_QUERIES,
} from "./pool";
import { runOnPgPoolLane, runWithPgCaller, Turns } from "./query-context";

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

async function holdPoolQueries(): Promise<{
  query: ReturnType<typeof sql>;
  waitForTwo: () => Promise<void>;
  release: () => Promise<void>;
}> {
  const blocker = new Client({ connectionString: PG_URL });
  await blocker.connect();
  await blocker.query("SELECT pg_advisory_lock(pg_backend_pid())");
  const owner = await blocker.query<{ pid: number }>("SELECT pg_backend_pid() AS pid");
  const pid = owner.rows[0]?.pid;
  return {
    query: sql`SELECT pg_advisory_xact_lock_shared(${pid}::bigint)`,
    waitForTwo: async () => {
      // These reads cannot finish until the fixture releases the lock.
      for (;;) {
        const blocked = await blocker.query<{ count: number }>(
          "SELECT count(*)::int AS count FROM pg_locks WHERE locktype = 'advisory' AND classid = 0 AND objid = pg_backend_pid()::oid AND objsubid = 1 AND NOT granted",
        );
        if ((blocked.rows[0]?.count ?? 0) >= 2) {
          return;
        }
      }
    },
    release: async () => {
      await blocker.end();
    },
  };
}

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
    const barrier = await holdPoolQueries();

    // Three heavy reads through the request-pool db (as repositories that
    // import `db` do), plus a transaction: more than either pool can hold.
    const heavy = runOnPgPoolLane(lane, () =>
      Promise.all([
        db.execute(barrier.query),
        db.execute(barrier.query),
        db.transaction((tx) => tx.execute(barrier.query)),
      ]),
    );
    try {
      await barrier.waitForTwo();
      expect(longPool.totalCount).toBe(2);
      expect(longPool.waitingCount).toBe(1);
      expect(requestPool.totalCount).toBe(0);

      // User requests answer while the heavy reads are still blocked.
      const answers = await Promise.all([
        db.execute(sql`SELECT 1 AS ok`),
        db.execute(sql`SELECT 1 AS ok`),
      ]);
      expect(answers.map((answer) => answer.rows[0]?.["ok"])).toEqual([1, 1]);
      expect(longPool.waitingCount).toBe(1);
    } finally {
      await barrier.release();
      await heavy;
    }

    // The queued heavy read waited on its own pool and still completed.
    const results = await heavy;
    expect(results).toHaveLength(3);
    expect(longPool.waitingCount).toBe(0);
  }, 20_000);

  it("one report holds only its share of the pool and hands it back", async () => {
    if (!reachable) {
      return;
    }
    const pool = createStandardPool({
      connectionString: PG_URL,
      max: 5,
      statementTimeoutMs: 30_000,
    });
    let held = 0;
    let peak = 0;
    let checkouts = 0;
    pool.on("acquire", () => {
      checkouts++;
      peak = Math.max(peak, ++held);
    });
    pool.on("release", () => {
      held--;
    });
    const db = drizzle(requestPool);
    const report = async (): Promise<string[]> =>
      runOnPgPoolLane(
        { from: requestPool, to: pool, turns: new Turns(REPORT_PARALLEL_QUERIES) },
        async () => {
          const settled = await Promise.allSettled([
            db.execute(sql`SELECT no_such_column`),
            db.transaction((tx) => tx.execute(sql`SELECT pg_sleep(0.02)`)),
            ...Array.from({ length: 18 }, () => db.execute(sql`SELECT pg_sleep(0.02)`)),
          ]);
          return settled.map(({ status }) => status);
        },
      );
    try {
      // The failed query gives its turn back, or the rest would never run.
      const [failed, ...others] = await report();
      expect(failed).toBe("rejected");
      expect(others).toEqual(others.map(() => "fulfilled"));
      expect({ checkouts, peak, held }).toEqual({
        checkouts: 20,
        peak: REPORT_PARALLEL_QUERIES,
        held: 0,
      });
      // Every report has its own share, up to the size of the pool.
      await Promise.all([report(), report()]);
      expect({ checkouts, peak, held }).toEqual({
        checkouts: 60,
        peak: 2 * REPORT_PARALLEL_QUERIES,
        held: 0,
      });
    } finally {
      await pool.end();
    }
  }, 20_000);

  it("pool checkout diagnostics name the endpoint holding a connection", async () => {
    if (!reachable) {
      return;
    }
    const db = drizzle(requestPool);
    const first = await holdPoolQueries();
    // Drizzle queries are lazy thenables: await them inside the context.
    const slow = runWithPgCaller(
      "vibe/agent/media-studio/history/GET",
      async () => await db.execute(first.query),
    );
    const concurrent = Promise.all([slow, db.execute(first.query)]);
    try {
      await first.waitForTwo();
      const checkouts = describePgPoolCheckouts(requestPool) ?? [];
      expect(checkouts).toHaveLength(2);
      expect(checkouts.map((checkout) => checkout.caller ?? null)).toContain(
        "vibe/agent/media-studio/history/GET",
      );
      expect(checkouts.map((checkout) => checkout.caller ?? null)).toContain(
        null,
      );
    } finally {
      await first.release();
      await concurrent;
    }

    // A reused client forgets the previous holder.
    const second = await holdPoolQueries();
    const reused = Promise.all([db.execute(second.query), db.execute(second.query)]);
    try {
      await second.waitForTwo();
      const checkouts = describePgPoolCheckouts(requestPool) ?? [];
      expect(checkouts).toHaveLength(2);
      expect(checkouts.every((checkout) => checkout.caller === undefined)).toBe(true);
    } finally {
      await second.release();
      await reused;
    }
  }, 20_000);
});
