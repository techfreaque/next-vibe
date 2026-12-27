import "server-only";

import { isDatabaseClosing } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  CUT_OFF_COST_LATE_RETRY_DELAYS_MS,
  CUT_OFF_COST_RETRY_DELAYS_MS,
  reconcileCutOffStepCost,
} from "../ai-stream/repository/errors/cut-off-cost";
import { FIXTURE_REPLAY_HEADER } from "../ai-stream/testing/fetch-cache";
import { ApiProvider } from "../models/models";

/**
 * Waits of a receipt lookup nothing waits on: the short schedule first, then
 * the late one. OpenRouter writes 45 % of its speech receipts after the short
 * schedule has ended (prod 2026-12-20..26).
 */
const AFTER_DELIVERY_DELAYS_MS: readonly number[] = [
  ...CUT_OFF_COST_RETRY_DELAYS_MS,
  ...CUT_OFF_COST_LATE_RETRY_DELAYS_MS,
];

/** Sleep that ends early once the process closes its database, so the bill is still written. */
async function sleepWhileOpen(ms: number): Promise<void> {
  const until = Date.now() + ms;
  while (!isDatabaseClosing()) {
    const rest = until - Date.now();
    if (rest <= 0) {
      return;
    }
    await new Promise<void>((resolve) => {
      setTimeout(resolve, Math.min(rest, 500));
    });
  }
}

/** Use inline usage when supplied, otherwise ask for the provider's receipt. */
export async function resolveOpenRouterUsageCost({
  reportedCostUsd,
  response,
  generationId,
  apiKey,
  fetchImpl,
  logger,
  providerModel,
  afterDelivery = false,
}: {
  reportedCostUsd?: number | null;
  response: Response;
  generationId?: string;
  apiKey: string;
  fetchImpl: (url: string, init?: RequestInit) => Promise<Response>;
  logger: EndpointLogger;
  providerModel: string;
  /** The media already reached the user: wait as long as the receipt needs. */
  afterDelivery?: boolean;
}): Promise<number | undefined> {
  if (
    typeof reportedCostUsd === "number" &&
    Number.isFinite(reportedCostUsd) &&
    reportedCostUsd >= 0
  ) {
    return reportedCostUsd;
  }

  // Legacy replay fixtures contain the delivered response only. Looking up
  // a receipt would consume the fixture ordinal for the next operation.
  if (response.headers.get(FIXTURE_REPLAY_HEADER) === "true") {
    return undefined;
  }

  const result = await reconcileCutOffStepCost({
    apiProvider: ApiProvider.OPENROUTER,
    generationId: generationId ?? null,
    apiKey,
    fetchImpl,
    production: true,
    ...(afterDelivery && {
      delaysMs: AFTER_DELIVERY_DELAYS_MS,
      sleep: sleepWhileOpen,
    }),
  });
  if (result.kind === "reconciled") {
    return result.costUsd;
  }

  logger.error("[OpenRouter] Delivered media cost could not be verified", {
    reason: result.reason,
    // Keep distinct lookup failures grouped by reason. Media models, receipt
    // ids and individual poll responses describe one occurrence.
    occurrenceEvidence: {
      providerModel,
      generationId: generationId ?? null,
      lastFailure: result.lastFailure,
      responseStatuses: JSON.stringify(result.responseStatuses),
    },
  });
  return undefined;
}
