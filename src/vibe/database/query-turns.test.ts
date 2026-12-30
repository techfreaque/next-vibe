import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "bun:test";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";

import { startPgliteServer } from "./pglite-server";
import { createStandardPool } from "./pool";

let engine: PGlite;
let server: ReturnType<typeof startPgliteServer>;
let pool: Pool;
const warnings: string[] = [];
const onWarning = (warning: Error): void => {
  warnings.push(warning.message);
};

beforeAll(async () => {
  engine = new PGlite();
  await engine.exec("CREATE TABLE steps (id int PRIMARY KEY)");
  server = startPgliteServer(engine, { port: 0 });
  await new Promise<void>((resolve) => {
    server.once("listening", resolve);
  });
  const address = server.address();
  const port = address && typeof address === "object" ? address.port : 0;
  pool = createStandardPool({
    connectionString: `postgres://postgres@127.0.0.1:${String(port)}/postgres`,
    max: 1,
    statementTimeoutMs: 0,
    queryTimeoutMs: 400,
  });
  process.on("warning", onWarning);
});
afterAll(async () => {
  process.off("warning", onWarning);
  await pool.end();
  server.close();
  await engine.close();
});

const nextTick = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 10);
  });

it("answers queries started together on one transaction, in their order", async () => {
  const seen = await drizzle(pool).transaction(async (tx) => {
    const results = await Promise.all(
      [1, 2, 3, 4, 5].map((id) =>
        tx.execute<{ id: number; before: number }>(
          sql`INSERT INTO steps VALUES (${id}) RETURNING id, (SELECT count(*)::int FROM steps) AS before`,
        ),
      ),
    );
    return results.map(({ rows }) => rows[0]);
  });
  await nextTick();
  expect(seen).toEqual(
    [1, 2, 3, 4, 5].map((id) => ({ id, before: id - 1 })),
  );
  expect(warnings).toEqual([]);
});

it("rolls back when one of them fails and keeps the connection usable", async () => {
  const db = drizzle(pool);
  await expect(
    db.transaction(async (tx) => {
      await Promise.all(
        [6, 6, 7, 8].map((id) => tx.execute(sql`INSERT INTO steps VALUES (${id})`)),
      );
    }),
  ).rejects.toThrow();
  const { rows } = await db.execute<{ total: number }>(
    sql`SELECT count(*)::int AS total FROM steps`,
  );
  expect(rows).toEqual([{ total: 5 }]);
  expect(warnings).toEqual([]);
});
