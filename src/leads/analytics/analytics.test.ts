import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import { CreditTransactionType } from "@/credits/enum";
import { CHROME_131_CRAWLER_UA } from "@/leads/growth/chrome-131-crawler";
import { PaymentStatus } from "@/payment/enum";

import {
  AbuseGroupBy,
  BotFamily,
  FunnelReach,
  LeadChannelFilter,
  LeadDeviceFilter,
  LeadDimension,
  NONE_FILTER_VALUE,
  TrafficFilter,
} from "./enum";

let pg: PGlite;

const now = new Date("2026-11-21T12:00:00Z");
const win = resolveAnalyticsWindow({ range: AnalyticsRange.LAST_7_DAYS }, now);

const id = (n: number): string =>
  `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;

const macUa = (major: number): string =>
  `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;

const windowsChromeUa = (major: number): string =>
  `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;

const minute = (m: number): string =>
  `2027-02-10 12:${String(m).padStart(2, "0")}:00`;

const acquisitionActor = {
  user: {
    id: id(1),
    leadId: id(1),
    roles: [UserRole.ADMIN],
    isPublic: false as const,
  },
  platform: Platform.CLI,
};

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  await pg.exec(`
    -- Supply common seed values for fields outside the analytics scenarios.
    ALTER TABLE leads ALTER COLUMN business_name SET DEFAULT '';
    ALTER TABLE leads ALTER COLUMN country SET DEFAULT 'US';
    ALTER TABLE leads ALTER COLUMN language SET DEFAULT 'en';
    ALTER TABLE leads ALTER COLUMN source SET DEFAULT 'enums.leadSource.website';
    ALTER TABLE users ALTER COLUMN email SET DEFAULT gen_random_uuid()::text || '@synthetic-market.acme';
    ALTER TABLE users ALTER COLUMN private_name SET DEFAULT 'Fixture';
    ALTER TABLE users ALTER COLUMN public_name SET DEFAULT 'Fixture';
    ALTER TABLE users ALTER COLUMN password SET DEFAULT 'x';
    ALTER TABLE users ALTER COLUMN locale SET DEFAULT 'en-GLOBAL';
    ALTER TABLE growth_journeys ALTER COLUMN first_channel SET DEFAULT 'direct';
    ALTER TABLE growth_journeys ALTER COLUMN first_channel_type SET DEFAULT 'enums.channelType.direct';
    ALTER TABLE growth_journeys ALTER COLUMN last_channel SET DEFAULT 'direct';
    ALTER TABLE growth_journeys ALTER COLUMN last_channel_type SET DEFAULT 'enums.channelType.direct';
    ALTER TABLE chat_threads ALTER COLUMN title SET DEFAULT 'Fixture';
    ALTER TABLE chat_threads ALTER COLUMN root_folder_id SET DEFAULT 'private';
    ALTER TABLE payment_transactions ALTER COLUMN mode SET DEFAULT 'enums.checkoutMode.subscription';
    ALTER TABLE credit_transactions ALTER COLUMN amount SET DEFAULT 0;
    ALTER TABLE credit_transactions ALTER COLUMN balance_after SET DEFAULT 0;
  `);
  const day = "2026-11-19 10:00:00";
  // 1: human via google, signed up + verified + paid
  // 2: human direct, chatted only, burned free credits
  // 3-14: python-requests burst from 203.0.113.0/24
  // 15: Meta crawler, 16: no UA, 17: Googlebot (old, previous window)
  await pg.exec(`
    INSERT INTO users (id, created_at, email_verified) VALUES ('${id(901)}', '${day}', true);
    INSERT INTO leads (id, created_at, country, email, business_name, device_type, browser, os,
      ip_address, user_agent, referral_code, converted_user_id, signed_up_at) VALUES
      ('${id(1)}', '${day}', 'DE', 'a@x.test', 'a', 'enums.deviceType.desktop', 'Chrome', 'Windows', '81.2.3.4',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0 Safari/537.36', NULL, '${id(901)}', '${day}'),
      ('${id(2)}', '${day}', 'US', NULL, 'b', 'enums.deviceType.mobile', 'Safari', 'iOS', '2001:db8:42:1::5',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) Safari/604.1', NULL, NULL, NULL),
      ('${id(15)}', '${day}', 'US', NULL, 'm', 'enums.deviceType.bot', NULL, NULL, '31.13.1.1',
        'facebookexternalhit/1.1', NULL, NULL, NULL),
      ('${id(16)}', '${day}', 'US', NULL, 'n', NULL, NULL, NULL, 'not-an-ip', NULL, NULL, NULL, NULL),
      ('${id(17)}', '2026-11-10 10:00:00', 'US', NULL, 'g', 'enums.deviceType.bot', NULL, NULL, '66.249.1.1',
        'Mozilla/5.0 (compatible; Googlebot/2.1)', NULL, NULL, NULL);
    INSERT INTO leads (id, created_at, country, business_name, ip_address, user_agent)
      SELECT ('00000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid, '2026-11-20 01:00:00'::timestamp + g * interval '1 minute',
        'US', 'burst', '203.0.113.' || g, 'python-requests/2.32.3'
      FROM generate_series(3, 14) g;
    -- Visitor country from the IP differs from the locale region on purpose.
    UPDATE leads SET geo_country = 'BR' WHERE id = '${id(1)}';
    UPDATE leads SET geo_country = 'ZZ' WHERE id = '${id(2)}';
    INSERT INTO growth_journeys
      (lead_id, user_id, first_channel, first_channel_type, first_source, first_medium, first_campaign,
       first_referrer_host, first_landing_path, first_ref_code, first_touch_at, signed_up_at, first_chat_at, first_paid_at)
    VALUES
      ('${id(1)}', '${id(901)}', 'google.com', 'enums.channelType.organic', NULL, NULL, NULL, 'google.com',
        '/en-US/story', NULL, '${day}', '${day}', '${day}', '2026-11-19 12:00:00'),
      ('${id(2)}', NULL, 'direct', 'enums.channelType.direct', NULL, NULL, NULL, NULL,
        '/en-US', NULL, '${day}', NULL, '${day}', NULL);
    INSERT INTO growth_visits (lead_id, visited_at) VALUES
      ('${id(1)}', '${day}'), ('${id(1)}', '2026-11-20 10:00:00'), ('${id(2)}', '${day}');
    INSERT INTO payment_transactions (user_id, amount, currency, status, created_at) VALUES ('${id(901)}', 8, 'USD', '${PaymentStatus.SUCCEEDED}', '2026-11-19 12:00:00');
    INSERT INTO credit_wallets (id, lead_id, user_id) VALUES ('${id(801)}', '${id(2)}', NULL);
    INSERT INTO credit_transactions (wallet_id, type, metadata, created_at) VALUES
      ('${id(801)}', '${CreditTransactionType.USAGE}', '{"freeCreditsUsed": 1.5, "actorLeadId": "${id(2)}"}', '${day}'),
      ('${id(801)}', '${CreditTransactionType.USAGE}', '{"freeCreditsUsed": 0.5}', '${day}');
  `);
});

afterAll(async () => {
  await pg.close();
});

test("acquisition core counts humans, bots and funnel events in the window", async () => {
  const { computeAcquisitionCore } = await import("./acquisition/repository");
  const core = await computeAcquisitionCore(win, {});
  expect(core.kpis.humanLeads.value).toBe(2);
  // 12 scripts + Meta; the lead without a user agent is unknown, not a bot.
  expect(core.kpis.botLeads.value).toBe(13);
  expect(core.kpis.unknownLeads.value).toBe(1);
  expect(core.kpis.botLeads.previous).toBe(1);
  expect(core.kpis.visits.value).toBe(3);
  expect(core.kpis.visitors.value).toBe(2);
  expect(core.kpis.signups.value).toBe(1);
  expect(core.kpis.firstChats.value).toBe(2);
  expect(core.kpis.payers.value).toBe(1);
  const sum = (key: string): number =>
    (core.trend.series.find((entry) => entry.key === key)?.values ?? []).reduce(
      (total, value) => total + value,
      0,
    );
  expect(sum("humanLeads")).toBe(core.kpis.humanLeads.value);
  expect(sum("botLeads")).toBe(core.kpis.botLeads.value);
  expect(sum("signups")).toBe(core.kpis.signups.value);
  expect(sum("payers")).toBe(core.kpis.payers.value);
  expect(sum("visits")).toBe(core.kpis.visits.value);
  expect(core.kpis.humanVisits.value + core.kpis.botVisits.value).toBe(
    core.kpis.visits.value,
  );

  const humans = await computeAcquisitionCore(win, {
    traffic: TrafficFilter.HUMANS,
    channelType: LeadChannelFilter.ORGANIC,
  });
  expect(humans.kpis.humanLeads.value).toBe(1);
  expect(humans.kpis.botLeads.value).toBe(0);
});

test("breakdowns use filter-ready keys and classify bot families", async () => {
  const { computeAcquisitionBreakdown } =
    await import("./acquisition/repository");
  const channels = await computeAcquisitionBreakdown(
    win,
    {},
    LeadDimension.CHANNEL_TYPE,
  );
  const keys = channels.map((row) => row.key);
  expect(keys).toContain(LeadChannelFilter.UNATTRIBUTED);
  expect(keys).toContain(LeadChannelFilter.ORGANIC);
  const organic = channels.find((row) => row.key === LeadChannelFilter.ORGANIC);
  expect(organic?.metrics.revenueUsd).toBe(8);

  const agents = await computeAcquisitionBreakdown(
    win,
    {},
    LeadDimension.BOT_FAMILY,
  );
  const byKey = new Map(agents.map((row) => [row.key, row.metrics.leads]));
  expect(byKey.get(BotFamily.AUTOMATION)).toBe(12);
  expect(byKey.get(BotFamily.META)).toBe(1);
  expect(byKey.get(BotFamily.NO_UA)).toBe(1);
  expect(byKey.get(BotFamily.HUMAN)).toBe(2);

  const noSource = await computeAcquisitionBreakdown(
    win,
    { source: NONE_FILTER_VALUE },
    LeadDimension.SOURCE,
  );
  expect(noSource[0]?.metrics.leads).toBe(16);
});

test("acquisition renders the response dimension in CLI and MCP breakdown headers", async () => {
  await import("next-vibe/platforms/cli/runtime/cli-widget-plugin");
  const { CliResultFormatter } =
    await import("next-vibe/unified-ui/renderers/cli/response/result-formatter");
  const { default: definition } = await import("./acquisition/definition");
  const { AcquisitionReportRepository } =
    await import("./acquisition/repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const translation = definition.GET.scopedTranslation.scopedT(defaultLocale);
  const t = translation.t.bind(translation);
  const window = {
    range: AnalyticsRange.CUSTOM,
    from: "2026-11-15",
    to: "2026-11-21",
  };

  const defaultReport = await AcquisitionReportRepository.getReport(
    definition.GET.requestSchema.parse(window),
    t,
    logger,
    acquisitionActor,
  );
  expect(defaultReport.success && defaultReport.data.dimensionUsed).toBe(
    LeadDimension.CHANNEL,
  );

  const report = await AcquisitionReportRepository.getReport(
    definition.GET.requestSchema.parse({
      ...window,
      dimension: LeadDimension.COUNTRY,
    }),
    t,
    logger,
    acquisitionActor,
  );
  expect(report.success).toBe(true);
  if (!report.success) {
    return;
  }
  const data = definition.GET.responseSchema.parse(report.data);
  expect(data.dimensionUsed).toBe(LeadDimension.COUNTRY);
  expect(data.breakdown.map((row) => row.key)).toContain("BR");

  const agentsReport = await AcquisitionReportRepository.getReport(
    definition.GET.requestSchema.parse({
      ...window,
      dimension: LeadDimension.BOT_FAMILY,
    }),
    t,
    logger,
    acquisitionActor,
  );
  expect(agentsReport.success).toBe(true);
  if (agentsReport.success) {
    expect(agentsReport.data.agents).toEqual(
      agentsReport.data.breakdown.slice(0, 20),
    );
    expect(agentsReport.data.agents).toEqual(data.agents);
  }

  for (const platform of [Platform.CLI, Platform.MCP]) {
    const output = await CliResultFormatter.renderWithEndpoint(
      data,
      definition.GET,
      defaultLocale,
      logger,
      { isPublic: true, leadId: id(1), roles: [] },
      platform,
    );
    expect(output).toMatch(
      /Visitor country\s*\|?\s*First payments\s*\|?\s*Signups\s*\|?\s*Leads/,
    );
  }
});

test("abuse report flags the /24 burst and non-user free-credit burn", async () => {
  const { computeFlaggedSummary } = await import("./abuse/repository");
  const summary = await computeFlaggedSummary(
    win,
    {},
    AbuseGroupBy.IP_PREFIX,
    10,
  );
  expect(summary.flaggedClusters.value).toBe(1);
  expect(summary.topKey).toBe("203.0.113.0/24");
  expect(summary.topLeads).toBe(12);
});

test("list drill-down ids match the report filters", async () => {
  const { matchingLeadIdsSql } = await import("./segment-sql");
  const { db } = await import("next-vibe/database");
  const run = async (
    sqlQuery: ReturnType<typeof matchingLeadIdsSql>,
  ): Promise<number> => {
    if (!sqlQuery) {
      return -1;
    }
    const { rows } = await db.execute(sqlQuery);
    return rows.length;
  };
  expect(
    await run(
      matchingLeadIdsSql({
        createdFrom: "2026-11-15",
        createdTo: "2026-11-21",
        traffic: TrafficFilter.BOTS,
      }),
    ),
  ).toBe(13);
  expect(
    await run(
      matchingLeadIdsSql({
        createdFrom: "2026-11-15",
        createdTo: "2026-11-21",
        traffic: TrafficFilter.UNKNOWN,
      }),
    ),
  ).toBe(1);
  expect(
    await run(
      matchingLeadIdsSql({
        createdFrom: "2026-11-15",
        createdTo: "2026-11-21",
        traffic: TrafficFilter.NOT_BOTS,
      }),
    ),
  ).toBe(3);
  expect(await run(matchingLeadIdsSql({ ipPrefix: "203.0.113.0/24" }))).toBe(
    12,
  );
  expect(await run(matchingLeadIdsSql({ ipPrefix: "2001:db8:42::/48" }))).toBe(
    1,
  );
  expect(
    await run(
      matchingLeadIdsSql({
        reached: FunnelReach.PAID,
        reachedFrom: "2026-11-19",
        reachedTo: "2026-11-19",
      }),
    ),
  ).toBe(1);
  expect(
    await run(
      matchingLeadIdsSql({
        reached: FunnelReach.VISITED,
        reachedFrom: "2026-11-20",
        reachedTo: "2026-11-20",
      }),
    ),
  ).toBe(1);
  expect(matchingLeadIdsSql({})).toBeNull();
  // country = visitor country from the IP, localeCountry = chosen locale region
  expect(await run(matchingLeadIdsSql({ country: "br" }))).toBe(1);
  expect(await run(matchingLeadIdsSql({ country: "DE" }))).toBe(0);
  expect(await run(matchingLeadIdsSql({ localeCountry: "de" }))).toBe(1);
});

test("country breakdown uses the visitor country, locale region stays its own dimension", async () => {
  const { computeAcquisitionBreakdown } =
    await import("./acquisition/repository");
  const countries = await computeAcquisitionBreakdown(
    win,
    {},
    LeadDimension.COUNTRY,
  );
  const byCountry = new Map(
    countries.map((row) => [row.key, row.metrics.leads]),
  );
  expect(byCountry.get("BR")).toBe(1);
  expect(byCountry.get("ZZ")).toBe(1);
  expect(byCountry.get("DE")).toBeUndefined();
  const locales = await computeAcquisitionBreakdown(
    win,
    {},
    LeadDimension.LOCALE_COUNTRY,
  );
  expect(
    new Map(locales.map((row) => [row.key, row.metrics.leads])).get("DE"),
  ).toBe(1);
});

test("overview topSources reconcile with the overview totals", async () => {
  const { getAcquisitionOverview } = await import("./overview");
  const logger = createEndpointLogger(false, defaultLocale);
  const { computeAcquisitionCore } = await import("./acquisition/repository");
  const core = await computeAcquisitionCore(win, {});
  await pg.exec(`
    UPDATE users SET email = 'member@synthetic-market.acme' WHERE id = '${id(901)}';
    INSERT INTO users (id, created_at, email_verified, email) VALUES ('${id(8901)}', '2024-11-19 12:00:00', true, 'reserved@example.test');
    INSERT INTO payment_transactions
      (user_id, amount, currency, status, created_at, metadata, provider_session_id, provider_payment_intent_id)
    VALUES
      ('${id(901)}', 100, 'USD', '${PaymentStatus.SUCCEEDED}', '2026-11-19 12:00:00', '{"type":"accounting_fixture"}', NULL, NULL),
      ('${id(901)}', 200, 'USD', '${PaymentStatus.SUCCEEDED}', '2026-11-19 12:00:00', NULL, 'cs_test_headline', NULL),
      ('${id(901)}', 300, 'USD', '${PaymentStatus.SUCCEEDED}', '2026-11-19 12:00:00', NULL, NULL, 'pi_fixture_headline'),
      ('${id(8901)}', 400, 'USD', '${PaymentStatus.SUCCEEDED}', '2026-11-19 12:00:00', NULL, NULL, NULL);
  `);
  const result = await getAcquisitionOverview(win, logger, defaultLocale);
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const total = (metric: string): number =>
    result.data.topSources.reduce(
      (sum, row) => sum + (row.metrics[metric] ?? 0),
      0,
    );
  expect(total("leads")).toBe(core.kpis.humanLeads.value);
  expect(total("signups")).toBe(core.kpis.signups.value);
  expect(total("payers")).toBe(1);
  expect(total("revenueUsd")).toBe(8);
});

/**
 * Production shape (2026-11-22): the lead-id middleware stored the user agent
 * and IP only in leads.metadata, the typed columns stayed NULL on every row.
 * Window Oct 1-7 (previous Sep 24-30) keeps these rows out of the tests above.
 */
const octWin = resolveAnalyticsWindow(
  { range: AnalyticsRange.CUSTOM, from: "2026-10-01", to: "2026-10-07" },
  now,
);

async function seedProductionShape(): Promise<void> {
  const chrome =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";
  const meta =
    "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)";
  const lead = (n: number, at: string, ua: string | null, ip: string): string =>
    `('${id(n)}', '${at}', 'US', '', '${JSON.stringify({ anonymous: true, userAgent: ua, ipAddress: ip })}'::jsonb)`;
  await pg.exec(`
    INSERT INTO leads (id, created_at, country, business_name, metadata) VALUES
      ${lead(101, "2026-10-02 10:00:00", chrome, "198.51.100.7")},
      ${lead(102, "2026-10-02 11:00:00", chrome, "198.51.100.8")},
      ${lead(103, "2026-10-03 09:00:00", chrome, "198.51.100.9")},
      ${lead(104, "2026-10-03 09:30:00", chrome, "198.51.100.10")},
      ${lead(105, "2026-10-03 10:00:00", meta, "57.141.20.5")},
      ${lead(106, "2026-10-03 10:01:00", meta, "57.141.20.6")},
      ${lead(107, "2026-10-04 08:00:00", null, "192.0.2.1")},
      ${lead(108, "2026-10-05 08:00:00", chrome, "198.51.100.11")},
      ${lead(111, "2026-09-25 10:00:00", chrome, "198.51.100.20")},
      ${lead(112, "2026-09-25 10:00:00", meta, "57.141.20.7")},
      ${lead(113, "2026-09-26 10:00:00", meta, "57.141.20.8")};
    -- 904: one person on three devices (three leads), signed up and paid.
    INSERT INTO users (id, created_at, email_verified) VALUES ('${id(904)}', '2026-10-02 10:05:00', true);
    UPDATE leads SET converted_user_id = '${id(904)}' WHERE id IN ('${id(101)}', '${id(102)}', '${id(103)}');
    INSERT INTO payment_transactions (user_id, amount, currency, status, created_at)
      VALUES ('${id(904)}', 20, 'USD', '${PaymentStatus.SUCCEEDED}', '2026-10-02 12:00:00');
    -- 903: account from August that only logged in on a new device in October.
    -- Attaching it to that journey stamps signed_up_at, which is not a signup.
    INSERT INTO users (id, created_at, email_verified) VALUES ('${id(903)}', '2026-08-01 10:00:00', true);
    INSERT INTO growth_journeys (lead_id, user_id, first_channel, first_channel_type, first_touch_at, signed_up_at)
      VALUES ('${id(104)}', '${id(903)}', 'direct', 'enums.channelType.direct', '2026-10-03 09:30:00', '2026-10-03 09:31:00');
    -- 905: account with no lead at all (confirmation opened elsewhere).
    INSERT INTO users (id, created_at, email_verified) VALUES ('${id(905)}', '2026-10-04 12:00:00', false);
    -- Signup steps: backfill rows (failures only) before live tracking began
    -- on Oct 3, then one live signup that confirmed after its reminder.
    INSERT INTO pending_signups
      (id, lead_id, expires_at, sent_at, email, password_hash, private_name, public_name,
       subscribe_to_newsletter, locale, code_hash, token_hash)
    VALUES ('${id(701)}', '${id(108)}', '2026-10-05 09:00:00', '2026-10-05 08:00:00', 'pending@synthetic-market.acme', 'x', 'Fixture', 'Fixture', false, 'en-GLOBAL', 'fixture-code', 'fixture-token');
    INSERT INTO signup_events (lead_id, pending_id, type, occurred_at, dedupe_key) VALUES
      ('${id(107)}', '${id(702)}', 'events.started', '2026-10-01 08:00:00', 'backfill-started:${id(702)}'),
      ('${id(107)}', '${id(702)}', 'events.expired', '2026-10-01 09:00:00', 'expired:${id(702)}:1'),
      ('${id(108)}', '${id(703)}', 'events.started', '2026-10-05 08:01:00', NULL),
      ('${id(108)}', '${id(703)}', 'events.emailSent', '2026-10-05 08:01:01', NULL),
      ('${id(108)}', '${id(703)}', 'events.reminderSent', '2026-10-05 10:01:00', 'reminder:${id(703)}'),
      ('${id(108)}', '${id(703)}', 'events.emailSent', '2026-10-05 10:01:01', NULL),
      ('${id(108)}', '${id(703)}', 'events.confirmed', '2026-10-05 10:03:00', 'confirmed:${id(703)}');
    -- Conversion walls: one guest blocked twice (counts once), one account,
    -- one consent decline, and a website visit that is no wall.
    INSERT INTO lead_engagements (lead_id, engagement_type, metadata, created_at) VALUES
      ('${id(105)}', 'enums.engagementTypes.creditWall', '{"custom_who":"guest","custom_via":"client"}', '2026-10-03 11:00:00'),
      ('${id(105)}', 'enums.engagementTypes.creditWall', '{"custom_who":"guest","custom_via":"server"}', '2026-10-03 11:05:00'),
      ('${id(101)}', 'enums.engagementTypes.creditWall', '{"custom_who":"account"}', '2026-10-04 11:00:00'),
      ('${id(106)}', 'enums.engagementTypes.consentDeclined', '{"custom_who":"guest","custom_prompt":"send"}', '2026-10-04 12:00:00'),
      ('${id(106)}', 'enums.engagementTypes.websiteVisit', '{}', '2026-10-04 12:00:00');
  `);
}

test("metadata-only user agents: humans, bots and unknown with previous period", async () => {
  await seedProductionShape();
  const { computeAcquisitionCore, computeAcquisitionBreakdown } =
    await import("./acquisition/repository");
  const core = await computeAcquisitionCore(octWin, {});
  expect(core.kpis.humanLeads.value).toBe(5);
  expect(core.kpis.botLeads.value).toBe(2);
  expect(core.kpis.unknownLeads.value).toBe(1);
  expect(core.kpis.humanLeads.previous).toBe(1);
  expect(core.kpis.botLeads.previous).toBe(2);
  expect(core.kpis.unknownLeads.previous).toBe(0);
  // Account creation is the signup: 904 and the lead-less 905, not 903.
  expect(core.kpis.signups.value).toBe(2);
  expect(core.kpis.signups.previous).toBe(0);
  expect(core.kpis.payers.value).toBe(1);

  const agents = await computeAcquisitionBreakdown(
    octWin,
    {},
    LeadDimension.BOT_FAMILY,
  );
  const byKey = new Map(agents.map((row) => [row.key, row.metrics.leads]));
  expect(byKey.get(BotFamily.HUMAN)).toBe(5);
  expect(byKey.get(BotFamily.META)).toBe(2);
  expect(byKey.get(BotFamily.NO_UA)).toBe(1);

  const devices = await computeAcquisitionBreakdown(
    octWin,
    {},
    LeadDimension.DEVICE,
  );
  const deviceKeys = new Map(
    devices.map((row) => [row.key, row.metrics.leads]),
  );
  expect(deviceKeys.get("leadAnalytics.device.desktop")).toBe(5);
  expect(deviceKeys.get("leadAnalytics.device.bot")).toBe(2);

  const { matchingLeadIdsSql } = await import("./segment-sql");
  const { db } = await import("next-vibe/database");
  const prefix = matchingLeadIdsSql({ ipPrefix: "57.141.20.0/24" });
  expect(prefix ? (await db.execute(prefix)).rows.length : -1).toBe(4);
});

test("funnel counts people once and tracked signup steps only", async () => {
  const { FunnelReportRepository } = await import("./funnel/repository");
  const { default: definition } = await import("./funnel/definition");
  const logger = createEndpointLogger(false, defaultLocale);
  const translation = definition.GET.scopedTranslation.scopedT(defaultLocale);
  const t = translation.t.bind(translation);
  const result = await FunnelReportRepository.getReport(
    definition.GET.requestSchema.parse({
      range: AnalyticsRange.CUSTOM,
      from: "2026-10-01",
      to: "2026-10-07",
    }),
    t,
    logger,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const step = (key: string): number | undefined =>
    result.data.steps.find((entry) => entry.key === key)?.value;
  expect(step("leads")).toBe(8);
  expect(step("humans")).toBe(6);
  // Three leads of one paying account: one signup, one payer. The August
  // account logging in on a new device is not a conversion.
  expect(step("signups")).toBe(1);
  expect(step("payers")).toBe(1);
  const signup = (key: string): number | undefined =>
    result.data.signupSteps.find((entry) => entry.key === key)?.value;
  expect(signup("started")).toBe(1);
  expect(signup("confirmed")).toBe(1);
  expect(signup("expired")).toBe(0);
  // The reminder email is a second send to the same lead: counted once.
  expect(signup("emailSent")).toBe(1);
  expect(signup("reminded")).toBe(1);
  expect(result.data.signupTrackedSince).toBe("2026-10-05");
  expect(result.data.previousSignupSteps).toBeNull();
  const wall = (key: string): number | undefined =>
    result.data.wallSteps.find((entry) => entry.key === key)?.value;
  expect(wall("creditWallGuests")).toBe(1);
  expect(wall("creditWallAccounts")).toBe(1);
  expect(wall("consentDeclined")).toBe(1);
  expect(result.data.wallTrackedSince).toBe("2026-10-03");
  expect(result.data.previousWallSteps).toBeNull();
});

test("acquisition, funnel and drill-down agree on the Chrome 131 crawler", async () => {
  const at = "2026-11-23 12:00:00";
  const rows = [
    { n: 201, ua: null, host: "google.com", ref: "/" },
    { n: 202, ua: CHROME_131_CRAWLER_UA, host: "google.com", ref: "/" },
    { n: 203, ua: CHROME_131_CRAWLER_UA, host: null, ref: null },
    { n: 204, ua: CHROME_131_CRAWLER_UA, host: "google.com", ref: "/search" },
    { n: 205, ua: CHROME_131_CRAWLER_UA, host: "google.com", ref: "/" },
    { n: 206, ua: CHROME_131_CRAWLER_UA, host: "google.com", ref: "/" },
    {
      n: 207,
      ua: CHROME_131_CRAWLER_UA.replace("Win64; x64", "WOW64"),
      host: "google.com",
      ref: "/",
    },
  ];
  for (const { n, ua, host, ref } of rows) {
    const metadata = {
      anonymous: true,
      userAgent: n === 201 ? CHROME_131_CRAWLER_UA : "ignored metadata UA",
      referer: ref,
    };
    await pg.query(
      `INSERT INTO leads (id, created_at, country, business_name, user_agent, metadata)
       VALUES ($1, $2, 'FR', '', $3, $4)`,
      [id(n), at, ua, JSON.stringify(metadata)],
    );
    await pg.query(
      `INSERT INTO growth_journeys (lead_id, first_referrer_host, first_touch_at)
       VALUES ($1, $2, $3)`,
      [id(n), host, at],
    );
    await pg.query(
      "INSERT INTO growth_visits (lead_id, visited_at) VALUES ($1, $2)",
      [id(n), at],
    );
  }
  await pg.query(
    "INSERT INTO chat_threads (lead_id, created_at) VALUES ($1, $2)",
    [id(205), at],
  );
  await pg.query("INSERT INTO users (id, created_at, email_verified) VALUES ($1, $2, true)", [id(906), at]);
  await pg.query("UPDATE leads SET converted_user_id = $1 WHERE id = $2", [
    id(906),
    id(206),
  ]);

  const params = {
    range: AnalyticsRange.CUSTOM,
    from: "2026-11-23",
    to: "2026-11-23",
  };
  const { computeAcquisitionCore } = await import("./acquisition/repository");
  const { getAcquisitionHeadline } = await import("./overview");
  const crawlerWindow = resolveAnalyticsWindow(
    params,
    new Date("2026-11-23T12:00:00Z"),
  );
  const core = await computeAcquisitionCore(crawlerWindow, {});
  expect((await getAcquisitionHeadline(crawlerWindow)).humanLeads).toEqual(
    core.kpis.humanLeads,
  );
  expect(core.kpis.humanVisits.value).toBe(5);
  expect(core.kpis.botVisits.value).toBe(2);

  const { db } = await import("next-vibe/database");
  const { matchingLeadIdsSql } = await import("./segment-sql");
  const bots = matchingLeadIdsSql({
    createdFrom: params.from,
    createdTo: params.to,
    botFamily: BotFamily.AUTOMATION,
  });
  expect(
    bots &&
      (await db.execute<{ id: string }>(bots)).rows
        .map((row) => row.id)
        .toSorted((a, b) => a.localeCompare(b)),
  ).toEqual([id(201), id(202)]);

  const { FunnelReportRepository } = await import("./funnel/repository");
  const { default: definition } = await import("./funnel/definition");
  const translation = definition.GET.scopedTranslation.scopedT(defaultLocale);
  const t = translation.t.bind(translation);
  const logger = createEndpointLogger(false, defaultLocale);
  const funnel = await FunnelReportRepository.getReport(
    definition.GET.requestSchema.parse(params),
    t,
    logger,
  );
  expect(funnel.success && funnel.data.steps).toEqual([
    { key: "leads", value: 7 },
    { key: "humans", value: 5 },
    { key: "firstChats", value: 1 },
    { key: "signups", value: 1 },
    { key: "emailConfirmed", value: 1 },
    { key: "payers", value: 0 },
  ]);
});

test("a browser that names no language is automation unless it acted", async () => {
  const at = "2026-12-22 12:00:00";
  const rows = [
    { n: 401, host: "google.com" },
    { n: 402, host: "google.com", language: "en" },
    { n: 403, host: null },
    { n: 404, host: "google.com", engagedAt: at },
    { n: 405, host: "google.com" },
    { n: 406, host: "google.com", signedUpAt: at },
    { n: 407, host: "google.com", api: true },
    { n: 408, host: null, brand: " OPR/142.0.0.0" },
    { n: 409, host: "google.com", brand: " OPR/142.0.0.0" },
  ];
  for (const row of rows) {
    const { n, host, language, engagedAt, signedUpAt, api, brand } = row;
    await pg.query(
      `INSERT INTO leads (id, created_at, country, business_name, user_agent,
         accept_language, accept_languages, last_engagement_at, signed_up_at, metadata)
       VALUES ($1, $2, 'US', '', $3, $4, $4, $5, $6, $7)`,
      [
        id(n),
        at,
        `${CHROME_131_CRAWLER_UA}${brand ?? ""}`,
        language ?? null,
        engagedAt ?? null,
        signedUpAt ?? null,
        JSON.stringify(
          api ? { anonymous: true } : { anonymous: true, browserSession: true },
        ),
      ],
    );
    await pg.query(
      `INSERT INTO growth_journeys (lead_id, first_referrer_host, first_touch_at)
       VALUES ($1, $2, $3)`,
      [id(n), host, at],
    );
  }
  await pg.query(
    "INSERT INTO chat_threads (lead_id, created_at) VALUES ($1, $2)",
    [id(405), at],
  );
  const { db } = await import("next-vibe/database");
  const { matchingLeadIdsSql } = await import("./segment-sql");
  const day = { createdFrom: "2026-12-22", createdTo: "2026-12-22" };
  const bots = matchingLeadIdsSql({
    ...day,
    botFamily: BotFamily.AUTOMATION,
  });
  expect(
    bots &&
      (await db.execute<{ id: string }>(bots)).rows
        .map((row) => row.id)
        .toSorted((a, b) => a.localeCompare(b)),
  ).toEqual([id(401), id(403), id(409)]);
  const everyone = matchingLeadIdsSql(day);
  expect(everyone && (await db.execute(everyone)).rows.length).toBe(9);

  const { computeAcquisitionCore } = await import("./acquisition/repository");
  const { getAcquisitionHeadline } = await import("./overview");
  const window = resolveAnalyticsWindow(
    { range: AnalyticsRange.CUSTOM, from: "2026-12-22", to: "2026-12-22" },
    new Date("2026-12-22T12:00:00Z"),
  );
  const core = await computeAcquisitionCore(window, {});
  expect(core.kpis.humanLeads.value).toBe(6);
  expect((await getAcquisitionHeadline(window)).humanLeads).toEqual(
    core.kpis.humanLeads,
  );
});

test("reports separate a browser identity burst even when it sends browser events", async () => {
  const agent = `${macUa(130)} Edg/130.0.0.0`;
  const day = "2026-12-29";
  await pg.query(
    `INSERT INTO leads (id, created_at, country, business_name, ip_address,
        user_agent, accept_language, accept_languages, metadata, last_engagement_at)
     SELECT ('00000000-0000-4000-8000-' || lpad((5000 + n)::text, 12, '0'))::uuid,
       $1::date + interval '12 hours' + CASE WHEN n > 10 THEN interval '1 minute' ELSE interval '0' END,
       'US', '', host(inet '192.0.2.0' + CASE WHEN n = 23 THEN 2 ELSE 1 END),
       $2, 'en', 'en', '{"browserSession":true}', $1::date + interval '12 hours'
     FROM generate_series(1, 23) n`,
    [day, agent],
  );
  await pg.query("UPDATE leads SET pass_seen_at = created_at WHERE id = $1", [id(5021)]);
  await pg.query(
    "INSERT INTO chat_threads (lead_id, created_at) VALUES ($1, $2)",
    [id(5022), day],
  );
  await pg.query(
    "INSERT INTO growth_visits (lead_id, visited_at) SELECT id, created_at FROM leads WHERE created_at::date = $1::date",
    [day],
  );

  await pg.query(
    `INSERT INTO leads (id, created_at, country, business_name, ip_address,
        user_agent, accept_language, accept_languages, metadata)
     VALUES ($1, $2::date, 'US', '', host(inet '192.0.2.0' + 3),
       $3, 'en', 'en', '{"browserSession":true}')`,
    [id(5024), day, agent],
  );
  await pg.query(
    `INSERT INTO growth_visits (lead_id, visited_at, landing_path)
     SELECT $1, $2::date + (n / 2) * interval '1 second', '/fixture/' || n
     FROM generate_series(1, 20) n`,
    [id(5024), day],
  );

  const { computeAcquisitionCore } = await import("./acquisition/repository");
  const { getAcquisitionHeadline } = await import("./overview");
  const window = resolveAnalyticsWindow(
    { range: AnalyticsRange.CUSTOM, from: day, to: day },
    new Date(`${day}T23:59:59Z`),
  );
  const core = await computeAcquisitionCore(window, {});
  expect(core.kpis.visits.value).toBe(43);
  // A returned visitor pass (5021) does not make a scripted browser a person.
  expect(core.kpis.botVisits.value).toBe(41);
  expect(core.kpis.visitors.value).toBe(2);
  expect((await getAcquisitionHeadline(window)).humanLeads.value).toBe(2);

  const { db } = await import("next-vibe/database");
  const { matchingLeadIdsSql } = await import("./segment-sql");
  const botDrill = matchingLeadIdsSql({
    createdFrom: day,
    createdTo: day,
    botFamily: BotFamily.AUTOMATION,
  });
  expect(botDrill && (await db.execute(botDrill)).rows).toHaveLength(22);
});

test("sustained fresh identities count as automation only without observed activity", async () => {
  const day = "2026-12-30";
  await pg.query(
    `INSERT INTO leads (id, created_at, country, business_name, ip_address,
        user_agent, accept_language, accept_languages, metadata)
     SELECT ('00000000-0000-4000-8000-' || lpad((22000 + n)::text, 12, '0'))::uuid,
       $1::date + (n % 500) * interval '2 seconds', 'US', '',
       host(inet '192.0.2.0' + CASE WHEN n > 500 THEN 2 ELSE 1 END),
       'Mozilla/5.0 (SampleBrowser' || CASE WHEN n > 500 THEN 'B' ELSE 'A' END || ')',
       'en', 'en', '{"browserSession":true}'
     FROM generate_series(1, 1000) n`,
    [day],
  );
  await pg.query(
    `INSERT INTO chat_threads (lead_id, created_at)
     SELECT id, created_at FROM leads
     WHERE user_agent = 'Mozilla/5.0 (SampleBrowserB)' AND id < $1`,
    [id(22552)],
  );

  const { db } = await import("next-vibe/database");
  const { sql } = await import("drizzle-orm");
  const { leadTrafficSql } = await import("./segment-sql");
  // A one-row detail report must see the same cohort as the window report.
  const result = await db.execute<{ id: string; bot_family: string }>(
    leadTrafficSql(sql`l.id IN (${id(22001)}, ${id(22602)})`),
  );
  expect(result.rows.toSorted((a, b) => a.id.localeCompare(b.id))).toEqual([
    expect.objectContaining({ id: id(22001), bot_family: BotFamily.AUTOMATION }),
    expect.objectContaining({ id: id(22602), bot_family: BotFamily.HUMAN }),
  ]);
});

test("reports identify a distributed public-page burst across a minute boundary", async () => {
  const day = "2026-12-31";
  await pg.query(
    `INSERT INTO leads (id, created_at, ip_address,
        user_agent, accept_language, accept_languages, metadata)
     SELECT ('00000000-0000-4000-8000-' || lpad((24000 + n)::text, 12, '0'))::uuid,
       $1::date + CASE WHEN n <= 63 THEN interval '59 seconds'
         WHEN n = 127 THEN interval '10 minutes' ELSE interval '1 minute 2 seconds' END,
       '2001:db8:' || to_hex(n) || '::1',
       'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/' || (140 + n % 16)
         || '.0 Safari/537.36', 'en', 'en', '{"browserSession":true}'
     FROM generate_series(1, 127) n`,
    [day],
  );
  await pg.query(
    `INSERT INTO growth_journeys (lead_id, first_landing_path, first_touch_at)
     SELECT id, '/en-GLOBAL/models/fixture-' || (row_number() OVER (ORDER BY id) % 20), created_at
     FROM leads WHERE created_at::date = $1::date`,
    [day],
  );
  await pg.query(
    "UPDATE leads SET pass_seen_at = created_at WHERE id = $1",
    [id(24123)],
  );
  await pg.query(
    "UPDATE growth_journeys SET first_referrer_host = 'search.example' WHERE lead_id = $1",
    [id(24124)],
  );
  await pg.query(
    "INSERT INTO chat_threads (lead_id, created_at) VALUES ($1, $2)",
    [id(24125), day],
  );
  await pg.query(
    "UPDATE leads SET last_engagement_at = created_at WHERE id = $1",
    [id(24126)],
  );

  const { db } = await import("next-vibe/database");
  const { sql } = await import("drizzle-orm");
  const { leadTrafficSql } = await import("./segment-sql");
  const { rows } = await db.execute<{ id: string; bot_family: string }>(
    leadTrafficSql(sql`l.id IN (${id(24001)}, ${id(24122)}, ${id(24123)},
      ${id(24124)}, ${id(24125)}, ${id(24126)}, ${id(24127)})`),
  );
  const families = new Map(rows.map((row) => [row.id, row.bot_family]));
  for (const n of [24001, 24122, 24123]) {
    expect(families.get(id(n))).toBe(BotFamily.AUTOMATION);
  }
  for (const n of [24124, 24125, 24126, 24127]) {
    expect(families.get(id(n))).toBe(BotFamily.HUMAN);
  }
});

test("a browser string that nobody uses that day is automation, one that people use is not", async () => {
  const day = "2027-01-02";
  const agents = { scraped: "Mozilla/5.0 (Scraped)", used: "Mozilla/5.0 (Used)", rare: "Mozilla/5.0 (Rare)" };
  // One page from each of 40 addresses, passes returned, minutes apart.
  await pg.query(
    `INSERT INTO leads (id, created_at, pass_seen_at, ip_address, user_agent,
        accept_language, accept_languages, metadata)
     SELECT ('00000000-0000-4000-8000-' || lpad((26000 + n)::text, 12, '0'))::uuid,
       $1::date + n * interval '7 minutes', $1::date + n * interval '7 minutes',
       host(inet '198.18.0.0' + n * 256),
       CASE WHEN n <= 40 THEN $2 WHEN n <= 80 THEN $3 ELSE $4 END,
       'en', 'en', '{"browserSession":true}'
     FROM generate_series(1, 99) n`,
    [day, agents.scraped, agents.used, agents.rare],
  );
  await pg.query(
    `INSERT INTO growth_journeys (lead_id, first_landing_path, first_touch_at, first_referrer_host)
     SELECT id, '/en-GLOBAL/create/speech', created_at,
       CASE WHEN id = $2 THEN 'search.example' END
     FROM leads WHERE created_at::date = $1::date`,
    [day, id(26002)],
  );
  await pg.query(
    "INSERT INTO chat_threads (lead_id, created_at) SELECT id, created_at FROM leads WHERE id = ANY($1::uuid[])",
    [[id(26003), id(26041), id(26042), id(26043), id(26044)]],
  );

  const { db } = await import("next-vibe/database");
  const { sql } = await import("drizzle-orm");
  const { leadTrafficSql } = await import("./segment-sql");
  // One lead alone is judged like the whole day.
  const { rows } = await db.execute<{ id: string; bot_family: string }>(
    leadTrafficSql(sql`l.id IN (${id(26001)}, ${id(26002)}, ${id(26003)}, ${id(26045)}, ${id(26081)})`),
  );
  expect(
    Object.fromEntries(rows.map((row) => [row.id, row.bot_family])),
  ).toEqual({
    [id(26001)]: BotFamily.AUTOMATION,
    [id(26002)]: BotFamily.HUMAN,
    [id(26003)]: BotFamily.HUMAN,
    [id(26045)]: BotFamily.HUMAN,
    [id(26081)]: BotFamily.HUMAN,
  });
});

test("the shape of a user agent has the family of the agent", async () => {
  const { db } = await import("next-vibe/database");
  const { sql } = await import("drizzle-orm");
  const { BOT_FAMILY_PATTERNS, botFamilySql, userAgentShapeSql } =
    await import("./bot-sql");
  const agents = [
    CHROME_131_CRAWLER_UA,
    "Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)",
    "Mozilla/5.0 (compatible; AI2Bot (+https://www.allenai.org/crawler))",
    "a12bot 7",
    "python-requests/2.32.3",
    ...BOT_FAMILY_PATTERNS.flatMap(({ pattern }) =>
      pattern
        .split("|")
        .filter((part) => /^[\w/ -]+$/.test(part))
        .map((part) => `Mozilla/5.0 (${part}/19.8)`),
    ),
  ];
  for (const agent of agents) {
    const ua = sql`${agent}::text`;
    const { rows } = await db.execute(
      sql`SELECT ${botFamilySql(ua, sql`false`)} = ${botFamilySql(userAgentShapeSql(ua), sql`false`)} AS same`,
    );
    expect({ agent, same: rows[0]?.same }).toEqual({ agent, same: true });
  }
});

test("Mac Chrome crawler cohort is flagged only without referrer, account or chat", async () => {
  const at = "2026-11-25 12:00:00";
  const rows = [
    { n: 301, ua: macUa(158), host: null, ref: null },
    { n: 302, ua: macUa(133), host: null, ref: null },
    { n: 303, ua: macUa(158), host: "google.com", ref: "/" },
    { n: 304, ua: macUa(158), host: null, ref: null },
    { n: 305, ua: macUa(120), host: null, ref: null },
    {
      n: 306,
      ua: macUa(158).replace("10_15_7", "10_15_7; x"),
      host: null,
      ref: null,
    },
  ];
  for (const { n, ua, host, ref } of rows) {
    await pg.query(
      `INSERT INTO leads (id, created_at, country, business_name, user_agent, metadata)
       VALUES ($1, $2, 'IN', '', $3, $4)`,
      [id(n), at, ua, JSON.stringify({ anonymous: true, referer: ref })],
    );
    await pg.query(
      `INSERT INTO growth_journeys (lead_id, first_referrer_host, first_touch_at)
       VALUES ($1, $2, $3)`,
      [id(n), host, at],
    );
  }
  await pg.query(
    "INSERT INTO chat_threads (lead_id, created_at) VALUES ($1, $2)",
    [id(304), at],
  );
  const { db } = await import("next-vibe/database");
  const { matchingLeadIdsSql } = await import("./segment-sql");
  const bots = matchingLeadIdsSql({
    createdFrom: "2026-11-25",
    createdTo: "2026-11-25",
    botFamily: BotFamily.AUTOMATION,
  });
  expect(
    bots &&
      (await db.execute<{ id: string }>(bots)).rows
        .map((row) => row.id)
        .toSorted((a, b) => a.localeCompare(b)),
  ).toEqual([id(301), id(302)]);
});

test("acquisition headline matches current, previous and all-time activity", async () => {
  const { getAcquisitionHeadline } = await import("./overview");
  const { computeAcquisitionCore } = await import("./acquisition/repository");
  const human = JSON.stringify({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0 Safari/537.36",
  });
  await pg.exec(`
    INSERT INTO users (id, created_at) VALUES
      ('${id(861)}', '2025-03-28'),
      ('${id(862)}', '2025-04-02'),
      ('${id(863)}', '2025-04-02'),
      ('${id(864)}', '2025-04-02'),
      ('${id(865)}', '2025-04-02'),
      ('${id(866)}', '2025-04-02'),
      ('${id(867)}', '2025-04-02');
    INSERT INTO leads (id, created_at, converted_user_id, metadata) VALUES
      ('${id(651)}', '2025-03-05', '${id(863)}', '{}'),
      ('${id(652)}', '2025-03-05', '${id(864)}', '{}'),
      ('${id(653)}', '2025-04-10', '${id(866)}', '{}'),
      ('${id(654)}', '2025-03-05', '${id(867)}', '{}'),
      ('${id(655)}', '2025-04-04', '${id(867)}', '${human}'),
      ('${id(656)}', '2025-03-28', NULL, '${human}'),
      ('${id(657)}', '2025-04-05', NULL, '{"userAgent":"python-requests/2.32.3"}');
    INSERT INTO growth_journeys (lead_id, user_id) VALUES
      ('${id(652)}', '${id(865)}');
  `);
  const custom = resolveAnalyticsWindow(
    {
      range: AnalyticsRange.CUSTOM,
      from: "2025-04-01",
      to: "2025-04-07",
    },
    now,
  );
  const allTime = resolveAnalyticsWindow(
    { range: AnalyticsRange.ALL_TIME },
    new Date("2025-04-07T12:00:00Z"),
    new Date("2025-03-01T00:00:00Z"),
  );
  for (const window of [custom, allTime]) {
    const [headline, core] = await Promise.all([
      getAcquisitionHeadline(window),
      computeAcquisitionCore(window, {}),
    ]);
    expect(headline).toEqual({
      humanLeads: core.kpis.humanLeads,
      signups: core.kpis.signups,
      leadsTrend:
        core.trend.series.find(({ key }) => key === "humanLeads")?.values ?? [],
      signupsTrend:
        core.trend.series.find(({ key }) => key === "signups")?.values ?? [],
    });
  }
  const headline = await getAcquisitionHeadline(custom);
  expect(headline.humanLeads).toEqual({ value: 1, previous: 1 });
  expect(headline.signups).toEqual({ value: 6, previous: 1 });
});

test("crawler_visits buckets count verified crawler visits as bots without creating leads", async () => {
  const { computeAcquisitionBreakdown, computeAcquisitionCore } =
    await import("./acquisition/repository");
  await pg.exec(`
    INSERT INTO crawler_visits (bucket_hour, bot_family, visit_count) VALUES
      ('2026-06-10 10:00:00', '${BotFamily.GOOGLE}', 42),
      ('2026-06-10 11:00:00', '${BotFamily.BING}', 15),
      ('2026-06-03 10:00:00', '${BotFamily.GOOGLE}', 10);
  `);
  const crawlerWin = resolveAnalyticsWindow(
    {
      range: AnalyticsRange.CUSTOM,
      from: "2026-06-08",
      to: "2026-06-14",
    },
    new Date("2026-06-15T00:00:00Z"),
  );

  const all = await computeAcquisitionCore(crawlerWin, {});
  expect(all.kpis.botVisits).toEqual({ value: 57, previous: 10 });
  expect(all.kpis.visits).toEqual({ value: 57, previous: 10 });
  expect(all.kpis.humanVisits.value).toBe(0);
  expect(all.kpis.botLeads.value).toBe(0);
  expect(all.kpis.humanLeads.value).toBe(0);
  const botSeriesSum = (
    all.trend.series.find((s) => s.key === "botVisits")?.values ?? []
  ).reduce((a, b) => a + b, 0);
  expect(botSeriesSum).toBe(57);

  // Bot-family filter narrows to the matching crawler family.
  const googleOnly = await computeAcquisitionCore(crawlerWin, {
    botFamily: BotFamily.GOOGLE,
  });
  expect(googleOnly.kpis.botVisits).toEqual({ value: 42, previous: 10 });

  // Human / non-bot traffic filters exclude crawler_visits completely.
  const humansOnly = await computeAcquisitionCore(crawlerWin, {
    traffic: TrafficFilter.HUMANS,
  });
  expect(humansOnly.kpis.botVisits.value).toBe(0);
  expect(humansOnly.kpis.visits.value).toBe(0);

  // Agents (BOT_FAMILY) and DEVICE breakdowns include verified crawler visits.
  const agents = await computeAcquisitionBreakdown(
    crawlerWin,
    {},
    LeadDimension.BOT_FAMILY,
  );
  expect(
    agents.map(({ key, metrics: { visits, leads: leadCount, botLeads } }) => ({
      key,
      visits,
      leads: leadCount,
      botLeads,
    })),
  ).toEqual([
    { key: BotFamily.GOOGLE, visits: 42, leads: 0, botLeads: 0 },
    { key: BotFamily.BING, visits: 15, leads: 0, botLeads: 0 },
  ]);

  const devices = await computeAcquisitionBreakdown(
    crawlerWin,
    {},
    LeadDimension.DEVICE,
  );
  expect(
    devices.map(({ key, metrics: { visits, leads: leadCount } }) => ({
      key,
      visits,
      leads: leadCount,
    })),
  ).toEqual([{ key: LeadDeviceFilter.BOT, visits: 57, leads: 0 }]);
});

test("is_bot flagged crawler leads stay in SEO/crawl analytics and are excluded from funnel, abuse and human headline", async () => {
  const { computeAcquisitionBreakdown, computeAcquisitionCore } =
    await import("./acquisition/repository");
  const { getAcquisitionHeadline } = await import("./overview");
  const { FunnelReportRepository } = await import("./funnel/repository");
  const { default: funnelDef } = await import("./funnel/definition");
  const { computeFlaggedSummary } = await import("./abuse/repository");
  const { LeadFunnelStageRepository } =
    await import("@/leads/data-sources/leads-funnel-stage/repository");
  const { LeadFunnelStage } =
    await import("@/leads/data-sources/leads-funnel-stage/enum");
  const { GraphResolution } = await import("next-vibe/dataflow/enum");

  const at = "2026-07-10 10:00:00";
  // 1 human lead, 12 flagged Googlebot leads from the same /24, 1 flagged bot with no UA
  await pg.exec(`
    INSERT INTO leads (id, created_at, country, business_name, ip_address, user_agent, is_bot) VALUES
      ('${id(701)}', '${at}', 'US', 'human', '198.51.100.50', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0 Safari/537.36', false),
      ('${id(702)}', '${at}', 'US', '', '66.249.66.99', NULL, true);
    INSERT INTO leads (id, created_at, country, business_name, ip_address, user_agent, is_bot)
      SELECT ('00000000-0000-4000-8000-' || lpad((710 + g)::text, 12, '0'))::uuid,
        '2026-07-10 10:00:00'::timestamp + g * interval '1 minute',
        'US', '', '66.249.66.' || g,
        'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', true
      FROM generate_series(1, 12) g;
    INSERT INTO growth_visits (lead_id, visited_at) VALUES
      ('${id(701)}', '${at}'),
      ('${id(711)}', '${at}');
  `);

  const julWin = resolveAnalyticsWindow(
    { range: AnalyticsRange.CUSTOM, from: "2026-07-08", to: "2026-07-14" },
    new Date("2026-07-15T00:00:00Z"),
  );

  // SEO/crawl analytics (Acquisition report): keeps flagged crawlers in botLeads/botVisits & BOT_FAMILY
  const core = await computeAcquisitionCore(julWin, {});
  expect(core.kpis.humanLeads.value).toBe(1);
  expect(core.kpis.botLeads.value).toBe(13);
  expect(core.kpis.unknownLeads.value).toBe(0);
  expect(core.kpis.humanVisits.value).toBe(1);
  expect(core.kpis.botVisits.value).toBe(1);

  const agents = await computeAcquisitionBreakdown(
    julWin,
    {},
    LeadDimension.BOT_FAMILY,
  );
  const byFamily = new Map(agents.map((row) => [row.key, row.metrics.leads]));
  expect(byFamily.get(BotFamily.HUMAN)).toBe(1);
  expect(byFamily.get(BotFamily.GOOGLE)).toBe(12);
  expect(byFamily.get(BotFamily.OTHER_BOT)).toBe(1);
  expect(byFamily.get(BotFamily.NO_UA)).toBeUndefined();

  // Business headline: excludes flagged bot leads
  const headline = await getAcquisitionHeadline(julWin);
  expect(headline.humanLeads.value).toBe(1);

  // Funnel report: excludes flagged bot leads by default
  const logger = createEndpointLogger(false, defaultLocale);
  const translation = funnelDef.GET.scopedTranslation.scopedT(defaultLocale);
  const t = translation.t.bind(translation);
  const funnel = await FunnelReportRepository.getReport(
    funnelDef.GET.requestSchema.parse({
      range: AnalyticsRange.CUSTOM,
      from: "2026-07-08",
      to: "2026-07-14",
    }),
    t,
    logger,
  );
  expect(funnel.success).toBe(true);
  if (funnel.success) {
    expect(funnel.data.steps.find((s) => s.key === "leads")?.value).toBe(1);
    expect(funnel.data.steps.find((s) => s.key === "humans")?.value).toBe(1);
  }

  // Lead funnel stage data source: excludes flagged bot leads
  const stageLeads = await LeadFunnelStageRepository.query({
    resolution: GraphResolution.ONE_DAY,
    range: { from: julWin.from, to: julWin.to },
    stage: LeadFunnelStage.LEADS,
  });
  expect(stageLeads.success).toBe(true);
  if (stageLeads.success) {
    expect(stageLeads.data.result.reduce((s, p) => s + p.value, 0)).toBe(1);
  }

  // Abuse report: flagged verified crawler /24 burst is excluded by default
  const abuseDefault = await computeFlaggedSummary(
    julWin,
    {},
    AbuseGroupBy.IP_PREFIX,
    10,
  );
  expect(abuseDefault.flaggedClusters.value).toBe(0);
  expect(abuseDefault.allLeads).toBe(1);

  // Explicit bot traffic filter still allows inspecting flagged crawler clusters
  const abuseBots = await computeFlaggedSummary(
    julWin,
    { traffic: TrafficFilter.BOTS },
    AbuseGroupBy.IP_PREFIX,
    10,
  );
  expect(abuseBots.flaggedClusters.value).toBe(1);
  expect(abuseBots.topKey).toBe("66.249.66.0/24");
});

test("primary browser languages last 30 days aggregate and regional tag filter", async () => {
  const { computePrimaryLanguagesLast30Days, AcquisitionReportRepository } =
    await import("./acquisition/repository");
  const { default: acquisitionDef } = await import("./acquisition/definition");
  const { matchingLeadIdsSql } = await import("./segment-sql");
  const { db } = await import("next-vibe/database");

  const anchor = new Date("2026-12-01T12:00:00Z");
  const humanUa =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0 Safari/537.36";

  await pg.exec(`
    INSERT INTO leads (
      id, created_at, country, business_name, user_agent, is_bot,
      accept_language, accept_languages
    ) VALUES
      ('${id(7701)}', '2026-11-28 10:00:00', 'US', '', '${humanUa}', false, 'hi', 'hi-IN,hi,en-US'),
      ('${id(7702)}', '2026-11-20 10:00:00', 'IN', '', '${humanUa}', false, 'hi', 'hi-IN,en-IN,en'),
      ('${id(7703)}', '2026-11-15 10:00:00', 'US', '', '${humanUa}', false, 'en', 'en-IN,en-US,hi-IN'),
      ('${id(7704)}', '2026-11-10 10:00:00', 'DE', '', '${humanUa}', false, 'de', 'de-AT,de,en'),
      -- Null accept_language: excluded from primary language counts
      ('${id(7705)}', '2026-11-25 10:00:00', 'US', '', '${humanUa}', false, NULL, NULL),
      -- Older than 30 days: excluded
      ('${id(7706)}', '2026-10-15 10:00:00', 'US', '', '${humanUa}', false, 'hi', 'hi-IN,hi'),
      -- Flagged bot: excluded
      ('${id(7707)}', '2026-11-28 10:00:00', 'US', '', '${humanUa}', true, 'hi', 'hi-IN'),
      -- Unflagged UA bot: excluded
      ('${id(7708)}', '2026-11-28 10:00:00', 'US', '', 'python-requests/2.32.3', false, 'fr', 'fr-FR,fr');
  `);

  const counts = await computePrimaryLanguagesLast30Days(anchor);
  expect(counts).toEqual([
    { language: "hi", count: 2 },
    { language: "de", count: 1 },
    { language: "en", count: 1 },
  ]);

  // browserLanguage filter matches primary subtag OR regional tag in accept_languages
  const runIds = async (
    query: ReturnType<typeof matchingLeadIdsSql>,
  ): Promise<string[]> =>
    query
      ? (await db.execute(query)).rows
          .map((row) => String(row.id))
          .toSorted((a, b) => a.localeCompare(b))
      : [];

  expect(
    await runIds(
      matchingLeadIdsSql({
        createdFrom: "2026-11-05",
        createdTo: "2026-12-01",
        browserLanguage: "HI",
      }),
    ),
  ).toEqual([id(7701), id(7702), id(7707)]);

  // Regional tag matches leads where hi-IN appears anywhere in q-ordered top 3 (including en-IN primary)
  expect(
    await runIds(
      matchingLeadIdsSql({
        createdFrom: "2026-11-05",
        createdTo: "2026-12-01",
        traffic: TrafficFilter.HUMANS,
        browserLanguage: "hi_in",
      }),
    ),
  ).toEqual([id(7701), id(7702), id(7703)]);

  // Acquisition report response includes browserLanguagesLast30Days and satisfies schema
  const logger = createEndpointLogger(false, defaultLocale);
  const translation =
    acquisitionDef.GET.scopedTranslation.scopedT(defaultLocale);
  const t = translation.t.bind(translation);
  const report = await AcquisitionReportRepository.getReport(
    acquisitionDef.GET.requestSchema.parse({
      range: AnalyticsRange.LAST_30_DAYS,
    }),
    t,
    logger,
    acquisitionActor,
  );
  expect(report.success).toBe(true);
  if (report.success) {
    const parsed = acquisitionDef.GET.responseSchema.parse(report.data);
    expect(Array.isArray(parsed.browserLanguagesLast30Days)).toBe(true);
  }
});

test("an automated signup wave is counted on its own line", async () => {
  const signUp = async (
    n: number,
    at: string,
    ua: string,
    event = false,
  ): Promise<void> => {
    await pg.query(
      `INSERT INTO users (id, created_at) VALUES ($1, $2::timestamp)`,
      [id(n + 5000), at],
    );
    await pg.query(
      `INSERT INTO leads (id, created_at, user_agent, accept_language, converted_user_id, signed_up_at, last_engagement_at)
       VALUES ($1, $2::timestamp, $3, 'en', $4, $2::timestamp, $5::timestamp)`,
      [id(n), at, ua, id(n + 5000), event ? at : null],
    );
    await pg.query(
      `INSERT INTO user_lead_links (lead_id, user_id, link_reason, created_at)
       VALUES ($1, $2, 'signup', $3::timestamp)`,
      [id(n), id(n + 5000), at],
    );
  };
  // The week before: most people are on Chrome 160, one on a broken version.
  for (let i = 0; i < 12; i++) {
    await signUp(
      6000 + i,
      `2027-02-08 ${10 + i}:00:00`,
      windowsChromeUa(160),
      true,
    );
  }
  await signUp(
    6012,
    "2027-02-08 23:00:00",
    windowsChromeUa(99_999_999_999),
    true,
  );
  // The wave: 12 accounts on Chrome 141. One paid, one more used the page.
  for (let i = 0; i < 12; i++) {
    await signUp(6100 + i, minute(i * 4), windowsChromeUa(141));
  }
  await signUp(6112, minute(50), windowsChromeUa(141), true);
  await pg.query(
    `INSERT INTO payment_transactions (user_id, amount, currency, status, created_at)
     VALUES ($1, 8, 'USD', $2, $3::timestamp)`,
    [id(11_100), PaymentStatus.SUCCEEDED, minute(55)],
  );
  // One came back on a second day, one chatted on the first day only.
  await pg.query(
    `INSERT INTO chat_threads (user_id, created_at) VALUES
       ($1, '2027-02-10 13:00:00'), ($1, '2027-02-11 13:00:00'), ($2, '2027-02-10 13:00:00')`,
    [id(11_101), id(11_102)],
  );
  // Strangers on the current version, and too few on another old one.
  for (let i = 0; i < 12; i++) {
    await signUp(6200 + i, minute(i * 4), windowsChromeUa(160));
  }
  for (let i = 0; i < 9; i++) {
    await signUp(6300 + i, minute(i * 4), windowsChromeUa(150));
  }

  const { computeAcquisitionCore } = await import("./acquisition/repository");
  const { kpis } = await computeAcquisitionCore(
    resolveAnalyticsWindow(
      {
        range: AnalyticsRange.CUSTOM,
        from: "2027-02-10",
        to: "2027-02-10",
      },
      new Date("2027-02-12T00:00:00Z"),
    ),
    {},
  );
  expect(kpis.signups.value).toBe(34);
  expect(kpis.automatedSignups).toEqual({ value: 10, previous: 0 });
});

test("lead facts find account activity outside the selected lead cohort", async () => {
  const firstChat = "2026-03-01 10:00:00";
  const firstPayment = "2026-03-01 11:00:00";
  const account = id(30001);
  const earlierLead = id(30002);
  const selectedLead = id(30003);
  await pg.query("INSERT INTO users (id) VALUES ($1)", [account]);
  await pg.query(
    `INSERT INTO leads (id, created_at, converted_user_id) VALUES
      ($1, '2026-03-01', $3), ($2, '2026-03-02', $3)`,
    [earlierLead, selectedLead, account],
  );
  await pg.query(
    `INSERT INTO chat_threads (lead_id, user_id, created_at) VALUES
      ($1, $2, $3), ($1, $2, '2026-03-01 12:00:00')`,
    [earlierLead, account, firstChat],
  );
  await pg.query(
    `INSERT INTO payment_transactions (user_id, amount, currency, status, created_at) VALUES
      ($1, 0, 'USD', $2, '2026-03-01 09:00:00'), ($1, 8, 'USD', $2, $3)`,
    [account, PaymentStatus.SUCCEEDED, firstPayment],
  );

  const { db } = await import("next-vibe/database");
  const { sql } = await import("drizzle-orm");
  const { leadFactsSql } = await import("./segment-sql");
  const { rows } = await db.execute(sql`
    SELECT first_chat_at::text, lead_first_chat_at::text, first_paid_at::text
    FROM (${leadFactsSql(sql`l.id = ${selectedLead}`)}) facts
  `);
  expect(rows).toEqual([
    { first_chat_at: firstChat, lead_first_chat_at: null, first_paid_at: firstPayment },
  ]);
  const { rows: earlierFacts } = await db.execute(sql`
    SELECT lead_first_chat_at::text
    FROM (${leadFactsSql(sql`l.id = ${earlierLead}`)}) facts
  `);
  expect(earlierFacts).toEqual([{ lead_first_chat_at: firstChat }]);
});
