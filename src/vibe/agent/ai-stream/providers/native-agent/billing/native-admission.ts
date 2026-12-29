import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  finishPacingReservation,
  type PacingRunKey,
} from "../../../../usage-policy/reservations";
import type { StreamLoopParams } from "../../../repository/loop/state";
import { StreamErrorType } from "../../../repository/run-state/constants";
import { hasActiveFixtureReplay } from "../../../testing/fetch-cache";
import {
  checkNativeAdmissionDecision,
  formatNativeQuotaBlockMessage,
  isNativePermissionDenial,
  nativeQuotaProvider,
} from "./native-quota";
import type { NativeMeterReading } from "./native-run-meter";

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
    run: {
      runId: ctx.streamRunId ?? ctx.preGeneratedAssistantMessageId,
      threadId,
    },
    signal: params.streamAbortController.signal,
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
    if (decision.reservation) {
      params.nativePacingReservation = decision.reservation;
    }
    if (params.nativeMeter) {
      params.nativeMeter.claudeAccount = decision.claudeAccount;
    }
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

/** Use the same terminal write from the live meter and the recovered journal. */
export async function finishNativePacingRun(
  params: Omit<PacingRunKey, "source"> & {
    providerModel: string;
    reading: Pick<NativeMeterReading, "requestCount" | "usd"> | null;
    locale: CountryLanguage;
    logger: EndpointLogger;
  },
): Promise<boolean> {
  const { providerModel, reading, locale, logger, ...key } = params;
  const source = nativeQuotaProvider(providerModel);
  if (!source) {
    return true;
  }
  return finishNativePacingReservation(
    { ...key, source },
    reading,
    locale,
    logger,
  );
}

export async function finishNativePacingReservation(
  key: PacingRunKey,
  reading: Pick<NativeMeterReading, "requestCount" | "usd"> | null,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<boolean> {
  const finished = await finishPacingReservation(
    key,
    reading?.requestCount === 0
      ? { kind: "released" }
      : { kind: "settled", valueUsd: reading?.usd ?? null },
    locale,
  );
  if (!finished.success) {
    logger.error("[AI Stream] Could not settle native pacing reservation", {
      runId: key.runId,
      source: key.source,
      error: finished.message,
    });
  }
  return finished.success;
}
