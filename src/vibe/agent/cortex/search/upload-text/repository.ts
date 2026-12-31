import "server-only";

import { and, eq, inArray, ne, or, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { attachmentStorageKeyTag } from "next-vibe/logger/attachment-target";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  extractDocumentText,
  hasZipEndOfCentralDirectory,
  isDocumentMimeType,
} from "../../../ai-stream/repository/attachments/attachments";
import { decodeAttachmentText } from "../../../ai-stream/repository/context/attachment-text";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { bufferStoredFile, getStorageAdapter } from "../../../chat/storage";
import { storedFileOwners } from "../../../chat/storage/owner-index/db";
import { parseStorageFileRef } from "../../../chat/storage/storage-url";
import { mimeTypeForPath } from "../../../tools/run-code/file-types";
import { listThreadUploads, uploadPath } from "../../mounts/uploads";
import { atOrUnderPath } from "../../store/workspace-index";
import { cortexUploadText } from "./db";
import {
  POWERPOINT_MIME,
  readPowerPointText,
  withinOfficeArchiveBudget,
} from "./office";

/** Bound storage and the parsing work even for files which are never billed. */
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_SEARCH_CHARACTERS = 32_000;
const LIVE_MAX_FILES = 12;
const LIVE_MAX_INPUT_BYTES = 24 * 1024 * 1024;

interface UploadTextBudget {
  maxFiles: number;
  maxInputBytes: number;
}

type UploadTextTrigger = "turn" | "backfill";

interface UploadTextRun {
  dryRun: boolean;
  eligible: number;
  eligibleInputBytes: number;
  indexed: number;
  empty: number;
  failed: number;
  overFileLimit: number;
  withoutStoredOwner: number;
  attempted: number;
  inputBytes: number;
  limitReached: boolean;
  providerCostUsd: 0;
}

export function newUploadTextRun(dryRun: boolean): UploadTextRun {
  return {
    dryRun,
    eligible: 0,
    eligibleInputBytes: 0,
    indexed: 0,
    empty: 0,
    failed: 0,
    overFileLimit: 0,
    withoutStoredOwner: 0,
    attempted: 0,
    inputBytes: 0,
    limitReached: false,
    providerCostUsd: 0,
  };
}

function isTextMime(mime: string): boolean {
  return (
    mime.startsWith("text/") ||
    [
      "application/json",
      "application/x-ndjson",
      "application/xml",
      "application/yaml",
    ].includes(mime)
  );
}

function uploadMime(filename: string, value: string): string {
  const mime = value.split(";")[0]?.trim().toLowerCase();
  return !mime || mime === "application/octet-stream"
    ? mimeTypeForPath(filename)
    : mime;
}

/** Stored for a file that will never give text, so that no turn reads it again. */
const NO_TEXT = "";

/** The text of a file, or null when reading it failed and may work later. */
async function extract(
  bytes: Buffer,
  mime: string,
  ref: { threadId: string; filename: string },
  trigger: UploadTextTrigger,
  logger: EndpointLogger,
): Promise<string | null> {
  if (isTextMime(mime)) {
    const { text, encoding } = decodeAttachmentText(bytes);
    if (text === null) {
      logger.info(OperationalOutcome.UPLOAD_TEXT_IS_BINARY, {
        mime,
        encoding,
        trigger,
        attachmentTargetTag: await attachmentStorageKeyTag(ref),
      });
    }
    return text ?? NO_TEXT;
  }
  if (mime === POWERPOINT_MIME) {
    const text = readPowerPointText(bytes);
    if (text === null) {
      logger.error("Upload text extraction rejected the file", {
        mime,
        occurrenceEvidence: {
          mime,
          trigger,
          attachmentTargetTag: await attachmentStorageKeyTag(ref),
        },
      });
    }
    return text ?? NO_TEXT;
  }
  if (mime.startsWith("application/vnd.openxmlformats-officedocument.")) {
    // A renamed legacy file, a password-protected (OLE) file or a truncated
    // upload has no ZIP directory to measure. The document extractor already
    // classifies exactly that case (no ZIP container, nothing failed on our
    // side), so it decides; a readable archive still gets the size budget and
    // any other unzip failure stays an error with its stage and code.
    if (
      hasZipEndOfCentralDirectory(bytes) &&
      !withinOfficeArchiveBudget(bytes)
    ) {
      logger.error("Office upload exceeds decompression budget", { mime });
      return NO_TEXT;
    }
  }
  const result = await extractDocumentText(bytes, mime, logger);
  if (result.text !== null) {
    return result.text;
  }
  // A named cause is the file's own. Without one our reader failed, and the
  // next turn tries again.
  return result.reason === "empty" || result.cause ? NO_TEXT : null;
}

/** No provider calls. In count mode only message and object-index metadata
 * are read. Input bytes are debited before opening a file for parsing. */
export async function indexThreadUploadText(
  {
    userId,
    threadId,
    run = newUploadTextRun(false),
    budget = { maxFiles: LIVE_MAX_FILES, maxInputBytes: LIVE_MAX_INPUT_BYTES },
    trigger = "turn",
  }: {
    userId: string;
    threadId: string;
    run?: UploadTextRun;
    budget?: UploadTextBudget;
    trigger?: UploadTextTrigger;
  },
  logger: EndpointLogger,
): Promise<void> {
  const uploads = (await listThreadUploads(userId, threadId)).flatMap(
    (upload) => {
      const mime = uploadMime(upload.filename, upload.mimeType);
      if (
        upload.role !== ChatMessageRole.USER ||
        (!isTextMime(mime) &&
          mime !== POWERPOINT_MIME &&
          !isDocumentMimeType(mime))
      ) {
        return [];
      }
      if (upload.size > MAX_FILE_BYTES) {
        run.overFileLimit++;
        return [];
      }
      const ref = parseStorageFileRef(upload.url);
      const id = ref?.filename.split(".")[0];
      if (!ref || !id) {
        run.withoutStoredOwner++;
        return [];
      }
      return [{ upload, mime, ref, id }];
    },
  );
  if (uploads.length === 0) {
    return;
  }
  const [owners, previous] = await Promise.all([
    db
      .select()
      .from(storedFileOwners)
      .where(
        and(
          or(
            eq(storedFileOwners.userId, userId),
            eq(storedFileOwners.threadId, threadId),
          ),
          inArray(storedFileOwners.fileId, [
            ...new Set(uploads.map(({ id }) => id)),
          ]),
        ),
      ),
    db
      .select({
        messageId: cortexUploadText.messageId,
        threadId: cortexUploadText.storageThreadId,
        id: cortexUploadText.storageFileId,
        sourceUrl: cortexUploadText.sourceUrl,
        path: cortexUploadText.path,
      })
      .from(cortexUploadText)
      .where(
        inArray(cortexUploadText.messageId, [
          ...new Set(uploads.map(({ upload }) => upload.messageId)),
        ]),
      ),
  ]);
  const ownFiles = new Set(
    owners.map(
      ({ threadId: namespace, filename }) => `${namespace}/${filename}`,
    ),
  );
  const known = new Map(
    previous.map((file) => [
      `${file.messageId}/${file.threadId}/${file.id}`,
      file,
    ]),
  );
  const seen = new Set<string>();
  const storage = getStorageAdapter();
  for (const { upload, mime, ref, id } of uploads) {
    if (!ownFiles.has(`${ref.threadId}/${ref.filename}`)) {
      run.withoutStoredOwner++;
      continue;
    }
    const key = `${upload.messageId}/${ref.threadId}/${id}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    const existing = known.get(key);
    const path = uploadPath(upload);
    if (existing) {
      if (
        !run.dryRun &&
        (existing.path !== path || existing.sourceUrl !== upload.url)
      ) {
        await db
          .update(cortexUploadText)
          .set({ path, sourceUrl: upload.url })
          .where(
            and(
              eq(cortexUploadText.messageId, upload.messageId),
              eq(cortexUploadText.storageThreadId, ref.threadId),
              eq(cortexUploadText.storageFileId, id),
            ),
          );
      }
      continue;
    }
    run.eligible++;
    run.eligibleInputBytes += upload.size > 0 ? upload.size : MAX_FILE_BYTES;
    if (run.dryRun) {
      continue;
    }
    if (
      run.attempted >= budget.maxFiles ||
      run.inputBytes >= budget.maxInputBytes
    ) {
      run.limitReached = true;
      return;
    }
    run.attempted++;
    let stage: "storage-size" | "storage-read" | "extract" | "write-index" =
      "storage-size";
    try {
      const size = await storage.getFileSize(ref.threadId, ref.filename);
      if (size === null) {
        run.failed++;
        logger.error("Indexed upload storage is missing", { mime });
        continue;
      }
      if (size > MAX_FILE_BYTES) {
        run.overFileLimit++;
        continue;
      }
      if (run.inputBytes + size > budget.maxInputBytes) {
        run.limitReached = true;
        return;
      }
      run.inputBytes += size;
      stage = "storage-read";
      const stored = await storage.readFileContent(ref.threadId, ref.filename);
      if (!stored || stored.length !== size) {
        await stored?.body.cancel();
        run.failed++;
        logger.error("Indexed upload length changed during read", { mime });
        continue;
      }
      const bytes = await bufferStoredFile(stored, logger);
      stage = "extract";
      const decoded = bytes
        ? await extract(bytes, mime, ref, trigger, logger)
        : null;
      if (decoded === null) {
        run.failed++;
        continue;
      }
      const content = decoded
        .replaceAll("\0", "")
        .trim()
        .slice(0, MAX_SEARCH_CHARACTERS);
      stage = "write-index";
      await db
        .insert(cortexUploadText)
        .values({
          messageId: upload.messageId,
          storageThreadId: ref.threadId,
          storageFileId: id,
          sourceUrl: upload.url,
          path,
          content,
        })
        .onConflictDoNothing();
      if (content) {
        run.indexed++;
      } else {
        run.empty++;
      }
    } catch (error) {
      run.failed++;
      const cause =
        error instanceof Error && error.cause instanceof Error
          ? error.cause
          : error;
      const nativeCode =
        cause instanceof Error && "code" in cause ? cause.code : undefined;
      // Storage, ZIP and PostgreSQL errors can include the file or SQL
      // parameter values. Keep only the stage and the machine-readable code.
      const errorCode =
        (typeof nativeCode === "number" && Number.isInteger(nativeCode)) ||
        (typeof nativeCode === "string" && /^[A-Z0-9_]{2,32}$/.test(nativeCode))
          ? nativeCode
          : undefined;
      logger.error("Upload contents could not be indexed", {
        mime,
        stage,
        errorName: error instanceof Error ? error.name : "UnknownError",
        errorCode,
      });
    }
  }
}

export async function searchUploadText(
  userId: string,
  query: string,
  path: string,
  limit: number,
): Promise<
  {
    path: string;
    excerpt: string;
    updatedAt: Date;
    score: number;
    source: "fts";
  }[]
> {
  if (path !== "/" && path !== "/uploads" && !path.startsWith("/uploads/")) {
    return [];
  }
  const vector = sql`to_tsvector('simple', ${cortexUploadText.content})`;
  const terms = sql`plainto_tsquery('simple', ${query})`;
  const rank = sql<number>`ts_rank(${vector}, ${terms})`;
  const rows = await db
    .select({
      path: cortexUploadText.path,
      excerpt: sql<string>`ts_headline('simple', ${cortexUploadText.content}, ${terms}, 'MaxFragments=1,MinWords=8,MaxWords=25')`,
      updatedAt: chatMessages.createdAt,
      rank,
    })
    .from(cortexUploadText)
    .innerJoin(chatMessages, eq(chatMessages.id, cortexUploadText.messageId))
    .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
    .innerJoin(
      storedFileOwners,
      and(
        eq(storedFileOwners.threadId, cortexUploadText.storageThreadId),
        eq(storedFileOwners.fileId, cortexUploadText.storageFileId),
        or(
          eq(storedFileOwners.userId, userId),
          eq(storedFileOwners.threadId, sql`${chatThreads.id}::text`),
        ),
      ),
    )
    .where(
      and(
        eq(chatThreads.userId, userId),
        ne(chatThreads.rootFolderId, DefaultFolderId.INCOGNITO),
        eq(chatMessages.role, ChatMessageRole.USER),
        path !== "/" ? atOrUnderPath(cortexUploadText.path, path) : undefined,
        sql`${vector} @@ ${terms}`,
        sql`jsonb_typeof(${chatMessages.metadata}->'attachments') = 'array'
        AND ${chatMessages.metadata}->'attachments'
          @> jsonb_build_array(jsonb_build_object('url', ${cortexUploadText.sourceUrl}))`,
      ),
    )
    .orderBy(sql`${rank} DESC`, sql`${chatMessages.createdAt} DESC`)
    .limit(limit);
  const top = rows[0]?.rank || 1;
  return rows.map(({ rank: score, ...row }) => ({
    ...row,
    score: score / top,
    source: "fts",
  }));
}
