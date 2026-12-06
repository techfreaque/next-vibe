"use client";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  getIncognitoThread,
  getMessagesForThread,
} from "../../incognito/storage";
import { pageLocalMessages } from "../[threadId]/messages/pagination";
import { THREAD_MEDIA_PAGE_SIZE } from "./constants";
import type { ThreadMediaRequest, ThreadMediaResponse } from "./definition";
import type { ThreadMediaT } from "./i18n";
import { readThreadMediaItem } from "./items";

export class ThreadMediaRepositoryClient {
  static async list(
    data: ThreadMediaRequest,
    logger: EndpointLogger,
    t: ThreadMediaT,
  ): Promise<ResponseType<ThreadMediaResponse>> {
    const { threadId, type, cursor, limit = THREAD_MEDIA_PAGE_SIZE } = data;
    if (!threadId) {
      return fail({
        message: t("validation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      if (!(await getIncognitoThread(threadId, logger))) {
        return fail({
          message: t("notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const messages = await getMessagesForThread(threadId, logger);
      const items = pageLocalMessages(messages, { before: cursor })
        .toReversed()
        .flatMap((message) => {
          const item = readThreadMediaItem(message);
          return item && (!type || type === item.type) ? [item] : [];
        });
      return success({
        items: items.slice(0, limit),
        nextCursor:
          items.length > limit ? (items[limit - 1]?.messageId ?? null) : null,
      });
    } catch (error) {
      logger.error("Failed to list incognito thread media", parseError(error));
      return fail({
        message: t("server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
