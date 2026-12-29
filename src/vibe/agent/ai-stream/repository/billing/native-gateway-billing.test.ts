import "server-only";

import { tool } from "ai";
import { afterEach, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { createGenericHandler } from "next-vibe/core/route/handler";
import { pgliteReady } from "next-vibe/database/client";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { creditHolds, creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { getEndpoint } from "@/generated/endpoints/endpoint";

import { FETCH_URL_ALIAS } from "../../../tools/fetch-url-content/constants";
import fetchUrlDefinitions from "../../../tools/fetch-url-content/definition";
import { ChatModelId, getChatModelById } from "../../models";
import { scopedTranslation } from "../../stream/i18n";
import { NativeRunMeter, takeNativeWireCharge } from "../../providers/native-agent/billing/native-run-meter";
import { ToolExecutionContextImpl } from "../run-state/stream";
import { TurnCreditHolds } from "./credit-holds";

beforeAll(async () => {
  expect(await pgliteReady).toBeUndefined();
});

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: creditsT } = creditsTranslation.scopedT(defaultLocale);
const model = ChatModelId.NATIVE_CLAUDE_HAIKU;
const modelConfig = getChatModelById(model);
const fetchUrlResponse = fetchUrlDefinitions.GET.examples.responses.default;
const cleanups: Array<() => Promise<void>> = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) {
    await cleanup();
  }
});

async function createWallet(): Promise<JwtPrivatePayloadType> {
  const id = crypto.randomUUID();
  const leadId = crypto.randomUUID();
  cleanups.push(async () => {
    await db.delete(leads).where(eq(leads.id, leadId));
    await db.delete(users).where(eq(users.id, id));
  });
  const { country, language } = getLanguageAndCountryFromLocale(defaultLocale);
  await db.transaction(async (tx) => {
    await tx.insert(users).values({
      id,
      email: `native-billing-${id}@example.com`,
      privateName: "Native Billing Test",
      publicName: "Native Billing Test",
      password: "unused",
      locale: defaultLocale,
    });
    await tx.insert(leads).values({
      id: leadId,
      businessName: "",
      country,
      language,
      source: LeadSource.WEBSITE,
    });
    await tx
      .insert(userLeadLinks)
      .values({ userId: id, leadId, linkReason: "signup" });
  });
  const pack = await CreditRepository.addUserCredits(
    id,
    20,
    "permanent",
    logger,
    creditsT,
    undefined,
    `native-billing-${id}`,
  );
  expect(pack.success).toBe(true);
  return {
    isPublic: false,
    id,
    leadId,
    // A paying customer the owner unlocked native agents for: an ADMIN is
    // metered without wallet debits since db68852807 (12-17).
    roles: [UserPermissionRole.CUSTOMER],
  };
}

async function runFixture() {
  const user = await createWallet();
  const toolExecutionContext = rootlessToolExecutionContext();
  const ctx = new ToolExecutionContextImpl({
    sequenceId: crypto.randomUUID(),
    initialParentId: null,
    initialAssistantMessageId: crypto.randomUUID(),
    isIncognito: false,
    logger,
    creditsT,
    locale: defaultLocale,
    wsEmit: () => ({ delivered: false, relayed: false, dropped: true }),
    emitTitle: (): void => undefined,
    streamRunId: undefined,
    toolExecutionContext,
  });
  const streamAbortController = new AbortController();
  const meter = new NativeRunMeter(modelConfig);
  const holds = new TurnCreditHolds({
    p: {
      ctx,
      user,
      model,
      modelConfig,
      modelCost: 1,
      logger,
      locale: defaultLocale,
      t,
      nativeMeter: meter,
      streamAbortController,
      threadId: crypto.randomUUID(),
    },
  });
  cleanups.push(() => holds.releaseAll());
  const probe = await CreditRepository.reserveModelRequest(
    { user, apiProvider: undefined, model, desired: 0, minimum: 0 },
    logger,
    creditsT,
    defaultLocale,
  );
  if (!probe.success) {
    return expect.unreachable("Expected a funded disposable wallet");
  }
  const balance = probe.data.available;
  expect(
    (
      await holds.reserveNativeRun({
        meter,
        inputTokens: 0,
        ceilingCredits: balance,
        onStop: () => undefined,
      })
    ).kind,
  ).toBe("granted");
  meter.observe({
    type: "usage",
    scope: "request",
    usage: {
      inputTokens: 10_000,
      outputTokens: 400,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    },
  });
  const parentIds = [...ctx.dbWriter.creditHoldIds];
  const granted = await heldCredits(parentIds);
  const [parentHold] = await db
    .select({ poolKey: creditHolds.poolKey })
    .from(creditHolds)
    .where(inArray(creditHolds.id, parentIds));
  if (!parentHold) {
    return expect.unreachable("Expected an initial parent hold");
  }
  const poolHolds = () =>
    db
      .select({ id: creditHolds.id, amount: creditHolds.amount })
      .from(creditHolds)
      .where(eq(creditHolds.poolKey, parentHold.poolKey));
  const walletBalance = async (): Promise<number | undefined> =>
    (
      await db
        .select({ balance: creditWallets.balance })
        .from(creditWallets)
        .where(eq(creditWallets.userId, user.id))
    )[0]?.balance;
  const startingWalletBalance = await walletBalance();
  if (startingWalletBalance === undefined) {
    return expect.unreachable("Expected the disposable paid wallet");
  }
  const expectSettledWallet = async (deducted: number): Promise<void> => {
    expect(await walletBalance()).toBeCloseTo(
      startingWalletBalance - deducted,
      6,
    );
    expect(await poolHolds()).toEqual([]);
  };
  const measured = meter.liveCredits();
  const toolCost =
    Math.ceil(
      Math.max((balance - measured) / 2 + 0.1, balance - granted + 0.1) * 100,
    ) / 100;
  const endpoint = await getEndpoint(FETCH_URL_ALIAS);
  if (!endpoint) {
    return expect.unreachable(
      "Expected the fetch URL endpoint in the registry",
    );
  }
  const pricedEndpoint = Object.assign({}, endpoint, { credits: toolCost });
  const paidTool = (options: {
    reject?: boolean;
    beforeResult?: () => Promise<void>;
  }) =>
    holds.wrapNativeGatewayTool(
      tool({
        inputSchema: z.object({}),
        execute: async () => {
          const handle = createGenericHandler({
            endpoint: pricedEndpoint,
            handler: async () => {
              await options.beforeResult?.();
              return options.reject
                ? fail({
                    message: t("errors.toolExecutionFailed"),
                    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
                  })
                : success(fetchUrlResponse);
            },
          });
          return await handle({
            user,
            logger,
            locale: defaultLocale,
            platform: Platform.AI,
            data: { url: "https://example.com" },
            urlPathParams: {},
            toolExecutionContext,
          });
        },
      }),
    );
  const invoke = async (
    id: string,
    options: {
      reject?: boolean;
      beforeResult?: () => Promise<void>;
      abortSignal?: AbortSignal;
    } = {},
  ): Promise<boolean> => {
    const result = await paidTool(options).execute?.(
      {},
      {
        toolCallId: id,
        messages: [],
        context: {},
        abortSignal: options.abortSignal,
      },
    );
    return (
      typeof result === "object" &&
      result !== null &&
      "success" in result &&
      result.success === true
    );
  };
  const settleParent = async (expected = measured): Promise<void> => {
    const charge = takeNativeWireCharge(
      meter,
      "chat-turn",
      await holds.settleNativeRun(),
    );
    expect(charge?.credits).toBeCloseTo(expected, 6);
    if (!charge) {
      return expect.unreachable("Expected one parent charge");
    }
    await ctx.dbWriter.deductAndEmitCredits({
      user,
      amount: charge.credits,
      feature: model,
      type: "model",
      model,
      settlesTurnHolds: true,
      upstreamCost: charge.upstreamCost,
      apiProvider: modelConfig.apiProvider,
    });
    expect(takeNativeWireCharge(meter, "chat-turn")).toBeNull();
    expect(await heldCredits(parentIds)).toBe(0);
  };
  return {
    user,
    holds,
    meter,
    balance,
    parentIds,
    granted,
    measured,
    toolCost,
    invoke,
    settleParent,
    streamAbortController,
    poolHolds,
    startingWalletBalance,
    expectSettledWallet,
  };
}

async function heldCredits(ids: string[]): Promise<number> {
  const rows = await db
    .select({ amount: creditHolds.amount })
    .from(creditHolds)
    .where(inArray(creditHolds.id, ids));
  return rows.reduce((total, row) => total + row.amount, 0);
}

async function usage(user: JwtPrivatePayloadType) {
  return await db
    .select({
      amount: creditTransactions.amount,
      balanceAfter: creditTransactions.balanceAfter,
      model: creditTransactions.modelId,
      feature: creditTransactions.feature,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        eq(creditWallets.userId, user.id),
      ),
    );
}

describe("native gateway wallet billing", () => {
  it("releases a single pool of headroom to two contenders and bills parent and winner exactly once", async () => {
    const f = await runFixture();
    expect(f.granted).toBeGreaterThan(f.measured);
    const results = await Promise.all([f.invoke("one"), f.invoke("two")]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await heldCredits(f.parentIds)).toBeCloseTo(f.measured, 6);
    const childRows = await usage(f.user);
    expect(childRows).toHaveLength(1);
    expect(childRows[0]?.feature).toBe(FETCH_URL_ALIAS);
    expect(childRows[0]?.amount).toBeCloseTo(-f.toolCost, 6);
    expect(childRows[0]?.balanceAfter).toBeCloseTo(
      f.startingWalletBalance - f.toolCost,
      6,
    );
    await f.holds.finishNativeGatewayTool("one", true);
    await f.holds.finishNativeGatewayTool("two", true);
    await f.settleParent();
    const rows = await usage(f.user);
    expect(rows).toHaveLength(2);
    const parent = rows.find((row) => row.model === model);
    expect(parent?.amount).toBeCloseTo(-f.measured, 6);
    expect(parent?.balanceAfter).toBeCloseTo(
      f.startingWalletBalance - f.toolCost - f.measured,
      6,
    );
    await f.expectSettledWallet(f.toolCost + f.measured);
  });

  it("releases a rejected tool hold and settles measured parent spend on cancellation", async () => {
    const f = await runFixture();
    expect(await f.invoke("rejected", { reject: true })).toBe(false);
    const available = await CreditRepository.reserveModelRequest(
      { user: f.user, apiProvider: undefined, model, desired: 0, minimum: 0 },
      logger,
      creditsT,
      defaultLocale,
    );
    expect(available.success && available.data.available).toBeCloseTo(
      f.balance - f.measured,
      6,
    );
    expect(await usage(f.user)).toEqual([]);
    expect(await f.poolHolds()).toEqual([
      { id: f.parentIds[0], amount: expect.closeTo(f.measured, 6) },
    ]);
    f.streamAbortController.abort();
    expect(
      await f.invoke("cancelled", {
        abortSignal: f.streamAbortController.signal,
      }),
    ).toBe(false);
    await f.settleParent();
    const rows = await usage(f.user);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.model).toBe(model);
    expect(rows[0]?.amount).toBeCloseTo(-f.measured, 6);
    await f.expectSettledWallet(f.measured);
  });

  it("keeps a child's live hold intact when late provider usage overruns the parent grant", async () => {
    const f = await runFixture();
    const entered = Promise.withResolvers<void>();
    const complete = Promise.withResolvers<void>();
    const child = f.invoke("pending", {
      beforeResult: () => {
        entered.resolve();
        return complete.promise;
      },
    });
    try {
      const admitted = await Promise.race([
        entered.promise.then(() => true),
        child.then(() => false),
      ]);
      expect(admitted).toBe(true);
      const childHold = (await f.poolHolds()).find(
        ({ id }) => !f.parentIds.includes(id),
      );
      if (!childHold) {
        return expect.unreachable("Expected the admitted child hold");
      }
      expect(childHold.amount).toBeCloseTo(f.toolCost, 6);
      f.meter.observe({
        type: "usage",
        scope: "request",
        usage: {
          inputTokens: 1_000_000,
          outputTokens: 1_000_000,
          cacheReadTokens: 0,
          cacheWriteTokens: 0,
        },
      });
      expect(f.meter.liveCredits()).toBeGreaterThan(f.balance);
      await f.settleParent(f.balance - f.toolCost);
      expect(await f.poolHolds()).toEqual([childHold]);
    } finally {
      complete.resolve();
      expect(await child).toBe(true);
    }
    const rows = await usage(f.user);
    expect(rows).toHaveLength(2);
    const childRow = rows.find((row) => row.feature === FETCH_URL_ALIAS);
    expect(childRow?.amount).toBeCloseTo(-f.toolCost, 6);
    expect(rows.find((row) => row.model === model)?.amount).toBeCloseTo(
      -(f.balance - f.toolCost),
      6,
    );
    expect(rows.reduce((total, row) => total - row.amount, 0)).toBeCloseTo(
      f.balance,
      6,
    );
    await f.expectSettledWallet(f.balance);
  });
});
