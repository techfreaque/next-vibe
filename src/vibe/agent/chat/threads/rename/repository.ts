/**
 * Thread Rename Repository
 * Updates the title and/or preview of a chat thread.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { trackBackgroundWork } from "next-vibe/core/utils/background-work";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointEmitter } from "next-vibe/realtime/core/emitter";

import { chatFolders, chatThreads } from "../../db";
import { createFolderContentsEmitter } from "../../folder-contents/[rootFolderId]/emitter";
import { canRenameThread } from "../../permissions/permissions";
import { requirePublicFolderConsent } from "../../permissions/public-access";
import threadsByIdDefinitions from "../[threadId]/definition";
import type {
  ThreadRenameRequestOutput,
  ThreadRenameResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { recordIncognitoRename } from "./incognito-title-cache";

export class ThreadRenameRepository {
  static async renameThread(
    data: ThreadRenameRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    toolExecutionContext: ToolExecutionContext,
    platform: Platform,
  ): Promise<ResponseType<ThreadRenameResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { title, description, userRequested } = data;
      // Nothing to change is a no-op, not a failure: the caller reads the
      // current title back (prod 12-19 5VYJha7Y: models sent rename-thread
      // with neither a title nor a preview text).
      const nothingToChange = title === undefined && description === undefined;

      // The thread comes from the active conversation's stream context (AI
      // turns) or explicit caller input (CLI/MCP/web — the definition's
      // serverDefault copies toolExecutionContext.threadId into data). Required.
      const threadId = data.threadId ?? toolExecutionContext.threadId;
      if (!threadId) {
        return fail({
          message: t("patch.errors.validation.noActiveThread"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      const unchanged = (
        current: string | null | undefined,
        preview: string | null = null,
        updatedAt: Date = new Date(),
      ): ResponseType<ThreadRenameResponseOutput> =>
        success({
          updatedThreadId: threadId,
          updatedTitle: current ?? "",
          updatedPreview: preview,
          updatedAt,
          note: current
            ? t("patch.unchanged.kept", { title: current })
            : t("patch.unchanged.untitled"),
        });

      const rootFolderId = toolExecutionContext.rootFolderId;

      logger.debug("Renaming thread", {
        threadId,
        rootFolderId,
        userId: user.id,
        isPublic: user.isPublic,
      });

      // ── Incognito: storage is FRONTEND-ONLY ──────────────────────────────
      // Incognito threads never touch the server DB (nothing leaves the
      // browser by design), so there is no row to read, permission-check, or
      // write. Rename is purely a client-side title change: skip the DB
      // entirely and emit the same `thread-updated` event so the sidebar's
      // onEvent handler updates its localStorage-backed list optimistically.
      if (rootFolderId === DefaultFolderId.INCOGNITO) {
        if (nothingToChange) {
          return unchanged(
            threadId === toolExecutionContext.threadId
              ? toolExecutionContext.incognitoThreadTitle
              : undefined,
          );
        }
        const updatedTitle =
          title ??
          (threadId === toolExecutionContext.threadId
            ? toolExecutionContext.incognitoThreadTitle
            : undefined);
        if (updatedTitle === undefined) {
          // The browser keeps an incognito title; without one sent with
          // the turn (a new conversation) only a title can be set. The
          // model reads exactly what to send (prod 12-19 5VYJha7Y: it got
          // the field's label "New title for the thread").
          return fail({
            message: t("patch.errors.validation.titleRequired"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }
        const now = new Date();
        // Record in-process so the mid-loop system-prompt refresh sees the
        // new title (there is no DB row it could re-read).
        recordIncognitoRename(
          toolExecutionContext.streamRunId,
          threadId,
          updatedTitle,
          description ?? null,
        );
        if (threadId === toolExecutionContext.threadId) {
          toolExecutionContext.incognitoThreadTitle = updatedTitle;
        }
        emitThreadRenamed({
          logger,
          user,
          threadId,
          title: updatedTitle,
          description: description ?? null,
          folderId: null,
          status: null,
          rootFolderId: DefaultFolderId.INCOGNITO,
          updatedAt: now,
        });
        return success({
          updatedThreadId: threadId,
          updatedTitle,
          updatedPreview: description ?? null,
          updatedAt: now,
        });
      }

      // Fetch thread for permission check (and to recover the folder when the
      // stream context didn't carry one — the thread row owns its rootFolderId).
      const [existingThread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);

      if (!existingThread) {
        return fail({
          message: t("patch.errors.notFound.detail", { threadId }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // A thread whose folder resolves to incognito must never have a DB row
      // (frontend-only) — if the context lied, honour the DB reality below.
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

      if (existingThread.rootFolderId === DefaultFolderId.INCOGNITO) {
        if (nothingToChange) {
          return unchanged(existingThread.title);
        }
        const updatedTitle = title ?? existingThread.title;
        const now = new Date();
        recordIncognitoRename(
          toolExecutionContext.streamRunId,
          threadId,
          updatedTitle,
          description ?? null,
        );
        emitThreadRenamed({
          logger,
          user,
          threadId,
          title: updatedTitle,
          description: description ?? null,
          folderId: null,
          status: null,
          rootFolderId: DefaultFolderId.INCOGNITO,
          updatedAt: now,
        });
        return success({
          updatedThreadId: threadId,
          updatedTitle,
          updatedPreview: description ?? null,
          updatedAt: now,
        });
      }

      // Fetch folder if thread is in one (needed for permission check)
      let folder: typeof chatFolders.$inferSelect | null = null;
      if (existingThread.folderId) {
        const [folderResult] = await db
          .select()
          .from(chatFolders)
          .where(eq(chatFolders.id, existingThread.folderId))
          .limit(1);
        folder = folderResult ?? null;
      }

      if (
        !(await canRenameThread(user, existingThread, folder, logger, locale))
      ) {
        return fail({
          message: t("patch.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (nothingToChange) {
        return unchanged(
          existingThread.title,
          existingThread.description,
          existingThread.updatedAt,
        );
      }

      // Title ownership: a UI/CLI/MCP rename is the user's own action; a model
      // rename counts only when the user asked for it (userRequested). A model
      // rename of a user-chosen title is refused so the next topic step can
      // not overwrite it (prod 2026-12-18: 13 renames of one titled thread).
      const titleChange = title !== undefined && title !== existingThread.title;
      const byUser =
        (platform !== Platform.AI && platform !== Platform.CRON) ||
        userRequested === true;
      if (titleChange && existingThread.titleSetByUser && !byUser) {
        logger.debug("Model rename of a user-chosen title refused", {
          threadId,
        });
        return fail({
          message: t("patch.errors.conflict.titleSetByUser"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const titleSetByUser =
        existingThread.titleSetByUser || (title !== undefined && byUser);

      const [updatedThread] = await db
        .update(chatThreads)
        .set({ title, description, titleSetByUser })
        .where(eq(chatThreads.id, threadId))
        .returning();

      logger.debug("Thread renamed successfully", {
        threadId: updatedThread.id,
      });

      // Emit the thread-update event(s) so the sidebar + folder-contents caches
      // update. Same event the incognito path emits — one code path for both.
      emitThreadRenamed({
        logger,
        user,
        threadId: updatedThread.id,
        title: updatedThread.title,
        description: updatedThread.description,
        folderId: updatedThread.folderId,
        status: updatedThread.status,
        rootFolderId: updatedThread.rootFolderId,
        updatedAt: updatedThread.updatedAt,
        titleSetByUser: updatedThread.titleSetByUser,
      });

      if (!user.isPublic) {
        trackBackgroundWork(
          import("../../../ai-stream/repository/core/db-writer/embedding-sync")
            .then(({ syncThreadEmbedding }) =>
              syncThreadEmbedding(
                updatedThread.id,
                toolExecutionContext,
                logger,
              ),
            )
            .catch((error: Error) => {
              logger.error(
                "Chat search row could not be written after a rename",
                databaseFailureDiagnostics(error),
              );
            }),
        );
      }

      return success({
        updatedThreadId: updatedThread.id,
        updatedTitle: updatedThread.title,
        updatedPreview: updatedThread.description,
        updatedAt: updatedThread.updatedAt,
      });
    } catch (error) {
      logger.error("Error renaming thread", parseError(error));
      return fail({
        message: t("patch.errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/**
 * Emit the thread rename as a `thread-updated` event on the [threadId] PATCH
 * channel AND (when the thread has a root folder) the folder-contents channel.
 * The client onEvent handlers merge the changed fields into their caches —
 * localStorage-backed for incognito, server-cache for persisted threads — so the
 * sidebar updates optimistically either way. One emit path for both.
 */
function emitThreadRenamed(args: {
  logger: EndpointLogger;
  user: JwtPayloadType;
  threadId: string;
  title: string;
  description: string | null;
  folderId: string | null;
  status: (typeof chatThreads.$inferSelect)["status"] | null;
  rootFolderId: DefaultFolderId;
  updatedAt: Date;
  /** Persisted threads only: rides the relay so mirrors keep the owner's flag. */
  titleSetByUser?: boolean;
}): void {
  const {
    logger,
    user,
    threadId,
    title,
    description,
    folderId,
    status,
    rootFolderId,
    updatedAt,
    titleSetByUser,
  } = args;

  createEndpointEmitter(threadsByIdDefinitions.PATCH, logger, user, {
    urlPathParams: { threadId },
  })("thread-updated", {
    requestData: {
      title,
      description,
      folderId,
      status: status ?? undefined,
      rootFolderId,
      titleSetByUser,
    },
    responseData: {
      updatedAt,
    },
  });

  {
    // Target the thread's own folder channel (folderId) so a nested-folder
    // viewer receives the rename — the root view's channel would miss it.
    const emitFolderContents = createFolderContentsEmitter(
      logger,
      user,
      rootFolderId,
      { subFolderId: folderId },
    );
    emitFolderContents("thread-updated", {
      responseData: {
        items: [
          {
            id: threadId,
            title,
            folderId,
            status,
            description,
            rootFolderId,
            updatedAt,
          },
        ],
      },
    });
  }
}
