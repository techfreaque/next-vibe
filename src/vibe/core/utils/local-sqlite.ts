import { closeSync, mkdirSync, openSync } from "node:fs";
import { join } from "node:path";
import type * as NodeSqlite from "node:sqlite";

import type * as BunSqlite from "bun:sqlite";

export type LocalSqlite = BunSqlite.Database | NodeSqlite.DatabaseSync;

interface LoadSqliteBuiltin {
  (name: "bun:sqlite"): typeof BunSqlite;
  (name: "node:sqlite"): typeof NodeSqlite;
}

/** Connect to a SQLite file. Bun runs the CLI and TanStack, Node runs Next.js. */
export function connectLocalSqlite(path: string): LocalSqlite {
  // Resolve the runtime's SQLite driver without webpack treating it as an app import.
  const loadBuiltin: LoadSqliteBuiltin = process
    .getBuiltinModule("node:module")
    .createRequire(join(process.cwd(), "package.json"));
  if (process.versions.bun) {
    const { Database } = loadBuiltin("bun:sqlite");
    return new Database(path, { strict: true });
  }
  const { DatabaseSync } = loadBuiltin("node:sqlite");
  return new DatabaseSync(path);
}

/** Open or create an owner-only SQLite file. The directory also protects its WAL. */
export function openLocalSqlite(directory: string, file: string): LocalSqlite {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, file);
  closeSync(openSync(path, "a", 0o600));
  return connectLocalSqlite(path);
}
