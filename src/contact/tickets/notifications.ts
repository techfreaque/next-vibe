/**
 * Sends the ticket mails. Support replies go out from the support mailbox
 * (Thea's, the system mailbox) so the customer's answer lands where support
 * reads; instances without one use the platform mailer. A failed mail never
 * fails the ticket write: the message is saved, the outcome is logged and
 * returned (support replies show it as "mail delivered: no").
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { ComposeInput } from "@/messenger/system-mailbox/compose";
import { scopedTranslation as mailboxScopedTranslation } from "@/messenger/system-mailbox/i18n";
import { sendViaPlatformMailer } from "@/messenger/system-mailbox/platform-send";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "../constants";
import { formatTicketRef, formatTicketSubjectTag } from "./constants";
import {
  type TicketMailInput,
  ticketPageUrl,
  ticketReplyEmailTemplate,
  ticketUserMessageEmailTemplate,
} from "./email";
import { bodyOpensWithGreeting } from "./greeting";
import { scopedTranslation, type SupportTicketsT } from "./i18n";

/**
 * Every mail of a rewarded ticket states the booked credits and the ticket
 * number, unless the message already carries that amount.
 */
function withCreditsLine(
  input: TicketMailInput,
  t: SupportTicketsT,
): TicketMailInput {
  const credits = input.creditsGranted ?? 0;
  if (credits <= 0) {
    return input;
  }
  const amount = new Intl.NumberFormat(
    stableIntlLocale(input.linkLocale),
  ).format(credits);
  if (input.body.includes(`+${amount}`)) {
    return input;
  }
  return {
    ...input,
    body: `${input.body}\n\n${t("email.reply.credited", {
      ticketRef: formatTicketRef(input.ticketNumber),
      amount,
    })}`,
  };
}

/** Markdown of a support reply sent from the mailbox, in the ticket's locale. */
export function ticketReplyMailboxMarkdown(
  input: TicketMailInput,
  t: SupportTicketsT,
): string {
  return [
    ...(bodyOpensWithGreeting(input.body)
      ? []
      : [t("email.reply.greeting", { name: input.name })]),
    input.body,
    "---",
    `[${t("email.reply.cta")}](${ticketPageUrl(input.ticketNumber, input.linkLocale, input.accessToken)})`,
    t("email.reply.answerHint"),
  ].join("\n\n");
}

/**
 * Sends the reply from the support mailbox. Returns undefined when this
 * instance has no mailbox configured, so the caller uses the platform mailer.
 */
async function sendReplyFromMailbox(
  input: TicketMailInput & { email: string },
  admin: JwtPrivatePayloadType,
  logger: EndpointLogger,
  t: SupportTicketsT,
  reply?: ComposeInput["reply"],
): Promise<boolean | undefined> {
  const { t: mailboxT } = mailboxScopedTranslation.scopedT(input.linkLocale);
  const config = await SystemMailboxRepository.getConfig(logger, mailboxT);
  if (!config.success) {
    return undefined;
  }
  const sent = await SystemMailboxRepository.sendMarkdown(
    {
      to: input.email,
      subject: t("email.reply.subject", {
        tag: formatTicketSubjectTag(input.ticketNumber),
        title: input.title,
      }),
      body: ticketReplyMailboxMarkdown(input, t),
      tagLinks: false,
      reply,
    },
    admin.id,
    logger,
    mailboxT,
  );
  if (!sent.success) {
    logger.error("Ticket reply mailbox delivery failed", {
      ticketNumber: input.ticketNumber,
      error: sent.message,
    });
  }
  return sent.success;
}

/**
 * Mails support's reply to the requester in the ticket's locale.
 * Returns null when the ticket has no address (nothing to deliver).
 */
export async function sendTicketReplyMail(
  mailInput: TicketMailInput,
  admin: JwtPrivatePayloadType,
  logger: EndpointLogger,
  reply?: ComposeInput["reply"],
): Promise<boolean | null> {
  const locale = mailInput.linkLocale;
  const { t } = scopedTranslation.scopedT(locale);
  const input = withCreditsLine(mailInput, t);
  try {
    if (!input.email) {
      return null;
    }
    const viaMailbox = await sendReplyFromMailbox(
      { ...input, email: input.email },
      admin,
      logger,
      t,
      reply,
    );
    if (viaMailbox !== undefined) {
      return viaMailbox;
    }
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
      {
        to: toEmail,
        jsx,
        subject,
        replyToEmail,
        skipRateLimitCheck: true,
        reply,
      },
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
