/**
 * AI Stream Repository
 * Handles AI streaming chat functionality with thread/message creation
 */

import "server-only";

import { DrizzleQueryError } from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { trackPendingDbWork } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { CreditUsageChannel } from "@/credits/usage-channel";
import {
  currentCreditUsageChannel,
  runWithChatCreditUsage,
} from "@/credits/usage-channel-context";

import { DefaultFolderId } from "../../../core/execution-context";
import { getEnvAvailability } from "../../availability/env-availability";
import { ThreadStreamingState } from "../../chat/enum";
import { createFolderContentsEmitter } from "../../chat/folder-contents/[rootFolderId]/emitter";
import {
  createMessagesEmitter,
  type MessagesWsEmit,
} from "../../chat/threads/[threadId]/messages/emitter";
import {
  createThreadsGetEmitter,
  emitThreadCreated,
} from "../../chat/threads/emitter";
import { projectFolderOf } from "../providers/native-agent/options/resolve";
import type { AiStreamPostResponseOutput } from "../stream/definition";
import type { SetupCreditRefusal } from "./billing/credit-validator-handler";
import { scheduleBackgroundSummary } from "./compacting/background-summary";
import { emitSetupError, emitStreamCreationError } from "./errors/errors";
import { admitTurn } from "./intake/admit-turn";
import { endQueuedStart, refuseQueuedStart } from "./intake/queued-start";
import { type TurnLease } from "./intake/turn-admission";
import {
  IncognitoTurnDeliveryCollector,
  NO_DELIVERY_STORE,
} from "./messages/incognito-delivery";
import { trackActiveRun } from "./run-state/active-loops";
import { AbortReason, isStreamAbort } from "./run-state/constants";
import {
  clearStreamingState,
  setStreamingStateWaiting,
} from "./run-state/stream";
import {
  clearSettledBackgroundHeartbeat,
  releaseThreadRun,
} from "./run-state/streaming-state";
import { type HeadlessAiStreamResult, setupAiStream } from "./setup/setup";
import { settleSetupRefusal } from "./setup/setup-refusal";
import { TurnTiming } from "./timing/turn-timing";
import { executeTurn } from "./turn/execute-turn";
import type { Turn } from "./turn/turn";
import { TurnOutcome } from "./turn/turn-outcome";
import type { CreateAiStreamParams } from "./turn/turn-params";

/**
 * The single source of truth for createAiStream's parameters. The overloads
 * are expressed as intersections with { awaitResult: true } / { awaitResult?: false }
 * so the ~20-field list exists exactly ONCE (it used to be typed three times
 * and had drifted between the copies).
 */

export class AiStreamRepository {
  /**
   * Extract user identifiers from request
   */
  private static extractUserIdentifiers(
    user: JwtPayloadType,
    request: NextRequest | undefined,
    awaitResult: boolean,
  ): {
    userId: string | undefined;
    leadId: string;
    ipAddress?: string;
  } {
    const userId = !user.isPublic && user.id ? user.id : undefined;

    const ipAddress = request
      ? request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        undefined
      : awaitResult
        ? "headless"
        : "cli";

    return { userId, leadId: user.leadId, ipAddress };
  }

  /** Headless overload - returns structured result with threadId + lastAiMessageId */
  static createAiStream(
    params: CreateAiStreamParams & { awaitResult: true },
  ): Promise<ResponseType<HeadlessAiStreamResult>>;

  /** Interactive overload - returns response output (events stream via WS) */
  static createAiStream(
    params: CreateAiStreamParams & { awaitResult?: false },
  ): Promise<ResponseType<AiStreamPostResponseOutput>>;

  static async createAiStream(
    params: CreateAiStreamParams & { awaitResult?: boolean },
  ): Promise<
    | ResponseType<AiStreamPostResponseOutput>
    | ResponseType<HeadlessAiStreamResult>
  > {
    const { data } = params;
    if (
      currentCreditUsageChannel()?.channel === CreditUsageChannel.REMOTE &&
      data.executionContext.mode === "local" &&
      !params.user.isPublic
    ) {
      const access = await import("@/api-keys/unlock/remote-inference");
      const restriction = await access.readRemoteInferenceRestriction(
        params.user,
      );
      if (restriction && restriction.allowanceRemaining <= 0) {
        return access.remoteInferenceRefused(restriction, params.locale);
      }
    }
    if (
      !params.awaitResult &&
      !params.onAccepted &&
      data.executionContext.mode === "local"
    ) {
      let isAccepted = false;
      const accepted =
        Promise.withResolvers<ResponseType<AiStreamPostResponseOutput>>();
      const run = AiStreamRepository.runAiStream({
        ...params,
        onAccepted: ({ threadId, messageId, runId }) => {
          isAccepted = true;
          accepted.resolve(
            success({
              success: true,
              messageId,
              responseThreadId: threadId,
            }),
          );
          // The request ends here; a deploy still waits for the turn.
          void trackActiveRun(
            {
              // The run's own id: its progress is this entry's progress.
              id: runId ?? messageId,
              kind: "interactive",
              threadId,
              ...(params.user.isPublic
                ? { leadId: params.user.leadId }
                : { userId: params.user.id }),
            },
            () => run.then(() => undefined),
          );
        },
      }).catch(async (error: Error) => {
        const refusal =
          error instanceof DrizzleQueryError
            ? databaseFailureDiagnostics(error)
            : undefined;
        params.logger.error("[AI Stream] Run failed", {
          threadId: data.threadId,
          error: parseError(error).message,
          ...(refusal && { databaseFailure: refusal }),
        });
        const failure = fail({
          // Not accepted yet: the input still holds the text.
          message: params.t(
            !refusal || isAccepted
              ? "route.errors.streamCreationFailed"
              : refusal.constraint === "chat_messages_no_file_bytes"
                ? "route.errors.fileNotSaved"
                : "route.errors.messageNotSaved",
          ),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
        // Before that the request's own answer carries the failure.
        if (isAccepted) {
          await emitSetupError({
            setupResult: failure,
            data,
            user: params.user,
            logger: params.logger,
            requestHeaders: params.request?.headers,
            acceptedTip: data.userMessageId ?? undefined,
          });
        }
        return failure;
      });
      return Promise.race([accepted.promise, run]);
    }
    return AiStreamRepository.runAiStream(params);
  }

  private static async runAiStream(
    params: CreateAiStreamParams & { awaitResult?: boolean },
  ): Promise<
    | ResponseType<AiStreamPostResponseOutput>
    | ResponseType<HeadlessAiStreamResult>
  > {
    const lease: TurnLease = { claim: params.turnClaim };
    const { queuedStart, onAccepted } = params;
    let isAccepted = false;
    const run: typeof params = {
      ...params,
      onAccepted: (turn) => {
        isAccepted = true;
        if (queuedStart) {
          trackPendingDbWork(endQueuedStart(queuedStart));
        }
        onAccepted?.(turn);
      },
    };
    // Stands until the run returns: a throw is answered like a refusal.
    let failure: ErrorResponseType | undefined = fail({
      message: params.t("route.errors.streamCreationFailed"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    const refuseStart = async (reason: ErrorResponseType): Promise<void> => {
      if (queuedStart && !isAccepted) {
        await refuseQueuedStart({
          start: queuedStart,
          failure: reason,
          data: params.data,
          user: params.user,
          logger: params.logger,
        });
      }
    };
    try {
      const usageChannel =
        currentCreditUsageChannel() ??
        (params.cronTaskId
          ? { channel: CreditUsageChannel.TASK, taskId: params.cronTaskId }
          : undefined);
      const result = await runWithChatCreditUsage(
        params.creditUsageRootFolderId ?? params.data.rootFolderId,
        params.data.threadId,
        params.user.leadId,
        usageChannel,
        () => AiStreamRepository.runAiStreamWithSetup(run, lease),
        // A scheduled run is a new reply, and so is an approval without a thread.
        (params.isRevival && !params.backgroundOccurrence) ||
          Boolean(
            params.data.threadId && params.data.toolConfirmations?.length,
          ),
      );
      failure = result.success ? undefined : result;
      return result;
    } finally {
      // Before the thread is released: the next message continues below the card.
      if (failure) {
        await refuseStart(failure);
      }
      if (lease.claim && !lease.handedOff) {
        const { logger, user, locale, t, subAgentDepth } = params;
        const claim = lease.claim;
        lease.releaseStreamControl?.();
        try {
          await releaseThreadRun(claim, user, logger);
          // Sends that waited behind this request still need their turn.
          const { processNextQueuedMessage } = await import("./intake/queue");
          await processNextQueuedMessage(
            claim.threadId,
            logger,
            user,
            locale,
            t,
            claim.rootFolderId,
            subAgentDepth,
          );
        } catch (error) {
          logger.error("[AI Stream] Failed to release setup claim", {
            threadId: claim.threadId,
            runId: claim.runId,
            error: parseError(error).message,
          });
        }
      }
    }
  }

  /** Open for the queued-start tests, which replace it. */
  static async runAiStreamWithSetup(
    params: CreateAiStreamParams & { awaitResult?: boolean },
    lease: TurnLease,
  ): Promise<
    | ResponseType<AiStreamPostResponseOutput>
    | ResponseType<HeadlessAiStreamResult>
  > {
    const {
      locale,
      logger,
      user,
      request,
      httpReceivedAt,
      awaitResult = false,
      isRevival,
      relayReceiver,
      inboundRemoteLoad,
      relayCallerInstanceId,
      originInstanceId,
      syncEligible,
      suppressSelfIdentity,
      t: aiStreamT,
      extraInstructions,
      systemPromptOverride,
      excludeMemories,
      memoryDisabled,
      memoryLimit,
      favoriteIdOverride,
      subAgentDepth,
      mediaModelOverrides,
      toolsOverride,
      allowedUnwatched,
      availableToolsOverride,
      pinnedToolsOverride,
      parentAbortSignal,
      onBudgetSettled,
      confirmationOverridesOverride,
      drainRevivalRunId,
      headlessIntake,
      parentThreadId,
      fixtureScopeId,
      cronTaskId,
      enclosingCall,
      turnSpend,
      conciseThinking,
      onAccepted,
      queuedStart,
    } = params;
    const startedAt = Date.now();
    const timing = new TurnTiming(performance.now(), httpReceivedAt);
    // The turn keeps running after the client leaves; its timing row says
    // what it was doing at that moment.
    const clientSignal = request?.signal;
    if (clientSignal?.aborted) {
      timing.clientClosed();
    } else {
      clientSignal?.addEventListener("abort", () => timing.clientClosed(), {
        once: true,
      });
    }
    const endAccess = timing.phase("access");
    const { userId, leadId, ipAddress } =
      AiStreamRepository.extractUserIdentifiers(user, request, awaitResult);

    // Agent-driven turns (sub-agents, revival, relay, headless, awaited) are not people.
    const isPersonTurn =
      !awaitResult &&
      !isRevival &&
      !relayReceiver &&
      !headlessIntake &&
      !subAgentDepth;
    const admitted = await admitTurn(params, lease, {
      userId,
      leadId,
      ipAddress,
      isPersonTurn,
      timing,
    });
    if ("success" in admitted) {
      return admitted;
    }
    const {
      data,
      runOptions,
      turnStepLimit,
      turnCreditLimit,
      loadSavedTurnLimits,
      resolvedRelayContext,
      threadTitle: givenThreadTitle,
      allowGuestBackgroundCreation,
      thread,
      onThreadEnsured,
    } = admitted;
    endAccess();

    const newIncognitoRun = (
      threadId: string,
    ): IncognitoTurnDeliveryCollector =>
      new IncognitoTurnDeliveryCollector(
        user,
        threadId,
        // An inference relay stores nothing here, but still names its own rows.
        relayReceiver ? NO_DELIVERY_STORE : undefined,
        data.messageHistory ?? [],
      );
    // A decided call runs before the answer: its rows are this turn's first.
    const confirmedIncognitoRun =
      data.rootFolderId === DefaultFolderId.INCOGNITO &&
      data.threadId &&
      data.toolConfirmations?.length
        ? {
            threadId: data.threadId,
            delivery: newIncognitoRun(data.threadId),
          }
        : null;

    let creditRefusal: SetupCreditRefusal | undefined;
    // A decided call answers the request before it runs. A refusal after it has
    // no request left to answer and must reach the chat as a message.
    let answeredBeforeSetup = false;
    const setupResult = await setupAiStream({
      projectFolder: projectFolderOf(runOptions.data),
      timing,
      data,
      locale,
      logger,
      user,
      userId,
      leadId,
      ipAddress,
      aiStreamT,
      request,
      headless: awaitResult,
      threadTitle: givenThreadTitle,
      allowGuestBackgroundCreation,
      claimedRunId: lease.claim?.runId ?? drainRevivalRunId,
      isQueuedStart: queuedStart !== undefined,
      replacedRunId: lease.claim?.replacedRunId,
      subAgentDepth,
      isRevival,
      relayReceiver,
      inboundRemoteLoad,
      originInstanceId,
      syncEligible,
      suppressSelfIdentity,
      relayCallerInstanceId,
      extraInstructions,
      systemPromptOverride,
      excludeMemories,
      memoryDisabled,
      memoryLimit,
      favoriteIdOverride,
      mediaModelOverrides,
      toolsOverride,
      allowedUnwatched,
      availableToolsOverride,
      pinnedToolsOverride,
      parentAbortSignal,
      parentThreadId,
      fixtureScopeId,
      cronTaskId,
      enclosingCall,
      turnSpend,
      conciseThinking,
      resolvedRelayContext,
      onCreditRefusal: (evidence) => {
        creditRefusal = evidence;
      },
      onThreadEnsured,
      // A caller that waits hears it from the run, past every check.
      onAccepted: awaitResult
        ? undefined
        : (turn): void => {
            answeredBeforeSetup = true;
            confirmedIncognitoRun?.delivery.start(
              data.userMessageId ?? data.parentMessageId ?? null,
            );
            onAccepted?.(turn);
          },
      incognitoConfirmation: confirmedIncognitoRun
        ? {
            emit: createMessagesEmitter(
              logger,
              user,
              {
                threadId: confirmedIncognitoRun.threadId,
                rootFolderId: data.rootFolderId,
                resolvedRelayContext,
              },
              {
                relayToCaller: relayReceiver === true,
                observePublish: (event, envelope) => {
                  confirmedIncognitoRun.delivery.observePublish(
                    event,
                    envelope,
                  );
                  void confirmedIncognitoRun.delivery.deliverAfterStop();
                  return undefined;
                },
              },
            ),
            finish: (state): Promise<void> =>
              confirmedIncognitoRun.delivery.finish(state),
          }
        : undefined,
    });

    if (!setupResult.success) {
      return await settleSetupRefusal({
        refusal: setupResult,
        creditRefusal,
        timing,
        data,
        user,
        leadId,
        request,
        resolvedRelayContext,
        threadUncreated: !thread.isStored,
        answeredBeforeSetup,
        isPersonTurn,
        params: {
          awaitResult,
          cronTaskId,
          drainRevivalRunId,
          isRevival,
          parentThreadId,
          queuedStart,
          relayReceiver,
          subAgentDepth,
        },
        logger,
      });
    }

    if ("confirmationOnly" in setupResult.data) {
      const { threadId, aiMessageId } = setupResult.data;
      return awaitResult
        ? success({
            threadId,
            lastAiMessageId: aiMessageId,
            lastAiMessageContent: null,
            lastGeneratedMediaUrl: null,
            totalCreditsDeducted: 0,
            pinnedToolCount: 0,
          })
        : success({
            success: true,
            messageId: aiMessageId,
            responseThreadId: threadId,
          });
    }

    if (lease.claim) {
      lease.releaseStreamControl = setupResult.data.cancelStreamControlSub;
    }

    const {
      isIncognito,
      creditBalance,
      threadId: threadResultThreadId,
      isNewThread,
      threadTitle,
      aiMessageId,
      systemPrompt,
      modelConfig,
      tools,
      provider,
      streamAbortController,
      effectiveCompactTrigger,
      toolExecutionContext,
      skipAiTurn,
    } = setupResult.data;
    timing.bindToolContext(toolExecutionContext);

    // Relay-injected confirmation gates: the relay target (ws-provider) carries
    // the caller's favorite/skill confirmation requirements here because the
    // remote loop has no favorite of its own. Merge into whatever stream-setup
    // resolved so the execute-tool gate fires on the remote for these tools.
    if (
      confirmationOverridesOverride &&
      confirmationOverridesOverride.length > 0
    ) {
      const existing = toolExecutionContext.confirmationOverrides ?? [];
      const merged = [...existing];
      for (const o of confirmationOverridesOverride) {
        if (!merged.some((e) => e.toolId === o.toolId)) {
          merged.push(o);
        }
      }
      toolExecutionContext.confirmationOverrides = merged;
    }

    // All confirmations were wakeUp-pending OR a confirmed execute-tool (queue WAIT) already
    // created a remote task - no AI turn needed here.
    // wakeUp-pending: resume-stream will handle revival when each goroutine completes.
    // queue WAIT: handleTaskCompletion fires the revival after the remote task finishes.
    if (skipAiTurn) {
      const isWaitPending =
        toolExecutionContext.waitingForRemoteResult === true;
      logger.debug(
        isWaitPending
          ? "[AiStream] Confirmed execute-tool (queue WAIT) created remote task - skipping AI turn, waiting for revival"
          : "[AiStream] All confirmations wakeUp-pending - skipping AI turn, revival handles it",
        { threadId: data.threadId },
      );
      if (isWaitPending && threadResultThreadId) {
        // Set thread → waiting so the UI shows the stop button and blocks new messages.
        // clearStreamingState is called by handleTaskCompletion when the revival fires.
        await setStreamingStateWaiting(threadResultThreadId, logger, user);
      }
      if (awaitResult) {
        return {
          success: true,
          data: {
            threadId: threadResultThreadId,
            lastAiMessageId: aiMessageId,
            lastAiMessageContent: null,
            lastGeneratedMediaUrl: null,
            totalCreditsDeducted: 0,
            pinnedToolCount: 0,
          },
        } satisfies ResponseType<HeadlessAiStreamResult>;
      }
      return {
        success: true,
        data: {
          success: true,
          messageId: aiMessageId,
          responseThreadId: threadResultThreadId,
        },
      } satisfies ResponseType<AiStreamPostResponseOutput>;
    }

    const outcome = new TurnOutcome(aiMessageId);
    const incognitoRun = isIncognito
      ? (confirmedIncognitoRun?.delivery ??
        newIncognitoRun(threadResultThreadId))
      : null;
    const incognitoDelivery = relayReceiver ? null : incognitoRun;

    // Create emitter on the messages channel - events are owned by messages endpoint.
    const wsEmit: MessagesWsEmit = createMessagesEmitter(
      logger,
      user,
      {
        threadId: threadResultThreadId,
        rootFolderId: data.rootFolderId,
        resolvedRelayContext,
      },
      {
        relayToCaller: relayReceiver === true && isIncognito,
        observePublish: (event, envelope) => {
          incognitoRun?.observePublish(event, envelope);
          return timing.observePublish(event, envelope.responseData);
        },
      },
    );
    const emitTitle = (threadId: string, title: string): void => {
      createThreadsGetEmitter(logger, user, {
        rootFolderId: data.rootFolderId,
        subFolderId: null,
        resolvedRelayContext,
      })("thread-title-updated", {
        responseData: {
          threads: [{ id: threadId, title }],
        },
      });
      if (data.rootFolderId) {
        createFolderContentsEmitter(logger, user, data.rootFolderId, {
          subFolderId: data.subFolderId ?? undefined,
          resolvedRelayContext,
        })("thread-title-updated", {
          responseData: {
            items: [{ id: threadId, title }],
          },
        });
      }
    };

    // Emit thread-created so other tabs/clients can render the new thread in
    // the sidebar immediately (the optimistic update only exists in the
    // creating client). NEVER for relay-receiver loops (foreign-copy landing).
    if (isNewThread && threadTitle !== null && !relayReceiver) {
      const now = new Date();
      emitThreadCreated({
        id: threadResultThreadId,
        streamingState: ThreadStreamingState.STREAMING,
        createdAt: now,
        updatedAt: now,
        title: threadTitle,
        rootFolderId: data.rootFolderId,
        subFolderId: data.subFolderId ?? null,
        logger,
        user,
        resolvedRelayContext,
      });
    }

    // Step 9: Start AI streaming (for all operations including answer-as-ai)
    try {
      const turn: Turn = {
        asked: { ...params, awaitResult },
        data,
        ready: setupResult.data,
        outcome,
        runId: toolExecutionContext.streamRunId ?? aiMessageId,
        userId,
        isPersonTurn,
        startedAt,
        timing,
        lease,
        runOptions,
        turnStepLimit,
        turnCreditLimit,
        loadSavedTurnLimits,
        resolvedRelayContext,
        wsEmit,
        emitTitle,
        incognitoRun,
        incognitoDelivery,
      };
      incognitoDelivery?.start(
        data.userMessageId ?? data.parentMessageId ?? null,
      );
      lease.handedOff = true;
      onAccepted?.({
        threadId: threadResultThreadId,
        messageId: aiMessageId,
        runId: turn.runId,
      });
      if (awaitResult) {
        // Relay, cron and ai-run callers treat this return as "thread settled".
        try {
          await executeTurn(turn, "headless");
        } finally {
          if (outcome.budgetCredits > 0) {
            await onBudgetSettled?.(outcome.budgetCredits);
          }
        }
        if (outcome.refusal) {
          return outcome.refusal;
        }

        // A scheduled stream can finish settling and still have been
        // stopped by the task budget. Return the same credit refusal as
        // pre-dispatch admission so the scheduler records a skip without
        // retrying work that may already have saved changes.
        const abort =
          streamAbortController.signal.reason instanceof Error
            ? streamAbortController.signal.reason
            : null;
        if (
          cronTaskId &&
          abort &&
          isStreamAbort(abort) &&
          abort.reason === AbortReason.BUDGET_EXCEEDED
        ) {
          return withRouteFailureSource(
            fail({
              message: aiStreamT("info.budgetExceeded"),
              errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
            }),
            "handler-result",
            "task-budget-exceeded",
            { threadId: threadResultThreadId },
          );
        }

        logger.debug("[AI Stream] Headless execution complete", {
          threadId: threadResultThreadId,
          lastAiMessageId: outcome.lastAiMessageId,
        });

        return {
          success: true,
          data: outcome.headlessResult(
            threadResultThreadId,
            tools ? Object.keys(tools).length : 0,
          ),
        } satisfies ResponseType<HeadlessAiStreamResult>;
      }

      // Interactive path: fire-and-forget - stream runs independently of HTTP
      // connection. Events flow via WebSocket; the POST returns immediately
      // with threadId. The finally guarantees finalization even on crashes.
      // The whole chain (loop + finalization) is tracked so a deploy drain
      // waits for the turn to settle, not just for the loop to end.
      const prepareNextSummary = async (): Promise<void> => {
        // The reply is out: prepare the summary the next turn would wait
        // for (background-summary.ts decides whether one is due).
        if (
          !userId ||
          isIncognito ||
          isRevival ||
          outcome.drainHandoff ||
          !threadResultThreadId ||
          !outcome.assistantMessageWritten ||
          !outcome.lastAiMessageId ||
          outcome.providerErrorText ||
          streamAbortController.signal.aborted
        ) {
          return;
        }
        scheduleBackgroundSummary({
          threadId: threadResultThreadId,
          user,
          userId,
          lastMessageId: outcome.lastAiMessageId,
          model: data.model,
          modelConfig,
          threadProviderModel: () => provider.chat(modelConfig.providerModel),
          availability: await getEnvAvailability(),
          skill: data.skill ?? null,
          systemPrompt,
          tools,
          compactTrigger: effectiveCompactTrigger,
          remainingCredits: creditBalance - outcome.totalCreditsDeducted,
          timezone: data.timezone,
          rootFolderId: data.rootFolderId,
          locale,
          logger,
          toolExecutionContext,
          wsEmit,
          emitTitle,
        });
      };
      void executeTurn(turn, "interactive")
        .then(prepareNextSummary)
        .catch((error: Error) => {
          logger.error("[AI Stream] Stream failure notification failed", {
            error: error instanceof Error ? error.message : String(error),
            threadId: threadResultThreadId,
            runId: turn.runId,
          });
        });

      logger.debug("[AI Stream] Interactive stream started (fire-and-forget)", {
        threadId: threadResultThreadId,
        messageId: aiMessageId,
      });

      return {
        success: true,
        data: {
          success: true,
          messageId: aiMessageId,
          responseThreadId: threadResultThreadId,
        },
      } satisfies ResponseType<AiStreamPostResponseOutput>;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      logger.error("Failed to create AI stream", {
        error: errorMessage,
        model: data.model,
      });

      // Safety net: clear streaming state if threadId is available
      if (threadResultThreadId) {
        await clearStreamingState(
          threadResultThreadId,
          logger,
          user,
          toolExecutionContext.streamRunId,
        ).catch((err) => {
          logger.error(
            "[AI Stream] Failed to clear streaming state in outer catch",
            {
              error: err instanceof Error ? err.message : String(err),
              threadId: threadResultThreadId,
            },
          );
        });
        if (lease.claim) {
          await clearSettledBackgroundHeartbeat(threadResultThreadId);
        }
      }

      // Emit error to thread so the user always sees what went wrong.
      // Chain as child of the last written message so it never creates a sibling branch.
      const errorThreadId = threadResultThreadId ?? data.threadId;
      // Chain error as child of the last message written during the stream
      // (assistant/tool/user). Falls back to data.parentMessageId if the stream
      // never wrote anything.
      const errorParentId =
        outcome.lastAiMessageId !== aiMessageId
          ? outcome.lastAiMessageId
          : data.parentMessageId || null;
      await emitStreamCreationError({
        errorThreadId,
        errorParentId,
        data,
        user,
        userId,
        isIncognito,
        aiStreamT,
        logger,
      });

      return fail({
        message: aiStreamT("route.errors.streamCreationFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
  }
}
