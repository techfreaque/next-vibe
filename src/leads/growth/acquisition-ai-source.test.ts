import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { AcquisitionSource } from "./acquisition";

let pg: PGlite;

const utmLead = "45c83992-bbe4-496a-82a0-2d84e837f001";
const legacyLead = "45c83992-bbe4-496a-82a0-2d84e837f002";
const referrerLead = "45c83992-bbe4-496a-82a0-2d84e837f003";
const campaignLead = "45c83992-bbe4-496a-82a0-2d84e837f004";
const searchLead = "45c83992-bbe4-496a-82a0-2d84e837f005";
const range = {
  from: new Date("2026-12-01T00:00:00Z"),
  to: new Date("2026-12-02T23:59:59Z"),
};

beforeAll(async () => {
  pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  for (const id of [
    utmLead,
    legacyLead,
    referrerLead,
    campaignLead,
    searchLead,
  ]) {
    await pg.query(
      "INSERT INTO leads (id, created_at, user_agent, business_name, country, language, source) VALUES ($1, '2026-12-01', 'Mozilla/5.0', 'Fixture', 'US', 'en', 'enums.leadSource.website')",
      [id],
    );
  }
  await pg.query(
    `
    INSERT INTO growth_journeys (lead_id, first_touch_at, first_source, first_referrer_host, first_channel, last_touch_at, last_channel, first_channel_type, last_channel_type) VALUES
      ($1, '2026-12-01', 'chatgpt', NULL, 'direct', '2026-12-01', 'direct', 'enums.channelType.direct', 'enums.channelType.direct'),
      ($2, '2026-12-01', 'chatgpt.com', NULL, 'direct', '2026-12-01', 'direct', 'enums.channelType.direct', 'enums.channelType.direct'),
      ($3, '2026-12-01', NULL, 'chat.openai.com', 'direct', '2026-12-01', 'direct', 'enums.channelType.direct', 'enums.channelType.direct'),
      ($4, '2026-12-01', 'youtube', NULL, 'direct', '2026-12-01', 'direct', 'enums.channelType.direct', 'enums.channelType.direct'),
      ($5, '2026-12-01', NULL, 'google.com', 'direct', '2026-12-01', 'direct', 'enums.channelType.direct', 'enums.channelType.direct')
  `,
    [utmLead, legacyLead, referrerLead, campaignLead, searchLead],
  );
  await pg.query(
    `
    INSERT INTO growth_visits (lead_id, visited_at, source, referrer_host) VALUES
      ($1, '2026-12-01', 'chatgpt', NULL),
      ($2, '2026-12-01', 'chatgpt.com', NULL),
      ($3, '2026-12-01', NULL, 'chat.openai.com'),
      ($4, '2026-12-01', 'youtube', NULL),
      ($5, '2026-12-01', NULL, 'google.com')
  `,
    [utmLead, legacyLead, referrerLead, campaignLead, searchLead],
  );
});

afterAll(async () => {
  await pg.close();
});

test("AI assistants (UTM spellings and referrer hosts) are their own source type", async () => {
  const { AcquisitionRepository } = await import("./acquisition-repository");
  const ai = await AcquisitionRepository.summary({
    range,
    filters: { sourceType: AcquisitionSource.AI_ASSISTANT },
    currency: "EUR",
    page: 1,
  });
  expect(ai.totals.visits).toBe(3);
  expect(ai.totals.leads).toBe(3);
  const campaign = await AcquisitionRepository.summary({
    range,
    filters: { sourceType: AcquisitionSource.CAMPAIGN },
    currency: "EUR",
    page: 1,
  });
  expect(campaign.rows.map((row) => row.source)).toEqual(["youtube"]);
  const search = await AcquisitionRepository.summary({
    range,
    filters: { sourceType: AcquisitionSource.SEARCH },
    currency: "EUR",
    page: 1,
  });
  expect(search.totals.leads).toBe(1);
});
