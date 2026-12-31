import { expect, test } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import { databaseEnv } from "../env";
import { scopedTranslation } from "./i18n";
import { SqlRepository } from "./repository";

const postgres = databaseEnv.DATABASE_URL.startsWith("postgres");
const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);

const run = async (
  query: string,
  limit: number,
): Promise<{ rows?: number; hasMore?: boolean; output: string }> => {
  const result = await SqlRepository.execute(
    { query, limit, dryRun: false, verbose: false },
    t,
    logger,
  );
  return result.success
    ? {
        rows: result.data.rowCount,
        hasMore: result.data.hasMore,
        output: result.data.output,
      }
    : { output: result.message };
};

test.skipIf(!postgres)("says when the row limit hid rows", async () => {
  const note = t("fields.hasMore.note", { limit: "5" });
  const cut = await run("SELECT generate_series(1, 6) AS n", 5);
  expect(cut).toMatchObject({ rows: 5, hasMore: true });
  expect(cut.output).toContain(note);

  const complete = await run("SELECT generate_series(1, 5) AS n", 5);
  expect(complete).toMatchObject({ rows: 5, hasMore: false });
  expect(complete.output).not.toContain(note);
});

test.skipIf(!postgres)("counts the rows a change touched", async () => {
  const table = `sql_tool_${crypto.randomUUID().replaceAll("-", "")}`;
  await run(`CREATE TABLE ${table} AS SELECT generate_series(1, 3) AS n`, 5);
  try {
    const changed = await run(`UPDATE ${table} SET n = n + 1`, 5);
    expect(changed.rows).toBe(3);
  } finally {
    await run(`DROP TABLE ${table}`, 5);
  }
});
