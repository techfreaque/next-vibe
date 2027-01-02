/**
 * May this request become a turn: which model and skill answer it, is the
 * person allowed to, and is the thread free. It is answered right here when it
 * is refused, queued behind a running answer or handled by another instance.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";
import { RemoteEventBridgeRepository } from "next-vibe/realtime/remote-event-bridge/repository";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import { requirePublicFolderConsent } from "../../../chat/permissions/public-access";
import {
  DEFAULT_TURN_CREDIT_LIMIT,
  DEFAULT_TURN_STEP_LIMIT,
} from "../../../chat/settings/constants";
import { chatSettings } from "../../../chat/settings/db";
import { ThreadsRepository } from "../../../chat/threads/repository";
import { UncensoredConsentRepository } from "../../../models/uncensored-consent/repository";
import { getChatModelById } from "../../models";
import {
  projectFolderOf,
  resolveTurnRunOptions,
} from "../../providers/native-agent/options/resolve";
import type { AiStreamPostResponseOutput } from "../../stream/definition";
import { resolveModelSkill } from "../model-choice/modality-resolver";
import { type RelayBranchParams, runRelayBranch } from "../relay/caller";
import {
  claimBackgroundMainStream,
  type ThreadRunClaim,
} from "../run-state/streaming-state";
import {
  type HeadlessIntake,
  runHeadlessIntakePhase,
} from "../setup/headless-intake-phase";
import { restrictIncognitoHistoryStorage } from "../setup/incognito-storage-refs";
import type { HeadlessAiStreamResult } from "../setup/setup";
import type { Turn } from "../turn/turn";
import type { CreateAiStreamParams } from "../turn/turn-params";
import { runAutoQueueBranch } from "./queue";
import { admitReplacing, type TurnLease } from "./turn-admission";

/** What setup needs to know about a request that may run here now. */
interface AdmittedTurn extends Pick<
  Turn,
  | "data"
  | "loadSavedTurnLimits"
  | "resolvedRelayContext"
  | "runOptions"
  | "turnCreditLimit"
  | "turnStepLimit"
> {
  threadTitle: string | undefined;
  allowGuestBackgroundCreation: boolean;
  /** Before the thread is stored, a refusal has no place to be shown. */
  thread: { isStored: boolean };
  onThreadEnsured: (claim?: ThreadRunClaim) => void;
}

export async function admitTurn(
  params: CreateAiStreamParams & { awaitResult?: boolean },
  lease: TurnLease,
  {
    userId,
    leadId,
    ipAddress,
    isPersonTurn,
    timing,
  }: Pick<Turn, "isPersonTurn" | "timing" | "userId"> & {
    leadId: string;
    ipAddress: string | undefined;
  },
): Promise<
  | AdmittedTurn
  | ResponseType<AiStreamPostResponseOutput>
  | ResponseType<HeadlessAiStreamResult>
> {
  const {
    locale,
    logger,
    user,
    request,
    awaitResult = false,
    isRevival,
    relayReceiver,
    answersInstanceId,
    inboundRemoteLoad,
    originInstanceId,
    t: aiStreamT,
    extraInstructions,
    memoryDisabled,
    memoryLimit,
    favoriteIdOverride,
    subAgentDepth,
    availableToolsOverride,
    pinnedToolsOverride,
    parentAbortSignal,
    onBudgetSettled,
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
    turnSpend,
    skipUncensoredConsentGate,
    onAccepted,
    backgroundOccurrence,
  } = params;
  let { data } = params;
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
          rootFolderId: data.rootFolderId,
          parentThreadId,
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
      turnCreditLimitOverride === undefined)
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
  const thread = { isStored: threadAccess.data.threadExists };
  const onThreadEnsured = (claim?: ThreadRunClaim): void => {
    thread.isStored = true;
    lease.claim ??= claim;
  };

  // The run a send waited for can end while the send is being stored. Its
  // end then found nothing to start, so the send starts itself.
  const startWaiting = async (threadId: string): Promise<void> => {
    const { processNextQueuedMessage } = await import("./queue");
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
    (threadAccess.data.threadExists && data.threadId)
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
        threadAccess.data.thread?.rootFolderId !== DefaultFolderId.BACKGROUND)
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
    const { runWsProviderStream } = await import("../relay/receiver");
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
      threadAccess.data.threadExists &&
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
  const queueOrTake: RelayBranchParams["admitTurn"] = async (checked) => {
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
        headless: awaitResult,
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
                  await import("../../../chat/threads/sync-provider")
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
        projectFolder: projectFolderOf(runOptions.data),
        // The headless intake creates threads after the access check.
        thread: effectiveHeadlessIntake
          ? undefined
          : (threadAccess.data.thread ?? null),
        lease,
        admitTurn: queueOrTake,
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
        memoryDisabled,
        memoryLimit,
      }),
    );
    if (relayResult !== null) {
      if (
        relayResult.success &&
        awaitResult &&
        "budgetCreditsUsed" in relayResult.data
      ) {
        const budget = relayResult.data.budgetCreditsUsed ?? 0;
        // A helper that ran on a connected instance never joined this loop.
        turnSpend?.add(budget);
        await onBudgetSettled?.(budget);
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
  const queueResult = await queueOrTake(false);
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

  return {
    data,
    runOptions,
    turnStepLimit,
    turnCreditLimit,
    loadSavedTurnLimits,
    resolvedRelayContext,
    threadTitle: effectiveHeadlessIntake?.threadTitle,
    allowGuestBackgroundCreation,
    thread,
    onThreadEnsured,
  };
}
