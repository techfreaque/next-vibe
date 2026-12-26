/**
 * Which journaled migrations a database has not applied.
 *
 * drizzle's own migrator compares only timestamps: an entry older than the
 * newest applied one is skipped without a word. That happens whenever two
 * migrations generated in parallel ship in the other order. Everything here
 * matches entries to applied rows by identity instead.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { sql } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { z } from "zod";

/** Keep in sync with drizzle.config.ts. */
export const MIGRATIONS_TABLE = "__drizzle_migrations__" as const;

const migrationJournalSchema = z.object({
  version: z.string(),
  dialect: z.string(),
  entries: z.array(
    z.object({
      idx: z.number(),
      version: z.string(),
      when: z.number(),
      tag: z.string().min(1),
      breakpoints: z.boolean(),
    }),
  ),
});

export type MigrationJournal = z.infer<typeof migrationJournalSchema>;

export interface JournaledMigration {
  tag: string;
  hash: string;
  folderMillis: number;
  sql: string[];
}

export interface AppliedMigrationRow {
  hash: string;
  createdAt: number;
}

export function parseMigrationJournal(journalJson: string): MigrationJournal {
  return migrationJournalSchema.parse(JSON.parse(journalJson));
}

/** Every journaled migration, in journal order. */
export function readJournaledMigrations(
  migrationsFolder: string,
): JournaledMigration[] {
  const journal = parseMigrationJournal(
    readFileSync(join(migrationsFolder, "meta", "_journal.json"), "utf8"),
  );
  // drizzle returns one item per journal entry, in the same order.
  return readMigrationFiles({ migrationsFolder }).map((migration, index) => ({
    tag: journal.entries[index].tag,
    hash: migration.hash,
    folderMillis: migration.folderMillis,
    sql: migration.sql,
  }));
}

export interface MigrationMatch<T> {
  /** Journal entries without an applied row. */
  missing: T[];
  /** Applied rows without a journal entry: another release applied them. */
  unknown: AppliedMigrationRow[];
}

/**
 * Pairs journal entries with applied rows. Each row proves one entry, matched
 * from the strongest identity to the weakest:
 * 1. content hash, which survives a re-dated entry;
 * 2. tag, which early databases stored in the hash column;
 * 3. timestamp, for a file edited after it was applied.
 */
export function matchMigrations<
  T extends Pick<JournaledMigration, "tag" | "hash" | "folderMillis">,
>(
  migrations: readonly T[],
  applied: readonly AppliedMigrationRow[],
): MigrationMatch<T> {
  const matchers: ((migration: T, row: AppliedMigrationRow) => boolean)[] = [
    (migration, row): boolean => row.hash === migration.hash,
    (migration, row): boolean => row.hash === migration.tag,
    (migration, row): boolean => row.createdAt === migration.folderMillis,
  ];
  let rows = [...applied];
  let missing = [...migrations];
  for (const matches of matchers) {
    missing = missing.filter((migration) => {
      const index = rows.findIndex((row) => matches(migration, row));
      if (index === -1) {
        return true;
      }
      rows = rows.toSpliced(index, 1);
      return false;
    });
  }
  return { missing, unknown: rows };
}

/** Journal entries the database has not applied. */
export function findUnappliedMigrations<
  T extends Pick<JournaledMigration, "tag" | "hash" | "folderMillis">,
>(migrations: readonly T[], applied: readonly AppliedMigrationRow[]): T[] {
  return matchMigrations(migrations, applied).missing;
}

export interface AppliedMigrations {
  /** Tags applied by this run, in order. */
  applied: string[];
  /** The part of `applied` that is older than what the database already had. */
  late: string[];
}

/**
 * Apply every missing migration in journal order, in one transaction: a
 * failure leaves neither schema changes nor journal rows behind.
 */
export async function applyMissingMigrations(
  db: NodePgDatabase,
  migrations: readonly JournaledMigration[],
): Promise<AppliedMigrations> {
  const table = sql`${sql.identifier("public")}.${sql.identifier(MIGRATIONS_TABLE)}`;
  return db.transaction(async (tx) => {
    // The missing set is read under the lock, so parallel runs cannot both
    // apply the same entry.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(864122, 2)`);
    await tx.execute(
      sql`CREATE TABLE IF NOT EXISTS ${table} (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)`,
    );
    const { rows } = await tx.execute<{ hash: string; created_at: string }>(
      sql`SELECT hash, created_at FROM ${table}`,
    );
    const appliedRows = rows.map((row) => ({
      hash: row.hash,
      createdAt: Number(row.created_at),
    }));
    const newest = Math.max(0, ...appliedRows.map((row) => row.createdAt));
    const missing = findUnappliedMigrations(migrations, appliedRows);
    for (const migration of missing) {
      for (const statement of migration.sql) {
        await tx.execute(sql.raw(statement));
      }
      await tx.execute(
        sql`INSERT INTO ${table} (hash, created_at) VALUES (${migration.hash}, ${migration.folderMillis})`,
      );
    }
    return {
      applied: missing.map((migration) => migration.tag),
      late: missing
        .filter((migration) => migration.folderMillis <= newest)
        .map((migration) => migration.tag),
    };
  });
}

/**
 * The journal with every entry that `before` did not have dated after all
 * others. drizzle-kit stamps the wall clock, which can lie behind an entry
 * dated by hand or generated by a machine with a faster clock. Returns null
 * when the order is already right.
 */
export function dateNewEntriesLast(
  before: MigrationJournal,
  after: MigrationJournal,
): MigrationJournal | null {
  const known = new Set(before.entries.map((entry) => entry.tag));
  let newest = Math.max(
    0,
    ...after.entries
      .filter((entry) => known.has(entry.tag))
      .map((entry) => entry.when),
  );
  let changed = false;
  const entries = after.entries.map((entry) => {
    if (known.has(entry.tag)) {
      return entry;
    }
    const when = Math.max(entry.when, newest + 1);
    changed ||= when !== entry.when;
    newest = when;
    return { ...entry, when };
  });
  return changed ? { ...after, entries } : null;
}
