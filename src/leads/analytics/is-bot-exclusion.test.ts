import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { GraphResolution } from "next-vibe/dataflow/enum";
import {
  EngagementTypes,
  LeadSource,
  LeadStatus,
  LeadStatusFilter,
} from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { BotFamily, TrafficFilter } from "./enum";

let pg: PGlite;

const id = (n: number): string =>
  `00000000-0000-4000-9000-${n.toString().padStart(12, "0")}`;

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  await pg.exec(`
    ALTER TABLE leads ALTER COLUMN business_name SET DEFAULT '';
    ALTER TABLE leads ALTER COLUMN country SET DEFAULT 'US';
    ALTER TABLE leads ALTER COLUMN language SET DEFAULT 'en';
    ALTER TABLE leads ALTER COLUMN source SET DEFAULT 'enums.leadSource.website';
    ALTER TABLE growth_journeys ALTER COLUMN first_channel SET DEFAULT 'direct';
    ALTER TABLE growth_journeys ALTER COLUMN first_channel_type SET DEFAULT 'enums.channelType.direct';
    ALTER TABLE growth_journeys ALTER COLUMN last_channel SET DEFAULT 'direct';
    ALTER TABLE growth_journeys ALTER COLUMN last_channel_type SET DEFAULT 'enums.channelType.direct';
  `);

  const nowTs = new Date().toISOString().replace("T", " ").slice(0, 19);
  await pg.exec(`
    INSERT INTO users (id, email, password, private_name, public_name, locale)
      VALUES ('${id(901)}', 'linked@example.invalid', 'x', 'Fixture', 'Fixture', 'en-GLOBAL');
    INSERT INTO leads (id, business_name, email, status, source, ip_address, user_agent, is_bot, created_at, updated_at) VALUES
      ('${id(1)}', 'Human Lead', 'human@example.test', '${LeadStatus.WEBSITE_USER}', '${LeadSource.WEBSITE}', '198.51.100.1', 'Mozilla/5.0 Chrome/142.0 Safari/537.36', false, '${nowTs}', '${nowTs}'),
      ('${id(2)}', 'Human Linked Guest', NULL, '${LeadStatus.WEBSITE_USER}', '${LeadSource.WEBSITE}', '198.51.100.1', 'Mozilla/5.0 Chrome/142.0 Safari/537.36', false, '${nowTs}', '${nowTs}'),
      ('${id(3)}', '', NULL, '${LeadStatus.WEBSITE_USER}', '${LeadSource.WEBSITE}', '66.249.66.1', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', true, '${nowTs}', '${nowTs}'),
      ('${id(4)}', '', NULL, '${LeadStatus.IN_CONTACT}', '${LeadSource.WEBSITE}', '57.141.20.10', 'meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)', true, '${nowTs}', '${nowTs}');
    INSERT INTO lead_lead_links (lead_id_1, lead_id_2, link_reason) VALUES
      ('${id(1)}', '${id(2)}', 'ip_match'),
      ('${id(1)}', '${id(3)}', 'ip_match');
    INSERT INTO user_lead_links (user_id, lead_id, link_reason) VALUES
      ('${id(901)}', '${id(3)}', 'manual');
    INSERT INTO lead_engagements (lead_id, engagement_type, timestamp, created_at) VALUES
      ('${id(1)}', '${EngagementTypes.WEBSITE_VISIT}', '${nowTs}', '${nowTs}'),
      ('${id(3)}', '${EngagementTypes.WEBSITE_VISIT}', '${nowTs}', '${nowTs}'),
      ('${id(4)}', '${EngagementTypes.FORM_SUBMIT}', '${nowTs}', '${nowTs}');
    INSERT INTO growth_visits (lead_id, visited_at) VALUES
      ('${id(1)}', '${nowTs}'),
      ('${id(1)}', '${nowTs}'),
      ('${id(2)}', '${nowTs}'),
      ('${id(3)}', '${nowTs}');
    INSERT INTO growth_journeys (lead_id, first_touch_at) VALUES
      ('${id(1)}', '${nowTs}'),
      ('${id(3)}', '${nowTs}');
    INSERT INTO credit_wallets (id, lead_id, created_at) VALUES
      ('${id(501)}', '${id(1)}', '${nowTs}'),
      ('${id(502)}', '${id(3)}', '${nowTs}');
    INSERT INTO free_pool_claims (kind, subnet, period, pool_key, granted, created_at) VALUES
      ('guest', '198.51.100.0/24', '2026-11-27', 'lead:${id(1)}', true, '${nowTs}'),
      ('guest', '66.249.66.0/24', '2026-11-27', 'lead:${id(3)}', true, '${nowTs}');
  `);

});

afterAll(async () => {
  await pg.close();
});

test("leads list hides is_bot leads by default and shows them with includeBots or bot filters", async () => {
  const { LeadsListRepository } = await import("@/leads/list/repository");
  const { default: listDef } = await import("@/leads/list/definition");
  const logger = createEndpointLogger(false, defaultLocale);
  const translations = listDef.GET.scopedTranslation.scopedT(defaultLocale);
  const t = translations.t.bind(translations);

  const defaultResult = await LeadsListRepository.listLeads(
    listDef.GET.requestSchema.parse({}),
    t,
    logger,
    defaultLocale,
  );
  expect(defaultResult.success).toBe(true);
  if (!defaultResult.success) {
    return;
  }
  expect(defaultResult.data.paginationInfo.totalCount).toBe(2);
  expect(defaultResult.data.response.leads.map((l) => l.id).toSorted()).toEqual(
    [id(1), id(2)],
  );
  // linkedLeadsCount excludes the flagged Googlebot lead linked to id(1)
  const lead1 = defaultResult.data.response.leads.find((l) => l.id === id(1));
  const lead2 = defaultResult.data.response.leads.find((l) => l.id === id(2));
  expect(lead1?.linkedLeadsCount).toBe(1);
  expect(lead2?.linkedLeadsCount).toBe(1);
  expect(lead1?.hasLinkedUser).toBe(false);
  expect(lead2?.hasLinkedUser).toBe(false);
  // countsByStatus excludes the flagged Meta IN_CONTACT lead
  expect(defaultResult.data.countsByStatus?.inContact).toBe(0);
  expect(defaultResult.data.countsByStatus?.websiteUser).toBe(2);

  // Opt-in via includeBots: true shows all 4 leads
  const withBots = await LeadsListRepository.listLeads(
    listDef.GET.requestSchema.parse({ includeBots: true }),
    t,
    logger,
    defaultLocale,
  );
  expect(withBots.success).toBe(true);
  if (withBots.success) {
    expect(withBots.data.paginationInfo.totalCount).toBe(4);
    expect(withBots.data.countsByStatus?.inContact).toBe(1);
    const botRow = withBots.data.response.leads.find((l) => l.id === id(3));
    expect(botRow?.isBot).toBe(true);
    expect(botRow?.hasLinkedUser).toBe(true);
  }

  const inContact = await LeadsListRepository.listLeads(
    listDef.GET.requestSchema.parse({
      includeBots: true,
      statusFilters: { status: [LeadStatusFilter.IN_CONTACT] },
    }),
    t,
    logger,
    defaultLocale,
  );
  expect(inContact.success).toBe(true);
  if (inContact.success) {
    expect(inContact.data.paginationInfo.totalCount).toBe(1);
    expect(inContact.data.response.leads.map((lead) => lead.id)).toEqual([
      id(4),
    ]);
    expect(inContact.data.countsByStatus?.websiteUser).toBe(3);
    expect(inContact.data.countsByStatus?.inContact).toBe(1);
  }

  // Opt-in via traffic=BOTS or botFamily=GOOGLE shows matching bots
  const googleOnly = await LeadsListRepository.listLeads(
    listDef.GET.requestSchema.parse({ botFamily: BotFamily.GOOGLE }),
    t,
    logger,
    defaultLocale,
  );
  expect(googleOnly.success).toBe(true);
  if (googleOnly.success) {
    expect(googleOnly.data.response.leads.map((l) => l.id)).toEqual([id(3)]);
  }

  const botsOnly = await LeadsListRepository.listLeads(
    listDef.GET.requestSchema.parse({ traffic: TrafficFilter.BOTS }),
    t,
    logger,
    defaultLocale,
  );
  expect(botsOnly.success).toBe(true);
  if (botsOnly.success) {
    expect(botsOnly.data.response.leads.map((l) => l.id).toSorted()).toEqual([
      id(3),
      id(4),
    ]);
  }

  // Browser language filter in admin leads list (primary subtag + regional top-3 tag)
  await pg.exec(`
    UPDATE leads SET accept_language = 'hi', accept_languages = 'hi-IN,hi,en-US' WHERE id = '${id(1)}';
    UPDATE leads SET accept_language = 'en', accept_languages = 'en-IN,en-US,hi-IN' WHERE id = '${id(2)}';
  `);
  const hindiPrimary = await LeadsListRepository.listLeads(
    listDef.GET.requestSchema.parse({ browserLanguage: "hi" }),
    t,
    logger,
    defaultLocale,
  );
  expect(hindiPrimary.success).toBe(true);
  if (hindiPrimary.success) {
    expect(hindiPrimary.data.response.leads.map((l) => l.id)).toEqual([id(1)]);
    expect(hindiPrimary.data.response.leads[0]?.acceptLanguage).toBe("hi");
    expect(hindiPrimary.data.response.leads[0]?.acceptLanguages).toBe(
      "hi-IN,hi,en-US",
    );
  }
  const hindiRegional = await LeadsListRepository.listLeads(
    listDef.GET.requestSchema.parse({ browserLanguage: "hi-IN" }),
    t,
    logger,
    defaultLocale,
  );
  expect(hindiRegional.success).toBe(true);
  if (hindiRegional.success) {
    expect(
      hindiRegional.data.response.leads.map((l) => l.id).toSorted(),
    ).toEqual([id(1), id(2)]);
  }
});

test("leads dashboard, data sources, guest pools and credit reports exclude is_bot leads", async () => {
  const { LeadsDashboardRepository } =
    await import("@/leads/dashboard/repository");
  const { default: dashDef } = await import("@/leads/dashboard/definition");
  const { guestPoolLeadIdsSql } = await import("@/credits/pool-members");
  const { db } = await import("next-vibe/database");
  const { QueryLeadsCreatedRepository } =
    await import("@/leads/data-sources/leads-created/repository");
  const { QueryLeadsInContactRepository } =
    await import("@/leads/data-sources/leads-in-contact/repository");
  const { QueryLeadsWebsiteVisitsRepository } =
    await import("@/leads/data-sources/leads-website-visits/repository");
  const { QueryLeadsFormSubmitsRepository } =
    await import("@/leads/data-sources/leads-form-submits/repository");
  const { GrowthFunnelStepRepository } =
    await import("@/leads/growth/data-sources/funnel-step/repository");
  const { AttributionTouch, ChannelTypeFilter, FunnelStep } =
    await import("@/leads/growth/enum");
  const { QueryCreditsWalletsTotalRepository } =
    await import("@/credits/data-sources/credits-wallets-total/repository");
  const { AntiFarmingReportRepository } =
    await import("@/credits/anti-farming/report/repository");

  const logger = createEndpointLogger(false, defaultLocale);
  const translations = dashDef.GET.scopedTranslation.scopedT(defaultLocale);
  const t = translations.t.bind(translations);

  // The 7-day analytics window covers complete UTC days and ends yesterday,
  // so the two crawler leads are moved one day back for the dashboard calls
  // and restored afterwards (the later window checks use "now").
  await pg.exec(
    `UPDATE leads SET created_at = created_at - interval '1 day' WHERE id IN ('${id(3)}', '${id(4)}')`,
  );
  // Dashboard excludes flagged crawler leads from all business counts
  const dash = await LeadsDashboardRepository.getDashboard(logger, t);
  await pg.exec(
    `UPDATE leads SET created_at = created_at + interval '1 day' WHERE id IN ('${id(3)}', '${id(4)}')`,
  );
  expect(dash.success).toBe(true);
  if (dash.success) {
    expect(dash.data.totalLeadsCount).toBe(2);
    expect(dash.data.activeLeadsCount).toBe(2);
    expect(dash.data.newThisWeekCount).toBe(2);
    expect(dash.data.statusBreakdown[LeadStatus.IN_CONTACT]).toBeUndefined();
    // SEO/crawl analytics metric still sees the 2 bot leads
    expect(dash.data.last7Days.botLeads.value).toBe(2);
  }

  // Guest pool traversal never pulls flagged bot leads into a human guest pool
  const poolRows = await db.execute<{ lead_id: string }>(
    guestPoolLeadIdsSql(id(1)),
  );
  expect(poolRows.rows.map((r) => r.lead_id).toSorted()).toEqual([
    id(1),
    id(2),
  ]);

  const now = new Date();
  const range = {
    from: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    to: new Date(now.getTime() + 24 * 60 * 60 * 1000),
  };

  // Lead data sources exclude flagged crawler leads
  const created = await QueryLeadsCreatedRepository.queryLeadsCreated({
    resolution: GraphResolution.ONE_DAY,
    range,
  });
  expect(
    created.success && created.data.result.reduce((s, p) => s + p.value, 0),
  ).toBe(2);

  const inContact = await QueryLeadsInContactRepository.queryLeadsInContact({
    resolution: GraphResolution.ONE_DAY,
    range,
  });
  expect(
    inContact.success && inContact.data.result.every((p) => p.value === 0),
  ).toBe(true);

  // Website visits = unique human visitors from growth_visits (id(1) twice +
  // id(2)); the flagged crawler and websiteVisit engagement rows never count.
  const visits =
    await QueryLeadsWebsiteVisitsRepository.queryLeadsWebsiteVisits({
      resolution: GraphResolution.ONE_DAY,
      range,
    });
  expect(
    visits.success && visits.data.result.reduce((s, p) => s + p.value, 0),
  ).toBe(2);

  const formSubmits =
    await QueryLeadsFormSubmitsRepository.queryLeadsFormSubmits({
      resolution: GraphResolution.ONE_DAY,
      range,
    });
  expect(
    formSubmits.success &&
      formSubmits.data.result.reduce((s, p) => s + p.value, 0),
  ).toBe(0);

  // Growth funnel step excludes flagged crawler journeys
  const funnelVisit = await GrowthFunnelStepRepository.query({
    resolution: GraphResolution.ONE_DAY,
    range,
    step: FunnelStep.VISIT,
    touch: AttributionTouch.FIRST,
    channelType: ChannelTypeFilter.ALL,
    channel: "",
  });
  expect(
    funnelVisit.success &&
      funnelVisit.data.result.reduce((s, p) => s + p.value, 0),
  ).toBe(1);

  // Credit wallets total excludes flagged bot wallets
  const wallets =
    await QueryCreditsWalletsTotalRepository.queryCreditsWalletsTotal({
      resolution: GraphResolution.ONE_DAY,
      range,
    });
  expect(wallets.success && wallets.data.result.at(-1)?.value).toBe(1);

  // Anti-farming guest pool claims report excludes flagged bot leads
  const afReport = await AntiFarmingReportRepository.getReport(
    { days: 7 },
    logger,
    defaultLocale,
  );
  expect(afReport.success).toBe(true);
  if (afReport.success) {
    expect(afReport.data.subnetsByClaims.map((s) => s.subnet)).toEqual([
      "198.51.100.0/24",
    ]);
  }
});
