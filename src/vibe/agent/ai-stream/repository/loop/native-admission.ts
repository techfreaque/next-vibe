import "server-only";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";

import { hasActiveFixtureReplay } from "../../testing/fetch-cache";
import { StreamErrorType } from "../core/constants";
import {
  checkNativeAdmissionDecision,
  formatNativeQuotaBlockMessage,
  isNativePermissionDenial,
} from "../core/native-quota";
import type { StreamLoopParams } from "./state";

/** Check admission before the CLI starts or the wallet takes a hold. */
export async function checkNativeTurnAdmission(
  params: StreamLoopParams,
): Promise<ErrorResponseType | null> {
  const { modelConfig, ctx, threadId, user, locale, logger } = params;
  // Replay launches no CLI: the host's own quota must not fail a fixture test.
  if (await hasActiveFixtureReplay(params.toolExecutionContext)) {
    return null;
  }
  const result = await checkNativeAdmissionDecision({
    providerModel: modelConfig.providerModel,
    user,
    locale,
    rootFolderId: params.toolExecutionContext.rootFolderId,
    toolExecutionContext: params.toolExecutionContext,
  });
  if (!result.success) {
    await ctx.dbWriter.emitErrorMessage({
      threadId,
      user,
      content: result.message,
      error: result,
      errorType: StreamErrorType.STREAM_ERROR,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
    });
    return result;
  }
  const decision = result.data;
  if (!decision.block) {
    if (decision.maxValueUsd !== null) {
      params.toolExecutionContext.nativeMaxValueUsd = decision.maxValueUsd;
    }
    return null;
  }
  const blocked = decision.block;
  logger.info("[AI Stream] Native agent admission blocked by usage policy", {
    model: modelConfig.id,
    threadId,
    quotaProvider: blocked.provider,
    reason: blocked.reason,
    window: blocked.window,
    usedPercent: blocked.usedPercent,
    targetPercent: blocked.targetPercent,
    reservePercent: blocked.reservePercent,
    resetsAt: blocked.resetsAt,
    overrideMode: blocked.override?.mode ?? null,
    overrideExpiresAt: blocked.override?.expiresAt ?? null,
  });
  const message = formatNativeQuotaBlockMessage(
    blocked,
    modelConfig.name,
    locale,
  );
  const error = fail({
    message,
    errorType: isNativePermissionDenial(blocked.reason)
      ? ErrorResponseTypes.FORBIDDEN
      : ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  await ctx.dbWriter.emitErrorMessage({
    threadId,
    user,
    content: message,
    error,
    errorType: StreamErrorType.STREAM_ERROR,
    parentId: ctx.lastParentId,
    sequenceId: ctx.lastSequenceId,
  });
  return error;
}
