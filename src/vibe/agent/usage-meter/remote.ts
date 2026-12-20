import "server-only";

import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CREDIT_VALUE_USD } from "@/products/constants";

import type { ChatModelOption } from "../ai-stream/models";
import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "../models/constants";
import { meteredBudgetCredits } from "./budget";
import { modelListValue, moneyFromRemoteReceipt } from "./measurement";
import { isOwnerMetered } from "./policy";
import { AgentUsageMeterRepository } from "./repository";
import type { UsageMeterEntry, UsageMeterMetadata } from "./schema";

/** Settle the remote wallet receipt on the owner ledger. The peer owns its debit. */
export async function recordOwnerRemoteUsage(params: {
  user: JwtPayloadType;
  inboundRemoteLoad?: boolean;
  instanceId: string;
  runId: string;
  threadId: string;
  messageId: string | null;
  model: ChatModelOption;
  remoteCredits: number | undefined;
  /** Optional list-price measurement supplied by the executing peer. */
  listValueUsd?: number;
  logger: EndpointLogger;
  failureMessage: TranslatedKeyType;
}): Promise<
  ResponseType<{
    metadata: UsageMeterMetadata;
    budgetCreditsUsed: number;
    inserted: boolean;
  }>
> {
  if (
    params.user.isPublic ||
    !isOwnerMetered(
      params.user,
      params.inboundRemoteLoad ? "inbound-remote" : "outbound-remote",
    )
  ) {
    return fail({
      message: params.failureMessage,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  const { model } = params;
  const actorId = params.user.id;
  const recordedValue = params.listValueUsd;
  const cashCost = moneyFromRemoteReceipt(
    params.remoteCredits,
    CREDIT_VALUE_USD,
  );
  const nominalUsd = modelListValue(
    model,
    {
      inputTokens: DEFAULT_INPUT_TOKENS,
      outputTokens: DEFAULT_OUTPUT_TOKENS,
      cachedInputTokens: 0,
      cacheWriteTokens: 0,
    },
    1,
  );
  const measurement: Omit<UsageMeterEntry, "id"> = {
    source: { kind: "remote-wallet", instanceId: params.instanceId },
    cashCost,
    listValue:
      recordedValue !== undefined &&
      Number.isFinite(recordedValue) &&
      recordedValue >= 0
        ? { basis: "listed-tariff", usd: recordedValue }
        : nominalUsd > 0 &&
            cashCost.basis === "remote-wallet" &&
            cashCost.credits > 0
          ? { basis: "estimated-usage", usd: nominalUsd }
          : { basis: "unavailable" },
    settlement: "remote",
    evidence: {
      provider: model.apiProvider,
      providerModel: model.providerModel,
      upstreamProvider: params.instanceId,
      requestCount: null,
      providerRequestIds: [],
      attempts: [],
      nativeReportedUsd: null,
      quotaShare: null,
    },
  };
  try {
    const result = await AgentUsageMeterRepository.record({
      runId: params.runId,
      actorId,
      threadId: params.threadId,
      messageId: params.messageId,
      chargeKey: "remote-turn",
      feature: model.id,
      modelId: model.id,
      measurement,
    });
    return success({
      metadata: result.metadata,
      inserted: result.inserted,
      budgetCreditsUsed: meteredBudgetCredits(
        measurement,
        params.remoteCredits ?? 0,
      ),
    });
  } catch (error) {
    params.logger.error("[Relay] Could not persist owner remote usage", {
      runId: params.runId,
      instanceId: params.instanceId,
      error: parseError(error),
    });
    return fail({
      message: params.failureMessage,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
