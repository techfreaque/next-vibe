import "server-only";

import { randomUUID } from "node:crypto";

import type { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { normalizeRecipientAddress } from "@/messenger/messages/recipient-delivery";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { PLATFORM_SENDER } from "@/messenger/system-mailbox/platform-send";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "../../constants";
import type { Contact } from "../../db";
import { ticketUserMessageEmailTemplate } from "../email";
import { scopedTranslation } from "../i18n";
import { readTicketStaffMailFacts } from "../staff-mail-facts";
import { ticketTitle } from "../title";
import { staffNotifications } from "./db";

type IntakeTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function enqueueStaffNotifications(
  tx: IntakeTransaction,
  messageId: string,
  contact: Contact,
  body: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<void> {
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const facts = await readTicketStaffMailFacts(tx, contact.ticketNumber);
  const rendered = await ticketUserMessageEmailTemplate.render({
    requestData: {
      ticketNumber: contact.ticketNumber,
      title: ticketTitle(contact, t),
      name: contact.name,
      email: contact.email,
      body,
      linkLocale: contact.locale ?? locale,
      leadId: contact.leadId,
      ...facts,
    },
    responseData: undefined,
    urlPathParams: undefined,
    user,
    locale,
    logger,
    t,
    tracking: createTrackingContext(locale),
  });
  if (!rendered.success || "skip" in rendered.data) {
    logger.error("Staff notification could not be rendered", {
      ticketMessageId: messageId,
      outcome: rendered.success ? "skipped" : rendered.message,
    });
    tx.rollback();
  }
  const { jsx, subject, replyToEmail } = rendered.data;
  const html = await (await import("@react-email/render")).render(jsx);
  const recipients = [
    ...new Set(CONTACT_NOTIFICATION_RECIPIENTS.map(normalizeRecipientAddress)),
  ];
  await tx
    .insert(staffNotifications)
    .values(
      recipients.map((recipient): typeof staffNotifications.$inferInsert => {
        const id = randomUUID();
        return {
          id,
          ticketMessageId: messageId,
          kind: "customer-mail",
          recipient,
          messageId: `<support-${id}@${PLATFORM_SENDER.split("@")[1]}>`,
          locale,
          subject,
          html,
          replyTo: replyToEmail,
        };
      }),
    )
    .onConflictDoNothing({
      target: [
        staffNotifications.ticketMessageId,
        staffNotifications.kind,
        staffNotifications.recipient,
      ],
    });
}
