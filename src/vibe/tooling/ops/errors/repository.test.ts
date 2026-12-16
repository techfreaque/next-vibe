import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "../i18n";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

afterAll(async () => {
  await pg.close();
});

it("counts groups across all levels and excludes resolved groups", async () => {
  const { readOpsErrorCounts } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  await pg.exec(`
    CREATE TABLE error_logs (
      resolved boolean NOT NULL,
      level text NOT NULL,
      occurrences integer NOT NULL,
      last_seen timestamp NOT NULL
    );
  `);
  const empty = await readOpsErrorCounts(logger, t);
  expect(empty.success && empty.data).toEqual({ open: 0, recent: 0 });

  await pg.exec(`
    INSERT INTO error_logs VALUES
      (false, 'warn', 42, (now() at time zone 'UTC') - interval '20 minutes'),
      (false, 'error', 32, (now() at time zone 'UTC') - interval '70 minutes'),
      (true, 'error', 1, now() at time zone 'UTC');
  `);
  const result = await readOpsErrorCounts(logger, t);
  expect(result.success && result.data).toEqual({ open: 2, recent: 1 });
});
