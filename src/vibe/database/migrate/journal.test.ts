import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { setTimeout as sleep } from "node:timers/promises";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { createLogger } from "../../logger/create-logger";
import type { LoggerMetadata } from "../../logger/types";
import { databaseEnv } from "../env";
import { blockingDdl, breaksVersionBefore, pgliteIndexDdl } from "./ddl";
import {
  applyMissingMigrations,
  BlockedMigrationsError,
  dateNewEntriesLast,
  type MigrationJournal,
  newMigrationProblems,
  readJournaledMigrations,
} from "./journal";
import {
  MigrationLockRetriesExhausted,
  runPostgresMigrations,
} from "./lock-retry";
import {
  matchMigrations,
  planMigrations,
  type JournaledMigration,
} from "./match";

const migration = (
  tag: string,
  folderMillis: number,
  sql: string[] = [],
): JournaledMigration => ({
  tag,
  hash: `hash-${tag}`,
  folderMillis,
  sql,
});

const journal = (...entries: [string, number][]): MigrationJournal => ({
  version: "7",
  dialect: "postgresql",
  entries: entries.map(([tag, when], idx) => ({
    idx,
    version: "7",
    when,
    tag,
    breakpoints: true,
  })),
});

describe("matchMigrations", () => {
  const all = [migration("a", 100), migration("b", 200), migration("c", 300)];

  it("finds an entry older than the newest applied one", () => {
    expect(
      matchMigrations(all, [
        { hash: "hash-a", createdAt: 100 },
        { hash: "hash-c", createdAt: 300 },
      ]).missing.map(({ tag }) => tag),
    ).toEqual(["b"]);
  });

  it("knows an applied entry by tag, by timestamp after an edit, and by hash after re-dating", () => {
    expect(
      matchMigrations(all, [
        { hash: "a", createdAt: 999 },
        { hash: "hash-before-the-edit", createdAt: 200 },
        { hash: "hash-c", createdAt: 5 },
      ]).missing,
    ).toEqual([]);
  });

  it("does not let one row prove two entries", () => {
    // c was applied at 200 and re-dated; b now carries that timestamp.
    expect(
      matchMigrations(all, [
        { hash: "hash-a", createdAt: 100 },
        { hash: "hash-c", createdAt: 200 },
      ]).missing.map(({ tag }) => tag),
    ).toEqual(["b"]);
  });

  it("requires everything on an empty database and ignores unknown rows", () => {
    expect(matchMigrations(all, []).missing).toHaveLength(3);
    expect(
      matchMigrations(all, [{ hash: "newer", createdAt: 900 }]).missing,
    ).toHaveLength(3);
  });

  it("allows a fresh database and an older candidate with newer applied rows", () => {
    expect(planMigrations(all, []).orderErrors).toEqual([]);
    const applied = all.map(({ hash, folderMillis }) => ({
      hash,
      createdAt: folderMillis,
    }));
    expect(planMigrations(all.slice(0, 2), applied)).toMatchObject({
      missing: [],
      orderErrors: [],
    });
  });

  it("blocks pending entries behind the database or each other", () => {
    expect(
      planMigrations(all, [{ hash: "hash-c", createdAt: 300 }]).orderErrors,
    ).toHaveLength(2);
    expect(planMigrations([all[1], all[0], all[2]], []).orderErrors).toEqual([
      "drizzle/a.sql (100) must be dated after 200.",
    ]);
  });

  it("reads this repository's journal with every tag on its own file", () => {
    const migrations = readJournaledMigrations("./drizzle");
    expect(migrations.length).toBeGreaterThan(300);
    expect(migrations[0]?.tag).toBe("20251107191741_groovy_misty_knight");
    expect(new Set(migrations.map(({ hash }) => hash)).size).toBe(
      migrations.length,
    );
  });
});

describe("dateNewEntriesLast", () => {
  it("moves new entries past one dated in the future", () => {
    const before = journal(["a", 100], ["b", 5000]);
    const after = journal(["a", 100], ["b", 5000], ["c", 300], ["d", 301]);
    expect(
      dateNewEntriesLast(before, after)?.entries.map(({ when }) => when),
    ).toEqual([100, 5000, 5001, 5002]);
  });

  it("leaves a journal in order alone", () => {
    const before = journal(["a", 100]);
    expect(dateNewEntriesLast(before, before)).toBeNull();
    expect(
      dateNewEntriesLast(before, journal(["a", 100], ["b", 200])),
    ).toBeNull();
  });
});

describe("the version before keeps running", () => {
  it("names renames, drops, swapped keys and required columns without a default", () => {
    expect(
      breaksVersionBefore(
        [
          'ALTER TABLE "trips" RENAME COLUMN "car_id" TO "vehicle_id";',
          'ALTER TABLE "trips" RENAME TO "drives";',
          'ALTER TABLE "trips" DROP COLUMN "km", ADD COLUMN "way" text NOT NULL;',
          'ALTER TABLE "cars" DROP CONSTRAINT "cars_pkey";',
          'ALTER TABLE "public"."cars" ALTER COLUMN "name" SET NOT NULL;',
          'DROP TABLE "old_cars";',
        ].join("--> statement-breakpoint\n"),
      ),
    ).toEqual([
      'trips: renames (RENAME COLUMN "car_id" TO "vehicle_id")',
      'trips: renames (RENAME TO "drives")',
      'trips: drops a column (DROP COLUMN "km")',
      'trips: adds "way" as NOT NULL without a default',
      'cars: drops a key (DROP CONSTRAINT "cars_pkey")',
      'cars: makes "name" required',
      "old_cars: drops the table",
    ]);
  });

  it("lets additions, wider columns, new tables and a reasoned contract step pass", () => {
    for (const sql of [
      "ALTER TABLE \"cars\" ADD COLUMN \"name\" text DEFAULT 'a, DROP COLUMN b -- c' NOT NULL;",
      'ALTER TABLE "cars" ADD COLUMN "note" text;',
      'ALTER TABLE "cars" ALTER COLUMN "fuel" DROP NOT NULL;',
      'ALTER TABLE "cars" DROP CONSTRAINT "cars_asset_id_assets_id_fk";',
      'ALTER TABLE "cars" RENAME CONSTRAINT "a_fk" TO "b_fk";',
      '-- ALTER TABLE "cars" DROP COLUMN "x";\nSELECT 1;',
      'CREATE TABLE "new" ("id" uuid);--> statement-breakpoint\nALTER TABLE "new" ADD COLUMN "a" text NOT NULL;',
      '-- contract: nothing reads it since r0101c\nALTER TABLE "cars" DROP COLUMN "x";',
    ]) {
      expect(breaksVersionBefore(sql)).toEqual([]);
    }
  });

  // A hit means: docs/patterns/database.md, "The version before must keep running".
  it("holds for every migration since the check exists", () => {
    const tags = readJournaledMigrations("./drizzle").map(({ tag }) => tag);
    const last = tags.indexOf("20270101082920_leave_carried_over");
    expect(last).toBeGreaterThan(0);
    expect(
      newMigrationProblems("./drizzle", new Set(tags.slice(0, last + 1))),
    ).toEqual([]);
  });
});

describe("migration safety", () => {
  it("flags locking statements and permits staged constraints", () => {
    expect(
      blockingDdl(
        '-- SQL comment\nCREATE INDEX "test_idx" ON "public"."test" USING gin (metadata);',
      )?.relation,
    ).toBe('"public"."test"');
    expect(
      blockingDdl(
        "ALTER TABLE test ADD CONSTRAINT test_check CHECK (id > 0) NOT VALID;",
      ),
    ).toBeNull();
    expect(
      blockingDdl(
        "ALTER TABLE test ADD CHECK (id > 0), ADD CHECK (id < 100) NOT VALID;",
      ),
    ).toMatchObject({ relation: "test" });
    expect(
      blockingDdl("ALTER TABLE test VALIDATE CONSTRAINT test_check;"),
    ).toBeNull();
    expect(
      blockingDdl("ALTER TABLE test ADD CONSTRAINT test_check CHECK (id > 0);")
        ?.relation,
    ).toBe("test");
    expect(
      blockingDdl("ALTER TABLE test ALTER COLUMN id SET DATA TYPE bigint;")
        ?.relation,
    ).toBe("test");
  });

  it("creates a btree index on empty embedded PostgreSQL", async () => {
    const pg = new PGlite();
    try {
      await pg.exec("CREATE TABLE test (id integer)");
      await pg.exec(
        pgliteIndexDdl("CREATE INDEX CONCURRENTLY test_idx ON test (id)"),
      );
      expect(
        pgliteIndexDdl(
          "CREATE INDEX CONCURRENTLY test_gin ON test\nUSING gin (id)",
        ),
      ).toBe("");
      expect(
        (
          await pg.query(
            "SELECT 1 FROM pg_indexes WHERE indexname = 'test_idx'",
          )
        ).rows,
      ).toHaveLength(1);
    } finally {
      await pg.close();
    }
  });
});

const isPostgres = /^postgres/.test(databaseEnv.DATABASE_URL);

describe.skipIf(!isPostgres)("applyMissingMigrations", () => {
  const name = `migrate_test_${process.pid}`;
  const admin = new Pool({ connectionString: databaseEnv.DATABASE_URL });
  const url = new URL(databaseEnv.DATABASE_URL);
  url.pathname = `/${name}`;
  let pool: Pool;

  beforeAll(async () => {
    await admin.query(`CREATE DATABASE ${name}`);
    pool = new Pool({
      connectionString: url.toString(),
      application_name: "migration-test-runner",
    });
  });
  afterAll(async () => {
    await pool.end();
    await admin.query(`DROP DATABASE ${name}`);
    await admin.end();
  });

  const a = migration("a", 100, ["CREATE TABLE t (id int)"]);
  const b = migration("b", 200, ["ALTER TABLE t ADD COLUMN late int"]);
  const c = migration("c", 300, ["ALTER TABLE t ADD COLUMN newer int"]);

  it("applies ordered migrations once and refuses a late migration before DDL", async () => {
    const db = drizzle(pool);
    const runs = await Promise.all([
      applyMissingMigrations(db, [a, b, c]),
      applyMissingMigrations(db, [a, b, c]),
    ]);
    expect(runs.flatMap(({ applied }) => applied)).toEqual(["a", "b", "c"]);
    expect(await applyMissingMigrations(db, [a, b])).toEqual({ applied: [] });

    const late = migration("late", 250, ["CREATE TABLE late_arrival (id int)"]);
    const pending = migration("pending", 350, [
      "CREATE TABLE next_in_order (id int)",
    ]);
    await expect(
      applyMissingMigrations(db, [a, b, late, c, pending]),
    ).rejects.toThrow("drizzle/late.sql (250) must be dated after 300.");
    const { rows } = await pool.query(
      "SELECT to_regclass('late_arrival') AS late, to_regclass('next_in_order') AS pending",
    );
    expect(rows).toEqual([{ late: null, pending: null }]);
  });

  it("names new entries whose objects exist without changing the database", async () => {
    const byHand = migration("d1", 310, ["ALTER TABLE t ADD COLUMN late int"]);
    const renamed = migration("d2", 320, [
      "ALTER TABLE t ADD COLUMN newer int",
    ]);
    const pending = migration("d3", 330, [
      "ALTER TABLE t ADD COLUMN pending int",
    ]);
    const run = applyMissingMigrations(drizzle(pool), [
      a,
      b,
      c,
      byHand,
      renamed,
      pending,
    ]);
    await expect(run).rejects.toBeInstanceOf(BlockedMigrationsError);
    await expect(run).rejects.toThrow(/drizzle\/d1.sql[\s\S]*drizzle\/d2.sql/);
    const { rows } = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 't' AND column_name = 'pending'",
    );
    expect(rows).toHaveLength(0);
  });

  it("leaves nothing behind when one statement fails", async () => {
    const good = migration("d", 400, ["CREATE TABLE kept (id int)"]);
    const bad = migration("e", 500, ["ALTER TABLE missing ADD COLUMN x int"]);
    await expect(
      applyMissingMigrations(drizzle(pool), [a, b, c, good, bad]),
    ).rejects.toThrow();
    const { rows } = await pool.query<{ kept: string | null; count: string }>(
      `SELECT to_regclass('public.kept')::text AS kept,
        (SELECT count(*) FROM __drizzle_migrations__) AS count`,
    );
    expect(rows).toEqual([{ kept: null, count: "3" }]);
  });

  const guarded = migration("guarded", 600, [
    "ALTER TABLE t ADD COLUMN after_reader int",
  ]);

  it("adds a trigger while a long read holds the table", async () => {
    const reader = await pool.connect();
    await reader.query("BEGIN");
    await reader.query("SELECT id FROM t");
    try {
      const trigger = migration("trigger", 550, [
        "CREATE FUNCTION keep_row() RETURNS trigger LANGUAGE plpgsql AS 'BEGIN RETURN NEW; END'",
        "CREATE TRIGGER keep_row BEFORE INSERT ON t FOR EACH ROW EXECUTE FUNCTION keep_row()",
      ]);
      expect(
        await runPostgresMigrations(pool, [a, b, c, trigger], {
          ...createLogger(false, "en-US"),
          info: () => undefined,
          warn: () => expect.unreachable("The trigger waited for a reader"),
        }),
      ).toEqual({ applied: ["trigger"] });
      // The next tests know only the entries before this one.
      await pool.query(
        "DELETE FROM __drizzle_migrations__ WHERE created_at = 550",
      );
    } finally {
      await reader.query("ROLLBACK");
      reader.release();
    }
    await pool.query("DROP TRIGGER keep_row ON t; DROP FUNCTION keep_row()");
  });

  it("releases a queued DDL lock within about a second and retries with blocker evidence", async () => {
    const holder = await pool.connect();
    await holder.query("BEGIN");
    await holder.query("SET LOCAL application_name = 'migration-test-reader'");
    await holder.query("SELECT id FROM t");
    const { rows } = await holder.query<{ pid: number }>(
      "SELECT pg_backend_pid() AS pid",
    );
    const holderPid = rows[0].pid;
    const warning = Promise.withResolvers<LoggerMetadata[]>();
    const pending = runPostgresMigrations(pool, [a, b, c, guarded], {
      ...createLogger(false, "en-US"),
      info: () => undefined,
      warn: (_message, ...metadata) => warning.resolve(metadata),
    });
    try {
      let ddlWaiting = false;
      for (let check = 0; check < 75 && !ddlWaiting; check++) {
        const { rows: waiters } = await pool.query<{ waiting: boolean }>(
          `SELECT EXISTS (
             SELECT 1 FROM pg_stat_activity
             WHERE application_name = 'migration-test-runner'
               AND wait_event_type = 'Lock'
               AND $1 = ANY(pg_blocking_pids(pid))
           ) AS waiting`,
          [holderPid],
        );
        ddlWaiting = waiters[0].waiting;
        if (!ddlWaiting) {
          await Bun.sleep(10);
        }
      }
      expect(ddlWaiting).toBe(true);
      const start = performance.now();
      await pool.query("SELECT id FROM t");
      expect(performance.now() - start).toBeLessThan(1_500);
      expect(await warning.promise).toEqual([
        expect.objectContaining({
          attempt: 1,
          databaseCode: "55P03",
          blockers: [
            {
              pid: holderPid,
              applicationName: "migration-test-reader",
              ageMs: expect.any(Number),
            },
          ],
        }),
      ]);
    } finally {
      await holder.query("ROLLBACK");
      holder.release();
      await pending.catch(() => undefined);
    }
    expect(await pending).toEqual({ applied: ["guarded"] });
  }, 8_000);

  it("reports all five attempts and leaves the schema and migration ledger unchanged", async () => {
    await pool.query("CREATE TABLE lock_exhaustion (id int)");
    const holder = await pool.connect();
    await holder.query("BEGIN");
    await holder.query(
      "SET LOCAL application_name = 'migration-test-long-report'",
    );
    await holder.query("SELECT id FROM lock_exhaustion");
    const { rows } = await holder.query<{ pid: number }>(
      "SELECT pg_backend_pid() AS pid",
    );
    const blocked = migration("exhausted", 700, [
      "CREATE TABLE rolled_back_early (id int)",
      "ALTER TABLE lock_exhaustion ADD COLUMN should_not_exist int",
    ]);
    const warnings: LoggerMetadata[][] = [];
    try {
      const result = await runPostgresMigrations(
        pool,
        [a, b, c, guarded, blocked],
        {
          ...createLogger(false, "en-US"),
          info: () => undefined,
          warn: (_message, ...metadata) => {
            warnings.push(metadata);
          },
        },
      ).catch((error: Error) => error);
      expect(result).toBeInstanceOf(MigrationLockRetriesExhausted);
      expect(result).toMatchObject({
        message: expect.stringContaining("after 5 attempts (55P03)"),
        context: {
          attempt: 5,
          databaseCode: "55P03",
          blockerLookupFailed: false,
          blockers: [
            {
              pid: rows[0].pid,
              ageMs: expect.any(Number),
              applicationName: "migration-test-long-report",
            },
          ],
        },
      });
      expect(warnings).toHaveLength(4);
      const state = await pool.query(
        `SELECT to_regclass('public.rolled_back_early') AS created_table,
           EXISTS(SELECT 1 FROM information_schema.columns
                  WHERE table_name = 'lock_exhaustion'
                  AND column_name = 'should_not_exist') AS added_column,
           EXISTS(SELECT 1 FROM __drizzle_migrations__
                  WHERE hash = $1) AS recorded`,
        [blocked.hash],
      );
      expect(state.rows).toEqual([
        { created_table: null, added_column: false, recorded: false },
      ]);
    } finally {
      await holder.query("ROLLBACK");
      holder.release();
    }
  }, 60_000);
});

describe.skipIf(!isPostgres)("concurrent migration index", () => {
  const name = `migrate_index_test_${process.pid}`;
  const admin = new Pool({ connectionString: databaseEnv.DATABASE_URL });
  const url = new URL(databaseEnv.DATABASE_URL);
  url.pathname = `/${name}`;
  let pool: Pool;
  const base = migration("base", 100, ["CREATE TABLE online_build (id int)"]);
  const index = migration("create_index", 200, [
    "CREATE TABLE prerequisite_installed_once (id int)",
    "CREATE INDEX CONCURRENTLY online_build_id_idx ON online_build (id)",
  ]);
  const logger = createLogger(false, "en-US");
  const run = () => runPostgresMigrations(pool, [base, index], logger);

  beforeAll(async () => {
    await admin.query(`CREATE DATABASE ${name}`);
    pool = new Pool({ connectionString: url.toString() });
    await runPostgresMigrations(pool, [base], logger);
  });

  afterAll(async () => {
    await pool.end();
    await admin.query(`DROP DATABASE ${name}`);
    await admin.end();
  });

  it("checks index builds, validating constraints and rewrites on populated tables", async () => {
    await pool.query(
      "INSERT INTO online_build SELECT generate_series(1, 10010)",
    );
    for (const statement of [
      "CREATE INDEX unsafe_idx ON online_build (id)",
      "ALTER TABLE online_build ADD CONSTRAINT unsafe_check CHECK (id > 0)",
      "ALTER TABLE online_build ALTER COLUMN id TYPE bigint",
    ]) {
      await expect(
        runPostgresMigrations(
          pool,
          [base, migration("unsafe", 200, [statement])],
          logger,
        ),
      ).rejects.toThrow("blocking DDL on online_build");
    }
  });

  it("lets writes finish during a build, rebuilds a cancelled index and applies it once", async () => {
    const holder = await pool.connect();
    await holder.query("BEGIN");
    await holder.query("INSERT INTO online_build VALUES (10011)");
    const result = run().then(
      (value) => ({ value }),
      (error: Error) => ({ error }),
    );
    try {
      let builderPid: number | undefined;
      for (let attempt = 0; attempt < 100 && !builderPid; attempt++) {
        const { rows } = await pool.query<{ pid: number }>(
          "SELECT pid FROM pg_stat_progress_create_index WHERE relid = 'online_build'::regclass",
        );
        builderPid = rows[0]?.pid;
        if (!builderPid) {
          await sleep(20);
        }
      }
      if (!builderPid) {
        return expect.unreachable(
          "The concurrent index never reached PostgreSQL",
        );
      }
      const writer = await pool.connect();
      try {
        await writer.query("SET lock_timeout = '500ms'");
        await writer.query("INSERT INTO online_build VALUES (10012)");
      } finally {
        writer.release(true);
      }
      await pool.query("SELECT pg_cancel_backend($1)", [builderPid]);
      expect(await result).toHaveProperty("error");
      const { rows } = await pool.query(
        "SELECT indisvalid FROM pg_index WHERE indexrelid = 'online_build_id_idx'::regclass",
      );
      expect(rows).toEqual([{ indisvalid: false }]);
    } finally {
      await holder.query("ROLLBACK");
      holder.release();
      await result;
    }
    expect(await run()).toEqual({ applied: ["create_index"] });
    expect(await run()).toEqual({ applied: [] });
    expect(
      (
        await pool.query(
          "SELECT indisvalid FROM pg_index WHERE indexrelid = 'online_build_id_idx'::regclass",
        )
      ).rows,
    ).toEqual([{ indisvalid: true }]);
  });

  const waitFor = async (done: () => Promise<boolean>): Promise<void> => {
    for (let check = 0; !(await done()); check++) {
      if (check > 500) {
        return expect.unreachable("The database never reached the state");
      }
      await sleep(20);
    }
  };
  const rowExists = async (query: string): Promise<boolean> =>
    (await pool.query(query)).rows.length > 0;

  it("lets a second run wait for the index of the first instead of failing", async () => {
    const slow = migration("slow_index", 300, [
      "CREATE INDEX CONCURRENTLY slow_build_idx ON online_build (id)",
    ]);
    const both = (): ReturnType<typeof runPostgresMigrations> =>
      runPostgresMigrations(pool, [base, index, slow], logger);
    const holder = await pool.connect();
    await holder.query("BEGIN");
    await holder.query("INSERT INTO online_build VALUES (10013)");
    const first = both();
    let second: ReturnType<typeof both> | undefined;
    try {
      await waitFor(() =>
        rowExists(
          "SELECT 1 FROM pg_stat_progress_create_index WHERE relid = 'online_build'::regclass",
        ),
      );
      second = both();
      // Longer than one lock wait and one deadlock check.
      await sleep(2_500);
    } finally {
      await holder.query("ROLLBACK");
      holder.release();
    }
    expect(await first).toEqual({ applied: ["slow_index"] });
    expect(await second).toEqual({ applied: [] });
  }, 20_000);

  it.each([
    ["a transaction", 400, "SELECT pg_sleep(60) AS died_in_transaction"],
    [
      "an online index",
      500,
      "CREATE INDEX CONCURRENTLY died_build_idx ON online_build ((id + 1))",
    ],
  ])("stops the work and frees the lock when the client dies in %s", async (...[
    kind,
    folderMillis,
    statement,
  ]) => {
    const died = migration(`died_${kind}`, folderMillis, [
      `CREATE TABLE before_${kind.replaceAll(" ", "_")} (id int)`,
      statement,
    ]);
    const all = [base, index, migration("slow_index", 300), died];
    const holder = await pool.connect();
    await holder.query("BEGIN");
    await holder.query("INSERT INTO online_build VALUES (10014)");
    const doomed = new Pool({
      connectionString: url.toString(),
      application_name: "doomed-migration",
    });
    doomed.on("error", () => undefined);
    const sockets: (() => void)[] = [];
    doomed.on("connect", (client) => {
      client.on("error", () => undefined);
      sockets.push(() => client.connection.stream.destroy());
    });
    const failed = runPostgresMigrations(doomed, all, logger).catch(
      (error: Error) => error,
    );
    try {
      await waitFor(() =>
        rowExists(
          `SELECT 1 FROM pg_stat_activity WHERE application_name = 'doomed-migration'
             AND state = 'active' AND query LIKE '%died_%' AND query NOT LIKE 'INSERT%'`,
        ),
      );
      for (const cut of sockets) {
        cut();
      }
      expect(await failed).toBeInstanceOf(Error);
      await waitFor(
        async () =>
          !(await rowExists(
            "SELECT 1 FROM pg_stat_activity WHERE application_name = 'doomed-migration'",
          )),
      );
      expect(
        await rowExists(
          `SELECT 1 FROM pg_locks WHERE locktype = 'advisory' AND classid = 864122
             AND database = (SELECT oid FROM pg_database WHERE datname = current_database())`,
        ),
      ).toBe(false);
      expect(
        await rowExists(
          `SELECT 1 FROM __drizzle_migrations__ WHERE hash = '${died.hash}'`,
        ),
      ).toBe(false);
    } finally {
      await holder.query("ROLLBACK");
      holder.release();
      await doomed.end().catch(() => undefined);
    }
    const retry = { ...died, sql: died.sql.map((s) => s.replace("60", "0")) };
    expect(
      await runPostgresMigrations(pool, [...all.slice(0, 3), retry], logger),
    ).toEqual({ applied: [died.tag] });
  }, 30_000);

  it("keeps each batch of a backfill that commits itself and records it once", async () => {
    await pool.query("CREATE TABLE batched (id int PRIMARY KEY, done boolean)");
    await pool.query("INSERT INTO batched SELECT generate_series(1, 2)");
    const backfill = migration("batched_backfill", 600, [
      `DO $$ BEGIN
         FOR batch IN 1..2 LOOP
           PERFORM pg_sleep(0.3);
           UPDATE batched SET done = true WHERE id = batch;
           COMMIT;
         END LOOP;
       END $$`,
    ]);
    const working = runPostgresMigrations(pool, [base, backfill], logger);
    await waitFor(() => rowExists("SELECT 1 FROM batched WHERE done"));
    expect(
      await rowExists("SELECT 1 FROM batched WHERE id = 2 AND done"),
    ).toBe(false);
    expect(await working).toEqual({ applied: ["batched_backfill"] });
    expect(
      await runPostgresMigrations(pool, [base, backfill], logger),
    ).toEqual({ applied: [] });
    await expect(
      runPostgresMigrations(
        pool,
        [base, migration("mixed", 700, [...backfill.sql, "SELECT 1"])],
        logger,
      ),
    ).rejects.toThrow("must be the only statement");
  });
});
