import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { CONTACT_NOTIFICATION_RECIPIENTS } from "../../constants";
import { MessageStatus } from "@/messenger/messages/enum";
import { classifySmtpSubmissionError } from "@/messenger/providers/email/smtp-client/submission";
import { PLATFORM_SENDER } from "@/messenger/system-mailbox/platform-send";
import { drizzle } from "drizzle-orm/pglite";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as databaseModule from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { parseMailHeaderInfo } from "@/messenger/system-mailbox/imap-ops";

import { contacts } from "../../db";
import { ContactStatus, ContactSubject } from "../../enum";
import { formatTicketRef, formatTicketSubjectTag } from "../constants";
import { contactTicketMessages } from "../db";
import { TicketAuthorType, TicketCategory } from "../enum";
import type { TicketAnswerCall } from "../feedback-credits";
import { scopedTranslation } from "../i18n";
import {
  staffNotificationEvents,
  staffNotifications,
} from "../staff-notifications/db";

const pg = new PGlite();
const db = drizzle(pg);
const database = { ...databaseModule };
mock.module("next-vibe/database", () => ({ ...database, db, isPglite: true }));
let SupportTicketMailSyncRepository: typeof import("./repository").SupportTicketMailSyncRepository;
let intake: typeof import("../mail-intake/repository");
let outbox: typeof import("../staff-notifications/repository");

const customer = "customer@example.com";
const otherCustomer = "other@example.com";
const support = "support@example.com";
const internal = "ops@example.com";
const now = new Date("2026-12-12T12:00:00Z");
const mailDate = new Date("2026-12-11T12:00:00Z");
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const call: TicketAnswerCall = {
  user: {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.ADMIN],
  },
  platform: Platform.CLI,
  request: undefined,
  toolExecutionContext: rootlessToolExecutionContext(),
};

beforeAll(async () => {
  ({ SupportTicketMailSyncRepository } = await import("./repository"));
  intake = await import("../mail-intake/repository");
  outbox = await import("../staff-notifications/repository");
  await pg.exec(`
    ${looseTable(users)}
    CREATE TABLE contact (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ticket_number serial UNIQUE,
      name text, email text, company text, subject text, message text, priority text,
      status text, category text, user_id uuid, lead_id uuid, assigned_to_user_id uuid,
      locale text, page text, created_at timestamp, updated_at timestamp,
      last_activity_at timestamp,
      feedback_impact text, feedback_task_ids uuid[] NOT NULL DEFAULT '{}',
      feedback_summary text, feedback_top_up_promised boolean NOT NULL DEFAULT false,
      feedback_legacy_grant_id uuid
    );
    CREATE TABLE contact_ticket_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contact_id uuid REFERENCES contact(id) ON DELETE CASCADE,
      author_type text, author_user_id uuid, author_name text, body text,
      email_delivered boolean, source_message_id text UNIQUE, source_mailbox text,
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE emails (
      message_id text, recipient_email text, sender_email text, uid int,
      sent_at timestamp, status text, metadata json
    );
  `);
  await applyTestMigrations(pg, "20261221133044_skinny_ozymandias");
});
beforeEach(() =>
  pg.exec("TRUNCATE contact, users, emails RESTART IDENTITY CASCADE"),
);
afterAll(() => pg.close());

async function ticket(
  title: string,
  address = customer,
  minutesBeforeMail = 60,
) {
  const createdAt = new Date(mailDate.getTime() - minutesBeforeMail * 60_000);
  const [row] = await db
    .insert(contacts)
    .values({
      name: "Customer fixture",
      email: address,
      message: title,
      subject: ContactSubject.HELP_SUPPORT,
      category: TicketCategory.QUESTION,
      status: ContactStatus.NEW,
      createdAt,
      updatedAt: createdAt,
      lastActivityAt: createdAt,
    })
    .returning();
  return row;
}

interface MailFixture {
  id: string;
  subject: string;
  to?: string;
  from?: string;
  cc?: string;
  refs?: readonly string[];
}

function messageId(id: string): string {
  return `<${id}@example.com>`;
}

function rawMail(mail: MailFixture): Buffer {
  return Buffer.from(
    [
      `From: ${mail.from ?? support}`,
      `To: ${mail.to ?? customer}`,
      ...(mail.cc ? [`Cc: ${mail.cc}`] : []),
      `Subject: ${mail.subject}`,
      `Message-ID: ${messageId(mail.id)}`,
      ...(mail.refs
        ? [`References: ${mail.refs.map(messageId).join(" ")}`]
        : []),
      `Date: ${mailDate.toUTCString()}`,
      "Content-Type: text/plain; charset=utf-8",
      "",
      `Reply body for ${mail.id}.`,
    ].join("\r\n"),
  );
}

async function linkThread(contactId: string, id: string): Promise<void> {
  await db.insert(contactTicketMessages).values({
    contactId,
    authorType: TicketAuthorType.SUPPORT,
    sourceMessageId: messageId(id),
    body: "Prior reply.",
  });
}

async function sync(
  sent: MailFixture[],
  inbox: MailFixture[] = [],
  reviewedMatches?: string,
  options: { now?: Date; acceptsNewTickets?: boolean; dryRun?: boolean } = {},
) {
  const imap = {
    host: "imap.example.com",
    port: 993,
    secure: true,
    username: support,
    password: "fixture",
  };
  const downloaded: string[] = [];
  SupportTicketMailSyncRepository.deps = {
    loadMailboxes: async () => [
      { address: support, imap, acceptsNewTickets: options.acceptsNewTickets },
      { address: internal, imap: { ...imap, username: internal } },
    ],
    now: () => options.now ?? now,
    visit: async (config, options, pick, visit) => {
      const mails =
        config.username === support
          ? options.folder === "sent"
            ? sent
            : inbox
          : [];
      const raws = mails.map(rawMail);
      const addresses = new Set(options.addresses);
      const headers = (
        await Promise.all(
          raws.map((raw, index) =>
            parseMailHeaderInfo(index + 1, raw, mailDate),
          ),
        )
      ).filter(
        (header) =>
          options.match === "all" ||
          (options.match === "recipient"
            ? header.recipientAddresses
            : header.fromAddresses
          ).some((address) => addresses.has(address)),
      );
      const selected = new Set(await pick(headers));
      for (const header of headers) {
        const raw = raws[header.uid - 1];
        if (selected.has(header.uid) && raw) {
          downloaded.push(header.messageId);
          await visit(header, raw);
        }
      }
      return { folder: options.folder, listed: headers.length };
    },
  };
  const result = await SupportTicketMailSyncRepository.run(
    { dryRun: options.dryRun ?? false, days: 2, reviewedMatches },
    call,
    logger,
    t,
  );
  expect(result.success).toBe(true);
  return { data: result.success ? result.data : undefined, downloaded };
}

async function filedOn(id: string) {
  const [row] = await db
    .select({ contactId: contactTicketMessages.contactId })
    .from(contactTicketMessages)
    .where(eq(contactTicketMessages.sourceMessageId, messageId(id)));
  return row?.contactId;
}

it("files only reviewed message and ticket pairs in a backfill", async () => {
  const issue = await ticket("Payment question");
  const ref = formatTicketRef(issue.ticketNumber);
  const reviewedMatches = [
    `${ref} ${messageId("reviewed")}`,
    `T-${issue.ticketNumber + 1} ${messageId("changed-match")}`,
  ].join("\n");

  const result = await sync(
    [
      { id: "reviewed", subject: "Re: Payment question" },
      { id: "changed-match", subject: "Re: Payment question" },
      { id: "unreviewed", subject: "Unrelated product update" },
    ],
    [],
    reviewedMatches,
  );

  expect(result.data).toMatchObject({ listed: 3, repliesFiled: 1 });
  expect(result.downloaded).toEqual([messageId("reviewed")]);
  expect(await filedOn("reviewed")).toBe(issue.id);
  expect(await filedOn("changed-match")).toBeUndefined();
  expect(await filedOn("unreviewed")).toBeUndefined();
});

it("matches an older open ticket by normalized title when the mail thread is unknown", async () => {
  const issue = await ticket("\n  Missing   invoice download\nMore detail.");
  const newer = await ticket("Cannot sign in", customer, 30);
  const sent = [
    {
      id: "subject-match",
      subject: "Re: AW: Missing invoice DOWNLOAD",
      to: customer.toUpperCase(),
      cc: internal,
      refs: ["untracked-thread"],
    },
  ];
  expect((await sync(sent)).data?.ticketRefs).toEqual([
    formatTicketRef(issue.ticketNumber),
  ]);
  expect(await filedOn("subject-match")).toBe(issue.id);
  const [changed] = await db
    .select()
    .from(contacts)
    .where(eq(contacts.id, issue.id));
  const [unchanged] = await db
    .select()
    .from(contacts)
    .where(eq(contacts.id, newer.id));
  expect(changed?.status).toBe(ContactStatus.WAITING_FOR_USER);
  expect(unchanged?.status).toBe(ContactStatus.NEW);
  expect((await sync(sent)).downloaded).toEqual([]);
});

it("leaves unrecognized or duplicate titles off when the customer has several eligible tickets", async () => {
  await ticket("Invoice missing");
  await ticket("Invoice missing", customer, 30);
  const result = await sync([
    { id: "duplicate-title", subject: "Re: Invoice missing" },
    { id: "unknown-subject", subject: "Another issue", refs: ["unknown"] },
  ]);
  expect(result.data).toMatchObject({ listed: 2, repliesFiled: 0 });
  expect(result.downloaded).toEqual([]);
});

it("keeps multi-customer and unknown-recipient mail off even with explicit matching evidence", async () => {
  const issue = await ticket("Invoice missing");
  await ticket("Password help", otherCustomer);
  await linkThread(issue.id, "known-thread");
  const tag = formatTicketSubjectTag(issue.ticketNumber);
  const result = await sync([
    {
      id: "two-customers",
      to: `${customer}, ${otherCustomer}`,
      subject: "Invoice missing",
    },
    {
      id: "unknown-cc",
      cc: "outsider@example.com",
      subject: `Re: ${tag} Invoice missing`,
    },
    {
      id: "thread-mixed",
      cc: otherCustomer,
      subject: "Invoice missing",
      refs: ["known-thread"],
    },
  ]);
  expect(result.data).toMatchObject({ listed: 3, repliesFiled: 0 });
  expect(result.downloaded).toEqual([]);
});

it("uses consistent references and tags and skips conflicting or foreign evidence", async () => {
  const invoice = await ticket("Invoice missing");
  const login = await ticket("Cannot sign in", customer, 30);
  const foreign = await ticket("Other customer issue", otherCustomer);
  await linkThread(invoice.id, "invoice-thread");
  await linkThread(login.id, "login-thread");
  await linkThread(foreign.id, "foreign-thread");
  const tag = formatTicketSubjectTag(invoice.ticketNumber);
  const secondTag = formatTicketSubjectTag(login.ticketNumber);
  const { data, downloaded } = await sync([
    {
      id: "consistent-tag",
      subject: `Re: ${tag} Old subject`,
      refs: ["invoice-thread"],
    },
    {
      id: "consistent-thread",
      subject: "Invoice missing",
      refs: ["login-thread"],
    },
    { id: "multiple-tags", subject: `Re: ${tag} ${secondTag}` },
    {
      id: "conflicting-tag",
      subject: `Re: ${tag} Invoice missing`,
      refs: ["login-thread"],
    },
    {
      id: "mixed-thread",
      subject: "Invoice missing",
      refs: ["invoice-thread", "login-thread"],
    },
    {
      id: "wrong-customer",
      subject: "Invoice missing",
      refs: ["foreign-thread"],
    },
  ]);
  expect(data?.repliesFiled).toBe(2);
  expect(downloaded).toEqual([
    messageId("consistent-tag"),
    messageId("consistent-thread"),
  ]);
  expect(await filedOn("consistent-tag")).toBe(invoice.id);
  expect(await filedOn("consistent-thread")).toBe(login.id);
});

it("files a reply whose tag was typed without the # sign", async () => {
  const invoice = await ticket("Invoice missing");
  const login = await ticket("Cannot sign in", customer, 30);
  const foreign = await ticket("Other customer issue", otherCustomer);
  const typed = (ticketNumber: number): string =>
    `[${formatTicketRef(ticketNumber)}]`;
  const { data } = await sync([
    { id: "typed-tag", subject: `${typed(invoice.ticketNumber)} Fixed` },
    {
      id: "typed-two-tags",
      subject: `${typed(invoice.ticketNumber)} ${typed(login.ticketNumber)}`,
    },
    { id: "typed-foreign", subject: `${typed(foreign.ticketNumber)} Fixed` },
  ]);
  expect(data).toMatchObject({ listed: 3, repliesFiled: 1 });
  expect(await filedOn("typed-tag")).toBe(invoice.id);
});

it("keeps the single-ticket fallback for requester and account addresses and only files linked inbound mail", async () => {
  const issue = await ticket("Question from the support form");
  const userId = crypto.randomUUID();
  await pg.query("INSERT INTO users (id, email) VALUES ($1, $2)", [
    userId,
    "account@example.com",
  ]);
  await db.update(contacts).set({ userId }).where(eq(contacts.id, issue.id));
  const { data, downloaded } = await sync(
    [
      {
        id: "only-ticket",
        subject: "A reply",
        to: customer,
        cc: "account@example.com",
        refs: ["unknown"],
      },
    ],
    [
      {
        id: "new-topic",
        subject: "Question from the support form",
        from: customer,
        to: support,
      },
      {
        id: "inbound-reply",
        subject: "A reply",
        from: customer,
        to: support,
        refs: ["only-ticket"],
      },
    ],
  );
  expect(data).toMatchObject({ repliesFiled: 1, answersFiled: 1 });
  expect(downloaded).toEqual([
    messageId("only-ticket"),
    messageId("inbound-reply"),
  ]);
  expect(await filedOn("only-ticket")).toBe(issue.id);
  expect(await filedOn("inbound-reply")).toBe(issue.id);
});

it("keeps the existing sent-date and closed-ticket grace rules when deciding whether fallback is unique", async () => {
  const resolved = await ticket("A resolved issue", customer, 20 * 24 * 60);
  await db
    .update(contacts)
    .set({ status: ContactStatus.RESOLVED })
    .where(eq(contacts.id, resolved.id));
  const open = await ticket("The one eligible issue");
  await ticket("A ticket opened after the mail", customer, -30);
  const { data } = await sync([
    { id: "eligible-at-send-time", subject: "Reply from support" },
  ]);
  expect(data?.ticketRefs).toEqual([formatTicketRef(open.ticketNumber)]);
  expect(await filedOn("eligible-at-send-time")).toBe(open.id);
});

const recent = { now: new Date(mailDate.getTime() + 60_000) };

async function taggedIntake(mail: MailFixture, dryRun = false) {
  const connection = {
    host: "localhost",
    port: 1,
    secure: false,
    username: support,
    password: "fixture",
  };
  const seen: boolean[] = [];
  intake.SupportTicketMailIntakeRepository.deps = {
    loadConfig: async () => ({
      accountId: null,
      address: support,
      fromName: "Fixture",
      smtp: connection,
      imap: connection,
      rateLimitPerHour: 1,
      reportTo: null,
    }),
    visit: async (_config, _options, visit) => {
      seen.push((await visit(rawMail(mail))).markSeen);
      return 1;
    },
  };
  try {
    return {
      result: await intake.SupportTicketMailIntakeRepository.run(
        { dryRun, limit: 1 },
        call.user,
        logger,
        t,
      ),
      seen,
    };
  } finally {
    intake.SupportTicketMailIntakeRepository.deps =
      intake.defaultMailIntakeDeps;
  }
}

it.each(["tagged intake", "existing-ticket sync", "first-contact sync"])(
  "queues each recipient once across duplicate replays after %s",
  async (path) => {
    const firstContact = path === "first-contact sync";
    const issue = firstContact
      ? undefined
      : await ticket("Delivery disposition fixture");
    const mail = {
      id: "disposition",
      subject: issue
        ? formatTicketSubjectTag(issue.ticketNumber)
        : "Opening request",
      from: customer,
      to: support,
    };
    const syncOptions = { ...recent, acceptsNewTickets: firstContact };
    if (path === "tagged intake") {
      expect((await taggedIntake(mail, true)).seen).toEqual([false]);
      expect(await db.select().from(staffNotifications)).toHaveLength(0);
      expect((await taggedIntake(mail)).seen).toEqual([true]);
    } else {
      expect(
        (await sync([], [mail], undefined, { ...syncOptions, dryRun: true }))
          .data?.answersFiled,
      ).toBe(1);
      expect(await db.select().from(staffNotifications)).toHaveLength(0);
      expect(
        (await sync([], [mail], undefined, syncOptions)).data?.answersFiled,
      ).toBe(1);
    }
    const filedTicket = await filedOn(mail.id);
    expect(typeof filedTicket).toBe("string");
    if (issue) {
      expect(filedTicket).toBe(issue.id);
      expect((await taggedIntake(mail)).seen).toEqual([true]);
    }
    expect((await sync([], [mail], undefined, syncOptions)).downloaded).toEqual(
      [],
    );
    const notifications = await db.select().from(staffNotifications);
    expect(notifications.map(({ recipient }) => recipient).sort()).toEqual(
      [...CONTACT_NOTIFICATION_RECIPIENTS].sort(),
    );
    expect(new Set(notifications.map(({ messageId: id }) => id)).size).toBe(
      notifications.length,
    );
    expect(notifications.every(({ state }) => state === "queued")).toBe(true);
  },
);

it("rolls filing and ticket status back when enqueue fails and leaves IMAP unread", async () => {
  const issue = await ticket("Rollback fixture");
  await db
    .update(contacts)
    .set({ status: ContactStatus.WAITING_FOR_USER })
    .where(eq(contacts.id, issue.id));
  const mail = {
    id: "queue-rollback",
    subject: formatTicketSubjectTag(issue.ticketNumber),
    from: customer,
    to: support,
  };
  await pg.exec(
    "ALTER TABLE contact_staff_notifications ADD CONSTRAINT fixture_refusal CHECK (false)",
  );
  try {
    const { result, seen } = await taggedIntake(mail);
    expect(result.success).toBe(false);
    expect(seen).toEqual([false]);
    expect(await filedOn(mail.id)).toBeUndefined();
    const [current] = await db
      .select()
      .from(contacts)
      .where(eq(contacts.id, issue.id));
    expect(current?.status).toBe(ContactStatus.WAITING_FOR_USER);
    expect(current?.lastActivityAt).toEqual(issue.lastActivityAt);
    expect(await db.select().from(staffNotifications)).toHaveLength(0);
  } finally {
    await pg.exec(
      "ALTER TABLE contact_staff_notifications DROP CONSTRAINT fixture_refusal",
    );
  }
  expect((await taggedIntake(mail)).seen).toEqual([true]);
  expect(await filedOn(mail.id)).toBe(issue.id);
});

async function queueFixture() {
  const issue = await ticket("Worker fixture");
  await taggedIntake({
    id: "worker",
    subject: formatTicketSubjectTag(issue.ticketNumber),
    from: customer,
    to: support,
  });
  return issue;
}

it("runs concurrent workers once per recipient and retries only a definite deferral", async () => {
  await queueFixture();
  const calls: string[] = [];
  const signal = new AbortController().signal;
  const [acceptedRecipient] = CONTACT_NOTIFICATION_RECIPIENTS;
  const worker = () =>
    outbox.processStaffNotifications(
      call.user,
      logger,
      signal,
      async (claim) => {
        calls.push(claim.recipient);
        return claim.recipient === acceptedRecipient
          ? {
              kind: "accepted",
              phase: "smtp",
              response: "250 fixture",
              messageId: claim.messageId,
            }
          : {
              kind: "definite",
              phase: "pre-submit",
              retryable: true,
              retryAfterMs: 1_800_000,
            };
      },
    );
  await Promise.all([worker(), worker()]);
  expect(calls.sort()).toEqual([...CONTACT_NOTIFICATION_RECIPIENTS].sort());
  const jobs = await db.select().from(staffNotifications);
  expect(jobs.map(({ state }) => state).sort()).toEqual([
    "accepted",
    "deferred",
  ]);
  const deferred = jobs.find(({ state }) => state === "deferred");
  expect(deferred?.nextAttemptAt.getTime()).toBeGreaterThan(
    Date.now() + 1_700_000,
  );
  expect(await outbox.claimStaffNotification(new Date())).toBeUndefined();
  const retry = await outbox.claimStaffNotification(
    new Date(Date.now() + 1_900_000),
  );
  expect(retry?.id).toBe(deferred?.id);
  expect(retry?.messageId).toBe(deferred?.messageId);
  expect(retry?.attemptToken).not.toBe(deferred?.attemptToken);
  if (!retry || !deferred?.attemptToken) {
    return;
  }
  const success = {
    kind: "accepted",
    phase: "smtp",
    response: "250 fixture",
    messageId: retry.messageId,
  } as const;
  expect(
    await outbox.settleStaffNotification(
      { ...deferred, attemptToken: deferred.attemptToken },
      success,
      new Date(),
    ),
  ).toBe(false);
  expect(await outbox.settleStaffNotification(retry, success, new Date())).toBe(
    true,
  );
  expect(await db.select().from(staffNotificationEvents)).toHaveLength(6);
});

it("holds an interrupted claim and a lost final reply without resending either", async () => {
  await queueFixture();
  const crashed = await outbox.claimStaffNotification(new Date());
  expect(crashed).toBeDefined();
  if (!crashed) {
    return;
  }
  const future = new Date(Date.now() + 3_600_000);
  expect(await outbox.exposeExpiredStaffClaims(future)).toEqual([crashed.id]);
  const attempt = await outbox.claimStaffNotification(future);
  expect(attempt).toBeDefined();
  if (!attempt) {
    return;
  }
  const lostReply = classifySmtpSubmissionError(
    Object.assign(new Error("Connection closed"), {
      command: "CONN",
      code: "ECONNECTION",
      responseCode: 451,
      response: "451 truncated",
    }),
  );
  expect(lostReply.kind).toBe("unknown");
  expect(await outbox.settleStaffNotification(attempt, lostReply, future)).toBe(
    true,
  );
  expect(await outbox.claimStaffNotification(future)).toBeUndefined();
  expect(
    (await db.select().from(staffNotifications))
      .map(({ state }) => state)
      .sort(),
  ).toEqual(["unknown", "unknown"]);
  expect(
    await outbox.settleStaffNotification(
      crashed,
      {
        kind: "accepted",
        phase: "smtp",
        response: "250 late",
        messageId: crashed.messageId,
      },
      future,
    ),
  ).toBe(true);
  expect(await outbox.claimStaffNotification(future)).toBeUndefined();
});

it("recovers relay acceptance from the ledger and keeps downstream failure separate", async () => {
  const issue = await queueFixture();
  const claim = await outbox.claimStaffNotification(new Date());
  expect(claim).toBeDefined();
  if (!claim) {
    return;
  }
  // SMTP accepted, but the outbox could not commit the append-only event.
  await pg.exec(
    "ALTER TABLE contact_staff_notification_events ADD CONSTRAINT fixture_refusal CHECK (state <> 'accepted')",
  );
  try {
    await expect(
      outbox.settleStaffNotification(
        claim,
        {
          kind: "accepted",
          phase: "smtp",
          response: "250 fixture",
          messageId: claim.messageId,
        },
        new Date(),
      ),
    ).rejects.toThrow();
    const [persisted] = await db
      .select()
      .from(staffNotifications)
      .where(eq(staffNotifications.id, claim.id));
    expect(persisted?.state).toBe("claimed");
  } finally {
    await pg.exec(
      "ALTER TABLE contact_staff_notification_events DROP CONSTRAINT fixture_refusal",
    );
  }
  await pg.query(
    "INSERT INTO emails (message_id, recipient_email, sender_email, sent_at, status, metadata) VALUES ($1, $2, $3, $4, $5, $6)",
    [
      claim.messageId,
      claim.recipient,
      PLATFORM_SENDER,
      new Date(),
      MessageStatus.BOUNCED,
      JSON.stringify({ smtpEnvelopeId: crypto.randomUUID() }),
    ],
  );
  await outbox.exposeExpiredStaffClaims(new Date(Date.now() + 3_600_000));
  const stopped = new AbortController();
  stopped.abort();
  await outbox.processStaffNotifications(call.user, logger, stopped.signal);
  let notices = await outbox.listStaffNotificationDispositions(issue.id);
  expect(
    notices.find(({ messageId: id }) => id === claim.messageId),
  ).toMatchObject({
    state: "unknown",
    downstreamFailure: false,
  });
  await pg.query("UPDATE emails SET metadata = $1 WHERE message_id = $2", [
    JSON.stringify({ smtpEnvelopeId: claim.attemptToken }),
    claim.messageId,
  ]);
  await outbox.processStaffNotifications(call.user, logger, stopped.signal);
  notices = await outbox.listStaffNotificationDispositions(issue.id);
  expect(
    notices.find(({ messageId: id }) => id === claim.messageId),
  ).toMatchObject({
    state: "accepted",
    downstreamFailure: true,
    downstreamDelay: false,
  });
  expect(
    notices.find(({ messageId: id }) => id !== claim.messageId)?.state,
  ).toBe("queued");
});

it("rolls back a first-contact ticket with its opening message when enqueue fails", async () => {
  const { SupportTicketRepository } = await import("../repository");
  const mail = {
    from: customer,
    subject: "First-contact fixture",
    direction: "inbound",
    messageId: messageId("opening-rollback"),
    mailbox: support,
    sentAt: mailDate,
    body: "Synthetic opening mail",
    authorName: "Synthetic requester",
  } as const;
  await pg.exec(
    "ALTER TABLE contact_staff_notifications ADD CONSTRAINT fixture_refusal CHECK (false)",
  );
  try {
    await expect(
      SupportTicketRepository.openFromMailbox(mail, true, call.user, logger),
    ).rejects.toThrow();
    expect(await db.select().from(contacts)).toHaveLength(0);
    expect(await db.select().from(contactTicketMessages)).toHaveLength(0);
    expect(await db.select().from(staffNotifications)).toHaveLength(0);
  } finally {
    await pg.exec(
      "ALTER TABLE contact_staff_notifications DROP CONSTRAINT fixture_refusal",
    );
  }
  expect(
    (
      await SupportTicketRepository.openFromMailbox(
        mail,
        true,
        call.user,
        logger,
      )
    )?.created,
  ).toBe(true);
});

it("distinguishes legacy and intentional backfill skips from queued work", async () => {
  const issue = await ticket("Legacy fixture");
  await db.insert(contactTicketMessages).values({
    contactId: issue.id,
    body: "Older answer",
    authorType: TicketAuthorType.USER,
    sourceMessageId: messageId("legacy"),
  });
  const result = await sync(
    [],
    [
      {
        id: "historical",
        subject: formatTicketSubjectTag(issue.ticketNumber),
        from: customer,
        to: support,
      },
    ],
    undefined,
    { now: new Date(mailDate.getTime() + 47 * 3_600_000) },
  );
  expect(result.data?.answersFiled).toBe(1);
  const dispositions = await outbox.listStaffNotificationDispositions(issue.id);
  expect(dispositions).toHaveLength(2);
  expect(dispositions.map(({ intake: disposition }) => disposition)).toContain(
    "skipped",
  );
  expect(dispositions.map(({ intake: disposition }) => disposition)).toContain(
    null,
  );
  expect(await db.select().from(staffNotifications)).toHaveLength(0);
});
