import { closeSync, mkdirSync, openSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type * as NodeSqlite from "node:sqlite";
import { setTimeout as delay } from "node:timers/promises";

import type * as BunSqlite from "bun:sqlite";

import {
  ErrorResponseTypes,
  failInline,
  type ResponseType,
  success,
} from "../../../../core/route/response.schema";
import { parseError } from "../../../../core/utils/parse-error";

interface LoadSqliteBuiltin {
  (name: "bun:sqlite"): typeof BunSqlite;
  (name: "node:sqlite"): typeof NodeSqlite;
}

interface TypedLintSlot {
  release(): void;
}

function openSlot(): NodeSqlite.DatabaseSync | BunSqlite.Database {
  // All checkouts for this user share the slot, including callers with different TMPDIRs.
  const dir = join(homedir(), ".cache", "next-vibe", "typed-lint");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, "slot.sqlite");
  closeSync(openSync(file, "a", 0o600));
  const loadBuiltin: LoadSqliteBuiltin = process
    .getBuiltinModule("node:module")
    .createRequire(join(process.cwd(), "package.json"));
  if (process.versions.bun) {
    const { Database } = loadBuiltin("bun:sqlite");
    return new Database(file);
  }
  const { DatabaseSync } = loadBuiltin("node:sqlite");
  return new DatabaseSync(file);
}

function isBusy(error: Error): boolean {
  // Bun exposes the SQLite name. Node exposes SQLITE_BUSY as native code 5.
  return (
    ("code" in error && error.code === "SQLITE_BUSY") ||
    ("errcode" in error && error.errcode === 5)
  );
}

export async function acquireTypedLintSlot(
  timeout: number,
  signal: AbortSignal | undefined,
  onWait: () => void,
): Promise<ResponseType<TypedLintSlot>> {
  const deadline = performance.now() + timeout * 1000;
  let connection: NodeSqlite.DatabaseSync | BunSqlite.Database | undefined;
  let acquired = false;
  let reportedWait = false;
  try {
    const db = openSlot();
    connection = db;
    db.exec("PRAGMA busy_timeout = 0");
    for (;;) {
      if (signal?.aborted) {
        break;
      }
      try {
        // SQLite releases this OS lock when its connection or process closes.
        // It writes no diagnostics or workspace state to the database.
        db.exec("BEGIN IMMEDIATE");
        acquired = true;
        return success({ release: () => db.close() });
      } catch (error) {
        if (!(error instanceof Error) || !isBusy(error)) {
          return failInline({
            message: `Cannot lock type-aware Oxlint: ${parseError(error).message}`,
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
      }

      const remaining = deadline - performance.now();
      if (remaining <= 0) {
        return failInline({
          message: `Timed out after ${timeout}s waiting for type-aware Oxlint`,
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      if (!reportedWait) {
        reportedWait = true;
        onWait();
      }
      await delay(Math.min(100, remaining), undefined, { signal });
    }
  } catch (error) {
    if (!signal?.aborted) {
      return failInline({
        message: `Cannot lock type-aware Oxlint: ${parseError(error).message}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  } finally {
    if (!acquired) {
      connection?.close();
    }
  }
  return failInline({
    message: "Type-aware Oxlint was cancelled while waiting for a worker slot",
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}
