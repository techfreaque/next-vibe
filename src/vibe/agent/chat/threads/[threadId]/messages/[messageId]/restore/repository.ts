import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  chatMessages,
  chatThreads,
  type MessageMetadata,
} from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { isAdmin } from "../../../../../permissions/permissions";
import { getStorageAdapter } from "../../../../../storage";
import { storagePurgeJobs } from "../../../../../storage/storage-purge/db";
import { isSafeStoredFile } from "../../../../../storage/storage-purge/selection";
import { buildStorageFileUrl } from "../../../../../storage/url-utils";
import type { MessagesT } from "../../i18n";
import type definitions from "./definition";

type Input = typeof definitions.POST.types.RequestOutput;
type Target = typeof definitions.POST.types.UrlVariablesOutput;
type Output = typeof definitions.POST.types.ResponseOutput;

export class RestoreMessageRepository {
  static async restore(
    data: Input,
    { threadId, messageId }: Target,
    user: JwtPayloadType,
    t: MessagesT,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Output>> {
    if (user.isPublic || !(await isAdmin(user.id, logger, locale))) {
      return fail({
        message: t("attachmentModeration.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const conflict = fail({
      message: t("messageRestore.conflict"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
    const refuseConflict = (code: string): ResponseType<Output> =>
      withRouteFailureSource(conflict, "handler-result", code);
    const createdAt = new Date(data.createdAt);
    const parentId = data.parentId ?? null;

    try {
      const result = await db.transaction(
        async (tx): Promise<ResponseType<Output>> => {
          // Serialize with message deletion and prevent a new stream from
          // claiming the thread while restoring the original branch.
          const [thread] = await tx
            .select()
            .from(chatThreads)
            .where(eq(chatThreads.id, threadId))
            .for("no key update");
          if (!thread || thread.rootFolderId !== DefaultFolderId.PUBLIC) {
            return fail({
              message: t("attachmentModeration.notFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          if (thread.streamingRunId !== null) {
            return refuseConflict("message-restore-thread-streaming");
          }
          if (createdAt < thread.createdAt) {
            return refuseConflict("message-restore-invalid-created-at");
          }
          const [author] = await tx
            .select({ id: users.id })
            .from(users)
            .where(eq(users.id, data.authorId))
            .for("key share");
          if (!author) {
            return refuseConflict("message-restore-author-missing");
          }

          const linkedIds = [
            messageId,
            data.childId,
            ...(parentId ? [parentId] : []),
          ];
          const rows = await tx
            .select({
              id: chatMessages.id,
              threadId: chatMessages.threadId,
              parentId: chatMessages.parentId,
              createdAt: chatMessages.createdAt,
            })
            .from(chatMessages)
            .where(inArray(chatMessages.id, linkedIds))
            .orderBy(chatMessages.id)
            .for("no key update");
          const child = rows.find((row) => row.id === data.childId);
          const parent = rows.find((row) => row.id === parentId);
          if (
            rows.some(
              (row) => row.threadId !== threadId || row.id === messageId,
            ) ||
            !child ||
            child.parentId !== parentId ||
            child.createdAt <= createdAt ||
            (parentId !== null && (!parent || parent.createdAt > createdAt))
          ) {
            return refuseConflict("message-restore-branch-mismatch");
          }

          const metadata: MessageMetadata = {};
          if (data.attachmentId) {
            const storage = getStorageAdapter();
            const file = await storage.getFileMetadata(
              data.attachmentId,
              threadId,
              { strict: true },
            );
            if (
              !file ||
              file.id !== data.attachmentId ||
              !isSafeStoredFile(file, threadId) ||
              !file.mimeType.startsWith("image/") ||
              (file.messageId
                ? file.messageId !== messageId
                : file.uploadedBy !== data.authorId) ||
              (await storage.getFileSize(threadId, file.filename)) !== file.size
            ) {
              return refuseConflict("message-restore-file-mismatch");
            }

            const [removed] = await tx
              .select({ id: chatMessages.id })
              .from(chatMessages)
              .where(
                and(
                  eq(chatMessages.threadId, threadId),
                  sql`${chatMessages.metadata}->'removedAttachments' @> ${JSON.stringify([{ id: file.id }])}::jsonb`,
                ),
              )
              .limit(1);
            if (removed) {
              return refuseConflict("message-restore-file-removed");
            }
            // Queued for deletion with its message: it goes any moment.
            const [queued] = await tx
              .select({ id: storagePurgeJobs.id })
              .from(storagePurgeJobs)
              .where(
                and(
                  eq(storagePurgeJobs.status, "pendingFiles"),
                  sql`${storagePurgeJobs.threadIds} @> ${JSON.stringify([`${threadId}/${file.filename}`])}::jsonb`,
                ),
              )
              .limit(1);
            if (queued) {
              return refuseConflict("message-restore-file-removed");
            }
            metadata.attachments = [
              {
                id: file.id,
                url: buildStorageFileUrl(threadId, file.filename),
                filename: file.originalFilename,
                mimeType: file.mimeType,
                size: file.size,
              },
            ];
          }

          const [inserted] = await tx
            .insert(chatMessages)
            .values({
              id: messageId,
              threadId,
              role: ChatMessageRole.USER,
              content: data.content,
              authorId: data.authorId,
              authorName: data.authorName,
              parentId,
              metadata,
              createdAt,
              updatedAt: new Date(),
            })
            .onConflictDoNothing({ target: chatMessages.id })
            .returning({ id: chatMessages.id });
          if (!inserted) {
            return refuseConflict("message-restore-concurrent-insert");
          }
          await tx
            .update(chatMessages)
            .set({ parentId: messageId, updatedAt: new Date() })
            .where(
              and(
                eq(chatMessages.id, child.id),
                eq(chatMessages.threadId, threadId),
              ),
            );
          return success({ restoredId: messageId });
        },
      );

      if (result.success) {
        logger.info("[Chat] Public user message restored", {
          actorId: user.id,
          threadId,
          messageId,
          parentId,
          childId: data.childId,
          restoredAttachment: data.attachmentId !== undefined,
          auditReference: data.auditReference,
        });
      }
      return result;
    } catch (error) {
      logger.error(
        "[Chat] Public user message restoration failed",
        parseError(error),
      );
      return fail({
        message: t("messageRestore.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
