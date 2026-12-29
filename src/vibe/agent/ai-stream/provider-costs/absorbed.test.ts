/**
 * Absorbed provider cost against the database: only settled attempts that
 * no ledger row charged count (ledgered = false with a known cost), on the
 * UTC day they started; unchecked ones are reported as unsettled. The
 * finance report combines those amounts with covered ledger cost.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { and, eq, gte, inArray, lt } from "drizzle-orm";
import { ApiProvider } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { AbsorbedCostsRepository } from "@/finance/absorbed-costs/repository";

import { ChatModelId } from "../models";
import { absorbedCostGroups, absorbedCostUsd } from "./absorbed";
import { agentUsageLedger } from "../../usage-meter/db";
import { type NewProviderGenerationAttempt, providerGenerationAttempts } from "./db";
import { recordAbsorbedProviderCharge } from "./recorder";

// A window no other test or real traffic writes to.
const DAY_1 = new Date(Date.UTC(2001, 0, 1, 10));
const DAY_2 = new Date(Date.UTC(2001, 0, 2, 23, 30));
const FROM = new Date(Date.UTC(2001, 0, 1));
const TO = new Date(Date.UTC(2001, 0, 3));
const stamp = Date.now();
const rowIds: string[] = [];

afterAll(async () => {
  if (rowIds.length > 0) {
    await db
      .delete(providerGenerationAttempts)
      .where(inArray(providerGenerationAttempts.id, rowIds));
  }
});

async function insert(
  row: Partial<NewProviderGenerationAttempt> &
    Pick<NewProviderGenerationAttempt, "startedAt">,
): Promise<void> {
  const id = crypto.randomUUID();
  rowIds.push(id);
  await db.insert(providerGenerationAttempts).values({
    id,
    apiProvider: ApiProvider.OPENROUTER,
    generationId: `gen-${stamp}-${rowIds.length}`,
    lookupState: "settled",
    ...row,
  });
}

const NOTHING_WAIVED = {
  "nothing-delivered": { usd: 0, charges: 0 },
  "provider-refusal": { usd: 0, charges: 0 },
};

describe("absorbed provider cost", () => {
  it("reports waived turns per reason, outside the wallet shortfall", async () => {
    const day = new Date(Date.UTC(2001, 0, 8, 12));
    for (const [absorptionReason, providerCostUsd] of [
      ["nothing-delivered", 0.2],
      ["nothing-delivered", 0.1],
      ["provider-refusal", 0.05],
    ] as const) {
      await insert({
        startedAt: day,
        modelId: "kimi-k3",
        ledgered: false,
        providerCostUsd,
        absorptionReason,
      });
    }
    const range = {
      from: new Date(Date.UTC(2001, 0, 8)),
      to: new Date(Date.UTC(2001, 0, 9)),
    };
    const groups = await absorbedCostGroups(range);
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({
      absorbedUsd: expect.closeTo(0.35, 9),
      walletShortfallUsd: 0,
    });
    const { report } = await AbsorbedCostsRepository.read(range);
    expect(report.waived).toMatchObject([
      { reason: "nothing-delivered", charges: 2, absorbedUsd: 0.3 },
      { reason: "provider-refusal", charges: 1, absorbedUsd: 0.05 },
    ]);
  });

  it("counts unledgered settled attempts per UTC day and model", async () => {
    const chargedGeneration = `gen-${stamp}-charged`;
    // Day 1: one absorbed cut-off ($0.20), one charged step ($1.00).
    await insert({
      startedAt: DAY_1,
      modelId: ChatModelId.QWEN3_235B_FREE,
      ledgered: false,
      providerCostUsd: 0.2,
    });
    await insert({
      startedAt: DAY_1,
      modelId: ChatModelId.QWEN3_235B_FREE,
      generationId: chargedGeneration,
      ledgered: true,
      providerCostUsd: 1,
    });
    await insert({
      startedAt: DAY_1,
      modelId: ChatModelId.QWEN3_235B_FREE,
      ledgered: false,
      providerCostUsd: 0.75,
      absorptionReason: "wallet-shortfall",
    });
    // Day 2, video model: failed job billed $0.30, a 404 never billed ($0),
    // one still waiting for the task, one whose lookup gave up (no cost).
    await insert({
      startedAt: DAY_2,
      modelId: "grok-imagine-video-1.5-lite",
      ledgered: false,
      providerCostUsd: 0.3,
    });
    await insert({
      startedAt: DAY_2,
      modelId: "grok-imagine-video-1.5-lite",
      ledgered: false,
      providerCostUsd: 0,
      lookupState: "not-found",
    });
    await insert({
      startedAt: DAY_2,
      modelId: "grok-imagine-video-1.5-lite",
      ledgered: null,
      reportedCostUsd: 0.05,
      providerCostUsd: 0.05,
      lookupState: "pending",
    });
    await insert({
      startedAt: DAY_2,
      modelId: "grok-imagine-video-1.5-lite",
      ledgered: false,
      providerCostUsd: null,
      lookupState: "failed",
    });

    const groups = await absorbedCostGroups({ from: FROM, to: TO });
    expect(groups).toEqual([
      {
        day: "2001-01-01",
        apiProvider: ApiProvider.OPENROUTER,
        modelId: ChatModelId.QWEN3_235B_FREE,
        attempts: 2,
        absorbedUsd: 0.95,
        unpaidAttemptUsd: 0.2,
        ownerUsageUsd: 0,
        ownerUsageRecords: 0,
        walletShortfallUsd: 0.75,
        freeTierOvershootUsd: 0,
        waived: NOTHING_WAIVED,
        unsettledAttempts: 0,
      },
      {
        day: "2001-01-02",
        apiProvider: ApiProvider.OPENROUTER,
        modelId: "grok-imagine-video-1.5-lite",
        attempts: 2,
        absorbedUsd: 0.3,
        unpaidAttemptUsd: 0.3,
        ownerUsageUsd: 0,
        ownerUsageRecords: 0,
        walletShortfallUsd: 0,
        freeTierOvershootUsd: 0,
        waived: NOTHING_WAIVED,
        unsettledAttempts: 1,
      },
    ]);
    expect(
      await absorbedCostUsd({
        from: FROM,
        to: TO,
        apiProviders: [ApiProvider.OPENROUTER],
      }),
    ).toBeCloseTo(1.25, 9);
    expect(
      await absorbedCostUsd({
        from: FROM,
        to: TO,
        apiProviders: [ApiProvider.MODELSLAB],
      }),
    ).toBe(0);

    const walletId = crypto.randomUUID();
    const addDebit = (
      apiProvider: ApiProvider,
      providerJobId: string,
      upstreamCostUsd: number,
      fallbackCostUsd: number,
      absorbedCostUsd: number,
      signupCarryover?: boolean,
    ): typeof creditTransactions.$inferInsert => ({
      walletId,
      createdAt: DAY_1,
      type: CreditTransactionType.USAGE,
      amount: -1,
      balanceAfter: 0,
      providerJobId,
      modelId: ChatModelId.QWEN3_235B_FREE,
      metadata: {
        cost: 1,
        apiProvider,
        upstreamCostUsd,
        fallbackCostUsd,
        absorbedCostUsd,
        signupCarryover,
      },
    });
    await db.insert(creditWallets).values({ id: walletId });
    const report = await (async () => {
      try {
        await db.insert(creditTransactions).values([
          // Two wallet entries cover one generation already in the attempt log.
          addDebit(ApiProvider.OPENROUTER, chargedGeneration, 0.4, 0, 0),
          addDebit(ApiProvider.OPENROUTER, chargedGeneration, 0.8, 0, 0.2),
          // This provider run has no attempt row.
          addDebit(ApiProvider.NANO_GPT, `nano-${stamp}`, 0, 2, 0),
          addDebit(ApiProvider.NANO_GPT, `carry-${stamp}`, 10, 0, 0, true),
        ]);
        return (await AbsorbedCostsRepository.read({ from: FROM, to: TO })).report;
      } finally {
        await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
      }
    })();
    expect(report).toMatchObject({
      windowFrom: "2001-01-01",
      windowTo: "2001-01-02",
      totalAbsorbedUsd: 1.25,
      totalAttempts: 4,
      sharePct: 14.3,
      unsettledAttempts: 1,
    });
    expect(report.daily.map((d) => [d.day, d.providerLabel, d.sharePct])).toEqual(
      [
        ["2001-01-02", "OpenRouter", 100],
        ["2001-01-01", "OpenRouter", 16.7],
      ],
    );
    expect(report.models.map((m) => [m.modelId, m.absorbedUsd])).toEqual([
      [ChatModelId.QWEN3_235B_FREE, 0.95],
      ["grok-imagine-video-1.5-lite", 0.3],
    ]);
  });

  it("counts a billed Venice refusal at its catalog price for the drain check", async () => {
    // Prod 2026-12-10 19:00 UTC: 43 charged qwen-edit calls ($1.72) plus 11
    // prompt-refused ones Venice billed too ($0.44) left a 25% gap.
    const day = new Date(Date.UTC(2001, 0, 5, 19, 30));
    const from = new Date(Date.UTC(2001, 0, 5));
    const to = new Date(Date.UTC(2001, 0, 6));
    const logger = createEndpointLogger(false, defaultLocale);
    for (let i = 0; i < 11; i++) {
      await recordAbsorbedProviderCharge(
        {
          apiProvider: ApiProvider.VENICE_AI,
          modelId: "qwen-edit",
          providerModel: "qwen-edit-uncensored",
          providerJobId: null,
          httpStatus: 422,
          costUsd: 0.04,
          startedAt: day,
        },
        logger,
      );
    }
    // A zero or invalid price records nothing.
    await recordAbsorbedProviderCharge(
      {
        apiProvider: ApiProvider.VENICE_AI,
        modelId: "qwen-edit",
        providerModel: "qwen-edit-uncensored",
        providerJobId: null,
        httpStatus: 422,
        costUsd: Number.NaN,
        startedAt: day,
      },
      logger,
    );
    const rows = await db
      .select({
        id: providerGenerationAttempts.id,
        lookupState: providerGenerationAttempts.lookupState,
        costSource: providerGenerationAttempts.costSource,
        ledgered: providerGenerationAttempts.ledgered,
      })
      .from(providerGenerationAttempts)
      .where(
        and(
          eq(providerGenerationAttempts.apiProvider, ApiProvider.VENICE_AI),
          gte(providerGenerationAttempts.startedAt, from),
          lt(providerGenerationAttempts.startedAt, to),
        ),
      );
    rowIds.push(...rows.map((r) => r.id));
    expect(rows).toHaveLength(11);
    // Settled and unledgered: the settle task never picks it up again.
    expect(
      rows.every(
        (r) =>
          r.lookupState === "settled" &&
          r.costSource === "catalog-price" &&
          r.ledgered === false,
      ),
    ).toBe(true);
    expect(
      await absorbedCostUsd({
        from,
        to,
        apiProviders: [ApiProvider.VENICE_AI],
      }),
    ).toBeCloseTo(0.44, 9);
  });

  it("keeps an unconfirmed Venice cancellation separate from actual absorbed cost", async () => {
    const day = new Date(Date.UTC(2001, 0, 7, 12, 0));
    const from = new Date(Date.UTC(2001, 0, 7));
    const to = new Date(Date.UTC(2001, 0, 8));
    const logger = createEndpointLogger(false, defaultLocale);
    await recordAbsorbedProviderCharge(
      {
        apiProvider: ApiProvider.VENICE_AI,
        modelId: "venice-uncensored",
        providerModel: "venice-uncensored",
        providerJobId: null,
        httpStatus: 200,
        costUsd: 0.002,
        startedAt: day,
        costSource: "estimate",
        endedBy: "cancelled",
        finishReason: null,
      },
      logger,
    );
    const rows = await db
      .select({
        id: providerGenerationAttempts.id,
        costSource: providerGenerationAttempts.costSource,
        endedBy: providerGenerationAttempts.endedBy,
        ledgered: providerGenerationAttempts.ledgered,
      })
      .from(providerGenerationAttempts)
      .where(
        and(
          eq(providerGenerationAttempts.apiProvider, ApiProvider.VENICE_AI),
          gte(providerGenerationAttempts.startedAt, from),
          lt(providerGenerationAttempts.startedAt, to),
        ),
      );
    rowIds.push(...rows.map((r) => r.id));
    expect(rows).toEqual([
      {
        id: rows[0]?.id ?? "",
        costSource: "estimate",
        endedBy: "cancelled",
        ledgered: false,
      },
    ]);
    expect(
      await absorbedCostUsd({
        from,
        to,
        apiProviders: [ApiProvider.VENICE_AI],
      }),
    ).toBe(0);
    const [dayCosts] = await absorbedCostGroups({
      from,
      to,
      apiProviders: [ApiProvider.VENICE_AI],
    });
    expect(dayCosts).toMatchObject({
      absorbedUsd: 0,
      unsettledAttempts: 1,
    });
  });

  it("counts owner-metered api-key runs as absorbed cost", async () => {
    const runId = crypto.randomUUID();
    const from = new Date(Date.UTC(2001, 0, 3, 10));
    const to = new Date(Date.UTC(2001, 0, 3, 11));
    try {
      await db.insert(agentUsageLedger).values({
        runId,
        chargeKey: `metered-${stamp}`,
        actorId: crypto.randomUUID(),
        feature: "kimi-k3",
        modelId: "kimi-k3",
        source: `api-key:${ApiProvider.OPENROUTER}`,
        reportedCostUsd: 0.31,
        createdAt: from,
        entry: {
          id: crypto.randomUUID(),
          source: { kind: "api-key", provider: ApiProvider.OPENROUTER },
          cashCost: { usd: 0.31, basis: "reported" },
          evidence: {
            provider: ApiProvider.OPENROUTER,
            providerModel: null,
            upstreamProvider: null,
            requestCount: null,
            providerRequestIds: [],
            attempts: [],
            nativeReportedUsd: null,
            quotaShare: null,
          },
          listValue: { basis: "unavailable" },
          settlement: "completed-turn",
        },
      });
      const [hour] = await absorbedCostGroups({
        from,
        to,
        apiProviders: [ApiProvider.OPENROUTER],
        bucket: "hour",
      });
      expect(hour).toMatchObject({
        day: "2001-01-03T10",
        modelId: "kimi-k3",
        apiProvider: ApiProvider.OPENROUTER,
        absorbedUsd: 0.31,
        attempts: 1,
      });
      const usd = await absorbedCostUsd({
        from,
        to,
        apiProviders: [ApiProvider.OPENROUTER],
      });
      expect(usd).toBeGreaterThanOrEqual(0.31);
    } finally {
      await db.delete(agentUsageLedger).where(eq(agentUsageLedger.runId, runId));
    }
  });
  it("counts an owner run once, whether its attempt was recorded or not", async () => {
    const runId = crypto.randomUUID();
    const startedAt = new Date(Date.UTC(2001, 0, 4, 10));
    const receipt = `gen-${stamp}-owner`;
    const range = {
      from: new Date(Date.UTC(2001, 0, 4)),
      to: new Date(Date.UTC(2001, 0, 5)),
    };
    const run = (
      chargeKey: string,
      reportedCostUsd: number,
      providerRequestIds: string[],
    ): typeof agentUsageLedger.$inferInsert => ({
      runId,
      chargeKey: `${chargeKey}-${stamp}`,
      actorId: crypto.randomUUID(),
      feature: "kimi-k3",
      modelId: "kimi-k3",
      source: `api-key:${ApiProvider.OPENROUTER}`,
      reportedCostUsd,
      createdAt: startedAt,
      entry: {
        id: crypto.randomUUID(),
        source: { kind: "api-key", provider: ApiProvider.OPENROUTER },
        cashCost: { usd: reportedCostUsd, basis: "reported" },
        evidence: {
          provider: ApiProvider.OPENROUTER,
          providerModel: null,
          upstreamProvider: null,
          requestCount: null,
          providerRequestIds,
          attempts: [],
          nativeReportedUsd: null,
          quotaShare: null,
        },
        listValue: { basis: "unavailable" },
        settlement: "completed-turn",
      },
    });
    try {
      await insert({
        startedAt,
        modelId: "recorded-under-another-name",
        generationId: receipt,
        ledgered: true,
        providerCostUsd: 0.2,
      });
      await insert({
        startedAt,
        modelId: "kimi-k3",
        generationId: `${receipt}-marked-unpaid`,
        ledgered: false,
        providerCostUsd: 0.1,
      });
      await db
        .insert(agentUsageLedger)
        .values([
          run("recorded", 0.2, [receipt]),
          run("unrecorded", 0.3, [`${receipt}-unknown`]),
          run("marked-unpaid", 0.1, [`${receipt}-marked-unpaid`]),
        ]);
      const { report } = await AbsorbedCostsRepository.read(range);
      expect(report.totalAbsorbedUsd).toBeCloseTo(0.6);
      expect(
        await absorbedCostUsd({
          ...range,
          apiProviders: [ApiProvider.OPENROUTER],
        }),
      ).toBeCloseTo(0.6);
      expect(report.sharePct).toBe(100);
      expect(report.models).toMatchObject([
        { modelId: "kimi-k3", absorbedUsd: 0.6, sharePct: 100 },
      ]);
    } finally {
      await db.delete(agentUsageLedger).where(eq(agentUsageLedger.runId, runId));
    }
  });

  it("reports a free-tier reply past its allowance as settlement shortfall, apart", async () => {
    // Max 2026-12-18 (Q85): free replies run to completion; the uncovered
    // part is marketing cost, never an attempt-share failure.
    const day = new Date(Date.UTC(2001, 0, 5, 9));
    await insert({
      startedAt: day,
      apiProvider: ApiProvider.NANO_GPT,
      modelId: "glm-5-3-uncensored",
      ledgered: false,
      providerCostUsd: 0.4,
      absorptionReason: "free-tier-overshoot",
    });
    await insert({
      startedAt: day,
      apiProvider: ApiProvider.NANO_GPT,
      modelId: "glm-5-3-uncensored",
      ledgered: false,
      providerCostUsd: 0.1,
      absorptionReason: "wallet-shortfall",
    });
    const groups = await absorbedCostGroups({
      from: new Date(Date.UTC(2001, 0, 5)),
      to: new Date(Date.UTC(2001, 0, 6)),
      apiProviders: [ApiProvider.NANO_GPT],
    });
    expect(groups).toEqual([
      {
        day: "2001-01-05",
        apiProvider: ApiProvider.NANO_GPT,
        modelId: "glm-5-3-uncensored",
        attempts: 2,
        absorbedUsd: 0.5,
        unpaidAttemptUsd: 0,
        ownerUsageUsd: 0,
        ownerUsageRecords: 0,
        walletShortfallUsd: 0.5,
        freeTierOvershootUsd: 0.4,
        waived: NOTHING_WAIVED,
        unsettledAttempts: 0,
      },
    ]);
  });
});
