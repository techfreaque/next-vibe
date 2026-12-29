import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { parseError } from "../../core/utils/parse-error";
import { pgliteIndexDdl } from "./ddl";

export class PGliteMigrationError extends Error {
  constructor(
    readonly file: string,
    cause: Error,
  ) {
    super(
      `drizzle/${file}: ${cause.message}. If this database already has everything in the file (it ran under another name, or was added by hand), record it and migrate again: INSERT INTO __drizzle_migrations__ (hash, created_at) VALUES ('${file}', ${String(Date.now())});`,
      { cause },
    );
    this.name = "PGliteMigrationError";
  }
}

export function pgliteMigrationSql(source: string): string {
  const raw = source
    .split("--> statement-breakpoint")
    .map(pgliteIndexDdl)
    .join("--> statement-breakpoint");
  // PGlite doesn't support pgvector, GIN/GiST/BRIN/SP-GiST indexes,
  // or full-text search index expressions — strip those lines.
  // Two-pass: first collect names of GIN/GiST indexes we'll strip, then
  // also strip their corresponding DROP INDEX lines (which would fail on a
  // fresh DB where those indexes were never created).
  const lines = raw.split("\n");
  const unsupportedIndexNames = new Set<string>();
  for (const line of lines) {
    const m =
      /CREATE\s+(?:UNIQUE\s+)?INDEX\b.*?\b"?(\w+)"?\s+ON\b[^;]*\bUSING\s+(gin|gist|brin|spgist)\b/i.exec(
        line,
      );
    if (m) {
      unsupportedIndexNames.add(m[1]);
    }
  }
  return lines
    .filter((l) => !/^\s*CREATE EXTENSION/i.test(l))
    .filter(
      (l) =>
        !/CREATE\s+INDEX\b[^;]*\bUSING\s+(gin|gist|brin|spgist)\b/i.test(l),
    )
    .filter((l) => {
      if (unsupportedIndexNames.size === 0) {
        return true;
      }
      const m = /DROP\s+INDEX\b.*?"?(\w+)"?/i.exec(l);
      return !(m && unsupportedIndexNames.has(m[1]));
    })
    .join("\n")
    .replace(/\bvector\(\d+\)/gi, "text")
    .replace(/SET DATA TYPE vector\(\d+\)/gi, "SET DATA TYPE text");
}

/** The local server and isolated tests apply the same PGlite migration SQL. */
export async function migratePglite(
  client: {
    query: (
      sql: string,
      params?: [string, number],
    ) => Promise<{ rows: Record<string, string>[] }>;
    exec: (sql: string) => Promise<void>;
  },
  migrationsDir: string,
  before?: string,
): Promise<number> {
  // Ensure migration tracking table exists
  await client.query(`
    CREATE TABLE IF NOT EXISTS __drizzle_migrations__ (
      id SERIAL PRIMARY KEY,
      hash TEXT NOT NULL,
      created_at BIGINT
    )
  `);

  const files = (await readdir(migrationsDir))
    .filter((f) => f.endsWith(".sql"))
    .toSorted();
  if (before && !files.includes(before)) {
    return await Promise.reject(
      new Error(`Missing PGlite migration: ${before}`),
    );
  }

  const applied = await client.query("SELECT hash FROM __drizzle_migrations__");
  const appliedSet = new Set(applied.rows.map((r) => r.hash));

  let ran = 0;
  for (const file of files) {
    if (file === before) {
      break;
    }
    if (appliedSet.has(file)) {
      continue;
    }
    try {
      await client.exec(
        pgliteMigrationSql(await readFile(join(migrationsDir, file), "utf8")),
      );
    } catch (error) {
      return await Promise.reject(
        new PGliteMigrationError(file, parseError(error)),
      );
    }
    await client.query(
      "INSERT INTO __drizzle_migrations__ (hash, created_at) VALUES ($1, $2)",
      [file, Date.now()],
    );
    ran++;
  }

  return ran;
}
