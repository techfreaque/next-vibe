import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";

import { databaseEnv } from "../src/vibe/database/env";
import {
  MIGRATIONS_TABLE,
  migrationSafetyIssue,
  readJournaledMigrations,
} from "../src/vibe/database/migrate/journal";
import { planMigrations } from "../src/vibe/database/migrate/match";

async function checkDeployMigrations(allowPending: boolean): Promise<number> {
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
    const table = `public.${MIGRATIONS_TABLE}`;
    const present = await client.query<{ journal_exists: boolean }>(
      "SELECT to_regclass($1) IS NOT NULL AS journal_exists",
      [table],
    );
    const applied = present.rows[0]?.journal_exists
      ? await client.query<{ hash: string; created_at: string }>(
          `SELECT hash, created_at FROM ${table}`,
        )
      : { rows: [] };
    const { missing, orderErrors } = planMigrations(
      migrations,
      applied.rows.map((row) => ({
        hash: row.hash,
        createdAt: Number(row.created_at),
      })),
    );
    if (orderErrors.length > 0) {
      process.stderr.write(
        `Candidate database migration order is invalid:\n${orderErrors.join("\n")}\n`,
      );
      return 1;
    }
    if (allowPending && missing.length > 0) {
      const db = drizzle(client);
      for (const migration of missing) {
        const issue = await migrationSafetyIssue(
          db,
          migration.tag,
          migration.sql,
        );
        if (issue) {
          process.stderr.write(
            `Unsafe candidate database migration: ${issue}\n`,
          );
          return 1;
        }
      }
      process.stdout.write(
        `Candidate can apply ${missing.length} migration(s) in order: ${missing.map(({ tag }) => tag).join(", ")}.\n`,
      );
      return 0;
    }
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
    process.exitCode = await checkDeployMigrations(
      process.argv.includes("--allow-pending"),
    );
  })();
}
