import { PGlite } from "@electric-sql/pglite";
import { expect, test } from "bun:test";

import { schedulePgliteAnalyze, stopPgliteAnalyze } from "./pglite-engine";

test("startup refreshes missing and changed planner statistics, leaving recent ones alone", async () => {
  const pg = new PGlite();
  try {
    await pg.exec(`
      CREATE TABLE recent (id integer);
      CREATE TABLE changed (id integer);
      CREATE TABLE new_table (id integer);
      INSERT INTO recent VALUES (1);
      INSERT INTO changed VALUES (1);
      ANALYZE recent;
      ANALYZE changed;
    `);
    await pg.exec(`
      INSERT INTO changed SELECT n FROM generate_series(2, 200) AS n;
      INSERT INTO new_table VALUES (1);
      SELECT pg_stat_force_next_flush();
    `);
    const stats = () =>
      pg.query<{ relname: string; last_analyze: string | null; changes: number }>(`
        SELECT relname::text, last_analyze::text, n_mod_since_analyze::int AS changes
        FROM pg_stat_user_tables
        WHERE relname IN ('recent', 'changed', 'new_table')
        ORDER BY relname
      `);
    const before = await stats();

    await schedulePgliteAnalyze(pg, () => true);

    const after = await stats();
    expect(before.rows.map((row) => row.relname)).toEqual([
      "changed",
      "new_table",
      "recent",
    ]);
    expect(before.rows[0]?.changes).toBeGreaterThan(50);
    expect(before.rows[1]?.last_analyze).toBeNull();
    expect(after.rows[1]?.last_analyze).not.toBeNull();
    expect(after.rows[0]?.last_analyze).not.toBe(before.rows[0]?.last_analyze);
    expect(after.rows[2]?.last_analyze).toBe(before.rows[2]?.last_analyze);
  } finally {
    stopPgliteAnalyze();
    await pg.close();
  }
});
