/**
 * Credit usage report invariants over a private ledger.
 */

import "server-only";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { ApiProvider } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";

import { resolveModelProvider } from "@/finance/cost-providers";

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
    leads,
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

  it("orders all people before it cuts the list, by cost unless asked otherwise", async () => {
    const day = new Date("2026-02-10T12:00:00Z");
    // 120 people with much usage and no cost, one with little usage that cost the most.
    const wallets = Array.from({ length: 121 }, () => ({
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
    }));
    await ledger.insert(creditWallets).values(wallets);
    await ledger.insert(creditTransactions).values(
      wallets.map(({ id }, index) => ({
        type: CreditTransactionType.USAGE,
        balanceAfter: 0,
        createdAt: day,
        walletId: id,
        amount: index === 0 ? -1 : -(index + 10),
        fundingType: CreditFundingType.FREE_ALLOWANCE,
        modelId: ChatModelId.GLM_5_3_UNCENSORED,
        metadata: index === 0 ? { cost: 1, upstreamCostUsd: 5 } : { cost: index + 10 },
      })),
    );
    const period = { range: AnalyticsRange.CUSTOM, from: "2026-02-10", to: "2026-02-10" };
    const dearest = wallets[0]?.leadId;
    const byCost = await report(period);
    expect(byCost.topSpenders).toHaveLength(100);
    expect(byCost.kpis.activeSpenders.value).toBe(121);
    expect(byCost.topSpenders[0]?.leadId).toBe(dearest);
    const least = await report({ ...period, peopleBy: "credits", peopleDescending: false });
    expect(least.topSpenders.slice(0, 2).map(({ credits }) => credits)).toEqual([1, 11]);
    const most = await report({ ...period, peopleBy: "credits" });
    expect(most.topSpenders[0]?.credits).toBe(130);
    expect(most.topSpenders.some(({ leadId }) => leadId === dearest)).toBe(false);
  }, 30_000);

  it("counts administrators, keeps deleted accounts apart from guests and subscriptions out of the cost", async () => {
    const admin = crypto.randomUUID();
    const [adminWallet, guestWallet, deletedWallet] = [
      crypto.randomUUID(),
      crypto.randomUUID(),
      crypto.randomUUID(),
    ];
    await ledger
      .insert(userRoles)
      .values({ userId: admin, role: UserPermissionRole.ADMIN });
    await ledger.insert(creditWallets).values([
      { id: adminWallet, userId: admin },
      { id: guestWallet, leadId: crypto.randomUUID() },
      { id: deletedWallet },
    ]);
    const usage = {
      type: CreditTransactionType.USAGE,
      balanceAfter: 0,
      createdAt: new Date("2026-03-10T12:00:00Z"),
      modelId: ChatModelId.GLM_5_3_UNCENSORED,
      fundingType: CreditFundingType.FREE_ALLOWANCE,
    };
    await ledger.insert(creditTransactions).values([
      { ...usage, walletId: adminWallet, amount: -10, metadata: { cost: 10, upstreamCostUsd: 2, fallbackCostUsd: 1 } },
      { ...usage, walletId: guestWallet, amount: -20, metadata: { cost: 20, upstreamCostUsd: 4 } },
      // The visitor behind this charge was deleted together with the wallet's owner.
      {
        ...usage,
        walletId: deletedWallet,
        amount: -30,
        metadata: { cost: 30, upstreamCostUsd: 8, actorLeadId: crypto.randomUUID() },
      },
      {
        ...usage,
        walletId: deletedWallet,
        amount: -40,
        metadata: { cost: 40, fallbackCostUsd: 100, apiProvider: ApiProvider.NATIVE_AGENT },
      },
    ]);
    const period = { range: AnalyticsRange.CUSTOM, from: "2026-03-10", to: "2026-03-10" };
    const all = await report(period);
    expect(all.kpis.upstreamCostUsd.value).toBe(15);
    expect(all.kpis.calculatedCostUsd.value).toBe(1);
    expect(all.kpis.planValueUsd.value).toBe(100);
    expect(all.kpis.costCoverage.value).toBe(1);
    expect(all.kpis.activeSpenders.value).toBe(2);
    expect(all.kpis.guestShare.value).toBe(0.2);
    expect(all.byModel[0]?.metrics).toMatchObject({ costUsd: 15, planValueUsd: 100, spenders: 2 });
    expect(all.topSpenders[0]).toMatchObject({ userId: null, leadId: null, costUsd: 8, planValueUsd: 100 });
    expect(all.topSpenders).toHaveLength(3);

    const onPlan = await report({ ...period, provider: ApiProvider.NATIVE_AGENT });
    expect(onPlan.kpis.creditsSpent.value).toBe(40);

    const withoutAdmins = await report({ ...period, includeInternal: false });
    expect(withoutAdmins.kpis.upstreamCostUsd.value).toBe(12);
    const guests = await report({ ...period, actor: UsageActor.GUESTS });
    expect(guests.kpis.creditsSpent.value).toBe(20);
    const deleted = await report({ ...period, actor: UsageActor.DELETED });
    expect(deleted.kpis.creditsSpent.value).toBe(70);
    expect(deleted.spendByActor.series.map(({ key }) => key)).toEqual(["deleted"]);
  }, 30_000);

  it("counts a provider by who bills us, for every kind of charge and person", async () => {
    const userId = crypto.randomUUID();
    const walletId = crypto.randomUUID();
    await ledger.insert(creditWallets).values({ id: walletId, userId });
    const charge = {
      walletId,
      type: CreditTransactionType.USAGE,
      balanceAfter: 0,
      createdAt: new Date("2026-04-10T12:00:00Z"),
    };
    await ledger.insert(creditTransactions).values([
      // Media and tools name no host.
      { ...charge, amount: -30, feature: "video", metadata: { cost: 30, apiProvider: ApiProvider.AIMLAPI } },
      { ...charge, amount: -5, metadata: { cost: 5, apiProvider: ApiProvider.AIMLAPI } },
      // A router names the host behind it.
      {
        ...charge,
        amount: -7,
        modelId: ChatModelId.GLM_5_3_FLASH_UNCENSORED,
        metadata: { cost: 7, apiProvider: ApiProvider.OPENROUTER, upstreamProvider: "Wafer" },
      },
      { ...charge, amount: -2, metadata: { cost: 2, apiProvider: ApiProvider.EDEN_AI_TTS } },
      { ...charge, amount: -3, metadata: { cost: 3, apiProvider: ApiProvider.EDEN_AI_STT } },
      // Older rows have no stamp: the route of their model decides.
      { ...charge, amount: -11, modelId: ChatModelId.GLM_5_3_UNCENSORED, metadata: { cost: 11 } },
      { ...charge, amount: -1, metadata: { cost: 1 } },
    ]);
    const period = { range: AnalyticsRange.CUSTOM, from: "2026-04-10", to: "2026-04-10" };
    const credits = async (provider: string): Promise<number> =>
      (await report({ ...period, provider, person: userId })).kpis.creditsSpent.value;

    expect(await credits(ApiProvider.AIMLAPI)).toBe(35);
    expect(await credits(ApiProvider.OPENROUTER)).toBe(7);
    expect(await credits("Wafer")).toBe(0);
    const speech = `${ApiProvider.EDEN_AI_TTS},${ApiProvider.EDEN_AI_STT}`;
    expect(await credits(speech)).toBe(5);

    const all = await report(period);
    const legacy = resolveModelProvider(ChatModelId.GLM_5_3_UNCENSORED);
    expect(all.byProvider.find(({ key }) => key === legacy)?.metrics.credits).toBe(11);
    expect(all.byProvider.find(({ key }) => key === null)?.metrics.credits).toBe(1);
    expect(sum(all.byProvider.map(({ metrics }) => metrics.credits ?? 0))).toBe(all.kpis.creditsSpent.value);
  }, 30_000);
});
