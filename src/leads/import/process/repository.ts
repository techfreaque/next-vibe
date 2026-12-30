/**
 * CSV Import Process Repository
 * Processes pending CSV import jobs
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { csvImportJobs } from "../db";
import { CsvImportJobStatus } from "../enum";
import { scopedTranslation as importTranslation } from "../i18n";
import { LeadsImportRepository } from "../repository";
import type {
  ImportProcessPostRequestOutput,
  ImportProcessPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class LeadsImportProcessRepository {
  static async process(
    data: ImportProcessPostRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ImportProcessPostResponseOutput>> {
    const { maxJobsPerRun, maxRetriesPerJob, dryRun } = data;
    const { t } = scopedTranslation.scopedT(locale);
    const scheduledJob = data.selfTaskId
      ? z.uuid().safeParse(data.selfTaskId.replace(/^leads-import-/u, ""))
      : undefined;
    if (scheduledJob && !scheduledJob.success) {
      return fail({
        message: t("import.process.post.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    let jobsProcessed = 0;
    let totalRowsProcessed = 0;
    let successfulImports = 0;
    let failedImports = 0;

    try {
      const pendingJobs = await db
        .select()
        .from(csvImportJobs)
        .where(
          and(
            eq(csvImportJobs.status, CsvImportJobStatus.PENDING),
            scheduledJob
              ? sql`${csvImportJobs.retryCount} <= ${csvImportJobs.maxRetries}`
              : sql`${csvImportJobs.retryCount} <= ${maxRetriesPerJob}`,
            scheduledJob ? eq(csvImportJobs.id, scheduledJob.data) : undefined,
          ),
        )
        .limit(maxJobsPerRun);

      if (dryRun) {
        return success({
          jobsProcessed: pendingJobs.length,
          totalRowsProcessed: 0,
          successfulImports: 0,
          failedImports: 0,
        });
      }

      const { t: batchT } = importTranslation.scopedT(locale);
      for (const job of pendingJobs) {
        try {
          jobsProcessed++;

          const batchResult = await LeadsImportRepository.processBatch(
            job.id,
            LeadsImportRepository,
            logger,
            batchT,
          );

          if (batchResult.success) {
            successfulImports++;
            totalRowsProcessed += batchResult.data.processed;
          } else {
            failedImports++;
            logger.error("tasks.csv_processor.job_batch_failed", {
              jobId: job.id,
              error: batchResult.message,
            });
          }
        } catch (error) {
          failedImports++;
          const errorMessage =
            error instanceof Error ? error.message : "unknown_error";

          logger.error("tasks.csv_processor.job_error", {
            jobId: job.id,
            error: errorMessage,
          });

          try {
            await db
              .update(csvImportJobs)
              .set({
                status: CsvImportJobStatus.FAILED,
                error: errorMessage,
                retryCount: job.retryCount + 1,
                updatedAt: new Date(),
              })
              .where(eq(csvImportJobs.id, job.id));
          } catch (updateError) {
            logger.error("tasks.csv_processor.update_error", {
              jobId: job.id,
              error: parseError(updateError).message,
            });
          }
        }
      }

      // If this task was assigned a specific job (selfTaskId = "leads-import-${jobId}"),
      // re-enable it for the next batch if the job is still pending.
      // runOnce disables the task after each execution - re-enabling lets Pulse pick it
      // up again next minute without creating duplicate tasks.
      if (scheduledJob && data.selfTaskId) {
        const jobId = scheduledJob.data;
        const [stillPending] = await db
          .select({ id: csvImportJobs.id })
          .from(csvImportJobs)
          .where(
            and(
              eq(csvImportJobs.id, jobId),
              eq(csvImportJobs.status, CsvImportJobStatus.PENDING),
            ),
          )
          .limit(1);

        if (stillPending) {
          const { cronTasks } = await import("next-vibe/tasks/cron/db");
          await db
            .update(cronTasks)
            .set({ enabled: true, updatedAt: new Date() })
            .where(eq(cronTasks.id, data.selfTaskId));
          logger.info("tasks.csv_processor.task_re_enabled", {
            taskId: data.selfTaskId,
          });
        }
      }

      return success({
        jobsProcessed,
        totalRowsProcessed,
        successfulImports,
        failedImports,
      });
    } catch (error) {
      logger.error("tasks.csv_processor.failed", {
        error: parseError(error).message,
      });
      return fail({
        message: t("import.process.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
