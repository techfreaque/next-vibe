/**
 * Run a vision description with ONE fallback model.
 *
 * Used by the describe-image / describe-video tools. The resolved model runs
 * first; when it throws (moderation block or any other failure) or returns a
 * refusal / empty / content-filtered answer, the fallback model gets one try.
 * Every refusal and failure is logged with the model id and reason. The caller
 * gets either a real description (and the model that produced it, for
 * billing) or an explicit failure reason, never placeholder text.
 *
 * An attempt has no deadline of our own (AGENTS.md: abort only on real dead
 * connections). It ends on the caller's signal (the user's stop, a drain),
 * the provider's own error or a closed connection; the callers send it over
 * the same no-idle-deadline transport as the chat bridges
 * (waitForProviderResponse). Any of those failures still moves to the
 * fallback model. The former 35 s cap cut live calls: prod 12-17 FbsP/el0e,
 * NanoGPT DeepSeek V4.1 Flash 1214 cut at 35,001 ms on PNG/JPEG uploads.
 */

import "server-only";

import { APICallError, type generateText, RetryError } from "ai";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { isToolCallCancelled } from "next-vibe/execute-tool/tool-cancel";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

import type { FixtureDownloadEvidence } from "../../../media/shared/fixture-download";
import { mediaResponseReceipt } from "../../../media/shared/media-tool-timing";
import {
  extractHeaderRequestId,
  extractLanguageModelRequestId,
} from "../../../media/shared/provider-job-id";
import type { ModelOptionTokenBased } from "../../../models/models";
import {
  endsOnContentRefusal,
  isContentPolicyRefusal,
  isModelFamilyPause,
} from "../../providers/routing/content-refusal-failover";
import {
  activeProviderAccountHold,
  isRouteStalled,
  type ProviderAccountHold,
} from "../../providers/routing/route-stall-breaker";
import { describeProviderTransportError } from "../../providers/wire/stream-transport";
import { AbortReason, isStreamAbort } from "../run-state/constants";
import {
  detectVisionRefusal,
  isModerationError,
  isReasoningOnlyVisionOutput,
  MODEL_PAUSED_REASON,
} from "./vision-refusal";

type VisionGenerateResult = Awaited<ReturnType<typeof generateText>>;

type VisionLogMetadata = { [key: string]: LoggerMetadata };

/**
 * The primary model's failure row, held while the fallback runs so one
 * failover is one log row: recovered (fallback answered) or not.
 */
type PendingPrimaryFailure = {
  message: string;
  metadata: VisionLogMetadata & {
    visionAttempt: Omit<VisionFailureAttempt, "outcome"> &
      VisionLogMetadata & { elapsedMs: number };
  };
  outcome: VisionFailureAttempt["outcome"];
};

type VisionFailureAttempt = {
  apiProvider: string;
  providerModel: string;
  isFallback: boolean;
  outcome: "unusable-output" | "moderation" | "provider-error";
  finishReason?: VisionGenerateResult["finishReason"];
  /** The provider's own finish reason behind an SDK "other" (prod ApIFre89). */
  rawFinishReason?: string;
  outputEmpty?: boolean;
  inputTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  requestId?: string;
  upstreamStatus?: number;
  upstreamRetryable?: boolean;
  sdkAttemptCount?: number;
  providerResponseDate?: string;
  edgeRequestId?: string;
  errorName?: string;
  transportErrorCode?: string;
  failureStage?: "generation" | "description-result";
};

function visionFailureEvidence(
  row: PendingPrimaryFailure,
): Record<string, string | number | undefined> {
  const { visionAttempt } = row.metadata;
  return {
    apiProvider: visionAttempt.apiProvider,
    providerModel: visionAttempt.providerModel,
    requestId: visionAttempt.requestId,
    edgeRequestId: visionAttempt.edgeRequestId,
    upstreamStatus: visionAttempt.upstreamStatus,
    transportErrorCode: visionAttempt.transportErrorCode,
    outcome: row.outcome,
    failureStage: visionAttempt.failureStage,
    finishReason: visionAttempt.finishReason,
    rawFinishReason: visionAttempt.rawFinishReason,
    outputTokens: visionAttempt.outputTokens,
    elapsedMs: visionAttempt.elapsedMs,
  };
}

export type VisionDescribeOutcome<TOption extends ModelOptionTokenBased> =
  | {
      ok: true;
      model: TOption;
      result: VisionGenerateResult;
      text: string;
    }
  | {
      ok: false;
      reason: string;
      creditRefusal?: ErrorResponseType;
      cancelledByUser?: true;
      payloadTooLarge?: true;
      /** Provider receipts for the failed tool result, without the provider message. */
      failedAttempts?: VisionFailureAttempt[];
      /**
       * Every attempt was refused under a provider's content policy (no
       * provider error): the caller names the model and the models that can
       * take the media instead of trying another way.
       */
      contentRefused?: true;
      /** Every attempt met the provider's pause of this model for our account. */
      modelPaused?: true;
    };

/**
 * The caller's run ended because the user stopped it: Stop in the chat (or
 * the incognito run's own cancel request), or a new message that replaced
 * the run. Only Stop via the cancel request counted before, so a
 * describe_image the user ended 1.7 s in another way was logged as a failed
 * vision model (prod 12-10 20:25); the Venice image tool had the same gap.
 */
function isUserStop(
  abort: Error | undefined,
  callerSignal: AbortSignal | undefined,
): boolean {
  // The user's per-call Stop on the describe tool itself (tool-cancel.ts).
  if (isToolCallCancelled(abort, callerSignal)) {
    return true;
  }
  if (!(abort instanceof Error) || !isStreamAbort(abort)) {
    return false;
  }
  return (
    (abort.reason === AbortReason.USER_CANCELLED &&
      (abort.cancelSource === "cancel-request" ||
        abort.cancelSource === "local-request")) ||
    (abort.reason === AbortReason.SUPERSEDED &&
      abort.cancelSource === "replacement")
  );
}

export async function describeWithVisionFallback<
  TOption extends ModelOptionTokenBased,
>(params: {
  model: TOption;
  mediaSource: "inline-upload" | "storage-file" | "remote-url";
  /** Media diagnostics. Never include a path, URL, or media bytes. */
  mediaContext?: {
    remoteHost?: string;
    urlExt?: string | null;
    mimeType?: string;
    inlineAudioBytes?: number;
    inlineVideo?: {
      inputBytes: number;
      submittedBytes: number;
      compacted: boolean;
    };
    /** Still frames of a video: why the video itself was not described. */
    stillFrames?: {
      videoReason: string;
      frameCount: number;
      durationSeconds: number;
    };
  };
  readMediaDownload?: () =>
    | (FixtureDownloadEvidence & { requestedMimeType: string })
    | undefined;
  /**
   * Another route of the SAME model after the routes in `tried` refused or
   * failed (same-model provider failover); null = none. Never another
   * model (Max 2026-12-18, vision-fallback.ts).
   */
  resolveFallback: (tried: readonly TOption[]) => TOption | null;
  checkCredits?: (model: TOption) => Promise<ResponseType<number>>;
  /** The tool call's signal: the user's stop or a drain ends the attempt. */
  callerSignal?: AbortSignal;
  run: (model: TOption, signal?: AbortSignal) => Promise<VisionGenerateResult>;
  logger: EndpointLogger;
  /** Log prefix, e.g. "[DescribeImage]". */
  logTag: string;
  /**
   * The caller tries another way after these models (describe_video: still
   * frames to image vision models). The exhausted row then says so; the
   * caller logs the terminal error if that way fails too.
   */
  continuesWith?: string;
}): Promise<VisionDescribeOutcome<TOption>> {
  const {
    model,
    mediaSource,
    mediaContext,
    readMediaDownload,
    resolveFallback,
    callerSignal,
    run,
    logger,
    logTag,
  } = params;
  const reasons: string[] = [];
  const attemptedModels: string[] = [];
  const triedRoutes: TOption[] = [];
  const failedAttempts: VisionFailureAttempt[] = [];
  let terminalPolicyRefusal = false;
  let pausedAttempts = 0;
  let current: TOption | null = model;
  let isFallback = false;
  let pendingPrimary: PendingPrimaryFailure | undefined;
  const logFailedAttempt = (
    row: PendingPrimaryFailure,
    continuesWith?: string,
  ): void => {
    const metadata = {
      ...row.metadata,
      ...(continuesWith && { continuesWith }),
      occurrenceEvidence: {
        ...visionFailureEvidence(row),
        continuesWith,
        recovered: false,
      },
    };
    const { failureStage, finishReason, rawFinishReason } =
      row.metadata.visionAttempt;
    // Transport failures have their own provider log. An error in a completed
    // response must be recorded here even if another attempt follows.
    if (
      row.outcome === "provider-error" &&
      failureStage === "description-result" &&
      (finishReason === "error" || rawFinishReason === "error")
    ) {
      logger.error(row.message, metadata);
    } else {
      logger.warn(row.message, metadata);
    }
  };

  /**
   * Log the held primary failure. Unrecovered it keeps its own row (the
   * fallback's row and the terminal error follow). Recovered it becomes the
   * one failover row (prod 12-15 3Gq1wV + vuBtrd: a NanoGPT 429 the
   * fallback recovered made two warning groups, neither said it recovered).
   * A provider failure stays an error after a recovery (2026-12-11 rule);
   * a refusal or moderation block stays a warning.
   */
  const flushPrimary = (
    fallbackModel: TOption | null,
    replacement?: { elapsedMs: number; requestId?: string },
    continuesWith?: string,
  ): void => {
    if (!pendingPrimary) {
      return;
    }
    const held = pendingPrimary;
    pendingPrimary = undefined;
    if (!replacement || !fallbackModel) {
      logFailedAttempt(held, continuesWith);
      return;
    }
    const metadata = {
      ...held.metadata,
      recovered: true,
      failover: {
        fallbackModelId: fallbackModel.id,
        fallbackProvider: fallbackModel.apiProvider,
        fallbackProviderModel: fallbackModel.providerModel,
        failedOutcome: held.outcome,
        fallbackElapsedMs: replacement.elapsedMs,
        fallbackRequestId: replacement.requestId,
      },
      occurrenceEvidence: {
        ...visionFailureEvidence(held),
        recovered: true,
        replacementProvider: fallbackModel.apiProvider,
        replacementProviderModel: fallbackModel.providerModel,
        replacementRequestId: replacement.requestId,
      },
    };
    if (held.outcome === "provider-error") {
      logger.error(
        `${logTag} Vision model failed, fallback model answered`,
        metadata,
      );
      return;
    }
    logger.warn(
      `${logTag} Vision model refused, fallback model answered`,
      metadata,
    );
  };

  while (current) {
    if (callerSignal?.aborted) {
      flushPrimary(current);
      return { ok: false, reason: "Vision description cancelled" };
    }
    // Our provider account refuses every request (spend cap or balance hold,
    // route-stall-breaker.ts): the provider wrapper would answer from the
    // recorded refusal. Skip to the fallback model instead of a failed
    // attempt plus a retry warning per image (prod 12-08 JpRS50/O3VCLx).
    const hold: ProviderAccountHold | undefined = isFallback
      ? undefined
      : activeProviderAccountHold(current.apiProvider);
    const holdFallback: TOption | null = hold
      ? resolveFallback([...triedRoutes, current])
      : null;
    if (hold && holdFallback) {
      logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
        source: "vision-describe",
        logTag,
        heldProvider: current.apiProvider,
        holdReason: hold.reason,
        skippedModelId: current.id,
        fallbackModelId: holdFallback.id,
        mediaSource,
      });
      reasons.push(`${current.id}: provider account held (${hold.reason})`);
      attemptedModels.push(current.id);
      triedRoutes.push(current);
      isFallback = true;
      current = holdFallback;
      continue;
    }
    // One route held after an evidenced stall (e.g. NanoGPT 429
    // model_overloaded): skip it like the chat bridge does (bridge-call.ts)
    // instead of paying another 429 before the fallback (prod 12-15 3Gq1wV:
    // the route was held until 16:35:26, DescribeImage still called it).
    const stalledFallback: TOption | null =
      !isFallback && !hold && isRouteStalled(current)
        ? resolveFallback([...triedRoutes, current])
        : null;
    if (stalledFallback) {
      logger.info(`${logTag} Skipping stalled vision route`, {
        stalledModelId: current.id,
        stalledProvider: current.apiProvider,
        fallbackModelId: stalledFallback.id,
        mediaSource,
      });
      reasons.push(`${current.id}: route stalled`);
      attemptedModels.push(current.id);
      triedRoutes.push(current);
      isFallback = true;
      current = stalledFallback;
      continue;
    }
    const gate = await params.checkCredits?.(current);
    if (gate && !gate.success) {
      flushPrimary(current);
      return { ok: false, reason: gate.message, creditRefusal: gate };
    }
    let reason: string;
    const startedAt = Date.now();
    attemptedModels.push(current.id);
    triedRoutes.push(current);
    const attemptRoute = {
      apiProvider: current.apiProvider,
      providerModel: current.providerModel,
      isFallback,
    };
    let failureStage: VisionFailureAttempt["failureStage"] = "generation";
    try {
      const result = await run(current, callerSignal);
      failureStage = "description-result";
      const text = result.text.trim();
      const refusal = detectVisionRefusal(text, result.finishReason);
      const requestId = extractLanguageModelRequestId(
        result.response,
        result.providerMetadata,
      )?.match(/^[a-z0-9_.:-]{1,160}$/i)?.[0];
      if (!refusal) {
        flushPrimary(current, { elapsedMs: Date.now() - startedAt, requestId });
        return { ok: true, model: current, result, text };
      }
      const rawFinishReason =
        result.rawFinishReason?.match(/^[a-z0-9_.:-]{1,64}$/i)?.[0];
      // No text and the provider's own finish reason is "error": the call
      // failed, the model did not decline (prod 2026-12-20 KZx7kLqa:
      // OpenRouter Qwen 3.8 Flash, finishReason other / raw error after
      // 21.8 s, told the user the model "refused to describe this video").
      const providerErrored =
        text.length === 0 &&
        (result.finishReason === "error" || rawFinishReason === "error");
      // A length finish can use the entire output budget without producing
      // visible text. Keep this failure separate from a policy refusal,
      // which must stop media fallback.
      const emptyAtOutputLimit =
        text.length === 0 &&
        (result.finishReason === "length" || rawFinishReason === "length");
      const reasoningOnly = isReasoningOnlyVisionOutput(
        refusal,
        result.usage?.outputTokenDetails?.reasoningTokens,
        result.reasoningText,
      );
      reason = providerErrored
        ? "provider error (empty output, finishReason=error)"
        : refusal;
      const refusedAttempt = {
        ...attemptRoute,
        failureStage,
        finishReason: result.finishReason,
        ...(rawFinishReason !== undefined &&
          rawFinishReason !== result.finishReason && { rawFinishReason }),
        outputEmpty: text.length === 0,
        ...(result.usage && {
          inputTokens: result.usage.inputTokens,
          outputTokens: result.usage.outputTokens,
          reasoningTokens: result.usage.outputTokenDetails?.reasoningTokens,
        }),
        ...mediaResponseReceipt(result.response?.headers),
        ...(requestId ? { requestId } : {}),
      };
      const outcome =
        providerErrored || emptyAtOutputLimit || reasoningOnly
          ? "provider-error"
          : "unusable-output";
      failedAttempts.push({ ...refusedAttempt, outcome });
      terminalPolicyRefusal =
        endsOnContentRefusal(current) &&
        result.finishReason === "content-filter";
      const refusedRow: PendingPrimaryFailure = {
        message:
          outcome === "provider-error"
            ? `${logTag} Vision model failed`
            : `${logTag} Vision model refused`,
        metadata: {
          modelId: current.id,
          mediaSource,
          finishReason: result.finishReason,
          reason,
          ...mediaContext,
          visionAttempt: {
            ...refusedAttempt,
            elapsedMs: Date.now() - startedAt,
            mediaDownload: readMediaDownload?.(),
          },
        },
        outcome,
      };
      flushPrimary(current);
      if (isFallback) {
        logFailedAttempt(refusedRow);
      } else {
        pendingPrimary = refusedRow;
      }
    } catch (error) {
      const cancelled = callerSignal?.aborted === true;
      reason = cancelled
        ? "Vision description cancelled"
        : parseError(error).message;
      const sdkRetryError = RetryError.isInstance(error) ? error : undefined;
      const lastError = sdkRetryError ? sdkRetryError.lastError : error;
      const upstreamError = APICallError.isInstance(lastError)
        ? lastError
        : undefined;
      const { nativeErrorCode, nativeCauseCode } =
        describeProviderTransportError(
          lastError instanceof Error ? lastError : undefined,
        );
      const paused =
        !cancelled &&
        isModelFamilyPause(
          upstreamError?.statusCode,
          upstreamError?.responseBody,
        );
      terminalPolicyRefusal =
        !paused &&
        endsOnContentRefusal(current) &&
        upstreamError !== undefined &&
        isContentPolicyRefusal(upstreamError);
      const moderation =
        !paused && (terminalPolicyRefusal || isModerationError(reason));
      if (paused) {
        pausedAttempts += 1;
        reason = MODEL_PAUSED_REASON;
      } else if (moderation) {
        reason = "blocked by provider content filter";
      }
      const requestId = extractHeaderRequestId(
        upstreamError?.responseHeaders,
      )?.match(/^[a-z0-9_.:-]{1,160}$/i)?.[0];
      const failedAttempt = {
        ...attemptRoute,
        failureStage,
        ...(requestId ? { requestId } : {}),
        upstreamStatus: upstreamError?.statusCode,
        upstreamRetryable: upstreamError?.isRetryable,
        sdkAttemptCount: sdkRetryError?.errors.length,
        transportErrorCode: nativeCauseCode ?? nativeErrorCode ?? undefined,
        ...mediaResponseReceipt(upstreamError?.responseHeaders),
        errorName:
          error instanceof Error &&
          /^[A-Za-z][A-Za-z0-9_]{0,59}$/.test(error.name)
            ? error.name
            : undefined,
      };
      const abort =
        callerSignal?.reason instanceof Error ? callerSignal.reason : undefined;
      const callerAbort =
        cancelled && abort instanceof Error && isStreamAbort(abort)
          ? { abortReason: abort.reason, cancelSource: abort.cancelSource }
          : undefined;
      // Description tools charge on delivery. A typed user Stop with an abort
      // error is a caller outcome on any provider, including a fallback.
      if (
        cancelled &&
        isUserStop(abort, callerSignal) &&
        error instanceof Error &&
        (error.name === "AbortError" || error === abort)
      ) {
        flushPrimary(current);
        logger.info(OperationalOutcome.VISION_DESCRIPTION_USER_CANCELLED, {
          modelId: current.id,
          mediaSource,
          visionAttempt: {
            ...failedAttempt,
            elapsedMs: Date.now() - startedAt,
            endReason: "caller-cancelled",
            ...callerAbort,
          },
        });
        return { ok: false, reason, cancelledByUser: true };
      }
      const failedRow: PendingPrimaryFailure = {
        message: moderation
          ? `${logTag} Vision model refused by provider moderation`
          : `${logTag} Vision model failed`,
        metadata: {
          modelId: current.id,
          visionAttempt: {
            ...failedAttempt,
            elapsedMs: Date.now() - startedAt,
            endReason: cancelled ? "caller-cancelled" : undefined,
            ...callerAbort,
            // Who cancelled when it was not a stream abort (prod 12-14
            // GHz8AF: caller-cancelled after 3.3 s with no stream reason).
            ...(cancelled && !callerAbort && abort
              ? { callerAbortMessage: abort.message.slice(0, 120) }
              : {}),
            mediaDownload: readMediaDownload?.(),
          },
          mediaSource,
          ...mediaContext,
          error: reason,
        },
        outcome: moderation ? "moderation" : "provider-error",
      };
      flushPrimary(current);
      if (cancelled || isFallback) {
        logger.warn(failedRow.message, {
          ...failedRow.metadata,
          occurrenceEvidence: visionFailureEvidence(failedRow),
        });
      } else {
        pendingPrimary = failedRow;
      }
      if (cancelled) {
        return { ok: false, reason };
      }
      failedAttempts.push({ ...failedAttempt, outcome: failedRow.outcome });
    }
    reasons.push(`${current.id}: ${reason}`);
    if (isFallback || terminalPolicyRefusal) {
      break;
    }
    isFallback = true;
    current = resolveFallback(triedRoutes);
  }

  const reason = reasons.join("; ");
  const modelPaused =
    pausedAttempts > 0 && pausedAttempts === failedAttempts.length;
  const payloadTooLarge =
    failedAttempts.length > 0 &&
    failedAttempts.every((attempt) => attempt.upstreamStatus === 413)
      ? true
      : undefined;
  if (
    !params.continuesWith &&
    failedAttempts.length === 1 &&
    pendingPrimary &&
    pendingPrimary.outcome !== "moderation"
  ) {
    // When no fallback ran the attempt is also the terminal outcome. Keep
    // one error with its request ID, including completed but unusable replies.
    logger.error(pendingPrimary.message, {
      ...pendingPrimary.metadata,
      terminal: true,
      occurrenceEvidence: {
        ...visionFailureEvidence(pendingPrimary),
        terminal: true,
      },
    });
    return {
      ok: false,
      reason,
      failedAttempts,
      ...(pendingPrimary.outcome === "unusable-output" && {
        contentRefused: true,
      }),
      ...(modelPaused && { modelPaused }),
      payloadTooLarge,
    };
  }
  // When the primary was the only failed attempt, put the next step on its
  // supplier receipt. Another warning would count the same failure twice.
  const primaryContinuation =
    pendingPrimary?.outcome === "provider-error"
      ? params.continuesWith
      : undefined;
  flushPrimary(null, undefined, primaryContinuation);
  const exhausted = {
    reason,
    mediaSource,
    visionAttempt: { attemptedModels, failedAttempts },
    ...mediaContext,
  };
  const contentRefused =
    terminalPolicyRefusal ||
    (failedAttempts.length > 0 &&
      failedAttempts.every((attempt) => attempt.outcome !== "provider-error"));
  if (params.continuesWith) {
    // A content refusal is answered with the models that can take the media,
    // never continued (Max 2026-12-18): each refusal already has its own
    // row, and a "trying still frames" line would claim a step that never
    // runs (prod 2026-12-19 mEFvJgNRde5s9d3-).
    if (!contentRefused && !primaryContinuation) {
      logger.warn(
        `${logTag} Vision models gave no description, trying ${params.continuesWith}`,
        exhausted,
      );
    }
  } else if (
    failedAttempts.length === 1 &&
    failedAttempts[0]?.outcome === "moderation"
  ) {
    // The moderation receipt above already describes this one failed call.
    // Keep the terminal outcome without counting the same refusal again.
    logger.info(
      `${logTag} Vision description ended after provider moderation`,
      exhausted,
    );
  } else {
    logger.error(`${logTag} No vision model produced a description`, exhausted);
  }
  return {
    ok: false,
    reason,
    failedAttempts,
    ...(contentRefused && { contentRefused }),
    ...(modelPaused && { modelPaused }),
    ...(payloadTooLarge && { payloadTooLarge }),
  };
}
