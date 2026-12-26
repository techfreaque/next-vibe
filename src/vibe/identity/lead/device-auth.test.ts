import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../../core/i18n/core/config";
import * as database from "../../database";
import { createEndpointLogger } from "../../logger/server";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("../../database", () => ({ ...database, db }));

afterAll(() => pg.close());

it("rejects malformed lead IDs before a lookup and distinguishes missing leads from database failures", async () => {
  const { LeadAuthRepository } = await import("./device-auth");
  const logger = createEndpointLogger(false, defaultLocale);
  const leadId = "00000000-0000-4000-8000-000000000001";

  // With no leads table yet, a query would fail instead of returning false.
  expect(
    await LeadAuthRepository.validateLeadId("0".repeat(36), logger),
  ).toBe(false);

  await pg.exec("CREATE TABLE leads (id uuid PRIMARY KEY)");
  expect(await LeadAuthRepository.validateLeadId(leadId, logger)).toBe(false);
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  expect(await LeadAuthRepository.validateLeadId(leadId, logger)).toBe(true);

  await pg.exec("DROP TABLE leads");
  const logError = mock(() => undefined);
  expect(
    await LeadAuthRepository.validateLeadId(leadId, {
      ...logger,
      error: logError,
    }),
  ).toBeNull();
  expect(logError).toHaveBeenCalledTimes(1);
});
