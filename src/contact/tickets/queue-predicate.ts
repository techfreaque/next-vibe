import "server-only";

import { inArray, sql } from "drizzle-orm";

import { systemMailboxWaitingMails } from "@/messenger/system-mailbox/db";

import { contacts } from "../db";
import { ContactStatus } from "../enum";
import { contactTicketMessages } from "./db";
import { TicketAuthorType } from "./enum";

type TicketStatus = (typeof ContactStatus)[keyof typeof ContactStatus];
/** Statuses that still need work from someone. */
export const OPEN_TICKET_STATUSES: readonly TicketStatus[] = [
  ContactStatus.NEW,
  ContactStatus.IN_PROGRESS,
  ContactStatus.WAITING_FOR_USER,
];
/** The reply met the mailbox's hourly limit and goes out by itself later. */
export const supportReplyWaiting = sql<boolean>`exists (
  select 1 from ${systemMailboxWaitingMails}
  where ${systemMailboxWaitingMails.messageId} = ${contactTicketMessages.sourceMessageId}
)`;
/**
 * An in-app reply counts even without a mail recipient, and so does one whose
 * mail waits for its turn. A failed delivery does not.
 */
export const supportReplyDelivered = sql<boolean>`(
  ${contactTicketMessages.emailDelivered} is distinct from false
  or ${supportReplyWaiting}
)`;
export const needsReplyCondition = sql<boolean>`(
        ${inArray(contacts.status, OPEN_TICKET_STATUSES)}
        and coalesce((
          select ${contactTicketMessages.authorType}
          from ${contactTicketMessages}
          where ${contactTicketMessages.contactId} = ${contacts.id}
            and ${contactTicketMessages.authorType} != ${TicketAuthorType.NOTE}
            and (${contactTicketMessages.authorType} != ${TicketAuthorType.SUPPORT}
              or ${supportReplyDelivered})
          order by ${contactTicketMessages.createdAt} desc,
            (${contactTicketMessages.authorType} = ${TicketAuthorType.USER}) desc
          limit 1
        ), ${TicketAuthorType.USER}) = ${TicketAuthorType.USER}
      )`;
