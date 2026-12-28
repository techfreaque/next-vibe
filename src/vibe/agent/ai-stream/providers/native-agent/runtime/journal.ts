import { closeSync, mkdirSync, openSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type * as NodeSqlite from "node:sqlite";

import type * as BunSqlite from "bun:sqlite";
import { z } from "zod";

import {
  type AgentEvent,
  agentEventRowsSchema,
  AgentEventType,
  FOLLOW_PAGE_SIZE,
} from "../../../../coding-agent/follow/schema";
import type { CodingAgentProviderValue, RunStatus } from "./types";

type JournalDatabase = BunSqlite.Database | NodeSqlite.DatabaseSync;
type Parameter = string | number | null;

const loadBuiltin = createRequire(join(process.cwd(), "package.json"));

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

function database(file: string): JournalDatabase {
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

function write(db: JournalDatabase, sql: string, values: Parameter[]): void {
  db.prepare(sql).run(...values);
}

function openJournal(dir: string): JournalDatabase {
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

function schemaVersion(db: JournalDatabase): number {
  return z
    .object({ user_version: z.number() })
    .parse(db.prepare("PRAGMA user_version").get()).user_version;
}

/**
 * Create the tables once. Several processes may open a new file together, and
 * SQLite refuses a read that turns into a write instead of waiting for it, so
 * the write lock comes first. Later opens only read the version.
 */
function createSchema(db: JournalDatabase): void {
  if (schemaVersion(db) >= SCHEMA_VERSION) {
    return;
  }
  db.exec("PRAGMA journal_mode = WAL");
  inWriteTransaction(db, () => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS events (
        cursor INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        provider TEXT NOT NULL,
        turnId TEXT NOT NULL,
        at TEXT NOT NULL,
        type TEXT NOT NULL,
        text TEXT,
        pid INTEGER
      );
      CREATE INDEX IF NOT EXISTS events_name_cursor ON events (name, cursor);
      CREATE UNIQUE INDEX IF NOT EXISTS events_terminal ON events (turnId)
        WHERE type IN ('completed', 'failed', 'interrupted');
      CREATE TABLE IF NOT EXISTS live_turns (
        turnId TEXT PRIMARY KEY, name TEXT NOT NULL, provider TEXT NOT NULL, pid INTEGER NOT NULL
      );
      CREATE TRIGGER IF NOT EXISTS live_turn_start AFTER INSERT ON events
        WHEN new.type = 'start'
        BEGIN
          INSERT INTO live_turns (turnId, name, provider, pid)
          VALUES (new.turnId, new.name, new.provider, new.pid);
        END;
      CREATE TRIGGER IF NOT EXISTS live_turn_finish AFTER INSERT ON events
        WHEN new.type IN ('completed', 'failed', 'interrupted')
        BEGIN
          DELETE FROM live_turns WHERE turnId = new.turnId;
        END;
      CREATE TABLE IF NOT EXISTS claude_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, message TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS claude_queue_name ON claude_queue (name, id);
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
function inWriteTransaction(db: JournalDatabase, action: () => void): void {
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

function record(
  db: JournalDatabase,
  name: string,
  provider: CodingAgentProviderValue,
  turnId: string,
  type: AgentEvent["type"],
  text: string | null,
  pid: number | null = null,
): void {
  write(
    db,
    "INSERT OR IGNORE INTO events (name, provider, turnId, at, type, text, pid) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [name, provider, turnId, new Date().toISOString(), type, text, pid],
  );
}

export function startJournalTurn(
  dir: string,
  name: string,
  provider: CodingAgentProviderValue,
): {
  progress(type: "tool" | "message", text: string): void;
  finish(status: RunStatus): void;
  close(): void;
} {
  const db = openJournal(dir);
  const turnId = crypto.randomUUID();
  let started = false;
  let ended = false;
  try {
    record(db, name, provider, turnId, AgentEventType.START, null, process.pid);
    started = true;
  } finally {
    if (!started) {
      db.close();
    }
  }
  return {
    progress: (type, text) => record(db, name, provider, turnId, type, text),
    finish: (status) => {
      ended = true;
      record(db, name, provider, turnId, status, null);
    },
    close: () => {
      if (!ended) {
        record(db, name, provider, turnId, AgentEventType.FAILED, null);
      }
      db.close();
    },
  };
}

const cursorSchema = z.object({ cursor: z.number().int().nonnegative() });
function head(db: JournalDatabase): number {
  return cursorSchema.parse(
    db.prepare("SELECT coalesce(max(cursor), 0) AS cursor FROM events").get(),
  ).cursor;
}

const ownerSchema = z.array(
  z.object({
    name: z.string(),
    provider: z.string(),
    turnId: z.string(),
    pid: z.number().int().positive(),
  }),
);

function processIsGone(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "ESRCH";
  }
}

function recoverAbandonedTurns(db: JournalDatabase): void {
  const rows = ownerSchema.parse(
    db.prepare("SELECT name, provider, turnId, pid FROM live_turns").all(),
  );
  for (const row of rows) {
    if (processIsGone(row.pid)) {
      write(
        db,
        "INSERT OR IGNORE INTO events (name, provider, turnId, at, type) VALUES (?, ?, ?, ?, 'failed')",
        [row.name, row.provider, row.turnId, new Date().toISOString()],
      );
    }
  }
}

export function readJournal(
  dir: string,
  since: number | undefined,
  name?: string,
  limit = FOLLOW_PAGE_SIZE,
): { events: AgentEvent[]; nextCursor: number; hasMore: boolean } {
  const db = openJournal(dir);
  try {
    recoverAbandonedTurns(db);
    db.exec("BEGIN");
    let committed = false;
    try {
      const current = head(db);
      if (since === undefined) {
        db.exec("COMMIT");
        committed = true;
        return { events: [], nextCursor: current, hasMore: false };
      }
      const columns = "cursor, name, provider, turnId, at, type, text";
      const events = agentEventRowsSchema.parse(
        name === undefined
          ? db
              .prepare(
                `SELECT ${columns} FROM events WHERE cursor > ? ORDER BY cursor LIMIT ?`,
              )
              .all(since, limit + 1)
          : db
              .prepare(
                `SELECT ${columns} FROM events WHERE name = ? AND cursor > ? ORDER BY cursor LIMIT ?`,
              )
              .all(name, since, limit + 1),
      );
      const hasMore = events.length > limit;
      if (hasMore) {
        events.pop();
      }
      db.exec("COMMIT");
      committed = true;
      return {
        events,
        nextCursor: hasMore
          ? (events.at(-1)?.cursor ?? since)
          : Math.max(current, since),
        hasMore,
      };
    } finally {
      if (!committed) {
        db.exec("ROLLBACK");
      }
    }
  } finally {
    db.close();
  }
}

/** Keeps a message for the agent's next turn. The same text waits only once. */
export function queueAgentMessage(
  dir: string,
  name: string,
  message: string,
): void {
  const db = openJournal(dir);
  try {
    write(
      db,
      "INSERT INTO claude_queue (name, message) SELECT ?1, ?2 WHERE NOT EXISTS (SELECT 1 FROM claude_queue WHERE name = ?1 AND message = ?2)",
      [name, message],
    );
  } finally {
    db.close();
  }
}

const queueSchema = z.array(
  z.object({ id: z.number().int(), message: z.string() }),
);

export function readAgentMessages(
  dir: string,
  name: string,
): z.infer<typeof queueSchema> {
  const db = openJournal(dir);
  try {
    return queueSchema.parse(
      db
        .prepare(
          "SELECT id, message FROM claude_queue WHERE name = ? ORDER BY id",
        )
        .all(name),
    );
  } finally {
    db.close();
  }
}

export function acknowledgeAgentMessages(
  dir: string,
  name: string,
  ids: readonly number[],
): void {
  const db = openJournal(dir);
  try {
    for (const id of ids) {
      write(db, "DELETE FROM claude_queue WHERE name = ? AND id = ?", [
        name,
        id,
      ]);
    }
  } finally {
    db.close();
  }
}

export function readQuotaSnapshot(
  dir: string,
  key: string,
): string | undefined {
  const db = openJournal(dir);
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
  const db = openJournal(dir);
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

function selectSourcePolicies(db: JournalDatabase): SourcePolicyRow[] {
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
  const db = openJournal(dir);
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
  const db = openJournal(dir);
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
  const db = openJournal(dir);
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
