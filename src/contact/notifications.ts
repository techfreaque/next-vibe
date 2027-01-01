import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { sendViaPlatformMailer } from "@/messenger/system-mailbox/platform-send";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "./constants";
import type { ContactResponse } from "./definition";
import {
  adminContactFormEmailTemplate,
  type ContactMailRequest,
} from "./email";
import type { ContactT } from "./i18n";

export async function sendContactNotifications(
  requestData: ContactMailRequest,
  responseData: ContactResponse,
  contactId: string,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  t: ContactT,
): Promise<void> {
  try {
    const rendered = await adminContactFormEmailTemplate.render({
      requestData,
      responseData,
      urlPathParams: undefined,
      user,
      locale,
      logger,
      t,
      tracking: createTrackingContext(locale),
    });
    if (!rendered.success) {
      logger.error("Contact email rendering failed", {
        contactId,
        error: rendered.message,
      });
      return;
    }
    if ("skip" in rendered.data) {
      return;
    }

    const { jsx, subject, replyToEmail, mailLocale } = rendered.data;
    const deliveries = await Promise.allSettled(
      CONTACT_NOTIFICATION_RECIPIENTS.map((to) =>
        sendViaPlatformMailer(
          {
            templateId: adminContactFormEmailTemplate.meta.id,
            to,
            jsx,
            subject,
            replyToEmail,
            automated: true,
          },
          logger,
          mailLocale ?? locale,
        ),
      ),
    );
    for (const [index, delivery] of deliveries.entries()) {
      if (delivery.status === "rejected" || !delivery.value.ok) {
        logger.error("Contact email delivery failed", {
          contactId,
          recipient: CONTACT_NOTIFICATION_RECIPIENTS[index],
          error:
            delivery.status === "rejected"
              ? parseError(delivery.reason).message
              : delivery.value.detail,
        });
      }
    }
  } catch (error) {
    logger.error("Contact email processing failed", {
      contactId,
      error: parseError(error).message,
    });
  }
}
