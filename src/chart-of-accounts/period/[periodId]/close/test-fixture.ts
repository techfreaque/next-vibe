import type { PGlite } from "@electric-sql/pglite";

export async function migrateCloseReceiptFixture(
  pg: Pick<PGlite, "exec">,
): Promise<void> {
  const migration = new URL(
    "../../../../../drizzle/20261207105630_accounting_period_close_receipts.sql",
    import.meta.url,
  );
  await pg.exec(await Bun.file(migration).text());
}
