/**
 * Feedback credits: a bug report or feature request from a signed-in user
 * earns TICKET_FEEDBACK_CREDITS once, when support answers the ticket for
 * the first time (support-ticket-admin-reply, or a mailbox answer filed on
 * the ticket).
 *
 * - Once per ticket: only the first support answer grants, and the grant's
 *   idempotency key is the ticket id, so retries and races never pay twice.
 * - Not for guests (no account to credit), questions, billing or other
 *   tickets. Support opts a spam or duplicate ticket out with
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

import { and, eq, gte, sql } from "drizzle-orm";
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

/** Ticket categories that earn feedback credits. */
function earnsFeedbackCredits(
  contact: Pick<Contact, "category" | "userId">,
): contact is Pick<Contact, "category"> & { userId: string } {
  return (
    contact.userId !== null &&
    (contact.category === TicketCategory.BUG ||
      contact.category === TicketCategory.FEATURE_REQUEST)
  );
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
 * it. Returns the credits granted by this call, or null (not eligible, not
 * the first answer, already granted or failed).
 */
export async function grantTicketFeedbackCredits(
  contact: Pick<
    Contact,
    "id" | "ticketNumber" | "category" | "userId" | "createdAt" | "locale"
  >,
  call: TicketAnswerCall,
  logger: EndpointLogger,
): Promise<number | null> {
  if (!earnsFeedbackCredits(contact)) {
    return null;
  }
  const ticketRef = formatTicketRef(contact.ticketNumber);
  try {
    if (
      !(await isFirstSupportAnswer(contact.id)) ||
      (await alreadyRewarded({ ...contact, userId: contact.userId }))
    ) {
      return null;
    }
    const actor = await buildCreditGrantActor({ ...call, logger });
    const locale: CountryLanguage = contact.locale ?? defaultLocale;
    const granted = await AdminAddCreditsRepository.addCredits(
      {
        targetUserId: contact.userId,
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
