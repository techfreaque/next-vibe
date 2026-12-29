import {
  applyTestMigrationStatements,
  createTestDatabase,
} from "next-vibe/tooling/testing/testing-suite/test-database";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { GraphResolution } from "next-vibe/dataflow/enum";

import { PaymentStatus } from "@/payment/enum";

import { AcquisitionMetric, AcquisitionSource } from "./acquisition";

let pg: PGlite;

const visitor = "45c83992-bbe4-496a-82a0-2d84e837e001";
const converted = "45c83992-bbe4-496a-82a0-2d84e837e002";
const search = "45c83992-bbe4-496a-82a0-2d84e837e003";
const account = "45c83992-bbe4-496a-82a0-2d84e837e004";
const owner = "45c83992-bbe4-496a-82a0-2d84e837e005";
const codeId = "45c83992-bbe4-496a-82a0-2d84e837e006";
const range = {
  from: new Date("2026-11-10T00:00:00Z"),
  to: new Date("2026-11-12T23:59:59Z"),
};

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  await pg.query(
    "INSERT INTO users (id, created_at, creator_slug, email, password, private_name, public_name, locale) VALUES ($1, '2026-11-11', NULL, 'account@example.invalid', 'x', 'Fixture', 'Fixture', 'en-GLOBAL'), ($2, '2026-10-01', 'sample-creator', 'owner@example.invalid', 'x', 'Fixture', 'Fixture', 'en-GLOBAL')",
    [account, owner],
  );
  await pg.query(
    `
    INSERT INTO leads (id, created_at, signed_up_at, converted_user_id, referral_code, metadata, business_name, country, language, source) VALUES
      ($1, '2026-11-10', null, null, null, '{"userAgent":"Mozilla/5.0"}', 'Fixture', 'US', 'en', 'enums.leadSource.website'),
      ($2, '2026-11-10', '2026-11-11', $4, null, '{"userAgent":"Mozilla/5.0"}', 'Fixture', 'US', 'en', 'enums.leadSource.website'),
      ($3, '2026-11-10', null, null, null, '{"createdFromTracking":true,"referer":"https://www.google.at/search?q=private","userAgent":"Mozilla/5.0"}', 'Fixture', 'US', 'en', 'enums.leadSource.website');
  `,
    [visitor, converted, search, account],
  );
  await pg.query(
    `
    INSERT INTO referral_codes (id, code, owner_user_id) VALUES ($1, 'CREATOR', $2)
  `,
    [codeId, owner],
  );
  await pg.query(
    `
    INSERT INTO growth_journeys
      (lead_id, first_landing_path, first_touch_at, first_ref_code, first_source, first_medium, first_campaign, first_channel, last_channel, first_channel_type, last_channel_type)
      VALUES ($1, '/story', '2026-11-10', 'CREATOR', 'reddit', 'social', 'Launch', 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct')
  `,
    [visitor],
  );
  await pg.query(
    `
    INSERT INTO growth_journeys (lead_id, user_id, first_touch_at, first_chat_at, first_channel, last_channel, first_channel_type, last_channel_type)
      VALUES ($1, $2, '2026-11-11', NULL, 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct')
  `,
    [converted, account],
  );
  await pg.query(
    "INSERT INTO chat_threads (id, user_id, lead_id, title, root_folder_id) VALUES ($1, $2, NULL, 'Fixture', 'private')",
    [converted, account],
  );
  await pg.query(
    "INSERT INTO chat_messages (thread_id, role, is_ai, created_at, author_id, content) VALUES ($1, 'user', false, '2026-11-11', $2, 'Fixture')",
    [converted, account],
  );
  await pg.query(
    "INSERT INTO user_referrals (referred_user_id, referral_code_id, created_at, referrer_user_id) VALUES ($1, $2, '2026-11-11', $3)",
    [account, codeId, owner],
  );
  await applyTestMigrationStatements(
    pg,
    "20261120011649_curious_vindicator",
    (statement) => statement.includes("INSERT INTO growth_visits"),
  );
  // Signed out and still the same person: no figure counts it.
  await pg.query(
    `INSERT INTO leads (id, created_at, continues_lead_id, business_name, country, language, source) VALUES (gen_random_uuid(), '2026-11-11', $1, 'Fixture', 'US', 'en', 'enums.leadSource.website')`,
    [converted],
  );
  await pg.query(
    `
    INSERT INTO growth_visits (lead_id, visited_at, source, medium, campaign, ref_code)
      VALUES ($1, '2026-11-12', 'reddit', 'social', 'Launch', 'CREATOR')
  `,
    [visitor],
  );
  await pg.query(
    `
    INSERT INTO payment_transactions (user_id, currency, amount, status, created_at) VALUES
      ($1, 'EUR', 12, $2, '2026-11-11'),
      ($1, 'USD', 20, $2, '2026-11-12'),
      ($1, 'EUR', 99, $3, '2026-11-12')
  `,
    [account, PaymentStatus.SUCCEEDED, PaymentStatus.FAILED],
  );
});

afterAll(async () => {
  await pg.close();
});

test("keeps measured referral visits, signup credit and paid activity separate", async () => {
  const { AcquisitionRepository } = await import("./acquisition-repository");
  const report = await AcquisitionRepository.summary({
    range,
    filters: { refCode: "CREATOR", sourceType: AcquisitionSource.CREATOR },
    currency: "EUR",
    page: 1,
  });
  expect(report.rows).toHaveLength(2);
  expect(report.totals).toMatchObject({
    visits: 2,
    leads: 2,
    signups: 1,
    firstChats: 1,
    payers: 1,
    revenue: 12,
  });
  expect(report.rows[0]).toMatchObject({
    source: "reddit",
    medium: "social",
    campaign: "Launch",
    visits: 2,
    leads: 1,
    signups: 0,
    payers: 0,
    revenue: 0,
  });
  expect(report.rows[1]).toMatchObject({
    source: null,
    visits: 0,
    leads: 1,
    signups: 1,
    firstChats: 1,
    payers: 1,
    revenue: 12,
  });
  const matching = await pg.query<{ id: string }>(
    "SELECT id FROM growth_visits WHERE referrer_host = 'google.at'",
  );
  expect(matching.rows).toHaveLength(1);
  const searchReport = await AcquisitionRepository.summary({
    range,
    filters: {
      sourceType: AcquisitionSource.SEARCH,
      referrerHost: "www.google.at",
    },
    currency: "EUR",
    page: 1,
  });
  expect(searchReport.rows[0]).toMatchObject({
    visits: 1,
    leads: 1,
    referrerHost: "google.at",
  });
  const creatorMatches = await drizzle(pg).execute<{ id: string }>(
    AcquisitionRepository.matchingLeadIds({
      sourceType: AcquisitionSource.CREATOR,
      refCode: "CREATOR",
    }),
  );
  expect(new Set(creatorMatches.rows.map(({ id }) => id))).toEqual(
    new Set([visitor, converted]),
  );
  const searchMatches = await drizzle(pg).execute<{ id: string }>(
    AcquisitionRepository.matchingLeadIds({
      sourceType: AcquisitionSource.SEARCH,
      referrerHost: "www.google.at",
    }),
  );
  expect(searchMatches.rows).toEqual([{ id: search }]);
  const referralTotals = await AcquisitionRepository.referralCodeSummary(
    ["CREATOR"],
    "USD",
  );
  expect(referralTotals.get("CREATOR")).toMatchObject({
    visits: 2,
    leads: 2,
    firstChats: 1,
    payers: 1,
    revenue: 20,
  });
  const breakdown = await AcquisitionRepository.leadDetails(
    [converted, search],
    "USD",
  );
  expect(breakdown.get(converted)).toMatchObject({
    visits: 0,
    signups: 1,
    payers: 1,
    revenue: 20,
    currency: "USD",
  });
  expect(breakdown.get(search)).toMatchObject({
    sourceType: AcquisitionSource.SEARCH,
    visits: 1,
  });
  for (const [metric, total] of [
    [AcquisitionMetric.VISITS, 2],
    [AcquisitionMetric.SIGNUPS, 1],
    [AcquisitionMetric.PAYERS, 1],
    [AcquisitionMetric.REVENUE, 12],
  ] as const) {
    const series = await AcquisitionRepository.series({
      range,
      resolution: GraphResolution.ONE_DAY,
      filters: { refCode: "CREATOR" },
      currency: "EUR",
      metric,
    });
    expect(series.reduce((sum, point) => sum + point.value, 0)).toBe(total);
  }
});

test("per-source split adds up to the unfiltered series", async () => {
  const { AcquisitionRepository } = await import("./acquisition-repository");
  for (const metric of [
    AcquisitionMetric.VISITS,
    AcquisitionMetric.SIGNUPS,
    AcquisitionMetric.PAYERS,
  ]) {
    const total = await AcquisitionRepository.series({
      range,
      resolution: GraphResolution.ONE_DAY,
      filters: {},
      currency: "EUR",
      metric,
    });
    const rows = await AcquisitionRepository.seriesBySource({
      range,
      resolution: GraphResolution.ONE_DAY,
      currency: "EUR",
      metric,
    });
    expect(rows.reduce((sum, row) => sum + Number(row.value), 0)).toBe(
      total.reduce((sum, point) => sum + point.value, 0),
    );
  }
  const signups = await AcquisitionRepository.seriesBySource({
    range,
    resolution: GraphResolution.ONE_DAY,
    currency: "EUR",
    metric: AcquisitionMetric.SIGNUPS,
  });
  expect(signups).toEqual([
    expect.objectContaining({
      sourceType: AcquisitionSource.CREATOR,
      value: 1,
    }),
  ]);
});

test("cohort conversion counts each first visit and excludes signup-only referral credit", async () => {
  const { QueryReferralsConversionRateRepository } =
    await import("@/referral/data-sources/referrals-conversion-rate/repository");
  const { QueryReferralsLeadClicksRepository } =
    await import("@/referral/data-sources/referrals-lead-clicks/repository");
  const period = { range, resolution: GraphResolution.ONE_DAY };
  const clicks =
    await QueryReferralsLeadClicksRepository.queryReferralsLeadClicks(period);
  const conversion =
    await QueryReferralsConversionRateRepository.queryReferralsConversionRate(
      period,
    );
  expect(
    clicks.success &&
      clicks.data.result.reduce((sum, point) => sum + point.value, 0),
  ).toBe(2);
  expect(
    conversion.success &&
      conversion.data.result.every((point) => point.value === 0),
  ).toBe(true);
});

test("excludes is_bot flagged crawler leads and their visits from growth stats and referral clicks", async () => {
  const botLead = "45c83992-bbe4-496a-82a0-2d84e837e099";
  await pg.query(
    `INSERT INTO leads (id, created_at, referral_code, metadata, is_bot, business_name, country, language, source)
     VALUES ($1, '2026-11-11', 'CREATOR', '{"userAgent":"Googlebot/2.1"}'::jsonb, true, 'Fixture', 'US', 'en', 'enums.leadSource.website')`,
    [botLead],
  );
  await pg.query(
    `INSERT INTO growth_visits (lead_id, visited_at, source, medium, campaign, ref_code)
     VALUES ($1, '2026-11-11', 'reddit', 'social', 'Launch', 'CREATOR')`,
    [botLead],
  );
  await pg.query(
    `INSERT INTO lead_referrals (id, lead_id, referral_code_id, created_at)
     VALUES ('45c83992-bbe4-496a-82a0-2d84e837e098', $1, $2, '2026-11-11')`,
    [botLead, codeId],
  );

  const { AcquisitionRepository } = await import("./acquisition-repository");
  const report = await AcquisitionRepository.summary({
    range,
    filters: { refCode: "CREATOR", sourceType: AcquisitionSource.CREATOR },
    currency: "EUR",
    page: 1,
  });
  expect(report.totals).toMatchObject({
    visits: 2,
    leads: 2,
    signups: 1,
    firstChats: 1,
    payers: 1,
    revenue: 12,
  });

  const referralTotals = await AcquisitionRepository.referralCodeSummary(
    ["CREATOR"],
    "USD",
  );
  expect(referralTotals.get("CREATOR")).toMatchObject({
    visits: 2,
    leads: 2,
  });

  const { QueryReferralsLeadClicksRepository } =
    await import("@/referral/data-sources/referrals-lead-clicks/repository");
  const clicks =
    await QueryReferralsLeadClicksRepository.queryReferralsLeadClicks({
      range,
      resolution: GraphResolution.ONE_DAY,
    });
  expect(
    clicks.success &&
      clicks.data.result.reduce((sum, point) => sum + point.value, 0),
  ).toBe(2);

  // Put both first visits in the same bucket and credit the human visit.
  await pg.query(
    "UPDATE growth_visits SET visited_at = '2026-11-10' WHERE lead_id = $1",
    [botLead],
  );
  await pg.query(
    "UPDATE growth_journeys SET user_id = NULL WHERE lead_id = $1",
    [converted],
  );
  await pg.query("UPDATE growth_journeys SET user_id = $1 WHERE lead_id = $2", [
    account,
    visitor,
  ]);
  const { QueryReferralsConversionRateRepository } =
    await import("@/referral/data-sources/referrals-conversion-rate/repository");
  const conversion =
    await QueryReferralsConversionRateRepository.queryReferralsConversionRate({
      range,
      resolution: GraphResolution.ONE_DAY,
    });
  expect(conversion.success && conversion.data.result[0]?.value).toBe(100);

  // Explicit leadDetails lookup still inspects a flagged lead when requested by ID
  const details = await AcquisitionRepository.leadDetails([botLead], "USD");
  expect(details.get(botLead)).toMatchObject({ visits: 1 });
});

test("prefers journeys, then the earliest signup link, then the earliest legacy conversion", async () => {
  const ids = Array.from(
    { length: 10 },
    (_, index) => `45c83992-bbe4-496a-82a0-2d84e837e${index + 100}`,
  );
  const [
    journeyUser,
    linkedUser,
    legacyUser,
    journeyLead,
    otherJourneyLead,
    earliestLink,
    laterLink,
    linkedLegacy,
    earliestLegacy,
    laterLegacy,
  ] = ids;
  await pg.query(
    `INSERT INTO users (id, created_at, email, password, private_name, public_name, locale)
     SELECT id, '2026-09-01'::timestamp, id::text || '@example.invalid', 'x', 'Fixture', 'Fixture', 'en-GLOBAL'
     FROM unnest(ARRAY[$1::uuid, $2::uuid, $3::uuid]) AS u(id)`,
    [journeyUser, linkedUser, legacyUser],
  );
  await pg.query(
    `INSERT INTO leads (id, created_at, signed_up_at, converted_user_id, business_name, country, language, source)
     VALUES ($1, '2026-09-01', null, null, 'Fixture', 'US', 'en', 'enums.leadSource.website'),
            ($2, '2026-09-01', null, null, 'Fixture', 'US', 'en', 'enums.leadSource.website'),
            ($3, '2026-09-01', null, null, 'Fixture', 'US', 'en', 'enums.leadSource.website'),
            ($4, '2026-09-01', null, null, 'Fixture', 'US', 'en', 'enums.leadSource.website'),
            ($5, '2026-09-01', '2026-09-02', $8, 'Fixture', 'US', 'en', 'enums.leadSource.website'),
            ($6, '2026-09-01', '2026-09-02', $9, 'Fixture', 'US', 'en', 'enums.leadSource.website'),
            ($7, '2026-09-02', '2026-09-02', $9, 'Fixture', 'US', 'en', 'enums.leadSource.website')`,
    [
      journeyLead,
      otherJourneyLead,
      earliestLink,
      laterLink,
      linkedLegacy,
      earliestLegacy,
      laterLegacy,
      linkedUser,
      legacyUser,
    ],
  );
  await pg.query(
    "INSERT INTO growth_journeys (lead_id, user_id, first_channel, last_channel, first_channel_type, last_channel_type) VALUES ($1, $2, 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct')",
    [journeyLead, journeyUser],
  );
  await pg.query(
    `INSERT INTO user_lead_links (lead_id, user_id, link_reason, linked_at)
     VALUES ($1, $4, 'signup', '2026-09-01'),
            ($2, $5, 'signup', '2026-09-01'),
            ($3, $5, 'signup', '2026-09-02')`,
    [otherJourneyLead, earliestLink, laterLink, journeyUser, linkedUser],
  );

  const { AcquisitionRepository } = await import("./acquisition-repository");
  const details = await AcquisitionRepository.leadDetails(ids.slice(3), "EUR");
  expect(ids.slice(3).map((id) => details.get(id)?.signups)).toEqual([
    1, 0, 1, 0, 0, 1, 0,
  ]);
});
