/**
 * Writes that must land even when PostgreSQL cannot take them right now.
 *
 * A charge for a delivered answer and a provider cost row exist only in the
 * process that made the request. When the database refused them they used to be
 * logged and lost: on 2026-12-21, 11:14-11:48 UTC, an exhausted connection
 * pool dropped 258.72 credits of delivered usage and $1.53 of cost rows.
 * They are now kept in a SQLite file on the error log's volume, which outlives
 * the container, and written in order of arrival once the database answers.
 *
 * A write can have committed although its answer was lost, and two processes
 * can share the file. Every writer therefore has to be idempotent by `id`.
 */

import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";
import { openLocalSqlite } from "next-vibe/core/utils/local-sqlite";
import { parseError } from "next-vibe/core/utils/parse-error";
import { spoolDirectory } from "next-vibe/logger/db-persist";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

export type KeptWriteKind = "credit-charge" | "provider-attempt";

/**
 * `written` and `refused` end the entry (a refusal is logged by the writer),
 * `unavailable` keeps it for the next round.
 */
export type KeptWriteResult = "written" | "refused" | "unavailable";

export interface KeptWrite {
  id: string;
  at: Date;
  payload: JsonValue;
}

type KeptWriter = (
  entry: KeptWrite,
  logger: EndpointLogger,
) => Promise<KeptWriteResult>;

const REPLAY_INTERVAL_MS = 30_000;

/** Loaded when an entry of the kind is due: the writers import their domain. */
const writers: Record<KeptWriteKind, () => Promise<KeptWriter>> = {
  "credit-charge": async () =>
    (await import("@/credits/kept-charge")).writeKeptCharge,
  "provider-attempt": async () =>
    (await import("next-vibe/agent/ai-stream/provider-costs/recorder"))
      .writeKeptAttempt,
};

const entrySchema = z.object({
  id: z.string(),
  kind: z.enum(["credit-charge", "provider-attempt"]),
  at: z.number(),
  payload: z.string(),
});

interface KeptWriteStore {
  put(kind: KeptWriteKind, id: string, payload: string, at: Date): void;
  all(): z.infer<typeof entrySchema>[];
  remove(kind: KeptWriteKind, id: string): void;
}

function openStore(): KeptWriteStore {
  const file = openLocalSqlite(spoolDirectory(), "kept-writes.sqlite");
  file.exec("PRAGMA busy_timeout=1000");
  file.exec("PRAGMA journal_mode=WAL");
  // Money: an entry has to survive a host crash too. Entries are rare.
  file.exec("PRAGMA synchronous=FULL");
  file.exec(
    "CREATE TABLE IF NOT EXISTS kept (kind TEXT NOT NULL, id TEXT NOT NULL, at INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(kind,id))",
  );
  // A later stage of the same write replaces the earlier one.
  const put = file.prepare(
    "INSERT INTO kept(kind,id,at,payload) VALUES(?,?,?,?) ON CONFLICT(kind,id) DO UPDATE SET payload=excluded.payload",
  );
  const all = file.prepare(
    "SELECT kind,id,at,payload FROM kept ORDER BY at,rowid",
  );
  const remove = file.prepare("DELETE FROM kept WHERE kind=? AND id=?");
  return {
    put: (kind, id, payload, at) => {
      put.run(kind, id, at.getTime(), payload);
    },
    all: () => z.array(entrySchema).parse(all.all()),
    remove: (kind, id) => {
      remove.run(kind, id);
    },
  };
}

let store: KeptWriteStore | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let replaying = false;

/**
 * Keep a write the database did not take. False when the file cannot take it
 * either; the caller's error row then is the only record.
 */
export function keepWrite(
  kind: KeptWriteKind,
  id: string,
  payload: string,
  logger: EndpointLogger,
  /** When what the write records happened. */
  at: Date = new Date(),
): boolean {
  try {
    store ??= openStore();
    store.put(kind, id, payload, at);
    startKeptWrites();
    return true;
  } catch (error) {
    logger.error("[KeptWrites] A refused write could not be kept", {
      kind,
      id,
      error: parseError(error).message,
    });
    return false;
  }
}

/** The write landed after all. */
export function dropKeptWrite(
  kind: KeptWriteKind,
  id: string,
  logger: EndpointLogger,
): void {
  try {
    store ??= openStore();
    store.remove(kind, id);
  } catch (error) {
    logger.error("[KeptWrites] A landed write could not be taken off", {
      kind,
      id,
      error: parseError(error).message,
    });
  }
}

/** One round over the kept writes, oldest first; ends when the database is still away. */
export async function replayKeptWrites(logger: EndpointLogger): Promise<void> {
  if (replaying) {
    return;
  }
  replaying = true;
  try {
    store ??= openStore();
    for (const entry of store.all()) {
      const write = await writers[entry.kind]();
      const result = await write(
        {
          id: entry.id,
          at: new Date(entry.at),
          payload: parseJsonData(entry.payload),
        },
        logger,
      );
      if (result === "unavailable") {
        return;
      }
      store.remove(entry.kind, entry.id);
      logger.info("[KeptWrites] Kept write settled", {
        kind: entry.kind,
        id: entry.id,
        result,
        keptMs: Date.now() - entry.at,
      });
    }
  } catch (error) {
    logger.error("[KeptWrites] Kept writes could not be replayed", {
      error: parseError(error).message,
    });
  } finally {
    replaying = false;
  }
}

// Shared DOM typings can describe the server interval as a numeric handle.
function unrefTimer(handle: number | { unref(): void }): void {
  if (typeof handle === "object") {
    handle.unref();
  }
}

/** Server start and the first kept write: entries of an earlier process count too. */
export function startKeptWrites(): void {
  if (timer) {
    return;
  }
  const logger = createEndpointLogger(false, defaultLocale);
  timer = setInterval(() => {
    void replayKeptWrites(logger);
  }, REPLAY_INTERVAL_MS);
  unrefTimer(timer);
}
