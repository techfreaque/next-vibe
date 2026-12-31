/**
 * Lifecycle mail transport. The engine talks to this interface only, so tests
 * inject a recording mock and never touch SMTP.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CampaignType } from "@/messenger/accounts/enum";
import { scopedTranslation as smtpScopedTranslation } from "@/messenger/providers/email/smtp-client/i18n";
import { SmtpRepository } from "@/messenger/providers/email/smtp-client/repository";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import { PLATFORM_SENDER } from "@/messenger/system-mailbox/platform-send";

import { lifecycleReplyAddress } from "./reply-address";

export interface LifecycleMail {
  to: string;
  subject: string;
  html: string;
  text: string;
  locale: CountryLanguage;
  /** Newsletter-only contact (no account) vs registered user. */
  newsletterOnly: boolean;
  signup?: boolean;
  messageId?: string;
  /** Billing notice (payment failed): sent as TRANSACTIONAL. */
  transactional?: boolean;
  leadId: string | null;
  /** Human unsubscribe page; its presence adds the RFC 8058 one-click headers. Null for billing notices. */
  unsubscribeUrl: string | null;
  /** Used when the mail account has no sender name of its own. */
  senderName: string;
}

export interface LifecycleTransport {
  send(
    mail: LifecycleMail,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ messageId: string }>>;
  /** Mails the mail logins take right now; left out = no limit. */
  room?(): Promise<number>;
}

/** Production transport: SMTP account selection by campaign type (messenger_accounts). */
export const smtpLifecycleTransport: LifecycleTransport = {
  async room() {
    return (await SmtpRepository.bulkCapacityFor(CampaignType.NOTIFICATION))
      .room;
  },
  async send(mail, logger) {
    const { language, country } = getLanguageAndCountryFromLocale(mail.locale);
    const smtpT = smtpScopedTranslation.scopedT(mail.locale).t;
    const sent = await SmtpSendingRepository.sendEmail(
      {
        to: mail.to,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        senderName: mail.senderName,
        unsubscribeUrl: mail.unsubscribeUrl ?? undefined,
        replyTo: lifecycleReplyAddress(mail.locale),
        singleAttempt: mail.signup ? { fromEmail: PLATFORM_SENDER } : undefined,
        deliveryReportMessageId: mail.messageId,
        selectionCriteria: {
          // Registered users get journey mail from the platform's own
          // unbottled.ai account (NOTIFICATION = "System Email" on prod). The
          // SIGNUP_NURTURE type routed it through the lead-campaign account
          // (a different sending domain), which users don't recognize.
          campaignType: mail.signup
            ? CampaignType.SYSTEM
            : mail.transactional
              ? CampaignType.TRANSACTIONAL
              : mail.newsletterOnly
                ? CampaignType.NEWSLETTER
                : CampaignType.NOTIFICATION,
          emailJourneyVariant: null,
          emailCampaignStage: null,
          country,
          language,
        },
        leadId: mail.leadId ?? undefined,
      },
      logger,
      smtpT,
    );
    if (!sent.success) {
      return fail({
        message: sent.message,
        // A send-pace hold (TOO_MANY_REQUESTS) is not a failure: the engine
        // keeps the step due.
        errorType:
          sent.errorType.errorKey ===
          ErrorResponseTypes.TOO_MANY_REQUESTS.errorKey
            ? ErrorResponseTypes.TOO_MANY_REQUESTS
            : ErrorResponseTypes.EMAIL_ERROR,
        cause: sent,
      });
    }
    return success({ messageId: sent.data.messageId });
  },
};
