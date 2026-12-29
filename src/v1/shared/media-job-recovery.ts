import "server-only";

import { and, eq, isNotNull, isNull, lt, or } from "drizzle-orm";
import { MEDIA_KIND_ALIAS } from "next-vibe/agent/media/media-studio/call-jobs/park";
import {
  isPendingRecoveredJob,
  releaseMediaJob,
  retrieveMediaJob,
} from "next-vibe/agent/media/media-studio/recover-job/retrieve";
import { storeRecoveredMedia } from "next-vibe/agent/media/media-studio/recover-job/store";
import { resolveMediaUpstreamCost } from "next-vibe/agent/media/shared/media-generation";
import { RUN_HEARTBEAT_INTERVAL_MS } from "next-vibe/core/run-liveness";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isProcessLeaving } from "next-vibe/platforms/web/drain";
import { resolveTaskOwnerUser } from "next-vibe/tasks/cron/resolve-task-user";

import { recordKeySpend } from "@/api-keys/spend";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CreditRepository } from "@/credits/repository";
import { runWithApiKeyUsageChannel } from "@/credits/usage-channel-context";

import { type V1MediaJob, v1MediaJobs } from "../db";
import { scopedTranslation } from "../i18n";

export class V1MediaRecoveryRepository {
  static wake(id: string, logger: EndpointLogger): void {
    trackBackgroundWork(
      V1MediaRecoveryRepository.poll(id, logger)
        .then(() => undefined)
        .catch((error: Error) => {
          logger.error("[v1/media-jobs] Recovery poll failed", {
            jobId: id,
            error: parseError(error).message,
          });
        }),
    );
  }

  static async sweep(logger: EndpointLogger): Promise<void> {
    if (isProcessLeaving()) {
      return;
    }
    const jobs = await db
      .select({ id: v1MediaJobs.id })
      .from(v1MediaJobs)
      .where(
        and(
          eq(v1MediaJobs.status, "in_progress"),
          isNotNull(v1MediaJobs.receipt),
          V1MediaRecoveryRepository.ownerless(new Date()),
        ),
      )
      .orderBy(v1MediaJobs.createdAt)
      .limit(50);
    for (const { id } of jobs) {
      V1MediaRecoveryRepository.wake(id, logger);
    }
  }

  private static ownerless(at: Date): ReturnType<typeof or> {
    return or(
      isNull(v1MediaJobs.heartbeatAt),
      lt(
        v1MediaJobs.heartbeatAt,
        new Date(at.getTime() - 3 * RUN_HEARTBEAT_INTERVAL_MS),
      ),
    );
  }

  /** Take a stale receipt and ask for its result. The public job remains the status surface. */
  static async poll(
    id: string,
    logger: EndpointLogger,
  ): Promise<V1MediaJob | undefined> {
    if (isProcessLeaving()) {
      return undefined;
    }
    const claimAt = new Date();
    const [job] = await db
      .update(v1MediaJobs)
      .set({ heartbeatAt: claimAt })
      .where(
        and(
          eq(v1MediaJobs.id, id),
          eq(v1MediaJobs.status, "in_progress"),
          isNotNull(v1MediaJobs.receipt),
          V1MediaRecoveryRepository.ownerless(claimAt),
        ),
      )
      .returning();
    if (!job?.receipt || !job.providerJobId) {
      return undefined;
    }

    const lease = and(
      eq(v1MediaJobs.id, id),
      eq(v1MediaJobs.heartbeatAt, claimAt),
      eq(v1MediaJobs.status, "in_progress"),
    );
    const receipt = job.receipt;
    const route = {
      apiProvider: receipt.apiProvider,
      providerModel: receipt.providerModel,
    };
    const reservation = receipt.reservation;
    if (reservation) {
      await CreditRepository.extendCreditHolds([reservation.holdId], logger);
      if (reservation.publicCapReservationId) {
        await PublicCapRepository.extendReservation(
          reservation.publicCapReservationId,
          logger,
        );
      }
    }
    let result = receipt.result;
    if (!result) {
      const retrieved = await retrieveMediaJob({
        kind: job.kind,
        route,
        providerJobId: job.providerJobId,
        fetchImpl: globalThis.fetch,
      });
      if (
        isPendingRecoveredJob(retrieved, Date.now() - job.createdAt.getTime())
      ) {
        // Let the next status poll continue once the live-owner window has passed.
        await db
          .update(v1MediaJobs)
          .set({
            heartbeatAt: new Date(
              claimAt.getTime() - 3 * RUN_HEARTBEAT_INTERVAL_MS + 10_000,
            ),
          })
          .where(lease);
        return undefined;
      }
      if (retrieved?.state !== "ready") {
        const { t } = scopedTranslation.scopedT(receipt.locale);
        const [failed] = await db
          .update(v1MediaJobs)
          .set({
            status: "failed",
            errorCode: "upstream_error",
            errorMessage: t("media.errors.jobInterrupted"),
            completedAt: new Date(),
          })
          .where(lease)
          .returning();
        if (failed && reservation) {
          await CreditRepository.releaseCreditHolds(
            [reservation.holdId],
            logger,
          );
          if (reservation.publicCapReservationId) {
            await PublicCapRepository.releaseUnusedReservation(
              reservation.publicCapReservationId,
              logger,
            );
          }
        }
        return failed;
      }
      const stored = await storeRecoveredMedia(
        {
          kind: job.kind,
          fileId: receipt.chargeId,
          threadId: receipt.storageNamespace,
          userId: job.userId,
        },
        retrieved,
      );
      result = {
        url: stored.url,
        seconds: stored.seconds ?? null,
        deliveredAt: new Date().toISOString(),
      };
      const [staged] = await db
        .update(v1MediaJobs)
        .set({ receipt: { ...receipt, result } })
        .where(lease)
        .returning({ id: v1MediaJobs.id });
      if (!staged) {
        return undefined;
      }
      await releaseMediaJob({
        kind: job.kind,
        route,
        providerJobId: job.providerJobId,
        fetchImpl: globalThis.fetch,
      }).catch(() => false);
    }

    const owner = await resolveTaskOwnerUser(
      { type: "user", userId: job.userId },
      receipt.locale,
      logger,
    );
    if (!owner) {
      return undefined;
    }
    const deliveredAt = new Date(result.deliveredAt);
    const charged = await runWithApiKeyUsageChannel(job.apiKeyId, () =>
      CreditRepository.settleKeptCharge(
        { id: receipt.chargeId, attemptedSince: deliveredAt, deliveredAt },
        {
          user: owner.user,
          locale: receipt.locale,
          cost: receipt.credits,
          modelId: receipt.model,
          feature: MEDIA_KIND_ALIAS[job.kind],
          apiProvider: receipt.apiProvider,
          upstreamCost: resolveMediaUpstreamCost(
            receipt.credits,
            receipt.apiProvider,
            undefined,
          ),
          providerJob: { providerJobId: job.providerJobId ?? undefined },
          holdIds: reservation ? [reservation.holdId] : undefined,
          publicCapReservationId: reservation?.publicCapReservationId,
        },
        logger,
      ),
    );
    if (charged === "unavailable") {
      return undefined;
    }
    const { url, seconds } = result;
    return await db.transaction(async (tx) => {
      const [completed] = await tx
        .update(v1MediaJobs)
        .set({
          status: "completed",
          resultUrl: url,
          creditsCharged: receipt.credits,
          durationSeconds: seconds,
          completedAt: deliveredAt,
        })
        .where(lease)
        .returning();
      if (completed && job.apiKeyId) {
        await recordKeySpend(
          job.apiKeyId,
          receipt.credits,
          logger,
          deliveredAt,
          tx,
        );
      }
      return completed;
    });
  }
}
