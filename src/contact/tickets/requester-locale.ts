import "server-only";

import { and, desc, eq, isNotNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { apiUnlockVerifications } from "@/api-keys/unlock/db";

import { type Contact, contacts } from "../db";
import { contactTicketMessages } from "./db";
import { TicketAuthorType } from "./enum";
import { localeForTicketMessages } from "./message-language";

type TicketReader = Pick<typeof db, "select">;

/** The persisted requester messages also cover tickets opened before detection existed. */
export async function ticketRequesterLocale(
  ticket: Pick<Contact, "id" | "locale" | "message">,
  reader: TicketReader = db,
): Promise<CountryLanguage> {
  const messages = await reader
    .select({ body: contactTicketMessages.body })
    .from(contactTicketMessages)
    .where(
      and(
        eq(contactTicketMessages.contactId, ticket.id),
        eq(contactTicketMessages.authorType, TicketAuthorType.USER),
      ),
    )
    .orderBy(
      desc(contactTicketMessages.createdAt),
      desc(contactTicketMessages.id),
    );
  return localeForTicketMessages(
    messages.length ? messages.map(({ body }) => body) : [ticket.message],
    ticket.locale,
  );
}

/**
 * Account notices use the most recent identifiable writing linked to that
 * account, including appeal text. Read through the connection outside the
 * decision transaction so a lookup failure cannot abort that transaction.
 */
export async function accountCorrespondenceLocale(
  userId: string,
  accountLocale: CountryLanguage,
  logger: EndpointLogger,
): Promise<CountryLanguage> {
  try {
    const [messages, appeals] = await Promise.all([
      db
        .select({
          body: contactTicketMessages.body,
          createdAt: contactTicketMessages.createdAt,
        })
        .from(contacts)
        .innerJoin(
          contactTicketMessages,
          eq(contactTicketMessages.contactId, contacts.id),
        )
        .where(
          and(
            eq(contacts.userId, userId),
            eq(contactTicketMessages.authorType, TicketAuthorType.USER),
          ),
        )
        .orderBy(
          desc(contactTicketMessages.createdAt),
          desc(contactTicketMessages.id),
        ),
      db
        .select({
          body: apiUnlockVerifications.appealMessage,
          createdAt: apiUnlockVerifications.createdAt,
        })
        .from(apiUnlockVerifications)
        .where(
          and(
            eq(apiUnlockVerifications.userId, userId),
            isNotNull(apiUnlockVerifications.appealMessage),
          ),
        ),
    ]);
    const writing = [...messages, ...appeals]
      .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .flatMap(({ body }) => (body ? [body] : []));
    return localeForTicketMessages(writing, accountLocale);
  } catch (error) {
    logger.error("Account correspondence locale lookup failed", {
      userId,
      error: parseError(error),
    });
    return accountLocale;
  }
}
