/**
 * A step the PROVIDER cut (finish_reason=error, an error or malformed frame,
 * a body it stopped or failed to send, a stall/first-token timeout) is never
 * billed to the user: the provider failed, so its cost is ours. Owner
 * decision 2026-12-15: charging users for provider faults would be a pricing
 * change; absorbing them is not. A user stop and a client disconnect keep
 * their own rules (AbortErrorHandler).
 *
 * The absorbed cost lands in provider_generation_attempts with
 * ledgered = false, so absorbedCostGroups reports it:
 * - OpenRouter and NanoGPT record every request themselves; the settle task
 *   finds no ledger row for the cut request's id and stores it unledgered
 *   with the provider's receipt.
 * - OpenUncensored settles its wire attempts itself (takeCharge).
 * - Venice records streams that ended without a cost (estimated-attempts.ts).
 *   A metered empty stop carries a receipt and is recorded here.
 * - Every other provider gets its row here: the reported cost when the step
 *   carried one, else the route's price rule (flat per-request credit, or the
 *   token tariff of the reported or estimated usage).
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { CREDIT_VALUE_USD } from "@/products/constants";

import { ApiProvider, calculateTokenCostUsd } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import { recordAbsorbedProviderCharge } from "../../provider-costs/recorder";
import { estimateCompletionTokens } from "../core/token-estimator";
import type { StepUpstreamCost } from "./token-accumulator";

/** Providers whose cut requests already leave their own absorbed row. */
const RECORDS_OWN_ATTEMPTS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.OPENROUTER,
  ApiProvider.NANO_GPT,
  ApiProvider.VENICE_AI,
  ApiProvider.OPENUNCENSORED,
  // Metered locally or billed by the remote instance: no provider invoice here.
  ApiProvider.CLAUDE_CODE,
  ApiProvider.NATIVE_AGENT,
  ApiProvider.UNBOTTLED,
]);

/**
 * The provider's own attempt rows carry what it charged us (settled
 * unledgered by the provider-costs task). Every other provider's absorbed
 * cost needs an explicit absorbed row.
 */
export function recordsOwnAttempts(apiProvider: ApiProvider): boolean {
  return RECORDS_OWN_ATTEMPTS.has(apiProvider);
}

/**
 * A content-filter refusal that delivered nothing billable but was metered,
 * on a provider whose attempts nobody else records: its cost is absorbed
 * here or it is lost to the margin reconcile. One rule for every such
 * provider (07f523a310 covered AI/ML API alone; freedomgpt, uncensored-ai
 * and compute-cheap had no path). Providers that record their own attempts
 * already carry the cost on that row. Charging is not decided here.
 */
export function isUnrecordedMeteredRefusal(
  apiProvider: ApiProvider,
  finishReason: string | undefined,
  billedOutput: boolean,
  metered: boolean,
): boolean {
  return (
    finishReason === "content-filter" &&
    !billedOutput &&
    metered &&
    !recordsOwnAttempts(apiProvider)
  );
}

export interface ProviderCutStep {
  /** How the provider cut it (log evidence and the row's end). */
  cause:
    | "finish-error"
    | "provider-timeout"
    | "stream-failed"
    | "content-filter"
    | "empty-stop"
    | "empty-after-tools";
  finishReason?: string;
  /** Usage the provider reported for the step, when it reported any. */
  inputTokens: number;
  outputTokens: number;
  outputCountKnown?: boolean;
  cachedInputTokens?: number;
  cacheWriteTokens?: number;
  hourWriteTokens?: number;
  /** The provider's own cost for the step (its receipt), when reported. */
  reportedCostUsd: number | null;
  /** Provider that supplied the receipt. The loop may already be on another route. */
  reportedCostProvider?: ApiProvider;
  /** Characters the step streamed (text, reasoning, tool input). */
  streamedOutputChars: number;
  /** Prompt size of the step when no usage came back (last known prompt). */
  promptTokensEstimate: number;
  providerRequestId: string | null;
  startedAt: number | undefined;
  threadId?: string;
  messageId: string | null;
}

export function isMeteredEmptyStop(
  model: Pick<ChatModelOption, "apiProvider" | "creditCost">,
  finishReason: string | null | undefined,
  deliveredOutput: boolean,
  providerAccepted: boolean,
  reportedCostUsd: number | null,
): boolean {
  return (
    finishReason === "stop" &&
    !deliveredOutput &&
    ((model.apiProvider === ApiProvider.UNCENSORED_AI &&
      typeof model.creditCost === "number" &&
      providerAccepted) ||
      (model.apiProvider === ApiProvider.VENICE_AI && reportedCostUsd !== null))
  );
}

export function reportedUncensoredCost(
  upstream: StepUpstreamCost,
): number | null {
  const { reportedUsage } = upstream;
  return reportedUsage !== null &&
    typeof reportedUsage === "object" &&
    "costBasis" in reportedUsage &&
    reportedUsage.costBasis === "provider-reported"
    ? upstream.costUsd
    : null;
}

/** The absorbed USD of a cut step and how it was priced. */
export function priceProviderCutStep(
  modelConfig: Pick<
    ChatModelOption,
    | "apiProvider"
    | "creditCost"
    | "inputTokenCost"
    | "outputTokenCost"
    | "cacheReadTokenCost"
    | "cacheWriteTokenCost"
    | "cacheWrite1hTokenCost"
    | "imageOutputTokenCost"
    | "pricingTiers"
    | "longContextPricing"
  >,
  step: ProviderCutStep,
): {
  costUsd: number;
  costSource: "provider-reported" | "catalog-price" | "estimate";
} {
  if (step.reportedCostUsd !== null) {
    return { costUsd: step.reportedCostUsd, costSource: "provider-reported" };
  }
  if (typeof modelConfig.creditCost === "number") {
    // Flat per-request price: the provider charges the request, not tokens.
    return {
      costUsd: modelConfig.creditCost * CREDIT_VALUE_USD,
      costSource:
        modelConfig.apiProvider === ApiProvider.UNCENSORED_AI &&
        step.cause !== "empty-stop" &&
        step.cause !== "empty-after-tools"
          ? "estimate"
          : "catalog-price",
    };
  }
  const usageReported = step.inputTokens > 0 || step.outputTokens > 0;
  const inputTokens =
    step.inputTokens > 0 ? step.inputTokens : step.promptTokensEstimate;
  const outputTokens = step.outputCountKnown
    ? step.outputTokens
    : Math.max(
        step.outputTokens,
        estimateCompletionTokens(step.streamedOutputChars),
      );
  return {
    costUsd: calculateTokenCostUsd(
      modelConfig,
      inputTokens,
      outputTokens,
      step.cachedInputTokens ?? 0,
      step.cacheWriteTokens ?? 0,
      0,
      step.hourWriteTokens ?? 0,
      step.startedAt,
      step.inputTokens > 0,
    ),
    costSource: usageReported ? "catalog-price" : "estimate",
  };
}

/** Store a provider-cut step as absorbed provider cost; the user pays nothing. */
export function absorbProviderCutStep(
  modelConfig: ChatModelOption,
  step: ProviderCutStep,
  logger: EndpointLogger,
): void {
  const refused = step.cause === "content-filter";
  const emptyAfterTools = step.cause === "empty-after-tools";
  const emptyStop = step.cause === "empty-stop" || emptyAfterTools;
  const receiptAlreadyRecorded =
    step.reportedCostUsd !== null &&
    step.reportedCostProvider !== undefined &&
    step.reportedCostProvider !== modelConfig.apiProvider &&
    step.reportedCostProvider !== ApiProvider.VENICE_AI &&
    recordsOwnAttempts(step.reportedCostProvider);
  // A refusal failover can move the loop while the original receipt is
  // still being finalized. That receipt already lives on the original
  // provider's attempt (Dec 21: eight NanoGPT Sonnet receipts also booked
  // as AI/ML API refusals under the same request IDs).
  const recordsOwn =
    receiptAlreadyRecorded ||
    (recordsOwnAttempts(modelConfig.apiProvider) &&
      !(
        modelConfig.apiProvider === ApiProvider.VENICE_AI &&
        emptyStop &&
        step.reportedCostUsd !== null
      ));
  const price = priceProviderCutStep(modelConfig, step);
  logger.info(
    refused && !recordsOwn
      ? "[AI Stream] Empty provider refusal charged to platform"
      : emptyStop
        ? "[AI Stream] Empty provider response charged to platform"
        : "[AI Stream] Provider cut the step - not billed, absorbed",
    {
      model: modelConfig.id,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
      reportedCostProvider: step.reportedCostProvider,
      cause: step.cause,
      providerRequestId:
        step.providerRequestId &&
        /^[a-z0-9_.:-]{1,128}$/i.test(step.providerRequestId)
          ? step.providerRequestId
          : null,
      inputTokens: step.inputTokens,
      outputTokens: step.outputTokens,
      streamedOutputChars: step.streamedOutputChars,
      absorbedCostUsd: price.costUsd,
      costSource: price.costSource,
      // The provider's own attempt row carries it (settled unledgered).
      absorbedRowBy: recordsOwn ? "provider-attempts" : "cut-step",
    },
  );
  if (recordsOwn) {
    return;
  }
  void recordAbsorbedProviderCharge(
    {
      apiProvider: modelConfig.apiProvider,
      modelId: modelConfig.id,
      providerModel: modelConfig.providerModel,
      providerJobId:
        step.providerRequestId &&
        /^[a-z0-9_.:-]{1,128}$/i.test(step.providerRequestId)
          ? step.providerRequestId
          : null,
      httpStatus: 200,
      costUsd: price.costUsd,
      startedAt:
        step.startedAt === undefined ? new Date() : new Date(step.startedAt),
      costSource: price.costSource,
      endedBy:
        refused || emptyStop || step.cause === "finish-error"
          ? "body"
          : "body-error",
      finishReason: refused
        ? "content_filter"
        : emptyStop
          ? (step.finishReason ?? "stop")
          : step.cause === "finish-error"
            ? "error"
            : null,
      ...(emptyAfterTools && { absorptionReason: "empty-after-tools" }),
      threadId: step.threadId,
      messageId: step.messageId ?? undefined,
    },
    logger,
  );
}
