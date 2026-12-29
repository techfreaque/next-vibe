/**
 * AI Stream Repository
 * Handles AI streaming chat functionality with thread/message creation
 */

import "server-only";

import { DrizzleQueryError, eq } from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, trackPendingDbWork } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import { RemoteEventBridgeRepository } from "next-vibe/realtime/remote-event-bridge/repository";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { CreditUsageChannel } from "@/credits/usage-channel";
import {
  currentCreditUsageChannel,
  runWithChatCreditUsage,
} from "@/credits/usage-channel-context";

import { DefaultFolderId } from "../../../core/execution-context";
import { getEnvAvailability } from "../../availability/env-availability";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { createFolderContentsEmitter } from "../../chat/folder-contents/[rootFolderId]/emitter";
import { requirePublicFolderConsent } from "../../chat/permissions/public-access";
import {
  DEFAULT_TURN_CREDIT_LIMIT,
  DEFAULT_TURN_STEP_LIMIT,
} from "../../chat/settings/constants";
import { chatSettings } from "../../chat/settings/db";
import {
  createMessagesEmitter,
  type MessagesWsEmit,
} from "../../chat/threads/[threadId]/messages/emitter";
import {
  createThreadsGetEmitter,
  emitThreadCreated,
} from "../../chat/threads/emitter";
import { ThreadsRepository } from "../../chat/threads/repository";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import { getChatModelById } from "../models";
import { resolveTurnRunOptions } from "../providers/native-agent/options/resolve";
import type { AiStreamPostResponseOutput } from "../stream/definition";
import type { SetupCreditRefusal } from "./billing/credit-validator-handler";
import { scheduleBackgroundSummary } from "./compacting/background-summary";
import { emitSetupError, emitStreamCreationError } from "./errors/errors";
import { runAutoQueueBranch } from "./intake/queue";
import { endQueuedStart, refuseQueuedStart } from "./intake/queued-start";
import { admitReplacing, type TurnLease } from "./intake/turn-admission";
import { trackActiveRun } from "./loop/active-loops";
import {
  IncognitoTurnDeliveryCollector,
  NO_DELIVERY_STORE,
} from "./messages/incognito-delivery";
import { resolveModelSkill } from "./model-choice/modality-resolver";
import { type RelayBranchParams, runRelayBranch } from "./relay/caller";
import { AbortReason, isStreamAbort } from "./run-state/constants";
import {
  clearStreamingState,
  setStreamingStateWaiting,
} from "./run-state/stream";
import {
  claimBackgroundMainStream,
  clearSettledBackgroundHeartbeat,
  releaseThreadRun,
  type ThreadRunClaim,
} from "./run-state/streaming-state";
import {
  type HeadlessIntake,
  runHeadlessIntakePhase,
} from "./setup/headless-intake-phase";
import { restrictIncognitoHistoryStorage } from "./setup/incognito-storage-refs";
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
      answersInstanceId,
      inboundRemoteLoad,
      relayCallerInstanceId,
      originInstanceId,
      syncEligible,
      suppressSelfIdentity,
      t: aiStreamT,
      extraInstructions,
      systemPromptOverride,
      excludeMemories,
      favoriteIdOverride,
      subAgentDepth,
      mediaModelOverrides,
      toolsOverride,
      availableToolsOverride,
      pinnedToolsOverride,
      parentAbortSignal,
      onBudgetSettled,
      confirmationOverridesOverride,
      maxToolCalls,
      turnStepLimitOverride,
      turnCreditLimitOverride,
      drainRevivalRunId,
      headlessIntake,
      onThreadCreated,
      nativeOptions,
      deferredWakeUpPayload,
      explicitParentMessageId,
      parentThreadId,
      fixtureScopeId,
      cronTaskId,
      enclosingCall,
      conciseThinking,
      skipUncensoredConsentGate,
      onAccepted,
      queuedStart,
      backgroundOccurrence,
    } = params;
    let { data } = params;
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
    // Notify the caller of the thread ID before any work starts (ai-run emits
    // a partial tool result so the parent UI can render the sub-thread live).
    if (onThreadCreated) {
      await timing.timeAccessStage("threadNotification", () =>
        onThreadCreated(data.threadId),
      );
    }

    // ================================================================
    // Model/skill resolution — ALWAYS, EXACTLY ONE source in precedence:
    // explicit model (interactive client — model+skill, favoriteConfig as
    // context) → favoriteId → skill variant. The interactive path carries a
    // model, so this resolves to source-1 (a no-op on the concrete value).
    // ================================================================
    {
      const streamModel = data.model || undefined;
      const streamFavoriteId = streamModel ? undefined : favoriteIdOverride;
      const streamSkill = streamModel
        ? data.skill || undefined
        : streamFavoriteId
          ? undefined
          : data.skill || undefined;
      const resolved = await timing.timeAccessStage("modelSource", () =>
        resolveModelSkill({
          model: streamModel,
          skill: streamSkill,
          favoriteConfig: data.favoriteConfig ?? null,
          favoriteId: streamFavoriteId,
          user,
          locale,
          logger,
          t: aiStreamT,
        }),
      );
      if (!resolved.success) {
        return resolved;
      }
      data = {
        ...data,
        model: resolved.data.model,
        skill: resolved.data.skill,
        favoriteConfig: resolved.data.favoriteConfig,
      };
    }

    // ================================================================
    const publicAccess = await timing.timeAccessStage("publicConsent", () =>
      requirePublicFolderConsent(data.rootFolderId, user, logger, locale),
    );
    if (!publicAccess.success) {
      return publicAccess;
    }

    // Uncensored-model consent: a person (account or guest lead) confirms
    // once that they are 18+ and accept unfiltered output. Checked on the
    // RESOLVED model, before relay/queue/intake write anything, so no path
    // (UI, ai-run, CLI, MCP, cron) runs an uncensored model without it.
    // Continuations of work that already started are not re-gated: revival,
    // tool confirmations, and receivers of a remote caller (the origin
    // instance gated its own user).
    // ================================================================
    if (
      !skipUncensoredConsentGate &&
      !isRevival &&
      !relayReceiver &&
      data.executionContext.mode === "local" &&
      !(data.toolConfirmations && data.toolConfirmations.length > 0)
    ) {
      const gateModel = getChatModelById(data.model);
      const consentGate = await timing.timeAccessStage("modelConsent", () =>
        UncensoredConsentRepository.gate({
          content: gateModel?.content,
          modelName: gateModel?.name ?? data.model,
          user,
          locale,
          logger,
        }),
      );
      if (!consentGate.success) {
        return consentGate;
      }
    }

    const runOptions: Awaited<ReturnType<typeof resolveTurnRunOptions>> =
      data.executionContext.mode === "local"
        ? await resolveTurnRunOptions({
            model: data.model,
            slot: {
              user,
              favoriteIdOverride,
              clientFavorite: data.favoriteConfig,
              threadId: data.threadId,
              isIncognito: data.rootFolderId === DefaultFolderId.INCOGNITO,
              hasHistory: (data.messageHistory?.length ?? 0) > 0,
              interactive: !awaitResult && !isRevival && subAgentDepth === 0,
              skill: data.skill,
              model: data.model,
              logger,
            },
            isRelayed: Boolean(relayReceiver),
            runOptions: nativeOptions,
            locale,
          })
        : success(null);
    if (!runOptions.success) {
      return runOptions;
    }

    // ================================================================
    // Thread access gate: relay (ships the thread history), auto-queue
    // (injects a user turn), headless intake (writes preCalls) and tool
    // confirmations (execute a pending call) all touch data.threadId before
    // ensureThread runs its permission check. Check it once, up front, for
    // every mode: an existing thread needs post access, whatever rootFolderId
    // the request claims.
    // ================================================================
    const loadSavedTurnLimits =
      userId &&
      (turnStepLimitOverride === undefined ||
        turnCreditLimitOverride === undefined) &&
      maxToolCalls === undefined
        ? async (): Promise<{
            turnStepLimit: number;
            turnCreditLimit: number;
          }> => {
            const [row] = await db
              .select({
                turnStepLimit: chatSettings.turnStepLimit,
                turnCreditLimit: chatSettings.turnCreditLimit,
              })
              .from(chatSettings)
              .where(eq(chatSettings.userId, userId))
              .limit(1);
            return {
              turnStepLimit:
                turnStepLimitOverride ??
                row?.turnStepLimit ??
                DEFAULT_TURN_STEP_LIMIT,
              turnCreditLimit:
                turnCreditLimitOverride ??
                row?.turnCreditLimit ??
                DEFAULT_TURN_CREDIT_LIMIT,
            };
          }
        : undefined;

    const [threadAccess, initialTurnLimits] = await Promise.all([
      timing.timeAccessStage("threadAccess", () =>
        ThreadsRepository.verifyPostAccessIfThreadExists({
          threadId: data.threadId,
          userMessageId: data.userMessageId,
          user,
          logger,
          locale,
        }),
      ),
      loadSavedTurnLimits
        ? timing.timeAccessStage("turnSettings", loadSavedTurnLimits)
        : undefined,
    ]);
    if (!threadAccess.success) {
      return threadAccess;
    }
    let threadUncreated = !threadAccess.data?.threadExists;
    const onThreadEnsured = (claim?: ThreadRunClaim): void => {
      threadUncreated = false;
      lease.claim ??= claim;
    };

    // The run a send waited for can end while the send is being stored. Its
    // end then found nothing to start, so the send starts itself.
    const startWaiting = async (threadId: string): Promise<void> => {
      const { processNextQueuedMessage } = await import("./intake/queue");
      await processNextQueuedMessage(
        threadId,
        logger,
        user,
        locale,
        aiStreamT,
        data.rootFolderId,
        subAgentDepth,
      );
    };

    if (
      backgroundOccurrence ||
      (threadAccess.data?.threadExists && data.threadId)
    ) {
      const threadId = data.threadId;
      const conflict = fail({
        message: aiStreamT("outOfCredits.inFlight.title"),
        errorType: ErrorResponseTypes.CONFLICT,
        expected: true,
      });
      if (
        backgroundOccurrence &&
        (!isRevival ||
          data.rootFolderId !== DefaultFolderId.BACKGROUND ||
          data.executionContext.mode !== "local" ||
          relayReceiver ||
          inboundRemoteLoad ||
          data.parentMessageId !== backgroundOccurrence.messageId ||
          headlessIntake ||
          deferredWakeUpPayload)
      ) {
        return conflict;
      }
      // A message the queue took already holds the thread's claim, and only
      // the background folder has chats this admission manages.
      const admission =
        lease.claim ||
        (!backgroundOccurrence &&
          threadAccess.data?.thread?.rootFolderId !==
            DefaultFolderId.BACKGROUND)
          ? { status: "unmanaged" as const }
          : await timing.timeAccessStage("backgroundAdmission", () =>
              claimBackgroundMainStream({
                threadId,
                user,
                logger,
                occurrence: backgroundOccurrence,
                userMessageId:
                  data.operation === "send"
                    ? (data.userMessageId ?? undefined)
                    : undefined,
                toolRevival: isRevival,
                canResumeWaiting:
                  isRevival || Boolean(data.toolConfirmations?.length),
              }),
            );
      if (admission.status === "claimed") {
        lease.claim = admission.claim;
        if (
          data.rootFolderId !== DefaultFolderId.BACKGROUND ||
          data.executionContext.mode !== "local" ||
          relayReceiver
        ) {
          return conflict;
        }
      } else if (admission.status !== "unmanaged") {
        if (
          admission.status === "lost" ||
          backgroundOccurrence ||
          awaitResult ||
          data.rootFolderId !== DefaultFolderId.BACKGROUND ||
          data.operation !== "send" ||
          !data.userMessageId ||
          data.toolConfirmations?.length
        ) {
          return conflict;
        }
        if (admission.status === "duplicate") {
          return success({
            success: true,
            messageId: data.userMessageId,
            responseThreadId: threadId,
          });
        }
        const queued = await timing.timeAccessStage("queueAdmission", () =>
          runAutoQueueBranch({
            data,
            user,
            userId,
            t: aiStreamT,
            logger,
            fixtureScopeId,
            locale,
            // A send competing with main admission must reach the durable queue.
            allowNativeSteering: false,
            backgroundMain: true,
            lease,
          }),
        );
        if (!queued) {
          return conflict;
        }
        await startWaiting(threadId);
        return queued;
      }
    }

    // Record a first reply on the resolved model after the request passes admission.
    if (
      data.operation === "send" &&
      data.role === ChatMessageRole.USER &&
      isPersonTurn
    ) {
      const firstModel = data.model;
      void (async (): Promise<void> => {
        const { GrowthJourneyRepository } =
          await import("@/leads/growth/repository");
        await GrowthJourneyRepository.markFirstChat(
          { userId: userId ?? null, leadId: leadId ?? null },
          firstModel,
          logger,
        );
      })();
    }

    // ================================================================
    // Headless intake: inject preCalls as thread messages and derive
    // operation/parent/userMessageId from thread state. Must run BEFORE
    // the relay branch so relayed headless turns forward the DERIVED
    // operation + parent to the remote instance.
    //
    // Runs whenever the intake phase must derive operation/userMessageId,
    // i.e. any turn that does NOT already carry a userMessageId from a client:
    //   - explicit `headlessIntake` (adapter/ai-run with preCalls or override)
    //   - a REVIVAL (wakeUp/WAIT resume — derives "wakeup-resume")
    //   - ANY headless (awaitResult) send that a synthetic caller (e.g. the
    //     media-gen sub-stream) built with content but no userMessageId
    // Without this, the "send" placeholder + null userMessageId falls through
    // to setup's userMessageId guard and fails with "Invalid JSON in request
    // body". The intake phase is the ONE place that mints the userMessageId, so
    // no synthetic call site has to remember to pass `headlessIntake`.
    // ================================================================
    const needsIntakeDerivation =
      isRevival ||
      (awaitResult &&
        !data.userMessageId &&
        !(data.toolConfirmations && data.toolConfirmations.length > 0));
    const effectiveHeadlessIntake: HeadlessIntake | undefined =
      headlessIntake ?? (needsIntakeDerivation ? {} : undefined);
    // Preserve lead-owned threads created by server-side agent runs.
    const allowGuestBackgroundCreation =
      request === undefined && awaitResult && !isRevival && !relayReceiver;
    if (effectiveHeadlessIntake) {
      const intakeResult = await timing.timeAccessStage("headlessIntake", () =>
        runHeadlessIntakePhase({
          data,
          intake: effectiveHeadlessIntake,
          parentThreadId,
          isRevival,
          explicitParentMessageId,
          deferredWakeUpPayload,
          allowGuestBackgroundCreation,
          user,
          locale,
          logger,
          onThreadEnsured,
        }),
      );
      if (!intakeResult.success) {
        return intakeResult;
      }
      data = intakeResult.data;
    }

    // ================================================================
    // WS-provider branch: request came from a remote relay caller.
    //   - inference-provider: runs INCOGNITO (no DB thread) with caller identity
    //     for tool callbacks + WS events (UNBOTTLED / pure inference).
    //   - relay: PERSISTS the thread at the mirrored BACKGROUND/<originator>/
    //     <folderPath> location (remote-chat-root REMOTE-folder routing).
    // ================================================================
    if (
      data.executionContext.mode === "inference-provider" ||
      data.executionContext.mode === "relay"
    ) {
      const { runWsProviderStream } = await import("./relay/receiver");
      return runWsProviderStream({
        data,
        // Narrowed by the mode check above - the branch needs the relay fields.
        executionContext: data.executionContext,
        locale,
        logger,
        user,
        request,
        callerStop: parentAbortSignal,
        t: aiStreamT,
      });
    }

    // ================================================================
    // Remote host: resolve routing to find a remote target.
    // Priority: per-stream loopInstanceId → thread's loop_instance_id column →
    // creation-time REMOTE/<x> stamp → inference-provider fallback. Placement
    // never routes. Delegates via the ws-provider/stream protocol.
    //
    // NEVER for receiver loops (relayReceiver): the executor IS the loop
    // location — its copy carries loop_instance_id NULL by construction.
    // ================================================================
    const turnStepLimit =
      initialTurnLimits?.turnStepLimit ??
      turnStepLimitOverride ??
      DEFAULT_TURN_STEP_LIMIT;
    const turnCreditLimit =
      initialTurnLimits?.turnCreditLimit ??
      turnCreditLimitOverride ??
      DEFAULT_TURN_CREDIT_LIMIT;

    const takeThread: RelayBranchParams["takeThread"] = async (options) => {
      if (
        !lease.claim &&
        data.threadId &&
        threadAccess.data?.threadExists &&
        data.rootFolderId !== DefaultFolderId.INCOGNITO &&
        !drainRevivalRunId &&
        // Taken once its message accepted the answer (setup): a second click
        // on the same confirmation must not end the run of the first.
        !data.toolConfirmations?.length
      ) {
        lease.claim =
          (await admitReplacing(data.threadId, logger, options)) ?? undefined;
      }
    };
    const admitTurn: RelayBranchParams["admitTurn"] = async (checked) => {
      if (lease.claim) {
        return null;
      }
      const queued = await timing.timeAccessStage("queueAdmission", () =>
        runAutoQueueBranch({
          data,
          user,
          userId,
          locale,
          allowNativeSteering:
            !inboundRemoteLoad && !relayReceiver && !originInstanceId,
          t: aiStreamT,
          logger,
          fixtureScopeId,
          lease,
        }),
      );
      if (queued) {
        if (data.threadId) {
          await startWaiting(data.threadId);
        }
        return queued;
      }
      await takeThread({ unlessRunning: !checked });
      return null;
    };

    // Resolve relay context once for this stream — skips per-event DB queries
    // on originInstanceId + activeConnections throughout the entire stream.
    const remoteEventContext: Promise<ResolvedRelayContext | undefined> = userId
      ? timing.timeAccessStage("remoteEventContext", async () =>
          RemoteEventBridgeRepository.resolveRemoteEventContext(
            userId,
            // The follow-up to a background tool still answers the instance
            // that asked in this chat.
            answersInstanceId ??
              (isRevival && data.threadId
                ? ((await (
                    await import("../../chat/threads/sync-provider")
                  ).threadOwnerInstance(userId, data.threadId)) ?? undefined)
                : undefined),
          ),
        )
      : Promise.resolve(undefined);
    // A turn that is queued or relayed ends before it reads this.
    remoteEventContext.catch(() => undefined);

    if (!relayReceiver && !lease.claim?.backgroundMain && !drainRevivalRunId) {
      const relayResult = await timing.timeAccessStage("relayResolution", () =>
        runRelayBranch({
          data,
          // The headless intake creates threads after the access check.
          thread: effectiveHeadlessIntake
            ? undefined
            : (threadAccess.data?.thread ?? null),
          lease,
          admitTurn,
          takeThread,
          onAccepted,
          inboundRemoteLoad,
          locale,
          logger,
          user,
          userId,
          leadId,
          ipAddress,
          headless: awaitResult,
          cronTaskId,
          enclosingCall,
          parentAbortSignal,
          maxToolCalls,
          turnStepLimit,
          turnCreditLimit,
          aiStreamT,
          subAgentDepth,
          isRevival,
          favoriteIdOverride,
          availableToolsOverride,
          pinnedToolsOverride,
          extraInstructions,
        }),
      );
      if (relayResult !== null) {
        if (
          relayResult.success &&
          awaitResult &&
          "budgetCreditsUsed" in relayResult.data
        ) {
          await onBudgetSettled?.(relayResult.data.budgetCreditsUsed ?? 0);
        }
        return relayResult;
      }
    }

    // ================================================================
    // Auto-queue: if the thread is already streaming, save the user
    // message with isQueued metadata and return immediately - no AI
    // stream, no credits, no tools. The queue processor will pick
    // this up after the current stream ends. (Server-side detection.)
    // ================================================================
    const queueResult = await admitTurn(false);
    if (queueResult !== null) {
      return queueResult;
    }

    const resolvedRelayContext = await remoteEventContext;

    // Incognito history is client-supplied: drop storage files it names that
    // this caller may not read before setup or compaction reads them.
    const incognitoHistory =
      data.rootFolderId === DefaultFolderId.INCOGNITO
        ? data.messageHistory
        : undefined;
    if (incognitoHistory?.length) {
      data = {
        ...data,
        messageHistory: await timing.timeAccessStage(
          "incognitoHistoryAccess",
          () => restrictIncognitoHistoryStorage(incognitoHistory, user, logger),
        ),
      };
    }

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
    endAccess();
    const setupResult = await setupAiStream({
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
      threadTitle: effectiveHeadlessIntake?.threadTitle,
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
      favoriteIdOverride,
      mediaModelOverrides,
      toolsOverride,
      availableToolsOverride,
      pinnedToolsOverride,
      parentAbortSignal,
      parentThreadId,
      fixtureScopeId,
      cronTaskId,
      enclosingCall,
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
        threadUncreated,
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
