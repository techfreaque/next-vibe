/**
 * Storage purge worker.
 *
 * Routine runs purge the queued thread namespaces and indexed owner files.
 * Owner jobs then wait for the daily audit, which scans storage once for all
 * of them and deletes any missed files. Only then are their owner ids cleared.
 * Thread-only jobs can complete immediately. Deletes are idempotent.
 */

import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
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

import {
  type FileMetadata,
  getStorageAdapter,
  type StorageAdapter,
} from "../index";
import { storedFileOwners } from "../owner-index/db";
import {
  forgetStoredFileOwner,
  listStoredFilesByOwner,
} from "../owner-index/index-store";
import {
  storageFilePages,
  storageNamespacePages,
  yieldToEventLoop,
} from "../scan-pages";
import {
  STORAGE_PURGE_DELETE_CHUNK,
  STORAGE_PURGE_JOB_BATCH,
  STORAGE_PURGE_OWNER_AUDIT_HOUR_UTC,
  STORAGE_PURGE_OWNER_AUDIT_MINUTE,
  STORAGE_PURGE_OWNER_AUDIT_TASK_ID,
  STORAGE_PURGE_PAUSE_MS,
} from "./constants";
import { type StoragePurgeJob, storagePurgeJobs } from "./db";
import type {
  StoragePurgePostRequestOutput,
  StoragePurgePostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  buildPurgeIndex,
  isSafeStoredFile,
  matchPurgeJob,
  type PurgeIndex,
} from "./selection";

interface JobProgress {
  filesDeleted: number;
  bytesDeleted: number;
  failed: number;
  lastError: string | null;
}

interface ScanState {
  progress: Map<string, JobProgress>;
  matched: number;
  matchedBytes: number;
  deletedSincePause: number;
  /** `threadId/fileId` of files already handled through the owner index. */
  handled: Set<string>;
}

function fileKey(file: Pick<FileMetadata, "threadId" | "id">): string {
  return `${file.threadId}/${file.id}`;
}

/** Ids as stored (lowercase) plus their uppercase form (index lookups are exact). */
function withUpperCase(ids: Iterable<string>): string[] {
  return [...ids].flatMap((id) => [id, id.toUpperCase()]);
}

export class StoragePurgeRepository {
  static async run(
    data: StoragePurgePostRequestOutput,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
    cron?: { id: string; startedAt: Date },
  ): Promise<ResponseType<StoragePurgePostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const start = Date.now();
    try {
      const audit = data.auditOwnerIndex === true;
      // Recurring cron jobs catch up after startup. Leave the audit backlog
      // queued if the off-peak window has already closed or has yet to open.
      const auditOutsideWindow =
        audit &&
        cron?.id === STORAGE_PURGE_OWNER_AUDIT_TASK_ID &&
        (cron.startedAt.getUTCHours() !== STORAGE_PURGE_OWNER_AUDIT_HOUR_UTC ||
          cron.startedAt.getUTCMinutes() < STORAGE_PURGE_OWNER_AUDIT_MINUTE);
      const jobs = auditOutsideWindow
        ? []
        : await StoragePurgeRepository.loadJobs(audit);
      const result = await StoragePurgeRepository.processJobs(
        jobs,
        audit,
        data.dryRun,
        abortSignal,
        logger,
      );
      if (auditOutsideWindow) {
        result.scanComplete = false;
      }
      result.executionTimeMs = Date.now() - start;
      logger.info("[StoragePurge] Finished", {
        dryRun: data.dryRun,
        auditOwnerIndex: audit,
        ...result,
      });
      return success(result);
    } catch (error) {
      const parsed = parseError(error);
      logger.error("[StoragePurge] Run failed", parsed);
      return fail({
        message: t("errors.failed", { error: parsed.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async loadJobs(audit: boolean): Promise<StoragePurgeJob[]> {
    const queuedJobs = db
      .select()
      .from(storagePurgeJobs)
      .where(
        eq(storagePurgeJobs.status, audit ? "pendingOwnerAudit" : "pending"),
      )
      .orderBy(asc(storagePurgeJobs.createdAt));
    // Take the whole audit backlog in one pass. Jobs queued during the scan
    // remain available for the next one.
    return audit
      ? await queuedJobs
      : await queuedJobs.limit(STORAGE_PURGE_JOB_BATCH);
  }

  /**
   * Work the given pending jobs right away (a thread delete purges its files
   * as soon as the delete commits). Never throws: a failure is logged and the
   * job stays pending for the cron run.
   */
  static async runJobsNow(
    jobIds: readonly string[],
    logger: EndpointLogger,
  ): Promise<void> {
    if (jobIds.length === 0) {
      return;
    }
    try {
      const jobs = await db
        .select()
        .from(storagePurgeJobs)
        .where(
          and(
            eq(storagePurgeJobs.status, "pending"),
            inArray(storagePurgeJobs.id, [...jobIds]),
          ),
        );
      const result = await StoragePurgeRepository.processJobs(
        jobs,
        false,
        false,
        undefined,
        logger,
      );
      if (result.failed > 0) {
        logger.error("[StoragePurge] Immediate purge left files for retry", {
          jobIds: [...jobIds],
          filesDeleted: result.filesDeleted,
          failed: result.failed,
        });
      }
    } catch (error) {
      const parsed = parseError(error);
      logger.error("[StoragePurge] Immediate purge failed", {
        jobIds: [...jobIds],
        error: parsed.message,
      });
    }
  }

  private static async processJobs(
    jobs: StoragePurgeJob[],
    audit: boolean,
    dryRun: boolean,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
  ): Promise<StoragePurgePostResponseOutput> {
    const result: StoragePurgePostResponseOutput = {
      pendingJobs: jobs.length,
      completedJobs: 0,
      namespacesScanned: 0,
      filesMatched: 0,
      bytesMatched: 0,
      filesDeleted: 0,
      bytesDeleted: 0,
      failed: 0,
      scanComplete: false,
      executionTimeMs: 0,
    };
    if (jobs.length === 0) {
      result.scanComplete = true;
      return result;
    }

    const state: ScanState = {
      progress: new Map(
        jobs.map((job) => [
          job.id,
          { filesDeleted: 0, bytesDeleted: 0, failed: 0, lastError: null },
        ]),
      ),
      matched: 0,
      matchedBytes: 0,
      deletedSincePause: 0,
      handled: new Set(),
    };
    const index = buildPurgeIndex(
      jobs.map((job) => ({
        jobId: job.id,
        userId: job.userId,
        leadIds: job.leadIds,
        threadIds: audit ? [] : job.threadIds,
      })),
    );
    const adapter = getStorageAdapter();

    if (!audit && (index.byUser.size > 0 || index.byLead.size > 0)) {
      await StoragePurgeRepository.purgeIndexedFiles(
        adapter,
        index,
        state,
        dryRun,
        abortSignal,
        logger,
      );
    }
    const namespacePages = audit
      ? storageNamespacePages(adapter, abortSignal)
      : [[...index.byThread.keys()]];
    scan: for await (const page of namespacePages) {
      for (const namespace of page) {
        if (abortSignal?.aborted) {
          break scan;
        }
        if (result.namespacesScanned > 0) {
          await yieldToEventLoop();
        }
        result.namespacesScanned++;
        await StoragePurgeRepository.purgeNamespace(
          adapter,
          namespace,
          index,
          state,
          audit,
          dryRun,
          abortSignal,
          logger,
        );
      }
    }
    result.scanComplete = !abortSignal?.aborted;
    result.filesMatched = state.matched;
    result.bytesMatched = state.matchedBytes;

    for (const job of jobs) {
      const progress = state.progress.get(job.id);
      if (!progress) {
        continue;
      }
      result.filesDeleted += progress.filesDeleted;
      result.bytesDeleted += progress.bytesDeleted;
      result.failed += progress.failed;
      if (dryRun) {
        continue;
      }
      const status =
        result.scanComplete && progress.failed === 0
          ? audit || (job.userId === null && job.leadIds.length === 0)
            ? "completed"
            : "pendingOwnerAudit"
          : job.status;
      await StoragePurgeRepository.saveProgress(job, progress, status);
      if (status === "completed") {
        result.completedJobs++;
      }
      logger.info("[StoragePurge] Job progress", {
        jobId: job.id,
        reason: job.reason,
        status,
        attempt: job.attempts + 1,
        filesDeleted: progress.filesDeleted,
        bytesDeleted: progress.bytesDeleted,
        failed: progress.failed,
      });
    }

    return result;
  }

  private static async purgeNamespace(
    adapter: StorageAdapter,
    namespace: string,
    index: PurgeIndex,
    state: ScanState,
    audit: boolean,
    dryRun: boolean,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
  ): Promise<void> {
    for await (const files of storageFilePages(
      adapter,
      namespace,
      abortSignal,
    )) {
      await StoragePurgeRepository.purgeFiles(
        adapter,
        files,
        namespace,
        index,
        state,
        dryRun,
        abortSignal,
        logger,
        audit,
      );
      if (abortSignal?.aborted) {
        return;
      }
      await yieldToEventLoop();
    }
  }

  /** Delete the owned files the owner index names for these jobs. */
  private static async purgeIndexedFiles(
    adapter: StorageAdapter,
    index: PurgeIndex,
    state: ScanState,
    dryRun: boolean,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
  ): Promise<void> {
    const rows = await listStoredFilesByOwner({
      userIds: withUpperCase(index.byUser.keys()),
      leadIds: withUpperCase(index.byLead.keys()),
    });
    for (const row of rows) {
      if (abortSignal?.aborted) {
        return;
      }
      const file = await adapter.getFileMetadata(row.fileId, row.threadId, {
        strict: true,
      });
      if (!file) {
        // Already gone (a stale row): drop it.
        if (!dryRun) {
          await forgetStoredFileOwner({
            id: row.fileId,
            threadId: row.threadId,
          });
        }
        continue;
      }
      await StoragePurgeRepository.purgeFiles(
        adapter,
        [file],
        row.threadId,
        index,
        state,
        dryRun,
        abortSignal,
        logger,
      );
      state.handled.add(fileKey(file));
      await yieldToEventLoop();
    }
  }

  /**
   * A file the audit matched by owner but the index did not name. A matching
   * index row can also represent an upload made after the routine purge.
   */
  private static async reportIndexMiss(
    file: FileMetadata,
    jobId: string,
    index: PurgeIndex,
    logger: EndpointLogger,
  ): Promise<void> {
    const [row] = await db
      .select({
        userId: storedFileOwners.userId,
        leadId: storedFileOwners.leadId,
      })
      .from(storedFileOwners)
      .where(
        and(
          eq(storedFileOwners.threadId, file.threadId),
          eq(storedFileOwners.fileId, file.id),
        ),
      )
      .limit(1);
    if (
      row &&
      ((row.userId && index.byUser.has(row.userId.toLowerCase())) ||
        (row.leadId && index.byLead.has(row.leadId.toLowerCase())))
    ) {
      return;
    }
    logger.error("[StoragePurge] Owner index missed a stored file", {
      jobId,
      threadId: file.threadId,
      fileId: file.id,
      owner: file.uploadedBy ? "user" : "lead",
    });
  }

  private static async purgeFiles(
    adapter: StorageAdapter,
    files: readonly FileMetadata[],
    namespace: string,
    index: PurgeIndex,
    state: ScanState,
    dryRun: boolean,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
    audit = false,
  ): Promise<void> {
    for (const file of files) {
      if (abortSignal?.aborted) {
        return;
      }
      if (state.handled.has(fileKey(file))) {
        continue;
      }
      const jobId = matchPurgeJob(file, index);
      const progress = jobId ? state.progress.get(jobId) : undefined;
      if (!jobId || !progress || !isSafeStoredFile(file, namespace)) {
        continue;
      }
      if (audit) {
        await StoragePurgeRepository.reportIndexMiss(
          file,
          jobId,
          index,
          logger,
        );
      }
      state.matched++;
      state.matchedBytes += Number.isSafeInteger(file.size) ? file.size : 0;
      if (dryRun) {
        continue;
      }
      if (state.deletedSincePause >= STORAGE_PURGE_DELETE_CHUNK) {
        state.deletedSincePause = 0;
        await new Promise<void>((resolve) => {
          setTimeout(resolve, STORAGE_PURGE_PAUSE_MS);
        });
      }
      state.deletedSincePause++;
      const deleteError = await StoragePurgeRepository.deleteFile(
        adapter,
        file,
        abortSignal,
      );
      if (deleteError === null) {
        progress.filesDeleted++;
        progress.bytesDeleted += Number.isSafeInteger(file.size)
          ? file.size
          : 0;
      } else {
        progress.failed++;
        progress.lastError = deleteError;
        logger.error("[StoragePurge] Delete failed", {
          jobId,
          fileId: file.id,
          threadId: file.threadId,
          error: deleteError,
        });
      }
    }
  }

  /**
   * Content first: a lost metadata delete leaves a listable, retryable file.
   * Resolves to null on success, else to the failure message.
   */
  private static async deleteFile(
    adapter: StorageAdapter,
    file: FileMetadata,
    abortSignal: AbortSignal | undefined,
  ): Promise<string | null> {
    const timeout = AbortSignal.timeout(10_000);
    return adapter
      .deleteFileContent(
        file,
        abortSignal ? AbortSignal.any([abortSignal, timeout]) : timeout,
      )
      .then(() => adapter.deleteFileMetadata(file))
      .then(() => null)
      .catch((error: Error) => parseError(error).message);
  }

  private static async saveProgress(
    job: StoragePurgeJob,
    progress: JobProgress,
    status: StoragePurgeJob["status"],
  ): Promise<void> {
    const now = new Date();
    await db
      .update(storagePurgeJobs)
      .set({
        attempts: sql`${storagePurgeJobs.attempts} + 1`,
        filesDeleted: sql`${storagePurgeJobs.filesDeleted} + ${progress.filesDeleted}`,
        bytesDeleted: sql`${storagePurgeJobs.bytesDeleted} + ${progress.bytesDeleted}`,
        lastError: progress.lastError,
        updatedAt: now,
        status,
        ...(status === "completed"
          ? {
              completedAt: now,
              // Done: drop the owner ids, keep only the counts.
              userId: null,
              leadIds: [],
              threadIds: [],
            }
          : {}),
      })
      .where(
        and(
          eq(storagePurgeJobs.id, job.id),
          eq(storagePurgeJobs.status, job.status),
        ),
      );
  }
}
