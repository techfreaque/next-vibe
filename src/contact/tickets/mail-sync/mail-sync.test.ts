/**
 * Support ticket mail sync: integration tests (real DB, recorded raw mails
 * instead of IMAP, SMTP stubbed).
 *
 * - A reply written in a mail client (no tag, no thread) to a ticket's
 *   customer is filed as support's answer with its mailbox, the quoted
 *   history removed, and moves a new ticket to waiting for the customer.
 * - The customer's answer to that mail (thread only) is filed as theirs and
 *   reopens the ticket; one Message-ID files once across runs and mailboxes.
 * - The Sent copy of a reply written in the app links that reply instead of
 *   filing it twice.
 * - Mails before the ticket, tagged forwards to others, mails between our
 *   own mailboxes and automatic replies stay off; an old backfilled mail
 *   never moves a newer status; dry runs change nothing.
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
import { creditPacks, creditWallets } from "@/credits/db";
import { CreditGrantReason, CreditGrantSurface } from "@/credits/enum";
import { messengerEnv } from "@/messenger/env";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import { scopedTranslation as mailboxScopedTranslation } from "@/messenger/system-mailbox/i18n";
import { parseMailHeaderInfo } from "@/messenger/system-mailbox/imap-ops";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";

import { contacts } from "../../db";
import { ContactStatus, ContactSubject } from "../../enum";
import { scopedTranslation as contactScopedTranslation } from "../../i18n";
import { ContactRepository } from "../../repository";
import { formatTicketRef } from "../constants";
import { contactTicketMessages } from "../db";
import { TicketAuthorType, TicketReplyKind } from "../enum";
import {
  TICKET_FEEDBACK_CREDITS,
  TICKET_NOTE_FEEDBACK_NO_ACCOUNT,
  type TicketAnswerCall,
} from "../feedback-credits";
import { scopedTranslation } from "../i18n";
import { SupportTicketRepository } from "../repository";
import { resolveSupportMailbox, type SupportMailbox } from "./mailboxes";
import {
  defaultMailSyncDeps,
  SupportTicketMailSyncRepository,
} from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const contactT = contactScopedTranslation.scopedT(defaultLocale).t;
const stamp = Date.now();
const requesterEmail = `mail-sync-${stamp}@example.com`;

const supportMailbox: SupportMailbox = {
  address: "support@example.com",
  imap: {
    host: "imap.example.com",
    port: 993,
    secure: true,
    username: "support@example.com",
    password: "fixture",
  },
};
const opsMailbox: SupportMailbox = {
  address: "ops@example.com",
  imap: { ...supportMailbox.imap, username: "ops@example.com" },
};

let owner: TestUser;
let admin: TestUser;
const createdContactIds: string[] = [];

/** Recorded mails per mailbox address and folder. */
type FakeFolders = Record<string, { sent: Buffer[]; inbox: Buffer[] }>;

/** Serves recorded mails like the IMAP scan: server-side address filter. */
function fakeMailboxes(folders: FakeFolders): void {
  SupportTicketMailSyncRepository.deps = {
    loadMailboxes: async () => [supportMailbox, opsMailbox],
    now: () => new Date(),
    visit: async (config, options, pick, visit) => {
      const raws = folders[config.username]?.[options.folder] ?? [];
      const all = await Promise.all(
        raws.map((raw, index) =>
          parseMailHeaderInfo(index + 1, raw, new Date()),
        ),
      );
      const wantedAddresses = new Set(options.addresses);
      const headers = all.filter(
        (header) =>
          header.date.getTime() >= options.since.getTime() &&
          (options.match === "sender"
            ? header.fromAddresses
            : header.recipientAddresses
          ).some((address) => wantedAddresses.has(address)),
      );
      const picked = new Set(await pick(headers));
      for (const header of headers) {
        const raw = raws[header.uid - 1];
        if (picked.has(header.uid) && raw) {
          await visit(header, raw);
        }
      }
      return { folder: options.folder, listed: headers.length };
    },
  };
}

function rawMail(mail: {
  from: string;
  to: string;
  subject: string;
  messageId: string;
  date: Date;
  body: string;
  headers?: string[];
}): Buffer {
  return Buffer.from(
    [
      `From: ${mail.from}`,
      `To: ${mail.to}`,
      `Subject: ${mail.subject}`,
      `Message-ID: ${mail.messageId}`,
      `Date: ${mail.date.toUTCString()}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: 8bit",
      ...(mail.headers ?? []),
      "",
      mail.body,
    ].join("\r\n"),
  );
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

/** No system mailbox: every mail goes through the (stubbed) SMTP mailer. */
function withoutSystemMailbox(): void {
  vi.spyOn(SystemMailboxRepository, "getConfig").mockResolvedValue(
    fail({
      message: mailboxScopedTranslation
        .scopedT(defaultLocale)
        .t("errors.notConfigured"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    }),
  );
}

async function openTicket(
  message: string,
  options: {
    subject?: (typeof ContactSubject)[keyof typeof ContactSubject];
    guest?: boolean;
  } = {},
): Promise<{ id: string; ticketNumber: number; ref: string }> {
  const result = await ContactRepository.create(
    {
      name: "Sync Tester",
      email: requesterEmail,
      subject: options.subject ?? ContactSubject.HELP_SUPPORT,
      message,
      userId: options.guest ? null : owner.user.id,
      leadId: options.guest ? crypto.randomUUID() : owner.user.leadId,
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

async function thread(contactId: string): Promise<
  {
    authorType: string;
    authorName: string | null;
    body: string;
    sourceMessageId: string | null;
    sourceMailbox: string | null;
  }[]
> {
  return await db
    .select({
      authorType: contactTicketMessages.authorType,
      authorName: contactTicketMessages.authorName,
      body: contactTicketMessages.body,
      sourceMessageId: contactTicketMessages.sourceMessageId,
      sourceMailbox: contactTicketMessages.sourceMailbox,
    })
    .from(contactTicketMessages)
    .where(eq(contactTicketMessages.contactId, contactId))
    .orderBy(contactTicketMessages.createdAt);
}

async function statusOf(contactId: string): Promise<string | undefined> {
  const [row] = await db
    .select({ status: contacts.status })
    .from(contacts)
    .where(eq(contacts.id, contactId));
  return row?.status;
}

/** The sync runs as the support admin (the grant's actor). */
function adminCall(): TicketAnswerCall {
  return {
    user: admin.user,
    platform: Platform.CLI,
    request: undefined,
    toolExecutionContext: rootlessToolExecutionContext(),
  };
}

/** Feedback packs on the user's wallet, with the grant's ticket key. */
async function feedbackPacks(
  userId: string,
): Promise<{ amount: number; sessionId: string | null }[]> {
  return await db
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
}

/** A support reply from the mail client, in the support Sent folder. */
function mailClientReply(ref: string, name: string, body: string): Buffer {
  return rawMail({
    from: "Max <support@example.com>",
    to: requesterEmail,
    subject: `Re: [#${ref}] ${name}`,
    messageId: `<${name}-${stamp}@example.com>`,
    date: minutesFromNow(1),
    body,
  });
}

function minutesFromNow(minutes: number): Date {
  return new Date(Date.now() + minutes * 60_000);
}

describe("support mailbox env", () => {
  it("needs address and password; the host falls back to the system mailbox", () => {
    const shared = { ...messengerEnv, IMAP_USER: undefined };
    expect(resolveSupportMailbox({}, "mail.example.com", shared)).toBeNull();
    expect(
      resolveSupportMailbox(
        { SUPPORT_MAIL_ADDRESS: "Support@Example.com" },
        "mail.example.com",
        shared,
      ),
    ).toBeNull();
    expect(
      resolveSupportMailbox(
        {
          SUPPORT_MAIL_ADDRESS: "Support@Example.com",
          SUPPORT_MAIL_PASSWORD: "secret",
        },
        "mail.example.com",
        shared,
      ),
    ).toEqual({
      address: "support@example.com",
      imap: {
        host: "mail.example.com",
        port: 993,
        secure: true,
        username: "Support@Example.com",
        password: "secret",
      },
    });
  });
  it("uses the matching support IMAP login and excludes unrelated mailboxes", () => {
    const shared = {
      ...messengerEnv,
      IMAP_HOST: "inbox.example.com",
      IMAP_USER: "Support@example.com",
      IMAP_PASS: "test-password",
      IMAP_PORT: 1993,
      IMAP_SECURE: true,
    };
    expect(resolveSupportMailbox({}, undefined, shared, "other@example.com")).toBeNull();
    expect(resolveSupportMailbox({}, undefined, shared, "support@example.com")).toEqual({
      address: "support@example.com",
      imap: { host: "inbox.example.com", username: "Support@example.com",
        password: "test-password", port: 1993, secure: true },
    });
  });

});

describe("support ticket mail sync", () => {
  beforeAll(async () => {
    const [a, c] = await Promise.all([
      createTestUser(`mail-sync-owner-${stamp}@example.com`, "Sync Owner"),
      createTestUser(`mail-sync-admin-${stamp}@example.com`, "Sync Support"),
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
  });

  afterEach(() => {
    vi.restoreAllMocks();
    SupportTicketMailSyncRepository.deps = defaultMailSyncDeps;
  });

  afterAll(async () => {
    if (createdContactIds.length > 0) {
      await db.delete(contacts).where(inArray(contacts.id, createdContactIds));
    }
    await deleteTestUser(owner.user.id);
    await deleteTestUser(admin.user.id);
  });

  it("files a mail-client reply and the customer's answer to it on the ticket", async () => {
    withoutSystemMailbox();
    const smtp = stubSmtp();
    const { id, ref } = await openTicket(`Mail sync question. ${stamp}`);
    expect(await statusOf(id)).toBe(ContactStatus.NEW);

    const replyId = `<reply-${stamp}@example.com>`;
    const answerId = `<answer-${stamp}@example.com>`;
    const reply = rawMail({
      from: "Max <support@example.com>",
      to: `Sync Tester <${requesterEmail.toUpperCase()}>`,
      subject: "Re: your question",
      messageId: replyId,
      date: minutesFromNow(1),
      body: [
        "Hi, the fix is live. Try again please.",
        "",
        "On Thu, Dec 10, 2026 at 10:00 AM Sync Tester wrote:",
        "> It does not work.",
      ].join("\r\n"),
    });
    const answer = rawMail({
      from: `Sync Tester <${requesterEmail}>`,
      to: "support@example.com",
      subject: "Re: your question",
      messageId: answerId,
      date: minutesFromNow(2),
      body: "Still broken on mobile.\r\n\r\n> Hi, the fix is live.",
      headers: [`In-Reply-To: ${replyId}`, `References: ${replyId}`],
    });
    const folders: FakeFolders = {
      "support@example.com": { sent: [reply], inbox: [answer] },
      // The same answer also reached the ops mailbox (a forward/alias).
      "ops@example.com": {
        sent: [
          rawMail({
            from: "ops@example.com",
            to: "support@example.com",
            subject: `Daily report ${stamp}`,
            messageId: `<report-${stamp}@example.com>`,
            date: minutesFromNow(1),
            body: "Internal.",
          }),
        ],
        inbox: [answer],
      },
    };
    fakeMailboxes(folders);

    const dry = await SupportTicketMailSyncRepository.run(
      { dryRun: true, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(dry.success, JSON.stringify(dry)).toBe(true);
    expect(dry.success && dry.data.repliesFiled).toBe(1);
    expect(await thread(id)).toHaveLength(1);
    expect(await statusOf(id)).toBe(ContactStatus.NEW);

    const run = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(run.success, JSON.stringify(run)).toBe(true);
    // Sent is read before INBOX, so the answer's thread is already known.
    expect(run.success && run.data).toMatchObject({
      mailboxes: 2,
      repliesFiled: 1,
      answersFiled: 1,
      alreadyOnTicket: 0,
      ticketRefs: [ref],
      failedMailboxes: 0,
    });
    const messages = await thread(id);
    expect(messages.map((m) => m.authorType)).toEqual([
      TicketAuthorType.USER,
      TicketAuthorType.SUPPORT,
      TicketAuthorType.USER,
    ]);
    expect(messages[1]).toEqual({
      authorType: TicketAuthorType.SUPPORT,
      authorName: "Max",
      body: "Hi, the fix is live. Try again please.",
      sourceMessageId: replyId,
      sourceMailbox: "support@example.com",
    });
    expect(messages[2]?.body).toBe("Still broken on mobile.");
    expect(messages[2]?.sourceMailbox).toBe("support@example.com");
    // The answer is newest: the ticket is open for support again.
    expect(await statusOf(id)).toBe(ContactStatus.NEW);
    // Support got the usual notice for the customer's answer.
    expect(
      smtp.mock.calls.some(([params]) => params.subject.includes(`[#${ref}]`)),
    ).toBe(true);

    const again = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(again.success && again.data.repliesFiled).toBe(0);
    expect(again.success && again.data.answersFiled).toBe(0);
    expect(await thread(id)).toHaveLength(3);
  });

  it("links the Sent copy of an app reply instead of filing it twice", async () => {
    stubSmtp();
    vi.spyOn(SystemMailboxRepository, "getConfig").mockResolvedValue(
      success({
        accountId: null,
        address: "ops@example.com",
        fromName: "Support",
        smtp: { ...opsMailbox.imap },
        imap: opsMailbox.imap,
        rateLimitPerHour: 20,
        reportTo: null,
      }),
    );
    vi.spyOn(SystemMailboxRepository, "sendMarkdown").mockImplementation(
      async (input) =>
        success({
          messageId: `<app-${stamp}@example.com>`,
          from: "ops@example.com",
          toAddress: input.to,
          storedInSent: true,
          sentFolder: "Sent",
          sentLastHour: 1,
          rateLimitPerHour: 20,
        }),
    );
    const { id, ref } = await openTicket(`Mail sync app reply. ${stamp}`);
    const replied = await SupportTicketRepository.replyAdmin(
      {
        body: "We refunded the **double charge**. It shows in 3 days.",
        kind: TicketReplyKind.REPLY,
        skipFeedbackCredits: true,
      },
      { ticketId: ref },
      {
        user: admin.user,
        platform: Platform.CLI,
        request: undefined,
        toolExecutionContext: rootlessToolExecutionContext(),
      },
      logger,
      t,
    );
    expect(replied.success, JSON.stringify(replied)).toBe(true);
    expect(await statusOf(id)).toBe(ContactStatus.WAITING_FOR_USER);

    fakeMailboxes({
      "ops@example.com": {
        sent: [
          rawMail({
            from: "Thea <ops@example.com>",
            to: requesterEmail,
            subject: `[#${ref}] Your ticket`,
            messageId: `<app-copy-${stamp}@example.com>`,
            date: minutesFromNow(0),
            body: "Hi Sync Tester,\r\n\r\nWe refunded the double charge. It shows in 3 days.\r\n\r\n---\r\nOpen your ticket",
          }),
        ],
        inbox: [],
      },
    });
    const run = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(run.success && run.data.alreadyOnTicket).toBe(1);
    expect(run.success && run.data.repliesFiled).toBe(0);
    const messages = await thread(id);
    expect(messages).toHaveLength(2);
    expect(messages[1]?.sourceMessageId).toBe(`<app-copy-${stamp}@example.com>`);
    expect(messages[1]?.sourceMailbox).toBeNull();
  });

  it("leaves unrelated mail off and never lets an old mail move a newer status", async () => {
    withoutSystemMailbox();
    stubSmtp();
    const { id, ref } = await openTicket(`Mail sync noise. ${stamp}`);
    await db
      .update(contacts)
      .set({ status: ContactStatus.RESOLVED })
      .where(eq(contacts.id, id));

    fakeMailboxes({
      "support@example.com": {
        sent: [
          // Before the ticket existed: another conversation.
          rawMail({
            from: "support@example.com",
            to: requesterEmail,
            subject: "Welcome",
            messageId: `<before-${stamp}@example.com>`,
            date: minutesFromNow(-24 * 60),
            body: "Welcome aboard.",
          }),
          // Tagged forward to a developer, not to the customer.
          rawMail({
            from: "support@example.com",
            to: `dev-${stamp}@example.com`,
            subject: `Fwd: [#${ref}] Mail sync noise`,
            messageId: `<forward-${stamp}@example.com>`,
            date: minutesFromNow(1),
            body: "Please look at this.",
          }),
          // Vacation responder copy.
          rawMail({
            from: "support@example.com",
            to: requesterEmail,
            subject: "Out of office",
            messageId: `<ooo-${stamp}@example.com>`,
            date: minutesFromNow(1),
            body: "Back on Monday.",
            headers: ["Auto-Submitted: auto-replied"],
          }),
        ],
        inbox: [
          // New mail from the customer with no tag and no thread.
          rawMail({
            from: requesterEmail,
            to: "support@example.com",
            subject: "Another thing",
            messageId: `<new-topic-${stamp}@example.com>`,
            date: minutesFromNow(1),
            body: "Different question.",
          }),
        ],
      },
    });
    const run = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 3 },
      adminCall(),
      logger,
      t,
    );
    expect(run.success, JSON.stringify(run)).toBe(true);
    expect(run.success && run.data.repliesFiled).toBe(0);
    expect(run.success && run.data.answersFiled).toBe(0);
    expect(await thread(id)).toHaveLength(1);

    // A tagged answer of support sent before the ticket's last activity
    // (backfill): filed at its own time, the newer status stays.
    await db
      .update(contacts)
      .set({ status: ContactStatus.NEW, lastActivityAt: minutesFromNow(30) })
      .where(eq(contacts.id, id));
    fakeMailboxes({
      "support@example.com": {
        sent: [
          rawMail({
            from: "Max <support@example.com>",
            to: requesterEmail,
            subject: `Re: [#${ref}] Mail sync noise`,
            messageId: `<old-answer-${stamp}@example.com>`,
            date: minutesFromNow(10),
            body: "Answered back then.",
          }),
        ],
        inbox: [],
      },
    });
    const backfill = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 30 },
      adminCall(),
      logger,
      t,
    );
    expect(backfill.success && backfill.data.repliesFiled).toBe(1);
    expect(await thread(id)).toHaveLength(2);
    expect(await statusOf(id)).toBe(ContactStatus.NEW);

    // An old "thanks" from the customer found by a backfill is filed but
    // never reopens a ticket resolved since.
    await db
      .update(contacts)
      .set({
        status: ContactStatus.RESOLVED,
        lastActivityAt: minutesFromNow(-5 * 24 * 60),
      })
      .where(eq(contacts.id, id));
    fakeMailboxes({
      "support@example.com": {
        sent: [],
        inbox: [
          rawMail({
            from: requesterEmail,
            to: "support@example.com",
            subject: `Re: [#${ref}] Mail sync noise`,
            messageId: `<old-thanks-${stamp}@example.com>`,
            date: minutesFromNow(-3 * 24 * 60),
            body: "Thanks, works.",
          }),
        ],
      },
    });
    const thanks = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 30 },
      adminCall(),
      logger,
      t,
    );
    expect(thanks.success && thanks.data.answersFiled).toBe(1);
    expect(await thread(id)).toHaveLength(3);
    expect(await statusOf(id)).toBe(ContactStatus.RESOLVED);
  });

  it("pays a feedback ticket's credits once for a mail-client answer, never twice", async () => {
    withoutSystemMailbox();
    stubSmtp();
    const bug = await openTicket(`Mail sync bug report. ${stamp}`, {
      subject: ContactSubject.BUG_REPORT,
    });
    fakeMailboxes({
      "support@example.com": {
        sent: [mailClientReply(bug.ref, "bug", "Fixed, thanks for the report.")],
        inbox: [],
      },
    });
    const dry = await SupportTicketMailSyncRepository.run(
      { dryRun: true, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(dry.success && dry.data.feedbackCreditsGranted).toBe(0);
    expect(await feedbackPacks(owner.user.id)).toHaveLength(0);

    const run = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(run.success && run.data.feedbackCreditsGranted).toBe(1);
    const again = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(again.success && again.data.feedbackCreditsGranted).toBe(0);
    expect(await feedbackPacks(owner.user.id)).toEqual([
      {
        amount: TICKET_FEEDBACK_CREDITS,
        sessionId: `support-ticket-feedback:${bug.id}`,
      },
    ]);

    // Granted by hand after the ticket was opened: the sync skips it.
    const handled = await openTicket(`Mail sync feedback, paid by hand. ${stamp}`, {
      subject: ContactSubject.FEEDBACK,
    });
    const manual = await AdminAddCreditsRepository.addCredits(
      {
        targetUserId: owner.user.id,
        amount: TICKET_FEEDBACK_CREDITS,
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
    );
    expect(manual.success, JSON.stringify(manual)).toBe(true);

    // A guest's feature request: no account, so a note instead, once.
    const guest = await openTicket(`Mail sync guest idea. ${stamp}`, {
      subject: ContactSubject.FEATURE_REQUEST,
      guest: true,
    });
    fakeMailboxes({
      "support@example.com": {
        sent: [
          mailClientReply(handled.ref, "handled", "Thanks, noted."),
          mailClientReply(guest.ref, "guest", "Good idea, it is on the list."),
        ],
        inbox: [],
      },
    });
    for (let pass = 0; pass < 2; pass++) {
      const result = await SupportTicketMailSyncRepository.run(
        { dryRun: false, days: 2 },
        adminCall(),
        logger,
        t,
      );
      expect(result.success && result.data.feedbackCreditsGranted).toBe(0);
    }
    expect(await feedbackPacks(owner.user.id)).toHaveLength(2);
    const notes = (await thread(guest.id)).filter(
      (m) => m.authorType === TicketAuthorType.NOTE,
    );
    expect(notes.map((m) => m.body)).toEqual([TICKET_NOTE_FEEDBACK_NO_ACCOUNT]);
    expect(
      (await thread(handled.id)).some(
        (m) => m.authorType === TicketAuthorType.NOTE,
      ),
    ).toBe(false);
  });

  it("fails clearly when no support mailbox is set up", async () => {
    SupportTicketMailSyncRepository.deps = {
      ...defaultMailSyncDeps,
      loadMailboxes: async () => [],
    };
    const result = await SupportTicketMailSyncRepository.run(
      { dryRun: true, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toBe(
      t("mailSync.errors.notConfigured"),
    );
  });
});
