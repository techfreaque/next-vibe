import { readMigrationFiles } from "drizzle-orm/migrator";
import { Client } from "pg";

import { databaseEnv } from "../src/vibe/database/env";

export function pendingMigrationCount(
  migrations: readonly { folderMillis: number }[],
  appliedThrough: number,
): number {
  // Drizzle's PostgreSQL migrator applies journal entries newer than the
  // most recent applied timestamp. Use its same comparison here.
  return migrations.filter(
    (migration) => migration.folderMillis > appliedThrough,
  ).length;
}

async function checkDeployMigrations(): Promise<number> {
  const client = new Client({
    connectionString: databaseEnv.DATABASE_URL,
    application_name: "vibe-deploy-migration-check",
    connectionTimeoutMillis: databaseEnv.DATABASE_CONNECT_TIMEOUT_MS,
    statement_timeout: databaseEnv.DATABASE_STATEMENT_TIMEOUT_MS,
    query_timeout: databaseEnv.DATABASE_QUERY_TIMEOUT_MS,
  });
  try {
    const migrations = readMigrationFiles({ migrationsFolder: "./drizzle" });
    await client.connect();
    await client.query("BEGIN READ ONLY");
    const { rows } = await client.query<{ applied_through: string }>(
      "SELECT COALESCE(max(created_at), 0) AS applied_through FROM public.__drizzle_migrations__",
    );
    await client.query("ROLLBACK");
    const appliedThrough = Number(rows[0]?.applied_through);
    if (!Number.isSafeInteger(appliedThrough)) {
      process.stderr.write("Could not read the database migration position.\n");
      return 1;
    }
    const pending = pendingMigrationCount(migrations, appliedThrough);
    if (pending > 0) {
      process.stderr.write(
        `Candidate needs ${String(pending)} database migration(s). Run the writer migration before rolling this node.\n`,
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
