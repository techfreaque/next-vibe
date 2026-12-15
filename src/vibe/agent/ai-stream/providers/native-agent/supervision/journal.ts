import { createHash } from "node:crypto";
import { closeSync, openSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type * as NodeSqlite from "node:sqlite";

import type * as BunSqlite from "bun:sqlite";
import { z } from "zod";

import type { NativeEvent } from "../../../../coding-agent/runtime/native-events";
import {
  isPrivateDirectory,
  isPrivateFile,
  type NativeSupervisionPaths,
} from "./paths";
import { processIdentity } from "./process-identity";
import {
  type NativeAppRun,
  type NativeAppRunInput,
  nativeAppRunSchema,
  type NativeControl,
  type NativeControlStatus,
  nativeControlStatusSchema,
  type NativeRunRecord,
  type NativeSteerIntent,
  nativeSteerIntentSchema,
  type NativeTerminal,
  runRecordSchema,
} from "./protocol";

const loadBuiltin = createRequire(join(process.cwd(), "package.json"));
const bunSqlite = z.object({
  Database: z.custom<typeof BunSqlite.Database>(
    (value) => typeof value === "function",
  ),
});
const nodeSqlite = z.object({
  DatabaseSync: z.custom<typeof NodeSqlite.DatabaseSync>(
    (value) => typeof value === "function",
  ),
});

type Database = BunSqlite.Database | NodeSqlite.DatabaseSync;

function openDatabase(path: string): Database {
  if (process.versions.bun) {
    const { Database } = bunSqlite.parse(loadBuiltin("bun:sqlite"));
    return new Database(path, { strict: true });
  }
  const { DatabaseSync } = nodeSqlite.parse(loadBuiltin("node:sqlite"));
  return new DatabaseSync(path);
}

const rowSchema = z.object({ sequence: z.number(), payload: z.string() });
const jsonValueSchema = z.json();
const controlRowSchema = z.object({
  digest: z.string(),
  status: nativeControlStatusSchema.nullable(),
});
const workerRowSchema = z.object({ worker_pid: z.number().nullable() });
const workerProcessSchema = z.object({ worker_process: z.string().nullable() });
const payloadSchema = z.object({ payload: z.string() });
const controlIntentRowSchema = payloadSchema.extend({
  status: nativeControlStatusSchema.nullable(),
});
const gatewayReplySchema = z.object({
  call_id: z.string(),
  reply_sequence: z.number(),
});
const PAGE_SIZE = 128;

export class NativeRunJournal {
  static create(
    paths: NativeSupervisionPaths,
    appRun?: NativeAppRunInput,
  ): NativeRunJournal {
    closeSync(openSync(paths.database, "wx", 0o600));
    const db = openDatabase(paths.database);
    db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE run (worker_pid INTEGER, worker_process TEXT);
      INSERT INTO run VALUES (NULL, NULL);
      CREATE TABLE records (
        sequence INTEGER PRIMARY KEY,
        kind TEXT NOT NULL,
        payload TEXT NOT NULL
      );
      CREATE UNIQUE INDEX unique_end ON records (kind)
        WHERE kind IN ('turn-end', 'settled');
      CREATE TABLE controls (
        request_id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        digest TEXT NOT NULL,
        status TEXT
      );
      CREATE TABLE app_run (payload TEXT NOT NULL);
      CREATE TABLE gateway_calls (
        call_id TEXT PRIMARY KEY,
        reply_sequence INTEGER
      );
      CREATE TABLE steer_intents (request_id TEXT PRIMARY KEY, payload TEXT NOT NULL);
      CREATE TRIGGER record_steer AFTER UPDATE OF status ON controls
        WHEN NEW.kind = 'steer' AND NEW.status = 'accepted' AND OLD.status IS NULL
        BEGIN
          INSERT INTO records (kind, payload) VALUES ('steered', '{"type":"steered"}');
        END;
    `);
    const journal = new NativeRunJournal(db);
    if (appRun) {
      db.prepare("INSERT INTO app_run VALUES (?)").run(JSON.stringify(appRun));
    }
    return journal;
  }

  static open(paths: NativeSupervisionPaths): NativeRunJournal | null {
    if (!isPrivateDirectory(paths.dir) || !isPrivateFile(paths.database)) {
      return null;
    }
    return new NativeRunJournal(openDatabase(paths.database));
  }

  private constructor(private readonly db: Database) {
    // SQLite lock contention is bounded independently of native turn duration.
    db.exec("PRAGMA busy_timeout = 10000; PRAGMA synchronous = FULL");
  }

  claimWorker(pid: number): boolean {
    const process = this.hasTable("app_run")
      ? this.db
          .prepare(`UPDATE run SET worker_process = ?, worker_pid = ? WHERE worker_pid IS NULL
          AND NOT EXISTS (SELECT 1 FROM records WHERE kind = 'settled')`)
          .run(processIdentity(pid), pid)
      : this.db
          .prepare(`UPDATE run SET worker_pid = ? WHERE worker_pid IS NULL
          AND NOT EXISTS (SELECT 1 FROM records WHERE kind = 'settled')`)
          .run(pid);
    return Number(process.changes) === 1;
  }

  workerProcess(): string | null {
    if (!this.hasTable("app_run")) {
      return null;
    }
    return workerProcessSchema.parse(
      this.db.prepare("SELECT worker_process FROM run").get(),
    ).worker_process;
  }

  settleUnclaimed(terminal: NativeTerminal): void {
    this.db
      .prepare(`
      INSERT OR IGNORE INTO records (kind, payload) SELECT 'settled', ?
      WHERE EXISTS (SELECT 1 FROM run WHERE worker_pid IS NULL)
    `)
      .run(JSON.stringify(terminal));
  }

  workerPid(): number | null {
    return workerRowSchema.parse(
      this.db.prepare("SELECT worker_pid FROM run").get(),
    ).worker_pid;
  }

  private hasTable(name: string): boolean {
    return !!this.db
      .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?")
      .get(name);
  }

  /** The writer records admission before dispatch and a reply after DB acknowledgement. */
  recordGatewayCall(callId: string, replied: boolean): void {
    if (!this.hasTable("gateway_calls")) {
      return;
    }
    if (replied) {
      this.db
        .prepare(`
        UPDATE gateway_calls SET reply_sequence = (SELECT coalesce(max(sequence), 0) FROM records)
        WHERE call_id = ? AND reply_sequence IS NULL
      `)
        .run(callId);
      return;
    }
    this.db
      .prepare("INSERT OR IGNORE INTO gateway_calls (call_id) VALUES (?)")
      .run(callId);
  }

  gatewayState(): {
    pending: boolean;
    lastReply: { callId: string; sequence: number } | null;
  } {
    if (!this.hasTable("gateway_calls")) {
      return { pending: false, lastReply: null };
    }
    const pending = !!this.db
      .prepare(
        "SELECT 1 FROM gateway_calls WHERE reply_sequence IS NULL LIMIT 1",
      )
      .get();
    const saved = gatewayReplySchema.safeParse(
      this.db
        .prepare(`
      SELECT call_id, (SELECT max(reply_sequence) FROM gateway_calls) AS reply_sequence
      FROM gateway_calls WHERE reply_sequence IS NOT NULL ORDER BY rowid DESC LIMIT 1
    `)
        .get(),
    ).data;
    return {
      pending,
      lastReply: saved
        ? { callId: saved.call_id, sequence: saved.reply_sequence }
        : null,
    };
  }

  appRun(): NativeAppRun | null {
    if (!this.hasTable("app_run")) {
      return null;
    }
    const row = payloadSchema.safeParse(
      this.db.prepare("SELECT payload FROM app_run").get(),
    );
    return row.success
      ? nativeAppRunSchema.parse(JSON.parse(row.data.payload))
      : null;
  }

  saveSteerIntent(intent: NativeSteerIntent): boolean {
    this.db.exec(
      "CREATE TABLE IF NOT EXISTS steer_intents (request_id TEXT PRIMARY KEY, payload TEXT NOT NULL)",
    );
    this.db
      .prepare("INSERT OR IGNORE INTO steer_intents VALUES (?, ?)")
      .run(intent.requestId, JSON.stringify(intent));
    const row = payloadSchema.parse(
      this.db
        .prepare("SELECT payload FROM steer_intents WHERE request_id = ?")
        .get(intent.requestId),
    );
    return (
      nativeSteerIntentSchema.parse(JSON.parse(row.payload)).text ===
      intent.text
    );
  }

  steerIntents(): Array<{
    intent: NativeSteerIntent;
    status: NativeControlStatus;
  }> {
    if (!this.hasTable("steer_intents")) {
      return [];
    }
    return this.db
      .prepare(`
      SELECT steer_intents.payload, controls.status FROM steer_intents
      INNER JOIN controls ON controls.request_id = steer_intents.request_id
      WHERE controls.status IN ('accepted', 'indeterminate') ORDER BY controls.rowid
    `)
      .all()
      .flatMap((value) => {
        const { payload, status } = controlIntentRowSchema.parse(value);
        return status
          ? [
              {
                intent: nativeSteerIntentSchema.parse(JSON.parse(payload)),
                status,
              },
            ]
          : [];
      });
  }

  append(event: NativeEvent): void {
    this.db
      .prepare(`
      INSERT OR IGNORE INTO records (kind, payload) SELECT ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM records WHERE kind = 'settled')
    `)
      .run(event.type, JSON.stringify(event));
  }

  /** Ends the journal in one transaction. Competing recovery readers converge. */
  settle(terminal: NativeTerminal, fallback?: NativeEvent): void {
    this.db.exec("BEGIN IMMEDIATE");
    let committed = false;
    try {
      if (fallback) {
        this.append(fallback);
      }
      this.db
        .prepare("INSERT OR IGNORE INTO records (kind, payload) VALUES (?, ?)")
        .run(terminal.type, JSON.stringify(terminal));
      this.db
        .prepare("UPDATE controls SET status = ? WHERE status IS NULL")
        .run("indeterminate");
      this.db.exec("COMMIT");
      committed = true;
    } finally {
      if (!committed) {
        this.db.exec("ROLLBACK");
      }
    }
  }

  isSettled(): boolean {
    return !!this.db
      .prepare("SELECT 1 FROM records WHERE kind = 'settled'")
      .get();
  }

  terminal(): NativeTerminal | undefined {
    const row = this.db
      .prepare("SELECT sequence, payload FROM records WHERE kind = 'settled'")
      .get();
    const entry = row ? decodeRecord(rowSchema.parse(row)).entry : null;
    return entry?.type === "settled" ? entry : undefined;
  }

  /** A CLI terminal event is sufficient evidence if its worker died while closing. */
  recordedTerminal(): NativeTerminal | null {
    const turn = this.db
      .prepare(`
      SELECT sequence, payload FROM records WHERE kind = 'turn-end'
    `)
      .get();
    const event = turn ? decodeRecord(rowSchema.parse(turn)).entry : null;
    if (!event || event.type !== "turn-end") {
      return null;
    }
    const row = this.db
      .prepare(`
      SELECT sequence, payload FROM records WHERE kind = 'session'
      ORDER BY sequence DESC LIMIT 1
    `)
      .get();
    const session = row ? decodeRecord(rowSchema.parse(row)).entry : null;
    return {
      type: "settled",
      status: event.status,
      sessionId: session && session.type === "session" ? session.sessionId : "",
      error: event.error,
    };
  }

  read(after: number): NativeRunRecord[] {
    return this.db
      .prepare(`
      SELECT sequence, payload FROM records WHERE sequence > ?
      ORDER BY sequence LIMIT ?
    `)
      .all(after, PAGE_SIZE)
      .map((value) => decodeRecord(rowSchema.parse(value)));
  }

  getControl(command: NativeControl): NativeControlStatus | "pending" | null {
    const row = this.db
      .prepare("SELECT digest, status FROM controls WHERE request_id = ?")
      .get(command.requestId);
    if (!row) {
      return null;
    }
    const { digest, status } = controlRowSchema.parse(row);
    return digest === commandDigest(command)
      ? (status ?? "pending")
      : "conflict";
  }

  admitControl(command: NativeControl): void {
    this.db
      .prepare(
        "INSERT INTO controls (request_id, kind, digest) VALUES (?, ?, ?)",
      )
      .run(command.requestId, command.type, commandDigest(command));
  }

  finishControl(command: NativeControl, status: NativeControlStatus): void {
    this.db
      .prepare(
        "UPDATE controls SET status = ? WHERE request_id = ? AND status IS NULL",
      )
      .run(status, command.requestId);
  }

  close(): void {
    this.db.close();
  }
}

function decodeRecord(row: z.output<typeof rowSchema>): NativeRunRecord {
  return runRecordSchema.parse({
    sequence: row.sequence,
    entry: jsonValueSchema.parse(JSON.parse(row.payload)),
  });
}

function commandDigest(command: NativeControl): string {
  return createHash("sha256")
    .update(
      JSON.stringify(
        command.type === "steer"
          ? [command.type, command.text]
          : [command.type],
      ),
    )
    .digest("hex");
}
