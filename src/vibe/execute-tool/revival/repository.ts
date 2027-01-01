import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";

import type { ChatModelId } from "../../agent/ai-stream/models";
import { walkToLeafMessage } from "../../agent/ai-stream/repository/context/tree-walk";
import { serializeError } from "../../agent/ai-stream/repository/errors/error-utils";
import { buildSseMessageRow } from "../../agent/ai-stream/repository/messages/db-writer/sse-row";
import { resolveModelSkill } from "../../agent/ai-stream/repository/model-choice/modality-resolver";
import { drainHandoffTaskId } from "../../agent/ai-stream/repository/revival/drain-handoff";
import {
  emitStreamFinished,
  fireWakeUpRevival,
  type FireWakeUpRevivalParams,
  insertDeferredWakeUpMessage,
  publishWakeUpSignal,
  type WakeUpPayload,
} from "../../agent/ai-stream/repository/revival/revival";
import { trackActiveRun } from "../../agent/ai-stream/repository/run-state/active-loops";
import {
  claimRevivalSlot,
  releaseRevivalSlot,
  resetStreamingToIdle as resetStreamingToIdleShared,
} from "../../agent/ai-stream/repository/run-state/stream";
import type { ThreadRunClaim } from "../../agent/ai-stream/repository/run-state/streaming-state";
import type { AiStreamT } from "../../agent/ai-stream/stream/i18n";
import { scopedTranslation as aiStreamScopedTranslation } from "../../agent/ai-stream/stream/i18n";
import { chatMessages, chatThreads, type ToolCall } from "../../agent/chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../agent/chat/enum";
import {
  creditRefusalAuthor,
  creditRefusalIsPrivate,
} from "../../agent/chat/threads/[threadId]/messages/credit-refusal";
import {
  createCreditRefusalEmitter,
  createMessagesEmitter,
} from "../../agent/chat/threads/[threadId]/messages/emitter";
import { MessagesRepository } from "../../agent/chat/threads/[threadId]/messages/repository";
import { mediaCallJobId } from "../../agent/media/media-studio/call-jobs/park";
import type { FavoriteConfig } from "../../agent/skills/favorites/db";
import {
  buildFavoriteConfig,
  resolveFavoriteConfig,
} from "../../agent/skills/favorites/repository";
import {
  type CountryLanguage,
  defaultLocale,
} from "../../core/i18n/core/config";
import type {
  ErrorResponseType,
  ResponseType,
} from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { trackBackgroundWork } from "../../core/utils/background-work";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { isDrainRequested } from "../../platforms/web/drain";
import { dbUserIdToOwner } from "../../tasks/cron/db";
import { CronTasksRepository } from "../../tasks/cron/repository";
import { resolveTaskOwnerUser } from "../../tasks/cron/resolve-task-user";
import { WakeUpWatch } from "../repository/background-calls";
import { TaskCompletion } from "../repository/completion";
import { announceAnswered } from "../repository/remote-wake-ups";
import { PARKED_RESUME_TASK_PREFIX } from "../repository/task-id";
import {
  endpoints as revivalEndpoints,
  type RevivalRequestOutput,
  type RevivalResponseOutput,
} from "./definition";
import {
  type RevivalT,
  scopedTranslation as revivalScopedTranslation,
} from "./i18n";
import { recordedRevivalModel } from "./model-source";

export class RevivalRepository {
  /** Emit the backfilled tool result to the thread's messages channel so the
   *  frontend bubble updates. Same event for every callbackMode. */
  private static emitToolResult(params: {
    threadId: string;
    rootFolderId: DefaultFolderId;
    toolMessageId: string;
    toolCall: ToolCall;
    logger: EndpointLogger;
    user: JwtPayloadType;
  }): void {
    createMessagesEmitter(params.logger, params.user, {
      threadId: params.threadId,
      rootFolderId: params.rootFolderId,
    })("tool-result", {
      responseData: {
        messages: [
          { id: params.toolMessageId, metadata: { toolCall: params.toolCall } },
        ],
      },
    });
  }

  /**
   * Grace period before actually deleting a completed cron task row. A
   * client-side retry or duplicate completion report arriving within this
   * window still finds the row and hits the idempotency check in
   * TaskReportRepository (execute-tool/complete/repository.ts) instead of a
   * false "task not found" - deleting synchronously on first completion was
   * destroying the very state that check needs to detect retries.
   */
  private static readonly CLEANUP_GRACE_PERIOD_MS = 60_000;

  /** Delete cron task rows by id — best-effort, non-fatal, deferred (see CLEANUP_GRACE_PERIOD_MS). */
  private static async cleanupCronTasks(
    taskIds: Array<string | null | undefined>,
    logger: EndpointLogger,
  ): Promise<void> {
    const ids = taskIds.filter((id): id is string => Boolean(id));
    if (ids.length === 0) {
      return;
    }
    setTimeout(() => {
      void (async (): Promise<void> => {
        try {
          await CronTasksRepository.deleteByIds(ids);
          logger.debug("[Revival] Cleaned up cron tasks", { taskIds: ids });
        } catch (cleanupErr) {
          logger.warn("[Revival] Cleanup failed (non-fatal)", {
            taskIds: ids,
            error: parseError(cleanupErr).message,
          });
        }
      })();
    }, RevivalRepository.CLEANUP_GRACE_PERIOD_MS);
  }

  /** Finish an early claim only if the headless turn never took ownership. */
  private static async finishRevivalClaim(params: {
    threadId: string;
    rootFolderId: DefaultFolderId;
    claimRunId: string;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): Promise<void> {
    const { threadId, rootFolderId, claimRunId, logger, user } = params;
    const updatedAt = await releaseRevivalSlot(
      threadId,
      claimRunId,
      logger,
      user,
    );
    if (updatedAt) {
      await emitStreamFinished({
        threadId,
        state: ThreadStreamingState.IDLE,
        updatedAt,
        rootFolderId,
        logger,
        user,
      });
    }
  }

  private static async fireRevival(
    params: FireWakeUpRevivalParams,
  ): Promise<{ resumed: boolean; lastAiMessageId: string | null }> {
    const result = await fireWakeUpRevival(params);
    return {
      resumed: result.success,
      lastAiMessageId: result.success ? result.data.lastAiMessageId : null,
    };
  }

  /** Find the deferred TOOL message for a wakeUp tool call (idempotency probe). */
  private static async findDeferred(
    threadId: string,
    originalToolCallId: string,
  ): Promise<{ id: string; sequenceId: string | null } | undefined> {
    const [row] = await db
      .select({ id: chatMessages.id, sequenceId: chatMessages.sequenceId })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          sql`(${chatMessages.metadata}->'toolCall'->>'originalToolCallId') = ${originalToolCallId}`,
          sql`(${chatMessages.metadata}->'toolCall'->>'isDeferred')::boolean = true`,
        ),
      )
      .limit(1);
    return row;
  }

  /**
   * Claim the thread, insert the deferred TOOL message, fire a headless stream,
   * emit stream-finished. Idempotent on cron retry (checks existing deferred).
   * Returns `claimed: false` if slot is taken — caller yields; cron retries.
   */
  private static async fireDeadStreamRevival(params: {
    payload: WakeUpPayload;
    threadId: string;
    rootFolderId: DefaultFolderId;
    subFolderId?: string;
    subAgentDepth: number;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: AiStreamT;
    favoriteConfig: FavoriteConfig | null;
    claimRunId: string;
  }): Promise<
    | { claimed: false }
    | { claimed: true; resumed: boolean; lastAiMessageId: string | null }
  > {
    const {
      payload,
      threadId,
      rootFolderId,
      subFolderId,
      subAgentDepth,
      user,
      locale,
      logger,
      t,
      favoriteConfig,
      claimRunId,
    } = params;

    const originalToolCallId = payload.originalToolCall.toolCallId;

    // The parent to revive from: the deferred TOOL message. Reuse an existing
    // one (cron retry) or insert a fresh one — the claim + fire tail is shared.
    const existingDeferred = await RevivalRepository.findDeferred(
      threadId,
      originalToolCallId,
    );

    if (existingDeferred) {
      // Fully idempotent: deferred AND a revival response already exist.
      const [existingResponse] = await db
        .select({ id: chatMessages.id })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.threadId, threadId),
            eq(chatMessages.parentId, existingDeferred.id),
          ),
        )
        .limit(1);
      if (existingResponse) {
        logger.debug("[Revival] deferred+response exist — fully idempotent", {
          threadId,
          toolMessageId: payload.toolMessageId,
        });
        return {
          claimed: true,
          resumed: false,
          lastAiMessageId: existingResponse.id,
        };
      }
    }

    // Claim the slot before any insert/fire.
    if (!(await claimRevivalSlot(threadId, claimRunId, logger, user))) {
      return { claimed: false };
    }

    try {
      let parentId: string;
      let parentSequenceId: string | undefined;
      if (existingDeferred) {
        parentId = existingDeferred.id;
        parentSequenceId = existingDeferred.sequenceId ?? undefined;
      } else {
        // A live stream may have inserted the deferred row during the claim.
        const postClaimDeferred = await RevivalRepository.findDeferred(
          threadId,
          originalToolCallId,
        );
        if (postClaimDeferred) {
          logger.debug(
            "[Revival] deferred appeared during claim — releasing, idempotent",
            { threadId, toolMessageId: payload.toolMessageId },
          );
          return { claimed: true, resumed: false, lastAiMessageId: null };
        }
        const inserted = await insertDeferredWakeUpMessage(
          threadId,
          payload,
          logger,
          user,
        );
        parentId = inserted.deferredId;
        parentSequenceId = inserted.deferredSequenceId;
      }

      const { resumed, lastAiMessageId } = await RevivalRepository.fireRevival({
        threadId,
        rootFolderId,
        subFolderId,
        explicitParentMessageId: parentId,
        sequenceIdOverride: parentSequenceId,
        model: payload.resolvedModel,
        skill: payload.resolvedSkill,
        favoriteId: payload.favoriteId,
        favoriteConfig,
        subAgentDepth,
        user,
        locale,
        logger,
        t,
      });
      return { claimed: true, resumed, lastAiMessageId };
    } finally {
      await RevivalRepository.finishRevivalClaim(params);
    }
  }

  /**
   * Claim the thread, walk to the leaf from the tool message, fire a headless
   * stream. No deferred insertion — the WAIT path fires from the existing tool
   * message directly.
   * Returns `claimed: false` if slot is taken — caller yields; cron retries.
   */
  private static async fireWaitModeRevival(params: {
    toolMessageId: string;
    threadId: string;
    rootFolderId: DefaultFolderId;
    subFolderId?: string;
    sequenceIdOverride?: string;
    model: ChatModelId;
    skill: string;
    favoriteId?: string;
    favoriteConfig: FavoriteConfig | null;
    subAgentDepth: number;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: AiStreamT;
    claimRunId: string;
  }): Promise<
    | { claimed: false }
    | { claimed: true; resumed: boolean; lastAiMessageId: string | null }
  > {
    const {
      toolMessageId,
      threadId,
      rootFolderId,
      subFolderId,
      sequenceIdOverride,
      model,
      skill,
      favoriteId,
      favoriteConfig,
      subAgentDepth,
      user,
      locale,
      logger,
      t,
      claimRunId,
    } = params;

    if (!(await claimRevivalSlot(threadId, claimRunId, logger, user))) {
      return { claimed: false };
    }

    try {
      // WAIT fires from the tool message's current leaf (no deferred insertion).
      const parentId = await walkToLeafMessage(
        threadId,
        toolMessageId,
        toolMessageId,
      );
      const { resumed, lastAiMessageId } = await RevivalRepository.fireRevival({
        threadId,
        rootFolderId,
        subFolderId,
        explicitParentMessageId: parentId,
        sequenceIdOverride,
        model,
        skill,
        favoriteId,
        favoriteConfig,
        subAgentDepth,
        user,
        locale,
        logger,
        t,
      });
      return { claimed: true, resumed, lastAiMessageId };
    } catch (err) {
      logger.error("[Revival] WAIT mode: stream error after claim", {
        threadId,
        toolMessageId,
        error: parseError(err).message,
      });
      return { claimed: true, resumed: false, lastAiMessageId: null };
    } finally {
      await RevivalRepository.finishRevivalClaim(params);
    }
  }

  /**
   * The wallet cannot pay for the rest of a parked turn. A turn that runs dry
   * without a deploy stores that notice under its last tool result; the parked
   * one ends the same way. A broadcast alone was gone on the next page load,
   * leaving a reply that stops after a tool call (prod 2026-12-22, 12-25).
   */
  private static async storeRefusedContinuation(params: {
    refusal: ErrorResponseType;
    threadId: string;
    rootFolderId: DefaultFolderId;
    leafMessageId: string;
    sequenceId: string | null;
    user: JwtPayloadType;
    logger: EndpointLogger;
  }): Promise<void> {
    const { refusal, threadId, rootFolderId, sequenceId, user, logger } =
      params;
    const { errorCode, errorKey } = refusal.errorType;
    const card = {
      threadId,
      content: serializeError(refusal),
      errorType: String(errorCode),
      parentId: params.leafMessageId,
      sequenceId,
    };
    const streamError = { key: errorKey, status: errorCode };
    const messageId = crypto.randomUUID();
    await MessagesRepository.createErrorMessage({
      ...card,
      messageId,
      streamError,
      user,
      logger,
    });
    const isPrivate = creditRefusalIsPrivate(rootFolderId);
    const createEmitter = isPrivate
      ? createCreditRefusalEmitter
      : createMessagesEmitter;
    createEmitter(logger, user, { threadId, rootFolderId })("message-created", {
      responseData: {
        streamingState: ThreadStreamingState.IDLE,
        messages: [
          buildSseMessageRow({
            ...card,
            id: messageId,
            role: ChatMessageRole.ERROR,
            authorId: creditRefusalAuthor(user),
            metadata: { streamError },
          }),
        ],
      },
    });
  }

  /**
   * A draining node parked a chat turn: take it over now. Runs on every node
   * that hears the announcement, whatever its cron runner does; the claim on
   * the checkpoint lets exactly one of them (or the cron fallback) continue it.
   */
  static async resumeAnnouncedDrainHandoff(
    taskId: string,
    logger: EndpointLogger,
    /** The node that parked it takes it back because nobody else did. */
    takenBack = false,
  ): Promise<void> {
    if (!takenBack && isDrainRequested()) {
      return;
    }
    const mediaJobId = mediaCallJobId(taskId);
    if (mediaJobId) {
      const { MediaCallJobsRepository } =
        await import("../../agent/media/media-studio/call-jobs/repository");
      await MediaCallJobsRepository.finish(mediaJobId, { logger });
      return;
    }
    const task = await CronTasksRepository.findByIdTyped(
      revivalEndpoints.POST,
      taskId,
    );
    if (!task?.enabled || !task.userId || !task.taskInput.drainHandoff) {
      return;
    }
    const owner = await resolveTaskOwnerUser(
      dbUserIdToOwner(task.userId),
      defaultLocale,
      logger,
    );
    if (!owner) {
      return;
    }
    const { t } = revivalScopedTranslation.scopedT(owner.locale);
    const result = await RevivalRepository.resumeDrainHandoff(
      task.taskInput,
      owner.user,
      owner.locale,
      logger,
      t,
      takenBack,
    );
    if (takenBack && result.success && result.data.resumed) {
      logger.error(
        "[Revival] No node continued a parked chat turn, its own node does",
        {
          threadId: task.taskInput.threadId,
          runId: task.taskInput.drainHandoff.runId,
        },
      );
    }
  }

  private static async resumeDrainHandoff(
    data: RevivalRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: RevivalT,
    /** Finish on this node, even if it drains: nobody else took the turn. */
    staysThroughDrain = false,
  ): Promise<ResponseType<RevivalResponseOutput>> {
    const taskId =
      data.drainHandoff && drainHandoffTaskId(data.drainHandoff.runId);
    const task =
      taskId && data.resumeTaskId === taskId
        ? await CronTasksRepository.findByIdTyped(revivalEndpoints.POST, taskId)
        : null;
    const checkpoint = task?.taskInput;
    if (
      user.isPublic ||
      task?.userId !== user.id ||
      !checkpoint?.drainHandoff ||
      !checkpoint.leafMessageId ||
      !checkpoint.modelId ||
      !checkpoint.skillId ||
      checkpoint.threadId !== data.threadId
    ) {
      return fail({
        message: t("post.errors.forbidden.description"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const {
      threadId,
      modelId,
      skillId,
      leafMessageId,
      favoriteId,
      drainHandoff,
    } = checkpoint;
    const [leaf] = await db
      .select({
        rootFolderId: chatThreads.rootFolderId,
        subFolderId: chatThreads.folderId,
        sequenceId: chatMessages.sequenceId,
      })
      .from(chatThreads)
      .innerJoin(chatMessages, eq(chatMessages.threadId, chatThreads.id))
      .where(
        and(
          eq(chatThreads.id, threadId),
          eq(chatThreads.userId, user.id),
          eq(chatMessages.id, leafMessageId),
        ),
      )
      .limit(1);
    const claimRunId = crypto.randomUUID();
    if (
      !leaf ||
      !(await claimRevivalSlot(threadId, claimRunId, logger, user, {
        runId: drainHandoff.runId,
        userId: user.id,
      }))
    ) {
      return success({ resumed: false, lastAiMessageId: null });
    }

    // The cron task acknowledges the claim. The resumed turn has its own
    // lifecycle, so the cron execution's deadline does not bound inference.
    RevivalRepository.continueClaimedTurn({
      cause: "Deploy drain continuation",
      endedRunId: drainHandoff.runId,
      claimRunId,
      threadId,
      rootFolderId: leaf.rootFolderId ?? DefaultFolderId.PRIVATE,
      subFolderId: leaf.subFolderId ?? undefined,
      leafMessageId,
      sequenceId: leaf.sequenceId,
      model: modelId,
      skill: skillId,
      favoriteId,
      stepLimit: drainHandoff.remainingSteps,
      creditLimit: drainHandoff.remainingCredits,
      user,
      locale,
      logger,
      staysThroughDrain,
    });
    return success({ resumed: true, lastAiMessageId: null });
  }

  /**
   * Finish a turn another server started, under a claim taken for it: one that
   * a draining server parked, or one whose server is gone. Runs detached.
   */
  static continueClaimedTurn(params: {
    /** Names the reason in the log. */
    cause: string;
    endedRunId: string;
    claimRunId: string;
    claim?: ThreadRunClaim;
    threadId: string;
    rootFolderId: DefaultFolderId;
    subFolderId?: string;
    leafMessageId: string;
    sequenceId: string | null;
    model: ChatModelId;
    skill: string;
    favoriteId?: string;
    stepLimit: number;
    creditLimit: number;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    staysThroughDrain?: boolean;
  }): void {
    const {
      cause,
      claimRunId,
      threadId,
      rootFolderId,
      leafMessageId,
      sequenceId,
      skill,
      favoriteId,
      user,
      locale,
      logger,
    } = params;
    const userId = user.isPublic ? undefined : user.id;
    trackBackgroundWork(
      trackActiveRun(
        { id: claimRunId, threadId, userId, kind: "headless" },
        async () => {
          const evidence = { threadId, runId: params.endedRunId };
          try {
            const favorite =
              favoriteId && userId
                ? await resolveFavoriteConfig(favoriteId, userId)
                : null;
            const result = await fireWakeUpRevival({
              threadId,
              rootFolderId,
              subFolderId: params.subFolderId,
              explicitParentMessageId: leafMessageId,
              sequenceIdOverride: sequenceId ?? undefined,
              model: params.model,
              skill,
              favoriteId: favorite ? favoriteId : undefined,
              favoriteConfig:
                favorite ??
                (favoriteId
                  ? buildFavoriteConfig({
                      id: favoriteId,
                      skillId: skill,
                      availableTools: [],
                      pinnedTools: [],
                    })
                  : null),
              subAgentDepth: 0,
              user,
              locale,
              logger,
              t: aiStreamScopedTranslation.scopedT(locale).t,
              turnStepLimitOverride: params.stepLimit,
              turnCreditLimitOverride: params.creditLimit,
              drainRevivalRunId: claimRunId,
              staysThroughDrain: params.staysThroughDrain,
              turnClaim: params.claim,
            });
            if (result.success) {
              return;
            }
            const errorType = result.errorType.errorKey;
            if (
              result.errorType.errorCode ===
              ErrorResponseTypes.PAYMENT_REQUIRED.errorCode
            ) {
              // AiStreamRepository.createAiStream already logged
              // OperationalOutcome.AI_STREAM_HEADLESS_CREDIT_REFUSED (info).
              await RevivalRepository.storeRefusedContinuation({
                refusal: result,
                threadId,
                rootFolderId,
                leafMessageId,
                sequenceId,
                user,
                logger,
              });
              logger.debug(`[Revival] ${cause} stopped: insufficient credits`, {
                ...evidence,
                errorType,
              });
            } else if (result.errorType.errorCode < 500) {
              logger.warn(`[Revival] ${cause} refused`, {
                ...evidence,
                errorType,
              });
            } else {
              logger.error(`[Revival] ${cause} failed`, {
                ...evidence,
                errorType,
              });
            }
          } catch (error) {
            logger.error(`[Revival] ${cause} failed`, {
              ...evidence,
              error: parseError(error).message,
            });
          } finally {
            await RevivalRepository.finishRevivalClaim({
              threadId,
              rootFolderId,
              claimRunId,
              user,
              logger,
            });
          }
        },
      ),
    );
  }

  /** Every way a parked call ends comes through here, so its waiter hears it. */
  static async resume(
    ...args: Parameters<typeof RevivalRepository.resumeThread>
  ): Promise<ResponseType<RevivalResponseOutput>> {
    const [{ threadId, wakeUpTaskId }, user, , logger] = args;
    if (!wakeUpTaskId) {
      return await RevivalRepository.resumeThread(...args);
    }
    const watch = new WakeUpWatch(threadId);
    try {
      return await RevivalRepository.resumeThread(...args);
    } finally {
      // Not awaited: the calls this turn started can take hours.
      void watch.answered(undefined).then(() => {
        announceAnswered(wakeUpTaskId, watch.followUps, user, logger);
        watch.close();
        return undefined;
      });
    }
  }

  /** The person stopped the turn of this call: its result wakes nobody. */
  private static async showAfterStop(
    { wakeUpResult, wakeUpStatus, resumeTaskId }: RevivalRequestOutput,
    toolMessageId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<ResponseType<RevivalResponseOutput>> {
    const { showCutOffResult } =
      await import("../../agent/media/media-studio/call-jobs/cut-off-call");
    const output = wakeUpResult ?? {};
    // A result for the turn sits in the wrapper of execute-tool.
    const bare =
      Object.keys(output).length === 1 && output.result !== undefined
        ? output.result
        : output;
    await showCutOffResult({
      toolMessageId,
      result:
        wakeUpStatus === "completed"
          ? success(bare)
          : TaskCompletion.failedOutputError(output, undefined),
      // A job that is taken over is charged with its file only.
      free: true,
      user,
      logger,
    });
    await RevivalRepository.cleanupCronTasks([resumeTaskId], logger);
    return success({ resumed: false, lastAiMessageId: null });
  }

  private static async resumeThread(
    data: RevivalRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: RevivalT,
    ...[, subAgentDepth]: [abortSignal: AbortSignal, subAgentDepth: number]
  ): Promise<ResponseType<RevivalResponseOutput>> {
    if (data.drainHandoff) {
      return await RevivalRepository.resumeDrainHandoff(
        data,
        user,
        locale,
        logger,
        t,
      );
    }
    if (data.turnStopped && data.wakeUpToolMessageId) {
      return await RevivalRepository.showAfterStop(
        data,
        data.wakeUpToolMessageId,
        user,
        logger,
      );
    }
    const {
      threadId,
      favoriteId,
      modelId,
      skillId,
      callbackMode,
      wakeUpToolMessageId: toolMessageId,
      wakeUpResult: wakeUpResultObj,
      wakeUpStatus,
      wakeUpTaskId,
      resumeTaskId,
      leafMessageId,
    } = data;

    const { t: aiStreamT } = aiStreamScopedTranslation.scopedT(locale);

    try {
      // Poll briefly to let an active stream finish before we try to revive.
      let thread:
        | {
            streamingState: ThreadStreamingState | null;
            rootFolderId: DefaultFolderId;
            folderId: string | null;
            userId: string | null;
          }
        | undefined;
      const maxWaitMs = 3_000;
      const pollIntervalMs = 500;
      const waitStart = Date.now();
      while (true) {
        const [row] = await db
          .select({
            streamingState: chatThreads.streamingState,
            rootFolderId: chatThreads.rootFolderId,
            folderId: chatThreads.folderId,
            userId: chatThreads.userId,
          })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .limit(1);
        thread = row;
        const state = row?.streamingState ?? ThreadStreamingState.IDLE;
        if (
          state !== ThreadStreamingState.STREAMING ||
          Date.now() - waitStart >= maxWaitMs
        ) {
          break;
        }
        logger.debug(
          "[Revival] Stream still active - waiting for it to settle",
          {
            threadId,
            streamingState: state,
            elapsedMs: Date.now() - waitStart,
          },
        );
        await new Promise<void>((resolve) => {
          setTimeout(resolve, pollIntervalMs);
        });
      }

      // A wakeUp cron run intercepted by await-task (converted to WAIT mode).
      if (wakeUpTaskId && callbackMode === "wakeUp") {
        const parkedId = `${PARKED_RESUME_TASK_PREFIX}${wakeUpTaskId}`;
        const parkedTask = await CronTasksRepository.findByIdTyped(
          revivalEndpoints.POST,
          parkedId,
        );
        const parkedCallbackMode = parkedTask?.taskInput.callbackMode ?? null;
        if (parkedCallbackMode === "wait") {
          logger.debug(
            "[Revival] wakeUp task intercepted by await-task - skipping revival",
            {
              wakeUpTaskId,
              parkedId,
            },
          );
          return success({ resumed: false, lastAiMessageId: null });
        }
      }

      const streamingState =
        thread?.streamingState ?? ThreadStreamingState.IDLE;
      const isLive = streamingState === ThreadStreamingState.STREAMING;
      const isAborting = streamingState === ThreadStreamingState.ABORTING;
      const threadRootFolderId =
        thread?.rootFolderId ?? DefaultFolderId.PRIVATE;
      const threadSubFolderId = thread?.folderId ?? undefined;

      logger.debug("[Revival] State check", {
        threadId,
        toolMessageId,
        isLive,
        isAborting,
        streamingState,
        threadFound: !!thread,
      });

      if (isAborting) {
        logger.debug("[Revival] Thread is aborting - skipping revival", {
          threadId,
        });
        return success({ resumed: false, lastAiMessageId: null });
      }

      if (toolMessageId) {
        const [existing] = await db
          .select({
            metadata: chatMessages.metadata,
            threadId: chatMessages.threadId,
            authorId: chatMessages.authorId,
            sequenceId: chatMessages.sequenceId,
            model: chatMessages.model,
            skill: chatMessages.skill,
          })
          .from(chatMessages)
          .where(eq(chatMessages.id, toolMessageId))
          .limit(1);

        let toolCall = existing?.metadata?.toolCall;
        let resolvedToolMessageId = toolMessageId;
        let resolvedExisting = existing;
        let toolChildFound = false;
        const effectiveThreadId = existing?.threadId ?? threadId;

        // If the given message is an assistant wrapper rather than the TOOL
        // message, find the child TOOL message with the actual toolCall.
        if (existing && !toolCall) {
          const [childToolMsg] = await db
            .select({
              id: chatMessages.id,
              metadata: chatMessages.metadata,
              threadId: chatMessages.threadId,
              authorId: chatMessages.authorId,
              sequenceId: chatMessages.sequenceId,
              model: chatMessages.model,
              skill: chatMessages.skill,
            })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.parentId, toolMessageId),
                eq(chatMessages.role, ChatMessageRole.TOOL),
              ),
            )
            .limit(1);
          toolChildFound = childToolMsg !== undefined;
          if (childToolMsg?.metadata?.toolCall) {
            toolCall = childToolMsg.metadata.toolCall;
            resolvedToolMessageId = childToolMsg.id;
            resolvedExisting = childToolMsg;
            logger.debug(
              "[Revival] Resolved toolCall from TOOL child of assistant message",
              {
                originalMessageId: toolMessageId,
                resolvedToolMessageId,
              },
            );
          }
        }

        logger.debug("[Revival] Tool message lookup", {
          toolMessageId,
          resolvedToolMessageId,
          existingFound: !!existing,
          toolCallFound: !!toolCall,
          toolCallStatus: toolCall?.status,
        });

        if (toolCall) {
          const isWakeUpMode = callbackMode === "wakeUp";
          const isWaitMode = callbackMode === "wait";

          // Prefer the original turn's resolved model. The task can carry it
          // directly, and an owned tool row can recover it when the task only
          // kept a favorite ID. A saved favorite still supplies tool policy.
          //
          // LOOP-REMOTE fallback: a wakeUp dispatched inside a relayed executor
          // loop settles in a goroutine whose toolExecutionContext carries no model/
          // favorite/skill (the executor resolves its OWN identity per turn and
          // never stamps them onto the async task). Without a source the revival
          // failed with "No model resolved". The THREAD itself ran the turn, so
          // its persisted defaultModel/defaultSkill IS the resolved identity —
          // fall back to it before giving up.
          let effectiveModelId = modelId;
          let effectiveSkillId = skillId;
          if (!effectiveModelId && !favoriteId) {
            // The async task carried no model (loop-remote wakeUp: the executor
            // goroutine never stamps model/favorite onto the task). Resolve the
            // CONVERSATION's model from the thread's assistant messages — the
            // MOST FREQUENT one, NOT the latest. The latest is unreliable: a
            // `rename-thread` auto-title runs on a DIFFERENT internal model (e.g.
            // gpt-55) and its message is newest, so "last assistant model" picked
            // the wrong model → the revival ran on it and misjudged (observed:
            // FAILED verdict + a spurious rename). The dominant model is the one
            // the actual turns used. Fall back to the thread default if none.
            const lastAsstRows = await db
              .select({
                model: chatMessages.model,
                cnt: sql<number>`count(*)::int`,
              })
              .from(chatMessages)
              .where(
                and(
                  eq(chatMessages.threadId, threadId),
                  eq(chatMessages.role, ChatMessageRole.ASSISTANT),
                  sql`${chatMessages.model} IS NOT NULL`,
                ),
              )
              .groupBy(chatMessages.model)
              .orderBy(sql`count(*) DESC`)
              .limit(1);
            const lastAsst = lastAsstRows[0];
            const [threadDefaults] = await db
              .select({
                defaultModel: chatThreads.defaultModel,
                defaultSkill: chatThreads.defaultSkill,
              })
              .from(chatThreads)
              .where(eq(chatThreads.id, threadId))
              .limit(1);
            effectiveModelId =
              lastAsst?.model ?? threadDefaults?.defaultModel ?? undefined;
            effectiveSkillId =
              effectiveSkillId ?? threadDefaults?.defaultSkill ?? undefined;
          }
          let revivalFavoriteId = favoriteId ?? undefined;
          let revivalFavorite: FavoriteConfig | null = null;
          const recorded = recordedRevivalModel({
            taskModelId: effectiveModelId ?? undefined,
            taskSkillId: effectiveSkillId ?? undefined,
            toolRow: resolvedExisting ?? null,
            favoriteId: favoriteId ?? undefined,
            isPublic: user.isPublic,
            threadOwnerId: thread?.userId,
            userId: user.isPublic ? undefined : user.id,
            threadId,
          });
          if (recorded && favoriteId) {
            // The owned tool row carries the resolved model of the original
            // turn. A removed favorite no longer authorizes any new tool call.
            effectiveModelId = recorded.modelId;
            effectiveSkillId = recorded.skillId;
            revivalFavorite = await resolveFavoriteConfig(favoriteId, user.id);
            if (!revivalFavorite) {
              revivalFavoriteId = undefined;
              revivalFavorite = buildFavoriteConfig({
                id: favoriteId,
                skillId: effectiveSkillId,
                availableTools: [],
                pinnedTools: [],
              });
            }
          }
          const resolved = await resolveModelSkill({
            model: effectiveModelId ?? undefined,
            skill: effectiveModelId
              ? (effectiveSkillId ?? undefined)
              : undefined,
            favoriteId: effectiveModelId ? undefined : revivalFavoriteId,
            favoriteConfig: revivalFavorite,
            user,
            locale,
            logger,
            t: aiStreamT,
          });

          if (!resolved.success) {
            logger.error("[Revival] No model resolved - cannot revive stream", {
              threadId,
              favoriteId,
              modelId,
            });
            return fail({
              message: t("errors.modelNotResolved"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          const resolvedModel = resolved.data.model;
          const resolvedSkill = resolved.data.skill;
          const resolvedFavoriteConfig = resolved.data.favoriteConfig;

          if (isWakeUpMode) {
            logger.debug("[Revival] wakeUp - starting", {
              toolMessageId,
              hasResult: !!wakeUpResultObj,
              isLive,
            });

            // Live stream: inject the wakeUp result directly into the running stream.
            if (isLive) {
              const signaled = await publishWakeUpSignal(
                effectiveThreadId,
                {
                  toolMessageId,
                  authorId:
                    resolvedExisting?.authorId ?? existing?.authorId ?? null,
                  originalSequenceId: existing?.sequenceId ?? null,
                  originalToolCall: toolCall,
                  wakeUpResult: wakeUpResultObj ?? undefined,
                  wakeUpStatus,
                  resolvedModel,
                  resolvedSkill,
                  leafMessageId: leafMessageId ?? undefined,
                  favoriteId: revivalFavoriteId,
                },
                user,
                logger,
              );

              if (signaled) {
                logger.debug(
                  "[Revival] wakeUp - published wake-up signal to live stream",
                  {
                    threadId: effectiveThreadId,
                    toolMessageId,
                  },
                );
                trackBackgroundWork(
                  RevivalRepository.cleanupCronTasks([wakeUpTaskId], logger),
                );
                return success({ resumed: false, lastAiMessageId: null });
              }

              logger.debug(
                "[Revival] wakeUp - isLive but no live stream took it (ended, or no ack), falling through to dead-stream revival",
                { threadId: effectiveThreadId, toolMessageId },
              );
            }

            // Dead stream: fireDeadStreamRevival handles idempotency, claim,
            // deferred insert, headless stream, and stream-finished emit.
            // Returns claimed:false if a sibling holds the slot — cron retries.
            const deadResult = await RevivalRepository.fireDeadStreamRevival({
              payload: {
                toolMessageId: resolvedToolMessageId,
                authorId:
                  resolvedExisting?.authorId ?? existing?.authorId ?? null,
                originalSequenceId:
                  resolvedExisting?.sequenceId ?? existing?.sequenceId ?? null,
                originalToolCall: toolCall,
                wakeUpResult: wakeUpResultObj ?? undefined,
                wakeUpStatus,
                resolvedModel,
                resolvedSkill,
                leafMessageId: leafMessageId ?? undefined,
                favoriteId: revivalFavoriteId,
              },
              threadId: effectiveThreadId,
              rootFolderId: threadRootFolderId,
              subFolderId: threadSubFolderId,
              subAgentDepth,
              user,
              locale,
              logger,
              t: aiStreamT,
              favoriteConfig: resolvedFavoriteConfig,
              claimRunId: crypto.randomUUID(),
            });

            if (!deadResult.claimed) {
              logger.debug(
                "[Revival] wakeUp - claim taken by sibling, yielding (cron retries)",
                {
                  threadId: effectiveThreadId,
                  toolMessageId,
                },
              );
              return success({ resumed: false, lastAiMessageId: null });
            }

            trackBackgroundWork(
              RevivalRepository.cleanupCronTasks([wakeUpTaskId], logger),
            );
            return success({
              resumed: deadResult.resumed,
              lastAiMessageId: deadResult.lastAiMessageId,
            });
          }

          // WAIT mode: the await-task tool message was written with a PENDING
          // placeholder result when the task was still running (await-task
          // returned {status:pending, waiting:true}). Now that the task has
          // completed, backfill the REAL result into that message in-place
          // before emitting/reviving — otherwise the tool message keeps the
          // stale pending shape and the AI (and assertions) never see the
          // resolved output. `wakeUpResultObj` carries the completed task's
          // output (merged into the parked task by enableAndFireParkedResumeTask).
          if (isWaitMode) {
            if (wakeUpResultObj !== undefined && wakeUpResultObj !== null) {
              const backfilledStatus =
                wakeUpStatus === "failed"
                  ? ("failed" as const)
                  : ("completed" as const);
              toolCall = {
                ...toolCall,
                result: wakeUpResultObj,
                status: backfilledStatus,
                isPartial: false,
              };
              await db
                .update(chatMessages)
                .set({
                  metadata: {
                    ...resolvedExisting?.metadata,
                    toolCall,
                  },
                  updatedAt: new Date(),
                })
                .where(eq(chatMessages.id, resolvedToolMessageId));
              logger.debug(
                "[Revival] WAIT mode - backfilled await-task message with completed result",
                { threadId, toolMessageId: resolvedToolMessageId },
              );
            }

            // Emit tool-result WS so the frontend sees it, then fire a headless stream.
            RevivalRepository.emitToolResult({
              threadId: effectiveThreadId,
              rootFolderId: threadRootFolderId,
              toolMessageId,
              toolCall,
              logger,
              user,
            });

            logger.debug(
              "[Revival] WAIT mode - emitted tool-result WS, firing headless stream",
              {
                threadId,
                toolMessageId,
                resolvedModel,
              },
            );

            const waitResult = await RevivalRepository.fireWaitModeRevival({
              toolMessageId: resolvedToolMessageId,
              threadId: effectiveThreadId,
              rootFolderId: threadRootFolderId,
              subFolderId: threadSubFolderId,
              sequenceIdOverride: resolvedExisting?.sequenceId ?? undefined,
              model: resolvedModel,
              skill: resolvedSkill,
              favoriteId: revivalFavoriteId,
              favoriteConfig: resolvedFavoriteConfig,
              subAgentDepth,
              user,
              locale,
              logger,
              t: aiStreamT,
              claimRunId: crypto.randomUUID(),
            });

            if (!waitResult.claimed) {
              logger.debug(
                "[Revival] WAIT - claim taken by sibling, yielding (cron retries)",
                {
                  threadId: effectiveThreadId,
                  toolMessageId,
                },
              );
              return success({ resumed: false, lastAiMessageId: null });
            }

            if (waitResult.resumed) {
              // Clean up any error messages that were placed while the tool ran.
              void db
                .delete(chatMessages)
                .where(
                  and(
                    eq(chatMessages.parentId, resolvedToolMessageId),
                    eq(chatMessages.role, ChatMessageRole.ERROR),
                  ),
                )
                .catch(() => undefined);
              await RevivalRepository.cleanupCronTasks(
                [resumeTaskId, wakeUpTaskId],
                logger,
              );
            }

            return success({
              resumed: waitResult.resumed,
              lastAiMessageId: waitResult.lastAiMessageId,
            });
          }

          // Non-wakeUp, non-WAIT: emit tool-result WS and let the running or
          // idle stream pick it up naturally.
          RevivalRepository.emitToolResult({
            threadId: effectiveThreadId,
            rootFolderId: threadRootFolderId,
            toolMessageId,
            toolCall,
            logger,
            user,
          });

          logger.debug(
            "[Revival] emitted TOOL_RESULT WS, live loop picks up result",
            {
              threadId,
              toolMessageId,
              isLive,
            },
          );

          await RevivalRepository.cleanupCronTasks(
            [resumeTaskId, wakeUpTaskId],
            logger,
          );
          return success({ resumed: false, lastAiMessageId: null });
        }
        logger.warn(
          "[Revival] toolMessageId provided but message/toolCall not found",
          {
            threadId,
            toolMessageId,
            refusalDetail: {
              callbackMode,
              messageFound: existing !== undefined,
              toolChildFound,
              messageThreadMatches: existing
                ? existing.threadId === threadId
                : null,
              streamingState,
              isLive,
              hasResumeTaskId: Boolean(resumeTaskId),
              hasWakeUpTaskId: Boolean(wakeUpTaskId),
            },
          },
        );
      }

      if (isLive) {
        logger.debug("[Revival] Stream still live - skipping resume", {
          threadId,
        });
        return success({ resumed: false, lastAiMessageId: null });
      }

      if (streamingState === ThreadStreamingState.WAITING) {
        try {
          await resetStreamingToIdleShared(
            threadId,
            ThreadStreamingState.WAITING,
            threadRootFolderId,
            logger,
            user,
          );
          logger.debug(
            "[Revival] Cleared thread from waiting to idle (no-op path)",
            { threadId },
          );
        } catch (clearErr) {
          logger.warn("[Revival] Failed to clear waiting thread state", {
            threadId,
            error: parseError(clearErr).message,
          });
        }
      }

      logger.debug("[Revival] No toolMessageId and stream dead - no-op", {
        threadId,
      });
      return success({ resumed: false, lastAiMessageId: null });
    } catch (error) {
      const msg = parseError(error).message;
      logger.error("[Revival] Failed", { threadId, error: msg });
      return fail({
        message: t("errors.unexpectedError", { error: msg }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
