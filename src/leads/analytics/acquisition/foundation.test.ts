import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
afterAll(() => pg.close());

const id = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, created_at timestamp, email_verified boolean);
    CREATE TABLE user_lead_links (lead_id uuid, user_id uuid, link_reason text, created_at timestamp);
    CREATE TABLE leads (
      id uuid PRIMARY KEY, created_at timestamp, country text, email text, business_name text,
      device_type text, browser text, os text, ip_address text, user_agent text,
      referral_code text, converted_user_id uuid, signed_up_at timestamp,
      geo_country text, accept_language text, accept_languages text, last_engagement_at timestamp,
      metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
      is_bot boolean NOT NULL DEFAULT false
    );
    CREATE TABLE growth_journeys (
      lead_id uuid PRIMARY KEY, user_id uuid, first_channel text, first_channel_type text,
      first_source text, first_medium text, first_campaign text, first_referrer_host text,
      first_landing_path text, first_ref_code text, first_touch_at timestamp,
      signed_up_at timestamp, first_chat_at timestamp, first_paid_at timestamp
    );
    CREATE TABLE growth_visits (lead_id uuid, visited_at timestamp);
    CREATE TABLE crawler_visits (bucket_hour timestamp, bot_family text, visit_count integer);
    CREATE TABLE free_pool_claims (kind text, period text, pool_key text, subnet text);
    CREATE TABLE anti_farming_events (kind text, subnet text, created_at timestamp);
    CREATE TABLE credit_wallets (id uuid, lead_id uuid, user_id uuid);
    CREATE TABLE credit_transactions (wallet_id uuid, type text, created_at timestamp);
    CREATE TABLE chat_threads (lead_id uuid, user_id uuid, created_at timestamp);
    CREATE TABLE payment_transactions (user_id uuid, amount numeric, currency text, status text, created_at timestamp);

    INSERT INTO users VALUES
      ('${id(901)}', '2026-11-28 01:00:00', true),
      ('${id(902)}', '2026-11-25 01:00:00', true);
    INSERT INTO leads (id, created_at, converted_user_id) VALUES
      ('${id(1)}', '2026-11-28 00:01:00', '${id(901)}'),
      ('${id(2)}', '2026-11-29 01:00:00', '${id(902)}'),
      ('${id(3)}', '2026-12-01 01:00:00', '${id(902)}');
    INSERT INTO growth_journeys (lead_id, user_id, first_channel) VALUES
      ('${id(1)}', '${id(901)}', 'original'),
      ('${id(2)}', '${id(901)}', 'later');
    UPDATE growth_journeys SET first_paid_at = '2026-11-29 12:00:00'
      WHERE user_id = '${id(901)}';
    INSERT INTO leads (id, created_at)
      SELECT ('00000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid,
        '2026-11-28 03:00:00'
      FROM generate_series(100, 125) g;
    INSERT INTO growth_journeys (lead_id, first_channel)
      SELECT ('00000000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid,
        'fixture-' || g::text
      FROM generate_series(100, 125) g;
  `);
});

test("source page, complete CSV and signup evidence share the authorized cohort", async () => {
  const { default: definition } = await import("./definition");
  const { AcquisitionReportRepository } = await import("./repository");
  const { t } = definition.GET.scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const user = {
    id: id(1),
    leadId: id(1),
    roles: [UserRole.ADMIN],
    isPublic: false as const,
  };
  const bounds = {
    range: AnalyticsRange.CUSTOM,
    from: "2026-11-28",
    to: "2026-11-30",
  };
  const read = (input: typeof definition.GET.types.RequestInput) =>
    AcquisitionReportRepository.getReport(
      definition.GET.requestSchema.parse({ ...bounds, ...input }),
      t,
      logger,
      { user, platform: Platform.MCP },
    );
  const first = await read({
    table: { search: "fixture-", sort: { column: "leads", direction: "desc" } },
    evidence: { sourceKey: "original" },
  });
  const second = await read({
    table: {
      search: "fixture-",
      sort: { column: "leads", direction: "desc" },
      page: 2,
      export: true,
    },
    evidence: { sourceKey: "later" },
  });
  expect(first.success).toBe(true);
  expect(second.success).toBe(true);
  if (!first.success || !second.success) {
    return;
  }
  expect(first.data.kpis.signups).toEqual({ value: 1, previous: 1 });
  expect(first.data.sourceTable?.total).toBe(26);
  expect(first.data.sourceTable?.rows).toHaveLength(25);
  expect(
    second.data.sourceTable?.rows.map(({ cells }) => cells.dimension),
  ).toEqual(["fixture-125"]);
  expect(second.data.sourceTable?.csv?.match(/fixture-\d{3}/g)).toHaveLength(
    26,
  );
  expect(first.data.signupEvidence?.result.total).toBe(1);
  expect(first.data.signupEvidence?.result.rows[0]?.cells.accountId).toBe(
    id(901),
  );
  expect(second.data.signupEvidence?.result.total).toBe(0);
  expect(second.data.signupEvidence?.result.rows).toEqual([]);
  const prior = await read({
    from: "2026-11-25",
    to: "2026-11-27",
    evidence: { sourceMissing: true },
  });
  expect(
    prior.success && prior.data.signupEvidence?.result.rows[0]?.cells.leadId,
  ).toBeNull();
  const allPayers = await read({ evidence: { metric: "payers" } });
  const sourcePayers = await read({
    channel: "original",
    evidence: { metric: "payers", sourceKey: "original", breakdown: true },
  });
  expect(allPayers.success && allPayers.data.kpis.payers.value).toBe(1);
  expect(allPayers.success && allPayers.data.signupEvidence?.result.total).toBe(
    1,
  );
  expect(
    sourcePayers.success && sourcePayers.data.signupEvidence?.result.total,
  ).toBe(1);
  expect(
    sourcePayers.success &&
      sourcePayers.data.signupEvidence?.result.rows[0]?.cells,
  ).toMatchObject({
    accountId: id(901),
    firstPaidAt: "2026-11-29T12:00:00.000Z",
  });
  const invalid = await read({
    table: { sort: { column: "not-a-column", direction: "asc" } },
  });
  expect(invalid.success).toBe(false);
  const denied = await AcquisitionReportRepository.getReport(
    definition.GET.requestSchema.parse({ ...bounds, evidence: {} }),
    t,
    logger,
    { user: { ...user, roles: [UserRole.CUSTOMER] }, platform: Platform.MCP },
  );
  expect(denied.success).toBe(false);
});
