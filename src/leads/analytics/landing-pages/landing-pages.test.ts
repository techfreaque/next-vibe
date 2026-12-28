import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Landing pages report: signups and first purchases per first landing page,
 * signup page and first model. Locale prefixes, queries and trailing slashes
 * collapse into one page; accounts without a journey land in the null row;
 * first purchases count by payment date, paid signups by signup date. PGlite.
 */

import { ok } from "node:assert/strict";

import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  AnalyticsGranularity,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";

import { PaymentStatus } from "@/payment/enum";

import { LandingPagesGroupBy, type LandingPagesGroupByValue } from "./enum";
import { scopedTranslation } from "./i18n";
import type { LandingPagesReportRepository as RepositoryType } from "./repository";

let pg: PGlite;

// Loaded after the database mock is registered.
let LandingPagesReportRepository: typeof RepositoryType;

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const id = (n: number): string =>
  `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;

async function insertUser(userId: string, createdAt: string): Promise<void> {
  await pg.query(
    "INSERT INTO users (id, created_at, email, password, private_name, public_name, locale) VALUES ($1, $2, $3, 'x', 'Fixture', 'Fixture', 'en-GLOBAL')",
    [userId, createdAt, userId + "@example.invalid"],
  );
}

beforeAll(async () => {
  pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  ({ LandingPagesReportRepository } = await import("./repository"));
  await pg.exec(`
    INSERT INTO leads (id, created_at, business_name, country, language, source) VALUES ('${id(100)}', '2026-10-01', 'Fixture', 'US', 'en', 'enums.leadSource.website');
  `);
  // [user, signed up, landing, signup page, first model, journey paid at]
  const people: [
    number,
    string,
    string | null,
    string | null,
    string | null,
    string | null,
  ][] = [
    [
      1,
      "2026-11-10",
      "/de-DE/story",
      "/de-DE/threads/incognito/new",
      "venice-uncensored",
      null,
    ],
    [
      2,
      "2026-11-11",
      "/en-US/story/",
      "/en-US/user/signup",
      "venice-uncensored",
      "2026-11-12",
    ],
    [
      3,
      "2026-11-12",
      "/en-GLOBAL/story",
      "/en-GLOBAL/user/signup",
      "glm-5-3-flash-uncensored",
      null,
    ],
    [4, "2026-11-12", "/en-US", "/en-US/user/signup", null, null],
    [
      5,
      "2026-11-13",
      "/en-GLOBAL/story/blog/best-uncensored-llm",
      "/en-GLOBAL/threads/incognito/new",
      "glm-5-3-flash-uncensored",
      null,
    ],
    // Signed up before the period, first purchase inside it.
    [
      6,
      "2026-10-05",
      "/fr-FR/story/blog/best-uncensored-llm",
      "/fr-FR/user/signup",
      null,
      null,
    ],
    // Previous period only.
    [7, "2026-10-20", "/en-US/story", "/en-US/user/signup", null, null],
  ];
  for (const [n, signedUp, landing, signup, model, paidAt] of people) {
    await pg.query(
      "INSERT INTO leads (id, business_name, country, language, source) VALUES ($1, 'Fixture', 'US', 'en', 'enums.leadSource.website')",
      [id(n + 10)],
    );
    await insertUser(id(n), signedUp);
    await pg.query(
      "INSERT INTO growth_journeys (lead_id, user_id, first_landing_path, signup_path, first_model, first_paid_at, first_channel, last_channel, first_channel_type, last_channel_type) VALUES ($1, $2, $3, $4, $5, $6, 'direct', 'direct', 'enums.channelType.direct', 'enums.channelType.direct')",
      [id(n + 10), id(n), landing, signup, model, paidAt],
    );
  }
  // An account without any journey (API signup).
  await insertUser(id(8), "2026-11-14");
  await pg.query(
    `INSERT INTO payment_transactions (user_id, amount, status, created_at, currency) VALUES
      ($1, 8, $3, '2026-11-20', 'EUR'),
      ($2, 20, $3, '2026-11-15', 'EUR'),
      ($2, 20, $4, '2026-11-01', 'EUR'),
      ($2, 0, $3, '2026-11-02', 'EUR')`,
    [id(6), id(5), PaymentStatus.SUCCEEDED, PaymentStatus.FAILED],
  );
});

afterAll(async () => {
  await pg.close();
});

async function report(
  groupBy: typeof LandingPagesGroupByValue,
  limit?: number,
): Promise<
  Awaited<ReturnType<typeof RepositoryType.getReport>> & { success: true }
> {
  const result = await LandingPagesReportRepository.getReport(
    {
      range: AnalyticsRange.CUSTOM,
      granularity: AnalyticsGranularity.AUTO,
      from: "2026-11-01",
      to: "2026-11-30",
      groupBy,
      limit,
    },
    t,
    logger,
  );
  ok(result.success, "report failed");
  return result;
}

test("one row per page across locales, queries and trailing slashes", async () => {
  const { data } = await report(LandingPagesGroupBy.LANDING_PAGE);
  expect(data.groupByUsed).toBe(LandingPagesGroupBy.LANDING_PAGE);
  expect(data.limitUsed).toBe(30);
  expect(data.rows).toEqual([
    {
      key: "/story",
      signups: 3,
      paidSignups: 1,
      firstPurchases: 1,
      payRate: 1 / 3,
    },
    {
      key: "/story/blog/best-uncensored-llm",
      signups: 1,
      paidSignups: 1,
      firstPurchases: 2,
      payRate: 1,
    },
    { key: "/", signups: 1, paidSignups: 0, firstPurchases: 0, payRate: 0 },
    { key: null, signups: 1, paidSignups: 0, firstPurchases: 0, payRate: 0 },
  ]);
  // Previous period (2026-10-02 to 2026-10-31): users 6 and 7.
  expect(data.kpis.signups).toEqual({ value: 6, previous: 2 });
  expect(data.kpis.paidSignups).toEqual({ value: 2, previous: 1 });
  // User 2 (journey stamp), user 5 (first successful payment), user 6.
  expect(data.kpis.firstPurchases).toEqual({ value: 3, previous: 0 });
  expect(data.kpis.coverage).toBeCloseTo(5 / 6);
});

test("signup page and first model groupings", async () => {
  const signup = await report(LandingPagesGroupBy.SIGNUP_PAGE);
  expect(
    signup.data.rows.map((row) => [row.key, row.signups, row.firstPurchases]),
  ).toEqual([
    ["/user/signup", 3, 2],
    ["/threads/incognito/new", 2, 1],
    [null, 1, 0],
  ]);
  const model = await report(LandingPagesGroupBy.FIRST_MODEL);
  expect(model.data.rows.map((row) => [row.key, row.signups])).toEqual([
    ["glm-5-3-flash-uncensored", 2],
    ["venice-uncensored", 2],
    [null, 2],
  ]);
  expect(model.data.kpis.coverage).toBeCloseTo(4 / 6);
});

test("the row limit keeps the top rows by signups", async () => {
  const { data } = await report(LandingPagesGroupBy.LANDING_PAGE, 1);
  expect(data.rows.map((row) => row.key)).toEqual(["/story"]);
  expect(data.kpis.signups.value).toBe(6);
});
