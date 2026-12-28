import { randomUUID } from "node:crypto";
import { closeSync, mkdirSync, openSync } from "node:fs";
import { join } from "node:path";
import type * as NodeSqlite from "node:sqlite";

import type * as BunSqlite from "bun:sqlite";
import { z } from "zod";

import { type NewErrorLog, RECENT_EVIDENCE_LIMIT } from "./error-monitor/db";

interface LoadSqliteBuiltin {
  (name: "bun:sqlite"): typeof BunSqlite;
  (name: "node:sqlite"): typeof NodeSqlite;
}

const storedRow = z.object({
  fingerprint: z.string(),
  message: z.string(),
  errorType: z.string().nullable().optional(),
  stackTrace: z.string().nullable().optional(),
  metadata: z.array(z.json()).nullable().optional(),
  recentEvidence: z
    .array(
      z.record(
        z.string(),
        z.union([z.string(), z.number(), z.boolean(), z.null()]),
      ),
    )
    .optional(),
  level: z.enum(["warn", "error"]).optional(),
  occurrences: z.number().int().positive(),
  resolved: z.boolean().optional(),
});
const entrySchema = z.object({
  seq: z.number().int().positive(),
  at: z.number(),
  payload: z.string(),
});

export type PendingLog = NewErrorLog & { occurrences: number };

interface StoredEntry {
  seq: number;
  at: Date;
  row: z.infer<typeof storedRow>;
}

interface ErrorSpool {
  source: string;
  append(row: PendingLog): void;
  coalesce(row: PendingLog): void;
  publishCoalesced(): void;
  oldest(): StoredEntry | null;
  acknowledge(seq: number): void;
  close(): void;
}

/** Open (or create) an owner-only SQLite file in WAL mode, on Bun or Node. */
export function openLocalSqlite(
  directory: string,
  file: string,
): NodeSqlite.DatabaseSync | BunSqlite.Database {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, file);
  closeSync(openSync(path, "a", 0o600));
  // Resolve the runtime's SQLite driver without webpack treating it as an app import.
  const loadBuiltin: LoadSqliteBuiltin = process
    .getBuiltinModule("node:module")
    .createRequire(join(process.cwd(), "package.json"));
  if (process.versions.bun) {
    const { Database }: typeof BunSqlite = loadBuiltin("bun:sqlite");
    return new Database(path, { strict: true });
  }
  const { DatabaseSync }: typeof NodeSqlite = loadBuiltin("node:sqlite");
  return new DatabaseSync(path);
}

export function openErrorSpool(directory: string): ErrorSpool {
  const db = openLocalSqlite(directory, "events.sqlite");
  let ready = false;
  try {
    db.exec("PRAGMA busy_timeout=1000");
    db.exec("PRAGMA journal_mode=WAL");
    // In WAL mode, synchronous=NORMAL is crash-safe and avoids an fsync() on
    // the main event loop on every error/warning spool append or coalesce.
    db.exec("PRAGMA synchronous=NORMAL");
    // A delivered row is overwritten, not only unlinked: this file outlives
    // the retention of the table the row went to.
    db.exec("PRAGMA secure_delete=ON");
    db.exec(
      "CREATE TABLE IF NOT EXISTS identity (id INTEGER PRIMARY KEY, source TEXT NOT NULL)",
    );
    db.exec(
      "CREATE TABLE IF NOT EXISTS events (seq INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, payload TEXT NOT NULL)",
    );
    db.prepare("INSERT OR IGNORE INTO identity VALUES (1, ?)").run(
      randomUUID(),
    );
    const { source } = z
      .object({ source: z.uuid() })
      .parse(db.prepare("SELECT source FROM identity WHERE id=1").get());
    db.exec(
      "CREATE TABLE IF NOT EXISTS coalesced (fingerprint TEXT, day TEXT, at INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(fingerprint,day))",
    );
    const merge = db.prepare(`
      INSERT INTO coalesced(fingerprint,day,at,payload) VALUES(?,?,?,?)
      ON CONFLICT(fingerprint,day) DO UPDATE SET
        at=excluded.at,
        payload=json_set(excluded.payload,
          '$.occurrences', json_extract(coalesced.payload,'$.occurrences') + json_extract(excluded.payload,'$.occurrences'),
          '$.stackTrace', COALESCE(json_extract(excluded.payload,'$.stackTrace'),json_extract(coalesced.payload,'$.stackTrace')),
          '$.recentEvidence', json((
            SELECT json_group_array(json(value)) FROM (
              SELECT value FROM (
                SELECT value, ord FROM (
                  SELECT value, CAST(key AS INTEGER) AS ord FROM json_each(coalesced.payload,'$.recentEvidence')
                  UNION ALL
                  SELECT value, 1000000 + CAST(key AS INTEGER) AS ord FROM json_each(excluded.payload,'$.recentEvidence')
                ) ORDER BY ord DESC LIMIT ${String(RECENT_EVIDENCE_LIMIT)}
              ) ORDER BY ord
            )
          )))
    `);
    const append = db.prepare("INSERT INTO events(at,payload) VALUES (?,?)");
    const oldest = db.prepare(
      "SELECT seq,at,payload FROM events ORDER BY seq LIMIT 1",
    );
    const remove = db.prepare("DELETE FROM events WHERE seq=?");
    ready = true;
    return {
      source,
      append(row: PendingLog): void {
        append.run(Date.now(), JSON.stringify(row));
      },
      coalesce(row: PendingLog): void {
        const at = new Date();
        merge.run(
          row.fingerprint,
          at.toISOString().slice(0, 10),
          at.getTime(),
          JSON.stringify(row),
        );
      },
      publishCoalesced(): void {
        db.exec("BEGIN IMMEDIATE");
        let committed = false;
        try {
          db.exec(
            "INSERT INTO events(at,payload) SELECT at,payload FROM coalesced ORDER BY at,rowid",
          );
          db.exec("DELETE FROM coalesced");
          db.exec("COMMIT");
          committed = true;
        } finally {
          if (!committed) {
            db.exec("ROLLBACK");
          }
        }
      },
      oldest(): StoredEntry | null {
        const value = oldest.get();
        if (!value) {
          return null;
        }
        const { seq, at, payload } = entrySchema.parse(value);
        return {
          seq,
          at: new Date(at),
          row: storedRow.parse(JSON.parse(payload)),
        };
      },
      acknowledge(seq: number): void {
        remove.run(seq);
      },
      close(): void {
        db.close();
      },
    };
  } finally {
    if (!ready) {
      db.close();
    }
  }
}
