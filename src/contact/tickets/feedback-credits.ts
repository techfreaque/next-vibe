/**
 * Feedback credits: a bug report, feature request or feedback ticket from a
 * signed-in user earns TICKET_FEEDBACK_CREDITS once, when support answers
 * the ticket, whatever channel the answer goes out on
 * (support-ticket-admin-reply, mail-send/mail-reply, or a reply from a mail
 * client the ticket mail sync files).
 *
 * - Once per ticket: only the first support answer grants, and the grant's
 *   idempotency key is the ticket id, so retries and races never pay twice.
 * - Not for questions or billing tickets. A guest ticket (no account to
 *   credit) gets an internal note instead, once. Support opts a spam or
 *   duplicate ticket out with
 *   skipFeedbackCredits on that first reply (final: later answers are not
 *   the first), or by moving it to another category before answering.
 * - A feedback grant given by hand after the ticket was opened counts as the
 *   ticket's grant (grants before this automation carried no ticket key).
 *
 * The grant is a normal admin grant: reason "feedback", the answering admin
 * as actor in credit_grant_audit, and the ops alert mail. A failed grant is
 * logged and never fails the reply.
 */

import "server-only";

import { and, eq, gte, isNotNull, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { buildCreditGrantActor } from "@/credits/admin-add/grant-audit";
import { AdminAddCreditsRepository } from "@/credits/admin-add/repository";
import { creditPacks, creditWallets } from "@/credits/db";
import { CreditGrantReason } from "@/credits/enum";

import type { Contact } from "../db";
import { ContactSubject } from "../enum";
import { formatTicketRef } from "./constants";
import { contactTicketMessages } from "./db";
import { TicketAuthorType, TicketCategory } from "./enum";

/** Credits a qualifying ticket earns (owner policy). */
export const TICKET_FEEDBACK_CREDITS = 800;

const GRANT_KEY_PREFIX = "support-ticket-feedback:";

/** Idempotency key of the feedback grant for one ticket. */
export function ticketFeedbackGrantKey(contactId: string): string {
  return `${GRANT_KEY_PREFIX}${contactId}`;
}

/** The call that answered the ticket: the grant's actor comes from it. */
export interface TicketAnswerCall {
  /** The support account that answered. */
  user: JwtPrivatePayloadType;
  platform: Platform;
  request: NextRequest | undefined;
  toolExecutionContext: ToolExecutionContext;
}

/**
 * Internal note body on a feedback ticket without an account. Stored as its
 * translation key and translated when the ticket is shown.
 */
export const TICKET_NOTE_FEEDBACK_NO_ACCOUNT =
  "notes.feedbackNoAccount" as const;

/** Notes the app writes itself (bodies are translation keys). */
export const TICKET_SYSTEM_NOTES = [TICKET_NOTE_FEEDBACK_NO_ACCOUNT] as const;

export function isTicketSystemNote(
  body: string,
): body is (typeof TICKET_SYSTEM_NOTES)[number] {
  return TICKET_SYSTEM_NOTES.some((note) => note === body);
}

/**
 * When the automatic grant went live (commit 8d0411eb60). Support answers
 * written in the app since then already decided the grant (granted, or
 * opted out with skipFeedbackCredits); older ones decided nothing.
 */
const FEEDBACK_AUTOMATION_SINCE = new Date("2026-12-11T09:12:34.000Z");

/** Ticket kinds that earn feedback credits: bugs, feature requests, feedback. */
function isFeedbackTicket(
  contact: Pick<Contact, "category" | "subject">,
): boolean {
  return (
    contact.category === TicketCategory.BUG ||
    contact.category === TicketCategory.FEATURE_REQUEST ||
    contact.subject === ContactSubject.FEEDBACK
  );
}

/** One internal note per ticket: no account, so no feedback credits. */
async function noteMissingAccount(
  contact: Pick<Contact, "id" | "ticketNumber">,
  logger: EndpointLogger,
): Promise<void> {
  const [existing] = await db
    .select({ id: contactTicketMessages.id })
    .from(contactTicketMessages)
    .where(
      and(
        eq(contactTicketMessages.contactId, contact.id),
        eq(contactTicketMessages.authorType, TicketAuthorType.NOTE),
        eq(contactTicketMessages.body, TICKET_NOTE_FEEDBACK_NO_ACCOUNT),
      ),
    )
    .limit(1);
  if (existing) {
    return;
  }
  await db.insert(contactTicketMessages).values({
    contactId: contact.id,
    authorType: TicketAuthorType.NOTE,
    authorUserId: null,
    authorName: null,
    body: TICKET_NOTE_FEEDBACK_NO_ACCOUNT,
  });
  logger.info("Support ticket: feedback credits need an account", {
    ticketRef: formatTicketRef(contact.ticketNumber),
  });
}

/**
 * Whether support already answered the ticket in the app since the grant
 * was automated: that answer made the decision (paid or opted out).
 */
async function decidedInApp(contactId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: contactTicketMessages.id })
    .from(contactTicketMessages)
    .where(
      and(
        eq(contactTicketMessages.contactId, contactId),
        eq(contactTicketMessages.authorType, TicketAuthorType.SUPPORT),
        isNotNull(contactTicketMessages.authorUserId),
        gte(contactTicketMessages.createdAt, FEEDBACK_AUTOMATION_SINCE),
      ),
    )
    .limit(1);
  return row !== undefined;
}

/** Whether the support answer just saved is the ticket's only one. */
async function isFirstSupportAnswer(contactId: string): Promise<boolean> {
  const answers = await db
    .select({ id: contactTicketMessages.id })
    .from(contactTicketMessages)
    .where(
      and(
        eq(contactTicketMessages.contactId, contactId),
        eq(contactTicketMessages.authorType, TicketAuthorType.SUPPORT),
      ),
    )
    .limit(2);
  return answers.length === 1;
}

/**
 * A feedback grant this user already got for this ticket: the automatic one
 * (keyed by the ticket) or one given by hand since the ticket was opened.
 */
async function alreadyRewarded(
  contact: Pick<Contact, "id" | "createdAt"> & { userId: string },
): Promise<boolean> {
  const key = ticketFeedbackGrantKey(contact.id);
  const [row] = await db
    .select({ id: creditPacks.id })
    .from(creditPacks)
    .innerJoin(creditWallets, eq(creditWallets.id, creditPacks.walletId))
    .where(
      and(
        eq(creditWallets.userId, contact.userId),
        eq(creditPacks.grantReason, CreditGrantReason.FEEDBACK),
        gte(creditPacks.createdAt, contact.createdAt),
        sql`(coalesce(${creditPacks.metadata}->>'sessionId', '') = ${key}
          OR coalesce(${creditPacks.metadata}->>'sessionId', '') NOT LIKE ${`${GRANT_KEY_PREFIX}%`})`,
      ),
    )
    .limit(1);
  return row !== undefined;
}

/**
 * Grants the ticket's feedback credits after support's answer was saved on
 * it. Returns the credits granted by this call, or null (not eligible, no
 * account, already decided or granted, or failed).
 *
 * `answer`: "app" for an answer written through the ticket tools (only the
 * first answer decides, so its opt-out holds); "mailClient" for a reply the
 * mail sync filed (pays unless an app answer since the automation already
 * decided).
 */
export async function grantTicketFeedbackCredits(
  contact: Pick<
    Contact,
    | "id"
    | "ticketNumber"
    | "category"
    | "subject"
    | "userId"
    | "createdAt"
    | "locale"
  >,
  call: TicketAnswerCall,
  logger: EndpointLogger,
  answer: "app" | "mailClient" = "app",
): Promise<number | null> {
  if (!isFeedbackTicket(contact)) {
    return null;
  }
  const ticketRef = formatTicketRef(contact.ticketNumber);
  try {
    const decided =
      answer === "app"
        ? !(await isFirstSupportAnswer(contact.id))
        : await decidedInApp(contact.id);
    if (decided) {
      return null;
    }
    const userId = contact.userId;
    if (userId === null) {
      await noteMissingAccount(contact, logger);
      return null;
    }
    if (await alreadyRewarded({ ...contact, userId })) {
      return null;
    }
    const actor = await buildCreditGrantActor({ ...call, logger });
    const locale: CountryLanguage = contact.locale ?? defaultLocale;
    const granted = await AdminAddCreditsRepository.addCredits(
      {
        targetUserId: userId,
        amount: TICKET_FEEDBACK_CREDITS,
        reason: CreditGrantReason.FEEDBACK,
      },
      actor,
      logger,
      locale,
      undefined,
      ticketFeedbackGrantKey(contact.id),
    );
    if (!granted.success) {
      logger.error("Support ticket: feedback credit grant failed", {
        ticketRef,
        error: granted.message,
      });
      return null;
    }
    if (!granted.data.granted) {
      return null;
    }
    logger.info("Support ticket: feedback credits granted", {
      ticketRef,
      amount: TICKET_FEEDBACK_CREDITS,
    });
    return TICKET_FEEDBACK_CREDITS;
  } catch (error) {
    logger.error(
      "Support ticket: feedback credit grant failed",
      parseError(error),
      { ticketRef },
    );
    return null;
  }
}
