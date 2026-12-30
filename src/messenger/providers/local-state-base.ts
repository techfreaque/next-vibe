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
import {
  and,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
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

import { contactPartners } from "@/contacts/db";

import { messengerAccounts } from "../accounts/db";
import type { MessageChannelValue } from "../accounts/enum";
import {
  MessengerAccountStatus,
  MessengerProvider as ProviderKind,
} from "../accounts/enum";
import { scopedTranslation as providerScopedTranslation } from "../i18n";
import { availableMailCustomer } from "../inbox/link-customer/repository";
import { emails, messengerFolders } from "../messages/db";
import { SpecialFolderType } from "../messages/enum";
import type {
  InboxFolder,
  InboxMessage,
  MessengerProvider,
  SendMessageInput,
  SendMessageResult,
} from "./provider";

interface LocalInboxRow {
  accountId: string;
  accountName: string;
  uid: number | null;
  messageId: string;
  internetMessageId: string | null;
  subject: string;
  from: string;
  senderName: string | null;
  customerId: string | null;
  customerName: string | null;
  to: string;
  date: Date;
  folderId: string | null;
  folderPath: string | null;
  bodyText: string | null;
  bodyHtml: string | null;
  isRead: boolean | null;
  isFlagged: boolean | null;
  threadId: string | null;
  inReplyTo: string | null;
  hasAttachments: boolean | null;
  canReply: boolean | null;
  outgoing: boolean;
}

/** Inbox state is shared by every account provider. A folder path only has
 * meaning together with its account. Scope related messages the same way. */
export async function listLocalInbox({
  accountId,
  folderPath,
  search,
  unreadOnly,
  page,
  limit,
  conversationOf,
  contactUserId,
}: {
  accountId?: string;
  folderPath?: string;
  search?: string;
  unreadOnly?: boolean;
  page: number;
  limit: number;
  conversationOf?: string;
  contactUserId?: string;
}): Promise<LocalInboxRow[]> {
  const [selected] =
    conversationOf && accountId
      ? await db
          .select({
            id: emails.id,
            messageId: emails.messageId,
            inReplyTo: sql<
              string | null
            >`coalesce(${emails.inReplyTo}, ${emails.headers}->>'in-reply-to')`,
            threadId: emails.threadId,
          })
          .from(emails)
          .where(
            and(eq(emails.id, conversationOf), eq(emails.accountId, accountId)),
          )
          .limit(1)
      : [];
  if (conversationOf && !selected) {
    return [];
  }
  const pattern = search
    ? `%${search.replaceAll(/[%_\\]/gu, (character) => `\\${character}`)}%`
    : undefined;
  const date = sql`coalesce(${emails.sentAt}, ${emails.createdAt})`;
  const parent = sql<
    string | null
  >`coalesce(${emails.inReplyTo}, ${emails.headers}->>'in-reply-to')`;
  const outgoing = sql<boolean>`coalesce(
    ${messengerFolders.specialUseType} = ${SpecialFolderType.SENT}, false
  ) or coalesce(
    lower(${emails.senderEmail}) = lower(${messengerAccounts.smtpFromEmail})
    or right(lower(${emails.senderEmail}), length(${messengerAccounts.smtpFromEmail}) + 2)
      = '<' || lower(${messengerAccounts.smtpFromEmail}) || '>', false
  )`;
  return db
    .select({
      accountId: messengerAccounts.id,
      accountName: messengerAccounts.name,
      uid: emails.uid,
      messageId: emails.id,
      internetMessageId: emails.messageId,
      subject: emails.subject,
      from: emails.senderEmail,
      senderName: emails.senderName,
      customerId: contactPartners.id,
      customerName: contactPartners.name,
      to: emails.recipientEmail,
      date: sql<Date>`${date}`.mapWith(emails.createdAt),
      folderPath: messengerFolders.path,
      folderId: emails.folderId,
      bodyText: emails.bodyText,
      bodyHtml: emails.bodyHtml,
      isRead: emails.isRead,
      isFlagged: emails.isFlagged,
      threadId: emails.threadId,
      inReplyTo: parent,
      hasAttachments: emails.hasAttachments,
      canReply: sql<boolean>`(
      ${messengerAccounts.provider} = ${ProviderKind.SMTP}
      and ${messengerAccounts.status} = ${MessengerAccountStatus.ACTIVE}
      and ${messengerAccounts.isSystem} is false
      and ${messengerAccounts.smtpFromEmail} is not null
      and ${emails.messageId} like '<%@%>'
      and ${emails.uid} is not null
      and not (${outgoing})
    )`,
      outgoing,
    })
    .from(emails)
    .innerJoin(messengerAccounts, eq(messengerAccounts.id, emails.accountId))
    .leftJoin(
      messengerFolders,
      and(
        eq(messengerFolders.id, emails.folderId),
        eq(messengerFolders.accountId, messengerAccounts.id),
      ),
    )
    .leftJoin(
      contactPartners,
      contactUserId
        ? and(
            sql`${contactPartners.id}::text = ${emails.metadata}->>'inboxCustomerId'`,
            availableMailCustomer(contactUserId),
          )
        : sql`false`,
    )
    .where(
      and(
        accountId ? eq(messengerAccounts.id, accountId) : undefined,
        selected
          ? or(
              eq(emails.id, selected.id),
              selected.messageId
                ? eq(emails.messageId, selected.messageId)
                : undefined,
              selected.threadId
                ? eq(emails.threadId, selected.threadId)
                : undefined,
              selected.messageId ? eq(parent, selected.messageId) : undefined,
              selected.inReplyTo
                ? eq(emails.messageId, selected.inReplyTo)
                : undefined,
              selected.inReplyTo ? eq(parent, selected.inReplyTo) : undefined,
            )
          : and(
              accountId ? undefined : isNotNull(emails.uid),
              sql`${emails.isDeleted} is not true`,
              sql`${emails.isDraft} is not true`,
              accountId && folderPath
                ? eq(messengerFolders.path, folderPath)
                : undefined,
              unreadOnly
                ? and(sql`${emails.isRead} is not true`, sql`not (${outgoing})`)
                : undefined,
              pattern
                ? or(
                    ilike(emails.subject, pattern),
                    ilike(emails.senderEmail, pattern),
                    ilike(emails.senderName, pattern),
                    ilike(contactPartners.name, pattern),
                    ilike(emails.recipientEmail, pattern),
                    ilike(emails.bodyText, pattern),
                  )
                : undefined,
            ),
      ),
    )
    .orderBy(desc(date), desc(emails.id))
    .limit(limit + 1)
    .offset((page - 1) * limit);
}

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
      const [account] = await db
        .select({ id: messengerAccounts.id })
        .from(messengerAccounts)
        .where(eq(messengerAccounts.id, accountId));
      if (!account) {
        return fail({
          message: t("providers.errors.smtpAccountNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const rows = await listLocalInbox({
        accountId,
        folderPath,
        page: 1,
        limit: 100,
      });
      return success(
        rows.slice(0, 100).map((row) => ({
          ...row,
          uid: row.uid ?? 0,
          bodyText: row.bodyText ?? undefined,
          bodyHtml: row.bodyHtml ?? undefined,
          isRead: row.isRead ?? false,
          isFlagged: row.isFlagged ?? false,
          folderId: row.folderId ?? undefined,
          folderPath: row.folderPath ?? undefined,
          threadId: row.threadId ?? undefined,
          inReplyTo: row.inReplyTo ?? undefined,
        })),
      );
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
