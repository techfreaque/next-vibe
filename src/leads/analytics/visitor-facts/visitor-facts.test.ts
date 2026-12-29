import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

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
): Promise<{ written: number; removed: number }> {
  const { VisitorFactsRepository } = await import("./repository");
  const result = await VisitorFactsRepository.refresh(
    { rebuild },
    createEndpointLogger(false, defaultLocale),
    scopedTranslation.scopedT(defaultLocale).t,
    now,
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
