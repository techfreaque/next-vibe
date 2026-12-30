import "server-only";

import { sql } from "drizzle-orm";

import { messengerAccounts } from "../accounts/db";
import { emails, messengerFolders } from "./db";
import { SpecialFolderType } from "./enum";

/** Copies in the sent folder and messages from the mailbox address are outgoing. */
export const outgoingMailboxMessage = sql<boolean>`coalesce(
    ${messengerFolders.specialUseType} = ${SpecialFolderType.SENT}, false
  ) or coalesce(
    lower(${emails.senderEmail}) = lower(${messengerAccounts.smtpFromEmail})
    or right(lower(${emails.senderEmail}), length(${messengerAccounts.smtpFromEmail}) + 2)
      = '<' || lower(${messengerAccounts.smtpFromEmail}) || '>', false
  )`;
