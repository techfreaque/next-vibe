import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { GraphResolution } from "next-vibe/dataflow/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import { LeadFunnelStage } from "@/leads/data-sources/leads-funnel-stage/enum";

import { LeadDimension } from "../enum";
import { scopedTranslation } from "./i18n";

let pg: PGlite;
const now = new Date();
const win = resolveAnalyticsWindow({ range: AnalyticsRange.LAST_30_DAYS }, now);
const id = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
}, 60_000);

afterAll(async () => {
  mock.restore();
  await pg.close();
});

async function addVisitor(n: number, daysAgo: number): Promise<void> {
  const at = `now() at time zone 'utc' - interval '${daysAgo} days 1 hour'`;
  await pg.exec(`
    INSERT INTO leads (id, created_at, updated_at, business_name, country, language, source, ip_address, accept_language, user_agent)
    VALUES ('${id(n)}', ${at}, ${at}, '', 'US', 'en', 'enums.leadSource.website', '198.51.100.${n}', 'de-DE,de;q=0.9',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36');
    INSERT INTO growth_journeys (lead_id, first_channel, first_channel_type, last_channel, last_channel_type, first_touch_at, updated_at)
    VALUES ('${id(n)}', 'google.com', 'enums.channelType.organic', 'google.com', 'enums.channelType.organic', ${at}, ${at});
  `);
}

async function report(): Promise<string> {
  const { computeAcquisitionBreakdown, computeAcquisitionCore } =
    await import("../acquisition/repository");
  return JSON.stringify([
    await computeAcquisitionCore(win, {}),
    await computeAcquisitionBreakdown(win, {}, LeadDimension.CHANNEL),
    await computeAcquisitionBreakdown(win, {}, LeadDimension.BOT_FAMILY),
  ]);
}

async function refresh(
  rebuild: boolean,
  at = now,
): Promise<{ written: number; removed: number }> {
  const { VisitorFactsRepository } = await import("./repository");
  const result = await VisitorFactsRepository.refresh(
    { rebuild },
    createEndpointLogger(false, defaultLocale),
    scopedTranslation.scopedT(defaultLocale).t,
    at,
  );
  if (!result.success) {
    return expect.unreachable(result.message);
  }
  return result.data;
}

test("the report shows the same numbers with and without stored facts", async () => {
  await addVisitor(1, 9);
  await addVisitor(2, 5);
  const live = await report();
  expect(await refresh(false)).toEqual({ written: 2, removed: 0 });
  expect(await report()).toBe(live);
  expect(await refresh(true)).toEqual({ written: 0, removed: 0 });

  // Arrived after the refresh: counted at once, and the same once stored.
  await addVisitor(3, 0);
  const withNewest = await report();
  expect(withNewest).not.toBe(live);
  expect(await refresh(false)).toEqual({ written: 1, removed: 0 });
  expect(await report()).toBe(withNewest);

  // An old visitor signs up: counted at once, and only that row changes.
  await pg.exec(`
    INSERT INTO users (id, email, private_name, public_name, password, locale, email_verified)
    VALUES ('${id(901)}', 'visitor@example.com', 'V', 'V', 'x', 'en-GLOBAL', true);
    UPDATE leads SET converted_user_id = '${id(901)}', signed_up_at = now() at time zone 'utc' WHERE id = '${id(1)}';
    UPDATE growth_journeys SET user_id = '${id(901)}', signed_up_at = now() at time zone 'utc' WHERE lead_id = '${id(1)}';
  `);
  const signedUp = await report();
  expect(signedUp).not.toBe(withNewest);
  expect(await refresh(false)).toEqual({ written: 1, removed: 0 });
  expect(await report()).toBe(signedUp);
  await pg.exec("DELETE FROM visitor_facts");
  expect(await report()).toBe(signedUp);
  await refresh(true);

  // A visitor recognised as an earlier one is no visitor of its own.
  await pg.exec(
    `UPDATE leads SET continues_lead_id = '${id(1)}' WHERE id = '${id(2)}'`,
  );
  expect((await refresh(false)).removed).toBe(1);
}, 60_000);

test("a refresh leaves unchanged rows and their leads and accounts unlocked", async () => {
  // A row lock shows as a new xmax and costs a full page in the WAL.
  const versions = async (): Promise<string> => {
    const { rows } = await pg.query(`
      SELECT 'fact' AS kind, lead_id AS id, xmin::text, xmax::text FROM visitor_facts
      UNION ALL SELECT 'lead', id, xmin::text, xmax::text FROM leads
      UNION ALL SELECT 'user', id, xmin::text, xmax::text FROM users
      ORDER BY 1, 2
    `);
    return JSON.stringify(rows);
  };
  await refresh(true);
  const before = await versions();
  expect(before).toContain('"kind":"user"');
  expect(await refresh(true)).toEqual({ written: 0, removed: 0 });
  expect(await refresh(false)).toEqual({ written: 0, removed: 0 });
  expect(await versions()).toBe(before);
}, 60_000);

test("an hour of refreshes judges every visitor of the last two days again", async () => {
  await refresh(true);
  const hours = [3, 11, 19, 27, 35, 43];
  for (const [index, hour] of hours.entries()) {
    await addVisitor(20 + index, 0);
    await pg.exec(`
      UPDATE leads SET created_at = created_at - interval '${hour - 1} hours',
        updated_at = now() at time zone 'utc' - interval '3 days'
      WHERE id = '${id(20 + index)}';
      UPDATE growth_journeys SET updated_at = now() at time zone 'utc' - interval '3 days'
      WHERE lead_id = '${id(20 + index)}';
    `);
  }
  await refresh(true);
  await pg.exec(`
    UPDATE visitor_facts SET country = 'XX'
    WHERE lead_id BETWEEN '${id(20)}' AND '${id(20 + hours.length - 1)}'
  `);
  const written: number[] = [];
  for (const run of hours.keys()) {
    const later = new Date(now.getTime() + run * 10 * 60_000);
    written.push((await refresh(false, later)).written);
  }
  expect(Math.max(...written)).toBeLessThan(hours.length);
  const { rows } = await pg.query(
    "SELECT lead_id FROM visitor_facts WHERE country = 'XX'",
  );
  expect(rows).toEqual([]);
}, 60_000);

test("the funnel graph keeps the same cohorts with stored facts and shares slow scans", async () => {
  const { LeadFunnelStageRepository } =
    await import("@/leads/data-sources/leads-funnel-stage/repository");
  await pg.exec("DELETE FROM visitor_facts");
  await addVisitor(4, 110);
  await addVisitor(5, 100);
  await addVisitor(6, 105);
  await pg.exec(`
    UPDATE leads SET created_at = date_trunc('second', created_at)
    WHERE id IN ('${id(4)}', '${id(5)}');
    UPDATE leads SET is_bot = true WHERE id = '${id(6)}';
    INSERT INTO users (id, created_at, email, private_name, public_name, password, locale, email_verified)
    SELECT '${id(902)}', created_at, 'buyer@example.com', 'V', 'V', 'x', 'en-GLOBAL', true
    FROM leads WHERE id = '${id(5)}';
    UPDATE growth_journeys j
    SET user_id = u.id, first_chat_at = u.created_at, first_paid_at = u.created_at
    FROM users u WHERE u.id = '${id(902)}' AND j.lead_id = '${id(5)}';
  `);
  const { rows } = await pg.query<{ start_at: string; end_at: string }>(`
    SELECT min(created_at)::text AS start_at, max(created_at)::text AS end_at
    FROM leads WHERE id IN ('${id(4)}', '${id(5)}')
  `);
  const bounds = rows[0]!;
  const range = {
    from: new Date(`${bounds.start_at}Z`),
    to: new Date(`${bounds.end_at}Z`),
  };
  const resolution = GraphResolution.ONE_DAY;
  const stages = Object.values(LeadFunnelStage);
  const initial = await Promise.all(
    stages.map((stage) => LeadFunnelStageRepository.query({ range, resolution, stage })),
  );
  expect(
    initial.map((result) =>
      result.success && result.data.result.reduce((total, point) => total + point.value, 0),
    ),
  ).toEqual([2, 2, 1, 1, 1, 1]);
  await refresh(true);
  const { rows: facts } = await pg.query<{ count: number }>(`
    SELECT count(*)::int AS count FROM visitor_facts
    WHERE lead_id IN ('${id(4)}', '${id(5)}', '${id(6)}')
  `);
  expect(facts[0]?.count).toBe(3);
  // A past import can introduce a gap behind the latest stored timestamp.
  await pg.exec(`DELETE FROM visitor_facts WHERE lead_id = '${id(4)}'`);

  const clock = Date.now();
  const time = spyOn(Date, "now").mockReturnValue(clock + 16_000);
  const query = spyOn(pg, "query");
  try {
    const stored = LeadFunnelStageRepository.query({
      range,
      resolution,
      stage: LeadFunnelStage.LEADS,
    });
    time.mockReturnValue(clock + 32_000);
    const concurrent = LeadFunnelStageRepository.query({
      range,
      resolution,
      stage: LeadFunnelStage.HUMANS,
    });
    expect(await stored).toEqual(initial[0]);
    expect(await concurrent).toEqual(initial[1]);
    expect(
      await Promise.all(
        stages.map((stage) => LeadFunnelStageRepository.query({ range, resolution, stage })),
      ),
    ).toEqual(initial);
    expect(query).toHaveBeenCalledTimes(2);
  } finally {
    query.mockRestore();
    time.mockRestore();
  }
}, 60_000);
