import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { agentEnv } from "next-vibe/agent/env";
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
import type { EndpointLogger } from "next-vibe/logger/types";

import { forgetUploads } from "../../../../../../cortex/embeddings/sync-listed";
import { type ChatMessage, chatMessages, chatThreads } from "../../../../../db";
import { getPublicMessageModerationRole } from "../../../../../permissions/permissions";
import { type FileMetadata, getStorageAdapter } from "../../../../../storage";
import { recordFileDeletion } from "../../../../../storage/storage-purge/file-deletion";
import { StoragePurgeRepository } from "../../../../../storage/storage-purge/repository";
import { isSafeStoredFile } from "../../../../../storage/storage-purge/selection";
import {
  parseStorageFileRef,
  STORAGE_FILES_ROUTE,
} from "../../../../../storage/storage-url";
import { publishThreadMediaChange } from "../../../../media/list-invalidation";
import {
  applyAttachmentRemovals,
  messageAttachments,
  type RemovedAttachment,
  withAttachmentRemovalText,
} from "../../attachment-moderation";
import { createMessagesGetEmitter } from "../../emitter";
import type { MessagesT } from "../../i18n";
import type definitions from "./definition";

type Input = typeof definitions.POST.types.RequestOutput;
type Target = typeof definitions.POST.types.UrlVariablesOutput;
type Output = typeof definitions.POST.types.ResponseOutput;

function storedFileRef(url: string): ReturnType<typeof parseStorageFileRef> {
  const ref = parseStorageFileRef(url);
  const base = agentEnv.S3_PUBLIC_URL_BASE;
  if (ref || !base) {
    return ref;
  }
  const prefix = `${base}/chat-attachments/`;
  if (!url.startsWith(prefix)) {
    return null;
  }
  const key = url.slice(prefix.length).split(/[?#]/, 1)[0] ?? "";
  return parseStorageFileRef(`${STORAGE_FILES_ROUTE}/${key}`);
}

export class RemoveAttachmentRepository {
  static async remove(
    data: Input,
    target: Target,
    user: JwtPayloadType,
    t: MessagesT,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Output>> {
    const notFound = fail({
      message: t("attachmentModeration.notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, target.threadId))
        .limit(1);
      if (!thread) {
        return notFound;
      }
      const removedBy = await getPublicMessageModerationRole(
        user,
        thread,
        logger,
        locale,
      );
      if (!removedBy) {
        return fail({
          message: t("attachmentModeration.forbidden"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const matchesId = (attachment: { id: string }): boolean =>
        data.attachmentId === undefined || attachment.id === data.attachmentId;
      // Written with the messages, worked after the commit.
      let purgeJobId: string | null = null;
      const result = await db.transaction(async (tx) => {
        // Matches message deletion's lock order.
        const [locked] = await tx
          .select()
          .from(chatThreads)
          .where(eq(chatThreads.id, target.threadId))
          .for("no key update");
        if (!locked) {
          return notFound;
        }
        if (
          locked.rootFolderId !== thread.rootFolderId ||
          locked.folderId !== thread.folderId ||
          locked.userId !== thread.userId ||
          locked.moderationStatus !== thread.moderationStatus ||
          JSON.stringify(locked.rolesModerate) !==
            JSON.stringify(thread.rolesModerate) ||
          JSON.stringify(locked.rolesView) !== JSON.stringify(thread.rolesView)
        ) {
          return fail({
            message: t("attachmentModeration.failed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const [message] = await tx
          .select({
            id: chatMessages.id,
            metadata: chatMessages.metadata,
          })
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.id, target.messageId),
              eq(chatMessages.threadId, thread.id),
            ),
          )
          .for("no key update");
        if (!message) {
          return notFound;
        }
        const previous = (message.metadata?.removedAttachments ?? []).filter(
          matchesId,
        );
        const selected = messageAttachments(message.metadata).filter(matchesId);
        if (selected.length === 0 && previous.length === 0) {
          return notFound;
        }

        const storage = getStorageAdapter();
        const files = new Map<string, FileMetadata>();
        const filenames = new Set<string>();
        for (const attachment of selected) {
          const ref = storedFileRef(attachment.url);
          if (!ref) {
            // Inline and external URLs are removed from the message metadata.
            continue;
          }
          if (ref.threadId !== thread.id) {
            return fail({
              message: t("attachmentModeration.failed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (filenames.has(ref.filename)) {
            continue;
          }
          filenames.add(ref.filename);
          const fileId = ref.filename.split(".")[0] ?? "";
          const file = (await storage.getFileMetadata(fileId, thread.id, {
            strict: true,
          })) ?? {
            // A prior attempt may have removed metadata. Delete by the validated
            // key again so a missing sidecar can never hide a stored object.
            id: fileId,
            threadId: thread.id,
            filename: ref.filename,
            originalFilename: attachment.filename ?? ref.filename,
            mimeType: "application/octet-stream",
            size: 0,
            uploadedAt: new Date(0),
          };
          if (
            file.id !== fileId ||
            file.filename !== ref.filename ||
            !isSafeStoredFile(file, thread.id)
          ) {
            return fail({
              message: t("attachmentModeration.failed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          files.set(fileId, file);
        }

        const siblings =
          filenames.size === 0
            ? []
            : await tx
                .select({
                  id: chatMessages.id,
                  metadata: chatMessages.metadata,
                })
                .from(chatMessages)
                .where(
                  and(
                    eq(chatMessages.threadId, thread.id),
                    sql`${chatMessages.id} <> ${message.id}`,
                    sql`${chatMessages.metadata} ?| array['attachments', 'generatedMedia', 'compactedAttachments']`,
                  ),
                )
                .for("no key update");
        const removedAt = new Date();
        const makeTombstone = ({
          id,
          kind,
        }: Pick<RemovedAttachment, "id" | "kind">): RemovedAttachment => ({
          id,
          kind,
          removedAt: removedAt.toISOString(),
          removedBy,
          reason: data.reason,
          note: data.note || undefined,
        });
        const isRemovedFile = (url: string): boolean => {
          const ref = storedFileRef(url);
          return ref?.threadId === thread.id && filenames.has(ref.filename);
        };
        const updates: {
          id: string;
          metadata: ChatMessage["metadata"];
          removed: RemovedAttachment[];
        }[] = [];
        for (const row of [message, ...siblings]) {
          const removed = messageAttachments(row.metadata)
            .filter(
              (attachment) =>
                isRemovedFile(attachment.url) ||
                (row.id === message.id && matchesId(attachment)),
            )
            .map(makeTombstone);
          for (const attachment of row.metadata?.compactedAttachments ?? []) {
            if (
              isRemovedFile(attachment.url) &&
              !removed.some((entry) => entry.id === attachment.id)
            ) {
              removed.push(
                makeTombstone({
                  id: attachment.id,
                  kind: attachment.mimeType.startsWith("image/")
                    ? "image"
                    : "attachment",
                }),
              );
            }
          }
          if (removed.length > 0) {
            updates.push({ ...row, removed });
          }
        }

        purgeJobId = await recordFileDeletion(
          tx,
          [...files.values()],
          "fileRemoval",
        );
        for (const update of updates) {
          await tx
            .update(chatMessages)
            .set({
              metadata: applyAttachmentRemovals(
                update.metadata,
                update.removed,
              ),
              updatedAt: removedAt,
            })
            .where(eq(chatMessages.id, update.id));
        }
        return success({
          updates,
          removedAttachments: [
            ...previous,
            ...(updates.find((update) => update.id === message.id)?.removed ??
              []),
          ],
        });
      });
      if (!result.success) {
        return result;
      }
      if (result.data.updates.length > 0) {
        publishThreadMediaChange(thread, logger);
      }
      // Quick (no search for other uses), and the moderator's answer means gone.
      await StoragePurgeRepository.runJobsNow(
        purgeJobId ? [purgeJobId] : [],
        logger,
      );

      if (thread.userId) {
        // Search must not name a file that is gone.
        await forgetUploads(
          thread.userId,
          thread.id,
          result.data.updates.flatMap(({ metadata, removed }) =>
            messageAttachments(metadata).flatMap(({ id, filename }) =>
              filename && removed.some((entry) => entry.id === id)
                ? [filename]
                : [],
            ),
          ),
          logger,
        );
      }

      if (result.data.updates.length > 0) {
        const emit = createMessagesGetEmitter(logger, user, {
          threadId: target.threadId,
          rootFolderId: DefaultFolderId.PUBLIC,
        });
        emit("attachments-removed", {
          responseData: {
            messages: result.data.updates.map(({ id, removed }) => ({
              id,
              metadata: { removedAttachments: removed },
            })),
          },
        });
      }
      const { removedAttachments } = result.data;
      return success({
        removedAttachments,
        summary:
          withAttachmentRemovalText(null, { removedAttachments }, locale) ?? "",
      });
    } catch (error) {
      logger.error("Failed to remove message attachments", {
        ...target,
        error: parseError(error),
      });
      return fail({
        message: t("attachmentModeration.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
