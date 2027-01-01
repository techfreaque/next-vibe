/** A message posted without starting a turn. */

import "server-only";

import { and, eq } from "drizzle-orm";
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
import { UserRepository } from "next-vibe/identity/user/repository";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpCallerForLogger,
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { clientPostedMetadata } from "../../../../attachment-safety";
import {
  CHAT_MESSAGE_COLUMNS,
  chatFolders,
  chatMessages,
  chatThreads,
} from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { bubbleFolderActivity } from "../../../../folders/bubble-folder-activity";
import { canPostInThread } from "../../../../permissions/permissions";
import { requirePublicFolderConsent } from "../../../../permissions/public-access";
import { withOwnedPostedAttachments } from "../../../../storage/posted-attachment-access";
import { storeReceivedFiles } from "../../../../storage/received-files";
import type {
  MessageCreateRequestOutput,
  MessageCreateResponseOutput,
} from "../definition";
import type { MessagesT } from "../i18n";
import {
  isOwnDeletedPrivateThread,
  lookupThreadDeletion,
  threadGoneFlag,
} from "../thread-deletion";

/**
 * Create a new message in a thread
 * PUBLIC users can respond in PUBLIC threads, but authenticated users are needed for other threads
 */
export async function createMessage(
  data: MessageCreateRequestOutput & { threadId: string },
  user: JwtPayloadType,
  t: MessagesT,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<MessageCreateResponseOutput>> {
  try {
    // Extract user identifier - use leadId for PUBLIC users, userId for authenticated
    const userIdentifier = user.isPublic ? user.leadId : user.id;

    // SECURITY: Only ADMIN users can create ASSISTANT messages.
    // PUBLIC and CUSTOMER users are forced to USER role.
    const isAdmin =
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);

    if (data.role === ChatMessageRole.ASSISTANT && !isAdmin) {
      const caller = httpCallerForLogger(logger);
      const evidence = {
        requestedRootFolder: data.rootFolderId,
        callerAgent: caller?.userAgentFamily ?? null,
        fetchSite: caller?.requestContext?.fetchSite ?? null,
        hasReportedPageBuild: Boolean(caller?.reportedPageBuildId),
      };
      logger.warn("Non-admin attempted to create ASSISTANT message", {
        attemptedRole: data.role,
        userId: userIdentifier,
        isPublic: user.isPublic,
        refusalDetail: evidence,
      });

      return withRouteFailureSource(
        fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "assistant-role-requires-admin",
        evidence,
      );
    }

    const safeRole =
      data.role === ChatMessageRole.ASSISTANT && isAdmin
        ? ChatMessageRole.ASSISTANT
        : ChatMessageRole.USER;

    // SECURITY: PUBLIC users cannot set model
    if (user.isPublic && data.model) {
      logger.warn("PUBLIC user attempted to set model", {
        model: data.model,
        leadId: user.leadId,
      });

      return fail({
        message: t("post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    logger.debug("Creating message", {
      threadId: data.threadId,
      userIdentifier,
      isPublic: user.isPublic,
      role: safeRole, // Always USER
    });

    // Get thread (without user filter to check permissions)
    const [thread] = await db
      .select()
      .from(chatThreads)
      .where(eq(chatThreads.id, data.threadId))
      .limit(1);

    if (!thread) {
      const deletionEvidence = await lookupThreadDeletion(data.threadId);
      const ownDeleted = isOwnDeletedPrivateThread(
        deletionEvidence,
        user,
        data.rootFolderId,
      );
      const refusalDetail = {
        requestedRootFolder: data.rootFolderId,
        threadId: data.threadId,
        ...deletionEvidence,
      };
      if (ownDeleted) {
        logger.info(OperationalOutcome.OWN_DELETED_THREAD_REQUESTED, {
          operation: "create-message",
          refusalDetail,
        });
      } else {
        const scriptedOutcome = foreignScriptRejectionOutcome(
          httpCallerForLogger(logger),
        );
        if (scriptedOutcome === null) {
          logger.warn("[Chat] Thread missing for message request", {
            operation: "create-message",
            actor: user.isPublic ? "guest" : "authenticated",
            refusalDetail,
          });
        } else {
          logger.info(scriptedOutcome, {
            reason: "[Chat] Thread missing for message request",
            operation: "create-message",
            actor: user.isPublic ? "guest" : "authenticated",
            refusalDetail,
          });
        }
      }
      const failure = fail({
        message: t("post.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
        gone: threadGoneFlag(deletionEvidence),
      });
      // The row above has the details: the HTTP layer adds no second one.
      markHttpRefusalReported(failure);
      return failure;
    }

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

    // Reject incognito threads - they should never be accessed on server
    if (thread.rootFolderId === DefaultFolderId.INCOGNITO) {
      return fail({
        message: t("post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    // Get folder for permission check
    let folder = null;
    if (thread.folderId) {
      [folder] = await db
        .select()
        .from(chatFolders)
        .where(eq(chatFolders.id, thread.folderId))
        .limit(1);
    }

    // Check write permission using permission system
    if (!(await canPostInThread(user, thread, folder, logger, locale))) {
      return fail({
        message: t("post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    if (data.parentId) {
      const [parentMessage] = await db
        .select({ id: chatMessages.id })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.id, data.parentId),
            eq(chatMessages.threadId, data.threadId),
          ),
        )
        .limit(1);

      if (!parentMessage) {
        return fail({
          message: t("post.errors.validation.parentNotFound"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
    }

    const messageId = data.id ?? crypto.randomUUID();
    const metadata = await storeReceivedFiles(
      await withOwnedPostedAttachments(
        clientPostedMetadata(data.metadata),
        data.threadId,
        user,
      ),
      {
        path: "message-post",
        threadId: data.threadId,
        messageId,
        owner: user.isPublic ? { leadId: user.leadId } : { userId: user.id },
        logger,
      },
    );
    const authorName =
      !user.isPublic &&
      (thread.rootFolderId === DefaultFolderId.PUBLIC ||
        thread.rootFolderId === DefaultFolderId.SHARED)
        ? await UserRepository.getUserPublicName(user.id, logger)
        : null;
    // Stamped here, not read back via RETURNING: the id and time are known.
    const createdAt = new Date();

    const [message] = await db
      .insert(chatMessages)
      .values({
        id: messageId,
        createdAt,
        updatedAt: createdAt,
        threadId: data.threadId,
        role: safeRole,
        content: data.content || "",
        parentId: data.parentId || null,
        authorId: userIdentifier,
        authorName,
        isAI: safeRole === ChatMessageRole.ASSISTANT,
        model: user.isPublic ? null : data.model || null,
        skill: user.isPublic ? null : data.skill || null,
        metadata,
      })
      .returning(CHAT_MESSAGE_COLUMNS);

    if (!message) {
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    // Update thread's updatedAt timestamp and bubble activity to parent folder
    const now = new Date();
    const [updatedThread] = await db
      .update(chatThreads)
      .set({ updatedAt: now })
      .where(eq(chatThreads.id, data.threadId))
      .returning({ folderId: chatThreads.folderId });

    if (updatedThread?.folderId) {
      await bubbleFolderActivity(updatedThread.folderId, now, logger, user);
    }

    if (
      thread.rootFolderId === DefaultFolderId.PUBLIC ||
      thread.rootFolderId === DefaultFolderId.SHARED
    ) {
      const { createMessagesGetEmitter } = await import("../emitter");
      createMessagesGetEmitter(logger, user, {
        threadId: data.threadId,
        rootFolderId: thread.rootFolderId,
      })("message-created", {
        responseData: {
          messages: [message],
          streamingState: thread.streamingState,
          streamingRunId: thread.streamingRunId,
        },
      });
    }

    logger.debug("Message created", {
      messageId,
      threadId: data.threadId,
    });

    return success({
      messageId,
      createdAt,
    });
  } catch (error) {
    logger.error("Error creating message", parseError(error));
    return fail({
      // The error of a query holds the message itself and the SQL.
      message: t("post.errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
