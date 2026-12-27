/**
 * Unified Inbox List Repository
 * Routes listInbox through the MessengerProvider interface - channel-agnostic.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getProviderByMessengerAccountId } from "../../providers/registry";
import type {
  InboxListRequestOutput,
  InboxListResponseOutput,
} from "./definition";
import type { InboxListT } from "./i18n";

export class InboxListRepository {
  static async list(
    data: InboxListRequestOutput,
    logger: EndpointLogger,
    t: InboxListT,
    locale: CountryLanguage,
  ): Promise<ResponseType<InboxListResponseOutput>> {
    try {
      logger.info("inbox.list: Processing request", {
        accountId: data.accountId,
        folderPath: data.folderPath,
      });

      const providerResult = await getProviderByMessengerAccountId(
        data.accountId,
        locale,
      );
      if (!providerResult.success) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const result = await providerResult.data.listInbox(
        data.accountId,
        data.folderPath,
        logger,
        locale,
      );

      if (!result.success) {
        return result;
      }

      return success({
        mailbox: { accountId: data.accountId, folderPath: data.folderPath },
        messages: result.data.map((msg) => ({
          uid: msg.uid,
          messageId: msg.messageId,
          subject: msg.subject,
          from: msg.from,
          to: msg.to,
          date: msg.date,
          isRead: msg.isRead,
          isFlagged: msg.isFlagged,
          folderPath: msg.folderPath,
          bodyText: msg.bodyText,
        })),
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("inbox.list: Critical error", parsed);
      return fail({
        message: t("errors.server.detail", { error: parsed.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
