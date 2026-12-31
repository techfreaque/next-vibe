import { randomUUID } from "node:crypto";
import { connect, createServer, type Socket } from "node:net";

import { afterAll, beforeAll, describe, expect, it, mock, spyOn } from "bun:test";
import { sql } from "drizzle-orm";
import { NextRequest } from "next-vibe/ui/lib/request";
import { Pool, type PoolClient } from "pg";

import { takeOccurrenceEvidence } from "../../logger/db-persist";
import type { EndpointLogger } from "../../logger/types";
import {
  GUEST_LEAD_DB_BUDGET_MS,
  readLeadDatabasePhaseHeader,
} from "../../realtime/core/proxy-timing";
import { logLeadLookupServedOnLastLane } from "../middleware/lead-id";

import {
  getLeadDriverFailure,
  GuestLeadDatabaseDeadlineError,
  guestLeadCheckoutDelayMs,
  withLeadDatabaseDeadline,
  withLeadLookupDeadline,
} from "./database-deadline";

const testDatabase = URL.parse(process.env["DATABASE_URL"] ?? "");
const connectionString =
  process.env["VIBE_TEST_PG_URL"] ??
  (testDatabase && ["postgres:", "postgresql:"].includes(testDatabase.protocol)
    ? testDatabase.href
    : "postgres://postgres:postgres@localhost:5433/hermes");
const observer = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 1000,
});
const table = `guest_lead_deadline_${randomUUID().replaceAll("-", "")}`;
const relation = sql.identifier(table);

it("keeps the driver failure alongside the middleware deadline in occurrence evidence", () => {
  const logger = {
    error: mock<EndpointLogger["error"]>(),
    info: mock<EndpointLogger["info"]>(),
    warn: mock<EndpointLogger["warn"]>(),
    vibe: mock<EndpointLogger["vibe"]>(),
    debug: mock<EndpointLogger["debug"]>(),
    isDebugEnabled: false,
  } satisfies EndpointLogger;
  const error = new GuestLeadDatabaseDeadlineError("checkout", null, 1500, 1500, {
    backendProcessId: null,
    checkoutStartedWith: { total: 0, idle: 0, waiting: 0 },
    checkoutAtFailure: {
      pending: 1,
      reservedSlots: 1,
      lastConnectFailure: {
        ageMs: 68,
        databaseCode: "08006",
        driverFailure: "Connection terminated unexpectedly",
      },
    },
    commitAcknowledgement: "not-started",
    completedPhases: [],
    poolAtFailure: {
      total: 0,
      idle: 0,
      waiting: 0,
      leadWaiting: 1,
      oldestCheckouts: [],
    },
    timerOverrunMs: 0,
  });
  logLeadLookupServedOnLastLane(
    new NextRequest("https://example.test/"),
    logger,
    error,
    performance.now(),
  );
  expect(logger.error).toHaveBeenCalledTimes(1);
  const [, ...metadata] = logger.error.mock.calls[0] ?? [];
  expect(takeOccurrenceEvidence(metadata).evidence).toMatchObject({
    driverFailure: "Guest lead database deadline exceeded",
    lastCheckoutConnectionFailure: "Connection terminated unexpectedly",
    lastCheckoutConnectionCode: "08006",
    lastCheckoutConnectionFailureAgeMs: 68,
    phase: "checkout",
    status: 200,
  });
});

describe("guest lead database deadline (local Postgres)", () => {
  afterAll(async () => {
    try {
      await observer.query(`DROP TABLE IF EXISTS ${table}`);
    } finally {
      await observer.end();
    }
  });
  beforeAll(async () => {
    await observer.query(`CREATE TABLE ${table} (id integer PRIMARY KEY)`);
  });

  it("retains the driver's checkout error and the guest queue state", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const error = Object.assign(new Error("Connection terminated"), {
      code: "57P01",
    });
    const connect = spyOn(pool, "connect").mockImplementationOnce(() =>
      Promise.reject(error),
    );
    try {
      await expect(
        withLeadLookupDeadline(pool, performance.now() + 1500, () =>
          Promise.resolve(true),
        ),
      ).rejects.toBe(error);
      expect(getLeadDriverFailure(error)).toMatchObject({
        phase: "checkout",
        evidence: {
          backendProcessId: null,
          checkoutAtFailure: {
            lastConnectFailure: {
              databaseCode: "57P01",
              driverFailure: "Connection terminated",
            },
          },
        },
      });
    } finally {
      connect.mockRestore();
      await pool.end();
    }
  });

  it("keeps the backend and termination signal when the next query sees a closed client", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const backend = Promise.withResolvers<PoolClient>();
    pool.once("acquire", backend.resolve);
    const error = new Error(
      "Client has encountered a connection error and is not queryable",
    );
    try {
      await expect(
        withLeadDatabaseDeadline(
          pool,
          performance.now() + 1500,
          async (_db, setStep) => {
            setStep("guest-pool-savepoint");
            const client = await backend.promise;
            Bun.sleepSync(250);
            client.emit(
              "error",
              Object.assign(new Error("private driver message"), {
                code: "25P03",
              }),
            );
            return Promise.reject(error);
          },
        ),
      ).rejects.toBe(error);
      const failure = getLeadDriverFailure(error);
      const begin = failure?.evidence.completedPhases.find(
        ({ phase }) => phase === "begin",
      );
      expect(begin).toMatchObject({ elapsedMs: expect.any(Number) });
      expect(begin?.socketProgress?.bytesRead ?? 0).toBeGreaterThan(0);
      expect(begin?.socketProgress?.bytesWritten ?? 0).toBeGreaterThan(0);
      expect(failure).toMatchObject({
        phase: "guest-pool-savepoint",
        phaseElapsedMs: expect.any(Number),
        phaseStartBudgetMs: expect.any(Number),
        evidence: {
          backendProcessId: expect.any(Number),
          checkoutTiming: { queuedMs: expect.any(Number), driverWaitMs: expect.any(Number) },
          poolAtFailure: { total: 1, idle: 0, waiting: 0, leadWaiting: 0 },
          clientConnectionFailure: { databaseCode: "25P03" },
        },
      });
      expect(
        failure?.evidence.observedEventLoopStallMs ?? 0,
      ).toBeGreaterThanOrEqual(100);
      expect(failure?.evidence.stallGraceMs).toBeUndefined();
      expect(JSON.stringify(failure)).not.toContain("private driver message");
      expect(readLeadDatabasePhaseHeader(failure?.phase ?? null)).toMatchObject({
        phase: "guest-pool-savepoint",
      });
    } finally {
      await pool.end();
    }
  });

  it("releases a late checkout without ever starting its work", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    let fixtureReleased = false;
    let started = false;
    try {
      const start = performance.now();
      await expect(
        withLeadDatabaseDeadline(pool, start + 100, async () => {
          started = true;
        }),
      ).rejects.toMatchObject({
        message: "Guest lead database deadline exceeded",
        phase: "checkout",
        poolTotal: 1,
        poolIdle: 0,
        poolWaiting: 1,
        evidence: {
          checkoutStartedWith: { total: 1, idle: 0, waiting: 0 },
          checkoutAtFailure: {
            pending: 1,
            oldestDriverCheckoutMs: expect.any(Number),
          },
        },
      });
      expect(performance.now() - start).toBeLessThan(1500);
      held.release();
      fixtureReleased = true;
      await pool.query("SELECT 1");
      expect(started).toBe(false);
      expect(pool.idleCount).toBe(1);
      expect(pool.waitingCount).toBe(0);
    } finally {
      if (!fixtureReleased) {
        held.release();
      }
      await pool.end();
    }
  });

  it("keeps the active phase evidence when provision work overruns the timer", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const finishWork = Promise.withResolvers<boolean>();
    try {
      await pool.query("SELECT 1");
      const deadline = performance.now() + GUEST_LEAD_DB_BUDGET_MS;
      await expect(
        withLeadDatabaseDeadline(pool, deadline, (_db, setStep) => {
          setStep("insert-guest");
          return finishWork.promise;
        }),
      ).rejects.toMatchObject({
        phase: "insert-guest",
        phaseStartBudgetMs: expect.any(Number),
        evidence: {
          backendProcessId: expect.any(Number),
          commitAcknowledgement: "not-started",
          phaseSocketProgress: { bytesRead: 0, bytesWritten: 0 },
          completedPhases: expect.arrayContaining([
            expect.objectContaining({
              phase: "begin",
              elapsedMs: expect.any(Number),
              socketProgress: {
                bytesRead: expect.any(Number),
                bytesWritten: expect.any(Number),
              },
            }),
          ]),
        },
      });
    } finally {
      finishWork.resolve(true);
      await pool.end();
    }
  });

  it("keeps the pool's idle backstop and sets the shorter query deadline", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    try {
      const outside = await pool.query<{ idleMs: number }>(
        `SELECT EXTRACT(EPOCH FROM current_setting('idle_in_transaction_session_timeout')::interval)::float8 * 1000 AS "idleMs"`,
      );
      const settings = await withLeadDatabaseDeadline(
        pool,
        performance.now() + GUEST_LEAD_DB_BUDGET_MS / 2,
        async (db) =>
          (
            await db.execute<{
              idleMs: number;
              statementMs: number;
            }>(sql`
              SELECT EXTRACT(EPOCH FROM current_setting('idle_in_transaction_session_timeout')::interval)::float8 * 1000 AS "idleMs",
                EXTRACT(EPOCH FROM current_setting('statement_timeout')::interval)::float8 * 1000 AS "statementMs"
            `)
          ).rows[0],
      );
      // No budget-sized idle limit: a stall between two statements must not
      // let the server end the session (prod oRCEKd2aaA5GZ_l5, 25P03).
      expect(settings?.idleMs).toBe(outside.rows[0]?.idleMs);
      expect(settings?.statementMs).toBeGreaterThan(0);
      expect(settings?.statementMs).toBeLessThan(GUEST_LEAD_DB_BUDGET_MS / 2);
    } finally {
      await pool.end();
    }
  });

  it("uses the restored budget for statements after a freeze during reuse lookup", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    try {
      await pool.query("SELECT 1");
      const deadline = performance.now() + 400;
      const statementMs = await withLeadDatabaseDeadline(
        pool,
        deadline,
        async (db) =>
          (
            await db.execute<{ statementMs: number }>(sql`
              SELECT EXTRACT(EPOCH FROM current_setting('statement_timeout')::interval)::float8 * 1000 AS "statementMs"
            `)
          ).rows[0]?.statementMs ?? 0,
        async () => {
          Bun.sleepSync(Math.max(0, deadline - performance.now()) + 300);
          return undefined;
        },
      );
      expect(statementMs).toBeGreaterThan(50);
    } finally {
      await pool.end();
    }
  });

  it("raises the server limits when the process freezes while BEGIN runs", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    try {
      const client = await pool.connect();
      const query = client.query.bind(client);
      const deadline = performance.now() + 300;
      const freeze = spyOn(client, "query").mockImplementation(
        (...args: Parameters<typeof query>) => {
          const reply = query(...args);
          if (String(args[0]).startsWith("BEGIN")) {
            Bun.sleepSync(Math.max(0, deadline - performance.now()) + 400);
          }
          return reply;
        },
      );
      client.release();
      // Little time is left when BEGIN is sent, as after a long checkout.
      const statementMs = await withLeadDatabaseDeadline(
        pool,
        deadline,
        async (db) =>
          (
            await db.execute<{ statementMs: number }>(sql`
              SELECT EXTRACT(EPOCH FROM current_setting('statement_timeout')::interval)::float8 * 1000 AS "statementMs"
            `)
          ).rows[0]?.statementMs ?? 0,
        async () => {
          await Bun.sleep(Math.max(0, deadline - performance.now() - 40));
          return undefined;
        },
      );
      expect(statementMs).toBeGreaterThan(100);
      freeze.mockRestore();
    } finally {
      await pool.end();
    }
  });

  it("counts a freeze during checkout in the server limits", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    try {
      await pool.query("SELECT 1");
      const deadline = performance.now() + 500;
      const statementMs = await withLeadDatabaseDeadline(
        pool,
        deadline,
        async (db) =>
          (
            await db.execute<{ statementMs: number }>(sql`
              SELECT EXTRACT(EPOCH FROM current_setting('statement_timeout')::interval)::float8 * 1000 AS "statementMs"
            `)
          ).rows[0]?.statementMs ?? 0,
        async () => {
          // The freeze ends just before the deadline, so nothing expired yet.
          Bun.sleepSync(Math.max(0, deadline - performance.now() - 40));
          return undefined;
        },
      );
      expect(statementMs).toBeGreaterThan(100);
    } finally {
      await pool.end();
    }
  });

  it("gives a freeze of this process back once and commits the insert", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const id = 900_000 + Math.floor(Math.random() * 90_000);
    try {
      await pool.query("SELECT 1");
      const deadline = performance.now() + 400;
      const result = await withLeadDatabaseDeadline(
        pool,
        deadline,
        async (db, setStep) => {
          setStep("insert-guest");
          await db.execute(sql`INSERT INTO ${relation} (id) VALUES (${id})`);
          // An event-loop stall past the deadline (prod: 1.3 s renderer stall).
          Bun.sleepSync(Math.max(0, deadline - performance.now()) + 300);
          setStep("link-guest-pool");
          await db.execute(sql`SELECT 1`);
          return "provisioned";
        },
      );
      expect(result).toBe("provisioned");
      const committed = await observer.query(
        `SELECT 1 FROM ${table} WHERE id = $1`,
        [id],
      );
      expect(committed.rowCount).toBe(1);
    } finally {
      await pool.end();
    }
  });

  it("gives back a freeze that ended before the deadline", async () => {
    // Prod _R90pH7swcWFGVdx 2026-12-21 17:30: 1.3 s of a 1.5 s budget frozen.
    const pool = new Pool({ connectionString, max: 1 });
    try {
      await pool.query("SELECT 1");
      const result = await withLeadDatabaseDeadline(
        pool,
        performance.now() + 500,
        async (db) => {
          Bun.sleepSync(420);
          await db.execute(sql`SELECT pg_sleep(0.15)`);
          return "provisioned";
        },
      );
      expect(result).toBe("provisioned");
    } finally {
      await pool.end();
    }
  });

  it("gives a freeze back to a request that is still queued for a connection", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    let fixtureReleased = false;
    try {
      const deadline = performance.now() + 200;
      const lookup = withLeadLookupDeadline(pool, deadline, async (db) => {
        await db.select({ one: sql`1` }).from(sql`${relation}`);
        return "served";
      });
      const settled = lookup.catch((error: Error) => error);
      await Bun.sleep(20);
      // The process freezes past the deadline, then the connection comes back.
      Bun.sleepSync(Math.max(0, deadline - performance.now()) + 400);
      held.release();
      fixtureReleased = true;
      expect(await settled).toBe("served");
    } finally {
      if (!fixtureReleased) {
        held.release();
      }
      await pool.end();
    }
  });

  it("uses a socket returned after a mostly in-budget freeze during guest checkout", async () => {
    const pool = new Pool({ connectionString, max: 4 });
    const held = await pool.connect();
    const resumeDriver = Promise.withResolvers<void>();
    const connect = pool.connect.bind(pool);
    const checkout = spyOn(pool, "connect");
    for (let attempt = 0; attempt < 3; attempt++) {
      checkout.mockImplementationOnce(async () => {
        await resumeDriver.promise;
        return connect();
      });
    }
    let heldReleased = false;
    try {
      const deadline = performance.now() + GUEST_LEAD_DB_BUDGET_MS;
      const pending = Array.from({ length: 3 }, () =>
        withLeadLookupDeadline(pool, deadline, async (db) => {
          await db.select({ one: sql`1` }).from(sql`${relation}`);
          return "served";
        }),
      );
      const settled = Promise.allSettled(pending);
      expect(checkout).toHaveBeenCalledTimes(3);
      expect(pool.idleCount).toBe(0);
      await Bun.sleep(200);
      // The timer is only about 50 ms late when the process runs again,
      // although most of the guest's checkout budget was spent frozen.
      Bun.sleepSync(Math.max(0, deadline - performance.now()) + 50);
      await Bun.sleep(0);
      held.release();
      heldReleased = true;
      expect(await settled).toEqual(
        Array.from({ length: 3 }, () => ({
          status: "fulfilled",
          value: "served",
        })),
      );
    } finally {
      if (!heldReleased) {
        held.release();
      }
      resumeDriver.resolve();
      await Promise.allSettled(checkout.mock.results.flatMap((result) =>
        result.type === "return" ? [result.value] : [],
      ));
      checkout.mockRestore();
      await pool.end();
    }
  });

  it("allows the first lookup reply after checkout consumed the nominal budget during a freeze", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    let heldReleased = false;
    try {
      const deadline = performance.now() + GUEST_LEAD_DB_BUDGET_MS;
      const lookup = withLeadLookupDeadline(pool, deadline, async (db) => {
        await db.select({ one: sql`1` }).from(sql`(SELECT pg_sleep(0.12)) AS fixture`);
        return "served";
      });
      const settled = lookup.catch((error: Error) => error);
      await Bun.sleep(200);
      Bun.sleepSync(Math.max(0, deadline - performance.now() - 20));
      held.release();
      heldReleased = true;
      expect(await settled).toBe("served");
    } finally {
      if (!heldReleased) {
        held.release();
      }
      await pool.end();
    }
  });

  it("still expires when the process freezes again after the given-back time", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    try {
      await pool.query("SELECT 1");
      const deadline = performance.now() + 400;
      await expect(
        withLeadDatabaseDeadline(pool, deadline, async (db, setStep) => {
          setStep("insert-guest");
          Bun.sleepSync(Math.max(0, deadline - performance.now()) + 200);
          await db.execute(sql`SELECT 1`);
          // Longer than the first freeze, whose whole length was given back.
          Bun.sleepSync(1000);
          await db.execute(sql`SELECT 1`);
          return true;
        }),
      ).rejects.toMatchObject({
        evidence: { stallGraceMs: expect.any(Number) },
      });
    } finally {
      await pool.end();
    }
  });

  it("reports the queued checkout delay, then the recent wait, then nothing", async () => {
    // The Bun proxy sizes anonymous render admission from this delay.
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    let fixtureReleased = false;
    try {
      const lookup = withLeadLookupDeadline(
        pool,
        performance.now() + 1500,
        () => Promise.resolve(true),
      );
      await Bun.sleep(120);
      expect(guestLeadCheckoutDelayMs()).toBeGreaterThanOrEqual(100);
      held.release();
      fixtureReleased = true;
      expect(await lookup).toBe(true);
      const afterCheckout = performance.now();
      expect(guestLeadCheckoutDelayMs(afterCheckout)).toBeGreaterThanOrEqual(
        100,
      );
      expect(guestLeadCheckoutDelayMs(afterCheckout + 1100)).toBe(0);
    } finally {
      if (!fixtureReleased) {
        held.release();
      }
      await pool.end();
    }
  });

  it("removes expired guest waiters before they enter pg-pool", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    const checkout = spyOn(pool, "connect");
    let fixtureReleased = false;
    try {
      const expiredDeadline = performance.now() + 100;
      let expiredWorkStarted = false;
      const expiring = Array.from({ length: 8 }, () =>
        withLeadLookupDeadline(pool, expiredDeadline, () => {
          expiredWorkStarted = true;
          return Promise.resolve(false);
        }),
      );
      const expiration = Promise.allSettled(expiring);
      const live = withLeadLookupDeadline(
        pool,
        performance.now() + 1500,
        () => Promise.resolve(true),
      );
      expect(pool.waitingCount).toBe(1);
      expect((await expiration).map(({ status }) => status)).toEqual(
        Array.from({ length: 8 }, () => "rejected"),
      );
      expect(pool.waitingCount).toBe(1);
      held.release();
      fixtureReleased = true;
      expect(await live).toBe(true);
      expect(pool.waitingCount).toBe(0);
      expect(checkout).toHaveBeenCalledTimes(1);
      expect(expiredWorkStarted).toBe(false);
    } finally {
      checkout.mockRestore();
      if (!fixtureReleased) {
        held.release();
      }
      await pool.end();
    }
  });

  it("uses a returned connection while the first checkout is still connecting", async () => {
    const pool = new Pool({ connectionString, max: 2 });
    const held = await pool.connect();
    const connecting = Promise.withResolvers<void>();
    const connectClient = pool.connect.bind(pool);
    const checkout = spyOn(pool, "connect").mockImplementationOnce(async () => {
      const client = await connectClient();
      await connecting.promise;
      return client;
    });
    let heldReleased = false;
    const deadline = performance.now() + 1500;
    const first = withLeadLookupDeadline(pool, deadline, async () => "first");
    const second = withLeadLookupDeadline(pool, deadline, async () => "second");
    const results = Promise.allSettled([first, second]);
    try {
      expect(checkout).toHaveBeenCalledTimes(1);

      held.release();
      heldReleased = true;
      expect(await first).toBe("first");
      expect(await results).toEqual([
        { status: "fulfilled", value: "first" },
        { status: "fulfilled", value: "second" },
      ]);
      expect(checkout).toHaveBeenCalledTimes(3);
      expect(pool.waitingCount).toBe(0);
    } finally {
      connecting.resolve();
      if (!heldReleased) {
        held.release();
      }
      await results;
      checkout.mockRestore();
      await pool.end();
    }
  });

  it("does not reserve a connection for an expired waiter before timers run", async () => {
    const pool = new Pool({ connectionString, max: 2 });
    const held = await pool.connect();
    const connecting = Promise.withResolvers<void>();
    const registered = Promise.withResolvers<void>();
    const connect = pool.connect.bind(pool);
    const checkout = spyOn(pool, "connect").mockImplementationOnce(async () => {
      const client = await connect();
      registered.resolve();
      await connecting.promise;
      return client;
    });
    const start = performance.now();
    const live = withLeadLookupDeadline(pool, start + 1500, async () => true);
    const expired = withLeadLookupDeadline(pool, start + 100, async () => false);
    const results = Promise.allSettled([live, expired]);
    await registered.promise;
    const clock = spyOn(performance, "now").mockReturnValue(start + 150);
    try {
      connecting.resolve();
      const [first, second] = await results;
      expect(first).toEqual({ status: "fulfilled", value: true });
      expect(second).toMatchObject({
        status: "rejected",
        reason: { phase: "checkout" },
      });
      expect(checkout).toHaveBeenCalledTimes(1);
    } finally {
      clock.mockRestore();
      checkout.mockRestore();
      held.release();
      await pool.end();
    }
  });

  it("hands a returned socket to a sole waiter whose checkout is still connecting", async () => {
    const pool = new Pool({ connectionString, max: 2 });
    const held = await pool.connect();
    const firstCheckedOut = Promise.withResolvers<void>();
    const resumeFirst = Promise.withResolvers<void>();
    const connectClient = pool.connect.bind(pool);
    const checkout = spyOn(pool, "connect").mockImplementationOnce(async () => {
      const client = await connectClient();
      firstCheckedOut.resolve();
      await resumeFirst.promise;
      return client;
    });
    let heldReleased = false;
    let queryCount = 0;
    const lookup = withLeadLookupDeadline(
      pool,
      performance.now() + 1500,
      async () => ++queryCount,
    );
    try {
      await firstCheckedOut.promise;
      expect(pool.idleCount).toBe(0);
      held.release();
      heldReleased = true;
      await expect(lookup).resolves.toBe(1);
      expect(checkout).toHaveBeenCalledTimes(2);
      expect(queryCount).toBe(1);
    } finally {
      resumeFirst.resolve();
      if (!heldReleased) {
        held.release();
      }
      await lookup.catch(() => undefined);
      checkout.mockRestore();
      await pool.end();
    }
  });

  it("uses a returned socket even while a detached checkout reserves its slot", async () => {
    const pool = new Pool({ connectionString, max: 2 });
    const held = await pool.connect();
    const resumeFirst = Promise.withResolvers<void>();
    const connect = pool.connect.bind(pool);
    const checkout = spyOn(pool, "connect").mockImplementationOnce(async () => {
      await resumeFirst.promise;
      return connect();
    });
    let heldReleased = false;
    const lookup = withLeadLookupDeadline(
      pool,
      performance.now() + 1500,
      async () => "returned",
    );
    try {
      expect(checkout).toHaveBeenCalledTimes(1);
      held.release();
      heldReleased = true;
      await expect(lookup).resolves.toBe("returned");
      expect(checkout).toHaveBeenCalledTimes(2);
      expect(pool.waitingCount).toBe(0);
    } finally {
      resumeFirst.resolve();
      if (!heldReleased) {
        held.release();
      }
      await lookup.catch(() => undefined);
      checkout.mockRestore();
      await pool.end();
    }
  });

  it("uses a socket that became idle before the next guest started waiting", async () => {
    const pool = new Pool({ connectionString, max: 2 });
    const held = await pool.connect();
    const resumeFirst = Promise.withResolvers<void>();
    const connect = pool.connect.bind(pool);
    const checkout = spyOn(pool, "connect").mockImplementationOnce(async () => {
      await resumeFirst.promise;
      return connect();
    });
    let heldReleased = false;
    const expired = withLeadLookupDeadline(
      pool,
      performance.now() + 100,
      async () => "expired",
    );
    try {
      await expect(expired).rejects.toMatchObject({ phase: "checkout" });
      held.release();
      heldReleased = true;
      expect(pool.idleCount).toBe(1);
      await expect(
        withLeadLookupDeadline(
          pool,
          performance.now() + 500,
          async () => "served",
        ),
      ).resolves.toBe("served");
      expect(checkout).toHaveBeenCalledTimes(2);
      expect(pool.waitingCount).toBe(0);
    } finally {
      if (!heldReleased) {
        held.release();
      }
      resumeFirst.resolve();
      checkout.mockRestore();
      await pool.end();
    }
  });

  it("fills cold connection slots for a burst without queueing extra pg checkouts", async () => {
    const pool = new Pool({ connectionString, max: 4 });
    const release = Promise.withResolvers<void>();
    const deadline = performance.now() + 1500;
    const results = Promise.allSettled(
      Array.from({ length: 8 }, (_, index) =>
        withLeadLookupDeadline(pool, deadline, async () => {
          await release.promise;
          return index;
        }),
      ),
    );
    try {
      expect(pool.totalCount).toBe(4);
      expect(pool.waitingCount).toBe(0);
      release.resolve();
      expect(await results).toEqual(
        Array.from({ length: 8 }, (_, value) => ({
          status: "fulfilled",
          value,
        })),
      );
    } finally {
      release.resolve();
      await results;
      await pool.end();
    }
  });

  it("reserves connection slots before detached pg checkouts register", async () => {
    const pool = new Pool({ connectionString, max: 4 });
    const held = await pool.connect();
    const register = Promise.withResolvers<void>();
    const connectClient = pool.connect.bind(pool);
    const checkout = spyOn(pool, "connect").mockImplementation(async () => {
      await register.promise;
      return connectClient();
    });
    const deadline = performance.now() + 1500;
    const results = Promise.allSettled(
      Array.from({ length: 8 }, () =>
        withLeadLookupDeadline(pool, deadline, async () => true),
      ),
    );
    try {
      expect(checkout).toHaveBeenCalledTimes(3);
      expect(pool.totalCount).toBe(1);
      expect(pool.waitingCount).toBe(0);
      register.resolve();
      expect((await results).map(({ status }) => status)).toEqual(
        Array.from({ length: 8 }, () => "fulfilled"),
      );
    } finally {
      register.resolve();
      held.release();
      await results;
      checkout.mockRestore();
      await pool.end();
    }
  });

  it("executes an existing lead lookup in a single round trip", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    const query = spyOn(held, "query");
    held.release();
    try {
      await observer.query(`INSERT INTO ${table} VALUES (5)`);
      const rows = await withLeadLookupDeadline(
        pool,
        performance.now() + 1500,
        (db) =>
          db
            .select({ id: sql<number>`id` })
            .from(sql`${relation}`)
            .where(sql`id = 5`),
      );
      expect(rows).toEqual([{ id: 5 }]);
      expect(query).toHaveBeenCalledTimes(1);
      expect(pool.idleCount).toBe(1);
    } finally {
      query.mockRestore();
      await pool.end();
    }
  });

  it("reuses a guest with one SELECT and without starting a transaction", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    const query = spyOn(held, "query");
    held.release();
    try {
      const reusableId = 12;
      await observer.query(`INSERT INTO ${table} VALUES ($1)`, [reusableId]);
      const result = await withLeadDatabaseDeadline<number>(
        pool,
        performance.now() + 1500,
        () => Promise.reject(new Error("Unexpected provisioning")),
        async (db) => {
          const [row] = await db
            .select({ id: sql<number>`id` })
            .from(sql`${relation}`)
            .where(sql`id = ${reusableId}`);
          return row?.id;
        },
      );
      expect(result).toBe(reusableId);
      expect(query).toHaveBeenCalledTimes(1);
      expect(pool.idleCount).toBe(1);
    } finally {
      query.mockRestore();
      await pool.end();
    }
  });

  it("holds the same checkout and commits only when reuse misses", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const held = await pool.connect();
    const query = spyOn(held, "query");
    held.release();
    try {
      const checkout = spyOn(pool, "connect");
      const result = await withLeadDatabaseDeadline<number>(
        pool,
        performance.now() + 1500,
        async (db) => {
          await db.execute(sql`INSERT INTO ${relation} VALUES (6)`);
          return 6;
        },
        async (db) => {
          const [row] = await db
            .select({ id: sql<number>`id` })
            .from(sql`${relation}`)
            .where(sql`id = 6`);
          return row?.id;
        },
      );
      expect(result).toBe(6);
      expect(checkout).toHaveBeenCalledTimes(1);
      expect(query).toHaveBeenCalledTimes(4);
      const inserted = await observer.query(`SELECT id FROM ${table} WHERE id = 6`);
      expect(inserted.rowCount).toBe(1);
    } finally {
      query.mockRestore();
      await pool.end();
    }
  });

  it("bounds a read-only SELECT and releases pool capacity", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    try {
      // Exercise the query deadline without spending its budget opening a socket.
      await pool.query("SELECT 1");
      const start = performance.now();
      const failure = await withLeadLookupDeadline(
        pool,
        start + 150,
        (db) =>
          db
            .select({ value: sql`pg_sleep(2)` })
            .from(sql`(VALUES (1)) AS fixture(id)`),
      ).catch((error: Error) => error);
      expect(failure).toBeInstanceOf(GuestLeadDatabaseDeadlineError);
      if (failure instanceof GuestLeadDatabaseDeadlineError) {
        expect(failure.message).toBe("Guest lead database deadline exceeded");
        expect(failure.phase).toBe("lookup");
        expect(failure.evidence?.lookupSocketProgress?.bytesRead).toBe(0);
        expect(
          failure.evidence?.lookupSocketProgress?.bytesWritten ?? 0,
        ).toBeGreaterThan(0);
      }
      expect(performance.now() - start).toBeLessThan(1500);
      await pool.query("SELECT 1");
      expect(pool.idleCount).toBe(1);
    } finally {
      await pool.end();
    }
  });

  it("sets transaction-local server limits and commits successful work", async () => {
    const pool = new Pool({ connectionString });
    try {
      const result = await withLeadDatabaseDeadline(
        pool,
        performance.now() + 1500,
        async (db) => {
          const settings = await db.execute<{
            lock: number;
            statement: number;
          }>(sql`
          SELECT setting::int AS lock,
            (SELECT setting::int FROM pg_settings WHERE name = 'statement_timeout') AS statement
          FROM pg_settings WHERE name = 'lock_timeout'`);
          await db.execute(sql`INSERT INTO ${relation} VALUES (1)`);
          return settings.rows[0];
        },
      );
      expect(result?.lock).toBeGreaterThan(0);
      expect(result?.lock).toBeLessThan(result?.statement ?? 0);
      expect(result?.statement).toBeLessThanOrEqual(1500);
      expect(
        (await observer.query(`SELECT id FROM ${table} WHERE id=1`)).rowCount,
      ).toBe(1);
    } finally {
      await pool.end();
    }
  });

  it("rolls back an earlier write when a subsequent insert blocks on a lock", async () => {
    const pool = new Pool({ connectionString });
    const blocker = await observer.connect();
    try {
      await blocker.query("BEGIN");
      await blocker.query(`INSERT INTO ${table} VALUES (2)`);
      const start = performance.now();
      await expect(
        withLeadDatabaseDeadline(pool, start + 1500, async (db) => {
          await db.execute(sql`INSERT INTO ${relation} VALUES (3)`);
          // Give PostgreSQL a distinct deadline for this lock, so slow setup
          // or an earlier write cannot race its error against the client timer.
          await db.execute(sql`SET LOCAL lock_timeout = '50ms'`);
          await db.execute(sql`INSERT INTO ${relation} VALUES (2)`);
        }),
      ).rejects.toMatchObject({ cause: { code: "55P03" } });
      expect(performance.now() - start).toBeLessThan(1500);
      await blocker.query("ROLLBACK");
      expect(
        (await blocker.query(`SELECT id FROM ${table} WHERE id IN (2, 3)`))
          .rowCount,
      ).toBe(0);
      await pool.query("SELECT 1");
    } finally {
      await blocker.query("ROLLBACK");
      blocker.release();
      await pool.end();
    }
  });

  it("cancels a slow statement before the client deadline", async () => {
    const pool = new Pool({ connectionString });
    try {
      const start = performance.now();
      await expect(
        withLeadDatabaseDeadline(pool, start + 400, async (db) => {
          // Keep the database cancellation separate from the client timer,
          // as in the lock timeout test. The setup test checks the default.
          await db.execute(sql`SET LOCAL statement_timeout = '50ms'`);
          await db.execute(sql`SELECT pg_sleep(2)`);
        }),
      ).rejects.toMatchObject({ cause: { code: "57014" } });
      expect(performance.now() - start).toBeLessThan(1500);
      await pool.query("SELECT 1");
    } finally {
      await pool.end();
    }
  });

  it("discards the client and rolls back the insert when an upstream reply never arrives", async () => {
    const target = new URL(connectionString);
    const sockets = new Set<Socket>();
    let dropReplies = false;
    const proxy = createServer((downstream) => {
      const upstream = connect(Number(target.port) || 5432, target.hostname);
      sockets.add(downstream);
      sockets.add(upstream);
      downstream.pipe(upstream);
      upstream.on("data", (data: Buffer) => {
        if (!dropReplies) {
          downstream.write(data);
        }
      });
      const close = (): void => {
        downstream.destroy();
        upstream.destroy();
      };
      downstream.on("close", close).on("error", close);
      upstream.on("close", close).on("error", close);
    });
    const pool = await new Promise<Pool>((resolve, reject) => {
      proxy.once("error", reject);
      proxy.listen(0, "127.0.0.1", () => {
        const address = proxy.address();
        if (!address || typeof address === "string") {
          reject(new Error("TCP fixture unavailable"));
          return;
        }
        const proxied = new URL(target);
        proxied.hostname = "127.0.0.1";
        proxied.port = String(address.port);
        resolve(
          new Pool({
            connectionString: proxied.href,
            max: 1,
            connectionTimeoutMillis: 950,
            query_timeout: 950,
          }),
        );
      });
    });
    try {
      const start = performance.now();
      await expect(
        withLeadDatabaseDeadline(pool, start + 400, async (db) => {
          await db.execute(sql`INSERT INTO ${relation} VALUES (4)`);
          dropReplies = true;
          await db.execute(sql`SELECT 1`);
        }),
      ).rejects.toMatchObject({
        message: "Guest lead database deadline exceeded",
        phase: "provision",
        evidence: {
          backendProcessId: expect.any(Number),
          commitAcknowledgement: "not-started",
          timerOverrunMs: expect.any(Number),
          completedPhases: [
            { phase: "checkout", elapsedMs: expect.any(Number) },
            {
              phase: "begin",
              elapsedMs: expect.any(Number),
              socketProgress: {
                bytesRead: expect.any(Number),
                bytesWritten: expect.any(Number),
              },
            },
          ],
        },
      });
      expect(dropReplies).toBe(true);
      expect(performance.now() - start).toBeLessThan(1500);
      dropReplies = false;
      await pool.query("SELECT 1");
      expect(
        (await observer.query(`SELECT id FROM ${table} WHERE id=4`)).rowCount,
      ).toBe(0);
      expect(pool.idleCount).toBe(1);
    } finally {
      for (const socket of sockets) {
        socket.destroy();
      }
      await pool.end();
      await new Promise<void>((resolve) => {
        proxy.close(() => resolve());
      });
    }
  });

  it("rejects with GuestLeadDatabaseDeadlineError and marks isExpired when the deadline fires before a follow-up step", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    const resumeWork = Promise.withResolvers<void>();
    const workFinished = Promise.withResolvers<void>();
    let workPaused = false;
    let followUpRan = false;
    let expiredObserved = false;
    let closedClientError: Error | null = null;
    try {
      await pool.query("SELECT 1");
      const failure = await withLeadDatabaseDeadline(
        pool,
        performance.now() + GUEST_LEAD_DB_BUDGET_MS,
        async (db, setStep, isExpired) => {
          try {
            setStep("insert-guest");
            await db.execute(sql`SELECT 1`);
            workPaused = true;
            await resumeWork.promise;
            setStep("link-guest-pool");
            expiredObserved = isExpired();
            if (expiredObserved) {
              return "expired";
            }
            followUpRan = true;
            try {
              await db.execute(sql`SELECT 1`);
            } catch (error) {
              closedClientError = error instanceof Error ? error : null;
              throw error;
            }
            return "linked";
          } finally {
            workFinished.resolve();
          }
        },
      ).catch((error: Error) => error);
      expect(failure).toBeInstanceOf(GuestLeadDatabaseDeadlineError);
      expect(failure).toMatchObject({
        message: "Guest lead database deadline exceeded",
        phase: "insert-guest",
      });
      expect(workPaused).toBe(true);
      resumeWork.resolve();
      await workFinished.promise;
      expect(expiredObserved).toBe(true);
      expect(followUpRan).toBe(false);
      expect(closedClientError).toBeNull();
    } finally {
      resumeWork.resolve();
      if (workPaused) {
        await workFinished.promise;
      }
      await pool.end();
    }
  });

  it("sets synchronous_commit locally off only inside the guest lead provisioning transaction", async () => {
    const pool = new Pool({ connectionString, max: 1 });
    try {
      const before = await pool.query<{ synchronous_commit: string }>(
        "SHOW synchronous_commit",
      );
      const inside = await withLeadDatabaseDeadline(
        pool,
        performance.now() + 1500,
        async (db) => {
          const res = await db.execute(sql`SHOW synchronous_commit`);
          const first = res.rows[0];
          return first &&
            "synchronous_commit" in first &&
            typeof first["synchronous_commit"] === "string"
            ? first["synchronous_commit"]
            : null;
        },
      );
      const after = await pool.query<{ synchronous_commit: string }>(
        "SHOW synchronous_commit",
      );
      expect(inside).toBe("off");
      expect(after.rows[0]?.synchronous_commit).toBe(
        before.rows[0]?.synchronous_commit,
      );
    } finally {
      await pool.end();
    }
  });
});
