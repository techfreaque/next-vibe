import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { recordAbsorbedProviderCharge } from "../../ai-stream/provider-costs/recorder";
import type { ApiProvider } from "../../models/models";
import { parseEdenAiCost } from "./eden-ai";

/** Preserve a final Eden receipt when the media cannot reach settlement. */
export async function recordUndeliveredEdenReceipt(
  receipt: {
    apiProvider: ApiProvider.EDEN_AI_STT | ApiProvider.EDEN_AI_TTS;
    modelId: string;
    providerModel: string;
    providerJobId: string | null;
    httpStatus: number;
    startedAt: Date;
    cost: string | number | null | undefined;
  },
  logger: EndpointLogger,
): Promise<void> {
  const { cost, ...attribution } = receipt;
  const costUsd = parseEdenAiCost(cost);
  if (costUsd === undefined || costUsd === 0) {
    return;
  }
  await recordAbsorbedProviderCharge(
    {
      ...attribution,
      costUsd,
      costSource: "provider-reported",
      endedBy: "body",
      absorptionReason: "nothing-delivered",
    },
    logger,
  );
}
