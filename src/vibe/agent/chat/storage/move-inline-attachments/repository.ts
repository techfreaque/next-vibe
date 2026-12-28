import "server-only";

import { randomUUID } from "node:crypto";

import { and, DrizzleQueryError, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db, isPglite } from "next-vibe/database";
import { withRunLock } from "next-vibe/database/run-lock";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { readHostCpuSample } from "next-vibe/platforms/web/start/event-loop-scheduler";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { fileExtension } from "../download-name";
import { type FileMetadata, getStorageAdapter } from "../index";
import { MOVED_INLINE_FILE_PREFIX } from "../inline-image";
import { buildStorageFilePath } from "../storage-url";
import { checkInlineFile, sha256 } from "./check-file";
import type {
  MoveInlineAttachmentInput,
  MoveInlineAttachmentOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { moveHasToWait } from "./pause";

const MAX_MATCHES_PER_BATCH = 10;
/** Below the 60 s after which the database ends an idle lock transaction. */
const MAX_BATCH_MS = 30_000;
const LOCK_KEY = "move-inline-attachments";
const attachmentList = z.array(
  z.looseObject({
    filename: z.string().optional(),
    name: z.string().optional(),
    mimeType: z.string().optional(),
    url: z.string().optional(),
    data: z.string().optional(),
  }),
);

type Outcome = Pick<
  MoveInlineAttachmentOutput,
  "files" | "fileBytes" | "undecodable" | "wrongType"
> & { moved: boolean; changedMeanwhile: boolean };

type Owner = { userId: string | undefined; leadId: string | undefined };

async function readOwner(row: {
  authorId: string | null;
  userId: string | null;
  leadId: string | null;
}): Promise<Owner> {
  const owner = {
    userId: row.userId ?? undefined,
    leadId: row.userId ? undefined : (row.leadId ?? undefined),
  };
  const author = z.uuid().safeParse(row.authorId).data;
  if (!author || author === owner.userId || author === owner.leadId) {
    return owner;
  }
  // A public or shared thread can contain uploads from multiple authors.
  // Preserve the uploader's ownership. The thread owner stands in only for
  // old rows that have no account or lead ID as author.
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, author));
  if (user) {
    return { userId: user.id, leadId: undefined };
  }
  const [lead] = await db
    .select({ id: leads.id })
    .from(leads)
    .where(eq(leads.id, author));
  return { userId: undefined, leadId: lead?.id };
}

/** The stored file with exactly these bytes: read back, never assumed. */
async function holdsBytes(
  threadId: string,
  fileId: string,
  bytes: Buffer,
  hash: string,
): Promise<boolean> {
  const stored = await getStorageAdapter().readFileBytes(fileId, threadId);
  return (
    stored !== null &&
    stored.metadata.size === bytes.length &&
    stored.bytes.length === bytes.length &&
    sha256(stored.bytes) === hash
  );
}

async function moveMessageAttachments(
  id: string,
  dryRun: boolean,
): Promise<Outcome> {
  const outcome: Outcome = {
    files: 0,
    fileBytes: 0,
    undecodable: 0,
    wrongType: 0,
    moved: false,
    changedMeanwhile: false,
  };
  const [row] = await db
    .select({
      threadId: chatMessages.threadId,
      authorId: chatMessages.authorId,
      userId: chatThreads.userId,
      leadId: chatThreads.leadId,
      serialized: sql<string>`(${chatMessages.metadata}->'attachments')::text`,
    })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
    .where(
      and(
        eq(chatMessages.id, id),
        eq(chatMessages.role, ChatMessageRole.USER),
      ),
    )
    .limit(1);
  if (!row?.serialized) {
    outcome.changedMeanwhile = true;
    return outcome;
  }
  const parsed = attachmentList.safeParse(JSON.parse(row.serialized));
  if (!parsed.success) {
    outcome.undecodable += 1;
    return outcome;
  }

  const storage = getStorageAdapter();
  const next = [...parsed.data];
  const uploaded: string[] = [];
  const dropUploads = async (): Promise<void> => {
    for (const fileId of uploaded) {
      await storage.deleteFile(fileId, row.threadId);
    }
  };
  let replacing = false;
  try {
    let owner: Owner | undefined;
    for (const [index, attachment] of parsed.data.entries()) {
      const { data, ...rest } = attachment;
      if (!data) {
        continue;
      }
      const filename = attachment.filename || attachment.name;
      const file = checkInlineFile(data, attachment.mimeType);
      if (file.kind !== "file") {
        outcome[file.kind] += 1;
        continue;
      }
      if (!filename || attachment.url) {
        outcome.undecodable += 1;
        continue;
      }
      outcome.files += 1;
      outcome.fileBytes += file.bytes.length;
      if (dryRun) {
        continue;
      }

      // Use a stable content prefix to reuse a completed upload after an
      // interruption. Unique suffixes let concurrent attempts write independently.
      const prefix = `${MOVED_INLINE_FILE_PREFIX}${id}-${index}-${file.sha256.slice(0, 24)}-`;
      let stored: FileMetadata | undefined;
      for (const candidate of await storage.listFilesByThread(row.threadId, {
        fileIdPrefix: prefix,
        strict: true,
      })) {
        if (
          candidate.messageId === id &&
          (await holdsBytes(
            row.threadId,
            candidate.id,
            file.bytes,
            file.sha256,
          ))
        ) {
          stored = candidate;
          break;
        }
      }
      if (!stored) {
        owner ??= await readOwner(row);
        const fileId = `${prefix}${randomUUID()}`;
        uploaded.push(fileId);
        const { metadata } = await storage.uploadFile(file.bytes, {
          fileId,
          threadId: row.threadId,
          messageId: id,
          ...owner,
          filename: fileExtension(filename) ? filename : "attachment.bin",
          mimeType: file.mimeType,
        });
        if (
          !(await holdsBytes(
            row.threadId,
            metadata.id,
            file.bytes,
            file.sha256,
          ))
        ) {
          return await Promise.reject(
            new Error("The stored file differs from the one in the message"),
          );
        }
        stored = metadata;
      }
      next[index] = {
        ...rest,
        id: stored.id,
        url: buildStorageFilePath(row.threadId, stored.filename),
        filename,
        mimeType: file.mimeType,
        size: file.bytes.length,
      };
    }
    if (dryRun || outcome.files === 0) {
      return outcome;
    }

    replacing = true;
    // Check only the attachment snapshot. Other live metadata changes survive,
    // and a concurrent attachment edit or deletion wins without restoring bytes.
    const [updated] = await db
      .update(chatMessages)
      .set({
        metadata: sql`jsonb_set(${chatMessages.metadata}, '{attachments}', ${JSON.stringify(next)}::jsonb)`,
      })
      .where(
        and(
          eq(chatMessages.id, id),
          sql`${chatMessages.metadata}->'attachments' = ${row.serialized}::jsonb`,
        ),
      )
      .returning({ id: chatMessages.id });
    outcome.moved = updated !== undefined;
    outcome.changedMeanwhile = !outcome.moved;
  } catch (error) {
    // A lost connection can hide that the row was written: its files stay.
    const [written] = replacing
      ? await db
          .select({
            found: sql<boolean>`${chatMessages.metadata}->'attachments' = ${JSON.stringify(next)}::jsonb`,
          })
          .from(chatMessages)
          .where(eq(chatMessages.id, id))
      : [];
    if (!written?.found) {
      await dropUploads();
    }
    return await Promise.reject(error);
  }
  // The message changed or was deleted meanwhile: nothing names these files.
  if (!outcome.moved) {
    await dropUploads();
  }
  return outcome;
}

/** The cause without its values: a failed query repeats the whole file. */
function safeFailure(error: Error | undefined): string {
  if (!error) {
    return "unknown";
  }
  if (error instanceof DrizzleQueryError) {
    return `query: ${error.cause instanceof Error ? error.cause.message.slice(0, 200) : "no cause"}`;
  }
  return `${error.name}: ${error.message.slice(0, 200)}`;
}

/** Database log written since `from`, by everyone. Null where it is not kept. */
async function writtenAheadLog(from?: string): Promise<string | null> {
  if (isPglite) {
    return null;
  }
  const { rows } = await db.execute<{ value: string }>(
    from
      ? sql`SELECT pg_wal_lsn_diff(pg_current_wal_lsn(), ${from}::pg_lsn)::text AS value`
      : sql`SELECT pg_current_wal_lsn()::text AS value`,
  );
  return rows[0]?.value ?? null;
}

export async function moveInlineAttachments(
  data: MoveInlineAttachmentInput,
  locale: CountryLanguage,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<ResponseType<MoveInlineAttachmentOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  const result: MoveInlineAttachmentOutput = {
    preview: data.dryRun,
    scanned: 0,
    matched: 0,
    encodedBytes: 0,
    files: 0,
    fileBytes: 0,
    undecodable: 0,
    wrongType: 0,
    changedMeanwhile: 0,
    failed: 0,
    moved: 0,
    walBytes: null,
    stopped: null,
    nextCursor: data.afterId ?? null,
  };
  try {
    const finished = await withRunLock(LOCK_KEY, async () => {
      await moveBatch(data, result, logger, signal);
      return true;
    });
    if (!finished) {
      result.stopped = "otherRun";
    }
    return success(result);
  } catch {
    // Never log a driver exception holding the original JSONB parameters.
    logger.error("Inline attachment batch could not be scanned");
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

async function moveBatch(
  data: MoveInlineAttachmentInput,
  result: MoveInlineAttachmentOutput,
  logger: EndpointLogger,
  signal: AbortSignal | undefined,
): Promise<void> {
  const startedAt = performance.now();
  let cpu = await readHostCpuSample();
  // Limit the indexed scan before looking at JSONB. Page discovery sends only
  // row IDs and byte counts back from PostgreSQL.
  const page = await db.execute<{ id: string; bytes: string | null }>(sql`
    WITH batch AS MATERIALIZED (
      SELECT id FROM ${chatMessages}
      WHERE ${data.afterId ? sql`id > ${data.afterId}::uuid` : sql`true`}
      ORDER BY id
      LIMIT ${data.scanLimit}
    )
    SELECT batch.id, (
      SELECT sum(octet_length(attachment->>'data'))::text
      FROM jsonb_path_query(
        message.metadata,
        'strict $.attachments[*] ? (@.data.type() == "string" && @.data != "")',
        '{}'::jsonb,
        true
      ) attachment
      WHERE message.role = ${ChatMessageRole.USER}
    ) AS bytes
    FROM batch
    JOIN ${chatMessages} message ON message.id = batch.id
    ORDER BY batch.id
  `);
  const walStart = data.dryRun ? null : await writtenAheadLog();
  for (const row of page.rows) {
    if (row.bytes !== null) {
      if (
        signal?.aborted ||
        result.matched >= MAX_MATCHES_PER_BATCH ||
        performance.now() - startedAt > MAX_BATCH_MS
      ) {
        break;
      }
      result.stopped = await moveHasToWait(cpu);
      if (result.stopped) {
        break;
      }
      cpu = await readHostCpuSample();
      result.matched += 1;
      result.encodedBytes += Number(row.bytes);
      try {
        const outcome = await moveMessageAttachments(row.id, data.dryRun);
        result.files += outcome.files;
        result.fileBytes += outcome.fileBytes;
        result.undecodable += outcome.undecodable;
        result.wrongType += outcome.wrongType;
        result.moved += outcome.moved ? 1 : 0;
        result.changedMeanwhile += outcome.changedMeanwhile ? 1 : 0;
      } catch (error) {
        result.failed += 1;
        logger.error("Inline attachment storage or database write failed", {
          messageId: row.id,
          failure: safeFailure(
            error instanceof Error ? error : undefined,
          ),
        });
      }
    }
    // Only a finished row moves the cursor, so a stop loses nothing.
    result.nextCursor = row.id;
    result.scanned += 1;
  }
  if (walStart) {
    result.walBytes = Number(await writtenAheadLog(walStart));
  }
  if (
    page.rows.length < data.scanLimit &&
    result.scanned === page.rows.length
  ) {
    result.nextCursor = null;
  }
}
