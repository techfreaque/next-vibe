import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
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
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { requirePublicFolderConsent } from "../../permissions/public-access";
import { messagePageBoundary } from "../[threadId]/messages/page-cursor";
import { canReadThread, hidesThread } from "../[threadId]/read-access";
import { THREAD_MEDIA_MAX_LIMIT, THREAD_MEDIA_PAGE_SIZE } from "./constants";
import type {
  ThreadMediaItem,
  ThreadMediaRequest,
  ThreadMediaResponse,
} from "./definition";
import type { ThreadMediaT } from "./i18n";
import { readThreadMediaItem } from "./items";
import { threadMediaSubscription } from "./list-invalidation";

export class ThreadMediaRepository {
  static async list(
    data: ThreadMediaRequest,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: ThreadMediaT,
  ): Promise<ResponseType<ThreadMediaResponse>> {
    const { threadId, type, limit = THREAD_MEDIA_PAGE_SIZE, cursor } = data;
    if (!threadId) {
      return fail({
        message: t("validation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (data.rootFolderId === DefaultFolderId.INCOGNITO) {
      return withRouteFailureSource(
        fail({
          message: t("forbidden"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "thread-media-incognito",
      );
    }

    try {
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1);
      if (!thread) {
        return fail({
          message: t("notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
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

      const isIncognito = thread.rootFolderId === DefaultFolderId.INCOGNITO;
      if (isIncognito || !(await canReadThread(thread, user, logger, locale))) {
        return withRouteFailureSource(
          hidesThread(thread, user)
            ? fail({
                message: t("notFound"),
                errorType: ErrorResponseTypes.NOT_FOUND,
              })
            : fail({
                message: t("forbidden"),
                errorType: ErrorResponseTypes.FORBIDDEN,
              }),
          "handler-result",
          isIncognito ? "thread-media-incognito" : "thread-media-access-denied",
        );
      }

      // Old rows may contain partial, failed or deleted results. Scan only
      // candidate rows in bounded batches until the filtered page is full.
      const items: ThreadMediaItem[] = [];
      const collectionSubscription = threadMediaSubscription(
        thread,
        logger,
        user.isPublic ? user.leadId : user.id,
      );
      let scanCursor = cursor;
      do {
        const rows = await db
          .select({
            id: chatMessages.id,
            role: chatMessages.role,
            model: chatMessages.model,
            metadata: chatMessages.metadata,
            createdAt: chatMessages.createdAt,
          })
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.threadId, threadId),
              messagePageBoundary(threadId, scanCursor, "before"),
              sql`(
              ${chatMessages.role} = ${ChatMessageRole.ASSISTANT}
                AND ${chatMessages.metadata}->'generatedMedia'->>'url' IS NOT NULL
              OR ${chatMessages.role} = ${ChatMessageRole.TOOL} AND (
                ${chatMessages.metadata}->'toolCall'->'result' ?| array['imageUrl', 'videoUrl', 'audioUrl']
                OR ${chatMessages.metadata}->'toolCall'->'result'->'result' ?| array['imageUrl', 'videoUrl', 'audioUrl']
              )
            )`,
            ),
          )
          .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
          .limit(THREAD_MEDIA_MAX_LIMIT + 1);
        for (const row of rows) {
          const item = readThreadMediaItem(row);
          if (item && (!type || item.type === type)) {
            items.push(item);
            if (items.length > limit) {
              return success({
                items: items.slice(0, limit),
                nextCursor: items[limit - 1]?.messageId ?? null,
                collectionSubscription,
              });
            }
          }
        }
        scanCursor =
          rows.length > THREAD_MEDIA_MAX_LIMIT ? rows.at(-1)?.id : undefined;
      } while (scanCursor);

      return success({ items, nextCursor: null, collectionSubscription });
    } catch (error) {
      logger.error("Failed to list generated thread media", parseError(error));
      return fail({
        message: t("server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
