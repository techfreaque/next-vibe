import { setTimeout } from "node:timers/promises";

import { sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { PoolClient } from "pg";

import type { EndpointLogger } from "../../logger/types";
import { commitsItself, migrationStatements, readIndexDdl } from "./ddl";
import {
  type AppliedMigrations,
  applyMissingMigrations,
  executeMigrationStatements,
  MIGRATIONS_TABLE,
  planPendingMigrations,
} from "./journal";
import type { JournaledMigration } from "./match";

/**
 * Commit the statements the index depends on with the pending build record.
 * On retry, that record prevents a second execution of those statements and
 * establishes that the runner owned the index name before the build started.
 */
async function applyConcurrentIndex(
  db: NodePgDatabase,
  client: PoolClient,
  statementTimeout: string,
  migration: JournaledMigration,
  prefix: readonly string[],
  statement: string,
  index: NonNullable<ReturnType<typeof readIndexDdl>>,
): Promise<void> {
  if (Buffer.byteLength(index.name) > 63) {
    return await Promise.reject(
      new Error(
        `drizzle/${migration.tag}.sql: index name exceeds PostgreSQL's 63-byte limit.`,
      ),
    );
  }
  const target = await db.transaction(async (tx) => {
    await tx.execute(sql`
    CREATE TABLE IF NOT EXISTS public.__drizzle_concurrent_indexes__ (
      migration_hash text PRIMARY KEY, table_oid oid NOT NULL
    )
  `);
    const { rows: pending } = await tx.execute<{ tableOid: string }>(sql`
    SELECT table_oid::text AS "tableOid" FROM public.__drizzle_concurrent_indexes__
    WHERE migration_hash = ${migration.hash}
  `);
    const owner = pending[0];
    if (!owner) {
      await executeMigrationStatements(tx, migration.tag, prefix);
    }
    const { rows } = await tx.execute<{
      tableOid: string;
      schema: string;
      indexOid: string | null;
      sameTable: boolean;
      valid: boolean;
      constraintOwned: boolean;
    }>(sql`
    SELECT t.oid::text AS "tableOid", n.nspname AS schema,
      existing.oid::text AS "indexOid",
      coalesce(i.indrelid = t.oid, false) AS "sameTable",
      coalesce(i.indisvalid AND i.indisready AND i.indislive, false) AS valid,
      EXISTS (SELECT 1 FROM pg_constraint WHERE conindid = existing.oid) AS "constraintOwned"
    FROM pg_class t
    JOIN pg_namespace n ON n.oid = t.relnamespace
    LEFT JOIN pg_class existing ON existing.relnamespace = n.oid AND existing.relname = ${index.name}
    LEFT JOIN pg_index i ON i.indexrelid = existing.oid
    WHERE t.oid = to_regclass(${index.relation}) AND t.relkind = 'r'
  `);
    const selected = rows[0];
    if (!selected) {
      return await Promise.reject(
        new Error(
          `drizzle/${migration.tag}.sql: concurrent index requires an ordinary table: ${index.relation}.`,
        ),
      );
    }
    if (
      (owner && owner.tableOid !== selected.tableOid) ||
      (selected.indexOid &&
        (!owner || !selected.sameTable || selected.constraintOwned))
    ) {
      return await Promise.reject(
        new Error(
          `drizzle/${migration.tag}.sql: ${index.name} conflicts with an existing relation or changed table. Inspect it before resuming the migration.`,
        ),
      );
    }
    if (!owner) {
      await tx.execute(sql`
      INSERT INTO public.__drizzle_concurrent_indexes__ (migration_hash, table_oid)
      VALUES (${migration.hash}, ${selected.tableOid}::oid)
    `);
    }
    return selected;
  });
  if (!target.valid) {
    // An online build may wait for an older snapshot without blocking writes.
    await client.query("SET lock_timeout = 0");
    await client.query("SET statement_timeout = 0");
    try {
      if (target.indexOid) {
        await db.execute(sql`
          DROP INDEX CONCURRENTLY ${sql.identifier(target.schema)}.${sql.identifier(index.name)}
        `);
      }
      await db.execute(sql.raw(statement));
    } finally {
      await client.query("SELECT set_config('statement_timeout', $1, false)", [
        statementTimeout,
      ]);
      await client.query("SET lock_timeout = '1s'");
    }
  }
  await db.transaction(async (tx) => {
    await tx.execute(sql`
      INSERT INTO public.${sql.identifier(MIGRATIONS_TABLE)} (hash, created_at)
      VALUES (${migration.hash}, ${migration.folderMillis})
    `);
    await tx.execute(sql`
      DELETE FROM public.__drizzle_concurrent_indexes__ WHERE migration_hash = ${migration.hash}
    `);
  });
  return undefined;
}

/**
 * Run a backfill that commits its own batches, then record it. A run that
 * breaks off keeps the finished batches, so the statement has to skip them.
 */
async function applyBatchedBackfill(
  db: NodePgDatabase,
  client: PoolClient,
  statementTimeout: string,
  migration: JournaledMigration,
): Promise<void> {
  // The limit counts for the whole block, not for one batch.
  await client.query("SET statement_timeout = 0");
  try {
    for (const statement of migration.sql) {
      await db.execute(sql.raw(statement));
    }
  } finally {
    await client.query("SELECT set_config('statement_timeout', $1, false)", [
      statementTimeout,
    ]);
  }
  await db.execute(sql`
    INSERT INTO public.${sql.identifier(MIGRATIONS_TABLE)} (hash, created_at)
    VALUES (${migration.hash}, ${migration.folderMillis})
  `);
  return undefined;
}

const RUN_LOCK_POLL_MS = 500;

/**
 * Wait for another migration run to end, however long its index takes. Asked
 * again and again instead of waiting inside PostgreSQL: a waiting statement
 * holds a snapshot, a concurrent build waits for that snapshot, and both
 * would stand still until the deadlock check ends one of them.
 */
async function waitForRunLock(
  client: PoolClient,
  logger: EndpointLogger,
): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    const { rows } = await client.query<{ locked: boolean }>(
      "SELECT pg_try_advisory_lock(864122, 2) AS locked",
    );
    if (rows[0]?.locked) {
      return undefined;
    }
    if (attempt === 0) {
      logger.info("Another migration is running, waiting until it is done");
    }
    await setTimeout(RUN_LOCK_POLL_MS);
  }
}

/** Pin the session lock across transactional runs and concurrent indexes.
 * The same advisory key also serializes against the old transaction runner. */
export async function applyPostgresMigrationPlan(
  client: PoolClient,
  migrations: readonly JournaledMigration[],
  logger: EndpointLogger,
): Promise<AppliedMigrations> {
  const db = drizzle(client);
  const oldTimeout = (
    await client.query<{ lock_timeout: string }>("SHOW lock_timeout")
  ).rows[0].lock_timeout;
  const statementTimeout = (
    await client.query<{ statement_timeout: string }>("SHOW statement_timeout")
  ).rows[0].statement_timeout;
  await client.query("SET lock_timeout = '1s'");
  let locked = false;
  try {
    await waitForRunLock(client, logger);
    locked = true;
    const { missing, orderErrors } = await planPendingMigrations(
      db,
      migrations,
    );
    if (orderErrors.length) {
      return await Promise.reject(
        new Error(
          `Migration order is invalid. No migrations were run.\n${orderErrors.join("\n")}`,
        ),
      );
    }
    const concurrent = missing.flatMap((migration) => {
      const statements = migration.sql.flatMap(migrationStatements);
      return statements.flatMap((statement, position) => {
        const index = readIndexDdl(statement);
        return index?.concurrent
          ? [
              {
                migration,
                prefix: statements.slice(0, position),
                statement,
                index,
                last: position === statements.length - 1,
              },
            ]
          : [];
      });
    });
    const mixed = concurrent.find(({ last }) => !last);
    if (mixed) {
      return await Promise.reject(
        new Error(
          `drizzle/${mixed.migration.tag}.sql: CREATE INDEX CONCURRENTLY must be the last statement and the only concurrent index in its migration.`,
        ),
      );
    }
    const batched = missing.filter((migration) =>
      migration.sql.some(commitsItself),
    );
    const shared = batched.find(({ sql: parts }) => parts.length > 1);
    if (shared) {
      return await Promise.reject(
        new Error(
          `drizzle/${shared.tag}.sql: a DO block that commits must be the only statement in its migration.`,
        ),
      );
    }
    const applied: string[] = [];
    // Ordinary migrations retain their transaction up to each one that cannot
    // run inside it.
    for (const migration of missing) {
      const build = concurrent.find((entry) => entry.migration === migration);
      if (!build && !batched.includes(migration)) {
        continue;
      }
      const before = migrations.findIndex(({ tag }) => tag === migration.tag);
      const batch = await applyMissingMigrations(
        db,
        migrations.slice(0, before),
      );
      applied.push(...batch.applied);
      if (build) {
        await applyConcurrentIndex(
          db,
          client,
          statementTimeout,
          migration,
          build.prefix,
          build.statement,
          build.index,
        );
      } else {
        await applyBatchedBackfill(db, client, statementTimeout, migration);
      }
      applied.push(migration.tag);
    }
    const remaining = await applyMissingMigrations(db, migrations);
    return { applied: [...applied, ...remaining.applied] };
  } finally {
    if (locked) {
      await client.query("SELECT pg_advisory_unlock(864122, 2)");
    }
    await client.query("SELECT set_config('lock_timeout', $1, false)", [
      oldTimeout,
    ]);
  }
}
