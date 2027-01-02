/**
 * Message by ID Repository
 * Business logic for individual message operations
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  PAGE_BUILD_HEADER_NAME,
  readPageBuildId,
} from "next-vibe/logger/page-build-header";
import {
  markHttpRefusalReported,
  reportRefusal,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  createSharedExpiryStore,
  realtimeRedisKv,
} from "next-vibe/realtime/shared-expiry-store";

import { recallSendRefusal } from "../../../../../ai-stream/stream/send-answer";
import {
  CHAT_MESSAGE_COLUMNS,
  chatFolders,
  chatMessages,
  type ChatThread,
  chatThreads,
  type MessageMetadata,
} from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  canDeleteMessage,
  canReadMessage,
  canWriteMessage,
} from "../../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../../permissions/public-access";
import { getStorageAdapter } from "../../../../storage";
import {
  type DeletedFileRef,
  purgeDeletedFiles,
  recordFileDeletion,
} from "../../../../storage/storage-purge/file-deletion";
import { isSafeStoredFile } from "../../../../storage/storage-purge/selection";
import { parseStorageFileRef } from "../../../../storage/storage-url";
import { readThreadMediaItem } from "../../../media/items";
import { publishThreadMediaChange } from "../../../media/list-invalidation";
import { withAttachmentRemovalText } from "../attachment-moderation";
import { createMessagesGetEmitter } from "../emitter";
import { lookupThreadDeletion, threadGoneFlag } from "../thread-deletion";
import { toolCallForReaders } from "../tool-calls-for-readers";
import { redactMessageForViewer } from "../usage-visibility";
import type {
  MessageDeleteResponseOutput,
  MessageDeleteUrlVariablesOutput,
  MessageGetResponseOutput,
  MessageGetUrlVariablesOutput,
  MessagePatchRequestOutput,
  MessagePatchResponseOutput,
  MessagePatchUrlVariablesOutput,
} from "./definition";
import type { MessageByIdT } from "./i18n";

/**
 * Message Repository Implementation
 */
/**
 * Message ids deleted lately (id -> deletedAt). A delete that finds no row
 * says whether we removed it moments ago (a second tap, a second tab, a
 * browser resend of a delete whose answer was lost) or never held it (prod
 * 2026-12-18 11:19 D5xAQp8MUuccivAl). Kept on every node through the shared
 * expiry store: a resend can land on the other HA node (prod
 * axGk0x5ADZWw_eIa 12-19: a delete lost after 14 s), and this process's copy
 * answers first.
 */
const recentMessageDeletes = new Map<string, number>();
const sharedMessageDeletes = createSharedExpiryStore(
  "chat:message-deleted:",
  realtimeRedisKv,
);
const RECENT_DELETE_WINDOW_MS = 15 * 60_000;
const RECENT_DELETE_LIMIT = 2_000;

export function rememberMessageDelete(messageId: string, now: number): void {
  void sharedMessageDeletes.record(
    messageId,
    now + RECENT_DELETE_WINDOW_MS,
    now,
  );
  recentMessageDeletes.delete(messageId);
  recentMessageDeletes.set(messageId, now);
  for (const [id, deletedAt] of recentMessageDeletes) {
    if (
      recentMessageDeletes.size <= RECENT_DELETE_LIMIT &&
      now - deletedAt <= RECENT_DELETE_WINDOW_MS
    ) {
      break;
    }
    recentMessageDeletes.delete(id);
  }
}

export async function messageDeletedAgoMs(
  messageId: string,
  now: number,
  onSharedReadFailure?: () => void,
): Promise<number | null> {
  const deletedAt = recentMessageDeletes.get(messageId);
  if (deletedAt !== undefined && now - deletedAt <= RECENT_DELETE_WINDOW_MS) {
    return now - deletedAt;
  }
  const until = await sharedMessageDeletes.until(
    messageId,
    now,
    onSharedReadFailure,
  );
  return until === undefined
    ? null
    : Math.max(0, now - (until - RECENT_DELETE_WINDOW_MS));
}

/** The id a user-scoped channel is keyed by: the account, else the lead. */
function channelIdentityKey(identity: JwtPayloadType): string {
  return identity.isPublic ? identity.leadId : identity.id;
}

/**
 * Who gets a thread's message-deleted event. Private threads ride their
 * owner's user channel (the account, else the guest's lead), so a delete by
 * someone else (an admin moderating) must reach the owner's views too; the
 * caller also gets it when they are a different user who may view the
 * thread. Public and shared threads use one channel for every viewer.
 */
export async function messageDeleteAudience(
  thread: Pick<ChatThread, "rootFolderId" | "userId" | "leadId">,
  caller: JwtPayloadType,
  callerCanView: () => Promise<boolean>,
): Promise<JwtPayloadType[]> {
  if (
    thread.rootFolderId === DefaultFolderId.PUBLIC ||
    thread.rootFolderId === DefaultFolderId.SHARED
  ) {
    return [caller];
  }
  const owner: JwtPayloadType | null = thread.userId
    ? {
        isPublic: false,
        id: thread.userId,
        leadId: thread.leadId ?? thread.userId,
        roles: [],
      }
    : thread.leadId
      ? {
          isPublic: true,
          leadId: thread.leadId,
          roles: [UserPermissionRole.PUBLIC],
        }
      : null;
  if (owner && channelIdentityKey(owner) === channelIdentityKey(caller)) {
    return [owner];
  }
  const audience = owner ? [owner] : [];
  if (await callerCanView()) {
    audience.push(caller);
  }
  return audience;
}

export class MessageRepository {
  private static getAttachedFilenames(
    metadata: MessageMetadata | null,
    threadId: string,
  ): Set<string> {
    const urls =
      metadata?.attachments?.map((attachment) => attachment.url) ?? [];
    if (metadata?.generatedMedia?.url) {
      urls.push(metadata.generatedMedia.url);
    }
    const filenames = new Set<string>();
    for (const url of urls) {
      const file = parseStorageFileRef(url);
      if (file?.threadId === threadId) {
        filenames.add(file.filename);
      }
    }
    return filenames;
  }

  /**
   * Get a specific message by ID
   */
  static async getMessage(
    urlPathParams: MessageGetUrlVariablesOutput,
    user: JwtPayloadType,
    t: MessageByIdT,
    logger: EndpointLogger,
    locale: CountryLanguage,
    admissionCheck?: boolean,
  ): Promise<ResponseType<MessageGetResponseOutput>> {
    try {
      // Get thread
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, urlPathParams.threadId))
        .limit(1);

      if (!thread) {
        // The chat's send check for a new thread whose send never arrived:
        // the thread was never created, which is the answer it asked for.
        // A send the server refused answers with that refusal instead.
        const refusal = admissionCheck
          ? await recallSendRefusal(user, urlPathParams.messageId)
          : null;
        if (refusal) {
          return refusal;
        }
        return fail({
          message: t("get.errors.threadNotFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
          expected: admissionCheck === true,
        });
      }

      // Reject incognito threads
      const publicAccess = await requirePublicFolderConsent(
        thread.rootFolderId,
        user,
        logger,
        locale,
        thread.userId,
      );
      if (!publicAccess.success) {
        return publicAccess;
      }

      if (thread.rootFolderId === DefaultFolderId.INCOGNITO) {
        return fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Get message
      const [message] = await db
        .select(CHAT_MESSAGE_COLUMNS)
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.id, urlPathParams.messageId),
            eq(chatMessages.threadId, urlPathParams.threadId),
          ),
        )
        .limit(1);

      if (!message) {
        const refusal = admissionCheck
          ? await recallSendRefusal(user, urlPathParams.messageId)
          : null;
        if (refusal) {
          return refusal;
        }
        return fail({
          message: t("get.errors.messageNotFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
          expected: admissionCheck === true,
        });
      }

      // Get parent folder for permission check
      let folder = null;
      if (thread.folderId) {
        [folder] = await db
          .select()
          .from(chatFolders)
          .where(eq(chatFolders.id, thread.folderId))
          .limit(1);
      }

      // Check if user can read this message
      if (!(await canReadMessage(user, thread, folder, logger, locale))) {
        return fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const visible = redactMessageForViewer(
        message,
        thread,
        user,
        toolCallForReaders,
      );
      return success({
        role: visible.role,
        content: withAttachmentRemovalText(
          visible.content,
          visible.metadata,
          locale,
        ),
        parentId: visible.parentId,
        authorId: visible.authorId,
        isAI: visible.isAI,
        model: visible.model,
        createdAt: visible.createdAt,
        updatedAt: visible.updatedAt,
      });
    } catch (error) {
      logger.error("Error getting message:", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Update a message's content
   */
  static async updateMessage(
    data: MessagePatchRequestOutput,
    urlPathParams: MessagePatchUrlVariablesOutput,
    user: JwtPayloadType,
    t: MessageByIdT,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MessagePatchResponseOutput>> {
    try {
      // Get thread
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, urlPathParams.threadId))
        .limit(1);

      if (!thread) {
        return fail({
          message: t("patch.errors.threadNotFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Reject incognito threads
      const publicAccess = await requirePublicFolderConsent(
        thread.rootFolderId,
        user,
        logger,
        locale,
        thread.userId,
      );
      if (!publicAccess.success) {
        return publicAccess;
      }

      if (thread.rootFolderId === DefaultFolderId.INCOGNITO) {
        return fail({
          message: t("patch.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Verify message exists and belongs to thread
      const [existingMessage] = await db
        .select(CHAT_MESSAGE_COLUMNS)
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.id, urlPathParams.messageId),
            eq(chatMessages.threadId, urlPathParams.threadId),
          ),
        )
        .limit(1);

      if (!existingMessage) {
        return fail({
          message: t("patch.errors.messageNotFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Get folder if thread has one
      let folder = null;
      if (thread.folderId) {
        const [folderResult] = await db
          .select()
          .from(chatFolders)
          .where(eq(chatFolders.id, thread.folderId))
          .limit(1);
        folder = folderResult || null;
      }

      // Check if user can edit this message
      // User must be the author or have write permission on the thread
      const userId = user.isPublic ? user.leadId : user.id;
      const isAuthor = existingMessage.authorId === userId;
      const hasWritePermission = await canWriteMessage(
        user,
        thread,
        folder,
        logger,
        locale,
      );

      if (!isAuthor && !hasWritePermission) {
        return fail({
          message: t("patch.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Authorship covers the text only. Relabelling a message (e.g. a user
      // turn as an assistant reply in a shared thread) needs thread write
      // permission.
      if (
        data.role &&
        data.role !== existingMessage.role &&
        !hasWritePermission
      ) {
        logger.info(
          "Message role change refused: author lacks thread write permission",
          {
            threadId: urlPathParams.threadId,
            messageId: urlPathParams.messageId,
            fromRole: existingMessage.role,
            toRole: data.role,
          },
        );
        return fail({
          message: t("patch.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Update message
      const updateData = data.role
        ? {
            content: data.content,
            role: data.role,
            updatedAt: new Date(),
          }
        : {
            content: data.content,
            updatedAt: new Date(),
          };

      const [updatedMessage] = await db
        .update(chatMessages)
        .set(updateData)
        .where(eq(chatMessages.id, urlPathParams.messageId))
        .returning();

      return success({
        updatedContent: updatedMessage.content,
        updatedRole: updatedMessage.role,
        updatedAt: updatedMessage.updatedAt,
      });
    } catch (error) {
      logger.error("Error updating message:", parseError(error));
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Delete a message
   */
  static async deleteMessage(
    urlPathParams: MessageDeleteUrlVariablesOutput,
    user: JwtPayloadType,
    t: MessageByIdT,
    logger: EndpointLogger,
    locale: CountryLanguage,
    request?: Pick<Request, "headers">,
  ): Promise<ResponseType<MessageDeleteResponseOutput>> {
    try {
      const actor = user.isPublic ? "guest" : "authenticated";
      // Get thread
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, urlPathParams.threadId))
        .limit(1);

      if (!thread) {
        // A DELETE names no root folder, so the request cannot show the
        // thread was the requester's own private one: it stays a warning.
        const deletionEvidence = await lookupThreadDeletion(
          urlPathParams.threadId,
        );
        return reportRefusal(
          logger,
          "warn",
          "[Chat] Thread missing for message request",
          {
            operation: "delete-message",
            actor,
            refusalDetail: {
              threadId: urlPathParams.threadId,
              messageId: urlPathParams.messageId,
              ...deletionEvidence,
            },
          },
          withRouteFailureSource(
            fail({
              message: t("delete.errors.threadNotFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
              gone: threadGoneFlag(deletionEvidence),
            }),
            "handler-result",
            "chat-delete-thread-missing",
            { ...deletionEvidence },
          ),
        );
      }

      // Reject incognito threads
      const publicAccess = await requirePublicFolderConsent(
        thread.rootFolderId,
        user,
        logger,
        locale,
        thread.userId,
      );
      if (!publicAccess.success) {
        return publicAccess;
      }

      if (thread.rootFolderId === DefaultFolderId.INCOGNITO) {
        return fail({
          message: t("delete.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Verify message exists
      const [existingMessage] = await db
        .select(CHAT_MESSAGE_COLUMNS)
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.id, urlPathParams.messageId),
            eq(chatMessages.threadId, urlPathParams.threadId),
          ),
        )
        .limit(1);

      if (!existingMessage) {
        // Prod 12-07 17:21 (aD8f_F + client Fy3NhD): an empty assistant leaf
        // the client held for 17 s was missing on the server. Whether the id
        // lives in another thread and whether this thread was mid-stream tell
        // a stale client id from a delete that raced the row's insert.
        const [elsewhere] = await db
          .select({ threadId: chatMessages.threadId })
          .from(chatMessages)
          .where(eq(chatMessages.id, urlPathParams.messageId))
          .limit(1);
        // A missing receipt is inconclusive if we couldn't check the other
        // node's deletes. Keep the 404 and preserve that distinction in logs.
        let sharedDeleteReceiptReadFailed = false;
        const deletedAgoMs = await messageDeletedAgoMs(
          urlPathParams.messageId,
          Date.now(),
          () => {
            sharedDeleteReceiptReadFailed = true;
          },
        );
        const deleteEvidence = {
          // The send that carried this id was refused, so its row was dropped.
          sendRefused:
            (await recallSendRefusal(user, urlPathParams.messageId)) !== null,
          messageInOtherThread: elsewhere !== undefined,
          threadStreamingState: thread.streamingState,
          threadHasStreamingRun: thread.streamingRunId !== null,
          threadUpdatedAgeMs: Date.now() - thread.updatedAt.getTime(),
          deletedAgoMs,
          sharedDeleteReceiptReadFailed,
          reportedPageBuildId: readPageBuildId(
            request?.headers.get(PAGE_BUILD_HEADER_NAME) ?? null,
          ),
        };
        if (elsewhere === undefined && thread.streamingRunId !== null) {
          // The reply is still running and its rows land as it writes them
          // (prod 2026-12-11 01:36: a delete 15 s into a run whose messages
          // had not landed yet; the user then got "Message Not Found").
          // Deleting now would race the insert, so the answer says to stop
          // or wait; the delete works once the row exists.
          logger.info(OperationalOutcome.MESSAGE_DELETE_DURING_REPLY, {
            operation: "delete-message",
            actor,
            rootFolder: thread.rootFolderId,
            deleteEvidence,
          });
          const refusal = fail({
            message: t("delete.errors.messageStillStreaming"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
          markHttpRefusalReported(refusal);
          return refusal;
        }
        if (elsewhere === undefined && deleteEvidence.sendRefused) {
          // This person's send was refused before it was stored (out of
          // credits, consent), but their own page keeps showing it with the
          // reason. There is nothing to delete here and the page drops its
          // copy, so the delete is done and not "Message Not Found" (prod
          // E2xQK3qPUHQKQB-W 2026-12-27).
          logger.info(OperationalOutcome.REFUSED_SEND_DELETED, {
            operation: "delete-message",
            actor,
            rootFolder: thread.rootFolderId,
            deleteEvidence,
          });
          // Only a user message is ever refused; its text was never stored.
          return success({
            role: ChatMessageRole.USER,
            content: null,
            parentId: null,
            authorId: user.isPublic ? null : user.id,
            isAI: false,
            model: null,
            createdAt: new Date(),
          });
        }
        if (elsewhere === undefined && deleteEvidence.deletedAgoMs !== null) {
          // We deleted this exact row moments ago, on either node (prod
          // jtBPthbbvud1IgfV 2026-12-19: two more deletes 2.5 s and 17.5 s
          // after the one that removed it, from a view that still showed
          // it). The user's delete is done; the client drops its stale row
          // on this 404.
          logger.info(OperationalOutcome.CHAT_MESSAGE_DELETE_REPEATED, {
            operation: "delete-message",
            actor,
            rootFolder: thread.rootFolderId,
            deleteEvidence,
          });
          const refusal = fail({
            message: t("delete.errors.messageNotFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
          markHttpRefusalReported(refusal);
          return refusal;
        }
        logger.warn("[Chat] Message missing from thread during delete", {
          operation: "delete-message",
          actor,
          rootFolder: thread.rootFolderId,
          deleteEvidence,
          refusalDetail: {
            threadId: urlPathParams.threadId,
            messageId: urlPathParams.messageId,
          },
        });
        // This warning carries the evidence: one row per event, not a second
        // generic HTTP refusal row for the same delete.
        const refusal = withRouteFailureSource(
          fail({
            message: t("delete.errors.messageNotFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "chat-delete-message-missing",
        );
        markHttpRefusalReported(refusal);
        return refusal;
      }

      // Get parent folder for permission check
      let folder = null;
      if (thread.folderId) {
        [folder] = await db
          .select()
          .from(chatFolders)
          .where(eq(chatFolders.id, thread.folderId))
          .limit(1);
      }

      // Check if user can delete this message
      if (
        !(await canDeleteMessage(
          user,
          existingMessage,
          thread,
          folder,
          logger,
          locale,
        ))
      ) {
        return fail({
          message: t("delete.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Written with the message, worked after the commit.
      let purgeJobId: string | null = null;
      const deleted = await db.transaction(async (tx) => {
        // Serialize deletes in this thread. When two messages share an upload,
        // the last deletion must see that the previous reference is gone.
        const [lockedThread] = await tx
          .select({ streamingRunId: chatThreads.streamingRunId })
          .from(chatThreads)
          .where(eq(chatThreads.id, thread.id))
          .for("no key update");
        const [message] = await tx
          .select(CHAT_MESSAGE_COLUMNS)
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.id, existingMessage.id),
              eq(chatMessages.threadId, thread.id),
            ),
          )
          .for("update")
          .limit(1);
        if (
          thread.rootFolderId === DefaultFolderId.PUBLIC &&
          lockedThread?.streamingRunId &&
          message?.metadata?.isQueued !== true
        ) {
          return "streaming" as const;
        }
        if (!message) {
          return [];
        }

        const [foreignChild] = await tx
          .select({ id: chatMessages.id })
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.parentId, message.id),
              ne(chatMessages.threadId, thread.id),
            ),
          )
          .limit(1);
        if (foreignChild) {
          return "crossThreadChild" as const;
        }

        const filenames = MessageRepository.getAttachedFilenames(
          message.metadata,
          thread.id,
        );
        if (filenames.size > 0) {
          const siblings = await tx
            .select({ metadata: chatMessages.metadata })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.threadId, thread.id),
                ne(chatMessages.id, message.id),
              ),
            );
          for (const sibling of siblings) {
            for (const filename of MessageRepository.getAttachedFilenames(
              sibling.metadata,
              thread.id,
            )) {
              filenames.delete(filename);
            }
          }

          const storage = getStorageAdapter();
          const files: DeletedFileRef[] = [];
          for (const filename of filenames) {
            const fileId = filename.slice(0, filename.lastIndexOf("."));
            const file = await storage.getFileMetadata(fileId, thread.id, {
              strict: true,
            });
            if (
              !file ||
              file.id !== fileId ||
              file.filename !== filename ||
              !isSafeStoredFile(file, thread.id)
            ) {
              continue;
            }
            // An attachment URL alone does not grant permission to delete
            // another uploader's file.
            const matchesAuthor =
              message.authorId !== null &&
              (file.uploadedBy === message.authorId ||
                file.leadId === message.authorId);
            if (file.messageId !== message.id && !matchesAuthor) {
              continue;
            }
            files.push({ threadId: thread.id, filename });
          }
          purgeJobId = await recordFileDeletion(tx, files);
        }

        // Re-parent children so they remain reachable in the conversation tree.
        await tx
          .update(chatMessages)
          .set({ parentId: message.parentId, updatedAt: new Date() })
          .where(
            and(
              eq(chatMessages.parentId, message.id),
              eq(chatMessages.threadId, thread.id),
            ),
          );
        return await tx
          .delete(chatMessages)
          .where(eq(chatMessages.id, message.id))
          .returning();
      });

      if (deleted === "streaming") {
        return fail({
          message: t("delete.errors.messageStillStreaming"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (deleted === "crossThreadChild") {
        return fail({
          message: t("delete.errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const [deletedMessage] = deleted;
      if (deletedMessage) {
        if (readThreadMediaItem(deletedMessage)) {
          publishThreadMediaChange(thread, logger);
        }
        rememberMessageDelete(deletedMessage.id, Date.now());
        purgeDeletedFiles(purgeJobId, logger);
      }
      if (!deletedMessage) {
        return fail({
          message: t("delete.errors.messageNotFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // A run still streaming in this thread may write a child of this row
      // next; its parent-miss row then names the delete (same messageId).
      if (deletedMessage && thread.streamingRunId !== null) {
        logger.info(OperationalOutcome.CHAT_MESSAGE_DELETED_DURING_RUN, {
          operation: "delete-message",
          actor,
          messageId: urlPathParams.messageId,
          threadId: urlPathParams.threadId,
          role: deletedMessage.role,
          runId: thread.streamingRunId,
        });
      }

      // Drop a deleted queued message from the in-memory queue so a running
      // stream on this node does not wake another step for a vanished row.
      if (deletedMessage?.metadata?.isQueued === true) {
        const { QueueRegistry } =
          await import("../../../../../ai-stream/repository/run-state/stream");
        QueueRegistry.remove(urlPathParams.threadId, urlPathParams.messageId);
      }

      // Every other open view of the thread drops the row too; without this
      // they kept showing it and their own deletes found nothing.
      const routing = {
        threadId: thread.id,
        rootFolderId: thread.rootFolderId,
      };
      const deletedPayload = {
        responseData: {
          messages: [{ id: deletedMessage.id, threadId: thread.id }],
        },
      };
      for (const identity of await messageDeleteAudience(thread, user, () =>
        canReadMessage(user, thread, folder, logger, locale),
      )) {
        createMessagesGetEmitter(
          logger,
          identity,
          routing,
        )("message-deleted", deletedPayload);
      }

      return success({
        role: deletedMessage.role,
        content: deletedMessage.content,
        parentId: deletedMessage.parentId,
        authorId: deletedMessage.authorId,
        isAI: deletedMessage.isAI,
        model: deletedMessage.model,
        createdAt: deletedMessage.createdAt,
      });
    } catch (error) {
      logger.error("Error deleting message:", parseError(error));
      return fail({
        message: t("delete.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
