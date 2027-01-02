/**
 * Support tickets: a ticket is a contact submission plus its messages.
 *
 * Ownership: a signed-in user owns tickets saved with their user id, and the
 * guest tickets of their lead (submitted in the same browser before signing
 * up). The link in a support reply mail carries an access token that opens
 * that one ticket for reading, replying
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
  exists,
  getTableColumns,
  gte,
  ilike,
  inArray,
  isNull,
  lt,
  lte,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { fileDisposition } from "next-vibe/agent/chat/storage/download-name";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  createFileResponse,
  ErrorResponseTypes,
  fail,
  fileResponseSecurityHeaders,
  type HandlerResponse,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { countFigure, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import { contactPartners } from "@/contacts/db";
import {
  hasNeverContactRecipient,
  neverContactMessage,
} from "@/messenger/never-contact";
import {
  type MailAttachment,
  resolveMailAttachments,
} from "@/messenger/system-mailbox/attachments";
import { buildReplyHeaders } from "@/messenger/system-mailbox/mail-content";
import { recordReplyDelivered } from "@/messenger/system-mailbox/reply-guard";
import { projectTasks } from "@/projects/db";

import { type Contact, contacts } from "../db";
import { ContactStatus, ContactSubject } from "../enum";
import { ContactThreadAttachmentRepository } from "../thread-attachment/repository";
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
import { readFirstReplyTime } from "./admin/list/first-reply-time";
import {
  insertTicketAttachments,
  ticketMessagesWithAttachments,
} from "./attachments";
import type {
  SupportTicketsAutoResolveRequestOutput,
  SupportTicketsAutoResolveResponseOutput,
} from "./auto-resolve/definition";
import {
  formatTicketRef,
  formatTicketSubjectTag,
  parseTicketRef,
  parseTicketSubjectTag,
  SUPPORT_TICKETS_AUTO_RESOLVE_TASK_ID,
  TICKET_AUTO_RESOLVE_BATCH,
  TICKET_AUTO_RESOLVE_DAYS,
  TICKET_MAIL_SYNC_SAME_REPLY_MINUTES,
  TICKET_PREVIEW_CHARS,
} from "./constants";
import { contactTicketAttachments, contactTicketMessages } from "./db";
import {
  TicketAssigneeFilter,
  TicketAuthorType,
  TicketCategory,
  TicketReplyKind,
} from "./enum";
import {
  bookedTicketReward,
  feedbackDetails,
  listLegacyFeedbackGrants,
  settleOutstandingTicketFeedback,
  settleTicketFeedback,
  type TicketAnswerCall,
  validLegacyFeedbackGrant,
} from "./feedback-credits";
import { scopedTranslation, type SupportTicketsT } from "./i18n";
import { linkedTicketWorkDone } from "./linked-work";
import type {
  SupportTicketsListRequestOutput,
  SupportTicketsListResponseOutput,
  SupportTicketSummary,
} from "./list/definition";
import { publishSupportTicketChanges } from "./list-invalidation";
import {
  isInAnotherLanguage,
  localeForTicketMessages,
} from "./message-language";
import {
  sendTicketReplyMail,
  sendTicketUserMessageMail,
} from "./notifications";
import {
  needsReplyCondition,
  OPEN_TICKET_STATUSES,
  supportReplyDelivered,
  supportReplyWaiting,
} from "./queue-predicate";
import { statusAfterSupportReply } from "./reply-status";
import { ticketRequesterLocale } from "./requester-locale";
import { enqueueStaffNotifications } from "./staff-notifications/enqueue";
import { listStaffNotificationDispositions } from "./staff-notifications/repository";
import { ticketTitle, truncate } from "./title";

type TicketStatus = (typeof ContactStatus)[keyof typeof ContactStatus];
type TicketCategoryValue = (typeof TicketCategory)[keyof typeof TicketCategory];
type SubjectValue = (typeof ContactSubject)[keyof typeof ContactSubject];

/** A user message on a ticket in one of these opens it again. */
export { OPEN_TICKET_STATUSES } from "./queue-predicate";

const REOPEN_ON_USER_MESSAGE: readonly TicketStatus[] = [
  ContactStatus.WAITING_FOR_USER,
  ContactStatus.RESOLVED,
  ContactStatus.CLOSED,
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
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
    default:
      return TicketCategory.OTHER;
  }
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
function ownerMatch(user: JwtPayloadType): SQL<boolean | null> {
  // Only an authenticated account can claim guest tickets linked to its lead.
  return user.isPublic
    ? sql`false`
    : sql`(${contacts.userId} = ${user.id} or (${contacts.userId} is null and ${contacts.leadId} = ${user.leadId}))`;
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
  const owner = ownerMatch(user);
  const [ticket] = await db
    .select({ contact: getTableColumns(contacts), owner })
    .from(contacts)
    .where(token ? match : and(match, owner))
    .limit(1);
  if (!ticket) {
    return undefined;
  }
  const { contact } = ticket;
  if (ticket.owner) {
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
        desc(eq(contactTicketMessages.authorType, TicketAuthorType.USER)),
        desc(contactTicketMessages.id),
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

function attachmentFailure(
  t: SupportTicketsT,
  message: "errors.attachmentNotFound" | "errors.attachmentNotForTools",
  ticketId: string,
): ResponseType<never> {
  return withRouteFailureSource(
    fail({
      message: t(message, { ticketId }),
      errorType:
        message === "errors.attachmentNotFound"
          ? ErrorResponseTypes.NOT_FOUND
          : ErrorResponseTypes.BAD_REQUEST,
    }),
    "handler-result",
    message === "errors.attachmentNotFound"
      ? "support-ticket-attachment-not-found"
      : "support-ticket-attachment-not-for-tools",
  );
}

/** How many of the caller's own tickets a miss names. */
const OWN_TICKETS_NAMED = 5;

async function notFound(
  t: SupportTicketsT,
  ticketId: string,
  customerToolCaller?: JwtPayloadType,
): Promise<ResponseType<never>> {
  // Staff asking the customer-side tool for a ticket that is not theirs:
  // point at the staff tool (prod 2026-12: a signed-in admin agent asked
  // support-ticket for T-115, which belongs to a customer).
  const staffCaller =
    customerToolCaller !== undefined &&
    !customerToolCaller.isPublic &&
    customerToolCaller.roles.includes(UserRole.ADMIN);
  // A model made up a number: name the ones there are (prod FOiudzpZ).
  const own =
    customerToolCaller && !customerToolCaller.isPublic && !staffCaller
      ? await db
          .select({ number: contacts.ticketNumber })
          .from(contacts)
          .where(ownerMatch(customerToolCaller))
          .orderBy(desc(contacts.ticketNumber))
          .limit(OWN_TICKETS_NAMED)
      : [];
  return withRouteFailureSource(
    fail({
      message: own.length
        ? t("errors.ticketNotFoundOwnList", {
            ticketId,
            tickets: own
              .map(({ number }) => formatTicketRef(number))
              .join(", "),
          })
        : t(
            staffCaller
              ? "errors.ticketNotFoundStaff"
              : "errors.ticketNotFound",
            { ticketId },
          ),
      errorType: ErrorResponseTypes.NOT_FOUND,
    }),
    "handler-result",
    staffCaller
      ? "support-ticket-not-owned-by-staff"
      : "support-ticket-not-found",
  );
}

/** Support sees every ticket, so a miss means the number was never given out. */
async function noSuchTicket(
  t: SupportTicketsT,
  ticketId: string,
): Promise<ResponseType<never>> {
  const [newest] = await db
    .select({ number: contacts.ticketNumber })
    .from(contacts)
    .orderBy(desc(contacts.ticketNumber))
    .limit(1);
  return withRouteFailureSource(
    fail({
      message: newest
        ? t("errors.noSuchTicket", {
            ticketId,
            newest: formatTicketRef(newest.number),
          })
        : t("errors.ticketNotFound", { ticketId }),
      errorType: ErrorResponseTypes.NOT_FOUND,
    }),
    "handler-result",
    "support-ticket-never-existed",
  );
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

interface SupportAgent {
  userId: string;
  name: string;
}

/** Platform admins: the people a ticket can be assigned to. */
async function listSupportAgents(): Promise<SupportAgent[]> {
  const rows = await db
    .selectDistinct({ userId: users.id, name: users.publicName })
    .from(users)
    .innerJoin(userRoles, eq(userRoles.userId, users.id))
    .where(and(eq(userRoles.role, UserRole.ADMIN), eq(users.isBanned, false)))
    .orderBy(users.publicName);
  return rows;
}

/** Display names of the assigned agents, by user id. */
async function assigneeNames(
  ids: readonly (string | null)[],
): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter((id): id is string => id !== null))];
  if (unique.length === 0) {
    return new Map();
  }
  const rows = await db
    .select({ id: users.id, name: users.publicName })
    .from(users)
    .where(inArray(users.id, unique));
  return new Map(rows.map((row) => [row.id, row.name]));
}

function toAssignee(
  userId: string | null,
  names: Map<string, string>,
): SupportAgent | null {
  return userId ? { userId, name: names.get(userId) ?? userId } : null;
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
  attachments?: readonly MailAttachment[] | undefined;
  /** Subject as sent; "[#T-n]" in it names the ticket. */
  subject: string;
  /** Recipient; must be the ticket's requester address. */
  to: string;
  /** Message body as written (Markdown). */
  body: string;
  /** Message-ID of the sent mail; the mail sync then never files it again. */
  messageId?: string | undefined;
  /** The mail waits for room under the mailbox's hourly limit. */
  waiting?: boolean;
  parentMessageId?: string;
  /** When the sender started delivery, before a new customer message can arrive. */
  answeredAt?: Date;
}

/** A customer's mail answer read from the support mailbox. */
export interface MailboxCustomerAnswer {
  attachments?: readonly MailAttachment[] | undefined;
  sentAt?: Date | undefined;
  /** From "[#T-n]" in the subject. */
  ticketNumber: number;
  /** Sender; must be the ticket's requester address. */
  fromAddress: string;
  /** New text only (quoted history removed). */
  body: string;
  /** Message-ID: one mail files at most one message. */
  messageId: string;
  /** Address of the mailbox the mail was read from. */
  mailbox?: string | undefined;
}

/** A mail between support and a ticket's customer, read by the mail sync. */
export interface SyncedTicketMail {
  attachments?: readonly MailAttachment[] | undefined;
  /** outbound: support wrote to the customer; inbound: the customer wrote. */
  direction: "outbound" | "inbound";
  messageId: string;
  /** New text only (quoted history removed). */
  body: string;
  sentAt: Date;
  /** Sender display name (outbound: the person or mailbox that answered). */
  authorName: string | null;
  /** Address of the mailbox the mail was read from. */
  mailbox: string;
}

/** What the mail sync did with one mail. */
export type SyncedTicketMailOutcome =
  | "filed"
  | "wouldFile"
  | "duplicate"
  | "alreadyOnTicket";

/** Letters and digits only, lower case: compares a Markdown body to its mail. */
function comparableText(text: string): string {
  return text.toLowerCase().replaceAll(/[^\p{L}\p{N}]+/gu, "");
}

/** Use the current status when a customer and support reply concurrently. */
type OpeningMessage = {
  id: string;
  authorType: typeof TicketAuthorType.USER;
  authorName: string;
  body: string;
  createdAt: Date;
  emailDelivered: null;
  sourceMailbox: null;
};

function withOpeningMessage<
  Message extends { authorType: string; body: string },
>(
  contact: Contact,
  messages: readonly Message[],
): (Message | OpeningMessage)[] {
  const openingIndex = messages.findIndex(
    (message) =>
      message.authorType === TicketAuthorType.USER &&
      message.body === contact.message,
  );
  const opening = messages[openingIndex];
  return [
    opening ?? {
      id: contact.id,
      authorType: TicketAuthorType.USER,
      authorName: contact.name,
      body: contact.message,
      createdAt: contact.createdAt,
      emailDelivered: null,
      sourceMailbox: null,
    },
    ...messages.slice(0, opening ? openingIndex : 0),
    ...messages.slice(openingIndex + 1),
  ];
}

function statusAfterCustomerReply(): SQL {
  return sql`case
    when ${inArray(contacts.status, REOPEN_ON_USER_MESSAGE)}
    then ${ContactStatus.NEW}
    else ${contacts.status}
  end`;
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
      // Staff opening any ticket through the customer-side read endpoint
      // (e.g. `support-ticket T-204` or a `/user/support/T-204` link) still
      // sees the customer-visible view (internal notes omitted) instead of a
      // 404. Customer writes still require ownership or a ticket token.
      const staffCaller = !user.isPublic && user.roles.includes(UserRole.ADMIN);
      const contact =
        access?.contact ??
        (staffCaller
          ? await SupportTicketRepository.findTicket(urlPathParams.ticketId)
          : undefined);
      if (!contact) {
        return await notFound(
          t,
          urlPathParams.ticketId,
          staffCaller ? undefined : user,
        );
      }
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
        messages: await ticketMessagesWithAttachments(
          withOpeningMessage(contact, messages),
        ),
      });
    } catch (error) {
      return dbFailure(t, logger, "get own", parseError(error));
    }
  }

  static async downloadAttachment(
    data: SupportTicketDetailRequestOutput,
    { ticketId }: SupportTicketDetailUrlParams,
    user: JwtPayloadType,
    platform: Platform,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<HandlerResponse<SupportTicketDetailResponseOutput>> {
    if (!data.attachmentId) {
      return attachmentFailure(t, "errors.attachmentNotFound", ticketId);
    }
    if (isAgentPlatform(platform)) {
      return attachmentFailure(t, "errors.attachmentNotForTools", ticketId);
    }
    try {
      const staff = !user.isPublic && user.roles.includes(UserRole.ADMIN);
      const contact = staff
        ? await SupportTicketRepository.findTicket(ticketId)
        : (await findAccessibleTicket(ticketId, user, data.token))?.contact;
      if (!contact) {
        return await notFound(t, ticketId);
      }
      const [file] = await db
        .select({
          filename: contactTicketAttachments.filename,
          mimeType: contactTicketAttachments.mimeType,
          contents: contactTicketAttachments.contents,
        })
        .from(contactTicketAttachments)
        .innerJoin(
          contactTicketMessages,
          eq(contactTicketMessages.id, contactTicketAttachments.messageId),
        )
        .where(
          and(
            eq(contactTicketAttachments.id, data.attachmentId),
            eq(contactTicketMessages.contactId, contact.id),
            staff
              ? undefined
              : ne(contactTicketMessages.authorType, TicketAuthorType.NOTE),
          ),
        )
        .limit(1);
      return file
        ? createFileResponse(file.contents, file.mimeType, {
            ...fileResponseSecurityHeaders(file.mimeType),
            "Content-Disposition": fileDisposition("attachment", file.filename),
            "Cache-Control": "private, no-store",
          })
        : attachmentFailure(t, "errors.attachmentNotFound", ticketId);
    } catch (error) {
      return dbFailure(t, logger, "download attachment", parseError(error));
    }
  }

  static async replyOwn(
    data: SupportTicketReplyRequestOutput,
    urlPathParams: SupportTicketDetailUrlParams,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: SupportTicketsT,
    chat?: ToolExecutionContext,
  ): Promise<ResponseType<SupportTicketReplyResponseOutput>> {
    try {
      const access = await findAccessibleTicket(
        urlPathParams.ticketId,
        user,
        data.token,
      );
      if (!access) {
        return await notFound(t, urlPathParams.ticketId, user);
      }
      const { contact } = access;
      const files = await resolveMailAttachments(data.attachments, {
        user,
        locale,
        logger,
        chat,
      });
      if (!files.success) {
        return files;
      }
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
        if (inserted) {
          await insertTicketAttachments(tx, inserted.id, files.data);
        }
        const [updated] = await tx
          .update(contacts)
          .set({
            status: statusAfterCustomerReply(),
            lastActivityAt: sql`greatest(${contacts.lastActivityAt}, ${now.toISOString()}::timestamp)`,
            updatedAt: sql`greatest(${contacts.updatedAt}, ${now.toISOString()}::timestamp)`,
          })
          .where(eq(contacts.id, contact.id))
          .returning({ status: contacts.status });
        return inserted && updated && { ...inserted, status: updated.status };
      });
      if (!message) {
        return fail({
          message: t("errors.messageNotSaved"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }
      const ticketRef = formatTicketRef(contact.ticketNumber);
      publishSupportTicketChanges([contact], logger);
      logger.info("Support ticket: customer message", {
        ticketRef,
        reopened: message.status !== contact.status,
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
        ticketStatus: message.status,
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
        return await notFound(t, urlPathParams.ticketId, user);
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
        publishSupportTicketChanges([contact], logger);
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
   * Resolves tickets waiting for the customer after their linked work ships.
   * Silence alone leaves the ticket waiting. A later reply reopens a resolved
   * ticket through REOPEN_ON_USER_MESSAGE.
   */
  static async autoResolveStale(
    data: SupportTicketsAutoResolveRequestOutput,
    logger: EndpointLogger,
    t: SupportTicketsT,
    call?: TicketAnswerCall,
  ): Promise<ResponseType<SupportTicketsAutoResolveResponseOutput>> {
    const cutoff = new Date(
      Date.now() - TICKET_AUTO_RESOLVE_DAYS * 24 * 60 * 60 * 1000,
    );
    const stale = and(
      eq(contacts.status, ContactStatus.WAITING_FOR_USER),
      lt(contacts.lastActivityAt, cutoff),
      linkedTicketWorkDone,
    );
    try {
      if (data.dryRun) {
        const [due] = await db
          .select({ value: count() })
          .from(contacts)
          .where(stale);
        return success({ resolved: 0, due: due?.value ?? 0 });
      }
      if (
        call?.toolExecutionContext.cronTaskId ===
        SUPPORT_TICKETS_AUTO_RESOLVE_TASK_ID
      ) {
        await settleOutstandingTicketFeedback(call, logger);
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
          .returning({ userId: contacts.userId, leadId: contacts.leadId });
        publishSupportTicketChanges(updated, logger);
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
    viewerId: string,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketsAdminListResponseOutput>> {
    try {
      const conditions: (SQL | undefined)[] = [];
      if (data.customerId) {
        conditions.push(eq(contacts.userId, data.customerId));
      }
      if (data.beforeCreatedAt) {
        conditions.push(lt(contacts.createdAt, data.beforeCreatedAt));
      }
      if (data.partnerId) {
        conditions.push(
          inArray(
            contacts.userId,
            db
              .select({ id: contactPartners.userId })
              .from(contactPartners)
              .where(eq(contactPartners.id, data.partnerId)),
          ),
        );
      }
      if (data.assignee === TicketAssigneeFilter.ME) {
        conditions.push(eq(contacts.assignedToUserId, viewerId));
      } else if (data.assignee === TicketAssigneeFilter.UNASSIGNED) {
        conditions.push(isNull(contacts.assignedToUserId));
      }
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
          ticketNumber !== undefined && /^#?t/iu.test(search)
            ? eq(contacts.ticketNumber, ticketNumber)
            : or(
                ilike(contacts.name, pattern),
                ilike(contacts.email, pattern),
                ilike(contacts.message, pattern),
                exists(
                  db
                    .select({ id: contactTicketMessages.id })
                    .from(contactTicketMessages)
                    .where(
                      and(
                        eq(contactTicketMessages.contactId, contacts.id),
                        ne(
                          contactTicketMessages.authorType,
                          TicketAuthorType.NOTE,
                        ),
                        ilike(contactTicketMessages.body, pattern),
                      ),
                    ),
                ),
                ticketNumber === undefined
                  ? undefined
                  : eq(contacts.ticketNumber, ticketNumber),
              ),
        );
      }
      // Legacy tickets may only have their opening message in the contact row.
      // Internal notes and reassignment must never reset a customer's wait.
      const lastSupportReply = db
        .select({ date: contactTicketMessages.createdAt })
        .from(contactTicketMessages)
        .where(
          and(
            eq(contactTicketMessages.contactId, contacts.id),
            eq(contactTicketMessages.authorType, TicketAuthorType.SUPPORT),
            supportReplyDelivered,
          ),
        )
        .orderBy(desc(contactTicketMessages.createdAt))
        .limit(1);
      const firstUnansweredAt = sql<Date>`case when (${lastSupportReply}) is null then ${contacts.createdAt} else coalesce((
        select min(${contactTicketMessages.createdAt})
        from ${contactTicketMessages}
        where ${contactTicketMessages.contactId} = ${contacts.id}
          and ${contactTicketMessages.authorType} = ${TicketAuthorType.USER}
          and ${contactTicketMessages.createdAt} >= (${lastSupportReply})
      ), ${contacts.createdAt}) end`;
      const scope = and(...conditions);
      const statusFilter = data.status?.length
        ? inArray(contacts.status, data.status)
        : undefined;
      const replyFilter = data.needsReply ? needsReplyCondition : undefined;
      const where = and(scope, statusFilter, replyFilter);
      const { limit, offset } = pageWindow(data.paginationInfo);

      const summarize = async (): Promise<
        Pick<
          SupportTicketsAdminListResponseOutput,
          "needsReplyCount" | "countsByStatus"
        >
      > => {
        const rows = await db
          .select({
            status: contacts.status,
            value:
              sql<number>`count(*) filter (where ${replyFilter ?? sql`true`})`.mapWith(
                Number,
              ),
            needsReply:
              sql<number>`count(*) filter (where ${needsReplyCondition})`.mapWith(
                Number,
              ),
          })
          .from(contacts)
          .where(scope)
          .groupBy(contacts.status);
        const countFor = (status: TicketStatus): number =>
          rows.find((row) => row.status === status)?.value ?? 0;
        return {
          needsReplyCount: rows.reduce((sum, row) => sum + row.needsReply, 0),
          countsByStatus: {
            new: countFor(ContactStatus.NEW),
            inProgress: countFor(ContactStatus.IN_PROGRESS),
            waitingForUser: countFor(ContactStatus.WAITING_FOR_USER),
            resolved: countFor(ContactStatus.RESOLVED),
            closed: countFor(ContactStatus.CLOSED),
          },
        };
      };
      const times = (): ReturnType<typeof readFirstReplyTime> | undefined =>
        data.customerId || data.partnerId || data.beforeCreatedAt
          ? undefined
          : readFirstReplyTime(t, data.range ?? data.replyPeriod);
      if (data.figures?.length) {
        const [summary, replyTimes] = await Promise.all([
          summarize(),
          wantsFigure(data.figures, "firstReplyTime", "longestReplyTimes")
            ? times()
            : undefined,
        ]);
        const { countsByStatus, needsReplyCount } = summary;
        return success({
          tickets: [],
          ...summary,
          paginationInfo: { totalCount: 0, pageCount: 0 },
          firstReplyTime: replyTimes?.summary,
          longestReplyTimes: replyTimes?.longest,
          openTickets: countFigure(
            countsByStatus.new + countsByStatus.inProgress,
          ),
          waitingTickets: countFigure(countsByStatus.waitingForUser),
          closedTickets: countFigure(
            countsByStatus.resolved + countsByStatus.closed,
          ),
          ticketsNeedingReply: countFigure(needsReplyCount),
        });
      }

      // Prefer an account, then the address or visitor record. A request
      // without any of those represents one participant we cannot link.
      const requesterKey = sql<string>`coalesce(
        'user:' || ${contacts.userId}::text,
        'email:' || nullif(lower(btrim(${contacts.email})), ''),
        'lead:' || ${contacts.leadId}::text,
        'ticket:' || ${contacts.id}::text
      )`;
      const waitingSinceExpr =
        sql<Date>`case when ${needsReplyCondition} then ${firstUnansweredAt} end`.mapWith(
          contacts.createdAt,
        );
      const matchedPeople = db
        .selectDistinct({ key: requesterKey })
        .from(contacts)
        .where(where);
      const waitingRequests = data.needsReply
        ? db
            .select({
              key: requesterKey,
              name: contacts.name,
              ticketNumber: contacts.ticketNumber,
              message: contacts.message,
              subject: contacts.subject,
              status: contacts.status,
              waitingSince: waitingSinceExpr,
              matches: sql<boolean>`(${where})`,
            })
            .from(contacts)
            .where(
              and(
                inArray(contacts.status, OPEN_TICKET_STATUSES),
                inArray(requesterKey, matchedPeople),
              ),
            )
            .orderBy(
              sql`${waitingSinceExpr} asc nulls last`,
              contacts.createdAt,
              contacts.ticketNumber,
            )
        : undefined;
      const [rows, [total], summary, replyTimes, requests] = await Promise.all([
        db
          .select({
            contact: contacts,
            needsReply: needsReplyCondition,
            waitingSince: waitingSinceExpr,
          })
          .from(contacts)
          .where(where)
          .orderBy(
            ...(data.beforeCreatedAt
              ? [desc(contacts.createdAt), desc(contacts.ticketNumber)]
              : [
                  desc(needsReplyCondition),
                  sql`${waitingSinceExpr} asc nulls last`,
                  desc(contacts.lastActivityAt),
                  desc(contacts.ticketNumber),
                ]),
          )
          .limit(limit)
          .offset(offset),
        data.needsReply
          ? []
          : db
              .select({
                value: count(),
              })
              .from(contacts)
              .where(where),
        summarize(),
        times(),
        waitingRequests,
      ]);
      type Person = NonNullable<
        SupportTicketsAdminListResponseOutput["waitingByPerson"]
      >[number];
      const people = new Map<string, Person>();
      for (const request of requests ?? []) {
        const { key, name, waitingSince } = request;
        let person = people.get(key);
        if (!person) {
          if (!waitingSince) {
            continue;
          }
          person = { name, waitingSince, tickets: [] };
          people.set(key, person);
        }
        person.tickets.push({
          ticketRef: formatTicketRef(request.ticketNumber),
          title: ticketTitle(request, t),
          status: request.status,
          waitingSince,
        });
      }
      const tickets = rows.map(({ contact }) => contact);
      const [stats, names, details] = await Promise.all([
        messageStats(tickets.map((row) => row.id)),
        assigneeNames(tickets.map((row) => row.assignedToUserId)),
        feedbackDetails(tickets),
      ]);
      const totalCount = requests
        ? requests.filter(({ matches }) => matches).length
        : (total?.value ?? 0);
      return success({
        tickets: rows.map(({ contact: row, needsReply, waitingSince }) => {
          return {
            ...toSummary(row, stats.get(row.id), t),
            ...details(row),
            requesterName: row.name,
            requesterEmail: row.email,
            isGuest: row.userId === null,
            waitingOnSupport: needsReply,
            waitingSince: waitingSince ?? null,
            assigneeName: toAssignee(row.assignedToUserId, names)?.name ?? null,
          };
        }),
        ...summary,
        waitingPeople: requests ? people.size : undefined,
        waitingByPerson: requests ? [...people.values()] : undefined,
        firstReplyTime: replyTimes?.summary,
        longestReplyTimes: replyTimes?.longest,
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
        return await noSuchTicket(t, urlPathParams.ticketId);
      }
      const [
        messages,
        stats,
        supportAgents,
        details,
        attachment,
        notifications,
        legacyGrants,
      ] = await Promise.all([
        db
          .select({
            id: contactTicketMessages.id,
            authorType: contactTicketMessages.authorType,
            authorName: contactTicketMessages.authorName,
            body: contactTicketMessages.body,
            emailDelivered: contactTicketMessages.emailDelivered,
            emailWaiting: supportReplyWaiting,
            sourceMailbox: contactTicketMessages.sourceMailbox,
            createdAt: contactTicketMessages.createdAt,
          })
          .from(contactTicketMessages)
          .where(eq(contactTicketMessages.contactId, contact.id))
          .orderBy(contactTicketMessages.createdAt, contactTicketMessages.id),
        messageStats([contact.id]),
        listSupportAgents(),
        feedbackDetails([contact]),
        ContactThreadAttachmentRepository.findSnapshot(contact.id),
        listStaffNotificationDispositions(contact.id),
        listLegacyFeedbackGrants(contact.userId, contact.feedbackLegacyGrantId),
      ]);
      if (attachment && !attachment.parsed.success) {
        return dbFailure(
          t,
          logger,
          "read attached chat",
          new Error("Stored support thread does not parse"),
        );
      }
      const names = await assigneeNames([contact.assignedToUserId]);
      const requesterMessages = messages
        .filter(({ authorType }) => authorType === TicketAuthorType.USER)
        .map(({ body }) => body)
        .toReversed();
      return success({
        ticket: {
          ...toSummary(contact, stats.get(contact.id), t),
          ...details(contact),
          feedbackSummary: contact.feedbackSummary,
          feedbackTopUpPromised: contact.feedbackTopUpPromised,
          feedbackLegacyGrantId: contact.feedbackLegacyGrantId,
          subject: contact.subject,
          assignee: toAssignee(contact.assignedToUserId, names),
        },
        supportAgents,
        legacyGrants,
        attachedChat: attachment?.parsed.success
          ? {
              label: t("widget.attachedChat"),
              sharedByUser: true,
              snapshot: attachment.parsed.data,
              expiresAt: attachment.row.expiresAt,
            }
          : undefined,
        requester: {
          name: contact.name,
          email: contact.email,
          userId: contact.userId,
          leadId: contact.leadId,
          locale: localeForTicketMessages(
            requesterMessages.length ? requesterMessages : [contact.message],
            contact.locale,
          ),
          page: contact.page,
          isGuest: contact.userId === null,
        },
        messages: (
          await ticketMessagesWithAttachments(
            withOpeningMessage(contact, messages),
          )
        ).map((message) => ({
          ...message,
          staffNotifications: notifications.filter(
            (row) => row.ticketMessageId === message.id,
          ),
        })),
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
    call?: TicketAnswerCall,
  ): Promise<ResponseType<SupportTicketAdminUpdateResponseOutput>> {
    const updateFeedback =
      data.feedbackImpact !== undefined ||
      data.feedbackTaskIds !== undefined ||
      data.feedbackSummary !== undefined ||
      data.feedbackTopUpPromised !== undefined ||
      data.feedbackLegacyGrantId !== undefined;
    if (
      !updateFeedback &&
      !data.status &&
      !data.priority &&
      !data.category &&
      data.assignedToUserId === undefined
    ) {
      return withRouteFailureSource(
        fail({
          message: t("errors.nothingToUpdate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "support-ticket-update-empty",
      );
    }
    try {
      const contact = await SupportTicketRepository.findTicket(
        urlPathParams.ticketId,
      );
      if (!contact) {
        return await noSuchTicket(t, urlPathParams.ticketId);
      }
      const assigneeId = data.assignedToUserId;
      if (assigneeId) {
        const agents = await listSupportAgents();
        if (!agents.some((agent) => agent.userId === assigneeId)) {
          return withRouteFailureSource(
            fail({
              message: t("errors.assigneeNotSupport"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            "support-ticket-assignee-not-support",
          );
        }
      }
      const feedbackTaskIds = data.feedbackTaskIds?.map((id) =>
        id.toLowerCase(),
      );
      const uniqueTaskIds = feedbackTaskIds && [...new Set(feedbackTaskIds)];
      if (uniqueTaskIds?.length) {
        const tasks = await db
          .select({ id: projectTasks.id })
          .from(projectTasks)
          .where(inArray(projectTasks.id, uniqueTaskIds));
        if (tasks.length !== uniqueTaskIds.length) {
          return withRouteFailureSource(
            fail({
              message: t("feedback.invalidTasks"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            }),
            "handler-result",
            "support-ticket-feedback-tasks-missing",
          );
        }
      }
      if (
        data.feedbackLegacyGrantId &&
        !(await validLegacyFeedbackGrant(
          contact.userId,
          data.feedbackLegacyGrantId,
        ))
      ) {
        return withRouteFailureSource(
          fail({
            message: t("feedback.invalidLegacyGrant"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "support-ticket-feedback-grant-invalid",
        );
      }
      const [updated] = await db
        .update(contacts)
        .set({
          ...(assigneeId !== undefined && { assignedToUserId: assigneeId }),
          ...(data.status && { status: data.status }),
          ...(data.priority && { priority: data.priority }),
          ...(data.category && { category: data.category }),
          feedbackImpact: data.feedbackImpact,
          feedbackTaskIds: uniqueTaskIds,
          feedbackSummary:
            data.feedbackSummary === undefined
              ? undefined
              : data.feedbackSummary?.trim() || null,
          feedbackTopUpPromised: data.feedbackTopUpPromised,
          feedbackLegacyGrantId: data.feedbackLegacyGrantId,
          updatedAt: new Date(),
        })
        .where(eq(contacts.id, contact.id))
        .returning();
      if (!updated) {
        return await noSuchTicket(t, urlPathParams.ticketId);
      }
      publishSupportTicketChanges([updated], logger);
      logger.info("Support ticket updated", {
        ticketRef: formatTicketRef(updated.ticketNumber),
        status: updated.status,
        priority: updated.priority,
        category: updated.category,
        assignedToUserId: updated.assignedToUserId,
      });
      if (updateFeedback && call) {
        await settleTicketFeedback(updated.id, call, logger);
      }
      const current =
        updateFeedback && call
          ? ((await SupportTicketRepository.findTicket(updated.id)) ?? updated)
          : updated;
      const [stats, names, details] = await Promise.all([
        messageStats([current.id]),
        assigneeNames([current.assignedToUserId]),
        feedbackDetails([current]),
      ]);
      return success({
        ticket: {
          ...toSummary(current, stats.get(current.id), t),
          ...details(current),
          feedbackSummary: current.feedbackSummary,
          feedbackTopUpPromised: current.feedbackTopUpPromised,
          feedbackLegacyGrantId: current.feedbackLegacyGrantId,
          assignee: toAssignee(current.assignedToUserId, names),
        },
      });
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
    viewerLocale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SupportTicketAdminReplyResponseOutput>> {
    const admin = call.user;
    try {
      const contact = await SupportTicketRepository.findTicket(
        urlPathParams.ticketId,
      );
      if (!contact) {
        return await noSuchTicket(t, urlPathParams.ticketId);
      }
      const kind = data.kind;
      const files = await resolveMailAttachments(data.attachments, {
        user: admin,
        locale: viewerLocale,
        logger,
      });
      if (!files.success) {
        return files;
      }
      if (
        kind === TicketReplyKind.REPLY &&
        hasNeverContactRecipient(contact.email)
      ) {
        logger.warn(
          "Ticket reply refused: requester is on the never-contact list",
          {
            ticketId: urlPathParams.ticketId,
          },
        );
        return fail({
          message: neverContactMessage(viewerLocale),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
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
      const ticketRef = formatTicketRef(contact.ticketNumber);
      let emailDelivered: boolean | null = null;
      let emailWaiting = false;
      let sourceMessageId: string | null = null;
      let inAppReply: { id: string; subject: string } | undefined;
      if (kind === TicketReplyKind.REPLY) {
        const [parent] = await db
          .select({
            id: contactTicketMessages.id,
            sourceMessageId: contactTicketMessages.sourceMessageId,
            createdAt: contactTicketMessages.createdAt,
          })
          .from(contactTicketMessages)
          .where(
            and(
              eq(contactTicketMessages.contactId, contact.id),
              eq(contactTicketMessages.authorType, TicketAuthorType.USER),
            ),
          )
          .orderBy(
            desc(contactTicketMessages.createdAt),
            desc(contactTicketMessages.id),
          )
          .limit(1);
        const [previous] = await db
          .select({ date: contactTicketMessages.createdAt })
          .from(contactTicketMessages)
          .where(
            and(
              eq(contactTicketMessages.contactId, contact.id),
              eq(contactTicketMessages.authorType, TicketAuthorType.SUPPORT),
              supportReplyDelivered,
              gte(
                contactTicketMessages.createdAt,
                parent?.createdAt ?? contact.createdAt,
              ),
            ),
          )
          .orderBy(contactTicketMessages.createdAt)
          .limit(1);
        const source = parent?.sourceMessageId;
        const reply =
          source && !source.endsWith("@mail-intake>")
            ? buildReplyHeaders(source, [])
            : undefined;
        const requesterLocale = await ticketRequesterLocale(contact);
        const { t: requesterT } = scopedTranslation.scopedT(requesterLocale);
        const title = requesterT(contact.subject);
        const subject = requesterT("email.reply.subject", {
          tag: formatTicketSubjectTag(contact.ticketNumber),
          title,
        });
        const parentId =
          reply?.messageId ?? `ticket:${parent?.id ?? contact.id}`;
        const bookedReward = await bookedTicketReward(contact);
        const body = isInAnotherLanguage(data.body, requesterLocale)
          ? requesterT("email.reply.notice")
          : data.body;
        const delivered = await sendTicketReplyMail(
          {
            ticketNumber: contact.ticketNumber,
            title,
            name: contact.name,
            email: contact.email,
            body,
            linkLocale: requesterLocale,
            leadId: contact.leadId,
            accessToken: generateTicketAccessToken(contact.id),
            bookedReward,
          },
          admin,
          logger,
          {
            ...data,
            attachments: files.data,
            ...(files.data.length && {
              onDelivered: (id: string): void => {
                sourceMessageId = id;
              },
            }),
            viewerLocale,
            reply,
            target: {
              id: parentId,
              messageId: reply?.messageId,
              previous: previous && { date: previous.date, subject },
            },
          },
        );
        if (!delivered.success) {
          return delivered;
        }
        emailDelivered = delivered.data.emailDelivered;
        if (delivered.data.waitingMessageId) {
          emailWaiting = true;
          sourceMessageId = delivered.data.waitingMessageId;
        }
        if (!contact.email) {
          inAppReply = { id: parentId, subject };
        }
      }

      const message = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(contactTicketMessages)
          .values({
            contactId: contact.id,
            authorType,
            authorUserId,
            authorName,
            body: data.body,
            emailDelivered,
            sourceMessageId,
            createdAt: now,
          })
          .onConflictDoNothing({
            target: contactTicketMessages.sourceMessageId,
          })
          .returning({ id: contactTicketMessages.id });
        if (inserted) {
          await insertTicketAttachments(tx, inserted.id, files.data);
        }
        // The Sent scanner can file the same MIME message while SMTP returns.
        const existing =
          !inserted && sourceMessageId
            ? (
                await tx
                  .update(contactTicketMessages)
                  .set({ authorUserId, authorName, body: data.body })
                  .where(
                    and(
                      eq(
                        contactTicketMessages.sourceMessageId,
                        sourceMessageId,
                      ),
                      eq(contactTicketMessages.contactId, contact.id),
                      eq(
                        contactTicketMessages.authorType,
                        TicketAuthorType.SUPPORT,
                      ),
                    ),
                  )
                  .returning({ id: contactTicketMessages.id })
              )[0]
            : undefined;
        const saved = inserted ?? existing;
        if (!saved) {
          return undefined;
        }
        const [updated] = await tx
          .update(contacts)
          .set({
            status:
              kind === TicketReplyKind.REPLY
                ? emailDelivered === false && !emailWaiting
                  ? undefined
                  : data.status && data.status !== ContactStatus.RESOLVED
                    ? data.status
                    : statusAfterSupportReply(
                        now,
                        data.status === ContactStatus.RESOLVED,
                      )
                : (data.status ??
                  (kind === TicketReplyKind.USER_EMAIL
                    ? statusAfterCustomerReply()
                    : undefined)),
            updatedAt: sql`greatest(${contacts.updatedAt}, ${now.toISOString()}::timestamp)`,
            ...(kind === TicketReplyKind.REPLY &&
              contact.assignedToUserId === null && {
                assignedToUserId: sql`coalesce(${contacts.assignedToUserId}, ${admin.id}::uuid)`,
              }),
            // Notes are internal: the customer's list order stays the same.
            ...(kind !== TicketReplyKind.NOTE && {
              lastActivityAt: sql`greatest(${contacts.lastActivityAt}, ${now.toISOString()}::timestamp)`,
            }),
          })
          .where(eq(contacts.id, contact.id))
          .returning({ status: contacts.status });
        return updated && { ...saved, status: updated.status };
      });
      if (!message) {
        return fail({
          message: t("errors.messageNotSaved"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }

      if (inAppReply) {
        await recordReplyDelivered(
          inAppReply,
          null,
          inAppReply.subject,
          now,
          logger,
        );
      }
      publishSupportTicketChanges([contact], logger);
      logger.info("Support ticket: support message", {
        ticketRef,
        kind,
        status: message.status,
        emailDelivered,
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
                : emailWaiting
                  ? "admin.reply.response.mailWaiting"
                  : "admin.reply.response.mailFailed";
      return success({
        success: t(successKey, { ticketRef }),
        ticketRef,
        ticketStatus: message.status,
        messageId: message.id,
        emailDelivered,
        emailWaiting,
      });
    } catch (error) {
      return dbFailure(t, logger, "support reply", parseError(error));
    }
  }

  /** Creates an email ticket and its opening message in the same transaction. */
  static async openFromMailbox(
    mail: SyncedTicketMail & { from: string; subject: string },
    recent: boolean,
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<{ contact: Contact; created: boolean } | null> {
    const result = await db.transaction(async (tx) => {
      // Serialize first messages for the same sender across manual and cron runs.
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext(${mail.from}))`,
      );
      const [duplicate] = await tx
        .select({ id: contactTicketMessages.id })
        .from(contactTicketMessages)
        .where(eq(contactTicketMessages.sourceMessageId, mail.messageId))
        .limit(1);
      if (duplicate) {
        return null;
      }
      const [existing] = await tx
        .select()
        .from(contacts)
        .where(
          and(
            eq(sql`lower(${contacts.email})`, mail.from),
            inArray(contacts.status, [...OPEN_TICKET_STATUSES]),
            lte(contacts.createdAt, mail.sentAt),
          ),
        )
        .orderBy(desc(contacts.lastActivityAt), desc(contacts.ticketNumber))
        .limit(1);
      if (existing) {
        return { contact: existing, created: false };
      }
      const [account] = await tx
        .select({ id: users.id, locale: users.locale })
        .from(users)
        .where(
          and(
            eq(sql`lower(${users.email})`, mail.from),
            eq(users.emailVerified, true),
          ),
        )
        .limit(1);
      const subject = ContactSubject.HELP_SUPPORT;
      const [contact] = await tx
        .insert(contacts)
        .values({
          email: mail.from,
          name: mail.authorName || mail.from,
          message: [mail.subject.trim(), mail.body]
            .filter(Boolean)
            .join("\n\n"),
          subject,
          category: ticketCategoryForSubject(subject),
          locale: localeForTicketMessages(
            [mail.body, mail.subject],
            account?.locale,
          ),
          userId: account?.id,
          createdAt: mail.sentAt,
          updatedAt: mail.sentAt,
          lastActivityAt: mail.sentAt,
        })
        .returning();
      if (!contact) {
        return null;
      }
      const [opening] = await tx
        .insert(contactTicketMessages)
        .values({
          ...SupportTicketRepository.openingMessage(contact, contact.userId),
          body: mail.body,
          sourceMessageId: mail.messageId,
          sourceMailbox: mail.mailbox,
          staffNotificationIntake: recent ? "queued" : "skipped",
          createdAt: mail.sentAt,
        })
        .onConflictDoNothing({ target: contactTicketMessages.sourceMessageId })
        .returning({ id: contactTicketMessages.id });
      if (!opening) {
        await tx.delete(contacts).where(eq(contacts.id, contact.id));
        return null;
      }
      await insertTicketAttachments(tx, opening.id, mail.attachments);
      if (recent) {
        await enqueueStaffNotifications(
          tx,
          opening.id,
          contact,
          mail.body,
          user,
          logger,
        );
      }
      return { contact, created: true };
    });
    if (result?.created) {
      publishSupportTicketChanges([result.contact], logger);
    }
    return result;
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
          sourceMailbox: mail.mailbox ?? null,
          staffNotificationIntake: "queued",
          createdAt: mail.sentAt ?? now,
        })
        .onConflictDoNothing({ target: contactTicketMessages.sourceMessageId })
        .returning({ id: contactTicketMessages.id });
      if (!inserted) {
        return false;
      }
      await insertTicketAttachments(tx, inserted.id, mail.attachments);
      const [updated] = await tx
        .update(contacts)
        .set({
          status: statusAfterCustomerReply(),
          lastActivityAt: sql`greatest(${contacts.lastActivityAt}, ${now.toISOString()}::timestamp)`,
          updatedAt: sql`greatest(${contacts.updatedAt}, ${now.toISOString()}::timestamp)`,
        })
        .where(eq(contacts.id, contact.id))
        .returning({ status: contacts.status });
      await enqueueStaffNotifications(
        tx,
        inserted.id,
        contact,
        mail.body,
        user,
        logger,
      );
      return updated?.status;
    });
    if (!filed) {
      return "duplicate";
    }
    publishSupportTicketChanges([contact], logger);
    logger.info("Support ticket: customer mail filed", {
      ticketRef,
      reopened: filed !== contact.status,
    });
    return "filed";
  }

  /** A waiting reply left the mailbox, or the mail server refused it. */
  static async settleWaitingReply(
    messageId: string,
    delivered: boolean,
    logger: EndpointLogger,
  ): Promise<void> {
    const [reply] = await db
      .update(contactTicketMessages)
      .set({ emailDelivered: delivered })
      .where(eq(contactTicketMessages.sourceMessageId, messageId))
      .returning({ contactId: contactTicketMessages.contactId });
    const [contact] = reply
      ? await db.select().from(contacts).where(eq(contacts.id, reply.contactId))
      : [];
    if (contact) {
      publishSupportTicketChanges([contact], logger);
    }
  }

  /**
   * Files a mail support sent from the mailbox as a support reply on its
   * ticket, so the ticket page, the API and the mail agree. Applies when the
   * subject carries "[#T-n]" and the mail went to that ticket's requester.
   * Never fails the send: returns the ticket reference it filed on, or null.
   */
  static async recordMailboxReply(
    mail: MailboxSupportReply,
    call: TicketAnswerCall,
    logger: EndpointLogger,
  ): Promise<string | null> {
    const adminId = call.user.id;
    const ticketNumber = parseTicketSubjectTag(mail.subject);
    if (ticketNumber === undefined && !mail.parentMessageId) {
      return null;
    }
    try {
      const [parent] = mail.parentMessageId
        ? await db
            .select({ contact: contacts })
            .from(contactTicketMessages)
            .innerJoin(
              contacts,
              eq(contacts.id, contactTicketMessages.contactId),
            )
            .where(
              eq(contactTicketMessages.sourceMessageId, mail.parentMessageId),
            )
            .limit(1)
        : [];
      const [tagged] =
        !parent && ticketNumber !== undefined
          ? await db
              .select()
              .from(contacts)
              .where(eq(contacts.ticketNumber, ticketNumber))
              .limit(1)
          : [];
      const contact = parent?.contact ?? tagged;
      if (!contact) {
        if (ticketNumber !== undefined) {
          logger.warn("Mailbox reply names an unknown ticket", {
            ticketRef: formatTicketRef(ticketNumber),
          });
        }
        return null;
      }
      const ticketRef = formatTicketRef(contact.ticketNumber);
      if (
        contact.email?.trim().toLowerCase() !== mail.to.trim().toLowerCase()
      ) {
        logger.warn(
          "Mailbox reply not filed: recipient is not the ticket's requester",
          {
            ticketRef,
          },
        );
        return null;
      }
      const authorName = await supportAuthorName(adminId);
      const now = new Date();
      const answeredAt = mail.answeredAt ?? now;
      const filed = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(contactTicketMessages)
          .values({
            contactId: contact.id,
            authorType: TicketAuthorType.SUPPORT,
            authorUserId: adminId,
            authorName,
            body: mail.body,
            emailDelivered: !mail.waiting,
            sourceMessageId: mail.messageId?.trim() || null,
            createdAt: answeredAt,
          })
          .onConflictDoNothing({
            target: contactTicketMessages.sourceMessageId,
          })
          .returning({ id: contactTicketMessages.id });
        if (!inserted) {
          // The mail sync filed this mail already.
          return false;
        }
        await insertTicketAttachments(tx, inserted.id, mail.attachments);
        await tx
          .update(contacts)
          .set({
            status: statusAfterSupportReply(answeredAt),
            lastActivityAt: sql`greatest(${contacts.lastActivityAt}, ${answeredAt.toISOString()}::timestamp)`,
            updatedAt: sql`greatest(${contacts.updatedAt}, ${now.toISOString()}::timestamp)`,
          })
          .where(eq(contacts.id, contact.id));
        return true;
      });
      if (!filed) {
        return ticketRef;
      }
      publishSupportTicketChanges([contact], logger);
      logger.info("Support ticket: mailbox reply filed", {
        ticketRef,
      });
      return ticketRef;
    } catch (error) {
      logger.error(
        "Support ticket: filing mailbox reply failed",
        parseError(error),
        {
          ticketNumber,
        },
      );
      return null;
    }
  }

  /**
   * Files a mail the ticket mail sync read from a support mailbox: support's
   * answer written in a mail client (outbound) or the customer's answer
   * (inbound). The message keeps the mail's own time and the mailbox it came
   * from. One Message-ID files once. An outbound mail that is the mail of a
   * reply written in the app (same text, sent within minutes), or a customer
   * mail support already filed by hand, only gets linked to its Message-ID.
   * Status follows the newest message only: an answer moves a new or
   * in-progress ticket to waiting for the customer; a `recent` customer
   * answer reopens a waiting, resolved or closed one and sends support the
   * usual notice (an old one found by a backfill is only filed).
   */
  static async fileSyncedMail(
    contact: Contact,
    mail: SyncedTicketMail,
    options: { dryRun: boolean; recent: boolean },
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<SyncedTicketMailOutcome> {
    const ticketRef = formatTicketRef(contact.ticketNumber);
    const [existing] = await db
      .select({ id: contactTicketMessages.id })
      .from(contactTicketMessages)
      .where(eq(contactTicketMessages.sourceMessageId, mail.messageId))
      .limit(1);
    if (existing) {
      return "duplicate";
    }
    const outbound = mail.direction === "outbound";
    // The same message already on the ticket without its Message-ID: a reply
    // written in the app (its mail goes out within minutes) or a customer
    // mail support filed by hand (any time after it arrived).
    const windowMs = TICKET_MAIL_SYNC_SAME_REPLY_MINUTES * 60_000;
    const candidates = await db
      .select({
        id: contactTicketMessages.id,
        body: contactTicketMessages.body,
      })
      .from(contactTicketMessages)
      .where(
        and(
          eq(contactTicketMessages.contactId, contact.id),
          eq(
            contactTicketMessages.authorType,
            outbound ? TicketAuthorType.SUPPORT : TicketAuthorType.USER,
          ),
          isNull(contactTicketMessages.sourceMessageId),
          gte(
            contactTicketMessages.createdAt,
            new Date(mail.sentAt.getTime() - windowMs),
          ),
          outbound
            ? lte(
                contactTicketMessages.createdAt,
                new Date(mail.sentAt.getTime() + windowMs),
              )
            : undefined,
        ),
      );
    const mailText = comparableText(mail.body);
    const sameMessage = candidates.find((candidate) => {
      const start = comparableText(candidate.body).slice(0, 80);
      return start.length > 0 && mailText.includes(start);
    });
    if (sameMessage && !mail.attachments?.length) {
      if (!options.dryRun) {
        await db
          .update(contactTicketMessages)
          .set({
            sourceMessageId: mail.messageId,
            staffNotificationIntake: outbound ? null : "skipped",
          })
          .where(
            and(
              eq(contactTicketMessages.id, sameMessage.id),
              isNull(contactTicketMessages.sourceMessageId),
            ),
          );
      }
      return "alreadyOnTicket";
    }
    if (options.dryRun) {
      return "wouldFile";
    }
    // An answer of support always counts. An old customer mail found by a
    // backfill ("thanks, works") never reopens a ticket closed since.
    const now = new Date();
    const filed = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(contactTicketMessages)
        .values({
          contactId: contact.id,
          authorType: outbound
            ? TicketAuthorType.SUPPORT
            : TicketAuthorType.USER,
          authorUserId: outbound ? null : contact.userId,
          authorName: outbound ? mail.authorName : contact.name,
          body: mail.body,
          emailDelivered: outbound ? true : null,
          sourceMessageId: mail.messageId,
          sourceMailbox: mail.mailbox,
          staffNotificationIntake: outbound
            ? null
            : options.recent
              ? "queued"
              : "skipped",
          createdAt: mail.sentAt,
        })
        .onConflictDoNothing({ target: contactTicketMessages.sourceMessageId })
        .returning({ id: contactTicketMessages.id });
      if (!inserted) {
        return null;
      }
      await insertTicketAttachments(tx, inserted.id, mail.attachments);
      // Only a mail newer than everything on the ticket changes its status:
      // a backfilled old answer leaves a later state alone.
      const [updated] = await tx
        .update(contacts)
        .set({
          status: outbound
            ? statusAfterSupportReply(mail.sentAt)
            : options.recent
              ? sql`case when ${contacts.lastActivityAt} <= ${mail.sentAt.toISOString()}::timestamp
                  then ${statusAfterCustomerReply()} else ${contacts.status} end`
              : undefined,
          lastActivityAt: sql`GREATEST(${contacts.lastActivityAt}, ${mail.sentAt.toISOString()}::timestamp)`,
          updatedAt: now,
        })
        .where(eq(contacts.id, contact.id))
        .returning({ status: contacts.status });
      if (!outbound && options.recent) {
        await enqueueStaffNotifications(
          tx,
          inserted.id,
          contact,
          mail.body,
          user,
          logger,
        );
      }
      return updated?.status ?? contact.status;
    });
    if (filed === null) {
      return "duplicate";
    }
    publishSupportTicketChanges([contact], logger);
    logger.info("Support ticket: mail synced", {
      ticketRef,
      direction: mail.direction,
      status: filed,
    });
    return "filed";
  }
}
