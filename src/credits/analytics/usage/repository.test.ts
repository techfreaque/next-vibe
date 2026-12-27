/**
 * Credit usage report invariants over a private ledger.
 */

import "server-only";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { userRoles, users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";

import { creditPacks, creditTransactions, creditWallets } from "../../db";
import { CreditFundingType, CreditTransactionType } from "../../enum";
import definitions, { type CreditUsageReportResponseOutput } from "./definition";
import { UsageActor, UsageCreditKind } from "./enum";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const ledger = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: ledger }));

const REPORT_PERIOD = {
  range: AnalyticsRange.CUSTOM,
  from: "2026-01-15",
  to: "2026-01-15",
};

beforeAll(async () => {
  for (const table of [
    creditPacks,
    creditTransactions,
    creditWallets,
    userLeadLinks,
    userRoles,
    users,
  ]) {
    await pg.exec(looseTable(table));
  }

  const guestWallet = crypto.randomUUID();
  const userWallet = crypto.randomUUID();
  await ledger.insert(creditWallets).values([
    { id: guestWallet, leadId: crypto.randomUUID() },
    { id: userWallet, userId: crypto.randomUUID() },
  ]);
  const usage = {
    type: CreditTransactionType.USAGE,
    balanceAfter: 0,
    createdAt: new Date("2026-01-15T12:00:00Z"),
  };
  await ledger.insert(creditTransactions).values([
    {
      ...usage,
      walletId: guestWallet,
      amount: -4,
      fundingType: CreditFundingType.FREE_ALLOWANCE,
      modelId: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
    },
    {
      ...usage,
      walletId: userWallet,
      amount: -6,
      fundingType: CreditFundingType.PURCHASED,
      modelId: ChatModelId.GLM_5_3_UNCENSORED,
    },
  ]);
});

afterAll(async () => {
  await pg.close();
});

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

async function report(
  input: Record<string, string | boolean>,
): Promise<CreditUsageReportResponseOutput> {
  const parsed = definitions.GET.requestSchema.safeParse(input);
  if (!parsed.success) {
    return expect.unreachable(parsed.error.message);
  }
  const { CreditUsageReportRepository } = await import("./repository");
  const res = await CreditUsageReportRepository.getReport(parsed.data, logger, t, defaultLocale);
  if (!res.success) {
    return expect.unreachable(res.message);
  }
  return res.data;
}

function sum(values: readonly number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

/** Series round each bucket to whole credits, so totals match within 0.5%. */
function expectNear(actual: number, expected: number): void {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.max(1, Math.abs(expected) * 0.005));
}

describe("credit usage report", () => {
  it("returns a schema-valid report whose series add up to the KPIs", async () => {
    const data = await report(REPORT_PERIOD);
    expect(definitions.GET.responseSchema.safeParse(data).success).toBe(true);
    const total = data.kpis.creditsSpent.value;
    const [users, guests] = data.spendByActor.series;
    expect(users?.values.length).toBe(data.spendByActor.buckets.length);
    expectNear(sum(users?.values ?? []) + sum(guests?.values ?? []), total);
    const [free, pack] = data.spendByKind.series;
    expectNear(sum(free?.values ?? []) + sum(pack?.values ?? []), total);
    const funding = data.spendByFunding.series.flatMap((x) => x.values);
    expectNear(sum(funding), total);
    expect(total).toBe(10);
    expect(sum(guests?.values ?? []) / total).toBeCloseTo(data.kpis.guestShare.value, 2);
    expect(data.kpis.creditsSpent.previous).not.toBeNull();
  }, 30_000);

  it("splits spend into disjoint actor and credit-kind slices", async () => {
    const all = await report(REPORT_PERIOD);
    const guests = await report({
      ...REPORT_PERIOD,
      actor: UsageActor.GUESTS,
    });
    const users = await report({
      ...REPORT_PERIOD,
      actor: UsageActor.USERS,
    });
    expect(guests.kpis.creditsSpent.value + users.kpis.creditsSpent.value).toBeCloseTo(
      all.kpis.creditsSpent.value,
      0,
    );
    expect(guests.topSpenders.every((s) => s.userId === null)).toBe(true);
    expect(users.topSpenders.every((s) => s.userId !== null)).toBe(true);

    const free = await report({
      ...REPORT_PERIOD,
      creditKind: UsageCreditKind.FREE,
    });
    const pack = await report({
      ...REPORT_PERIOD,
      creditKind: UsageCreditKind.PACK,
    });
    expect(free.kpis.creditsSpent.value + pack.kpis.creditsSpent.value).toBeCloseTo(
      all.kpis.creditsSpent.value,
      0,
    );
    expect(pack.kpis.freeShare.value).toBe(0);
  }, 30_000);

  it("filters by model and has no previous period for all time", async () => {
    const all = await report({ range: AnalyticsRange.ALL_TIME });
    expect(all.kpis.creditsSpent.previous).toBeNull();
    const one = await report({
      range: AnalyticsRange.ALL_TIME,
      model: ChatModelId.GLM_5_3_UNCENSORED,
    });
    expect(one.byModel).toHaveLength(1);
    expect(one.kpis.creditsSpent.value).toBe(6);
  }, 30_000);
});
