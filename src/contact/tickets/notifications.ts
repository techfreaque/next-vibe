/**
 * Sends the ticket mails. Support replies go out from the support mailbox
 * (Thea's, the system mailbox) so the customer's answer lands where support
 * reads; instances without one use the platform mailer. Delivery failures are
 * recorded on the ticket. Duplicate reply refusals stop the reply itself.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { mailGreeting } from "@/messenger/greeting/greeting";
import {
  bodyOpensWithGreeting,
  withoutBareSalutation,
} from "@/messenger/greeting/salutation";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { ComposeInput } from "@/messenger/system-mailbox/compose";
import { scopedTranslation as mailboxScopedTranslation } from "@/messenger/system-mailbox/i18n";
import { sendViaPlatformMailer } from "@/messenger/system-mailbox/platform-send";
import {
  recordReplyDelivered,
  type ReplyOverride,
  type ReplyTarget,
  reserveReply,
  validateReplyOverride,
} from "@/messenger/system-mailbox/reply-guard";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "../constants";
import { formatTicketRef, formatTicketSubjectTag } from "./constants";
import {
  type TicketMailInput,
  ticketPageUrl,
  ticketReplyEmailTemplate,
  ticketUserMessageEmailTemplate,
} from "./email";
import { scopedTranslation, type SupportTicketsT } from "./i18n";
import { readTicketStaffMailFacts } from "./staff-mail-facts";

/**
 * Every mail of a rewarded ticket states the booked credits, the booking date
 * and the ticket number, unless the message already carries that amount. The
 * date keeps an earlier reward from reading like a new one.
 */
function withCreditsLine(
  input: TicketMailInput,
  t: SupportTicketsT,
): TicketMailInput {
  const reward = input.bookedReward;
  if (!reward) {
    return input;
  }
  const intlLocale = stableIntlLocale(input.linkLocale);
  const amount = new Intl.NumberFormat(intlLocale).format(reward.credits);
  if (input.body.includes(`+${amount}`)) {
    return input;
  }
  return {
    ...input,
    body: `${input.body}\n\n${t("email.reply.credited", {
      ticketRef: formatTicketRef(input.ticketNumber),
      amount,
      date: new Intl.DateTimeFormat(intlLocale, {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(reward.bookedAt),
    })}`,
  };
}

/** Markdown of a support reply sent from the mailbox, in the ticket's locale. */
export function ticketReplyMailboxMarkdown(
  input: TicketMailInput,
  t: SupportTicketsT,
): string {
  const body = withoutBareSalutation(input.body);
  return [
    ...(bodyOpensWithGreeting(body)
      ? []
      : [mailGreeting(input.linkLocale, "hello", input.name)]),
    body,
    "---",
    `[${t("email.reply.cta")}](${ticketPageUrl(input.ticketNumber, input.linkLocale, input.accessToken)})`,
    t("email.reply.answerHint", {
      ticketRef: formatTicketRef(input.ticketNumber),
    }),
  ].join("\n\n");
}

export interface TicketMailOutcome {
  /** Null: the customer has no address, the reply is in the app only. */
  emailDelivered: boolean | null;
  /** The mail waits for room under the hourly limit, under this Message-ID. */
  waitingMessageId?: string | undefined;
}

/**
 * Delivers the ticket reply via the configured mailbox or platform SMTP.
 * Delivery failures leave an in-app reply. Reservation refusals stop it.
 */
export async function sendTicketReplyMail(
  mailInput: TicketMailInput,
  admin: JwtPrivatePayloadType,
  logger: EndpointLogger,
  options?: ReplyOverride & {
    reply?: ComposeInput["reply"];
    attachments?: ComposeInput["attachments"];
    onDelivered?: (messageId: string) => void;
    viewerLocale: CountryLanguage;
    target: ReplyTarget;
  },
): Promise<ResponseType<TicketMailOutcome>> {
  const locale = mailInput.linkLocale;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: mailboxT } = mailboxScopedTranslation.scopedT(
    options?.viewerLocale ?? locale,
  );
  const input = withCreditsLine(mailInput, t);
  const subject = t("email.reply.subject", {
    tag: formatTicketSubjectTag(input.ticketNumber),
    title: input.title,
  });
  const replyTarget = options?.target;
  if (options) {
    const validated = validateReplyOverride(options, mailboxT);
    if (!validated.success) {
      return validated;
    }
  }
  try {
    if (!input.email) {
      if (options) {
        const reserved = await reserveReply(
          options.target,
          null,
          subject,
          new Date(),
          options,
          logger,
          mailboxT,
        );
        if (!reserved.success) {
          return reserved;
        }
      }
      return success({ emailDelivered: null });
    }
    const config = await SystemMailboxRepository.getConfig(logger, mailboxT);
    if (config.success) {
      const sent = await SystemMailboxRepository.sendMarkdown(
        {
          to: input.email,
          subject,
          body: ticketReplyMailboxMarkdown(input, t),
          tagLinks: false,
          reply: options?.reply,
          attachments: options?.attachments,
          ...(replyTarget && { replyTarget }),
          allowSecondReply: options?.allowSecondReply,
          secondReplyReason: options?.secondReplyReason,
        },
        admin.id,
        logger,
        mailboxT,
      );
      if (!sent.success) {
        if (
          sent.errorType === ErrorResponseTypes.CONFLICT ||
          sent.errorType === ErrorResponseTypes.EXTERNAL_SERVICE_ERROR
        ) {
          return sent;
        }
        logger.error("Ticket reply mailbox delivery failed", {
          ticketNumber: input.ticketNumber,
          error: sent.message,
        });
      }
      if (sent.success && sent.data.waiting) {
        return success({
          emailDelivered: false,
          waitingMessageId: sent.data.messageId,
        });
      }
      if (sent.success && sent.data.messageId) {
        options?.onDelivered?.(sent.data.messageId);
      }
      return success({ emailDelivered: sent.success });
    }
    if (config.errorType !== ErrorResponseTypes.NOT_FOUND) {
      return config;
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
      return success({ emailDelivered: false });
    }
    if ("skip" in rendered.data) {
      return success({ emailDelivered: null });
    }
    const {
      jsx,
      subject: renderedSubject,
      replyToEmail,
      toEmail,
    } = rendered.data;
    if (options) {
      const reserved = await reserveReply(
        options.target,
        null,
        renderedSubject,
        new Date(),
        options,
        logger,
        mailboxT,
      );
      if (!reserved.success) {
        return reserved;
      }
    }
    const delivery = await sendViaPlatformMailer(
      {
        templateId: ticketReplyEmailTemplate.meta.id,
        to: toEmail,
        jsx,
        subject: renderedSubject,
        replyToEmail,
        reply: options?.reply,
        attachments: options?.attachments,
      },
      logger,
      locale,
    );
    if (!delivery.ok) {
      logger.error("Ticket reply mail delivery failed", {
        ticketNumber: input.ticketNumber,
        error: delivery.detail,
      });
    } else if (replyTarget) {
      if (delivery.messageId) {
        options?.onDelivered?.(delivery.messageId);
      }
      await recordReplyDelivered(
        replyTarget,
        null,
        renderedSubject,
        new Date(),
        logger,
      );
    }
    return success({ emailDelivered: delivery.ok });
  } catch (error) {
    logger.error("Ticket reply mail processing failed", {
      ticketNumber: input.ticketNumber,
      error: parseError(error).message,
    });
    return success({ emailDelivered: false });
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
    const facts = await readTicketStaffMailFacts(db, input.ticketNumber).catch(
      (error) => {
        logger.error("Could not read ticket staff mail facts", {
          ticketNumber: input.ticketNumber,
          error: parseError(error),
        });
        return {};
      },
    );
    const rendered = await ticketUserMessageEmailTemplate.render({
      requestData: { ...input, ...facts },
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
    const { jsx, subject, replyToEmail, mailLocale } = rendered.data;
    const deliveries = await Promise.allSettled(
      CONTACT_NOTIFICATION_RECIPIENTS.map((to) =>
        sendViaPlatformMailer(
          {
            templateId: ticketUserMessageEmailTemplate.meta.id,
            to,
            jsx,
            subject,
            replyToEmail,
          },
          logger,
          mailLocale ?? locale,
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
