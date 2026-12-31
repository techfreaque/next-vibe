/**
 * Stale Run Reaper Repository
 *
 * A thread is 'streaming' while some process owns its run claim
 * (chat_threads.streaming_run_id). When that process dies mid-answer (deploy
 * recreate, OOM, crash) nothing ever clears the claim: the thread spins
 * forever and new messages queue behind a run that no longer exists.
 *
 * The owning process renews the claim's heartbeat, including the caller of
 * a relayed turn. Only legacy rows without a heartbeat use activity as a
 * fallback while both versions can be serving during a rolling release.
 *
 * An expired lease alone proves no dead owner: after a database outage every
 * lease is expired. So a server takes a claim only when two of its sweeps, a
 * beat apart, saw the same heartbeat. The owner had its chance to beat between.
 *
 * Taking a thread over: compare-and-set the claim to a new run id (still stale,
 * same observed claim) so concurrent servers and a revived owner never both
 * act, and clear leftover isStreaming flags. A turn that recorded itself
 * (run-state/turn-record) then goes on under that claim, in the same message
 * (revival/lost-run). Any other gets a STREAM_OWNER_LOST message after its last
 * one (shown with Retry), its state cleared and its queue started.
 *
 * Two kinds of messages get no answer to interrupt and start again instead: one
 * whose own start died before its run was accepted (queued-start), and one that
 * waits in a thread no run holds, because the process died or shut down between
 * the end of the previous turn and the next start.
 */

import "server-only";

import {
  and,
  asc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  lt,
  ne,
  notExists,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { resolveTaskOwnerUser } from "next-vibe/tasks/cron/resolve-task-user";

import type { DefaultFolderId } from "../../../core/execution-context";
import { isDrainRequested } from "../../../platforms/web/drain";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { createMessagesEmitter } from "../../chat/threads/[threadId]/messages/emitter";
import { MessagesRepository } from "../../chat/threads/[threadId]/messages/repository";
import { mediaCallJobs } from "../../media/media-studio/call-jobs/db";
import { nativeClaimFields } from "../providers/native-agent/chat-lifecycle/claim";
import {
  attachNativeChat,
  recoverNativeChatsAtBoot,
} from "../providers/native-agent/chat-lifecycle/recovery";
import { releaseLostHolds } from "../repository/billing/credit-holds";
import { requeueDeadStart } from "../repository/intake/queued-start";
import { conversationTip } from "../repository/intake/turn-admission";
import { buildSseMessageRow } from "../repository/messages/db-writer/sse-row";
import { type LostRunPlan, planLostRun } from "../repository/revival/lost-run";
import { isDraining } from "../repository/run-state/active-loops";
import { StreamErrorType } from "../repository/run-state/constants";
import {
  registerOwnedRun,
  releaseOwnedRun,
} from "../repository/run-state/run-heartbeat";
import { clearStreamingState } from "../repository/run-state/stream";
import {
  isHandedOver,
  moveTurnRecord,
} from "../repository/run-state/turn-record";
import { scopedTranslation as aiStreamScopedTranslation } from "../stream/i18n";
import {
  CHAT_RUN_HEARTBEAT_MS,
  CHAT_RUN_LEASE_MS,
  STALE_RUN_BATCH_SIZE,
  STALE_RUN_QUEUED_MAX_AGE_MS,
  STALE_RUN_SWEEP_INTERVAL_MINUTES,
} from "./constants";
import type {
  StaleRunReaperPostRequestOutput,
  StaleRunReaperPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

const MINUTE_MS = 60_000;

/** States a dead owner can leave behind. 'waiting' belongs to tasks, not runs. */
const REAPABLE_STATES = [
  ThreadStreamingState.STREAMING,
  ThreadStreamingState.ABORTING,
];

export interface StaleRunCandidate {
  id: string;
  streamingState: ThreadStreamingState;
  streamingRunId: string | null;
  loopInstanceId: string | null;
  userId: string | null;
  leadId: string | null;
  rootFolderId: DefaultFolderId;
  updatedAt?: Date;
  streamingHeartbeatAt?: Date | null;
  /** Its server gave it away at shutdown: nobody beats for it any more. */
  handedOver?: boolean;
}

/** Expired leases the last sweep of this server saw, by thread. */
export type SeenLeases = Map<
  string,
  { runId: string | null; heartbeatAt: number | undefined; seenAt: number }
>;

/** "continued": the answer goes on here. */
export type ReapOutcome = "reaped" | "continued" | "lost" | "failed";

/** Starts the oldest queued message of a freed thread (processNextQueuedMessage). */
export type ProcessQueuedFn = (params: {
  threadId: string;
  rootFolderId: DefaultFolderId;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}) => Promise<boolean>;

interface StaleCutoffs {
  local: Date;
  remote: Date;
  fastOnly?: boolean;
}

const defaultProcessQueued: ProcessQueuedFn = async ({
  threadId,
  rootFolderId,
  user,
  locale,
  logger,
}) => {
  const { processNextQueuedMessage } =
    await import("../repository/intake/queue");
  const { t: aiStreamT } = aiStreamScopedTranslation.scopedT(locale);
  return processNextQueuedMessage(
    threadId,
    logger,
    user,
    locale,
    aiStreamT,
    rootFolderId,
    0,
  );
};

export class StaleRunReaperRepository {
  /** Each serving node checks the same leases. The claim update chooses the winner. */
  static async reapExpiredLeases(
    locale: CountryLanguage,
    logger: EndpointLogger,
    seen: SeenLeases,
  ): Promise<void> {
    // A sweep that fails forgets them: the owner could not beat then either.
    const before = new Map(seen);
    seen.clear();
    if (isDraining() || isDrainRequested()) {
      // A server that leaves takes no new answer on.
      return;
    }
    const cutoff = new Date(Date.now() - CHAT_RUN_LEASE_MS);
    const cutoffs = { local: cutoff, remote: cutoff, fastOnly: true };
    const candidates = await StaleRunReaperRepository.findCandidates(
      cutoffs,
      STALE_RUN_BATCH_SIZE,
    );
    const now = performance.now();
    const abandoned = candidates.filter((candidate) => {
      const runId = candidate.streamingRunId;
      const heartbeatAt = candidate.streamingHeartbeatAt?.getTime();
      const last = before.get(candidate.id);
      const seenAt =
        last?.runId === runId && last.heartbeatAt === heartbeatAt
          ? last.seenAt
          : now;
      seen.set(candidate.id, { runId, heartbeatAt, seenAt });
      return candidate.handedOver || now - seenAt >= CHAT_RUN_HEARTBEAT_MS;
    });
    for (const candidate of abandoned) {
      await StaleRunReaperRepository.reapThread(
        candidate,
        cutoffs,
        locale,
        logger,
      );
    }
  }

  static async reap(
    data: StaleRunReaperPostRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    processQueued: ProcessQueuedFn = defaultProcessQueued,
  ): Promise<ResponseType<StaleRunReaperPostResponseOutput>> {
    const startTime = Date.now();
    try {
      if (!data.dryRun) {
        await recoverNativeChatsAtBoot(locale, logger);
      }
      const cutoffs: StaleCutoffs = {
        local: new Date(startTime - data.localThresholdMinutes * MINUTE_MS),
        remote: new Date(startTime - data.remoteThresholdMinutes * MINUTE_MS),
      };
      const candidates = await StaleRunReaperRepository.findCandidates(
        cutoffs,
        data.batchSize,
      );

      let reaped = 0;
      let lost = 0;
      let failed = 0;
      let queuedStarted = 0;
      const threadIds: string[] = [];

      if (data.dryRun) {
        threadIds.push(...candidates.map((c) => c.id));
      } else {
        for (const candidate of candidates) {
          const result = await StaleRunReaperRepository.reapThread(
            candidate,
            cutoffs,
            locale,
            logger,
            processQueued,
          );
          if (result.outcome === "reaped" || result.outcome === "continued") {
            reaped++;
            threadIds.push(candidate.id);
            if (result.queuedStarted) {
              queuedStarted++;
            }
          } else if (result.outcome === "lost") {
            lost++;
          } else {
            failed++;
          }
        }
      }

      if (!data.dryRun) {
        queuedStarted += await StaleRunReaperRepository.startStranded(
          data.batchSize,
          locale,
          logger,
          processQueued,
        );
      }

      // Remote calls parked for a result that can no longer arrive (peer
      // offline, or past their deadline after a restart lost the in-memory
      // backstop): fail them through the shared settle path so their runs
      // continue (execute-tool/repository/parked-remote-reaper.ts).
      const { ParkedRemoteCallReaper } =
        await import("../../../execute-tool/repository/parked-remote-reaper");
      await ParkedRemoteCallReaper.sweep({
        batchSize: data.batchSize,
        timelyWindowMs: STALE_RUN_SWEEP_INTERVAL_MINUTES * MINUTE_MS,
        dryRun: data.dryRun,
        logger,
        locale,
      }).catch((error: Error) => {
        logger.error("[StaleRuns] Parked remote call sweep failed", {
          error: parseError(error).message,
        });
      });

      if (candidates.length > 0) {
        logger.warn("[StaleRuns] Stuck streaming threads found", {
          dryRun: data.dryRun,
          candidates: candidates.length,
          reaped,
          lost,
          failed,
          queuedStarted,
          localThresholdMinutes: data.localThresholdMinutes,
          remoteThresholdMinutes: data.remoteThresholdMinutes,
          remoteCandidates: candidates.filter((c) => c.loopInstanceId !== null)
            .length,
          threadIds: candidates.map((c) => c.id).join(","),
          refusalDetail: {
            batchLimitReached: candidates.length === data.batchSize,
            candidates: candidates.slice(0, 8).map((candidate) => ({
              threadId: candidate.id,
              rootFolderId: candidate.rootFolderId,
              streamingState: candidate.streamingState,
              hasRunId: candidate.streamingRunId !== null,
              isRemote: candidate.loopInstanceId !== null,
              heartbeatAgeMs: candidate.streamingHeartbeatAt
                ? startTime - candidate.streamingHeartbeatAt.getTime()
                : null,
              lastUpdatedAgeMs: candidate.updatedAt
                ? startTime - candidate.updatedAt.getTime()
                : null,
            })),
          },
        });
      }

      return success({
        candidates: candidates.length,
        reaped,
        lost,
        failed,
        queuedStarted,
        executionTimeMs: Date.now() - startTime,
        threadIds: threadIds.join(", "),
      });
    } catch (error) {
      logger.error("[StaleRuns] Sweep failed", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.failed", { error: parseError(error).message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * The staleness predicate, shared by the candidate scan and the claim CAS so
   * a claim renewed in between is never taken over.
   */
  private static stalePredicate(cutoffs: StaleCutoffs): SQL | undefined {
    const expired = (cutoff: Date): SQL | undefined =>
      or(
        lt(chatThreads.streamingHeartbeatAt, cutoff),
        and(
          isNull(chatThreads.streamingHeartbeatAt),
          lt(chatThreads.updatedAt, cutoff),
          StaleRunReaperRepository.noRecentMessage(cutoff),
        ),
      );
    return and(
      inArray(chatThreads.streamingState, REAPABLE_STATES),
      // Its answer goes on once the provider's job is done (call-jobs).
      notExists(
        db
          .select({ one: sql`1` })
          .from(mediaCallJobs)
          .where(
            and(
              eq(mediaCallJobs.threadId, chatThreads.id),
              eq(mediaCallJobs.runId, chatThreads.streamingRunId),
              isNull(mediaCallJobs.backgroundTaskId),
              isNull(mediaCallJobs.settledAt),
            ),
          ),
      ),
      or(
        and(
          eq(chatThreads.streamingHeartbeatRunId, chatThreads.streamingRunId),
          lt(
            chatThreads.streamingHeartbeatAt,
            sql`(clock_timestamp() AT TIME ZONE 'UTC') - ${CHAT_RUN_LEASE_MS} * interval '1 millisecond'`,
          ),
          // One look is no proof of a dead owner (reapExpiredLeases): the slow
          // sweep has only one, so it waits for the long threshold.
          cutoffs.fastOnly
            ? undefined
            : lt(chatThreads.streamingHeartbeatAt, cutoffs.local),
        ),
        cutoffs.fastOnly
          ? undefined
          : and(
              or(
                isNull(chatThreads.streamingHeartbeatRunId),
                isNull(chatThreads.streamingRunId),
                ne(
                  chatThreads.streamingHeartbeatRunId,
                  chatThreads.streamingRunId,
                ),
              ),
              or(
                and(isNull(chatThreads.loopInstanceId), expired(cutoffs.local)),
                and(
                  isNotNull(chatThreads.loopInstanceId),
                  expired(cutoffs.remote),
                ),
              ),
            ),
      ),
    );
  }

  /** No run activity (any non-queued message write) in the thread since `cutoff`. */
  private static noRecentMessage(cutoff: Date): SQL {
    return notExists(
      db
        .select({ one: sql`1` })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.threadId, chatThreads.id),
            gt(chatMessages.updatedAt, cutoff),
            // A user queueing behind the dead run is not run activity.
            sql`${chatMessages.metadata}->>'isQueued' IS DISTINCT FROM 'true'`,
          ),
        ),
    );
  }

  static async findCandidates(
    cutoffs: StaleCutoffs,
    limit: number,
  ): Promise<StaleRunCandidate[]> {
    return db
      .select({
        id: chatThreads.id,
        streamingState: chatThreads.streamingState,
        streamingRunId: chatThreads.streamingRunId,
        loopInstanceId: chatThreads.loopInstanceId,
        userId: chatThreads.userId,
        leadId: chatThreads.leadId,
        rootFolderId: chatThreads.rootFolderId,
        updatedAt: chatThreads.updatedAt,
        streamingHeartbeatAt: chatThreads.streamingHeartbeatAt,
        handedOver: isHandedOver(),
      })
      .from(chatThreads)
      .where(StaleRunReaperRepository.stalePredicate(cutoffs))
      .orderBy(asc(chatThreads.updatedAt))
      .limit(limit);
  }

  /** The user queued a message recently enough to still want it answered. */
  private static async hasFreshQueuedMessage(
    threadId: string,
  ): Promise<boolean> {
    const [fresh] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          eq(chatMessages.role, ChatMessageRole.USER),
          sql`${chatMessages.metadata}->>'isQueued' = 'true'`,
          gt(
            chatMessages.createdAt,
            new Date(Date.now() - STALE_RUN_QUEUED_MAX_AGE_MS),
          ),
        ),
      )
      .limit(1);
    return fresh !== undefined;
  }

  /** Start messages that wait in a thread no run holds. */
  private static async startStranded(
    limit: number,
    locale: CountryLanguage,
    logger: EndpointLogger,
    processQueued: ProcessQueuedFn,
  ): Promise<number> {
    const threads = await db
      .selectDistinct({
        id: chatThreads.id,
        streamingState: chatThreads.streamingState,
        streamingRunId: chatThreads.streamingRunId,
        loopInstanceId: chatThreads.loopInstanceId,
        userId: chatThreads.userId,
        leadId: chatThreads.leadId,
        rootFolderId: chatThreads.rootFolderId,
      })
      .from(chatMessages)
      .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
      .where(
        and(
          gt(
            chatMessages.createdAt,
            new Date(Date.now() - STALE_RUN_QUEUED_MAX_AGE_MS),
          ),
          eq(chatMessages.role, ChatMessageRole.USER),
          sql`${chatMessages.metadata}->>'isQueued' = 'true'`,
          eq(chatThreads.streamingState, ThreadStreamingState.IDLE),
          isNull(chatThreads.loopInstanceId),
        ),
      )
      .limit(limit);
    let started = 0;
    for (const thread of threads) {
      const identity = await StaleRunReaperRepository.resolveThreadUser(
        thread,
        locale,
        logger,
      );
      if (!identity?.canRun) {
        continue;
      }
      const isStarted = await processQueued({
        threadId: thread.id,
        rootFolderId: thread.rootFolderId,
        user: identity.user,
        locale: identity.locale,
        logger,
      }).catch((error: Error) => {
        logger.error("[StaleRuns] Failed to start stranded message", {
          threadId: thread.id,
          error: parseError(error).message,
        });
        return false;
      });
      if (isStarted) {
        started++;
      }
    }
    if (threads.length > 0) {
      logger.warn("[StaleRuns] Messages waited in threads without a run", {
        threads: threads.length,
        started,
        threadIds: threads.map(({ id }) => id).join(","),
      });
    }
    return started;
  }

  /** Resolve who the thread's events and queued turn run as. */
  private static async resolveThreadUser(
    candidate: StaleRunCandidate,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<{
    user: JwtPayloadType;
    locale: CountryLanguage;
    canRun: boolean;
  } | null> {
    if (candidate.userId) {
      const resolved = await resolveTaskOwnerUser(
        { type: "user", userId: candidate.userId },
        locale,
        logger,
      );
      if (resolved) {
        return { user: resolved.user, locale: resolved.locale, canRun: true };
      }
      // Roles unresolvable: still free the thread (emit-only identity), but
      // never start a turn on guessed permissions.
      return {
        user: {
          id: candidate.userId,
          leadId: candidate.leadId ?? candidate.userId,
          isPublic: false,
          roles: [],
        },
        locale,
        canRun: false,
      };
    }
    if (candidate.leadId) {
      return {
        user: {
          isPublic: true,
          leadId: candidate.leadId,
          roles: [UserPermissionRole.PUBLIC],
        },
        locale,
        canRun: true,
      };
    }
    return null;
  }

  /** What a recorded turn still owes; null when it left no record. */
  private static async planTurn(params: {
    candidate: StaleRunCandidate;
    claimed: {
      turn: Awaited<ReturnType<typeof moveTurnRecord>>;
      cutMessageIds: string[];
    };
    identity: {
      user: JwtPayloadType;
      locale: CountryLanguage;
      canRun: boolean;
    };
    logger: EndpointLogger;
  }): Promise<LostRunPlan | null> {
    const { candidate, claimed, identity, logger } = params;
    const { turn } = claimed;
    if (!turn || candidate.loopInstanceId !== null) {
      return null;
    }
    if (candidate.streamingState === ThreadStreamingState.ABORTING) {
      // The person stopped it: the text stays as it is.
      return { kind: "complete" };
    }
    // Only the one who asked pays, and only the owner's identity is known here.
    if (!identity.canRun || turn.record.userId !== candidate.userId) {
      return null;
    }
    return await planLostRun({
      threadId: candidate.id,
      rootFolderId: candidate.rootFolderId,
      startMessageId: turn.messageId,
      record: turn.record,
      lastHeartbeatAt: candidate.streamingHeartbeatAt ?? null,
      cutMessageIds: claimed.cutMessageIds,
      user: identity.user,
      locale: identity.locale,
      t: scopedTranslation.scopedT(identity.locale).t,
      logger,
    });
  }

  /** Take over one stale claim and finalize it. Never throws. */
  static async reapThread(
    candidate: StaleRunCandidate,
    cutoffs: StaleCutoffs,
    locale: CountryLanguage,
    logger: EndpointLogger,
    processQueued: ProcessQueuedFn = defaultProcessQueued,
  ): Promise<{ outcome: ReapOutcome; queuedStarted: boolean }> {
    const threadId = candidate.id;
    const reaperRunId = crypto.randomUUID();
    let handedOn = false;
    try {
      if (candidate.loopInstanceId === null && candidate.streamingRunId) {
        const [current] = await db
          .select(nativeClaimFields)
          .from(chatThreads)
          .where(
            and(
              eq(chatThreads.id, threadId),
              eq(chatThreads.streamingRunId, candidate.streamingRunId),
            ),
          );
        if (current && attachNativeChat(current, locale, logger, true)) {
          return { outcome: "lost", queuedStarted: false };
        }
      }
      // 1. Compare-and-set: same observed claim, still stale. Exactly one
      //    reaper wins; an owner that beat in between keeps its run. The
      //    state stays as is, so new messages keep queueing until step 5.
      const claimed = await db.transaction(async (tx) => {
        const [claim] = await tx
          .update(chatThreads)
          .set({
            streamingRunId: reaperRunId,
            streamingHeartbeatRunId: reaperRunId,
            streamingHeartbeatAt: sql`clock_timestamp() AT TIME ZONE 'UTC'`,
          })
          .where(
            and(
              eq(chatThreads.id, threadId),
              eq(chatThreads.streamingState, candidate.streamingState),
              candidate.streamingRunId === null
                ? isNull(chatThreads.streamingRunId)
                : eq(chatThreads.streamingRunId, candidate.streamingRunId),
              StaleRunReaperRepository.stalePredicate(cutoffs),
            ),
          )
          .returning({ folderId: chatThreads.folderId });
        if (!claim) {
          return null;
        }
        // Finalize the saved rows under the same lock as the claim.
        const cut = await tx
          .update(chatMessages)
          .set({
            metadata: sql`${chatMessages.metadata} || '{"isStreaming":false}'::jsonb`,
          })
          .where(
            and(
              eq(chatMessages.threadId, threadId),
              sql`${chatMessages.metadata}->>'isStreaming' = 'true'`,
            ),
          )
          .returning({ id: chatMessages.id });
        const turn = candidate.streamingRunId
          ? await moveTurnRecord(tx, {
              threadId,
              fromRunId: candidate.streamingRunId,
              toRunId: reaperRunId,
            })
          : null;
        return {
          folderId: claim.folderId,
          turn,
          cutMessageIds: cut.map(({ id }) => id),
        };
      });
      if (!claimed) {
        logger.info("[StaleRuns] Claim lost - thread is live or reaped", {
          threadId,
        });
        return { outcome: "lost", queuedStarted: false };
      }

      registerOwnedRun(reaperRunId, threadId, logger);
      if (claimed.turn && candidate.streamingRunId) {
        await releaseLostHolds(candidate.streamingRunId, logger);
      }
      const identity = await StaleRunReaperRepository.resolveThreadUser(
        candidate,
        locale,
        logger,
      );
      if (!identity) {
        // Ownerless row: nobody can watch it, just free it.
        await db
          .update(chatThreads)
          .set({
            streamingState: ThreadStreamingState.IDLE,
            streamingRunId: null,
          })
          .where(
            and(
              eq(chatThreads.id, threadId),
              eq(chatThreads.streamingRunId, reaperRunId),
            ),
          );
        return { outcome: "reaped", queuedStarted: false };
      }
      const { user } = identity;
      const requeuedId = candidate.streamingRunId
        ? await requeueDeadStart(threadId, candidate.streamingRunId)
        : null;
      const plan = requeuedId
        ? null
        : await StaleRunReaperRepository.planTurn({
            candidate,
            claimed,
            identity,
            logger,
          });
      if (plan?.kind === "continue" && claimed.turn) {
        const { record } = claimed.turn;
        const { RevivalRepository } =
          await import("../../../execute-tool/revival/repository");
        handedOn = true;
        RevivalRepository.continueClaimedTurn({
          cause: "Lost run continuation",
          endedRunId: candidate.streamingRunId ?? reaperRunId,
          claimRunId: reaperRunId,
          claim: {
            threadId,
            runId: reaperRunId,
            rootFolderId: candidate.rootFolderId,
            folderId: claimed.folderId,
            backgroundMain: false,
            restoreState: ThreadStreamingState.IDLE,
            takeover: { answer: plan.answer },
          },
          threadId,
          rootFolderId: candidate.rootFolderId,
          subFolderId: claimed.folderId ?? undefined,
          leafMessageId: plan.leafMessageId,
          sequenceId: plan.sequenceId,
          model: record.model,
          skill: record.skill,
          favoriteId: record.favoriteId,
          stepLimit: plan.stepLimit,
          creditLimit: plan.creditLimit,
          user,
          locale: identity.locale,
          logger,
        });
        logger.warn("[StaleRuns] An answer goes on after its server was lost", {
          threadId,
          previousRunId: candidate.streamingRunId,
          runId: reaperRunId,
          takeovers: record.takeovers,
          handedOver: record.handedOverAt !== undefined,
          keptChars: plan.answer?.content.length ?? null,
          lastHeartbeatAt:
            candidate.streamingHeartbeatAt?.toISOString() ?? null,
        });
        return { outcome: "continued", queuedStarted: false };
      }

      // Follow the same conversation branch as queued-turn admission, including
      // batches that committed a question and its first reply at the same time.
      const tipId = await conversationTip(db, threadId, null);
      const [leaf] = tipId
        ? await db
            .select({
              id: chatMessages.id,
              role: chatMessages.role,
              sequenceId: chatMessages.sequenceId,
              updatedAt: chatMessages.updatedAt,
            })
            .from(chatMessages)
            .where(eq(chatMessages.id, tipId))
        : [];
      let interruptionRow: ReturnType<typeof buildSseMessageRow> | null = null;
      if (
        !requeuedId &&
        (plan === null || plan.kind === "card") &&
        leaf &&
        leaf.role !== ChatMessageRole.ERROR
      ) {
        const { t } = scopedTranslation.scopedT(identity.locale);
        const errorType = StreamErrorType.STREAM_OWNER_LOST;
        const content = t(
          plan?.reason === "repeated"
            ? "interrupted.lostRepeatedly"
            : "interrupted.serverLost",
        );
        const messageId = crypto.randomUUID();
        const createdAt = new Date();
        const saved = await MessagesRepository.createErrorMessage({
          messageId,
          threadId,
          content,
          errorType,
          parentId: leaf.id,
          sequenceId: leaf.sequenceId,
          user,
          logger,
          ownerRunId: reaperRunId,
        });
        if (!saved) {
          return { outcome: "lost", queuedStarted: false };
        }
        interruptionRow = buildSseMessageRow({
          id: messageId,
          threadId,
          role: ChatMessageRole.ERROR,
          content,
          parentId: leaf.id,
          sequenceId: leaf.sequenceId,
          authorId: user.id ?? null,
          errorType,
          createdAt,
          updatedAt: createdAt,
        });
      }

      // 4. Release the claim (owner-guarded: a stream that started meanwhile
      //    keeps its state) and fan the change out on every view.
      const cleared = await clearStreamingState(
        threadId,
        logger,
        user,
        reaperRunId,
      );
      const emit = createMessagesEmitter(logger, user, {
        threadId,
        rootFolderId: candidate.rootFolderId,
      });
      if (interruptionRow && !cleared.superseded) {
        emit("message-created", {
          responseData: {
            streamingState: cleared.state,
            messages: [interruptionRow],
          },
        });
      }
      if (cleared.superseded) {
        logger.info("[StaleRuns] A new stream took over while reaping", {
          threadId,
        });
        return { outcome: "reaped", queuedStarted: false };
      }
      emit("stream-finished", {
        responseData: { streamingState: cleared.state },
      });

      logger.warn("[StaleRuns] Reaped stale streaming run", {
        threadId,
        previousState: candidate.streamingState,
        previousRunId: candidate.streamingRunId,
        loopInstanceId: candidate.loopInstanceId,
        finalState: cleared.state,
        interrupted: interruptionRow !== null,
        startRequeued: requeuedId !== null,
        turn: plan?.kind ?? "not-recorded",
        streamFailureEvidence: {
          lastThreadUpdateAt: candidate.updatedAt?.toISOString() ?? null,
          lastHeartbeatAt:
            candidate.streamingHeartbeatAt?.toISOString() ?? null,
          latestTurnMessageRole: leaf?.role ?? null,
          latestTurnMessageUpdatedAt: leaf?.updatedAt.toISOString() ?? null,
          previousClaimPresent: candidate.streamingRunId !== null,
          localCutoff: cutoffs.local.toISOString(),
          remoteCutoff: cutoffs.remote.toISOString(),
          cutoffScope: candidate.loopInstanceId === null ? "local" : "remote",
          lastLivenessSignal: candidate.streamingHeartbeatAt
            ? "run-heartbeat"
            : "thread-update",
        },
      });

      // 5. Messages queued behind the dead run start now.
      let queuedStarted = false;
      if (
        cleared.state === ThreadStreamingState.IDLE &&
        identity.canRun &&
        (await StaleRunReaperRepository.hasFreshQueuedMessage(threadId))
      ) {
        queuedStarted = await processQueued({
          threadId,
          rootFolderId: candidate.rootFolderId,
          user,
          locale: identity.locale,
          logger,
        }).catch((error: Error) => {
          logger.error("[StaleRuns] Failed to start queued message", {
            threadId,
            error: parseError(error).message,
          });
          return false;
        });
      }
      return { outcome: "reaped", queuedStarted };
    } catch (error) {
      logger.error("[StaleRuns] Reaping thread failed", {
        threadId,
        error: parseError(error).message,
      });
      return { outcome: "failed", queuedStarted: false };
    } finally {
      if (!handedOn) {
        releaseOwnedRun(reaperRunId);
      }
    }
  }
}
