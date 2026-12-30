import "server-only";

import { inArray, sql } from "drizzle-orm";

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
/** An in-app reply counts even without a mail recipient. A failed delivery does not. */
export const supportReplyDelivered = sql<boolean>`(
  ${contactTicketMessages.emailDelivered} is distinct from false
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
