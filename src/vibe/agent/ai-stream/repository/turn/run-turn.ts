/**
 * The turn itself: context and speech, a shorter history where it is due, the
 * check that everything fits, then the loop. What came of it is in the outcome.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { withLogContext } from "next-vibe/logger/with-log-context";
import { logIncognitoPageContact } from "next-vibe/realtime/server/incognito-page-contact";
import { z } from "zod";

import { DefaultFolderId } from "../../../../core/execution-context";
import { RemoteConnectionRepository } from "../../../../remote-connection/repository";
import { getEnvAvailability } from "../../../availability/env-availability";
import { type ChatMessage, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { sentParentId, walkToLeaf } from "../../../chat/live-history";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { incognitoPageContactChannel } from "../../incognito-page-contact";
import { subscriptionRunMeter } from "../../providers/native-agent/billing/subscription-run-meter";
import { NativeTurnSession } from "../../providers/native-agent/session";
import { resolveNativeRepository } from "../../providers/native-agent/workspace";
import { GapFillExecutor } from "../attachments/gap-fill-executor";
import { backgroundSummaries } from "../compacting/background-summary";
import { createCompactionDecision } from "../compacting/notice";
import { estimateRequestInputTokens } from "../context/request-input";
import {
  minimumOutputTokens,
  planContextTruncation,
  promptFitsContextWindow,
  shouldTriggerCompacting,
  tokenCalibrationForModel,
} from "../context/token-budget";
import { fetchAncestorBranch, walkToLeafMessage } from "../context/tree-walk";
import { StreamErrorCatchHandler } from "../errors/errors";
import { reportUnsavedAnswer } from "../errors/unsaved-answer";
import { measuredPromptOfHistory } from "../loop/cut-off-prompt";
import { StreamLoop } from "../loop/loop";
import { ProviderFactory } from "../model-choice/infra";
import { subscribeWakeUpSignal } from "../revival/revival";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import { InitialEventsHandler } from "../setup/initial-events-handler";
import { StreamStartHandler } from "../setup/stream-start-handler";
import { connectTools } from "./connect-tools";
import { reportMissingAnswer } from "./missing-answer";
import { refuseTooLong } from "./refuse-too-long";
import { shortenHistory } from "./shorten-history";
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
    maxToolCalls,
    drainRevivalRunId,
    staysThroughDrain,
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

  connectTools(turn, ctx);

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
      const shortened = await shortenHistory({
        turn,
        ctx,
        compactingCheck,
        decideCompaction,
        latestUserTokens,
        streamAvailability,
      });
      if (!shortened) {
        return;
      }
      trailingSystemMessage = shortened.trailingSystemMessage;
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
      await refuseTooLong({
        turn,
        ctx,
        compactingCheck,
        contextEstimate,
        currentUserCannotFit,
        latestUserFarOverBudget,
        latestUserTokens,
        messagesBeforeTruncation,
        reservedOutputTokens,
        streamAvailability,
        tokenCalibration,
        truncation,
      });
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
      await reportMissingAnswer(turn, ctx, streamLoop.p.modelConfig);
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
