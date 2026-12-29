/**
 * Replaces the older part of a chat by a summary before the turn runs, with the
 * one prepared after the last answer when it still fits. Null: the turn ended
 * here, stopped or refused.
 */

import "server-only";

import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";

import type { getEnvAvailability } from "../../../availability/env-availability";
import { buildSystemPrompt } from "../../system-prompt/builder";
import { GapFillExecutor } from "../attachments/gap-fill-executor";
import {
  absorbUnusedSummary,
  backgroundSummaries,
} from "../compacting/background-summary";
import type { createCompactionDecision } from "../compacting/notice";
import { CompactingHandler } from "../compacting/pre-stream";
import { resolveCompactingModel } from "../compacting/summarizer-model";
import { rebuildWithCompactedHistory } from "../context/history";
import type { shouldTriggerCompacting } from "../context/token-budget";
import { measuredPromptOfHistory } from "../loop/cut-off-prompt";
import { isStreamAbort, StreamErrorType } from "../run-state/constants";
import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { Turn } from "./turn";

export async function shortenHistory({
  turn,
  ctx,
  compactingCheck,
  decideCompaction,
  latestUserTokens,
  streamAvailability,
}: {
  turn: Turn;
  ctx: ToolExecutionContextImpl;
  compactingCheck: Awaited<ReturnType<typeof shouldTriggerCompacting>>;
  decideCompaction: ReturnType<typeof createCompactionDecision> | undefined;
  latestUserTokens: number;
  streamAvailability: Awaited<ReturnType<typeof getEnvAvailability>>;
}): Promise<{ trailingSystemMessage: string } | null> {
  const { data, outcome, userId, timing } = turn;
  const { locale, logger, user, t: aiStreamT } = turn.asked;
  const {
    isIncognito,
    creditBalance,
    effectiveParentMessageId,
    threadId,
    userMessageId,
    userMessageAuthor,
    aiMessageId,
    userMessageCreatedAt,
    messages,
    modelConfig,
    effectiveCompactTrigger,
    provider,
    streamAbortController,
    toolExecutionContext,
    bridgeContext,
    systemPromptParams,
  } = turn.ready;
  let { trailingSystemMessage } = turn.ready;

  const saveCompactingState = await decideCompaction?.(effectiveCompactTrigger);
  if (streamAbortController.signal.aborted) {
    ctx.cleanup();
    return null;
  }
  logger.debug("[Compacting] Starting compacting operation", {
    isRetry: !!compactingCheck.failedCompactingMessage,
    failedCompactingMessageId:
      compactingCheck.failedCompactingMessage?.id ?? null,
  });

  // Determine parent for the new compacting message.
  // Normal: compacting sits directly below effectiveParentMessageId.
  // Retry: failed compacting already occupies that slot - new compacting is a sibling,
  //        so use the same parentId as the failed one.
  const compactingParentId = compactingCheck.failedCompactingMessage
    ? (compactingCheck.failedCompactingMessage.parentId ?? null)
    : effectiveParentMessageId || null;

  const compactingModel = resolveCompactingModel({
    modelConfig,
    threadProviderModel: () => provider.chat(modelConfig.providerModel),
    user,
    availability: streamAvailability,
    logger,
    toolExecutionContext,
  });
  // An exact background summary is valid at the hard limit too; the
  // shortened prompt still goes through the same context fit check.
  const canUseBackground =
    compactingCheck.failedCompactingMessage === null &&
    !!userId &&
    !isIncognito;
  if (!canUseBackground) {
    backgroundSummaries.discard(threadId, "blocking-path", logger);
  }
  const endBackgroundWait = timing.phase("compaction");
  const preparedSummary = canUseBackground
    ? await backgroundSummaries.take(
        threadId,
        {
          userId,
          summarizerModelId: compactingModel.modelConfig.id,
          baselineCompactingId:
            compactingCheck.lastCompactingMessage?.id ?? null,
          messagesToCompactIds: compactingCheck.messagesToCompact.map(
            (message) => message.id,
          ),
        },
        logger,
        streamAbortController.signal,
      )
    : null;
  endBackgroundWait();
  if (streamAbortController.signal.aborted) {
    // Stop can land after take resolved but before this run resumes.
    // A summary that never gets applied must never reach the ledger.
    if (preparedSummary) {
      void absorbUnusedSummary(preparedSummary, "cancelled", logger);
    }
    ctx.cleanup();
    return null;
  }

  // Pre-gap-fill the branch messages so the compacting LLM gets text variants
  // for any images/audio that the compacting model can't handle natively.
  let preFilledHistoryMessages:
    | Parameters<
        (typeof CompactingHandler)["executeCompacting"]
      >["0"]["preFilledHistoryMessages"]
    | undefined;
  if (!preparedSummary) {
    try {
      const { toAiSdkMessages } = await import("../context/convert");
      // modelConfig: cached attachment descriptions replace the
      // files here too, so gap-fill only bridges new attachments.
      const preConvertedHistory = await toAiSdkMessages(
        compactingCheck.branchMessages,
        logger,
        data.timezone,
        data.rootFolderId,
        modelConfig,
        undefined,
        toolExecutionContext,
      );
      const gapFilledForCompacting = await GapFillExecutor.runGapFill({
        messages: preConvertedHistory,
        chatHistory: compactingCheck.branchMessages,
        activeModel: modelConfig,
        bridgeContext,
        dbWriter: ctx.dbWriter,
        abortSignal: streamAbortController.signal,
        isIncognito,
        logger,
        user,
        locale,
        toolExecutionContext: toolExecutionContext,
      });
      preFilledHistoryMessages = gapFilledForCompacting as Parameters<
        (typeof CompactingHandler)["executeCompacting"]
      >["0"]["preFilledHistoryMessages"];
    } catch (gapErr) {
      // Non-fatal: compacting continues without pre-filled variants
      logger.warn(
        "[Compacting] Pre-compacting gap fill failed, proceeding without variants",
        {
          error: gapErr instanceof Error ? gapErr.message : String(gapErr),
        },
      );
    }
  }

  // Compacting gets its own sequenceId so it appears as a
  // separate, independently-deletable message group in the UI.
  const compactingSequenceId = crypto.randomUUID();
  // Use timestamp from just before user message insert, minus 1ms.
  // Compacting re-parents the user message (compacting → user), so
  // compacting.createdAt must be strictly less than user.createdAt.
  const compactingMessageCreatedAt = new Date(
    userMessageCreatedAt.getTime() - 1,
  );
  const endCompaction = timing.phase("compaction");
  const compactingResult = preparedSummary
    ? await CompactingHandler.applyPreparedSummary({
        prepared: preparedSummary,
        saveCompactingState,
        currentUserMessage: compactingCheck.currentUserMessage,
        userMessageAuthor,
        threadId,
        parentId: compactingParentId,
        sequenceId: compactingSequenceId,
        ctx,
        isIncognito,
        userId,
        user,
        model: data.model,
        skill: data.skill,
        compactingMessageCreatedAt,
        logger,
      })
    : await CompactingHandler.executeCompacting({
        saveCompactingState,
        messagesToCompact: compactingCheck.messagesToCompact,
        branchMessages: compactingCheck.branchMessages,
        currentUserMessage: compactingCheck.currentUserMessage,
        userMessageAuthor,
        threadId,
        parentId: compactingParentId,
        sequenceId: compactingSequenceId,
        ctx,
        isIncognito,
        userId,
        user,
        model: data.model,
        modelConfig: compactingModel.modelConfig,
        creditBalance,
        triggerTokens: effectiveCompactTrigger,
        promptTokens: compactingCheck.totalTokens,
        skill: data.skill,
        providerModel: compactingModel.providerModel,
        abortSignal: streamAbortController.signal,
        logger,
        timezone: data.timezone,
        rootFolderId: data.rootFolderId,
        compactingMessageCreatedAt,
        preFilledHistoryMessages,
        t: aiStreamT,
        toolExecutionContext: toolExecutionContext,
      });

  // Check if compacting failed
  if (!compactingResult.success) {
    const abortCause =
      streamAbortController.signal.reason instanceof Error
        ? streamAbortController.signal.reason
        : null;
    const parentAbort =
      abortCause instanceof Error && isStreamAbort(abortCause)
        ? abortCause
        : null;
    const parentAbortReason = parentAbort?.reason ?? null;
    // The person pressed Stop (or closed the tab) while the history
    // was being summarized: the turn ends on their request, not on
    // a failure (prod 2026-12-06 7p5Jg4zja1suJD69, parentAbortReason
    // "user_cancelled", main model never dispatched). The compacting
    // message is already marked "Interrupted". A newer request that
    // replaced the run is the same (prod 2026-12-19 7p5Jg4zj,
    // "superseded" by a replacement 19 s into the summary).
    const stoppedByCaller =
      compactingResult.failureCause === "outer-stream" &&
      parentAbort?.endedByCaller === true;
    if (stoppedByCaller) {
      logger.info("[AI Stream] Compacting stopped with the turn", {
        compactingMessageId: compactingResult.compactingMessageId,
        threadId,
        model: data.model,
        parentAbortReason,
      });
      ctx.cleanup();
      return null;
    }
    const summaryFailure = {
      failureCause: compactingResult.failureCause,
      apiProvider: modelConfig.apiProvider,
      compactingMessageId: compactingResult.compactingMessageId,
      threadId,
      model: data.model,
      streamFailureEvidence: {
        parentAborted: streamAbortController.signal.aborted,
        parentAbortReason,
        modelContextWindow: compactingCheck.modelContextWindow,
        inputMessageCount: preFilledHistoryMessages?.length ?? null,
        latestUserTokens,
        availableCredits: creditBalance,
      },
    };
    // Only two failures leave nothing to go on with. The wallet
    // cannot pay the summary's input, which is the turn's own input
    // too (prod 2026-12-08 COCDYk), or the provider paused the whole
    // model family and no other route took it. The person reads why
    // on a stored card: a live-only one is gone after a reload.
    const unaffordable = compactingResult.failureCause === "input-unaffordable";
    const routePaused = compactingResult.failureCause === "route-paused";
    const turnEnded = streamAbortController.signal.aborted;
    if (unaffordable || routePaused || turnEnded) {
      const message =
        compactingResult.userMessage ??
        aiStreamT("errors.compactingStreamError");
      outcome.providerErrorText = message;
      const errorType = unaffordable
        ? ErrorResponseTypes.PAYMENT_REQUIRED
        : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR;
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        errorType: unaffordable
          ? String(errorType.errorCode)
          : StreamErrorType.STREAM_ERROR,
        error: fail({ message, errorType }),
        content: message,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
        user,
      });
      logger[unaffordable || routePaused ? "info" : "error"](
        unaffordable
          ? "[AI Stream] Compacting refused for credits, stopping stream"
          : routePaused
            ? "[AI Stream] Compacting model family paused, stopping stream"
            : "[AI Stream] Turn ended during its summary",
        summaryFailure,
      );
      ctx.cleanup();
      return null;
    }
    // Every other failure costs the person nothing but the shorter
    // history: the turn runs on the full one, and what does not fit
    // the window is left out below. The summary logged its failure.
    logger.info(
      "[AI Stream] Summary failed, the turn goes on without it",
      summaryFailure,
    );
    ctx.skipNextSummary = true;
    ctx.measuredPrompt = isIncognito
      ? null
      : measuredPromptOfHistory(compactingCheck.branchMessages, modelConfig.id);
    endCompaction();
  } else {
    // Refresh cortex context after compaction. The search reads this
    // thread's stored message embeddings (written at write time) — no
    // query is built or embedded here.
    try {
      const refreshedPrompt = await buildSystemPrompt({
        ...systemPromptParams,
        voiceTranscription: null,
      });
      trailingSystemMessage = refreshedPrompt.trailingSystemMessage;
      logger.debug("[Compacting] Refreshed cortex context for rebuilt history");
    } catch (refreshError) {
      // Non-fatal: use original trailing message if refresh fails
      logger.warn(
        "[Compacting] Cortex refresh failed, using original context",
        {
          error:
            refreshError instanceof Error
              ? refreshError.message
              : String(refreshError),
        },
      );
    }

    // Rebuild message history with compacted version
    const rebuiltHistory = await rebuildWithCompactedHistory({
      compactedSummary: compactingResult.compactedSummary,
      compactingMessageId: compactingResult.compactingMessageId,
      currentUserMessage: compactingCheck.currentUserMessage,
      threadId,
      isIncognito,
      messageHistory: data.messageHistory ?? undefined,
      logger,
      upcomingAssistantMessageId: aiMessageId,
      upcomingAssistantMessageCreatedAt: new Date(),
      model: data.model,
      skill: data.skill,
      timezone: data.timezone,
      rootFolderId: data.rootFolderId,
      trailingSystemMessage,
      locale,
      toolExecutionContext: toolExecutionContext,
    });
    endCompaction();

    // Check if rebuilding failed
    if (!rebuiltHistory) {
      const error = new Error("rebuildWithCompactedHistory returned null");
      logger.error(
        "[AI Stream] Failed to rebuild history after compacting",
        error,
      );

      // Emit error event to frontend (noop in headless)
      ctx.dbWriter.emitError(
        fail({
          message: aiStreamT("errors.compactingRebuildFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        ctx.lastParentId,
      );

      // STOP - don't continue with broken state
      ctx.cleanup();
      return null;
    }

    // Update messages array for main stream
    messages.length = 0;
    messages.push(...rebuiltHistory);
  }

  // Update ctx so the AI response has the correct parent.
  // Chain: effectiveParent → compacting → user → AI
  ctx.currentParentId = userMessageId ?? compactingResult.compactingMessageId;

  logger.debug("[Compacting] Updated messages for main stream", {
    messageCount: messages.length,
    compactingMessageId: compactingResult.compactingMessageId,
    contextParentId: ctx.currentParentId,
  });

  return { trailingSystemMessage };
}
