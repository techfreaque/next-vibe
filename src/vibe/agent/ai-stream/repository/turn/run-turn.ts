/**
 * The turn itself: context and speech, a shorter history where it is due, the
 * check that everything fits, then the loop. What came of it is in the outcome.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { withLogContext } from "next-vibe/logger/with-log-context";
import { logIncognitoPageContact } from "next-vibe/realtime/server/incognito-page-contact";
import { z } from "zod";

import type { ToolExecutionContext } from "../../../../core/execution-context";
import { DefaultFolderId } from "../../../../core/execution-context";
import { RemoteConnectionRepository } from "../../../../remote-connection/repository";
import { getEnvAvailability } from "../../../availability/env-availability";
import { type ChatMessage, chatThreads, type ToolCall } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { sentParentId, walkToLeaf } from "../../../chat/live-history";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { incognitoPageContactChannel } from "../../incognito-page-contact";
import { subscriptionRunMeter } from "../../providers/native-agent/billing/subscription-run-meter";
import { NativeTurnSession } from "../../providers/native-agent/session";
import { resolveNativeRepository } from "../../providers/native-agent/workspace";
import { isProviderRequestFailureLogged } from "../../providers/wire/provider-failure-receipt";
import { buildSystemPrompt } from "../../system-prompt/builder";
import { GapFillExecutor } from "../attachments/gap-fill-executor";
import { estimateModelMessageTokens } from "../billing/token-estimator";
import {
  absorbUnusedSummary,
  backgroundSummaries,
} from "../compacting/background-summary";
import { createCompactionDecision } from "../compacting/notice";
import { CompactingHandler } from "../compacting/pre-stream";
import { resolveCompactingModel } from "../compacting/summarizer-model";
import {
  buildContextRefusal,
  contextRefusalLogEntry,
  largestAttachedFile,
} from "../context/context-refusal";
import { rebuildWithCompactedHistory } from "../context/history";
import { estimateRequestInputTokens } from "../context/request-input";
import {
  minimumOutputTokens,
  planContextTruncation,
  promptFitsContextWindow,
  shouldTriggerCompacting,
  tokenCalibrationForModel,
} from "../context/token-budget";
import {
  fetchAncestorBranch,
  findLatestThreadMessage,
  walkToLeafMessage,
} from "../context/tree-walk";
import { StreamErrorCatchHandler } from "../errors/errors";
import { reportUnsavedAnswer } from "../errors/unsaved-answer";
import { measuredPromptOfHistory } from "../loop/cut-off-prompt";
import { StreamLoop } from "../loop/loop";
import { ProviderFactory } from "../model-choice/infra";
import { subscribeWakeUpSignal } from "../revival/revival";
import { logHeadlessMissingAssistant } from "../run-result";
import {
  AbortReason,
  isStreamAbort,
  StreamAbortError,
  StreamErrorType,
} from "../run-state/constants";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import { InitialEventsHandler } from "../setup/initial-events-handler";
import { StreamStartHandler } from "../setup/stream-start-handler";
import type { Turn } from "./turn";

export async function runTurn(
  turn: Turn,
  reportProgress: () => void,
): Promise<void> {
  const {
    data,
    userId,
    isPersonTurn,
    startedAt,
    timing,
    lease,
    outcome,
    wsEmit,
    emitTitle,
    incognitoRun,
    incognitoDelivery,
    runOptions,
    turnStepLimit,
    turnCreditLimit,
    loadSavedTurnLimits,
  } = turn;
  const {
    interactiveChat,
    locale,
    logger,
    user,
    isRevival,
    relayReceiver,
    inboundRemoteLoad,
    originInstanceId,
    t: aiStreamT,
    sequenceIdOverride,
    toolsContext,
    maxToolCalls,
    drainRevivalRunId,
    staysThroughDrain,
    parentThreadId,
    awaitResult,
  } = turn.asked;
  const {
    isIncognito,
    modelCost,
    creditBalance,
    freeTierReservationId,
    dailyLimitMessage,
    effectiveParentMessageId,
    effectiveContent,
    effectiveRole,
    threadId,
    isNewThread,
    userMessageId,
    userMessageAuthor,
    userMessageLanded,
    aiMessageId,
    userMessageCreatedAt,
    messages,
    systemPrompt,
    toolConfirmationResults,
    voiceMode,
    voiceTranscription,
    userMessageMetadata,
    fileUploadPromise,
    modelConfig,
    shownPrice,
    tools,
    toolsConfig,
    activeToolNames,
    effectiveCompactTrigger,
    provider,
    nativeMeter,
    streamAbortController,
    cancelStreamControlSub,
    toolExecutionContext,
    bridgeContext,
    systemPromptParams,
  } = turn.ready;
  let { trailingSystemMessage } = turn.ready;
  let nativeSession: NativeTurnSession | undefined;

  const streamAvailability = await getEnvAvailability();

  // Phase-2 confirmation parent: with parallel tools the confirmed
  // message is not necessarily the branch tip (a sibling tool that ran
  // without confirmation chains after it) — walk to the actual leaf so
  // the AI response never branches the chain.
  const lastConfirmed =
    toolConfirmationResults[toolConfirmationResults.length - 1];
  const confirmationParentLeafId =
    lastConfirmed === undefined
      ? undefined
      : isIncognito
        ? walkToLeaf(data.messageHistory ?? [], lastConfirmed.messageId)
        : await walkToLeafMessage(
            threadId,
            lastConfirmed.messageId,
            lastConfirmed.messageId,
          );

  // Initialize stream context, TTS handler, and emit tool confirmations.
  // User MESSAGE_CREATED is emitted below, after the compacting check.
  const { ctx, ttsHandler, emittedToolResultIds } =
    StreamStartHandler.initializeStream({
      userMessageId,
      userMessageLanded,
      aiMessageId,
      effectiveParentMessageId,
      toolConfirmationResults,
      voiceMode,
      fileUploadPromise,
      isNewThread,
      isIncognito,
      threadId,
      messages,
      locale,
      user,
      logger,
      wsEmit,
      emitTitle,
      sequenceIdOverride,
      availability: streamAvailability,
      toolExecutionContext: toolExecutionContext,
      streamRunId: toolExecutionContext.streamRunId,
      confirmationParentLeafId,
    });
  ctx.turnTiming = timing;
  if (incognitoRun) {
    const sent = data.messageHistory ?? [];
    const sentParent = sentParentId(sent, effectiveParentMessageId);
    ctx.readIncognitoRows = (): ChatMessage[] => [
      ...sent,
      ...incognitoRun
        .rows()
        .map((row) =>
          sentParent && row.parentId === effectiveParentMessageId
            ? { ...row, parentId: sentParent }
            : row,
        ),
    ];
  }
  ctx.reportRunProgress = reportProgress;

  // Tear down the stream-control pub/sub subscription when the stream ends
  // (normal completion). A cancel signal auto-settles the subscription; this
  // covers the no-cancel path so the bus handler is never left dangling.
  ctx.onCleanup(cancelStreamControlSub);

  // The thread row vanished mid-stream (deleted by a moderator/admin
  // while another user streams, by a sync/mirror delete): every further
  // write would be dropped, so stop the loop instead of calling and
  // billing tools into the void. The thread-delete cancel signal only
  // reaches the deleting user's own channel - this covers everyone.
  ctx.dbWriter.onThreadGone = (): void => {
    if (!streamAbortController.signal.aborted) {
      streamAbortController.abort(
        new StreamAbortError(
          AbortReason.USER_CANCELLED,
          undefined,
          "thread-gone",
        ),
      );
    }
  };

  // A credit deduction failed even after retry: billing fails closed —
  // stop before the next billed step/tool instead of running free.
  ctx.dbWriter.onBillingFailed = (): void => {
    if (!streamAbortController.signal.aborted) {
      streamAbortController.abort(
        new StreamAbortError(AbortReason.BILLING_FAILED),
      );
    }
  };

  // Background-task guard (budget cap / turn or tool-call ceiling): stop
  // before the next billed step, same shape as the billing fail-closed.
  ctx.dbWriter.onTaskGuardTripped = (reason): void => {
    if (!streamAbortController.signal.aborted) {
      streamAbortController.abort(new StreamAbortError(reason));
    }
  };

  // Wire toolExecutionContext.pendingToolMessages into ToolExecutionContext so
  // tools-loader can inject the correct currentToolMessageId per toolCallId
  // before calling each tool's execute() - parallel-safe, no polling needed.
  toolExecutionContext.pendingToolMessages = ctx.pendingToolMessages;
  // Same-step provider toolCallId collisions (see duplicateToolCallKeys
  // on toolExecutionContext) - tools-loader's execute() wrapper needs these to
  // resolve which pendingToolMessages entry it corresponds to.
  toolExecutionContext.duplicateToolCallKeys = ctx.duplicateToolCallKeys;
  toolExecutionContext.executeClaimCount = ctx.executeClaimCount;
  // toolsOverride closures (relay receiver) hold their OWN pre-stream
  // context — wire the live map onto it too, or wakeUp/detach dispatches
  // from those tools never resolve a tool message id and lose their park
  // anchor (pendingCallId) + revival registration.
  if (toolsContext) {
    toolsContext.pendingToolMessages = ctx.pendingToolMessages;
    toolsContext.duplicateToolCallKeys = ctx.duplicateToolCallKeys;
    toolsContext.executeClaimCount = ctx.executeClaimCount;
    // The park/revival anchors also need the live thread identity —
    // registerPendingCall stores threadId for wakeUp revival and the
    // completion handler schedules resume-stream against it. A null
    // threadId silently skips the resume-stream scheduling.
    toolsContext.threadId = toolExecutionContext.threadId;
    // Confirmation gating: applyConfirmationGate skips pure-headless
    // contexts (headless && !relayReceiver) and reads the caller's
    // confirmationOverrides — without these the receiver executes
    // requiresConfirmation tools WITHOUT approval.
    toolsContext.relayReceiver = toolExecutionContext.relayReceiver;
    toolsContext.confirmationOverrides =
      toolExecutionContext.confirmationOverrides;
    // MUTABLE coordination state must be SHARED, not copied: tools set
    // flags mid-stream (await-task → waitingForRemoteResult +
    // pendingTimeoutMs, confirmation gate → stepHasToolsAwaitingConfirmation,
    // wakeUp suppression → suppressedWakeUpToolMessageIds) and the LOOP
    // reads them from ITS toolExecutionContext (stop conditions, park logic) —
    // and vice versa (currentToolMessageId/leafMessageId are written by
    // the loop and read by tools). A one-way field copy silently drops
    // every flag set after this point (observed: relay-receiver
    // await-task set waitingForRemoteResult on the tools context, the
    // loop never paused, the model re-polled forever). Accessor-bridge
    // them so the tools context is a live view onto the loop's
    // stream context.
    const bridgeField = <K extends keyof ToolExecutionContext>(
      field: K,
    ): TypedPropertyDescriptor<ToolExecutionContext[K]> => ({
      configurable: true,
      enumerable: true,
      get: () => toolExecutionContext[field],
      set: (value) => {
        toolExecutionContext[field] = value;
      },
    });
    for (const field of [
      "waitingForRemoteResult",
      "pendingTimeoutMs",
      "stepHasToolsAwaitingConfirmation",
      "suppressedWakeUpToolMessageIds",
      "callerCallbackMode",
      "currentToolMessageId",
      "aiMessageId",
      "leafMessageId",
      "cortexLedger",
    ] as const) {
      Object.defineProperty(toolsContext, field, bridgeField(field));
    }
  }

  // Wire emitPartialToolResult so long-running tools (e.g. ai-run) can
  // stream intermediate state (like a sub-thread ID) before completion.
  toolExecutionContext.emitPartialToolResult = async (
    partialResult,
  ): Promise<void> => {
    const toolMessageId = toolExecutionContext.currentToolMessageId;
    if (!toolMessageId) {
      return;
    }
    // Look up the pending tool data by messageId (callerToolCallId may not be
    // set for the default inline execution path in tools-loader).
    let pendingToolCall: { toolCallData: { toolCall: ToolCall } } | undefined;
    for (const entry of ctx.pendingToolMessages.values()) {
      if (entry.messageId === toolMessageId) {
        pendingToolCall = entry;
        break;
      }
    }
    if (!pendingToolCall) {
      return;
    }
    const partialToolCall = {
      ...pendingToolCall.toolCallData.toolCall,
      result: partialResult,
      isPartial: true,
    };
    await ctx.dbWriter.emitPartialToolResult({
      toolMessageId,
      toolCall: partialToolCall,
    });
  };

  // Wire stop-signal into Agent SDK provider so it can abort its internal loop
  // when endLoop / approve / wakeUp flags are set. The Agent SDK doesn't emit
  // finish-step between turns, so this callback replaces the finish-step abort.

  // Subscribe to wake-up signal so resume-stream can hand a completed
  // wakeUp result to this LIVE stream. prepareStep drains the pending
  // injections: the deferred message is written at the live chain tip
  // and the result is injected into the in-flight context as the next
  // step (spec: "stream still running → result injected into current
  // turn"). Payloads that arrive after the final step stay undrained
  // and fall through to the post-stream revival batch below.
  const unsubscribeWakeUp = subscribeWakeUpSignal(
    threadId,
    user,
    logger,
    (payload) => {
      logger.debug(
        "[WakeUp] Signal received - queued for live-stream injection",
        {
          threadId,
          toolMessageId: payload.toolMessageId,
        },
      );
      outcome.wakeUps.push(payload);
      ctx.pendingWakeUpInjections.push(payload);
    },
  );
  ctx.onCleanup(unsubscribeWakeUp);

  let streamLoop: StreamLoop | undefined;
  try {
    // Pre-stream compaction replaces everything before a newly inserted
    // user message. A continuation has no such row, so preserve its user
    // prompt and completed tool results as the active turn.
    const continuingExistingTurn =
      lastConfirmed !== undefined || userMessageId === null;
    const endDecision = timing.phase("compactionDecision");
    const compactingCheck = await shouldTriggerCompacting({
      threadId,
      currentUserMessageId: userMessageId,
      currentUserContent: effectiveContent,
      currentUserRole: effectiveRole,
      currentUserMetadata: userMessageMetadata,
      userId,
      parentMessageId:
        lastConfirmed?.messageId ??
        (isIncognito
          ? sentParentId(data.messageHistory ?? [], effectiveParentMessageId)
          : effectiveParentMessageId),
      isIncognito,
      messageHistory: data.messageHistory ?? undefined,
      systemPrompt,
      tools,
      modelConfig,
      timezone: data.timezone,
      rootFolderId: data.rootFolderId,
      locale,
      logger,
      compactTrigger: isRevival
        ? Number.MAX_SAFE_INTEGER
        : effectiveCompactTrigger,
      continuingExistingTurn,
      toolExecutionContext: toolExecutionContext,
      reportTiming: (decision) => timing.recordCompactionDecision(decision),
    });
    endDecision();
    // Compacting can shorten older turns, never the protected newest
    // user input. Skip the provider compaction call if that input alone
    // will still trigger the hard refusal below.
    // The model's tokenizer family scales the estimate
    // (core/token-calibration.ts, measured per family).
    const tokenCalibration = tokenCalibrationForModel(modelConfig.id);
    const latestUser = messages.findLast((message) => message.role === "user");
    const reservedOutputTokens = minimumOutputTokens(
      modelConfig.maxOutputTokens,
    );
    const latestUserTokens = await estimateRequestInputTokens({
      messages: latestUser ? [latestUser] : [],
      route: modelConfig,
    });
    const promptOverheadTokens = await estimateRequestInputTokens({
      messages: messages.filter((message) => message.role === "system"),
      systemPrompt,
      tools,
      route: modelConfig,
    });
    const latestUserFarOverBudget = !promptFitsContextWindow(
      latestUserTokens + promptOverheadTokens,
      compactingCheck.modelContextWindow,
      reservedOutputTokens,
    );
    const currentUserCannotFit =
      compactingCheck.currentUserMessage?.role === ChatMessageRole.USER &&
      latestUserFarOverBudget;
    const shouldCompact =
      compactingCheck.shouldCompact && !currentUserCannotFit;

    logger.debug("[Compacting] Check result", {
      shouldCompact,
      totalTokens: compactingCheck.totalTokens,
      messagesToCompactCount: compactingCheck.messagesToCompact.length,
      lastCompactingMessage: compactingCheck.lastCompactingMessage?.id,
    });
    // Store estimated input tokens from compacting check so streaming token
    // pushes include promptTokens without recalculating.
    ctx.estimatedInputTokens = compactingCheck.totalTokens;
    // An incognito history comes from the client: never a price input.
    ctx.measuredPrompt =
      isIncognito || shouldCompact
        ? null
        : measuredPromptOfHistory(
            compactingCheck.branchMessages,
            modelConfig.id,
          );

    // Emit USER MESSAGE_CREATED AFTER the compacting check so ordering is always correct:
    // - Non-compacting: user message emitted here with original parentId
    // - Compacting: CompactingHandler emits it with parentId = compactingMessageId
    // NEVER for confirmation turns: no user-message ROW is created for
    // them (createUserMessageWithAttachments skips) — emitting one materializes an
    // empty phantom user leaf on every mirror.
    if (
      userMessageId &&
      data.operation !== "answer-as-ai" &&
      toolConfirmationResults.length === 0 &&
      !shouldCompact
    ) {
      InitialEventsHandler.emitUserMessage({
        userMessageId,
        threadId,
        operation: data.operation,
        effectiveParentMessageId,
        effectiveContent,
        model: data.model,
        skill: data.skill,
        user,
        dbWriter: ctx.dbWriter,
        logger,
        isNewThread,
        author: userMessageAuthor,
        voiceTranscription,
        userMessageMetadata,
      });
    }

    if (!shouldCompact && !isRevival && !isIncognito) {
      // The history the summary covered grows on: no later turn can use it.
      backgroundSummaries.discard(threadId, "not-needed", logger);
    }

    const decideCompaction =
      interactiveChat &&
      isPersonTurn &&
      !user.isPublic &&
      !inboundRemoteLoad &&
      !originInstanceId &&
      data.rootFolderId !== DefaultFolderId.BACKGROUND &&
      data.rootFolderId !== DefaultFolderId.REMOTE
        ? createCompactionDecision({
            user,
            locale,
            logger,
            threadId,
            signal: streamAbortController.signal,
            context: toolExecutionContext,
            timing,
          })
        : undefined;

    if (shouldCompact) {
      const saveCompactingState = await decideCompaction?.(
        effectiveCompactTrigger,
      );
      if (streamAbortController.signal.aborted) {
        ctx.cleanup();
        return;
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
      // A summary made after the previous reply (background-summary.ts)
      // spares this turn the wait. Emergency and retry stay blocking.
      const blockingPath =
        compactingCheck.isEmergencyCompact ||
        compactingCheck.failedCompactingMessage !== null;
      if (blockingPath || !userId || isIncognito) {
        backgroundSummaries.discard(threadId, "blocking-path", logger);
      }
      const preparedSummary =
        !blockingPath && userId && !isIncognito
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
      if (streamAbortController.signal.aborted) {
        // Stop can land after take resolved but before this run resumes.
        // A summary that never gets applied must never reach the ledger.
        if (preparedSummary) {
          void absorbUnusedSummary(preparedSummary, "cancelled", logger);
        }
        ctx.cleanup();
        return;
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
          return;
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
        const unaffordable =
          compactingResult.failureCause === "input-unaffordable";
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
          return;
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
          : measuredPromptOfHistory(
              compactingCheck.branchMessages,
              modelConfig.id,
            );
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
          logger.debug(
            "[Compacting] Refreshed cortex context for rebuilt history",
          );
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
          return;
        }

        // Update messages array for main stream
        messages.length = 0;
        messages.push(...rebuiltHistory);
      }

      // Update ctx so the AI response has the correct parent.
      // Chain: effectiveParent → compacting → user → AI
      ctx.currentParentId =
        userMessageId ?? compactingResult.compactingMessageId;

      logger.debug("[Compacting] Updated messages for main stream", {
        messageCount: messages.length,
        compactingMessageId: compactingResult.compactingMessageId,
        contextParentId: ctx.currentParentId,
      });
    }

    // Hard-truncate safety net: drop oldest non-system messages if we are
    // still over the model's context window (e.g. compacting wasn't enough,
    // or a single message is enormous).
    const messagesBeforeTruncation = messages.length;
    const truncation = await planContextTruncation(
      messages,
      compactingCheck.modelContextWindow,
      systemPrompt,
      tools,
      data.model,
      reservedOutputTokens,
      modelConfig,
      continuingExistingTurn,
    );
    const truncated = truncation.messages;
    if (truncated.length !== messages.length) {
      messages.length = 0;
      messages.push(...truncated);
    }

    // What is left after compaction and truncation (system + the
    // current user turn at least) plus the output the provider reserves
    // does not fit the window: the provider can only reject it, after
    // we paid for the attempt and showed a generic failure (prod
    // 2026-11-27 19:42: a 3.5 MB text attachment to a 32k model;
    // 2026-12-08 01:10: 61,441 Spanish prompt tokens + 4,096 output on
    // a 65,536 window). Refuse before any model call, nothing is
    // charged. The estimate is script-aware and errs on the high side.
    const contextEstimate = await estimateRequestInputTokens({
      messages,
      systemPrompt,
      tools,
      route: modelConfig,
    });
    // Record the estimate with and without route calibration for comparison
    // with the provider's reported prompt tokens.
    timing.recordPromptEstimate({
      tokens: contextEstimate,
      uncalibratedTokens: await estimateRequestInputTokens({
        messages,
        systemPrompt,
        tools,
      }),
    });
    const refuseForContext =
      Boolean(threadId) &&
      !promptFitsContextWindow(
        contextEstimate,
        compactingCheck.modelContextWindow,
        reservedOutputTokens,
      );
    // The truncation outcome is its own row, except when this turn is
    // refused: the refusal row below carries it (one row per event).
    if (truncation.report && !refuseForContext) {
      const truncationLogger = withLogContext(logger, {
        contextWindowStage: "before-provider",
      });
      if (truncation.report.stillOverLimit) {
        truncationLogger.warn(
          truncation.report.message,
          truncation.report.detail,
        );
      } else {
        truncationLogger.info(
          truncation.report.message,
          truncation.report.detail,
        );
      }
    }
    if (threadId && refuseForContext) {
      // Nothing of the user's message is cut: the refusal names the
      // models that can read all of it, or says how to make it fit.
      const contextRefusal = buildContextRefusal({
        promptTokens: contextEstimate,
        reservedOutputTokens,
        current: modelConfig,
        hasAttachments: (userMessageMetadata?.attachments?.length ?? 0) > 0,
        largestFile: largestAttachedFile(messages, (text) =>
          estimateModelMessageTokens(
            [{ role: "user", content: text }],
            tokenCalibration,
          ),
        ),
        user,
        availability: streamAvailability,
        locale,
      });
      const refusalLog = contextRefusalLogEntry(contextRefusal);
      const refusalEvidence = {
        model: data.model,
        presentedCause: contextRefusal.causeKey,
        suggestedModelIds: contextRefusal.suggestedModelIds,
        neededTokens: contextRefusal.neededTokens,
        largestAvailableWindow: contextRefusal.largestWindow,
        truncation: truncation.report?.detail ?? null,
        modelContextWindow: compactingCheck.modelContextWindow,
        estimatedTokens: contextEstimate,
        latestUserTokens,
        currentUserTextLength: effectiveContent?.length ?? 0,
        currentUserAttachmentCount:
          userMessageMetadata?.attachments?.length ?? 0,
        skippedCompactionForProtectedInput:
          compactingCheck.shouldCompact && currentUserCannotFit,
        streamFailureEvidence: {
          providerRequestSent: false,
          configuredContextWindow: compactingCheck.modelContextWindow,
          refusalAtTokens:
            compactingCheck.modelContextWindow - reservedOutputTokens,
          systemPromptChars: systemPrompt.length,
          messagesBeforeTruncation,
          offeredToolCount: Object.keys(tools ?? {}).length,
          latestUserFarOverBudget,
        },
        reservedOutputTokens,
        messageCount: messages.length,
      };
      if (refusalLog.level === "info") {
        logger.info(refusalLog.message, refusalEvidence);
      } else {
        logger.warn(refusalLog.message, refusalEvidence);
      }
      const contextRefusalError = fail({
        message: contextRefusal.message,
        errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
      });
      await ctx.dbWriter.emitErrorMessage({
        threadId,
        errorType: StreamErrorType.STREAM_ERROR,
        error: contextRefusalError,
        content: contextRefusal.message,
        parentId: ctx.lastParentId,
        sequenceId: ctx.lastSequenceId,
        user,
        causeKey: contextRefusal.causeKey,
      });
      // Headless callers (ai-run on CLI/MCP, cron, sub-agents) get the
      // same answer as the bubble instead of an empty result.
      outcome.refusal = contextRefusalError;
      ctx.cleanup();
      return;
    }

    // Mark thread as streaming before gap-fill so the UI shows activity
    // during potentially long vision/STT bridge calls.
    if (threadId) {
      ctx.dbWriter.emitStreamingStateChanged({
        threadId,
        state: ThreadStreamingState.STREAMING,
      });
    }

    // Gap-fill: replace unsupported attachment parts with text variants
    // via vision bridge / STT.
    {
      const chatHistory = [
        ...compactingCheck.branchMessages,
        ...(compactingCheck.currentUserMessage
          ? [compactingCheck.currentUserMessage]
          : []),
      ];
      const endBridge = timing.phase("attachmentBridge");
      const gapFilledMessages = await GapFillExecutor.runGapFill({
        messages,
        chatHistory,
        currentUserMessageId: userMessageId ?? null,
        activeModel: modelConfig,
        bridgeContext,
        dbWriter: ctx.dbWriter,
        abortSignal: streamAbortController.signal,
        isIncognito,
        logger,
        user,
        locale,
        toolExecutionContext: toolExecutionContext,
        recordBridgeCall: (sample): void =>
          timing.recordAttachmentBridgeCall(sample),
      });
      messages.length = 0;
      messages.push(...gapFilledMessages);
      endBridge();
    }

    logger.debug("[AI Stream] Starting StreamLoop", {
      messageCount: messages.length,
      hasTools: !!tools,
      modelId: data.model,
    });

    const nativeModel =
      modelConfig.apiProvider === ApiProvider.NATIVE_AGENT ||
      modelConfig.apiProvider === ApiProvider.CLAUDE_CODE;
    let streamProvider = provider;
    const streamRunId = toolExecutionContext.streamRunId;
    if (runOptions.data?.threadOptions && !isIncognito) {
      await db
        .update(chatThreads)
        .set({ nativeOptions: runOptions.data.threadOptions })
        .where(eq(chatThreads.id, threadId));
    }
    if (nativeModel && streamRunId) {
      if (
        !isIncognito &&
        !relayReceiver &&
        !inboundRemoteLoad &&
        !originInstanceId
      ) {
        LocalStreamRuns.setNativeChat(threadId, streamRunId, {
          assistantId: aiMessageId,
          parentId: ctx.currentParentId ?? null,
          sequenceId: ctx.sequenceId,
          modelId: data.model,
          skill: data.skill ?? null,
          ownerMetered: Boolean(toolExecutionContext.ownerUsageRun),
        });
      }
      // Read the final branch after compaction and confirmed tool writes.
      const chain = await fetchAncestorBranch(
        threadId,
        ctx.currentParentId,
        logger,
      );
      nativeSession = new NativeTurnSession({
        threadId,
        instanceId: RemoteConnectionRepository.deriveDefaultSelfInstanceId(),
        runId: streamRunId,
        chain,
        compactionGeneration:
          chain.findLast(
            (message) =>
              message.metadata?.isCompacting &&
              !message.metadata.compactingFailed,
          )?.id ?? null,
      });
      streamProvider = ProviderFactory.getProviderForModel(
        modelConfig,
        logger,
        toolExecutionContext,
        undefined,
        "chat-stream",
        timing,
        undefined,
        nativeMeter,
        nativeSession,
        runOptions.data?.policy
          ? runOptions.data.policy.repository
          : resolveNativeRepository({
              scopes: agentEnv.NATIVE_AGENT_REPO_SCOPES,
              threadId,
              skillId: data.skill,
            }),
        runOptions.data?.policy,
      );
    }

    streamLoop = new StreamLoop({
      provider: streamProvider,
      nativeSession,
      modelConfig,
      shownPrice,
      messages,
      streamAbortController,
      systemPrompt,
      trailingSystemMessage,
      tools,
      toolsConfig,
      activeToolNames,
      timing,
      ctx,
      threadId,
      model: data.model,
      skill: data.skill,
      isIncognito,
      // Event fan-out resolves a relay context even for local threads.
      // Only actual remote execution uses a different database.
      canCheckpointForDrain:
        !staysThroughDrain &&
        !isIncognito &&
        !!userId &&
        (!awaitResult || !!drainRevivalRunId) &&
        !nativeModel &&
        !relayReceiver &&
        !inboundRemoteLoad &&
        !originInstanceId &&
        !lease.claim?.backgroundMain &&
        !ttsHandler,
      userId,
      emittedToolResultIds,
      ttsHandler,
      user,
      locale,
      logger,
      t: aiStreamT,
      toolExecutionContext,
      creditBalance,
      freeTierReservationId,
      createMeter: nativeMeter ? subscriptionRunMeter(nativeMeter) : undefined,
      onModelStepUsage:
        !nativeMeter && toolExecutionContext.ownerUsageRun
          ? (step, requestStartedAt): void =>
              toolExecutionContext.ownerUsageRun?.noteSdkStep(
                modelConfig,
                step,
                requestStartedAt,
              )
          : undefined,
      dailyLimitMessage,
      modelCost,
      maxToolCalls,
      reasoningEffort: runOptions.data?.effort,
      turnStepLimit,
      turnCreditLimit,
      refreshTurnLimits: loadSavedTurnLimits,
      imageSize: data.imageSize ?? undefined,
      imageQuality: data.imageQuality ?? undefined,
      musicDuration: data.musicDuration ?? undefined,
      systemPromptParams,
      // A native turn is one step: mid-stream compaction would call the
      // native model for a summary, so it stays off.
      midStreamCompactingThreshold:
        tools && !nativeModel ? effectiveCompactTrigger : 0,
      midStreamCompactingParams: {
        decideCompaction,
        model: data.model,
        skill: data.skill,
        threadId,
        isIncognito,
        userId,
        user,
        providerModel: provider.chat(modelConfig.providerModel),
        t: aiStreamT,
      },
    });
    const refusal = await streamLoop.run();

    if (refusal) {
      outcome.refusal = refusal;
      return;
    }

    // After stream completes, capture the last assistant message ID from the writer.
    // In a tool loop there can be multiple assistant messages; lastAssistantMessageId
    // on the writer is updated on every write so it always holds the final one.
    if (ctx.drainHandoffBudget && ctx.lastParentId) {
      outcome.drainHandoff = {
        leafMessageId: ctx.lastParentId,
        ...ctx.drainHandoffBudget,
      };
    }
    if (
      !ctx.dbWriter.lastAssistantMessageId &&
      awaitResult &&
      !outcome.drainHandoff
    ) {
      // The pre-generated assistant ID never reached the DB. Find a
      // committed ID for callers that chain follow-up messages.
      const lastCommitted = isIncognito
        ? null
        : await findLatestThreadMessage(threadId);
      if (lastCommitted) {
        outcome.lastAiMessageId = lastCommitted.id;
      }
      const reason =
        streamAbortController.signal.reason instanceof Error
          ? streamAbortController.signal.reason
          : null;
      const streamAbort =
        reason instanceof Error && isStreamAbort(reason) ? reason : null;
      const abortReason = streamAbort?.reason ?? null;
      const providerCause =
        ctx.providerFailureFinishReason === "content-filter"
          ? "provider-content-filter"
          : ctx.lastProviderErrorText || ctx.providerFailureFinishReason
            ? "provider-failure"
            : "no-answer";
      outcome.cancelledBeforeOutput = logHeadlessMissingAssistant(logger, {
        aiMessageId,
        resolvedLastAiMessageId: lastCommitted?.id ?? null,
        threadId,
        missingAssistantCause:
          abortReason ??
          (ctx.dbWriter.threadGoneWrites > 0
            ? "thread-gone"
            : ctx.turnHasAnswerText
              ? "answer-streamed-without-write"
              : providerCause),
        // Why nothing was written: the upstream error part (if any)
        // plus which model/provider produced it, and the caller chain
        // (parentThreadId = the thread whose tool spawned this run).
        providerError:
          ctx.lastProviderErrorText ?? ctx.providerFailureFinishReason,
        model: data.model,
        apiProvider: streamLoop.p.modelConfig.apiProvider,
        providerModel: streamLoop.p.modelConfig.providerModel,
        isIncognito,
        parentThreadId: parentThreadId ?? null,
        streamFailureEvidence: {
          finishReason: ctx.providerFinishReason,
          aborted: streamAbortController.signal.aborted,
          abortHandled: ctx.abortHandled,
          abortReason,
          cancelSource: streamAbort?.cancelSource,
          ...ctx.toolLoopFailureEvidence(),
          providerRequestIds: [
            ...new Set([...ctx.providerJobIds, ctx.activeProviderRequestId]),
          ].filter((id) => id !== null && /^[a-z0-9_.:-]{1,128}$/i.test(id)),
          answerTextStreamed: ctx.turnHasAnswerText,
          completedSteps: ctx.tokenStepCount,
          threadGoneWrites: ctx.dbWriter.threadGoneWrites,
          creditsDeducted: ctx.dbWriter.totalCreditsDeducted,
          terminalProviderFailure: ctx.providerFailureFinishReason,
          providerFailureRecorded:
            ctx.lastProviderErrorRecorded ||
            isProviderRequestFailureLogged(ctx.activeProviderRequestId),
          recoveredFrom: lastCommitted ? "stored-thread-tip" : null,
          lastWriterParentId: ctx.lastParentId,
          pendingToolCount: ctx.pendingToolMessages.size,
        },
      });
    }
  } catch (error) {
    // Cancel TTS to avoid wasting API calls + credits after error/disconnect
    if (ttsHandler) {
      ttsHandler.cancel();
    }

    if (streamAbortController.signal.aborted) {
      // AbortErrorHandler should have already run in StreamExecutionHandler.
      // Log and continue - the finally block will emit STREAM_FINISHED.
      logger.debug(
        "[AI Stream] Post-abort error in outer catch (abort already handled)",
        {
          abortHandled: ctx.abortHandled,
          error: error instanceof Error ? error.message : String(error),
        },
      );
    } else {
      outcome.providerErrorText = parseError(error).message;
      await StreamErrorCatchHandler.handleError({
        error:
          error instanceof Error
            ? error
            : (z.json().safeParse(error).data ?? parseError(error)),
        ctx,
        model: data.model,
        modelConfig: streamLoop?.p.modelConfig ?? modelConfig,
        threadId,
        user,
        logger,
        t: aiStreamT,
      });
    }
  } finally {
    await reportUnsavedAnswer({
      dbWriter: ctx.dbWriter,
      threadId,
      parentId: ctx.lastParentId,
      sequenceId: ctx.lastSequenceId,
      user,
      t: aiStreamT,
      logger,
    });
    timing.log(
      logger,
      data.model,
      (streamLoop?.p.modelConfig ?? modelConfig).apiProvider,
      toolExecutionContext.streamRunId,
    );
    // Compaction, tool steps and finalization all charge this run's writer.
    // Capture even when the provider returned before an assistant row existed.
    outcome.settle(ctx);
    if (incognitoDelivery) {
      logIncognitoPageContact(
        logger,
        incognitoPageContactChannel(
          user.isPublic ? user.leadId : user.id,
          threadId,
        ),
        {
          kind: "finished",
          at: Date.now(),
          startedAt,
          reportedModelUsd: ctx.upstreamCostUsd,
          estimatedModelUsd: ctx.upstreamFallbackCostUsd,
          deductedCredits: outcome.totalCreditsDeducted,
        },
      );
    }
  }
}
