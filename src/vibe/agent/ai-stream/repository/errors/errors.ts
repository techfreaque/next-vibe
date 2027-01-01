/**
 * AI Stream errors — every stream-error path in one place: the no-dbWriter
 * ErrorRouter, setup/stream-creation error emitters, the mid-stream error
 * catch handler, and the graceful abort handler.
 */

import "server-only";

import {
  APICallError,
  type JSONValue,
  NoOutputGeneratedError,
  RetryError,
} from "ai";
import { and, DrizzleQueryError, eq } from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, trackPendingDbWork } from "next-vibe/database";
import {
  databaseFailureDiagnostics,
  databaseFailureName,
} from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { OccurrenceEvidence } from "next-vibe/logger/error-monitor/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { REQUEST_ID_HEADER_NAME } from "next-vibe/logger/with-log-context";
import type { AnyEndpointEventEnvelope } from "next-vibe/realtime/core/structured-events";

import type { UsageUpstreamCost } from "@/credits/db";
import { reportProviderCreditsExhausted } from "@/finance/provider-exhausted";

import { DefaultFolderId } from "../../../../core/execution-context";
import { chatMessages, type MessageMetadata } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import {
  creditRefusalAuthor,
  creditRefusalIsPrivate,
} from "../../../chat/threads/[threadId]/messages/credit-refusal";
import {
  createCreditRefusalEmitter,
  createMessagesEmitter,
} from "../../../chat/threads/[threadId]/messages/emitter";
import { closeOpenReasoning } from "../../../chat/threads/[threadId]/messages/reasoning-content";
import { MessagesRepository } from "../../../chat/threads/[threadId]/messages/repository";
import { ApiProvider } from "../../../models/models";
import {
  type ChatModelId,
  type ChatModelOption,
  getChatModelById,
} from "../../models";
import {
  activeProviderAccountHold,
  recordRouteStall,
} from "../../providers/routing/route-stall-breaker";
import { publicFailureReason } from "../../providers/wire/provider-failure-detail";
import { isProviderFailureLogged } from "../../providers/wire/provider-failure-receipt";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamT, AiStreamTranslationKey } from "../../stream/i18n";
import type { MeasuredUsage } from "../billing/run-meter";
import {
  billsUpstreamCost,
  chargeCutOffStep,
  type CutOffStepEstimate,
  estimateCutOffStepCost,
} from "../billing/token-accumulator";
import { cutOffPrompt } from "../loop/cut-off-prompt";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";
import { settleInterruptedToolMessages } from "../messages/db-writer/tools";
import type { MessageDbWriter } from "../messages/message-db-writer";
import {
  activeFamilyHoldForModel,
  activeModelHoldForModel,
  hostContentRefusalMessage,
  modelDownMessage,
  modelFamilyPausedMessage,
} from "../model-choice/route-refusal-failover";
import {
  AbortReason,
  cutOffFinish,
  isProviderTimeoutAbort,
  isReplaced,
  isStreamAbort,
  type StreamAbortError,
  StreamErrorType,
} from "../run-state/constants";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import { clearStreamingState } from "../run-state/stream";
import type { TurnTiming } from "../timing/turn-timing";
import type { ProviderFailureDetail } from "../timing/turn-timing-schema";
import { abortInterruptionMessage } from "./abort-message";
import {
  CUT_OFF_COST_LATE_RETRY_DELAYS_MS,
  type CutOffCostResult,
  type CutOffCostUnavailableReason,
  reconcileCutOffStepCost,
  sleepWhileOpen,
} from "./cut-off-cost";
import {
  serializeError,
  upstreamDisconnectCode,
  upstreamHttpAttempt,
} from "./error-utils";
import { failureText } from "./failure-text";
import {
  explicitUpstreamHttpStatus,
  isProviderTermsRefusalText,
  providerErrorTranslationKey,
} from "./provider-error-key";

/**
 * ErrorRouter — the one no-dbWriter error-emit path.
 *
 * Pre- and post-stream error surfaces (setup failures, outer-catch stream
 * creation failures) have no ToolExecutionContextImpl / dbWriter yet, so they persist via
 * MessagesRepository + emit one `message-created` ERROR directly. This collapses
 * that duplicated persist+emit into a single routine with one decision tree:
 *   - never persist for incognito threads (WS-only — client stores it),
 *   - never persist credit errors (transient validation, not thread state),
 *   - emit without a DB write if setup has not created the thread yet,
 *   - always WS-emit so every client sees the error.
 *
 * Mid-stream errors (which DO have a dbWriter) go through StreamErrorHandler and
 * are out of scope here.
 */
class ErrorRouter {
  /**
   * Persist (when eligible) and WS-emit a single ERROR message to a thread.
   * Best-effort: a DB or emit failure is logged, never thrown.
   */
  static async route(params: {
    threadId: string;
    parentId: string | null;
    content: string;
    errorType: string;
    stage: "setup" | "stream-creation";
    streamError?: MessageMetadata["streamError"];
    rootFolderId: DefaultFolderId;
    user: JwtPayloadType;
    /** True only for authenticated users whose thread row may already exist. */
    persist: boolean;
    logger: EndpointLogger;
    cronTaskId?: string;
    cronCreditReason?: string;
    observePublish?: (
      event: string,
      envelope: AnyEndpointEventEnvelope,
    ) => void;
  }): Promise<void> {
    const {
      threadId,
      parentId,
      content,
      errorType,
      rootFolderId,
      user,
      persist,
      logger,
    } = params;
    // The same failure again right below its own card (a voice call sending
    // several clips into one broken route, a retry burst) keeps ONE card: the
    // thread stays a single linear error instead of a stack of identical ones.
    const repeated =
      persist && parentId
        ? await findRepeatedErrorRow(
            threadId,
            parentId,
            content,
            errorType,
            logger,
          )
        : null;
    const errorMessageId = repeated?.id ?? crypto.randomUUID();
    logger.info(
      repeated
        ? "AI stream error repeated, existing bubble kept"
        : "AI stream error bubble created",
      {
        errorMessageId,
        threadId,
        parentId,
        streamErrorType: errorType,
        stage: params.stage,
        rootFolderId,
        willPersist: persist,
        ...(params.cronTaskId ? { cronTaskId: params.cronTaskId } : {}),
        ...(params.cronCreditReason
          ? { creditRefusalReason: params.cronCreditReason }
          : {}),
      },
    );
    try {
      if (persist && !repeated) {
        try {
          await MessagesRepository.createErrorMessage({
            messageId: errorMessageId,
            threadId,
            content,
            errorType,
            parentId,
            user,
            sequenceId: null,
            streamError: params.streamError,
            logger,
          });
        } catch (dbErr) {
          // Thread may not exist in DB yet (new thread, failed before creation).
          // Still emit via WS so the client can display the error.
          logger.debug(
            "[AiStream] Could not persist error message to DB (thread may not exist yet)",
            {
              threadId,
              error: dbErr instanceof Error ? dbErr.message : String(dbErr),
            },
          );
        }
      }
      const privateCreditRefusal =
        creditRefusalIsPrivate(rootFolderId) &&
        errorType === String(ErrorResponseTypes.PAYMENT_REQUIRED.errorCode);
      const routing = { threadId, rootFolderId };
      const emit = privateCreditRefusal
        ? createCreditRefusalEmitter(logger, user, routing)
        : createMessagesEmitter(logger, user, routing, {
            observePublish: params.observePublish
              ? (event, envelope): undefined => {
                  params.observePublish?.(event, envelope);
                  return undefined;
                }
              : undefined,
          });
      emit("message-created", {
        responseData: {
          streamingState: ThreadStreamingState.IDLE,
          messages: [
            buildSseMessageRow({
              id: errorMessageId,
              threadId,
              role: ChatMessageRole.ERROR,
              content,
              parentId: repeated ? repeated.parentId : parentId,
              authorId: privateCreditRefusal
                ? creditRefusalAuthor(user)
                : (user.id ?? null),
              errorType,
              metadata: {
                ...(params.streamError && { streamError: params.streamError }),
                // No server row: a new message must not name it as its parent.
                ...(!persist && { isLocalOnly: true }),
              },
              ...(repeated ? { createdAt: repeated.createdAt } : {}),
            }),
          ],
        },
      });
    } catch (emitErr) {
      logger.warn("[AiStream] Failed to emit error message to thread", {
        threadId,
        parentId,
        error: emitErr instanceof Error ? emitErr.message : String(emitErr),
        cause:
          emitErr instanceof Error && emitErr.cause instanceof Error
            ? emitErr.cause.message
            : undefined,
      });
    }
  }
}
/**
 * The parent is already an ERROR card with this exact failure: return it so
 * the caller re-emits it instead of stacking an identical sibling below.
 */
async function findRepeatedErrorRow(
  threadId: string,
  parentId: string,
  content: string,
  errorType: string,
  logger: EndpointLogger,
): Promise<{ id: string; parentId: string | null; createdAt: Date } | null> {
  try {
    const [parent] = await db
      .select({
        id: chatMessages.id,
        parentId: chatMessages.parentId,
        createdAt: chatMessages.createdAt,
        role: chatMessages.role,
        content: chatMessages.content,
        errorType: chatMessages.errorType,
      })
      .from(chatMessages)
      .where(
        and(eq(chatMessages.id, parentId), eq(chatMessages.threadId, threadId)),
      )
      .limit(1);
    return parent &&
      parent.role === ChatMessageRole.ERROR &&
      parent.content === content &&
      parent.errorType === errorType
      ? {
          id: parent.id,
          parentId: parent.parentId,
          createdAt: parent.createdAt,
        }
      : null;
  } catch (error) {
    // Lookup only decides de-duplication: a failure falls back to a new card.
    logger.warn("[AiStream] Repeated-error lookup failed", {
      threadId,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

/**
 * Emit a setup-phase failure to the chat thread. Setup failures (insufficient
 * credits, bad model, …) should surface as error bubbles, not silently fail.
 * Persists for non-incognito, non-credit-error authenticated threads; always
 * WS-emits via the ErrorRouter. Callers report the failure before emitting
 * the card. Best-effort.
 */
export async function emitSetupError(params: {
  setupResult: ErrorResponseType;
  data: AiStreamPostRequestOutput;
  user: JwtPayloadType;
  logger: EndpointLogger;
  cronTaskId?: string;
  threadUncreated?: boolean;
  requestHeaders?: Headers;
  /**
   * The request was answered before this failure, so the card is all the user
   * gets: it is kept, below the last message the turn wrote.
   */
  acceptedTip?: string;
  observePublish?: (event: string, envelope: AnyEndpointEventEnvelope) => void;
}): Promise<void> {
  const { setupResult, data, user, logger, cronTaskId } = params;
  const threadId = data.threadId;
  const isAnswered = params.acceptedTip !== undefined;
  if (!threadId || (user.isPublic && !isAnswered)) {
    return;
  }
  // A recording the speech provider could not use (too short, rejected
  // audio) is about that clip, not thread state: the sender shows it from the
  // HTTP answer (a voice call drops it silently) and the thread gets no card.
  const isRecordingRefusal =
    !isAnswered &&
    !!data.audioInput?.file &&
    (setupResult.errorType?.errorKey ===
      ErrorResponseTypes.VALIDATION_ERROR.errorKey ||
      setupResult.errorType?.errorKey ===
        ErrorResponseTypes.BAD_REQUEST.errorKey);
  if (isRecordingRefusal) {
    logger.debug("[AiStream] Recording refusal: no thread error card", {
      threadId,
      errorKey: setupResult.errorType?.errorKey,
    });
    return;
  }
  // A refused decision ran nothing and its card stays open. A stored message
  // would take the card's place in the branch, also after a reload.
  if (!isAnswered && data.toolConfirmations?.length) {
    logger.debug("[AiStream] Refused decision: no thread error card", {
      threadId,
      errorKey: setupResult.errorType?.errorKey,
    });
    return;
  }
  const isIncognito = data.rootFolderId === DefaultFolderId.INCOGNITO;
  // A credit refusal (FORBIDDEN / PAYMENT_REQUIRED) that the request itself
  // answers is not stored: the composer shows it with its recovery actions.
  const isPaymentRequired =
    setupResult.errorType?.errorCode ===
    ErrorResponseTypes.PAYMENT_REQUIRED.errorCode;
  const isCreditError =
    isPaymentRequired ||
    setupResult.errorType?.errorCode === ErrorResponseTypes.FORBIDDEN.errorCode;
  const requestId = params.requestHeaders?.get(REQUEST_ID_HEADER_NAME);
  const streamError =
    requestId && /^[A-Za-z0-9_-]{8,64}$/.test(requestId)
      ? {
          key: setupResult.errorType.errorKey,
          status: setupResult.errorType.errorCode,
          reportedSetupRequestId: requestId,
        }
      : undefined;
  await ErrorRouter.route({
    threadId,
    stage: "setup",
    streamError,
    // Chain as child of the previous branch tip. Do NOT use userMessageId — the
    // user message is not persisted yet at setup time (invalid parent FK).
    parentId: params.acceptedTip ?? (data.parentMessageId || null),
    content: serializeError(setupResult),
    errorType: setupResult.errorType
      ? `${setupResult.errorType.errorCode}`
      : "SETUP_ERROR",
    rootFolderId: data.rootFolderId,
    user,
    persist:
      !isIncognito &&
      (isAnswered || (!isCreditError && !params.threadUncreated)),
    logger,
    cronTaskId,
    cronCreditReason:
      cronTaskId && isPaymentRequired ? setupResult.message : undefined,
    observePublish: params.observePublish,
  });
}

/**
 * Emit an outer-catch stream-creation failure to the thread so the user always
 * sees what went wrong. Chains as child of the last written message so it never
 * creates a sibling branch. Persists for non-incognito authenticated threads;
 * always WS-emits. Best-effort.
 */
export async function emitStreamCreationError(params: {
  errorThreadId: string | undefined;
  errorParentId: string | null;
  data: AiStreamPostRequestOutput;
  user: JwtPayloadType;
  userId: string | undefined;
  isIncognito: boolean;
  aiStreamT: AiStreamT;
  logger: EndpointLogger;
}): Promise<void> {
  const {
    errorThreadId,
    errorParentId,
    data,
    user,
    userId,
    isIncognito,
    aiStreamT,
    logger,
  } = params;
  if (!errorThreadId) {
    return;
  }
  await ErrorRouter.route({
    threadId: errorThreadId,
    stage: "stream-creation",
    parentId: errorParentId,
    content: aiStreamT("route.errors.streamCreationFailed"),
    errorType: StreamErrorType.STREAM_ERROR,
    rootFolderId: data.rootFolderId,
    user,
    persist: !isIncognito && Boolean(userId),
    logger,
  });
}
/**
 * StreamErrorCatchHandler - Handles errors during stream execution
 */

export class StreamErrorCatchHandler {
  /**
   * Handle errors caught during stream execution
   */
  static async handleError(params: {
    error: Error | JSONValue;
    ctx: ToolExecutionContextImpl;
    model: ChatModelId;
    modelConfig: Pick<ChatModelOption, "apiProvider" | "providerModel"> &
      Partial<Pick<ChatModelOption, "id">>;
    threadId: string;
    user: JwtPayloadType;
    logger: EndpointLogger;
    t: AiStreamT;
  }): Promise<void> {
    const { error, ctx, model, threadId, user, logger, t } = params;

    // Note: Abort errors are handled in loop/stream-parts.ts.
    // This handler only receives non-abort errors.

    try {
      if (
        error instanceof Error &&
        isStreamAbort(error) &&
        error.reason === AbortReason.STREAM_TIMEOUT
      ) {
        await TimeoutErrorHandler.handleTimeout({
          model,
          threadId,
          user,
          completedAnswer: ctx.sdkEndLoop.hasCompletedAnswer(),
          lastParentId: ctx.lastParentId,
          lastSequenceId: ctx.lastSequenceId,
          dbWriter: ctx.dbWriter,
          logger,
          t,
        });
      } else {
        await StreamErrorHandler.handleStreamError({
          error,
          model,
          modelConfig: params.modelConfig,
          providerErrorText: ctx.lastProviderErrorText,
          providerFailure: ctx.turnTiming?.latestProviderFailure(),
          completedAnswer: ctx.sdkEndLoop.hasCompletedAnswer(),
          streamFailureEvidence: {
            streamRunId: ctx.streamRunId ?? null,
            providerRequestIds: ctx.providerJobIds.filter((id) =>
              /^[a-z0-9_.:-]{1,128}$/i.test(id),
            ),
            streamedChars: ctx.currentAssistantContent.length,
            completedSteps: ctx.tokenStepCount,
            finishFailure: ctx.providerFailureFinishReason,
            bodyReadFailure: ctx.turnTiming?.latestBodyReadFailure(),
          },
          threadId,
          user,
          lastParentId: ctx.lastParentId,
          lastSequenceId: ctx.lastSequenceId,
          dbWriter: ctx.dbWriter,
          logger,
          t,
        });
      }
    } catch (emitErr) {
      // Error message emission failed (e.g. DB write error).
      // SSE was already enqueued before the DB write, so the client likely
      // saw the error. Log and continue so cleanup always runs.
      logger.error(
        "[AI Stream] Failed to emit error message during error handling",
        {
          ...(emitErr instanceof DrizzleQueryError
            ? { databaseFailure: databaseFailureDiagnostics(emitErr) }
            : {
                error:
                  emitErr instanceof Error ? emitErr.message : String(emitErr),
              }),
          threadId,
        },
      );
    } finally {
      await clearStreamingState(threadId, logger, user, ctx.streamRunId);
      ctx.cleanup();
    }
  }
}
/**
 * AbortErrorHandler - Handles graceful stream abort errors
 */

/**
 * A cut-off step billed by estimate, one log class per cause (the error log
 * groups by message), so a broken lookup never hides behind a by-design one.
 */
const CUT_OFF_ESTIMATE_MESSAGES: Record<CutOffCostUnavailableReason, string> = {
  "provider-has-no-cost-lookup":
    "[AI Stream] Upstream cost missing for cut-off step - provider has no per-request cost lookup, billing estimate",
  "no-generation-id":
    "[AI Stream] Upstream cost missing for cut-off step - no generation id streamed before the cut, billing estimate",
  "upstream-request-id":
    "[AI Stream] Upstream cost missing for cut-off step - NanoGPT sent its upstream's request id, which has no receipt, billing estimate",
  "lookup-disabled-outside-production":
    "[AI Stream] Upstream cost missing for cut-off step - generation lookup disabled outside production, billing estimate",
  "no-api-key":
    "[AI Stream] Upstream cost missing for cut-off step - no provider API key for the cost lookup, billing estimate",
  "stats-not-ready":
    "[AI Stream] Upstream cost missing for cut-off step - generation stats not ready within the lookup window, billing estimate",
  "lookup-failed":
    "[AI Stream] Upstream cost missing for cut-off step - generation stats lookup failed, billing estimate",
};

function cutOffLookupOccurrence(
  apiProvider: ApiProvider,
  result: Extract<CutOffCostResult, { kind: "unavailable" }>,
  lateLookup: boolean,
): OccurrenceEvidence {
  return {
    apiProvider,
    providerRequestId: result.generationId,
    lookupReason: result.reason,
    lookupAttempts: result.attempts,
    lookupElapsedMs: result.elapsedMs,
    lookupResponseStatuses: result.responseStatuses
      .map((status) => status ?? "no-response")
      .join(","),
    lateLookup,
  };
}

/** Cost metadata for a cut-off step so the ledger records invoice vs estimate. */
export function resolveCutOffUpstreamCost(params: {
  modelConfig: ChatModelOption;
  costResult: CutOffCostResult | null;
  stepEstimate: CutOffStepEstimate;
  billsCutOffStep: boolean;
  shownPrice?: ChatModelOption;
}): UsageUpstreamCost | undefined {
  const { modelConfig, costResult, stepEstimate, billsCutOffStep } = params;
  const { carriedUsd, shownPriceCarriedUsd } = chargeCutOffStep(
    modelConfig,
    stepEstimate,
    costResult?.kind === "reconciled" ? costResult : null,
    params.shownPrice,
  );
  const carried = {
    ...(carriedUsd > 0 && { cutOffCarriedUsd: carriedUsd }),
    ...(shownPriceCarriedUsd && { shownPriceCarriedUsd }),
  };
  if (
    costResult?.kind === "reconciled" &&
    typeof modelConfig.creditCost !== "number"
  ) {
    return {
      upstreamCostUsd: costResult.costUsd,
      fallbackCostUsd: 0,
      upstreamProvider: costResult.upstreamProvider,
      billingBasis: "upstream_cost",
      ...carried,
    };
  }
  if (!billsCutOffStep || modelConfig.apiProvider === ApiProvider.UNBOTTLED) {
    return undefined;
  }
  return {
    upstreamCostUsd: 0,
    fallbackCostUsd: stepEstimate.estimatedUsd,
    upstreamProvider: null,
    billingBasis: "token_price",
    ...carried,
  };
}

interface CutOffEstimateEvidence {
  apiProvider: ApiProvider;
  estimatedCredits: number;
  estimatedUsd: number;
  evidence: Record<string, string | number | boolean | null>;
  logger: EndpointLogger;
}

/** A cut-off step billed by estimate because its real cost cannot be read. */
export function warnCutOffEstimate(
  params: CutOffEstimateEvidence,
  result: Extract<CutOffCostResult, { kind: "unavailable" }>,
  lateLookup: boolean,
): void {
  params.logger.warn(CUT_OFF_ESTIMATE_MESSAGES[result.reason], {
    ...params.evidence,
    estimatedCredits: params.estimatedCredits,
    estimatedUsd: params.estimatedUsd,
    occurrenceEvidence: cutOffLookupOccurrence(
      params.apiProvider,
      result,
      lateLookup,
    ),
    costLookup: {
      reason: result.reason,
      generationId: result.generationId,
      attempts: result.attempts,
      elapsedMs: result.elapsedMs,
      lastFailure: result.lastFailure,
      lookupResponseStatuses: result.responseStatuses.join(","),
      lateLookup,
    },
  });
}

/**
 * OpenRouter writes a cancelled generation's stats only once the upstream
 * endpoint has stopped, which can take longer than the stop path's ~5 s
 * lookup (prod 2026-12-04/06: Sonnet, Kimi stops, five 404s each). The step
 * is not charged until this second lookup, off the stop path and with longer
 * waits, has answered: one debit, from the real cost. Four stops billed by
 * estimate right away had been charged 8x their real cost (prod 2026-12).
 * Only a request that never reports is billed by estimate, with a warning.
 */
export async function lateCutOffCostLookup(
  params: CutOffEstimateEvidence & {
    generationId: string | null;
    lookup?: typeof reconcileCutOffStepCost;
  },
): Promise<CutOffCostResult> {
  const lookup = params.lookup ?? reconcileCutOffStepCost;
  const late = await lookup({
    apiProvider: params.apiProvider,
    generationId: params.generationId,
    delaysMs: CUT_OFF_COST_LATE_RETRY_DELAYS_MS,
    sleep: sleepWhileOpen,
  });
  if (late.kind === "reconciled") {
    params.logger.info("[AI Stream] Cut-off step cost read after the stop", {
      ...params.evidence,
      generationId: late.generationId,
      upstreamProvider: late.upstreamProvider,
      costUsd: late.costUsd,
      estimatedCredits: params.estimatedCredits,
      estimatedUsd: params.estimatedUsd,
      nativePromptTokens: late.nativePromptTokens,
      nativeCompletionTokens: late.nativeCompletionTokens,
      providerCancelled: late.providerCancelled,
      lookupAttempts: late.attempts,
      lookupElapsedMs: late.elapsedMs,
    });
    return late;
  }
  warnCutOffEstimate(params, late, true);
  return late;
}

export class AbortErrorHandler {
  /**
   * Handle graceful abort errors (client disconnect, tool confirmation)
   */
  static async handleAbortError(params: {
    error: Error;
    ctx: ToolExecutionContextImpl;
    completedCharge: { messageId: string | null; creditCost: number } | null;
    openUncensoredSettled?: boolean;
    /**
     * The cut-off step was failed over to the model's next route mid-stream
     * (NanoGPT -> OpenUncensored): billCompletedSteps already deducted that
     * request as its own charge row, so no cut-off estimate is billed here.
     */
    cutOffStepFailedOver?: boolean;
    /**
     * The step in flight had finished its model call and was running tools:
     * it was billed from its real usage with the completed steps.
     */
    cutOffStepSettled?: boolean;
    /** The person ended the run before the step wrote any text: not billed. */
    cutWithoutText?: boolean;
    measuredUsage?: MeasuredUsage | undefined;
    logger: EndpointLogger;
    threadId: string;
    isIncognito: boolean;
    userId: string | undefined;
    model: ChatModelId;
    modelConfig: ChatModelOption;
    user: JwtPayloadType;
    t: AiStreamT;
    /** Injectable for tests. */
    costLookup?: typeof reconcileCutOffStepCost;
  }): Promise<{ wasHandled: boolean }> {
    const {
      error,
      ctx,
      completedCharge,
      measuredUsage,
      logger,
      threadId,
      isIncognito,
      userId,
      model,
      modelConfig,
      user,
      t,
    } = params;

    // Check if this is a graceful abort (our StreamAbortError or generic AbortError from the runtime)
    const streamAbort: StreamAbortError | null = isStreamAbort(error)
      ? error
      : null;
    if (!streamAbort && error.name !== "AbortError") {
      return { wasHandled: false };
    }

    // Idempotency: if already handled, skip
    if (ctx.abortHandled) {
      logger.debug("[AI Stream] AbortErrorHandler already ran, skipping", {
        reason: streamAbort?.reason ?? error.name,
      });
      return { wasHandled: true };
    }

    const isToolConfirmation = streamAbort?.isToolPause ?? false;
    const isLoopStop = streamAbort?.isLoopStop ?? false;
    // A retry or an edit put a new run in this one's place. That run owns the
    // thread's state; what this one wrote is still its own message and keeps
    // its text, its tokens, its end and its charge, like a stopped one.
    const replaced = isReplaced(streamAbort);
    // isNoErrorStop: save partial content but do NOT emit an error message bubble.
    // CLIENT_DISCONNECTED: user closed the tab - partial content is preserved but no
    // "Generation was stopped" bubble should appear (nobody is there to read it, and
    // it would create an orphan branch if a confirm/wakeUp stream already updated the thread).
    // USER_CANCELLED: the user hit stop. A deliberate stop is not a failure: the
    // partial answer is kept and billed like any cut-off step, the turn ends
    // cleanly, and no error-role message (or error log row) is written.
    const isNoErrorStop =
      replaced ||
      streamAbort?.reason === AbortReason.CLIENT_DISCONNECTED ||
      streamAbort?.reason === AbortReason.USER_CANCELLED;
    logger.debug("[AI Stream] Stream aborted", {
      reason: streamAbort?.reason ?? error.name,
      isToolConfirmation,
      isLoopStop,
      replaced,
      isNoErrorStop,
      hasPartialContent: !!ctx.currentAssistantContent,
      contentLength: ctx.currentAssistantContent.length,
    });

    // Save partial content and settle interrupted calls.
    // Suppressed for tool-confirmation and loop-stop: they close the controller
    // early in finish-step-handler so SSE emission would panic.
    if (!isToolConfirmation && !isLoopStop) {
      let cleanupPhase = "prepare-partial-output";
      try {
        // Images the in-flight step already delivered: onFilePart closes and
        // detaches their message, so a step that produced only an image has
        // no partial text but still cost the provider its image tokens.
        const cutOffImageCount = ctx.stepImageCount;
        const partialMessageId = ctx.currentAssistantContent
          ? ctx.currentAssistantMessageId
          : null;
        // Output the cut attempt streamed: visible content is cleared once a
        // tool result lands, and tool input never shows as content.
        const cutOffOutputChars = params.cutOffStepSettled
          ? 0
          : ctx.stepStreamedOutputChars;

        if (partialMessageId || cutOffImageCount > 0 || cutOffOutputChars > 0) {
          // The in-flight step was cut off mid-generation: the provider still
          // charged its prompt and every token streamed so far. Estimate and
          // bill it for EVERY payer (incognito and guests included; those
          // paths used to stream for free). Finished steps were already billed
          // from real usage by billCompletedSteps.
          const cutPrompt = cutOffPrompt(
            ctx.estimatedInputTokens,
            ctx.measuredPrompt,
          );
          // Reasoning and tool input the attempt streamed count even where
          // the visible content no longer holds them. Delivered images are
          // priced at the image token rate.
          const stepEstimate = estimateCutOffStepCost(
            modelConfig,
            cutPrompt,
            Math.max(
              ctx.currentAssistantContent.length - ctx.resumedChars,
              cutOffOutputChars,
            ),
            cutOffImageCount,
            ctx.stepPricingStartedAt,
          );
          const usage = measuredUsage
            ? {
                promptTokens: measuredUsage.inputTokens,
                cachedInputTokens: measuredUsage.cachedInputTokens,
              }
            : {
                promptTokens: cutPrompt.cost.inputTokens,
                cachedInputTokens: cutPrompt.cost.cachedInputTokens,
              };
          const { imageOutputTokens } = stepEstimate;
          const completionTokens =
            measuredUsage?.outputTokens ?? stepEstimate.completionTokens;
          const totalTokens = usage.promptTokens + completionTokens;
          // A provider stall or first-token timeout is the provider cutting
          // the step: the user pays nothing for it, answer text or not; the
          // request is absorbed provider cost (runAbortHandler). A user stop
          // and a client disconnect still bill what streamed.
          const providerTimedOut =
            streamAbort !== null && isProviderTimeoutAbort(streamAbort);
          const billsCutOffStep =
            !params.cutOffStepSettled &&
            !params.openUncensoredSettled &&
            !params.cutOffStepFailedOver &&
            !providerTimedOut &&
            !params.cutWithoutText;
          if (params.cutOffStepFailedOver) {
            logger.info(
              "[AI Stream] Cut-off step was served by the failover route - billed as its own charge row",
              {
                model,
                apiProvider: modelConfig.apiProvider,
                abortReason: streamAbort?.reason ?? error.name,
                estimatedCredits: stepEstimate.credits,
              },
            );
          } else if (
            !billsCutOffStep &&
            !params.openUncensoredSettled &&
            !params.cutOffStepSettled
          ) {
            logger.info(
              params.cutWithoutText
                ? "[AI Stream] Step cut before any answer text - not billed, absorbed as provider cost"
                : "[AI Stream] Provider timed out mid-step - cut-off step not billed, absorbed as provider cost",
              {
                model,
                apiProvider: modelConfig.apiProvider,
                abortReason: streamAbort?.reason ?? error.name,
                estimatedCredits: stepEstimate.credits,
                streamedChars: ctx.currentAssistantContent.length,
              },
            );
          }

          // Start the provider cost lookup before saving the partial reply.
          const costLookup =
            billsCutOffStep && billsUpstreamCost(modelConfig)
              ? (params.costLookup ?? reconcileCutOffStepCost)({
                  apiProvider: modelConfig.apiProvider,
                  generationId: ctx.activeProviderRequestId,
                })
              : null;

          if (!measuredUsage) {
            logger.debug("[AI Stream] Estimated usage for aborted stream", {
              messageId: partialMessageId,
              promptTokens: usage.promptTokens,
              completionTokens,
              imageCount: cutOffImageCount,
              imageOutputTokens,
              totalTokens,
              estimatedCredits: stepEstimate.credits,
            });
          }

          if (!partialMessageId) {
            // Image-only step: its message is already closed by onFilePart.
            // Close the pre-generated slot like an abort without content.
            cleanupPhase = "emit-content-done";
            ctx.dbWriter.emitContentDoneRaw({
              messageId: ctx.preGeneratedAssistantMessageId,
              content: "",
              totalTokens: null,
              finishReason: cutOffFinish(streamAbort),
            });
          } else if (!isIncognito) {
            logger.debug("[AI Stream] Saving partial content to database", {
              messageId: partialMessageId,
              contentLength: ctx.currentAssistantContent.length,
            });

            // Flush + write final partial content to DB, emit CONTENT_DONE SSE
            cleanupPhase = "finalize-partial-message";
            await ctx.dbWriter.emitContentDone({
              messageId: partialMessageId,
              content: closeOpenReasoning(ctx.currentAssistantContent),
              finishReason: cutOffFinish(streamAbort),
              totalTokens,
              promptTokens: usage.promptTokens,
              completionTokens,
              cachedInputTokens: usage.cachedInputTokens,
              reasoningSignature: ctx.currentReasoningSignature ?? undefined,
              reasoningRedactedData:
                ctx.currentReasoningRedactedData ?? undefined,
            });

            logger.debug("[AI Stream] Saved partial content to database", {
              messageId: partialMessageId,
              totalTokens,
            });
          } else {
            // Incognito: emit CONTENT_DONE SSE only (no DB write) so frontend cache is updated
            cleanupPhase = "emit-content-done";
            ctx.dbWriter.emitContentDoneRaw({
              messageId: partialMessageId,
              content: closeOpenReasoning(ctx.currentAssistantContent),
              totalTokens: null,
              finishReason: cutOffFinish(streamAbort),
            });
          }

          cleanupPhase = "reconcile-interrupted-cost";
          const costResult = costLookup ? await costLookup : null;
          // A server shutdown cannot wait for a late receipt.
          const lateLookupFollows =
            costResult?.kind === "unavailable" &&
            (costResult.reason === "stats-not-ready" ||
              costResult.reason === "lookup-failed") &&
            streamAbort?.reason !== AbortReason.SERVER_SHUTDOWN;
          const creditsFor = (result: CutOffCostResult | null): number =>
            !billsCutOffStep
              ? 0
              : chargeCutOffStep(
                  modelConfig,
                  stepEstimate,
                  result?.kind === "reconciled" ? result : null,
                  ctx.shownPrice,
                ).credits;
          const modelCreditCost = lateLookupFollows
            ? 0
            : creditsFor(costResult);

          if (costResult?.kind === "reconciled") {
            logger.info(
              "[AI Stream] Cut-off step billed from provider generation stats",
              {
                model,
                apiProvider: modelConfig.apiProvider,
                abortReason: streamAbort?.reason ?? error.name,
                generationId: costResult.generationId,
                upstreamProvider: costResult.upstreamProvider,
                costUsd: costResult.costUsd,
                modelCreditCost,
                chargedPrompt: { ...cutPrompt.charge },
                estimatedCredits: stepEstimate.credits,
                nativePromptTokens: costResult.nativePromptTokens,
                nativeCompletionTokens: costResult.nativeCompletionTokens,
                providerCancelled: costResult.providerCancelled,
                lookupAttempts: costResult.attempts,
                lookupElapsedMs: costResult.elapsedMs,
              },
            );
          } else if (costResult) {
            // The provider's real cost could not be read: the estimate is
            // billed, and the reason is its own class (one row per cause).
            // A provider without a per-request cost lookup always bills the
            // estimate by design: record it, but only real lookup failures warn.
            // Not readable yet: a late lookup follows (below) and keeps the
            // warning only if the cost never appears.
            const logCutOffEstimate =
              costResult.reason === "provider-has-no-cost-lookup" ||
              lateLookupFollows
                ? logger.info.bind(logger)
                : logger.warn.bind(logger);
            const cutOffEstimateMessage = lateLookupFollows
              ? "[AI Stream] Cut-off step not charged yet - provider cost pending, late lookup started"
              : CUT_OFF_ESTIMATE_MESSAGES[costResult.reason];
            logCutOffEstimate(cutOffEstimateMessage, {
              model,
              // Why the step was cut off (user stop, client gone, timeout)
              abortReason: streamAbort?.reason ?? error.name,
              messageId: partialMessageId,
              apiProvider: modelConfig.apiProvider,
              providerModel: modelConfig.providerModel,
              promptTokens: usage.promptTokens,
              cachedInputTokens: usage.cachedInputTokens,
              chargedPrompt: { ...cutPrompt.charge },
              measuredPrompt: ctx.measuredPrompt && { ...ctx.measuredPrompt },
              completionTokens,
              imageCount: cutOffImageCount,
              imageOutputTokens,
              modelCreditCost,
              estimatedUsd: stepEstimate.estimatedUsd,
              upstreamCostEvidence: "stream-interrupted-before-cost",
              occurrenceEvidence: cutOffLookupOccurrence(
                modelConfig.apiProvider,
                costResult,
                false,
              ),
              costLookup: {
                reason: costResult.reason,
                generationId: costResult.generationId,
                attempts: costResult.attempts,
                elapsedMs: costResult.elapsedMs,
                lastFailure: costResult.lastFailure,
              },
              streamFailureEvidence: {
                lookupResponseStatuses: costResult.responseStatuses,
                abortSource: streamAbort?.cancelSource ?? null,
              },
              exposedPartialText: partialMessageId !== null,
              balanceEvidence: {
                budgetOutputTokens: ctx.creditBudgetOutputTokens,
                completedUpstreamCostUsd: ctx.upstreamCostUsd,
                completedFallbackCostUsd: ctx.upstreamFallbackCostUsd,
                interruptedProviderRequestId: ctx.activeProviderRequestId,
              },
              // Join keys for a per-request comparison with the provider's
              // own generation stats (earlier steps of the same turn) and
              // how far the cut step got before the stop.
              providerRequestIds: ctx.providerJobIds.join(","),
              finishedSteps: ctx.tokenStepCount,
              stepElapsedMs:
                ctx.stepPricingStartedAt === undefined
                  ? null
                  : Date.now() - ctx.stepPricingStartedAt,
              streamedChars: ctx.currentAssistantContent.length,
            });
          }

          const chargeMessageId =
            partialMessageId ?? ctx.lastAssistantMessageId;
          // Deduct model credits and emit CREDITS_DEDUCTED (any payer: user,
          // guest lead, incognito - complete() bills all of them the same way).
          // Everything read from the context is taken now: a late receipt
          // settles after the turn has cleaned up.
          const { dbWriter } = ctx;
          const providerJobId = ctx.activeProviderRequestId;
          const turnTiming = ctx.turnTiming?.ledgerSummary();
          const assistantMessageId =
            ctx.turnHasAnswerText || cutOffImageCount > 0
              ? chargeMessageId
              : null;
          const completedCredits =
            completedCharge && completedCharge.messageId === chargeMessageId
              ? completedCharge.creditCost
              : 0;
          const settle = async (
            result: CutOffCostResult | null,
            amount: number,
          ): Promise<void> => {
            let charged = 0;
            if (amount > 0) {
              const upstreamCost = resolveCutOffUpstreamCost({
                modelConfig,
                costResult: result,
                stepEstimate,
                billsCutOffStep,
                shownPrice: ctx.shownPrice,
              });
              await dbWriter.deductAndEmitCredits({
                onSettled: (debit) => {
                  charged = debit;
                },
                user,
                amount,
                feature: `model:${model}`,
                type: "model",
                model,
                assistantMessageId,
                apiProvider: modelConfig.apiProvider,
                // The interrupted turn's debit carries its request timing like
                // a finished turn's (route-charges.ts withTurnTiming): prod 12-19
                // 18:05 a 466 s cut turn's -2.65 row had none.
                upstreamCost:
                  upstreamCost && turnTiming
                    ? { ...upstreamCost, turnTiming }
                    : upstreamCost,
                // The interrupted request's hold (if any) settles with it.
                settlesTurnHolds: true,
                // The cut request's id (OpenRouter generation, NanoGPT
                // request) so the debit joins the provider's own record.
                ...(providerJobId ? { providerJob: { providerJobId } } : {}),
              });

              logger.debug("[AI Stream] Deducted and emitted model credits", {
                amount,
                model,
              });
            }

            if (chargeMessageId) {
              const metadata = {
                promptTokens: usage.promptTokens,
                completionTokens,
                finishReason: cutOffFinish(streamAbort),
                cachedInputTokens: usage.cachedInputTokens,
                cacheWriteTokens: measuredUsage?.cacheWriteTokens ?? 0,
                creditCost: charged + completedCredits,
              };
              await dbWriter.writeTokenMetadataOnly(chargeMessageId, metadata);
              dbWriter.emitTokensUpdated({
                ...metadata,
                messageId: chargeMessageId,
                totalTokens,
                timeToFirstToken: null,
                streamingTime: null,
              });
            }
          };
          cleanupPhase = "settle-interrupted-credits";
          if (lateLookupFollows) {
            // One debit, from the real cost: nothing is charged before it.
            const abortReason = streamAbort?.reason ?? error.name;
            const streamedChars = ctx.currentAssistantContent.length;
            const lateSettlement = async (): Promise<void> => {
              try {
                const late = await lateCutOffCostLookup({
                  apiProvider: modelConfig.apiProvider,
                  generationId: providerJobId,
                  estimatedCredits: stepEstimate.credits,
                  estimatedUsd: stepEstimate.estimatedUsd,
                  evidence: {
                    model,
                    abortReason,
                    messageId: partialMessageId,
                    providerModel: modelConfig.providerModel,
                    promptTokens: usage.promptTokens,
                    completionTokens,
                    streamedChars,
                  },
                  logger,
                  ...(params.costLookup && { lookup: params.costLookup }),
                });
                await settle(late, creditsFor(late));
              } catch (settleError) {
                logger.error(
                  "[AI Stream] Failed to settle a cut-off step after its late cost lookup",
                  {
                    model,
                    apiProvider: modelConfig.apiProvider,
                    providerJobId,
                    error: parseError(settleError).message,
                  },
                );
              }
            };
            trackPendingDbWork(lateSettlement());
          } else {
            await settle(costResult, modelCreditCost);
          }
        } else {
          // Stream aborted before any content was generated - emit an empty CONTENT_DONE
          // using the pre-generated assistant message ID so the frontend can close the slot.
          cleanupPhase = "emit-content-done";
          ctx.dbWriter.emitContentDoneRaw({
            messageId: ctx.preGeneratedAssistantMessageId,
            content: "",
            totalTokens: null,
            finishReason: cutOffFinish(streamAbort),
          });
        }

        if (!isNoErrorStop) {
          cleanupPhase = "persist-interruption-message";
          // SERVER_SHUTDOWN: STREAM_INTERRUPTED so the UI renders a neutral
          // "stopped" indicator. Provider first-token / stall timeouts
          // use TIMEOUT_ERROR with a clear actionable message and structured log.
          const isProviderTimeout =
            streamAbort !== null && isProviderTimeoutAbort(streamAbort);
          const preserveAnswer =
            isProviderTimeout && ctx.sdkEndLoop.hasCompletedAnswer();
          const hasPartialContent = Boolean(ctx.currentAssistantContent);
          const errorMessageId = preserveAnswer ? null : crypto.randomUUID();
          const streamFailureEvidence = {
            errorMessageId,
            streamRunId: ctx.streamRunId ?? null,
          };
          if (isProviderTimeout && streamAbort) {
            const detail = streamAbort.detail;
            const now = Date.now();
            const logTimeout = preserveAnswer
              ? logger.error.bind(logger)
              : logger.warn.bind(logger);
            logTimeout("[AI Stream] Provider timeout ended turn", {
              timeoutKind:
                detail?.kind ??
                (streamAbort.reason === AbortReason.PROVIDER_FIRST_TOKEN_TIMEOUT
                  ? "first-token"
                  : "stall"),
              apiProvider: modelConfig.apiProvider,
              upstreamProvider: ctx.upstreamProvider ?? null,
              model,
              providerModel: modelConfig.providerModel,
              timeoutMs: detail?.timeoutMs ?? null,
              elapsedMs:
                detail?.elapsedMs ??
                (ctx.requestStartTime !== null
                  ? now - ctx.requestStartTime
                  : null),
              totalDurationMs:
                ctx.requestStartTime !== null
                  ? now - ctx.requestStartTime
                  : null,
              timeToFirstPartMs:
                ctx.requestStartTime !== null && ctx.firstPartTime !== null
                  ? ctx.firstPartTime - ctx.requestStartTime
                  : null,
              timeToFirstTokenMs:
                ctx.requestStartTime !== null && ctx.streamStartTime !== null
                  ? ctx.streamStartTime - ctx.requestStartTime
                  : null,
              retryAttempted: detail?.retryAttempted ?? false,
              partialOutputChars: ctx.currentAssistantContent.length,
              completedSteps: ctx.tokenStepCount,
              threadId,
              streamFailureEvidence,
              occurrenceEvidence: {
                runId: ctx.streamRunId ?? null,
                providerRequestId: ctx.activeProviderRequestId,
                errorMessageId,
                completedAnswerPreserved: preserveAnswer,
              },
            });
          }
          if (errorMessageId !== null) {
            const emitErrorType = isProviderTimeout
              ? StreamErrorType.TIMEOUT_ERROR
              : streamAbort?.reason === AbortReason.SERVER_SHUTDOWN
                ? StreamErrorType.STREAM_INTERRUPTED
                : StreamErrorType.STREAM_ERROR;
            // An abort that carries its own failure (a failed compaction) was
            // logged where it happened; this line only joins it to the bubble.
            const presentedError = streamAbort?.presentedError;
            if (emitErrorType === StreamErrorType.STREAM_ERROR) {
              const interruptionMeta = {
                threadId,
                abortReason: streamAbort?.reason ?? "unclassified-abort",
                cancelSource: streamAbort?.cancelSource ?? null,
                apiProvider: modelConfig.apiProvider,
                upstreamProvider: ctx.upstreamProvider ?? null,
                model,
                providerModel: modelConfig.providerModel,
                streamFailureEvidence: {
                  ...streamFailureEvidence,
                  errorMessageParentId: ctx.lastParentId,
                  providerFailureFinishReason: ctx.providerFailureFinishReason,
                  hadPartialContent: hasPartialContent,
                  partialOutputChars: ctx.currentAssistantContent.length,
                  completedSteps: ctx.tokenStepCount,
                },
              };
              if (presentedError) {
                logger.info(
                  "[AI Stream] Explained interruption shown to chat",
                  interruptionMeta,
                );
              } else {
                logger.warn(
                  "[AI Stream] Interruption shown to chat",
                  interruptionMeta,
                );
              }
            }
            const interruptionMessage =
              presentedError?.message ??
              abortInterruptionMessage(streamAbort, t, {
                modelName: modelConfig.name,
                hasPartialContent,
              });
            await ctx.dbWriter.emitErrorMessage({
              threadId,
              messageId: errorMessageId,
              errorType: emitErrorType,
              error:
                presentedError ??
                fail({
                  message: interruptionMessage,
                  errorType: isProviderTimeout
                    ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
                    : ErrorResponseTypes.VALIDATION_ERROR,
                }),
              content: interruptionMessage,
              parentId: ctx.lastParentId,
              sequenceId: ctx.sequenceId,
              user,
              causeKey: `abort:${streamAbort?.reason ?? "unclassified-abort"}`,
            });

            logger.debug("[AI Stream] Emitted interruption error message", {
              isIncognito,
              hasPartialContent: !!ctx.currentAssistantMessageId,
              pendingToolsCount: ctx.pendingToolMessages.size,
              reason: streamAbort?.reason ?? error.name,
            });
          }
        }
      } catch (saveError) {
        const queryError = saveError instanceof DrizzleQueryError;
        logger.error("[AI Stream] Failed to save partial content/tools", {
          ...(queryError
            ? databaseFailureDiagnostics(saveError)
            : {
                error:
                  saveError instanceof Error
                    ? saveError.message
                    : String(saveError),
              }),
          messageId: ctx.currentAssistantMessageId,
          streamFailureEvidence: {
            cleanupPhase,
            threadId,
            streamRunId: ctx.streamRunId ?? null,
            abortReason: streamAbort?.reason ?? null,
            pendingToolCount: ctx.pendingToolMessages.size,
            hasPartialContent: ctx.currentAssistantContent.length > 0,
          },
        });
      } finally {
        if (ctx.pendingToolMessages.size > 0) {
          await settleInterruptedToolMessages({
            ctx,
            threadId,
            userId,
            model,
            logger,
            isIncognito,
            abortReason: streamAbort,
            error: fail({
              message: t(
                streamAbort?.reason === AbortReason.USER_CANCELLED || replaced
                  ? "errors.userDeclinedTool"
                  : "errors.toolExecutionFailed",
              ),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
          });
        }
      }
    }

    // USER_CANCELLED: drain all in-memory pending remote calls for this thread
    // so clearStreamingState sees no pending work and sets the thread IDLE.
    // Without this, PendingCalls.hasForThread() returns true for the in-flight
    // remote call, clearStreamingState pins the thread to WAITING, and a second
    // cancel finds WAITING → sends StreamControl to a dead stream → stuck forever.
    if (
      (streamAbort?.reason === AbortReason.USER_CANCELLED ||
        streamAbort?.reason === AbortReason.SERVER_SHUTDOWN) &&
      threadId
    ) {
      const { PendingCalls } =
        await import("next-vibe/execute-tool/repository/pending-calls");
      PendingCalls.cancelAllForThread(threadId);
      // Only a Stop ends them: after a restart their results still count.
      if (streamAbort.reason === AbortReason.USER_CANCELLED) {
        const { TaskCompletion } =
          await import("next-vibe/execute-tool/repository/completion");
        await TaskCompletion.stopParkedCalls(threadId, user, logger);
      }
    }

    // Clear streaming state in DB + registry.
    // REMOTE_TOOL_WAIT / STREAM_TIMEOUT: stream died with a task in flight —
    // but the result may have ALREADY arrived (fast remote executor: the
    // /report can land and even complete the revival before this abort runs).
    // Never pin 'waiting' blindly: clearStreamingState re-checks actual
    // pending work (cron rows + pending-calls registry with cross-process
    // reconciliation) and decides waiting vs idle. A blind set here would
    // leave the thread stuck in 'waiting' forever.
    await clearStreamingState(threadId, logger, user, ctx.streamRunId);

    ctx.cleanup();

    return { wasHandled: true };
  }
}

// ============================================================================
// STREAM ERROR HANDLER (merged from handlers/stream-error-handler.ts)
// ============================================================================

export class StreamErrorHandler {
  /**
   * Handle stream error and emit error events
   */
  static async handleStreamError(params: {
    error: Error | JSONValue;
    model: ChatModelId;
    modelConfig: Pick<ChatModelOption, "apiProvider" | "providerModel"> &
      Partial<Pick<ChatModelOption, "id">>;
    /** The upstream error part that preceded the failure (if any) */
    providerErrorText: string | null;
    /** The provider's own code, type and sanitized message for the refusal */
    providerFailure?: ProviderFailureDetail;
    completedAnswer?: boolean;
    streamFailureEvidence: {
      streamRunId: string | null;
      providerRequestIds: readonly string[];
      streamedChars: number;
      completedSteps: number;
      finishFailure: "error" | "content-filter" | null;
      bodyReadFailure?: ReturnType<TurnTiming["latestBodyReadFailure"]>;
    };
    threadId: string;
    user: JwtPayloadType;
    lastParentId: string | null;
    lastSequenceId: string | null;
    dbWriter: MessageDbWriter;
    logger: EndpointLogger;
    t: AiStreamT;
  }): Promise<void> {
    const {
      error,
      model,
      modelConfig,
      providerErrorText,
      threadId,
      user,
      lastParentId,
      lastSequenceId,
      dbWriter,
      logger,
      t,
    } = params;

    const databaseError = error instanceof DrizzleQueryError ? error : null;
    const databaseFailure =
      databaseError && databaseFailureDiagnostics(databaseError);
    const errorMessage = databaseError
      ? ""
      : error instanceof Error
        ? error.message
        : typeof error === "string"
          ? error
          : error === null ||
              typeof error === "number" ||
              typeof error === "boolean"
            ? String(error)
            : JSON.stringify(error);
    // error.name, not constructor.name: the prod build minifies class names
    // (every row read errorType "p").
    const errorName = error instanceof Error ? error.name : typeof error;
    const sdkNoOutput = NoOutputGeneratedError.isInstance(error);
    const hasUpstreamCause =
      providerErrorText !== null ||
      params.streamFailureEvidence.finishFailure !== null;
    const retryError = RetryError.isInstance(error) ? error : null;
    const lastAttempt = retryError?.lastError ?? error;
    const upstreamError = APICallError.isInstance(lastAttempt)
      ? lastAttempt
      : null;
    const upstreamAttempt = upstreamError
      ? upstreamHttpAttempt(upstreamError)
      : null;
    const providerDetail = {
      ...params.providerFailure,
      code: params.providerFailure?.code ?? upstreamAttempt?.code?.toString(),
    };
    const providerKey =
      (params.streamFailureEvidence.finishFailure === "content-filter"
        ? "errors.contentFiltered"
        : null) ??
      providerErrorTranslationKey(
        upstreamError?.responseBody ?? providerErrorText,
        upstreamError?.statusCode ??
          explicitUpstreamHttpStatus(providerErrorText),
        providerDetail,
      ) ??
      (upstreamError &&
        providerErrorTranslationKey(
          upstreamError.responseBody ?? upstreamError.message,
          upstreamError.statusCode,
        )) ??
      providerErrorTranslationKey(
        errorMessage,
        explicitUpstreamHttpStatus(errorMessage),
      );
    const disconnectCode =
      upstreamDisconnectCode(upstreamError) ?? upstreamDisconnectCode(error);

    let translationKey: AiStreamTranslationKey;
    let errorType = ErrorResponseTypes.UNKNOWN_ERROR;
    let skipDb = false;
    if (providerKey === "errors.providerCreditsUnavailable") {
      void reportProviderCreditsExhausted(modelConfig.apiProvider, logger);
    }
    if (databaseFailure) {
      translationKey = "errors.answerNotSaved";
      errorType = ErrorResponseTypes.DATABASE_ERROR;
    } else if (providerKey) {
      // The provider said why (overload, content filter, unavailable): tell
      // the user that, not a generic "no response".
      translationKey = providerKey;
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    } else if (disconnectCode !== null) {
      translationKey = "errors.upstreamConnectionClosed";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    } else if (sdkNoOutput && hasUpstreamCause) {
      translationKey = "errors.streamError";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    } else if (
      errorName === "AI_MissingToolResultsError" ||
      errorMessage.toLowerCase().includes("missing tool results")
    ) {
      translationKey = "errors.pendingToolCall";
      errorType = ErrorResponseTypes.BAD_REQUEST;
    } else if (errorMessage.toLowerCase().includes("rate limit")) {
      translationKey = "errors.rateLimitExceeded";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    } else if (
      errorMessage.toLowerCase().includes("insufficient") &&
      errorMessage.toLowerCase().includes("credit")
    ) {
      translationKey = "errors.insufficientCredits";
      errorType = ErrorResponseTypes.PAYMENT_REQUIRED;
      skipDb = true;
    } else if (
      errorMessage.toLowerCase().includes("no output") ||
      errorMessage.toLowerCase().includes("no response") ||
      sdkNoOutput
    ) {
      translationKey = "errors.noResponse";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    } else if (
      errorMessage.toLowerCase().includes("connection") ||
      errorMessage.toLowerCase().includes("network") ||
      errorMessage.toLowerCase().includes("fetch failed") ||
      errorMessage.toLowerCase().includes("econnrefused")
    ) {
      translationKey = "errors.connectionFailed";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    } else if (
      errorMessage.toLowerCase().includes("invalid") ||
      errorMessage.toLowerCase().includes("malformed") ||
      errorMessage.toLowerCase().includes("bad request")
    ) {
      translationKey = "errors.invalidRequest";
      errorType = ErrorResponseTypes.BAD_REQUEST;
    } else {
      translationKey = "errors.streamError";
      // The provider answered and refused: its failure, not an unknown one.
      errorType = upstreamError
        ? ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
        : ErrorResponseTypes.UNKNOWN_ERROR;
    }

    // Our own account at this provider refuses every request (spend cap,
    // balance; route-stall-breaker.ts holds it) and nothing ran: no step
    // completed, nothing was billed. The provider wrapper logged the episode
    // once at warn and alerted ops; the user gets a clean "temporarily
    // unavailable, pick another model" instead of a fault bubble.
    const providerAccountHeld =
      params.streamFailureEvidence.streamedChars === 0 &&
      params.streamFailureEvidence.completedSteps === 0 &&
      activeProviderAccountHold(modelConfig.apiProvider) !== undefined;
    if (providerAccountHeld) {
      translationKey = "errors.providerAccountHeld";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    }
    // The provider paused this model's family for our account until a stated
    // time and the model has no other route that took the request (the
    // route-refusal failover logged the failure as an error). Nothing ran:
    // the user gets "paused until <time>, pick another model".
    const familyHold =
      !providerAccountHeld &&
      params.streamFailureEvidence.streamedChars === 0 &&
      params.streamFailureEvidence.completedSteps === 0
        ? activeFamilyHoldForModel(model)
        : undefined;
    if (familyHold) {
      translationKey = "errors.providerModelFamilyPaused";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    }
    // The provider reported the model down (model hold) and nothing ran:
    // "temporarily down, may be back after <time>, pick another model".
    const modelHold =
      !providerAccountHeld &&
      familyHold === undefined &&
      params.streamFailureEvidence.streamedChars === 0 &&
      params.streamFailureEvidence.completedSteps === 0
        ? activeModelHoldForModel(model)
        : undefined;
    if (modelHold) {
      translationKey = "errors.providerModelDown";
      errorType = ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
    }
    const providerHeld =
      providerAccountHeld ||
      familyHold !== undefined ||
      modelHold !== undefined;
    // The provider refused the request under its content rules before any
    // output (prod 12-08 03:02-03:20: OpenRouter 403 "prohibited due to a
    // violation of provider Terms Of Service" on Claude Sonnet and Nano
    // Banana while Kimi answered 200 on the same account). No step completed,
    // so nothing was billed; the user gets the content-filter bubble with
    // Retry / Try another model, same as a finish_reason content_filter.
    const unbilledContentRefusal =
      !providerHeld &&
      providerKey === "errors.contentFiltered" &&
      params.streamFailureEvidence.streamedChars === 0 &&
      params.streamFailureEvidence.completedSteps === 0;
    if (unbilledContentRefusal) {
      errorType = ErrorResponseTypes.CONTENT_REFUSED;
    }
    const structuredError = fail({
      message: providerAccountHeld
        ? t("errors.providerAccountHeld", {
            model: getChatModelById(model).name,
          })
        : familyHold
          ? modelFamilyPausedMessage(t, familyHold, model)
          : modelHold
            ? modelDownMessage(t, modelHold, model)
            : translationKey === "errors.contentFiltered"
              ? hostContentRefusalMessage(
                  t,
                  {
                    id: modelConfig.id ?? model,
                    apiProvider: modelConfig.apiProvider,
                  },
                  unbilledContentRefusal &&
                    dbWriter.totalCreditsCharged === 0 &&
                    !dbWriter.billingFailed,
                  {
                    user,
                    rootFolderId: dbWriter.toolExecutionContext.rootFolderId,
                    locale: dbWriter.deps.locale,
                  },
                )
              : databaseError
                ? t("errors.answerNotSaved", {
                    cause: databaseFailureName(databaseError),
                  })
                : failureText(
                    t,
                    translationKey,
                    providerErrorText ?? errorMessage,
                    modelConfig.apiProvider,
                  ),
      errorType,
    });
    const preserveAnswer =
      params.completedAnswer === true &&
      !databaseError &&
      (hasUpstreamCause ||
        sdkNoOutput ||
        upstreamError !== null ||
        disconnectCode !== null);
    const errorMessageId = preserveAnswer ? null : crypto.randomUUID();
    const streamErrorMeta = {
      errorType: errorName,
      ...(databaseFailure && { databaseFailure }),
      model,
      apiProvider: modelConfig.apiProvider,
      providerModel: modelConfig.providerModel,
      providerError: providerErrorText,
      providerErrorKey: providerKey,
      sawProviderErrorPart: providerErrorText !== null,
      runId: params.streamFailureEvidence.streamRunId,
      messageId: errorMessageId,
      streamFailureEvidence: {
        ...params.streamFailureEvidence,
        upstreamStatus: upstreamError?.statusCode ?? null,
        upstreamRetryable: upstreamError?.isRetryable ?? null,
        requestAttempts: retryError?.errors.length ?? 1,
        retryTermination: retryError?.reason ?? null,
        upstreamDisconnectCode: disconnectCode,
        sdkNoOutput,
        errorMessageId,
        presentedErrorKey: translationKey,
        presentedErrorStatus: errorType.errorCode,
      },
      threadId,
      userId: user.isPublic ? null : user.id,
      leadId: user.leadId,
      occurrenceEvidence: {
        runId: params.streamFailureEvidence.streamRunId,
        providerRequestId:
          upstreamAttempt?.providerRequestId ??
          params.streamFailureEvidence.providerRequestIds.at(-1) ??
          null,
        upstreamCode: providerDetail.code ?? providerDetail.type ?? null,
        upstreamStatus:
          providerDetail.upstreamStatus ?? upstreamAttempt?.status ?? null,
        errorMessageId,
        errorKey: translationKey,
        completedAnswerPreserved: preserveAnswer,
      },
    };
    // The SDK can reject directly when the provider body resets, without an
    // error part. Its cause still carries the receipt for the failing attempt.
    const providerReceiptLogged =
      error instanceof Error && isProviderFailureLogged(error);
    const providerFailureAlreadyLogged =
      !databaseError &&
      (providerReceiptLogged ||
        (providerErrorText !== null &&
          (sdkNoOutput || upstreamError !== null)));
    if (providerHeld) {
      logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
        source: "chat-stream-error",
        holdReason: familyHold
          ? "model-family-restricted"
          : modelHold
            ? "model-down"
            : "account",
        ...streamErrorMeta,
      });
    } else if (unbilledContentRefusal) {
      logger.info(OperationalOutcome.UNBILLED_CONTENT_FILTER_REFUSAL, {
        source: "provider-error-part",
        ...streamErrorMeta,
      });
    } else if (providerFailureAlreadyLogged) {
      logger.info(
        "[AI Stream] Turn ended on the provider failure logged above",
        {
          ...streamErrorMeta,
          providerFailureLoggedBy: providerReceiptLogged
            ? "provider-receipt"
            : "error-part",
        },
      );
    } else {
      logger.error(
        "Stream error",
        databaseError || (sdkNoOutput && hasUpstreamCause) ? undefined : error,
        streamErrorMeta,
      );
    }
    // A router's Terms of Service refusal before any output refuses the
    // route, not this prompt: new turns of the model take its next route
    // while it is held (also when it was the failover route of a paused
    // model family).
    if (
      providerKey === "errors.contentFiltered" &&
      params.streamFailureEvidence.streamedChars === 0 &&
      params.streamFailureEvidence.completedSteps === 0 &&
      isProviderTermsRefusalText(providerErrorText)
    ) {
      recordRouteStall(modelConfig.apiProvider, modelConfig.providerModel, {
        kind: "provider-terms-refused",
        providerRequestId:
          params.streamFailureEvidence.providerRequestIds.at(-1) ?? null,
        // One thread's prompt can be the refused one: other threads keep the
        // route until a second thread is refused too.
        requester: threadId,
      });
    }

    if (errorMessageId === null) {
      return;
    }

    // A refusal inside a 200 stream has no refused response to read; its text
    // can quote the prompt, so only its status is kept.
    const refusalStatus = explicitUpstreamHttpStatus(providerErrorText);
    const failure =
      params.providerFailure ??
      (refusalStatus ? { upstreamStatus: refusalStatus } : undefined);
    const refusal = unbilledContentRefusal
      ? failure
      : publicFailureReason(failure);

    // Emit MESSAGE_CREATED SSE + save to DB + emit ERROR SSE
    await dbWriter.emitErrorMessage({
      threadId,
      messageId: errorMessageId,
      errorType:
        providerKey === "mediaCompatibility.providerMediaUnsupported"
          ? StreamErrorType.MEDIA_ROUTE_UNAVAILABLE
          : providerHeld
            ? StreamErrorType.PROVIDER_ACCOUNT_HELD
            : unbilledContentRefusal
              ? StreamErrorType.CONTENT_FILTERED
              : StreamErrorType.STREAM_ERROR,
      error: structuredError,
      parentId: lastParentId,
      sequenceId: lastSequenceId,
      user,
      skipDb,
      causeKey: providerAccountHeld
        ? "errors.providerAccountHeld"
        : translationKey,
      // The provider wrapper's error row knows no run: the message keeps the
      // reason and the request id that finds that row.
      refusal,
    });
  }
}

// ============================================================================
// TIMEOUT ERROR HANDLER (merged from handlers/timeout-error-handler.ts)
// ============================================================================

export class TimeoutErrorHandler {
  /**
   * Handle stream timeout error
   */
  static async handleTimeout(params: {
    model: string;
    threadId: string;
    user: JwtPayloadType;
    completedAnswer?: boolean;
    lastParentId: string | null;
    lastSequenceId: string | null;
    dbWriter: MessageDbWriter;
    logger: EndpointLogger;
    t: AiStreamT;
  }): Promise<void> {
    const {
      model,
      threadId,
      user,
      lastParentId,
      lastSequenceId,
      dbWriter,
      logger,
      t,
    } = params;

    logger.error("[AI Stream] Stream timed out", {
      message: "Stream timeout",
      model,
      threadId,
      userId: user.isPublic ? null : user.id,
      hasContent: !!lastSequenceId,
      completedAnswerPreserved: params.completedAnswer === true,
    });

    if (params.completedAnswer) {
      return;
    }

    const timeoutError = fail({
      message: t("errors.timeout"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });

    // Emit MESSAGE_CREATED SSE + save to DB + emit ERROR SSE
    await dbWriter.emitErrorMessage({
      threadId,
      errorType: StreamErrorType.TIMEOUT_ERROR,
      error: timeoutError,
      parentId: lastParentId,
      sequenceId: lastSequenceId,
      user,
    });
  }
}
