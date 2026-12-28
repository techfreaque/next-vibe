import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../../core/i18n/core/config";
import * as database from "../../database";
import { createEndpointLogger } from "../../logger/server";

let pg: PGlite;

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("../../database", () => ({ ...database, db: drizzle(pg) }));
});

afterAll(() => pg.close());

it("rejects malformed lead IDs before a lookup and distinguishes missing leads from database failures", async () => {
  const { LeadAuthRepository } = await import("./device-auth");
  const logger = createEndpointLogger(false, defaultLocale);
  const leadId = "00000000-0000-4000-8000-000000000001";

  await pg.exec("ALTER TABLE leads RENAME TO offline_leads");
  // While the leads table is unavailable, a query would fail instead of returning false.
  expect(await LeadAuthRepository.validateLeadId("0".repeat(36), logger)).toBe(
    false,
  );

  await pg.exec("ALTER TABLE offline_leads RENAME TO leads");
  expect(await LeadAuthRepository.validateLeadId(leadId, logger)).toBe(false);
  await pg.query(
    "INSERT INTO leads (id, business_name, country, language, source) VALUES ($1, 'Fixture', 'US', 'en', 'enums.leadSource.website')",
    [leadId],
  );
  expect(await LeadAuthRepository.validateLeadId(leadId, logger)).toBe(true);

  await pg.exec("ALTER TABLE leads RENAME TO offline_leads");
  const logError = mock(() => undefined);
  expect(
    await LeadAuthRepository.validateLeadId(leadId, {
      ...logger,
      error: logError,
    }),
  ).toBeNull();
  expect(logError).toHaveBeenCalledTimes(1);
});
