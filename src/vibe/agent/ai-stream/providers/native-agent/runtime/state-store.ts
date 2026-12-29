/**
 * What every process on this computer has to agree on about its subscriptions:
 * the last quota readings and the usage rules. The database of an instance is no
 * place for them, because all instances here share the same subscriptions.
 */
import { closeSync, mkdirSync, openSync } from "node:fs";
import { join } from "node:path";
import type * as NodeSqlite from "node:sqlite";

import type * as BunSqlite from "bun:sqlite";
import { z } from "zod";

type StateDatabase = BunSqlite.Database | NodeSqlite.DatabaseSync;
type Parameter = string | number | null;

const loadBuiltin = process
  .getBuiltinModule("node:module")
  .createRequire(join(process.cwd(), "package.json"));

const bunSqliteModuleSchema = z.object({
  Database: z.custom<typeof BunSqlite.Database>(
    (value): value is typeof BunSqlite.Database => typeof value === "function",
  ),
});

const nodeSqliteModuleSchema = z.object({
  DatabaseSync: z.custom<typeof NodeSqlite.DatabaseSync>(
    (value): value is typeof NodeSqlite.DatabaseSync =>
      typeof value === "function",
  ),
});

function database(file: string): StateDatabase {
  // Bun runs the CLI and TanStack. The Next.js renderer runs on Node.
  if (process.versions.bun) {
    const { Database } = bunSqliteModuleSchema.parse(loadBuiltin("bun:sqlite"));
    return new Database(file, { strict: true });
  }
  const { DatabaseSync } = nodeSqliteModuleSchema.parse(
    loadBuiltin("node:sqlite"),
  );
  return new DatabaseSync(file);
}

function write(db: StateDatabase, sql: string, values: Parameter[]): void {
  db.prepare(sql).run(...values);
}

function openStore(dir: string): StateDatabase {
  // The directory also protects the SQLite WAL and shared-memory sidecar.
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, "events.sqlite");
  closeSync(openSync(file, "a", 0o600));
  const db = database(file);
  let ready = false;
  try {
    db.exec("PRAGMA busy_timeout = 10000");
    db.exec("PRAGMA synchronous = FULL");
    createSchema(db);
    ready = true;
    return db;
  } finally {
    if (!ready) {
      db.close();
    }
  }
}

/** Raise it with every change to the tables below. */
const SCHEMA_VERSION = 1;

function schemaVersion(db: StateDatabase): number {
  return z
    .object({ user_version: z.number() })
    .parse(db.prepare("PRAGMA user_version").get()).user_version;
}

/**
 * Create the tables once. Several processes may open a new file together, and
 * SQLite refuses a read that turns into a write instead of waiting for it, so
 * the write lock comes first. Later opens only read the version.
 */
function createSchema(db: StateDatabase): void {
  if (schemaVersion(db) >= SCHEMA_VERSION) {
    return;
  }
  db.exec("PRAGMA journal_mode = WAL");
  inWriteTransaction(db, () => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS quota_snapshots (
        key TEXT PRIMARY KEY, capturedAt REAL NOT NULL, data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS source_policies (
        source TEXT PRIMARY KEY, pacing TEXT NOT NULL, override TEXT, updatedAt TEXT NOT NULL
      );
    `);
    db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  });
}

/** Takes the write lock before reading, so another writer is waited for. */
function inWriteTransaction(db: StateDatabase, action: () => void): void {
  db.exec("BEGIN IMMEDIATE");
  let saved = false;
  try {
    action();
    db.exec("COMMIT");
    saved = true;
  } finally {
    if (!saved) {
      db.exec("ROLLBACK");
    }
  }
}

export function readQuotaSnapshot(
  dir: string,
  key: string,
): string | undefined {
  const db = openStore(dir);
  try {
    return z
      .object({ data: z.string() })
      .safeParse(
        db.prepare("SELECT data FROM quota_snapshots WHERE key = ?").get(key),
      ).data?.data;
  } finally {
    db.close();
  }
}

export function saveQuotaSnapshot(
  dir: string,
  key: string,
  capturedAt: number,
  data: string,
): void {
  const db = openStore(dir);
  try {
    write(
      db,
      `
      INSERT INTO quota_snapshots (key, capturedAt, data) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET capturedAt = excluded.capturedAt, data = excluded.data
      WHERE excluded.capturedAt >= quota_snapshots.capturedAt
    `,
      [key, capturedAt, data],
    );
  } finally {
    db.close();
  }
}

const sourcePolicyRowSchema = z.object({
  source: z.string(),
  pacing: z.string(),
  override: z.string().nullable(),
  updatedAt: z.string(),
});
/** Pacing and override of one subscription as JSON text. */
export type SourcePolicyRow = z.infer<typeof sourcePolicyRowSchema>;

function selectSourcePolicies(db: StateDatabase): SourcePolicyRow[] {
  return z
    .array(sourcePolicyRowSchema)
    .parse(
      db
        .prepare(
          "SELECT source, pacing, override, updatedAt FROM source_policies ORDER BY source",
        )
        .all(),
    );
}

/** The rules of this machine's subscriptions, one set for every instance on it. */
export function readSourcePolicyRows(dir: string): SourcePolicyRow[] {
  const db = openStore(dir);
  try {
    return selectSourcePolicies(db);
  } finally {
    db.close();
  }
}

/** Fill a store that holds no rules yet. Another process may do it at the same time. */
export function importSourcePolicyRows(
  dir: string,
  rows: readonly SourcePolicyRow[],
): void {
  const db = openStore(dir);
  try {
    for (const row of rows) {
      write(
        db,
        "INSERT OR IGNORE INTO source_policies (source, pacing, override, updatedAt) VALUES (?, ?, ?, ?)",
        [row.source, row.pacing, row.override, row.updatedAt],
      );
    }
  } finally {
    db.close();
  }
}

/**
 * Read, change and save one source in a single write transaction. A second
 * process waits for it and then sees its result, so no change is lost.
 * `change` returns undefined to leave the row as it is.
 */
export function changeSourcePolicyRow(
  dir: string,
  source: string,
  change: (
    current: SourcePolicyRow | undefined,
  ) => Omit<SourcePolicyRow, "source"> | undefined,
): void {
  const db = openStore(dir);
  try {
    inWriteTransaction(db, () => {
      const next = change(
        selectSourcePolicies(db).find((row) => row.source === source),
      );
      if (next) {
        write(
          db,
          `INSERT INTO source_policies (source, pacing, override, updatedAt) VALUES (?, ?, ?, ?)
           ON CONFLICT(source) DO UPDATE SET
             pacing = excluded.pacing, override = excluded.override, updatedAt = excluded.updatedAt`,
          [source, next.pacing, next.override, next.updatedAt],
        );
      }
    });
  } finally {
    db.close();
  }
}
