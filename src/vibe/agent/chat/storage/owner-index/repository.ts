/**
 * Stored-file owner index backfill: one paged scan of every namespace; each
 * owned file (metadata `uploadedBy` / `leadId`) without a matching row gets
 * one. Rows are compared per listing page (one select, one insert), so the
 * scan costs two queries per page, not per file. Files written during the
 * scan are indexed by the adapters themselves.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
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

import { type FileMetadata, getStorageAdapter } from "../index";
import {
  storageFilePages,
  storageNamespacePages,
  yieldToEventLoop,
} from "../scan-pages";
import { storedFileOwners } from "./db";
import type {
  OwnerIndexBackfillRequestOutput,
  OwnerIndexBackfillResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class OwnerIndexBackfillRepository {
  static async run(
    data: OwnerIndexBackfillRequestOutput,
    abortSignal: AbortSignal | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<OwnerIndexBackfillResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const start = Date.now();
    const result: OwnerIndexBackfillResponseOutput = {
      namespacesScanned: 0,
      filesScanned: 0,
      ownedFiles: 0,
      missingRows: 0,
      rowsWritten: 0,
      scanComplete: false,
      executionTimeMs: 0,
    };
    try {
      const adapter = getStorageAdapter();
      scan: for await (const page of storageNamespacePages(
        adapter,
        abortSignal,
      )) {
        for (const namespace of page) {
          if (abortSignal?.aborted) {
            break scan;
          }
          result.namespacesScanned++;
          for await (const files of storageFilePages(
            adapter,
            namespace,
            abortSignal,
          )) {
            result.filesScanned += files.length;
            await OwnerIndexBackfillRepository.indexPage(
              namespace,
              files,
              data.dryRun,
              result,
            );
            await yieldToEventLoop();
          }
        }
      }
      result.scanComplete = !abortSignal?.aborted;
      result.executionTimeMs = Date.now() - start;
      logger.info("[OwnerIndex] Backfill finished", {
        dryRun: data.dryRun,
        ...result,
      });
      return success(result);
    } catch (error) {
      const parsed = parseError(error);
      logger.error("[OwnerIndex] Backfill failed", {
        error: parsed.message,
        namespacesScanned: result.namespacesScanned,
        rowsWritten: result.rowsWritten,
      });
      return fail({
        message: t("errors.failed", { error: parsed.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Count (and unless dry run, write) the rows one listing page lacks. */
  private static async indexPage(
    namespace: string,
    files: readonly FileMetadata[],
    dryRun: boolean,
    result: OwnerIndexBackfillResponseOutput,
  ): Promise<void> {
    const owned = files.filter(
      (file) => file.threadId === namespace && (file.uploadedBy || file.leadId),
    );
    if (owned.length === 0) {
      return;
    }
    result.ownedFiles += owned.length;
    const existing = await db
      .select({
        fileId: storedFileOwners.fileId,
        userId: storedFileOwners.userId,
        leadId: storedFileOwners.leadId,
      })
      .from(storedFileOwners)
      .where(
        and(
          eq(storedFileOwners.threadId, namespace),
          inArray(
            storedFileOwners.fileId,
            owned.map((file) => file.id),
          ),
        ),
      );
    const indexed = new Map(existing.map((row) => [row.fileId, row]));
    const missing = owned.filter((file) => {
      const row = indexed.get(file.id);
      return (
        !row ||
        row.userId !== (file.uploadedBy ?? null) ||
        row.leadId !== (file.leadId ?? null)
      );
    });
    result.missingRows += missing.length;
    if (dryRun || missing.length === 0) {
      return;
    }
    const now = new Date();
    await db
      .insert(storedFileOwners)
      .values(
        missing.map((file) => ({
          threadId: namespace,
          fileId: file.id,
          filename: file.filename,
          userId: file.uploadedBy ?? null,
          leadId: file.leadId ?? null,
          updatedAt: now,
        })),
      )
      .onConflictDoUpdate({
        target: [storedFileOwners.threadId, storedFileOwners.fileId],
        set: {
          filename: sql`excluded.filename`,
          userId: sql`excluded.user_id`,
          leadId: sql`excluded.lead_id`,
          updatedAt: now,
        },
      });
    result.rowsWritten += missing.length;
  }
}
