import "server-only";

import { render } from "@react-email/render";
import { eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactClientRepository } from "@/contact/repository-client";
import { configScopedTranslation } from "@/env/i18n";
import { emailService } from "@/leads/campaigns/emails";
import { renderWrittenNewsletter } from "@/leads/campaigns/emails/journeys/written-newsletter.email";
import { CampaignType } from "@/messenger/accounts/enum";
import { sinkMail } from "@/messenger/providers/email/mail-sink";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { scopedTranslation as smtpTranslation } from "@/messenger/providers/email/smtp-client/i18n";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import { PLATFORM_SENDER } from "@/messenger/system-mailbox/platform-send";

import { readNewsletterScope } from "../scope";
import type { NewsletterTestInput, NewsletterTestOutput } from "./definition";
import { checkNewsletterText, prepareNewsletterEdition } from "./edition";
import { scopedTranslation } from "./i18n";
import { versionLocale } from "./mail-text";

export class NewsletterWriteRepository {
  static async write(
    data: NewsletterTestInput,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<NewsletterTestOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const scope = await readNewsletterScope(
      data.platformNewsletter ? undefined : data.companyId,
      user,
      locale,
      logger,
      t("failed"),
    );
    if (!scope.success) {
      return scope;
    }
    const local = coreEnv.NODE_ENV !== Environment.PRODUCTION;
    if (scope.data && (!local || data.confirmation)) {
      return fail({
        message: t("companySendUnavailable"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (data.testTo && scope.data) {
      // Only the platform's own admins may name another address.
      return fail({
        message: t("companySendUnavailable"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (!data.confirmation) {
      const sender = scope.data
        ? { name: scope.data.name, address: scope.data.email }
        : {
            name: configScopedTranslation.scopedT(locale).t("appName"),
            address: PLATFORM_SENDER,
          };
      if (!sender.address) {
        return fail({
          message: t("senderMissing"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return this.sendTest(data, user, locale, logger, {
        ...sender,
        address: sender.address,
      });
    }
    if (local) {
      return fail({
        message: scopedTranslation.scopedT(locale).t("sendUnavailable"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return prepareNewsletterEdition(data, data.confirmation, locale, logger);
  }

  private static async sendTest(
    data: NewsletterTestInput,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    sender: { name: string; address: string },
  ): Promise<ResponseType<NewsletterTestOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [account] = await db
        .select({ email: users.email, verified: users.emailVerified })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      if (!account?.email || !account.verified) {
        return fail({
          message: t("missingAddress"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const text = checkNewsletterText(data, locale);
      if (!text.success) {
        return text;
      }
      const recipient = data.testTo ?? account.email;
      const captured = coreEnv.NODE_ENV !== Environment.PRODUCTION;
      for (const version of text.data) {
        const mailLocale = version.language
          ? versionLocale(version.language)
          : locale;
        const label = [version.language, version.group].filter(Boolean);
        const subject = t("testSubject", {
          subject: label.length
            ? `${label.join(", ")}: ${version.subject}`
            : version.subject,
        });
        const unsubscribeUrl = emailService.generateUnsubscribeUrl(
          coreEnv.NEXT_PUBLIC_APP_URL,
          recipient,
          mailLocale,
        );
        const mail = renderWrittenNewsletter({
          version,
          to: recipient,
          locale: mailLocale,
          // A tracked link signs the visit to this account: never in a mail
          // that somebody else opens.
          tracking: data.testTo
            ? createTrackingContext(mailLocale)
            : createTrackingContext(mailLocale, user.leadId, user.id),
          unsubscribeUrl,
        });
        const html = await render(mail.jsx);
        const plain = await render(mail.jsx, { plainText: true });
        const replyTo = contactClientRepository.getSupportEmail(mailLocale);
        if (captured) {
          // A test on a development instance must stay local even when other mail can leave it.
          await sinkMail(
            {
              from: sender,
              to: recipient,
              replyTo,
              subject,
              html,
              text: plain,
            },
            logger,
          );
          continue;
        }
        const delivery = await SmtpSendingRepository.sendEmail(
          {
            to: recipient,
            subject,
            html,
            text: plain,
            senderName: sender.name,
            replyTo,
            unsubscribeUrl,
            selectionCriteria: {
              campaignType: CampaignType.NEWSLETTER,
              emailJourneyVariant: null,
              emailCampaignStage: null,
            },
          },
          logger,
          smtpTranslation.scopedT(mailLocale).t,
        );
        if (!delivery.success) {
          logger.error("newsletter.test.delivery.failed", {
            detail: delivery.message,
          });
          return fail({
            message: t("failed"),
            errorType: ErrorResponseTypes.EMAIL_ERROR,
          });
        }
      }

      return success({
        sentSubject: data.subject,
        recipient,
        captured,
      });
    } catch (error) {
      logger.error("newsletter.test.failed", parseError(error));
      return fail({
        message: t("failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
