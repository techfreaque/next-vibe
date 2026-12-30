import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "bun:test";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { z } from "zod";

import {
  describePgStatement,
  enablePgResultDiagnostics,
  largePgDispatchesDuring,
  pgCancellationEvidence,
  pgDiagnosticQueryLogger,
  summarizePgResultDecodes,
} from "./pg-result-diagnostics";
import { startPgliteServer } from "./pglite-server";
import { createStandardPool, describePgPoolCheckouts } from "./pool";
import { pgDispatchLogger } from "./recent-dispatches";

it("attributes decoded results and pool checkouts without recording query values", async () => {
  const pg = new PGlite();
  await pg.exec(`
    CREATE TABLE cron_tasks (id int, metadata text);
    INSERT INTO cron_tasks
      SELECT id, 'fixture-row-value' FROM generate_series(1, 5000) AS id;
    CREATE FUNCTION cancel_fixture() RETURNS int LANGUAGE plpgsql AS $$
    BEGIN
      RAISE EXCEPTION 'canceling statement due to statement timeout' USING ERRCODE = '57014';
    END;
    $$;
  `);
  const server = startPgliteServer(pg, { port: 0 });
  await new Promise<void>((resolve) => {
    server.once("listening", resolve);
  });
  const address = server.address();
  const port = address && typeof address === "object" ? address.port : 0;
  const pool = createStandardPool({
    connectionString: `postgres://postgres@127.0.0.1:${String(port)}/postgres`,
    max: 1,
    statementTimeoutMs: 0,
  });
  try {
    enablePgResultDiagnostics();
    const db = drizzle(pool, { logger: pgDiagnosticQueryLogger });
    const startedAt = Date.now();
    const response = await db.execute(
      sql`SELECT id, metadata, 'from error_logs fixture-sql-literal'::text AS fixture FROM cron_tasks`,
    );
    expect(response.rowCount).toBe(5_000);
    const summary = summarizePgResultDecodes(startedAt, Date.now());
    expect(summary).toHaveLength(1);
    const decoded = summary?.[0];
    expect(decoded).toMatchObject({
      queryName: "SELECT cron_tasks",
      columnCount: 3,
      payloadColumns: ["metadata"],
      rowCount: 5_000,
      complete: true,
    });
    const shape = z.object({
      queryId: z.string().regex(/^[0-9a-f]{16}$/),
      relationOids: z.array(z.number()).length(1),
      decodedPacketBytes: z.number(),
    });
    expect(shape.safeParse(decoded).success).toBe(true);
    expect(JSON.stringify(summary)).not.toContain("fixture-sql-literal");
    expect(JSON.stringify(summary)).not.toContain("fixture-row-value");
    expect(
      summarizePgResultDecodes(startedAt - 500, startedAt - 1),
    ).toBeUndefined();

    const client = await pool.connect();
    try {
      const idleCheckouts = describePgPoolCheckouts(pool);
      expect(idleCheckouts).toHaveLength(1);
      expect(idleCheckouts?.[0]?.query).toBeNull();
      expect(typeof idleCheckouts?.[0]?.heldMs).toBe("number");
      const statement = "SELECT id FROM cron_tasks WHERE metadata = $1";
      pgDiagnosticQueryLogger.logQuery(statement, { length: 1 });
      const reading = client.query(statement, ["fixture-row-value"]);
      const [checkout] = describePgPoolCheckouts(pool) ?? [];
      try {
        expect(typeof checkout?.heldMs).toBe("number");
        expect(checkout?.query).toBe("SELECT cron_tasks");
        expect(checkout?.queryId ?? "").toMatch(/^[0-9a-f]{16}$/);
        expect(checkout?.queryCaller ?? "").toMatch(
          /^src\/vibe\/database\/pg-result-diagnostics\.test\.ts:\d+:\d+$/,
        );
        expect(JSON.stringify(checkout)).not.toContain("fixture-row-value");
      } finally {
        await reading;
      }
      const anotherRead = client.query(statement, ["other-fixture-value"]);
      try {
        const [nextCheckout] = describePgPoolCheckouts(pool) ?? [];
        expect(nextCheckout?.queryId).toBe(checkout?.queryId);
        expect(JSON.stringify(nextCheckout)).not.toContain(
          "other-fixture-value",
        );
      } finally {
        await anotherRead;
      }
    } finally {
      client.release();
    }
    expect(describePgPoolCheckouts(pool)).toEqual([]);
    const canceled = await db
      .execute(sql`SELECT cancel_fixture(), ${"private-cancel-param"}::text FROM cron_tasks LIMIT 1`)
      .catch((failure: Error) => failure);
    expect(canceled).toBeInstanceOf(Error);
    const cancellation =
      canceled instanceof Error ? pgCancellationEvidence(canceled) : undefined;
    expect(cancellation).toMatchObject({
      pgCanceledQuery: "SELECT cron_tasks",
      pgCanceledQueryId: expect.stringMatching(/^[0-9a-f]{16}$/),
      pgCancellationReason: "statement-timeout",
    });
    expect(JSON.stringify(cancellation)).not.toContain("private-cancel-param");
    const laterFailure = await db
      .execute(sql`SELECT missing_column FROM cron_tasks`)
      .catch((failure: Error) => failure);
    expect(laterFailure).toBeInstanceOf(Error);
    expect(laterFailure instanceof Error && pgCancellationEvidence(laterFailure)).toBeUndefined();
    expect((await db.execute(sql`SELECT 1`)).rowCount).toBe(1);
  } finally {
    await pool.end();
    server.close();
    await pg.close();
  }
});

it("labels AI history, remote capability, and dataflow queries without leaking arbitrary comments", () => {
  expect(
    describePgStatement(
      `/* ai-ancestor-branch */ WITH RECURSIVE ancestors AS (SELECT id FROM chat_messages /* user comment */) SELECT * FROM ancestors`,
    ),
  ).toBe("WITH chat_messages ai-ancestor-branch");
  expect(
    describePgStatement(
      `SELECT /* remote-capability-check */ capabilities IS NOT NULL FROM remote_connections`,
    ),
  ).toBe("SELECT remote_connections remote-capability-check");
  expect(
    describePgStatement(
      `SELECT /* remote-capabilities-names */ array_agg(elem->>'toolName') FROM remote_connections`,
    ),
  ).toBe("SELECT remote_connections remote-capabilities-names");
  expect(
    describePgStatement(
      `SELECT /* remote-capabilities-filter */ jsonb_agg(elem) FROM remote_connections`,
    ),
  ).toBe("SELECT remote_connections remote-capabilities-filter");
  expect(
    describePgStatement(
      `SELECT id FROM pipeline_runs JOIN pipeline_graphs ON pipeline_graphs.id = pipeline_runs.graph_id`,
    ),
  ).toBe("SELECT pipeline_runs pipeline_graphs");
  expect(
    describePgStatement(
      `SELECT id FROM geo_ip_databases UNION SELECT id FROM finance_provider_snapshots`,
    ),
  ).toBe("SELECT geo_ip_databases finance_provider_snapshots");
  expect(
    describePgStatement("/* credit-guest-pool */ SELECT id FROM leads"),
  ).toBe("SELECT leads credit-guest-pool");
});

it("identifies large statement dispatches inside the timer interval without SQL or values", () => {
  enablePgResultDiagnostics();
  const start = Date.now();
  const statement = "UPDATE leads SET metadata = 'fixture-private-value'";
  pgDiagnosticQueryLogger.logQuery(statement, { length: 2 });
  pgDiagnosticQueryLogger.logQuery(statement, { length: 350 });
  const dispatches = largePgDispatchesDuring(start, Date.now());
  expect(dispatches).toEqual([
    expect.objectContaining({
      queryName: "UPDATE leads",
      parameterCount: 350,
      sqlChars: statement.length,
    }),
  ]);
  expect(JSON.stringify(dispatches)).not.toContain("fixture-private-value");
  expect(largePgDispatchesDuring(start - 1, start - 1)).toBeUndefined();
});

it("keeps sizable renderer dispatches without retaining their SQL or enabling result decoding", () => {
  const previous = globalThis.__vibePgDecodeDiagnostics;
  globalThis.__vibePgDecodeDiagnostics = undefined;
  try {
    enablePgResultDiagnostics({ dispatchOnly: true });
    const startedAt = Date.now();
    pgDispatchLogger.logQuery("SELECT 1", { length: 1 });
    const statement = "UPDATE leads SET metadata = 'fixture-renderer-value'";
    pgDispatchLogger.logQuery(statement, { length: 30 });
    const endedAt = Date.now();

    const dispatches = largePgDispatchesDuring(startedAt, endedAt);
    expect(dispatches).toEqual([
      expect.objectContaining({
        queryName: "UPDATE leads",
        parameterCount: 30,
        sqlChars: statement.length,
      }),
    ]);
    expect(JSON.stringify(dispatches)).not.toContain("fixture-renderer-value");
    expect(summarizePgResultDecodes(startedAt, endedAt)).toBeUndefined();
  } finally {
    globalThis.__vibePgDecodeDiagnostics = previous;
  }
});
