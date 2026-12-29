/**
 * Provider cost of a summary nobody received: stopped, failed, empty, a stage
 * whose final summary never came, or a background summary no turn used. The
 * person pays only for a summary that is in the chat, so the cost is ours: a
 * provider_generation_attempts row with ledgered = false.
 *
 * Providers that record every request themselves already carry it. Prod
 * 2026-12-20..27: OpenUncensored billed 11 stopped summaries to the person
 * (43.4 credits), and UncensoredLM left no row at all.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import type { UsageProviderRequest } from "@/credits/db";

import { ApiProvider } from "../../../models/models";
import { type ChatModelOption, chatModelOptionsPool } from "../../models";
import type { NewProviderGenerationAttempt } from "../../provider-costs/db";
import { recordAbsorbedProviderCharge } from "../../provider-costs/recorder";
import { priceProviderCutStep, recordsOwnAttempts } from "../loop/provider-cut";
import type { DeductAndEmitCreditsParams } from "../messages/db-writer/credits";

/** Providers whose finished requests have an attempt row, or no invoice here. */
const RECORDS_FINISHED_REQUESTS: ReadonlySet<string> = new Set([
  ApiProvider.OPENROUTER,
  ApiProvider.NANO_GPT,
  ApiProvider.CLAUDE_CODE,
  ApiProvider.NATIVE_AGENT,
  ApiProvider.UNBOTTLED,
]);

export type SummaryModelCharge = Pick<
  Extract<DeductAndEmitCreditsParams, { type: "model" }>,
  "model" | "apiProvider" | "upstreamCost" | "providerJob"
>;

interface UnpaidSummaryContext {
  threadId?: string;
  messageId: string;
  startedAt: Date;
  absorptionReason?: NewProviderGenerationAttempt["absorptionReason"];
}

function receiptCostSource(
  basis: UsageProviderRequest["billingBasis"],
): "provider-reported" | "catalog-price" | "estimate" {
  return basis === "reported-cost"
    ? "provider-reported"
    : basis === "host-tariff"
      ? "catalog-price"
      : "estimate";
}

/** Book the measured charge of an unpaid summary as our cost. */
export async function absorbSummaryCharge(
  charge: SummaryModelCharge,
  context: UnpaidSummaryContext,
  logger: EndpointLogger,
): Promise<void> {
  const { upstreamCost } = charge;
  const route = chatModelOptionsPool.find(
    (option) =>
      option.id === charge.model && option.apiProvider === charge.apiProvider,
  );
  if (
    !route ||
    !upstreamCost ||
    RECORDS_FINISHED_REQUESTS.has(route.apiProvider)
  ) {
    return;
  }
  const row = {
    apiProvider: route.apiProvider,
    modelId: route.id,
    providerModel: route.providerModel,
    httpStatus: 200,
    threadId: context.threadId,
    messageId: context.messageId,
    absorptionReason: context.absorptionReason,
  };
  if (upstreamCost.providerRequests) {
    for (const request of upstreamCost.providerRequests) {
      if (request.billingBasis === "no-charge-evidence") {
        continue;
      }
      await recordAbsorbedProviderCharge(
        {
          ...row,
          providerJobId: request.id,
          httpStatus: request.status ?? 200,
          costUsd: request.usd,
          startedAt:
            request.startedAt === undefined
              ? context.startedAt
              : new Date(request.startedAt),
          costSource: receiptCostSource(request.billingBasis),
          endedBy:
            request.abortReason !== undefined || request.endedBy === "cancelled"
              ? "cancelled"
              : request.endedBy === "body"
                ? "body"
                : "body-error",
        },
        logger,
      );
    }
    return;
  }
  // Venice records a request it reported no cost for itself.
  const reported = upstreamCost.upstreamCostUsd;
  await recordAbsorbedProviderCharge(
    {
      ...row,
      providerJobId:
        charge.providerJob?.providerJobId ??
        charge.providerJob?.providerJobIds?.[0] ??
        null,
      costUsd:
        route.apiProvider === ApiProvider.VENICE_AI
          ? reported
          : reported + upstreamCost.fallbackCostUsd,
      startedAt: context.startedAt,
      costSource: reported > 0 ? "provider-reported" : "catalog-price",
      endedBy: "body",
    },
    logger,
  );
}

/**
 * Book a request that ended before its usage arrived, on a provider that
 * leaves no row for it: what we sent and received at the route's price.
 */
export async function absorbUnfinishedSummary(
  route: ChatModelOption,
  request: {
    stopped: boolean;
    promptTokens: number;
    outputChars: number;
    providerRequestId: string | null;
  },
  context: UnpaidSummaryContext,
  logger: EndpointLogger,
): Promise<void> {
  if (recordsOwnAttempts(route.apiProvider)) {
    return;
  }
  const price = priceProviderCutStep(route, {
    cause: "stream-failed",
    inputTokens: 0,
    outputTokens: 0,
    reportedCostUsd: null,
    streamedOutputChars: request.outputChars,
    promptTokensEstimate: request.promptTokens,
    providerRequestId: request.providerRequestId,
    startedAt: context.startedAt.getTime(),
    threadId: context.threadId,
    messageId: context.messageId,
  });
  await recordAbsorbedProviderCharge(
    {
      apiProvider: route.apiProvider,
      modelId: route.id,
      providerModel: route.providerModel,
      providerJobId: request.providerRequestId,
      httpStatus: 200,
      costUsd: price.costUsd,
      startedAt: context.startedAt,
      costSource: price.costSource,
      endedBy: request.stopped ? "cancelled" : "body-error",
      threadId: context.threadId,
      messageId: context.messageId,
      absorptionReason: context.absorptionReason,
    },
    logger,
  );
}
