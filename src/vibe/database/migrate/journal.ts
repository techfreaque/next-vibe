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

import { parseError } from "../../core/utils/parse-error";
import { blockingDdl, breaksVersionBefore, migrationStatements } from "./ddl";
import {
  type AppliedMigrationRow,
  type JournaledMigration,
  planMigrations,
} from "./match";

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

export interface AppliedMigrations {
  /** Tags applied by this run, in order. */
  applied: string[];
}

/** What a statement answers when its object is already there. */
const ALREADY_THERE = new Set([
  "42701", // duplicate column
  "42P06", // duplicate schema
  "42P07", // duplicate table or index
  "42710", // duplicate object (constraint, type, ...)
  "42723", // duplicate function
]);

/** Lock contention: the caller retries the whole run. */
const RETRYABLE = new Set(["55P03", "40P01"]);

export interface BlockedMigration extends Omit<JournaledMigration, "sql"> {
  /** What the database answered. */
  reason: string;
}

/**
 * PostgreSQL's code for a failed statement. Read here and not through
 * error-diagnostics: that module opens the server-only connection pool, and
 * this one also runs in deploy scripts and client-reachable tooling.
 */
function postgresCode(error: Error): string | undefined {
  const driver = error.cause instanceof Error ? error.cause : error;
  return "code" in driver &&
    typeof driver.code === "string" &&
    /^[0-9A-Z]{5}$/.test(driver.code)
    ? driver.code
    : undefined;
}

const sqlText = (value: string): string => `'${value.replaceAll("'", "''")}'`;

export async function planPendingMigrations(
  db: NodePgDatabase,
  migrations: readonly JournaledMigration[],
): Promise<ReturnType<typeof planMigrations<JournaledMigration>>> {
  const table = sql`${sql.identifier("public")}.${sql.identifier(MIGRATIONS_TABLE)}`;
  await db.execute(
    sql`CREATE TABLE IF NOT EXISTS ${table} (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)`,
  );
  const { rows } = await db.execute<{ hash: string; created_at: string }>(
    sql`SELECT hash, created_at FROM ${table}`,
  );
  return planMigrations(
    migrations,
    rows.map((row) => ({ hash: row.hash, createdAt: Number(row.created_at) })),
  );
}

/**
 * The entries that could not run, with the way out for whoever operates this
 * database. Nothing is recorded as applied on their behalf: only a look at the
 * schema can tell an entry that ran under another name from one that did not.
 */
export class BlockedMigrationsError extends Error {
  constructor(
    readonly blocked: readonly BlockedMigration[],
    unknown: readonly AppliedMigrationRow[],
  ) {
    super(
      [
        `${blocked.length} migration(s) are not recorded in ${MIGRATIONS_TABLE} and could not run. Nothing was changed.`,
        ...blocked.map(({ tag, reason }) => `- drizzle/${tag}.sql: ${reason}`),
        "Why: earlier releases skipped an entry dated before the newest applied one without a word, or this database ran the entry under another name, content or date before it was renamed, edited or squashed.",
        ...(unknown.length > 0
          ? [
              `${unknown.length} recorded row(s) match no migration of this release (created_at ${unknown.map(({ createdAt }) => createdAt).join(", ")}).`,
            ]
          : []),
        "What to do: back up the database, then compare each file above with your schema.",
        "1. Everything in the file is already there: record it with its line below, then migrate again.",
        ...blocked.map(
          ({ hash, folderMillis, tag }) =>
            `   INSERT INTO "${MIGRATIONS_TABLE}" (hash, created_at) VALUES (${sqlText(hash)}, ${folderMillis}); -- ${tag}`,
        ),
        "2. Only a part is there: run the missing statements of the file by hand, then record it as in 1.",
        "3. Nothing is there: do not record it. Fix the reason shown and migrate again.",
      ].join("\n"),
    );
    this.name = "BlockedMigrationsError";
  }
}

/** Check DDL against the destination without locking out writers. */
export async function migrationSafetyIssue(
  db: NodePgDatabase,
  tag: string,
  statements: readonly string[],
): Promise<string | null> {
  for (const command of statements.flatMap(migrationStatements)) {
    const risk = blockingDdl(command);
    if (!risk) {
      continue;
    }
    const { rows } = await db.execute<{
      schema: string;
      relation: string;
      large: boolean;
    }>(sql`
      SELECT n.nspname AS schema, c.relname AS relation,
        c.reltuples >= 10000 OR pg_total_relation_size(c.oid) >= 67108864 AS large
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE c.oid = to_regclass(${risk.relation})
    `);
    const target = rows[0];
    if (!target) {
      continue;
    }
    const relation = sql`${sql.identifier(target.schema)}.${sql.identifier(target.relation)}`;
    const large =
      target.large ||
      (
        await db.execute<{ large: boolean }>(sql`
        SELECT EXISTS (
          SELECT 1 FROM ${relation} OFFSET ${risk.plainIndex ? 0 : 9999} LIMIT 1
        ) AS large
      `)
      ).rows[0]?.large;
    if (large) {
      return `drizzle/${tag}.sql: blocking DDL on ${risk.relation}. ${risk.alternative}`;
    }
  }
  return null;
}

export async function executeMigrationStatements(
  db: NodePgDatabase,
  tag: string,
  statements: readonly string[],
): Promise<void> {
  for (const statement of statements) {
    const issue = await migrationSafetyIssue(db, tag, [statement]);
    if (issue) {
      return await Promise.reject(new Error(issue));
    }
    await db.execute(sql.raw(statement));
  }
  return undefined;
}

/**
 * Apply every missing migration in journal order, in one transaction: a
 * failure leaves neither schema changes nor journal rows behind. Refuse
 * out-of-order work before running SQL. If objects already exist, collect
 * their failures so one attempt names all of them (BlockedMigrationsError).
 */
export async function applyMissingMigrations(
  db: NodePgDatabase,
  migrations: readonly JournaledMigration[],
): Promise<AppliedMigrations> {
  const table = sql`${sql.identifier("public")}.${sql.identifier(MIGRATIONS_TABLE)}`;
  return db.transaction(async (tx) => {
    // A queued DDL lock can make ordinary reads wait behind it.
    await tx.execute(sql`SET LOCAL lock_timeout = '1s'`);
    // The missing set is read under the lock, so parallel runs cannot both
    // apply the same entry.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(864122, 2)`);
    const { missing, unknown, orderErrors } = await planPendingMigrations(
      tx,
      migrations,
    );
    if (orderErrors.length > 0) {
      return await Promise.reject(
        new Error(
          `Migration order is invalid. No migrations were run.\n${orderErrors.join("\n")}`,
        ),
      );
    }
    const blocked: BlockedMigration[] = [];
    for (const migration of missing) {
      try {
        await tx.transaction(async (step) => {
          await executeMigrationStatements(step, migration.tag, migration.sql);
          await step.execute(
            sql`INSERT INTO ${table} (hash, created_at) VALUES (${migration.hash}, ${migration.folderMillis})`,
          );
        });
      } catch (error) {
        const parsed = parseError(error);
        const databaseCode = postgresCode(parsed);
        if (databaseCode === undefined || RETRYABLE.has(databaseCode)) {
          return await Promise.reject(parsed);
        }
        const { tag, hash, folderMillis } = migration;
        const reason =
          parsed.cause instanceof Error ? parsed.cause.message : parsed.message;
        blocked.push({ tag, hash, folderMillis, reason });
        // A new entry that fails for its own reason: later ones build on it.
        if (!ALREADY_THERE.has(databaseCode)) {
          break;
        }
      }
    }
    if (blocked.length > 0) {
      return await Promise.reject(new BlockedMigrationsError(blocked, unknown));
    }
    return {
      applied: missing.map((migration) => migration.tag),
    };
  });
}

/**
 * What the entries that `known` lacks do to the version before, one line per
 * statement. `vibe dgen` asks it about what it just wrote, and the release
 * tests about every migration, so that one written by hand is seen too.
 */
export function newMigrationProblems(
  migrationsFolder: string,
  known: ReadonlySet<string>,
): string[] {
  return parseMigrationJournal(
    readFileSync(join(migrationsFolder, "meta", "_journal.json"), "utf8"),
  )
    .entries.filter(({ tag }) => !known.has(tag))
    .flatMap(({ tag }) =>
      breaksVersionBefore(
        readFileSync(join(migrationsFolder, `${tag}.sql`), "utf8"),
      ).map((problem) => `drizzle/${tag}.sql: ${problem}`),
    );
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
