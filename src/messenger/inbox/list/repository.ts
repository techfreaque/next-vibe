/**
 * Unified Inbox List Repository
 * Reads the synchronized message store across configured accounts.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { messengerAccounts } from "../../accounts/db";
import { emails, messengerFolders } from "../../messages/db";
import { toImapShape } from "../../providers/email/imap-client/db";
import { listLocalInbox } from "../../providers/local-state-base";
import { getProviderByMessengerAccountId } from "../../providers/registry";
import { mailBodyText } from "../../system-mailbox/html-text";
import { scopedTranslation as mailboxTranslation } from "../../system-mailbox/i18n";
import { readInboxMessageAttachments } from "../../system-mailbox/imap-ops";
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
    platform: Platform,
    contactUserId?: string,
  ): Promise<ResponseType<InboxListResponseOutput>> {
    try {
      if (data.accountId) {
        const account = await getProviderByMessengerAccountId(
          data.accountId,
          locale,
        );
        if (!account.success) {
          return account;
        }
      }
      if (data.attachmentOf) {
        if (platform !== Platform.NEXT_API) {
          return fail({
            message: t("errors.forbidden.description"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        return await InboxListRepository.attachments(data, locale);
      }
      const limit = 50;
      const [rows, [mailbox]] = await Promise.all([
        listLocalInbox({ ...data, page: data.page ?? 1, limit, contactUserId }),
        data.accountId && !data.conversationOf
          ? db
              .select({ name: messengerAccounts.name })
              .from(messengerAccounts)
              .where(eq(messengerAccounts.id, data.accountId))
              .limit(1)
          : [],
      ]);
      const selectedIdentity = rows.find(
        (row) => row.messageId === data.conversationOf,
      )?.internetMessageId;
      const seen = new Set<string>();
      const messages = data.conversationOf
        ? rows.filter((row) => {
            if (row.messageId === data.conversationOf) {
              return true;
            }
            const identity = row.internetMessageId ?? row.messageId;
            if (seen.has(identity) || identity === selectedIdentity) {
              return false;
            }
            seen.add(identity);
            return true;
          })
        : rows;
      return success({
        mailbox: data.accountId
          ? {
              accountId: data.accountId,
              accountName: mailbox?.name,
              folderPath: data.folderPath,
            }
          : undefined,
        hasMore: rows.length > limit,
        messages: messages.slice(0, limit).map((row) => ({
          accountId: row.accountId,
          accountName: row.accountName,
          messageId: row.messageId,
          subject: row.subject,
          from: row.from,
          senderName: row.senderName ?? undefined,
          customer:
            row.customerId && row.customerName
              ? { id: row.customerId, name: row.customerName }
              : undefined,
          to: row.to,
          date: row.date,
          hasAttachments: row.hasAttachments ?? false,
          canReply: row.canReply ?? false,
          outgoing: row.outgoing,
          uid: row.uid ?? 0,
          isRead: row.isRead ?? false,
          isFlagged: row.isFlagged ?? false,
          folderPath: row.folderPath ?? undefined,
          bodyText: data.conversationOf
            ? mailBodyText({
                text: row.bodyText ?? undefined,
                html: row.bodyHtml ?? undefined,
              })
            : (row.bodyText ?? undefined),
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
  private static async attachments(
    data: InboxListRequestOutput,
    locale: CountryLanguage,
  ): Promise<ResponseType<InboxListResponseOutput>> {
    const { t } = mailboxTranslation.scopedT(locale);
    const [source] =
      data.accountId && data.attachmentOf
        ? await db
            .select({
              uid: emails.uid,
              messageId: emails.messageId,
              path: messengerFolders.path,
              uidValidity: messengerFolders.uidValidity,
              account: messengerAccounts,
            })
            .from(emails)
            .innerJoin(
              messengerAccounts,
              eq(emails.accountId, messengerAccounts.id),
            )
            .innerJoin(
              messengerFolders,
              and(
                eq(emails.folderId, messengerFolders.id),
                eq(messengerFolders.accountId, messengerAccounts.id),
              ),
            )
            .where(
              and(
                eq(emails.id, data.attachmentOf),
                eq(messengerAccounts.id, data.accountId),
              ),
            )
        : [];
    if (
      !source?.uid ||
      !source.uidValidity ||
      !source.messageId ||
      !source.account.imapHost
    ) {
      return fail({
        message: t("errors.attachmentNotFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const result = await readInboxMessageAttachments(
      toImapShape(source.account),
      source.uid,
      {
        folder: source.path,
        uidValidity: source.uidValidity,
        messageId: source.messageId,
      },
    );
    const files = result?.attachments
      .filter(
        (entry) => !data.attachmentPart || entry.partId === data.attachmentPart,
      )
      .map(({ content, ...entry }) => ({
        ...entry,
        base64: data.attachmentPart ? content.toString("base64") : undefined,
      }));
    if (!files || (data.attachmentPart && files.length === 0)) {
      return fail({
        message: t("errors.attachmentNotFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    return success(
      { messages: [], attachments: files },
      {
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }
}
