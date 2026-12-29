/**
 * Studio orphan reaper: settles Studio generations whose run died with its
 * process. Each orphan with a provider job id is asked at the provider: a
 * finished job is recovered free (no debit was ever written; the credit hold
 * expired with the dead process). A video without a terminal receipt stays
 * eligible for later sweeps. A reaped row never charges.
 */

import "server-only";

import { and, asc, eq, inArray, isNull, lt, lte, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { TaskCompletion } from "next-vibe/execute-tool/repository/completion";
import type { EndpointLogger } from "next-vibe/logger/types";

import { PeerMediaJobsRepository } from "../call-jobs/peer-repository";
import { MediaCallJobsRepository } from "../call-jobs/repository";
import { studioGenerations } from "../db";
import {
  mediaJobKind,
  notifyStudioOwner,
  type RecoverAttempt,
  recoverStudioGeneration,
  type StudioGenerationRow,
} from "../recover-job/repository";
import { STUDIO_ORPHAN_POLL_INTERVAL_MINUTES } from "./constants";
import type {
  StudioOrphanReaperRequest,
  StudioOrphanReaperResponse,
} from "./definition";
import { scopedTranslation } from "./i18n";

type FetchImpl = typeof globalThis.fetch;

const OPEN_STATUSES = ["queued", "running", "saving"] as const;

type Outcome = "recovered" | "waiting" | "failed";

async function markFailed(
  row: StudioGenerationRow,
  ageMinutes: number,
  stale: ReturnType<typeof lt>,
  attempts: RecoverAttempt[],
  logger: EndpointLogger,
): Promise<boolean> {
  // Only an open row: a live run that finished meanwhile keeps its result.
  const [failed] = await db
    .update(studioGenerations)
    .set({ status: "failed" })
    .where(
      and(
        eq(studioGenerations.id, row.id),
        inArray(studioGenerations.status, [...OPEN_STATUSES]),
        stale,
      ),
    )
    .returning({ id: studioGenerations.id });
  if (!failed) {
    return false;
  }
  logger.error(
    "[MediaStudio] Studio run died with its process, marked failed",
    {
      generationId: row.id,
      kind: row.kind,
      model: row.model,
      statusLeft: row.status,
      providerJobId: row.providerJobId,
      ageMinutes,
      providerAnswers: attempts.map(
        (a) => `${a.provider}:${a.state}${a.detail ? ` (${a.detail})` : ""}`,
      ),
      charged: false,
    },
  );
  await notifyStudioOwner(row, row.kind, logger);
  return true;
}

export class StudioOrphanReaperRepository {
  static async reap(params: {
    data: StudioOrphanReaperRequest;
    logger: EndpointLogger;
    locale: CountryLanguage;
    fetchImpl?: FetchImpl;
    now?: Date;
  }): Promise<ResponseType<StudioOrphanReaperResponse>> {
    const { data, logger, locale } = params;
    const fetchImpl = params.fetchImpl ?? globalThis.fetch;
    const now = params.now ?? new Date();
    const started = Date.now();
    const lastPollCutoff = new Date(
      now.getTime() - STUDIO_ORPHAN_POLL_INTERVAL_MINUTES * 60_000,
    );
    const stale = lt(
      sql`coalesce(${studioGenerations.heartbeatAt}, ${studioGenerations.createdAt})`,
      new Date(now.getTime() - data.thresholdMinutes * 60_000),
    );
    const pollDue = or(
      isNull(studioGenerations.recoveryCheckedAt),
      lte(studioGenerations.recoveryCheckedAt, lastPollCutoff),
    );
    try {
      if (!data.dryRun) {
        await MediaCallJobsRepository.sweep({ logger, fetchImpl });
        await PeerMediaJobsRepository.sweep(logger);
        await TaskCompletion.recoverMediaRevivals(logger);
      }
      const rows = await db
        .select()
        .from(studioGenerations)
        .where(
          and(
            inArray(studioGenerations.status, [...OPEN_STATUSES]),
            stale,
            pollDue,
          ),
        )
        .orderBy(
          // Keep long-running jobs from taking the same first slots each sweep.
          asc(
            sql`coalesce(${studioGenerations.recoveryCheckedAt}, ${studioGenerations.createdAt})`,
          ),
          asc(studioGenerations.id),
        )
        .limit(data.batchSize);

      const counts: Record<Outcome, number> = {
        recovered: 0,
        waiting: 0,
        failed: 0,
      };
      const settled: string[] = [];
      for (const row of rows) {
        const ageMinutes = Math.round(
          (now.getTime() - row.createdAt.getTime()) / 60_000,
        );
        const kind = mediaJobKind(row.kind);
        if (data.dryRun) {
          settled.push(row.id);
          continue;
        }
        let attempts: RecoverAttempt[] = [];
        if (kind && row.providerJobId) {
          const [claimed] = await db
            .update(studioGenerations)
            .set({ recoveryCheckedAt: now })
            .where(
              and(
                eq(studioGenerations.id, row.id),
                eq(studioGenerations.providerJobId, row.providerJobId),
                inArray(studioGenerations.status, [...OPEN_STATUSES]),
                stale,
                pollDue,
              ),
            )
            .returning({ id: studioGenerations.id });
          if (!claimed) {
            counts.waiting += 1;
            continue;
          }
          const result = await recoverStudioGeneration({
            row,
            kind,
            providerJobId: row.providerJobId,
            recoveredBy: null,
            logger,
            fetchImpl,
          }).catch((error: Error) => {
            logger.error("[MediaStudio] Recovery attempt interrupted", {
              kind,
              model: row.model,
              providerJobId: row.providerJobId,
              errorName: error.name,
            });
            return null;
          });
          if (!result) {
            counts.waiting += 1;
            continue;
          }
          if (result.recovered) {
            counts.recovered += 1;
            settled.push(row.id);
            continue;
          }
          attempts = result.attempts;
          const providerRuns = attempts.some((a) => a.state === "running");
          const waiting =
            kind === "video"
              ? providerRuns || !result.terminalFailure
              : providerRuns && ageMinutes < data.providerRunningCapMinutes;
          if (waiting) {
            counts.waiting += 1;
            continue;
          }
        }
        if (await markFailed(row, ageMinutes, stale, attempts, logger)) {
          counts.failed += 1;
          settled.push(row.id);
        }
      }

      return success({
        candidates: rows.length,
        ...counts,
        executionTimeMs: Date.now() - started,
        generationIds: settled.join(", "),
      });
    } catch (error) {
      const { t } = scopedTranslation.scopedT(locale);
      logger.error(
        "[MediaStudio] Studio orphan sweep failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
