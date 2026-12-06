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
import type { EndpointLogger } from "next-vibe/logger/types";

import { ThreadStreamingState } from "../../../enum";
import {
  createIncognitoMessage,
  getMessagesForThread,
} from "../../../incognito/storage";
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
  ): Promise<ResponseType<MessageListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const messages = await getMessagesForThread(threadId, logger);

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
