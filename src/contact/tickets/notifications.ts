/**
 * Sends the ticket mails through the platform mailer. A failed mail never
 * fails the ticket write: the message is saved, the outcome is logged and
 * returned (support replies show it as "mail delivered: no").
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { sendViaPlatformMailer } from "@/messenger/system-mailbox/platform-send";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "../constants";
import {
  type TicketMailInput,
  ticketReplyEmailTemplate,
  ticketUserMessageEmailTemplate,
} from "./email";
import { scopedTranslation } from "./i18n";

/**
 * Mails support's reply to the requester in the ticket's locale.
 * Returns null when the ticket has no address (nothing to deliver).
 */
export async function sendTicketReplyMail(
  input: TicketMailInput,
  admin: JwtPrivatePayloadType,
  logger: EndpointLogger,
): Promise<boolean | null> {
  const locale = input.linkLocale;
  const { t } = scopedTranslation.scopedT(locale);
  try {
    const rendered = await ticketReplyEmailTemplate.render({
      requestData: input,
      responseData: undefined,
      urlPathParams: undefined,
      user: admin,
      locale,
      logger,
      t,
      tracking: createTrackingContext(locale, input.leadId ?? undefined),
    });
    if (!rendered.success) {
      logger.error("Ticket reply mail rendering failed", {
        ticketNumber: input.ticketNumber,
        error: rendered.message,
      });
      return false;
    }
    if ("skip" in rendered.data) {
      return null;
    }
    const { jsx, subject, replyToEmail, toEmail } = rendered.data;
    const delivery = await sendViaPlatformMailer(
      { to: toEmail, jsx, subject, replyToEmail, skipRateLimitCheck: true },
      logger,
      locale,
    );
    if (!delivery.ok) {
      logger.error("Ticket reply mail delivery failed", {
        ticketNumber: input.ticketNumber,
        error: delivery.detail,
      });
    }
    return delivery.ok;
  } catch (error) {
    logger.error("Ticket reply mail processing failed", {
      ticketNumber: input.ticketNumber,
      error: parseError(error).message,
    });
    return false;
  }
}

/** Tells support about a new message from the requester. */
export async function sendTicketUserMessageMail(
  input: TicketMailInput,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<void> {
  const { t } = scopedTranslation.scopedT(locale);
  try {
    const rendered = await ticketUserMessageEmailTemplate.render({
      requestData: input,
      responseData: undefined,
      urlPathParams: undefined,
      user,
      locale,
      logger,
      t,
      tracking: createTrackingContext(locale),
    });
    if (!rendered.success) {
      logger.error("Ticket message mail rendering failed", {
        ticketNumber: input.ticketNumber,
        error: rendered.message,
      });
      return;
    }
    if ("skip" in rendered.data) {
      return;
    }
    const { jsx, subject, replyToEmail } = rendered.data;
    const deliveries = await Promise.allSettled(
      CONTACT_NOTIFICATION_RECIPIENTS.map((to) =>
        sendViaPlatformMailer(
          { to, jsx, subject, replyToEmail, skipRateLimitCheck: false },
          logger,
          locale,
        ),
      ),
    );
    for (const [index, delivery] of deliveries.entries()) {
      if (delivery.status === "rejected" || !delivery.value.ok) {
        logger.error("Ticket message mail delivery failed", {
          ticketNumber: input.ticketNumber,
          recipient: CONTACT_NOTIFICATION_RECIPIENTS[index],
          error:
            delivery.status === "rejected"
              ? parseError(delivery.reason).message
              : delivery.value.detail,
        });
      }
    }
  } catch (error) {
    logger.error("Ticket message mail processing failed", {
      ticketNumber: input.ticketNumber,
      error: parseError(error).message,
    });
  }
}
