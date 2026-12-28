import type { PGlite } from "@electric-sql/pglite";
import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";

export async function migrateCloseReceiptFixture(
  pg: Pick<PGlite, "exec">,
): Promise<void> {
  await applyTestMigrations(
    pg,
    "20261207105630_accounting_period_close_receipts",
  );
}
