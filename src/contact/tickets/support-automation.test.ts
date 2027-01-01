/**
 * Support ticket automation: integration tests (real DB, no IMAP, SMTP
 * stubbed).
 *
 * - Mail intake: a customer's mail answer with "[#T-n]" from the ticket's
 *   requester is filed on the ticket without the quoted history, reopens it
 *   and is marked read; other mails stay unread; one Message-ID files once.
 * - Access tokens: the token in the ticket mail link opens that one ticket
 *   (read, reply, resolve) without the owner's session; a wrong token or the
 *   token of another ticket reads as not found.
 * - Feedback credits settle once when linked Projects work is done.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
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

import { AdminAddCreditsRepository } from "@/credits/admin-add/repository";
import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditGrantReason, CreditGrantSurface } from "@/credits/enum";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import type { SystemMailboxConfig } from "@/messenger/system-mailbox/config";
import { scopedTranslation as mailboxScopedTranslation } from "@/messenger/system-mailbox/i18n";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";
import { projectTasks, projects } from "@/projects/db";
import { ProjectTaskStatus } from "@/projects/enum";
import { TaskCommentRepository } from "@/projects/task/[taskId]/comment/repository";
import { TaskMoveRepository } from "@/projects/task/[taskId]/move/repository";
import { TaskUpdateRepository } from "@/projects/task/[taskId]/update/repository";
import {
  createProjectsCompany,
  deleteProjectsCompany,
} from "@/projects/tests/fixture";

import { contacts } from "../db";
import { ContactStatus, ContactSubject } from "../enum";
import { scopedTranslation as contactScopedTranslation } from "../i18n";
import { ContactRepository } from "../repository";
import { generateTicketAccessToken } from "./access-token";
import { formatTicketRef, TICKET_AUTO_RESOLVE_DAYS } from "./constants";
import { contactTicketMessages } from "./db";
import { staffNotifications } from "./staff-notifications/db";
import {
  settleTicketFeedback,
  type TicketAnswerCall,
  ticketFeedbackGrantKey,
  ticketImpactGrantKey,
} from "./feedback-credits";
import {
  TicketAuthorType,
  TicketFeedbackState,
  TicketImpact,
  TicketReplyKind,
} from "./enum";
import { scopedTranslation } from "./i18n";
import {
  defaultMailIntakeDeps,
  SupportTicketMailIntakeRepository,
} from "./mail-intake/repository";
import { parseCustomerMail, stripQuotedReply } from "./mail-intake/parse";
import { SupportTicketRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const contactT = contactScopedTranslation.scopedT(defaultLocale).t;
const stamp = Date.now();
const requesterEmail = `automation-${stamp}@example.com`;

let owner: TestUser;
let admin: TestUser;
let companyId: string;
let projectId: string;
const createdContactIds: string[] = [];

const mailboxConfig: SystemMailboxConfig = {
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
};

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

/** Support mailbox configured; captures what it would send. */
function withMailbox(): MockInstance<
  typeof SystemMailboxRepository.sendMarkdown
> {
  vi.spyOn(SystemMailboxRepository, "getConfig").mockResolvedValue(
    success(mailboxConfig),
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

type Requester = TestUser["user"] | JWTPublicPayloadType;

async function openTicket(
  user: Requester,
  message: string,
  subject: (typeof ContactSubject)[keyof typeof ContactSubject] = ContactSubject.BUG_REPORT,
): Promise<{ id: string; ticketNumber: number; ref: string }> {
  const result = await ContactRepository.create(
    {
      name: "Automation Tester",
      email: requesterEmail,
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
  const ticketNumber = row?.ticketNumber ?? 0;
  return {
    id: row?.id ?? "",
    ticketNumber,
    ref: formatTicketRef(ticketNumber),
  };
}

async function reply(ref: string, body: string): Promise<void> {
  const result = await SupportTicketRepository.replyAdmin(
    { body, kind: TicketReplyKind.REPLY },
    { ticketId: ref },
    answerCall(),
    logger,
    t,
  );
  expect(result.success, JSON.stringify(result)).toBe(true);
}

async function task(
  title: string,
  status: (typeof ProjectTaskStatus)[keyof typeof ProjectTaskStatus] = ProjectTaskStatus.TODO,
): Promise<string> {
  const [row] = await db
    .insert(projectTasks)
    .values({ companyId, projectId, title, status })
    .returning({ id: projectTasks.id });
  if (!row) {
    return "";
  }
  return row.id;
}

async function move(
  taskId: string,
  status: (typeof ProjectTaskStatus)[keyof typeof ProjectTaskStatus],
): Promise<void> {
  const result = await TaskMoveRepository.moveTask(
    taskId,
    { status },
    admin.user.id,
    Platform.CLI,
    logger,
    defaultLocale,
    answerCall(),
  );
  expect(result.success, JSON.stringify(result)).toBe(true);
}

async function ledger(ticketId: string) {
  return await db
    .select({
      amount: creditTransactions.amount,
      reason: creditTransactions.grantReason,
      ticketId: sql<string>`${creditTransactions.metadata}->>'supportTicketId'`,
    })
    .from(creditTransactions)
    .where(
      sql`${creditTransactions.metadata}->>'grantKey' = ${ticketImpactGrantKey(ticketId)}`,
    );
}

async function oldFeedbackGrant(
  ticketId?: string,
): Promise<string | undefined> {
  const manual = await AdminAddCreditsRepository.addCredits(
    {
      targetUserId: owner.user.id,
      amount: 800,
      reason: CreditGrantReason.FEEDBACK,
    },
    {
      actorUserId: admin.user.id,
      actorLeadId: admin.user.leadId,
      actorRoles: [...admin.user.roles],
      surface: CreditGrantSurface.CLI,
      platform: Platform.CLI,
      remoteInstanceId: null,
      remoteUserId: null,
      threadId: null,
      toolCallId: null,
      aiMessageId: null,
      cronTaskId: null,
      requestId: null,
      ip: null,
    },
    logger,
    defaultLocale,
    undefined,
    ticketId ? ticketFeedbackGrantKey(ticketId) : undefined,
  );
  expect(manual.success, JSON.stringify(manual)).toBe(true);
  if (!manual.success || !manual.data.packId) {
    return undefined;
  }
  const [row] = await db
    .select({ id: creditTransactions.id })
    .from(creditTransactions)
    .where(eq(creditTransactions.packId, manual.data.packId));
  return row?.id;
}

/** Feedback packs on the user's wallet since `since`. */
async function feedbackPacks(
  userId: string,
): Promise<{ amount: number; sessionId: string | null }[]> {
  const rows = await db
    .select({
      amount: creditPacks.originalAmount,
      sessionId: sql<string | null>`${creditPacks.metadata}->>'sessionId'`,
    })
    .from(creditPacks)
    .innerJoin(creditWallets, eq(creditWallets.id, creditPacks.walletId))
    .where(
      and(
        eq(creditWallets.userId, userId),
        eq(creditPacks.grantReason, CreditGrantReason.FEEDBACK),
      ),
    );
  return rows;
}

// ─── Raw mail fixtures (no IMAP) ─────────────────────────────────────────────

function rawMail(mail: {
  from: string;
  subject: string;
  messageId: string;
  body: string;
  headers?: string[];
}): Buffer {
  return Buffer.from(
    [
      `From: Customer <${mail.from}>`,
      "To: Support <support@example.com>",
      `Subject: ${mail.subject}`,
      `Message-ID: ${mail.messageId}`,
      `Date: ${new Date(Date.now() + 1000).toUTCString()}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: 8bit",
      ...(mail.headers ?? []),
      "",
      mail.body,
    ].join("\r\n"),
  );
}

/**
 * Fake support INBOX: every mail starts unread; the intake's visitor decides
 * which ones get marked read. Returns the read state per mail.
 */
function fakeMailbox(mails: Buffer[]): { seen: boolean[] } {
  const state = { seen: mails.map(() => false) };
  SupportTicketMailIntakeRepository.deps = {
    loadConfig: async () => mailboxConfig,
    visit: async (_config, options, visit) => {
      let visited = 0;
      for (const [index, raw] of mails.entries()) {
        if (state.seen[index] || visited >= options.limit) {
          continue;
        }
        const outcome = await visit(raw);
        visited++;
        if (outcome.markSeen && !options.readOnly) {
          state.seen[index] = true;
        }
        if (outcome.stop) {
          break;
        }
      }
      return visited;
    },
  };
  return state;
}

const QUOTED_ANSWER = [
  "Works now, thanks!",
  "",
  "One more thing: the retry button still spins.",
  "",
  "On Wed, Dec 9, 2026 at 3:20 PM Support <support@example.com>",
  "wrote:",
  "> Fixed in today's release. Does it work for you now?",
  ">",
  "> [Open your ticket](https://example.com/en-US/user/support/T-1)",
].join("\r\n");

describe("quoted history", () => {
  it("keeps only what the customer wrote", () => {
    expect(stripQuotedReply(QUOTED_ANSWER)).toBe(
      "Works now, thanks!\n\nOne more thing: the retry button still spins.",
    );
    expect(
      stripQuotedReply(
        "Geht wieder.\n\nAm 09.12.2026 um 15:20 schrieb Support <support@example.com>:\n> Behoben.",
      ),
    ).toBe("Geht wieder.");
    expect(
      stripQuotedReply(
        "Still broken.\n\n________________________________\nFrom: Support <support@example.com>\nSent: Wednesday, December 9, 2026 3:20 PM\nSubject: [#T-1] Fixed",
      ),
    ).toBe("Still broken.");
    expect(
      stripQuotedReply(
        "Thanks.\n\n-----Original Message-----\nFrom: Support\nOld text",
      ),
    ).toBe("Thanks.");
    expect(stripQuotedReply("Short answer.\n-- \nJane Doe\nACME")).toBe(
      "Short answer.",
    );
    expect(stripQuotedReply("> only a quote\n> nothing new")).toBe("");
  });

  it("reads sender, Message-ID and automatic replies from the raw mail", async () => {
    const parsed = await parseCustomerMail(
      rawMail({
        from: "Jane@Example.COM",
        subject: "Re: [#T-7] Bug",
        messageId: "<abc@example.com>",
        body: QUOTED_ANSWER,
      }),
    );
    expect(parsed.fromAddress).toBe("jane@example.com");
    expect(parsed.messageId).toBe("<abc@example.com>");
    expect(parsed.automated).toBe(false);
    expect(parsed.body).toBe(
      "Works now, thanks!\n\nOne more thing: the retry button still spins.",
    );
    const auto = await parseCustomerMail(
      rawMail({
        from: "jane@example.com",
        subject: "Out of office: [#T-7] Bug",
        messageId: "<ooo@example.com>",
        body: "I am away until Monday.",
        headers: ["Auto-Submitted: auto-replied"],
      }),
    );
    expect(auto.automated).toBe(true);
  });

  it("parses a long link-heavy quoted reply without linkifying it", async () => {
    // Prod 2026-12-11 13:35: mailparser's textAsHtml (linkify over the whole
    // text) held the event loop for 250 ms; nothing reads it.
    const quoted = Array.from(
      { length: 4000 },
      (_, i) => `> line ${String(i)} https://example.com/p/${String(i)}`,
    ).join("\n");
    const before = process.cpuUsage();
    const parsed = await parseCustomerMail(
      rawMail({
        from: "jane@example.com",
        subject: "Re: [#T-7] Bug",
        messageId: "<long@example.com>",
        body: `Still broken.\n\n${quoted}`,
      }),
    );
    expect(parsed.body).toBe("Still broken.");
    // ~5 ms of processor time without textAsHtml, ~750 ms with it.
    const { user, system } = process.cpuUsage(before);
    expect((user + system) / 1000).toBeLessThan(350);
  });
});

describe("support ticket automation", () => {
  beforeAll(async () => {
    const [a, c] = await Promise.all([
      createTestUser(`automation-owner-${stamp}@example.com`, "Ticket Owner"),
      createTestUser(`automation-admin-${stamp}@example.com`, "Ticket Support"),
    ]);
    expect(a.success && c.success).toBe(true);
    if (!a.success || !c.success) {
      return;
    }
    owner = a.data;
    admin = {
      ...c.data,
      user: {
        ...c.data.user,
        roles: [...c.data.user.roles, UserPermissionRole.ADMIN],
      },
    };
    const fixture = await createProjectsCompany({
      ownerUserId: admin.user.id,
      name: `Feedback lifecycle ${stamp}`,
    });
    expect(fixture).not.toBeNull();
    if (fixture) {
      companyId = fixture.companyId;
      const [project] = await db
        .insert(projects)
        .values({ companyId, name: "Feedback work" })
        .returning({ id: projects.id });
      projectId = project?.id ?? "";
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
    SupportTicketMailIntakeRepository.deps = defaultMailIntakeDeps;
  });

  afterAll(async () => {
    if (createdContactIds.length > 0) {
      await db.delete(contacts).where(inArray(contacts.id, createdContactIds));
    }
    if (companyId) {
      await deleteProjectsCompany(companyId);
    }
    await deleteTestUser(owner.user.id);
    await deleteTestUser(admin.user.id);
  });

  // ─── Mail intake ───────────────────────────────────────────────────────────

  it("files the requester's mail answer on the ticket and leaves other mail unread", async () => {
    withoutMailbox();
    const smtp = stubSmtp();
    const { id, ref } = await openTicket(
      owner.user,
      `Mail intake bug. ${stamp}`,
    );
    await reply(ref, "Fixed in today's release. Does it work for you now?");

    const answerId = `<answer-${stamp}@example.com>`;
    const mailbox = fakeMailbox([
      rawMail({
        from: requesterEmail.toUpperCase(),
        subject: `Re: [#${ref}] Mail intake bug`,
        messageId: answerId,
        body: QUOTED_ANSWER,
      }),
      rawMail({
        from: `someone-else-${stamp}@example.com`,
        subject: `Re: [#${ref}] Mail intake bug`,
        messageId: `<stranger-${stamp}@example.com>`,
        body: "Not the requester.",
      }),
      rawMail({
        from: requesterEmail,
        subject: "No ticket tag at all",
        messageId: `<untagged-${stamp}@example.com>`,
        body: "Untagged.",
      }),
      rawMail({
        from: requesterEmail,
        subject: `Automatic reply: [#${ref}] Mail intake bug`,
        messageId: `<ooo-${stamp}@example.com>`,
        body: "Out of office.",
        headers: ["Auto-Submitted: auto-replied"],
      }),
      rawMail({
        from: requesterEmail,
        subject: "Re: [#T-999999999] Unknown",
        messageId: `<unknown-${stamp}@example.com>`,
        body: "Unknown ticket.",
      }),
    ]);

    const dry = await SupportTicketMailIntakeRepository.run(
      { dryRun: true, limit: 25 },
      admin.user,
      logger,
      t,
    );
    expect(dry.success && dry.data.filed).toBe(1);
    expect(mailbox.seen).toEqual([false, false, false, false, false]);
    const beforeRun = await db
      .select({ id: contactTicketMessages.id })
      .from(contactTicketMessages)
      .where(eq(contactTicketMessages.contactId, id));
    expect(beforeRun).toHaveLength(2);

    smtp.mockClear();
    const run = await SupportTicketMailIntakeRepository.run(
      { dryRun: false, limit: 25 },
      admin.user,
      logger,
      t,
    );
    expect(run.success, JSON.stringify(run)).toBe(true);
    expect(run.success && run.data).toEqual({
      scanned: 5,
      filed: 1,
      skipped: 4,
      ticketRefs: [ref],
    });
    expect(mailbox.seen).toEqual([true, false, false, false, false]);

    const messages = await db
      .select()
      .from(contactTicketMessages)
      .where(eq(contactTicketMessages.contactId, id))
      .orderBy(contactTicketMessages.createdAt);
    const filed = messages.at(-1);
    expect(messages).toHaveLength(3);
    expect(filed?.authorType).toBe(TicketAuthorType.USER);
    expect(filed?.authorUserId).toBe(owner.user.id);
    expect(filed?.sourceMessageId).toBe(answerId);
    expect(filed?.body).toBe(
      "Works now, thanks!\n\nOne more thing: the retry button still spins.",
    );
    const [ticket] = await db
      .select({ status: contacts.status })
      .from(contacts)
      .where(eq(contacts.id, id));
    expect(ticket?.status).toBe(ContactStatus.NEW);
    const notices = await db
      .select({ state: staffNotifications.state })
      .from(staffNotifications)
      .innerJoin(
        contactTicketMessages,
        eq(contactTicketMessages.id, staffNotifications.ticketMessageId),
      )
      .where(eq(contactTicketMessages.contactId, id));
    expect(notices).toHaveLength(2);
    expect(notices.every(({ state }) => state === "queued")).toBe(true);
    expect(smtp).not.toHaveBeenCalled();

    // The same mail again (its read flag was lost): marked read, not filed twice.
    mailbox.seen[0] = false;
    const again = await SupportTicketMailIntakeRepository.run(
      { dryRun: false, limit: 25 },
      admin.user,
      logger,
      t,
    );
    expect(again.success && again.data.filed).toBe(0);
    expect(mailbox.seen[0]).toBe(true);
    const after = await db
      .select({ id: contactTicketMessages.id })
      .from(contactTicketMessages)
      .where(eq(contactTicketMessages.contactId, id));
    expect(after).toHaveLength(3);
  });

  it("fails clearly when no support mailbox is set up", async () => {
    SupportTicketMailIntakeRepository.deps = {
      ...defaultMailIntakeDeps,
      loadConfig: async () => null,
    };
    const run = await SupportTicketMailIntakeRepository.run(
      { dryRun: false, limit: 25 },
      admin.user,
      logger,
      t,
    );
    expect(run.success).toBe(false);
    expect(!run.success && run.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
  });

  // ─── Access tokens ─────────────────────────────────────────────────────────

  it("the mail link token opens that one ticket for a guest in another browser", async () => {
    stubSmtp();
    const guest: JWTPublicPayloadType = {
      isPublic: true,
      leadId: owner.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const elsewhere: JWTPublicPayloadType = {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const first = await openTicket(guest, `Guest token ticket. ${stamp}`);
    const second = await openTicket(guest, `Second guest ticket. ${stamp}`);
    const token = generateTicketAccessToken(first.id);

    const mailbox = withMailbox();
    await reply(first.ref, "Here is the fix.");
    const [mail] = mailbox.mock.calls[0] ?? [];
    expect(mail?.body).toContain(`/user/support/${first.ref}?token=${token}`);

    const noToken = await SupportTicketRepository.getOwn(
      {},
      { ticketId: first.ref },
      elsewhere,
      logger,
      t,
    );
    expect(noToken.success).toBe(false);

    const opened = await SupportTicketRepository.getOwn(
      { token },
      { ticketId: first.ref },
      elsewhere,
      logger,
      t,
    );
    expect(opened.success, JSON.stringify(opened)).toBe(true);
    expect(opened.success && opened.data.ticket.ticketRef).toBe(first.ref);

    const wrong = await SupportTicketRepository.getOwn(
      { token: "0".repeat(64) },
      { ticketId: first.ref },
      elsewhere,
      logger,
      t,
    );
    expect(wrong.success).toBe(false);
    const otherTicket = await SupportTicketRepository.getOwn(
      { token },
      { ticketId: second.ref },
      elsewhere,
      logger,
      t,
    );
    expect(otherTicket.success).toBe(false);
    const otherReply = await SupportTicketRepository.replyOwn(
      { message: "Writing on the wrong ticket.", token },
      { ticketId: second.ref },
      elsewhere,
      defaultLocale,
      logger,
      t,
    );
    expect(otherReply.success).toBe(false);

    const answered = await SupportTicketRepository.replyOwn(
      { message: "Works for me now.", token },
      { ticketId: first.ref },
      elsewhere,
      defaultLocale,
      logger,
      t,
    );
    expect(answered.success, JSON.stringify(answered)).toBe(true);
    const [message] = await db
      .select({ authorUserId: contactTicketMessages.authorUserId })
      .from(contactTicketMessages)
      .where(
        eq(
          contactTicketMessages.id,
          answered.success ? answered.data.messageId : first.id,
        ),
      );
    expect(message?.authorUserId).toBeNull();

    const resolved = await SupportTicketRepository.resolveOwn(
      { token },
      { ticketId: first.ref },
      elsewhere,
      logger,
      t,
    );
    expect(resolved.success && resolved.data.ticketStatus).toBe(
      ContactStatus.RESOLVED,
    );
  });

  it("follows a requester who changes language across app and mailbox, including the English fallback", async () => {
    const mail = withMailbox();
    const fixtureEmail = `language-switch-${stamp}@example.com`;
    stubSmtp();
    const german = "Seit gestern kann ich mich nicht mehr anmelden. Könnt ihr mir bitte helfen?";
    const spanish = "Ahora prefiero seguir en español. Todavía no puedo iniciar sesión en mi cuenta.";
    const russian = "У меня по-прежнему не получается войти в аккаунт. Помогите, пожалуйста.";
    const opened = await SupportTicketRepository.openFromMailbox(
      {
        direction: "inbound",
        from: fixtureEmail,
        authorName: "Automation Tester",
        subject: "Problem mit der Anmeldung",
        body: german,
        messageId: `<language-opening-${stamp}@example.com>`,
        mailbox: mailboxConfig.address,
        sentAt: new Date(Date.now() - 3_000),
      },
      false,
      owner.user,
      logger,
    );
    expect(opened?.created).toBe(true);
    if (!opened?.created) {
      return;
    }
    const { contact } = opened;
    createdContactIds.push(contact.id);
    const ticketId = formatTicketRef(contact.ticketNumber);
    const expectReply = async (
      body: string,
      locale: "de-DE" | "es-ES" | "en-GLOBAL",
    ): Promise<void> => {
      const result = await SupportTicketRepository.replyAdmin(
        { kind: TicketReplyKind.REPLY, body },
        { ticketId },
        answerCall(),
        logger,
        t,
      );
      expect(result.success, JSON.stringify(result)).toBe(true);
      const markdown = mail.mock.lastCall?.[0].body;
      expect(markdown).toContain(`/user/support/${ticketId}?`);
      expect(markdown).toContain(`lang=${locale}`);
      const requester = await SupportTicketRepository.getAdmin({ ticketId }, logger, t);
      expect(requester.success && requester.data.requester.locale).toBe(locale);
    };
    await expectReply("Wir sehen uns die Anmeldung an und melden uns wieder bei dir.", "de-DE");

    const inApp = await SupportTicketRepository.replyOwn(
      { message: spanish, token: generateTicketAccessToken(contact.id) },
      { ticketId },
      owner.user,
      defaultLocale,
      logger,
      t,
    );
    expect(inApp.success).toBe(true);
    const older = await SupportTicketRepository.fileSyncedMail(
      contact,
      {
        direction: "inbound",
        authorName: null,
        messageId: `<language-backfill-${stamp}@example.com>`,
        body: german,
        sentAt: new Date(contact.createdAt.getTime() + 1_000),
        mailbox: mailboxConfig.address,
      },
      { dryRun: false, recent: false },
      owner.user,
      logger,
    );
    expect(older).toBe("filed");
    await expectReply("Wir prüfen den Fehler bei der Anmeldung und melden uns wieder bei dir.", "de-DE");
    const secondSpanish = await SupportTicketRepository.replyOwn(
      { message: `${spanish} Gracias.`, token: generateTicketAccessToken(contact.id) },
      { ticketId },
      owner.user,
      defaultLocale,
      logger,
      t,
    );
    expect(secondSpanish.success).toBe(true);
    await expectReply("Wir prüfen den Fehler bei der Anmeldung und melden uns wieder bei dir.", "es-ES");
    expect(mail.mock.lastCall?.[0].body).toContain("El equipo de soporte ha respondido");
    expect(mail.mock.lastCall?.[0].body).not.toContain("Wir prüfen");

    for (const part of [1, 2]) {
      const filed = await SupportTicketRepository.recordMailboxCustomerAnswer(
        {
          ticketNumber: contact.ticketNumber,
          fromAddress: fixtureEmail,
          messageId: `<language-switch-${part}-${stamp}@example.com>`,
          body: russian,
        },
        { dryRun: false },
        owner.user,
        logger,
      );
      expect(filed).toBe("filed");
    }
    await expectReply("We found the cause and have restored access to your account.", "en-GLOBAL");
  });

  // ─── Feedback credits ──────────────────────────────────────────────────────

  it("waits for all linked tasks to ship and grants and replies exactly once", async () => {
    const mail = withMailbox();
    const ticket = await openTicket(
      owner.user,
      `Der Chat bricht beim Laden ab und ich kann meine Nachrichten nicht mehr lesen. ${stamp}`,
    );
    await db
      .update(contacts)
      .set({ locale: "en-GLOBAL", status: ContactStatus.IN_PROGRESS })
      .where(eq(contacts.id, ticket.id));
    const first = await task("Change one");
    const second = await task("Change two");
    const update = await SupportTicketRepository.updateAdmin(
      {
        feedbackImpact: TicketImpact.BUG,
        feedbackTaskIds: [first, second, first],
        feedbackSummary: "Der Chat lädt jetzt wieder vollständig.",
      },
      { ticketId: ticket.ref },
      logger,
      t,
      answerCall(),
    );
    expect(
      update.success && update.data.ticket.linkedTasks.map(({ id }) => id),
    ).toEqual([first, second]);
    expect(update.success && update.data.ticket.feedbackState).toBe(
      TicketFeedbackState.WAITING,
    );

    await move(first, ProjectTaskStatus.DONE);
    await move(second, ProjectTaskStatus.WAITING_DEPLOY);
    expect(await ledger(ticket.id)).toEqual([]);
    expect(mail).not.toHaveBeenCalled();

    const updateTask = await TaskUpdateRepository.updateTask(
      second,
      { status: ProjectTaskStatus.DONE },
      admin.user.id,
      Platform.CLI,
      logger,
      defaultLocale,
      answerCall(),
    );
    expect(updateTask.success).toBe(true);
    await move(second, ProjectTaskStatus.DONE);
    await move(first, ProjectTaskStatus.IN_PROGRESS);
    await move(first, ProjectTaskStatus.DONE);

    expect(await ledger(ticket.id)).toEqual([
      { amount: 800, reason: CreditGrantReason.FEEDBACK, ticketId: ticket.id },
    ]);
    expect(mail).toHaveBeenCalledTimes(1);
    const detail = await SupportTicketRepository.getAdmin(
      { ticketId: ticket.ref },
      logger,
      t,
    );
    expect(detail.success && detail.data.ticket.feedbackState).toBe(
      TicketFeedbackState.GRANTED,
    );
    expect(detail.success && detail.data.ticket.status).toBe(
      ContactStatus.WAITING_FOR_USER,
    );
    expect(
      detail.success && detail.data.messages.map((message) => message.body),
    ).toContain(
      "Der Chat lädt jetzt wieder vollständig.\n\n+800 Credits für dein Feedback. Danke!",
    );

    await db
      .update(creditTransactions)
      .set({ createdAt: new Date("2026-11-27T12:00:00Z") })
      .where(
        sql`${creditTransactions.metadata}->>'supportTicketId' = ${ticket.id}`,
      );
    await reply(ticket.ref, "Die Vorschau funktioniert jetzt auch dort.");
    expect(mail.mock.calls.at(-1)?.[0].body).toContain(
      `Prämie für dein Feedback zu ${ticket.ref}: +800 Credits, gebucht am 27. November 2026.`,
    );
    expect(await ledger(ticket.id)).toHaveLength(1);
  });

  it("waits for a summary and mails it in the requester's language after a foreign paste", async () => {
    const mail = withMailbox();
    const ticket = await openTicket(
      owner.user,
      `The download opens in the browser instead of saving the file. ${stamp}`,
    );
    for (const message of [
      "Der Download öffnet das Bild immer noch im Browser, statt es zu speichern.",
      "Auch nach dem Neuladen wird die Datei nicht unter ihrem Namen gespeichert.",
      "The assistant answered: Your file is ready. Click the link below to save it under the right name.",
    ]) {
      const result = await SupportTicketRepository.replyOwn(
        { message },
        { ticketId: ticket.ref },
        owner.user,
        defaultLocale,
        logger,
        t,
      );
      expect(result.success, JSON.stringify(result)).toBe(true);
    }
    mail.mockClear();
    const work = await task("Name downloads", ProjectTaskStatus.DONE);
    const update = async (
      data: Parameters<typeof SupportTicketRepository.updateAdmin>[0],
    ): Promise<string | false> => {
      const result = await SupportTicketRepository.updateAdmin(
        data,
        { ticketId: ticket.ref },
        logger,
        t,
        answerCall(),
      );
      return result.success && result.data.ticket.feedbackState;
    };
    expect(
      await update({ feedbackImpact: TicketImpact.BUG, feedbackTaskIds: [work] }),
    ).toBe(TicketFeedbackState.NEEDS_SUMMARY);
    expect(await ledger(ticket.id)).toEqual([]);
    expect(mail).not.toHaveBeenCalled();

    const summary = "Downloads werden jetzt unter dem richtigen Namen gespeichert.";
    expect(await update({ feedbackSummary: summary })).toBe(
      TicketFeedbackState.GRANTED,
    );
    expect(await ledger(ticket.id)).toHaveLength(1);
    expect(mail).toHaveBeenCalledTimes(1);
    const body = mail.mock.lastCall?.[0].body;
    expect(body).toContain(summary);
    expect(body).toContain("+800 Credits für dein Feedback. Danke!");
    expect(body).toContain("lang=de-DE");
  });

  it("preserves resolved and closed tickets when feedback ships", async () => {
    const mail = withMailbox();
    const work = await task(
      "Finished for completed tickets",
      ProjectTaskStatus.DONE,
    );
    for (const status of [ContactStatus.RESOLVED, ContactStatus.CLOSED]) {
      const ticket = await openTicket(
        owner.user,
        `Completed ticket ${status} ${stamp}`,
      );
      await db
        .update(contacts)
        .set({
          status,
          feedbackTaskIds: [work],
          feedbackImpact: TicketImpact.BUG,
          feedbackSummary: "The chat loads again.",
        })
        .where(eq(contacts.id, ticket.id));
      await settleTicketFeedback(ticket.id, answerCall(), logger);
      const detail = await SupportTicketRepository.getAdmin(
        { ticketId: ticket.ref },
        logger,
        t,
      );
      expect(detail.success && detail.data.ticket.status).toBe(status);
      expect(await ledger(ticket.id)).toHaveLength(1);
    }
    expect(mail).toHaveBeenCalledTimes(2);
  });

  it("keeps a ticket open when a customer answers during feedback delivery", async () => {
    const mail = withMailbox();
    const ticket = await openTicket(
      owner.user,
      `Reply while shipping ${stamp}`,
    );
    const work = await task("Finished work", ProjectTaskStatus.DONE);
    await db
      .update(contacts)
      .set({
        status: ContactStatus.IN_PROGRESS,
        feedbackTaskIds: [work],
        feedbackImpact: TicketImpact.BUG,
        feedbackSummary: "The chat loads again.",
      })
      .where(eq(contacts.id, ticket.id));
    const deliver = mail.getMockImplementation();
    expect(deliver).toBeDefined();
    if (!deliver) {
      return;
    }
    mail.mockImplementationOnce(async (...args) => {
      const filed = await SupportTicketRepository.recordMailboxCustomerAnswer(
        {
          ticketNumber: ticket.ticketNumber,
          fromAddress: requesterEmail,
          body: "There is still a problem.",
          messageId: `<still-open-${stamp}@example.com>`,
        },
        { dryRun: false },
        admin.user,
        logger,
      );
      expect(filed).toBe("filed");
      return deliver(...args);
    });
    await settleTicketFeedback(ticket.id, answerCall(), logger);
    await settleTicketFeedback(ticket.id, answerCall(), logger);
    const detail = await SupportTicketRepository.getAdmin(
      { ticketId: ticket.ref },
      logger,
      t,
    );
    expect(detail.success && detail.data.ticket.status).toBe(
      ContactStatus.IN_PROGRESS,
    );
    expect(detail.success && detail.data.messages.at(-1)?.authorType).toBe(
      TicketAuthorType.USER,
    );
    expect(await ledger(ticket.id)).toHaveLength(1);
    expect(mail).toHaveBeenCalledTimes(1);
  });

  it("only honors a promised difference on a previously rewarded ticket", async () => {
    const mail = withMailbox();
    const promised = await openTicket(
      owner.user,
      `Promised critical top-up. ${stamp}`,
    );
    const ordinary = await openTicket(
      owner.user,
      `Legacy critical reward. ${stamp}`,
    );
    const manual = await openTicket(
      owner.user,
      `Manual paid critical reward. ${stamp}`,
    );
    await oldFeedbackGrant(promised.id);
    await oldFeedbackGrant(ordinary.id);
    const manualReceipt = await oldFeedbackGrant();
    expect(manualReceipt).toBeDefined();
    const taskId = await task("Ship billing correction");
    for (const ticket of [ordinary, promised, manual]) {
      const result = await SupportTicketRepository.updateAdmin(
        {
          feedbackImpact: TicketImpact.CRITICAL_BUG,
          feedbackTaskIds: [taskId],
          feedbackSummary: "The billing amount is right again.",
          feedbackTopUpPromised: ticket === promised,
          feedbackLegacyGrantId: ticket === manual ? manualReceipt : undefined,
        },
        { ticketId: ticket.ref },
        logger,
        t,
        answerCall(),
      );
      expect(result.success, JSON.stringify(result)).toBe(true);
    }
    const commented = await TaskCommentRepository.commentTask(
      taskId,
      { body: "Shipped.", status: ProjectTaskStatus.DONE },
      admin.user.id,
      Platform.CLI,
      logger,
      defaultLocale,
      answerCall(),
    );
    expect(commented.success).toBe(true);
    await move(taskId, ProjectTaskStatus.DONE);
    expect(await ledger(ordinary.id)).toEqual([]);
    expect(await ledger(manual.id)).toEqual([]);
    expect(await ledger(promised.id)).toEqual([
      {
        amount: 700,
        reason: CreditGrantReason.FEEDBACK,
        ticketId: promised.id,
      },
    ]);
    expect(mail).toHaveBeenCalledTimes(1);
    const detail = await SupportTicketRepository.getAdmin(
      { ticketId: ordinary.ref },
      logger,
      t,
    );
    expect(detail.success && detail.data.ticket.feedbackState).toBe(
      TicketFeedbackState.LEGACY_PAID,
    );
  });

  it("auto-resolves only stale tickets whose linked tasks all shipped", async () => {
    const done = await task("Verified support fix", ProjectTaskStatus.DONE);
    const pending = await task(
      "Support fix awaiting deploy",
      ProjectTaskStatus.WAITING_DEPLOY,
    );
    const complete = await openTicket(
      owner.user,
      `Verified support ticket. ${stamp}`,
    );
    const unfinished = await openTicket(
      owner.user,
      `Unfinished support ticket. ${stamp}`,
    );
    const lastActivityAt = new Date(
      Date.now() - (TICKET_AUTO_RESOLVE_DAYS + 1) * 86_400_000,
    );
    await db
      .update(contacts)
      .set({
        status: ContactStatus.WAITING_FOR_USER,
        lastActivityAt,
        feedbackTaskIds: [done],
      })
      .where(eq(contacts.id, complete.id));
    await db
      .update(contacts)
      .set({
        status: ContactStatus.WAITING_FOR_USER,
        lastActivityAt,
        feedbackTaskIds: [done, pending],
      })
      .where(eq(contacts.id, unfinished.id));

    const result = await SupportTicketRepository.autoResolveStale(
      { dryRun: false },
      logger,
      t,
    );
    expect(result.success).toBe(true);
    const rows = await db
      .select({ id: contacts.id, status: contacts.status })
      .from(contacts)
      .where(inArray(contacts.id, [complete.id, unfinished.id]));
    expect(rows.find(({ id }) => id === complete.id)?.status).toBe(
      ContactStatus.RESOLVED,
    );
    expect(rows.find(({ id }) => id === unfinished.id)?.status).toBe(
      ContactStatus.WAITING_FOR_USER,
    );
  });

  it("grants when already shipped tasks are linked and sends nothing for zero or unset impact", async () => {
    const mail = withMailbox();
    const work = await task("Already shipped", ProjectTaskStatus.DONE);
    const zero = await openTicket(owner.user, `Known issue. ${stamp}`);
    const unset = await openTicket(owner.user, `Unclassified issue. ${stamp}`);
    const feature = await openTicket(owner.user, `Shipped feature. ${stamp}`);
    for (const [ticket, feedbackImpact] of [
      [zero, TicketImpact.NONE],
      [unset, null],
      [feature, TicketImpact.FEATURE],
    ] as const) {
      const result = await SupportTicketRepository.updateAdmin(
        {
          feedbackImpact,
          feedbackTaskIds: [work],
          feedbackSummary: "The export is available now.",
        },
        { ticketId: ticket.ref },
        logger,
        t,
        answerCall(),
      );
      expect(result.success).toBe(true);
    }
    expect(await ledger(zero.id)).toEqual([]);
    expect(await ledger(unset.id)).toEqual([]);
    expect(await ledger(feature.id)).toEqual([
      { amount: 400, reason: CreditGrantReason.FEEDBACK, ticketId: feature.id },
    ]);
    expect(mail).toHaveBeenCalledTimes(1);
  });

  it("does not grant on the first support reply in the app or mailbox", async () => {
    withMailbox();
    const bug = await openTicket(
      owner.user,
      `Bug answered before work. ${stamp}`,
    );
    await reply(bug.ref, "Thanks, we are on it.");
    const idea = await openTicket(
      owner.user,
      `Feature request answered by mail. ${stamp}`,
      ContactSubject.FEATURE_REQUEST,
    );
    const filed = await SupportTicketRepository.recordMailboxReply(
      {
        subject: `Re: [#${idea.ref}] Feature request answered by mail`,
        to: requesterEmail,
        body: "Good idea, it is on the list.",
      },
      answerCall(),
      logger,
    );
    expect(filed).toBe(idea.ref);
    const keys = (await feedbackPacks(owner.user.id)).map(
      (pack) => pack.sessionId,
    );
    expect(keys).not.toContain(ticketFeedbackGrantKey(bug.id));
    expect(keys).not.toContain(ticketFeedbackGrantKey(idea.id));
    expect(await ledger(bug.id)).toEqual([]);
    expect(await ledger(idea.id)).toEqual([]);
  });
});
