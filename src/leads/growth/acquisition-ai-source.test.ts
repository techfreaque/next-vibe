import { leads } from "next-vibe/identity/lead/db";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { AcquisitionSource } from "./acquisition";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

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
  await pg.exec(`
    ${looseTable(leads)}
    CREATE TABLE users (id uuid PRIMARY KEY, created_at timestamp, creator_slug text);
    CREATE TABLE growth_journeys (
      lead_id uuid PRIMARY KEY, user_id uuid, first_chat_at timestamp,
      first_landing_path text, first_touch_at timestamp, first_source text, first_medium text,
      first_campaign text, first_referrer_host text, first_ref_code text,
      last_landing_path text, last_touch_at timestamp, last_source text, last_medium text,
      last_campaign text, last_referrer_host text, last_ref_code text, signed_up_at timestamp
    );
    CREATE TABLE user_lead_links (lead_id uuid, user_id uuid, link_reason text, linked_at timestamp, created_at timestamp);
    CREATE TABLE referral_codes (id uuid PRIMARY KEY, code text UNIQUE, owner_user_id uuid);
    CREATE TABLE user_referrals (referred_user_id uuid, referral_code_id uuid, created_at timestamp);
    CREATE TABLE lead_referrals (id uuid PRIMARY KEY, lead_id uuid, referral_code_id uuid, created_at timestamp);
    CREATE TABLE chat_threads (id uuid PRIMARY KEY, user_id uuid, lead_id uuid);
    CREATE TABLE chat_messages (thread_id uuid, role text, is_ai boolean, created_at timestamp, author_id text);
    CREATE TABLE custom_skills (user_id uuid);
    CREATE TABLE payment_transactions (user_id uuid, currency text, amount numeric, status text, created_at timestamp);
  `);
  await pg.exec(
    await Bun.file("drizzle/20261120011649_curious_vindicator.sql").text(),
  );
  await pg.exec("ALTER TABLE growth_visits ADD COLUMN landing_path text");
  for (const id of [utmLead, legacyLead, referrerLead, campaignLead, searchLead]) {
    await pg.query(
      "INSERT INTO leads (id, created_at, user_agent) VALUES ($1, '2026-12-01', 'Mozilla/5.0')",
      [id],
    );
  }
  await pg.query(`
    INSERT INTO growth_journeys (lead_id, first_touch_at, first_source, first_referrer_host) VALUES
      ($1, '2026-12-01', 'chatgpt', NULL),
      ($2, '2026-12-01', 'chatgpt.com', NULL),
      ($3, '2026-12-01', NULL, 'chat.openai.com'),
      ($4, '2026-12-01', 'youtube', NULL),
      ($5, '2026-12-01', NULL, 'google.com')
  `, [utmLead, legacyLead, referrerLead, campaignLead, searchLead]);
  await pg.query(`
    INSERT INTO growth_visits (lead_id, visited_at, source, referrer_host) VALUES
      ($1, '2026-12-01', 'chatgpt', NULL),
      ($2, '2026-12-01', 'chatgpt.com', NULL),
      ($3, '2026-12-01', NULL, 'chat.openai.com'),
      ($4, '2026-12-01', 'youtube', NULL),
      ($5, '2026-12-01', NULL, 'google.com')
  `, [utmLead, legacyLead, referrerLead, campaignLead, searchLead]);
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
