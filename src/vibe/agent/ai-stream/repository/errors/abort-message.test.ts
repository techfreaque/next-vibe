import { describe, expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import { scopedTranslation } from "../../stream/i18n";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { abortInterruptionMessage } from "./abort-message";
import type { reconcileCutOffStepCost } from "./cut-off-cost";
import { CUT_OFF_COST_LATE_RETRY_DELAYS_MS } from "./cut-off-cost";
import type { CutOffStepEstimate } from "../billing/token-accumulator";
import { lateCutOffCostLookup, resolveCutOffUpstreamCost } from "./errors";

const { t } = scopedTranslation.scopedT("en-US");

describe("abortInterruptionMessage", () => {
  it("timeouts and a user stop keep the stopped text", () => {
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.STREAM_TIMEOUT),
        t,
      ),
    ).toBe(t("info.streamInterrupted"));
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.USER_CANCELLED),
        t,
      ),
    ).toBe(t("info.streamInterrupted"));
    expect(abortInterruptionMessage(null, t)).toBe(t("info.streamInterrupted"));
  });

  it("billing, budget and watchdog stops keep their own text", () => {
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.BILLING_FAILED),
        t,
      ),
    ).toBe(t("info.billingFailed"));
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.BUDGET_EXCEEDED),
        t,
      ),
    ).toBe(t("info.budgetExceeded"));
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.TASK_WATCHDOG),
        t,
      ),
    ).toBe(t("info.taskWatchdog"));
  });

  it("provider first-token and stall timeouts return clear actionable text", () => {
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT),
        t,
        { modelName: "GLM 5.3 Uncensored" },
      ),
    ).toBe(
      t("errors.providerFirstTokenTimeout", { model: "GLM 5.3 Uncensored" }),
    );
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.PROVIDER_STALL_TIMEOUT),
        t,
        { modelName: "GLM 5.3 Uncensored", hasPartialContent: true },
      ),
    ).toBe(
      t("errors.providerStallTimeoutPartial", { model: "GLM 5.3 Uncensored" }),
    );
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.PROVIDER_STALL_TIMEOUT),
        t,
        { modelName: "GLM 5.3 Uncensored", hasPartialContent: false },
      ),
    ).toBe(t("errors.providerStallTimeout", { model: "GLM 5.3 Uncensored" }));
    expect(
      abortInterruptionMessage(
        new StreamAbortError(AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT),
        t,
      ),
    ).toBe(t("errors.timeout"));
  });
});

describe("resolveCutOffUpstreamCost", () => {
  const model = getChatModelById(ChatModelId.KIMI_K3);
  const estimated = (
    estimatedUsd: number,
    chargedUsd = estimatedUsd,
  ): CutOffStepEstimate => ({
    credits: 1,
    chargedUsd,
    estimatedUsd,
    completionTokens: 500,
    imageOutputTokens: 0,
  });

  it("records reconciled upstream invoice cost when provider returned stats", () => {
    expect(
      resolveCutOffUpstreamCost({
        modelConfig: { ...model, apiProvider: ApiProvider.NANO_GPT },
        costResult: {
          kind: "reconciled",
          generationId: "gen-1",
          costUsd: 0.042,
          upstreamProvider: "DeepInfra",
          nativePromptTokens: null,
          nativeCompletionTokens: null,
          providerCancelled: true,
          attempts: 1,
          elapsedMs: 120,
        },
        stepEstimate: estimated(0.05, 0.03),
        billsCutOffStep: true,
      }),
    ).toEqual({
      upstreamCostUsd: 0.042,
      cutOffCarriedUsd: expect.closeTo(0.012, 9),
      fallbackCostUsd: 0,
      upstreamProvider: "DeepInfra",
      billingBasis: "upstream_cost",
    });
  });

  it("records fallbackCostUsd when billing an estimated or flat cut-off step", () => {
    expect(
      resolveCutOffUpstreamCost({
        modelConfig: getChatModelById(ChatModelId.GAB_AI_ARYA),
        costResult: null,
        stepEstimate: estimated(0.05),
        billsCutOffStep: true,
      }),
    ).toEqual({
      upstreamCostUsd: 0,
      fallbackCostUsd: 0.05,
      upstreamProvider: null,
      billingBasis: "token_price",
    });

    expect(
      resolveCutOffUpstreamCost({
        modelConfig: { ...model, apiProvider: ApiProvider.UNBOTTLED },
        costResult: null,
        stepEstimate: estimated(0.02),
        billsCutOffStep: true,
      }),
    ).toBeUndefined();
  });
});

describe("lateCutOffCostLookup", () => {
  const evidence = { model: "fixture", abortReason: "user_cancelled" };

  function lookupReturning(
    result: Awaited<ReturnType<typeof reconcileCutOffStepCost>>,
  ): ReturnType<typeof mock<typeof reconcileCutOffStepCost>> {
    return mock<typeof reconcileCutOffStepCost>(async () => result);
  }

  it("returns the provider's real cost for the one charge", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info");
    const warn = spyOn(logger, "warn");
    const lookup = lookupReturning({
      kind: "reconciled",
      generationId: "gen-1-late",
      costUsd: 0.0123,
      upstreamProvider: "DeepInfra",
      nativePromptTokens: 900,
      nativeCompletionTokens: 120,
      providerCancelled: true,
      attempts: 2,
      elapsedMs: 15_000,
    });
    const result = await lateCutOffCostLookup({
      apiProvider: ApiProvider.OPENROUTER,
      generationId: "gen-1-late",
      estimatedCredits: 2.1,
      estimatedUsd: 0.014,
      evidence,
      logger,
      lookup,
    });
    expect(result.kind).toBe("reconciled");
    expect(lookup.mock.calls[0]?.[0].delaysMs).toBe(
      CUT_OFF_COST_LATE_RETRY_DELAYS_MS,
    );
    expect(warn).not.toHaveBeenCalled();
    const [message, data] = info.mock.calls.at(-1) ?? [];
    expect(message).toBe(
      "[AI Stream] Cut-off step cost read after the stop",
    );
    expect(data).toMatchObject({
      costUsd: 0.0123,
      estimatedCredits: 2.1,
      estimatedUsd: 0.014,
      generationId: "gen-1-late",
    });
  });

  it("keeps the stats-not-ready warning only when the stats never appear", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn");
    await lateCutOffCostLookup({
      apiProvider: ApiProvider.OPENROUTER,
      generationId: "gen-1-never",
      estimatedCredits: 2.1,
      estimatedUsd: 0.014,
      evidence,
      logger,
      lookup: lookupReturning({
        kind: "unavailable",
        reason: "stats-not-ready",
        generationId: "gen-1-never",
        attempts: 4,
        elapsedMs: 70_000,
        lastFailure: "HTTP 404",
        responseStatuses: [404, 404, 404, 404],
      }),
    });
    expect(warn.mock.calls.map(([message]) => message)).toEqual([
      "[AI Stream] Upstream cost missing for cut-off step - generation stats not ready within the lookup window, billing estimate",
    ]);
    expect(warn.mock.calls[0]?.[1]).toMatchObject({
      occurrenceEvidence: {
        apiProvider: ApiProvider.OPENROUTER,
        providerRequestId: "gen-1-never",
        lookupReason: "stats-not-ready",
        lookupAttempts: 4,
        lookupElapsedMs: 70_000,
        lookupResponseStatuses: "404,404,404,404",
        lateLookup: true,
      },
    });
  });
});
