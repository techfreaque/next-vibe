/**
 * Email Sending Repository
 * Core service for sending emails using React Email rendering
 */

import "server-only";

import {
  type Countries,
  CountriesArr,
  type CountryLanguage,
  type Languages,
  LanguagesArr,
} from "next-vibe/core/i18n/core/config";
import { scopedTranslation as sharedScopedTranslation } from "next-vibe/core/i18n/shared";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type {
  EmailCampaignStageValue,
  EmailJourneyVariantValue,
} from "next-vibe/identity/lead/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";
import { z } from "zod";

import { configScopedTranslation } from "@/env/i18n";

import type { CampaignTypeValue } from "../../../../accounts/enum";
import { CampaignType } from "../../../../accounts/enum";
import { findUnfilledPlaceholders } from "../../../../registry/placeholders";
import { scopedTranslation } from "../i18n";
import type {
  SmtpAccountOverride,
  SmtpAttachment,
  SmtpSelectionCriteria,
  SmtpSendParams,
  SmtpSendResult,
} from "../repository";
import { SmtpRepository } from "../repository";
import { SmtpSendingRepository } from "../sending/repository";

type SendEmailContent =
  | { jsx: JSX.Element; html?: never }
  | { html: string; jsx?: never };

type SendEmailParams = SendEmailContent & {
  text?: string;
  subject: string;
  /** Names the kind of mail in `emails` and in errors: a template's `meta.id`. */
  templateId: string;
  /** When the code or link in it stops working. */
  validUntil?: Date;
  /** A person or a log wrote subject and text: "{{" is not a missing value. */
  writtenText?: boolean;
  toEmail: string;
  toName: string;
  ccEmail?: string;
  locale: CountryLanguage;
  senderName?: string;
  campaignType?: typeof CampaignTypeValue;
  emailJourneyVariant?: typeof EmailJourneyVariantValue | null;
  emailCampaignStage?: typeof EmailCampaignStageValue | null;
  reply?: SmtpSendParams["reply"];
  replyToEmail?: string;
  replyToName?: string;
  unsubscribeUrl?: string;
  leadId?: string;
  campaignId?: string;
  selectionCriteriaOverride?: SmtpSelectionCriteria;
  singleAttempt?: SmtpSendParams["singleAttempt"];
  onceKey?: SmtpSendParams["onceKey"];
  recoverableMail?: SmtpSendParams["recoverableMail"];
  attachments?: SmtpAttachment[];
  /** Admin test sends only: deliver through this exact account. */
  accountOverride?: SmtpAccountOverride;
};

interface SendEmailResult {
  result: SmtpSendResult;
}

const recipientSchema = z.email();

export class EmailSendingRepository {
  private static isLanguage(value: string): value is Languages {
    return LanguagesArr.some((language) => language === value);
  }

  private static isCountry(value: string): value is Countries {
    return CountriesArr.some((country) => country === value);
  }

  private static mapLocaleToSelectionCriteria(locale: CountryLanguage): {
    country: Countries;
    language: Languages;
  } | null {
    const parts = locale.split("-");
    if (parts.length !== 2) {
      return null;
    }
    const [languagePart, countryPart] = parts;
    if (
      !EmailSendingRepository.isLanguage(languagePart) ||
      !EmailSendingRepository.isCountry(countryPart)
    ) {
      return null;
    }
    return { country: countryPart, language: languagePart };
  }

  /**
   * A text that needs a value its caller never passed reaches the customer as
   * "{{credits}}". Reported by name, and still sent: a receipt must not be lost.
   */
  private static reportUnfilledPlaceholders(
    params: SendEmailParams,
    html: string,
    logger: EndpointLogger,
  ): void {
    const inSubject = findUnfilledPlaceholders(params.subject);
    // Raw HTML bodies are alerts that quote log text.
    const inBody =
      params.html === undefined
        ? [
            ...new Set([
              ...findUnfilledPlaceholders(html),
              ...findUnfilledPlaceholders(params.text ?? ""),
            ]),
          ]
        : [];
    if (inSubject.length === 0 && inBody.length === 0) {
      return;
    }
    logger.error("Email sent with an unfilled placeholder", {
      template: params.templateId,
      campaignType: params.campaignType ?? CampaignType.SYSTEM,
      locale: params.locale,
      inSubject,
      inBody,
    });
  }

  static async sendEmail(
    params: SendEmailParams,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SendEmailResult>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      if (
        !recipientSchema.safeParse(params.toEmail).success ||
        (params.ccEmail !== undefined &&
          !recipientSchema.safeParse(params.ccEmail).success)
      ) {
        logger.error("[SMTP] Invalid recipient address", {
          campaignType: params.campaignType ?? CampaignType.SYSTEM,
          locale: params.locale,
        });
        return fail({
          message: sharedScopedTranslation
            .scopedT(locale)
            .t("errorTypes.validation_error"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      logger.debug("Email sending initiated", { locale: params.locale });

      const rawHtml: string =
        params.html !== undefined
          ? params.html
          : await (await import("@react-email/render")).render(params.jsx);

      if (!params.writtenText) {
        EmailSendingRepository.reportUnfilledPlaceholders(
          params,
          rawHtml,
          logger,
        );
      }

      const localeMapping = EmailSendingRepository.mapLocaleToSelectionCriteria(
        params.locale,
      );
      if (!localeMapping) {
        logger.error("Invalid locale format", { locale: params.locale });
        return fail({
          message: t("emailSending.email.errors.invalid_locale", {
            recipient: params.toEmail,
            locale: params.locale,
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const { country, language } = localeMapping;
      const selectionCriteria: SmtpSelectionCriteria =
        params.selectionCriteriaOverride ?? {
          campaignType: params.campaignType ?? CampaignType.SYSTEM,
          emailJourneyVariant: params.emailJourneyVariant ?? null,
          emailCampaignStage: params.emailCampaignStage ?? null,
          country,
          language,
        };

      const { t: configT } = configScopedTranslation.scopedT(params.locale);

      const emailResponse = await SmtpSendingRepository.sendEmail(
        {
          to: params.toEmail,
          toName: params.toName,
          ccEmail: params.ccEmail,
          subject: params.subject,
          templateId: params.templateId,
          validUntil: params.validUntil,
          html: rawHtml,
          text: params.text,
          replyTo:
            params.replyToName && params.replyToEmail
              ? `${params.replyToName} <${params.replyToEmail}>`
              : params.replyToEmail,
          reply: params.reply,
          unsubscribeUrl: params.unsubscribeUrl,
          senderName: params.senderName ?? configT("appName"),
          selectionCriteria,
          singleAttempt: params.singleAttempt,
          onceKey: params.onceKey,
          recoverableMail: params.recoverableMail,
          leadId: params.leadId,
          campaignId: params.campaignId,
          attachments: params.attachments,
          accountOverride: params.accountOverride,
        },
        logger,
        t,
      );

      if (!emailResponse.success) {
        if (
          SmtpRepository.isNonexistentMailboxFailure(emailResponse) ||
          // Deferred (4xx reply or send-pace hold): logged once where it
          // happened; the caller keeps the mail for a later run.
          SmtpRepository.isDeferredFailure(emailResponse) ||
          // The server's reply was logged once, with its status, where it
          // came back.
          SmtpRepository.isSmtpReplyFailure(emailResponse)
        ) {
          return emailResponse;
        }
        logger.error("Email sending failed", {
          error: emailResponse.message,
        });
        // The inner failure now carries its own detail in the message text, so
        // forwarding it verbatim keeps everything the params used to add.
        return fail({
          message: emailResponse.message,
          errorType: emailResponse.errorType ?? ErrorResponseTypes.EMAIL_ERROR,
          cause: emailResponse,
        });
      }

      logger.debug("Email sent successfully", {
        toEmail: params.toEmail,
        subject: params.subject,
        messageId: emailResponse.data.messageId,
        accountUsed: emailResponse.data.accountName,
      });

      return success({
        result: {
          messageId: emailResponse.data.messageId,
          accountId: emailResponse.data.accountId,
          accountName: emailResponse.data.accountName,
          accepted: emailResponse.data.accepted,
          rejected: emailResponse.data.rejected,
          response: emailResponse.data.response,
          ...(emailResponse.data.waiting && { waiting: true }),
          ...(emailResponse.data.sentCopy && {
            sentCopy: emailResponse.data.sentCopy,
          }),
        },
      });
    } catch (error) {
      logger.error("Email sending error", parseError(error), {
        toEmail: params.toEmail,
        subject: params.subject,
      });
      return fail({
        message: t("emailSending.email.errors.sending_failed", {
          recipient: params.toEmail,
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      });
    }
  }
}
