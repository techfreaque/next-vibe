/**
 * SMTP Client Repository
 * Routes all email sending through messenger_accounts (channel='EMAIL', provider='SMTP').
 * The old smtp_accounts table is no longer used for sending - only messenger_accounts is.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { and, asc, desc, eq, gt, min, sql } from "drizzle-orm";
import type { Countries, Languages } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import { isModuleOn } from "next-vibe/core/installation-modules/store.server";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type {
  EmailCampaignStageValue,
  EmailJourneyVariantValue,
} from "next-vibe/identity/lead/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { SendMailOptions, Transporter } from "nodemailer";
import { createTransport } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

import { greetRecipient } from "@/messenger/greeting/recipient-name";
import {
  hasNeverContactRecipient,
  neverContactMessage,
} from "@/messenger/never-contact";

import type { MessengerAccount } from "../../../accounts/db";
import { messengerAccounts } from "../../../accounts/db";
import type { CampaignTypeValue } from "../../../accounts/enum";
import {
  CampaignType,
  MessageChannel,
  MessengerAccountStatus,
  MessengerHealthStatus,
  MessengerProvider,
} from "../../../accounts/enum";
import { emails, type NewEmail } from "../../../messages/db";
import { MessageStatus, MessageType } from "../../../messages/enum";
import {
  isSmtpRecipientFailure,
  recordRecipientDeliveryFailure,
} from "../../../messages/recipient-delivery";
import { EmailSecurityType } from "../enum";
import { buildListUnsubscribeHeaders } from "../list-unsubscribe";
import { createMailSinkTransport, isMailSinkActive } from "../mail-sink";
import {
  smtpConnectionLogger,
  smtpTimeoutEvidence,
  withSmtpConnectionEvidence,
} from "./connection-evidence";
import { SMTP_ERROR_MESSAGES } from "./constants";
import type { SmtpClientT } from "./i18n";
import { prepareSmtpEmailLogo } from "./inline-logo";
import { resolvePlainText } from "./plain-text";
import {
  asksForPause,
  bulkPerHour,
  mailLogin,
  pauseBulkMail,
  readBulkRoom,
  returnToBudget,
  type SendBudget,
  takeFromBudget,
} from "./send-budget";
import {
  beginRecoverableSubmission,
  claimSendOnce,
  mailIsRefusedForNow,
  mailWasNotSubmitted,
  prepareRecoverableMail,
  recordRecoverableMail,
  recordRecoverableRejection,
  type RecoverableMail,
  releaseSendOnce,
} from "./send-once";
import { awaitSendSlot } from "./send-pace";
import {
  classifySmtpSubmissionError,
  observeSmtpAcceptance,
  relayQueueIdFromAcceptance,
  type SmtpSubmission,
} from "./submission";
import {
  type ClaimedMail,
  dropReplacedMails,
  keepMail,
  type WaitingAttempt,
} from "./waiting/repository";

type SubmissionObserver = (outcome: SmtpSubmission) => void;

export interface SmtpSelectionCriteria {
  campaignType: typeof CampaignTypeValue;
  emailJourneyVariant: typeof EmailJourneyVariantValue | null;
  emailCampaignStage: typeof EmailCampaignStageValue | null;
  /** Left out: any account of the campaign type serves this mail. */
  country?: Countries;
  language?: Languages;
}

export interface SmtpAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface SmtpSendParams {
  to: string;
  toName?: string;
  ccEmail?: string;
  subject: string;
  templateId?: string;
  html: string;
  text?: string;
  reply?: { messageId: string; references: string[] } | undefined;
  replyTo?: string;
  unsubscribeUrl?: string;
  senderName: string;
  selectionCriteria: SmtpSelectionCriteria;
  /** Explicit messenger account selected by the caller. */
  requiredAccountId?: string;
  /** Submit once through a matching campaign account using this exact sender. */
  singleAttempt?: {
    fromEmail: string;
    captureSentCopy?: boolean;
    /** Marks a notice nobody wrote, so that no mailbox opens a ticket for it. */
    automated?: boolean;
  };
  /** A pre-recorded Message-ID for delivery feedback on a single recipient. */
  deliveryReportMessageId?: string;
  deliveryReportEnvelopeId?: string;
  /** Names a mail that may be sent only once, by any process (send-once.ts). */
  onceKey?: string;
  recoverableMail?: RecoverableMail;
  /** When its code or link stops working: a mail that waits is not sent after. */
  validUntil?: Date;
  /** The `emails` row this mail waited on (waiting/repository.ts). */
  waitingId?: string;
  leadId?: string;
  campaignId?: string;
  attachments?: SmtpAttachment[];
  /**
   * Explicit one-off account (admin test sends). Skips account selection,
   * the mail sink, rate limits and the DB bookkeeping; the message itself is
   * composed exactly like every other send (see buildMailOptions).
   */
  accountOverride?: SmtpAccountOverride;
}

export interface SmtpAccountOverride {
  name: string;
  fromEmail: string;
  fromName: string | null;
  transport: Transporter<SMTPTransport.SentMessageInfo>;
}

export interface SmtpSendResult {
  /** The SMTP submission result. Recipient delivery is asynchronous. */
  messageId: string;
  accountId: string;
  accountName: string;
  accepted: string[];
  rejected: string[];
  response: string;
  sentCopy?: Buffer;
  /** Nothing was submitted yet: the mail goes out by itself. */
  waiting?: true;
}

export interface SmtpCapacityResponseOutput {
  totalCapacity: number;
  remainingCapacity: number;
}

/**
 * Normalised SMTP-specific shape extracted from a MessengerAccount row.
 * All types are inferred directly from MessengerAccount - no duplication.
 */
interface SmtpAccountShape {
  id: MessengerAccount["id"];
  name: MessengerAccount["name"];
  host: string;
  port: number;
  securityType: NonNullable<MessengerAccount["smtpSecurityType"]>;
  username: string;
  password: string;
  fromEmail: string;
  fromName: MessengerAccount["smtpFromName"];
  connectionTimeout: MessengerAccount["smtpConnectionTimeout"];
  status: MessengerAccount["status"];
  isDefault: MessengerAccount["isDefault"];
  priority: MessengerAccount["priority"];
  campaignTypes: MessengerAccount["campaignTypes"];
  emailJourneyVariants: MessengerAccount["emailJourneyVariants"];
  emailCampaignStages: MessengerAccount["emailCampaignStages"];
  countries: MessengerAccount["countries"];
  languages: MessengerAccount["languages"];
  isExactMatch: MessengerAccount["isExactMatch"];
  weight: MessengerAccount["weight"];
  isFailover: MessengerAccount["isFailover"];
  lastUsedAt: MessengerAccount["lastUsedAt"];
}

interface SubmittedEmail {
  subject: string;
  recipientEmail: string;
  recipientName?: string;
  senderEmail: string;
  senderName: string;
  accountId: string;
  inReplyTo?: string | undefined;
  bodyText?: string | undefined;
  envelopeId?: string;
  campaignType: (typeof CampaignType)[keyof typeof CampaignType] | null;
  emailJourneyVariant: string | null;
  emailCampaignStage: string | null;
  leadId?: string;
  campaignId?: string;
  templateId?: string;
  templateName?: string;
}

/** Stands for "no limit" where mails are added up. */
const UNLIMITED_MAILS = 1_000_000;

interface TestConnectionResult {
  success: boolean;
  message: TranslatedKeyType;
}

/**
 * SMTP Repository - reads from messenger_accounts (channel=EMAIL, provider=SMTP)
 */
export class SmtpRepository {
  private static readonly nonexistentMailboxFailures =
    new WeakSet<ErrorResponseType>();
  /** SMTP replies the server sent with a status: decided by that server. */
  private static readonly smtpReplyFailures = new WeakSet<ErrorResponseType>();
  private static readonly retryableSmtpSetupFailures =
    new WeakSet<ErrorResponseType>();
  /** Nothing was handed over, and a later try can work: how long to wait, 0 = not said. */
  private static readonly refusedForNow = new WeakMap<
    ErrorResponseType,
    number
  >();
  /** Refused by the mail server with a permanent (5xx) reply. */
  private static readonly refusedForGood = new WeakSet<ErrorResponseType>();
  /** Handed over, and the mail server's answer got lost. */
  private static readonly unconfirmed = new WeakSet<ErrorResponseType>();

  private static transportCache = new Map<
    string,
    Transporter<SMTPTransport.SentMessageInfo>
  >();

  private static readonly SMTP_ACTIVE_CONDITIONS = [
    eq(messengerAccounts.channel, MessageChannel.EMAIL),
    eq(messengerAccounts.provider, MessengerProvider.SMTP),
    eq(messengerAccounts.status, MessengerAccountStatus.ACTIVE),
    // The platform ops mailbox never takes part in campaign/failover selection
    eq(messengerAccounts.isSystem, false),
  ] as const;

  private static toSmtpShape(row: MessengerAccount): SmtpAccountShape {
    return {
      id: row.id,
      name: row.name,
      host: row.smtpHost ?? "",
      port: row.smtpPort ?? 587,
      securityType: row.smtpSecurityType ?? EmailSecurityType.STARTTLS,
      username: row.smtpUsername ?? "",
      password: row.smtpPassword ?? "",
      fromEmail: row.smtpFromEmail ?? "",
      fromName: row.smtpFromName,
      connectionTimeout: row.smtpConnectionTimeout,
      status: row.status,
      isDefault: row.isDefault,
      priority: row.priority,
      campaignTypes: row.campaignTypes,
      emailJourneyVariants: row.emailJourneyVariants,
      emailCampaignStages: row.emailCampaignStages,
      countries: row.countries,
      languages: row.languages,
      isExactMatch: row.isExactMatch,
      weight: row.weight,
      isFailover: row.isFailover,
      lastUsedAt: row.lastUsedAt,
    };
  }

  /** Uses normal pacing and bookkeeping with exactly one envelope recipient and one SMTP attempt. */
  static async submitTrackedRecipient(
    data: Omit<
      SmtpSendParams,
      "ccEmail" | "accountOverride" | "singleAttempt"
    > & {
      fromEmail: string;
      deliveryReportMessageId: string;
      deliveryReportEnvelopeId: string;
    },
    user: JwtPayloadType,
    t: SmtpClientT,
    logger: EndpointLogger,
  ): Promise<SmtpSubmission> {
    let submission: SmtpSubmission | undefined;
    const result = await this.sendEmail(
      {
        ...data,
        ccEmail: undefined,
        accountOverride: undefined,
        singleAttempt: { fromEmail: data.fromEmail },
      },
      user,
      t,
      logger,
      (outcome) => {
        submission = outcome;
      },
    );
    return (
      submission ?? {
        kind: "definite",
        phase: "pre-submit",
        retryable: true,
        ...(!result.success && { response: result.message.slice(0, 1000) }),
      }
    );
  }

  /**
   * Send a mail. App mail that is refused for now waits and goes out by itself,
   * which is a success for the caller: it must not send the mail again. Bulk
   * mail, test sends and observed submissions stay with their caller.
   */
  static async sendEmail(
    data: SmtpSendParams,
    user: JwtPayloadType,
    t: SmtpClientT,
    logger: EndpointLogger,
    observe?: SubmissionObserver,
  ): Promise<ResponseType<SmtpSendResult>> {
    // Every app mail passes here: the one place that knows who reads it.
    data = await greetRecipient(data, logger);
    if (data.validUntil && data.templateId) {
      await dropReplacedMails(data.to, data.templateId, logger).catch(
        (error: Error) => {
          logger.error("Could not drop replaced mails", parseError(error));
        },
      );
    }
    const result = await SmtpRepository.submitEmail(
      data,
      user,
      t,
      logger,
      observe,
    );
    if (
      result.success ||
      observe ||
      data.accountOverride ||
      SmtpRepository.isBulkMail(data)
    ) {
      return result;
    }
    const retryAfterMs = SmtpRepository.waitAfter(result);
    if (retryAfterMs === undefined) {
      return result;
    }
    try {
      return (
        (await SmtpRepository.keepForLater(data, retryAfterMs, logger)) ??
        result
      );
    } catch (error) {
      logger.error("Refused mail could not be kept", parseError(error), {
        kind: data.templateId ?? data.selectionCriteria.campaignType,
      });
      return result;
    }
  }

  /** How long a refused mail has to wait; undefined = waiting does not help. */
  private static waitAfter(failure: ErrorResponseType): number | undefined {
    return (
      SmtpRepository.refusedForNow.get(failure) ??
      (failure.cause && SmtpRepository.refusedForNow.get(failure.cause))
    );
  }

  private static async keepForLater(
    data: SmtpSendParams,
    retryAfterMs: number,
    logger: EndpointLogger,
  ): Promise<ResponseType<SmtpSendResult> | undefined> {
    const lookup = await SmtpRepository.getSmtpAccountWithCriteria(
      data.selectionCriteria,
      logger,
      data.singleAttempt?.fromEmail,
      data.requiredAccountId,
    );
    if (lookup.status !== "found") {
      return undefined;
    }
    const { account } = lookup;
    const messageId = await keepMail(
      data,
      SmtpRepository.emailRow(SmtpRepository.submittedEmail(data, account)),
      retryAfterMs,
      logger,
    );
    return messageId
      ? success({
          messageId,
          accountId: account.id,
          accountName: account.name,
          accepted: [data.to],
          rejected: [],
          response: "",
          waiting: true,
        })
      : undefined;
  }

  /** One attempt for a mail that waited. */
  static async submitWaitingMail(
    { id, mail }: ClaimedMail,
    user: JwtPayloadType,
    t: SmtpClientT,
    logger: EndpointLogger,
  ): Promise<WaitingAttempt & { sent?: SmtpSendResult }> {
    const result = await SmtpRepository.submitEmail(
      {
        ...mail.params,
        attachments: mail.attachments.map((file) => ({
          ...file,
          content: Buffer.from(file.content, "base64"),
        })),
        deliveryReportMessageId: mail.messageId,
        waitingId: id,
      },
      user,
      t,
      logger,
    );
    if (result.success) {
      return { state: "done", sent: result.data };
    }
    if (SmtpRepository.unconfirmed.has(result)) {
      return { state: "unconfirmed" };
    }
    const { errorKey } = result.errorType;
    if (errorKey === ErrorResponseTypes.CONFLICT.errorKey) {
      return { state: "done" };
    }
    if (
      SmtpRepository.refusedForGood.has(result) ||
      SmtpRepository.isNonexistentMailboxFailure(result) ||
      errorKey === ErrorResponseTypes.FORBIDDEN.errorKey
    ) {
      return { state: "refused", error: result.message };
    }
    const retryAfterMs = SmtpRepository.waitAfter(result) ?? 0;
    return {
      state: "later",
      error: result.message,
      retryAfterMs,
      byServer: retryAfterMs === 0,
    };
  }

  /** Send through the database-configured SMTP accounts, with retry and fallback. */
  private static async submitEmail(
    data: SmtpSendParams,
    user: JwtPayloadType,
    t: SmtpClientT,
    logger: EndpointLogger,
    observe?: SubmissionObserver,
  ): Promise<ResponseType<SmtpSendResult>> {
    if (hasNeverContactRecipient(data.to, data.ccEmail)) {
      observe?.({ kind: "definite", phase: "pre-submit", retryable: false });
      logger.warn("Mail refused: recipient is on the never-contact list");
      return fail({
        message: neverContactMessage(),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (data.unsubscribeUrl && !(await isModuleOn("newsletter"))) {
      observe?.({ kind: "definite", phase: "pre-submit", retryable: false });
      logger.error("Mail refused: its unsubscribe link leads nowhere", {
        campaignType: data.selectionCriteria.campaignType,
      });
      return fail({
        message: t("sending.errors.newsletterOff"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      logger.info("Sending email via SMTP service", {
        userId: user.id,
      });

      if (data.recoverableMail && !data.recoverableMail.retryId) {
        await recordRecoverableMail(data.recoverableMail, {
          recipientEmail: data.to,
          recipientName: data.toName,
          senderEmail: "",
          senderName: data.senderName,
          type: SmtpRepository.getEmailTypeFromCampaign(
            data.selectionCriteria.campaignType,
          ),
          templateId: data.templateId,
          subject: data.subject,
          bodyText: data.text,
          bodyHtml: data.html,
        });
      }

      // Every mail waits for its destination group's slot (send-pace.ts), so
      // a mass due event can never burst one provider again.
      if (!isMailSinkActive()) {
        const pace = await awaitSendSlot(
          data.to,
          SmtpRepository.isBulkMail(data),
        );
        if (!pace.allowed) {
          observe?.({
            kind: "definite",
            phase: "pre-submit",
            retryable: true,
            retryAfterMs: pace.retryAfterMs,
          });
          logger.info(OperationalOutcome.MAIL_SEND_PACED, {
            group: pace.group.key,
            retryAfterSeconds: Math.ceil(pace.retryAfterMs / 1_000),
          });
          const held = fail({
            message: t("sending.errors.paced.title", {
              group: pace.group.key,
              seconds: String(Math.ceil(pace.retryAfterMs / 1_000)),
            }),
            errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
          });
          SmtpRepository.refusedForNow.set(held, pace.retryAfterMs);
          return held;
        }
      }

      if (data.accountOverride && !data.recoverableMail) {
        return await SmtpRepository.sendWithAccountOverride(
          data,
          data.accountOverride,
          logger,
          t,
        );
      }

      const accountLookup = await this.getSmtpAccountWithCriteria(
        data.selectionCriteria,
        logger,
        data.singleAttempt?.fromEmail,
        data.requiredAccountId,
      );
      if (accountLookup.status === "databaseError") {
        return fail({
          message: t("sending.errors.server.detail", {
            error: accountLookup.error,
          }),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }
      const primaryAccount =
        accountLookup.status === "found" ? accountLookup.account : null;
      if (!primaryAccount) {
        if (
          isMailSinkActive() &&
          !data.recoverableMail &&
          data.singleAttempt &&
          !data.requiredAccountId &&
          !data.singleAttempt.captureSentCopy
        ) {
          // A local preview can keep the requested From header without
          // provisioning a real SMTP account for that address.
          observe?.({ kind: "unknown", phase: "smtp" });
          const result = await createMailSinkTransport(logger).sendMail(
            SmtpRepository.buildMailOptions(data, {
              fromEmail: data.singleAttempt.fromEmail,
              fromName: null,
            }),
          );
          observe?.(
            observeSmtpAcceptance(
              data.to,
              result.accepted,
              result.response,
              result.messageId,
            ),
          );
          return success({
            messageId: result.messageId,
            accountId: "",
            accountName: "Local mail sink",
            accepted: result.accepted,
            rejected: result.rejected,
            response: result.response,
          });
        }
        if (observe) {
          logger.error("No SMTP account matched tracked submission", {
            messageId: data.deliveryReportMessageId,
            campaignType: data.selectionCriteria.campaignType,
          });
        }
        const isLeadCampaign =
          data.selectionCriteria.campaignType === CampaignType.LEAD_CAMPAIGN;

        if (isLeadCampaign) {
          return fail({
            message: t("sending.errors.no_account.detail_criteria", {
              campaignType: data.selectionCriteria.campaignType,
              // Em dash reads the same in every locale; "null" would be
              // untranslated English leaking into a user-facing message.
              journeyVariant: data.selectionCriteria.emailJourneyVariant ?? "—",
              campaignStage: data.selectionCriteria.emailCampaignStage ?? "—",
              country: data.selectionCriteria.country ?? "—",
              language: data.selectionCriteria.language ?? "—",
            }),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        return fail({
          message: t("sending.errors.no_account.detail_campaign", {
            campaignType: data.selectionCriteria.campaignType,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      if (data.singleAttempt || data.recoverableMail || data.waitingId) {
        return await SmtpRepository.performEmailSend(
          data,
          primaryAccount,
          logger,
          t,
          observe,
        );
      }

      const primaryResult = await SmtpRepository.attemptEmailSendWithRetry(
        data,
        primaryAccount,
        false,
        logger,
        t,
      );
      if (primaryResult.success || data.requiredAccountId) {
        return primaryResult;
      }

      // Another account would get the same permanent address rejection, and
      // a deferral is retried by the caller later, never through another
      // account now.
      if (
        SmtpRepository.isBadRecipientError(primaryResult.message) ||
        SmtpRepository.isDeferredFailure(primaryResult)
      ) {
        return primaryResult;
      }

      logger.info(
        "Primary SMTP account failed after retries, trying fallback",
        {
          to: data.to,
          primaryAccountId: primaryAccount.id,
          primaryError: primaryResult.message,
        },
      );

      const fallbackAccount = await this.getFallbackSmtpAccount(logger);
      if (
        !fallbackAccount ||
        fallbackAccount.id === primaryAccount.id ||
        // The server itself answered with a status: another account on the
        // same server meets the same decision.
        (SmtpRepository.smtpReplyFailures.has(primaryResult) &&
          fallbackAccount.host.toLowerCase() ===
            primaryAccount.host.toLowerCase())
      ) {
        return primaryResult;
      }

      const fallbackResult = await SmtpRepository.attemptEmailSendWithRetry(
        data,
        fallbackAccount,
        true,
        logger,
        t,
      );
      if (
        fallbackResult.success ||
        SmtpRepository.isNonexistentMailboxFailure(fallbackResult) ||
        SmtpRepository.isDeferredFailure(fallbackResult)
      ) {
        return fallbackResult;
      }

      logger.error("All SMTP accounts failed", {
        primaryAccountId: primaryAccount.id,
        fallbackAccountId: fallbackAccount.id,
        primaryErrorKey: primaryResult.errorType.errorKey,
        fallbackErrorKey: fallbackResult.errorType.errorKey,
        refusalDetail: {
          to: data.to,
          primaryError: primaryResult.message,
          fallbackError: fallbackResult.message,
        },
      });

      return fallbackResult;
    } catch (error) {
      return SmtpRepository.criticalSendFailure(
        error instanceof Error ? error : parseError(error),
        data,
        logger,
        t,
      );
    }
  }

  /** An unexpected send failure: one error row, never a second from a wrapper. */
  private static criticalSendFailure(
    error: Error,
    params: SmtpSendParams,
    logger: EndpointLogger,
    t: SmtpClientT,
  ): ResponseType<never> {
    if (SmtpRepository.isNonexistentMailbox(error)) {
      return SmtpRepository.nonexistentMailbox(
        t,
        logger,
        params.selectionCriteria,
        null,
      );
    }
    const parsed = parseError(error);
    logger.error(
      "Critical error in email sending",
      parsed,
      smtpTimeoutEvidence(error),
    );
    const failure = fail({
      message: t("sending.errors.server.detail", {
        error: parsed.message,
      }),
      errorType: ErrorResponseTypes.EMAIL_ERROR,
    });
    // Logged right here: the wrapper must not add a second row.
    SmtpRepository.smtpReplyFailures.add(failure);
    return failure;
  }

  private static markRetryableSmtpSetupFailure(
    failure: ErrorResponseType,
    submission: SmtpSubmission | null,
    error: Error | null,
  ): ErrorResponseType {
    if (error && mailIsRefusedForNow(error)) {
      SmtpRepository.refusedForNow.set(failure, 0);
    } else if (error && mailWasNotSubmitted(error)) {
      SmtpRepository.refusedForGood.add(failure);
    }
    if (
      submission?.kind === "definite" &&
      submission.phase === "pre-submit" &&
      submission.retryable
    ) {
      SmtpRepository.retryableSmtpSetupFailures.add(failure);
    }
    return failure;
  }

  /**
   * Get total sending capacity across all active SMTP accounts
   */
  static async getTotalSendingCapacity(
    data: Record<string, never>,
    user: JwtPayloadType,
    t: SmtpClientT,
    logger: EndpointLogger,
  ): Promise<ResponseType<SmtpCapacityResponseOutput>> {
    try {
      logger.debug("Getting total sending capacity", { userId: user.id, data });

      const rows = await db
        .select()
        .from(messengerAccounts)
        .where(and(...SmtpRepository.SMTP_ACTIVE_CONDITIONS));

      if (rows.length === 0) {
        return success({ totalCapacity: 0, remainingCapacity: 0 });
      }

      const { perHour, room } = await SmtpRepository.bulkCapacity(
        rows.map((row) => SmtpRepository.toSmtpShape(row)),
      );
      return success({ totalCapacity: perHour, remainingCapacity: room });
    } catch (error) {
      logger.error("Error getting total sending capacity", parseError(error));
      return fail({
        message: t("sending.errors.capacity.title", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      });
    }
  }

  /** What a login may send an hour: the lowest limit among its accounts. */
  private static async sendBudget(
    account: Pick<SmtpAccountShape, "host" | "username">,
  ): Promise<SendBudget> {
    const [row] = await db
      .select({ limit: min(messengerAccounts.smtpRateLimitPerHour) })
      .from(messengerAccounts)
      .where(
        and(
          ...SmtpRepository.SMTP_ACTIVE_CONDITIONS,
          sql`lower(${messengerAccounts.smtpHost}) = lower(${account.host})`,
          sql`lower(${messengerAccounts.smtpUsername}) = lower(${account.username})`,
          gt(messengerAccounts.smtpRateLimitPerHour, 0),
        ),
      );
    return {
      login: mailLogin(account.host, account.username),
      limitPerHour: row?.limit ?? null,
    };
  }

  /** Bulk mails an hour and right now, each login counted once. */
  private static async bulkCapacity(
    accounts: readonly SmtpAccountShape[],
  ): Promise<{ perHour: number; room: number }> {
    const logins = new Map(
      accounts.map((account) => [
        mailLogin(account.host, account.username),
        account,
      ]),
    );
    let perHour = 0;
    let room = 0;
    for (const account of logins.values()) {
      const budget = await SmtpRepository.sendBudget(account);
      const free = await readBulkRoom(budget);
      perHour +=
        budget.limitPerHour === null
          ? UNLIMITED_MAILS
          : bulkPerHour(budget.limitPerHour);
      room += free ?? UNLIMITED_MAILS;
    }
    return { perHour, room };
  }

  /** Bulk mails the accounts of this campaign type may send, for jobs that plan ahead. */
  static async bulkCapacityFor(
    campaignType: typeof CampaignTypeValue,
  ): Promise<{ perHour: number; room: number }> {
    const rows = await db
      .select()
      .from(messengerAccounts)
      .where(
        and(
          ...SmtpRepository.SMTP_ACTIVE_CONDITIONS,
          sql`${messengerAccounts.campaignTypes} @> ${JSON.stringify([campaignType])}`,
        ),
      );
    // Without an account of its own a mail leaves through a fallback account.
    return rows.length
      ? SmtpRepository.bulkCapacity(
          rows.map((row) => SmtpRepository.toSmtpShape(row)),
        )
      : { perHour: UNLIMITED_MAILS, room: UNLIMITED_MAILS };
  }

  /**
   * Bulk mail is what a reader can unsubscribe from, or what a campaign sends.
   * Everything else is app mail: somebody waits for it.
   */
  private static isBulkMail(params: SmtpSendParams): boolean {
    const type = SmtpRepository.getEmailTypeFromCampaign(
      params.selectionCriteria.campaignType,
    );
    return (
      params.unsubscribeUrl !== undefined ||
      type === MessageType.MARKETING ||
      type === MessageType.LEAD_CAMPAIGN
    );
  }

  /**
   * Test SMTP account connection (by messenger_accounts ID)
   */
  static async testConnection(
    data: { accountId: string },
    user: JwtPayloadType,
    t: SmtpClientT,
    logger: EndpointLogger,
  ): Promise<ResponseType<TestConnectionResult>> {
    try {
      logger.info("Testing SMTP connection", {
        accountId: data.accountId,
        userId: user.id,
      });

      const [row] = await db
        .select()
        .from(messengerAccounts)
        .where(eq(messengerAccounts.id, data.accountId))
        .limit(1);

      if (!row) {
        return fail({
          message: t("sending.errors.no_account.detail_account", {
            accountId: data.accountId,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const account = SmtpRepository.toSmtpShape(row);
      const transportResult = await SmtpRepository.getTransport(
        account,
        logger,
        t,
      );
      if (!transportResult.success) {
        // The inner failure now carries its own detail in the message text, so
        // forwarding it verbatim keeps everything the params used to add.
        return fail({
          message: transportResult.message,
          errorType:
            transportResult.errorType || ErrorResponseTypes.EMAIL_ERROR,
          cause: transportResult,
        });
      }

      await transportResult.data.verify();
      await SmtpRepository.updateAccountHealth(data.accountId, true, logger);

      return success({ success: true, message: t("enums.testResult.success") });
    } catch (error) {
      await SmtpRepository.updateAccountHealth(
        data.accountId,
        false,
        logger,
        parseError(error).message,
      );

      return fail({
        message: t("sending.errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Get SMTP account using enhanced selection criteria (from messenger_accounts)
   */
  private static async getSmtpAccountWithCriteria(
    selectionCriteria: SmtpSelectionCriteria,
    logger: EndpointLogger,
    requiredFromEmail?: string,
    requiredAccountId?: string,
  ): Promise<
    | { status: "found"; account: SmtpAccountShape }
    | { status: "none" }
    | { status: "databaseError"; error: string }
  > {
    try {
      const sqlConditions = [...SmtpRepository.SMTP_ACTIVE_CONDITIONS];

      const isLeadCampaign =
        selectionCriteria?.campaignType === CampaignType.LEAD_CAMPAIGN;

      if (!requiredAccountId && selectionCriteria?.campaignType) {
        sqlConditions.push(
          sql`${messengerAccounts.campaignTypes} @> ${JSON.stringify([selectionCriteria.campaignType])}`,
        );
      }

      if (requiredAccountId) {
        sqlConditions.push(eq(messengerAccounts.id, requiredAccountId));
      } else if (requiredFromEmail) {
        sqlConditions.push(
          eq(messengerAccounts.smtpFromEmail, requiredFromEmail),
        );
      } else if (isLeadCampaign) {
        if (selectionCriteria?.emailJourneyVariant) {
          sqlConditions.push(
            sql`${messengerAccounts.emailJourneyVariants} @> ${JSON.stringify([selectionCriteria.emailJourneyVariant])}`,
          );
        }
        if (selectionCriteria?.emailCampaignStage) {
          sqlConditions.push(
            sql`${messengerAccounts.emailCampaignStages} @> ${JSON.stringify([selectionCriteria.emailCampaignStage])}`,
          );
        }
        if (selectionCriteria?.country) {
          sqlConditions.push(
            sql`${messengerAccounts.countries} @> ${JSON.stringify([selectionCriteria.country])}`,
          );
        }
        if (selectionCriteria?.language) {
          sqlConditions.push(
            sql`${messengerAccounts.languages} @> ${JSON.stringify([selectionCriteria.language])}`,
          );
        }
      } else {
        if (selectionCriteria?.emailJourneyVariant) {
          sqlConditions.push(
            sql`${messengerAccounts.emailJourneyVariants} @> ${JSON.stringify([selectionCriteria.emailJourneyVariant])}`,
          );
        }
        if (selectionCriteria?.emailCampaignStage) {
          sqlConditions.push(
            sql`${messengerAccounts.emailCampaignStages} @> ${JSON.stringify([selectionCriteria.emailCampaignStage])}`,
          );
        }
        if (selectionCriteria?.country) {
          sqlConditions.push(
            sql`${messengerAccounts.countries} @> ${JSON.stringify([selectionCriteria.country])}`,
          );
        }
        if (selectionCriteria?.language) {
          sqlConditions.push(
            sql`${messengerAccounts.languages} @> ${JSON.stringify([selectionCriteria.language])}`,
          );
        }
      }

      const rows = await db
        .select()
        .from(messengerAccounts)
        .where(and(...sqlConditions))
        .orderBy(
          desc(messengerAccounts.priority),
          asc(messengerAccounts.lastUsedAt),
        );

      if (rows.length === 0) {
        if (requiredFromEmail || requiredAccountId) {
          return { status: "none" };
        }
        if (isLeadCampaign) {
          logger.error(
            "No SMTP accounts match lead campaign criteria - strict matching required",
            {
              campaignType: selectionCriteria.campaignType,
              emailJourneyVariant:
                selectionCriteria.emailJourneyVariant ?? null,
              emailCampaignStage: selectionCriteria.emailCampaignStage ?? null,
              country: selectionCriteria.country ?? null,
              language: selectionCriteria.language ?? null,
            },
          );
          return { status: "none" };
        }

        logger.info("No accounts match criteria, trying fallback");

        const fallbackRows = await db
          .select()
          .from(messengerAccounts)
          .where(
            and(
              ...SmtpRepository.SMTP_ACTIVE_CONDITIONS,
              eq(messengerAccounts.isExactMatch, false),
            ),
          )
          .orderBy(
            desc(messengerAccounts.isDefault),
            desc(messengerAccounts.priority),
          )
          .limit(1);

        if (fallbackRows.length === 0) {
          logger.error("No active SMTP messenger accounts available", {
            campaignType: selectionCriteria.campaignType ?? null,
            emailJourneyVariant: selectionCriteria.emailJourneyVariant ?? null,
            emailCampaignStage: selectionCriteria.emailCampaignStage ?? null,
            country: selectionCriteria.country ?? null,
            language: selectionCriteria.language ?? null,
          });
          return { status: "none" };
        }

        logger.info("Using fallback SMTP account", {
          accountId: fallbackRows[0].id,
          accountName: fallbackRows[0].name,
        });

        return {
          status: "found",
          account: SmtpRepository.toSmtpShape(fallbackRows[0]),
        };
      }

      return { status: "found", account: SmtpRepository.toSmtpShape(rows[0]) };
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Error getting SMTP account with criteria", parsed);
      return { status: "databaseError", error: parsed.message };
    }
  }

  /**
   * Get any available SMTP account as fallback
   */
  private static async getFallbackSmtpAccount(
    logger: EndpointLogger,
  ): Promise<SmtpAccountShape | null> {
    try {
      const rows = await db
        .select()
        .from(messengerAccounts)
        .where(and(...SmtpRepository.SMTP_ACTIVE_CONDITIONS))
        .orderBy(
          desc(messengerAccounts.isDefault),
          desc(messengerAccounts.priority),
        )
        .limit(1);

      if (rows.length === 0) {
        logger.error(
          "No active SMTP messenger accounts available for fallback",
        );
        return null;
      }

      logger.info("Using fallback SMTP account", {
        accountId: rows[0].id,
        accountName: rows[0].name,
      });

      return SmtpRepository.toSmtpShape(rows[0]);
    } catch (error) {
      logger.error("Error getting fallback SMTP account", parseError(error));
      return null;
    }
  }

  /**
   * Build an uncached transport from explicit connection params (no DB row).
   * Same nodemailer options as the account transports. Used by the platform
   * system mailbox, whose credentials come from env at runtime.
   */
  static createTransportFromParams(params: {
    host: string;
    port: number;
    secure: boolean;
    username: string;
    password: string;
  }): Transporter<SMTPTransport.SentMessageInfo> {
    return createTransport({
      host: params.host,
      port: params.port,
      secure: params.secure,
      auth: { user: params.username, pass: params.password },
      connectionTimeout: 30000,
      logger: smtpConnectionLogger,
    });
  }

  /**
   * Create or get cached SMTP transport
   */
  private static async getTransport(
    account: SmtpAccountShape,
    logger: EndpointLogger,
    t: SmtpClientT,
  ): Promise<ResponseType<Transporter<SMTPTransport.SentMessageInfo>>> {
    // Non-production never talks to a real mail server (see mail-sink.ts).
    if (isMailSinkActive()) {
      return success(createMailSinkTransport(logger));
    }

    // A changed login needs a new connection, so the login is part of the key.
    const cacheKey = JSON.stringify([
      account.id,
      account.host,
      account.port,
      account.securityType,
      account.username,
      account.password,
    ]);

    if (SmtpRepository.transportCache.has(cacheKey)) {
      const cached = SmtpRepository.transportCache.get(cacheKey);
      if (cached) {
        return success(cached);
      }
    }

    try {
      const transportConfig: SMTPTransport.Options = {
        host: account.host,
        port: account.port,
        secure: account.securityType === EmailSecurityType.SSL,
        auth: {
          user: account.username,
          pass: account.password,
        },
        connectionTimeout: account.connectionTimeout || 30000,
        logger: smtpConnectionLogger,
      };

      if (account.securityType === EmailSecurityType.STARTTLS) {
        transportConfig.requireTLS = true;
      }

      const transport = createTransport(transportConfig);
      await withSmtpConnectionEvidence(() => transport.verify());

      SmtpRepository.transportCache.set(cacheKey, transport);
      return success(transport);
    } catch (error) {
      const smtpError = error instanceof Error ? error : null;
      const parsed = parseError(error);
      logger.error("Error creating SMTP transport", {
        accountId: account.id,
        accountName: account.name,
        error: parsed.message,
        ...smtpTimeoutEvidence(smtpError),
      });

      await SmtpRepository.updateAccountHealth(
        account.id,
        false,
        logger,
        parsed.message,
      );

      const failure = fail({
        message: t("sending.errors.server.detail_account", {
          accountName: account.name,
          accountId: account.id,
          error: parsed.message,
        }),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      });
      return SmtpRepository.markRetryableSmtpSetupFailure(
        failure,
        smtpError ? classifySmtpSubmissionError(smtpError) : null,
        smtpError,
      );
    }
  }

  /**
   * Attempt to send email with retry logic for connection issues
   */
  private static async attemptEmailSendWithRetry(
    params: SmtpSendParams,
    account: SmtpAccountShape,
    isFallback: boolean,
    logger: EndpointLogger,
    t: SmtpClientT,
    maxRetries = 2,
  ): Promise<ResponseType<SmtpSendResult>> {
    let lastError: ResponseType<SmtpSendResult> | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        logger.debug("Attempting email send", {
          to: params.to,
          accountId: account.id,
          accountName: account.name,
          attempt,
          maxRetries,
          isFallback,
        });

        const result = await this.performEmailSend(params, account, logger, t);

        if (result.success) {
          if (attempt > 1) {
            logger.debug("Email send succeeded after retry", {
              to: params.to,
              accountId: account.id,
              attempt,
              previousErrors: lastError?.message,
            });
          }
          return result;
        }

        if (
          SmtpRepository.isNonexistentMailboxFailure(result) ||
          SmtpRepository.isDeferredFailure(result)
        ) {
          return result;
        }
        lastError = result;

        const isRetryable =
          SmtpRepository.retryableSmtpSetupFailures.has(result) ||
          (result.cause !== undefined &&
            SmtpRepository.retryableSmtpSetupFailures.has(result.cause)) ||
          this.isRetryableError(result.message);
        if (
          SmtpRepository.smtpReplyFailures.has(result) &&
          (!isRetryable || attempt === maxRetries)
        ) {
          // performEmailSend already logged the server's reply with its status.
          break;
        }
        if (!isRetryable || attempt === maxRetries) {
          logger.error(
            "Email send failed - not retryable or max retries reached",
            {
              accountId: account.id,
              attempt,
              maxRetries,
              errorKey: result.errorType.errorKey,
              isRetryable,
              refusalDetail: {
                to: params.to,
                error: result.message,
              },
            },
          );
          break;
        }

        const delayMs = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        logger.debug("Retrying email send after delay", {
          to: params.to,
          accountId: account.id,
          attempt,
          delayMs,
          error: result.message,
        });

        await new Promise<void>((resolve) => {
          setTimeout(resolve, delayMs);
        });
      } catch (error) {
        const errorMessage = parseError(error).message;
        lastError = fail({
          message: t("sending.errors.server.detail_attempt", {
            accountId: account.id,
            attempt: attempt.toString(),
            error: errorMessage,
          }),
          errorType: ErrorResponseTypes.EMAIL_ERROR,
        });

        const isRetryable = this.isRetryableError(errorMessage);
        if (!isRetryable || attempt === maxRetries) {
          break;
        }

        const delayMs = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        await new Promise<void>((resolve) => {
          setTimeout(resolve, delayMs);
        });
      }
    }

    return (
      lastError ||
      fail({
        message: t("sending.errors.server.detail_exhausted", {
          accountId: account.id,
        }),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      })
    );
  }

  private static isRetryableError(errorMessage: string): boolean {
    const retryablePatterns =
      /greeting|timeout|connect|refused|unreachable|reset|temporary/i;
    return retryablePatterns.test(errorMessage);
  }

  private static isNonexistentMailbox(error: Error): boolean {
    return (
      "responseCode" in error &&
      error.responseCode === 550 &&
      "command" in error &&
      error.command === "RCPT TO" &&
      "response" in error &&
      typeof error.response === "string" &&
      /\b550[ -]+5\.1\.1\b/.test(error.response)
    );
  }

  /** Permanent address rejections from the destination (enhanced status 5.1.x). */
  static isBadRecipientError(errorMessage: string): boolean {
    return /\b5\.1\.\d{1,2}\b/.test(errorMessage);
  }

  /** A failure already logged once where it happened (an SMTP reply with its status, or the critical catch). */
  static isSmtpReplyFailure(error: ErrorResponseType): boolean {
    return SmtpRepository.smtpReplyFailures.has(error);
  }

  /** A temporary (4xx) SMTP reply or a send-pace hold: try again later. */
  static isDeferredFailure(error: ErrorResponseType): boolean {
    return (
      error.errorType.errorKey === ErrorResponseTypes.TOO_MANY_REQUESTS.errorKey
    );
  }

  static isNonexistentMailboxFailure(error: ErrorResponseType): boolean {
    return SmtpRepository.nonexistentMailboxFailures.has(error);
  }

  private static nonexistentMailbox(
    t: SmtpClientT,
    logger: EndpointLogger,
    criteria: SmtpSelectionCriteria,
    accountId: string | null,
  ): ResponseType<never> {
    logger.error("[SMTP] Recipient mailbox does not exist", {
      smtpStatus: 550,
      enhancedStatus: "5.1.1",
      command: "RCPT TO",
      campaignType: criteria.campaignType,
      accountId,
      refusalDetail: {
        transport: accountId === null ? "direct" : "selected-account",
        retryDecision: "permanent-recipient-rejection",
      },
    });
    const failure = fail({
      message: t("sending.errors.server.detail", { error: "550 5.1.1" }),
      errorType: ErrorResponseTypes.EMAIL_ERROR,
    });
    SmtpRepository.nonexistentMailboxFailures.add(failure);
    return failure;
  }

  /**
   * The one place a message is composed: From, To, Reply-To, subject, HTML
   * with the inline cid logo, plain text and List-Unsubscribe headers.
   */
  static buildMailOptions(
    params: SmtpSendParams,
    account: Pick<SmtpAccountShape, "fromEmail" | "fromName">,
  ): SendMailOptions & {
    dsn?: {
      ret: "HDRS";
      envid: string;
      notify: Array<"FAILURE" | "DELAY">;
    };
  } {
    const resolvedSenderName = account.fromName ?? params.senderName;
    const deliveryReportMessageId =
      params.deliveryReportMessageId ??
      (params.selectionCriteria.campaignType === CampaignType.SYSTEM &&
      !params.ccEmail &&
      !params.accountOverride
        ? `<delivery-${randomUUID()}@${account.fromEmail.split("@").at(-1)}>`
        : undefined);
    const reportId = deliveryReportMessageId?.slice(1, -1);
    // Keep an envelope-only token in the DSN so a visible Message-ID cannot
    // be used to fabricate delivery. RFC 3461 caps ENVID at 100 characters.
    const receiptId =
      params.deliveryReportEnvelopeId ??
      (reportId && reportId.length <= 67
        ? `${reportId}~${randomUUID().replaceAll("-", "")}`
        : undefined);
    const preparedLogo = prepareSmtpEmailLogo(params.html);
    const mergedAttachments = [
      ...(preparedLogo.attachments ?? []),
      ...(params.attachments ?? []).map((att) => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType,
      })),
    ];
    return {
      from: `${resolvedSenderName} <${account.fromEmail}>`,
      to: params.toName ? `${params.toName} <${params.to}>` : params.to,
      cc: params.ccEmail,
      replyTo: params.replyTo,
      inReplyTo: params.reply?.messageId,
      references: params.reply?.references,
      subject: params.subject,
      html: preparedLogo.html,
      attachments: mergedAttachments.length > 0 ? mergedAttachments : undefined,
      text: resolvePlainText(params.html, params.text),
      headers: {
        ...buildListUnsubscribeHeaders(params.to, params.unsubscribeUrl),
        ...(params.singleAttempt?.automated && {
          "Auto-Submitted": "auto-generated",
        }),
      },
      ...(deliveryReportMessageId && {
        messageId: deliveryReportMessageId,
        dsn: {
          ret: "HDRS",
          envid: receiptId ?? deliveryReportMessageId.slice(1, -1),
          notify: ["FAILURE", "DELAY"],
        },
      }),
    };
  }

  /** Admin test send through an explicitly given account. */
  /**
   * A 4xx reply is temporary (RFC 5321): the server asks us to try again
   * later. Nothing failed for good, so the mail stays with the caller as
   * deferred, the same contract as a send-pace hold (TOO_MANY_REQUESTS):
   * pending, no delivery failure, no suppression, retried on the caller's
   * next run. Prod 2026-12-19 15:28: our MTA answered RCPT with "450 4.4.1
   * ... held until the SES route is live", the app called it "not
   * retryable", tried the lead-campaign account through the same MTA and
   * wrote 5 error rows for one signup code.
   */
  private static deferredReply(
    account: { id: string; name: string },
    evidence: { stage: string; command: string | undefined; status: number },
    errorMessage: string,
    params: SmtpSendParams,
    logger: EndpointLogger,
    t: SmtpClientT,
  ): ErrorResponseType {
    logger.error("[SMTP] Temporary rejection, mail deferred", {
      accountId: account.id || null,
      campaignType: params.selectionCriteria.campaignType,
      smtpFailureEvidence: evidence,
      enhancedStatus: /\b4\.\d{1,3}\.\d{1,3}\b/.exec(errorMessage)?.[0] ?? null,
    });
    const deferred = fail({
      message: t("sending.errors.server.detail_account", {
        accountName: account.name,
        accountId: account.id,
        error: errorMessage,
      }),
      errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
    });
    SmtpRepository.smtpReplyFailures.add(deferred);
    SmtpRepository.refusedForNow.set(deferred, 0);
    return deferred;
  }

  private static async sendWithAccountOverride(
    params: SmtpSendParams,
    account: SmtpAccountOverride,
    logger: EndpointLogger,
    t: SmtpClientT,
  ): Promise<ResponseType<SmtpSendResult>> {
    let result: SMTPTransport.SentMessageInfo;
    try {
      result = await withSmtpConnectionEvidence(() =>
        account.transport.sendMail(
          SmtpRepository.buildMailOptions(params, account),
        ),
      );
    } catch (error) {
      const status =
        error instanceof Error &&
        "responseCode" in error &&
        typeof error.responseCode === "number"
          ? error.responseCode
          : undefined;
      if (status !== undefined && status >= 400 && status < 500) {
        return SmtpRepository.deferredReply(
          { id: "", name: account.name },
          {
            stage: "smtp-send",
            command:
              error instanceof Error &&
              "command" in error &&
              typeof error.command === "string"
                ? error.command
                : undefined,
            status,
          },
          parseError(error).message,
          params,
          logger,
          t,
        );
      }
      return SmtpRepository.criticalSendFailure(
        error instanceof Error ? error : parseError(error),
        params,
        logger,
        t,
      );
    }
    logger.info("SMTP relay accepted email through explicit account", {
      messageId: result.messageId,
      accountName: account.name,
      to: params.to,
    });
    return success({
      messageId: result.messageId,
      accountId: "",
      accountName: account.name,
      accepted: result.accepted,
      rejected: result.rejected,
      response: result.response,
    });
  }

  /**
   * Perform the actual email sending with an account
   */
  private static async performEmailSend(
    params: SmtpSendParams,
    account: SmtpAccountShape,
    logger: EndpointLogger,
    t: SmtpClientT,
    observe?: SubmissionObserver,
  ): Promise<ResponseType<SmtpSendResult>> {
    let stage: "budget" | "transport" | "compose" | "smtp-send" | "post-send" =
      "budget";
    let login = "";
    let budgetId: string | undefined;
    let onceId: string | undefined;
    let recoverableId: string | undefined;
    let recoverableMessageId: string | undefined;
    try {
      const budget = await SmtpRepository.sendBudget(account);
      login = budget.login;
      budgetId = await takeFromBudget(
        budget,
        SmtpRepository.isBulkMail(params),
      );
      if (!budgetId) {
        logger.info(OperationalOutcome.MAIL_BULK_HELD, {
          accountId: account.id,
          limitPerHour: budget.limitPerHour,
        });
        return fail({
          message: t("sending.errors.bulk_hold.title"),
          errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
        });
      }

      stage = "transport";
      const transportResult = await SmtpRepository.getTransport(
        account,
        logger,
        t,
      );
      if (!transportResult.success) {
        // The inner failure now carries its own detail in the message text, so
        // forwarding it verbatim keeps everything the params used to add.
        return fail({
          message: transportResult.message,
          errorType:
            transportResult.errorType || ErrorResponseTypes.EMAIL_ERROR,
          cause: transportResult,
        });
      }

      const transport = transportResult.data;

      const resolvedSenderName = account.fromName ?? params.senderName;
      stage = "compose";
      const messageId = params.waitingId
        ? params.deliveryReportMessageId
        : params.recoverableMail
          ? `<delivery-${randomUUID()}@${account.fromEmail.split("@").at(-1)}>`
          : undefined;
      const mailOptions = SmtpRepository.buildMailOptions(
        messageId ? { ...params, deliveryReportMessageId: messageId } : params,
        account,
      );
      // Compose once so the IMAP copy has the same MIME and Message-ID as SMTP.
      const prepared = params.singleAttempt?.captureSentCopy
        ? await createTransport({
            streamTransport: true,
            buffer: true,
            newline: "windows",
          }).sendMail(mailOptions)
        : undefined;
      const rawOptions =
        prepared && Buffer.isBuffer(prepared.message)
          ? {
              raw: prepared.message,
              envelope: prepared.envelope,
              messageId: prepared.messageId,
              subject: mailOptions.subject,
              dsn: mailOptions.dsn,
            }
          : undefined;
      const record = {
        ...SmtpRepository.submittedEmail(params, account),
        envelopeId:
          mailOptions.dsn?.envid === mailOptions.messageId?.slice(1, -1)
            ? undefined
            : mailOptions.dsn?.envid,
      };
      if (params.waitingId && messageId) {
        const claimed = await beginRecoverableSubmission(
          params.waitingId,
          messageId,
          false,
          {
            subject: params.subject,
            senderEmail: account.fromEmail,
            senderName: resolvedSenderName,
            accountId: account.id,
          },
          record.envelopeId,
          true,
        );
        if (!claimed) {
          return fail({
            message: t("sending.errors.inProgress"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        recoverableId = params.waitingId;
        recoverableMessageId = messageId;
      } else if (params.recoverableMail && messageId) {
        const claim = await prepareRecoverableMail(
          params.recoverableMail,
          params.to,
        );
        if (claim.state === "accepted") {
          return success({
            messageId: claim.messageId,
            accountId: account.id,
            accountName: account.name,
            accepted: [params.to],
            rejected: [],
            response: "",
          });
        }
        if (
          claim.state !== "ready" ||
          !(await beginRecoverableSubmission(
            claim.rowId,
            messageId,
            claim.retry,
            {
              subject: params.subject,
              senderEmail: account.fromEmail,
              senderName: resolvedSenderName,
              accountId: account.id,
              bodyText: params.text,
              bodyHtml: params.html,
            },
            record.envelopeId,
          ))
        ) {
          return fail({
            message: t("sending.errors.inProgress"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        recoverableId = claim.rowId;
        recoverableMessageId = messageId;
      } else if (params.onceKey) {
        const claim = await claimSendOnce(
          params.onceKey,
          SmtpRepository.emailRow(record),
          logger,
        );
        if (claim.state === "busy") {
          return fail({
            message: t("sending.errors.inProgress"),
            errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
          });
        }
        if (claim.state === "closed") {
          return success({
            messageId: claim.messageId,
            accountId: account.id,
            accountName: account.name,
            accepted: [params.to],
            rejected: [],
            response: "",
          });
        }
        onceId = claim.id;
      }
      stage = "smtp-send";
      observe?.({ kind: "unknown", phase: "smtp" });
      const result = await withSmtpConnectionEvidence(() =>
        transport.sendMail(rawOptions ?? mailOptions),
      );
      stage = "post-send";
      if (result.accepted?.length) {
        budgetId = undefined;
      }
      observe?.(
        observeSmtpAcceptance(
          params.to,
          result.accepted ?? [],
          result.response,
          result.messageId,
        ),
      );
      if (recoverableId && recoverableMessageId && !result.accepted?.length) {
        await recordRecoverableRejection(
          recoverableId,
          recoverableMessageId,
          result.response,
        );
      }
      if (onceId && !result.accepted?.length) {
        await releaseSendOnce(onceId);
      }

      if (result.rejected && result.rejected.length > 0) {
        const rejectedReason =
          typeof result.rejected[0] === "string"
            ? result.rejected[0]
            : SMTP_ERROR_MESSAGES.CLIENT_ERROR;

        await SmtpRepository.updateAccountHealth(
          account.id,
          false,
          logger,
          rejectedReason,
        );

        return fail({
          message: t("sending.errors.rejected.title", {
            recipient: params.to,
            reason: rejectedReason,
          }),
          errorType: ErrorResponseTypes.EMAIL_ERROR,
        });
      }

      if (!result.accepted || result.accepted.length === 0) {
        await SmtpRepository.updateAccountHealth(
          account.id,
          false,
          logger,
          SMTP_ERROR_MESSAGES.CLIENT_ERROR,
        );

        return fail({
          message: t("sending.errors.no_recipients.title", {
            recipient: params.to,
          }),
          errorType: ErrorResponseTypes.EMAIL_ERROR,
        });
      }

      if (recoverableId && recoverableMessageId) {
        const queueId = relayQueueIdFromAcceptance(result.response);
        await db
          .update(emails)
          .set({
            sentAt: new Date(),
            status: MessageStatus.SENT,
            waitingMail: null,
            nextAttemptAt: null,
            error: null,
            updatedAt: new Date(),
            ...(queueId && {
              metadata: sql`(coalesce(${emails.metadata}::jsonb, '{}'::jsonb) || jsonb_build_object('smtpRelayQueueId', ${queueId}::text))::json`,
            }),
          })
          .where(
            and(
              eq(emails.id, recoverableId),
              eq(emails.messageId, recoverableMessageId),
              eq(emails.status, MessageStatus.PENDING),
            ),
          );
      } else {
        // Campaign mail too: a delivery report finds its mail only here.
        await this.recordEmailInDatabase(
          {
            ...record,
            id: onceId,
            messageId: result.messageId,
            relayQueueId: relayQueueIdFromAcceptance(result.response),
          },
          logger,
        );
      }

      await this.updateAccountUsage(account.id, logger);
      await SmtpRepository.updateAccountHealth(account.id, true, logger);

      logger.info("SMTP relay accepted email", {
        messageId: result.messageId,
        accountId: account.id,
        accountName: account.name,
      });

      return success({
        messageId: result.messageId,
        accountId: account.id,
        accountName: account.name,
        accepted: result.accepted,
        rejected: result.rejected,
        response: result.response,
        ...(rawOptions && { sentCopy: rawOptions.raw }),
      });
    } catch (error) {
      const smtpError =
        stage === "smtp-send" && error instanceof Error ? error : null;
      const submission = smtpError
        ? classifySmtpSubmissionError(smtpError)
        : null;
      if (smtpError && submission) {
        observe?.(submission);
        if (
          recoverableId &&
          recoverableMessageId &&
          mailWasNotSubmitted(smtpError)
        ) {
          await recordRecoverableRejection(
            recoverableId,
            recoverableMessageId,
            smtpError.message,
          );
        }
        if (onceId && mailWasNotSubmitted(smtpError)) {
          await releaseSendOnce(onceId);
        }
      }
      if (
        stage === "smtp-send" &&
        !params.ccEmail &&
        (params.deliveryReportMessageId ||
          params.selectionCriteria.campaignType === CampaignType.SYSTEM) &&
        error instanceof Error &&
        isSmtpRecipientFailure(error)
      ) {
        await recordRecipientDeliveryFailure(
          params.to,
          new Date(),
          undefined,
          logger,
          { source: "smtp-reply", responseCode: error.responseCode },
        ).catch((failure: Error) => {
          logger.error(
            "Could not record SMTP recipient failure",
            parseError(failure),
          );
        });
      }
      if (
        error instanceof Error &&
        SmtpRepository.isNonexistentMailbox(error)
      ) {
        return SmtpRepository.nonexistentMailbox(
          t,
          logger,
          params.selectionCriteria,
          account.id,
        );
      }
      const parsed = parseError(error);
      const command =
        smtpError &&
        "command" in smtpError &&
        typeof smtpError.command === "string"
          ? /^(?:CONN|EHLO|HELO|STARTTLS|AUTH(?: PLAIN| LOGIN| XOAUTH2| CRAM-MD5)?|MAIL FROM|RCPT TO|DATA|QUIT)$/.exec(
              smtpError.command.trim().toUpperCase(),
            )?.[0]
          : undefined;
      const smtpStatus =
        smtpError &&
        "responseCode" in smtpError &&
        typeof smtpError.responseCode === "number" &&
        Number.isInteger(smtpError.responseCode) &&
        smtpError.responseCode >= 200 &&
        smtpError.responseCode < 600
          ? smtpError.responseCode
          : undefined;
      const errorMessage = parsed.message;
      // The answer got lost: the mail server may have counted the mail.
      if (submission?.kind === "unknown") {
        budgetId = undefined;
      }
      if (smtpStatus !== undefined && smtpStatus >= 400 && smtpStatus < 500) {
        if (asksForPause(smtpStatus)) {
          await pauseBulkMail(login);
        }
        return SmtpRepository.deferredReply(
          { id: account.id, name: account.name },
          { stage, command, status: smtpStatus },
          errorMessage,
          params,
          logger,
          t,
        );
      }
      logger.error("Error performing email send", parsed, {
        accountId: account.id,
        smtpFailureEvidence: { stage, command, status: smtpStatus },
        ...smtpTimeoutEvidence(smtpError),
      });

      const isConnectionError =
        /greeting|timeout|connect|refused|unreachable/i.test(errorMessage);
      if (isConnectionError) {
        await SmtpRepository.updateAccountHealth(
          account.id,
          false,
          logger,
          errorMessage,
        );
      }

      const failure = fail({
        message: t("sending.errors.server.detail_account", {
          accountName: account.name,
          accountId: account.id,
          error: errorMessage,
        }),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      });
      if (smtpStatus !== undefined) {
        SmtpRepository.smtpReplyFailures.add(failure);
      }
      if (smtpError && !mailWasNotSubmitted(smtpError)) {
        SmtpRepository.unconfirmed.add(failure);
      }
      return SmtpRepository.markRetryableSmtpSetupFailure(
        failure,
        submission,
        smtpError,
      );
    } finally {
      if (budgetId) {
        await returnToBudget(login, budgetId);
      }
    }
  }

  private static submittedEmail(
    params: SmtpSendParams,
    account: SmtpAccountShape,
  ): SubmittedEmail {
    const { campaignType, emailJourneyVariant, emailCampaignStage } =
      params.selectionCriteria;
    return {
      subject: params.subject,
      recipientEmail: params.to,
      recipientName: params.toName,
      senderEmail: account.fromEmail,
      senderName: account.fromName ?? params.senderName,
      accountId: account.id,
      inReplyTo: params.reply?.messageId,
      bodyText: params.reply ? params.text : undefined,
      campaignType,
      emailJourneyVariant,
      emailCampaignStage,
      leadId: params.leadId,
      campaignId: params.campaignId,
      templateId: params.templateId,
      templateName:
        emailJourneyVariant && emailCampaignStage
          ? `${emailJourneyVariant}_${emailCampaignStage}`
          : undefined,
    };
  }

  private static emailRow(emailData: SubmittedEmail): NewEmail {
    return {
      subject: emailData.subject,
      recipientEmail: emailData.recipientEmail,
      recipientName: emailData.recipientName,
      senderEmail: emailData.senderEmail,
      senderName: emailData.senderName,
      accountId: emailData.accountId,
      inReplyTo: emailData.inReplyTo,
      bodyText: emailData.bodyText,
      type: SmtpRepository.getEmailTypeFromCampaign(emailData.campaignType),
      templateId: emailData.templateId,
      templateName:
        emailData.templateName ||
        `${emailData.emailJourneyVariant}_${emailData.emailCampaignStage}`,
      leadId: emailData.leadId,
      metadata: {
        campaignType: emailData.campaignType?.toString(),
        smtpEnvelopeId: emailData.envelopeId,
        emailJourneyVariant: emailData.emailJourneyVariant?.toString(),
        emailCampaignStage: emailData.emailCampaignStage?.toString(),
        campaignId: emailData.campaignId,
      },
    };
  }

  /**
   * Record email in database for tracking and rate limiting
   */
  private static async recordEmailInDatabase(
    emailData: SubmittedEmail & {
      id: string | undefined;
      messageId: string;
      relayQueueId: string | undefined;
    },
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      const email = SmtpRepository.emailRow(emailData);
      const sent = {
        ...email,
        ...(emailData.relayQueueId && {
          metadata: {
            ...email.metadata,
            smtpRelayQueueId: emailData.relayQueueId,
          },
        }),
        messageId: emailData.messageId,
        status: MessageStatus.SENT,
        sentAt: new Date(),
      };
      await db
        .insert(emails)
        .values({ ...sent, id: emailData.id })
        .onConflictDoUpdate({ target: emails.id, set: sent });
    } catch (error) {
      logger.error("Error recording email in database", parseError(error));
    }
  }

  private static getEmailTypeFromCampaign(
    campaignType: (typeof CampaignType)[keyof typeof CampaignType] | null,
  ): (typeof MessageType)[keyof typeof MessageType] {
    switch (campaignType) {
      case CampaignType.LEAD_CAMPAIGN:
        return MessageType.LEAD_CAMPAIGN;
      case CampaignType.NEWSLETTER:
      case CampaignType.SIGNUP_NURTURE:
      case CampaignType.RETENTION:
      case CampaignType.WINBACK:
        return MessageType.MARKETING;
      case CampaignType.TRANSACTIONAL:
        return MessageType.TRANSACTIONAL;
      case CampaignType.NOTIFICATION:
        return MessageType.NOTIFICATION;
      case CampaignType.SYSTEM:
        return MessageType.SYSTEM;
      default:
        return MessageType.TRANSACTIONAL;
    }
  }

  /**
   * Update account usage statistics in messenger_accounts
   */
  private static async updateAccountUsage(
    accountId: string,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      await db
        .update(messengerAccounts)
        .set({
          messagesSentToday: sql`messages_sent_today + 1`,
          messagesSentTotal: sql`messages_sent_total + 1`,
          lastUsedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(messengerAccounts.id, accountId));
    } catch (error) {
      logger.error("Error updating account usage", parseError(error));
    }
  }

  /**
   * Update account health status in messenger_accounts
   */
  static async updateAccountHealth(
    accountId: string,
    isSuccess: boolean,
    logger: EndpointLogger,
    errorMessage?: string,
  ): Promise<void> {
    try {
      if (isSuccess) {
        await db
          .update(messengerAccounts)
          .set({
            healthStatus: MessengerHealthStatus.HEALTHY,
            consecutiveFailures: 0,
            lastHealthCheck: new Date(),
            lastFailureAt: null,
            lastFailureReason: null,
            updatedAt: new Date(),
          })
          .where(eq(messengerAccounts.id, accountId));
      } else {
        await db
          .update(messengerAccounts)
          .set({
            healthStatus: MessengerHealthStatus.UNHEALTHY,
            consecutiveFailures: sql`consecutive_failures + 1`,
            lastHealthCheck: new Date(),
            lastFailureAt: new Date(),
            lastFailureReason: errorMessage,
            updatedAt: new Date(),
          })
          .where(eq(messengerAccounts.id, accountId));
      }
    } catch (error) {
      logger.error("Error updating account health", parseError(error));
    }
  }
}
