// Entrypoint for the disposable PostgreSQL service in the GitHub test workflow.
import "server-only";

import { defaultLocale } from "../../../core/i18n/core/config";
import { createEndpointLogger } from "../../../logger/server";
import { assertTestEnvironment } from "../production-guard.mjs";

async function setupDatabase(): Promise<boolean> {
  const databaseUrl = process.env["DATABASE_URL"];
  const parsed = databaseUrl ? URL.parse(databaseUrl) : null;
  if (
    !parsed ||
    (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") ||
    parsed.pathname !== "/vibe_test"
  ) {
    process.stderr.write(
      "Database setup requires the disposable vibe_test database.\n",
    );
    return false;
  }
  assertTestEnvironment();

  const { closeDatabase } = await import("../../../database");
  const { deployDbFunctions } =
    await import("../../../database/db-functions/deploy");
  const { DatabaseMigrationRepository } =
    await import("../../../database/migrate/repository");
  const { SeedRepository } = await import("../../../database/seed/repository");
  const { resolveTestAdminUser } =
    await import("../testing-suite/resolve-test-user");
  const logger = createEndpointLogger(false, defaultLocale);
  try {
    const migrated = await DatabaseMigrationRepository.migrate(logger);
    if (!migrated.success) {
      return false;
    }

    await deployDbFunctions(logger);
    // Test account cleanup requires the configured admin created by dev seeds.
    const seeded = await SeedRepository.seed("dev", logger);
    if (!seeded.success) {
      return false;
    }
    await resolveTestAdminUser();
    return true;
  } finally {
    await closeDatabase(logger);
  }
}

void setupDatabase().then((ready) => process.exit(ready ? 0 : 1));
