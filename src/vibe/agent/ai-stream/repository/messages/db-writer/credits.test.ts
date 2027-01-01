/**
 * Fail-closed chat billing: a credit deduction that fails (even after one
 * retry) must stop the stream — never silently hand out a free turn.
 */

import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { CREDIT_VALUE_USD } from "@/products/constants";

import { createMessagesEmitter } from "../../../../chat/threads/[threadId]/messages/emitter";
import {
  ApiProvider,
  upstreamCostToCredits,
} from "../../../../models/models";
import { ChatModelId } from "../../../models";
import { scopedTranslation as streamTranslation } from "../../../stream/i18n";
import { settleInferenceRelay } from "../../relay/billing";
import { shapeRunResult } from "../../run-result";
import { MessageDbWriter } from "../message-db-writer";
import { deductAndEmitCredits } from "./credits";

const THREAD_ID = "00000000-0000-4000-8000-0000000000ca";
const user = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-0000000000cb",
  roles: [],
};

function makeWriter(isIncognito = false): MessageDbWriter {
  const logger = createEndpointLogger(false, defaultLocale);
  const ctx = rootlessToolExecutionContext();
  ctx.threadId = THREAD_ID;
  return new MessageDbWriter(
    isIncognito,
    logger,
    creditsScopedTranslation.scopedT(defaultLocale).t,
    defaultLocale,
    createMessagesEmitter(logger, user, {
      threadId: THREAD_ID,
      rootFolderId: DefaultFolderId.PRIVATE,
    }),
    () => undefined,
    ctx,
  );
}

const deductionFailed = fail({
  message: creditsScopedTranslation
    .scopedT(defaultLocale)
    .t("errors.deductCreditsFailed"),
  errorType: ErrorResponseTypes.INTERNAL_ERROR,
});

describe("deductAndEmitCredits — fail closed", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { funding: "free", charged: 8 },
    { funding: "paid", charged: 10 },
    { funding: "mixed", charged: 9 },
  ])("reports the $funding debit and tracks the listed cost for budgets", async ({ charged }) => {
    vi.spyOn(CreditRepository, "deductCreditsForModelUsage")
      .mockResolvedValue(success({ deducted: 10, charged }));
    const writer = makeWriter();
    const receipts: number[] = [];
    await writer.deductAndEmitCredits({
      user,
      amount: 10,
      feature: ChatModelId.GLM_5_3_UNCENSORED,
      type: "model",
      model: ChatModelId.GLM_5_3_UNCENSORED,
      onSettled: (debit) => {
        receipts.push(debit);
      },
    });

    expect(receipts).toEqual([charged]);
    expect(writer.totalCreditsDeducted).toBe(10);
  });

  it("sends a waived charge to the ledger with its full cost and the reason", async () => {
    const debit = vi
      .spyOn(CreditRepository, "deductCreditsForModelUsage")
      .mockResolvedValue(
        success({ deducted: 0, charged: 0, partialDeduction: false }),
      );
    const receipts: number[] = [];
    const charge = {
      user,
      amount: 4.65,
      feature: ChatModelId.GLM_5_3_UNCENSORED,
      type: "model",
      model: ChatModelId.GLM_5_3_UNCENSORED,
      apiProvider: ApiProvider.OPENUNCENSORED,
      waived: "nothing-delivered",
      onSettled: (credits: number): void => {
        receipts.push(credits);
      },
    } as const;
    const writer = makeWriter();
    await writer.deductAndEmitCredits({
      ...charge,
      upstreamCost: {
        upstreamCostUsd: 0,
        fallbackCostUsd: 0.01,
        billingBasis: "token_price",
        upstreamProvider: null,
      },
    });
    // No measured cost: the listed price without our markup.
    await writer.deductAndEmitCredits(charge);

    expect(receipts).toEqual([0, 0]);
    expect(writer.totalCreditsDeducted).toBe(0);
    expect(debit.mock.calls.map((call) => call[1])).toEqual([4.65, 4.65]);
    expect(debit.mock.calls[0]?.[6]).toMatchObject({
      fallbackCostUsd: 0.01,
      waived: "nothing-delivered",
    });
    const estimated = debit.mock.calls[1]?.[6];
    expect(estimated?.waived).toBe("nothing-delivered");
    expect(estimated?.fallbackCostUsd).toBeGreaterThan(0);
    expect(estimated?.fallbackCostUsd).toBeLessThan(4.65 * CREDIT_VALUE_USD);
  });

  it("publishes the settled wallet charge on the compaction message", async () => {
    const debit = vi
      .spyOn(CreditRepository, "deductCreditsForModelUsage")
      .mockResolvedValue(success({ deducted: 3, charged: 2 }));
    const writer = makeWriter(true);
    const emit = vi.spyOn(writer.deps, "wsEmit");
    const messageId = crypto.randomUUID();
    await writer.emitCompactingDone({
      messageId,
      threadId: THREAD_ID,
      content: "Summary",
      inputTokens: 100,
      outputTokens: 10,
      totalTokens: 110,
      uncachedInputTokens: 100,
      model: ChatModelId.GLM_5_3_UNCENSORED,
      messagesToCompact: [],
      user,
      creditCost: 3,
    });

    expect(debit).toHaveBeenCalledTimes(1);
    expect(emit).toHaveBeenCalledWith(
      "tokens-updated",
      expect.objectContaining({
        responseData: {
          messages: [
            expect.objectContaining({
              id: messageId,
              metadata: expect.objectContaining({ creditCost: 2 }),
            }),
          ],
        },
      }),
    );
  });

  it("retries once, then marks billingFailed and stops the stream", async () => {
    const spy = vi
      .spyOn(CreditRepository, "deductCreditsForFeature")
      .mockResolvedValue(deductionFailed);
    const writer = makeWriter();
    let stops = 0;
    writer.onBillingFailed = (): void => {
      stops++;
    };

    await deductAndEmitCredits(writer, {
      user,
      amount: 3,
      feature: "test-tool",
      type: "tool",
      model: undefined,
    });

    expect(spy).toHaveBeenCalledTimes(2);
    expect(writer.billingFailed).toBe(true);
    expect(stops).toBe(1);
    expect(writer.totalCreditsDeducted).toBe(0);
  });

  it("a transient failure recovered by the retry bills normally", async () => {
    const spy = vi
      .spyOn(CreditRepository, "deductCreditsForFeature")
      .mockResolvedValueOnce(deductionFailed)
      .mockResolvedValueOnce(success({ charged: 2 }));
    const writer = makeWriter();
    let stops = 0;
    writer.onBillingFailed = (): void => {
      stops++;
    };

    await deductAndEmitCredits(writer, {
      user,
      amount: 2,
      feature: "test-tool",
      type: "tool",
      model: undefined,
    });

    expect(spy).toHaveBeenCalledTimes(2);
    expect(writer.billingFailed).toBe(false);
    expect(stops).toBe(0);
    expect(writer.totalCreditsDeducted).toBe(2);
  });

  it("reports two compactions, a tool and a final model step in the same ai-run total", async () => {
    vi.spyOn(CreditRepository, "deductCreditsForModelUsage")
      .mockResolvedValueOnce(success({ deducted: 8, charged: 8 }))
      .mockResolvedValueOnce(success({ deducted: 10, charged: 10 }))
      .mockResolvedValueOnce(
        success({
          deducted: 2,
          charged: 2,
          partialDeduction: true,
          messageId: "fixture-ledger-message",
        }),
      );
    vi.spyOn(CreditRepository, "deductCreditsForFeature").mockResolvedValue(
      success({ charged: 7 }),
    );
    const writer = makeWriter(true);
    const info = vi.spyOn(writer.deps.logger, "info");
    const model = ChatModelId.GLM_5_3_UNCENSORED;
    for (const cost of [8, 10]) {
      await writer.emitCompactingDone({
        messageId: `fixture-compaction-${cost}`,
        threadId: THREAD_ID,
        content: "fixture summary",
        inputTokens: 10,
        outputTokens: 2,
        totalTokens: 12,
        uncachedInputTokens: 10,
        model,
        messagesToCompact: [],
        user,
        creditCost: cost,
      });
    }
    await deductAndEmitCredits(writer, {
      user,
      amount: 7,
      feature: "fixture-tool",
      type: "tool",
      model: undefined,
    });
    writer.creditHoldIds.push("fixture-hold-one", "fixture-hold-two");
    await deductAndEmitCredits(writer, {
      user,
      amount: 5,
      feature: model,
      type: "model",
      model,
      settlesTurnHolds: true,
      providerJob: {
        providerJobId: "fixture-request",
        providerJobIds: ["fixture-request", "unsafe/request?auth=value"],
      },
      tokenUsage: { cachedInputTokens: 7, cacheWriteTokens: 3 },
      turnBudget: {
        startingCredits: 30,
        trackedModelSteps: 2,
        settlement: "completed-turn",
        lastStepOutputTokenLimit: 256,
        totalInputTokens: 120,
        totalOutputTokens: 300,
      },
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.MODEL_CHARGE_OVER_BALANCE,
      expect.objectContaining({
        requestedCredits: 5,
        deductedCredits: 2,
        shortfallCredits: 3,
        creditsDeductedBeforeCharge: 25,
        turnBudget: {
          startingCredits: 30,
          trackedModelSteps: 2,
          settlement: "completed-turn",
          lastStepOutputTokenLimit: 256,
          totalInputTokens: 120,
          totalOutputTokens: 300,
        },
        chargeExceedsTurnBudget: false,
        spentElsewhereDuringTurn: 3,
        balanceEvidence: expect.objectContaining({
          settlesTurnHolds: true,
          submittedHoldCount: 2,
          retriedDeduction: false,
          firstDeductionError: null,
          billingLedgerMessageId: "fixture-ledger-message",
          providerRequestIds: ["fixture-request"],
          ledgerReportedPartial: true,
          cachedInputTokens: 7,
          cacheWriteTokens: 3,
        }),
      }),
    );
    expect(writer.creditHoldIds).toEqual([]);
    const result = await shapeRunResult({
      headlessResult: {
        lastAiMessageId: "fixture-answer",
        lastAiMessageContent: "answer",
        totalCreditsDeducted: writer.totalCreditsDeducted,
        pinnedToolCount: 0,
      },
      headlessThreadMode: "none",
      isIncognito: true,
      logger: createEndpointLogger(false, defaultLocale),
      t: streamTranslation.scopedT(defaultLocale).t,
      preCallResults: [],
      writtenFiles: undefined,
    });
    expect(result).toMatchObject({
      success: true,
      data: { text: "answer", creditCost: 27 },
    });
  });

  it("reports the caller's settled debit on an inference relay, including partial and failed deductions", async () => {
    const ledger = vi
      .spyOn(CreditRepository, "deductCreditsForModelUsage")
      .mockResolvedValueOnce(success({ charged: 0 }))
      .mockResolvedValueOnce(
        success({ deducted: 3, charged: 3, partialDeduction: true }),
      )
      .mockResolvedValueOnce(deductionFailed);
    const request = {
      user,
      model: ChatModelId.GLM_5_3_UNCENSORED,
      providerCredits: 10,
      listedCost: 5,
      deliveredOutput: true,
      instanceId: "fixture-peer",
      logger: createEndpointLogger(false, defaultLocale),
      locale: defaultLocale,
    };
    expect(await settleInferenceRelay(request)).toBe(
      upstreamCostToCredits(10 * CREDIT_VALUE_USD),
    );
    expect(await settleInferenceRelay(request)).toBe(3);
    expect(await settleInferenceRelay(request)).toBe(0);
    expect(ledger.mock.calls[0]?.[1]).toBe(upstreamCostToCredits(10 * CREDIT_VALUE_USD));
  });

  it("an inference relay that delivered nothing is never billed the listed estimate", async () => {
    const ledger = vi
      .spyOn(CreditRepository, "deductCreditsForModelUsage")
      .mockResolvedValue(success({ charged: 0 }));
    const request = {
      user,
      model: ChatModelId.GLM_5_3_UNCENSORED,
      providerCredits: 0,
      listedCost: 5,
      instanceId: "fixture-peer",
      logger: createEndpointLogger(false, defaultLocale),
      locale: defaultLocale,
    };
    expect(
      await settleInferenceRelay({ ...request, deliveredOutput: false }),
    ).toBe(0);
    expect(ledger).not.toHaveBeenCalled();
    // A provider that served output but reported no charge: listed estimate.
    expect(
      await settleInferenceRelay({ ...request, deliveredOutput: true }),
    ).toBe(5);
    expect(ledger.mock.calls[0]?.[1]).toBe(5);
    expect(ledger.mock.calls[0]?.[6]).toMatchObject({
      upstreamCostUsd: 0,
      upstreamProvider: "fixture-peer",
      billingBasis: "token_price",
    });
    expect(ledger.mock.calls[0]?.[6]?.fallbackCostUsd).toBeGreaterThan(0);
    expect(ledger.mock.calls[0]?.[7]).toBe(ApiProvider.UNBOTTLED);
  });

  it("zero-cost usage never touches billing", async () => {
    const spy = vi.spyOn(CreditRepository, "deductCreditsForFeature");
    const writer = makeWriter();
    await deductAndEmitCredits(writer, {
      user,
      amount: 0,
      feature: "test-tool",
      type: "tool",
      model: undefined,
    });
    expect(spy).not.toHaveBeenCalled();
    expect(writer.billingFailed).toBe(false);
  });

  it("passes the serving API to model billing", async () => {
    const spy = vi
      .spyOn(CreditRepository, "deductCreditsForModelUsage")
      .mockResolvedValue(success({ charged: 0 }));
    const model = ChatModelId.GLM_5_3_UNCENSORED;

    await deductAndEmitCredits(makeWriter(), {
      user,
      amount: 2,
      feature: model,
      type: "model",
      model,
      apiProvider: ApiProvider.NANO_GPT,
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[7]).toBe(ApiProvider.NANO_GPT);
  });
});
