/**
 * The free tier is exempt from the paid price ramp (Max 2026-12-14): a charge
 * drawn from free credits debits `getFreeTierCreditRatio` free credits per
 * listed credit, so the free allowance and the free daily cap keep buying the
 * same provider dollars while paid prices step up.
 * Requires the dev DB, like the other credits repository tests.
 */

import { afterAll, describe, expect, it, mock, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import {
  ChatModelId,
  getChatModelById,
} from "next-vibe/agent/ai-stream/models";
import { providerGenerationAttempts } from "next-vibe/agent/ai-stream/provider-costs/db";
import { requestHoldCredits } from "next-vibe/agent/ai-stream/repository/billing/credit-holds";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import {
  FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE,
  FREE_TIER_STANDARD_MARKUP_PERCENTAGE,
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";
import * as models from "@/vibe/agent/models/models";

import {
  creditPacks,
  creditTransactions,
  creditWallets,
  type UsageUpstreamCost,
} from "./db";
import {
  CreditFundingType,
  CreditPackType,
  CreditTransactionType,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { CREDIT_SCALE, toLedgerCredits } from "./precision";
import { scopedTranslation as publicCapTranslation } from "./public-cap/i18n";
import { PublicCapRepository } from "./public-cap/repository";
import { CreditRepository } from "./repository";
import { creditValidator } from "./validator";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const createdLeadIds: string[] = [];
const settlementIds: string[] = [];

/** Paid prices 25% above the free tier's (a ramp step in the future). */
const RAMPED_RATIO = 0.8;

async function guestUser(): Promise<
  Extract<JwtPayloadType, { isPublic: true }>
> {
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  const [lead] = await db
    .insert(leads)
    .values({
      businessName: "",
      status: LeadStatus.WEBSITE_USER,
      source: LeadSource.WEBSITE,
      country,
      language,
    })
    .returning({ id: leads.id });
  createdLeadIds.push(lead.id);
  return {
    isPublic: true,
    leadId: lead.id,
    roles: [UserPermissionRole.PUBLIC],
  };
}

async function freeBalance(user: JwtPayloadType): Promise<number> {
  const res = await CreditRepository.getBalance(user, logger, t, defaultLocale);
  expect(res.success).toBe(true);
  return res.success ? res.data.free : -1;
}

/** A feature charge in the real settlement path, daily cap gate stubbed. */
async function charge(
  user: JwtPayloadType,
  amount: number,
  feature: string,
): ReturnType<typeof CreditRepository.deductCreditsForFeature> {
  const { t: capT } = publicCapTranslation.scopedT(defaultLocale);
  const gate = spyOn(PublicCapRepository, "gate").mockResolvedValue(
    success({
      remaining: amount,
      limitMessage: capT("repository.capUnavailable"),
    }),
  );
  const incrementSpend = spyOn(
    PublicCapRepository,
    "incrementSpend",
  ).mockResolvedValue(undefined);
  try {
    return await CreditRepository.deductCreditsForFeature(
      user,
      amount,
      feature,
      logger,
      t,
      defaultLocale,
    );
  } finally {
    incrementSpend.mockRestore();
    gate.mockRestore();
  }
}

afterAll(async () => {
  mock.restore();
  if (settlementIds.length > 0) {
    await db
      .delete(providerGenerationAttempts)
      .where(inArray(providerGenerationAttempts.id, settlementIds));
  }
  if (createdLeadIds.length > 0) {
    await db
      .delete(creditWallets)
      .where(inArray(creditWallets.leadId, createdLeadIds));
    await db.delete(leads).where(inArray(leads.id, createdLeadIds));
  }
});

describe("free tier price ramp exemption", () => {
  it("prices free credits at the free markup, never above the listed price", () => {
    expect(models.getFreeTierCreditRatio()).toBeCloseTo(
      (1 + FREE_TIER_STANDARD_MARKUP_PERCENTAGE) /
        (1 + STANDARD_MARKUP_PERCENTAGE),
      9,
    );
    expect(
      models.getFreeTierCreditRatio(models.ApiProvider.OPENROUTER),
    ).toBeCloseTo(
      (1 + FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE) /
        (1 + OPENROUTER_MARKUP_PERCENTAGE),
      9,
    );
    expect(models.getFreeTierCreditRatio()).toBeLessThanOrEqual(1);
  });

  it("debits free credits at the free price when paid prices are higher", async () => {
    const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
      RAMPED_RATIO,
    );
    try {
      const user = await guestUser();
      const before = await freeBalance(user);
      expect(before).toBeGreaterThanOrEqual(15);
      const feature = `free-ramp-${user.leadId}`;
      const first = await charge(user, 10, feature);
      expect(first.success).toBe(true);
      // Budgets count the listed 10; the payer is told what left the wallet.
      expect(first.success && first.data).toMatchObject({
        deducted: 10,
        charged: 8,
      });
      expect(await freeBalance(user)).toBeCloseTo(before - 8, 6);
      const rows = await db
        .select({ amount: creditTransactions.amount })
        .from(creditTransactions)
        .where(eq(creditTransactions.feature, feature));
      expect(rows.every((row) => row.amount < 0)).toBe(true);
      expect(rows.reduce((sum, row) => sum + row.amount, 0)).toBeCloseTo(-8, 6);
      // The rest of the allowance covers exactly its listed equivalent.
      const left = await freeBalance(user);
      const second = await charge(user, left / RAMPED_RATIO, `${feature}-2`);
      expect(second.success).toBe(true);
      expect(await freeBalance(user)).toBeCloseTo(0, 6);
      const ledger = await db
        .select({ type: creditTransactions.type })
        .from(creditTransactions)
        .where(eq(creditTransactions.feature, `${feature}-2`));
      expect(
        ledger.every((row) => row.type === CreditTransactionType.USAGE),
      ).toBe(true);
    } finally {
      ratio.mockRestore();
    }
  }, 30_000);

  it("settles a full free-priced charge split across two lead wallets", async () => {
    const listedCharge = 4.074842;
    const firstBalance = 3.644062;
    const freeCharge = toLedgerCredits(
      (listedCharge * (1 + FREE_TIER_STANDARD_MARKUP_PERCENTAGE)) /
        (1 + STANDARD_MARKUP_PERCENTAGE),
    );
    const secondDebit = toLedgerCredits(freeCharge - firstBalance);
    expect(secondDebit).toBeGreaterThan(0);
    const user = await guestUser();
    const linked = await guestUser();
    await freeBalance(user);
    await freeBalance(linked);

    const [first] = await db
      .update(creditWallets)
      .set({ freeCreditsRemaining: firstBalance })
      .where(eq(creditWallets.leadId, user.leadId))
      .returning();
    const [second] = await db
      .update(creditWallets)
      .set({ freeCreditsRemaining: 5 })
      .where(eq(creditWallets.leadId, linked.leadId))
      .returning();
    if (!first || !second) {
      expect.unreachable("Expected both fixture wallets");
      return;
    }
    // Keep the smaller wallet first to reproduce the two debit portions
    // while exercising actual storage and settlement.
    const pool = spyOn(CreditRepository, "getLeadPool").mockResolvedValue(
      success({
        userWallet: null,
        leadWallets: [first, second],
        poolId: user.leadId,
        poolType: "LEAD_POOL",
      }),
    );
    const feature = `split-free-ramp-${user.leadId}`;
    try {
      const result = await charge(user, listedCharge, feature);
      expect(result.success).toBe(true);
      const rows = await db
        .select({ amount: creditTransactions.amount })
        .from(creditTransactions)
        .where(eq(creditTransactions.feature, feature));
      expect(rows.map((row) => row.amount).toSorted((a, b) => a - b)).toEqual([
        -firstBalance,
        -secondDebit,
      ]);

      await db
        .update(creditWallets)
        .set({ freeCreditsRemaining: firstBalance })
        .where(eq(creditWallets.id, first.id));
      await db
        .update(creditWallets)
        .set({
          freeCreditsRemaining: toLedgerCredits(secondDebit - 1 / CREDIT_SCALE),
        })
        .where(eq(creditWallets.id, second.id));
      const shortfallFeature = `${feature}-short`;
      const short = await charge(user, listedCharge, shortfallFeature);
      expect(short.success).toBe(false);
      expect(
        await db
          .select({ amount: creditTransactions.amount })
          .from(creditTransactions)
          .where(eq(creditTransactions.feature, shortfallFeature)),
      ).toHaveLength(0);
    } finally {
      pool.mockRestore();
    }
  }, 30_000);

  it("attributes supplier cost by usage covered when free and subscription credits split a charge", async () => {
    const account = await createTestUser(
      `free-ramp-split-${crypto.randomUUID()}@example.com`,
    );
    if (!account.success) {
      return expect.unreachable("Expected a disposable subscriber account");
    }
    const { user } = account.data;
    const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
      RAMPED_RATIO,
    );
    try {
      await freeBalance(user);
      await db
        .update(creditWallets)
        .set({ freeCreditsRemaining: 4 })
        .where(eq(creditWallets.leadId, user.leadId));
      const [wallet] = await db
        .update(creditWallets)
        .set({ balance: 5 })
        .where(eq(creditWallets.userId, user.id))
        .returning({ id: creditWallets.id });
      if (!wallet) {
        return expect.unreachable("Expected a subscriber wallet");
      }
      await db.insert(creditPacks).values({
        walletId: wallet.id,
        originalAmount: 5,
        remaining: 5,
        type: CreditPackType.SUBSCRIPTION,
        expiresAt: new Date(Date.now() + 86_400_000),
      });

      const result = await CreditRepository.deductCreditsForModelUsage(
        user,
        10,
        ChatModelId.GLM_5_3_UNCENSORED,
        logger,
        t,
        defaultLocale,
        {
          upstreamCostUsd: 1.8,
          fallbackCostUsd: 0.2,
          upstreamProvider: "openuncensored",
          billingBasis: "mixed",
        },
        models.ApiProvider.OPENUNCENSORED,
      );
      if (!result.success || !result.data.messageId) {
        return expect.unreachable(
          "Expected an audited mixed-funding settlement",
        );
      }
      settlementIds.push(result.data.messageId);
      const rows = await db
        .select({
          amount: creditTransactions.amount,
          funding: creditTransactions.fundingType,
          metadata: creditTransactions.metadata,
        })
        .from(creditTransactions)
        .where(eq(creditTransactions.messageId, result.data.messageId));
      expect(rows).toHaveLength(2);
      expect(
        rows.find(({ funding }) => funding === CreditFundingType.SUBSCRIPTION),
      ).toMatchObject({
        amount: -5,
        metadata: {
          upstreamCostUsd: expect.closeTo(0.9, 9),
          fallbackCostUsd: expect.closeTo(0.1, 9),
        },
      });
      expect(rows.find(({ amount }) => amount === -4)).toMatchObject({
        metadata: {
          upstreamCostUsd: expect.closeTo(0.9, 9),
          fallbackCostUsd: expect.closeTo(0.1, 9),
        },
      });
    } finally {
      ratio.mockRestore();
      await deleteTestUser(user.id);
    }
  }, 30_000);

  it("refuses an Opus request before send when the guest pool cannot fund the minimum hold", async () => {
    const user = await guestUser();
    const model = getChatModelById(ChatModelId.CLAUDE_OPUS_5_5);
    await freeBalance(user);
    await db
      .update(creditWallets)
      .set({ freeCreditsRemaining: 0.1 })
      .where(eq(creditWallets.leadId, user.leadId));
    const hold = requestHoldCredits({
      model,
      modelCost: 1,
      inputTokens: 6_000,
      cap: { kind: "uncapped" },
    });
    expect(hold.minimum).toBeGreaterThan(0.1);
    const result = await CreditRepository.reserveModelRequest(
      { user, apiProvider: undefined, model: model.id, ...hold },
      logger,
      t,
      defaultLocale,
    );
    if (result.success && result.data.holdId) {
      await CreditRepository.releaseCreditHolds([result.data.holdId], logger);
    }
    expect(result).toMatchObject({
      success: true,
      data: { holdId: null, availableBalance: 0.1 },
    });
  }, 30_000);

  it("records the uncovered provider cost of partial and zero-credit settlements", async () => {
    const user = await guestUser();
    const model = ChatModelId.CLAUDE_OPUS_5_5;
    const apiProvider = models.ApiProvider.NANO_GPT;
    const ratio = models.getFreeTierCreditRatio(apiProvider);
    const before = await freeBalance(user);
    const amount = (before / ratio) * 2;
    const providerCost: UsageUpstreamCost = {
      upstreamCostUsd: 1.8,
      fallbackCostUsd: 0.2,
      upstreamProvider: null,
      billingBasis: "mixed",
    };
    const settle = async (): Promise<string> => {
      const result = await CreditRepository.deductCreditsForModelUsage(
        user,
        amount,
        model,
        logger,
        t,
        defaultLocale,
        providerCost,
        apiProvider,
      );
      if (!result.success || !result.data.messageId) {
        return expect.unreachable("Expected an audited settlement");
      }
      settlementIds.push(result.data.messageId);
      expect(result.data.partialDeduction).toBe(true);
      return result.data.messageId;
    };

    for (const { booked, absorbed } of [
      { booked: before, absorbed: 1 },
      { booked: 0, absorbed: 2 },
    ]) {
      const messageId = await settle();
      const rows = await db
        .select()
        .from(creditTransactions)
        .where(eq(creditTransactions.messageId, messageId));
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.reduce((sum, row) => sum - row.amount, 0)).toBeCloseTo(
        booked,
        6,
      );
      expect(
        rows.reduce(
          (sum, row) =>
            sum +
            ("absorbedCostUsd" in row.metadata
              ? (row.metadata.absorbedCostUsd ?? 0)
              : 0),
          0,
        ),
      ).toBeCloseTo(absorbed, 6);
      const attempts = await db
        .select()
        .from(providerGenerationAttempts)
        .where(eq(providerGenerationAttempts.id, messageId));
      expect(attempts).toHaveLength(1);
      expect(attempts[0]).toMatchObject({
        apiProvider,
        modelId: model,
        ledgered: false,
        lookupState: "settled",
        absorptionReason: "free-tier-overshoot",
        providerCostUsd: expect.closeTo(absorbed, 6),
      });
    }
  }, 30_000);
});

it("books a waived charge with its cost and reason and takes no credits", async () => {
  const user = await guestUser();
  const before = await freeBalance(user);
  const model = ChatModelId.CLAUDE_OPUS_5_5;
  const apiProvider = models.ApiProvider.NANO_GPT;
  const result = await CreditRepository.deductCreditsForModelUsage(
    user,
    1,
    model,
    logger,
    t,
    defaultLocale,
    {
      upstreamCostUsd: 0.005,
      fallbackCostUsd: 0.001,
      upstreamProvider: null,
      billingBasis: "mixed",
      waived: "nothing-delivered",
    },
    apiProvider,
  );
  if (!result.success || !result.data.messageId) {
    return expect.unreachable("Expected a ledger row");
  }
  const { messageId } = result.data;
  settlementIds.push(messageId);
  expect(result.data).toMatchObject({
    deducted: 0,
    charged: 0,
    partialDeduction: false,
  });
  expect(await freeBalance(user)).toBe(before);
  const rows = await db
    .select()
    .from(creditTransactions)
    .where(eq(creditTransactions.messageId, messageId));
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    amount: 0,
    metadata: {
      waived: "nothing-delivered",
      uncollectedCredits: 1,
      upstreamCostUsd: 0.005,
      fallbackCostUsd: 0.001,
      absorbedCostUsd: expect.closeTo(0.006, 9),
    },
  });
  // Finance adds this one to the cost; the ledger sums skip amount 0.
  const attempts = await db
    .select()
    .from(providerGenerationAttempts)
    .where(eq(providerGenerationAttempts.id, messageId));
  expect(attempts).toHaveLength(1);
  expect(attempts[0]).toMatchObject({
    apiProvider,
    absorptionReason: "nothing-delivered",
    ledgered: false,
    providerCostUsd: expect.closeTo(0.006, 9),
  });
}, 120_000);

/** One ledger step: the smallest amount a check can be off by. */
const STEP = 0.000001;
const CHECK_MODEL = ChatModelId.GLM_5_3_UNCENSORED;
const CHECK_PROVIDER = models.ApiProvider.OPENUNCENSORED;

async function guestWithFree(free: number): ReturnType<typeof guestUser> {
  const user = await guestUser();
  await freeBalance(user);
  await db
    .update(creditWallets)
    .set({ freeCreditsRemaining: free })
    .where(eq(creditWallets.leadId, user.leadId));
  return user;
}

/** Runs `body` with a signed-in account holding free and subscription credits. */
async function withMixedAccount(
  free: number,
  paid: number,
  body: (user: Extract<JwtPayloadType, { isPublic: false }>) => Promise<void>,
): Promise<void> {
  const account = await createTestUser(
    `free-check-${crypto.randomUUID()}@example.com`,
  );
  if (!account.success) {
    return expect.unreachable("Expected a disposable account");
  }
  const { user } = account.data;
  try {
    await freeBalance(user);
    await db
      .update(creditWallets)
      .set({ freeCreditsRemaining: free })
      .where(eq(creditWallets.leadId, user.leadId));
    const [wallet] = await db
      .update(creditWallets)
      .set({ balance: paid })
      .where(eq(creditWallets.userId, user.id))
      .returning({ id: creditWallets.id });
    if (!wallet) {
      return expect.unreachable("Expected an account wallet");
    }
    await db.insert(creditPacks).values({
      walletId: wallet.id,
      originalAmount: paid,
      remaining: paid,
      type: CreditPackType.SUBSCRIPTION,
      expiresAt: new Date(Date.now() + 86_400_000),
    });
    await body(user);
  } finally {
    await deleteTestUser(user.id);
  }
}

/** Hold id of a request that needs `cost` in full, or null when refused. */
async function hold(
  user: JwtPayloadType,
  cost: number,
): Promise<string | null> {
  const result = await CreditRepository.reserveModelRequest(
    {
      user,
      model: CHECK_MODEL,
      apiProvider: CHECK_PROVIDER,
      desired: cost,
      minimum: cost,
    },
    logger,
    t,
    defaultLocale,
  );
  return result.success
    ? result.data.holdId
    : expect.unreachable("Expected a reservation decision");
}

async function release(holdId: string | null): Promise<void> {
  if (holdId) {
    await CreditRepository.releaseCreditHolds([holdId], logger);
  }
}

describe("checks before a turn admit exactly what the charge accepts", () => {
  it("admits a guest up to the listed value of the free credits", async () => {
    const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
      RAMPED_RATIO,
    );
    try {
      const user = await guestWithFree(8);
      const admitted = async (cost: number): Promise<boolean> => {
        const result = await creditValidator.validateLeadCredits(
          user.leadId,
          CHECK_MODEL,
          cost,
          logger,
          t,
          defaultLocale,
          CHECK_PROVIDER,
        );
        return result.success && result.data.canUseModel;
      };
      // 8 free credits pay 10 listed ones at the pre-ramp price.
      expect(await admitted(10)).toBe(true);
      expect(await admitted(10 + STEP)).toBe(false);

      const full = await hold(user, 10);
      expect(full).not.toBeNull();
      await release(full);
      expect(await hold(user, 10 + STEP)).toBeNull();

      const charged = await charge(user, 10, `free-check-${user.leadId}`);
      expect(charged.success).toBe(true);
      expect(await freeBalance(user)).toBe(0);
    } finally {
      ratio.mockRestore();
    }
  }, 30_000);

  it("admits free and paid credits together just below the limit, not above", async () => {
    const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
      RAMPED_RATIO,
    );
    try {
      // 4 free (5 listed) + 5 paid = 10 listed.
      await withMixedAccount(4, 5, async (user) => {
        const admitted = async (cost: number): Promise<boolean> => {
          const result = await creditValidator.validateUserCredits(
            user,
            CHECK_MODEL,
            cost,
            logger,
            t,
            defaultLocale,
            CHECK_PROVIDER,
          );
          return result.success && result.data.canUseModel;
        };
        expect(await admitted(10)).toBe(true);
        expect(await admitted(10 + STEP)).toBe(false);
        const full = await hold(user, 10);
        expect(full).not.toBeNull();
        await release(full);
        expect(await hold(user, 10 + STEP)).toBeNull();

        const feature = `mixed-check-${user.id}`;
        const above = await charge(user, 10 + STEP, feature);
        expect(above.success).toBe(false);
        const below = await charge(user, 10, feature);
        expect(below.success).toBe(true);
        const rows = await db
          .select({ amount: creditTransactions.amount })
          .from(creditTransactions)
          .where(eq(creditTransactions.feature, feature));
        expect(rows.map(({ amount }) => amount).toSorted()).toEqual([-4, -5]);
      });
    } finally {
      ratio.mockRestore();
    }
  }, 30_000);

  it("rounds a real price step to what the charge accepts", async () => {
    for (const ratioValue of [0.944444, 0.961539, 0.908217, 0.896437]) {
      const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
        ratioValue,
      );
      try {
        const user = await guestWithFree(19.374219);
        const probe = await CreditRepository.reserveModelRequest(
          {
            user,
            model: CHECK_MODEL,
            apiProvider: CHECK_PROVIDER,
            desired: 1_000,
            minimum: STEP,
          },
          logger,
          t,
          defaultLocale,
        );
        if (!probe.success || !probe.data.holdId) {
          return expect.unreachable("Expected the whole wallet as a hold");
        }
        await release(probe.data.holdId);
        const charged = await charge(
          user,
          probe.data.granted,
          `free-round-${user.leadId}`,
        );
        expect(charged.success).toBe(true);
        // Nothing usable is left: the check gave away no more, no less.
        expect(await freeBalance(user)).toBeLessThanOrEqual(2 * STEP);
      } finally {
        ratio.mockRestore();
      }
    }
  }, 60_000);

  it("measures the daily free limit in the free credits a turn will spend", async () => {
    const user = await guestWithFree(20);
    const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
      RAMPED_RATIO,
    );
    const { t: capT } = publicCapTranslation.scopedT(defaultLocale);
    const limitMessage = capT("repository.capUnavailable");
    // The production cap gate is tested separately. Give this caller a fixed
    // eight free credits without touching the service-wide daily cap row.
    const checkAllowance = spyOn(PublicCapRepository, "gate")
      .mockResolvedValueOnce(success({ remaining: 8, limitMessage }))
      .mockResolvedValueOnce(
        fail({
          message: limitMessage,
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        }),
      )
      .mockResolvedValueOnce(success({ remaining: 8, limitMessage }));
    try {
      const gate = (
        cost: number,
      ): ReturnType<typeof CreditRepository.gateFreeTierCap> =>
        CreditRepository.gateFreeTierCap(
          user,
          undefined,
          cost,
          CHECK_MODEL,
          logger,
          t,
          defaultLocale,
          undefined,
          true,
          CHECK_PROVIDER,
        );
      const opened = await gate(1);
      expect(opened.success).toBe(true);
      expect(opened.success && opened.data?.remaining).toBe(10);
      const above = await gate(10.01);
      expect(above.success).toBe(false);
      expect((await gate(10)).success).toBe(true);
      expect(
        checkAllowance.mock.calls.map(([params]) => params.expectedCost),
      ).toEqual([RAMPED_RATIO, 8.008, 8]);
    } finally {
      checkAllowance.mockRestore();
      ratio.mockRestore();
    }
  }, 30_000);

  it("keeps a partial charge beside another request's hold unchanged", async () => {
    const ratio = spyOn(models, "getFreeTierCreditRatio").mockReturnValue(
      RAMPED_RATIO,
    );
    const settle = async (
      user: JwtPayloadType,
      amount: number,
      holdId: string,
    ): Promise<number> => {
      const result = await CreditRepository.deductCreditsForModelUsage(
        user,
        amount,
        CHECK_MODEL,
        logger,
        t,
        defaultLocale,
        {
          upstreamCostUsd: 0.01,
          fallbackCostUsd: 0,
          upstreamProvider: "openuncensored",
          billingBasis: "upstream_cost",
        },
        CHECK_PROVIDER,
        undefined,
        undefined,
        [holdId],
      );
      if (!result.success || !result.data.messageId) {
        return expect.unreachable("Expected a settlement");
      }
      settlementIds.push(result.data.messageId);
      return result.data.deducted ?? 0;
    };
    try {
      const user = await guestWithFree(20);
      const other = await hold(user, 5);
      const own = await hold(user, 10);
      if (!other || !own) {
        return expect.unreachable("Expected both holds");
      }
      // Overshoot past the own hold stops at 20 - 5, as before the check fix.
      expect(await settle(user, 18, own)).toBe(15);
      expect(await freeBalance(user)).toBeCloseTo(8, 6);
      await release(other);

      const full = await guestWithFree(20);
      const running = await hold(full, 5);
      const rest = await hold(full, 20);
      if (!running || !rest) {
        return expect.unreachable("Expected 25 listed credits to be holdable");
      }
      // What a request reserved is what it pays.
      expect(await settle(full, 20, rest)).toBe(20);
      expect(await freeBalance(full)).toBeCloseTo(4, 6);
      await release(running);
    } finally {
      ratio.mockRestore();
    }
  }, 30_000);

  it("settles a feature hold after another provider's hold filled the wallet", async () => {
    // Production 2026-12-30, HNqWQTh68bJrVdlo: delivered embeddings got a 402.
    const user = await guestWithFree(3.52986);
    const reserve = async (
      apiProvider: string | undefined,
      desired: number,
      minimum: number,
    ): Promise<string> => {
      const result = await CreditRepository.reserveModelRequest(
        { user, model: CHECK_MODEL, apiProvider, desired, minimum },
        logger,
        t,
        defaultLocale,
      );
      return result.success && result.data.holdId
        ? result.data.holdId
        : expect.unreachable("Expected a hold");
    };
    const own = await reserve(models.ApiProvider.OPENROUTER, 0.066527, 0.066527);
    const other = await reserve(undefined, 100, 1);
    try {
      const settled = await CreditRepository.deductCreditsForFeature(
        user,
        0.066527,
        `mixed-holds-${user.leadId}`,
        logger,
        t,
        defaultLocale,
        { modelId: CHECK_MODEL, apiProvider: models.ApiProvider.OPENROUTER },
        undefined,
        [own],
      );
      expect(settled).toMatchObject({
        success: true,
        data: { deducted: 0.066527 },
      });
    } finally {
      await release(other);
    }
  }, 30_000);
});
