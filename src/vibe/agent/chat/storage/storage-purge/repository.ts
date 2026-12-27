/**
 * Storage purge worker.
 *
 * Purge queued thread namespaces, single files and files named by the owner
 * index.
 * Deletes are idempotent.
 */

import "server-only";

import { createHash } from "node:crypto";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type FileMetadata,
  getStorageAdapter,
  type StorageAdapter,
} from "../index";
import {
  forgetStoredFileOwner,
  listStoredFilesByOwner,
} from "../owner-index/index-store";
import { storageFilePages, yieldToEventLoop } from "../scan-pages";
import {
  STORAGE_PURGE_DELETE_CHUNK,
  STORAGE_PURGE_FILE_BATCH,
  STORAGE_PURGE_JOB_BATCH,
  STORAGE_PURGE_PAUSE_MS,
} from "./constants";
import { type StoragePurgeJob, storagePurgeJobs } from "./db";
import type {
  StoragePurgePostRequestOutput,
  StoragePurgePostResponseOutput,
} from "./definition";
import { isSingleFileReason } from "./enqueue";
import { findFileUses } from "./file-references";
import { scopedTranslation } from "./i18n";
import {
  buildPurgeIndex,
  isSafeStoredFile,
  matchPurgeJob,
  type PurgeIndex,
} from "./selection";

interface JobProgress {
  /** Single-file jobs: the files still to delete. */
  remaining?: Set<string>;
  /** Receipts for successful deletes, including files removed by an earlier attempt. */
  deletedMarks: Set<string>;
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

const DELETED_FILE_MARK = "deleted:";

/**
 * What a job keeps of a file it deleted, in place of the file's name: enough
 * to answer "was this file deleted?" for a name somebody asks for, and useless
 * without the name.
 */
export function deletedFileMark(threadId: string, filename: string): string {
  return `${DELETED_FILE_MARK}${createHash("sha256").update(`${threadId}/${filename}`).digest("base64url")}`;
}

function isDeletedFileMark(key: string): boolean {
  return key.startsWith(DELETED_FILE_MARK);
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
  ): Promise<ResponseType<StoragePurgePostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const start = Date.now();
    try {
      const jobs = await StoragePurgeRepository.loadJobs();
      const result = await StoragePurgeRepository.processJobs(
        jobs,
        data.dryRun,
        abortSignal,
        logger,
      );
      result.executionTimeMs = Date.now() - start;
      logger.info("[StoragePurge] Finished", {
        dryRun: data.dryRun,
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

  private static async loadJobs(): Promise<StoragePurgeJob[]> {
    // Drain jobs that were waiting for the retired bucket audit with the
    // regular queue. Their owner ids are still available for index lookups.
    return await db
      .select()
      .from(storagePurgeJobs)
      .where(
        inArray(storagePurgeJobs.status, [
          "pending",
          "pendingOwnerAudit",
          "pendingFiles",
        ]),
      )
      .orderBy(asc(storagePurgeJobs.createdAt))
      .limit(STORAGE_PURGE_JOB_BATCH);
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
            inArray(storagePurgeJobs.status, ["pending", "pendingFiles"]),
            inArray(storagePurgeJobs.id, [...jobIds]),
          ),
        );
      const result = await StoragePurgeRepository.processJobs(
        jobs,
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
          {
            deletedMarks: new Set(job.threadIds.filter(isDeletedFileMark)),
            filesDeleted: 0,
            bytesDeleted: 0,
            failed: 0,
            lastError: null,
          },
        ]),
      ),
      matched: 0,
      matchedBytes: 0,
      deletedSincePause: 0,
      handled: new Set(),
    };
    const fileJobs = jobs.filter((job) => isSingleFileReason(job.reason));
    const ownerJobs = jobs.filter((job) => !isSingleFileReason(job.reason));
    const index = buildPurgeIndex(
      ownerJobs.map((job) => ({
        jobId: job.id,
        userId: job.userId,
        leadIds: job.leadIds,
        threadIds: job.threadIds.filter((key) => !isDeletedFileMark(key)),
      })),
    );
    const adapter = getStorageAdapter();

    await StoragePurgeRepository.purgeNamedFiles(
      adapter,
      fileJobs,
      state,
      dryRun,
      abortSignal,
      logger,
    );
    if (index.byUser.size > 0 || index.byLead.size > 0) {
      await StoragePurgeRepository.purgeIndexedFiles(
        adapter,
        index,
        state,
        dryRun,
        abortSignal,
        logger,
      );
    }
    for (const namespace of index.byThread.keys()) {
      if (abortSignal?.aborted) {
        break;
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
        dryRun,
        abortSignal,
        logger,
      );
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
        result.scanComplete && progress.failed === 0 ? "completed" : job.status;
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

  /**
   * Delete the single files of the jobs that no other entry uses. The delete
   * goes by key, so bytes without metadata, and the owner row of a file that
   * is already gone, are removed too.
   */
  private static async purgeNamedFiles(
    adapter: StorageAdapter,
    jobs: readonly StoragePurgeJob[],
    state: ScanState,
    dryRun: boolean,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
  ): Promise<void> {
    const queued = jobs.flatMap((job) => {
      const progress = state.progress.get(job.id);
      if (!progress) {
        return [];
      }
      const keys = job.threadIds.filter((key) => !isDeletedFileMark(key));
      const remaining = new Set(keys);
      progress.remaining = remaining;
      return keys.map((key) => ({
        job,
        key,
        progress,
        remaining,
      }));
    });
    for (let i = 0; i < queued.length; i += STORAGE_PURGE_FILE_BATCH) {
      const batch: ((typeof queued)[number] & { file: FileMetadata })[] = [];
      for (const entry of queued.slice(i, i + STORAGE_PURGE_FILE_BATCH)) {
        if (abortSignal?.aborted) {
          return;
        }
        const file = await StoragePurgeRepository.readNamedFile(
          adapter,
          entry.key,
          entry.job.id,
          logger,
        );
        if (isSafeStoredFile(file, file.threadId)) {
          batch.push({ ...entry, file });
          continue;
        }
        entry.progress.failed++;
        entry.progress.lastError = "Unsafe file key";
        logger.error("[StoragePurge] Unsafe file key", { jobId: entry.job.id });
      }
      let uses: Map<string, string> | null = null;
      let lookupError = "";
      try {
        uses = await findFileUses(
          batch
            .filter(({ job }) => job.reason === "fileDeletion")
            .map(({ file }) => file),
        );
      } catch (error) {
        lookupError = parseError(error).message;
        logger.error("[StoragePurge] File use unknown, not deleted", {
          files: batch.length,
          error: lookupError,
        });
      }
      for (const entry of batch) {
        const { job, key, progress, remaining, file } = entry;
        if (abortSignal?.aborted) {
          return;
        }
        if (job.reason === "fileDeletion") {
          if (!uses) {
            // Unknown is not unused: try again with the next run.
            progress.failed++;
            progress.lastError = lookupError;
            continue;
          }
          const use = uses.get(key);
          if (use) {
            remaining.delete(key);
            logger.info("[StoragePurge] File kept, another entry uses it", {
              jobId: job.id,
              use,
            });
            continue;
          }
        }
        const failedBefore = progress.failed;
        await StoragePurgeRepository.purgeFile(
          adapter,
          file,
          job.id,
          progress,
          state,
          dryRun,
          abortSignal,
          logger,
        );
        if (progress.failed === failedBefore) {
          remaining.delete(key);
        }
      }
    }
  }

  private static async readNamedFile(
    adapter: StorageAdapter,
    key: string,
    jobId: string,
    logger: EndpointLogger,
  ): Promise<FileMetadata> {
    const [threadId = "", filename = ""] = key.split("/");
    const id = filename.split(".")[0] ?? "";
    const stored = await adapter
      .getFileMetadata(id, threadId, { strict: true })
      .catch((error: Error) => {
        logger.warn("[StoragePurge] Metadata unreadable, deleting by key", {
          jobId,
          error: error.message,
        });
        return null;
      });
    return {
      id,
      threadId,
      filename,
      originalFilename: filename,
      mimeType: "application/octet-stream",
      size: stored?.size ?? 0,
      uploadedAt: new Date(0),
      uploadedBy: stored?.uploadedBy,
      leadId: stored?.leadId,
    };
  }

  private static async purgeNamespace(
    adapter: StorageAdapter,
    namespace: string,
    index: PurgeIndex,
    state: ScanState,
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

  private static async purgeFiles(
    adapter: StorageAdapter,
    files: readonly FileMetadata[],
    namespace: string,
    index: PurgeIndex,
    state: ScanState,
    dryRun: boolean,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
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
      await StoragePurgeRepository.purgeFile(
        adapter,
        file,
        jobId,
        progress,
        state,
        dryRun,
        abortSignal,
        logger,
      );
    }
  }

  private static async purgeFile(
    adapter: StorageAdapter,
    file: FileMetadata,
    jobId: string,
    progress: JobProgress,
    state: ScanState,
    dryRun: boolean,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
  ): Promise<void> {
    state.matched++;
    state.matchedBytes += Number.isSafeInteger(file.size) ? file.size : 0;
    if (dryRun) {
      return;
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
      progress.deletedMarks.add(deletedFileMark(file.threadId, file.filename));
      progress.filesDeleted++;
      progress.bytesDeleted += Number.isSafeInteger(file.size) ? file.size : 0;
    } else {
      progress.failed++;
      progress.lastError = deleteError.message;
      logger.error("[StoragePurge] Delete failed", {
        jobId,
        fileId: file.id,
        threadId: file.threadId,
        error: deleteError.message,
        refusalDetail: deleteError.detail,
      });
    }
  }

  /**
   * Content first: a lost metadata delete leaves a listable, retryable file.
   * Resolves to null on success, else to the failure and the phase it reached.
   */
  private static async deleteFile(
    adapter: StorageAdapter,
    file: FileMetadata,
    abortSignal: AbortSignal | undefined,
  ): Promise<{
    message: string;
    detail: {
      phase: "content" | "metadata";
      errorName: string;
      interruptedBy: "caller" | "content-deadline" | null;
    };
  } | null> {
    const timeout = AbortSignal.timeout(10_000);
    const signal = abortSignal
      ? combineAbortSignals([abortSignal, timeout])
      : timeout;
    try {
      await adapter.deleteFileContent(file, signal);
    } catch (error) {
      const parsed = parseError(error);
      return {
        message: parsed.message,
        detail: {
          phase: "content",
          errorName: parsed.name,
          interruptedBy: signal.aborted
            ? signal.reason === timeout.reason && timeout.aborted
              ? "content-deadline"
              : "caller"
            : null,
        },
      };
    }
    try {
      await adapter.deleteFileMetadata(file);
      return null;
    } catch (error) {
      const parsed = parseError(error);
      return {
        message: parsed.message,
        detail: {
          phase: "metadata",
          errorName: parsed.name,
          interruptedBy: null,
        },
      };
    }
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
              // Done: drop the owner ids and names, keep the counts and marks.
              userId: null,
              leadIds: [],
              threadIds: [...progress.deletedMarks],
            }
          : progress.remaining || progress.deletedMarks.size > 0
            ? {
                threadIds: [
                  ...(progress.remaining ??
                    job.threadIds.filter((key) => !isDeletedFileMark(key))),
                  ...progress.deletedMarks,
                ],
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
