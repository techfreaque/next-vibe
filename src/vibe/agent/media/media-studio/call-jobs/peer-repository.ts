import "server-only";

import { and, eq, isNotNull, isNull, lte, or } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { RUN_HEARTBEAT_INTERVAL_MS } from "next-vibe/core/run-liveness";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { AcceptSignals } from "next-vibe/execute-tool/repository/accept-signals";
import { TaskCompletion } from "next-vibe/execute-tool/repository/completion";
import { emitToolResult } from "next-vibe/execute-tool/repository/incoming";
import { LocalExecutionAsync } from "next-vibe/execute-tool/repository/local-async";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isProcessLeaving } from "next-vibe/platforms/web/drain";
import { resolveTaskOwnerUser } from "next-vibe/tasks/cron/resolve-task-user";

import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CreditRepository } from "@/credits/repository";
import { CreditUsageChannel } from "@/credits/usage-channel";
import { runWithCreditUsageChannel } from "@/credits/usage-channel-context";

import { parseToolFailureOutput } from "../../../ai-stream/repository/tools/tool-failure-log";
import { getStorageAdapter } from "../../../chat/storage";
import { withMediaMarkdownLink } from "../../../chat/storage/storage-url";
import { resolveMediaUpstreamCost } from "../../shared/media-generation";
import { scopedTranslation } from "../i18n";
import { recoveredJobFailure } from "../recover-job/failure";
import {
  cancelMediaJob,
  isPendingRecoveredJob,
  recoveredJobState,
  releaseMediaJob,
  retrieveMediaJob,
} from "../recover-job/retrieve";
import { storeRecoveredMedia } from "../recover-job/store";
import { type PeerMediaJobRow, peerMediaJobs } from "./db";
import { MEDIA_KIND_ALIAS } from "./park";

const WORK_INTERVAL_MS = 10_000;

export class PeerMediaJobsRepository {
  static async ownsCall(
    userId: string,
    requester: string,
    callId: string,
  ): Promise<boolean> {
    const [existing] = await db
      .select({ id: peerMediaJobs.id })
      .from(peerMediaJobs)
      .where(
        and(
          eq(peerMediaJobs.userId, userId),
          eq(peerMediaJobs.requester, requester),
          eq(peerMediaJobs.callId, callId),
        ),
      )
      .limit(1);
    return existing !== undefined;
  }

  static async acknowledge(params: {
    id: string;
    callId: string;
    userId: string;
    requester: string;
    accepted: boolean;
    logger: EndpointLogger;
  }): Promise<void> {
    const { id, callId, userId, requester, accepted, logger } = params;
    const now = new Date();
    const [owned] = await db
      .update(peerMediaJobs)
      .set({
        decision: accepted ? "accepted" : "stopped",
        decidedAt: now,
        nextPollAt: now,
      })
      .where(
        and(
          eq(peerMediaJobs.id, id),
          eq(peerMediaJobs.callId, callId),
          eq(peerMediaJobs.userId, userId),
          eq(peerMediaJobs.requester, requester),
          isNull(peerMediaJobs.decision),
          accepted ? isNotNull(peerMediaJobs.outcome) : undefined,
        ),
      )
      .returning({ id: peerMediaJobs.id });
    if (owned) {
      PeerMediaJobsRepository.wake(id, logger);
    }
  }

  static wake(id: string, logger: EndpointLogger): void {
    trackBackgroundWork(
      PeerMediaJobsRepository.poll(id, logger).catch((error: Error) => {
        logger.error("[MediaStudio] Connected media job could not be settled", {
          id,
          error: parseError(error).message,
        });
      }),
    );
  }

  static async sweep(logger: EndpointLogger): Promise<void> {
    if (isProcessLeaving()) {
      return;
    }
    const now = new Date();
    await db
      .delete(peerMediaJobs)
      .where(
        lte(
          peerMediaJobs.settledAt,
          new Date(now.getTime() - 7 * 24 * 60 * 60_000),
        ),
      );
    const due = await db
      .select({ id: peerMediaJobs.id })
      .from(peerMediaJobs)
      .where(PeerMediaJobsRepository.available(now))
      .orderBy(peerMediaJobs.nextPollAt, peerMediaJobs.createdAt)
      .limit(50);
    for (const { id } of due) {
      PeerMediaJobsRepository.wake(id, logger);
    }
  }

  private static available(now: Date): ReturnType<typeof and> {
    return and(
      isNull(peerMediaJobs.settledAt),
      lte(peerMediaJobs.nextPollAt, now),
      or(
        isNull(peerMediaJobs.heartbeatAt),
        lte(
          peerMediaJobs.heartbeatAt,
          new Date(now.getTime() - 3 * RUN_HEARTBEAT_INTERVAL_MS),
        ),
      ),
    );
  }

  private static async poll(id: string, logger: EndpointLogger): Promise<void> {
    if (isProcessLeaving()) {
      return;
    }
    const now = new Date();
    const [job] = await db
      .update(peerMediaJobs)
      .set({ claimedAt: now, heartbeatAt: now })
      .where(
        and(eq(peerMediaJobs.id, id), PeerMediaJobsRepository.available(now)),
      )
      .returning();
    if (!job) {
      return;
    }

    const lease = and(
      eq(peerMediaJobs.id, id),
      eq(peerMediaJobs.claimedAt, now),
    );
    try {
      const { locale, route, reservation } = job.receipt;
      if (job.decision === "stopped") {
        if (job.outcome?.file) {
          await getStorageAdapter().deleteFile(
            job.outcome.file.fileId,
            job.outcome.file.threadId,
          );
        } else {
          await cancelMediaJob(route, job.providerJobId, globalThis.fetch);
        }
        await PeerMediaJobsRepository.releaseReservation(job, logger);
        await LocalExecutionAsync.settleHandedOverTask({
          taskId: job.callId,
          ownerUserId: job.userId,
          toolName: MEDIA_KIND_ALIAS[job.kind],
          startedAt: job.createdAt,
          status: "cancelled",
          result: {},
          triggeredBy: "wakeup",
        });
        await db
          .update(peerMediaJobs)
          .set({ settledAt: new Date() })
          .where(lease);
        return;
      }

      if (reservation) {
        await CreditRepository.extendCreditHolds([reservation.holdId], logger);
        if (reservation.publicCapReservationId) {
          await PublicCapRepository.extendReservation(
            reservation.publicCapReservationId,
            logger,
          );
        }
      }
      const owner = await resolveTaskOwnerUser(
        { type: "user", userId: job.userId },
        locale,
        logger,
      );
      if (!owner) {
        return;
      }
      if (job.decision === "accepted" && job.outcome) {
        if (job.outcome.status === "completed") {
          const charged = await runWithCreditUsageChannel(
            {
              channel: CreditUsageChannel.REMOTE,
              remoteConnectionId: job.receipt.connectionId,
              remoteInstanceLabel: job.requester,
            },
            () =>
              CreditRepository.settleKeptCharge(
                {
                  id,
                  attemptedSince: job.createdAt,
                  deliveredAt: job.decidedAt ?? new Date(),
                },
                {
                  user: owner.user,
                  locale,
                  cost: job.receipt.credits,
                  modelId: job.receipt.model,
                  feature: MEDIA_KIND_ALIAS[job.kind],
                  apiProvider: route.apiProvider,
                  upstreamCost: resolveMediaUpstreamCost(
                    job.receipt.credits,
                    route.apiProvider,
                    undefined,
                  ),
                  providerJob: { providerJobId: job.providerJobId },
                  holdIds: reservation ? [reservation.holdId] : undefined,
                  publicCapReservationId: reservation?.publicCapReservationId,
                },
                logger,
              ),
          );
          if (charged === "unavailable") {
            return;
          }
        } else {
          await PeerMediaJobsRepository.releaseReservation(job, logger);
        }
        await LocalExecutionAsync.settleHandedOverTask({
          taskId: job.callId,
          ownerUserId: job.userId,
          toolName: MEDIA_KIND_ALIAS[job.kind],
          startedAt: job.createdAt,
          status: job.outcome.status,
          result: job.outcome.output,
          triggeredBy: "wakeup",
        });
        await db
          .update(peerMediaJobs)
          .set({ settledAt: new Date() })
          .where(lease);
        return;
      }

      AcceptSignals.deliver(
        {
          signalId: job.receipt.signalId,
          messageId: job.id,
          mediaCallId: job.callId,
        },
        owner.user,
        logger,
        job.requester,
      );

      let outcome = job.outcome;
      if (!outcome) {
        const retrieved = await retrieveMediaJob({
          kind: job.kind,
          route,
          providerJobId: job.providerJobId,
          fetchImpl: globalThis.fetch,
        });
        if (
          retrieved &&
          retrieved.state !== "ready" &&
          isPendingRecoveredJob(retrieved, Date.now() - job.createdAt.getTime())
        ) {
          logger.info(
            "[MediaStudio] Connected media job still awaits its provider",
            {
              id,
              providerJobId: job.providerJobId,
              state: recoveredJobState(retrieved),
              detail: retrieved.detail,
            },
          );
          return;
        }
        if (retrieved?.state === "ready") {
          const stored = await storeRecoveredMedia(
            { kind: job.kind, fileId: id, threadId: id, userId: job.userId },
            retrieved,
          );
          const urlField =
            job.kind === "video"
              ? "videoUrl"
              : job.kind === "image"
                ? "imageUrl"
                : "audioUrl";
          outcome = {
            status: "completed",
            output: withMediaMarkdownLink({
              [urlField]: stored.url,
              modelUsed: job.receipt.model,
              creditCost: job.receipt.credits,
              ...(stored.seconds !== undefined && {
                durationSeconds: stored.seconds,
              }),
            }),
            file: { fileId: id, threadId: id },
          };
        } else {
          outcome = {
            status: "failed",
            output: TaskCompletion.failedOutput(
              await recoveredJobFailure({
                kind: job.kind,
                modelId: job.receipt.model,
                apiProvider: route.apiProvider,
                answer: retrieved,
                user: owner.user,
                locale,
                logger,
              }),
            ),
          };
        }
        const [saved] = await db
          .update(peerMediaJobs)
          .set({ outcome })
          .where(lease)
          .returning({ decision: peerMediaJobs.decision });
        if (!saved || saved.decision === "stopped") {
          return;
        }
        if (outcome.status === "completed") {
          await releaseMediaJob({
            kind: job.kind,
            route,
            providerJobId: job.providerJobId,
            fetchImpl: globalThis.fetch,
          });
        }
      }
      await emitToolResult(
        job.callId,
        job.userId,
        outcome.status === "completed"
          ? success({ result: outcome.output })
          : (parseToolFailureOutput(outcome.output) ??
              fail({
                message: scopedTranslation.scopedT(locale).t("failed"),
                errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
              })),
        logger,
        job.requester,
        id,
      );
    } finally {
      // Keep polling with the same provider ID or re-offer a stored result.
      await db
        .update(peerMediaJobs)
        .set({
          heartbeatAt: null,
          nextPollAt: new Date(Date.now() + WORK_INTERVAL_MS),
        })
        .where(lease);
    }
  }

  private static async releaseReservation(
    job: PeerMediaJobRow,
    logger: EndpointLogger,
  ): Promise<void> {
    const { reservation } = job.receipt;
    if (reservation) {
      await CreditRepository.releaseCreditHolds([reservation.holdId], logger);
      if (reservation.publicCapReservationId) {
        await PublicCapRepository.releaseUnusedReservation(
          reservation.publicCapReservationId,
          logger,
        );
      }
    }
  }
}
