/**
 * LocalStateProvider - abstract base for providers that manage inbox state
 * in the local DB only, with no remote server to sync against.
 *
 * All inbox operations (listInbox, listFolders, moveMessage, markRead) are
 * implemented purely against the DB. Providers with a remote server (e.g. SMTP+IMAP)
 * extend this class and override individual methods to also apply changes remotely.
 */

import "server-only";

/* eslint-disable @typescript-eslint/no-unused-vars */
import { and, desc, eq, inArray, type SQL, sql } from "drizzle-orm";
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

import { messengerAccounts } from "../accounts/db";
import type { MessageChannelValue } from "../accounts/enum";
import { scopedTranslation as providerScopedTranslation } from "../i18n";
import { emails, messengerFolders } from "../messages/db";
import type {
  InboxFolder,
  InboxMessage,
  MessengerProvider,
  SendMessageInput,
  SendMessageResult,
} from "./provider";

export abstract class LocalStateProvider implements MessengerProvider {
  abstract readonly channel: typeof MessageChannelValue;
  abstract readonly name: string;

  /**
   * No remote folder sync - all inbox ops use local DB state.
   * Override to true in providers that sync with a remote server (e.g. IMAP).
   */
  readonly supportsRemoteFolders: boolean = false;

  abstract send(
    input: SendMessageInput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SendMessageResult>>;

  async listInbox(
    accountId: string,
    folderPath: string | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InboxMessage[]>> {
    const { t } = providerScopedTranslation.scopedT(locale);
    try {
      const [rawAccount] = await db
        .select({ id: messengerAccounts.id })
        .from(messengerAccounts)
        .where(eq(messengerAccounts.id, accountId))
        .limit(1);

      if (!rawAccount) {
        return fail({
          message: t("providers.errors.smtpAccountNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const rows = await db
        .select({
          id: emails.id,
          uid: emails.uid,
          subject: emails.subject,
          senderEmail: emails.senderEmail,
          recipientEmail: emails.recipientEmail,
          sentAt: emails.sentAt,
          createdAt: emails.createdAt,
          bodyText: emails.bodyText,
          bodyHtml: emails.bodyHtml,
          isRead: emails.isRead,
          isFlagged: emails.isFlagged,
          threadId: emails.threadId,
          inReplyTo: emails.inReplyTo,
          folderId: emails.folderId,
          folderPath: messengerFolders.path,
        })
        .from(emails)
        .leftJoin(
          messengerFolders,
          and(
            eq(messengerFolders.id, emails.folderId),
            eq(messengerFolders.accountId, accountId),
          ),
        )
        .where(
          and(
            eq(emails.accountId, accountId),
            folderPath ? eq(messengerFolders.path, folderPath) : undefined,
          ),
        )
        .orderBy(
          desc(sql`COALESCE(${emails.sentAt}, ${emails.createdAt})`),
          desc(emails.id),
        )
        .limit(100);

      const messages: InboxMessage[] = rows.map((r) => ({
        uid: r.uid ?? 0,
        messageId: r.id,
        subject: r.subject ?? "",
        from: r.senderEmail ?? "",
        to: r.recipientEmail ?? "",
        date: r.sentAt ?? r.createdAt,
        bodyText: r.bodyText ?? undefined,
        bodyHtml: r.bodyHtml ?? undefined,
        isRead: r.isRead ?? false,
        isFlagged: r.isFlagged ?? false,
        folderId: r.folderId ?? undefined,
        folderPath: r.folderPath ?? undefined,
        threadId: r.threadId ?? undefined,
        inReplyTo: r.inReplyTo ?? undefined,
      }));

      logger.debug("provider.listInbox", { accountId, count: messages.length });
      return success(messages);
    } catch (error) {
      logger.error("provider.listInbox.error", parseError(error));
      return fail({
        message: t("providers.errors.smtpListInboxFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  async listFolders(
    accountId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InboxFolder[]>> {
    const { t } = providerScopedTranslation.scopedT(locale);
    try {
      const rows = await db
        .select()
        .from(messengerFolders)
        .where(eq(messengerFolders.accountId, accountId));

      const folders: InboxFolder[] = rows.map((f) => ({
        id: f.id,
        path: f.path,
        name: f.name,
        displayName: f.displayName ?? f.name,
        specialUseType: f.specialUseType ?? undefined,
        messageCount: f.messageCount ?? 0,
        unseenCount: f.unseenCount ?? 0,
      }));

      return success(folders);
    } catch (error) {
      logger.error("provider.listFolders.error", parseError(error));
      return fail({
        message: t("providers.errors.smtpListFoldersFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private messageInFolder(
    accountId: string,
    uid: number,
    folderPath: string,
  ): SQL | undefined {
    return and(
      eq(emails.accountId, accountId),
      eq(emails.uid, uid),
      inArray(
        emails.folderId,
        db
          .select({ id: messengerFolders.id })
          .from(messengerFolders)
          .where(
            and(
              eq(messengerFolders.accountId, accountId),
              eq(messengerFolders.path, folderPath),
            ),
          ),
      ),
    );
  }

  /**
   * Move a message to a different folder - DB only.
   * Providers with remote sync (e.g. IMAP) override this to also apply on server.
   */
  async moveMessage(
    accountId: string,
    uid: number,
    fromFolder: string,
    toFolder: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<void>> {
    const { t } = providerScopedTranslation.scopedT(locale);
    try {
      // Resolve target folder ID from path
      const [targetFolderRow] = await db
        .select({ id: messengerFolders.id })
        .from(messengerFolders)
        .where(
          and(
            eq(messengerFolders.accountId, accountId),
            eq(messengerFolders.path, toFolder),
          ),
        )
        .limit(1);

      if (!targetFolderRow) {
        return fail({
          message: t("providers.errors.smtpMoveMessageFailed"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const [moved] = await db
        .update(emails)
        .set({ folderId: targetFolderRow.id, updatedAt: new Date() })
        .where(this.messageInFolder(accountId, uid, fromFolder))
        .returning({ id: emails.id });

      if (!moved) {
        return fail({
          message: t("providers.errors.smtpMoveMessageFailed"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      logger.debug("provider.moveMessage", {
        accountId,
        uid,
        fromFolder,
        toFolder,
      });
      return success(undefined);
    } catch (error) {
      logger.error("provider.moveMessage.error", parseError(error));
      return fail({
        message: t("providers.errors.smtpMoveMessageFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Mark a message read/unread - DB only.
   * Providers with remote sync (e.g. IMAP) override this to also apply on server.
   */
  async markRead(
    accountId: string,
    uid: number,
    folderPath: string,
    isRead: boolean,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<void>> {
    const { t } = providerScopedTranslation.scopedT(locale);
    try {
      const [updated] = await db
        .update(emails)
        .set({ isRead, updatedAt: new Date() })
        .where(this.messageInFolder(accountId, uid, folderPath))
        .returning({ id: emails.id });

      if (!updated) {
        return fail({
          message: t("providers.errors.smtpMarkReadFailed"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      logger.debug("provider.markRead", { accountId, uid, isRead });
      return success(undefined);
    } catch (error) {
      logger.error("provider.markRead.error", parseError(error));
      return fail({
        message: t("providers.errors.smtpMarkReadFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
