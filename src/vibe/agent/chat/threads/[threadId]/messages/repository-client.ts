/**
 * Messages Client Repository
 * Client-side operations for messages using localStorage (incognito mode)
 * Mirrors server repository structure but runs in browser
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { ThreadStreamingState } from "../../../enum";
import {
  createIncognitoMessage,
  getMessagesForThread,
  isStoredChatUnreadable,
  openStoredChat,
} from "../../../incognito/storage";
import signedUrls, {
  MAX_INCOGNITO_VIDEO_RECOVERY_MESSAGES,
} from "../../files/signed-urls/definition";
import type {
  MessageCreateRequestOutput,
  MessageCreateResponseOutput,
  MessageListResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  markOlderHistory,
  type MessagePageRequest,
  messagePageSize,
  pageLocalMessages,
} from "./pagination";

/**
 * Chat Messages Client Repository
 * Mirrors MessagesRepository but uses localStorage for incognito mode
 */
export class ChatMessagesRepositoryClient {
  /**
   * List messages for a thread (mirrors server listMessages)
   */
  static async listMessages(
    threadId: string,
    data: MessagePageRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
    user?: JwtPayloadType,
  ): Promise<ResponseType<MessageListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      if (user && z.uuid().safeParse(threadId).success) {
        // Text and media open together, also under a new guest id.
        await openStoredChat(threadId, user.leadId, logger, async (passes) => {
          const result = await apiClient.mutate(
            signedUrls.POST,
            logger,
            user,
            { paths: [], openIncognitoChat: { threadId, passes } },
            undefined,
            locale,
          );
          return result.success ? (result.data.chatPasses ?? null) : null;
        });
      }
      const messages = await getMessagesForThread(
        threadId,
        logger,
        user && z.uuid().safeParse(threadId).success
          ? async (
              messageIds,
            ): Promise<Array<{ messageId: string; videoUrl: string }>> => {
              const validIds = messageIds.filter(
                (id) => z.uuid().safeParse(id).success,
              );
              const recovered: Array<{ messageId: string; videoUrl: string }> =
                [];
              for (
                let offset = 0;
                offset < validIds.length;
                offset += MAX_INCOGNITO_VIDEO_RECOVERY_MESSAGES
              ) {
                const ids = validIds.slice(
                  offset,
                  offset + MAX_INCOGNITO_VIDEO_RECOVERY_MESSAGES,
                );
                try {
                  const result = await apiClient.mutate(
                    signedUrls.POST,
                    logger,
                    user,
                    {
                      paths: [],
                      incognitoVideoResults: { threadId, messageIds: ids },
                    },
                    undefined,
                    locale,
                  );
                  if (result.success && result.data.recoveredVideos) {
                    recovered.push(...result.data.recoveredVideos);
                  }
                } catch (error) {
                  logger.warn(
                    "Incognito video recovery request failed",
                    parseError(error),
                  );
                  break;
                }
              }
              return recovered;
            }
          : undefined,
      );

      if (
        messages.length === 0 &&
        (await isStoredChatUnreadable(threadId, logger))
      ) {
        // An empty success would show a chat that never had a message.
        return fail({
          message: t("get.errors.storedUnreadable.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      const limit = messagePageSize(data.limit);
      const candidates = pageLocalMessages(messages, data);
      const hasMore = candidates.length > limit;
      const page = data.after
        ? candidates.slice(0, limit)
        : candidates.slice(-limit);

      logger.debug("Client: incognito messages", {
        threadId,
        count: page.length,
      });

      return success({
        streamingState: ThreadStreamingState.IDLE,
        backgroundTasks: [],
        messages: markOlderHistory(
          page,
          !data.before && !data.after && hasMore,
        ),
        nextBefore: !data.after && hasMore ? (page[0]?.id ?? null) : null,
        nextAfter: data.after && hasMore ? (page.at(-1)?.id ?? null) : null,
      });
    } catch (error) {
      logger.error("Failed to load incognito messages", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Create a message (mirrors server createMessage)
   */
  static async createMessage(
    threadId: string,
    data: MessageCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MessageCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const messageId = data.id ?? crypto.randomUUID();
      const message = await createIncognitoMessage(
        threadId,
        data.role ?? "user",
        data.content,
        data.parentId ?? null,
        data.model ?? null,
        data.skill ?? null,
        data.metadata ?? {},
        messageId,
        logger,
      );

      logger.debug("Client: created incognito message", {
        threadId,
        messageId: message.id,
      });

      return success({
        messageId: message.id,
        createdAt: new Date(message.createdAt),
      });
    } catch (error) {
      logger.error("Failed to create incognito message", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
