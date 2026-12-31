import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { setDefaultTimeout } from "bun:test";

import { readJournaledMigrations } from "../../../database/migrate/journal";
import {
  migratePglite,
  pgliteMigrationSql,
} from "../../../database/migrate/pglite";

// All migrations take about 5 seconds, Bun's default limit, and longer under load.
// This covers the hooks and tests of every file that uses this helper.
setDefaultTimeout(60_000);

let snapshot: Promise<Blob> | undefined;

const migrationsDir = join(process.cwd(), "drizzle");

export async function migrateTestDatabase(
  pg: PGlite,
  before?: string,
): Promise<number> {
  return await migratePglite(
    {
      query: (sql, params) => pg.query(sql, params),
      exec: async (sql) => {
        await pg.exec(sql);
      },
    },
    migrationsDir,
    before ? `${before}.sql` : undefined,
  );
}

/** Read the PGlite version of a migration for a test of a particular historical state. */
export async function readTestMigration(tag: string): Promise<string> {
  return pgliteMigrationSql(
    await readFile(join(migrationsDir, `${tag}.sql`), "utf8"),
  );
}

export function readTestMigrations(): string[] {
  return readJournaledMigrations(migrationsDir).map(({ sql }) =>
    pgliteMigrationSql(sql.join("--> statement-breakpoint")),
  );
}

export async function applyTestMigrations(
  pg: Pick<PGlite, "exec">,
  ...tags: string[]
): Promise<void> {
  for (const tag of tags) {
    await pg.exec(await readTestMigration(tag));
  }
}

/** Replay only the statements exercised by a test with historical prerequisites. */
export async function applyTestMigrationStatements(
  pg: PGlite,
  tag: string,
  include: (statement: string) => boolean,
): Promise<void> {
  const migration = await readTestMigration(tag);
  for (const statement of migration
    .split("--> statement-breakpoint")
    .filter(include)) {
    await pg.exec(statement);
  }
}

export async function buildTestDatabaseSnapshot(): Promise<Blob> {
  const pg = new PGlite();
  try {
    await migrateTestDatabase(pg);
    return await pg.dumpDataDir("none");
  } finally {
    await pg.close();
  }
}

/**
 * Open an empty app database with its own writable copy of the migrated schema,
 * in memory or in `dataDir` when another process opens it later.
 */
export async function createTestDatabase(dataDir?: string): Promise<PGlite> {
  const sharedSnapshot = process.env.VIBE_TEST_DATABASE_SNAPSHOT;
  snapshot ??= sharedSnapshot
    ? Promise.resolve(Bun.file(sharedSnapshot))
    : buildTestDatabaseSnapshot();
  return await PGlite.create({ dataDir, loadDataDir: await snapshot });
}
