/**
 * An error the provider sent inside the answer stream: what failed, on which
 * route and how far the answer was. Written to the error log once, and kept on
 * the turn for the error card (errors.ts).
 */

import "server-only";

import type { TextStreamPart, ToolSet } from "ai";
import { APICallError, RetryError } from "ai";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import {
  activeProviderAccountHold,
  activeProviderFamilyHold,
  activeProviderModelHold,
} from "../../providers/routing/route-stall-breaker";
import {
  isProviderFailureLogged,
  isProviderRequestFailureLogged,
} from "../../providers/wire/provider-failure-receipt";
import { rememberAnnouncedImageLimit } from "../context/media-limits";
import {
  isContextOverflowText,
  summarizePromptImages,
  summarizePromptSize,
  summarizePromptToolHistory,
} from "../loop/prompt-size";
import type { SentPrompt, StreamLoopParams } from "../loop/state";
import { isLoggedUncensoredRouteFilter } from "../model-choice/route-refusal-failover";
import { findUnansweredToolCalls } from "../tools/tool-pairing";
import { upstreamConnectionCodes, upstreamHttpAttempt } from "./error-utils";
import {
  explicitUpstreamHttpStatus,
  isProviderScriptCrash,
  providerErrorTranslationKey,
} from "./provider-error-key";
import { isTransientErrorText } from "./transient";

/**
 * Names every JavaScript object carries. A server that looks prompt words up
 * in a plain object finds a function under them and crashes, so the log says
 * which ones the prompt held. Only these fixed names, never other text.
 */
function objectMemberNamesIn(messages: SentPrompt["messages"]): string[] {
  const words = new Set(
    JSON.stringify(messages).toLowerCase().match(/\w+/g) ?? [],
  );
  return Object.getOwnPropertyNames(Object.prototype).filter((name) =>
    words.has(name.toLowerCase()),
  );
}

type ErrorPart = Extract<TextStreamPart<ToolSet>, { type: "error" }>;

/**
 * Returns the provider's HTTP failure behind the part, if there was one.
 * `streamFailureRecorded`: the provider wrapper already logged this failure.
 */
export function reportProviderErrorPart(
  p: StreamLoopParams,
  part: ErrorPart,
  prompt: SentPrompt,
  streamFailureRecorded: boolean,
): APICallError | RetryError | null {
  const { ctx, logger, model, threadId } = p;
  const rawError = part.error;
  // After the SDK's own request retries the part is a RetryError whose
  // message only names the last error's class ("Last error:
  // AI_APICallError: <none>", prod 2026-11-27 Uncensored LM): read the
  // status and body from that last APICallError.
  const retryError = RetryError.isInstance(rawError) ? rawError : null;
  const retriedLastError = retryError?.lastError;
  const upstreamError = APICallError.isInstance(rawError)
    ? rawError
    : APICallError.isInstance(retriedLastError)
      ? retriedLastError
      : null;
  // The AI SDK often surfaces only the human-readable `message`, burying the
  // HTTP status and the provider's own error-type (e.g. OpenRouter's
  // `{ code: 502, metadata: { error_type: "provider_unavailable" } }`) in
  // sibling fields. Fold the structured fields into the text so the
  // transient classifier below sees the `502` / `provider_unavailable`
  // signal and treats the outage as the transient upstream failure it is.
  const errorText = upstreamError
    ? [
        retriedLastError === upstreamError && rawError instanceof Error
          ? rawError.message
          : "",
        upstreamError.message,
        upstreamError.statusCode === undefined
          ? ""
          : `HTTP ${upstreamError.statusCode}`,
        typeof upstreamError.responseBody === "string"
          ? upstreamError.responseBody
          : "",
      ]
        .filter(Boolean)
        .join(" ")
    : rawError instanceof Error
      ? rawError.message
      : rawError !== undefined && rawError !== null
        ? JSON.stringify(rawError)
        : "unknown";
  // Keep transient upstream failures identifiable for routing and triage.
  const transient = isTransientErrorText(errorText);
  const lastHttpAttempt = upstreamError
    ? upstreamHttpAttempt(upstreamError)
    : null;
  const failureDetail = p.timing?.latestProviderFailure();
  const upstreamReason = providerErrorTranslationKey(
    errorText,
    upstreamError?.statusCode ?? explicitUpstreamHttpStatus(errorText),
    {
      ...failureDetail,
      code: failureDetail?.code ?? lastHttpAttempt?.code?.toString(),
    },
  );
  // The route named its image cap in the rejection: later requests of
  // this process keep the newest images within it (context/media-limits).
  const announcedImageCap =
    upstreamReason === "errors.tooManyImages"
      ? rememberAnnouncedImageLimit(p.modelConfig, errorText)
      : null;
  const failedHttpAttempts = retryError?.errors
    .slice(-5)
    .filter((attempt) => APICallError.isInstance(attempt))
    .map(upstreamHttpAttempt);
  const promptImages = summarizePromptImages(prompt.messages);
  const providerRequestId =
    ctx.activeProviderRequestId ?? lastHttpAttempt?.providerRequestId ?? null;
  // Mid-stream error parts are NOT retried (the AI SDK's maxRetries only
  // covers the initial request) - the turn ends with an error bubble.
  // Record which upstream served it and how far the stream got so an
  // idle-timeout / outage is attributable to the provider at a glance.
  const errorMeta = {
    error: errorText,
    promptToolHistory: summarizePromptToolHistory(prompt.messages),
    // Which call lacked a result (ids/names only, never tool input).
    unansweredToolCalls: findUnansweredToolCalls(prompt.messages)
      .slice(0, 5)
      .map(({ toolCallId, toolName, closedBy }) => ({
        toolCallId,
        toolName,
        closedBy,
      })),
    promptStep: prompt.step,
    providerStepEvidence: {
      sawVisibleText: ctx.stepHasAnswerText,
      waitingToolResults: ctx.pendingToolMessages.size,
      providerRequestCount: ctx.providerJobIds.length,
      failedHttpAttempts,
      attemptMs: p.timing?.stepAttemptMs(),
      upstreamConnectionCodes: upstreamConnectionCodes(upstreamError),
      upstreamFailureStage: !upstreamError
        ? "stream-part"
        : upstreamError.statusCode === undefined
          ? "before-http-response"
          : upstreamError.statusCode >= 200 && upstreamError.statusCode < 300
            ? "response-body"
            : "http-rejection",
      maxOutputTokens: ctx.creditBudgetOutputTokens,
      stepElapsedMs:
        ctx.stepPricingStartedAt === undefined
          ? null
          : Date.now() - ctx.stepPricingStartedAt,
      imageInputs: promptImages.samples,
      requestSize:
        upstreamError?.statusCode === 413 ||
        upstreamReason === "errors.providerRequestTooLarge"
          ? {
              ...summarizePromptSize(prompt.system, prompt.messages),
            }
          : undefined,
    },
    initialPromptToolHistory:
      prompt.step > 0 ? summarizePromptToolHistory(p.messages) : undefined,
    upstreamStatus: upstreamError?.statusCode,
    upstreamErrorCode: lastHttpAttempt?.code,
    providerScriptCrash: isProviderScriptCrash(
      errorText,
      upstreamError?.statusCode,
    )
      ? {
          lastMessage: objectMemberNamesIn(prompt.messages.slice(-1)).join(","),
          prompt: objectMemberNamesIn(prompt.messages).join(","),
        }
      : undefined,
    upstreamCauseName:
      upstreamError?.cause instanceof Error ? upstreamError.cause.name : null,
    upstreamContentType: upstreamError?.responseHeaders?.["content-type"],
    upstreamResponseBytes: upstreamError?.responseBody?.length,
    completedTokenSteps: ctx.tokenStepCount,
    providerRequestId,
    occurrenceEvidence: {
      runId: ctx.streamRunId ?? null,
      providerRequestId,
      providerModel: p.modelConfig.providerModel,
      upstreamCode: failureDetail?.code ?? lastHttpAttempt?.code ?? null,
      upstreamStatus:
        failureDetail?.upstreamStatus ?? upstreamError?.statusCode ?? null,
      errorKey: upstreamReason,
      stepIndex: prompt.step,
    },
    errorPartPhase: ctx.stepHasAnswerText
      ? "after-answer-text"
      : ctx.currentAssistantContent.length > 0
        ? "after-reasoning-or-partial-content"
        : "before-output",
    upstreamReason,
    model,
    apiProvider: p.modelConfig.apiProvider,
    providerModel: p.modelConfig.providerModel,
    offeredToolCount: Object.keys(p.tools ?? {}).length,
    promptImageCount: promptImages.count,
    announcedImageCap,
    promptImageUrlCount: promptImages.urlCount,
    threadId,
    // Who the failure hit: the error-log day rows count affected users
    // and leads from these ids (this row is often the event's only one).
    userId: p.userId ?? null,
    leadId: p.user.leadId,
    transient,
    retried: retryError !== null && retryError.errors.length > 1,
    requestAttempts: retryError?.errors.length,
    retryTermination: retryError?.reason,
    elapsedMs:
      ctx.requestStartTime === null ? null : Date.now() - ctx.requestStartTime,
    partialOutputChars: ctx.currentAssistantContent.length,
  };
  ctx.lastProviderErrorText = errorText;
  ctx.lastProviderErrorKey = upstreamReason;
  ctx.lastProviderErrorRecorded = false;
  const modelHold = lastHttpAttempt?.code
    ? activeProviderModelHold(
        p.modelConfig.apiProvider,
        p.modelConfig.providerModel,
      )
    : null;
  if (
    streamFailureRecorded ||
    isProviderFailureLogged(upstreamError) ||
    (!upstreamError &&
      isProviderRequestFailureLogged(errorMeta.providerRequestId)) ||
    (modelHold && modelHold.code === lastHttpAttempt?.code)
  ) {
    ctx.lastProviderErrorRecorded = true;
    // The wrapper recorded the terminal SSE request or the HTTP refusal.
    // For a held route, the matching refusal code identifies the episode
    // for which the wrapper already wrote the error.
    logger.info(
      "[AI Stream] Provider error part already logged by the provider",
      errorMeta,
    );
  } else if (transient) {
    ctx.lastProviderErrorRecorded = true;
    logger.error(
      "[AI Stream] Provider emitted transient error part",
      errorMeta,
    );
  } else if (
    upstreamReason === "errors.contentFiltered" &&
    errorMeta.errorPartPhase === "before-output" &&
    ctx.tokenStepCount === 0
  ) {
    // A content refusal before any output: StreamErrorHandler counts it
    // (UNBILLED_CONTENT_FILTER_REFUSAL) and shows the content-filter
    // bubble; this line keeps the provider detail next to it.
    logger.info(
      "[AI Stream] Provider refused the request under its content rules",
      errorMeta,
    );
  } else if (
    upstreamReason === "errors.contentFiltered" &&
    errorMeta.errorPartPhase === "before-output" &&
    isLoggedUncensoredRouteFilter(p.modelConfig)
  ) {
    // A safety filter on an uncensored model's route after earlier steps
    // of the turn (prod 2026-12-17 IDDepH8IVg_TdrDO: NanoGPT DealignAI
    // Qwen4, step 2 after a tool call): the refusal failover logged the
    // ERROR per provider and route and sent the request to the next route
    // if the model has one; this line keeps the turn's detail next to it.
    logger.info("[AI Stream] Provider filtered an uncensored route", errorMeta);
  } else if (
    errorMeta.errorPartPhase === "before-output" &&
    ctx.tokenStepCount === 0 &&
    (activeProviderAccountHold(p.modelConfig.apiProvider) ||
      activeProviderFamilyHold(
        p.modelConfig.apiProvider,
        p.modelConfig.providerModel,
      ))
  ) {
    // Our provider account refuses every request (spend cap, balance) or
    // this model's family (paused until a stated time): the provider
    // wrapper and the route-refusal failover logged the failure and hold
    // the route; StreamErrorHandler shows the unbilled "unavailable" /
    // "paused until" bubble.
    logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
      source: "chat-error-part",
      ...errorMeta,
    });
  } else {
    ctx.lastProviderErrorRecorded = true;
    logger.error("[AI Stream] Provider emitted error part", errorMeta);
  }
  // A context-length overflow names only the total: log where the
  // characters are (per role / part type, largest parts) so an inlined
  // payload (e.g. media as base64 text) is identifiable from the log.
  if (isContextOverflowText(errorText)) {
    const promptSize = summarizePromptSize(prompt.system, prompt.messages);
    logger.error("[AI Stream] Context overflow: prompt size breakdown", {
      model,
      apiProvider: p.modelConfig.apiProvider,
      providerModel: p.modelConfig.providerModel,
      contextWindow: p.modelConfig.contextWindow,
      threadId,
      ...promptSize,
      streamFailureEvidence: {
        ...promptSize.streamFailureEvidence,
        estimatedInputTokens: ctx.estimatedInputTokens,
        upstreamStatus: upstreamError?.statusCode ?? null,
        requestAttempts: retryError?.errors.length ?? null,
        forwardedOutput: ctx.stepHasAnswerText,
      },
    });
  }
  return upstreamError ? (retryError ?? upstreamError) : null;
}
