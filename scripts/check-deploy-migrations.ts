import { Client } from "pg";

import { databaseEnv } from "../src/vibe/database/env";
import {
  MIGRATIONS_TABLE,
  readJournaledMigrations,
} from "../src/vibe/database/migrate/journal";
import { findUnappliedMigrations } from "../src/vibe/database/migrate/match";

async function checkDeployMigrations(): Promise<number> {
  const client = new Client({
    connectionString: databaseEnv.DATABASE_URL,
    application_name: "vibe-deploy-migration-check",
    connectionTimeoutMillis: databaseEnv.DATABASE_CONNECT_TIMEOUT_MS,
    statement_timeout: databaseEnv.DATABASE_STATEMENT_TIMEOUT_MS,
    query_timeout: databaseEnv.DATABASE_QUERY_TIMEOUT_MS,
  });
  try {
    const migrations = readJournaledMigrations("./drizzle");
    await client.connect();
    await client.query("BEGIN READ ONLY");
    const { rows } = await client.query<{ hash: string; created_at: string }>(
      `SELECT hash, created_at FROM public.${MIGRATIONS_TABLE}`,
    );
    await client.query("ROLLBACK");
    const missing = findUnappliedMigrations(
      migrations,
      rows.map((row) => ({
        hash: row.hash,
        createdAt: Number(row.created_at),
      })),
    );
    if (missing.length > 0) {
      process.stderr.write(
        `Candidate needs ${String(missing.length)} database migration(s): ${missing.map((migration) => migration.tag).join(", ")}. Run the writer migration before rolling this node.\n`,
      );
      return 1;
    }
    process.stdout.write("Candidate database migrations are applied.\n");
    return 0;
  } catch (error) {
    // Driver errors can contain connection details. Report the PostgreSQL
    // error code when available without printing the connection or query.
    const code = error instanceof Error && "code" in error ? error.code : null;
    process.stderr.write(
      typeof code === "string" && /^[A-Z0-9_]+$/.test(code)
        ? `Cannot verify candidate database migrations (${code}).\n`
        : "Cannot verify candidate database migrations.\n",
    );
    return 1;
  } finally {
    await client.end().catch(() => undefined);
  }
}

if (import.meta.main) {
  void (async (): Promise<void> => {
    process.exitCode = await checkDeployMigrations();
  })();
}
