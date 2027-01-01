/**
 * Support tickets: integration tests (real DB, SMTP stubbed).
 *
 * - A contact submission becomes a ticket with its opening message.
 * - Customers see their own tickets. Guests need the emailed ticket link.
 * - Internal notes never reach the customer endpoints.
 * - A support reply is saved, mailed with "[#T-n]" and the ticket link, and
 *   sets "waiting for customer"; a customer reply reopens and mails support.
 * - A customer can confirm a ticket solved; tickets waiting a week for the
 *   customer auto-resolve, and a later reply reopens them.
 * - Support replies go out from the support mailbox when one is configured
 *   (platform mailer otherwise); a mailbox mail with "[#T-n]" to the
 *   requester is filed on the ticket, so the list preview shows support's
 *   answer.
 * - The AI reaches the customer endpoints through the tool runner; the
 *   support endpoints refuse customers.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { simpleParser } from "mailparser";
import { CliInputParser } from "next-vibe/platforms/cli/runtime/parsing";
import "server-only";

import { desc, eq, inArray } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import { buildStorageFilePath } from "next-vibe/agent/chat/storage/storage-url";
import {
  THREAD_EXPORT_FORMAT,
  THREAD_EXPORT_VERSION,
  type ThreadExportDocument,
} from "next-vibe/agent/chat/threads/[threadId]/export/format";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  isFileResponse,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  type MockInstance,
  vi,
} from "vitest";

import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import { scopedTranslation as mailboxScopedTranslation } from "@/messenger/system-mailbox/i18n";
import {
  defaultSystemMailboxDeps,
  SystemMailboxRepository,
} from "@/messenger/system-mailbox/repository";
import { MAIL_ATTACHMENT_BYTES } from "@/messenger/system-mailbox/attachment-fields";

import { generateTicketAccessToken } from "./access-token";
import { parseCustomerMail } from "./mail-intake/parse";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "../constants";
import { contacts } from "../db";
import { ContactStatus, ContactSubject } from "../enum";
import { scopedTranslation as contactScopedTranslation } from "../i18n";
import { ContactRepository } from "../repository";
import adminTicketDefinitions from "./admin/[ticketId]/definition";
import adminReplyDefinitions from "./admin/[ticketId]/reply/definition";
import adminListDefinitions from "./admin/list/definition";
import { readFirstReplyTime } from "./admin/list/first-reply-time";
import {
  formatTicketRef,
  formatTicketSubjectTag,
  parseTicketRef,
  parseTicketSubjectTag,
  TICKET_AUTO_RESOLVE_DAYS,
  ticketPagePath,
} from "./constants";
import { contactTicketMessages } from "./db";
import type { TicketAnswerCall } from "./feedback-credits";
import {
  TicketAssigneeFilter,
  TicketAuthorType,
  TicketCategory,
  TicketReplyKind,
} from "./enum";
import { scopedTranslation } from "./i18n";
import listDefinitions from "./list/definition";
import { needsReplyCondition } from "./queue-predicate";
import { SupportTicketRepository } from "./repository";
import detailDefinitions from "./[ticketId]/definition";
import replyDefinitions from "./[ticketId]/reply/definition";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const contactT = contactScopedTranslation.scopedT(defaultLocale).t;
const stamp = Date.now();

let owner: TestUser;
let other: TestUser;
let admin: TestUser;
const createdContactIds: string[] = [];

/** Support answering from the CLI (the actor of any feedback grant). */
function answerCall(): TicketAnswerCall {
  return {
    user: admin.user,
    platform: Platform.CLI,
    request: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  };
}

function stubSmtp(): MockInstance<typeof SmtpSendingRepository.sendEmail> {
  return vi
    .spyOn(SmtpSendingRepository, "sendEmail")
    .mockImplementation(async ({ to }) =>
      success({
        messageId: "fixture",
        accountId: "fixture",
        accountName: "fixture",
        accepted: [to],
        rejected: [],
        response: "",
      }),
    );
}

/** This instance has no support mailbox: replies use the platform mailer. */
function withoutMailbox(): void {
  vi.spyOn(SystemMailboxRepository, "getConfig").mockResolvedValue(
    fail({
      message: mailboxScopedTranslation
        .scopedT(defaultLocale)
        .t("errors.notConfigured"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    }),
  );
}

/** A support mailbox is configured; captures what it would send. */
function withMailbox(): MockInstance<
  typeof SystemMailboxRepository.sendMarkdown
> {
  vi.spyOn(SystemMailboxRepository, "getConfig").mockResolvedValue(
    success({
      accountId: null,
      address: "support@example.com",
      fromName: "Support",
      smtp: {
        host: "smtp.example.com",
        port: 465,
        secure: true,
        username: "support@example.com",
        password: "fixture",
      },
      imap: {
        host: "imap.example.com",
        port: 993,
        secure: true,
        username: "support@example.com",
        password: "fixture",
      },
      rateLimitPerHour: 20,
      reportTo: null,
    }),
  );
  return vi
    .spyOn(SystemMailboxRepository, "sendMarkdown")
    .mockImplementation(async (input) =>
      success({
        messageId: "<fixture@example.com>",
        from: "support@example.com",
        toAddress: input.to,
        storedInSent: true,
        sentFolder: "Sent",
        sentLastHour: 1,
        rateLimitPerHour: 20,
        waiting: false,
      }),
    );
}

/** Saves a ticket for `user` the way the contact form does (minus mail). */
async function openTicket(
  user: TestUser["user"] | JWTPublicPayloadType,
  message: string,
  subject: (typeof ContactSubject)[keyof typeof ContactSubject] = ContactSubject.BUG_REPORT,
): Promise<{ id: string; ticketNumber: number }> {
  const result = await ContactRepository.create(
    {
      name: "Ticket Tester",
      email: `tickets-${stamp}@example.com`,
      subject,
      message,
      userId: user.isPublic ? null : user.id,
      leadId: user.leadId,
      locale: defaultLocale,
    },
    logger,
    contactT,
  );
  expect(result.success, JSON.stringify(result)).toBe(true);
  const [row] = await db
    .select({ id: contacts.id, ticketNumber: contacts.ticketNumber })
    .from(contacts)
    .where(eq(contacts.message, message));
  if (row) {
    createdContactIds.push(row.id);
  }
  return { id: row?.id ?? "", ticketNumber: row?.ticketNumber ?? 0 };
}

describe("ticket references", () => {
  it("parses refs, bare numbers and mail subject tags", () => {
    expect(parseTicketRef("T-42")).toBe(42);
    expect(parseTicketRef("#t-7")).toBe(7);
    expect(parseTicketRef("123")).toBe(123);
    expect(parseTicketRef("T-0")).toBeUndefined();
    expect(parseTicketRef("abc")).toBeUndefined();
    expect(parseTicketSubjectTag("Re: [#T-42] Re: Image bug")).toBe(42);
    expect(parseTicketSubjectTag("No tag here")).toBeUndefined();
    expect(formatTicketRef(9)).toBe("T-9");
    expect(ticketPagePath(9)).toBe("/user/support/T-9");
  });

  it("keeps the tickets of two sites in one mailbox apart", () => {
    const subject = `Re: ${formatTicketSubjectTag(42, "Vibewerk")} New Contact`;
    expect(subject).toBe("Re: Vibewerk #T-42: New Contact");
    expect(parseTicketSubjectTag(subject, "Vibewerk")).toBe(42);
    expect(parseTicketSubjectTag(subject, undefined)).toBeUndefined();
    expect(parseTicketSubjectTag("Re: [#T-42] Hi", "Vibewerk")).toBeUndefined();
  });
});

describe("support tickets", () => {
  beforeAll(async () => {
    const [a, b, c] = await Promise.all([
      createTestUser(`tickets-owner-${stamp}@example.com`, "Ticket Owner"),
      createTestUser(`tickets-other-${stamp}@example.com`, "Ticket Other"),
      createTestUser(`tickets-admin-${stamp}@example.com`, "Ticket Support"),
    ]);
    expect(a.success && b.success && c.success).toBe(true);
    if (!a.success || !b.success || !c.success) {
      return;
    }
    owner = a.data;
    other = b.data;
    admin = {
      ...c.data,
      user: {
        ...c.data.user,
        roles: [...c.data.user.roles, UserPermissionRole.ADMIN],
      },
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    SystemMailboxRepository.deps = defaultSystemMailboxDeps;
  });

  afterAll(async () => {
    if (createdContactIds.length > 0) {
      await db.delete(contacts).where(inArray(contacts.id, createdContactIds));
    }
    await db.delete(userRoles).where(eq(userRoles.userId, admin.user.id));
    await deleteTestUser(owner.user.id);
    await deleteTestUser(other.user.id);
    await deleteTestUser(admin.user.id);
  });

  it("a contact submission opens a ticket with its first message and category", async () => {
    const { id, ticketNumber } = await openTicket(
      owner.user,
      `Image generation stops halfway.\nSecond line with details. ${stamp}`,
      ContactSubject.FEATURE_REQUEST,
    );
    expect(ticketNumber).toBeGreaterThan(0);
    const [contact] = await db
      .select()
      .from(contacts)
      .where(eq(contacts.id, id));
    expect(contact?.category).toBe(TicketCategory.FEATURE_REQUEST);
    expect(contact?.status).toBe(ContactStatus.NEW);
    const messages = await db
      .select()
      .from(contactTicketMessages)
      .where(eq(contactTicketMessages.contactId, id));
    expect(messages).toHaveLength(1);
    expect(messages[0]?.authorType).toBe(TicketAuthorType.USER);
    expect(messages[0]?.authorUserId).toBe(owner.user.id);
  });

  it.each([DefaultFolderId.INCOGNITO, DefaultFolderId.PRIVATE])(
    "shows the consented %s chat snapshot only to support",
    async (rootFolderId) => {
      stubSmtp();
      const threadId = crypto.randomUUID();
      const title = "Synthetic support snapshot";
      const content = "Original text shared with support";
      const createdAt = new Date("2026-12-01T10:00:00.000Z");
      const time = createdAt.toISOString();
      const file = {
        id: "fixture-file",
        url: buildStorageFilePath(threadId, `${crypto.randomUUID()}.png`),
        filename: "fixture.png",
        mimeType: "image/png",
        size: 4,
      };
      const incognito = rootFolderId === DefaultFolderId.INCOGNITO;
      const snapshot: ThreadExportDocument = {
        format: THREAD_EXPORT_FORMAT,
        version: THREAD_EXPORT_VERSION,
        exportedAt: time,
        thread: {
          id: threadId,
          title,
          rootFolderId,
          folderId: null,
          createdAt: time,
          updatedAt: time,
          defaultModel: ChatModelId.KIMI_K2,
          defaultSkill: null,
        },
        messageCount: 1,
        messages: [
          {
            id: crypto.randomUUID(),
            parentId: null,
            role: ChatMessageRole.ASSISTANT,
            createdAt: time,
            updatedAt: time,
            authorName: null,
            isAI: true,
            model: ChatModelId.KIMI_K2,
            skill: null,
            content,
            error: null,
            toolCall: null,
            metadata: {
              attachments: [
                { ...file, url: "data:image/png;base64,AAAA", data: "AAAA" },
              ],
            },
          },
        ],
      };
      if (!incognito) {
        await db.insert(chatThreads).values({
          id: threadId,
          userId: owner.user.id,
          rootFolderId,
          title,
          defaultModel: ChatModelId.KIMI_K2,
        });
        await db.insert(chatMessages).values({
          threadId,
          role: ChatMessageRole.ASSISTANT,
          content,
          isAI: true,
          model: ChatModelId.KIMI_K2,
          createdAt,
          updatedAt: createdAt,
          metadata: { attachments: [file] },
        });
      }
      const message = `Support snapshot test ${threadId}`;
      const request = {
        name: "Ticket Tester",
        subject: ContactSubject.BUG_REPORT,
        message,
        threadId,
        threadRootFolderId: rootFolderId,
      };
      try {
        const failed = await ContactRepository.submitContactForm(
          { ...request, shareThread: true },
          incognito ? owner.user : other.user,
          defaultLocale,
          logger,
          contactT,
        );
        expect(failed.success).toBe(false);
        expect(
          await db
            .select({ id: contacts.id })
            .from(contacts)
            .where(eq(contacts.message, message)),
        ).toHaveLength(0);

        for (const shareThread of [false, true]) {
          const result = await ContactRepository.submitContactForm(
            {
              ...request,
              shareThread,
              threadExport: incognito ? JSON.stringify(snapshot) : undefined,
            },
            owner.user,
            defaultLocale,
            logger,
            contactT,
          );
          expect(result.success, JSON.stringify(result)).toBe(true);
          const rows = await db
            .select({ id: contacts.id, ticketNumber: contacts.ticketNumber })
            .from(contacts)
            .where(eq(contacts.message, message));
          const row = rows.find(({ id }) => !createdContactIds.includes(id));
          if (!row) {
            expect(row).toBeDefined();
            return;
          }
          createdContactIds.push(row.id);

          if (!incognito && shareThread) {
            await db
              .update(chatMessages)
              .set({ content: "Later private edit" })
              .where(eq(chatMessages.threadId, threadId));
          }

          const urlPathParams = { ticketId: formatTicketRef(row.ticketNumber) };
          const adminView = await sendTestRequest({
            endpoint: adminTicketDefinitions.GET,
            urlPathParams,
            user: admin.user,
            toolExecutionContext: undefined,
          });
          expect(adminView.success, JSON.stringify(adminView)).toBe(true);
          if (!adminView.success) {
            return;
          }
          if (shareThread) {
            expect(adminView.data.attachedChat).toMatchObject({
              label: t("widget.attachedChat"),
              sharedByUser: true,
            });
            expect(adminView.data.attachedChat?.snapshot).toMatchObject({
              thread: {
                id: threadId,
                title,
                rootFolderId,
                defaultModel: ChatModelId.KIMI_K2,
              },
              messages: [
                {
                  content,
                  model: ChatModelId.KIMI_K2,
                  createdAt: time,
                  metadata: {
                    attachments: [
                      {
                        filename: file.filename,
                        mimeType: file.mimeType,
                        size: file.size,
                      },
                    ],
                  },
                },
              ],
            });
            expect(JSON.stringify(adminView.data.attachedChat)).not.toContain(
              "AAAA",
            );
          } else {
            expect(adminView.data.attachedChat).toBeUndefined();
          }
          const customerView = await sendTestRequest({
            endpoint: detailDefinitions.GET,
            data: {},
            urlPathParams,
            user: owner.user,
            toolExecutionContext: undefined,
          });
          expect(customerView.success, JSON.stringify(customerView)).toBe(true);
          expect(customerView.success && customerView.data).not.toHaveProperty(
            "attachedChat",
          );
        }
      } finally {
        if (!incognito) {
          await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
        }
      }
    },
  );

  it("customers list and open only their own tickets; others get 404", async () => {
    const { ticketNumber } = await openTicket(
      owner.user,
      `Only the owner may read this ticket. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);

    const mine = await SupportTicketRepository.listOwn(
      { paginationInfo: { page: 1, limit: 50 } },
      owner.user,
      logger,
      t,
    );
    expect(mine.success).toBe(true);
    const refs = mine.success ? mine.data.tickets.map((x) => x.ticketRef) : [];
    expect(refs).toContain(ref);
    expect(mine.success && mine.data.tickets[0]?.title).toBeTruthy();

    const theirs = await SupportTicketRepository.listOwn(
      { paginationInfo: { page: 1, limit: 50 } },
      other.user,
      logger,
      t,
    );
    expect(
      theirs.success ? theirs.data.tickets.map((x) => x.ticketRef) : [ref],
    ).not.toContain(ref);

    const peek = await SupportTicketRepository.getOwn(
      {},
      { ticketId: ref },
      other.user,
      logger,
      t,
    );
    expect(peek.success).toBe(false);
  });

  it("requires a signed-in owner to list and open tickets linked to their lead", async () => {
    const guest: JWTPublicPayloadType = {
      isPublic: true,
      leadId: other.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const { ticketNumber } = await openTicket(
      guest,
      `Guest ticket body. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);
    const guestList = await SupportTicketRepository.listOwn(
      { paginationInfo: { page: 1, limit: 50 } },
      guest,
      logger,
      t,
    );
    expect(guestList.success && guestList.data.tickets).toEqual([]);
    const peek = await SupportTicketRepository.getOwn(
      {},
      { ticketId: ref },
      guest,
      logger,
      t,
    );
    expect(!peek.success && peek.errorType).toBe(ErrorResponseTypes.NOT_FOUND);

    const ownerList = await SupportTicketRepository.listOwn(
      { paginationInfo: { page: 1, limit: 50 } },
      other.user,
      logger,
      t,
    );
    expect(
      ownerList.success && ownerList.data.tickets.map((x) => x.ticketRef),
    ).toContain(ref);
    const opened = await SupportTicketRepository.getOwn(
      {},
      { ticketId: ref },
      other.user,
      logger,
      t,
    );
    expect(opened.success && opened.data.ticket.ticketRef).toBe(ref);

    const account = await openTicket(other.user, `Account ticket. ${stamp}`);
    const accountRead = await SupportTicketRepository.getOwn(
      {},
      { ticketId: formatTicketRef(account.ticketNumber) },
      guest,
      logger,
      t,
    );
    expect(!accountRead.success && accountRead.errorType).toBe(
      ErrorResponseTypes.NOT_FOUND,
    );
  });

  it("a reply over the mailbox's hourly limit waits, counts as answered and goes out by itself (T-285)", async () => {
    const sent: string[] = [];
    let sentLastHour = 4;
    let serverRefuses = false;
    SystemMailboxRepository.deps = {
      ...defaultSystemMailboxDeps,
      env: () => ({
        THEA_MAIL_ADDRESS: `support-${stamp}@example.com`,
        THEA_MAIL_HOST: "mail.example.com",
        THEA_MAIL_PASSWORD: "fixture",
        THEA_MAIL_RATE_LIMIT_PER_HOUR: 4,
      }),
      loadRow: () => Promise.resolve(null),
      sendRaw: (config, message) => {
        expect(config.address).toBe(`support-${stamp}@example.com`);
        if (serverRefuses) {
          return Promise.reject(
            Object.assign(new Error("451 later"), {
              code: "EMESSAGE",
              command: "DATA",
              response: "451 4.7.1 later",
              responseCode: 451,
            }),
          );
        }
        sent.push(message.subject);
        return Promise.resolve();
      },
      appendSent: () => Promise.resolve("Sent"),
      countSentSince: () => Promise.resolve(sentLastHour),
      recordSent: () => {
        sentLastHour += 1;
        return Promise.resolve();
      },
      isSharedSuppressed: () => Promise.resolve(false),
      hasOutreachOptOut: () => Promise.resolve(false),
      isProduction: () => false,
    };
    const { t: mailboxT } = mailboxScopedTranslation.scopedT(defaultLocale);
    const report = await SystemMailboxRepository.send(
      { to: "founder@example.com", subject: "Report", text: "Body" },
      undefined,
      logger,
      mailboxT,
    );
    expect(report).toMatchObject({ success: true, data: { waiting: true } });

    const { ticketNumber } = await openTicket(
      owner.user,
      `My answer never arrived. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);
    const reply = await SupportTicketRepository.replyAdmin(
      { body: "Here it is.", kind: TicketReplyKind.REPLY },
      { ticketId: ref },
      answerCall(),
      logger,
      t,
    );
    expect(reply).toMatchObject({
      success: true,
      data: {
        emailDelivered: false,
        emailWaiting: true,
        ticketStatus: ContactStatus.WAITING_FOR_USER,
      },
    });
    const lastMessage = async (): Promise<{
      emailDelivered: boolean | null;
      emailWaiting?: boolean;
    }> => {
      const detail = await SupportTicketRepository.getAdmin(
        { ticketId: ref },
        logger,
        t,
      );
      const message = detail.success ? detail.data.messages.at(-1) : undefined;
      return message ?? expect.unreachable("the reply is not on the ticket");
    };
    const needsReply = async (): Promise<boolean> => {
      const [row] = await db
        .select({ needsReply: needsReplyCondition })
        .from(contacts)
        .where(eq(contacts.ticketNumber, ticketNumber));
      return row?.needsReply ?? expect.unreachable("the ticket is gone");
    };
    expect(await lastMessage()).toMatchObject({
      emailDelivered: false,
      emailWaiting: true,
    });
    expect(await needsReply()).toBe(false);

    const signal = new AbortController().signal;
    await SystemMailboxRepository.sendWaiting(logger, mailboxT, signal);
    expect(sent).toEqual([]);

    // One place is free: the answer takes it, the older report waits on.
    sentLastHour = 3;
    serverRefuses = true;
    await SystemMailboxRepository.sendWaiting(logger, mailboxT, signal);
    expect(await lastMessage()).toMatchObject({
      emailDelivered: false,
      emailWaiting: true,
    });
    serverRefuses = false;
    await SystemMailboxRepository.sendWaiting(logger, mailboxT, signal);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toContain(`[#${ref}]`);
    expect(await lastMessage()).toMatchObject({
      emailDelivered: true,
      emailWaiting: false,
    });
    expect(await needsReply()).toBe(false);

    sentLastHour = 0;
    await SystemMailboxRepository.sendWaiting(logger, mailboxT, signal);
    expect(sent.at(-1)).toBe("Report");
    await SystemMailboxRepository.sendWaiting(logger, mailboxT, signal);
    expect(sent).toHaveLength(2);
  });

  it("support replies are mailed with the ticket tag and link; notes stay internal", async () => {
    withoutMailbox();
    const smtp = stubSmtp();
    const { id, ticketNumber } = await openTicket(
      owner.user,
      `The retry button keeps spinning. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);

    const note = await SupportTicketRepository.replyAdmin(
      {
        body: "Reproduced locally, fix queued.",
        kind: TicketReplyKind.NOTE,
        attachments: [{ filename: "support-note.txt", contentBase64: "bm90ZQ==" }],
      },
      { ticketId: ref },
      answerCall(),
      logger,
      t,
    );
    expect(note.success).toBe(true);
    expect(smtp).not.toHaveBeenCalled();

    const reply = await SupportTicketRepository.replyAdmin(
      {
        body: "Fixed in today's release.",
        kind: TicketReplyKind.REPLY,
        attachments: [{ filename: "reply.txt", contentBase64: "cmVwbHk=" }],
      },
      { ticketId: id },
      answerCall(),
      logger,
      t,
    );
    expect(reply.success, JSON.stringify(reply)).toBe(true);
    expect(reply.success && reply.data.emailDelivered).toBe(true);
    expect(reply.success && reply.data.ticketStatus).toBe(
      ContactStatus.WAITING_FOR_USER,
    );
    expect(smtp).toHaveBeenCalledTimes(1);
    const [params] = smtp.mock.calls[0] ?? [];
    expect(params?.to).toBe(`tickets-${stamp}@example.com`);
    expect(params?.subject).toContain(`[#${ref}]`);
    expect(params?.attachments).toEqual([
      { filename: "reply.txt", contentType: "text/plain", content: Buffer.from("reply") },
    ]);

    const customerView = await SupportTicketRepository.getOwn(
      {},
      { ticketId: ref },
      owner.user,
      logger,
      t,
    );
    expect(customerView.success).toBe(true);
    const customerAuthors = customerView.success
      ? customerView.data.messages.map((m) => m.authorType)
      : [];
    expect(customerAuthors).toEqual([
      TicketAuthorType.USER,
      TicketAuthorType.SUPPORT,
    ]);
    expect(
      customerView.success &&
        customerView.data.messages.some((m) => m.body.includes("Reproduced")),
    ).toBe(false);

    const supportView = await SupportTicketRepository.getAdmin(
      { ticketId: ref },
      logger,
      t,
    );
    expect(
      supportView.success
        ? supportView.data.messages.map((m) => m.authorType)
        : [],
    ).toEqual([
      TicketAuthorType.USER,
      TicketAuthorType.NOTE,
      TicketAuthorType.SUPPORT,
    ]);
    expect(
      supportView.success && supportView.data.messages[2]?.emailDelivered,
    ).toBe(true);
    const internalFile = supportView.success
      ? supportView.data.messages.find(({ authorType }) => authorType === TicketAuthorType.NOTE)?.attachments?.[0]
      : undefined;
    if (!internalFile) {
      return expect.unreachable("The attachment is absent from the support note");
    }
    const blocked = await SupportTicketRepository.downloadAttachment(
      { attachmentId: internalFile.id },
      { ticketId: ref },
      owner.user,
      Platform.NEXT_API,
      logger,
      t,
    );
    expect(blocked).toMatchObject({ success: false, errorType: { errorCode: 404 } });
  });

  it("a customer reply reopens a resolved ticket and mails support", async () => {
    const smtp = stubSmtp();
    const { ticketNumber } = await openTicket(
      owner.user,
      `Old bug report. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);
    const resolved = await SupportTicketRepository.updateAdmin(
      { status: ContactStatus.RESOLVED },
      { ticketId: ref },
      logger,
      t,
    );
    expect(resolved.success && resolved.data.ticket.status).toBe(
      ContactStatus.RESOLVED,
    );

    const reply = await SupportTicketRepository.replyOwn(
      { message: "It is back since this morning." },
      { ticketId: ref },
      owner.user,
      defaultLocale,
      logger,
      t,
    );
    expect(reply.success, JSON.stringify(reply)).toBe(true);
    expect(reply.success && reply.data.ticketStatus).toBe(ContactStatus.NEW);
    const recipients = smtp.mock.calls.map(([params]) => params.to).toSorted();
    expect(recipients).toEqual([...CONTACT_NOTIFICATION_RECIPIENTS].toSorted());
    expect(smtp.mock.calls[0]?.[0].subject).toContain(`[#${ref}]`);

    const other_ = await SupportTicketRepository.replyOwn(
      { message: "Trying to write on someone else's ticket." },
      { ticketId: ref },
      other.user,
      defaultLocale,
      logger,
      t,
    );
    expect(other_.success).toBe(false);
  });

  it("a customer confirms a ticket solved; others get 404", async () => {
    const { id, ticketNumber } = await openTicket(
      owner.user,
      `Solved by itself. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);
    const foreign = await SupportTicketRepository.resolveOwn(
      {},
      { ticketId: ref },
      other.user,
      logger,
      t,
    );
    expect(foreign.success).toBe(false);

    const resolved = await SupportTicketRepository.resolveOwn(
      {},
      { ticketId: ref },
      owner.user,
      logger,
      t,
    );
    expect(resolved.success, JSON.stringify(resolved)).toBe(true);
    expect(resolved.success && resolved.data.ticketStatus).toBe(
      ContactStatus.RESOLVED,
    );
    const [row] = await db
      .select({ status: contacts.status })
      .from(contacts)
      .where(eq(contacts.id, id));
    expect(row?.status).toBe(ContactStatus.RESOLVED);
  });

  it("leaves unanswered tickets waiting without evidence the linked work shipped", async () => {
    stubSmtp();
    const stale = await openTicket(owner.user, `Stale waiting. ${stamp}`);
    const fresh = await openTicket(owner.user, `Fresh waiting. ${stamp}`);
    const weekAgo = new Date(
      Date.now() - (TICKET_AUTO_RESOLVE_DAYS * 24 + 1) * 60 * 60 * 1000,
    );
    await db
      .update(contacts)
      .set({ status: ContactStatus.WAITING_FOR_USER, lastActivityAt: weekAgo })
      .where(eq(contacts.id, stale.id));
    await db
      .update(contacts)
      .set({ status: ContactStatus.WAITING_FOR_USER })
      .where(eq(contacts.id, fresh.id));

    const dry = await SupportTicketRepository.autoResolveStale(
      { dryRun: true },
      logger,
      t,
    );
    expect(dry.success).toBe(true);
    expect(dry.success && dry.data.resolved).toBe(0);

    const sweep = await SupportTicketRepository.autoResolveStale(
      { dryRun: false },
      logger,
      t,
    );
    expect(sweep.success, JSON.stringify(sweep)).toBe(true);
    const rows = await db
      .select({ id: contacts.id, status: contacts.status })
      .from(contacts)
      .where(inArray(contacts.id, [stale.id, fresh.id]));
    const statusOf = (contactId: string): string | undefined =>
      rows.find((row) => row.id === contactId)?.status;
    expect(statusOf(stale.id)).toBe(ContactStatus.WAITING_FOR_USER);
    expect(statusOf(fresh.id)).toBe(ContactStatus.WAITING_FOR_USER);

    const reply = await SupportTicketRepository.replyOwn(
      { message: "Still broken after all." },
      { ticketId: formatTicketRef(stale.ticketNumber) },
      owner.user,
      defaultLocale,
      logger,
      t,
    );
    expect(reply.success && reply.data.ticketStatus).toBe(ContactStatus.NEW);
  });

  it("the AI tool runner reaches the customer endpoints and refuses support ones", async () => {
    const smtp = stubSmtp();
    const { ticketNumber } = await openTicket(
      owner.user,
      `Ticket the AI checks on. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);

    const list = await sendTestRequest({
      endpoint: listDefinitions.GET,
      data: { paginationInfo: { page: 1, limit: 20 } },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(list.success, JSON.stringify(list)).toBe(true);
    expect(
      list.success ? list.data.tickets.map((x) => x.ticketRef) : [],
    ).toContain(ref);

    const detail = await sendTestRequest({
      endpoint: detailDefinitions.GET,
      data: {},
      urlPathParams: { ticketId: ref },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(detail.success, JSON.stringify(detail)).toBe(true);

    const reply = await sendTestRequest({
      endpoint: replyDefinitions.POST,
      data: { message: "Checked again, still broken on mobile." },
      urlPathParams: { ticketId: ref },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(reply.success, JSON.stringify(reply)).toBe(true);
    expect(smtp).toHaveBeenCalled();

    for (const attempt of [
      sendTestRequest({
        endpoint: adminListDefinitions.GET,
        data: { paginationInfo: { page: 1, limit: 20 } },
        user: owner.user,
        toolExecutionContext: undefined,
      }),
      sendTestRequest({
        endpoint: adminTicketDefinitions.GET,
        urlPathParams: { ticketId: ref },
        user: owner.user,
        toolExecutionContext: undefined,
      }),
      sendTestRequest({
        endpoint: adminReplyDefinitions.POST,
        data: {
          body: "Customer tries to answer as support.",
          kind: TicketReplyKind.REPLY,
        },
        urlPathParams: { ticketId: ref },
        user: owner.user,
        toolExecutionContext: undefined,
      }),
    ]) {
      expect((await attempt).success).toBe(false);
    }
  });

  it("the support queue filters by category and counts per status", async () => {
    const { ticketNumber } = await openTicket(
      owner.user,
      `Billing question about my plan. ${stamp}`,
      ContactSubject.BILLING_QUESTION,
    );
    const queue = await SupportTicketRepository.listAdmin(
      {
        customerId: owner.user.id,
        category: [TicketCategory.BILLING],
        search: formatTicketRef(ticketNumber),
        paginationInfo: { page: 1, limit: 20 },
      },
      admin.user.id,
      logger,
      t,
    );
    expect(queue.success, JSON.stringify(queue)).toBe(true);
    if (!queue.success) {
      return;
    }
    expect(queue.data.tickets.map((x) => x.ticketRef)).toEqual([
      formatTicketRef(ticketNumber),
    ]);
    const unrelated = await SupportTicketRepository.listAdmin(
      {
        customerId: admin.user.id,
        search: formatTicketRef(ticketNumber),
        paginationInfo: { page: 1, limit: 20 },
      },
      admin.user.id,
      logger,
      t,
    );
    expect(unrelated.success && unrelated.data.tickets).toEqual([]);
    expect(queue.data.tickets[0]?.waitingOnSupport).toBe(true);
    expect(queue.data.countsByStatus.new).toBeGreaterThanOrEqual(1);
  });

  it("measures the first public staff reply for requests opened in the window", async () => {
    const now = new Date("2003-02-01T00:00:00.000Z");
    const opened = new Date("2003-01-15T12:00:00.000Z");
    const [answered, unanswered, outside] = [
      crypto.randomUUID(),
      crypto.randomUUID(),
      crypto.randomUUID(),
    ];
    createdContactIds.push(answered, unanswered, outside);
    await db.insert(contacts).values(
      [answered, unanswered, outside].map((id) => ({
        id,
        name: "First reply fixture",
        subject: ContactSubject.GENERAL_INQUIRY,
        message: "Can you help?",
        createdAt: id === outside ? new Date("2002-12-01T00:00:00.000Z") : opened,
      })),
    );
    await db.insert(contactTicketMessages).values([
      { contactId: answered, authorType: TicketAuthorType.NOTE, body: "Checking", createdAt: new Date("2003-01-15T12:01:00.000Z") },
      { contactId: answered, authorType: TicketAuthorType.SUPPORT, body: "Failed to send", emailDelivered: false, createdAt: new Date("2003-01-15T12:02:00.000Z") },
      { contactId: answered, authorType: TicketAuthorType.SUPPORT, body: "First reply", createdAt: new Date("2003-01-15T12:10:00.000Z") },
      { contactId: answered, authorType: TicketAuthorType.SUPPORT, body: "Follow-up", createdAt: new Date("2003-01-15T12:20:00.000Z") },
      { contactId: outside, authorType: TicketAuthorType.SUPPORT, body: "Older request", createdAt: new Date("2003-01-15T12:20:00.000Z") },
    ]);

    expect((await readFirstReplyTime(t, "last-30-days", now)).summary).toMatchObject({
      kind: "scalar",
      current: { value: 600_000, state: "ready" },
      note: t("admin.workflow.replyTimeScope", { count: 1 }),
    });
    expect((await readFirstReplyTime(t, "this-month", now)).summary).toMatchObject({
      current: { value: null, state: "missing" },
      note: t("admin.workflow.replyTimeScope", { count: 0 }),
    });
  });

  it("prioritizes and counts open tickets whose last public message is from the customer", async () => {
    const search = `Queue awaiting reply ${stamp}`;
    const unanswered = await openTicket(owner.user, `${search} unanswered`);
    const answered = await openTicket(owner.user, `${search} answered`);
    const closed = await openTicket(owner.user, `${search} closed`);
    const later = new Date(Date.now() + 1_000);
    await db
      .update(contacts)
      .set({ status: ContactStatus.CLOSED, lastActivityAt: later })
      .where(eq(contacts.id, closed.id));
    await db
      .update(contacts)
      .set({ status: ContactStatus.IN_PROGRESS, lastActivityAt: later })
      .where(eq(contacts.id, answered.id));
    await db.insert(contactTicketMessages).values([
      {
        contactId: unanswered.id,
        authorType: TicketAuthorType.NOTE,
        body: `Internal note ${stamp}`,
        createdAt: later,
      },
      {
        contactId: answered.id,
        authorType: TicketAuthorType.SUPPORT,
        body: `Public reply ${stamp}`,
        createdAt: later,
      },
      {
        contactId: answered.id,
        authorType: TicketAuthorType.SUPPORT,
        body: `Public reply ${stamp} with a correction`,
        createdAt: later,
      },
    ]);
    const queue = await sendTestRequest({
      endpoint: adminListDefinitions.GET,
      data: { search, paginationInfo: { page: 1, limit: 1 } },
      user: admin.user,
      toolExecutionContext: undefined,
    });
    expect(queue.success && queue.data.tickets.map(({ id }) => id)).toEqual([
      unanswered.id,
    ]);
    expect(queue.success && queue.data.needsReplyCount).toBe(1);
    expect(queue.success && queue.data.paginationInfo.totalCount).toBe(3);

    const filtered = await sendTestRequest({
      endpoint: adminListDefinitions.GET,
      data: {
        search,
        needsReply: true,
        paginationInfo: { page: 1, limit: 20 },
      },
      user: admin.user,
      toolExecutionContext: undefined,
    });
    expect(
      filtered.success && filtered.data.tickets.map(({ id }) => id),
    ).toEqual([unanswered.id]);
    expect(filtered.success && filtered.data.needsReplyCount).toBe(1);
    expect(filtered.success && filtered.data.paginationInfo.totalCount).toBe(1);

    const byReply = await sendTestRequest({
      endpoint: adminListDefinitions.GET,
      data: {
        search: `Public reply ${stamp}`,
        paginationInfo: { page: 1, limit: 1 },
      },
      user: admin.user,
      toolExecutionContext: undefined,
    });
    expect(byReply.success && byReply.data.tickets.map(({ id }) => id)).toEqual(
      [answered.id],
    );
    expect(byReply.success && byReply.data.paginationInfo.totalCount).toBe(1);

    const byNote = await sendTestRequest({
      endpoint: adminListDefinitions.GET,
      data: {
        search: `Internal note ${stamp}`,
        paginationInfo: { page: 1, limit: 1 },
      },
      user: admin.user,
      toolExecutionContext: undefined,
    });
    expect(byNote.success && byNote.data.paginationInfo.totalCount).toBe(0);
  });

  it("counts people across every page of the waiting requests", async () => {
    const search = `Waiting population ${stamp}`;
    const rows = await db.insert(contacts).values([
      { userId: owner.user.id, createdAt: new Date("2024-01-02T00:00:00Z") },
      { userId: owner.user.id, email: "alternate@example.com", createdAt: new Date("2024-01-01T00:00:00Z") },
      { userId: owner.user.id, name: "Other open request", message: "Other open request", status: ContactStatus.WAITING_FOR_USER },
      { email: `person-${stamp}@example.com` },
      { email: ` Person-${stamp}@Example.com ` },
      {},
      { status: ContactStatus.RESOLVED },
    ].map((request) => ({
      name: search,
      subject: ContactSubject.GENERAL_INQUIRY,
      message: search,
      ...request,
    }))).returning({ id: contacts.id });
    createdContactIds.push(...rows.map(({ id }) => id));
    const answered = rows[2];
    if (answered) {
      await db.insert(contactTicketMessages).values({
        contactId: answered.id,
        authorType: TicketAuthorType.SUPPORT,
        body: "Waiting for the customer to reply.",
      });
    }
    const queue = await SupportTicketRepository.listAdmin({
      search,
      needsReply: true,
      paginationInfo: { page: 1, limit: 1 },
    }, admin.user.id, logger, t);
    expect(queue.success && queue.data.tickets).toHaveLength(1);
    expect(queue.success && queue.data.paginationInfo.totalCount).toBe(5);
    expect(queue.success && queue.data.waitingPeople).toBe(3);
    const groups = queue.success ? queue.data.waitingByPerson : undefined;
    expect(groups).toHaveLength(3);
    expect(groups?.[0]?.waitingSince).toEqual(new Date("2024-01-01T00:00:00Z"));
    expect(groups?.[0]?.tickets).toContainEqual(expect.objectContaining({
      title: "Other open request",
      waitingSince: null,
    }));
    expect(groups?.slice(1).map((person) => person.tickets.length).sort()).toEqual([1, 2]);
  });

  it("support assigns tickets to admins; a reply takes an unassigned ticket", async () => {
    withoutMailbox();
    stubSmtp();
    await db
      .insert(userRoles)
      .values({ userId: admin.user.id, role: UserRole.ADMIN });
    const { ticketNumber } = await openTicket(
      owner.user,
      `Assignment check. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);
    const mine = async (
      assignee: (typeof TicketAssigneeFilter)[keyof typeof TicketAssigneeFilter],
    ): Promise<string[]> => {
      const queue = await SupportTicketRepository.listAdmin(
        { assignee, search: ref, paginationInfo: { page: 1, limit: 20 } },
        admin.user.id,
        logger,
        t,
      );
      return queue.success ? queue.data.tickets.map((x) => x.ticketRef) : [];
    };
    expect(await mine(TicketAssigneeFilter.UNASSIGNED)).toEqual([ref]);
    expect(await mine(TicketAssigneeFilter.ME)).toEqual([]);

    const notSupport = await SupportTicketRepository.updateAdmin(
      { assignedToUserId: owner.user.id },
      { ticketId: ref },
      logger,
      t,
    );
    expect(notSupport.success).toBe(false);
    if (!notSupport.success) {
      expect(httpFailureSource(notSupport)?.denialCode).toBe(
        "support-ticket-assignee-not-support",
      );
    }

    const empty = await SupportTicketRepository.updateAdmin(
      {},
      { ticketId: ref },
      logger,
      t,
    );
    expect(empty.success).toBe(false);
    if (!empty.success) {
      expect(httpFailureSource(empty)?.denialCode).toBe(
        "support-ticket-update-empty",
      );
    }

    const reply = await SupportTicketRepository.replyAdmin(
      {
        body: "Looking into it.",
        kind: TicketReplyKind.REPLY,
      },
      { ticketId: ref },
      answerCall(),
      logger,
      t,
    );
    expect(reply.success, JSON.stringify(reply)).toBe(true);
    expect(await mine(TicketAssigneeFilter.ME)).toEqual([ref]);

    const detail = await SupportTicketRepository.getAdmin(
      { ticketId: ref },
      logger,
      t,
    );
    expect(detail.success && detail.data.ticket.assignee?.userId).toBe(
      admin.user.id,
    );
    expect(
      detail.success &&
        detail.data.supportAgents.some((a) => a.userId === admin.user.id),
    ).toBe(true);

    const unassigned = await SupportTicketRepository.updateAdmin(
      { assignedToUserId: null },
      { ticketId: ref },
      logger,
      t,
    );
    expect(unassigned.success && unassigned.data.ticket.assignee).toBeNull();
    expect(await mine(TicketAssigneeFilter.UNASSIGNED)).toEqual([ref]);
  });

  it("accepts a CLI file, files it on the ticket, and sends identical MIME to SMTP and Sent", async () => {
    const { ticketNumber, id } = await openTicket(owner.user, "Please send the data.");
    const ticketId = formatTicketRef(ticketNumber);
    const sent: Buffer[] = [];
    const appended: Buffer[] = [];
    withMailbox().mockRestore();
    SystemMailboxRepository.deps = {
      ...defaultSystemMailboxDeps,
      countSentSince: async () => 0,
      recordSent: async () => undefined,
      isSharedSuppressed: async () => false,
      hasOutreachOptOut: async () => false,
      sendRaw: async (_config, { raw }) => { sent.push(raw); },
      appendSent: async (_config, raw) => { appended.push(raw); return "Sent"; },
    };
    const folder = ".tmp/ticket-attachments-test";
    await mkdir(folder, { recursive: true });
    const path = `${folder}/contacts-${stamp}.csv`;
    const content = Buffer.from("shop,city\nMarket,Lagos\n");
    await writeFile(path, content);
    try {
      const flags = await CliInputParser.collectCliRequestData(adminReplyDefinitions.POST, {
        positionalArgs: [],
        namedArgs: {},
        rawTokens: [`--ticket-id=${ticketId}`, "--body=Attached are the contacts.", `--attachments=@${path}`],
        interactive: false,
      }, logger);
      const data = adminReplyDefinitions.POST.requestSchema.parse(flags.data);
      const reply = await SupportTicketRepository.replyAdmin(data, { ticketId }, answerCall(), logger, t);
      expect(reply).toMatchObject({ success: true, data: { emailDelivered: true } });
      expect(sent).toHaveLength(1);
      expect(appended).toEqual(sent);
      const [raw] = sent;
      if (!raw) {
        return expect.unreachable("No MIME message was captured");
      }
      const mime = await simpleParser(raw);
      expect(mime.attachments).toContainEqual(expect.objectContaining({
        filename: `contacts-${stamp}.csv`,
        contentType: "text/csv",
        content,
      }));

      const parsed = await parseCustomerMail(raw);
      expect(parsed.attachments).toMatchObject([{ filename: `contacts-${stamp}.csv`, content }]);
      const customerMail = {
        ticketNumber,
        fromAddress: "someone-else@example.com",
        body: "My email attachment",
        messageId: `<incoming-${stamp}@example.com>`,
        attachments: parsed.attachments,
      };
      expect(await SupportTicketRepository.recordMailboxCustomerAnswer(customerMail, { dryRun: false }, admin.user, logger)).toBe("senderMismatch");
      const inbound = { ...customerMail, fromAddress: `tickets-${stamp}@example.com` };
      expect(await SupportTicketRepository.recordMailboxCustomerAnswer(inbound, { dryRun: false }, admin.user, logger)).toBe("filed");
      expect(await SupportTicketRepository.recordMailboxCustomerAnswer(inbound, { dryRun: false }, admin.user, logger)).toBe("duplicate");

      const ticket = await SupportTicketRepository.getOwn({}, { ticketId }, owner.user, logger, t);
      const files = ticket.success ? ticket.data.messages.flatMap((message) => message.attachments ?? []) : [];
      expect(files).toHaveLength(2);
      const [file] = files;
      if (!file) {
        return expect.unreachable("The attachment is absent from the ticket");
      }
      for (const [user, token] of [[owner.user, undefined], [admin.user, undefined], [other.user, generateTicketAccessToken(id)]] as const) {
        const download = await SupportTicketRepository.downloadAttachment({ attachmentId: file.id, token }, { ticketId }, user, Platform.NEXT_API, logger, t);
        expect(isFileResponse(download) && download.buffer).toEqual(content);
      }
      const forbidden = await SupportTicketRepository.downloadAttachment({ attachmentId: file.id }, { ticketId }, other.user, Platform.NEXT_API, logger, t);
      expect(forbidden).toMatchObject({ success: false, errorType: { errorCode: 404 } });

      // A tool gets the reason and the place to open the file, not "no such ticket".
      const fromTool = await SupportTicketRepository.downloadAttachment({ attachmentId: file.id }, { ticketId }, owner.user, Platform.AI, logger, t);
      expect(fromTool).toMatchObject({ success: false, message: t("errors.attachmentNotForTools", { ticketId }), errorType: { errorCode: 400 } });

      const secondTicket = await openTicket(owner.user, "An unrelated ticket.");
      const crossed = await SupportTicketRepository.downloadAttachment({ attachmentId: file.id }, { ticketId: secondTicket.id }, owner.user, Platform.NEXT_API, logger, t);
      expect(crossed).toMatchObject({ success: false, message: t("errors.attachmentNotFound", { ticketId: secondTicket.id }), errorType: { errorCode: 404 } });
    } finally {
      const { unlink } = await import("node:fs/promises");
      await unlink(path);
    }
  });

  it("validates attachment size before saving a web reply or sending support mail", async () => {
    const mailbox = withMailbox();
    const smtp = stubSmtp();
    const { ticketNumber } = await openTicket(owner.user, "Check the attachment.");
    const ticketId = formatTicketRef(ticketNumber);
    const attachment = { filename: "data.txt", contentBase64: Buffer.alloc(MAIL_ATTACHMENT_BYTES / 2 + 1, 65).toString("base64") };
    const attachments = [attachment, attachment];
    const customer = await SupportTicketRepository.replyOwn({ message: "Too large", attachments }, { ticketId }, owner.user, defaultLocale, logger, t);
    const reply = await SupportTicketRepository.replyAdmin({ kind: TicketReplyKind.REPLY, body: "Too large", attachments }, { ticketId }, answerCall(), logger, t);
    for (const response of [customer, reply]) {
      expect(response).toMatchObject({ success: false, errorType: { errorCode: 400 } });
    }
    expect(mailbox).not.toHaveBeenCalled();
    expect(smtp).not.toHaveBeenCalled();

    const web = await SupportTicketRepository.replyOwn({
      message: "A web attachment",
      attachments: [{ filename: "ok.txt", contentBase64: "aGVsbG8=" }],
    }, { ticketId }, owner.user, defaultLocale, logger, t);
    expect(web.success).toBe(true);
    const view = await SupportTicketRepository.getAdmin({ ticketId }, logger, t);
    const [newest] = await db
      .select({ number: contacts.ticketNumber })
      .from(contacts)
      .orderBy(desc(contacts.ticketNumber))
      .limit(1);
    const unknown = await SupportTicketRepository.getAdmin(
      { ticketId: formatTicketRef((newest?.number ?? 0) + 3) },
      logger,
      t,
    );
    expect(unknown.success).toBe(false);
    expect(unknown.success ? "" : unknown.message).toContain(
      `The newest one is ${formatTicketRef(newest?.number ?? 0)}.`,
    );
    expect(view.success && view.data.messages.at(-1)?.attachments).toMatchObject([{ filename: "ok.txt" }]);
  });

  it("keeps the files sent with a new ticket and refuses unreadable ones before opening it", async () => {
    const message = `The code box is missing, see the screenshot. ${stamp}`;
    const submit = (attachments: { filename: string; contentBase64: string }[]) =>
      ContactRepository.submitContactForm(
        { name: "Ticket Tester", subject: ContactSubject.BUG_REPORT, message, attachments },
        owner.user,
        defaultLocale,
        logger,
        contactT,
      );
    const refused = await submit([{ filename: "screen.png", contentBase64: "bm90IGEgcGljdHVyZQ==" }]);
    expect(refused).toMatchObject({ success: false, errorType: { errorCode: 400 } });
    expect(await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.message, message))).toEqual([]);

    const sent = await submit([{ filename: "log.txt", contentBase64: "aGVsbG8=" }]);
    expect(sent.success, JSON.stringify(sent)).toBe(true);
    const [row] = await db.select({ id: contacts.id, ticketNumber: contacts.ticketNumber }).from(contacts).where(eq(contacts.message, message));
    createdContactIds.push(row?.id ?? "");
    const view = await SupportTicketRepository.getAdmin({ ticketId: formatTicketRef(row?.ticketNumber ?? 0) }, logger, t);
    expect(view.success && view.data.messages[0]?.attachments).toMatchObject([{ filename: "log.txt" }]);
  });

  it("sends a chat picture the AI names by its short name, also in a call the user confirmed", async () => {
    const { getStorageAdapter } = await import("next-vibe/agent/chat/storage");
    const { chatMediaNames, startChatMediaNames } = await import("next-vibe/agent/chat/storage/chat-media-names");
    const threadId = crypto.randomUUID();
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
    const stored = await getStorageAdapter().uploadFile(png, {
      threadId,
      filename: "screenshot.png",
      mimeType: "image/png",
      userId: owner.user.id,
      leadId: owner.user.leadId,
    });
    try {
      const named = makeHeadlessContext(undefined, threadId, "UTC");
      startChatMediaNames(named, owner.user, defaultLocale, logger);
      const file = await chatMediaNames(named)?.attachment({ url: stored.url, filename: "screenshot.png", mimeType: "image/png" });
      const name = file?.name ?? "";
      expect(name.endsWith(".png")).toBe(true);
      for (const chat of [named, makeHeadlessContext(undefined, threadId, "UTC")]) {
        const message = `See the picture. ${crypto.randomUUID()}`;
        const sent = await ContactRepository.submitContactForm(
          { name: "Ticket Tester", subject: ContactSubject.BUG_REPORT, message, attachments: [name] },
          owner.user, defaultLocale, logger, contactT, undefined, chat,
        );
        expect(sent.success, JSON.stringify(sent)).toBe(true);
        const [row] = await db.select({ id: contacts.id, ticketNumber: contacts.ticketNumber }).from(contacts).where(eq(contacts.message, message));
        createdContactIds.push(row?.id ?? "");
        const view = await SupportTicketRepository.getAdmin({ ticketId: formatTicketRef(row?.ticketNumber ?? 0) }, logger, t);
        expect(view.success && view.data.messages[0]?.attachments).toHaveLength(1);
      }
    } finally {
      await getStorageAdapter().deleteFile(stored.fileId, threadId);
    }
  });

  it("saves an in-app answer and its file and resolves the ticket in one reply", async () => {
    const smtp = stubSmtp();
    const [ticket] = await db.insert(contacts).values({
      name: "Reply and solve fixture",
      subject: ContactSubject.GENERAL_INQUIRY,
      message: "Please send the checklist.",
    }).returning();
    if (!ticket) {
      return expect.unreachable("The ticket fixture was not inserted");
    }
    createdContactIds.push(ticket.id);
    const ticketId = formatTicketRef(ticket.ticketNumber);
    const result = await SupportTicketRepository.replyAdmin({
      body: "Here is your checklist.",
      kind: TicketReplyKind.REPLY,
      status: ContactStatus.RESOLVED,
      attachments: [{ filename: "checklist.txt", contentBase64: "Y2hlY2tsaXN0" }],
    }, { ticketId }, answerCall(), logger, t);
    expect(result).toMatchObject({
      success: true,
      data: { ticketStatus: ContactStatus.RESOLVED, emailDelivered: null },
    });
    expect(smtp).not.toHaveBeenCalled();
    const detail = await SupportTicketRepository.getAdmin({ ticketId }, logger, t);
    expect(detail.success && detail.data.ticket.status).toBe(ContactStatus.RESOLVED);
    expect(detail.success && detail.data.messages.at(-1)?.attachments).toMatchObject([
      { filename: "checklist.txt" },
    ]);
    const queue = await SupportTicketRepository.listAdmin({
      search: ticketId,
      needsReply: true,
      paginationInfo: { page: 1, limit: 10 },
    }, admin.user.id, logger, t);
    expect(queue.success && queue.data.needsReplyCount).toBe(0);
  });

  it("keeps an undelivered answer in the queue with its original wait", async () => {
    withMailbox().mockResolvedValue(fail({
      message: mailboxScopedTranslation.scopedT(defaultLocale).t("errors.notConfigured"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    }));
    const { ticketNumber } = await openTicket(owner.user, `Still waiting. ${stamp}`);
    const ticketId = formatTicketRef(ticketNumber);
    const result = await SupportTicketRepository.replyAdmin({
      body: "This answer cannot be delivered.",
      kind: TicketReplyKind.REPLY,
      status: ContactStatus.RESOLVED,
    }, { ticketId }, answerCall(), logger, t);
    expect(result).toMatchObject({
      success: true,
      data: { ticketStatus: ContactStatus.NEW, emailDelivered: false },
    });
    const queue = await SupportTicketRepository.listAdmin({
      search: ticketId,
      needsReply: true,
      paginationInfo: { page: 1, limit: 10 },
    }, admin.user.id, logger, t);
    expect(queue.success && queue.data.needsReplyCount).toBe(1);
    expect(queue.success && queue.data.tickets[0]?.waitingSince).toEqual(
      queue.success && queue.data.tickets[0]?.createdAt,
    );
  });

  it("support replies go out from the support mailbox when one is configured", async () => {
    const mailbox = withMailbox();
    const smtp = stubSmtp();
    const { ticketNumber } = await openTicket(
      owner.user,
      `Voice mode cuts off mid sentence. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);

    const reply = await SupportTicketRepository.replyAdmin(
      {
        body: "Fixed in today's release.",
        kind: TicketReplyKind.REPLY,
      },
      { ticketId: ref },
      answerCall(),
      logger,
      t,
    );
    expect(reply.success, JSON.stringify(reply)).toBe(true);
    expect(reply.success && reply.data.emailDelivered).toBe(true);
    expect(smtp).not.toHaveBeenCalled();
    expect(mailbox).toHaveBeenCalledTimes(1);
    const [mail] = mailbox.mock.calls[0] ?? [];
    expect(mail?.to).toBe(`tickets-${stamp}@example.com`);
    expect(mail?.subject).toContain(`[#${ref}]`);
    expect(mail?.body).toContain("Fixed in today's release.");
    expect(mail?.body).toContain(ticketPagePath(ticketNumber));
    expect(mail?.tagLinks).toBe(false);

    // A reply already filed on this requester message cannot be sent again.
    mailbox.mockRestore();
    withoutMailbox();
    const duplicate = await SupportTicketRepository.replyAdmin(
      { body: "A second answer.", kind: TicketReplyKind.REPLY },
      { ticketId: ref },
      answerCall(),
      logger,
      t,
    );
    expect(duplicate).toMatchObject({
      success: false,
      errorType: { errorCode: 409 },
    });
    expect(smtp).not.toHaveBeenCalled();
    const ticket = await SupportTicketRepository.getAdmin(
      { ticketId: ref },
      logger,
      t,
    );
    expect(ticket.success && ticket.data.messages).toHaveLength(2);
  });

  it("a mailbox mail tagged with the ticket is filed as support's answer", async () => {
    const { ticketNumber } = await openTicket(
      owner.user,
      `Ticket answered by mail. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);

    const wrongRecipient = await SupportTicketRepository.recordMailboxReply(
      {
        subject: `Re: [#${ref}] Ticket answered by mail`,
        to: `someone-else-${stamp}@example.com`,
        body: "Not for this customer.",
      },
      answerCall(),
      logger,
    );
    expect(wrongRecipient).toBeNull();
    const untagged = await SupportTicketRepository.recordMailboxReply(
      {
        subject: "Re: Ticket answered by mail",
        to: `tickets-${stamp}@example.com`,
        body: "No ticket tag.",
      },
      answerCall(),
      logger,
    );
    expect(untagged).toBeNull();

    const filed = await SupportTicketRepository.recordMailboxReply(
      {
        subject: `Re: [#${ref}] Ticket answered by mail`,
        to: `TICKETS-${stamp}@example.com`,
        body: "Found it, the fix ships today.",
      },
      answerCall(),
      logger,
    );
    expect(filed).toBe(ref);

    const mine = await SupportTicketRepository.listOwn(
      { paginationInfo: { page: 1, limit: 200 } },
      owner.user,
      logger,
      t,
    );
    const summary = mine.success
      ? mine.data.tickets.find((x) => x.ticketRef === ref)
      : undefined;
    expect(summary?.messageCount).toBe(2);
    expect(summary?.lastMessageAuthor).toBe(TicketAuthorType.SUPPORT);
    expect(summary?.lastMessagePreview).toBe("Found it, the fix ships today.");
    expect(summary?.status).toBe(ContactStatus.WAITING_FOR_USER);

    const detail = await SupportTicketRepository.getOwn(
      {},
      { ticketId: ref },
      owner.user,
      logger,
      t,
    );
    expect(
      detail.success ? detail.data.messages.map((m) => m.authorType) : [],
    ).toEqual([TicketAuthorType.USER, TicketAuthorType.SUPPORT]);
  });

  it("mail-send with the ticket tag returns the ticket it was filed on", async () => {
    const mailbox = withMailbox();
    const { ticketNumber } = await openTicket(
      owner.user,
      `Answered through mail-send. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);
    const sent = await SystemMailboxRepository.sendMarkdownAsSupport(
      {
        to: `tickets-${stamp}@example.com`,
        subject: `[#${ref}] Your question`,
        body: "Here is the answer.",
        tagLinks: false,
      },
      answerCall(),
      logger,
      mailboxScopedTranslation.scopedT(defaultLocale).t,
    );
    expect(mailbox).toHaveBeenCalledTimes(1);
    expect(sent.success && sent.data.ticketRef).toBe(ref);
    const detail = await SupportTicketRepository.getOwn(
      {},
      { ticketId: ref },
      owner.user,
      logger,
      t,
    );
    expect(detail.success ? detail.data.messages.at(-1)?.body : undefined).toBe(
      "Here is the answer.",
    );
  });

  it("staff can read a customer ticket via getOwn (without internal notes), but cannot replyOwn", async () => {
    withoutMailbox();
    stubSmtp();
    const { ticketNumber } = await openTicket(
      owner.user,
      `Staff read fallback check. ${stamp}`,
    );
    const ref = formatTicketRef(ticketNumber);

    const note = await SupportTicketRepository.replyAdmin(
      {
        body: "Internal staff note should stay hidden on getOwn.",
        kind: TicketReplyKind.NOTE,
      },
      { ticketId: ref },
      answerCall(),
      logger,
      t,
    );
    expect(note.success).toBe(true);

    const staffView = await SupportTicketRepository.getOwn(
      {},
      { ticketId: ref },
      admin.user,
      logger,
      t,
    );
    expect(staffView.success, JSON.stringify(staffView)).toBe(true);
    expect(staffView.success ? staffView.data.ticket.ticketRef : null).toBe(
      ref,
    );
    expect(
      staffView.success ? staffView.data.messages.map((m) => m.authorType) : [],
    ).toEqual([TicketAuthorType.USER]);

    const missing = await SupportTicketRepository.getOwn(
      {},
      { ticketId: "T-99999999" },
      admin.user,
      logger,
      t,
    );
    expect(missing.success).toBe(false);
    expect(missing.success ? null : missing.errorType).toBe(
      ErrorResponseTypes.NOT_FOUND,
    );

    const staffReplyOwn = await SupportTicketRepository.replyOwn(
      { message: "Should not post as customer." },
      { ticketId: ref },
      admin.user,
      defaultLocale,
      logger,
      t,
    );
    expect(staffReplyOwn.success).toBe(false);
    expect(staffReplyOwn.success ? null : staffReplyOwn.errorType).toBe(
      ErrorResponseTypes.NOT_FOUND,
    );
  });
});
