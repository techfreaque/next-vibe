import "server-only";

import { createHash, randomUUID } from "node:crypto";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { sniffImageMediaType } from "../../../ai-stream/repository/context/image-media-type";
import { chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { fileExtension } from "../download-name";
import { type FileMetadata, getStorageAdapter } from "../index";
import { MOVED_INLINE_FILE_PREFIX } from "../inline-image";
import { buildStorageFilePath } from "../storage-url";
import type {
  MoveInlineAttachmentInput,
  MoveInlineAttachmentOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

const MAX_MATCHES_PER_BATCH = 10;
const MAX_ENCODED_FILE_BYTES = 4 * Math.ceil(MAX_UPLOAD_BYTES / 3);
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const attachmentList = z.array(
  z.looseObject({
    filename: z.string().optional(),
    name: z.string().optional(),
    mimeType: z.string().optional(),
    url: z.string().optional(),
    data: z.string().optional(),
  }),
);

async function moveMessageAttachments(id: string): Promise<boolean> {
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
    .where(and(eq(chatMessages.id, id), eq(chatMessages.role, ChatMessageRole.USER)))
    .limit(1);
  if (!row?.serialized) {
    return false;
  }
  const parsed = attachmentList.safeParse(JSON.parse(row.serialized));
  if (!parsed.success) {
    return false;
  }

  let userId = row.userId ?? undefined;
  let leadId = userId ? undefined : (row.leadId ?? undefined);
  const author = z.uuid().safeParse(row.authorId);
  if (author.success && author.data !== userId && author.data !== leadId) {
    // A public or shared thread can contain uploads from multiple authors.
    // Preserve the uploader's ownership, using the thread owner only for
    // old rows that have no account or lead ID as author.
    const [owner] = await db
      .select({
        userId: sql<string | null>`(SELECT id FROM ${users} WHERE id = ${author.data}::uuid)`,
        leadId: sql<string | null>`(SELECT id FROM ${leads} WHERE id = ${author.data}::uuid)`,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, id))
      .limit(1);
    userId = owner?.userId ?? undefined;
    leadId = userId ? undefined : (owner?.leadId ?? undefined);
  }

  const storage = getStorageAdapter();
  const next = [...parsed.data];
  let changed = false;
  for (const [index, attachment] of parsed.data.entries()) {
    const { data, ...rest } = attachment;
    if (!data) {
      continue;
    }
    const filename = attachment.filename || attachment.name;
    if (
      !filename ||
      attachment.url ||
      data.length > MAX_ENCODED_FILE_BYTES ||
      data.length % 4 === 1 ||
      !BASE64.test(data)
    ) {
      return false;
    }
    const mimeType = sniffImageMediaType(data) ?? attachment.mimeType;
    if (!mimeType || !/^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/i.test(mimeType)) {
      return false;
    }
    const bytes = Buffer.from(data, "base64");
    if (bytes.length === 0 || bytes.length > MAX_UPLOAD_BYTES) {
      return false;
    }

    // Use a stable content prefix to reuse a completed upload after an
    // interruption. Unique suffixes let concurrent attempts write independently.
    const digest = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
    const prefix = `${MOVED_INLINE_FILE_PREFIX}${id}-${index}-${digest}-`;
    const candidates = await storage.listFilesByThread(row.threadId, {
      fileIdPrefix: prefix,
      strict: true,
    });
    let stored: FileMetadata | undefined;
    for (const candidate of candidates) {
      if (candidate.messageId === id && candidate.size === bytes.length) {
        const stat = await storage.getFileStat(row.threadId, candidate.filename);
        if (stat?.size === bytes.length) {
          stored = candidate;
          break;
        }
      }
    }
    stored ??= (
      await storage.uploadFile(bytes, {
        fileId: `${prefix}${randomUUID()}`,
        threadId: row.threadId,
        messageId: id,
        userId,
        leadId,
        filename: fileExtension(filename) ? filename : "attachment.bin",
        mimeType,
      })
    ).metadata;
    if (stored.size !== bytes.length) {
      return false;
    }
    next[index] = {
      ...rest,
      id: stored.id,
      url: buildStorageFilePath(row.threadId, stored.filename),
      filename,
      mimeType,
      size: bytes.length,
    };
    changed = true;
  }
  if (!changed) {
    return false;
  }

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
  return updated !== undefined;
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
    moved: 0,
    skipped: 0,
    nextCursor: data.afterId ?? null,
  };
  try {
    // Limit the indexed scan before looking at JSONB. The dry run and page
    // discovery send only row IDs and byte counts back from PostgreSQL.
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
    for (const row of page.rows) {
      if (signal?.aborted || result.matched >= MAX_MATCHES_PER_BATCH) {
        break;
      }
      result.nextCursor = row.id;
      result.scanned += 1;
      if (row.bytes === null) {
        continue;
      }
      result.matched += 1;
      result.encodedBytes += Number(row.bytes);
      if (!data.dryRun) {
        try {
          if (await moveMessageAttachments(row.id)) {
            result.moved += 1;
          } else {
            result.skipped += 1;
            logger.error("Inline attachment row could not be moved", { messageId: row.id });
          }
        } catch {
          result.skipped += 1;
          logger.error("Inline attachment storage or database write failed", { messageId: row.id });
        }
      }
    }
    if (page.rows.length < data.scanLimit && result.scanned === page.rows.length) {
      result.nextCursor = null;
    }
    return success(result);
  } catch {
    // Never log a driver exception holding the original JSONB parameters.
    logger.error("Inline attachment batch could not be scanned");
    return fail({ message: t("failed"), errorType: ErrorResponseTypes.INTERNAL_ERROR });
  }
}
