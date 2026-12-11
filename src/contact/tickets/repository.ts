/**
 * Support tickets: a ticket is a contact submission plus its messages.
 *
 * Ownership: a signed-in user owns tickets saved with their user id or their
 * lead id (submitted as a guest in the same browser before signing up). A
 * guest owns tickets of their lead only. The link in a support reply mail
 * carries an access token that opens that one ticket for reading, replying
 * and resolving in any browser. Other tickets read as "not found", never
 * "forbidden", so ticket numbers cannot be probed. Internal notes only leave
 * through the admin methods.
 */

import "server-only";

import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  lt,
  ne,
  or,
  type SQL,
} from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type Contact, contacts } from "../db";
import { ContactStatus, ContactSubject } from "../enum";
import type {
  SupportTicketDetailRequestOutput,
  SupportTicketDetailResponseOutput,
  SupportTicketDetailUrlParams,
} from "./[ticketId]/definition";
import type {
  SupportTicketReplyRequestOutput,
  SupportTicketReplyResponseOutput,
} from "./[ticketId]/reply/definition";
import type {
  SupportTicketResolveRequestOutput,
  SupportTicketResolveResponseOutput,
} from "./[ticketId]/resolve/definition";
import {
  generateTicketAccessToken,
  verifyTicketAccessToken,
} from "./access-token";
import type {
  SupportTicketAdminResponseOutput,
  SupportTicketAdminUpdateRequestOutput,
  SupportTicketAdminUpdateResponseOutput,
} from "./admin/[ticketId]/definition";
import type {
  SupportTicketAdminReplyRequestOutput,
  SupportTicketAdminReplyResponseOutput,
} from "./admin/[ticketId]/reply/definition";
import type {
  SupportTicketsAdminListRequestOutput,
  SupportTicketsAdminListResponseOutput,
} from "./admin/list/definition";
import type {
  SupportTicketsAutoResolveRequestOutput,
  SupportTicketsAutoResolveResponseOutput,
} from "./auto-resolve/definition";
import {
  formatTicketRef,
  parseTicketRef,
  parseTicketSubjectTag,
  TICKET_AUTO_RESOLVE_BATCH,
  TICKET_AUTO_RESOLVE_DAYS,
  TICKET_PREVIEW_CHARS,
} from "./constants";
import { contactTicketMessages } from "./db";
import { TicketAuthorType, TicketCategory, TicketReplyKind } from "./enum";
import {
  grantTicketFeedbackCredits,
  type TicketAnswerCall,
} from "./feedback-credits";
import type { SupportTicketsT } from "./i18n";
import type {
  SupportTicketsListRequestOutput,
  SupportTicketsListResponseOutput,
  SupportTicketSummary,
} from "./list/definition";
import {
  sendTicketReplyMail,
  sendTicketUserMessageMail,
} from "./notifications";

type TicketStatus = (typeof ContactStatus)[keyof typeof ContactStatus];
type TicketCategoryValue = (typeof TicketCategory)[keyof typeof TicketCategory];
type SubjectValue = (typeof ContactSubject)[keyof typeof ContactSubject];

/** Statuses that still need work from someone. */
export const OPEN_TICKET_STATUSES: readonly TicketStatus[] = [
  ContactStatus.NEW,
  ContactStatus.IN_PROGRESS,
  ContactStatus.WAITING_FOR_USER,
];
/** A user message on a ticket in one of these opens it again. */
const REOPEN_ON_USER_MESSAGE: readonly TicketStatus[] = [
  ContactStatus.WAITING_FOR_USER,
  ContactStatus.RESOLVED,
  ContactStatus.CLOSED,
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const TITLE_MAX_CHARS = 120;
const MAX_PAGE_SIZE = 200;

/** Category a new ticket gets from the contact form subject. */
export function ticketCategoryForSubject(
  subject: SubjectValue,
): TicketCategoryValue {
  switch (subject) {
    case ContactSubject.BUG_REPORT:
    case ContactSubject.TECHNICAL_SUPPORT:
      return TicketCategory.BUG;
    case ContactSubject.FEATURE_REQUEST:
      return TicketCategory.FEATURE_REQUEST;
    case ContactSubject.BILLING_QUESTION:
      return TicketCategory.BILLING;
    case ContactSubject.HELP_SUPPORT:
    case ContactSubject.GENERAL_INQUIRY:
    case ContactSubject.ACCOUNT_QUESTION:
    case ContactSubject.SALES_INQUIRY:
      return TicketCategory.QUESTION;
    case ContactSubject.FEEDBACK:
    case ContactSubject.COMPLAINT:
    case ContactSubject.PARTNERSHIP:
    case ContactSubject.OTHER:
      return TicketCategory.OTHER;
  }
}

function truncate(text: string, max: number): string {
  const flat = text.replaceAll(/\s+/gu, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

/** First line of the opening message; the subject label when it is empty. */
function ticketTitle(
  contact: Pick<Contact, "message" | "subject">,
  t: SupportTicketsT,
): string {
  const firstLine = contact.message
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  return firstLine ? truncate(firstLine, TITLE_MAX_CHARS) : t(contact.subject);
}

/** Matches a ticket by uuid or by its reference ("T-42", "42"). */
function ticketMatch(ticketId: string): SQL | undefined {
  const trimmed = ticketId.trim();
  if (UUID_PATTERN.test(trimmed)) {
    return eq(contacts.id, trimmed);
  }
  const ticketNumber = parseTicketRef(trimmed);
  return ticketNumber === undefined
    ? undefined
    : eq(contacts.ticketNumber, ticketNumber);
}

/** Tickets the caller may see as their own. */
function ownerMatch(user: JwtPayloadType): SQL {
  if (user.isPublic) {
    return eq(contacts.leadId, user.leadId);
  }
  return (
    or(eq(contacts.userId, user.id), eq(contacts.leadId, user.leadId)) ??
    eq(contacts.userId, user.id)
  );
}

/** Whether the caller owns the ticket (same rule as ownerMatch). */
function ownsTicket(
  contact: Pick<Contact, "userId" | "leadId">,
  user: JwtPayloadType,
): boolean {
  if (contact.leadId !== null && contact.leadId === user.leadId) {
    return true;
  }
  return !user.isPublic && contact.userId === user.id;
}

/**
 * The ticket the caller may open: their own, or any ticket whose access
 * token (from the ticket mail link) they hold. Undefined reads as not found.
 */
async function findAccessibleTicket(
  ticketId: string,
  user: JwtPayloadType,
  token: string | undefined,
): Promise<{ contact: Contact; owner: boolean } | undefined> {
  const match = ticketMatch(ticketId);
  if (!match) {
    return undefined;
  }
  const [contact] = await db
    .select()
    .from(contacts)
    .where(token ? match : and(match, ownerMatch(user)))
    .limit(1);
  if (!contact) {
    return undefined;
  }
  if (ownsTicket(contact, user)) {
    return { contact, owner: true };
  }
  return token && verifyTicketAccessToken(contact.id, token)
    ? { contact, owner: false }
    : undefined;
}

interface MessageStats {
  count: number;
  lastBody: string | null;
  lastAuthor: (typeof TicketAuthorType)[keyof typeof TicketAuthorType] | null;
}

/** Message count and latest customer-visible message per ticket. */
async function messageStats(
  contactIds: readonly string[],
): Promise<Map<string, MessageStats>> {
  const stats = new Map<string, MessageStats>();
  if (contactIds.length === 0) {
    return stats;
  }
  const visible = and(
    inArray(contactTicketMessages.contactId, [...contactIds]),
    ne(contactTicketMessages.authorType, TicketAuthorType.NOTE),
  );
  const [counts, latest] = await Promise.all([
    db
      .select({
        contactId: contactTicketMessages.contactId,
        count: count(),
      })
      .from(contactTicketMessages)
      .where(visible)
      .groupBy(contactTicketMessages.contactId),
    db
      .selectDistinctOn([contactTicketMessages.contactId], {
        contactId: contactTicketMessages.contactId,
        body: contactTicketMessages.body,
        authorType: contactTicketMessages.authorType,
      })
      .from(contactTicketMessages)
      .where(visible)
      .orderBy(
        contactTicketMessages.contactId,
        desc(contactTicketMessages.createdAt),
      ),
  ]);
  for (const row of counts) {
    stats.set(row.contactId, {
      count: row.count,
      lastBody: null,
      lastAuthor: null,
    });
  }
  for (const row of latest) {
    const entry = stats.get(row.contactId) ?? {
      count: 0,
      lastBody: null,
      lastAuthor: null,
    };
    entry.lastBody = truncate(row.body, TICKET_PREVIEW_CHARS);
    entry.lastAuthor = row.authorType;
    stats.set(row.contactId, entry);
  }
  return stats;
}

function toSummary(
  contact: Contact,
  stats: MessageStats | undefined,
  t: SupportTicketsT,
): SupportTicketSummary {
  return {
    id: contact.id,
    ticketRef: formatTicketRef(contact.ticketNumber),
    title: ticketTitle(contact, t),
    category: contact.category,
    status: contact.status,
    priority: contact.priority,
    messageCount: stats?.count ?? 0,
    lastMessagePreview: stats?.lastBody ?? null,
    lastMessageAuthor: stats?.lastAuthor ?? null,
    lastActivityAt: contact.lastActivityAt,
    createdAt: contact.createdAt,
  };
}

function notFound(t: SupportTicketsT, ticketId: string): ResponseType<never> {
  return fail({
    message: t("errors.ticketNotFound", { ticketId }),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
}

function dbFailure(
  t: SupportTicketsT,
  logger: EndpointLogger,
  what: string,
  parsed: Error,
): ResponseType<never> {
  logger.error(`Support tickets: ${what} failed`, parsed);
  return fail({
    message: t("errors.database", { error: parsed.message }),
    errorType: ErrorResponseTypes.DATABASE_ERROR,
  });
}

function pageWindow(paginationInfo: { page: number; limit: number }): {
  page: number;
  limit: number;
  offset: number;
} {
  const page = Math.max(1, Math.floor(paginationInfo.page));
  const limit = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Math.floor(paginationInfo.limit)),
  );
  return { page, limit, offset: (page - 1) * limit };
}

/** Public name support replies are signed with on the ticket page. */
async function supportAuthorName(adminId: string): Promise<string | null> {
  const [account] = await db
    .select({ publicName: users.publicName })
    .from(users)
    .where(eq(users.id, adminId))
    .limit(1);
  return account?.publicName ?? null;
}

/** A mail support sent from the mailbox (mail-reply / mail-send). */
export interface MailboxSupportReply {
  /** Subject as sent; "[#T-n]" in it names the ticket. */
  subject: string;
  /** Recipient; must be the ticket's requester address. */
  to: string;
  /** Message body as written (Markdown). */
  body: string;
}

/** A customer's mail answer read from the support mailbox. */
export interface MailboxCustomerAnswer {
  /** From "[#T-n]" in the subject. */
  ticketNumber: number;
  /** Sender; must be the ticket's requester address. */
  fromAddress: string;
  /** New text only (quoted history removed). */
  body: string;
  /** Message-ID: one mail files at most one message. */
  messageId: string;
}

/** What happened to a customer's mail answer. */
export type MailboxCustomerAnswerOutcome =
  | "filed"
  | "wouldFile"
  | "duplicate"
  | "unknownTicket"
  | "senderMismatch";

export class SupportTicketRepository {
  /**
   * Records the opening message of a new ticket. Called inside the contact
   * form's transaction so a ticket never exists without its first message.
   */
  static openingMessage(
    contact: Pick<Contact, "id" | "message" | "name">,
    authorUserId: string | null,
  ): typeof contactTicketMessages.$inferInsert {
    return {
      contactId: contact.id,
      authorType: TicketAuthorType.USER,
      authorUserId,
      authorName: contact.name,
      body: contact.message,
    };
  }

  // ─── Customer side ────────────────────────────────────────────────────────

  static async listOwn(
    data: SupportTicketsListRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketsListResponseOutput>> {
    try {
      const owner = ownerMatch(user);
      const statusFilter =
        data.status && data.status.length > 0
          ? inArray(contacts.status, data.status)
          : undefined;
      const where = and(owner, statusFilter);
      const { limit, offset } = pageWindow(data.paginationInfo);

      const [rows, [total], [open]] = await Promise.all([
        db
          .select()
          .from(contacts)
          .where(where)
          .orderBy(desc(contacts.lastActivityAt))
          .limit(limit)
          .offset(offset),
        db.select({ value: count() }).from(contacts).where(where),
        db
          .select({ value: count() })
          .from(contacts)
          .where(
            and(owner, inArray(contacts.status, [...OPEN_TICKET_STATUSES])),
          ),
      ]);
      const stats = await messageStats(rows.map((row) => row.id));
      const totalCount = total?.value ?? 0;
      return success({
        tickets: rows.map((row) => toSummary(row, stats.get(row.id), t)),
        openCount: open?.value ?? 0,
        paginationInfo: {
          totalCount,
          pageCount: Math.ceil(totalCount / limit),
        },
      });
    } catch (error) {
      return dbFailure(t, logger, "list own", parseError(error));
    }
  }

  static async getOwn(
    data: SupportTicketDetailRequestOutput,
    urlPathParams: SupportTicketDetailUrlParams,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketDetailResponseOutput>> {
    try {
      const access = await findAccessibleTicket(
        urlPathParams.ticketId,
        user,
        data.token,
      );
      if (!access) {
        return notFound(t, urlPathParams.ticketId);
      }
      const { contact } = access;
      const messages = await db
        .select({
          id: contactTicketMessages.id,
          authorType: contactTicketMessages.authorType,
          authorName: contactTicketMessages.authorName,
          body: contactTicketMessages.body,
          createdAt: contactTicketMessages.createdAt,
        })
        .from(contactTicketMessages)
        .where(
          and(
            eq(contactTicketMessages.contactId, contact.id),
            ne(contactTicketMessages.authorType, TicketAuthorType.NOTE),
          ),
        )
        .orderBy(contactTicketMessages.createdAt);
      const stats = await messageStats([contact.id]);
      return success({
        ticket: toSummary(contact, stats.get(contact.id), t),
        messages,
      });
    } catch (error) {
      return dbFailure(t, logger, "get own", parseError(error));
    }
  }

  static async replyOwn(
    data: SupportTicketReplyRequestOutput,
    urlPathParams: SupportTicketDetailUrlParams,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketReplyResponseOutput>> {
    try {
      const access = await findAccessibleTicket(
        urlPathParams.ticketId,
        user,
        data.token,
      );
      if (!access) {
        return notFound(t, urlPathParams.ticketId);
      }
      const { contact } = access;
      const nextStatus = REOPEN_ON_USER_MESSAGE.includes(contact.status)
        ? ContactStatus.NEW
        : contact.status;
      const now = new Date();
      const message = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(contactTicketMessages)
          .values({
            contactId: contact.id,
            authorType: TicketAuthorType.USER,
            // Through a mail link the author is the requester, not whoever
            // holds the link.
            authorUserId:
              access.owner && !user.isPublic ? user.id : contact.userId,
            authorName: contact.name,
            body: data.message,
            createdAt: now,
          })
          .returning({ id: contactTicketMessages.id });
        await tx
          .update(contacts)
          .set({ status: nextStatus, lastActivityAt: now, updatedAt: now })
          .where(eq(contacts.id, contact.id));
        return inserted;
      });
      if (!message) {
        return fail({
          message: t("errors.messageNotSaved"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }
      const ticketRef = formatTicketRef(contact.ticketNumber);
      logger.info("Support ticket: customer message", {
        ticketRef,
        reopened: nextStatus !== contact.status,
      });
      await sendTicketUserMessageMail(
        {
          ticketNumber: contact.ticketNumber,
          title: ticketTitle(contact, t),
          name: contact.name,
          email: contact.email,
          body: data.message,
          linkLocale: locale,
          leadId: contact.leadId,
        },
        user,
        locale,
        logger,
      );
      return success({
        success: t("reply.response.success", { ticketRef }),
        ticketRef,
        ticketStatus: nextStatus,
        messageId: message.id,
      });
    } catch (error) {
      return dbFailure(t, logger, "customer reply", parseError(error));
    }
  }

  /**
   * The customer confirms the ticket is solved: it becomes resolved. Already
   * resolved or closed tickets stay as they are. A later message reopens it.
   */
  static async resolveOwn(
    data: SupportTicketResolveRequestOutput,
    urlPathParams: SupportTicketDetailUrlParams,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketResolveResponseOutput>> {
    try {
      const access = await findAccessibleTicket(
        urlPathParams.ticketId,
        user,
        data.token,
      );
      if (!access) {
        return notFound(t, urlPathParams.ticketId);
      }
      const { contact } = access;
      const ticketRef = formatTicketRef(contact.ticketNumber);
      const finished =
        contact.status === ContactStatus.RESOLVED ||
        contact.status === ContactStatus.CLOSED;
      if (!finished) {
        const now = new Date();
        await db
          .update(contacts)
          .set({
            status: ContactStatus.RESOLVED,
            lastActivityAt: now,
            updatedAt: now,
          })
          .where(eq(contacts.id, contact.id));
        logger.info("Support ticket: customer confirmed solved", {
          ticketRef,
          previousStatus: contact.status,
        });
      }
      return success({
        success: t("resolve.response.success", { ticketRef }),
        ticketRef,
        ticketStatus: finished ? contact.status : ContactStatus.RESOLVED,
      });
    } catch (error) {
      return dbFailure(t, logger, "customer resolve", parseError(error));
    }
  }

  /**
   * Resolves tickets waiting for the customer with no activity for
   * TICKET_AUTO_RESOLVE_DAYS, in batches. A later customer message reopens
   * them (REOPEN_ON_USER_MESSAGE).
   */
  static async autoResolveStale(
    data: SupportTicketsAutoResolveRequestOutput,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketsAutoResolveResponseOutput>> {
    const cutoff = new Date(
      Date.now() - TICKET_AUTO_RESOLVE_DAYS * 24 * 60 * 60 * 1000,
    );
    const stale = and(
      eq(contacts.status, ContactStatus.WAITING_FOR_USER),
      lt(contacts.lastActivityAt, cutoff),
    );
    try {
      if (data.dryRun) {
        const [due] = await db
          .select({ value: count() })
          .from(contacts)
          .where(stale);
        return success({ resolved: 0, due: due?.value ?? 0 });
      }
      let resolved = 0;
      for (;;) {
        const batch = db
          .select({ id: contacts.id })
          .from(contacts)
          .where(stale)
          .limit(TICKET_AUTO_RESOLVE_BATCH);
        const updated = await db
          .update(contacts)
          .set({ status: ContactStatus.RESOLVED, updatedAt: new Date() })
          .where(and(inArray(contacts.id, batch), stale))
          .returning({ id: contacts.id });
        resolved += updated.length;
        if (updated.length < TICKET_AUTO_RESOLVE_BATCH) {
          break;
        }
      }
      logger.info("Support tickets auto-resolved", {
        resolved,
        afterDays: TICKET_AUTO_RESOLVE_DAYS,
      });
      return success({ resolved, due: resolved });
    } catch (error) {
      return dbFailure(t, logger, "auto-resolve", parseError(error));
    }
  }

  // ─── Support side ─────────────────────────────────────────────────────────

  static async listAdmin(
    data: SupportTicketsAdminListRequestOutput,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketsAdminListResponseOutput>> {
    try {
      const conditions: (SQL | undefined)[] = [];
      if (data.category && data.category.length > 0) {
        conditions.push(inArray(contacts.category, data.category));
      }
      if (data.priority && data.priority.length > 0) {
        conditions.push(inArray(contacts.priority, data.priority));
      }
      const search = data.search?.trim();
      if (search) {
        const ticketNumber = parseTicketRef(search);
        const pattern = `%${search.replaceAll(/[%_\\]/gu, (c) => `\\${c}`)}%`;
        conditions.push(
          or(
            ilike(contacts.name, pattern),
            ilike(contacts.email, pattern),
            ilike(contacts.message, pattern),
            ticketNumber === undefined
              ? undefined
              : eq(contacts.ticketNumber, ticketNumber),
          ),
        );
      }
      const withoutStatus = and(...conditions);
      const where =
        data.status && data.status.length > 0
          ? and(withoutStatus, inArray(contacts.status, data.status))
          : withoutStatus;
      const { limit, offset } = pageWindow(data.paginationInfo);

      const [rows, [total], statusCounts] = await Promise.all([
        db
          .select()
          .from(contacts)
          .where(where)
          .orderBy(desc(contacts.lastActivityAt))
          .limit(limit)
          .offset(offset),
        db.select({ value: count() }).from(contacts).where(where),
        db
          .select({ status: contacts.status, value: count() })
          .from(contacts)
          .where(withoutStatus)
          .groupBy(contacts.status),
      ]);
      const stats = await messageStats(rows.map((row) => row.id));
      const countFor = (status: TicketStatus): number =>
        statusCounts.find((row) => row.status === status)?.value ?? 0;
      const totalCount = total?.value ?? 0;
      return success({
        tickets: rows.map((row) => {
          const rowStats = stats.get(row.id);
          return {
            ...toSummary(row, rowStats, t),
            requesterName: row.name,
            requesterEmail: row.email,
            isGuest: row.userId === null,
            waitingOnSupport: rowStats?.lastAuthor === TicketAuthorType.USER,
          };
        }),
        countsByStatus: {
          new: countFor(ContactStatus.NEW),
          inProgress: countFor(ContactStatus.IN_PROGRESS),
          waitingForUser: countFor(ContactStatus.WAITING_FOR_USER),
          resolved: countFor(ContactStatus.RESOLVED),
          closed: countFor(ContactStatus.CLOSED),
        },
        paginationInfo: {
          totalCount,
          pageCount: Math.ceil(totalCount / limit),
        },
      });
    } catch (error) {
      return dbFailure(t, logger, "list admin", parseError(error));
    }
  }

  private static async findTicket(
    ticketId: string,
  ): Promise<Contact | undefined> {
    const match = ticketMatch(ticketId);
    if (!match) {
      return undefined;
    }
    const [contact] = await db.select().from(contacts).where(match).limit(1);
    return contact;
  }

  static async getAdmin(
    urlPathParams: SupportTicketDetailUrlParams,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketAdminResponseOutput>> {
    try {
      const contact = await SupportTicketRepository.findTicket(
        urlPathParams.ticketId,
      );
      if (!contact) {
        return notFound(t, urlPathParams.ticketId);
      }
      const [messages, stats] = await Promise.all([
        db
          .select({
            id: contactTicketMessages.id,
            authorType: contactTicketMessages.authorType,
            authorName: contactTicketMessages.authorName,
            body: contactTicketMessages.body,
            emailDelivered: contactTicketMessages.emailDelivered,
            createdAt: contactTicketMessages.createdAt,
          })
          .from(contactTicketMessages)
          .where(eq(contactTicketMessages.contactId, contact.id))
          .orderBy(contactTicketMessages.createdAt),
        messageStats([contact.id]),
      ]);
      return success({
        ticket: {
          ...toSummary(contact, stats.get(contact.id), t),
          subject: contact.subject,
        },
        requester: {
          name: contact.name,
          email: contact.email,
          userId: contact.userId,
          leadId: contact.leadId,
          locale: contact.locale,
          page: contact.page,
          isGuest: contact.userId === null,
        },
        messages,
      });
    } catch (error) {
      return dbFailure(t, logger, "get admin", parseError(error));
    }
  }

  static async updateAdmin(
    data: SupportTicketAdminUpdateRequestOutput,
    urlPathParams: SupportTicketDetailUrlParams,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketAdminUpdateResponseOutput>> {
    if (!data.status && !data.priority && !data.category) {
      return fail({
        message: t("errors.nothingToUpdate"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const contact = await SupportTicketRepository.findTicket(
        urlPathParams.ticketId,
      );
      if (!contact) {
        return notFound(t, urlPathParams.ticketId);
      }
      const [updated] = await db
        .update(contacts)
        .set({
          ...(data.status && { status: data.status }),
          ...(data.priority && { priority: data.priority }),
          ...(data.category && { category: data.category }),
          updatedAt: new Date(),
        })
        .where(eq(contacts.id, contact.id))
        .returning();
      if (!updated) {
        return notFound(t, urlPathParams.ticketId);
      }
      logger.info("Support ticket updated", {
        ticketRef: formatTicketRef(updated.ticketNumber),
        status: updated.status,
        priority: updated.priority,
        category: updated.category,
      });
      const stats = await messageStats([updated.id]);
      return success({ ticket: toSummary(updated, stats.get(updated.id), t) });
    } catch (error) {
      return dbFailure(t, logger, "update", parseError(error));
    }
  }

  static async replyAdmin(
    data: SupportTicketAdminReplyRequestOutput,
    urlPathParams: SupportTicketDetailUrlParams,
    call: TicketAnswerCall,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketAdminReplyResponseOutput>> {
    const admin = call.user;
    try {
      const contact = await SupportTicketRepository.findTicket(
        urlPathParams.ticketId,
      );
      if (!contact) {
        return notFound(t, urlPathParams.ticketId);
      }
      const kind = data.kind;
      const nextStatus: TicketStatus =
        data.status ??
        (kind === TicketReplyKind.REPLY
          ? ContactStatus.WAITING_FOR_USER
          : kind === TicketReplyKind.USER_EMAIL &&
              REOPEN_ON_USER_MESSAGE.includes(contact.status)
            ? ContactStatus.NEW
            : contact.status);

      let authorName: string | null = contact.name;
      let authorUserId: string | null = contact.userId;
      if (kind !== TicketReplyKind.USER_EMAIL) {
        authorName = await supportAuthorName(admin.id);
        authorUserId = admin.id;
      }
      const authorType =
        kind === TicketReplyKind.REPLY
          ? TicketAuthorType.SUPPORT
          : kind === TicketReplyKind.NOTE
            ? TicketAuthorType.NOTE
            : TicketAuthorType.USER;

      const now = new Date();
      const message = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(contactTicketMessages)
          .values({
            contactId: contact.id,
            authorType,
            authorUserId,
            authorName,
            body: data.body,
            createdAt: now,
          })
          .returning({ id: contactTicketMessages.id });
        await tx
          .update(contacts)
          .set({
            status: nextStatus,
            updatedAt: now,
            // Notes are internal: the customer's list order stays the same.
            ...(kind !== TicketReplyKind.NOTE && { lastActivityAt: now }),
          })
          .where(eq(contacts.id, contact.id));
        return inserted;
      });
      if (!message) {
        return fail({
          message: t("errors.messageNotSaved"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }

      const ticketRef = formatTicketRef(contact.ticketNumber);
      let emailDelivered: boolean | null = null;
      if (kind === TicketReplyKind.REPLY) {
        emailDelivered = await sendTicketReplyMail(
          {
            ticketNumber: contact.ticketNumber,
            title: ticketTitle(contact, t),
            name: contact.name,
            email: contact.email,
            body: data.body,
            linkLocale: contact.locale ?? defaultLocale,
            leadId: contact.leadId,
            accessToken: generateTicketAccessToken(contact.id),
          },
          admin,
          logger,
        );
        await db
          .update(contactTicketMessages)
          .set({ emailDelivered })
          .where(eq(contactTicketMessages.id, message.id));
      }
      // Support answered: a bug report or feature request earns its feedback
      // credits now, once per ticket, unless support opts the ticket out.
      const feedbackCredits =
        kind === TicketReplyKind.REPLY && !data.skipFeedbackCredits
          ? await grantTicketFeedbackCredits(contact, call, logger)
          : null;
      logger.info("Support ticket: support message", {
        ticketRef,
        kind,
        status: nextStatus,
        emailDelivered,
        feedbackCredits,
      });

      const successKey =
        kind === TicketReplyKind.NOTE
          ? "admin.reply.response.note"
          : kind === TicketReplyKind.USER_EMAIL
            ? "admin.reply.response.userEmail"
            : emailDelivered === true
              ? "admin.reply.response.mailed"
              : emailDelivered === null
                ? "admin.reply.response.noAddress"
                : "admin.reply.response.mailFailed";
      return success({
        success: t(successKey, { ticketRef }),
        ticketRef,
        ticketStatus: nextStatus,
        messageId: message.id,
        emailDelivered,
        feedbackCredits,
      });
    } catch (error) {
      return dbFailure(t, logger, "support reply", parseError(error));
    }
  }

  /**
   * Files a customer's mail answer (read from the support mailbox) as their
   * message on the ticket, like `support-ticket-admin-reply
   * --kind=enums.replyKind.userEmail`: the ticket opens again and support
   * gets the usual "new message" notice. Only when the sender is the
   * ticket's requester; one Message-ID files at most once. `dryRun` reports
   * what would happen without writing.
   */
  static async recordMailboxCustomerAnswer(
    mail: MailboxCustomerAnswer,
    options: { dryRun: boolean },
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<MailboxCustomerAnswerOutcome> {
    const ticketRef = formatTicketRef(mail.ticketNumber);
    const [contact] = await db
      .select()
      .from(contacts)
      .where(eq(contacts.ticketNumber, mail.ticketNumber))
      .limit(1);
    if (!contact) {
      logger.warn("Mailbox answer names an unknown ticket", { ticketRef });
      return "unknownTicket";
    }
    if (
      !contact.email ||
      contact.email.trim().toLowerCase() !== mail.fromAddress.toLowerCase()
    ) {
      return "senderMismatch";
    }
    const [existing] = await db
      .select({ id: contactTicketMessages.id })
      .from(contactTicketMessages)
      .where(eq(contactTicketMessages.sourceMessageId, mail.messageId))
      .limit(1);
    if (existing) {
      return "duplicate";
    }
    if (options.dryRun) {
      return "wouldFile";
    }
    const nextStatus = REOPEN_ON_USER_MESSAGE.includes(contact.status)
      ? ContactStatus.NEW
      : contact.status;
    const now = new Date();
    const filed = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(contactTicketMessages)
        .values({
          contactId: contact.id,
          authorType: TicketAuthorType.USER,
          authorUserId: contact.userId,
          authorName: contact.name,
          body: mail.body,
          sourceMessageId: mail.messageId,
          createdAt: now,
        })
        .onConflictDoNothing({ target: contactTicketMessages.sourceMessageId })
        .returning({ id: contactTicketMessages.id });
      if (!inserted) {
        return false;
      }
      await tx
        .update(contacts)
        .set({ status: nextStatus, lastActivityAt: now, updatedAt: now })
        .where(eq(contacts.id, contact.id));
      return true;
    });
    if (!filed) {
      return "duplicate";
    }
    logger.info("Support ticket: customer mail filed", {
      ticketRef,
      reopened: nextStatus !== contact.status,
    });
    const locale = contact.locale ?? defaultLocale;
    await sendTicketUserMessageMail(
      {
        ticketNumber: contact.ticketNumber,
        title: ticketTitle(contact, t),
        name: contact.name,
        email: contact.email,
        body: mail.body,
        linkLocale: locale,
        leadId: contact.leadId,
      },
      user,
      locale,
      logger,
    );
    return "filed";
  }

  /**
   * Files a mail support sent from the mailbox as a support reply on its
   * ticket, so the ticket page, the API and the mail agree. Applies when the
   * subject carries "[#T-n]" and the mail went to that ticket's requester.
   * Never fails the send: returns the ticket reference it filed on, or null.
   * The first answer on a bug report or feature request grants its feedback
   * credits (see feedback-credits.ts).
   */
  static async recordMailboxReply(
    mail: MailboxSupportReply,
    call: TicketAnswerCall,
    logger: EndpointLogger,
  ): Promise<string | null> {
    const adminId = call.user.id;
    const ticketNumber = parseTicketSubjectTag(mail.subject);
    if (ticketNumber === undefined) {
      return null;
    }
    const ticketRef = formatTicketRef(ticketNumber);
    try {
      const [contact] = await db
        .select()
        .from(contacts)
        .where(eq(contacts.ticketNumber, ticketNumber))
        .limit(1);
      if (!contact) {
        logger.warn("Mailbox reply names an unknown ticket", { ticketRef });
        return null;
      }
      if (
        contact.email?.trim().toLowerCase() !== mail.to.trim().toLowerCase()
      ) {
        logger.warn(
          "Mailbox reply not filed: recipient is not the ticket's requester",
          { ticketRef },
        );
        return null;
      }
      const authorName = await supportAuthorName(adminId);
      const now = new Date();
      await db.transaction(async (tx) => {
        await tx.insert(contactTicketMessages).values({
          contactId: contact.id,
          authorType: TicketAuthorType.SUPPORT,
          authorUserId: adminId,
          authorName,
          body: mail.body,
          emailDelivered: true,
          createdAt: now,
        });
        await tx
          .update(contacts)
          .set({
            status: ContactStatus.WAITING_FOR_USER,
            lastActivityAt: now,
            updatedAt: now,
          })
          .where(eq(contacts.id, contact.id));
      });
      const feedbackCredits = await grantTicketFeedbackCredits(
        contact,
        call,
        logger,
      );
      logger.info("Support ticket: mailbox reply filed", {
        ticketRef,
        feedbackCredits,
      });
      return ticketRef;
    } catch (error) {
      logger.error(
        "Support ticket: filing mailbox reply failed",
        parseError(error),
        { ticketRef },
      );
      return null;
    }
  }
}
