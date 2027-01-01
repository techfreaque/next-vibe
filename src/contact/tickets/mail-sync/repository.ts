/** Files support correspondence from the configured IMAP mailboxes. */

import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { and, eq, gte, inArray, isNotNull, or } from "drizzle-orm";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { OTHER_SITE_MAILS } from "@/generated/site/pages";
import { parseMail } from "@/messenger/mail-parser/parse-mail";
import {
  forwardedOriginal,
  mailParserOptions,
  mailSender,
} from "@/messenger/system-mailbox/forwarded-mail";
import { scopedTranslation as mailboxScopedTranslation } from "@/messenger/system-mailbox/i18n";
import {
  type DatedMailMemory,
  describeInboxFailure,
  type MailHeaderInfo,
  parsedMailHeaderInfo,
  visitMailSince,
} from "@/messenger/system-mailbox/imap-ops";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";

import { type Contact, contacts } from "../../db";
import {
  formatTicketRef,
  TICKET_MAIL_SYNC_GRACE_DAYS,
  TICKET_MAIL_SYNC_NOTIFY_HOURS,
  ticketSubjectNumbers,
} from "../constants";
import { contactTicketMessages } from "../db";
import type { TicketAnswerCall } from "../feedback-credits";
import type { SupportTicketsT } from "../i18n";
import { customerMail } from "../mail-intake/parse";
import { OPEN_TICKET_STATUSES, SupportTicketRepository } from "../repository";
import type {
  SupportTicketsMailSyncRequestOutput,
  SupportTicketsMailSyncResponseOutput,
} from "./definition";
import { ticketMailSyncEnv } from "./env";
import {
  resolveSupportMailbox,
  type SupportMailbox,
  supportMailboxAddress,
  supportMailboxes,
} from "./mailboxes";
import { findOriginalHeader } from "./original";
import {
  isInboundUnsubscribeRequest,
  processInboundUnsubscribe,
} from "./unsubscribe";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Clock skew between mail servers and the database. */
const CLOCK_SKEW_MS = 5 * 60 * 1000;
/** Same cap as the title rendered from the opening ticket message. */
const TICKET_TITLE_MAX_CHARS = 120;
/** Yield between header batches so large mailboxes do not block the event loop. */
const HEADER_YIELD_BATCH = 50;
/** Chunk size for SQL IN(...) lookups to keep Drizzle query assembly bounded. */
const SQL_IN_BATCH_SIZE = 100;

export interface MailSyncDeps {
  loadMailboxes: (logger: EndpointLogger) => Promise<SupportMailbox[]>;
  visit: typeof visitMailSince;
  now: () => Date;
  /**
   * What earlier runs read, per mailbox and folder. Most mails never concern a
   * ticket; every run fetched and parsed two days of them again.
   */
  memory?: Map<string, DatedMailMemory>;
}

export const defaultMailSyncDeps: MailSyncDeps = {
  loadMailboxes: async (logger) => {
    const { t } = mailboxScopedTranslation.scopedT("en-GLOBAL");
    const system = await SystemMailboxRepository.getConfig(logger, t);
    const systemConfig = system.success ? system.data : null;
    return supportMailboxes(
      systemConfig,
      resolveSupportMailbox(ticketMailSyncEnv, systemConfig?.imap.host),
    );
  },
  visit: visitMailSince,
  now: () => new Date(),
  memory: new Map(),
};

function folderMemory(
  memories: Map<string, DatedMailMemory>,
  address: string,
  folder: "sent" | "inbox",
): DatedMailMemory {
  const key = `${folder} ${address}`;
  const known = memories.get(key);
  if (known) {
    return known;
  }
  const memory: DatedMailMemory = {
    uidValidity: null,
    headers: new Map(),
    settled: new Set(),
  };
  memories.set(key, memory);
  return memory;
}

/** Tickets the sync can file on, with every address of their customer. */
class TicketIndex {
  private readonly byNumber = new Map<number, Contact>();
  private readonly byId = new Map<string, Contact>();
  private readonly addresses = new Map<string, Set<string>>();
  private readonly byAddress = new Map<string, Contact[]>();

  add(contact: Contact, accountEmail: string | null): void {
    if (this.byId.has(contact.id)) {
      return;
    }
    this.byNumber.set(contact.ticketNumber, contact);
    this.byId.set(contact.id, contact);
    const own = new Set(
      [contact.email, accountEmail]
        .map((address) => address?.trim().toLowerCase() ?? "")
        .filter((address) => address !== ""),
    );
    this.addresses.set(contact.id, own);
    for (const address of own) {
      const list = this.byAddress.get(address) ?? [];
      list.push(contact);
      this.byAddress.set(address, list);
    }
  }

  allAddresses(): string[] {
    return [...this.byAddress.keys()];
  }

  number(ticketNumber: number): Contact | undefined {
    return this.byNumber.get(ticketNumber);
  }

  id(contactId: string): Contact | undefined {
    return this.byId.get(contactId);
  }

  belongsTo(contact: Contact, address: string): boolean {
    return this.addresses.get(contact.id)?.has(address) ?? false;
  }

  /** Tickets of the address that were open or within the grace period. */
  openAt(address: string, sentAt: Date): Contact[] {
    const time = sentAt.getTime();
    return (this.byAddress.get(address) ?? []).filter((contact) => {
      if (contact.createdAt.getTime() - CLOCK_SKEW_MS > time) {
        return false;
      }
      if (OPEN_TICKET_STATUSES.includes(contact.status)) {
        return true;
      }
      const lastChange = Math.max(
        contact.updatedAt.getTime(),
        contact.lastActivityAt.getTime(),
      );
      return time <= lastChange + TICKET_MAIL_SYNC_GRACE_DAYS * DAY_MS;
    });
  }
}

function comparableSubject(subject: string): string {
  return subject
    .normalize("NFC")
    .replaceAll(/\s+/gu, " ")
    .trim()
    .replace(/^(?:(?:re|aw|sv|odp)\s*:\s*)+/iu, "")
    .toLowerCase();
}

function matchesTicketTitle(contact: Contact, subject: string): boolean {
  const openingLine = contact.message.split("\n").find((line) => line.trim());
  if (!openingLine || subject === "") {
    return false;
  }
  const title = openingLine.replaceAll(/\s+/gu, " ").trim();
  return (
    comparableSubject(title) === subject ||
    (title.length > TICKET_TITLE_MAX_CHARS &&
      comparableSubject(
        `${title.slice(0, TICKET_TITLE_MAX_CHARS - 1).trimEnd()}…`,
      ) === subject)
  );
}

/**
 * A mail to another site of this installation: its mailbox may be copied into
 * ours for the people who read it, but its senders are not our customers.
 */
function isForOtherSite(
  header: MailHeaderInfo,
  ownAddresses: ReadonlySet<string>,
): boolean {
  return (
    header.recipientAddresses.some((a) => OTHER_SITE_MAILS.includes(a)) &&
    !header.recipientAddresses.some((a) => ownAddresses.has(a))
  );
}

async function loadTicketIndex(since: Date): Promise<TicketIndex> {
  const changedAfter = new Date(
    since.getTime() - TICKET_MAIL_SYNC_GRACE_DAYS * DAY_MS,
  );
  const rows = await db
    .select({ contact: contacts, accountEmail: users.email })
    .from(contacts)
    .leftJoin(users, eq(users.id, contacts.userId))
    .where(
      or(
        inArray(contacts.status, [...OPEN_TICKET_STATUSES]),
        gte(contacts.updatedAt, changedAfter),
        gte(contacts.lastActivityAt, changedAfter),
      ),
    );
  const index = new TicketIndex();
  for (const row of rows) {
    index.add(row.contact, row.accountEmail);
  }
  return index;
}

async function loadFiledMessageIds(
  headers: readonly MailHeaderInfo[],
): Promise<Set<string>> {
  const uniqueIds = new Set<string>();
  for (let i = 0; i < headers.length; i++) {
    if (i > 0 && i % HEADER_YIELD_BATCH === 0) {
      await yieldToEventLoop();
    }
    const messageId = headers[i]?.messageId;
    if (messageId) {
      uniqueIds.add(messageId);
    }
  }
  const ids = [...uniqueIds];
  const filed = new Set<string>();
  for (let offset = 0; offset < ids.length; offset += SQL_IN_BATCH_SIZE) {
    if (offset > 0) {
      await yieldToEventLoop();
    }
    const batch = ids.slice(offset, offset + SQL_IN_BATCH_SIZE);
    const rows = await db
      .select({ id: contactTicketMessages.sourceMessageId })
      .from(contactTicketMessages)
      .where(inArray(contactTicketMessages.sourceMessageId, batch));
    for (const row of rows) {
      if (row.id) {
        filed.add(row.id);
      }
    }
  }
  return filed;
}

/** Adds tickets the mails name by tag or thread that the index lacks. */
async function extendTicketIndex(
  index: TicketIndex,
  headers: readonly MailHeaderInfo[],
): Promise<Map<string, string>> {
  const referenceSet = new Set<string>();
  const missingNumberSet = new Set<number>();
  for (let i = 0; i < headers.length; i++) {
    if (i > 0 && i % HEADER_YIELD_BATCH === 0) {
      await yieldToEventLoop();
    }
    const header = headers[i];
    if (!header) {
      continue;
    }
    for (const reference of header.references) {
      referenceSet.add(reference);
    }
    for (const num of ticketSubjectNumbers(header.subject)) {
      if (!index.number(num)) {
        missingNumberSet.add(num);
      }
    }
  }
  const references = [...referenceSet];
  const threads = new Map<string, string>();
  for (
    let offset = 0;
    offset < references.length;
    offset += SQL_IN_BATCH_SIZE
  ) {
    if (offset > 0) {
      await yieldToEventLoop();
    }
    const batch = references.slice(offset, offset + SQL_IN_BATCH_SIZE);
    const rows = await db
      .select({
        messageId: contactTicketMessages.sourceMessageId,
        contactId: contactTicketMessages.contactId,
      })
      .from(contactTicketMessages)
      .where(
        and(
          isNotNull(contactTicketMessages.sourceMessageId),
          inArray(contactTicketMessages.sourceMessageId, batch),
        ),
      );
    for (const row of rows) {
      if (row.messageId) {
        threads.set(row.messageId, row.contactId);
      }
    }
  }
  const missingNumbers = [...missingNumberSet];
  for (
    let offset = 0;
    offset < missingNumbers.length;
    offset += SQL_IN_BATCH_SIZE
  ) {
    if (offset > 0) {
      await yieldToEventLoop();
    }
    const batch = missingNumbers.slice(offset, offset + SQL_IN_BATCH_SIZE);
    const rows = await db
      .select({ contact: contacts, accountEmail: users.email })
      .from(contacts)
      .leftJoin(users, eq(users.id, contacts.userId))
      .where(inArray(contacts.ticketNumber, batch));
    for (const row of rows) {
      index.add(row.contact, row.accountEmail);
    }
  }
  const missingIds = [...new Set(threads.values())].filter(
    (id) => !index.id(id),
  );
  for (
    let offset = 0;
    offset < missingIds.length;
    offset += SQL_IN_BATCH_SIZE
  ) {
    if (offset > 0) {
      await yieldToEventLoop();
    }
    const batch = missingIds.slice(offset, offset + SQL_IN_BATCH_SIZE);
    const rows = await db
      .select({ contact: contacts, accountEmail: users.email })
      .from(contacts)
      .leftJoin(users, eq(users.id, contacts.userId))
      .where(inArray(contacts.id, batch));
    for (const row of rows) {
      index.add(row.contact, row.accountEmail);
    }
  }
  return threads;
}

/**
 * The ticket a mail belongs to, or undefined. `customer` is the address
 * that must be the ticket's customer: the recipient of a sent mail, the
 * sender of a received one.
 */
function ticketFor(
  header: MailHeaderInfo,
  folder: "sent" | "inbox",
  index: TicketIndex,
  threads: ReadonlyMap<string, string>,
  ownAddresses: ReadonlySet<string>,
  intake: boolean,
): Contact | undefined {
  const customers =
    folder === "sent"
      ? header.recipientAddresses.filter((a) => !ownAddresses.has(a))
      : header.fromAddresses.length === 1
        ? header.fromAddresses.filter((a) => !ownAddresses.has(a))
        : [];
  const [customer] = customers;
  if (!customer) {
    return undefined;
  }
  const isCustomer = (contact: Contact): boolean =>
    customers.every((address) => index.belongsTo(contact, address));

  const taggedNumbers = ticketSubjectNumbers(header.subject);
  const [taggedNumber] = taggedNumbers;
  const referencedIds = new Set<string>();
  for (const reference of header.references) {
    const contactId = threads.get(reference);
    if (contactId) {
      referencedIds.add(contactId);
    }
  }
  if (referencedIds.size > 1 || taggedNumbers.length > 1) {
    return undefined;
  }
  const [referencedId] = referencedIds;
  if (referencedId !== undefined) {
    const contact = index.id(referencedId);
    // A subject tag naming another ticket than the thread is conflicting
    // evidence: file it nowhere rather than on the wrong ticket.
    if (taggedNumber !== undefined && contact?.ticketNumber !== taggedNumber) {
      return undefined;
    }
    return contact && isCustomer(contact) ? contact : undefined;
  }
  if (taggedNumber !== undefined) {
    const contact = index.number(taggedNumber);
    if (contact && isCustomer(contact)) {
      return contact;
    }
  }
  if (folder === "inbox" && !intake) {
    return undefined;
  }
  const candidates = index.openAt(customer, header.date).filter(isCustomer);
  if (folder === "inbox") {
    return candidates
      .filter((contact) => OPEN_TICKET_STATUSES.includes(contact.status))
      .toSorted(
        (a, b) =>
          b.lastActivityAt.getTime() - a.lastActivityAt.getTime() ||
          b.ticketNumber - a.ticketNumber,
      )[0];
  }
  if (candidates.length === 1) {
    return candidates[0];
  }
  const subject = comparableSubject(header.subject);
  const matches = candidates.filter((contact) =>
    matchesTicketTitle(contact, subject),
  );
  return matches.length === 1 ? matches[0] : undefined;
}

export class SupportTicketMailSyncRepository {
  /** Replaceable in tests (no real IMAP). */
  static deps: MailSyncDeps = defaultMailSyncDeps;

  static async run(
    data: SupportTicketsMailSyncRequestOutput,
    call: TicketAnswerCall,
    logger: EndpointLogger,
    t: SupportTicketsT,
  ): Promise<ResponseType<SupportTicketsMailSyncResponseOutput>> {
    const deps = SupportTicketMailSyncRepository.deps;
    const mailboxes = await deps.loadMailboxes(logger);
    if (mailboxes.length === 0) {
      return fail({
        message: t("mailSync.errors.notConfigured"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const now = deps.now();
    const since = new Date(now.getTime() - data.days * DAY_MS);
    const reviewedMatches = data.reviewedMatches
      ? new Set(data.reviewedMatches.split(/\r?\n/u))
      : null;
    const ownAddresses = new Set(mailboxes.map((m) => m.address));
    const counts = {
      listed: 0,
      repliesFiled: 0,
      answersFiled: 0,
      alreadyOnTicket: 0,
      unsubscribed: 0,
      failedMailboxes: 0,
    };
    const ticketRefs = new Set<string>();
    // Set inside the IMAP callbacks; an object so the check after a scan sees it.
    const run: { failure: Error | null } = { failure: null };

    let index: TicketIndex;
    try {
      index = await loadTicketIndex(since);
    } catch (error) {
      return SupportTicketMailSyncRepository.dbFailure(
        t,
        logger,
        parseError(error),
      );
    }
    const support = mailboxes.find((mailbox) => mailbox.acceptsNewTickets);
    const forwarder = support?.address ?? supportMailboxAddress();
    ownAddresses.add(forwarder);
    const customer = data.customer?.toLowerCase();
    const newAddresses = new Set<string>();
    const failed = new Set<string>();
    const failedSent = new Set<string>();
    let completedScans = 0;
    const seenInDryRun = new Set<string>();
    const ordered = support
      ? [support, ...mailboxes.filter((mailbox) => mailbox !== support)]
      : mailboxes;
    const scans = ordered.flatMap((mailbox) => [
      { mailbox, folder: "sent" as const, newTicketsOnly: false },
      { mailbox, folder: "inbox" as const, newTicketsOnly: false },
    ]);
    // The Sent copy can predate our knowledge of the customer's first message.
    scans.push(
      ...ordered.map((mailbox) => ({
        mailbox,
        folder: "sent" as const,
        newTicketsOnly: true,
      })),
    );
    for (const { mailbox, folder, newTicketsOnly } of scans) {
      if (newTicketsOnly && failedSent.has(mailbox.address)) {
        continue;
      }
      const intake = folder === "inbox" && mailbox.acceptsNewTickets === true;
      const addresses = (
        newTicketsOnly ? [...newAddresses] : index.allAddresses()
      ).filter(
        (address) =>
          !ownAddresses.has(address) && (!customer || address === customer),
      );
      if (folder === "inbox") {
        addresses.push(forwarder);
        if (customer && intake) {
          addresses.push(customer);
        }
      }
      if (!intake && addresses.length === 0) {
        continue;
      }

      // Only the plain scan sees the whole folder and judges every mail.
      const memory =
        deps.memory && !customer && !reviewedMatches && !newTicketsOnly
          ? folderMemory(deps.memory, mailbox.address, folder)
          : undefined;
      const picked = new Map<number, Contact | undefined>();
      const isForward = (header: MailHeaderInfo): boolean =>
        folder === "inbox" &&
        header.fromAddresses.length === 1 &&
        header.fromAddresses[0] === forwarder;
      const pick = async (listed: MailHeaderInfo[]): Promise<number[]> => {
        try {
          const headers = listed.filter(
            (header) => !memory?.settled.has(header.uid),
          );
          const filed = await loadFiledMessageIds(headers);
          const unfiledHeaders: MailHeaderInfo[] = [];
          for (const header of headers) {
            if (
              filed.has(header.messageId) ||
              (folder === "inbox" && isForOtherSite(header, ownAddresses))
            ) {
              memory?.settled.add(header.uid);
            } else {
              unfiledHeaders.push(header);
            }
          }
          if (unfiledHeaders.length === 0) {
            return [];
          }
          const threads = await extendTicketIndex(index, unfiledHeaders);
          for (let i = 0; i < unfiledHeaders.length; i++) {
            if (i > 0 && i % HEADER_YIELD_BATCH === 0) {
              await yieldToEventLoop();
            }
            const header = unfiledHeaders[i];
            if (!header) {
              continue;
            }
            const contact = ticketFor(
              header,
              folder,
              index,
              threads,
              ownAddresses,
              intake,
            );
            const newInbound =
              intake &&
              header.fromAddresses.length === 1 &&
              !ownAddresses.has(header.fromAddresses[0] ?? "");
            if (reviewedMatches) {
              // A backfill reads only the reviewed message and ticket pairs.
              // A forward is the exception: the reviewed id is the original
              // inside it, which only its body names.
              if (
                isForward(header) ||
                (contact &&
                  reviewedMatches.has(
                    `${formatTicketRef(contact.ticketNumber)} ${header.messageId}`,
                  ))
              ) {
                picked.set(header.uid, contact);
              }
              continue;
            }
            if (contact || newInbound || isForward(header)) {
              picked.set(header.uid, contact);
            }
          }
          return [...picked.keys()];
        } catch (error) {
          run.failure = parseError(error);
          return [];
        }
      };

      /** True when no later run can do anything else with this mail. */
      const fileMail = async (
        outer: MailHeaderInfo,
        raw: Buffer,
      ): Promise<boolean> => {
        const parsed = await parseMail(raw, mailParserOptions);
        const outerMail = customerMail(parsed, raw);
        if (outerMail.automated) {
          return true;
        }
        const original =
          isForward(outer) && mailSender(parsed) === forwarder
            ? await forwardedOriginal(parsed)
            : null;
        if (isForward(outer) && !original) {
          return true;
        }
        const mail = original ? customerMail(original, raw) : outerMail;
        if (
          mail.automated ||
          (!mail.body && !mail.attachments?.length && !intake && !original) ||
          (folder === "inbox" &&
            (!mail.fromAddress ||
              ownAddresses.has(mail.fromAddress) ||
              (customer && mail.fromAddress !== customer)))
        ) {
          return true;
        }
        let header = original
          ? parsedMailHeaderInfo(outer.uid, original, outer.date)
          : outer;
        if (original && !header.messageId && support && mail.fromAddress) {
          header =
            (await findOriginalHeader(
              support,
              mail.fromAddress,
              header,
              deps.visit,
            )) ?? header;
        }
        const messageId = header.messageId || mail.messageId;
        if (data.dryRun && seenInDryRun.has(messageId)) {
          return false;
        }
        if (
          folder === "inbox" &&
          mail.fromAddress &&
          !ownAddresses.has(mail.fromAddress) &&
          !reviewedMatches &&
          isInboundUnsubscribeRequest({
            subject: header.subject,
            body: mail.body,
          })
        ) {
          const outcome = await processInboundUnsubscribe(
            {
              email: mail.fromAddress,
              messageId,
              mailbox: mailbox.address,
              subject: header.subject,
              dryRun: data.dryRun,
            },
            call.user,
            logger,
          );
          if (outcome.status === "failed") {
            run.failure = new Error(outcome.error);
            return false;
          }
          if (
            outcome.status === "unsubscribed" ||
            outcome.status === "wouldUnsubscribe"
          ) {
            if (data.dryRun) {
              seenInDryRun.add(messageId);
            }
            counts.unsubscribed++;
          }
          return !data.dryRun;
        }
        let contact = picked.get(outer.uid);
        if (folder === "inbox") {
          const threads = await extendTicketIndex(index, [header]);
          contact = ticketFor(
            header,
            folder,
            index,
            threads,
            ownAddresses,
            intake || original !== null,
          );
        }
        if (
          reviewedMatches &&
          (!contact ||
            !reviewedMatches.has(
              `${formatTicketRef(contact.ticketNumber)} ${messageId}`,
            ))
        ) {
          return false;
        }
        const synced = {
          direction:
            folder === "sent" ? ("outbound" as const) : ("inbound" as const),
          messageId,
          body: mail.body || header.subject,
          attachments: mail.attachments,
          sentAt: header.date,
          authorName: header.fromName ?? header.fromAddresses[0] ?? null,
          mailbox: mailbox.address,
        };
        const recent =
          now.getTime() - header.date.getTime() <=
          TICKET_MAIL_SYNC_NOTIFY_HOURS * 60 * 60 * 1000;
        if (!contact) {
          // A ticket opened later can still claim it.
          if ((!intake && !original) || !mail.fromAddress) {
            return false;
          }
          if (data.dryRun) {
            seenInDryRun.add(messageId);
            counts.answersFiled++;
            return false;
          }
          const opened = await SupportTicketRepository.openFromMailbox(
            {
              ...synced,
              from: mail.fromAddress,
              subject: header.subject,
            },
            recent,
            call.user,
            logger,
          );
          if (!opened) {
            // Already filed under its Message-ID.
            return true;
          }
          contact = opened.contact;
          index.add(contact, null);
          newAddresses.add(mail.fromAddress);
          if (opened.created) {
            counts.answersFiled++;
            ticketRefs.add(formatTicketRef(contact.ticketNumber));
            return true;
          }
        }
        if (
          synced.direction === "inbound" &&
          !mail.body &&
          !mail.attachments?.length
        ) {
          return true;
        }
        const outcome = await SupportTicketRepository.fileSyncedMail(
          contact,
          synced,
          { dryRun: data.dryRun, recent },
          call.user,
          logger,
        );
        if (data.dryRun) {
          seenInDryRun.add(messageId);
        }
        if (outcome === "alreadyOnTicket") {
          counts.alreadyOnTicket++;
        } else if (outcome !== "duplicate") {
          ticketRefs.add(formatTicketRef(contact.ticketNumber));
          if (folder === "sent") {
            counts.repliesFiled++;
          } else {
            counts.answersFiled++;
          }
        }
        return !data.dryRun;
      };
      try {
        const scan = await deps.visit(
          mailbox.imap,
          {
            folder,
            since,
            match:
              intake && !customer
                ? "all"
                : folder === "sent"
                  ? "recipient"
                  : "sender",
            addresses,
            ...(memory && { memory }),
          },
          pick,
          async (header, raw) => {
            if (run.failure) {
              return;
            }
            try {
              if (await fileMail(header, raw)) {
                memory?.settled.add(header.uid);
              }
            } catch (error) {
              run.failure = parseError(error);
            }
          },
        );
        if (!newTicketsOnly) {
          counts.listed += scan.listed;
        }
        completedScans++;
      } catch (error) {
        failed.add(mailbox.address);
        if (folder === "sent") {
          failedSent.add(mailbox.address);
        }
        logger.error("Support ticket mail sync: mailbox failed", {
          ...describeInboxFailure(mailbox.imap, parseError(error)),
          folder,
        });
      }
      if (run.failure) {
        return SupportTicketMailSyncRepository.dbFailure(
          t,
          logger,
          run.failure,
        );
      }
    }
    counts.failedMailboxes = failed.size;
    if (completedScans === 0 && failed.size > 0) {
      return fail({
        message: t("mailSync.errors.mailbox"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const filed =
      counts.repliesFiled +
      counts.answersFiled +
      counts.alreadyOnTicket +
      counts.unsubscribed;
    if (filed > 0) {
      logger.info("Support ticket mail sync", {
        ...counts,
        dryRun: data.dryRun,
        days: data.days,
      });
    }
    return success({
      mailboxes: mailboxes.length,
      ...counts,
      ticketRefs: [...ticketRefs],
    });
  }

  private static dbFailure(
    t: SupportTicketsT,
    logger: EndpointLogger,
    failure: Error,
  ): ResponseType<never> {
    logger.error("Support ticket mail sync: filing failed", failure);
    return fail({
      message: t("errors.database", { error: failure.message }),
      errorType: ErrorResponseTypes.DATABASE_ERROR,
    });
  }
}
