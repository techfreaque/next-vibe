import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";

import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import { assertTestDatabase } from "../../tooling/testing/production-guard.mjs";
import { TEMP_DIR } from "../../working-paths";
import { databaseEnv, usesPglite } from "../env";
import { createStandardPool } from "../pool";
import { runStartupSeeds } from "./startup-receipt";

const postgres = !usesPglite();
const logger = createEndpointLogger(false, defaultLocale);
const revision = "a".repeat(40);
const nextRevision = "b".repeat(40);
const pool = createStandardPool({
  connectionString: databaseEnv.DATABASE_URL,
  max: 3,
  statementTimeoutMs: 2000,
});
const database = drizzle(pool);
let tempDir: string;

beforeAll(async () => {
  if (postgres) {
    assertTestDatabase(databaseEnv.DATABASE_URL, "seed receipt tests");
    tempDir = await mkdtemp(join(TEMP_DIR, "startup-seed-receipt-"));
  }
});

afterAll(async () => {
  await pool.end();
  if (tempDir) {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test.skipIf(!postgres)("reuses only a completed receipt in the same container and database", async () => {
  const receiptPath = join(tempDir, "first-container");
  const seed = mock(async () => true);

  await runStartupSeeds(database, receiptPath, revision, false, logger, seed);
  await runStartupSeeds(database, receiptPath, revision, false, logger, seed);
  expect(seed).toHaveBeenCalledTimes(1);

  await runStartupSeeds(database, receiptPath, nextRevision, false, logger, seed);
  await runStartupSeeds(database, receiptPath, nextRevision, true, logger, seed);
  expect(seed).toHaveBeenCalledTimes(3);

  await database.execute(sql`DROP TABLE public.__vibe_startup_seeds`);
  await runStartupSeeds(database, receiptPath, nextRevision, false, logger, seed);
  await runStartupSeeds(database, join(tempDir, "new-container"), nextRevision, false, logger, seed);
  expect(seed).toHaveBeenCalledTimes(5);
});

test.skipIf(!postgres)("retries incomplete seeds and serializes simultaneous starts", async () => {
  const receiptPath = join(tempDir, "parallel-starts");
  const seed = mock(async () => true);
  await runStartupSeeds(database, receiptPath, revision, false, logger, async () => false);
  await runStartupSeeds(database, receiptPath, revision, false, logger, async (_, incomplete) => {
    incomplete();
    return true;
  });
  const quietLogger = { ...logger, error: mock(() => undefined) };
  await runStartupSeeds(database, receiptPath, revision, false, quietLogger, async (seedLogger) => {
    seedLogger.error("Seed step failed");
    return true;
  });
  expect(quietLogger.error).toHaveBeenCalledTimes(1);
  const { rows } = await database.execute(sql`SELECT 1 FROM public.__vibe_startup_seeds`);
  expect(rows).toHaveLength(0);

  await Promise.all([
    runStartupSeeds(database, receiptPath, revision, false, logger, seed),
    runStartupSeeds(database, receiptPath, revision, false, logger, seed),
  ]);
  expect(seed).toHaveBeenCalledTimes(1);
});
