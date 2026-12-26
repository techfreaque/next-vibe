import { readFileSync } from "node:fs";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it } from "bun:test";

const pg = new PGlite();

afterAll(async () => {
  await pg.close();
});

const migration = readFileSync(
  path.join(
    process.cwd(),
    "drizzle/20261226214600_leads_email_statistics.sql",
  ),
  "utf8",
);

async function estimatedRows(addresses: number): Promise<number> {
  const list = Array.from(
    { length: addresses },
    (_, index) => `'user${(index + 1) * 18}@x.example'`,
  ).join(", ");
  const { rows } = await pg.query<{ "QUERY PLAN": string }>(
    `EXPLAIN SELECT id FROM leads WHERE lower(btrim(email)) IN (${list})`,
  );
  return Number(/rows=(\d+)/.exec(rows[0]?.["QUERY PLAN"] ?? "")?.[1]);
}

it("estimates a batch of lead addresses by address, not as a share of all leads", async () => {
  await pg.exec(`
    CREATE TABLE leads (id int PRIMARY KEY, email text);
    INSERT INTO leads
      SELECT i, CASE WHEN i % 18 = 0 THEN 'User' || i || '@x.example' END
      FROM generate_series(1, 40000) i;
    CREATE INDEX idx_leads_email_lower ON leads (lower(btrim(email)))
      WHERE email IS NOT NULL;
    ANALYZE leads;
  `);
  // The partial index alone: its own statistics are not used.
  expect(await estimatedRows(200)).toBeGreaterThan(10_000);
  for (const statement of migration.split("--> statement-breakpoint")) {
    await pg.exec(statement);
  }
  expect(await estimatedRows(200)).toBeLessThan(400);
});
