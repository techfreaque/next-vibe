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

import { readFile } from "node:fs/promises";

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

import { creditPacks, creditWallets } from "@/credits/db";
import { CreditGrantReason } from "@/credits/enum";
import { lifecycleEnrollments } from "@/leads/lifecycle/db";
import {
  LifecycleEnrollmentStatus,
  LifecycleExitReason,
  LifecycleJourney,
} from "@/leads/lifecycle/enum";
import { messengerEnv } from "@/messenger/env";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import { scopedTranslation as mailboxScopedTranslation } from "@/messenger/system-mailbox/i18n";
import { parseMailHeaderInfo } from "@/messenger/system-mailbox/imap-ops";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import { OTHER_SITE_MAILS } from "@/generated/site/pages";

import { contacts } from "../../db";
import { ContactStatus, ContactSubject } from "../../enum";
import { scopedTranslation as contactScopedTranslation } from "../../i18n";
import { ContactRepository } from "../../repository";
import { formatTicketRef } from "../constants";
import { contactTicketMessages } from "../db";
import { staffNotifications } from "../staff-notifications/db";
import { TicketAuthorType, TicketReplyKind } from "../enum";
import type { TicketAnswerCall } from "../feedback-credits";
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
function fakeMailboxes(folders: FakeFolders, options: { intake?: boolean; now?: Date } = {}): void {
  SupportTicketMailSyncRepository.deps = {
    loadMailboxes: async () => [{ ...supportMailbox, acceptsNewTickets: options.intake }, opsMailbox],
    now: () => options.now ?? new Date(),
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
          (options.match === "all" || (options.match === "sender"
            ? header.fromAddresses
            : header.recipientAddresses
          ).some((address) => wantedAddresses.has(address))),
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
      acceptsNewTickets: true,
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
    expect(
      resolveSupportMailbox({}, undefined, shared, "other@example.com"),
    ).toBeNull();
    expect(
      resolveSupportMailbox({}, undefined, shared, "support@example.com"),
    ).toEqual({
      address: "support@example.com",
      acceptsNewTickets: true,
      imap: {
        host: "inbox.example.com",
        username: "Support@example.com",
        password: "test-password",
        port: 1993,
        secure: true,
      },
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

    const sentBeforeIntake = smtp.mock.calls.length;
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
    const notices = await db.select({ state: staffNotifications.state }).from(staffNotifications)
      .innerJoin(contactTicketMessages, eq(contactTicketMessages.id, staffNotifications.ticketMessageId))
      .where(eq(contactTicketMessages.contactId, id));
    expect(notices).toHaveLength(2);
    expect(notices.every(({ state }) => state === "queued")).toBe(true);
    expect(smtp.mock.calls).toHaveLength(sentBeforeIntake);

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
          waiting: false,
        }),
    );
    const { id, ref } = await openTicket(`Mail sync app reply. ${stamp}`);
    const replied = await SupportTicketRepository.replyAdmin(
      {
        body: "We refunded the **double charge**. It shows in 3 days.",
        kind: TicketReplyKind.REPLY,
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
    expect(messages[1]?.sourceMessageId).toBe(
      `<app-copy-${stamp}@example.com>`,
    );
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

  it("files the first answer from a mail client without granting feedback credits", async () => {
    withoutSystemMailbox();
    stubSmtp();
    const bug = await openTicket(`Mail sync bug report. ${stamp}`, {
      subject: ContactSubject.BUG_REPORT,
    });
    fakeMailboxes({
      "support@example.com": {
        sent: [
          mailClientReply(bug.ref, "bug", "Fixed, thanks for the report."),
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
    expect(run.success && run.data.repliesFiled).toBe(1);
    expect(await thread(bug.id)).toHaveLength(2);
    expect(await feedbackPacks(owner.user.id)).toHaveLength(0);
  });

  it("opens a ticket from a new sender, deduplicates both forward formats and files Sent", async () => {
    withoutSystemMailbox();
    stubSmtp();
    const [inline, attached] = await Promise.all(
      ["forward-inline", "forward-attached"].map((name) =>
        readFile(new URL(`../../../messenger/system-mailbox/fixtures/${name}.eml`, import.meta.url), "utf8"),
      ),
    );
    const email = `mail-new-${stamp}@example.com`;
    const original = rawMail({
      from: `Customer <${email}>`,
      to: "support@example.com",
      subject: "Account question",
      messageId: "<original-inline@example.com>",
      date: new Date("2026-12-17T18:01:00Z"),
      body: "Can you help me with my account?",
    });
    const firstForward = Buffer.from(
      (inline ?? "").replaceAll("customer@example.com", email)
        .replace("Message-ID: <original-inline@example.com>\n", ""),
    );
    const secondForward = Buffer.from((attached ?? "").replaceAll("customer@example.com", email));
    const reply = rawMail({
      from: "ops@example.com",
      to: email,
      subject: "Re: Correction",
      messageId: "<replied@example.com>",
      date: new Date("2026-12-17T18:42:00Z"),
      headers: ["In-Reply-To: <original-attached@example.com>"],
      body: "Thanks for clarifying.",
    });
    fakeMailboxes({
      "support@example.com": { sent: [], inbox: [original] },
      "ops@example.com": { sent: [reply], inbox: [firstForward, secondForward] },
    }, { intake: true, now: new Date("2026-12-17T19:00:00Z") });
    const [preview, run] = [
      await SupportTicketMailSyncRepository.run({ days: 2, dryRun: true, customer: email }, adminCall(), logger, t),
      await SupportTicketMailSyncRepository.run({ days: 2, dryRun: false, customer: email }, adminCall(), logger, t),
    ];
    expect(preview.success).toBe(true);
    const tickets = await db.select().from(contacts).where(eq(contacts.email, email));
    createdContactIds.push(...tickets.map(({ id }) => id));
    expect(run.success && run.data).toMatchObject({ answersFiled: 2, repliesFiled: 1 });
    expect(tickets).toHaveLength(1);
    const ticket = tickets[0];
    if (!ticket) {
      return;
    }
    expect(ticket.status).toBe(ContactStatus.WAITING_FOR_USER);
    expect((await thread(ticket.id)).map(({ sourceMessageId }) => sourceMessageId)).toEqual([
      "<original-inline@example.com>",
      "<original-attached@example.com>",
      "<replied@example.com>",
    ]);
    const smtp = stubSmtp();
    const duplicate = await SupportTicketRepository.replyAdmin(
      { kind: TicketReplyKind.REPLY, body: "I can help with that." },
      { ticketId: formatTicketRef(ticket.ticketNumber) },
      adminCall(),
      logger,
      t,
    );
    expect(duplicate).toMatchObject({ success: false, errorType: { errorCode: 409 } });
    expect(smtp).not.toHaveBeenCalled();
    const adminReply = await SupportTicketRepository.replyAdmin(
      {
        kind: TicketReplyKind.REPLY,
        body: "I can help with that.",
        allowSecondReply: true,
        secondReplyReason: "Adding help after the earlier clarification",
      },
      { ticketId: formatTicketRef(ticket.ticketNumber) },
      adminCall(),
      logger,
      t,
    );
    expect(adminReply.success).toBe(true);
    expect(smtp.mock.calls.at(-1)?.[0]).toMatchObject({
      to: email,
      reply: {
        messageId: "<original-attached@example.com>",
        references: ["<original-attached@example.com>"],
      },
    });
    const again = await SupportTicketMailSyncRepository.run({ days: 2, dryRun: false, customer: email }, adminCall(), logger, t);
    expect(again.success && again.data).toMatchObject({ answersFiled: 0, repliesFiled: 0 });
  });

  it("reads a mail that concerns no ticket once, and one a later ticket can claim again", async () => {
    withoutSystemMailbox();
    stubSmtp();
    const automatic = rawMail({
      from: "support@example.com",
      to: "support@example.com",
      subject: "Alert",
      messageId: `<alert-${stamp}@example.com>`,
      date: minutesFromNow(1),
      headers: ["Auto-Submitted: auto-generated"],
      body: "An alert of the app.",
    });
    const laterTitle = `Mail sync later ticket. ${stamp}`;
    const reply = rawMail({
      from: "Max <support@example.com>",
      to: requesterEmail,
      subject: `Re: ${laterTitle}`,
      messageId: `<before-its-ticket-${stamp}@example.com>`,
      date: minutesFromNow(1),
      body: "Written before the ticket.",
    });
    fakeMailboxes({ "support@example.com": { sent: [], inbox: [automatic] } }, { intake: true });
    const { deps } = SupportTicketMailSyncRepository;
    const read: string[] = [];
    SupportTicketMailSyncRepository.deps = {
      ...deps,
      memory: new Map(),
      visit: (config, options, pick, visit) => {
        if (options.folder === "sent" && config.username === "support@example.com") {
          return parseMailHeaderInfo(1, reply, new Date()).then(async (header) => {
            if ((await pick([header])).includes(1)) {
              await visit(header, reply);
            }
            return { folder: "Sent", listed: 1 };
          });
        }
        return deps.visit(config, options, pick, async (header, raw) => {
          read.push(header.subject);
          await visit(header, raw);
        });
      },
    };
    const sync = async (): Promise<number> => {
      const result = await SupportTicketMailSyncRepository.run(
        { dryRun: false, days: 2 },
        adminCall(),
        logger,
        t,
      );
      expect(result.success, JSON.stringify(result)).toBe(true);
      return result.success ? result.data.repliesFiled : -1;
    };
    // Two open tickets of this customer: neither title fits the reply.
    await openTicket(`Mail sync first ticket. ${stamp}`);
    await openTicket(`Mail sync second ticket. ${stamp}`);
    expect(await sync()).toBe(0);
    expect(read).toEqual(["Alert"]);
    await openTicket(laterTitle);
    expect(await sync()).toBe(1);
    expect(await sync()).toBe(0);
    expect(read).toEqual(["Alert"]);
  });

  it("yields to the event loop and chunks SQL lookups across large header batches", async () => {
    withoutSystemMailbox();
    stubSmtp();
    const { id, ref } = await openTicket(`Mail sync large batch. ${stamp}`);
    const noiseCount = 220;
    const matchId = `<batch-match-${stamp}@example.com>`;
    const matchRaw = mailClientReply(
      ref,
      "batch-match",
      "Reply at the end of a large mailbox batch.",
    );
    const headers: Awaited<ReturnType<typeof parseMailHeaderInfo>>[] = [];
    for (let i = 0; i < noiseCount; i++) {
      headers.push({
        uid: i + 1,
        messageId: `<noise-${i}-${stamp}@example.com>`,
        references: [`<ref-${i}-${stamp}@example.com>`],
        fromName: null,
        fromAddresses: ["newsletter@other.example.com"],
        recipientAddresses: ["other@other.example.com"],
        subject: `Newsletter ${i}`,
        date: minutesFromNow(1),
      });
    }
    headers.push({
      uid: noiseCount + 1,
      messageId: matchId,
      references: [],
      fromName: "Max",
      fromAddresses: ["support@example.com"],
      recipientAddresses: [requesterEmail],
      subject: `Re: [#${ref}] batch-match`,
      date: minutesFromNow(1),
    });

    let macrotaskTicksDuringPick = 0;
    SupportTicketMailSyncRepository.deps = {
      loadMailboxes: async () => [supportMailbox],
      now: () => new Date(),
      visit: async (_config, options, pick, visit) => {
        if (options.folder !== "sent") {
          return { folder: options.folder, listed: 0 };
        }
        let picking = true;
        const scheduleTick = (): void => {
          if (!picking) {
            return;
          }
          setImmediate(() => {
            if (picking) {
              macrotaskTicksDuringPick += 1;
              scheduleTick();
            }
          });
        };
        scheduleTick();
        const pickedUids = await pick(headers);
        picking = false;
        const pickedSet = new Set(pickedUids);
        const matchedHeader = headers.at(-1);
        if (matchedHeader && pickedSet.has(matchedHeader.uid)) {
          await visit(matchedHeader, matchRaw);
        }
        return { folder: options.folder, listed: headers.length };
      },
    };

    const first = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(first.success, JSON.stringify(first)).toBe(true);
    expect(first.success && first.data.repliesFiled).toBe(1);
    expect(macrotaskTicksDuringPick).toBeGreaterThanOrEqual(4);
    const messages = await thread(id);
    expect(messages).toHaveLength(2);
    expect(messages[1]?.body).toBe(
      "Reply at the end of a large mailbox batch.",
    );

    const second = await SupportTicketMailSyncRepository.run(
      { dryRun: false, days: 2 },
      adminCall(),
      logger,
      t,
    );
    expect(second.success, JSON.stringify(second)).toBe(true);
    expect(second.success && second.data.repliesFiled).toBe(0);
    expect(await thread(id)).toHaveLength(2);
  });

  it("opts senders out on inbound unsubscribe replies without opening a ticket, and leaves billing inquiries as tickets", async () => {
    withoutSystemMailbox();
    stubSmtp();
    const unsubEmail = `unsub-reply-${stamp}@example.invalid`;
    const billingEmail = `billing-reply-${stamp}@example.invalid`;
    try {
      await db.insert(newsletterSubscriptions).values({
        email: unsubEmail,
        status: NewsletterSubscriptionStatus.SUBSCRIBED,
        marketingConsent: true,
        subscriptionDate: new Date(),
        source: "website",
      });
      await db.insert(lifecycleEnrollments).values({
        email: unsubEmail,
        journey: LifecycleJourney.UNPAID_SIGNUP,
        locale: defaultLocale,
        nextDueAt: new Date(Date.now() + 3_600_000),
      });

      const unsubReply = rawMail({
        from: unsubEmail,
        to: "support@example.com",
        subject: "Re: You're in. unbottled.ai is ready for you",
        messageId: `<unsub-reply-${stamp}@example.invalid>`,
        date: minutesFromNow(1),
        body: "Unsubscribe\n\nOn Tue, 22 Dec 2026, 22:52 Unbottled.ai <hi@unbottled.ai> wrote:\n> Hey, your account is ready.",
      });
      const billingInquiry = rawMail({
        from: billingEmail,
        to: "support@example.com",
        subject: "Re: Your subscription",
        messageId: `<billing-reply-${stamp}@example.invalid>`,
        date: minutesFromNow(2),
        body: "Please unsubscribe me from my Pro plan and refund my payment.",
      });
      fakeMailboxes(
        {
          "support@example.com": {
            sent: [],
            inbox: [unsubReply, billingInquiry],
          },
        },
        { intake: true },
      );

      const dry = await SupportTicketMailSyncRepository.run(
        { days: 2, dryRun: true },
        adminCall(),
        logger,
        t,
      );
      expect(dry.success, JSON.stringify(dry)).toBe(true);
      expect(dry.success && dry.data).toMatchObject({
        unsubscribed: 1,
        answersFiled: 1,
      });

      const [subAfterDry] = await db
        .select()
        .from(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.email, unsubEmail));
      expect(subAfterDry?.status).toBe(NewsletterSubscriptionStatus.SUBSCRIBED);

      const run = await SupportTicketMailSyncRepository.run(
        { days: 2, dryRun: false },
        adminCall(),
        logger,
        t,
      );
      expect(run.success, JSON.stringify(run)).toBe(true);
      expect(run.success && run.data).toMatchObject({
        unsubscribed: 1,
        answersFiled: 1,
      });

      const [subAfterRun] = await db
        .select()
        .from(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.email, unsubEmail));
      expect(subAfterRun?.status).toBe(
        NewsletterSubscriptionStatus.UNSUBSCRIBED,
      );
      expect(subAfterRun?.marketingConsent).toBe(false);

      const [enrollmentAfterRun] = await db
        .select()
        .from(lifecycleEnrollments)
        .where(eq(lifecycleEnrollments.email, unsubEmail));
      expect(enrollmentAfterRun?.status).toBe(LifecycleEnrollmentStatus.EXITED);
      expect(enrollmentAfterRun?.exitReason).toBe(
        LifecycleExitReason.UNSUBSCRIBED,
      );

      const unsubTickets = await db
        .select()
        .from(contacts)
        .where(eq(contacts.email, unsubEmail));
      expect(unsubTickets).toHaveLength(0);

      const billingTickets = await db
        .select()
        .from(contacts)
        .where(eq(contacts.email, billingEmail));
      createdContactIds.push(...billingTickets.map(({ id }) => id));
      expect(billingTickets).toHaveLength(1);

      const again = await SupportTicketMailSyncRepository.run(
        { days: 2, dryRun: false },
        adminCall(),
        logger,
        t,
      );
      expect(again.success, JSON.stringify(again)).toBe(true);
      expect(again.success && again.data).toMatchObject({
        unsubscribed: 0,
        answersFiled: 0,
      });
    } finally {
      await db
        .delete(lifecycleEnrollments)
        .where(eq(lifecycleEnrollments.email, unsubEmail));
      await db
        .delete(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.email, unsubEmail));
    }
  });

  it("opens no ticket for a copied mail to another site", async () => {
    const [otherSite] = OTHER_SITE_MAILS;
    expect(otherSite).toBeDefined();
    const mailTo = (to: string, name: string): Buffer =>
      rawMail({
        from: `${name}-${stamp}@example.com`,
        to,
        subject: "A question",
        messageId: `<${name}-${stamp}@example.com>`,
        date: new Date(),
        body: "What does it cost?",
      });
    fakeMailboxes(
      {
        "support@example.com": {
          sent: [],
          inbox: [
            mailTo(otherSite ?? "", "other-site"),
            mailTo(`${otherSite}, support@example.com`, "both-sites"),
          ],
        },
      },
      { intake: true },
    );
    const result = await SupportTicketMailSyncRepository.run(
      { days: 2, dryRun: false },
      adminCall(),
      logger,
      t,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    const opened = await db
      .select({ id: contacts.id, email: contacts.email })
      .from(contacts)
      .where(
        inArray(contacts.email, [
          `other-site-${stamp}@example.com`,
          `both-sites-${stamp}@example.com`,
        ]),
      );
    createdContactIds.push(...opened.map(({ id }) => id));
    expect(opened.map(({ email }) => email)).toEqual([
      `both-sites-${stamp}@example.com`,
    ]);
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
