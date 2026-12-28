import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * First chat model: the first chat message stamps the chat step and the model
 * it went to, write-once, on the user's journey before the lead's. A journey
 * that chatted before models were recorded never gets a later model. PGlite.
 */

import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { GrowthJourneyRepository as GrowthJourneyRepositoryType } from "./repository";

let pg: PGlite;

// Loaded after the database mock is registered.
let GrowthJourneyRepository: typeof GrowthJourneyRepositoryType;

const guestLead = "5a1e0c2d-3b4f-4a6e-8c9d-0e1f2a3b4c01";
const userLead = "5a1e0c2d-3b4f-4a6e-8c9d-0e1f2a3b4c02";
const user = "5a1e0c2d-3b4f-4a6e-8c9d-0e1f2a3b4c03";
const oldLead = "5a1e0c2d-3b4f-4a6e-8c9d-0e1f2a3b4c04";
const otherLead = "5a1e0c2d-3b4f-4a6e-8c9d-0e1f2a3b4c05";
const logger = createEndpointLogger(false, defaultLocale);

async function journey(
  leadId: string,
): Promise<{ firstModel: string | null; chatted: boolean }> {
  const { rows } = await pg.query<{
    first_model: string | null;
    first_chat_at: Date | null;
  }>(
    "SELECT first_model, first_chat_at FROM growth_journeys WHERE lead_id = $1",
    [leadId],
  );
  const row = rows[0];
  return {
    firstModel: row?.first_model ?? null,
    chatted: Boolean(row?.first_chat_at),
  };
}

beforeAll(async () => {
  pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  ({ GrowthJourneyRepository } = await import("./repository"));
  await pg.query(
    "INSERT INTO users (id, email, password, private_name, public_name, locale) VALUES ($1, 'user@example.invalid', 'x', 'Fixture', 'Fixture', 'en-GLOBAL')",
    [user],
  );
  await pg.query(
    "INSERT INTO leads (id, business_name, country, language, source) SELECT id, 'Fixture', 'US', 'en', 'enums.leadSource.website' FROM unnest($1::uuid[]) AS l(id)",
    [[guestLead, userLead, oldLead, otherLead]],
  );
  await pg.query(
    `INSERT INTO growth_journeys (lead_id, user_id, first_chat_at, first_channel, last_channel, first_channel_type, last_channel_type) VALUES
      ($1, NULL, NULL, 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct'), ($2, $3, NULL, 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct'), ($4, NULL, '2026-11-01', 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct'), ($5, NULL, NULL, 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct')`,
    [guestLead, userLead, user, oldLead, otherLead],
  );
});

afterAll(async () => {
  await pg.close();
});

test("a guest's first message records the model it went to", async () => {
  await GrowthJourneyRepository.markFirstChat(
    { userId: null, leadId: guestLead },
    "venice-uncensored",
    logger,
  );
  expect(await journey(guestLead)).toEqual({
    firstModel: "venice-uncensored",
    chatted: true,
  });
});

test("later messages to another model never move the first model", async () => {
  await GrowthJourneyRepository.markFirstChat(
    { userId: null, leadId: guestLead },
    "glm-5-3-flash-uncensored",
    logger,
  );
  expect((await journey(guestLead)).firstModel).toBe("venice-uncensored");
});

test("the user's journey wins over the browser's lead", async () => {
  await GrowthJourneyRepository.markFirstChat(
    { userId: user, leadId: otherLead },
    "claude-sonnet-4-5",
    logger,
  );
  expect((await journey(userLead)).firstModel).toBe("claude-sonnet-4-5");
  expect(await journey(otherLead)).toEqual({
    firstModel: null,
    chatted: false,
  });
});

test("a journey that chatted before models were recorded stays empty", async () => {
  await GrowthJourneyRepository.markFirstChat(
    { userId: null, leadId: oldLead },
    "venice-uncensored",
    logger,
  );
  expect(await journey(oldLead)).toEqual({ firstModel: null, chatted: true });
});
