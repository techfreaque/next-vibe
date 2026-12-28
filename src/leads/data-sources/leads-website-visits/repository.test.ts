import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Regression: the Website Visits graph read lead_engagements websiteVisit rows,
 * whose browser beacon was removed on 2026-12-03, and showed 0 from Dec 4
 * while real traffic grew. It now counts unique human visitors per bucket
 * from growth_visits, like the acquisition report. The silent-types source
 * catches the next writer that stops.
 */

import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { GraphResolution } from "next-vibe/dataflow/enum";
import { EngagementTypes } from "next-vibe/identity/lead/enum";

let pg: PGlite;

const id = (n: number): string =>
  `00000000-0000-4000-9000-${n.toString().padStart(12, "0")}`;
const DAY = 86_400_000;
const dec = (day: number, hour = 12): string =>
  new Date(Date.UTC(2026, 11, day, hour))
    .toISOString()
    .replace("T", " ")
    .slice(0, 19);

beforeAll(async () => {
  pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  await pg.exec(`
    INSERT INTO leads (id, is_bot, user_agent, created_at, business_name, country, language, source) VALUES
      ('${id(1)}', false, 'Mozilla/5.0', '2026-12-03', 'Fixture', 'US', 'en', 'enums.leadSource.website'), ('${id(2)}', false, 'Mozilla/5.0', '2026-12-03', 'Fixture', 'US', 'en', 'enums.leadSource.website'), ('${id(3)}', true, null, '2026-12-03', 'Fixture', 'US', 'en', 'enums.leadSource.website');
    -- Dec 3: two humans (one twice). Dec 5: one human + a bot.
    INSERT INTO growth_visits (lead_id, visited_at) VALUES
      ('${id(1)}', '${dec(3, 1)}'), ('${id(1)}', '${dec(3, 9)}'), ('${id(2)}', '${dec(3)}'),
      ('${id(2)}', '${dec(5)}'), ('${id(3)}', '${dec(5)}');
    -- Old beacon rows: only up to Dec 3, never part of the visit count.
    INSERT INTO lead_engagements (lead_id, engagement_type, timestamp) VALUES
      ('${id(1)}', '${EngagementTypes.WEBSITE_VISIT}', '${dec(3)}'),
      ('${id(2)}', '${EngagementTypes.WEBSITE_VISIT}', '${dec(3)}');
  `);
  // A busy form-submit writer for Nov 26 - Dec 2 that stops on Dec 3.
  for (let day = 0; day < 7; day++) {
    const ts = new Date(Date.UTC(2026, 10, 26, 12) + day * DAY)
      .toISOString()
      .replace("T", " ")
      .slice(0, 19);
    await pg.exec(`
      INSERT INTO lead_engagements (lead_id, engagement_type, timestamp)
      SELECT '${id(1)}'::uuid, '${EngagementTypes.FORM_SUBMIT}', '${ts}' FROM generate_series(1, 12);
    `);
  }
});

afterAll(async () => {
  await pg.close();
});

const range = {
  from: new Date(Date.UTC(2026, 11, 3)),
  to: new Date(Date.UTC(2026, 11, 5, 23)),
};

describe("Website Visits data source", () => {
  test("counts unique human visitors per day from growth_visits", async () => {
    const { QueryLeadsWebsiteVisitsRepository } = await import("./repository");
    const result =
      await QueryLeadsWebsiteVisitsRepository.queryLeadsWebsiteVisits({
        resolution: GraphResolution.ONE_DAY,
        range,
      });
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.result.map((p) => p.value)).toEqual([2, 0, 1]);
  });
});

describe("Silent engagement types data source", () => {
  test("flags the writer that stopped, ignores the retired visit beacon", async () => {
    const { QueryLeadsSilentEngagementTypesRepository } =
      await import("../leads-silent-engagement-types/repository");
    const result =
      await QueryLeadsSilentEngagementTypesRepository.queryLeadsSilentEngagementTypes(
        { resolution: GraphResolution.ONE_DAY, range },
      );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const [dec3, dec4, dec5] = result.data.result;
    expect(dec3?.timestamp.getTime()).toBe(range.from.getTime());
    expect(dec3?.value).toBe(1);
    expect(dec3?.meta?.["types"]).toBe(EngagementTypes.FORM_SUBMIT);
    // Dec 4: baseline (Nov 27 - Dec 3) still averages 72/7 >= 10.
    expect(dec4?.value).toBe(1);
    // Dec 5: baseline drops to 60/7 < 10, the alert stops repeating.
    expect(dec5?.value).toBe(0);
  });
});
