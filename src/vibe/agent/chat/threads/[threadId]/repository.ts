/**
 * Chat Thread by ID Repository
 * Business logic for individual thread operations
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import { shownSlotId, storableSlotId } from "../../../skills/resolve/turn-slot";
import { chatFolders, chatThreads } from "../../db";
import { ThreadStatus, ThreadStreamingState } from "../../enum";
import { createFolderContentsEmitter } from "../../folder-contents/[rootFolderId]/emitter";
import {
  canDeleteThread,
  canPostInThread,
  canRenameThread,
  canUpdateThread,
  isOtherAccountsPrivateThread,
} from "../../permissions/permissions";
import { requirePublicFolderConsent } from "../../permissions/public-access";
import { ownsComposerSelection } from "../../settings/thread-selection";
import {
  purgeDeletedThreadFiles,
  recordThreadDeletion,
} from "../../storage/storage-purge/thread-deletion";
import { ThreadsRepository } from "../repository";
import threadsByIdDefinitions, {
  type ThreadDeleteResponseOutput,
  type ThreadGetResponseOutput,
  type ThreadPatchRequestOutput,
  type ThreadPatchResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  isOwnDeletedPrivateThread,
  lookupThreadDeletion,
  refererThreadRootFolder,
  threadGoneFlag,
} from "./messages/thread-deletion";
import { hidesThread, threadFolder, threadReadAccess } from "./read-access";
import { switchOffShareLinks } from "./share-links/reader";

export interface StreamingDeleteCancellationEvidence {
  delivery: "dispatched" | "failed";
  localRunFound?: boolean;
  localRunMatchesDeletedRun?: boolean;
  localRunAbortedNow?: boolean;
  errorType?: string;
}

/**
 * True when a direct (non-relayed) delete left nothing to report about the
 * thread's non-idle state:
 * - `streaming` or `aborting` with the run in this process: exactly that run
 *   was aborted, or was already winding down (prod MwRVQG5WfxzcFljm).
 * - No run in this process and no loop on a connected instance: the cancel
 *   went over the hub to the process that runs it (prod 12-30 ksQZHuGZ, aborted
 *   29 ms later). A run that does not stop reports itself from its own writes
 *   (MessageDbWriter), and one parked in `waiting` has no loop (MVrm-1dwEDYofKaK).
 * Relayed deletes, failed deliveries, connected-instance loops and a local run
 * that does not match or did not abort stay warnings.
 */
export function isCleanStreamingThreadDelete(params: {
  relayed: boolean;
  streamingState?: ThreadStreamingState;
  hasLoopInstance?: boolean;
  streamingRunId: string | null;
  cancellationEvidence: StreamingDeleteCancellationEvidence;
}): boolean {
  const evidence = params.cancellationEvidence;
  if (params.relayed || evidence.delivery !== "dispatched") {
    return false;
  }
  if (evidence.localRunFound === false) {
    return !params.hasLoopInstance;
  }
  if (
    params.streamingState === ThreadStreamingState.WAITING &&
    !params.hasLoopInstance
  ) {
    return true;
  }
  return (
    params.streamingRunId !== null &&
    evidence.localRunFound === true &&
    evidence.localRunMatchesDeletedRun === true &&
    (evidence.localRunAbortedNow === true ||
      params.streamingState === ThreadStreamingState.ABORTING)
  );
}

/**
 * Thread by ID Repository - Static class pattern
 */
export class ThreadByIdRepository {
  /**
   * Get thread by ID
   */
  static async getThreadById(
    threadId: string,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    requestedRootFolder?: DefaultFolderId | null,
    referer?: string | null,
  ): Promise<ResponseType<ThreadGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      logger.debug("Getting thread by ID", {
        threadId,
        userId: user.id,
        isPublic: user.isPublic,
      });

      // Get thread without user filter to allow permission check
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);

      // Check if thread exists
      if (!thread) {
        // Same rule as the message list, path, and vote endpoints: a tombstoned
        // thread is gone for good, and its owner's stale tab (e.g. mobile Safari
        // returning to a deleted private thread) asking again is an expected
        // operational outcome rather than a client bug (prod b0W3c1W776mVdpyM).
        const deletionEvidence = await lookupThreadDeletion(threadId);
        const failure = withRouteFailureSource(
          fail({
            message: t("get.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
            gone: threadGoneFlag(deletionEvidence),
          }),
          "handler-result",
          "chat-thread-not-found",
          { ...deletionEvidence },
        );
        const effectiveRootFolder =
          requestedRootFolder ?? refererThreadRootFolder(referer, threadId);
        if (
          isOwnDeletedPrivateThread(deletionEvidence, user, effectiveRootFolder)
        ) {
          logger.info(OperationalOutcome.OWN_DELETED_THREAD_REQUESTED, {
            operation: "get-thread",
            refusalDetail: {
              requestedRootFolder: effectiveRootFolder,
              threadId,
              ...deletionEvidence,
            },
          });
          markHttpRefusalReported(failure);
        }
        return failure;
      }

      // Use permission system to check read access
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

      const folder = await threadFolder(thread);
      const access = await threadReadAccess(
        thread,
        user,
        logger,
        locale,
        undefined,
        folder,
      );
      if (!access) {
        const failure = withRouteFailureSource(
          hidesThread(thread, user)
            ? fail({
                message: t("get.errors.notFound.title"),
                errorType: ErrorResponseTypes.NOT_FOUND,
              })
            : fail({
                message: t("get.errors.forbidden.accessRecovery"),
                errorType: ErrorResponseTypes.FORBIDDEN,
              }),
          "handler-result",
          "chat-thread-read-access",
          {
            rootFolder: thread.rootFolderId,
            hasOwner: thread.userId !== null,
          },
        );
        if (isOtherAccountsPrivateThread(user, thread)) {
          logger.info(OperationalOutcome.PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED, {
            operation: "get-thread",
            rootFolder: thread.rootFolderId,
            actor: user.isPublic ? "guest" : "authenticated",
          });
          markHttpRefusalReported(failure);
        }
        return failure;
      }

      logger.debug("Thread found successfully", { threadId: thread.id });

      const ownsThread = user.isPublic
        ? thread.userId === null && thread.leadId === user.leadId
        : thread.userId === user.id;
      // How the owner set the chat up and filed it is not part of the chat.
      const byLink = access === "link";

      return success({
        userId: thread.userId,
        title: thread.title,
        folderId: byLink ? null : thread.folderId,
        status: thread.status,
        defaultModel: thread.defaultModel,
        defaultSkill: thread.defaultSkill,
        defaultFavoriteId: ownsThread
          ? await shownSlotId(thread.defaultFavoriteId, user)
          : null,
        systemPrompt: byLink ? null : thread.systemPrompt,
        pinned: thread.pinned,
        archived: thread.archived,
        tags: byLink ? [] : (thread.tags ?? []),
        description: thread.description,
        // No durable per-thread stream state to expose here.
        metadata: {},
        createdAt: thread.createdAt,
        updatedAt: thread.updatedAt,
        // A lead id identifies a visitor to the server. Only the thread's own
        // owner may read it back, never other readers of a public thread.
        leadId: ownsThread ? thread.leadId : null,
        rootFolderId: thread.rootFolderId,
        rolesView: thread.rolesView,
        rolesEdit: thread.rolesEdit,
        rolesPost: thread.rolesPost,
        rolesModerate: thread.rolesModerate,
        rolesAdmin: thread.rolesAdmin,
        published: thread.published,
        streamingState: thread.streamingState ?? null,
        canPost:
          !byLink &&
          (await canPostInThread(user, thread, folder, logger, locale)),
      });
    } catch (error) {
      logger.error("Error getting thread by ID", parseError(error));
      return fail({
        message: t("get.errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Update thread
   */
  static async updateThread(
    data: ThreadPatchRequestOutput,
    threadId: string,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    relayed: boolean,
    platform: Platform,
  ): Promise<ResponseType<ThreadPatchResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      logger.debug("Updating thread", {
        threadId,
        userId: user.id,
        isPublic: user.isPublic,
        updates: data,
      });

      // Get thread without user filter to allow permission check
      const [existingThread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);

      if (!existingThread) {
        return withRouteFailureSource(
          fail({
            message: t("patch.errors.notFound.detail", { threadId }),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "chat-thread-not-found",
          // Tells a deleted thread from an id that never existed.
          { ...(await lookupThreadDeletion(threadId)) },
        );
      }

      // Get folder if thread is in a folder (needed for permission check)
      let folder: typeof chatFolders.$inferSelect | null = null;
      if (existingThread.folderId) {
        const [folderResult] = await db
          .select()
          .from(chatFolders)
          .where(eq(chatFolders.id, existingThread.folderId))
          .limit(1);
        folder = folderResult ?? null;
      }

      const isRename =
        (data.title !== undefined || data.description !== undefined) &&
        data.rootFolderId === existingThread.rootFolderId &&
        Object.keys(data).every(
          (key) =>
            key === "title" || key === "description" || key === "rootFolderId",
        );
      const publicAccess = await requirePublicFolderConsent(
        existingThread.rootFolderId,
        user,
        logger,
        locale,
        existingThread.userId,
      );
      if (!publicAccess.success) {
        return publicAccess;
      }

      const canUpdate = isRename ? canRenameThread : canUpdateThread;
      if (!(await canUpdate(user, existingThread, folder, logger, locale))) {
        return withRouteFailureSource(
          fail({
            message: t("patch.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "chat-thread-update-forbidden",
        );
      }

      const updatesDefaults =
        data.defaultModel !== undefined ||
        data.defaultSkill !== undefined ||
        data.defaultFavoriteId !== undefined;
      if (updatesDefaults && !ownsComposerSelection(user, existingThread)) {
        return withRouteFailureSource(
          fail({
            message: t("patch.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "chat-thread-composer-selection-forbidden",
        );
      }

      const selectionOnly =
        updatesDefaults &&
        Object.keys(data).every(
          (key) =>
            key === "rootFolderId" ||
            key === "defaultModel" ||
            key === "defaultSkill" ||
            key === "defaultFavoriteId",
        );
      if (selectionOnly) {
        // The root routes the request. A picker save must never move a thread
        // that another client already moved.
        data = { ...data, rootFolderId: existingThread.rootFolderId };
      }
      if (updatesDefaults) {
        // A pick that names no slot (an older page, a peer's update) leaves
        // none: the one stored with the previous skill must not stay behind.
        data = {
          ...data,
          defaultFavoriteId: await storableSlotId(
            data.defaultFavoriteId ?? null,
            user,
          ),
        };
      }

      // Guard against empty updates (Drizzle throws "No values to set" if data is empty)
      if (Object.keys(data).length === 0) {
        logger.warn("Empty update request", {
          threadId,
          userId: user.id,
          leadId: user.leadId,
          isPublic: user.isPublic,
          rootFolderId: existingThread.rootFolderId,
        });
        return success({ updatedAt: existingThread.updatedAt });
      }

      const targetFolderId =
        data.folderId === undefined ? existingThread.folderId : data.folderId;
      const targetPublicAccess = await requirePublicFolderConsent(
        data.rootFolderId === existingThread.rootFolderId
          ? undefined
          : data.rootFolderId,
        user,
        logger,
        locale,
      );
      if (!targetPublicAccess.success) {
        return targetPublicAccess;
      }

      const changesPlacement =
        data.rootFolderId !== existingThread.rootFolderId ||
        data.folderId !== undefined;
      if (
        !changesPlacement &&
        Object.keys(data).every((key) => key === "rootFolderId")
      ) {
        return success({ updatedAt: existingThread.updatedAt });
      }
      if (changesPlacement) {
        const placement = await ThreadsRepository.validatePublicPlacement(
          data.rootFolderId,
          targetFolderId,
          locale,
        );
        if (!placement.success) {
          return placement;
        }
      }

      // Title ownership (see chatThreads.titleSetByUser). Relayed: the
      // applier already reduced the wire value to what this copy may take.
      // A model (AI/cron) never sets the flag and may not retitle a title the
      // user chose; a UI/CLI/MCP title edit marks it as the user's.
      const modelCaller =
        platform === Platform.AI || platform === Platform.CRON;
      if (
        !relayed &&
        modelCaller &&
        existingThread.titleSetByUser &&
        data.title !== undefined &&
        data.title !== existingThread.title
      ) {
        return fail({
          message: t("patch.errors.conflict.titleSetByUser"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const titleSetByUser = relayed
        ? data.titleSetByUser
        : modelCaller
          ? undefined
          : (data.titleSetByUser ??
            (data.title !== undefined ? true : undefined));

      // Update the thread (user ownership already verified)
      const [updatedThread] = await db
        .update(chatThreads)
        .set(
          selectionOnly
            ? {
                defaultModel: data.defaultModel,
                defaultSkill: data.defaultSkill,
                defaultFavoriteId: data.defaultFavoriteId,
                updatedAt: new Date(),
              }
            : {
                ...data,
                // Write the same root/folder pair that passed validation.
                // Metadata updates must not restore a concurrently moved root.
                rootFolderId: changesPlacement ? data.rootFolderId : undefined,
                folderId: changesPlacement ? targetFolderId : undefined,
                titleSetByUser,
                ...(updatesDefaults && { updatedAt: new Date() }),
              },
        )
        .where(
          and(
            eq(chatThreads.id, threadId),
            changesPlacement
              ? eq(chatThreads.rootFolderId, existingThread.rootFolderId)
              : undefined,
            changesPlacement
              ? existingThread.folderId === null
                ? isNull(chatThreads.folderId)
                : eq(chatThreads.folderId, existingThread.folderId)
              : undefined,
          ),
        )
        .returning();

      if (!updatedThread) {
        return fail({
          message: t("patch.errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      if (
        existingThread.rootFolderId === DefaultFolderId.SHARED &&
        updatedThread.rootFolderId !== DefaultFolderId.SHARED
      ) {
        await switchOffShareLinks(updatedThread.id);
      }

      logger.debug("Thread updated successfully", {
        threadId: updatedThread.id,
      });

      // This op owns its `thread-updated` event: the edits the user submitted
      // (requestFields) + updatedAt. The client onEvent merges them into the
      // sidebar list cache; cross-instance (remoteEvent) the peer re-applies the
      // update. Suppressed when applying a relayed edit (avoids re-relay ping-pong).
      if (!relayed) {
        createEndpointEmitter(threadsByIdDefinitions.PATCH, logger, user, {
          urlPathParams: { threadId: updatedThread.id },
        })("thread-updated", {
          requestData: {
            title: updatedThread.title,
            folderId: updatedThread.folderId,
            status: updatedThread.status,
            rootFolderId: updatedThread.rootFolderId,
            titleSetByUser: updatedThread.titleSetByUser,
            defaultModel: data.defaultModel,
            defaultSkill: data.defaultSkill,
          },
          responseData: {
            updatedAt: updatedThread.updatedAt,
          },
        });
      }
      if (updatedThread.rootFolderId) {
        const threadUpdatedItem = {
          id: updatedThread.id,
          title: updatedThread.title,
          folderId: updatedThread.folderId,
          status: updatedThread.status,
          description: updatedThread.description,
          rootFolderId: updatedThread.rootFolderId,
          updatedAt: updatedThread.updatedAt,
        };
        // Target the channel of the folder the thread NOW lives in so a viewer
        // of that (possibly nested) level receives the update live.
        createFolderContentsEmitter(logger, user, updatedThread.rootFolderId, {
          subFolderId: updatedThread.folderId,
        })("thread-updated", {
          responseData: { items: [threadUpdatedItem] },
        });
        // A MOVE also notifies the folder the thread LEFT — its viewers' caches
        // still hold the item; the client onEvent drops it there (folderId no
        // longer matches that level).
        if (existingThread.folderId !== updatedThread.folderId) {
          createFolderContentsEmitter(
            logger,
            user,
            existingThread.rootFolderId,
            {
              subFolderId: existingThread.folderId,
            },
          )("thread-updated", {
            responseData: { items: [threadUpdatedItem] },
          });
        }
      }

      return success({
        updatedAt: updatedThread.updatedAt,
      });
    } catch (error) {
      logger.error("Error updating thread", {
        ...databaseFailureDiagnostics(parseError(error)),
        threadId,
        targetFolder:
          data.folderId === null
            ? "root"
            : data.folderId === undefined
              ? "unchanged"
              : "subfolder",
        targetRoot: data.rootFolderId,
        relayed,
      });
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Delete thread
   */
  static async deleteThread(
    threadId: string,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    relayed: boolean,
  ): Promise<ResponseType<ThreadDeleteResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      logger.debug("Deleting thread", {
        threadId,
        userId: user.id,
        isPublic: user.isPublic,
      });

      // Public users cannot delete threads
      if (user.isPublic) {
        return fail({
          message: t("delete.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Get thread without user filter to allow permission check
      const [existingThread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);

      if (!existingThread) {
        return withRouteFailureSource(
          fail({
            message: t("delete.errors.notFound.detail", { threadId }),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "chat-thread-not-found",
        );
      }

      // Get folder for permission check (needed for moderator checks)
      let folder = null;
      if (existingThread.folderId) {
        [folder] = await db
          .select()
          .from(chatFolders)
          .where(eq(chatFolders.id, existingThread.folderId))
          .limit(1);
      }

      // Get all folders for recursive moderator check
      const allFoldersArray = await db.select().from(chatFolders);
      const allFolders = Object.fromEntries(
        allFoldersArray.map((f) => [f.id, f]),
      );

      // Use permission system to check delete access
      const publicAccess = await requirePublicFolderConsent(
        existingThread.rootFolderId,
        user,
        logger,
        locale,
        existingThread.userId,
      );
      if (!publicAccess.success) {
        return publicAccess;
      }

      const canDelete = await canDeleteThread(
        user,
        existingThread,
        logger,
        locale,
        folder,
        allFolders,
      );

      if (!canDelete) {
        return withRouteFailureSource(
          fail({
            message: t("delete.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "chat-thread-delete-forbidden",
        );
      }

      // Collect message ids BEFORE the cascade delete — materialized cortex
      // index rows for /searches and /gens embed the messageId (not threadId),
      // so we need them to clean up those mounts after the thread is gone.
      const { chatMessages } = await import("../../db");
      const threadMessageIds = (
        await db
          .select({ id: chatMessages.id })
          .from(chatMessages)
          .where(eq(chatMessages.threadId, threadId))
      ).map((m) => m.id);

      // Delete the thread (cascade will handle messages). Its stored files
      // are queued and tombstoned in the same transaction, then purged once
      // the delete committed (storage-purge cron retries any failure).
      const { deletedThread, purgeJobId } = await db.transaction(async (tx) => {
        const [row] = await tx
          .delete(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .returning();
        return {
          deletedThread: row,
          purgeJobId: row ? await recordThreadDeletion(tx, [row.id]) : null,
        };
      });
      if (!deletedThread) {
        return withRouteFailureSource(
          fail({
            message: t("delete.errors.notFound.detail", { threadId }),
            errorType: ErrorResponseTypes.NOT_FOUND,
          }),
          "handler-result",
          "chat-thread-not-found",
        );
      }
      // Stop queued speech in viewers of this thread as soon as the delete
      // commits. The stream may have already finished by the time they delete.
      const { createMessagesEmitter } = await import("./messages/emitter");
      const emitMessages = createMessagesEmitter(
        logger,
        user,
        { threadId, rootFolderId: deletedThread.rootFolderId },
        { fanOut: false },
      );
      emitMessages("thread-deleted", {});
      purgeDeletedThreadFiles(purgeJobId, logger);

      logger.debug("Thread deleted successfully", { threadId });

      // A stream still running on this thread must stop: every later write
      // would be dropped, yet the loop kept calling (and billing) tools - one
      // deleted thread kept a stream looping tools for six minutes. Deliver a
      // cancel on the thread's control channel (reaches the stream in whatever
      // process runs it). Fire-and-forget: no live stream means no reactor.
      if (deletedThread.streamingState !== ThreadStreamingState.IDLE) {
        const cancelStartedAt = performance.now();
        let cancellationEvidence: StreamingDeleteCancellationEvidence;
        try {
          const { deliverStreamCancel } =
            await import("../../../ai-stream/cancel/cancel-signal");
          const cancellation = deliverStreamCancel(threadId, user, logger);
          cancellationEvidence = {
            delivery: "dispatched",
            localRunFound: cancellation.run !== null,
            localRunMatchesDeletedRun:
              cancellation.run?.runId === deletedThread.streamingRunId,
            localRunAbortedNow: cancellation.abortedNow,
          };
          logger.info("[thread-delete] Stream cancellation dispatched", {
            threadId,
            runId: deletedThread.streamingRunId,
            ...cancellationEvidence,
          });
        } catch (cancelError) {
          const parsed = parseError(cancelError);
          cancellationEvidence = {
            delivery: "failed",
            errorType: parsed.name,
          };
          logger.warn("[thread-delete] stream cancel delivery failed", {
            threadId,
            error: parsed.message,
          });
        }
        // Confirmation record for the stream's "[MessageDbWriter] Thread row
        // missing" warnings: THIS was a real delete action (user or relayed),
        // not a wrong id / sync bug.
        const cleanDelete = isCleanStreamingThreadDelete({
          relayed,
          streamingState: deletedThread.streamingState,
          hasLoopInstance: deletedThread.loopInstanceId !== null,
          streamingRunId: deletedThread.streamingRunId,
          cancellationEvidence,
        });
        const logDeleteWhileStreaming = cleanDelete
          ? logger.info.bind(logger)
          : logger.warn.bind(logger);
        logDeleteWhileStreaming(
          cleanDelete
            ? OperationalOutcome.STREAMING_THREAD_DELETED
            : "[thread-delete] Thread deleted while streaming",
          {
            threadId,
            deletedBy: user.isPublic ? null : user.id,
            ownerUserId: deletedThread.userId,
            streamingState: deletedThread.streamingState,
            runId: deletedThread.streamingRunId,
            rootFolderId: deletedThread.rootFolderId,
            relayed,
            refusalDetail: {
              deletedMessageCount: threadMessageIds.length,
              deleteHadStreamingOwner: deletedThread.streamingRunId !== null,
              hasStoragePurgeJob: purgeJobId !== null,
              hasLoopInstance: deletedThread.loopInstanceId !== null,
              cancellationElapsedMs: Math.round(
                performance.now() - cancelStartedAt,
              ),
              ...cancellationEvidence,
            },
          },
        );
        // Active viewers may unsubscribe as soon as the thread disappears.
        // Complete their cancel on the original channel before emitting deletion.
        emitMessages("stream-finished", {
          responseData: { streamingState: ThreadStreamingState.IDLE },
        });
      }

      // Emit WS events so all open tabs remove the thread from their lists immediately
      // This op owns its `thread-deleted` event: the rootFolderId bucket
      // (requestFields); the thread id rides on urlPathParams. The client onEvent
      // removes it from the sidebar list cache; cross-instance (remoteEvent) the
      // peer re-applies the delete. Suppressed when applying a relayed delete.
      if (!relayed && deletedThread.rootFolderId) {
        createEndpointEmitter(threadsByIdDefinitions.DELETE, logger, user, {
          urlPathParams: { threadId },
        })("thread-deleted", {
          requestData: { rootFolderId: deletedThread.rootFolderId },
        });
      }
      if (deletedThread.rootFolderId) {
        // Target the channel of the folder the thread lived in: a nested
        // folder's viewers are on a different channel than the root view
        // (see createFolderContentsEmitter), so a root-only emit left a
        // deleted subfolder thread in other tabs' sidebars.
        const emitFolderContents = createFolderContentsEmitter(
          logger,
          user,
          deletedThread.rootFolderId,
          { subFolderId: deletedThread.folderId },
        );
        emitFolderContents("thread-deleted", {
          responseData: { items: [{ id: threadId }] },
        });
      }

      return success({
        userId: deletedThread.userId,
        title: deletedThread.title,
        rootFolderId: deletedThread.rootFolderId,
        folderId: deletedThread.folderId,
        status: deletedThread.status,
        description: deletedThread.description,
        createdAt: deletedThread.createdAt,
        updatedAt: deletedThread.updatedAt,
      });
    } catch (error) {
      logger.error("Error deleting thread", parseError(error));
      return fail({
        message: t("delete.errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Cross-instance applier for `thread-updated`: re-run the update on this
   * instance with the relayed edits. Reuses updateThread with relayed: true so the
   * event is not relayed back. The thread id rides on the event's urlPathParams.
   *
   * Note: requestData is typed via the endpoint's EventRequestPayloads which resolves
   * from threadsByIdPatchEvents requestFields: title?, folderId?, status?, rootFolderId.
   * We parse it through the PATCH request schema to produce a properly typed payload.
   */
  static async applyRemoteThreadUpdate(
    props: RemoteEventHandlerProps<
      typeof threadsByIdDefinitions.PATCH,
      "thread-updated"
    >,
  ): Promise<void> {
    const { urlPathParams, user, logger } = props;
    // Parse the relayed request data through the PATCH schema so we get a
    // ThreadPatchRequestOutput with all optional fields correctly typed.
    const parsed = threadsByIdDefinitions.PATCH.requestSchema.safeParse(
      props.requestData,
    );
    if (!parsed.success) {
      logger.error("Failed to parse relayed thread-updated request data", {
        error: parsed.error.message,
      });
      return;
    }
    // NO payload: everything comes from regular fields + columns.
    //  - Ownership: the receiver's OWN origin_instance_id column (NULL = ours)
    //    + the bridge wire's sender label for brand-new mirrors.
    //  - Placement: folderId is the SAME id on every instance (folders sync
    //    by id) — apply it on foreign mirrors when the folder exists locally;
    //    own threads never take placement from the wire.
    const userId = "id" in user ? user.id : null;
    const [existingThread] = await db
      .select({
        id: chatThreads.id,
        userId: chatThreads.userId,
        rootFolderId: chatThreads.rootFolderId,
        originInstanceId: chatThreads.originInstanceId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, urlPathParams.threadId))
      .limit(1);
    // Ownership guard: the peer controls the thread id — a relayed update may
    // only ever touch the authenticated user's own thread (never rely on
    // role-based permissions for relayed writes).
    if (!userId || (existingThread && existingThread.userId !== userId)) {
      logger.warn(
        "[threads/[threadId]] thread-updated: thread not owned by user — dropped",
        {
          userId,
          threadId: urlPathParams.threadId,
        },
      );
      return;
    }
    const acceptsDefaults =
      !existingThread ||
      existingThread.originInstanceId === props.originInstanceId;
    let data: typeof parsed.data = {
      ...parsed.data,
      // A peer may set defaults on its mirrors, never on a thread this
      // instance owns (including a named or scheduled run).
      defaultModel: acceptsDefaults ? parsed.data.defaultModel : undefined,
      defaultSkill: acceptsDefaults ? parsed.data.defaultSkill : undefined,
      // Saved slots are rows of one instance: a peer's id means nothing here.
      defaultFavoriteId: undefined,
      folderId: undefined,
      rootFolderId: existingThread?.rootFolderId ?? parsed.data.rootFolderId,
      // Mirrors take the owner's flag verbatim. On our OWN thread a peer may
      // only mark the title as user-chosen, never clear it (no automatic
      // clearing: a stale executor copy must not unlock the user's title).
      titleSetByUser:
        existingThread &&
        existingThread.originInstanceId === null &&
        parsed.data.titleSetByUser === false
          ? undefined
          : parsed.data.titleSetByUser,
    };
    const wireFolderExists = async (): Promise<boolean> => {
      if (!parsed.data.folderId) {
        return false;
      }
      // PUSH-ONLY convergence: no waiting. The sender ships folder-created
      // before thread-updated on the same socket (ordered on the WS leg);
      // when a leg reorders them, the NEXT push re-attempts placement — the
      // sender re-sends chain + thread-updated at every turn end.
      // Scoped to the caller's own folders: a wire folder id pointing at
      // anyone else's folder is never used for placement.
      const [folderRow] = await db
        .select({ id: chatFolders.id })
        .from(chatFolders)
        .where(
          and(
            eq(chatFolders.id, parsed.data.folderId),
            eq(chatFolders.userId, userId),
          ),
        )
        .limit(1);
      return Boolean(folderRow);
    };
    if (userId && existingThread) {
      // Ownership is the COLUMN, nothing else. A REMOTE-rooted thread with
      // origin NULL is OUR OWN Remote-tab thread — a mirror-back from its
      // executor must never stamp it foreign or re-place it.
      const isForeignMirror = existingThread.originInstanceId !== null;
      if (isForeignMirror && (await wireFolderExists())) {
        data = { ...data, folderId: parsed.data.folderId };
      }
    } else if (userId && !existingThread) {
      // Brand-new mirror: the sender IS the origin for a first-contact
      // thread-updated. Place by the wire folderId when the (same-id) folder
      // already synced; fall back to the scaffold (REMOTE/<origin>/private|
      // background) so the thread always lands in the correct instance subtree
      // rather than at the REMOTE root — folder events / pull heal the precise
      // sub-folder placement on the next exchange.
      const placeable = await wireFolderExists();
      let mirrorFolderId: string | null = placeable
        ? (parsed.data.folderId ?? null)
        : null;
      if (mirrorFolderId === null && props.originInstanceId) {
        const { resolveScaffoldFolderId } = await import("../sync-provider");
        const senderRootFolderId =
          parsed.data.rootFolderId ?? DefaultFolderId.PRIVATE;
        mirrorFolderId = await resolveScaffoldFolderId(
          userId,
          props.originInstanceId,
          senderRootFolderId,
        );
      }
      const [createdMirror] = await db
        .insert(chatThreads)
        .values({
          id: urlPathParams.threadId,
          userId,
          rootFolderId: DefaultFolderId.REMOTE,
          folderId: mirrorFolderId,
          title: parsed.data.title ?? "",
          titleSetByUser: parsed.data.titleSetByUser ?? false,
          status: parsed.data.status ?? undefined,
          originInstanceId: props.originInstanceId,
        })
        .onConflictDoNothing()
        .returning({ id: chatThreads.id });
      data = {
        ...data,
        rootFolderId: DefaultFolderId.REMOTE,
        ...(mirrorFolderId !== null && { folderId: mirrorFolderId }),
      };
      if (createdMirror) {
        // Live sidebar add: the mirror thread must appear in open UIs the
        // moment it materializes — not only after a refresh.
        const now = new Date();
        createFolderContentsEmitter(
          logger,
          user,
          DefaultFolderId.REMOTE,
        )("thread-created", {
          responseData: {
            items: [
              {
                id: urlPathParams.threadId,
                type: "thread" as const,
                title: parsed.data.title ?? "",
                rootFolderId: DefaultFolderId.REMOTE,
                folderId: mirrorFolderId,
                status: parsed.data.status ?? ThreadStatus.ACTIVE,
                streamingState: ThreadStreamingState.IDLE,
                createdAt: now,
                updatedAt: now,
              },
            ],
          },
        });
      }
    }
    const result = await this.updateThread(
      data,
      urlPathParams.threadId,
      user,
      defaultLocale,
      logger,
      true,
      Platform.AI,
    );
    if (!result.success) {
      logger.error("Failed to apply remote thread update", {
        message: result.message,
      });
      return;
    }
    // Re-emit on the PATCH channel (fanOut: false) so local WS subscribers on
    // this instance fire their onEvent and update the threads list cache.
    createEndpointEmitter(threadsByIdDefinitions.PATCH, logger, user, {
      urlPathParams: { threadId: urlPathParams.threadId },
      fanOut: false,
    })("thread-updated", {
      requestData: props.requestData,
      responseData: result.data,
    });
  }

  /**
   * Cross-instance applier for `thread-deleted`: re-run the delete on this
   * instance. Reuses deleteThread with relayed: true. The id rides on urlPathParams.
   */
  static async applyRemoteThreadDelete({
    urlPathParams,
    user,
    logger,
    requestData,
  }: RemoteEventHandlerProps<
    typeof threadsByIdDefinitions.DELETE,
    "thread-deleted"
  >): Promise<void> {
    // Ownership guard: only the authenticated user's own thread may be deleted
    // by a relayed event (no role-based override for peers).
    const userId = user.isPublic ? null : user.id;
    const [target] = await db
      .select({ userId: chatThreads.userId })
      .from(chatThreads)
      .where(eq(chatThreads.id, urlPathParams.threadId))
      .limit(1);
    if (!userId || !target || target.userId !== userId) {
      logger.warn(
        "[threads/[threadId]] thread-deleted: thread not owned by user — dropped",
        {
          userId,
          threadId: urlPathParams.threadId,
        },
      );
      return;
    }
    const result = await this.deleteThread(
      urlPathParams.threadId,
      user,
      defaultLocale,
      logger,
      true,
    );
    if (!result.success) {
      logger.error("Failed to apply remote thread delete", {
        message: result.message,
      });
      return;
    }
    // Re-emit on the DELETE channel (fanOut: false) so local WS subscribers on
    // this instance fire their onEvent and remove the thread from the list cache.
    createEndpointEmitter(threadsByIdDefinitions.DELETE, logger, user, {
      urlPathParams: { threadId: urlPathParams.threadId },
      fanOut: false,
    })("thread-deleted", {
      requestData,
    });
  }
}

// Type for native repository type checking
export type ThreadByIdRepositoryType = Pick<
  typeof ThreadByIdRepository,
  keyof typeof ThreadByIdRepository
>;
