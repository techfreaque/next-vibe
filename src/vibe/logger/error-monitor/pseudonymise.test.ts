/**
 * Account deletion pseudonymises error logs: rows stay, every copy of the
 * account id (message, stack, metadata, per-day user lists) becomes one
 * random pseudonym; other users' ids are untouched.
 */
import { randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import {
  createDeletedUserPseudonym,
  pseudonymiseUserInErrorLogs,
} from "./pseudonymise";

const pg = new PGlite();
const fixtureDb = drizzle(pg);
const deleted = randomUUID();
const other = randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE error_logs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      message text NOT NULL,
      stack_trace text,
      metadata jsonb DEFAULT '[]',
      fingerprint text NOT NULL UNIQUE
    );
    CREATE TABLE error_log_daily (
      fingerprint text NOT NULL,
      day timestamp NOT NULL,
      user_ids jsonb NOT NULL DEFAULT '[]',
      PRIMARY KEY (fingerprint, day)
    );
  `);
  await pg.query(
    `INSERT INTO error_logs (message, stack_trace, metadata, fingerprint) VALUES
      ($1, $2, $3, 'a'), ('unrelated', null, $4, 'b')`,
    [
      `Wallet missing for user ${deleted.toUpperCase()}`,
      `at handler (${deleted})`,
      JSON.stringify([{ userId: deleted, nested: { ids: [deleted, other] } }]),
      JSON.stringify([{ userId: other }]),
    ],
  );
  await pg.query(
    `INSERT INTO error_log_daily (fingerprint, day, user_ids) VALUES
      ('a', '2026-11-01', $1), ('a', '2026-11-02', $2), ('b', '2026-11-01', $3)`,
    [
      JSON.stringify([deleted, other]),
      JSON.stringify([deleted]),
      JSON.stringify([other]),
    ],
  );
});

afterAll(async () => {
  await pg.close();
});

test("pseudonyms never look like account ids", () => {
  const pseudonym = createDeletedUserPseudonym();
  expect(pseudonym).toMatch(/^deleted-[0-9a-f]{12}$/);
  expect(createDeletedUserPseudonym()).not.toBe(pseudonym);
});

test("replaces every copy of the deleted account id and keeps the rows", async () => {
  const result = await pseudonymiseUserInErrorLogs(fixtureDb, deleted);
  expect(result.errorLogRows).toBe(1);
  expect(result.dailyRows).toBe(2);

  const logs = await pg.query<{ message: string; stack_trace: string | null; metadata: string }>(
    "SELECT message, stack_trace, metadata::text AS metadata FROM error_logs ORDER BY fingerprint",
  );
  expect(logs.rows).toHaveLength(2);
  const [hit, untouched] = logs.rows;
  const dump = JSON.stringify(logs.rows).toLowerCase();
  expect(dump).not.toContain(deleted);
  expect(hit?.message).toContain(result.pseudonym);
  expect(hit?.stack_trace).toContain(result.pseudonym);
  expect(hit?.metadata).toContain(other);
  expect(untouched?.metadata).toContain(other);

  const daily = await pg.query<{ user_ids: string[] }>(
    "SELECT user_ids FROM error_log_daily ORDER BY fingerprint, day",
  );
  expect(daily.rows.map((r) => [...r.user_ids].sort())).toEqual([
    [result.pseudonym, other].sort(),
    [result.pseudonym],
    [other],
  ]);
});

test("a malformed id changes nothing", async () => {
  const result = await pseudonymiseUserInErrorLogs(fixtureDb, "%");
  expect(result.errorLogRows).toBe(0);
  expect(result.dailyRows).toBe(0);
});
