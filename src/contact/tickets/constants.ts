/**
 * Support ticket constants: CLI/AI aliases and the public ticket reference.
 * A ticket's reference is "T-<number>"; mails carry it as "[#T-<number>]" in
 * the subject so a reply can be filed on the right ticket.
 */

import { SITE } from "@/generated/site/pages";

export const SUPPORT_TICKETS_ALIAS = "support-tickets" as const;
export const SUPPORT_TICKETS_COLLECTION = "support";
export const SUPPORT_TICKET_ALIAS = "support-ticket" as const;
export const SUPPORT_TICKET_REPLY_ALIAS = "support-ticket-reply" as const;
export const SUPPORT_TICKETS_ADMIN_ALIAS = "support-tickets-admin" as const;
export const SUPPORT_TICKET_ADMIN_ALIAS = "support-ticket-admin" as const;
export const SUPPORT_TICKET_ADMIN_UPDATE_ALIAS =
  "support-ticket-admin-update" as const;
export const SUPPORT_TICKET_ADMIN_REPLY_ALIAS =
  "support-ticket-admin-reply" as const;
export const SUPPORT_TICKET_RESOLVE_ALIAS = "support-ticket-resolve" as const;
export const SUPPORT_TICKETS_AUTO_RESOLVE_ALIAS =
  "support-tickets-auto-resolve" as const;
export const SUPPORT_TICKETS_AUTO_RESOLVE_TASK_ID =
  "support-tickets-auto-resolve" as const;
export const SUPPORT_TICKETS_MAIL_INTAKE_ALIAS =
  "support-tickets-mail-intake" as const;
export const SUPPORT_TICKETS_MAIL_INTAKE_TASK_ID =
  "support-tickets-mail-intake" as const;
export const SUPPORT_TICKETS_MAIL_SYNC_ALIAS =
  "support-tickets-mail-sync" as const;
export const SUPPORT_TICKETS_MAIL_SYNC_TASK_ID =
  "support-tickets-mail-sync" as const;
/** Days of Sent and INBOX mail one cron run of the mail sync reads. */
export const TICKET_MAIL_SYNC_DEFAULT_DAYS = 2;
/** Longest look-back a sync run accepts (backfill of every ticket). */
export const TICKET_MAIL_SYNC_MAX_DAYS = 800;
/**
 * A mail to a ticket's customer belongs to the ticket while it is open, and
 * this many days after its last change once it is resolved or closed.
 */
export const TICKET_MAIL_SYNC_GRACE_DAYS = 14;
/**
 * A sent mail within this many minutes of a support reply written in the
 * app, with the same text, is that reply's mail (not a second answer).
 */
export const TICKET_MAIL_SYNC_SAME_REPLY_MINUTES = 15;
/** A synced customer answer younger than this still notifies support. */
export const TICKET_MAIL_SYNC_NOTIFY_HOURS = 6;
/** Most mailbox answers one intake run reads. */
export const TICKET_MAIL_INTAKE_MAX_LIMIT = 100;

/** A ticket waiting for the customer this many days without an answer is resolved. */
export const TICKET_AUTO_RESOLVE_DAYS = 7;
/** Tickets resolved per UPDATE statement in the auto-resolve sweep. */
export const TICKET_AUTO_RESOLVE_BATCH = 500;

/** Longest message body a ticket accepts (user or support). */
export const TICKET_MESSAGE_MAX_CHARS = 20_000;
/** Characters of the latest message shown in ticket lists. */
export const TICKET_PREVIEW_CHARS = 240;

/** "T-123" for ticket number 123. */
export function formatTicketRef(ticketNumber: number): string {
  // eslint-disable-next-line i18next/no-literal-string -- stable ticket reference, same in every locale
  return `T-${ticketNumber}`;
}

/**
 * What every ticket mail of a site has in its subject: "[#T-", or "Vibewerk #T-"
 * on a site with a `ticketTag`.
 */
export function ticketSubjectMark(siteTag = SITE.ticketTag): string {
  return siteTag === undefined ? "[#T-" : `${siteTag} #T-`;
}

/** "[#T-123]", the subject tag that ties a mail to its ticket. */
export function formatTicketSubjectTag(
  ticketNumber: number,
  siteTag = SITE.ticketTag,
): string {
  return `${ticketSubjectMark(siteTag)}${ticketNumber}${siteTag === undefined ? "]" : ":"}`;
}

const TICKET_REF_PATTERN = /^(?:#?T-?)?(\d{1,9})$/iu;
/**
 * People type the tag by hand as "[T-109]". Two replies written that way were
 * filed nowhere while the customer had several tickets open (T-110).
 */
const SUBJECT_TAG_PATTERN = /\[#?T-(\d{1,9})\]/giu;

function subjectTagDigits(
  subject: string,
  siteTag: string | undefined,
): string[] {
  return siteTag === undefined
    ? [...subject.matchAll(SUBJECT_TAG_PATTERN)].map(
        ([, digits]) => digits ?? "",
      )
    : subject
        .split(ticketSubjectMark(siteTag))
        .slice(1)
        .map((rest) => /^\d+/u.exec(rest)?.[0] ?? "");
}

/** Ticket number from "T-123", "#T-123", "t123" or "123"; undefined otherwise. */
export function parseTicketRef(value: string): number | undefined {
  const match = TICKET_REF_PATTERN.exec(value.trim());
  if (!match?.[1]) {
    return undefined;
  }
  const ticketNumber = Number(match[1]);
  return Number.isSafeInteger(ticketNumber) && ticketNumber > 0
    ? ticketNumber
    : undefined;
}

/** Every ticket number a mail subject carries as "[#T-123]" or "[T-123]". */
export function ticketSubjectNumbers(
  subject: string,
  siteTag = SITE.ticketTag,
): number[] {
  const numbers = new Set<number>();
  for (const digits of subjectTagDigits(subject, siteTag)) {
    const ticketNumber = parseTicketRef(digits);
    if (ticketNumber !== undefined) {
      numbers.add(ticketNumber);
    }
  }
  return [...numbers];
}

/** The first of them. */
export function parseTicketSubjectTag(
  subject: string,
  siteTag = SITE.ticketTag,
): number | undefined {
  return ticketSubjectNumbers(subject, siteTag)[0];
}

/** Path (without locale) of the ticket page users and support open from mails. */
export function ticketPagePath(ticketNumber: number): string {
  // eslint-disable-next-line i18next/no-literal-string -- URL path
  return `/user/support/${formatTicketRef(ticketNumber)}`;
}

// eslint-disable-next-line i18next/no-literal-string -- URL path
export const TICKET_LIST_PAGE_PATH = "/user/support";

export const FIRST_REPLY_DEFAULT_PERIOD = "last-30-days";
