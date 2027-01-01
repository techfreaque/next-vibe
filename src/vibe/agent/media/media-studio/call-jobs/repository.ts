/**
 * Finishes the media job of a chat call whose process is gone or leaving.
 *
 * One process holds a job through its heartbeat, asks the provider for the
 * finished file, stores it and ends the parked call with it. The parked call
 * decides between this result and a Stop, and only its winner is charged. The
 * job id is the ledger id, so a repeated attempt writes no second debit.
 */

import "server-only";

import { and, eq, inArray, isNull, lt, or, sql } from "drizzle-orm";
import {
  persistRunHeartbeat,
  RUN_HEARTBEAT_INTERVAL_MS,
} from "next-vibe/core/run-liveness";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { TaskCompletion } from "next-vibe/execute-tool/repository/completion";
import { LocalExecutionAsync } from "next-vibe/execute-tool/repository/local-async";
import { PARKED_RESUME_TASK_PREFIX } from "next-vibe/execute-tool/repository/task-id";
import { markHttpRefusalReported } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isProcessLeaving } from "next-vibe/platforms/web/drain";
import { cronTasks } from "next-vibe/tasks/cron/db";
import { CronTasksRepository } from "next-vibe/tasks/cron/repository";
import { resolveTaskOwnerUser } from "next-vibe/tasks/cron/resolve-task-user";
import { CronTaskStatus } from "next-vibe/tasks/enum";

import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CreditRepository } from "@/credits/repository";

import { settleRefusedJobSoon } from "../../../ai-stream/provider-costs/recorder";
import { announceDrainHandoff } from "../../../ai-stream/repository/revival/drain-handoff-signal";
import { emitStreamingState } from "../../../ai-stream/repository/run-state/streaming-state";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { getStorageAdapter } from "../../../chat/storage";
import { withMediaMarkdownLink } from "../../../chat/storage/storage-url";
import { ApiProvider } from "../../../models/models";
import { classifyImageProviderError } from "../../image-generation/provider-error";
import { resolveMediaUpstreamCost } from "../../shared/media-generation";
import { recoveredJobFailure } from "../recover-job/failure";
import { mediaJobRoutes } from "../recover-job/repository";
import {
  cancelMediaJob,
  canRetrieveMediaJob,
  isPendingRecoveredJob,
  recoveredJobState,
  releaseMediaJob,
  type RetrievedJob,
  retrieveMediaJob,
} from "../recover-job/retrieve";
import { storeRecoveredMedia } from "../recover-job/store";
import {
  type MediaCallJobRow,
  mediaCallJobs,
  type MediaCallOutcome,
  peerMediaJobs,
} from "./db";
import { MEDIA_KIND_ALIAS, mediaCallTaskId } from "./park";

type ClaimedMediaJob = MediaCallJobRow & { handedOverAt: Date };

type FetchImpl = typeof globalThis.fetch;
type TaskUserContext = NonNullable<
  Awaited<ReturnType<typeof resolveTaskOwnerUser>>
>;

/** Three missed beats: the process that held the job is gone. */
const DEAD_AFTER_MS = 3 * RUN_HEARTBEAT_INTERVAL_MS;
const POLL_MS = 10_000;
/** The thread's own run lets go within a moment. */
const THREAD_POLL_MS = 500;
const KEEP_SETTLED_DAYS = 7;
const SWEEP_BATCH = 50;

export type MediaCallEnd = "delivered" | "stopped" | "released" | "not-ours";

interface WorkOptions {
  logger: EndpointLogger;
  fetchImpl?: FetchImpl;
  pollMs?: number;
}

type ParkState =
  | "open"
  /** Its turn was stopped: the file goes onto the message, nobody answers. */
  | "turn-stopped"
  | "stopped"
  /** Ended by this table's outcome: what follows it may be missing. */
  | "won-here"
  /** Ended by the process that made the call. */
  | "ended-elsewhere";

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export class MediaCallJobsRepository {
  /** Take up every job without a living process. Returns how many. */
  static async sweep(options: WorkOptions): Promise<number> {
    await MediaCallJobsRepository.dropSettled();
    if (isProcessLeaving()) {
      return 0;
    }
    const due = await db
      .select({ id: mediaCallJobs.id })
      .from(mediaCallJobs)
      .where(
        and(
          isNull(mediaCallJobs.settledAt),
          MediaCallJobsRepository.ownerless(),
        ),
      )
      .orderBy(mediaCallJobs.createdAt)
      .limit(SWEEP_BATCH);
    for (const { id } of due) {
      // The provider may need long; the sweep does not wait for it.
      trackBackgroundWork(
        MediaCallJobsRepository.finish(id, options).then(() => undefined),
      );
    }
    return due.length;
  }

  /** Finish one job, if no other process holds it. Never throws. */
  static async finish(
    jobId: string,
    options: WorkOptions,
  ): Promise<MediaCallEnd> {
    const { logger } = options;
    if (isProcessLeaving()) {
      return "not-ours";
    }
    const claimedAt = new Date();
    const [job] = await db
      .update(mediaCallJobs)
      .set({
        heartbeatAt: claimedAt,
        handedOverAt: claimedAt,
      })
      .where(
        and(
          eq(mediaCallJobs.id, jobId),
          isNull(mediaCallJobs.settledAt),
          MediaCallJobsRepository.ownerless(),
        ),
      )
      .returning();
    if (!job) {
      return "not-ours";
    }
    const stopHeartbeat = persistRunHeartbeat(
      async (at) => {
        await db
          .update(mediaCallJobs)
          .set({ heartbeatAt: at })
          .where(
            MediaCallJobsRepository.claim({
              id: jobId,
              handedOverAt: claimedAt,
            }),
          );
        if (job.reservation) {
          await CreditRepository.extendCreditHolds(
            [job.reservation.holdId],
            logger,
          );
          if (job.reservation.publicCapReservationId) {
            await PublicCapRepository.extendReservation(
              job.reservation.publicCapReservationId,
              logger,
            );
          }
        }
      },
      (error) => {
        logger.error("[MediaStudio] Chat media job heartbeat failed", {
          id: jobId,
          error: parseError(error).message,
        });
      },
    );
    logger.info("[MediaStudio] Chat media job taken over", {
      id: jobId,
      kind: job.kind,
      threadId: job.threadId,
      apiProvider: job.apiProvider,
      providerJobId: job.providerJobId,
    });
    try {
      return await MediaCallJobsRepository.work(
        { ...job, handedOverAt: claimedAt },
        options,
      );
    } catch (error) {
      // Let go of it: the next sweep tries again with everything stored so far.
      logger.error("[MediaStudio] Chat media job interrupted", {
        id: jobId,
        kind: job.kind,
        apiProvider: job.apiProvider,
        providerJobId: job.providerJobId,
        error: parseError(error).message,
      });
      await MediaCallJobsRepository.letGo({
        id: jobId,
        handedOverAt: claimedAt,
      }).catch(() => undefined);
      return "released";
    } finally {
      stopHeartbeat();
    }
  }

  /** Tasks of background calls whose work goes on although their process died. */
  static async openBackgroundTaskIds(taskIds: string[]): Promise<Set<string>> {
    if (taskIds.length === 0) {
      return new Set();
    }
    const [chat, peer] = await Promise.all([
      db
        .select({ taskId: mediaCallJobs.backgroundTaskId })
        .from(mediaCallJobs)
        .where(
          and(
            inArray(mediaCallJobs.backgroundTaskId, taskIds),
            isNull(mediaCallJobs.settledAt),
          ),
        ),
      db
        .select({ taskId: peerMediaJobs.callId })
        .from(peerMediaJobs)
        .where(
          and(
            inArray(peerMediaJobs.callId, taskIds),
            isNull(peerMediaJobs.settledAt),
          ),
        ),
    ]);
    return new Set(
      [...chat, ...peer].flatMap(({ taskId }) => (taskId ? [taskId] : [])),
    );
  }

  private static ownerless(): ReturnType<typeof or> {
    return or(
      isNull(mediaCallJobs.heartbeatAt),
      lt(mediaCallJobs.heartbeatAt, new Date(Date.now() - DEAD_AFTER_MS)),
    );
  }

  private static claim(
    job: Pick<ClaimedMediaJob, "id" | "handedOverAt">,
  ): ReturnType<typeof and> {
    return and(
      eq(mediaCallJobs.id, job.id),
      eq(mediaCallJobs.handedOverAt, job.handedOverAt),
      isNull(mediaCallJobs.settledAt),
    );
  }

  private static async work(
    job: ClaimedMediaJob,
    options: WorkOptions,
  ): Promise<MediaCallEnd> {
    const { logger, pollMs = POLL_MS } = options;
    const owner = await resolveTaskOwnerUser(
      { type: "user", userId: job.userId },
      job.locale,
      logger,
    );
    if (!owner) {
      await MediaCallJobsRepository.letGo(job);
      return "released";
    }
    let { outcome } = job;
    for (;;) {
      const park = await MediaCallJobsRepository.parkState(job, outcome);
      if (park === "stopped") {
        const route = MediaCallJobsRepository.providerRoute(job);
        if (!outcome && route && job.providerJobId) {
          await cancelMediaJob(
            route,
            job.providerJobId,
            options.fetchImpl ?? globalThis.fetch,
          ).catch((error: Error) => {
            logger.warn("[MediaStudio] Provider cancellation failed", {
              id: job.id,
              apiProvider: job.apiProvider,
              providerJobId: job.providerJobId,
              error: parseError(error).message,
            });
          });
        }
        if (job.backgroundTaskId) {
          await LocalExecutionAsync.settleHandedOverTask({
            taskId: job.backgroundTaskId,
            ownerUserId: job.userId,
            toolName: MEDIA_KIND_ALIAS[job.kind],
            startedAt: job.createdAt,
            status: "cancelled",
            result: {},
            triggeredBy: "wakeup",
          });
        }
        await MediaCallJobsRepository.discard(job, outcome, logger);
        return "stopped";
      }
      if (park === "ended-elsewhere") {
        // Its process delivered the result and died before it said so.
        await MediaCallJobsRepository.discard(job, outcome, logger);
        return "not-ours";
      }
      if (park === "won-here") {
        await MediaCallJobsRepository.afterWin(job, outcome, owner, logger);
        return "delivered";
      }
      if (isProcessLeaving()) {
        await MediaCallJobsRepository.letGo(job);
        announceDrainHandoff(mediaCallTaskId(job.id), owner.user, logger);
        return "released";
      }
      if (!outcome) {
        outcome = await MediaCallJobsRepository.askProvider(
          job,
          owner,
          options,
        );
        if (!outcome) {
          await sleep(pollMs);
          continue;
        }
        const [staged] = await db
          .update(mediaCallJobs)
          .set({ outcome })
          .where(MediaCallJobsRepository.claim(job))
          .returning({ id: mediaCallJobs.id });
        if (!staged) {
          return "not-ours";
        }
        if (outcome.status === "completed" && job.providerJobId) {
          const route = MediaCallJobsRepository.providerRoute(job);
          if (route) {
            const released = await releaseMediaJob({
              kind: job.kind,
              route,
              providerJobId: job.providerJobId,
              fetchImpl: options.fetchImpl ?? globalThis.fetch,
            }).catch(() => false);
            if (!released) {
              logger.warn(
                "[MediaStudio] Provider copy of a chat media job kept",
                {
                  id: job.id,
                  apiProvider: job.apiProvider,
                  providerJobId: job.providerJobId,
                },
              );
            }
          }
        }
      }
      if (
        job.backgroundTaskId === null &&
        park !== "turn-stopped" &&
        !(await MediaCallJobsRepository.isTurnOver(job, owner, logger))
      ) {
        await sleep(Math.min(pollMs, THREAD_POLL_MS));
        continue;
      }
      if (
        await MediaCallJobsRepository.deliver(
          job,
          outcome,
          owner,
          park === "turn-stopped",
          options,
        )
      ) {
        return "delivered";
      }
      await sleep(Math.min(pollMs, THREAD_POLL_MS));
    }
  }

  private static isDetached(job: MediaCallJobRow): boolean {
    return job.backgroundTaskId?.startsWith("local-bg") === true;
  }

  private static parkedId(job: MediaCallJobRow): string {
    return `${PARKED_RESUME_TASK_PREFIX}${job.backgroundTaskId ?? mediaCallTaskId(job.id)}`;
  }

  private static async parkState(
    job: MediaCallJobRow,
    outcome: MediaCallOutcome | null,
  ): Promise<ParkState> {
    const [park] = await db
      .select({
        turnStopped: sql<string | null>`${cronTasks.taskInput}->>'turnStopped'`,
        wakeUpStatus: sql<
          string | null
        >`${cronTasks.taskInput}->>'wakeUpStatus'`,
        hasResult: sql<boolean>`${cronTasks.taskInput} ? 'wakeUpResult'`,
        status: cronTasks.lastExecutionStatus,
      })
      .from(cronTasks)
      .where(eq(cronTasks.id, MediaCallJobsRepository.parkedId(job)))
      .limit(1);
    if (!park) {
      // The revival may already have removed the parked task.
      return outcome?.deliveredAt ? "won-here" : "ended-elsewhere";
    }
    if (park.wakeUpStatus === null) {
      return park.turnStopped ? "turn-stopped" : "open";
    }
    if (park.hasResult) {
      return "won-here";
    }
    if (park.status !== CronTaskStatus.CANCELLED) {
      return "ended-elsewhere";
    }
    return "stopped";
  }

  private static providerRoute(
    job: MediaCallJobRow,
  ): ReturnType<typeof mediaJobRoutes>[number] | undefined {
    if (job.providerModel) {
      return { apiProvider: job.apiProvider, providerModel: job.providerModel };
    }
    return mediaJobRoutes(job.kind, job.model).find(
      (candidate) =>
        candidate.apiProvider === job.apiProvider &&
        canRetrieveMediaJob(job.kind, candidate),
    );
  }

  /** Null while the provider still works on it. */
  private static async askProvider(
    job: MediaCallJobRow,
    owner: TaskUserContext,
    options: WorkOptions,
  ): Promise<MediaCallOutcome | null> {
    const { logger, fetchImpl = globalThis.fetch } = options;
    const { kind, providerJobId } = job;
    const route = MediaCallJobsRepository.providerRoute(job);
    const answer: RetrievedJob | null =
      route && providerJobId
        ? await retrieveMediaJob({
            kind,
            route,
            providerJobId,
            fetchImpl,
          }).catch((error: Error) => ({
            state: "failed" as const,
            detail: parseError(error).message.slice(0, 200),
          }))
        : null;
    if (answer?.state === "ready" && route && providerJobId) {
      return await MediaCallJobsRepository.store(job, answer);
    }
    const ageMs = Date.now() - job.createdAt.getTime();
    if (ageMs >= 60_000 && answer && answer.state !== "ready") {
      logger.info(
        "[MediaStudio] Provider response for a waiting chat media job",
        {
          id: job.id,
          kind,
          apiProvider: job.apiProvider,
          providerJobId,
          state: recoveredJobState(answer),
          detail: answer.detail,
          ageMs,
        },
      );
    }
    if (isPendingRecoveredJob(answer, ageMs)) {
      return null;
    }
    logger.error("[MediaStudio] Chat media job failed after its hand-over", {
      id: job.id,
      kind,
      model: job.model,
      apiProvider: job.apiProvider,
      providerJobId,
      state: answer?.state ?? "not-retrievable",
      detail: answer && answer.state !== "ready" ? answer.detail : null,
      ageMs,
      charged: false,
      // The row keeps only its last sample; several providers share it.
      occurrenceEvidence: {
        model: job.model,
        apiProvider: job.apiProvider,
        providerJobId,
        state: answer?.state ?? "not-retrievable",
        failureKind:
          answer?.state === "failed"
            ? classifyImageProviderError(answer.detail)
            : null,
        ageMs,
      },
    });
    if (job.apiProvider === ApiProvider.OPENROUTER && providerJobId) {
      // OpenRouter can bill a refused clip: book it now, not hours later.
      await settleRefusedJobSoon(providerJobId, logger);
    }
    const failure = await recoveredJobFailure({
      kind,
      modelId: job.model,
      apiProvider: job.apiProvider,
      answer,
      user: owner.user,
      locale: owner.locale,
      logger,
    });
    // The row above holds the provider's answer: a refusal is counted once.
    markHttpRefusalReported(failure);
    return { status: "failed", output: TaskCompletion.failedOutput(failure) };
  }

  /** Store the file in the chat, with the output a live call returns. */
  private static async store(
    job: MediaCallJobRow,
    file: Extract<RetrievedJob, { state: "ready" }>,
  ): Promise<MediaCallOutcome> {
    const { kind, threadId } = job;
    const stored = await storeRecoveredMedia(
      {
        kind,
        fileId: job.id,
        threadId,
        userId: job.userId,
      },
      file,
    );
    const output: Record<string, WidgetData> = { creditCost: job.credits };
    if (kind === "video") {
      output.videoUrl = stored.url;
      output.modelUsed = job.model;
      const { seconds } = stored;
      if (seconds !== undefined) {
        output.durationSeconds = seconds;
      }
    } else if (kind === "image") {
      output.imageUrl = stored.url;
      output.modelUsed = job.model;
    } else {
      output.audioUrl = stored.url;
    }
    return {
      status: "completed",
      output: withMediaMarkdownLink(output),
      file: { fileId: job.id, threadId },
    };
  }

  /**
   * Whether the turn that made the call has let go of its thread. A turn whose
   * process died never does: its claim is ended here, so that the thread waits
   * for this job like after an orderly hand-over.
   */
  private static async isTurnOver(
    job: MediaCallJobRow,
    owner: TaskUserContext,
    logger: EndpointLogger,
  ): Promise<boolean> {
    const [thread] = await db
      .select({
        state: chatThreads.streamingState,
        runId: chatThreads.streamingRunId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, job.threadId))
      .limit(1);
    if (
      !thread ||
      thread.state === ThreadStreamingState.IDLE ||
      thread.state === ThreadStreamingState.WAITING
    ) {
      return true;
    }
    if (!job.runId || thread.runId !== job.runId) {
      return false;
    }
    const [released] = await db
      .update(chatThreads)
      .set({
        streamingState: ThreadStreamingState.WAITING,
        streamingRunId: null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(chatThreads.id, job.threadId),
          eq(chatThreads.streamingRunId, job.runId),
          lt(
            sql`coalesce(${chatThreads.streamingHeartbeatAt}, ${chatThreads.updatedAt})`,
            new Date(Date.now() - DEAD_AFTER_MS),
          ),
        ),
      )
      .returning({ id: chatThreads.id });
    if (!released) {
      return false;
    }
    await db
      .update(chatMessages)
      .set({
        metadata: sql`${chatMessages.metadata} || '{"isStreaming":false}'::jsonb`,
      })
      .where(
        and(
          eq(chatMessages.threadId, job.threadId),
          sql`${chatMessages.metadata}->>'isStreaming' = 'true'`,
        ),
      );
    await emitStreamingState({
      threadId: job.threadId,
      state: ThreadStreamingState.WAITING,
      logger,
      user: owner.user,
    });
    return true;
  }

  /**
   * False when it has to be tried again: another call of the turn comes first,
   * or something else ended this one and its parked task says what.
   */
  private static async deliver(
    job: ClaimedMediaJob,
    outcome: MediaCallOutcome,
    owner: TaskUserContext,
    turnStopped: boolean,
    { logger }: WorkOptions,
  ): Promise<boolean> {
    const winAndWrite = async (resume = false): Promise<boolean> => {
      const committed = await MediaCallJobsRepository.win(job, outcome, resume);
      if (committed) {
        await MediaCallJobsRepository.afterWin(job, committed, owner, logger);
      }
      return committed !== null;
    };
    if (turnStopped) {
      return await winAndWrite(true);
    }
    if (job.backgroundTaskId !== null) {
      const detached = MediaCallJobsRepository.isDetached(job);
      const [park] = await db
        .select({ mode: sql<string>`${cronTasks.taskInput}->>'callbackMode'` })
        .from(cronTasks)
        .where(eq(cronTasks.id, MediaCallJobsRepository.parkedId(job)));
      return await winAndWrite(!detached || park?.mode === CallbackMode.WAIT);
    }
    const siblings = await db
      .select({ id: mediaCallJobs.id, createdAt: mediaCallJobs.createdAt })
      .from(mediaCallJobs)
      .where(
        and(
          eq(mediaCallJobs.threadId, job.threadId),
          job.runId
            ? eq(mediaCallJobs.runId, job.runId)
            : isNull(mediaCallJobs.runId),
          isNull(mediaCallJobs.settledAt),
          isNull(mediaCallJobs.backgroundTaskId),
          sql`${mediaCallJobs.id} <> ${job.id}`,
        ),
      );
    // Calls of one turn share one answer: the last of them continues the
    // thread, after all others have written their results.
    const isAfter = (other: { id: string; createdAt: Date }): boolean =>
      other.createdAt.getTime() === job.createdAt.getTime()
        ? other.id > job.id
        : other.createdAt > job.createdAt;
    if (siblings.some(isAfter)) {
      return await winAndWrite();
    }
    if (siblings.length > 0) {
      return false;
    }
    if (
      (await MediaCallJobsRepository.callbackMode(job)) ===
      CallbackMode.END_LOOP
    ) {
      const won = await winAndWrite();
      if (won) {
        await MediaCallJobsRepository.startQueued(job, owner, logger);
      }
      return won;
    }
    return await winAndWrite(true);
  }

  /** Commit the result and its charge intent before enabling the revival. */
  private static async win(
    job: ClaimedMediaJob,
    outcome: MediaCallOutcome,
    resume = false,
  ): Promise<MediaCallOutcome | null> {
    return await db.transaction(async (tx) => {
      const [owned] = await tx
        .select({ id: mediaCallJobs.id })
        .from(mediaCallJobs)
        .where(MediaCallJobsRepository.claim(job))
        .for("update");
      if (!owned) {
        return null;
      }
      const won = await CronTasksRepository.settleParkedWithoutFiring(
        MediaCallJobsRepository.parkedId(job),
        {
          wakeUpStatus: outcome.status,
          wakeUpResult:
            resume && job.backgroundTaskId === null
              ? MediaCallJobsRepository.inlineOutput(outcome)
              : outcome.output,
          ...(resume && { mediaDeliveryResume: true }),
        },
        "wakeUpStatus",
        outcome.status === "completed"
          ? CronTaskStatus.COMPLETED
          : CronTaskStatus.FAILED,
        undefined,
        tx,
      );
      if (!won) {
        return null;
      }
      const committed = { ...outcome, deliveredAt: new Date().toISOString() };
      await tx
        .update(mediaCallJobs)
        .set({ outcome: committed })
        .where(eq(mediaCallJobs.id, job.id));
      return committed;
    });
  }

  /** Everything a won call still needs. Safe to repeat after a crash. */
  private static async afterWin(
    job: ClaimedMediaJob,
    outcome: MediaCallOutcome | null,
    owner: TaskUserContext,
    logger: EndpointLogger,
  ): Promise<void> {
    if (!outcome) {
      await MediaCallJobsRepository.markSettled(job);
      return;
    }
    if (!(await MediaCallJobsRepository.charge(job, outcome, owner, logger))) {
      return;
    }
    const parkedId = MediaCallJobsRepository.parkedId(job);
    const [park] = await db
      .select({ input: cronTasks.taskInput })
      .from(cronTasks)
      .where(eq(cronTasks.id, parkedId))
      .limit(1);
    if (job.backgroundTaskId) {
      await LocalExecutionAsync.settleHandedOverTask({
        taskId: job.backgroundTaskId,
        ownerUserId: job.userId,
        toolName: MEDIA_KIND_ALIAS[job.kind],
        startedAt: job.createdAt,
        status: outcome.status,
        result: outcome.output,
        triggeredBy: MediaCallJobsRepository.isDetached(job)
          ? "detach"
          : "wakeup",
      });
    }
    if (!park || park.input["mediaDeliveryResume"] === true) {
      if (park) {
        const enabled = await CronTasksRepository.enableWithTaskInputMergeOnce(
          parkedId,
          {
            mediaDeliveryActivated: true,
            mediaRevivalAt: new Date().toISOString(),
          },
          "mediaDeliveryActivated",
        );
        if (enabled === "merged") {
          await TaskCompletion.fireSettledParkedResumeTask({
            taskId: job.backgroundTaskId ?? mediaCallTaskId(job.id),
            status: outcome.status,
            output: job.backgroundTaskId
              ? outcome.output
              : MediaCallJobsRepository.inlineOutput(outcome),
            locale: owner.locale,
            logger,
            abortSignal: new AbortController().signal,
          });
        }
      }
      await MediaCallJobsRepository.markSettled(job);
      return;
    }
    const [message] = await db
      .select({
        parentId: chatMessages.parentId,
        model: chatMessages.model,
        skill: chatMessages.skill,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, job.toolMessageId))
      .limit(1);
    const completion = {
      status: outcome.status,
      locale: owner.locale,
      logger,
      abortSignal: new AbortController().signal,
    };
    const context = {
      toolMessageId: job.toolMessageId,
      threadId: job.threadId,
      modelId: message?.model ?? null,
      skillId: message?.skill ?? null,
      leafMessageId: message?.parentId ?? null,
      ownerUser: owner.user,
      subAgentDepth: 0,
      directResumeLocale: owner.locale,
    };
    await TaskCompletion.handle({
      ...completion,
      ...context,
      taskId: job.backgroundTaskId ?? mediaCallTaskId(job.id),
      callbackMode: job.backgroundTaskId
        ? CallbackMode.DETACH
        : CallbackMode.END_LOOP,
      output: job.backgroundTaskId
        ? outcome.output
        : MediaCallJobsRepository.inlineOutput(outcome),
    });
    await MediaCallJobsRepository.markSettled(job);
  }

  /** Charge a delivered result and close the job. */
  private static async charge(
    job: ClaimedMediaJob,
    outcome: MediaCallOutcome,
    owner: TaskUserContext,
    logger: EndpointLogger,
  ): Promise<boolean> {
    if (outcome.status !== "completed" || job.credits <= 0) {
      await MediaCallJobsRepository.releaseReservation(job, logger);
      return true;
    }
    const charged = await CreditRepository.settleKeptCharge(
      {
        id: job.id,
        attemptedSince: job.createdAt,
        deliveredAt: outcome.deliveredAt
          ? new Date(outcome.deliveredAt)
          : new Date(),
      },
      {
        user: owner.user,
        locale: owner.locale,
        cost: job.credits,
        modelId: job.model,
        feature: MEDIA_KIND_ALIAS[job.kind],
        apiProvider: job.apiProvider,
        upstreamCost: resolveMediaUpstreamCost(
          job.credits,
          job.apiProvider,
          undefined,
        ),
        providerJob: { providerJobId: job.providerJobId ?? undefined },
        holdIds: job.reservation ? [job.reservation.holdId] : undefined,
        publicCapReservationId: job.reservation?.publicCapReservationId,
      },
      logger,
    );
    if (charged === "unavailable") {
      // Stays open: the next sweep repeats it with the same ledger id.
      logger.error("[MediaStudio] Debit of a chat media job postponed", {
        id: job.id,
        credits: job.credits,
      });
      await MediaCallJobsRepository.letGo(job);
      return false;
    }
    return true;
  }

  /** The call ended without this result: no debit, and the file goes. */
  private static async discard(
    job: ClaimedMediaJob,
    outcome: MediaCallOutcome | null,
    logger: EndpointLogger,
  ): Promise<void> {
    await MediaCallJobsRepository.removeFile(job, outcome, logger);
    await MediaCallJobsRepository.releaseReservation(job, logger);
    await MediaCallJobsRepository.markSettled(job);
  }

  private static async releaseReservation(
    { reservation }: MediaCallJobRow,
    logger: EndpointLogger,
  ): Promise<void> {
    if (!reservation) {
      return;
    }
    await CreditRepository.releaseCreditHolds([reservation.holdId], logger);
    if (reservation.publicCapReservationId) {
      await PublicCapRepository.releaseUnusedReservation(
        reservation.publicCapReservationId,
        logger,
      );
    }
  }

  private static async removeFile(
    job: MediaCallJobRow,
    outcome: MediaCallOutcome | null,
    logger: EndpointLogger,
  ): Promise<void> {
    if (outcome?.file || outcome === null) {
      await getStorageAdapter()
        .deleteFile(outcome?.file?.fileId ?? job.id, job.threadId)
        .catch((error: Error) => {
          logger.error("[MediaStudio] Could not delete a stopped result", {
            id: job.id,
            error: parseError(error).message,
          });
        });
    }
  }

  /** Messages that waited behind a call that ends without an answer. */
  private static async startQueued(
    job: MediaCallJobRow,
    owner: TaskUserContext,
    logger: EndpointLogger,
  ): Promise<void> {
    const [thread] = await db
      .select({ rootFolderId: chatThreads.rootFolderId })
      .from(chatThreads)
      .where(eq(chatThreads.id, job.threadId))
      .limit(1);
    if (!thread) {
      return;
    }
    const { processNextQueuedMessage } =
      await import("../../../ai-stream/repository/intake/queue");
    const { scopedTranslation: aiStreamTranslation } =
      await import("../../../ai-stream/stream/i18n");
    await processNextQueuedMessage(
      job.threadId,
      logger,
      owner.user,
      owner.locale,
      aiStreamTranslation.scopedT(owner.locale).t,
      thread.rootFolderId,
      0,
    );
  }

  private static async callbackMode(
    job: MediaCallJobRow,
  ): Promise<string | undefined> {
    const [message] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, job.toolMessageId))
      .limit(1);
    return message?.metadata?.toolCall?.callbackMode;
  }

  /** Inline results sit in the wrapper of execute-tool, failures do not. */
  private static inlineOutput(
    outcome: MediaCallOutcome,
  ): Record<string, WidgetData> {
    return outcome.status === "completed"
      ? { result: outcome.output }
      : outcome.output;
  }

  private static async letGo(
    job: Pick<ClaimedMediaJob, "id" | "handedOverAt">,
  ): Promise<void> {
    await db
      .update(mediaCallJobs)
      .set({ heartbeatAt: null })
      .where(MediaCallJobsRepository.claim(job));
  }

  private static async markSettled(
    job: Pick<ClaimedMediaJob, "id" | "handedOverAt">,
  ): Promise<void> {
    await db
      .update(mediaCallJobs)
      .set({ settledAt: new Date() })
      .where(MediaCallJobsRepository.claim(job));
  }

  /** Ended jobs and their parked calls answer nothing anymore after a week. */
  private static async dropSettled(): Promise<void> {
    const dropped = await db
      .delete(mediaCallJobs)
      .where(
        lt(
          mediaCallJobs.settledAt,
          new Date(Date.now() - KEEP_SETTLED_DAYS * 24 * 60 * 60_000),
        ),
      )
      .returning();
    await CronTasksRepository.deleteByIds(
      dropped.map((job) => MediaCallJobsRepository.parkedId(job)),
    );
  }
}
