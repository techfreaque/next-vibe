/**
 * Send the newsletter mail outside the subscribe route, for the credit bonus.
 * Only a subscription that waits for its link gets one (./email render skips
 * what is confirmed at once). A signup sends none: the account mail says it.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import type { SubscribePostResponseOutput } from "./definition";
import { newsletterWelcomeEmailTemplate } from "./email";
import { scopedTranslation } from "./i18n";

/** @returns true when the email went out */
export async function sendNewsletterWelcomeMail(
  {
    email,
    user,
    subscribed,
  }: {
    email: string;
    user: JwtPrivatePayloadType;
    subscribed: SubscribePostResponseOutput;
  },
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<boolean> {
  const { subscriptionId } = subscribed;
  try {
    const mail = await newsletterWelcomeEmailTemplate.render({
      requestData: { email },
      urlPathParams: undefined,
      responseData: subscribed,
      user,
      t: scopedTranslation.scopedT(locale).t,
      locale,
      logger,
      tracking: createTrackingContext(locale, subscribed.leadId, user.id),
    });
    if (!mail.success) {
      logger.error("Newsletter welcome email failed", {
        subscriptionId,
        error: mail.message,
      });
      return false;
    }
    if ("skip" in mail.data) {
      return false;
    }
    const sent = await EmailSendingRepository.sendEmail(
      {
        ...mail.data,
        locale,
        templateId: newsletterWelcomeEmailTemplate.meta.id,
      },
      logger,
      locale,
    );
    if (!sent.success) {
      logger.error("Newsletter welcome email failed", {
        subscriptionId,
        error: sent.message,
      });
      return false;
    }
    return true;
  } catch (error) {
    logger.error("Newsletter welcome email failed", parseError(error), {
      subscriptionId,
    });
    return false;
  }
}
