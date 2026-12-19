/**
 * Storage purge worker.
 *
 * Deletes the stored files of every pending storage_purge_jobs row (deleted
 * accounts, expired guest leads, deleted threads). One pass per run:
 * 1. every file in the jobs' thread namespaces,
 * 2. the files the owner index (stored_file_owners) names for the jobs'
 *    accounts and leads (standalone tool runs, incognito media, avatars),
 * 3. one paged scan over all namespaces for owned files the index missed:
 *    each is deleted and logged as an error. It stays until the index is
 *    proven complete on prod, then goes. Steps 2 and 3 are skipped when no
 *    job has such owners (thread deletions only name their namespaces).
 * A job completes only after a full scan without failures; then its owner ids
 * are cleared and only the counts stay. Deletes are idempotent (a missing
 * object is not an error), so a retried run just finishes the rest.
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

/**
 * Namespaces to scan, one page at a time: the jobs' own thread namespaces
 * first, then (owner-based jobs only) every namespace in storage. Pages keep
 * the full-bucket listing out of memory (prod 12-19: 4,467 namespaces held at
 * once while the scan ran 94 s; a 180 ms main-thread stall during it).
 */
async function* namespacePages(
  adapter: StorageAdapter,
  ownNamespaces: readonly string[],
  scanAll: boolean,
  abortSignal: AbortSignal | undefined,
): AsyncGenerator<readonly string[]> {
  if (ownNamespaces.length > 0) {
    yield ownNamespaces;
  }
  if (scanAll) {
    yield* storageNamespacePages(adapter, abortSignal);
  }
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
      const jobs = await db
        .select()
        .from(storagePurgeJobs)
        .where(eq(storagePurgeJobs.status, "pending"))
        .orderBy(asc(storagePurgeJobs.createdAt))
        .limit(STORAGE_PURGE_JOB_BATCH);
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
        threadIds: job.threadIds,
      })),
    );
    const adapter = getStorageAdapter();

    // Thread namespaces first (known, cheap), then the full scan, which
    // only owner-based jobs (accounts, leads) need.
    const ownNamespaces = [...index.byThread.keys()];
    const scanAll = index.byUser.size > 0 || index.byLead.size > 0;
    if (scanAll) {
      // Owner index first. The full scan still runs until the index is proven
      // complete on prod; every owned file it finds that the index missed is
      // logged as an error (and deleted all the same).
      await StoragePurgeRepository.purgeIndexedFiles(
        adapter,
        index,
        state,
        dryRun,
        abortSignal,
        logger,
      );
    }
    // A listing names each namespace once; only the jobs' own namespaces can
    // come up twice (first on their own, again in the full scan).
    const scannedOwn = new Set<string>();
    const ownSet = new Set(ownNamespaces);
    scan: for await (const page of namespacePages(
      adapter,
      ownNamespaces,
      scanAll,
      abortSignal,
    )) {
      for (const namespace of page) {
        if (abortSignal?.aborted) {
          break scan;
        }
        if (ownSet.has(namespace)) {
          if (scannedOwn.has(namespace)) {
            continue;
          }
          scannedOwn.add(namespace);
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
      const completed = result.scanComplete && progress.failed === 0;
      await StoragePurgeRepository.saveProgress(job, progress, completed);
      if (completed) {
        result.completedJobs++;
      }
      logger.info("[StoragePurge] Job progress", {
        jobId: job.id,
        reason: job.reason,
        completed,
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
        true,
      );
      state.handled.add(fileKey(file));
      await yieldToEventLoop();
    }
  }

  /**
   * A file the full scan matched by owner but the index did not name. A row
   * that exists by now belongs to an upload made after the index query.
   */
  private static async reportIndexMiss(
    file: FileMetadata,
    jobId: string,
    logger: EndpointLogger,
  ): Promise<void> {
    const [row] = await db
      .select({ fileId: storedFileOwners.fileId })
      .from(storedFileOwners)
      .where(
        and(
          eq(storedFileOwners.threadId, file.threadId),
          eq(storedFileOwners.fileId, file.id),
        ),
      )
      .limit(1);
    if (row) {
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
    fromOwnerIndex = false,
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
      if (
        !fromOwnerIndex &&
        (file.uploadedBy || file.leadId) &&
        !index.byThread.has(file.threadId.toLowerCase())
      ) {
        await StoragePurgeRepository.reportIndexMiss(file, jobId, logger);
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
    completed: boolean,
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
        ...(completed
          ? {
              status: "completed" as const,
              completedAt: now,
              // Done: drop the owner ids, keep only the counts.
              userId: null,
              leadIds: [],
              threadIds: [],
            }
          : {}),
      })
      .where(eq(storagePurgeJobs.id, job.id));
  }
}
