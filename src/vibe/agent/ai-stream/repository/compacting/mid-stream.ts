/**
 * MidStreamCompactingHandler - Compacts accumulated stepMessages between tool-loop steps.
 *
 * Unlike CompactingHandler (which runs before the main stream and works with DB records),
 * this handler works with ModelMessage[] already in AI SDK format — no DB fetch needed.
 * It is invoked from prepareStep when real API-reported input tokens exceed
 * Math.min(effectiveCompactTrigger, floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE)) —
 * the same effective threshold as pre-stream compacting, applied to real counts instead of estimates.
 */

import "server-only";

import {
  APICallError,
  type ModelMessage,
  RetryError,
  type streamText,
} from "ai";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { v4 as uuidv4 } from "uuid";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { selectLiveHistory, walkBranch } from "../../../chat/live-history";
import type { ChatModelId, ChatModelOption } from "../../models";
import { isProviderFailureLogged } from "../../providers/shared/provider-failure-receipt";
import type { AiStreamT, AiStreamTranslationKey } from "../../stream/i18n";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import {
  AbortReason,
  getSlowRouteCap,
  isStreamAbort,
  StreamAbortError,
} from "../core/constants";
import { modelFamilyPausedMessage } from "../core/route-refusal-failover";
import type { ToolExecutionContextImpl } from "../core/stream";
import { estimateModelMessageTokens } from "../core/token-estimator";
import { fetchAncestorBranch } from "../core/tree-walk";
import { providerErrorTranslationKey } from "../errors/provider-error-key";
import { advanceChainTip } from "../loop/chain-tip";
import {
  buildCompactingInstructions,
  runCompactingLLM,
  withCompactingPreservationRules,
} from "./core";
import type { DecideCompaction } from "./notice";
import { scopedTranslation as noticeTranslation } from "../../compaction/i18n";
import { keptMessageIds } from "./kept-messages";
import {
  buildMidStreamCompactedMessages,
  buildMidStreamSummaryMessages,
  MID_STREAM_KEEP_TOOL_STEPS,
  MID_STREAM_MAX_RECENT_SHARE,
  MID_STREAM_RECENT_BUDGET_SHARE,
  partitionForMidStreamCompacting,
  planMidStreamCompacting,
  RECENT_TURNS_TO_KEEP,
  unansweredAfterCompacting,
} from "./mid-stream-partition";

function estimateTokens(message: ModelMessage): number {
  return estimateModelMessageTokens([message]);
}

export class MidStreamCompactingHandler {
  /**
   * Compact accumulated stepMessages mid-stream between tool-loop steps.
   *
   * Partitions messages into system / middle / recent, summarizes the middle portion,
   * writes a compacting record to DB, and returns the compacted ModelMessage[] for
   * prepareStep to return to the AI SDK.
   *
   * Returns null in two cases:
   * - Nothing to compact (middleTurns empty) — stream continues unchanged, no abort.
   * - Compacting failed — the step runs on the original messages, or the stream is
   *   aborted via streamAbortController when they do not fit.
   *
   * Once its row is written it is the chain tip, whatever the outcome.
   */
  static async compact(params: {
    decideCompaction?: DecideCompaction;
    stepMessages: ModelMessage[];
    /** The compacting trigger (tokens). Sizes the verbatim tail and the
     *  minimum a compacting must free to be worth a summarizer call. */
    threshold: number;
    /** Size of the next step's full prompt (system prompt, tools, messages). */
    promptTokens: number;
    /** Where the prompt stops fitting the window (getMustFitTokens). */
    hardCapTokens: number;
    ctx: ToolExecutionContextImpl;
    model: ChatModelId;
    modelConfig: ChatModelOption;
    remainingCredits: number;
    skill: string;
    threadId: string;
    isIncognito: boolean;
    userId: string | undefined;
    user: JwtPayloadType;
    providerModel: Parameters<typeof streamText>[0]["model"];
    abortSignal: AbortSignal;
    streamAbortController: AbortController;
    logger: EndpointLogger;
    t: AiStreamT;
    /** Enables the route-refusal failover of the summary (core.ts). */
    toolExecutionContext?: ToolExecutionContext;
  }): Promise<{
    messages: ModelMessage[];
    compactingMessageId: string;
  } | null> {
    const {
      stepMessages,
      ctx,
      model,
      modelConfig,
      skill,
      threadId,
      userId,
      user,
      providerModel,
      abortSignal,
      streamAbortController,
      logger,
      t,
    } = params;

    // Partition: system / head (task prompt + its tool results) / middle
    // (summarized) / recent (verbatim) - see mid-stream-partition.ts.
    const partition = partitionForMidStreamCompacting(stepMessages, {
      recentTokenBudget: Math.floor(
        params.threshold * MID_STREAM_RECENT_BUDGET_SHARE,
      ),
      maxRecentTokens: Math.floor(
        params.threshold * MID_STREAM_MAX_RECENT_SHARE,
      ),
      minRecentToolSteps: MID_STREAM_KEEP_TOOL_STEPS,
      estimateTokens,
    });
    const {
      systemMessages,
      earlierHistory,
      head,
      priorSummaries,
      middleTurns,
      recentTurns,
    } = partition;
    // Earlier turns before the current request are summarized with the middle.
    const summarizedTurns = [...earlierHistory, ...middleTurns];

    // Nothing to compact — token pressure comes from system messages or a single huge
    // recent turn, neither of which we can safely summarize. Continue without compacting.
    if (summarizedTurns.length === 0) {
      logger.debug(
        "[MidStreamCompacting] No middle turns to compact - skipping",
        {
          headCount: head.length,
          recentTurnsCount: recentTurns.length,
          recentTurnsToKeep: RECENT_TURNS_TO_KEEP,
        },
      );
      return null;
    }

    // A summarizer call that frees almost nothing is pure cost: the next step
    // crosses the trigger again and pays for another one (prod 2026-12-04:
    // 22 compactings in one 32-step turn; T-137 2026-12-18: 12 in 23 steps
    // because the system prompt, tools and request alone were over the
    // trigger). Compact only when it frees a real share of the prompt.
    const middleTokens = summarizedTurns.reduce(
      (sum, message) => sum + estimateTokens(message),
      0,
    );
    const priorSummaryTokens = estimateModelMessageTokens(priorSummaries);
    const plan = planMidStreamCompacting({
      promptTokens: params.promptTokens,
      summarizableTokens: middleTokens + priorSummaryTokens,
      priorSummaryTokens,
      threshold: params.threshold,
      hardCapTokens: params.hardCapTokens,
      slowRouteCapTokens: getSlowRouteCap(modelConfig),
    });
    if (!plan.compact) {
      logger.debug(
        "[MidStreamCompacting] Compacting would not free enough - skipping",
        {
          reason: plan.reason,
          promptTokens: params.promptTokens,
          middleTokens,
          priorSummaryTokens,
          projectedTokens: plan.projectedTokens,
          freedTokens: plan.freedTokens,
          nextTriggerTokens: plan.nextTriggerTokens,
          middleTurnsCount: middleTurns.length,
          recentTurnsCount: recentTurns.length,
        },
      );
      return null;
    }

    // Safety net: if the boundary walk left middleTurns ending on an assistant with
    // open tool calls (no matching tool result in middleTurns), skip compacting rather
    // than sending an invalid prompt to the LLM (AI_InvalidPromptError).
    const lastMiddle = middleTurns.at(-1);
    if (
      lastMiddle?.role === "assistant" &&
      Array.isArray(lastMiddle.content) &&
      lastMiddle.content.some((part) => part.type === "tool-call")
    ) {
      logger.warn(
        "[MidStreamCompacting] Skipping — middleTurns ends on assistant with open tool calls",
        {
          middleTurnsCount: middleTurns.length,
          recentTurnsCount: recentTurns.length,
        },
      );
      return null;
    }

    // Never hand the SDK a compacted prompt with a tool call missing its
    // result (AI_MissingToolResultsError kills the turn): skip instead.
    const unanswered = unansweredAfterCompacting(partition);
    if (unanswered.length > 0) {
      logger.error(
        "[MidStreamCompacting] Skipping - compacted prompt would leave tool calls without a result",
        {
          threadId,
          headCount: head.length,
          middleTurnsCount: middleTurns.length,
          recentTurnsCount: recentTurns.length,
          unansweredToolCalls: unanswered.slice(0, 5).map((call) => ({
            toolCallId: call.toolCallId,
            toolName: call.toolName,
            closedBy: call.closedBy,
          })),
        },
      );
      return null;
    }

    const saveCompactingState = await params.decideCompaction?.(
      params.threshold,
    );
    if (abortSignal.aborted) {
      return null;
    }

    const compactingMessageId = uuidv4();
    const compactingSequenceId = uuidv4();
    const createdAt = new Date();

    logger.debug("[MidStreamCompacting] Starting mid-stream compacting", {
      threadId,
      totalMessages: stepMessages.length,
      systemMessageCount: systemMessages.length,
      earlierHistoryCount: earlierHistory.length,
      headCount: head.length,
      middleTurnsCount: middleTurns.length,
      recentTurnsCount: recentTurns.length,
      compactingMessageId,
    });

    // Write compacting record to DB + emit SSE so the UI shows the compacting
    // bubble. The step loop waited until the consumer wrote every row of the
    // finished step (loop/consumed-steps.ts), so the tip is the last row of
    // the tool batch, whichever tool finished last.
    const compactingParentId = ctx.currentParentId;
    const branch = params.isIncognito
      ? selectLiveHistory(
          walkBranch(ctx.readIncognitoRows?.() ?? [], compactingParentId),
        )
      : await fetchAncestorBranch(threadId, compactingParentId, logger);
    // Later requests read the kept messages back by these ids.
    const kept = keptMessageIds(partition, branch);
    if (!kept.exact) {
      logger.error(
        "[MidStreamCompacting] A kept tool step has no stored message - keeping the whole turn",
        {
          threadId,
          compactingMessageId,
          branchRows: branch.length,
          recentTurnsCount: recentTurns.length,
        },
      );
    }
    await ctx.dbWriter.emitCompactingMessageCreated({
      messageId: compactingMessageId,
      threadId,
      parentId: compactingParentId,
      sequenceId: compactingSequenceId,
      model,
      skill: skill || null,
      userId,
      messagesToCompact: [],
      createdAt,
      containsMediaReferences: false,
      keptMessageIds: kept.ids,
      compactedMessageCount: branch.filter(
        (row) => !row.metadata?.isCompacting && !kept.ids.includes(row.id),
      ).length,
    });
    // The row is written, so it is the tip, whether the summary succeeds or
    // not: a failed one used to stay behind as a side branch, and the chat
    // showed a branch switch in the middle of the answer. What follows is a
    // new sequence, or the UI sorts it into the block before the summary.
    advanceChainTip(ctx, compactingMessageId);
    ctx.sequenceId = uuidv4();

    // The summarizer sees the original task prompt too (it stays verbatim in
    // the compacted context): without it the middle turns open on a bare
    // assistant tool call and the summary claimed "no user request was made".
    const compactingMessages = withCompactingPreservationRules(
      buildMidStreamSummaryMessages(partition, buildCompactingInstructions()),
    );

    // Only the active branch can supply provenance for the uploads. The
    // SDK messages may hold extracted document text without a storage path.
    // Kept messages keep their own files.
    const attachmentMessages = params.isIncognito
      ? []
      : branch.filter((row) => !kept.ids.includes(row.id));

    const outcome = await runCompactingLLM({
      saveCompactingState,
      compactingMessages,
      providerModel,
      modelConfig,
      remainingCredits: params.remainingCredits,
      model,
      compactingMessageId,
      threadId,
      isIncognito: params.isIncognito,
      messagesToCompact: [],
      artifactMessages: [...earlierHistory, ...priorSummaries, ...middleTurns],
      attachmentMessages,
      user,
      abortSignal,
      ctx,
      logger,
      toolExecutionContext: params.toolExecutionContext,
      midStreamPartition: {
        triggerTokens: params.threshold,
        fixedContextTokens: estimateModelMessageTokens([
          ...systemMessages,
          ...head,
        ]),
        priorSummaryTokens,
        middleTokens,
        recentTokens: estimateModelMessageTokens(recentTurns),
      },
    });

    // NanoGPT reset 936 ms into a summary in Q755. After the provider's
    // recovery policy is exhausted, keep the original messages whenever a
    // chat request still fits. The compaction trigger cap deliberately fires
    // earlier than the route's actual context window.
    const reservedOutputTokens = minimumOutputTokens(
      modelConfig.maxOutputTokens,
    );
    const originalContextFits = promptFitsContextWindow(
      params.promptTokens,
      modelConfig.contextWindow,
      reservedOutputTokens,
    );
    const contextFitEvidence = {
      promptTokens: params.promptTokens,
      hardCapTokens: params.hardCapTokens,
      contextWindow: modelConfig.contextWindow,
      reservedOutputTokens,
      originalContextFits,
    };

    if (outcome.status === "route-paused") {
      // The provider paused this model's family and no other route took the
      // summary; the route-refusal failover logged the failure.
      const message = modelFamilyPausedMessage(t, outcome.hold, model);
      await ctx.dbWriter.emitCompactingFailed({
        messageId: compactingMessageId,
        errorMessage: message,
      });
      streamAbortController.abort(
        new StreamAbortError(
          AbortReason.CONTEXT_WINDOW_GUARD,
          undefined,
          undefined,
          fail({
            message,
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
        ),
      );
      return null;
    }

    if (outcome.status === "input-context-exceeded") {
      const message = t("errors.compactingStreamErrorExpensive", {
        tokens: outcome.inputTokens.toString(),
      });
      await ctx.dbWriter.emitCompactingFailed({
        messageId: compactingMessageId,
        errorMessage: message,
      });
      streamAbortController.abort(
        new StreamAbortError(
          AbortReason.CONTEXT_WINDOW_GUARD,
          undefined,
          undefined,
          fail({ message, errorType: ErrorResponseTypes.BAD_REQUEST }),
        ),
      );
      return null;
    }

    if (outcome.status === "snapshot-failed") {
      const message = noticeTranslation
        .scopedT(ctx.locale)
        .t("notice.saveFailed");
      await ctx.dbWriter.emitCompactingFailed({
        messageId: compactingMessageId,
        errorMessage: message,
      });
      streamAbortController.abort(
        new StreamAbortError(
          AbortReason.CONTEXT_WINDOW_GUARD,
          undefined,
          undefined,
          fail({
            message,
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
        ),
      );
      return null;
    }

    if (outcome.status === "input-unaffordable") {
      await ctx.dbWriter.emitCompactingFailed({
        messageId: compactingMessageId,
        errorMessage: t("errors.insufficientCredits"),
      });
      return null;
    }

    // Empty summary is worse than no compacting — it would erase context.
    if (outcome.status === "empty") {
      const {
        inputTokens,
        outputTokens,
        reasoningTokens,
        reasoningChars,
        finishReason,
      } = outcome;
      const diagnostics = {
        inputTokens,
        outputTokens,
        reasoningTokens,
        finishReason,
        model,
        apiProvider: outcome.apiProvider,
        providerModel: outcome.providerModel,
        providerRequestId: outcome.providerRequestId,
        streamFailureEvidence: {
          compactionInputMessages: compactingMessages.length,
          attemptedCompactedTurns: summarizedTurns.length,
          originalContextRetained: true,
          reasoningChars,
          toolCallCount: outcome.toolCallCount,
        },
      };
      if (outputTokens > 0) {
        // The token totals can be estimates. Preserve the observed reasoning
        // count separately from usage and continue with the original context.
        // Skip compacting and continue stream with original messages — safer than aborting.
        logger.warn(
          "[MidStreamCompacting] No summary text after model output - skipping compacting",
          diagnostics,
        );
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: "Compacting model returned no summary text",
        });
        return null;
      }
      if (originalContextFits) {
        // No summary at all, but the prompt fits without one: the step runs
        // on the original context instead of ending the user's turn.
        logger.warn(
          "[MidStreamCompacting] LLM produced no text output - continuing with the original context",
          { ...diagnostics, ...contextFitEvidence },
        );
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: "Compacting LLM produced no text output",
        });
        return null;
      }
      logger.error(
        "[MidStreamCompacting] LLM produced no text output - treating as compacting failure",
        { ...diagnostics, ...contextFitEvidence },
      );
      await MidStreamCompactingHandler.handleFailure({
        compactingMessageId,
        errorMessage: "Compacting LLM produced no text output",
        ctx,
        streamAbortController,
        t,
      });
      return null;
    }

    if (outcome.status === "stream-error") {
      const errorObj = outcome.error;
      const retryError = RetryError.isInstance(errorObj) ? errorObj : null;
      const lastAttempt = retryError?.lastError ?? errorObj;
      const upstreamError = APICallError.isInstance(lastAttempt)
        ? lastAttempt
        : null;
      const upstreamReason =
        providerErrorTranslationKey(
          upstreamError?.responseBody ?? null,
          upstreamError?.statusCode,
        ) ??
        providerErrorTranslationKey(
          lastAttempt instanceof Error ? lastAttempt.message : errorObj.message,
        );
      const parentAbort =
        abortSignal.reason instanceof Error && isStreamAbort(abortSignal.reason)
          ? abortSignal.reason
          : null;
      const continues = !abortSignal.aborted && originalContextFits;
      const streamErrorMeta = {
        ...outcome.evidence,
        streamFailureEvidence: {
          threadId,
          compactingMessageId,
          parentStep: ctx.tokenStepCount,
          middleTurnsCount: middleTurns.length,
          recentTurnsCount: recentTurns.length,
          lastMiddleRole: middleTurns.at(-1)?.role,
          firstRecentRole: recentTurns.at(0)?.role,
          parentAborted: abortSignal.aborted,
          parentAbortReason: parentAbort?.reason ?? null,
          parentCancelSource: parentAbort?.cancelSource ?? null,
          upstreamStatus: upstreamError?.statusCode ?? null,
          upstreamRetryable: upstreamError?.isRetryable ?? null,
          upstreamReason,
          upstreamConnectionCodes: outcome.evidence.upstreamConnectionCodes,
          requestAttempts: retryError?.errors.length ?? null,
          retryTermination: retryError?.reason ?? null,
          ...contextFitEvidence,
        },
      };
      if (continues) {
        return await MidStreamCompactingHandler.continueWithOriginalContext({
          compactingMessageId,
          error: errorObj,
          metadata: streamErrorMeta,
          ctx,
          logger,
        });
      }
      logger.error("[MidStreamCompacting] Stream error part", errorObj, {
        ...streamErrorMeta,
      });
      // Don't call handleFailure if the outer abort signal is already set —
      // that means the main stream was cancelled by the user, not by us.
      if (!abortSignal.aborted) {
        await MidStreamCompactingHandler.handleFailure({
          compactingMessageId,
          errorMessage: errorObj.message,
          ctx,
          streamAbortController,
          t,
          messageKey:
            upstreamReason === "errors.contextTooLong"
              ? "errors.compactingStreamError"
              : (upstreamReason ?? "errors.compactingException"),
        });
      } else {
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: errorObj.message,
        });
      }
      return null;
    }

    if (outcome.status === "exception") {
      const errorObj = outcome.error;

      // If the outer abort signal fired, this is a user cancellation — don't emit a
      // compacting error on top of it, just mark the compacting message as failed quietly.
      if (abortSignal.aborted) {
        logger.debug(
          "[MidStreamCompacting] Compacting interrupted by stream abort",
          {
            compactingMessageId,
          },
        );
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: "Interrupted",
        });
        return null;
      }

      const upstreamError = APICallError.isInstance(errorObj) ? errorObj : null;
      const failureMeta = {
        model,
        apiProvider: modelConfig.apiProvider,
        providerModel: modelConfig.providerModel,
        ...outcome.evidence,
        streamFailureEvidence: {
          threadId,
          compactingMessageId,
          systemMessageCount: systemMessages.length,
          headCount: head.length,
          middleTurnsCount: middleTurns.length,
          recentTurnsCount: recentTurns.length,
          upstreamStatus: upstreamError?.statusCode,
          upstreamRetryable: upstreamError?.isRetryable,
          upstreamResponseBytes: upstreamError?.responseBody?.length,
          upstreamReason:
            providerErrorTranslationKey(upstreamError?.responseBody ?? null) ??
            providerErrorTranslationKey(errorObj.message),
          upstreamCauseName:
            errorObj.cause instanceof Error ? errorObj.cause.name : null,
          ...contextFitEvidence,
        },
      };
      if (originalContextFits) {
        return await MidStreamCompactingHandler.continueWithOriginalContext({
          compactingMessageId,
          error: errorObj,
          metadata: failureMeta,
          ctx,
          logger,
        });
      }
      logger.error("[MidStreamCompacting] Compacting failed", errorObj, {
        ...failureMeta,
      });
      await MidStreamCompactingHandler.handleFailure({
        compactingMessageId,
        errorMessage: errorObj.message,
        ctx,
        streamAbortController,
        t,
      });
      return null;
    }

    const { compactedSummary } = outcome;

    // A clean finish-less stream can still supply its summary. An interrupted
    // or blank summary cannot replace the middle turns.
    if (outcome.status === "no-finish") {
      if (outcome.interruption === "outer-stream") {
        await ctx.dbWriter.emitCompactingFailed({
          messageId: compactingMessageId,
          errorMessage: "Interrupted",
        });
        return null;
      }
      if (outcome.interruption !== null || compactedSummary.trim() === "") {
        logger.warn(
          outcome.interruption === null
            ? "[MidStreamCompacting] Stream ended without finish part and no summary"
            : "[MidStreamCompacting] Summarizer stream interrupted before finish",
          {
            interruption: outcome.interruption,
            ...outcome.diagnostics,
            ...contextFitEvidence,
          },
        );
        if (originalContextFits) {
          // The prompt fits without the summary: the step runs on it.
          await ctx.dbWriter.emitCompactingFailed({
            messageId: compactingMessageId,
            errorMessage: "Stream ended before producing a complete summary",
          });
          return null;
        }
        await MidStreamCompactingHandler.handleFailure({
          compactingMessageId,
          errorMessage: "Stream ended before producing a complete summary",
          ctx,
          streamAbortController,
          t,
          messageKey: "errors.compactingException",
        });
        return null;
      }
      await ctx.dbWriter.emitCompactingDone({
        messageId: compactingMessageId,
        threadId,
        content: compactedSummary,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        uncachedInputTokens: 0,
        model,
        messagesToCompact: [],
        user,
        creditCost: 0,
      });
    }

    // Build the compacted message array for the SDK.
    // Structure: system messages → current request (always preserved) →
    //            summary of earlier history + middle turns → recent turns verbatim.
    const compacted = buildMidStreamCompactedMessages(
      partition,
      compactedSummary,
    );

    logger.debug("[MidStreamCompacting] Compacting complete", {
      compactingMessageId,
      originalMessageCount: stepMessages.length,
      compactedMessageCount: compacted.length,
      summaryLength: compactedSummary.length,
    });

    return { messages: compacted, compactingMessageId };
  }

  /**
   * The summary failed but the original prompt still fits: mark the
   * compacting bubble failed and let the step run on the uncompacted
   * messages. A failure the provider wrapper already logged as an error row
   * stays that one row (this line is info); anything else is a warning.
   */
  private static async continueWithOriginalContext(params: {
    compactingMessageId: string;
    error: Error;
    metadata: Record<string, LoggerMetadata>;
    ctx: ToolExecutionContextImpl;
    logger: EndpointLogger;
  }): Promise<null> {
    const { compactingMessageId, error, metadata, ctx, logger } = params;
    const message =
      "[MidStreamCompacting] Summary failed - continuing with the original context";
    const evidence = {
      ...metadata,
      errorName: error.name,
      errorMessage: error.message.slice(0, 300),
    };
    if (isProviderFailureLogged(error)) {
      logger.info(message, { ...evidence, providerFailureLogged: true });
    } else {
      logger.warn(message, evidence);
    }
    await ctx.dbWriter.emitCompactingFailed({
      messageId: compactingMessageId,
      errorMessage: error.message,
    });
    return null;
  }

  private static async handleFailure(params: {
    compactingMessageId: string;
    errorMessage: string;
    ctx: ToolExecutionContextImpl;
    streamAbortController: AbortController;
    t: AiStreamT;
    messageKey?: AiStreamTranslationKey;
  }): Promise<void> {
    const { compactingMessageId, errorMessage, ctx, streamAbortController, t } =
      params;

    await ctx.dbWriter.emitCompactingFailed({
      messageId: compactingMessageId,
      errorMessage,
    });

    // The abort handler persists this failure as the turn's error message.
    // A separate live-only error event here used to vanish on reload and
    // left the generic "generation stopped, partial answer saved" as the
    // only record (prod 2026-12-15 yBR5z1frEhiM4W69: NanoGPT reset the
    // summary request mid-body and the user read "stopped" with no answer).
    streamAbortController.abort(
      new StreamAbortError(
        AbortReason.CONTEXT_WINDOW_GUARD,
        undefined,
        undefined,
        fail({
          message: t(params.messageKey ?? "errors.compactingStreamError"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
      ),
    );
  }
}
