import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { reconcileCutOffStepCost } from "../ai-stream/repository/errors/cut-off-cost";
import { FIXTURE_REPLAY_HEADER } from "../ai-stream/testing/fetch-cache";
import { ApiProvider } from "../models/models";

/** Use inline usage when supplied, otherwise ask for the provider's receipt. */
export async function resolveOpenRouterUsageCost({
  reportedCostUsd,
  response,
  generationId,
  apiKey,
  fetchImpl,
  logger,
  providerModel,
}: {
  reportedCostUsd?: number | null;
  response: Response;
  generationId?: string;
  apiKey: string;
  fetchImpl: (url: string, init?: RequestInit) => Promise<Response>;
  logger: EndpointLogger;
  providerModel: string;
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
