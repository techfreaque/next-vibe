/**
 * Async media jobs behind POST /v1/videos and POST /v1/music. The create call
 * validates, checks the balance and answers at once with a queued job; the
 * generation runs in the background through the same tool repository the
 * chat uses (it bills only on success). Clients poll GET .../{id} and download
 * GET .../{id}/content. The row is the only state, so any node can answer a
 * poll. A provider receipt allows a later process to retrieve the output.
 * Jobs that never got a retrievable receipt keep the stale-job failure path.
 */

import "server-only";

import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { trackActiveRun } from "next-vibe/agent/ai-stream/repository/run-state/active-loops";
import { mediaJobRoutes } from "next-vibe/agent/media/media-studio/recover-job/repository";
import { canRetrieveMediaJob } from "next-vibe/agent/media/media-studio/recover-job/retrieve";
import type { ProviderJobIdRecorder } from "next-vibe/agent/media/media-studio/repository";
import {
  type MediaCallScope,
  withMediaCall,
} from "next-vibe/agent/media/shared/media-call-scope";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { persistRunHeartbeat } from "next-vibe/core/run-liveness";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isProcessLeaving } from "next-vibe/platforms/web/drain";

import { recordKeySpend } from "@/api-keys/spend";
import { runWithApiKeyUsageChannel } from "@/credits/usage-channel-context";

import {
  type NewV1MediaJob,
  type V1MediaJob,
  type V1MediaJobKind,
  v1MediaJobs,
} from "../db";
import type { V1T } from "../i18n";
import { V1_MEDIA_JOB_STALE_MS } from "./constants";
import { signedMediaUrl, unixSeconds, v1ErrorFromToolFailure } from "./media";
import { V1MediaRecoveryRepository } from "./media-job-recovery";

/** What a finished generation hands back to the job. */
export interface V1MediaJobOutput {
  url: string;
  creditCost: number;
  durationSeconds: number | undefined;
  providerJobId?: string;
  modelUsed?: string;
}

export function newMediaJobId(kind: V1MediaJobKind): string {
  return `${kind}_${crypto.randomUUID().replaceAll("-", "")}`;
}

export async function createMediaJob(
  values: Omit<NewV1MediaJob, "status">,
): Promise<V1MediaJob | null> {
  const [job] = await db
    .insert(v1MediaJobs)
    .values({ ...values, status: "queued", heartbeatAt: new Date() })
    .returning();
  return job ?? null;
}

/**
 * Run a job's generation in the background. Tracked as an active run, so a
 * draining deploy waits for it instead of killing it mid-generation.
 */
export function startMediaJob(
  job: V1MediaJob,
  generate: (
    onProviderJobId?: ProviderJobIdRecorder,
  ) => Promise<ResponseType<V1MediaJobOutput>>,
  logger: EndpointLogger,
  options?: { storageNamespace: string; locale: CountryLanguage },
): void {
  const handedOff = Promise.withResolvers<null>();
  const chargeId = crypto.randomUUID();
  let write = Promise.resolve();
  let durable = false;
  let quote: Parameters<MediaCallScope["quoted"]>[0] | undefined;
  let reservation: Parameters<MediaCallScope["reserved"]>[0] | undefined;
  let releaseHold: Parameters<MediaCallScope["reserved"]>[1] | undefined;
  const handOff = async (): Promise<void> => {
    await write;
    // Let the live owner finish polling and pricing its own provider attempt.
    if (durable && isProcessLeaving()) {
      handedOff.resolve(null);
      await new Promise<never>(() => {
        // The worker has the provider job.
      });
    }
  };
  const scope: MediaCallScope = {
    // An API job has no Stop: what was submitted is finished and billed.
    order: () => true,
    quoted: (value) => {
      quote = value;
    },
    reserved: (value, release) => {
      reservation = value;
      releaseHold = release;
    },
    claimDelivery: async () => {
      await handOff();
      return true;
    },
    betweenPolls: handOff,
  };
  let recordedProviderJobId: string | undefined;
  const onProviderJobId: ProviderJobIdRecorder = (
    providerJobId,
    apiProvider,
  ) => {
    const trimmed = providerJobId.trim();
    if (!trimmed) {
      return write;
    }
    recordedProviderJobId = trimmed;
    write = write
      .then(async () => {
        const offer = quote;
        const model = offer?.modelId;
        const route =
          apiProvider && model
            ? mediaJobRoutes(job.kind, model).find(
                (candidate) =>
                  candidate.apiProvider === apiProvider &&
                  canRetrieveMediaJob(job.kind, candidate),
              )
            : undefined;
        await db
          .update(v1MediaJobs)
          .set({
            providerJobId: trimmed,
            receipt:
              route && options && offer && model
                ? {
                    ...options,
                    chargeId,
                    apiProvider: route.apiProvider,
                    providerModel: route.providerModel,
                    model,
                    credits: offer.credits,
                    reservation,
                  }
                : null,
          })
          .where(eq(v1MediaJobs.id, job.id));
        durable = Boolean(route && options && offer && model);
        return undefined;
      })
      .catch((error: Error) => {
        logger.error("[v1/media-jobs] Provider job id not recorded", {
          jobId: job.id,
          message: parseError(error).message,
        });
      });
    return write;
  };
  const markFailed = async (code: string, message: string): Promise<void> => {
    await db
      .update(v1MediaJobs)
      .set({
        status: "failed",
        errorCode: code,
        errorMessage: message,
        ...(recordedProviderJobId
          ? { providerJobId: recordedProviderJobId }
          : {}),
        completedAt: new Date(),
      })
      .where(eq(v1MediaJobs.id, job.id));
  };
  const run = async (): Promise<void> => {
    let stopHeartbeat: (() => void) | undefined;
    let heartbeatWrite: Promise<void> | undefined;
    try {
      const now = new Date();
      const [claimed] = await db
        .update(v1MediaJobs)
        .set({ status: "in_progress", startedAt: now, heartbeatAt: now })
        .where(
          and(eq(v1MediaJobs.id, job.id), eq(v1MediaJobs.status, "queued")),
        )
        .returning({ id: v1MediaJobs.id });
      if (!claimed) {
        return;
      }
      stopHeartbeat = persistRunHeartbeat(
        (at) => {
          heartbeatWrite = db
            .update(v1MediaJobs)
            .set({ heartbeatAt: at })
            .where(
              and(
                eq(v1MediaJobs.id, job.id),
                eq(v1MediaJobs.status, "in_progress"),
              ),
            )
            .then(() => undefined);
          return heartbeatWrite;
        },
        (error) => {
          logger.error("[v1/media-jobs] Owner heartbeat failed", {
            jobId: job.id,
            error: parseError(error).message,
          });
        },
      );
      const generation = runWithApiKeyUsageChannel(job.apiKeyId, () =>
        options
          ? withMediaCall(scope, () => generate(onProviderJobId))
          : generate(onProviderJobId),
      );
      const result = await Promise.race([generation, handedOff.promise]);
      await write;
      if (!result) {
        stopHeartbeat?.();
        // A heartbeat already in flight must finish before the receipt is released.
        await heartbeatWrite?.catch(() => undefined);
        await releaseHold?.(true);
        await db
          .update(v1MediaJobs)
          .set({ heartbeatAt: null })
          .where(eq(v1MediaJobs.id, job.id));
        V1MediaRecoveryRepository.wake(job.id, logger);
        return;
      }
      if (result.success) {
        if (job.apiKeyId) {
          await recordKeySpend(job.apiKeyId, result.data.creditCost, logger);
        }
        const providerJobId =
          result.data.providerJobId ?? recordedProviderJobId;
        await db
          .update(v1MediaJobs)
          .set({
            status: "completed",
            resultUrl: result.data.url,
            model: result.data.modelUsed ?? job.model,
            creditsCharged: result.data.creditCost,
            durationSeconds: result.data.durationSeconds ?? null,
            ...(providerJobId ? { providerJobId } : {}),
            completedAt: new Date(),
          })
          .where(eq(v1MediaJobs.id, job.id));
        return;
      }
      const error = v1ErrorFromToolFailure(result);
      const errorCode = error.code ?? error.type;
      const failureDetail = {
        jobId: job.id,
        kind: job.kind,
        model: job.model,
        status: error.status,
        errorCode,
        error: error.message,
        mediaJobFailureEvidence: {
          toolErrorKey: result.errorType.errorKey,
          toolCauseErrorKey: result.cause?.errorType.errorKey ?? null,
          providerJobId: recordedProviderJobId ?? null,
          providerJobIdRecorded: recordedProviderJobId !== undefined,
        },
      };
      // The create call checked the balance, but a parallel job of the same
      // caller can hold those credits first. The tool then refuses before
      // the provider call, bills nothing, and the job reports
      // insufficient_credits to the caller's poll: a handled outcome. A
      // provider job id means a provider was reached, so that stays a warning.
      if (
        error.status === 402 &&
        result.errorType.errorKey ===
          ErrorResponseTypes.PAYMENT_REQUIRED.errorKey &&
        recordedProviderJobId === undefined
      ) {
        logger.info(OperationalOutcome.V1_MEDIA_JOB_CREDITS_REFUSED, {
          refusalDetail: failureDetail,
        });
      } else {
        logger.warn("[v1/media-jobs] Generation failed", failureDetail);
      }
      await markFailed(errorCode, error.message);
    } catch (error) {
      const message = parseError(error).message;
      logger.error("[v1/media-jobs] Job failed unexpectedly", {
        jobId: job.id,
        model: job.model,
        error: message,
      });
      await markFailed("server_error", message).catch((markError: Error) => {
        logger.error("[v1/media-jobs] Job could not be marked failed", {
          jobId: job.id,
          model: job.model,
          message: parseError(markError).message,
        });
      });
    } finally {
      stopHeartbeat?.();
    }
  };
  void trackActiveRun({ id: job.id, kind: "media" }, run).catch(
    (error: Error) => {
      logger.error("[v1/media-jobs] Job cleanup failed", {
        jobId: job.id,
        error: parseError(error).message,
      });
    },
  );
}

/**
 * The caller's job of this kind, or null. A queued/running job past the
 * stale limit is closed as failed first (its process is gone).
 */
export async function findMediaJob(
  id: string,
  kind: V1MediaJobKind,
  userId: string,
  t: V1T,
  logger?: EndpointLogger,
): Promise<V1MediaJob | null> {
  const [job] = await db
    .select()
    .from(v1MediaJobs)
    .where(
      and(
        eq(v1MediaJobs.id, id),
        eq(v1MediaJobs.kind, kind),
        eq(v1MediaJobs.userId, userId),
      ),
    )
    .limit(1);
  if (!job) {
    return null;
  }
  if (job.receipt && job.status === "in_progress") {
    if (logger) {
      V1MediaRecoveryRepository.wake(job.id, logger);
    }
    return job;
  }
  const staleBefore = new Date(Date.now() - V1_MEDIA_JOB_STALE_MS);
  if (
    (job.status === "queued" || job.status === "in_progress") &&
    (job.heartbeatAt ?? job.createdAt) < staleBefore
  ) {
    const [closed] = await db
      .update(v1MediaJobs)
      .set({
        status: "failed",
        errorCode: "job_interrupted",
        errorMessage: t("media.errors.jobInterrupted"),
        completedAt: new Date(),
      })
      .where(
        and(
          eq(v1MediaJobs.id, job.id),
          inArray(v1MediaJobs.status, ["queued", "in_progress"]),
          lt(
            sql`coalesce(${v1MediaJobs.heartbeatAt}, ${v1MediaJobs.createdAt})`,
            staleBefore,
          ),
        ),
      )
      .returning();
    return closed ?? job;
  }
  return job;
}

const PROGRESS: Record<V1MediaJob["status"], number> = {
  queued: 0,
  in_progress: 50,
  completed: 100,
  failed: 0,
};

/**
 * A job as the wire object. Videos follow OpenAI's video object (`seconds`
 * and `size` as strings); music uses the same fields. `url` (signed, valid
 * for a week) and `credits_charged` are ours.
 */
export function mediaJobObject(
  job: V1MediaJob,
  request: Request | undefined,
): Record<string, string | number | null | { code: string; message: string }> {
  const seconds = job.durationSeconds ?? job.params.seconds;
  return {
    id: job.id,
    object: job.kind,
    model: job.model,
    status: job.status,
    progress: PROGRESS[job.status],
    created_at: unixSeconds(job.createdAt),
    completed_at: job.completedAt ? unixSeconds(job.completedAt) : null,
    expires_at: null,
    prompt: job.prompt,
    seconds: job.kind === "video" ? String(seconds) : seconds,
    ...(job.kind === "video"
      ? {
          size: job.params.size,
          aspect_ratio: job.params.aspectRatio,
          resolution: job.params.resolution,
        }
      : {}),
    url:
      job.status === "completed" && job.resultUrl
        ? signedMediaUrl(job.resultUrl, request)
        : null,
    credits_charged: job.creditsCharged ?? 0,
    error:
      job.status === "failed"
        ? {
            code: job.errorCode ?? "generation_failed",
            message: job.errorMessage ?? "",
          }
        : null,
  };
}
