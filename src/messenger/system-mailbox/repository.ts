/**
 * System Mailbox Repository
 * Send / read / report through the platform-owned mailbox (messenger_accounts
 * row with isSystem = true; credentials from env at runtime).
 *
 * Single transactional sends only. No bulk path exists here: one recipient per
 * call, hard hourly cap, every send recorded in `emails`.
 */

import "server-only";

import { createHash } from "node:crypto";

import { and, count, eq, gte } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { parseTicketSubjectTag } from "@/contact/tickets/constants";
import type { TicketAnswerCall } from "@/contact/tickets/feedback-credits";
import { ticketMailSyncEnv } from "@/contact/tickets/mail-sync/env";
import {
  resolveSupportMailbox,
  supportMailboxAddress,
} from "@/contact/tickets/mail-sync/mailboxes";
import { findOriginalHeader } from "@/contact/tickets/mail-sync/original";
import type { MailboxSupportReply } from "@/contact/tickets/repository";
import { outreachContacts } from "@/leads/outreach/db";
import { OutreachContactStatus } from "@/leads/outreach/enum";
import { mailIsRefusedForNow } from "@/messenger/providers/email/smtp-client/send-once";

import type { MessengerAccount } from "../accounts/db";
import { messengerAccounts } from "../accounts/db";
import {
  MessageChannel,
  MessengerAccountStatus,
  MessengerProvider,
} from "../accounts/enum";
import { emails } from "../messages/db";
import { MessageStatus, MessageType } from "../messages/enum";
import { hasNeverContactRecipient } from "../never-contact";
import {
  EmailImapAuthMethod,
  EmailSecurityType,
} from "../providers/email/enum";
import { toImapShape } from "../providers/email/imap-client/db";
import {
  isMailSinkActive,
  MAIL_SINK_DIR,
  writeSinkedMail,
} from "../providers/email/mail-sink";
import { SmtpRepository } from "../providers/email/smtp-client/repository";
import type { MailAttachmentInputs } from "./attachment-fields";
import { resolveMailAttachments } from "./attachments";
import type { ComposedMessage, ComposeInput } from "./compose";
import { composeMessage, isValidRecipient } from "./compose";
import type { SystemMailboxConfig, SystemMailboxEnvValues } from "./config";
import {
  resolveSystemMailboxConfig,
  SYSTEM_MAILBOX_DEFAULT_NAME,
  SYSTEM_MAILBOX_IMAP_PORT,
  SYSTEM_MAILBOX_SMTP_PORT,
} from "./config";
import { MailListFolder, type MailListFolderValue } from "./enum";
import { systemMailboxEnv } from "./env";
import type { SystemMailboxT } from "./i18n";
import type {
  DatedMailFolder,
  InboxListing,
  InboxMessageAttachmentsResult,
  InboxMessageFull,
} from "./imap-ops";
import {
  appendToDrafts,
  appendToSent,
  describeInboxFailure,
  describeSentFailure,
  listInbox,
  markInboxSeen,
  readInboxMessage,
  readInboxMessageAttachments,
} from "./imap-ops";
import type { MailContentInput } from "./mail-content";
import { buildReplyHeaders, renderMailContent } from "./mail-content";
import type { PlatformMailResult } from "./platform-send";
import {
  isProductionMailer,
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "./platform-send";
import {
  recordReplyDelivered,
  type ReplyOverride,
  type ReplyTarget,
  reserveReply,
  validateReplyOverride,
} from "./reply-guard";
import type { SystemMailSendRequestOutput } from "./send/definition";
import { lookupSystemMailboxSuppression } from "./suppression/lookup";
import {
  claimWaitingMail,
  hourlyRoom,
  keepWaiting,
  type MailToSend,
  removeWaitingMail,
  reportLostClaims,
  waitAgain,
} from "./waiting/repository";

const HOUR_MS = 3600000;
const correspondenceRecipient = z.email().max(320);
export const MAX_INBOX_LIMIT = 200;

/** Side-effect boundary. Tests replace it; production uses `defaultDeps`. */
export interface SystemMailboxDeps {
  env: () => SystemMailboxEnvValues;
  loadRow: (logger: EndpointLogger) => Promise<MessengerAccount | null>;
  sendRaw: (
    config: SystemMailboxConfig,
    message: ComposedMessage,
    logger: EndpointLogger,
  ) => Promise<void>;
  appendSent: (
    config: SystemMailboxConfig["imap"],
    raw: Buffer,
  ) => Promise<string>;
  loadPlatformImap: (
    accountId: string,
  ) => Promise<SystemMailboxConfig["imap"] | null>;
  countSentSince: (address: string, since: Date) => Promise<number>;
  keepWaiting: (mail: MailToSend) => Promise<void>;
  recordSent: (
    config: SystemMailboxConfig,
    message: ComposedMessage,
    userId: string | undefined,
  ) => Promise<void>;
  listInbox: (
    config: SystemMailboxConfig,
    options: {
      limit: number;
      unreadOnly: boolean;
      beforeUid?: number;
      messageId?: string;
      search?: string;
      folder?: DatedMailFolder;
    },
  ) => Promise<InboxListing>;
  readMessage: (
    config: SystemMailboxConfig,
    uid: number,
    folder?: DatedMailFolder,
  ) => Promise<InboxMessageFull | null>;
  readMessageAttachments: (
    config: SystemMailboxConfig,
    uid: number,
  ) => Promise<InboxMessageAttachmentsResult | null>;
  markSeen: (
    config: SystemMailboxConfig,
    uidValidity: number,
    uids: number[],
  ) => Promise<number[] | null>;
  isSharedSuppressed: (email: string) => Promise<boolean | null>;
  hasOutreachOptOut: (email: string) => Promise<boolean>;
  now: () => Date;
  /** Production platform-generated mail uses the platform mailer (hi@). */
  isProduction: () => boolean;
  sendPlatform: (
    input: {
      templateId: string;
      to: string;
      subject: string;
      text: string;
      attachments?: ComposeInput["attachments"];
      locale?: CountryLanguage;
    },
    logger: EndpointLogger,
  ) => Promise<PlatformMailResult>;
}

/**
 * Find the admin-designated system account; if none exists and the env is
 * complete, create it (without any password - that stays in env).
 */
async function loadOrCreateRow(
  logger: EndpointLogger,
): Promise<MessengerAccount | null> {
  const [existing] = await db
    .select()
    .from(messengerAccounts)
    .where(eq(messengerAccounts.isSystem, true))
    .limit(1);
  if (existing) {
    return existing;
  }
  const env = systemMailboxEnv;
  if (!env.THEA_MAIL_ADDRESS || !env.THEA_MAIL_HOST) {
    return null;
  }
  const [created] = await db
    .insert(messengerAccounts)
    .values({
      name: SYSTEM_MAILBOX_DEFAULT_NAME,
      description: "Platform-owned ops mailbox (credentials from env)",
      channel: MessageChannel.EMAIL,
      provider: MessengerProvider.SMTP,
      smtpHost: env.THEA_MAIL_HOST,
      smtpPort: SYSTEM_MAILBOX_SMTP_PORT,
      smtpSecurityType: EmailSecurityType.SSL,
      smtpUsername: env.THEA_MAIL_ADDRESS,
      smtpFromEmail: env.THEA_MAIL_ADDRESS,
      smtpFromName: SYSTEM_MAILBOX_DEFAULT_NAME,
      smtpRateLimitPerHour: env.THEA_MAIL_RATE_LIMIT_PER_HOUR,
      imapHost: env.THEA_MAIL_HOST,
      imapPort: SYSTEM_MAILBOX_IMAP_PORT,
      imapSecure: true,
      imapUsername: env.THEA_MAIL_ADDRESS,
      imapAuthMethod: EmailImapAuthMethod.PLAIN,
      imapSyncEnabled: false,
      status: MessengerAccountStatus.ACTIVE,
      isSystem: true,
      campaignTypes: [],
    })
    .onConflictDoNothing()
    .returning();
  if (created) {
    logger.info("Created platform mailbox account row", { id: created.id });
    return created;
  }
  const [again] = await db
    .select()
    .from(messengerAccounts)
    .where(eq(messengerAccounts.isSystem, true))
    .limit(1);
  return again ?? null;
}

export const defaultSystemMailboxDeps: SystemMailboxDeps = {
  env: () => ({
    THEA_MAIL_ADDRESS: systemMailboxEnv.THEA_MAIL_ADDRESS,
    THEA_MAIL_HOST: systemMailboxEnv.THEA_MAIL_HOST,
    THEA_MAIL_PASSWORD: systemMailboxEnv.THEA_MAIL_PASSWORD,
    THEA_MAIL_REPORT_TO: systemMailboxEnv.THEA_MAIL_REPORT_TO,
    THEA_MAIL_RATE_LIMIT_PER_HOUR:
      systemMailboxEnv.THEA_MAIL_RATE_LIMIT_PER_HOUR,
  }),
  loadRow: loadOrCreateRow,
  sendRaw: async (config, message, logger) => {
    // Non-production never talks to the real mailbox (see mail-sink.ts).
    if (isMailSinkActive()) {
      await writeSinkedMail(message.raw, message, logger);
      return;
    }
    const transport = SmtpRepository.createTransportFromParams(config.smtp);
    try {
      await transport.sendMail({
        envelope: { from: message.from, to: [message.to] },
        raw: message.raw,
      });
    } finally {
      transport.close();
    }
  },
  appendSent: (config, raw) =>
    isMailSinkActive()
      ? Promise.resolve(MAIL_SINK_DIR)
      : appendToSent(config, raw),
  loadPlatformImap: async (accountId) => {
    const [account] = await db
      .select()
      .from(messengerAccounts)
      .where(eq(messengerAccounts.id, accountId))
      .limit(1);
    if (!account) {
      return null;
    }
    const imap = toImapShape(account);
    return imap.host && imap.username && imap.password ? imap : null;
  },
  countSentSince: async (address, since) => {
    const [row] = await db
      .select({ count: count() })
      .from(emails)
      .where(and(eq(emails.senderEmail, address), gte(emails.sentAt, since)));
    return row?.count ?? 0;
  },
  keepWaiting,
  recordSent: async (config, message, userId) => {
    await db.insert(emails).values({
      subject: message.subject,
      recipientEmail: message.to,
      senderEmail: message.from,
      senderName: config.fromName,
      accountId: config.accountId,
      messageId: message.messageId,
      inReplyTo: message.inReplyTo,
      type: MessageType.SYSTEM,
      status: MessageStatus.SENT,
      sentAt: new Date(),
      userId,
      channel: MessageChannel.EMAIL,
    });
  },
  listInbox: (config, options) =>
    listInbox(config.imap, { ...options, forwarder: supportMailboxAddress() }),
  readMessage: (config, uid, folder) =>
    readInboxMessage(
      config.imap,
      uid,
      folder === "sent" ? undefined : supportMailboxAddress(),
      folder,
    ),
  readMessageAttachments: (config, uid) =>
    readInboxMessageAttachments(config.imap, uid),
  markSeen: (config, uidValidity, uids) =>
    markInboxSeen(config.imap, uidValidity, uids),
  isSharedSuppressed: lookupSystemMailboxSuppression,
  hasOutreachOptOut: async (email) => {
    const [blocked] = await db
      .select({ id: outreachContacts.id })
      .from(outreachContacts)
      .where(
        and(
          eq(outreachContacts.email, email.toLowerCase()),
          eq(outreachContacts.status, OutreachContactStatus.OPT_OUT),
        ),
      )
      .limit(1);
    return blocked !== undefined;
  },
  now: () => new Date(),
  isProduction: isProductionMailer,
  sendPlatform: ({ locale, ...input }, logger) =>
    sendViaPlatformMailer(
      { ...input, captureSentCopy: true },
      logger,
      locale ?? defaultLocale,
    ),
};

export interface SystemMailboxSendInput {
  attachments?: ComposeInput["attachments"];
  to: string;
  subject: string;
  text: string;
  html?: string | undefined;
  locale?: CountryLanguage;
}

export interface SystemMailboxSendResult {
  messageId: string;
  from: string;
  toAddress: string;
  storedInSent: boolean;
  sentFolder: string | null;
  sentLastHour: number;
  rateLimitPerHour: number;
  /** Our limit or the mail server holds it: the mail goes out by itself later. */
  waiting: boolean;
}

/**
 * Files a sent mail on its support ticket. Loaded lazily: the ticket mails
 * themselves go out through this repository (import cycle otherwise).
 */
async function fileSupportReply(
  mail: MailboxSupportReply,
  call: TicketAnswerCall,
  logger: EndpointLogger,
): Promise<string | null> {
  const { SupportTicketRepository } =
    await import("@/contact/tickets/repository");
  return await SupportTicketRepository.recordMailboxReply(mail, call, logger);
}

/** A mailbox send plus the support ticket it was filed on, if any. */
export interface SystemMailboxSupportResult extends SystemMailboxSendResult {
  ticketRef: string | null;
}

export class SystemMailboxRepository {
  /** Replaceable in tests. */
  static deps: SystemMailboxDeps = defaultSystemMailboxDeps;

  static async getConfig(
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<SystemMailboxConfig>> {
    try {
      const row = await SystemMailboxRepository.deps.loadRow(logger);
      const config = resolveSystemMailboxConfig(
        row,
        SystemMailboxRepository.deps.env(),
      );
      if (!config) {
        return fail({
          message: t("errors.notConfigured"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success(config);
    } catch (error) {
      logger.error("System mailbox config failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Default report recipient (admin env). */
  static getDefaultReportRecipient(): string | null {
    const value = SystemMailboxRepository.deps.env().THEA_MAIL_REPORT_TO;
    return value && value.trim() !== "" ? value.trim() : null;
  }

  static async sendFromForm(
    input: SystemMailSendRequestOutput,
    user: TicketAnswerCall["user"],
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<SystemMailboxSendResult>> {
    const files = await resolveMailAttachments(input.attachments, {
      user,
      locale,
      logger,
    });
    return files.success
      ? SystemMailboxRepository.send(
          {
            to: input.to,
            subject: input.subject,
            text: input.body,
            html: input.html,
            attachments: files.data,
            locale,
          },
          user.id,
          logger,
          t,
        )
      : files;
  }

  static async send(
    input: SystemMailboxSendInput,
    userId: string | undefined,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<SystemMailboxSendResult>> {
    const deps = SystemMailboxRepository.deps;
    try {
      if (!isValidRecipient(input.to)) {
        return fail({
          message: t("errors.invalidRecipient"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // The legacy platform tool and reports keep the platform sender in production.
      if (deps.isProduction()) {
        const sent = await deps.sendPlatform(
          {
            templateId: "platform-mail",
            to: input.to,
            subject: input.subject,
            text: input.text,
            attachments: input.attachments,
            ...(input.locale ? { locale: input.locale } : {}),
          },
          logger,
        );
        if (!sent.ok) {
          logger.error("Platform mailer send failed", { detail: sent.detail });
          return fail({
            message: t("errors.smtpFailed", { error: sent.detail }),
            errorType: ErrorResponseTypes.EMAIL_ERROR,
          });
        }
        const sentFolder = sent.sentCopy
          ? await SystemMailboxRepository.filePlatformCopy(
              sent.sentCopy,
              logger,
              t,
            )
          : null;
        if (!sent.sentCopy && !sent.waiting) {
          logger.error(
            "System mailbox Sent copy unavailable after SMTP delivery",
          );
        }
        return success({
          messageId: sent.messageId ?? "",
          from: PLATFORM_SENDER,
          toAddress: input.to,
          storedInSent: sentFolder !== null,
          sentFolder,
          sentLastHour: 0,
          rateLimitPerHour: 0,
          waiting: sent.waiting === true,
        });
      }

      const configResult = await SystemMailboxRepository.getConfig(logger, t);
      if (!configResult.success) {
        return configResult;
      }
      return await SystemMailboxRepository.deliver(
        configResult.data,
        input,
        userId,
        logger,
        t,
      );
    } catch (error) {
      logger.error("System mailbox send failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** File a mail of the platform mailer in the Sent folder of its account. */
  static async filePlatformCopy(
    { accountId, raw }: NonNullable<PlatformMailResult["sentCopy"]>,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<string | null> {
    try {
      const imap =
        await SystemMailboxRepository.deps.loadPlatformImap(accountId);
      if (!imap) {
        logger.error("System mailbox Sent account has no IMAP configuration", {
          accountId,
        });
        return null;
      }
      const filed = await SystemMailboxRepository.fileSentCopy(
        imap,
        raw,
        logger,
        t,
      );
      return filed.success ? filed.data : null;
    } catch (error) {
      logger.error(
        "System mailbox Sent account lookup failed",
        parseError(error),
        { accountId },
      );
      return null;
    }
  }

  private static async fileSentCopy(
    config: SystemMailboxConfig["imap"],
    raw: Buffer,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<string>> {
    try {
      return success(
        await SystemMailboxRepository.deps.appendSent(config, raw),
      );
    } catch (error) {
      logger.error(
        "System mailbox Sent append failed",
        describeSentFailure(
          config,
          error instanceof Error ? error : parseError(error),
        ),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      });
    }
  }

  /**
   * One SMTP attempt and its records. Returns the Sent folder it is filed in.
   * TOO_MANY_REQUESTS: nothing was handed over and the mail may go out later.
   */
  private static async submit(
    config: SystemMailboxConfig,
    { message, fromName, replyTarget, userId }: MailToSend,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<string | null>> {
    const deps = SystemMailboxRepository.deps;
    try {
      await deps.sendRaw(config, message, logger);
    } catch (error) {
      const refusedForNow =
        error instanceof Error && mailIsRefusedForNow(error);
      logger.error("System mailbox SMTP send failed", { refusedForNow });
      return fail({
        message: t("errors.mailDeliveryFailed"),
        errorType: refusedForNow
          ? ErrorResponseTypes.TOO_MANY_REQUESTS
          : ErrorResponseTypes.EMAIL_ERROR,
      });
    }
    // Delivered. From here on nothing may turn the send into a failure.
    try {
      await deps.recordSent({ ...config, fromName }, message, userId);
    } catch {
      logger.error("System mailbox send not recorded");
    }
    const filed = await SystemMailboxRepository.fileSentCopy(
      config.imap,
      message.raw,
      logger,
      t,
    );
    if (replyTarget) {
      await recordReplyDelivered(
        replyTarget,
        config,
        message.subject,
        deps.now(),
        logger,
      );
    }
    return success(filed.success ? filed.data : null);
  }

  /** Send what met the hourly limit, as far as the limit allows it now. */
  static async sendWaiting(
    logger: EndpointLogger,
    t: SystemMailboxT,
    signal: AbortSignal,
  ): Promise<void> {
    const deps = SystemMailboxRepository.deps;
    await reportLostClaims(deps.now(), logger);
    const config = await SystemMailboxRepository.getConfig(logger, t);
    if (!config.success) {
      return;
    }
    while (!signal.aborted) {
      const now = deps.now();
      const sentLastHour = await deps.countSentSince(
        config.data.address,
        new Date(now.getTime() - HOUR_MS),
      );
      if (sentLastHour >= hourlyRoom(config.data, true)) {
        return;
      }
      const mail = await claimWaitingMail(
        sentLastHour >= hourlyRoom(config.data, false),
        now,
      );
      if (!mail) {
        return;
      }
      const sent = await SystemMailboxRepository.submit(
        config.data,
        mail,
        logger,
        t,
      );
      const { messageId } = mail.message;
      if (
        !sent.success &&
        sent.errorType.errorKey ===
          ErrorResponseTypes.TOO_MANY_REQUESTS.errorKey &&
        (await waitAgain(mail, now, logger))
      ) {
        // The next mail would meet the same answer.
        return;
      }
      await removeWaitingMail(messageId);
      if (mail.isAnswer) {
        // Loaded lazily, like fileSupportReply.
        const { SupportTicketRepository } =
          await import("@/contact/tickets/repository");
        await SupportTicketRepository.settleWaitingReply(
          messageId,
          sent.success,
          logger,
        );
      }
    }
  }

  private static async deliver(
    config: SystemMailboxConfig,
    input: ComposeInput & ReplyOverride & { replyTarget?: ReplyTarget },
    userId: string | undefined,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<SystemMailboxSendResult>> {
    const deps = SystemMailboxRepository.deps;
    if (hasNeverContactRecipient(input.to)) {
      logger.warn("Mail refused: recipient is on the never-contact list");
      return fail({
        message: t("errors.neverContactRecipient"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      // Hard cap per rolling hour, counted from persisted sends.
      const now = deps.now();
      const sentLastHour = await deps.countSentSince(
        config.address,
        new Date(now.getTime() - HOUR_MS),
      );
      const message = await composeMessage(config, input, now);
      const target =
        input.replyTarget ??
        (input.reply && {
          id: input.reply.messageId,
          messageId: input.reply.messageId,
        });
      if (target) {
        const reserved = await reserveReply(
          target,
          config,
          message.subject,
          now,
          input,
          logger,
          t,
        );
        if (!reserved.success) {
          return reserved;
        }
      }

      const mail: MailToSend = {
        message,
        fromName: config.fromName,
        isAnswer:
          target !== undefined ||
          parseTicketSubjectTag(message.subject) !== undefined,
        replyTarget: target,
        userId,
      };
      const limits = {
        messageId: message.messageId,
        from: message.from,
        toAddress: message.to,
        rateLimitPerHour: config.rateLimitPerHour,
      };
      const waits = {
        ...limits,
        waiting: true,
        storedInSent: false,
        sentFolder: null,
        sentLastHour,
      };
      if (sentLastHour >= hourlyRoom(config, mail.isAnswer)) {
        await deps.keepWaiting(mail);
        logger.info(OperationalOutcome.SYSTEM_MAILBOX_HOURLY_CAP_WAITING, {
          sentLastHour,
          limit: config.rateLimitPerHour,
          isAnswer: mail.isAnswer,
        });
        return success(waits);
      }
      const sent = await SystemMailboxRepository.submit(
        config,
        mail,
        logger,
        t,
      );
      if (
        !sent.success &&
        sent.errorType.errorKey ===
          ErrorResponseTypes.TOO_MANY_REQUESTS.errorKey
      ) {
        await deps.keepWaiting(mail);
        return success(waits);
      }
      return sent.success
        ? success({
            ...limits,
            waiting: false,
            storedInSent: sent.data !== null,
            sentFolder: sent.data,
            sentLastHour: sentLastHour + 1,
          })
        : sent;
    } catch {
      logger.error("System mailbox delivery failed");
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async sendMarkdown(
    input: MailContentInput &
      ReplyOverride & {
        replyTarget?: ReplyTarget;
        to: string;
        subject: string;
        reply?: ComposeInput["reply"];
      },
    userId: string | undefined,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<SystemMailboxSendResult>> {
    const to = input.to.trim();
    if (!isValidRecipient(to)) {
      return fail({
        message: t("errors.invalidRecipient"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const configResult = await SystemMailboxRepository.getConfig(logger, t);
    if (!configResult.success) {
      return configResult;
    }
    return await SystemMailboxRepository.sendCorrespondence(
      configResult.data,
      input,
      { to, subject: input.subject, reply: input.reply },
      userId,
      logger,
      t,
    );
  }

  /**
   * mail-send: sends from the mailbox; "[#T-n]" in the subject also files the
   * mail as support's answer on that ticket (see recordMailboxReply).
   */
  static async sendMarkdownAsSupport(
    input: Omit<MailContentInput, "attachments"> & {
      attachments?: MailAttachmentInputs;
    } & ReplyOverride & {
        to: string;
        subject: string;
        inReplyTo?: string | undefined;
        references?: string | undefined;
      },
    call: TicketAnswerCall,
    logger: EndpointLogger,
    t: SystemMailboxT,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SystemMailboxSupportResult>> {
    const references =
      input.references?.trim().split(/\s+/).filter(Boolean) ?? [];
    const parentId = input.inReplyTo?.trim() || references.at(-1);
    const reply = parentId
      ? buildReplyHeaders(parentId, references)
      : undefined;
    if (
      (parentId && !reply) ||
      references.some((id) => !buildReplyHeaders(id, []))
    ) {
      return fail({
        message: t("errors.invalidReplyHeaders"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const files = await resolveMailAttachments(input.attachments, {
      user: call.user,
      locale,
      logger,
    });
    if (!files.success) {
      return files;
    }
    const answeredAt = new Date();
    const sent = await SystemMailboxRepository.sendMarkdown(
      { ...input, reply, attachments: files.data },
      call.user.id,
      logger,
      t,
    );
    if (!sent.success) {
      return sent;
    }
    const ticketRef = await fileSupportReply(
      {
        subject: input.subject,
        to: sent.data.toAddress,
        attachments: files.data,
        body: input.body,
        messageId: sent.data.messageId,
        waiting: sent.data.waiting,
        answeredAt,
        ...(reply && { parentMessageId: reply.messageId }),
      },
      call,
      logger,
    );
    return success({ ...sent.data, ticketRef });
  }

  /**
   * mail-reply: answers an inbox mail; a reply on a "[#T-n]" mail is also
   * support's answer on that ticket (see recordMailboxReply).
   */
  static async replyAsSupport(
    input: Omit<MailContentInput, "attachments"> & {
      attachments?: MailAttachmentInputs;
    } & ReplyOverride & { messageUid: number; uidValidity: number },
    call: TicketAnswerCall,
    logger: EndpointLogger,
    t: SystemMailboxT,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SystemMailboxSupportResult>> {
    const files = await resolveMailAttachments(input.attachments, {
      user: call.user,
      locale,
      logger,
    });
    if (!files.success) {
      return files;
    }
    const answeredAt = new Date();
    const sent = await SystemMailboxRepository.reply(
      { ...input, attachments: files.data },
      call.user.id,
      logger,
      t,
    );
    if (!sent.success) {
      return sent;
    }
    const { subject, parentMessageId, ...delivery } = sent.data;
    const ticketRef = await fileSupportReply(
      {
        subject,
        to: delivery.toAddress,
        attachments: files.data,
        body: input.body,
        messageId: delivery.messageId,
        waiting: delivery.waiting,
        answeredAt,
        ...(parentMessageId && { parentMessageId }),
      },
      call,
      logger,
    );
    return success({ ...delivery, ticketRef });
  }

  static async reply(
    input: MailContentInput &
      ReplyOverride & { messageUid: number; uidValidity: number },
    userId: string | undefined,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<
    ResponseType<
      SystemMailboxSendResult & { subject: string; parentMessageId?: string }
    >
  > {
    const configResult = await SystemMailboxRepository.getConfig(logger, t);
    if (!configResult.success) {
      return configResult;
    }
    const config = configResult.data;
    const envelope = await SystemMailboxRepository.resolveReplyEnvelope(
      config,
      input,
      logger,
      t,
    );
    if (!envelope.success) {
      return envelope;
    }
    const parentMessageId = envelope.data.reply?.messageId;
    const inboundUid = {
      uid: input.messageUid,
      uidValidity: input.uidValidity,
    };
    // A mail without a Message-ID still has a durable identity in its inbox.
    const id =
      parentMessageId ??
      `imap:${createHash("sha256")
        .update(
          JSON.stringify([
            config.imap.host.toLowerCase(),
            config.imap.port,
            config.imap.username,
            inboundUid.uidValidity,
            inboundUid.uid,
          ]),
        )
        .digest("hex")}`;
    const sent = await SystemMailboxRepository.sendCorrespondence(
      config,
      {
        ...input,
        replyTarget: {
          id,
          messageId: parentMessageId,
          inboundUid,
        },
      },
      envelope.data,
      userId,
      logger,
      t,
    );
    return sent.success
      ? success({
          ...sent.data,
          subject: envelope.data.subject,
          ...(parentMessageId && { parentMessageId }),
        })
      : sent;
  }

  static async saveReplyDraft(
    input: { messageUid: number; uidValidity: number; body: string },
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<{ folder: string; subject: string }>> {
    const configResult = await SystemMailboxRepository.getConfig(logger, t);
    if (!configResult.success) {
      return configResult;
    }
    const config = configResult.data;
    const envelope = await SystemMailboxRepository.resolveReplyEnvelope(
      config,
      input,
      logger,
      t,
    );
    if (!envelope.success) {
      return envelope;
    }

    try {
      const content = await renderMailContent(
        { body: input.body, tagLinks: false },
        envelope.data.to,
        "reply",
        SystemMailboxRepository.deps.now(),
      );
      const draft = await composeMessage(config, {
        ...envelope.data,
        ...content,
        correspondence: true,
      });
      const folder = await appendToDrafts(config.imap, draft.raw);
      return success({ folder, subject: draft.subject });
    } catch (error) {
      logger.error(
        "System mailbox Drafts append failed",
        describeSentFailure(config.imap, parseError(error)),
      );
      return fail({
        message: t("errors.mailConnectionFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
  }

  private static async resolveReplyEnvelope(
    config: SystemMailboxConfig,
    input: { messageUid: number; uidValidity: number },
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<
    ResponseType<{
      to: string;
      subject: string;
      reply: ComposeInput["reply"];
    }>
  > {
    const parent = await SystemMailboxRepository.readFromInbox(
      config,
      input.messageUid,
      input.uidValidity,
      logger,
      t,
    );
    if (!parent.success) {
      return parent;
    }

    const { forwarded, forwardedFrom } = parent.data;
    const replyAddress = (forwardedFrom ?? parent.data.replyAddress)?.trim();
    const recipient = correspondenceRecipient.safeParse(replyAddress);
    const subject = forwarded?.subject ?? parent.data.subject;
    let messageId = (forwarded?.messageId ?? parent.data.messageId).trim();
    let references = forwarded?.references ?? parent.data.references;
    let reply = parent.data.unresolvedForward
      ? undefined
      : buildReplyHeaders(messageId, references);
    let originalLookup:
      | "not-needed"
      | "not-configured"
      | "no-unique-match"
      | "matched" = "not-needed";
    if (
      forwarded &&
      forwardedFrom &&
      !reply &&
      !parent.data.unresolvedForward
    ) {
      const mailbox = resolveSupportMailbox(
        ticketMailSyncEnv,
        config.imap.host,
      );
      originalLookup = "not-configured";
      if (mailbox) {
        try {
          const original = await findOriginalHeader(
            mailbox,
            forwardedFrom,
            forwarded,
          );
          messageId = original?.messageId.trim() ?? "";
          references = original?.references ?? [];
          originalLookup = original ? "matched" : "no-unique-match";
          reply = buildReplyHeaders(messageId, references);
        } catch (error) {
          logger.error(
            "Forwarded mail original lookup failed",
            describeInboxFailure(mailbox.imap, parseError(error)),
          );
          return fail({
            message: t("errors.mailConnectionFailed"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
      }
    }
    const repliesToSelf =
      replyAddress?.toLowerCase() === config.address.toLowerCase();
    const originalUnresolved =
      parent.data.unresolvedForward ||
      Boolean((forwarded || forwardedFrom) && !reply);
    const invalidMessageId = Boolean(messageId && !reply);
    if (
      originalUnresolved ||
      invalidMessageId ||
      !recipient.success ||
      repliesToSelf
    ) {
      const { message, code } = originalUnresolved
        ? {
            message: t("errors.replyOriginalUnresolved"),
            code: "mail-reply-unresolved-forward",
          }
        : invalidMessageId
          ? {
              message: t("errors.replyInvalidMessageId"),
              code: "mail-reply-invalid-message-id",
            }
          : !recipient.success
            ? {
                message: t("errors.cannotReply"),
                code: "mail-reply-no-address",
              }
            : {
                message: t("errors.replySelfAddress"),
                code: "mail-reply-self-address",
              };
      return withRouteFailureSource(
        fail({
          message,
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        code,
        {
          forwarded: forwarded !== undefined,
          unresolvedForward: parent.data.unresolvedForward === true,
          messageIdPresent: messageId.length > 0,
          referenceCount: references.length,
          originalLookup,
        },
      );
    }

    return success({
      to: recipient.data,
      subject: /^re\s*:/i.test(subject) ? subject : `Re: ${subject}`,
      reply,
    });
  }

  private static async sendCorrespondence(
    config: SystemMailboxConfig,
    input: MailContentInput & ReplyOverride & { replyTarget?: ReplyTarget },
    envelope: Pick<ComposeInput, "to" | "subject" | "reply">,
    userId: string | undefined,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<SystemMailboxSendResult>> {
    const validatedOverride = validateReplyOverride(input, t);
    if (!validatedOverride.success) {
      return validatedOverride;
    }
    const parsedTo = correspondenceRecipient.safeParse(envelope.to.trim());
    if (!parsedTo.success) {
      return fail({
        message: t("errors.invalidRecipient"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const deps = SystemMailboxRepository.deps;
      const [shared, outreach] = await Promise.allSettled([
        deps.isSharedSuppressed(parsedTo.data),
        deps.hasOutreachOptOut(parsedTo.data),
      ]);
      if (
        (shared.status === "fulfilled" && shared.value === true) ||
        (outreach.status === "fulfilled" && outreach.value)
      ) {
        return fail({
          message: t("errors.suppressedRecipient"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (
        shared.status === "rejected" ||
        shared.value === null ||
        outreach.status === "rejected"
      ) {
        logger.error("System mailbox suppression check unavailable", {
          sharedList:
            shared.status === "rejected"
              ? `lookup failed: ${parseError(shared.reason).message}`
              : shared.value === null
                ? "rule table is empty (not synced)"
                : "ok",
          outreachOptOut:
            outreach.status === "rejected"
              ? `lookup failed: ${parseError(outreach.reason).message}`
              : "ok",
        });
        return fail({
          message: t("errors.suppressionUnavailable"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return await SystemMailboxRepository.deliver(
        {
          ...config,
          fromName:
            config.fromName === SYSTEM_MAILBOX_DEFAULT_NAME
              ? "Thea (unbottled.ai)"
              : config.fromName,
        },
        {
          ...envelope,
          ...(input.replyTarget && { replyTarget: input.replyTarget }),
          allowSecondReply: input.allowSecondReply,
          secondReplyReason: input.secondReplyReason,
          correspondence: true,
          attachments: input.attachments,
          to: parsedTo.data,
          ...(await renderMailContent(
            input,
            parsedTo.data,
            envelope.reply || input.replyTarget ? "reply" : "outreach",
            deps.now(),
          )),
        },
        userId,
        logger,
        t,
      );
    } catch {
      logger.error("System mailbox correspondence failed");
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async listInbox(
    options: {
      limit: number;
      unreadOnly: boolean;
      beforeUid?: number;
      messageId?: string;
      search?: string;
      folder?: typeof MailListFolderValue;
    },
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<
    ResponseType<
      InboxListing & {
        address: string;
        selectedFolder?: typeof MailListFolderValue;
      }
    >
  > {
    const configResult = await SystemMailboxRepository.getConfig(logger, t);
    if (!configResult.success) {
      return configResult;
    }
    try {
      const limit = Math.min(Math.max(options.limit, 1), MAX_INBOX_LIMIT);
      const inbox = await SystemMailboxRepository.deps.listInbox(
        configResult.data,
        {
          limit,
          unreadOnly: options.unreadOnly,
          beforeUid: options.beforeUid,
          messageId: options.messageId,
          search: options.search,
          folder: options.folder === MailListFolder.SENT ? "sent" : "inbox",
        },
      );
      return success({
        address: configResult.data.address,
        selectedFolder: options.folder,
        ...inbox,
      });
    } catch (error) {
      const inboxError = error instanceof Error ? error : parseError(error);
      logger.error("System mailbox inbox failed", {
        ...describeInboxFailure(configResult.data.imap, inboxError),
        unreadOnly: options.unreadOnly,
      });
      return fail({
        message: t("errors.mailConnectionFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
  }

  static async readMessage(
    input: {
      messageUid: number;
      uidValidity?: number | undefined;
      folder?: typeof MailListFolderValue;
    },
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<
    ResponseType<
      Omit<InboxMessageFull, "uidValidity" | "replyAddress" | "references"> & {
        inboxUidValidity: number;
        selectedFolder?: typeof MailListFolderValue;
      }
    >
  > {
    const configResult = await SystemMailboxRepository.getConfig(logger, t);
    if (!configResult.success) {
      return configResult;
    }
    const result = await SystemMailboxRepository.readFromInbox(
      configResult.data,
      input.messageUid,
      input.uidValidity,
      logger,
      t,
      input.folder === MailListFolder.SENT ? "sent" : "inbox",
    );
    if (!result.success) {
      return result;
    }
    const {
      uid,
      from,
      subject,
      date,
      snippet,
      unread,
      answered,
      uidValidity,
      to,
      messageId,
      bodyText,
      attachments,
    } = result.data;
    return success({
      uid,
      from,
      subject,
      date,
      snippet,
      unread,
      answered,
      inboxUidValidity: uidValidity,
      selectedFolder: input.folder,
      to,
      messageId,
      bodyText,
      attachments,
    });
  }

  static async readMessageAttachments(
    input: { messageUid: number; uidValidity: number },
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<InboxMessageAttachmentsResult>> {
    const configResult = await SystemMailboxRepository.getConfig(logger, t);
    if (!configResult.success) {
      return configResult;
    }
    try {
      const message = await SystemMailboxRepository.deps.readMessageAttachments(
        configResult.data,
        input.messageUid,
      );
      if (!message) {
        return fail({
          message: t("errors.messageNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (message.uidValidity !== input.uidValidity) {
        return fail({
          message: t("errors.staleInbox"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success(message);
    } catch (error) {
      const inboxError = error instanceof Error ? error : parseError(error);
      logger.error("System mailbox attachment read failed", {
        ...describeInboxFailure(configResult.data.imap, inboxError),
      });
      return fail({
        message: t("errors.mailConnectionFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
  }

  private static async readFromInbox(
    config: SystemMailboxConfig,
    uid: number,
    uidValidity: number | undefined,
    logger: EndpointLogger,
    t: SystemMailboxT,
    folder?: DatedMailFolder,
  ): Promise<ResponseType<InboxMessageFull>> {
    try {
      const message = await SystemMailboxRepository.deps.readMessage(
        config,
        uid,
        folder,
      );
      if (!message) {
        return fail({
          message: t("errors.messageNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (uidValidity !== undefined && message.uidValidity !== uidValidity) {
        return fail({
          message: t("errors.staleInbox"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success(message);
    } catch (error) {
      const inboxError = error instanceof Error ? error : parseError(error);
      logger.error("System mailbox read failed", {
        ...describeInboxFailure(config.imap, inboxError),
      });
      return fail({
        message: t("errors.mailConnectionFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
  }

  static async markSeen(
    input: { uidValidity: number; messageUids: string[] },
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<{ markedUids: number[]; missingUids: number[] }>> {
    const configResult = await SystemMailboxRepository.getConfig(logger, t);
    if (!configResult.success) {
      return configResult;
    }
    try {
      const uids = [...new Set(input.messageUids.map(Number))];
      const markedUids = await SystemMailboxRepository.deps.markSeen(
        configResult.data,
        input.uidValidity,
        uids,
      );
      if (markedUids === null) {
        return fail({
          message: t("errors.staleInbox"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success({
        markedUids,
        missingUids: uids.filter((uid) => !markedUids.includes(uid)),
      });
    } catch {
      logger.error("System mailbox flag update failed");
      return fail({
        message: t("errors.mailConnectionFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
  }
}
