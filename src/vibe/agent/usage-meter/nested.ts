import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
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

import type { UsageUpstreamCost } from "@/credits/db";
import { CREDIT_VALUE_USD } from "@/products/constants";

import { measureLocalUsage, resolveUsageSource } from "./measurement";
import { isOwnerMetered } from "./policy";
import { AgentUsageMeterRepository } from "./repository";
import type { UsageMeterMetadata } from "./schema";
import type { OwnerUsageRun } from "./stream-meter";

export function getOwnerNestedMeter(
  user: JwtPayloadType,
  context: ToolExecutionContext,
): {
  runId: string;
  actorId: string;
  threadId: string | null;
  messageId: string | null;
  callId: string;
  ownerUsageRun: OwnerUsageRun;
  cronTaskId: string | undefined;
} | null {
  const {
    ownerUsageRun,
    threadId,
    aiMessageId,
    remoteOriginInstanceId,
    remoteHttpDispatch,
    relayReceiver,
  } = context;
  const callId = context.callerToolCallId ?? context.currentToolMessageId;
  if (
    user.isPublic ||
    !ownerUsageRun ||
    ownerUsageRun.actorId !== user.id ||
    !callId ||
    !isOwnerMetered(
      user,
      remoteOriginInstanceId || remoteHttpDispatch || relayReceiver
        ? "inbound-remote"
        : "local",
    )
  ) {
    return null;
  }
  return {
    runId: ownerUsageRun.runId,
    actorId: user.id,
    threadId: threadId ?? null,
    messageId: aiMessageId ?? null,
    callId,
    ownerUsageRun,
    cronTaskId: context.cronTaskId,
  };
}

export async function settleOwnerNestedUsage(params: {
  meter: NonNullable<ReturnType<typeof getOwnerNestedMeter>>;
  feature: string;
  amount: number;
  modelId?: string;
  provider?: string;
  providerRequestId?: string;
  upstreamCost?: UsageUpstreamCost;
  logger: EndpointLogger;
  failureMessage: TranslatedKeyType;
}): Promise<ResponseType<{ metadata: UsageMeterMetadata }>> {
  const { callId, ownerUsageRun, cronTaskId, ...identity } = params.meter;
  const provider = params.provider ?? null;
  const measurement = measureLocalUsage({
    source: resolveUsageSource(provider, null),
    provider,
    providerModel: params.modelId ?? null,
    providerRequestIds: params.providerRequestId
      ? [params.providerRequestId]
      : undefined,
    requestCount: 1,
    upstreamCost: params.upstreamCost,
    listValue: {
      basis: "listed-tariff",
      usd: params.amount * CREDIT_VALUE_USD,
    },
    settlement: "nested",
  });
  try {
    const result = await AgentUsageMeterRepository.record({
      ...identity,
      chargeKey: `tool:${callId}:${params.feature}`,
      feature: params.feature,
      modelId: params.modelId ?? null,
      measurement,
    });
    if (result.inserted) {
      const amount = ownerUsageRun.noteBudgetCharge(measurement, params.amount);
      if (cronTaskId) {
        const { TaskGuard } = await import("next-vibe/tasks/watchdog/guard");
        const { SpendKind } = await import("next-vibe/tasks/watchdog/enum");
        await TaskGuard.afterBilledStep(
          {
            taskId: cronTaskId,
            threadId: identity.threadId,
            kind: SpendKind.TOOL,
            amount,
          },
          params.logger,
        );
      }
    }
    return success({ metadata: result.metadata });
  } catch (error) {
    params.logger.error("[AgentUsage] Could not persist owner tool usage", {
      runId: identity.runId,
      callId,
      feature: params.feature,
      error: parseError(error),
    });
    return fail({
      message: params.failureMessage,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
