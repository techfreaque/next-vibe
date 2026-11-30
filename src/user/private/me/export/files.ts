/**
 * Export My Data: stored files (uploads and generated media).
 *
 * Collects the caller's files from chat storage WITHOUT scanning the whole
 * bucket: it lists only the namespaces of the caller's own chat threads and
 * reads the metadata of the caller's standalone generations (studio rows)
 * directly by `{threadId}/{fileId}`. Work is bounded (namespace cap applied by
 * the caller, file cap here, fixed listing concurrency).
 *
 * Ownership: a file is exported only when its namespace is one of the
 * caller's own threads, or its metadata names the caller (`uploadedBy`) or one
 * of the caller's linked leads (`leadId`). Storage failures never fail the
 * export: they are logged and the result is marked incomplete.
 */

import "server-only";

import type {
  FileMetadata,
  StorageAdapter,
} from "next-vibe/agent/chat/storage";
import {
  buildStorageFilePath,
  parseStorageFileRef,
} from "next-vibe/agent/chat/storage/storage-url";
import { makeAbsoluteStorageUrl } from "next-vibe/agent/chat/storage/url-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

/** Most files listed in one export (the JSON carries all of them). */
export const EXPORT_FILE_CAP = 5000;
/** Most own-thread namespaces listed in one export (newest threads first). */
export const EXPORT_NAMESPACE_CAP = 2000;
/** Parallel storage listings per export. */
const LIST_CONCURRENCY = 8;

export interface ExportedFile {
  id: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  uploadedAt: string | null;
  threadId: string;
  messageId: string | null;
  source: "thread" | "studio";
  downloadUrl: string;
}

export interface ExportFilesResult {
  files: ExportedFile[];
  /** A cap was hit: more files may exist than the export lists. */
  truncated: boolean;
  /** False when a storage read failed: the list may miss files. */
  complete: boolean;
}

export interface CollectExportFilesParams {
  userId: string;
  /** Own thread ids, newest first, already capped. */
  ownThreadIds: string[];
  /** True when the caller dropped thread ids to apply the namespace cap. */
  namespacesTruncated: boolean;
  /** Lead ids linked to the caller (user_lead_links). */
  leadIds: string[];
  /** Storage URLs of the caller's studio generations. */
  studioUrls: string[];
  adapter: Pick<StorageAdapter, "listFilesByThread" | "getFileMetadata">;
  logger: EndpointLogger;
  maxFiles?: number;
}

function toIso(value: Date | string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function toExportedFile(
  meta: FileMetadata,
  namespace: string,
  source: ExportedFile["source"],
): ExportedFile {
  return {
    id: meta.id,
    filename: meta.filename,
    originalFilename: meta.originalFilename,
    mimeType: meta.mimeType,
    size: meta.size,
    uploadedAt: toIso(meta.uploadedAt),
    threadId: namespace,
    messageId: meta.messageId ?? null,
    source,
    downloadUrl: makeAbsoluteStorageUrl(
      buildStorageFilePath(namespace, meta.filename),
    ),
  };
}

export async function collectExportFiles(
  params: CollectExportFilesParams,
): Promise<ExportFilesResult> {
  const { userId, adapter, logger } = params;
  const maxFiles = params.maxFiles ?? EXPORT_FILE_CAP;
  const ownThreads = new Set(params.ownThreadIds);
  const leadIds = new Set(params.leadIds);
  const seen = new Set<string>();
  const files: ExportedFile[] = [];
  let truncated = params.namespacesTruncated;
  let complete = true;

  const isOwnedByCaller = (meta: FileMetadata): boolean =>
    (!!meta.uploadedBy && meta.uploadedBy === userId) ||
    (!!meta.leadId && leadIds.has(meta.leadId));

  const add = (
    meta: FileMetadata,
    namespace: string,
    source: ExportedFile["source"],
  ): boolean => {
    const key = `${namespace}/${meta.filename}`;
    if (seen.has(key)) {
      return true;
    }
    if (files.length >= maxFiles) {
      truncated = true;
      return false;
    }
    seen.add(key);
    files.push(toExportedFile(meta, namespace, source));
    return true;
  };

  // 1. Own thread namespaces: every file in them belongs to the caller.
  const queue = [...ownThreads];
  const worker = async (): Promise<void> => {
    for (
      let namespace = queue.shift();
      namespace !== undefined;
      namespace = queue.shift()
    ) {
      if (files.length >= maxFiles) {
        truncated = true;
        return;
      }
      try {
        const listed = await adapter.listFilesByThread(namespace, {
          strict: true,
        });
        for (const meta of listed) {
          if (!add(meta, namespace, "thread")) {
            return;
          }
        }
      } catch (error) {
        complete = false;
        logger.error(
          "Data export: listing thread files failed",
          parseError(error),
          {
            userId,
            threadId: namespace,
          },
        );
      }
    }
  };
  await Promise.all(Array.from({ length: LIST_CONCURRENCY }, () => worker()));

  // 2. Standalone generations (studio / tool runs outside a stored thread).
  const studioRefs = new Map<string, { threadId: string; filename: string }>();
  for (const url of params.studioUrls) {
    const ref = parseStorageFileRef(url);
    if (ref && !ownThreads.has(ref.threadId)) {
      studioRefs.set(`${ref.threadId}/${ref.filename}`, ref);
    }
  }
  const refQueue = [...studioRefs.entries()].filter(([key]) => !seen.has(key));
  const refWorker = async (): Promise<void> => {
    for (
      let entry = refQueue.shift();
      entry !== undefined;
      entry = refQueue.shift()
    ) {
      if (files.length >= maxFiles) {
        truncated = true;
        return;
      }
      const { threadId, filename } = entry[1];
      const dot = filename.lastIndexOf(".");
      const fileId = dot > 0 ? filename.slice(0, dot) : filename;
      try {
        const meta = await adapter.getFileMetadata(fileId, threadId, {
          strict: true,
        });
        // Missing (deleted) files are skipped; foreign metadata never exported.
        if (meta && meta.filename === filename && isOwnedByCaller(meta)) {
          add(meta, threadId, "studio");
        }
      } catch (error) {
        complete = false;
        logger.error(
          "Data export: reading generation file failed",
          parseError(error),
          {
            userId,
            threadId,
          },
        );
      }
    }
  };
  await Promise.all(
    Array.from({ length: LIST_CONCURRENCY }, () => refWorker()),
  );

  files.sort((a, b) => (b.uploadedAt ?? "").localeCompare(a.uploadedAt ?? ""));
  return { files, truncated, complete };
}
